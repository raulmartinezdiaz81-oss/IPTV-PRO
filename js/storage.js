/* =========================================================================
   ALMACENAMIENTO ILIMITADO (INDEXEDDB + BACKUP JSON + FAVORITOS + RECIENTES)
   ========================================================================= */
const IDB_NAME = 'iptv_pro_unlimited_db';
const IDB_STORE = 'app_state_store';
const IDB_KEY = 'main_state_v2';
const LEGACY_LS_KEY = 'iptv_pro_classic_v3';
const BACKUP_LS_KEY = 'iptv_pro_backup_v2';

const TDT_M3U_URL = 'https://www.tdtchannels.com/lists/tv.m3u8';
const TDT_JSON_URL = 'https://www.tdtchannels.com/lists/tv.json';
const DEFAULT_EPG_URL = 'https://www.tdtchannels.com/epg/TV.xml';

const DEFAULT_DATA = {
    skinId: 'classic_capture',
    globalProxy: false,
    preferredEngine: 'iframe',
    defaultStartEngine: 'iframe',
    tvLargeUi: false,
    autoRetryStream: true,
    parentalPin: '',
    epgUrl: DEFAULT_EPG_URL,
    favorites: [],
    recents: [],
    roomId: 'iptv-tv-' + Math.floor(1000 + Math.random() * 9000),
    playlists: [
        {
            id: 'pl_tdt_chanel',
            name: 'TDTChannels España',
            url: TDT_M3U_URL,
            hasEpgBadge: true,
            locked: false,
            channels: [
                { id: 'tdt_1', name: 'La 1 (1080p)', tvgId: 'La1.es', url: 'https://rtvelivestream.akamaized.net/rtvesec/la1/la1_main.m3u8', group: 'GENERAL', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Logo_TVE-1.svg/200px-Logo_TVE-1.svg.png' },
                { id: 'tdt_2', name: 'La 2 (1080p)', tvgId: 'La2.es', url: 'https://rtvelivestream.akamaized.net/rtvesec/la2/la2_main.m3u8', group: 'GENERAL', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Logo_TVE-2.svg/200px-Logo_TVE-2.svg.png' },
                { id: 'tdt_3', name: 'Canal 24 Horas (1080p)', tvgId: '24h.es', url: 'https://rtvelivestream.akamaized.net/rtvesec/24h/24h_main.m3u8', group: 'INFORMATIVOS', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/24h_tve_logo.svg/200px-24h_tve_logo.svg.png' },
                { id: 'tdt_4', name: 'Teledeporte (1080p)', tvgId: 'Teledeporte.es', url: 'https://rtvelivestream.akamaized.net/rtvesec/tdp/tdp_main.m3u8', group: 'DEPORTES', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Teledeporte_2013.svg/200px-Teledeporte_2013.svg.png' },
                { id: 'tdt_5', name: 'À Punt (1080p)', tvgId: 'APunt.es', url: 'https://bcovlive-a.akamaihd.net/499364053a6e4c11a838424a03051949/eu-west-1/6057955885001/playlist.m3u8', group: 'AUTONÓMICOS', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Logo_%C3%80_Punt.svg/200px-Logo_%C3%80_Punt.svg.png' }
            ]
        },
        {
            id: 'pl_futbol_streams',
            name: 'Fútbol & Eventos Web',
            url: 'local://canales-sueltos-y-streams',
            hasEpgBadge: false,
            locked: false,
            channels: [
                {
                    id: 'ch_stream_1',
                    name: 'Stream Directo #196886',
                    url: 'http://elnegro.sytes.net/stream/196886?hash=2f2a89',
                    group: 'STREAMS',
                    logo: ''
                }
            ]
        }
    ]
};

function openIndexedDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('IndexedDB no disponible'));
        let req;
        try { req = indexedDB.open(IDB_NAME, 3); }
        catch (err) { reject(err); return; }
        req.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        };
        req.onsuccess = (event) => {
            const db = event.target.result;
            db.onversionchange = () => db.close();
            resolve(db);
        };
        req.onerror = () => reject(req.error || new Error('Error abriendo IndexedDB'));
        req.onblocked = () => reject(new Error('Base de datos bloqueada por otra pestaña'));
    });
}

function normalizeLoadedState(data) {
    const defaults = JSON.parse(JSON.stringify(DEFAULT_DATA));
    const normalized = { ...defaults, ...data };
    if (!Array.isArray(normalized.playlists)) normalized.playlists = defaults.playlists;
    if (!Array.isArray(normalized.favorites)) normalized.favorites = [];
    if (!Array.isArray(normalized.recents)) normalized.recents = [];
    if (!normalized.roomId) normalized.roomId = 'iptv-tv-' + Math.floor(1000 + Math.random() * 9000);
    if (!normalized.preferredEngine) normalized.preferredEngine = 'iframe';
    if (!normalized.defaultStartEngine) normalized.defaultStartEngine = 'iframe';

    let tdt = normalized.playlists.find(p => p.id === 'pl_tdt_chanel' || (p.url || '').includes('tdtchannels.com'));
    if (!tdt) {
        tdt = { ...defaults.playlists[0], channels: [...(defaults.playlists[0].channels || [])] };
        normalized.playlists.unshift(tdt);
    } else {
        tdt.id = 'pl_tdt_chanel';
        tdt.name = tdt.name || 'TDTChannels España';
        tdt.url = TDT_M3U_URL;
        tdt.channels = Array.isArray(tdt.channels) ? tdt.channels : [];
        normalized.playlists = [tdt, ...normalized.playlists.filter(p => p !== tdt)];
    }
    normalized.playlists.forEach(pl => {
        if (!Array.isArray(pl.channels)) pl.channels = [];
    });
    return normalized;
}

async function loadStateAsync() {
    try {
        const db = await openIndexedDB();
        const saved = await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (saved && Array.isArray(saved.playlists)) return normalizeLoadedState(saved);
    } catch (err) {
        console.warn('[IPTV] No se pudo leer IndexedDB:', err);
    }

    try {
        const raw = localStorage.getItem(BACKUP_LS_KEY) || localStorage.getItem(LEGACY_LS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.playlists)) {
                const normalized = normalizeLoadedState(parsed);
                saveStateAsync(normalized).catch(() => {});
                return normalized;
            }
        }
    } catch (err) {
        console.warn('[IPTV] No se pudo leer localStorage:', err);
    }
    return normalizeLoadedState(JSON.parse(JSON.stringify(DEFAULT_DATA)));
}

async function saveStateAsync(customState = null) {
    const toSave = customState || state;
    const snapshot = JSON.parse(JSON.stringify(toSave));
    let idbSaved = false;
    let localSaved = false;

    try {
        const db = await openIndexedDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put(snapshot, IDB_KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        });
        db.close();
        idbSaved = true;
    } catch (err) {
        console.warn('[IPTV] Error guardando IndexedDB:', err);
    }

    try {
        localStorage.setItem(BACKUP_LS_KEY, JSON.stringify(snapshot));
        localSaved = true;
    } catch (err) {
        console.warn('[IPTV] Copia local omitida por tamaño:', err);
    }

    if (!idbSaved && !localSaved) {
        throw new Error('No hay almacenamiento persistente disponible');
    }
    return true;
}

function saveState() {
    saveStateAsync(state).catch(err => console.error('[IPTV] Error guardando:', err));
}

// --- FAVORITOS Y RECIENTES ---
function isChannelFavorite(url) {
    if (!url) return false;
    return (state.favorites || []).some(f => f.url === url);
}

async function toggleFavoriteChannel(channel) {
    if (!channel || !channel.url) return;
    const idx = state.favorites.findIndex(f => f.url === channel.url);
    if (idx >= 0) {
        state.favorites.splice(idx, 1);
        showToast(`☆ Quitado de Favoritos: ${channel.name}`);
    } else {
        state.favorites.unshift({
            id: 'fav_' + Date.now(),
            name: channel.name,
            url: channel.url,
            group: channel.group || 'FAVORITOS',
            logo: channel.logo || '',
            tvgId: channel.tvgId || ''
        });
        showToast(`⭐ Añadido a Favoritos: ${channel.name}`);
    }
    await saveStateAsync();
    renderCurrentScreen();
}

async function recordRecentChannel(channel) {
    if (!channel || !channel.url) return;
    state.recents = (state.recents || []).filter(r => r.url !== channel.url);
    state.recents.unshift({
        id: 'rec_' + Date.now(),
        name: channel.name,
        url: channel.url,
        group: channel.group || 'RECIENTES',
        logo: channel.logo || '',
        tvgId: channel.tvgId || '',
        playedAt: new Date().toISOString()
    });
    if (state.recents.length > 40) state.recents = state.recents.slice(0, 40);
    await saveStateAsync();
}

// --- EXPORTAR / IMPORTAR COPIA DE SEGURIDAD JSON ---
function exportBackupJson() {
    const payload = {
        app: 'IPTV Pro & TDT Ultra',
        exportedAt: new Date().toISOString(),
        data: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `iptv-pro-backup-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('💾 Copia de seguridad JSON descargada');
}

function triggerImportBackupJson() {
    const inp = document.getElementById('importBackupFileInput');
    if (inp) inp.click();
}

function handleImportBackupFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            const rawState = parsed.data && parsed.data.playlists ? parsed.data : parsed;
            if (!rawState || !Array.isArray(rawState.playlists)) {
                throw new Error('Archivo JSON no válido');
            }
            state = normalizeLoadedState(rawState);
            await saveStateAsync();
            applySkinById(state.skinId);
            applyTvUiMode(state.tvLargeUi);
            navigateToPlaylistsView();
            showToast(`✅ Backup restaurado (${state.playlists.length} listas)`);
        } catch (err) {
            showToast('❌ El archivo JSON no es válido');
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}
