/* =========================================================================
   REPRODUCTOR AVANZADO: HLS.JS, MPEG-TS, DASH.JS, NATIVO, IFRAME,
   PIP, ASPECT RATIO, PISTAS AUDIO/SUBS, GESTOS TÁCTILES Y AUTO-RECONEXIÓN
   ========================================================================= */
const IS_LOCAL_OPAQUE_ORIGIN = (
    window.location.protocol === 'content:' ||
    window.location.protocol === 'file:' ||
    window.origin === 'null'
);

const CORS_TUNNELS = [
    { name: 'Directo', wrap: (u) => u },
    { name: 'Túnel AllOrigins', wrap: (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}` },
    { name: 'Túnel CorsProxy', wrap: (u) => `https://corsproxy.io/?url=${encodeURIComponent(u)}` },
    { name: 'Túnel CodeTabs', wrap: (u) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}` }
];

const ASPECT_MODES = [
    { id: 'contain', label: 'Ajustar (Original)' },
    { id: 'cover', label: 'Zoom (Llenar)' },
    { id: 'fill', label: 'Estirar (16:9)' }
];

let currentAspectIdx = 0;
let hlsInstance = null;
let mpegtsPlayer = null;
let dashPlayer = null;
let autoRetryTimer = null;
let videoBrightness = 1;

function getEngineLabel(mode) {
    const labels = {
        iframe: 'Web (.html)',
        hls: 'HLS.js',
        mpegts: 'MPEG-TS',
        dash: 'DASH (.mpd)',
        native: 'Nativo'
    };
    return labels[mode] || 'Web (.html)';
}

function detectPlaybackMode(url) {
    const lower = (url || '').toLowerCase();
    if (lower.includes('.mpd')) return 'dash';
    if (lower.includes('.m3u8') || lower.includes('m3u8') || lower.includes('/hls/')) return 'hls';
    if (lower.endsWith('.ts') || lower.includes('.ts?') || lower.includes('/stream/') || lower.includes('/live/')) return 'mpegts';
    if (/\.(mp4|mkv|webm|mov)(\?|$)/i.test(lower)) return 'native';
    if (/^https?:\/\/[^\/]+:\d+\//i.test(lower) && !/\.(html|htm|php)(\?|$)/i.test(lower)) return 'hls';

    if (state.preferredEngine && ['iframe', 'hls', 'mpegts', 'dash', 'native'].includes(state.preferredEngine)) {
        return state.preferredEngine;
    }
    if (state.defaultStartEngine && ['iframe', 'hls', 'mpegts', 'dash', 'native'].includes(state.defaultStartEngine)) {
        return state.defaultStartEngine;
    }
    return 'hls';
}

function syncEngineButtonsUI(activeMode) {
    const buttons = document.querySelectorAll('[data-engine-btn]');
    buttons.forEach(btn => {
        const isSelected = btn.getAttribute('data-engine-btn') === activeMode;
        btn.className = isSelected
            ? 'px-2 py-0.5 rounded bg-sky-500 text-slate-950 font-extrabold shadow'
            : 'px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold';
    });
    const lbl = document.getElementById('activeMemoryEngineLabel');
    if (lbl) lbl.textContent = `Motor: ${getEngineLabel(activeMode)}`;
}

async function setDefaultStartEngine(mode) {
    state.defaultStartEngine = mode;
    state.preferredEngine = mode;
    await saveStateAsync();
    syncEngineButtonsUI(mode);
    showToast(`🚀 Motor fijado: ${getEngineLabel(mode)}`);
    if (currentPlayingChannel) launchPlayerEngine(mode, false);
}

function playChannelById(playlistId, channelId) {
    if (playlistId === '__favorites__') {
        const ch = (state.favorites || []).find(c => c.id === channelId);
        if (ch) playChannel(ch);
        return;
    }
    if (playlistId === '__recents__') {
        const ch = (state.recents || []).find(c => c.id === channelId);
        if (ch) playChannel(ch);
        return;
    }
    const pl = state.playlists.find(p => p.id === playlistId);
    const ch = pl ? (pl.channels || []).find(c => c.id === channelId) : null;
    if (ch) playChannel(ch);
}

function playChannel(channel) {
    currentPlayingChannel = channel;
    activeTunnelIndex = state.globalProxy ? 1 : 0;
    recordRecentChannel(channel).catch(() => {});

    const panel = document.getElementById('activePlayerPanel');
    panel.classList.remove('hidden');
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    document.getElementById('playerChannelName').textContent = channel.name;
    document.getElementById('playerUrlCaption').textContent = channel.url;
    document.getElementById('playerExternalIntentBtn').href = channel.url;
    document.getElementById('fallbackOpenExternalBtn').href = channel.url;

    const chosenMode = detectPlaybackMode(channel.url);
    syncEngineButtonsUI(chosenMode);
    updateTracksSelectors();
    renderCurrentScreen();
    launchPlayerEngine(chosenMode, chosenMode !== 'iframe');
}

function destroyActiveEngines() {
    clearTimeout(autoRetryTimer);
    if (hlsInstance) {
        try { hlsInstance.destroy(); } catch (e) {}
        hlsInstance = null;
    }
    if (mpegtsPlayer) {
        try {
            mpegtsPlayer.pause();
            mpegtsPlayer.unload();
            mpegtsPlayer.detachMediaElement();
            mpegtsPlayer.destroy();
        } catch (e) {}
        mpegtsPlayer = null;
    }
    if (dashPlayer) {
        try { dashPlayer.reset(); } catch (e) {}
        dashPlayer = null;
    }
}

function createTunnelHlsLoader(tunnelIndex) {
    const tunnel = CORS_TUNNELS[tunnelIndex] || CORS_TUNNELS[0];
    const BaseLoader = Hls.DefaultConfig.loader;

    return class TunnelLoader extends BaseLoader {
        load(context, config, callbacks) {
            const originalUrl = context.url;
            if (tunnelIndex > 0 && originalUrl && !originalUrl.startsWith('blob:') && !originalUrl.startsWith('data:')) {
                if (!originalUrl.includes('allorigins.win') && !originalUrl.includes('corsproxy.io') && !originalUrl.includes('codetabs.com')) {
                    context.url = tunnel.wrap(originalUrl);
                }
            }
            const origSuccess = callbacks.onSuccess;
            callbacks.onSuccess = (response, stats, ctx, networkDetails) => {
                if (tunnelIndex > 0) response.url = originalUrl;
                origSuccess(response, stats, ctx, networkDetails);
            };
            super.load(context, config, callbacks);
        }
    };
}

function launchPlayerEngine(mode, autoEscalate = false) {
    if (!currentPlayingChannel) return;

    const video = document.getElementById('html5VideoPlayer');
    const iframe = document.getElementById('webIframePlayer');
    const fallback = document.getElementById('playerFallbackOverlay');
    const badge = document.getElementById('playerEngineBadge');

    destroyActiveEngines();
    video.pause();
    video.removeAttribute('src');
    video.load();
    iframe.src = 'about:blank';
    fallback.classList.add('hidden');
    updateTracksSelectors();

    const rawUrl = currentPlayingChannel.url;
    const tunnel = CORS_TUNNELS[activeTunnelIndex] || CORS_TUNNELS[0];
    const tunneledUrl = tunnel.wrap(rawUrl);

    if (mode === 'iframe') {
        badge.textContent = 'WEB / HTML';
        video.classList.add('hidden');
        iframe.classList.remove('hidden');
        iframe.src = rawUrl;
        return;
    }

    iframe.classList.add('hidden');
    video.classList.remove('hidden');

    if (mode === 'hls') {
        badge.textContent = activeTunnelIndex > 0 ? `HLS (${tunnel.name})` : 'HLS.JS';
        if (typeof Hls !== 'undefined' && Hls.isSupported()) {
            const hlsConfig = {
                enableWorker: !IS_LOCAL_OPAQUE_ORIGIN,
                lowLatencyMode: false,
                manifestLoadingMaxRetry: 1,
                levelLoadingMaxRetry: 1,
                fragLoadingMaxRetry: 2,
                xhrSetup: (xhr) => { xhr.withCredentials = false; }
            };
            if (activeTunnelIndex > 0) hlsConfig.loader = createTunnelHlsLoader(activeTunnelIndex);

            hlsInstance = new Hls(hlsConfig);
            hlsInstance.loadSource(rawUrl);
            hlsInstance.attachMedia(video);

            hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
                updateTracksSelectors();
                video.play().catch(() => {});
            });

            hlsInstance.on(Hls.Events.AUDIO_TRACKS_UPDATED, () => updateTracksSelectors());
            hlsInstance.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, () => updateTracksSelectors());

            hlsInstance.on(Hls.Events.ERROR, (ev, data) => {
                if (data.fatal) {
                    if (autoEscalate) {
                        if (activeTunnelIndex < 2) {
                            activeTunnelIndex++;
                            launchPlayerEngine('hls', true);
                            return;
                        }
                        activeTunnelIndex = 0;
                        launchPlayerEngine('mpegts', true);
                    } else if (state.autoRetryStream) {
                        scheduleAutoRetry('hls');
                    } else {
                        showFallbackWithReason();
                    }
                }
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = tunneledUrl;
            video.onerror = () => showFallbackWithReason();
            video.play().catch(() => {});
        } else {
            showFallbackWithReason();
        }
    } else if (mode === 'dash') {
        badge.textContent = 'DASH (.MPD)';
        if (typeof dashjs !== 'undefined') {
            dashPlayer = dashjs.MediaPlayer().create();
            dashPlayer.initialize(video, tunneledUrl, true);
            dashPlayer.on(dashjs.MediaPlayer.events.ERROR, () => showFallbackWithReason());
        } else {
            showFallbackWithReason();
        }
    } else if (mode === 'mpegts') {
        badge.textContent = activeTunnelIndex > 0 ? `TS (${tunnel.name})` : 'MPEG-TS';
        if (typeof mpegts !== 'undefined' && mpegts.getFeatureList().mseLivePlayback) {
            mpegtsPlayer = mpegts.createPlayer({ type: 'mpegts', isLive: true, url: tunneledUrl });
            mpegtsPlayer.attachMediaElement(video);
            mpegtsPlayer.load();
            mpegtsPlayer.play().catch(() => {});
            mpegtsPlayer.on(mpegts.Events.ERROR, () => {
                if (autoEscalate) launchPlayerEngine('native', false);
                else showFallbackWithReason();
            });
        } else {
            launchPlayerEngine('native', false);
        }
    } else {
        badge.textContent = 'NATIVO';
        video.src = tunneledUrl;
        video.onerror = () => showFallbackWithReason();
        video.play().catch(() => {});
    }
}

function scheduleAutoRetry(mode) {
    clearTimeout(autoRetryTimer);
    showToast('🔄 Señal inestable, reintentando en 4s...');
    autoRetryTimer = setTimeout(() => {
        if (currentPlayingChannel) {
            activeTunnelIndex = (activeTunnelIndex + 1) % CORS_TUNNELS.length;
            launchPlayerEngine(mode, false);
        }
    }, 4000);
}

function showFallbackWithReason() {
    const fallback = document.getElementById('playerFallbackOverlay');
    const reasonEl = document.getElementById('fallbackReasonText');
    fallback.classList.remove('hidden');

    if (IS_LOCAL_OPAQUE_ORIGIN) {
        reasonEl.textContent = 'Android bloquea cookies/CORS al abrir el HTML desde content://. Ábrelo desde tu servidor web o pulsa "Abrir fuera / VLC".';
    } else if (window.location.protocol === 'https:' && currentPlayingChannel && currentPlayingChannel.url.startsWith('http://')) {
        reasonEl.textContent = 'El navegador bloquea streams HTTP sin cifrar dentro de una web HTTPS. Pulsa "Abrir fuera / VLC" o prueba otro Túnel CORS.';
    } else {
        reasonEl.textContent = 'El canal no respondió o bloquea la reproducción incrustada. Prueba otro Túnel CORS o ábrelo fuera.';
    }
}

async function forcePlayerMode(mode) {
    state.preferredEngine = mode;
    await saveStateAsync();
    syncEngineButtonsUI(mode);
    showToast(`💾 Motor: ${getEngineLabel(mode)}`);
    if (currentPlayingChannel) launchPlayerEngine(mode, false);
}

function cycleNextTunnelProxy() {
    if (!currentPlayingChannel) return;
    activeTunnelIndex = (activeTunnelIndex + 1) % CORS_TUNNELS.length;
    const tunnel = CORS_TUNNELS[activeTunnelIndex];
    showToast(`🛡️ Probando: ${tunnel.name}`);
    launchPlayerEngine(detectPlaybackMode(currentPlayingChannel.url), false);
}

function closeVideoPlayer() {
    destroyActiveEngines();
    const video = document.getElementById('html5VideoPlayer');
    video.pause();
    video.removeAttribute('src');
    document.getElementById('webIframePlayer').src = 'about:blank';
    document.getElementById('activePlayerPanel').classList.add('hidden');
    currentPlayingChannel = null;
    renderCurrentScreen();
}

function zapChannel(offset) {
    let list = [];
    if (openedPlaylistId === '__favorites__') list = state.favorites || [];
    else if (openedPlaylistId === '__recents__') list = state.recents || [];
    else {
        const pl = state.playlists.find(p => p.id === openedPlaylistId) || state.playlists[0];
        list = pl ? (pl.channels || []) : [];
    }
    if (!list.length) return;
    if (!currentPlayingChannel) {
        playChannel(list[0]);
        return;
    }
    const idx = list.findIndex(c => c.url === currentPlayingChannel.url);
    const next = (idx + offset + list.length) % list.length;
    playChannel(list[next]);
}

function togglePlayerFullscreen() {
    const vp = document.getElementById('playerViewport');
    if (!document.fullscreenElement) vp.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
}

async function togglePictureInPicture() {
    const video = document.getElementById('html5VideoPlayer');
    if (!video || video.classList.contains('hidden')) {
        showToast('PiP solo está disponible en reproducción de vídeo directo');
        return;
    }
    try {
        if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
        } else if (document.pictureInPictureEnabled) {
            await video.requestPictureInPicture();
        } else {
            showToast('Tu navegador no soporta Picture-in-Picture');
        }
    } catch (err) {
        showToast('No se pudo activar Picture-in-Picture');
    }
}

function cycleAspectRatio() {
    const video = document.getElementById('html5VideoPlayer');
    if (!video) return;
    currentAspectIdx = (currentAspectIdx + 1) % ASPECT_MODES.length;
    const mode = ASPECT_MODES[currentAspectIdx];
    video.classList.remove('aspect-contain', 'aspect-cover', 'aspect-fill');
    video.classList.add('aspect-' + mode.id);
    showToast(`📐 Formato: ${mode.label}`);
}

function updateTracksSelectors() {
    const audioSel = document.getElementById('playerAudioTrackSelect');
    const subSel = document.getElementById('playerSubTrackSelect');
    if (!audioSel || !subSel) return;

    if (hlsInstance && Array.isArray(hlsInstance.audioTracks) && hlsInstance.audioTracks.length > 1) {
        audioSel.classList.remove('hidden');
        audioSel.innerHTML = '';
        hlsInstance.audioTracks.forEach((tr, i) => {
            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = `🔊 ${tr.name || tr.lang || 'Audio ' + (i + 1)}`;
            if (i === hlsInstance.audioTrack) opt.selected = true;
            audioSel.appendChild(opt);
        });
    } else {
        audioSel.classList.add('hidden');
    }

    if (hlsInstance && Array.isArray(hlsInstance.subtitleTracks) && hlsInstance.subtitleTracks.length > 0) {
        subSel.classList.remove('hidden');
        subSel.innerHTML = '<option value="-1">💬 Subs: Off</option>';
        hlsInstance.subtitleTracks.forEach((tr, i) => {
            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = `💬 ${tr.name || tr.lang || 'Sub ' + (i + 1)}`;
            if (i === hlsInstance.subtitleTrack) opt.selected = true;
            subSel.appendChild(opt);
        });
    } else {
        subSel.classList.add('hidden');
    }
}

function changeHlsAudioTrack(idxStr) {
    if (hlsInstance) hlsInstance.audioTrack = parseInt(idxStr, 10);
}

function changeHlsSubtitleTrack(idxStr) {
    if (hlsInstance) hlsInstance.subtitleTrack = parseInt(idxStr, 10);
}

function initPlayerTouchGestures() {
    const vp = document.getElementById('playerViewport');
    const video = document.getElementById('html5VideoPlayer');
    const osd = document.getElementById('playerGestureOsd');
    if (!vp || !video || !osd) return;

    let startY = 0;
    let startX = 0;
    let side = null;
    let osdTimer = null;

    const showOsd = (text) => {
        osd.textContent = text;
        osd.classList.remove('hidden');
        clearTimeout(osdTimer);
        osdTimer = setTimeout(() => osd.classList.add('hidden'), 1100);
    };

    vp.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        const rect = vp.getBoundingClientRect();
        startX = e.touches[0].clientX - rect.left;
        startY = e.touches[0].clientY;
        side = startX < rect.width / 2 ? 'left' : 'right';
    }, { passive: true });

    vp.addEventListener('touchmove', (e) => {
        if (!side || e.touches.length !== 1) return;
        const deltaY = startY - e.touches[0].clientY;
        if (Math.abs(deltaY) < 12) return;
        startY = e.touches[0].clientY;

        if (side === 'right') {
            video.volume = Math.min(1, Math.max(0, video.volume + deltaY * 0.005));
            showOsd(`🔊 Volumen: ${Math.round(video.volume * 100)}%`);
        } else {
            videoBrightness = Math.min(1.4, Math.max(0.35, videoBrightness + deltaY * 0.004));
            video.style.filter = `brightness(${videoBrightness.toFixed(2)})`;
            showOsd(`☀️ Brillo: ${Math.round(videoBrightness * 100)}%`);
        }
    }, { passive: true });

    vp.addEventListener('touchend', () => { side = null; }, { passive: true });
    vp.addEventListener('dblclick', () => togglePlayerFullscreen());
}
