/* =========================================================================
   PARSEO DE LISTAS M3U / M3U8 / JSON DEL USUARIO, DEDUPLICADOR Y HEALTH CHECK
   ========================================================================= */
async function fetchTextWithCascade(targetUrl, allowXml = false) {
    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) return null;
    const enc = encodeURIComponent(targetUrl);
    const candidates = [
        targetUrl,
        `https://api.allorigins.win/raw?url=${enc}`,
        `https://corsproxy.io/?url=${enc}`,
        `https://api.codetabs.com/v1/proxy?quest=${enc}`
    ];

    for (const url of candidates) {
        let timer;
        try {
            const controller = new AbortController();
            timer = setTimeout(() => controller.abort(), 18000);
            const res = await fetch(url, {
                method: 'GET',
                cache: 'no-store',
                redirect: 'follow',
                signal: controller.signal
            });
            if (!res.ok) continue;
            const text = await res.text();
            const clean = text.replace(/^\uFEFF/, '').trim();
            if (clean.length > 50 && !/^<!doctype html|^<html/i.test(clean)) {
                if (
                    clean.startsWith('#EXTM3U') ||
                    clean.includes('#EXTINF:') ||
                    clean.startsWith('{') ||
                    clean.startsWith('[') ||
                    (allowXml && (clean.startsWith('<?xml') || clean.includes('<tv')))
                ) {
                    return clean;
                }
            }
        } catch (err) {
            console.warn('[IPTV] Falló fuente:', url);
        } finally {
            if (timer) clearTimeout(timer);
        }
    }
    return null;
}

function parsePlaylistContent(rawText) {
    const clean = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!clean) return [];
    if (clean.startsWith('{') || clean.startsWith('[')) return parseJsonPlaylist(JSON.parse(clean));
    if (clean.startsWith('#EXTM3U') || clean.includes('#EXTINF:')) return parseM3UContent(clean);

    // Soporte para bloques de enlaces sueltos pegados o en archivo .txt
    const urlLines = clean.split(/\r?\n/).map(l => l.trim()).filter(l => /^https?:\/\//i.test(l));
    if (urlLines.length > 0) {
        return urlLines.map((u, idx) => ({
            id: 'lnk_' + idx + '_' + Math.random().toString(36).slice(2, 6),
            name: guessNameFromUrl(u),
            url: u,
            group: 'ENLACES',
            logo: ''
        }));
    }
    throw new Error('El contenido no parece una lista M3U/JSON válida.');
}

function parseJsonPlaylist(jsonData) {
    const results = [];
    const seen = new Set();
    const addChannel = (ch, groupName = 'GENERAL') => {
        if (!ch || typeof ch !== 'object') return;
        const options = Array.isArray(ch.options) ? ch.options : [];
        const usable = options.filter(o => o && typeof o.url === 'string' && /^https?:\/\//i.test(o.url) && !/youtube|web/i.test(String(o.format || '')));
        const preferred = usable.find(o => /m3u8|hls/i.test(String(o.format || '') + ' ' + o.url)) ||
                          usable.find(o => /mpd|dash/i.test(String(o.format || '') + ' ' + o.url)) || usable[0];
        const directUrls = Array.isArray(ch.urls) ? ch.urls : [];
        const url = (preferred && preferred.url) || directUrls.find(u => typeof u === 'string' && /^https?:\/\//i.test(u)) || ch.url || ch.m3u8;
        if (!url || typeof url !== 'string' || !/^https?:\/\//i.test(url)) return;
        const name = ch.name || ch.title || ch.epg_id || 'Canal';
        const unique = String(name).toLowerCase() + '|' + url;
        if (seen.has(unique)) return;
        seen.add(unique);
        results.push({
            id: 'ch_' + results.length + '_' + Math.random().toString(36).slice(2, 7),
            name,
            tvgId: ch.epg_id || '',
            url: url.trim(),
            group: String(groupName || ch.group || 'GENERAL').toUpperCase(),
            logo: ch.logo || ch.image || ch.icon || ''
        });
    };
    const walk = (node, group = 'GENERAL') => {
        if (!node) return;
        if (Array.isArray(node)) { node.forEach(item => walk(item, group)); return; }
        if (typeof node !== 'object') return;
        if (Array.isArray(node.channels)) node.channels.forEach(ch => addChannel(ch, node.name || group));
        if (Array.isArray(node.ambits)) node.ambits.forEach(a => walk(a, a.name || node.name || group));
        if (Array.isArray(node.categories)) node.categories.forEach(c => walk(c, c.name || group));
        if (Array.isArray(node.countries)) node.countries.forEach(c => walk(c, c.name || group));
        if (Array.isArray(node.groups)) node.groups.forEach(g => {
            if (Array.isArray(g.channels)) g.channels.forEach(ch => addChannel(ch, g.name || group));
            if (Array.isArray(g.stations)) g.stations.forEach(ch => addChannel(ch, g.name || group));
        });
        if (Array.isArray(node.stations)) node.stations.forEach(ch => addChannel(ch, node.name || group));
    };
    walk(jsonData);
    if (!results.length && Array.isArray(jsonData)) jsonData.forEach(ch => addChannel(ch));
    if (!results.length && jsonData && Array.isArray(jsonData.channels)) jsonData.channels.forEach(ch => addChannel(ch));
    return results;
}

function parseM3UContent(rawText) {
    const lines = String(rawText || '').replace(/^\uFEFF/, '').split(/\r?\n/);
    const channels = [];
    let meta = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        if (line.charCodeAt(0) === 35) {
            if (line.startsWith('#EXTINF:')) {
                const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
                const idMatch = line.match(/tvg-id="([^"]*)"/i);
                const groupMatch = line.match(/group-title="([^"]*)"/i);
                const commaIdx = line.lastIndexOf(',');
                const title = commaIdx !== -1 ? line.substring(commaIdx + 1).trim() : 'Canal';
                const grp = (groupMatch && groupMatch[1].trim()) ? groupMatch[1].trim().toUpperCase() : 'GENERAL';

                meta = {
                    name: title || 'Canal',
                    tvgId: idMatch ? idMatch[1].trim() : '',
                    logo: logoMatch ? logoMatch[1].trim() : '',
                    group: grp
                };
            }
            continue;
        }

        if (line.startsWith('http://') || line.startsWith('https://')) {
            channels.push({
                id: 'm3u_' + i + '_' + Math.random().toString(36).substring(2, 6),
                name: meta ? meta.name : guessNameFromUrl(line),
                tvgId: meta ? meta.tvgId : '',
                url: line,
                group: meta ? meta.group : 'GENERAL',
                logo: meta ? meta.logo : ''
            });
            meta = null;
        }
    }
    return channels;
}

function guessNameFromUrl(url) {
    try {
        const u = new URL(url);
        const parts = u.pathname.split('/').filter(Boolean);
        return parts.length ? decodeURIComponent(parts[parts.length - 1]) : u.hostname;
    } catch {
        return 'Stream';
    }
}

// --- DEDUPLICADOR Y LIMPIADOR DE NOMBRES ---
async function cleanAndDeduplicatePlaylist(playlistId) {
    const pl = state.playlists.find(p => p.id === playlistId);
    if (!pl || !Array.isArray(pl.channels)) return;

    const before = pl.channels.length;
    const seenUrls = new Set();
    const cleaned = [];

    for (const ch of pl.channels) {
        const normUrl = (ch.url || '').trim();
        if (!normUrl || seenUrls.has(normUrl)) continue;
        seenUrls.add(normUrl);

        const cleanName = ch.name
            .replace(/^\|?[A-Z]{2,3}\|?\s*[:-]?\s*/i, '')
            .replace(/\[(1080p|720p|4K|UHD|FHD|HD|SD|MULTI-SUB)\]/gi, '')
            .replace(/^[-=*#\s]+|[-=*#\s]+$/g, '')
            .trim() || ch.name;

        cleaned.push({ ...ch, name: cleanName });
    }

    pl.channels = cleaned;
    await saveStateAsync();
    renderCurrentScreen();
    const removed = before - cleaned.length;
    showToast(`🧹 Lista limpia: ${removed} duplicados eliminados`);
}

// --- COMPROBADOR DE ESTADO DE CANAL (HEALTH CHECK) ---
async function checkChannelHealth(channel, badgeEl = null) {
    if (!channel || !channel.url) return false;
    if (badgeEl) {
        badgeEl.textContent = '⏳';
        badgeEl.title = 'Comprobando señal...';
    }
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        await fetch(channel.url, { method: 'HEAD', mode: 'no-cors', signal: controller.signal });
        clearTimeout(timer);
        channel.healthStatus = 'ok';
        if (badgeEl) {
            badgeEl.textContent = '🟢';
            badgeEl.title = 'Servidor responde';
        }
        return true;
    } catch (err) {
        channel.healthStatus = 'down';
        if (badgeEl) {
            badgeEl.textContent = '🔴';
            badgeEl.title = 'Sin respuesta o bloqueado por CORS';
        }
        return false;
    }
}
