/* =========================================================================
   CONTROLADOR PRINCIPAL - CARGA PROGRESIVA DE CANALES AL AÑADIR LISTA
   ========================================================================= */
let state = JSON.parse(JSON.stringify(DEFAULT_DATA));
let currentView = 'playlists';
let openedPlaylistId = null;
let selectedCategory = 'TODOS LOS CANALES';
let searchFilter = '';
let visibleChannelsLimit = 120;
let currentPlayingChannel = null;
let activeTunnelIndex = 0;
let editContext = null;
let deleteContext = null;
let openRowMenuId = null;
let dpadIndex = -1;
let sleepTimerHandle = null;
let sleepTimerEndAt = 0;
const loadingPlaylistsSet = new Set();

function renderCurrentScreen() {
    const totalChannels = state.playlists.reduce((sum, p) => sum + (p.channels ? p.channels.length : 0), 0);
    const drawerStats = document.getElementById('drawerStatsSubtitle');
    if (drawerStats) {
        drawerStats.textContent = `${state.playlists.length} listas • ${totalChannels} canales • ⭐ ${(state.favorites || []).length}`;
    }

    if (currentView === 'playlists') renderPlaylistsScreen();
    else renderChannelsScreen();
}

function navigateToPlaylistsView() {
    currentView = 'playlists';
    openedPlaylistId = null;
    searchFilter = '';
    dpadIndex = -1;
    closeSearchBar();

    document.getElementById('headerMenuBtn').classList.remove('hidden');
    document.getElementById('headerBackBtn').classList.add('hidden');
    document.getElementById('categoriesTabBar').classList.add('hidden');
    document.getElementById('playlistsListView').classList.remove('hidden');
    document.getElementById('channelsListView').classList.add('hidden');
    document.getElementById('loadMoreChannelsBox').classList.add('hidden');

    document.getElementById('headerMainTitle').textContent = 'Listas de reproducción';
    document.getElementById('headerSubTitle').textContent = state.playlists.length
        ? `${state.playlists.length} listas guardadas`
        : 'Pulsa + para añadir tu lista o canal';

    renderPlaylistsScreen();
}

function openPlaylistChannels(playlistId) {
    if (playlistId === '__favorites__' || playlistId === '__recents__') {
        currentView = 'channels';
        openedPlaylistId = playlistId;
        selectedCategory = 'TODOS LOS CANALES';
        visibleChannelsLimit = 120;
        searchFilter = '';
        dpadIndex = -1;
        closeSearchBar();

        document.getElementById('headerMenuBtn').classList.add('hidden');
        document.getElementById('headerBackBtn').classList.remove('hidden');
        document.getElementById('categoriesTabBar').classList.remove('hidden');
        document.getElementById('playlistsListView').classList.add('hidden');
        document.getElementById('channelsListView').classList.remove('hidden');

        document.getElementById('headerMainTitle').textContent = playlistId === '__favorites__' ? '⭐ Favoritos' : '🕒 Vistos recientemente';
        renderChannelsScreen();
        return;
    }

    const pl = state.playlists.find(p => p.id === playlistId);
    if (!pl) return;

    if (pl.locked && state.parentalPin) {
        const entered = prompt('🔒 Esta lista está protegida. Introduce el PIN de 4 dígitos:');
        if (entered !== state.parentalPin) {
            showToast('❌ PIN incorrecto');
            return;
        }
    }

    currentView = 'channels';
    openedPlaylistId = playlistId;
    selectedCategory = 'TODOS LOS CANALES';
    visibleChannelsLimit = 120;
    searchFilter = '';
    dpadIndex = -1;
    closeSearchBar();

    document.getElementById('headerMenuBtn').classList.add('hidden');
    document.getElementById('headerBackBtn').classList.remove('hidden');
    document.getElementById('categoriesTabBar').classList.remove('hidden');
    document.getElementById('playlistsListView').classList.add('hidden');
    document.getElementById('channelsListView').classList.remove('hidden');

    document.getElementById('headerMainTitle').textContent = pl.name;
    document.getElementById('headerSubTitle').textContent = loadingPlaylistsSet.has(pl.id)
        ? `Cargando canales... (${(pl.channels || []).length} items)`
        : `Natural, ${(pl.channels || []).length} items`;

    renderChannelsScreen();
}

function loadMoreVisibleChannels() {
    visibleChannelsLimit += 200;
    renderChannelsScreen();
}

function renderPlaylistsScreen() {
    const container = document.getElementById('playlistsListView');
    container.innerHTML = '';

    const hasFavorites = (state.favorites || []).length > 0;
    const hasRecents = (state.recents || []).length > 0;
    const smartFolders = [];

    if (hasFavorites) {
        smartFolders.push({
            id: '__favorites__',
            name: '⭐ Canales Favoritos',
            subtitle: `Acceso rápido (${state.favorites.length} guardados)`,
            icon: '⭐',
            badgeBg: 'bg-amber-100 text-amber-700 border-amber-400'
        });
    }
    if (hasRecents) {
        smartFolders.push({
            id: '__recents__',
            name: '🕒 Vistos Recientemente',
            subtitle: `Historial de reproducción (${state.recents.length} canales)`,
            icon: '🕒',
            badgeBg: 'bg-sky-100 text-sky-700 border-sky-400'
        });
    }

    if (!searchFilter && smartFolders.length > 0) {
        smartFolders.forEach(sf => {
            const row = document.createElement('div');
            row.className = 'app-row dpad-focusable px-4 py-3.5 flex items-center justify-between gap-3.5 cursor-pointer relative';
            row.tabIndex = 0;
            row.onclick = () => openPlaylistChannels(sf.id);
            row.innerHTML = `
                <div class="w-12 h-12 rounded-full border-2 ${sf.badgeBg} flex items-center justify-center text-xl flex-shrink-0">
                    ${sf.icon}
                </div>
                <div class="min-w-0 flex-1">
                    <h2 class="text-[17px] font-medium truncate">${escapeHtml(sf.name)}</h2>
                    <p class="text-xs app-text-sub truncate mt-0.5">${escapeHtml(sf.subtitle)}</p>
                </div>
                <span class="text-xs app-text-sub font-bold">›</span>
            `;
            container.appendChild(row);
        });
    }

    const filtered = state.playlists.filter(pl =>
        !searchFilter ||
        pl.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        pl.url.toLowerCase().includes(searchFilter.toLowerCase())
    );

    if (filtered.length === 0) {
        container.innerHTML += `
            <div class="p-10 text-center space-y-4">
                <div class="text-4xl">📺</div>
                <div class="space-y-1">
                    <h2 class="text-base font-bold">No tienes listas cargadas todavía</h2>
                    <p class="text-xs app-text-sub max-w-sm mx-auto">
                        Añade una lista M3U/M3U8 por URL, pega tus enlaces o añade un canal suelto manualmente.
                    </p>
                </div>
                <div class="flex flex-wrap justify-center gap-2 pt-1">
                    <button onclick="openAddModal('playlist')" class="px-4 py-2.5 rounded-xl app-btn-accent text-xs font-bold shadow">
                        ➕ Añadir Lista URL
                    </button>
                    <button onclick="openAddModal('channel')" class="px-4 py-2.5 rounded-xl border app-border text-xs font-bold hover:bg-black/5">
                        📺 Añadir Canal Suelto
                    </button>
                    <button onclick="openAddModal('paste')" class="px-4 py-2.5 rounded-xl border app-border text-xs font-bold hover:bg-black/5">
                        📄 Archivo / Pegar M3U
                    </button>
                </div>
            </div>
        `;
        return;
    }

    filtered.forEach(pl => {
        const isLoading = loadingPlaylistsSet.has(pl.id);
        const row = document.createElement('div');
        row.className = 'app-row dpad-focusable px-4 py-3.5 flex items-center justify-between gap-3.5 cursor-pointer relative';
        row.tabIndex = 0;
        row.onclick = (e) => {
            if (e.target.closest('.row-menu-area')) return;
            openPlaylistChannels(pl.id);
        };

        const epgBadgeHtml = pl.hasEpgBadge
            ? `<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#607D8B] text-white text-[9px] font-bold flex-shrink-0" title="Guía EPG compatible">E</span>`
            : '';
        const lockBadgeHtml = pl.locked
            ? `<span class="text-xs" title="Protegida con PIN">🔒</span>`
            : '';
        const statusText = isLoading
            ? `⏳ Cargando canales... (${(pl.channels || []).length})`
            : `${escapeHtml(pl.url)} (${(pl.channels || []).length})`;

        row.innerHTML = `
            <div class="w-12 h-12 rounded-full border-[2.5px] border-[#607D8B] bg-[#ECEFF1] flex items-center justify-center flex-shrink-0">
                <svg class="w-6 h-6 text-[#607D8B]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M4 6h12v2H4V6zm0 4h12v2H4v-2zm0 4h8v2H4v-2zm10 0l6 3.5-6 3.5v-7z"/>
                </svg>
            </div>

            <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                    <h2 class="text-[17px] font-normal truncate">${lockBadgeHtml} ${escapeHtml(pl.name)}</h2>
                    ${epgBadgeHtml}
                </div>
                <p class="text-xs app-text-sub truncate mt-0.5">${statusText}</p>
            </div>

            <div class="row-menu-area relative flex-shrink-0">
                <button onclick="toggleRowContextMenu(event, 'pl_${pl.id}')" class="p-2 rounded-full hover:bg-black/5 app-text-sub">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                </button>
                <div id="menu_pl_${pl.id}" class="hidden absolute right-0 top-9 w-52 rounded-xl app-card border app-border shadow-xl py-1.5 z-40 text-xs font-medium">
                    <button onclick="openPlaylistChannels('${pl.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">📺 Abrir canales</button>
                    ${!pl.url.startsWith('local://') ? `<button onclick="reloadSpecificPlaylist('${pl.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">🔄 Actualizar M3U</button>` : ''}
                    <button onclick="cleanAndDeduplicatePlaylist('${pl.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">🧹 Limpiar duplicados</button>
                    <button onclick="togglePlaylistLock('${pl.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">${pl.locked ? '🔓 Quitar bloqueo PIN' : '🔒 Bloquear con PIN'}</button>
                    <button onclick="openEditPlaylistModal('${pl.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">✏️ Renombrar / URL</button>
                    <button onclick="promptDeletePlaylist('${pl.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-red-50 text-red-600 font-bold">🗑️ Eliminar lista</button>
                </div>
            </div>
        `;
        container.appendChild(row);
    });
}

function renderChannelsScreen() {
    let channels = [];
    let activePlId = openedPlaylistId;
    let isLoading = false;

    if (openedPlaylistId === '__favorites__') {
        channels = state.favorites || [];
    } else if (openedPlaylistId === '__recents__') {
        channels = state.recents || [];
    } else {
        const pl = state.playlists.find(p => p.id === openedPlaylistId);
        if (!pl) { navigateToPlaylistsView(); return; }
        channels = pl.channels || [];
        isLoading = loadingPlaylistsSet.has(pl.id);
    }

    document.getElementById('headerSubTitle').textContent = isLoading
        ? `Cargando canales... (${channels.length} items)`
        : `Natural, ${channels.length} items`;

    const categoriesSet = new Set(['TODOS LOS CANALES']);
    for (let i = 0; i < channels.length; i++) {
        categoriesSet.add((channels[i].group || 'GENERAL').toUpperCase());
    }
    const categories = Array.from(categoriesSet);
    if (!categories.includes(selectedCategory)) selectedCategory = 'TODOS LOS CANALES';

    const tabList = document.getElementById('categoriesTabList');
    tabList.innerHTML = '';
    categories.forEach(cat => {
        const active = cat === selectedCategory;
        const tabBtn = document.createElement('button');
        tabBtn.type = 'button';
        tabBtn.onclick = () => {
            selectedCategory = cat;
            visibleChannelsLimit = 120;
            renderChannelsScreen();
        };
        tabBtn.className = `px-4 py-3 text-xs font-bold uppercase tracking-wide whitespace-nowrap border-b-[3px] transition ${
            active ? 'border-white text-white' : 'border-transparent text-white/70 hover:text-white'
        }`;
        tabBtn.textContent = cat;
        tabList.appendChild(tabBtn);
    });

    const queryLower = searchFilter.toLowerCase();
    const visibleChannels = channels.filter(ch => {
        if (selectedCategory !== 'TODOS LOS CANALES' && (ch.group || 'GENERAL').toUpperCase() !== selectedCategory) return false;
        if (queryLower && !ch.name.toLowerCase().includes(queryLower)) return false;
        return true;
    });

    const listContainer = document.getElementById('channelsListView');
    const loadMoreBox = document.getElementById('loadMoreChannelsBox');
    listContainer.innerHTML = '';

    if (visibleChannels.length === 0) {
        loadMoreBox.classList.add('hidden');
        if (isLoading) {
            listContainer.innerHTML = `
                <div class="p-12 text-center app-text-sub text-sm space-y-2">
                    <div class="text-2xl">⏳</div>
                    <p class="font-semibold">Cargando canales de la lista...</p>
                </div>
            `;
            return;
        }
        const currentPl = (!openedPlaylistId.startsWith('__'))
            ? state.playlists.find(p => p.id === openedPlaylistId)
            : null;
        const retryBtnHtml = (currentPl && !currentPl.url.startsWith('local://'))
            ? `<button onclick="reloadSpecificPlaylist('${currentPl.id}')" class="px-4 py-2 rounded-xl border app-border text-xs font-bold hover:bg-black/5">
                   🔄 Reintentar descarga URL
               </button>`
            : '';

        listContainer.innerHTML = `
            <div class="p-12 text-center app-text-sub text-sm space-y-3">
                <p>No se encontraron canales en esta vista.</p>
                <div class="flex flex-wrap justify-center gap-2">
                    ${retryBtnHtml}
                    <button onclick="openAddModal('channel')" class="px-4 py-2 rounded-xl app-btn-accent text-xs font-bold">
                        ➕ Añadir canal ahora
                    </button>
                </div>
            </div>
        `;
        return;
    }

    const slice = visibleChannels.slice(0, visibleChannelsLimit);
    if (visibleChannels.length > visibleChannelsLimit) {
        loadMoreBox.classList.remove('hidden');
        loadMoreBox.querySelector('button').textContent = `Mostrar más (${slice.length} de ${visibleChannels.length} canales)...`;
    } else {
        loadMoreBox.classList.add('hidden');
    }

    const frag = document.createDocumentFragment();
    slice.forEach(ch => {
        const isPlaying = currentPlayingChannel && currentPlayingChannel.url === ch.url;
        const isFav = isChannelFavorite(ch.url);
        const epg = getChannelEpgInfo(ch);

        const row = document.createElement('div');
        row.className = `app-row dpad-focusable px-4 py-3 flex items-center justify-between gap-3 cursor-pointer relative ${
            isPlaying ? 'ring-1 ring-inset ring-sky-500/40' : ''
        }`;
        row.tabIndex = 0;
        row.onclick = (e) => {
            if (e.target.closest('.row-menu-area') || e.target.closest('.fav-star-btn')) return;
            playChannel(ch);
        };

        const initials = ch.name.substring(0, 2).toUpperCase();
        const logoHtml = ch.logo
            ? `<img src="${escapeHtml(ch.logo)}" loading="lazy" alt="" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" class="w-12 h-12 object-contain bg-white rounded-md p-1 border border-gray-100 flex-shrink-0">
               <div class="hidden w-12 h-12 rounded-md bg-slate-200 text-slate-700 font-bold text-sm items-center justify-center flex-shrink-0">${escapeHtml(initials)}</div>`
            : `<div class="w-12 h-12 rounded-md bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center flex-shrink-0">${escapeHtml(initials)}</div>`;

        const epgHtml = epg
            ? `<div class="mt-1 space-y-0.5">
                   <div class="text-[11px] font-semibold text-sky-600 truncate">📺 ${escapeHtml(epg.currentTitle)} <span class="opacity-75">(${epg.timeRange})</span></div>
                   <div class="w-full max-w-xs h-1 rounded-full bg-slate-200 overflow-hidden">
                       <div class="h-full bg-sky-500" style="width: ${epg.progress}%"></div>
                   </div>
               </div>`
            : '';

        row.innerHTML = `
            ${logoHtml}
            <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                    <h3 class="text-[16px] sm:text-[17px] font-normal truncate">${escapeHtml(ch.name)}</h3>
                    ${isPlaying ? '<span class="w-2 h-2 rounded-full bg-emerald-500 live-dot flex-shrink-0"></span>' : ''}
                    <span id="health_${ch.id}" class="text-xs flex-shrink-0">${ch.healthStatus === 'ok' ? '🟢' : ch.healthStatus === 'down' ? '🔴' : ''}</span>
                </div>
                ${epgHtml}
            </div>

            <button type="button" class="fav-star-btn p-2 rounded-full hover:bg-black/5 text-lg flex-shrink-0" title="${isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}">
                ${isFav ? '⭐' : '☆'}
            </button>

            <div class="row-menu-area relative flex-shrink-0">
                <button onclick="toggleRowContextMenu(event, 'ch_${ch.id}')" class="p-2 rounded-full hover:bg-black/5 app-text-sub">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                </button>
                <div id="menu_ch_${ch.id}" class="hidden absolute right-0 top-9 w-52 rounded-xl app-card border app-border shadow-xl py-1.5 z-40 text-xs font-medium">
                    <button onclick="playChannelById('${activePlId}', '${ch.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">▶ Reproducir</button>
                    <button onclick="runSingleHealthCheck('${activePlId}', '${ch.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">🩺 Comprobar señal</button>
                    <a href="${escapeHtml(ch.url)}" target="_blank" rel="noopener noreferrer" onclick="closeAllMenus();" class="block w-full px-4 py-2.5 text-left hover:bg-black/5">↗ Abrir en reproductor externo</a>
                    ${!activePlId.startsWith('__') ? `
                        <button onclick="openEditChannelModal('${activePlId}', '${ch.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-black/5">✏️ Renombrar / Editar</button>
                        <button onclick="promptDeleteChannel('${activePlId}', '${ch.id}'); closeAllMenus();" class="w-full px-4 py-2.5 text-left hover:bg-red-50 text-red-600 font-bold">🗑️ Quitar canal</button>
                    ` : ''}
                </div>
            </div>
        `;

        row.querySelector('.fav-star-btn').onclick = (e) => {
            e.stopPropagation();
            toggleFavoriteChannel(ch);
        };

        frag.appendChild(row);
    });
    listContainer.appendChild(frag);
}

function runSingleHealthCheck(plId, chId) {
    let list = [];
    if (plId === '__favorites__') list = state.favorites || [];
    else if (plId === '__recents__') list = state.recents || [];
    else list = (state.playlists.find(p => p.id === plId)?.channels) || [];
    const ch = list.find(c => c.id === chId);
    if (!ch) return;
    const badge = document.getElementById('health_' + ch.id);
    checkChannelHealth(ch, badge);
}

async function togglePlaylistLock(plId) {
    const pl = state.playlists.find(p => p.id === plId);
    if (!pl) return;
    if (!state.parentalPin) {
        const newPin = prompt('Crea un PIN numérico de 4 dígitos para proteger listas:');
        if (!newPin || !/^\d{4}$/.test(newPin.trim())) {
            showToast('⚠️ El PIN debe tener exactamente 4 números');
            return;
        }
        state.parentalPin = newPin.trim();
    }
    pl.locked = !pl.locked;
    await saveStateAsync();
    renderCurrentScreen();
    showToast(pl.locked ? `🔒 "${pl.name}" bloqueada con PIN` : `🔓 "${pl.name}" desbloqueada`);
}

async function toggleTvLargeUi() {
    state.tvLargeUi = !state.tvLargeUi;
    applyTvUiMode(state.tvLargeUi);
    await saveStateAsync();
    showToast(state.tvLargeUi ? '📺 Modo TV (interfaz ampliada) activado' : '📱 Modo estándar activado');
}

function applyTvUiMode(enabled) {
    document.body.classList.toggle('tv-large-ui', Boolean(enabled));
    const lbl = document.getElementById('drawerTvModeLabel');
    if (lbl) lbl.textContent = enabled ? '📺 Modo TV: Activado' : '📺 Modo TV: Desactivado';
}

function moveDpadSelection(delta) {
    const items = Array.from(document.querySelectorAll('.dpad-focusable'));
    if (!items.length) return;
    items.forEach(el => el.classList.remove('dpad-selected'));
    dpadIndex = (dpadIndex + delta + items.length) % items.length;
    const target = items[dpadIndex];
    target.classList.add('dpad-selected');
    target.focus();
    target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function activateDpadSelection() {
    const items = Array.from(document.querySelectorAll('.dpad-focusable'));
    if (dpadIndex >= 0 && items[dpadIndex]) items[dpadIndex].click();
}

function setSleepTimer(minutes) {
    clearInterval(sleepTimerHandle);
    const badge = document.getElementById('sleepTimerStatusBadge');
    if (!minutes || minutes <= 0) {
        sleepTimerEndAt = 0;
        if (badge) badge.textContent = 'Apagado';
        showToast('⏱️ Temporizador desactivado');
        return;
    }
    sleepTimerEndAt = Date.now() + minutes * 60 * 1000;
    showToast(`⏱️ La reproducción se detendrá en ${minutes} min`);

    sleepTimerHandle = setInterval(() => {
        const remMs = sleepTimerEndAt - Date.now();
        if (remMs <= 0) {
            clearInterval(sleepTimerHandle);
            if (badge) badge.textContent = 'Apagado';
            closeVideoPlayer();
            showToast('💤 Temporizador finalizado: reproducción detenida');
        } else if (badge) {
            const minsLeft = Math.ceil(remMs / 60000);
            badge.textContent = `${minsLeft} min`;
        }
    }, 5000);
    if (badge) badge.textContent = `${minutes} min`;
}

// --- MODALES DE AÑADIR / EDITAR / BORRAR ---
function openAddModal(defaultTab = 'playlist') {
    document.getElementById('addModal').classList.remove('hidden');
    const sel = document.getElementById('newChannelTargetPlaylist');
    sel.innerHTML = '';
    if (state.playlists.length === 0) {
        const opt = document.createElement('option');
        opt.value = '__create_default__';
        opt.textContent = 'Mis Canales (se creará automáticamente)';
        sel.appendChild(opt);
    } else {
        state.playlists.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = p.name;
            sel.appendChild(opt);
        });
        if (openedPlaylistId && !openedPlaylistId.startsWith('__')) sel.value = openedPlaylistId;
    }
    switchAddTab(defaultTab);
}

function closeAddModal() {
    document.getElementById('addModal').classList.add('hidden');
}

function switchAddTab(tab) {
    const map = {
        playlist: [document.getElementById('addTabPlaylist'), document.getElementById('addFormPlaylist')],
        channel: [document.getElementById('addTabChannel'), document.getElementById('addFormChannel')],
        paste: [document.getElementById('addTabPaste'), document.getElementById('addFormPaste')]
    };
    Object.keys(map).forEach(k => {
        const [btn, form] = map[k];
        if (k === tab) {
            btn.style.borderColor = 'var(--accent)';
            btn.style.color = 'var(--accent)';
            form.classList.remove('hidden');
        } else {
            btn.style.borderColor = 'transparent';
            btn.style.color = 'var(--text-sub)';
            form.classList.add('hidden');
        }
    });
}

async function createAndStreamPlaylistFromUrl(name, rawUrl) {
    const cleanUrl = normalizePlaylistSourceUrl(rawUrl);
    const newPl = {
        id: 'pl_' + Date.now(),
        name,
        url: cleanUrl,
        hasEpgBadge: false,
        locked: false,
        lastUpdated: new Date().toISOString(),
        channels: []
    };

    state.playlists.push(newPl);
    loadingPlaylistsSet.add(newPl.id);
    await saveStateAsync();
    openPlaylistChannels(newPl.id);
    showToast(`⏳ Cargando canales de "${name}"...`);

    const txt = await fetchTextWithCascade(cleanUrl);
    if (!txt) {
        loadingPlaylistsSet.delete(newPl.id);
        renderCurrentScreen();
        showToast('⚠️ No se pudo descargar la lista desde esa URL');
        return newPl;
    }

    let parsed = [];
    try {
        parsed = parsePlaylistContent(txt);
    } catch (err) {
        loadingPlaylistsSet.delete(newPl.id);
        renderCurrentScreen();
        showToast('⚠️ Formato de lista no reconocido');
        return newPl;
    }

    if (!parsed.length) {
        loadingPlaylistsSet.delete(newPl.id);
        renderCurrentScreen();
        showToast('⚠️ La lista no contiene canales');
        return newPl;
    }

    // Vuelca los canales en lotes para que se vean ir cargando en pantalla
    const batchSize = 150;
    newPl.channels = [];
    for (let i = 0; i < parsed.length; i += batchSize) {
        newPl.channels.push(...parsed.slice(i, i + batchSize));
        if (currentView === 'channels' && openedPlaylistId === newPl.id) {
            renderChannelsScreen();
        } else if (currentView === 'playlists') {
            renderPlaylistsScreen();
        }
        await new Promise(r => setTimeout(r, 25));
    }

    loadingPlaylistsSet.delete(newPl.id);
    await saveStateAsync();
    renderCurrentScreen();
    showToast(`✅ ${newPl.channels.length} canales cargados y guardados en "${name}"`);
    return newPl;
}

async function submitNewPlaylist(e) {
    e.preventDefault();
    const name = document.getElementById('newPlaylistName').value.trim();
    const url = document.getElementById('newPlaylistUrl').value.trim();
    if (!name || !url) return;
    if (!/^https?:\/\//i.test(url)) {
        showToast('La URL debe empezar por http:// o https://');
        return;
    }

    e.target.reset();
    closeAddModal();
    await createAndStreamPlaylistFromUrl(name, url);
}

async function reloadSpecificPlaylist(playlistId) {
    const pl = state.playlists.find(p => p.id === playlistId);
    if (!pl || pl.url.startsWith('local://')) return;

    loadingPlaylistsSet.add(pl.id);
    renderCurrentScreen();
    showToast(`⏳ Cargando canales de ${pl.name}...`);

    const txt = await fetchTextWithCascade(pl.url);
    if (txt) {
        try {
            const parsed = parsePlaylistContent(txt);
            if (parsed.length > 0) {
                const manual = (pl.channels || []).filter(c => c.isManual);
                pl.channels = [...manual];
                const batchSize = 150;
                for (let i = 0; i < parsed.length; i += batchSize) {
                    pl.channels.push(...parsed.slice(i, i + batchSize));
                    if (currentView === 'channels' && openedPlaylistId === pl.id) {
                        renderChannelsScreen();
                    }
                    await new Promise(r => setTimeout(r, 25));
                }
                pl.lastUpdated = new Date().toISOString();
                loadingPlaylistsSet.delete(pl.id);
                await saveStateAsync();
                renderCurrentScreen();
                showToast(`✅ ${pl.channels.length} canales cargados y guardados`);
                return;
            }
        } catch (err) {}
    }
    loadingPlaylistsSet.delete(pl.id);
    renderCurrentScreen();
    showToast('❌ No se pudo descargar la lista desde esa URL');
}

async function submitNewChannel(e) {
    e.preventDefault();
    const plId = document.getElementById('newChannelTargetPlaylist').value;
    const name = document.getElementById('newChannelName').value.trim();
    const url = document.getElementById('newChannelUrl').value.trim();
    const group = document.getElementById('newChannelGroup').value.trim().toUpperCase() || 'GENERAL';
    const logo = document.getElementById('newChannelLogo').value.trim();

    if (!name || !url) return;

    let pl = state.playlists.find(p => p.id === plId);
    if (!pl) {
        pl = {
            id: 'pl_manual_' + Date.now(),
            name: 'Mis Canales',
            url: 'local://canales-manuales',
            hasEpgBadge: false,
            locked: false,
            channels: []
        };
        state.playlists.push(pl);
    }

    pl.channels.unshift({ id: 'ch_' + Date.now(), name, url, group, logo, isManual: true });
    await saveStateAsync();
    closeAddModal();
    e.target.reset();
    openPlaylistChannels(pl.id);
    showToast(`✅ Canal "${name}" guardado`);
}

function loadLocalM3UFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const listName = document.getElementById('pastePlaylistName').value.trim() || file.name.replace(/\.(m3u8?|txt|json)$/i, '');
    document.getElementById('pastePlaylistName').value = listName;

    showToast('Procesando archivo...');
    const reader = new FileReader();
    reader.onload = async (ev) => {
        const content = ev.target.result || '';
        try {
            const channels = parsePlaylistContent(content);
            if (channels.length > 0) {
                const newPl = {
                    id: 'pl_local_' + Date.now(),
                    name: listName,
                    url: 'local://' + file.name,
                    hasEpgBadge: false,
                    locked: false,
                    channels
                };
                state.playlists.push(newPl);
                await saveStateAsync();
                closeAddModal();
                openPlaylistChannels(newPl.id);
                showToast(`✅ ${channels.length} canales cargados y guardados`);
                return;
            }
        } catch (err) {}
        document.getElementById('pasteM3UTextarea').value = content.slice(0, 50000);
        showToast('No se detectaron enlaces http/https válidos en el archivo');
    };
    reader.readAsText(file);
}

async function submitPasteM3U(e) {
    e.preventDefault();
    const name = document.getElementById('pastePlaylistName').value.trim();
    const raw = document.getElementById('pasteM3UTextarea').value.trim();
    if (!name || !raw) return;

    try {
        const channels = parsePlaylistContent(raw);
        if (channels.length === 0) {
            showToast('No se encontraron canales válidos en el texto');
            return;
        }
        const newPl = { id: 'pl_local_' + Date.now(), name, url: 'local://archivo-m3u', hasEpgBadge: false, locked: false, channels };
        state.playlists.push(newPl);
        await saveStateAsync();
        closeAddModal();
        e.target.reset();
        openPlaylistChannels(newPl.id);
        showToast(`✅ ${channels.length} canales guardados`);
    } catch (err) {
        showToast('❌ ' + (err.message || 'Formato no reconocido'));
    }
}

function openEditPlaylistModal(plId) {
    const pl = state.playlists.find(p => p.id === plId);
    if (!pl) return;
    editContext = { type: 'playlist', plId };
    document.getElementById('editModalTitle').textContent = 'Renombrar / Editar Lista';
    document.getElementById('editNameInput').value = pl.name;
    const urlField = document.getElementById('editUrlField');
    const urlInp = document.getElementById('editUrlInput');
    if (pl.url.startsWith('local://')) {
        urlField.classList.add('hidden');
        urlInp.required = false;
    } else {
        urlField.classList.remove('hidden');
        urlInp.required = true;
        urlInp.value = pl.url;
    }
    document.getElementById('editGroupField').classList.add('hidden');
    document.getElementById('editModal').classList.remove('hidden');
}

function openEditChannelModal(plId, chId) {
    const pl = state.playlists.find(p => p.id === plId);
    const ch = pl ? (pl.channels || []).find(c => c.id === chId) : null;
    if (!ch) return;
    editContext = { type: 'channel', plId, chId };
    document.getElementById('editModalTitle').textContent = 'Renombrar / Editar Canal';
    document.getElementById('editNameInput').value = ch.name;
    document.getElementById('editUrlField').classList.remove('hidden');
    document.getElementById('editUrlInput').required = true;
    document.getElementById('editUrlInput').value = ch.url;
    document.getElementById('editGroupField').classList.remove('hidden');
    document.getElementById('editGroupInput').value = ch.group || 'GENERAL';
    document.getElementById('editModal').classList.remove('hidden');
}

function closeEditModal() {
    document.getElementById('editModal').classList.add('hidden');
    editContext = null;
}

async function submitEditForm(e) {
    e.preventDefault();
    if (!editContext) return;
    const name = document.getElementById('editNameInput').value.trim();
    const url = document.getElementById('editUrlInput').value.trim();
    const group = document.getElementById('editGroupInput').value.trim().toUpperCase();

    const pl = state.playlists.find(p => p.id === editContext.plId);
    if (!pl || !name) return;

    if (editContext.type === 'playlist') {
        pl.name = name;
        if (!pl.url.startsWith('local://') && url) pl.url = normalizePlaylistSourceUrl(url);
    } else {
        const ch = (pl.channels || []).find(c => c.id === editContext.chId);
        if (ch) {
            ch.name = name;
            if (url) ch.url = url;
            if (group) ch.group = group;
        }
    }
    await saveStateAsync();
    closeEditModal();
    renderCurrentScreen();
    showToast('Cambios guardados');
}

function promptDeletePlaylist(plId) {
    const pl = state.playlists.find(p => p.id === plId);
    if (!pl) return;
    deleteContext = { type: 'playlist', plId };
    document.getElementById('confirmDeleteMsg').textContent = `¿Seguro que quieres borrar la lista "${pl.name}"?`;
    document.getElementById('confirmDeleteModal').classList.remove('hidden');
}

function promptDeleteChannel(plId, chId) {
    const pl = state.playlists.find(p => p.id === plId);
    const ch = pl ? (pl.channels || []).find(c => c.id === chId) : null;
    if (!ch) return;
    deleteContext = { type: 'channel', plId, chId };
    document.getElementById('confirmDeleteMsg').textContent = `¿Quieres quitar el canal "${ch.name}"?`;
    document.getElementById('confirmDeleteModal').classList.remove('hidden');
}

function closeConfirmDeleteModal() {
    document.getElementById('confirmDeleteModal').classList.add('hidden');
    deleteContext = null;
}

async function executeDeleteConfirmed() {
    if (!deleteContext) return;
    if (deleteContext.type === 'playlist') {
        state.playlists = state.playlists.filter(p => p.id !== deleteContext.plId);
        if (openedPlaylistId === deleteContext.plId) navigateToPlaylistsView();
        showToast('Lista eliminada');
    } else {
        const pl = state.playlists.find(p => p.id === deleteContext.plId);
        if (pl) pl.channels = pl.channels.filter(c => c.id !== deleteContext.chId);
        showToast('Canal quitado');
    }
    await saveStateAsync();
    closeConfirmDeleteModal();
    renderCurrentScreen();
}

function openSideDrawer() {
    document.getElementById('sideDrawerOverlay').classList.remove('hidden');
}

function closeSideDrawer() {
    document.getElementById('sideDrawerOverlay').classList.add('hidden');
}

function toggleSearchBar() {
    const titleBlock = document.getElementById('headerTitleBlock');
    const searchBlock = document.getElementById('headerSearchBlock');
    if (searchBlock.classList.contains('hidden')) {
        titleBlock.classList.add('hidden');
        searchBlock.classList.remove('hidden');
        document.getElementById('globalSearchInput').focus();
    } else {
        closeSearchBar();
    }
}

function closeSearchBar() {
    searchFilter = '';
    visibleChannelsLimit = 120;
    const inp = document.getElementById('globalSearchInput');
    if (inp) inp.value = '';
    document.getElementById('headerSearchBlock').classList.add('hidden');
    document.getElementById('headerTitleBlock').classList.remove('hidden');
    renderCurrentScreen();
}

function handleSearchInput(val) {
    searchFilter = val.trim();
    visibleChannelsLimit = 120;
    renderCurrentScreen();
}

function toggleHeaderOverflowMenu(e) {
    e.stopPropagation();
    const menu = document.getElementById('headerOverflowMenu');
    const wasHidden = menu.classList.contains('hidden');
    closeAllMenus();
    if (wasHidden) menu.classList.remove('hidden');
}

function toggleRowContextMenu(e, menuKey) {
    e.stopPropagation();
    const el = document.getElementById('menu_' + menuKey);
    if (!el) return;
    const wasHidden = el.classList.contains('hidden');
    closeAllMenus();
    if (wasHidden) {
        el.classList.remove('hidden');
        openRowMenuId = 'menu_' + menuKey;
    }
}

function closeAllMenus() {
    document.getElementById('headerOverflowMenu')?.classList.add('hidden');
    if (openRowMenuId) {
        const prev = document.getElementById(openRowMenuId);
        if (prev) prev.classList.add('hidden');
        openRowMenuId = null;
    }
}

document.addEventListener('click', () => closeAllMenus());

function openVpnModal() {
    updateVpnModalUI();
    document.getElementById('epgUrlConfigInput').value = state.epgUrl || '';
    document.getElementById('vpnModal').classList.remove('hidden');
}

function closeVpnModal() {
    document.getElementById('vpnModal').classList.add('hidden');
}

async function toggleGlobalProxySetting() {
    state.globalProxy = !state.globalProxy;
    await saveStateAsync();
    updateVpnModalUI();
    showToast(state.globalProxy ? 'Túnel CORS forzado' : 'Modo automático activado');
}

function updateVpnModalUI() {
    const lbl = document.getElementById('vpnStatusLabel');
    const btn = document.getElementById('vpnToggleActionBtn');
    if (state.globalProxy) {
        lbl.textContent = 'Túnel CORS Forzado';
        btn.textContent = 'Pasar a Auto';
    } else {
        lbl.textContent = 'Automático (Inteligente)';
        btn.textContent = 'Forzar Túnel';
    }
}

async function saveAndReloadEpgFromModal() {
    const url = document.getElementById('epgUrlConfigInput').value.trim();
    state.epgUrl = url;
    await saveStateAsync();
    closeVpnModal();
    if (url) await loadEpgGuide(url, false);
    else showToast('URL de guía EPG borrada');
}

async function resetDefaultSettings() {
    state = JSON.parse(JSON.stringify(DEFAULT_DATA));
    await saveStateAsync();
    applySkinById(state.skinId);
    applyTvUiMode(false);
    navigateToPlaylistsView();
    showToast('Todas las listas han sido vaciadas');
}

function showToast(msg) {
    const t = document.getElementById('toastNotification');
    if (!t) return;
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => t.classList.add('hidden'), 3500);
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveDpadSelection(1);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveDpadSelection(-1);
    } else if (e.key === 'Enter' && dpadIndex >= 0) {
        e.preventDefault();
        activateDpadSelection();
    } else if (e.key === 'Escape' || e.key === 'Backspace') {
        if (currentView === 'channels') {
            e.preventDefault();
            navigateToPlaylistsView();
        }
    } else if (e.key.toLowerCase() === 'f') {
        togglePlayerFullscreen();
    } else if (e.key.toLowerCase() === 'm') {
        const video = document.getElementById('html5VideoPlayer');
        if (video) video.muted = !video.muted;
    } else if (e.key === 'PageUp') {
        zapChannel(-1);
    } else if (e.key === 'PageDown') {
        zapChannel(1);
    }
});

window.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const remoteRoom = params.get('remote');

    if (remoteRoom) {
        document.getElementById('mainAppShell').classList.add('hidden');
        document.getElementById('mobileRemoteModeView').classList.remove('hidden');
        document.getElementById('remoteRoomLabel').textContent = `Sala: ${remoteRoom}`;
        return;
    }

    if (IS_LOCAL_OPAQUE_ORIGIN) {
        document.getElementById('contentUriWarningBar').classList.remove('hidden');
    }

    state = await loadStateAsync();
    try { await saveStateAsync(); }
    catch (storageError) { console.warn('[IPTV] Sin persistencia:', storageError); }

    applySkinById(state.skinId);
    applyTvUiMode(state.tvLargeUi);
    syncEngineButtonsUI(state.preferredEngine || state.defaultStartEngine || 'iframe');
    initPlayerTouchGestures();
    navigateToPlaylistsView();
    startListeningRemoteCommands();

    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    if (state.epgUrl) {
        loadEpgGuide(state.epgUrl, true);
    }
});
