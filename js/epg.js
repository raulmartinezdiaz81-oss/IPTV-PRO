/* =========================================================================
   GUÍA DE PROGRAMACIÓN EPG (XMLTV) - SOLO SI EL USUARIO CONFIGURA UNA URL
   ========================================================================= */
const epgProgramsMap = new Map();
let epgLastLoadedAt = null;

function parseXmltvDate(str) {
    if (!str) return 0;
    const m = String(str).trim().match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\s*([+-]\d{4})?/);
    if (!m) return 0;
    const [, y, mo, d, h, mi, s, tz] = m;
    let iso = `${y}-${mo}-${d}T${h}:${mi}:${s}`;
    if (tz) {
        iso += `${tz.slice(0, 3)}:${tz.slice(3)}`;
    } else {
        iso += 'Z';
    }
    const ts = Date.parse(iso);
    return isNaN(ts) ? 0 : ts;
}

function normalizeEpgKey(text) {
    return String(text || '')
        .toLowerCase()
        .replace(/\(1080p\)|\(720p\)|\(hd\)|\(sd\)|hd|fhd|uhd|4k|\.es|\.tv/gi, '')
        .replace(/[^a-z0-9áéíóúüñ]/gi, '')
        .trim();
}

async function loadEpgGuide(customUrl = null, silent = false) {
    const url = (customUrl !== null ? customUrl : (state.epgUrl || '')).trim();
    if (!url) {
        if (!silent) showToast('ℹ️ Configura una URL XMLTV en Ajustes EPG si deseas guía');
        return false;
    }
    if (!silent) showToast('📅 Descargando guía EPG...');

    try {
        const xmlText = await fetchTextWithCascade(url, true);
        if (!xmlText || !xmlText.includes('<programme')) {
            if (!silent) showToast('⚠️ No se pudo leer el XMLTV de la guía EPG');
            return false;
        }

        const parser = new DOMParser();
        const doc = parser.parseFromString(xmlText, 'text/xml');
        const channelNames = new Map();

        doc.querySelectorAll('channel').forEach(chEl => {
            const id = chEl.getAttribute('id') || '';
            const disp = chEl.querySelector('display-name')?.textContent || id;
            channelNames.set(id, disp);
        });

        epgProgramsMap.clear();
        const now = Date.now();
        const minWindow = now - 6 * 3600 * 1000;
        const maxWindow = now + 24 * 3600 * 1000;

        doc.querySelectorAll('programme').forEach(prog => {
            const start = parseXmltvDate(prog.getAttribute('start'));
            const stop = parseXmltvDate(prog.getAttribute('stop'));
            if (!start || !stop || stop < minWindow || start > maxWindow) return;

            const chId = prog.getAttribute('channel') || '';
            const title = prog.querySelector('title')?.textContent?.trim() || 'Emisión';
            const desc = prog.querySelector('desc')?.textContent?.trim() || '';

            const keys = new Set([normalizeEpgKey(chId)]);
            if (channelNames.has(chId)) {
                keys.add(normalizeEpgKey(channelNames.get(chId)));
            }

            keys.forEach(k => {
                if (!k) return;
                if (!epgProgramsMap.has(k)) epgProgramsMap.set(k, []);
                epgProgramsMap.get(k).push({ start, stop, title, desc });
            });
        });

        epgProgramsMap.forEach(list => list.sort((a, b) => a.start - b.start));
        epgLastLoadedAt = new Date();
        state.epgUrl = url;
        saveState();
        renderCurrentScreen();
        if (!silent) showToast(`📅 EPG cargada (${epgProgramsMap.size} canales con guía)`);
        return true;
    } catch (err) {
        console.warn('[IPTV EPG] Error:', err);
        if (!silent) showToast('❌ Error procesando guía EPG');
        return false;
    }
}

function getChannelEpgInfo(channel) {
    if (!channel || epgProgramsMap.size === 0) return null;
    const keys = [
        normalizeEpgKey(channel.tvgId),
        normalizeEpgKey(channel.name)
    ].filter(Boolean);

    let list = null;
    for (const k of keys) {
        if (epgProgramsMap.has(k)) {
            list = epgProgramsMap.get(k);
            break;
        }
    }
    if (!list || list.length === 0) return null;

    const now = Date.now();
    const idx = list.findIndex(p => p.start <= now && p.stop >= now);
    if (idx === -1) return null;

    const current = list[idx];
    const next = list[idx + 1] || null;
    const total = Math.max(1, current.stop - current.start);
    const progress = Math.min(100, Math.max(0, Math.round(((now - current.start) / total) * 100)));

    const fmt = (ts) => new Date(ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    return {
        currentTitle: current.title,
        currentDesc: current.desc,
        timeRange: `${fmt(current.start)} - ${fmt(current.stop)}`,
        progress,
        nextTitle: next ? `${fmt(next.start)} ${next.title}` : ''
    };
}
