/* =========================================================================
   DESCARGA Y PARSEO DE LISTAS M3U / M3U8 / JSON
   ========================================================================= */
function normalizePlaylistSourceUrl(rawUrl) {
    let url = String(rawUrl || '').trim();
    if (!url) return '';
    if (/^www\./i.test(url)) url = 'https://' + url;

    const ghBlob = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
    if (ghBlob) {
        return `https://raw.githubusercontent.com/${ghBlob[1]}/${ghBlob[2]}/${ghBlob[3]}`;
    }

    const pbMatch = url.match(/^https?:\/\/pastebin\.com\/([a-zA-Z0-9]+)$/i);
    if (pbMatch && !url.includes('/raw/')) {
        return `https://pastebin.com/raw/${pbMatch[1]}`;
    }

    if (/dropbox\.com/i.test(url)) {
        url = url.replace(/[?&]dl=0/i, '');
        url += (url.includes('?') ? '&' : '?') + 'dl=1';
    }

    return url;
}

function looksLikePlaylistText(text, allowXml = false) {
    if (!text) return false;
    const clean = String(text).replace(/^\uFEFF/, '').trim();
    if (!clean) return false;
    if (clean.startsWith('#EXTM3U') || clean.includes('#EXTINF:')) return true;
    if (clean.startsWith('{') || clean.startsWith('[')) return true;
    if (allowXml && (clean.startsWith('<?xml') || clean.includes('<tv'))) return true;
    if (/^https?:\/\//im.test(clean) && !/^<!doctype html|^<html/i.test(clean)) return true;
    return false;
}

async function fetchSingleAttempt(requestUrl, mode = 'text', timeoutMs = 12000) {
    let timer;
    try {
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), timeoutMs);
        const res = await fetch(requestUrl, {
            method: 'GET',
            cache: 'no-store',
            redirect: 'follow',
            signal: controller.signal
        });
        if (!res.ok) return null;

        if (mode === 'allorigins-json') {
            const wrapper = await res.json();
            return wrapper && typeof wrapper.contents === 'string' ? wrapper.contents : null;
        }
        return await res.text();
    } catch (e) {
        return null;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

async function fetchTextWithCascade(targetUrl, allowXml = false) {
    const normalizedUrl = normalizePlaylistSourceUrl(targetUrl);
    if (!normalizedUrl || !/^https?:\/\//i.test(normalizedUrl)) return null;

    const urlVariants = [normalizedUrl];
    if (/tdtchannels\.com\/lists\/tv/i.test(normalizedUrl)) {
        urlVariants.push('https://www.tdtchannels.com/lists/tv.m3u8');
        urlVariants.push('https://www.tdtchannels.com/lists/tv.m3u');
        urlVariants.push('https://www.tdtchannels.com/lists/tv.json');
    }
    const uniqueTargets = Array.from(new Set(urlVariants));

    for (const u of uniqueTargets) {
        const enc = encodeURIComponent(u);
        const attempts = [
            { url: u, mode: 'text' },
            { url: `https://corsproxy.io/?url=${enc}`, mode: 'text' },
            { url: `https://corsproxy.io/?${enc}`, mode: 'text' },
            { url: `https://api.allorigins.win/raw?url=${enc}`, mode: 'text' },
            { url: `https://api.allorigins.win/get?url=${enc}`, mode: 'allorigins-json' },
            { url: `https://api.codetabs.com/v1/proxy?quest=${enc}`, mode: 'text' },
            { url: `https://thingproxy.freeboard.io/fetch/${u}`, mode: 'text' },
            { url: `https://yacdn.org/proxy/${u}`, mode: 'text' }
        ];

        for (const item of attempts) {
            const raw = await fetchSingleAttempt(item.url, item.mode, 12000);
            if (raw && looksLikePlaylistText(raw, allowXml)) {
                return raw.replace(/^\uFEFF/, '').trim();
            }
        }
    }
    return null;
}

function parsePlaylistContent(rawText) {
    const clean = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!clean) return [];

    if (clean.startsWith('{') || clean.startsWith('[')) {
        try {
            return parseJsonPlaylist(JSON.parse(clean));
        } catch (e) {
            return [];
        }
    }

    if (clean.startsWith('#EXTM3U') || clean.includes('#EXTINF:')) {
        return parseM3UContent(clean);
    }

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

    return [];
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
            } else if (line.startsWith('#EXTGRP:') && meta) {
                const grpExt = line.substring(8).trim();
                if (grpExt) meta.group = grpExt.toUpperCase();
            }
            continue;
        }

        if (/^https?:\/\//i.test(line)) {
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
