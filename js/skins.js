/* =========================================================================
   32 SKINS PERSONALIZABLES (COMBINACIONES DE 2 Y 3 TONOS)
   ========================================================================= */
const APP_SKINS = [
    { id: 'classic_capture', name: '1. IPTV Pro Clásico', palette: ['#455A64', '#FFFFFF', '#455A64'], headerBg: '#455A64', headerText: '#FFFFFF', headerSub: 'rgba(255,255,255,0.82)', bgMain: '#F1F5F9', bgCard: '#FFFFFF', bgHover: '#E2E8F0', textMain: '#111827', textSub: '#64748B', accent: '#455A64', accentText: '#FFFFFF', border: '#CBD5E1' },
    { id: 'tivimate_blue', name: '2. TiviMate Dark Blue', palette: ['#0B111E', '#131C2E', '#00B4D8'], headerBg: '#0F172A', headerText: '#F8FAFC', headerSub: '#94A3B8', bgMain: '#0B111E', bgCard: '#131C2E', bgHover: '#1E293B', textMain: '#F1F5F9', textSub: '#94A3B8', accent: '#00B4D8', accentText: '#04121A', border: '#1E293B' },
    { id: 'midnight_oled', name: '3. Midnight OLED', palette: ['#000000', '#0E141B', '#38BDF8'], headerBg: '#000000', headerText: '#FFFFFF', headerSub: '#9CA3AF', bgMain: '#000000', bgCard: '#0E141B', bgHover: '#161F2A', textMain: '#FFFFFF', textSub: '#8B949E', accent: '#38BDF8', accentText: '#000000', border: '#21262D' },
    { id: 'netflix_crimson', name: '4. Netflix Crimson', palette: ['#0A0A0A', '#181818', '#E50914'], headerBg: '#141414', headerText: '#FFFFFF', headerSub: '#A3A3A3', bgMain: '#0A0A0A', bgCard: '#181818', bgHover: '#262626', textMain: '#FFFFFF', textSub: '#A3A3A3', accent: '#E50914', accentText: '#FFFFFF', border: '#2C2C2C' },
    { id: 'spotify_emerald', name: '5. Spotify Emerald', palette: ['#0D0D0D', '#181818', '#1DB954'], headerBg: '#121212', headerText: '#FFFFFF', headerSub: '#B3B3B3', bgMain: '#0D0D0D', bgCard: '#181818', bgHover: '#282828', textMain: '#FFFFFF', textSub: '#B3B3B3', accent: '#1DB954', accentText: '#04140A', border: '#282828' },
    { id: 'cyberpunk_neon', name: '6. Cyberpunk Neon', palette: ['#140829', '#FCEE09', '#A855F7'], headerBg: '#140829', headerText: '#FCEE09', headerSub: '#D8B4FE', bgMain: '#0B0417', bgCard: '#170B30', bgHover: '#24114A', textMain: '#F8FAFC', textSub: '#C084FC', accent: '#FCEE09', accentText: '#0B0417', border: '#3B1E6D' },
    { id: 'barca_blaugrana', name: '7. Barça Blaugrana', palette: ['#0A122E', '#A50044', '#EDBB00'], headerBg: '#0E1738', headerText: '#EDBB00', headerSub: '#93C5FD', bgMain: '#090F26', bgCard: '#13204C', bgHover: '#1C306E', textMain: '#FFFFFF', textSub: '#93C5FD', accent: '#A50044', accentText: '#EDBB00', border: '#253E8C' },
    { id: 'real_madrid_gold', name: '8. Real Madrid Gold', palette: ['#1E293B', '#FFFFFF', '#D97706'], headerBg: '#1E293B', headerText: '#FBBF24', headerSub: '#CBD5E1', bgMain: '#F8FAFC', bgCard: '#FFFFFF', bgHover: '#FEF3C7', textMain: '#0F172A', textSub: '#475569', accent: '#D97706', accentText: '#FFFFFF', border: '#E2E8F0' },
    { id: 'dracula_purple', name: '9. Dracula Purple', palette: ['#1E1F29', '#282A36', '#FF79C6'], headerBg: '#282A36', headerText: '#FF79C6', headerSub: '#BD93F9', bgMain: '#1E1F29', bgCard: '#282A36', bgHover: '#383A4A', textMain: '#F8F8F2', textSub: '#BD93F9', accent: '#BD93F9', accentText: '#1E1F29', border: '#44475A' },
    { id: 'nord_frost', name: '10. Nord Frost', palette: ['#242933', '#2E3440', '#88C0D0'], headerBg: '#2E3440', headerText: '#ECEFF4', headerSub: '#88C0D0', bgMain: '#242933', bgCard: '#2E3440', bgHover: '#3B4252', textMain: '#ECEFF4', textSub: '#D8DEE9', accent: '#88C0D0', accentText: '#242933', border: '#434C5E' },
    { id: 'matrix_hacker', name: '11. Matrix Hacker', palette: ['#020602', '#071407', '#00FF41'], headerBg: '#040D04', headerText: '#00FF41', headerSub: '#4ADE80', bgMain: '#020602', bgCard: '#071407', bgHover: '#0F260F', textMain: '#D1FAE5', textSub: '#4ADE80', accent: '#00FF41', accentText: '#000000', border: '#143814' },
    { id: 'sunset_orange', name: '12. Sunset Orange', palette: ['#9A3412', '#FFF7ED', '#EA580C'], headerBg: '#9A3412', headerText: '#FFFFFF', headerSub: '#FED7AA', bgMain: '#FFF7ED', bgCard: '#FFFFFF', bgHover: '#FFEDD5', textMain: '#1C1917', textSub: '#57534E', accent: '#EA580C', accentText: '#FFFFFF', border: '#FDBA74' },
    { id: 'ocean_teal', name: '13. Ocean Teal', palette: ['#0F766E', '#F0FDFA', '#14B8A6'], headerBg: '#0F766E', headerText: '#FFFFFF', headerSub: '#99F6E4', bgMain: '#F0FDFA', bgCard: '#FFFFFF', bgHover: '#CCFBF1', textMain: '#134E4A', textSub: '#0F766E', accent: '#0D9488', accentText: '#FFFFFF', border: '#99F6E4' },
    { id: 'coffee_warm', name: '14. Coffee Warm', palette: ['#44403C', '#FAF7F2', '#B45309'], headerBg: '#44403C', headerText: '#FAF7F2', headerSub: '#D6D3D1', bgMain: '#F5F0E6', bgCard: '#FAF7F2', bgHover: '#EFE9DD', textMain: '#292524', textSub: '#57534E', accent: '#B45309', accentText: '#FFFFFF', border: '#D6D3D1' },
    { id: 'lavender_soft', name: '15. Lavender Soft', palette: ['#5B21B6', '#F5F3FF', '#8B5CF6'], headerBg: '#5B21B6', headerText: '#FFFFFF', headerSub: '#DDD6FE', bgMain: '#F5F3FF', bgCard: '#FFFFFF', bgHover: '#EDE9FE', textMain: '#1E1B4B', textSub: '#5B21B6', accent: '#7C3AED', accentText: '#FFFFFF', border: '#DDD6FE' },
    { id: 'solarized_dark', name: '16. Solarized Dark', palette: ['#002B36', '#073642', '#2AA198'], headerBg: '#073642', headerText: '#FDF6E3', headerSub: '#2AA198', bgMain: '#002B36', bgCard: '#073642', bgHover: '#0D4654', textMain: '#FDF6E3', textSub: '#93A1A1', accent: '#2AA198', accentText: '#FFFFFF', border: '#135363' },
    { id: 'solarized_light', name: '17. Solarized Light', palette: ['#FDF6E3', '#EEE8D5', '#268BD2'], headerBg: '#EEE8D5', headerText: '#073642', headerSub: '#586E75', bgMain: '#FDF6E3', bgCard: '#EEE8D5', bgHover: '#E5DEC9', textMain: '#073642', textSub: '#586E75', accent: '#268BD2', accentText: '#FFFFFF', border: '#D6CEB8' },
    { id: 'graphite_industrial', name: '18. Graphite Industrial', palette: ['#18181B', '#27272A', '#F97316'], headerBg: '#27272A', headerText: '#FAFAFA', headerSub: '#A1A1AA', bgMain: '#18181B', bgCard: '#27272A', bgHover: '#3F3F46', textMain: '#FAFAFA', textSub: '#A1A1AA', accent: '#F97316', accentText: '#18181B', border: '#3F3F46' },
    { id: 'emerald_forest', name: '19. Emerald Forest', palette: ['#022C22', '#064E3B', '#34D399'], headerBg: '#064E3B', headerText: '#ECFDF5', headerSub: '#6EE7B7', bgMain: '#022C22', bgCard: '#064E3B', bgHover: '#065F46', textMain: '#ECFDF5', textSub: '#A7F3D0', accent: '#10B981', accentText: '#022C22', border: '#047857' },
    { id: 'ruby_velvet', name: '20. Ruby Velvet', palette: ['#4C0519', '#881337', '#FB7185'], headerBg: '#881337', headerText: '#FFF1F2', headerSub: '#FECDD3', bgMain: '#4C0519', bgCard: '#881337', bgHover: '#9F1239', textMain: '#FFF1F2', textSub: '#FDA4AF', accent: '#F43F5E', accentText: '#FFFFFF', border: '#BE123C' },
    // --- NUEVOS SKINS DE 2 Y 3 TONOS ---
    { id: 'navy_gold_3t', name: '21. Navy & Oro (3 Tonos)', palette: ['#0B192C', '#1E3E62', '#FF6500'], headerBg: '#0B192C', headerText: '#F8FAFC', headerSub: '#94A3B8', bgMain: '#0B192C', bgCard: '#1E3E62', bgHover: '#274E7A', textMain: '#F8FAFC', textSub: '#CBD5E1', accent: '#FF6500', accentText: '#FFFFFF', border: '#335E8F' },
    { id: 'slate_coral_3t', name: '22. Pizarra & Coral (3 Tonos)', palette: ['#1E293B', '#F8FAFC', '#F43F5E'], headerBg: '#1E293B', headerText: '#FFFFFF', headerSub: '#CBD5E1', bgMain: '#F1F5F9', bgCard: '#FFFFFF', bgHover: '#FFE4E6', textMain: '#0F172A', textSub: '#475569', accent: '#F43F5E', accentText: '#FFFFFF', border: '#E2E8F0' },
    { id: 'carbon_cyan_2t', name: '23. Carbón & Cian (2 Tonos)', palette: ['#111317', '#00E5FF', '#111317'], headerBg: '#111317', headerText: '#00E5FF', headerSub: '#9CA3AF', bgMain: '#111317', bgCard: '#181B20', bgHover: '#22262E', textMain: '#FFFFFF', textSub: '#9CA3AF', accent: '#00E5FF', accentText: '#111317', border: '#262B34' },
    { id: 'plum_mint_3t', name: '24. Ciruela & Menta (3 Tonos)', palette: ['#2A1038', '#3E1952', '#2DD4BF'], headerBg: '#2A1038', headerText: '#FFFFFF', headerSub: '#E9D5FF', bgMain: '#2A1038', bgCard: '#3E1952', bgHover: '#50226A', textMain: '#FAF5FF', textSub: '#D8B4FE', accent: '#2DD4BF', accentText: '#1A0824', border: '#652C85' },
    { id: 'sand_indigo_3t', name: '25. Arena & Índigo (3 Tonos)', palette: ['#F5EFE6', '#FFFFFF', '#4338CA'], headerBg: '#4338CA', headerText: '#FFFFFF', headerSub: '#C7D2FE', bgMain: '#F5EFE6', bgCard: '#FFFFFF', bgHover: '#E0E7FF', textMain: '#1E1B4B', textSub: '#4B5563', accent: '#4338CA', accentText: '#FFFFFF', border: '#E5DEC9' },
    { id: 'obsidian_amber_2t', name: '26. Obsidiana & Ámbar (2 Tonos)', palette: ['#09090B', '#F59E0B', '#09090B'], headerBg: '#09090B', headerText: '#F59E0B', headerSub: '#A1A1AA', bgMain: '#09090B', bgCard: '#141417', bgHover: '#1F1F24', textMain: '#FAFAFA', textSub: '#A1A1AA', accent: '#F59E0B', accentText: '#09090B', border: '#27272A' },
    { id: 'bordeaux_cream_3t', name: '27. Burdeos & Crema (3 Tonos)', palette: ['#4A0E17', '#FFFBF5', '#D97706'], headerBg: '#4A0E17', headerText: '#FFFBF5', headerSub: '#FDE68A', bgMain: '#FFFBF5', bgCard: '#FFFFFF', bgHover: '#FEF3C7', textMain: '#2E070D', textSub: '#6B444A', accent: '#D97706', accentText: '#FFFFFF', border: '#EADDD7' },
    { id: 'petrol_lime_3t', name: '28. Petróleo & Lima (3 Tonos)', palette: ['#082F49', '#0C4A6E', '#A3E635'], headerBg: '#082F49', headerText: '#F0F9FF', headerSub: '#7DD3FC', bgMain: '#082F49', bgCard: '#0C4A6E', bgHover: '#0369A1', textMain: '#F0F9FF', textSub: '#BAE6FD', accent: '#A3E635', accentText: '#082F49', border: '#0284C7' },
    { id: 'steel_crimson_3t', name: '29. Acero & Carmesí (3 Tonos)', palette: ['#181A1F', '#23272F', '#EF4444'], headerBg: '#23272F', headerText: '#FFFFFF', headerSub: '#9CA3AF', bgMain: '#181A1F', bgCard: '#23272F', bgHover: '#2E3440', textMain: '#F3F4F6', textSub: '#9CA3AF', accent: '#EF4444', accentText: '#FFFFFF', border: '#374151' },
    { id: 'forest_ochre_3t', name: '30. Bosque & Ocre (3 Tonos)', palette: ['#14281D', '#1F3D2C', '#EAB308'], headerBg: '#14281D', headerText: '#ECFDF5', headerSub: '#86EFAC', bgMain: '#14281D', bgCard: '#1F3D2C', bgHover: '#29503A', textMain: '#ECFDF5', textSub: '#A7F3D0', accent: '#EAB308', accentText: '#14281D', border: '#36684C' },
    { id: 'cobalt_silver_2t', name: '31. Cobalto & Plata (2 Tonos)', palette: ['#1D4ED8', '#F8FAFC', '#1D4ED8'], headerBg: '#1D4ED8', headerText: '#FFFFFF', headerSub: '#DBEAFE', bgMain: '#EFF6FF', bgCard: '#FFFFFF', bgHover: '#DBEAFE', textMain: '#1E3A8A', textSub: '#3B82F6', accent: '#1D4ED8', accentText: '#FFFFFF', border: '#BFDBFE' },
    { id: 'night_violet_rose_3t', name: '32. Noche Violeta & Rosa (3 Tonos)', palette: ['#160D24', '#26173D', '#EC4899'], headerBg: '#160D24', headerText: '#FDF2F8', headerSub: '#F472B6', bgMain: '#160D24', bgCard: '#26173D', bgHover: '#352054', textMain: '#FDF2F8', textSub: '#F9A8D4', accent: '#EC4899', accentText: '#FFFFFF', border: '#4C2D78' }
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
        const swatches = Array.isArray(skin.palette) && skin.palette.length
            ? skin.palette
            : [skin.headerBg, skin.bgCard, skin.accent];

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.onclick = () => {
            applySkinById(skin.id);
            showToast(`🎨 ${skin.name}`);
        };
        btn.className = `p-2.5 rounded-xl border text-left transition flex flex-col gap-2 ${
            active ? 'ring-2 ring-offset-1 scale-[1.02]' : 'opacity-95 hover:opacity-100'
        }`;
        btn.style.backgroundColor = skin.bgCard;
        btn.style.borderColor = active ? skin.accent : skin.border;

        const swatchHtml = swatches.map(hex =>
            `<span class="h-2.5 flex-1 rounded-sm border border-black/15" style="background-color: ${hex};"></span>`
        ).join('');

        btn.innerHTML = `
            <div class="w-full h-12 rounded-lg overflow-hidden border flex flex-col" style="background-color: ${skin.bgMain}; border-color: ${skin.border};">
                <div class="h-4 px-2 flex items-center justify-between" style="background-color: ${skin.headerBg};">
                    <span class="w-8 h-1.5 rounded-full" style="background-color: ${skin.headerText};"></span>
                    <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${skin.accent};"></span>
                </div>
                <div class="flex-1 p-1.5 flex flex-col justify-between">
                    <div class="space-y-1">
                        <div class="h-1.5 w-3/4 rounded" style="background-color: ${skin.textMain}; opacity: 0.8;"></div>
                        <div class="h-1 w-1/2 rounded" style="background-color: ${skin.textSub}; opacity: 0.65;"></div>
                    </div>
                    <div class="flex items-center gap-1 pt-0.5">${swatchHtml}</div>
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
