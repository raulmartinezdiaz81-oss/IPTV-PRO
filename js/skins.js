/* =========================================================================
   36 SKINS PERSONALIZABLES (2 BOLITAS DE COLOR + MEZCLAS DE TONOS)
   ========================================================================= */
const APP_SKINS = [
    { id: 'classic_capture', name: '1. IPTV Pro Clásico', dot1: '#455A64', dot2: '#607D8B', headerBg: '#455A64', headerText: '#FFFFFF', headerSub: 'rgba(255,255,255,0.82)', bgMain: '#F1F5F9', bgCard: '#FFFFFF', bgHover: '#E2E8F0', textMain: '#111827', textSub: '#64748B', accent: '#455A64', accentText: '#FFFFFF', border: '#CBD5E1' },
    { id: 'tivimate_blue', name: '2. TiviMate Dark Blue', dot1: '#00B4D8', dot2: '#3B82F6', headerBg: '#0F172A', headerText: '#F8FAFC', headerSub: '#94A3B8', bgMain: '#0B111E', bgCard: '#131C2E', bgHover: '#1E293B', textMain: '#F1F5F9', textSub: '#94A3B8', accent: '#00B4D8', accentText: '#04121A', border: '#1E293B' },
    { id: 'midnight_oled', name: '3. Midnight OLED', dot1: '#38BDF8', dot2: '#818CF8', headerBg: '#000000', headerText: '#FFFFFF', headerSub: '#9CA3AF', bgMain: '#000000', bgCard: '#0E141B', bgHover: '#161F2A', textMain: '#FFFFFF', textSub: '#8B949E', accent: '#38BDF8', accentText: '#000000', border: '#21262D' },
    { id: 'netflix_crimson', name: '4. Netflix Crimson', dot1: '#E50914', dot2: '#FF5A1F', headerBg: '#141414', headerText: '#FFFFFF', headerSub: '#A3A3A3', bgMain: '#0A0A0A', bgCard: '#181818', bgHover: '#262626', textMain: '#FFFFFF', textSub: '#A3A3A3', accent: '#E50914', accentText: '#FFFFFF', border: '#2C2C2C' },
    { id: 'spotify_emerald', name: '5. Spotify Emerald', dot1: '#1DB954', dot2: '#4ADE80', headerBg: '#121212', headerText: '#FFFFFF', headerSub: '#B3B3B3', bgMain: '#0D0D0D', bgCard: '#181818', bgHover: '#282828', textMain: '#FFFFFF', textSub: '#B3B3B3', accent: '#1DB954', accentText: '#04140A', border: '#282828' },
    { id: 'cyberpunk_neon', name: '6. Cyberpunk Neon', dot1: '#FCEE09', dot2: '#C084FC', headerBg: '#140829', headerText: '#FCEE09', headerSub: '#D8B4FE', bgMain: '#0B0417', bgCard: '#170B30', bgHover: '#24114A', textMain: '#F8FAFC', textSub: '#C084FC', accent: '#FCEE09', accentText: '#0B0417', border: '#3B1E6D' },
    { id: 'barca_blaugrana', name: '7. Barça Blaugrana', dot1: '#A50044', dot2: '#EDBB00', headerBg: '#0E1738', headerText: '#EDBB00', headerSub: '#93C5FD', bgMain: '#090F26', bgCard: '#13204C', bgHover: '#1C306E', textMain: '#FFFFFF', textSub: '#93C5FD', accent: '#A50044', accentText: '#EDBB00', border: '#253E8C' },
    { id: 'real_madrid_gold', name: '8. Real Madrid Gold', dot1: '#D97706', dot2: '#FDE047', headerBg: '#1E293B', headerText: '#FBBF24', headerSub: '#CBD5E1', bgMain: '#F8FAFC', bgCard: '#FFFFFF', bgHover: '#FEF3C7', textMain: '#0F172A', textSub: '#475569', accent: '#D97706', accentText: '#FFFFFF', border: '#E2E8F0' },
    { id: 'dracula_purple', name: '9. Dracula Purple', dot1: '#FF79C6', dot2: '#BD93F9', headerBg: '#282A36', headerText: '#FF79C6', headerSub: '#BD93F9', bgMain: '#1E1F29', bgCard: '#282A36', bgHover: '#383A4A', textMain: '#F8F8F2', textSub: '#BD93F9', accent: '#BD93F9', accentText: '#1E1F29', border: '#44475A' },
    { id: 'nord_frost', name: '10. Nord Frost', dot1: '#88C0D0', dot2: '#5E81AC', headerBg: '#2E3440', headerText: '#ECEFF4', headerSub: '#88C0D0', bgMain: '#242933', bgCard: '#2E3440', bgHover: '#3B4252', textMain: '#ECEFF4', textSub: '#D8DEE9', accent: '#88C0D0', accentText: '#242933', border: '#434C5E' },
    { id: 'matrix_hacker', name: '11. Matrix Hacker', dot1: '#00FF41', dot2: '#10B981', headerBg: '#040D04', headerText: '#00FF41', headerSub: '#4ADE80', bgMain: '#020602', bgCard: '#071407', bgHover: '#0F260F', textMain: '#D1FAE5', textSub: '#4ADE80', accent: '#00FF41', accentText: '#000000', border: '#143814' },
    { id: 'sunset_orange', name: '12. Sunset Orange', dot1: '#EA580C', dot2: '#F59E0B', headerBg: '#9A3412', headerText: '#FFFFFF', headerSub: '#FED7AA', bgMain: '#FFF7ED', bgCard: '#FFFFFF', bgHover: '#FFEDD5', textMain: '#1C1917', textSub: '#57534E', accent: '#EA580C', accentText: '#FFFFFF', border: '#FDBA74' },
    { id: 'ocean_teal', name: '13. Ocean Teal', dot1: '#0D9488', dot2: '#22D3EE', headerBg: '#0F766E', headerText: '#FFFFFF', headerSub: '#99F6E4', bgMain: '#F0FDFA', bgCard: '#FFFFFF', bgHover: '#CCFBF1', textMain: '#134E4A', textSub: '#0F766E', accent: '#0D9488', accentText: '#FFFFFF', border: '#99F6E4' },
    { id: 'coffee_warm', name: '14. Coffee Warm', dot1: '#B45309', dot2: '#D97706', headerBg: '#44403C', headerText: '#FAF7F2', headerSub: '#D6D3D1', bgMain: '#F5F0E6', bgCard: '#FAF7F2', bgHover: '#EFE9DD', textMain: '#292524', textSub: '#57534E', accent: '#B45309', accentText: '#FFFFFF', border: '#D6D3D1' },
    { id: 'lavender_soft', name: '15. Lavender Soft', dot1: '#7C3AED', dot2: '#EC4899', headerBg: '#5B21B6', headerText: '#FFFFFF', headerSub: '#DDD6FE', bgMain: '#F5F3FF', bgCard: '#FFFFFF', bgHover: '#EDE9FE', textMain: '#1E1B4B', textSub: '#5B21B6', accent: '#7C3AED', accentText: '#FFFFFF', border: '#DDD6FE' },
    { id: 'solarized_dark', name: '16. Solarized Dark', dot1: '#2AA198', dot2: '#B58900', headerBg: '#073642', headerText: '#FDF6E3', headerSub: '#2AA198', bgMain: '#002B36', bgCard: '#073642', bgHover: '#0D4654', textMain: '#FDF6E3', textSub: '#93A1A1', accent: '#2AA198', accentText: '#FFFFFF', border: '#135363' },
    { id: 'solarized_light', name: '17. Solarized Light', dot1: '#268BD2', dot2: '#2AA198', headerBg: '#EEE8D5', headerText: '#073642', headerSub: '#586E75', bgMain: '#FDF6E3', bgCard: '#EEE8D5', bgHover: '#E5DEC9', textMain: '#073642', textSub: '#586E75', accent: '#268BD2', accentText: '#FFFFFF', border: '#D6CEB8' },
    { id: 'graphite_industrial', name: '18. Graphite Industrial', dot1: '#F97316', dot2: '#94A3B8', headerBg: '#27272A', headerText: '#FAFAFA', headerSub: '#A1A1AA', bgMain: '#18181B', bgCard: '#27272A', bgHover: '#3F3F46', textMain: '#FAFAFA', textSub: '#A1A1AA', accent: '#F97316', accentText: '#18181B', border: '#3F3F46' },
    { id: 'emerald_forest', name: '19. Emerald Forest', dot1: '#10B981', dot2: '#A3E635', headerBg: '#064E3B', headerText: '#ECFDF5', headerSub: '#6EE7B7', bgMain: '#022C22', bgCard: '#064E3B', bgHover: '#065F46', textMain: '#ECFDF5', textSub: '#A7F3D0', accent: '#10B981', accentText: '#022C22', border: '#047857' },
    { id: 'ruby_velvet', name: '20. Ruby Velvet', dot1: '#F43F5E', dot2: '#FBBF24', headerBg: '#881337', headerText: '#FFF1F2', headerSub: '#FECDD3', bgMain: '#4C0519', bgCard: '#881337', bgHover: '#9F1239', textMain: '#FFF1F2', textSub: '#FDA4AF', accent: '#F43F5E', accentText: '#FFFFFF', border: '#BE123C' },
    // --- NUEVAS SKINS MEZCLADAS CON 2 BOLITAS ---
    { id: 'mix_cyan_magenta', name: '21. Cian + Magenta Mix', dot1: '#06B6D4', dot2: '#E879F9', headerBg: '#121526', headerText: '#F8FAFC', headerSub: '#67E8F9', bgMain: '#0B0E1A', bgCard: '#171C33', bgHover: '#222A4D', textMain: '#F8FAFC', textSub: '#F0ABFC', accent: '#06B6D4', accentText: '#05151A', border: '#2A345E' },
    { id: 'mix_amber_violet', name: '22. Ámbar + Violeta Mix', dot1: '#F59E0B', dot2: '#A855F7', headerBg: '#1B112B', headerText: '#FEF3C7', headerSub: '#D8B4FE', bgMain: '#110A1C', bgCard: '#211436', bgHover: '#2F1D4D', textMain: '#FAF5FF', textSub: '#FCD34D', accent: '#F59E0B', accentText: '#1A0E00', border: '#3E2766' },
    { id: 'mix_lime_blue', name: '23. Lima + Azul Mix', dot1: '#84CC16', dot2: '#3B82F6', headerBg: '#0D1B2A', headerText: '#ECFCCB', headerSub: '#93C5FD', bgMain: '#071019', bgCard: '#122438', bgHover: '#1A3452', textMain: '#F0F9FF', textSub: '#BEF264', accent: '#84CC16', accentText: '#0A1400', border: '#254870' },
    { id: 'mix_coral_teal', name: '24. Coral + Turquesa Mix', dot1: '#FB7185', dot2: '#2DD4BF', headerBg: '#0F292E', headerText: '#FFF1F2', headerSub: '#99F6E4', bgMain: '#091A1D', bgCard: '#14343B', bgHover: '#1C4752', textMain: '#F0FDFA', textSub: '#FDA4AF', accent: '#2DD4BF', accentText: '#051A17', border: '#255C69' },
    { id: 'mix_gold_crimson', name: '25. Oro + Carmesí Mix', dot1: '#FACC15', dot2: '#EF4444', headerBg: '#240B10', headerText: '#FEF08A', headerSub: '#FCA5A5', bgMain: '#140508', bgCard: '#2E0E15', bgHover: '#42141E', textMain: '#FFF1F2', textSub: '#FDE047', accent: '#EF4444', accentText: '#FFFFFF', border: '#571B28' },
    { id: 'mix_ice_cobalt', name: '26. Hielo + Cobalto Mix', dot1: '#2563EB', dot2: '#38BDF8', headerBg: '#1E3A8A', headerText: '#FFFFFF', headerSub: '#BAE6FD', bgMain: '#EFF6FF', bgCard: '#FFFFFF', bgHover: '#DBEAFE', textMain: '#172554', textSub: '#1D4ED8', accent: '#2563EB', accentText: '#FFFFFF', border: '#BFDBFE' },
    { id: 'mix_peach_plum', name: '27. Melocotón + Ciruela', dot1: '#FB923C', dot2: '#C026D3', headerBg: '#2E1035', headerText: '#FFEDD5', headerSub: '#F5D0FE', bgMain: '#1A081E', bgCard: '#381440', bgHover: '#4D1C59', textMain: '#FDF4FF', textSub: '#FDBA74', accent: '#FB923C', accentText: '#1C0A00', border: '#662675' },
    { id: 'mix_mint_navy', name: '28. Menta + Marino Mix', dot1: '#34D399', dot2: '#60A5FA', headerBg: '#0F172A', headerText: '#D1FAE5', headerSub: '#93C5FD', bgMain: '#070D1A', bgCard: '#13203B', bgHover: '#1B2E54', textMain: '#F8FAFC', textSub: '#6EE7B7', accent: '#34D399', accentText: '#041A12', border: '#263F73' },
    { id: 'mix_sand_terracotta', name: '29. Arena + Terracota', dot1: '#C2410C', dot2: '#D97706', headerBg: '#7C2D12', headerText: '#FFF7ED', headerSub: '#FDE68A', bgMain: '#FAF5EE', bgCard: '#FFFFFF', bgHover: '#FFEDD5', textMain: '#29150E', textSub: '#9A3412', accent: '#C2410C', accentText: '#FFFFFF', border: '#E7D8C9' },
    { id: 'mix_neon_pink_sky', name: '30. Rosa Neón + Cielo', dot1: '#EC4899', dot2: '#0EA5E9', headerBg: '#181028', headerText: '#FCE7F3', headerSub: '#7DD3FC', bgMain: '#0E0918', bgCard: '#221638', bgHover: '#312052', textMain: '#FDF2F8', textSub: '#F472B6', accent: '#EC4899', accentText: '#FFFFFF', border: '#462E75' },
    { id: 'mix_olive_gold', name: '31. Oliva + Dorado Mix', dot1: '#EAB308', dot2: '#65A30D', headerBg: '#1A2410', headerText: '#FEF9C3', headerSub: '#D9F99D', bgMain: '#0F1409', bgCard: '#222E15', bgHover: '#30401E', textMain: '#F7FEE7', textSub: '#FACC15', accent: '#EAB308', accentText: '#141100', border: '#435929' },
    { id: 'mix_silver_ruby', name: '32. Plata + Rubí Mix', dot1: '#E11D48', dot2: '#CBD5E1', headerBg: '#1E1B24', headerText: '#F8FAFC', headerSub: '#FDA4AF', bgMain: '#121016', bgCard: '#24202C', bgHover: '#332D3E', textMain: '#F8FAFC', textSub: '#CBD5E1', accent: '#E11D48', accentText: '#FFFFFF', border: '#473F57' },
    { id: 'mix_aqua_amber', name: '33. Agua + Ámbar Mix', dot1: '#14B8A6', dot2: '#F59E0B', headerBg: '#0C2428', headerText: '#CCFBF1', headerSub: '#FDE68A', bgMain: '#061518', bgCard: '#113136', bgHover: '#18444B', textMain: '#F0FDFA', textSub: '#FBBF24', accent: '#14B8A6', accentText: '#031A17', border: '#215C66' },
    { id: 'mix_indigo_lime', name: '34. Índigo + Lima Mix', dot1: '#6366F1', dot2: '#A3E635', headerBg: '#161636', headerText: '#E0E7FF', headerSub: '#BEF264', bgMain: '#0C0C20', bgCard: '#1E1E47', bgHover: '#292961', textMain: '#EEF2FF', textSub: '#A5B4FC', accent: '#A3E635', accentText: '#101A00', border: '#383882' },
    { id: 'mix_copper_emerald', name: '35. Cobre + Esmeralda', dot1: '#EA580C', dot2: '#10B981', headerBg: '#0B241E', headerText: '#FFEDD5', headerSub: '#6EE7B7', bgMain: '#061411', bgCard: '#10332B', bgHover: '#17473C', textMain: '#ECFDF5', textSub: '#FB923C', accent: '#10B981', accentText: '#031A13', border: '#216354' },
    { id: 'mix_violet_gold', name: '36. Violeta + Oro Mix', dot1: '#8B5CF6', dot2: '#FBBF24', headerBg: '#1E1338', headerText: '#F3E8FF', headerSub: '#FDE68A', bgMain: '#110A21', bgCard: '#281A4A', bgHover: '#372466', textMain: '#FAF5FF', textSub: '#C4B5FD', accent: '#FBBF24', accentText: '#1A1200', border: '#4B328A' }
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

function updateSkinsModalTitleCount() {
    const modal = document.getElementById('skinsModal');
    if (!modal) return;
    const h3 = modal.querySelector('h3');
    if (h3) {
        h3.textContent = `🎨 Personalizar Apariencia (${APP_SKINS.length} Skins)`;
    }
}

function openSkinsModal() {
    updateSkinsModalTitleCount();
    renderSkinsGrid();
    document.getElementById('skinsModal').classList.remove('hidden');
}

function closeSkinsModal() {
    document.getElementById('skinsModal').classList.add('hidden');
}

function renderSkinsGrid() {
    updateSkinsModalTitleCount();
    const grid = document.getElementById('skinsGalleryGrid');
    if (!grid) return;
    grid.innerHTML = '';

    APP_SKINS.forEach(skin => {
        const active = skin.id === state.skinId;
        const c1 = skin.dot1 || skin.accent;
        const c2 = skin.dot2 || skin.headerText;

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
        btn.style.borderColor = active ? c1 : skin.border;

        btn.innerHTML = `
            <div class="w-full h-12 rounded-lg overflow-hidden border flex flex-col" style="background: linear-gradient(135deg, ${skin.bgMain} 0%, ${skin.bgCard} 100%); border-color: ${skin.border};">
                <div class="h-4 px-2 flex items-center justify-between" style="background: linear-gradient(90deg, ${skin.headerBg} 0%, ${c1}33 100%); background-color: ${skin.headerBg};">
                    <span class="w-8 h-1.5 rounded-full" style="background-color: ${skin.headerText};"></span>
                    <div class="flex items-center gap-1">
                        <span class="w-2.5 h-2.5 rounded-full border border-white/30" style="background-color: ${c1};"></span>
                        <span class="w-2.5 h-2.5 rounded-full border border-white/30" style="background-color: ${c2};"></span>
                    </div>
                </div>
                <div class="flex-1 p-1.5 flex flex-col justify-between">
                    <div class="space-y-1">
                        <div class="h-1.5 w-3/4 rounded" style="background: linear-gradient(90deg, ${c1}, ${c2}); opacity: 0.9;"></div>
                        <div class="h-1 w-1/2 rounded" style="background-color: ${skin.textSub}; opacity: 0.7;"></div>
                    </div>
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
