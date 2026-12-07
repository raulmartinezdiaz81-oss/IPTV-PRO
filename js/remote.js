/* =========================================================================
   MANDO REMOTO QR BIDIRECCIONAL (CRUCETA D-PAD TV + ENVÍO DE CANALES/LISTAS)
   ========================================================================= */
let remoteEventSource = null;

function getRemoteControlUrl() {
    const base = window.location.href.split('?')[0].split('#')[0];
    return `${base}?remote=${encodeURIComponent(state.roomId)}`;
}

function openQrRemoteModal() {
    const modal = document.getElementById('qrRemoteModal');
    modal.classList.remove('hidden');

    const remoteUrl = getRemoteControlUrl();
    document.getElementById('qrRoomCodeDisplay').textContent = state.roomId;
    document.getElementById('qrShareUrlInput').value = remoteUrl;

    const box = document.getElementById('qrCodeCanvasBox');
    box.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
        new QRCode(box, {
            text: remoteUrl,
            width: 184,
            height: 184,
            colorDark: '#0F172A',
            colorLight: '#FFFFFF',
            correctLevel: QRCode.CorrectLevel.M
        });
    }
}

function closeQrRemoteModal() {
    document.getElementById('qrRemoteModal').classList.add('hidden');
}

function copyQrRemoteUrl() {
    const input = document.getElementById('qrShareUrlInput');
    input.select();
    input.setSelectionRange(0, 99999);
    navigator.clipboard?.writeText(input.value).catch(() => document.execCommand('copy'));
    showToast('📋 Enlace del mando copiado');
}

function startListeningRemoteCommands() {
    if (remoteEventSource) {
        try { remoteEventSource.close(); } catch (e) {}
    }
    try {
        remoteEventSource = new EventSource(`https://ntfy.sh/${encodeURIComponent(state.roomId)}/sse`);
        remoteEventSource.onopen = () => {
            const badge = document.getElementById('qrConnectedBadge');
            if (badge) badge.classList.remove('hidden');
        };
        remoteEventSource.onmessage = (event) => {
            try {
                const envelope = JSON.parse(event.data);
                if (!envelope || !envelope.message) return;
                const cmd = JSON.parse(envelope.message);
                handleIncomingRemoteCommand(cmd);
            } catch (err) {}
        };
    } catch (e) {}
}

async function handleIncomingRemoteCommand(cmd) {
    if (!cmd || !cmd.action) return;
    const video = document.getElementById('html5VideoPlayer');

    if (cmd.action === 'PLAY_URL' && cmd.url) {
        const ch = {
            id: 'remote_' + Date.now(),
            name: cmd.name || guessNameFromUrl(cmd.url),
            url: cmd.url.trim(),
            group: 'MÓVIL QR',
            logo: ''
        };
        playChannel(ch);
        showToast(`📱 Reproduciendo: ${ch.name}`);
    } else if (cmd.action === 'ADD_CHANNEL' && cmd.url) {
        let targetPl = state.playlists[0];
        if (!targetPl) {
            targetPl = {
                id: 'pl_manual_' + Date.now(),
                name: 'Mis Canales',
                url: 'local://canales-manuales',
                hasEpgBadge: false,
                locked: false,
                channels: []
            };
            state.playlists.push(targetPl);
        }
        targetPl.channels.unshift({
            id: 'remote_ch_' + Date.now(),
            name: cmd.name || guessNameFromUrl(cmd.url),
            url: cmd.url.trim(),
            group: 'MÓVIL QR',
            logo: '',
            isManual: true
        });
        await saveStateAsync();
        renderCurrentScreen();
        showToast(`📱 Canal añadido: ${cmd.name || 'Nuevo canal'}`);
    } else if (cmd.action === 'ADD_PLAYLIST' && cmd.url) {
        const newPl = {
            id: 'pl_qr_' + Date.now(),
            name: cmd.name || 'Lista desde Móvil',
            url: normalizePlaylistSourceUrl(cmd.url),
            hasEpgBadge: false,
            locked: false,
            channels: []
        };
        state.playlists.push(newPl);
        await saveStateAsync();
        renderCurrentScreen();
        const txt = await fetchTextWithCascade(newPl.url);
        if (txt) {
            newPl.channels = parsePlaylistContent(txt);
            await saveStateAsync();
            renderCurrentScreen();
            showToast(`✅ ${newPl.channels.length} canales guardados`);
        }
    } else if (cmd.action === 'BATCH_URLS' && cmd.rawText) {
        const channels = parsePlaylistContent(cmd.rawText);
        if (channels.length > 0) {
            const newPl = {
                id: 'pl_batch_' + Date.now(),
                name: 'Envío Móvil (' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + ')',
                url: 'local://envio-movil',
                hasEpgBadge: false,
                locked: false,
                channels
            };
            state.playlists.push(newPl);
            await saveStateAsync();
            renderCurrentScreen();
            showToast(`📱 ${channels.length} enlaces guardados desde el móvil`);
        }
    } else if (cmd.action === 'SEARCH') {
        searchFilter = (cmd.query || '').trim();
        visibleChannelsLimit = 120;
        const inp = document.getElementById('globalSearchInput');
        if (inp) inp.value = searchFilter;
        document.getElementById('headerTitleBlock').classList.add('hidden');
        document.getElementById('headerSearchBlock').classList.remove('hidden');
        renderCurrentScreen();
    } else if (cmd.action === 'NEXT_CH') {
        zapChannel(1);
    } else if (cmd.action === 'PREV_CH') {
        zapChannel(-1);
    } else if (cmd.action === 'TOGGLE_MUTE' && video) {
        video.muted = !video.muted;
        showToast(video.muted ? '🔇 Silenciado' : '🔊 Sonido activado');
    } else if (cmd.action === 'PLAY_PAUSE' && video) {
        if (video.paused) video.play().catch(() => {});
        else video.pause();
    } else if (cmd.action === 'VOL_UP' && video) {
        video.volume = Math.min(1, video.volume + 0.15);
        showToast(`🔊 Volumen: ${Math.round(video.volume * 100)}%`);
    } else if (cmd.action === 'VOL_DOWN' && video) {
        video.volume = Math.max(0, video.volume - 0.15);
        showToast(`🔉 Volumen: ${Math.round(video.volume * 100)}%`);
    } else if (cmd.action === 'FULLSCREEN') {
        togglePlayerFullscreen();
    } else if (cmd.action === 'DPAD_UP') {
        moveDpadSelection(-1);
    } else if (cmd.action === 'DPAD_DOWN') {
        moveDpadSelection(1);
    } else if (cmd.action === 'DPAD_OK') {
        activateDpadSelection();
    } else if (cmd.action === 'DPAD_BACK') {
        if (currentView === 'channels') navigateToPlaylistsView();
    }
}

async function sendRemoteCommand(action) {
    const params = new URLSearchParams(window.location.search);
    const targetRoom = params.get('remote');
    if (!targetRoom) return;

    let payload = { action, ts: Date.now() };
    if (action === 'PLAY_URL' || action === 'ADD_CHANNEL') {
        const name = document.getElementById('remoteChannelName').value.trim();
        const url = document.getElementById('remoteChannelUrl').value.trim();
        if (!url) { showToast('Escribe o pega primero una URL'); return; }
        payload.name = name;
        payload.url = url;
    } else if (action === 'ADD_PLAYLIST') {
        const name = document.getElementById('remotePlaylistName').value.trim();
        const url = document.getElementById('remotePlaylistUrl').value.trim();
        if (!url) { showToast('Escribe la URL de la lista M3U'); return; }
        payload.name = name || 'Lista desde Móvil';
        payload.url = url;
    } else if (action === 'BATCH_URLS') {
        const rawText = document.getElementById('remoteBatchTextarea').value.trim();
        if (!rawText) { showToast('Pega uno o varios enlaces primero'); return; }
        payload.rawText = rawText;
    } else if (action === 'SEARCH') {
        payload.query = document.getElementById('remoteSearchQuery').value.trim();
    }

    try {
        await fetch(`https://ntfy.sh/${encodeURIComponent(targetRoom)}`, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        showToast('✅ Enviado a la pantalla');
    } catch (e) {
        showToast('Error al enviar comando');
    }
}
