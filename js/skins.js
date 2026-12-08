/* =========================================================================
   20 SKINS PERSONALIZABLES
   ========================================================================= */
const APP_SKINS = [
    { id: 'classic_capture', name: '1. IPTV Pro Clásico', headerBg: '#455A64', headerText: '#FFFFFF', headerSub: 'rgba(255,255,255,0.78)', bgMain: '#FAFAFA', bgCard: '#FFFFFF', bgHover: '#F1F5F9', textMain: '#111827', textSub: '#6B7280', accent: '#455A64', accentText: '#FFFFFF', border: '#E5E7EB' },
    { id: 'tivimate_blue', name: '2. TiviMate Dark Blue', headerBg: '#0F172A', headerText: '#F8FAFC', headerSub: '#94A3B8', bgMain: '#0B111E', bgCard: '#131C2E', bgHover: '#1E293B', textMain: '#F1F5F9', textSub: '#94A3B8', accent: '#00B4D8', accentText: '#FFFFFF', border: '#1E293B' },
    { id: 'midnight_oled', name: '3. Midnight OLED', headerBg: '#000000', headerText: '#FFFFFF', headerSub: '#9CA3AF', bgMain: '#000000', bgCard: '#0D1117', bgHover: '#161B22', textMain: '#FFFFFF', textSub: '#8B949E', accent: '#38BDF8', accentText: '#000000', border: '#21262D' },
    { id: 'netflix_crimson', name: '4. Netflix Crimson', headerBg: '#141414', headerText: '#FFFFFF', headerSub: '#A3A3A3', bgMain: '#0A0A0A', bgCard: '#181818', bgHover: '#262626', textMain: '#FFFFFF', textSub: '#A3A3A3', accent: '#E50914', accentText: '#FFFFFF', border: '#262626' },
    { id: 'spotify_emerald', name: '5. Spotify Emerald', headerBg: '#121212', headerText: '#FFFFFF', headerSub: '#B3B3B3', bgMain: '#0D0D0D', bgCard: '#181818', bgHover: '#282828', textMain: '#FFFFFF', textSub: '#B3B3B3', accent: '#1DB954', accentText: '#000000', border: '#282828' },
    { id: 'cyberpunk_neon', name: '6. Cyberpunk Neon', headerBg: '#140829', headerText: '#FCEE09', headerSub: '#C084FC', bgMain: '#0B0417', bgCard: '#160A2E', bgHover: '#231147', textMain: '#F8FAFC', textSub: '#C084FC', accent: '#FCEE09', accentText: '#0B0417', border: '#2E1854' },
    { id: 'barca_blaugrana', name: '7. Barça Blaugrana', headerBg: '#0E1738', headerText: '#EDBB00', headerSub: '#93C5FD', bgMain: '#090F26', bgCard: '#121F4A', bgHover: '#1B2E6B', textMain: '#FFFFFF', textSub: '#93C5FD', accent: '#A50044', accentText: '#EDBB00', border: '#1E3A8A' },
    { id: 'real_madrid_gold', name: '8. Real Madrid Gold', headerBg: '#1E293B', headerText: '#F59E0B', headerSub: '#CBD5E1', bgMain: '#F8FAFC', bgCard: '#FFFFFF', bgHover: '#FEF3C7', textMain: '#0F172A', textSub: '#475569', accent: '#D97706', accentText: '#FFFFFF', border: '#E2E8F0' },
    { id: 'dracula_purple', name: '9. Dracula Purple', headerBg: '#282A36', headerText: '#FF79C6', headerSub: '#BD93F9', bgMain: '#1E1F29', bgCard: '#282A36', bgHover: '#383A4A', textMain: '#F8F8F2', textSub: '#BD93F9', accent: '#BD93F9', accentText: '#1E1F29', border: '#44475A' },
    { id: 'nord_frost', name: '10. Nord Frost', headerBg: '#2E3440', headerText: '#ECEFF4', headerSub: '#88C0D0', bgMain: '#242933', bgCard: '#2E3440', bgHover: '#3B4252', textMain: '#ECEFF4', textSub: '#D8DEE9', accent: '#88C0D0', accentText: '#242933', border: '#434C5E' },
    { id: 'matrix_hacker', name: '11. Matrix Hacker', headerBg: '#040D04', headerText: '#00FF41', headerSub: '#4ADE80', bgMain: '#020602', bgCard: '#071407', bgHover: '#0F260F', textMain: '#D1FAE5', textSub: '#4ADE80', accent: '#00FF41', accentText: '#000000', border: '#143814' },
    { id: 'sunset_orange', name: '12. Sunset Orange', headerBg: '#9A3412', headerText: '#FFFFFF', headerSub: '#FED7AA', bgMain: '#FFF7ED', bgCard: '#FFFFFF', bgHover: '#FFEDD5', textMain: '#1C1917', textSub: '#57534E', accent: '#EA580C', accentText: '#FFFFFF', border: '#FED7AA' },
    { id: 'ocean_teal', name: '13. Ocean Teal', headerBg: '#0F766E', headerText: '#FFFFFF', headerSub: '#99F6E4', bgMain: '#F0FDFA', bgCard: '#FFFFFF', bgHover: '#CCFBF1', textMain: '#134E4A', textSub: '#0F766E', accent: '#0D9488', accentText: '#FFFFFF', border: '#CCFBF1' },
    { id: 'coffee_warm', name: '14. Coffee Warm', headerBg: '#44403C', headerText: '#FAF7F2', headerSub: '#D6D3D1', bgMain: '#F5F0E6', bgCard: '#FAF7F2', bgHover: '#EFE9DD', textMain: '#292524', textSub: '#57534E', accent: '#78350F', accentText: '#FFFFFF', border: '#E7E5E4' },
    { id: 'lavender_soft', name: '15. Lavender Soft', headerBg: '#5B21B6', headerText: '#FFFFFF', headerSub: '#DDD6FE', bgMain: '#F5F3FF', bgCard: '#FFFFFF', bgHover: '#EDE9FE', textMain: '#1E1B4B', textSub: '#5B21B6', accent: '#7C3AED', accentText: '#FFFFFF', border: '#DDD6FE' },
    { id: 'solarized_dark', name: '16. Solarized Dark', headerBg: '#073642', headerText: '#93A1A1', headerSub: '#2AA198', bgMain: '#002B36', bgCard: '#073642', bgHover: '#0D4654', textMain: '#FDF6E3', textSub: '#93A1A1', accent: '#2AA198', accentText: '#FFFFFF', border: '#0D4654' },
    { id: 'solarized_light', name: '17. Solarized Light', headerBg: '#EEE8D5', headerText: '#073642', headerSub: '#586E75', bgMain: '#FDF6E3', bgCard: '#EEE8D5', bgHover: '#E5DEC9', textMain: '#073642', textSub: '#586E75', accent: '#268BD2', accentText: '#FFFFFF', border: '#D6CEB8' },
    { id: 'graphite_industrial', name: '18. Graphite Industrial', headerBg: '#27272A', headerText: '#FAFAFA', headerSub: '#A1A1AA', bgMain: '#18181B', bgCard: '#27272A', bgHover: '#3F3F46', textMain: '#FAFAFA', textSub: '#A1A1AA', accent: '#F97316', accentText: '#FFFFFF', border: '#3F3F46' },
    { id: 'emerald_forest', name: '19. Emerald Forest', headerBg: '#064E3B', headerText: '#ECFDF5', headerSub: '#6EE7B7', bgMain: '#022C22', bgCard: '#064E3B', bgHover: '#065F46', textMain: '#ECFDF5', textSub: '#A7F3D0', accent: '#10B981', accentText: '#022C22', border: '#065F46' },
    { id: 'ruby_velvet', name: '20. Ruby Velvet', headerBg: '#881337', headerText: '#FFF1F2', headerSub: '#FECDD3', bgMain: '#4C0519', bgCard: '#881337', bgHover: '#9F1239', textMain: '#FFF1F2', textSub: '#FDA4AF', accent: '#F43F5E', accentText: '#FFFFFF', border: '#9F1239' }
];

function applySkinById(skinId) {
    const skin = APP_SKINS.find(s => s.id === skinId) || APP_SKINS[0];
    state.skinId = skin.id;

    const r = document.documentElement;
    r.style.setProperty('--header-bg', skin.headerBg);
    r.style.setProperty('--header-text', skin.headerText);
    r.style.setProperty('--header-sub', skin.headerSub);
    r.style.setProperty('--bg-main', skin.bgMain);
    r.style.setProperty('--bg-card', skin.bgCard);
    r.style.setProperty('--bg-hover', skin.bgHover);
    r.style.setProperty('--text-main', skin.textMain);
    r.style.setProperty('--text-sub', skin.textSub);
    r.style.setProperty('--accent', skin.accent);
    r.style.setProperty('--accent-text', skin.accentText);
    r.style.setProperty('--border-color', skin.border);

    const drawerLabel = document.getElementById('drawerActiveSkinName');
    const modalLabel = document.getElementById('skinsModalCurrentLabel');
    if (drawerLabel) drawerLabel.textContent = `Skin: ${skin.name}`;
    if (modalLabel) modalLabel.textContent = `Skin activa: ${skin.name}`;

    saveState();
    renderSkinsGrid();
}

function openSkinsModal() {
    renderSkinsGrid();
    document.getElementById('skinsModal').classList.remove('hidden');
}

function closeSkinsModal() {
    document.getElementById('skinsModal').classList.add('hidden');
}

function renderSkinsGrid() {
    const grid = document.getElementById('skinsGalleryGrid');
    if (!grid) return;
    grid.innerHTML = '';

    APP_SKINS.forEach(skin => {
        const active = skin.id === state.skinId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.onclick = () => {
            applySkinById(skin.id);
            showToast(`🎨 ${skin.name}`);
        };
        btn.className = `p-2.5 rounded-xl border text-left transition flex flex-col gap-2 ${
            active ? 'ring-2 ring-offset-1 scale-[1.02]' : 'opacity-90 hover:opacity-100'
        }`;
        btn.style.backgroundColor = skin.bgCard;
        btn.style.borderColor = active ? skin.accent : skin.border;

        btn.innerHTML = `
            <div class="w-full h-12 rounded-lg overflow-hidden border flex flex-col" style="background-color: ${skin.bgMain}; border-color: ${skin.border};">
                <div class="h-4 px-2 flex items-center justify-between" style="background-color: ${skin.headerBg};">
                    <span class="w-8 h-1.5 rounded-full" style="background-color: ${skin.headerText};"></span>
                    <span class="w-2 h-2 rounded-full" style="background-color: ${skin.accent};"></span>
                </div>
                <div class="flex-1 p-1.5 space-y-1">
                    <div class="h-1.5 w-3/4 rounded" style="background-color: ${skin.textMain}; opacity: 0.75;"></div>
                    <div class="h-1 w-1/2 rounded" style="background-color: ${skin.textSub}; opacity: 0.6;"></div>
                </div>
            </div>
            <div class="flex items-center justify-between gap-1 w-full">
                <span class="text-xs font-bold truncate" style="color: ${skin.textMain};">${skin.name}</span>
                ${active ? '<span class="text-xs font-black text-emerald-500">✓</span>' : ''}
            </div>
        `;
        grid.appendChild(btn);
    });
}
