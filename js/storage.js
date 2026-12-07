/* =========================================================================
   ALMACENAMIENTO PERSISTENTE (INDEXEDDB + BACKUP LOCAL + JSON EXPORT/IMPORT)
   MODO 100% MANUAL: SIN LISTAS PRECARGADAS NI DESCARGAS AUTOMÁTICAS
   ========================================================================= */
const IDB_NAME = 'iptv_pro_manual_db';
const IDB_STORE = 'app_state_store';
const IDB_KEY = 'main_state_manual_v2';
const BACKUP_LS_KEY = 'iptv_pro_manual_backup_v2';

const DEFAULT_EPG_URL = '';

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
    playlists: []
};

function openIndexedDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('IndexedDB no disponible'));
        let req;
        try {
            req = indexedDB.open(IDB_NAME, 1);
        } catch (err) {
            reject(err);
            return;
        }
        req.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
                db.createObjectStore(IDB_STORE);
            }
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
    const normalized = { ...defaults, ...(data && typeof data === 'object' ? data : {}) };
    if (!Array.isArray(normalized.playlists)) normalized.playlists = [];
    if (!Array.isArray(normalized.favorites)) normalized.favorites = [];
    if (!Array.isArray(normalized.recents)) normalized.recents = [];
    if (!normalized.roomId) normalized.roomId = 'iptv-tv-' + Math.floor(1000 + Math.random() * 9000);
    if (!normalized.preferredEngine) normalized.preferredEngine = 'iframe';
    if (!normalized.defaultStartEngine) normalized.defaultStartEngine = 'iframe';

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
        if (saved && Array.isArray(saved.playlists)) {
            return normalizeLoadedState(saved);
        }
    } catch (err) {
        console.warn('[IPTV] No se pudo leer IndexedDB:', err);
    }

    try {
        const raw = localStorage.getItem(BACKUP_LS_KEY);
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
        console.warn('[IPTV] Copia en localStorage omitida por tamaño:', err);
    }

    if (!idbSaved && !localSaved) {
        console.error('[IPTV] No hay almacenamiento persistente disponible');
    }
    return idbSaved || localSaved;
}

function saveState() {
    saveStateAsync(state).catch(err => console.error('[IPTV] Error guardando:', err));
}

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

function exportBackupJson() {
    const payload = {
        app: 'IPTV Pro Ultra',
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
