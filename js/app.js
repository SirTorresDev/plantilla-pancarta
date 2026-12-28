/* =========================================================
   PANCARTA STUDIO — CONTROLADOR PRINCIPAL DE APLICACIÓN
   Estado reactivo, Historial, Modales, Persistencia y Móvil
   ========================================================= */

(function () {
    const STORAGE_KEY = 'pancarta_studio_state_v2';
    const SAVED_DESIGNS_KEY = 'pancarta_studio_saved_v2';
    const THEME_KEY = 'pancarta_studio_theme';

    const PRESETS = window.BANNER_PRESETS;
    const FONTS = window.BANNER_FONTS;
    const RENDERER = window.BANNER_RENDERER;
    const EXPORTER = window.BANNER_EXPORTER;

    let state = Object.assign({}, PRESETS.DEFAULT_STATE);
    let currentLayout = null;
    let activeTab = 'text';
    let mobileSheetOpen = false;
    let previewViewMode = 'list'; // 'list' | 'grid'
    let fontPickerCategory = 'all';
    let renderToken = 0;

    // Historial Undo / Redo
    const historyStack = [];
    let historyIndex = -1;
    let historyTimer = null;

    const $ = id => document.getElementById(id);

    /* ==================== UTILIDADES ==================== */
    function showToast(msg, type) {
        const container = $('toastContainer');
        if (!container) return;
        const el = document.createElement('div');
        const tone = type === 'error'
            ? 'bg-red-600 text-white'
            : type === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900';
        el.className = `studio-toast px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xl whitespace-nowrap -translate-x-1/2 ${tone}`;
        el.textContent = msg;
        container.innerHTML = '';
        container.appendChild(el);
        setTimeout(() => {
            if (el.parentNode) el.parentNode.removeChild(el);
        }, 2800);
    }

    function encodeStateToHash(st) {
        const json = JSON.stringify(st);
        const bytes = new TextEncoder().encode(json);
        let bin = '';
        bytes.forEach(b => { bin += String.fromCharCode(b); });
        return '#d=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function decodeStateFromHash() {
        try {
            const hash = window.location.hash || '';
            if (!hash.startsWith('#d=')) return null;
            let b64 = hash.slice(3).replace(/-/g, '+').replace(/_/g, '/');
            while (b64.length % 4) b64 += '=';
            const bin = atob(b64);
            const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
            const json = new TextDecoder().decode(bytes);
            const parsed = JSON.parse(json);
            if (parsed && typeof parsed === 'object') {
                return Object.assign({}, PRESETS.DEFAULT_STATE, parsed);
            }
        } catch (_) {
            return null;
        }
        return null;
    }

    function loadInitialState() {
        const fromHash = decodeStateFromHash();
        if (fromHash) return fromHash;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return Object.assign({}, PRESETS.DEFAULT_STATE, parsed);
            }
        } catch (_) { /* ignore */ }
        return Object.assign({}, PRESETS.DEFAULT_STATE);
    }

    function persistState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_) { /* quota ignored */ }
    }

    function pushHistory(immediate) {
        const commit = () => {
            const snap = JSON.stringify(state);
            if (historyIndex >= 0 && historyStack[historyIndex] === snap) return;
            historyStack.splice(historyIndex + 1);
            historyStack.push(snap);
            if (historyStack.length > 40) historyStack.shift();
            historyIndex = historyStack.length - 1;
            updateHistoryButtons();
        };
        if (immediate) {
            clearTimeout(historyTimer);
            commit();
        } else {
            clearTimeout(historyTimer);
            historyTimer = setTimeout(commit, 350);
        }
    }

    function updateHistoryButtons() {
        const undoBtn = $('btnUndo');
        const redoBtn = $('btnRedo');
        if (undoBtn) undoBtn.disabled = historyIndex <= 0;
        if (redoBtn) redoBtn.disabled = historyIndex >= historyStack.length - 1;
    }

    function undo() {
        if (historyIndex <= 0) return;
        historyIndex -= 1;
        state = Object.assign({}, PRESETS.DEFAULT_STATE, JSON.parse(historyStack[historyIndex]));
        syncControlsFromState();
        scheduleRender();
        updateHistoryButtons();
        persistState();
    }

    function redo() {
        if (historyIndex >= historyStack.length - 1) return;
        historyIndex += 1;
        state = Object.assign({}, PRESETS.DEFAULT_STATE, JSON.parse(historyStack[historyIndex]));
        syncControlsFromState();
        scheduleRender();
        updateHistoryButtons();
        persistState();
    }

    /* ==================== TEMA CLARO / OSCURO ==================== */
    function initTheme() {
        const saved = localStorage.getItem(THEME_KEY);
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = saved ? saved === 'dark' : prefersDark;
        document.documentElement.classList.toggle('dark', isDark);
        $('darkModeIcon').textContent = isDark ? '☀️' : '🌙';
    }

    function toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
        $('darkModeIcon').textContent = isDark ? '☀️' : '🌙';
    }

    /* ==================== POBLAR CONTROLES ESTÁTICOS ==================== */
    function populateStaticOptions() {
        // Paletas
        const palSel = $('paletteSelect');
        palSel.innerHTML = Object.values(PRESETS.PALETTES)
            .map(p => `<option value="${p.id}">${p.label}</option>`).join('');

        // Tamaños de papel
        const paperSel = $('paperSizeSelect');
        paperSel.innerHTML = Object.values(PRESETS.PAPER_SIZES)
            .map(p => `<option value="${p.id}">${p.label}</option>`).join('');

        // Marcos (Título y Pancarta)
        const framesHtml = PRESETS.TITLE_FRAMES
            .map(f => `<option value="${f.id}">${f.label}</option>`).join('');
        $('titleFrameSelect').innerHTML = framesHtml;
        $('bannerFrameSelect').innerHTML = framesHtml;

        // Formas de banderín
        const shapeGroup = $('shapeGroup');
        shapeGroup.innerHTML = PRESETS.BUNTING_SHAPES.map(s => `
            <button type="button" data-shape="${s.id}"
                class="shape-btn py-2 px-1 rounded-lg text-[11px] font-bold border flex flex-col items-center gap-0.5 transition">
                <span class="text-sm leading-none">${s.icon}</span>
                <span class="truncate w-full text-center">${s.label}</span>
            </button>
        `).join('');

        // Colores rápidos
        const quickRow = $('quickColorsRow');
        quickRow.innerHTML = PRESETS.QUICK_COLORS.map(hex => `
            <button type="button" data-quick-color="${hex}" title="${hex}"
                class="w-6 h-6 rounded-full border-2 border-white dark:border-slate-700 shadow-sm hover:scale-110 transition"
                style="background:${hex}"></button>
        `).join('');

        // Plantillas rápidas inline
        const strip = $('inlineTemplatesStrip');
        strip.innerHTML = PRESETS.TEMPLATES.slice(0, 6).map(t => `
            <button type="button" data-template-id="${t.id}"
                class="flex-shrink-0 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-500 text-left transition flex items-center gap-1.5">
                <span>${t.emoji}</span>
                <span class="text-[11px] font-bold whitespace-nowrap">${t.name}</span>
            </button>
        `).join('');

        // Modal de plantillas
        const modalGrid = $('templatesModalGrid');
        modalGrid.innerHTML = PRESETS.TEMPLATES.map(t => `
            <button type="button" data-template-id="${t.id}"
                class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-slate-800 text-left transition flex items-start gap-3">
                <div class="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xl flex-shrink-0">
                    ${t.emoji}
                </div>
                <div class="min-w-0">
                    <div class="text-sm font-extrabold">${t.name}</div>
                    <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${t.desc}</div>
                </div>
            </button>
        `).join('');

        // Categorías del selector de fuentes
        const catRow = $('fontCategoryChips');
        catRow.innerHTML = FONTS.CATEGORIES.map(c => `
            <button type="button" data-font-cat="${c.id}"
                class="font-cat-btn flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition">
                ${c.icon} ${c.label}
            </button>
        `).join('');
    }

    /* ==================== SINCRONIZACIÓN UI <-> ESTADO ==================== */
    function setActiveBtnClasses(btn, isActive) {
        if (isActive) {
            btn.classList.add('bg-blue-600', 'text-white', 'border-blue-600', 'shadow-sm');
            btn.classList.remove('bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-200', 'border-slate-200', 'dark:border-slate-700');
        } else {
            btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600', 'shadow-sm');
            btn.classList.add('bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-200', 'border-slate-200', 'dark:border-slate-700');
        }
    }

    function syncControlsFromState() {
        // Texto (evitar romper cursor si el usuario está escribiendo en él)
        if (document.activeElement !== $('inputText')) {
            $('inputText').value = state.text;
        }
        if (document.activeElement !== $('mobileQuickText')) {
            $('mobileQuickText').value = state.text.replace(/\n/g, ' ');
        }
        if (document.activeElement !== $('inputSubtitle')) {
            $('inputSubtitle').value = state.subtitle || '';
        }

        // Contador de caracteres
        const count = Array.from(state.text || '').filter(c => c !== ' ' && c !== '\n' && c !== '\r').length;
        $('charCountLabel').textContent = `${count} ${count === 1 ? 'carácter' : 'caracteres'}`;

        // Hint del modo
        const hints = {
            letters: 'Cada letra va en su propia celda o banderín recortable.',
            title: 'Usa Enter para crear varias líneas en el mismo cartel o activa "Una palabra por hoja".',
            banner: 'Tu texto se divide automáticamente en varias hojas con solapas de pegado para montar una pancarta gigante.'
        };
        $('modeHintText').textContent = hints[state.mode] || '';

        // Botones de Modo (desktop y móvil)
        document.querySelectorAll('.mode-btn').forEach(btn => {
            const active = btn.dataset.mode === state.mode;
            if (active) {
                btn.classList.add('bg-white', 'dark:bg-slate-700', 'text-blue-600', 'dark:text-blue-300', 'shadow-sm');
                btn.classList.remove('text-slate-600', 'dark:text-slate-400');
            } else {
                btn.classList.remove('bg-white', 'dark:bg-slate-700', 'text-blue-600', 'dark:text-blue-300', 'shadow-sm');
                btn.classList.add('text-slate-600', 'dark:text-slate-400');
            }
        });

        // Mostrar/ocultar bloques condicionales por modo
        document.querySelectorAll('[data-only-mode]').forEach(el => {
            el.classList.toggle('hidden', el.dataset.onlyMode !== state.mode);
        });
        document.querySelectorAll('[data-hide-mode]').forEach(el => {
            el.classList.toggle('hidden', el.dataset.hideMode === state.mode);
        });

        // Formato texto
        document.querySelectorAll('.case-btn').forEach(b => setActiveBtnClasses(b, b.dataset.case === state.textCase));

        // Estilo visual
        document.querySelectorAll('.style-btn').forEach(b => setActiveBtnClasses(b, b.dataset.style === state.styleMode));
        $('strokeWidthRow').classList.toggle('hidden', state.styleMode === 'solid');

        // Fuente actual
        const f = FONTS.getById(state.fontId);
        const fPrev = $('currentFontPreview');
        fPrev.textContent = f.name;
        fPrev.style.fontFamily = FONTS.getCssFamily(f);
        fPrev.style.fontWeight = String(f.weight || 400);
        const catObj = FONTS.CATEGORIES.find(c => c.id === f.category);
        $('currentFontMeta').textContent = `${f.label} · ${catObj ? catObj.label : ''}`;

        // Colores y paleta
        $('paletteSelect').value = state.paletteMode;
        $('colorPicker').value = state.color;
        $('secondaryColorPicker').value = state.secondaryColor;
        $('pageBgPicker').value = state.pageBg;

        // Sliders
        $('sizeSlider').value = state.sizePercent;
        $('sizeLabel').textContent = `${state.sizePercent}%`;

        $('strokeSlider').value = state.strokeWidth;
        $('strokeLabel').textContent = `${Number(state.strokeWidth).toFixed(1)} mm`;

        $('spacingSlider').value = state.letterSpacing;
        $('spacingLabel').textContent = `${state.letterSpacing}%`;

        $('lineHeightSlider').value = state.lineHeight;
        $('lineHeightLabel').textContent = Number(state.lineHeight).toFixed(2);

        $('rotationSlider').value = state.rotation;
        $('rotationLabel').textContent = `${state.rotation}°`;

        $('marginSlider').value = state.marginMm;
        $('marginLabel').textContent = `${state.marginMm} mm`;

        // Papel
        $('paperSizeSelect').value = state.paperSize;
        $('customSizeRow').classList.toggle('hidden', state.paperSize !== 'custom');
        $('customWidthInput').value = state.customWidthCm;
        $('customHeightInput').value = state.customHeightCm;
        document.querySelectorAll('.orient-btn').forEach(b => setActiveBtnClasses(b, b.dataset.orient === state.orientation));

        // Letras / banderines
        $('lettersPerPage').value = String(state.lettersPerPage);
        $('toggleUniformSize').checked = !!state.uniformSize;
        $('toggleIncludeSpaces').checked = !!state.includeSpaces;
        document.querySelectorAll('.shape-btn').forEach(b => setActiveBtnClasses(b, b.dataset.shape === state.shape));
        $('buntingExtraRow').classList.toggle('hidden', state.shape === 'none');
        $('shapeFillPicker').value = state.shapeFill || '#ffffff';
        $('togglePunchHoles').checked = !!state.punchHoles;

        // Título
        $('toggleWordPerPage').checked = !!state.wordPerPage;
        document.querySelectorAll('.align-btn').forEach(b => setActiveBtnClasses(b, b.dataset.align === state.titleAlign));
        $('titleFrameSelect').value = state.titleFrame || 'none';

        // Pancarta gigante
        $('bannerColsSlider').value = state.bannerCols;
        $('bannerColsLabel').textContent = `${state.bannerCols} hojas`;
        $('bannerRowsSlider').value = state.bannerRows;
        $('bannerRowsLabel').textContent = `${state.bannerRows} ${state.bannerRows === 1 ? 'hoja' : 'hojas'}`;
        $('overlapSlider').value = state.overlapMm;
        $('overlapLabel').textContent = `${state.overlapMm} mm`;
        $('bannerFrameSelect').value = state.titleFrame || 'none';

        // Guías y espejo
        $('toggleMirror').checked = !!state.mirror;
        $('toggleGuides').checked = !!state.showGuides;
        $('toggleCropMarks').checked = !!state.showCropMarks;
        $('togglePageNumbers').checked = !!state.showPageNumbers;

        // Vista Lista / Cuadrícula
        updateViewModeUI();
    }

    function updateState(patch, opts) {
        Object.assign(state, patch);
        syncControlsFromState();
        persistState();
        pushHistory(opts && opts.immediate);
        scheduleRender();
    }

    /* ==================== PESTAÑAS Y PANEL MÓVIL ==================== */
    function switchTab(tabId) {
        activeTab = tabId;
        document.querySelectorAll('.panel-tab').forEach(btn => {
            const active = btn.dataset.tab === tabId;
            btn.classList.toggle('border-blue-600', active);
            btn.classList.toggle('text-blue-600', active);
            btn.classList.toggle('dark:text-blue-400', active);
            btn.classList.toggle('border-transparent', !active);
            btn.classList.toggle('text-slate-500', !active);
        });
        document.querySelectorAll('[data-tab-panel]').forEach(sec => {
            sec.classList.toggle('hidden', sec.dataset.tabPanel !== tabId);
        });

        const titles = { text: '✏️ Editar Texto', style: '🎨 Estilo y Colores', paper: '📄 Papel, Tamaño y Corte' };
        $('mobileSheetTitle').textContent = titles[tabId] || 'Opciones';

        document.querySelectorAll('[data-mobile-tab]').forEach(btn => {
            const active = mobileSheetOpen && btn.dataset.mobileTab === tabId;
            btn.classList.toggle('text-blue-600', active);
            btn.classList.toggle('dark:text-blue-400', active);
            btn.classList.toggle('text-slate-600', !active);
            btn.classList.toggle('dark:text-slate-300', !active);
        });
    }

    function setMobileSheetOpen(open) {
        mobileSheetOpen = open;
        $('controlSidebar').classList.toggle('mobile-open', open);
        $('mobileBackdrop').classList.toggle('hidden', !open);
        switchTab(activeTab);
    }

    /* ==================== MOTOR DE PREVISUALIZACIÓN E IMPRESIÓN ==================== */
    function applyDynamicPrintCSS(pageW, pageH) {
        document.documentElement.style.setProperty('--page-w-mm', `${pageW}mm`);
        document.documentElement.style.setProperty('--page-h-mm', `${pageH}mm`);

        let styleTag = $('dynamicPrintStyle');
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = 'dynamicPrintStyle';
            document.head.appendChild(styleTag);
        }
        styleTag.textContent = `@media print { @page { size: ${pageW}mm ${pageH}mm; margin: 0mm; } }`;
    }

    function updateViewModeUI() {
        const area = $('previewArea');
        const listBtn = $('btnViewList');
        const gridBtn = $('btnViewGrid');
        const isGrid = previewViewMode === 'grid';

        area.classList.toggle('preview-grid-mode', isGrid);
        area.classList.toggle('space-y-6', !isGrid);

        listBtn.classList.toggle('bg-blue-600', !isGrid);
        listBtn.classList.toggle('text-white', !isGrid);
        gridBtn.classList.toggle('bg-blue-600', isGrid);
        gridBtn.classList.toggle('text-white', isGrid);
    }

    function applyZoomSetting() {
        const val = $('zoomSelect').value;
        const area = $('previewArea');
        if (val === 'fit') {
            area.style.setProperty('--preview-max-w', '100%');
        } else {
            area.style.setProperty('--preview-max-w', `${val}px`);
        }
    }

    let renderDebounce = null;
    function scheduleRender() {
        clearTimeout(renderDebounce);
        renderDebounce = setTimeout(renderAll, 35);
    }

    async function renderAll() {
        const myToken = ++renderToken;
        // Esperar a que la fuente seleccionada cargue realmente antes de medir getBBox
        await FONTS.ensureFontLoaded(state.fontId, state.text);
        if (myToken !== renderToken) return;

        const layout = RENDERER.buildLayout(state);
        currentLayout = layout;
        const { pageW, pageH, pages, meta } = layout;

        applyDynamicPrintCSS(pageW, pageH);

        // Actualizar badges de resumen
        const pName = state.paperSize === 'custom'
            ? `${(pageW / 10).toFixed(1)}×${(pageH / 10).toFixed(1)} cm`
            : state.paperSize.toUpperCase();
        const orientLabel = state.orientation === 'landscape' ? 'Horiz.' : 'Vert.';
        $('pageSummaryBadge').textContent = `${pages.length} ${pages.length === 1 ? 'hoja' : 'hojas'} · ${pName} ${orientLabel}`;
        $('dimensionsBadge').textContent = meta.dimensionsText || '';

        const area = $('previewArea');
        area.innerHTML = '';

        if (pages.length === 0) {
            area.innerHTML = `
                <div class="no-print text-center py-16 px-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 max-w-md mx-auto">
                    <div class="text-4xl mb-2">✏️</div>
                    <div class="text-base font-extrabold">Escribe tu mensaje</div>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Verás aquí al instante todas las hojas listas para imprimir o descargar en PDF.
                    </p>
                </div>
            `;
            return;
        }

        const frag = document.createDocumentFragment();

        pages.forEach((page, idx) => {
            const card = document.createElement('div');
            card.className = 'page-card';

            // Barra superior de la hoja (solo pantalla)
            const bar = document.createElement('div');
            bar.className = 'page-card-toolbar no-print';

            let pageLabel = `Hoja ${idx + 1} de ${pages.length}`;
            if (page.kind === 'banner') {
                pageLabel = `Fila ${page.row + 1} · Col ${page.col + 1} (${idx + 1}/${pages.length})`;
            }
            bar.innerHTML = `
                <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${pageLabel}</span>
                <div class="flex items-center gap-1">
                    <button type="button" data-dl-png="${idx}" title="Descargar esta hoja en PNG"
                        class="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-[10px] font-bold text-slate-600 dark:text-slate-300 transition">PNG</button>
                    <button type="button" data-dl-svg="${idx}" title="Descargar vector SVG (Cricut / imprenta)"
                        class="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-violet-500 text-[10px] font-bold text-slate-600 dark:text-slate-300 transition">SVG</button>
                </div>
            `;
            card.appendChild(bar);

            // Hoja con proporción exacta en mm
            const sheet = document.createElement('div');
            sheet.className = 'print-sheet';
            sheet.style.aspectRatio = `${pageW} / ${pageH}`;

            const svg = RENDERER.renderPageSvg(page, layout, state);
            sheet.appendChild(svg);
            card.appendChild(sheet);
            frag.appendChild(card);
        });

        area.appendChild(frag);
        applyZoomSetting();
    }

    /* ==================== MODAL: SELECTOR VISUAL DE FUENTES ==================== */
    function renderFontPickerList() {
        const query = ($('fontSearchInput').value || '').trim().toLowerCase();
        const sample = (state.text || 'Abc 123').replace(/\n/g, ' ').trim().slice(0, 22) || 'Pancarta';
        const formattedSample = PRESETS.applyTextCase(sample, state.textCase);

        document.querySelectorAll('.font-cat-btn').forEach(btn => {
            setActiveBtnClasses(btn, btn.dataset.fontCat === fontPickerCategory);
        });

        const filtered = FONTS.LIST.filter(f => {
            if (fontPickerCategory !== 'all' && f.category !== fontPickerCategory) return false;
            if (!query) return true;
            return f.name.toLowerCase().includes(query) || f.label.toLowerCase().includes(query);
        });

        const grid = $('fontListGrid');
        if (filtered.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center py-10 text-sm text-slate-500">No se encontraron fuentes con "${query}"</div>`;
            return;
        }

        grid.innerHTML = filtered.map(f => {
            const active = f.id === state.fontId;
            return `
                <button type="button" data-pick-font="${f.id}"
                    class="p-3 rounded-xl border-2 text-left transition flex flex-col justify-between gap-1.5 ${
                        active
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:border-blue-400'
                    }">
                    <div class="text-2xl leading-tight truncate w-full text-slate-900 dark:text-white"
                        style="font-family:${FONTS.getCssFamily(f).replace(/"/g, '&quot;')}; font-weight:${f.weight || 400};">
                        ${formattedSample.replace(/</g, '&lt;')}
                    </div>
                    <div class="flex items-center justify-between gap-2 text-[11px]">
                        <span class="font-bold text-slate-700 dark:text-slate-300 truncate">${f.name}</span>
                        <span class="text-slate-400 flex-shrink-0">${f.label}</span>
                    </div>
                </button>
            `;
        }).join('');
    }

    function openFontModal() {
        const modal = $('fontModal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        FONTS.preloadCategory(fontPickerCategory);
        renderFontPickerList();
    }

    function closeFontModal() {
        const modal = $('fontModal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }

    function stepFont(delta) {
        const idx = FONTS.LIST.findIndex(f => f.id === state.fontId);
        const nextIdx = (idx + delta + FONTS.LIST.length) % FONTS.LIST.length;
        updateState({ fontId: FONTS.LIST[nextIdx].id }, { immediate: true });
    }

    /* ==================== MODAL: MIS DISEÑOS ==================== */
    function getSavedDesigns() {
        try {
            return JSON.parse(localStorage.getItem(SAVED_DESIGNS_KEY) || '[]');
        } catch (_) {
            return [];
        }
    }

    function saveDesignsList(list) {
        try {
            localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(list));
        } catch (_) { /* ignore */ }
    }

    function renderSavedDesigns() {
        const list = getSavedDesigns();
        const box = $('savedDesignsList');
        if (!list.length) {
            box.innerHTML = `<div class="text-center py-8 text-xs text-slate-500">Todavía no has guardado ningún diseño. Ponle un nombre arriba y pulsa Guardar.</div>`;
            return;
        }
        box.innerHTML = list.map(d => `
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="text-sm font-extrabold truncate">${d.name.replace(/</g, '&lt;')}</div>
                    <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${(d.state.text || '').replace(/</g, '&lt;')} · ${d.date}</div>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                    <button type="button" data-load-design="${d.id}" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold">Abrir</button>
                    <button type="button" data-del-design="${d.id}" class="px-2 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 text-xs font-bold">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    /* ==================== ACCIONES: IMPRIMIR, PDF, COMPARTIR ==================== */
    async function triggerPrint() {
        if (!currentLayout || !currentLayout.pages.length) {
            showToast('Escribe algún texto antes de imprimir.', 'error');
            return;
        }
        await FONTS.ensureFontLoaded(state.fontId, state.text);
        if (mobileSheetOpen) setMobileSheetOpen(false);
        setTimeout(() => {
            window.focus();
            window.print();
        }, 80);
    }

    async function handleExportPdf(shareMode) {
        if (!currentLayout || !currentLayout.pages.length) {
            showToast('Escribe algún texto primero.', 'error');
            return;
        }
        const overlay = $('exportOverlay');
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        $('exportOverlayTitle').textContent = 'Generando PDF...';
        $('exportOverlaySub').textContent = `Hoja 1 de ${currentLayout.pages.length}`;

        try {
            const res = await EXPORTER.exportPDF(currentLayout, state, {
                share: !!shareMode,
                onProgress: (cur, tot) => {
                    $('exportOverlaySub').textContent = `Renderizando hoja ${cur} de ${tot}...`;
                }
            });
            showToast(res.shared ? 'PDF listo para compartir' : `PDF descargado: ${res.filename}`, 'success');
        } catch (err) {
            if (err && err.name === 'AbortError') {
                // usuario canceló compartir en móvil
            } else {
                showToast(err.message || 'No se pudo generar el PDF', 'error');
            }
        } finally {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
        }
    }

    async function handleShareLink() {
        const hash = encodeStateToHash(state);
        const fullUrl = window.location.origin === 'null'
            ? (window.location.href.split('#')[0] + hash)
            : (window.location.origin + window.location.pathname + hash);

        try {
            window.history.replaceState(null, '', hash);
        } catch (_) { /* file:// may ignore */ }

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Pancarta: ${state.text.slice(0, 40)}`,
                    text: 'Abre este enlace en tu PC o móvil para imprimir esta pancarta:',
                    url: fullUrl
                });
                return;
            } catch (e) {
                if (e && e.name === 'AbortError') return;
            }
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(fullUrl);
                showToast('🔗 Enlace copiado — ábrelo en tu PC o móvil', 'success');
                return;
            } catch (_) { /* fallback below */ }
        }
        showToast('Enlace actualizado en la barra de direcciones', 'success');
    }

    function applyTemplate(templateId) {
        const tpl = PRESETS.TEMPLATES.find(t => t.id === templateId);
        if (!tpl) return;
        state = Object.assign({}, PRESETS.DEFAULT_STATE, tpl.state);
        syncControlsFromState();
        persistState();
        pushHistory(true);
        scheduleRender();
        showToast(`Plantilla "${tpl.name}" aplicada`, 'success');
    }

    /* ==================== EVENTOS ==================== */
    function bindEvents() {
        // Cambio de modo (Letras / Título / Gigante)
        document.querySelectorAll('[data-mode-switcher]').forEach(grp => {
            grp.addEventListener('click', e => {
                const btn = e.target.closest('.mode-btn');
                if (!btn) return;
                const mode = btn.dataset.mode;
                const patch = { mode };
                // En modo gigante suele quedar mejor horizontal por defecto si venía en vertical
                if (mode === 'banner' && state.mode !== 'banner' && state.orientation === 'portrait') {
                    patch.orientation = 'landscape';
                }
                updateState(patch, { immediate: true });
            });
        });

        // Pestañas desktop
        document.querySelectorAll('.panel-tab').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        // Barra inferior móvil
        document.querySelectorAll('[data-mobile-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.mobileTab;
                if (mobileSheetOpen && activeTab === tab) {
                    setMobileSheetOpen(false);
                } else {
                    activeTab = tab;
                    setMobileSheetOpen(true);
                }
            });
        });
        $('btnCloseMobileSheet').addEventListener('click', () => setMobileSheetOpen(false));
        $('mobileBackdrop').addEventListener('click', () => setMobileSheetOpen(false));
        $('mobileNavFont').addEventListener('click', () => {
            setMobileSheetOpen(false);
            openFontModal();
        });
        $('mobileQuickFontBtn').addEventListener('click', openFontModal);
        $('mobileNavSharePdf').addEventListener('click', () => handleExportPdf(true));

        // Texto y subtítulo
        $('inputText').addEventListener('input', e => updateState({ text: e.target.value }));
        $('mobileQuickText').addEventListener('input', e => updateState({ text: e.target.value }));
        $('inputSubtitle').addEventListener('input', e => updateState({ subtitle: e.target.value }));

        // Formato de texto
        $('textCaseGroup').addEventListener('click', e => {
            const btn = e.target.closest('.case-btn');
            if (btn) updateState({ textCase: btn.dataset.case }, { immediate: true });
        });

        // Símbolos rápidos
        $('quickSymbols').addEventListener('click', e => {
            const btn = e.target.closest('.sym-btn');
            if (!btn) return;
            const sym = btn.dataset.sym;
            const ta = $('inputText');
            const start = ta.selectionStart != null ? ta.selectionStart : state.text.length;
            const end = ta.selectionEnd != null ? ta.selectionEnd : state.text.length;
            const nextText = state.text.slice(0, start) + sym + state.text.slice(end);
            updateState({ text: nextText }, { immediate: true });
        });

        // Toggles texto
        $('toggleUniformSize').addEventListener('change', e => updateState({ uniformSize: e.target.checked }, { immediate: true }));
        $('toggleIncludeSpaces').addEventListener('change', e => updateState({ includeSpaces: e.target.checked }, { immediate: true }));
        $('toggleWordPerPage').addEventListener('change', e => updateState({ wordPerPage: e.target.checked }, { immediate: true }));
        $('toggleMirror').addEventListener('change', e => updateState({ mirror: e.target.checked }, { immediate: true }));

        // Fuentes
        $('btnOpenFontPicker').addEventListener('click', openFontModal);
        $('btnPrevFont').addEventListener('click', () => stepFont(-1));
        $('btnNextFont').addEventListener('click', () => stepFont(1));
        $('btnCloseFontModal').addEventListener('click', closeFontModal);
        $('fontModal').addEventListener('click', e => {
            if (e.target === $('fontModal')) closeFontModal();
        });
        $('fontSearchInput').addEventListener('input', renderFontPickerList);
        $('fontCategoryChips').addEventListener('click', e => {
            const btn = e.target.closest('.font-cat-btn');
            if (!btn) return;
            fontPickerCategory = btn.dataset.fontCat;
            FONTS.preloadCategory(fontPickerCategory);
            renderFontPickerList();
        });
        $('fontListGrid').addEventListener('click', e => {
            const btn = e.target.closest('[data-pick-font]');
            if (!btn) return;
            updateState({ fontId: btn.dataset.pickFont }, { immediate: true });
            closeFontModal();
        });

        // Estilo y colores
        $('styleModeGroup').addEventListener('click', e => {
            const btn = e.target.closest('.style-btn');
            if (btn) updateState({ styleMode: btn.dataset.style }, { immediate: true });
        });
        $('btnInkSaver').addEventListener('click', () => {
            updateState({
                styleMode: 'outline',
                paletteMode: 'single',
                color: '#374151',
                strokeWidth: 1.4,
                pageBg: '#ffffff',
                shapeFill: '#ffffff'
            }, { immediate: true });
            showToast('🌿 Modo ahorro de tinta activado', 'success');
        });
        $('paletteSelect').addEventListener('change', e => updateState({ paletteMode: e.target.value }, { immediate: true }));
        $('colorPicker').addEventListener('input', e => updateState({ color: e.target.value }));
        $('secondaryColorPicker').addEventListener('input', e => updateState({ secondaryColor: e.target.value }));
        $('pageBgPicker').addEventListener('input', e => updateState({ pageBg: e.target.value }));
        $('quickColorsRow').addEventListener('click', e => {
            const btn = e.target.closest('[data-quick-color]');
            if (!btn) return;
            updateState({ color: btn.dataset.quickColor, paletteMode: 'single' }, { immediate: true });
        });

        // Sliders estilo
        $('sizeSlider').addEventListener('input', e => updateState({ sizePercent: parseInt(e.target.value, 10) }));
        $('strokeSlider').addEventListener('input', e => updateState({ strokeWidth: parseFloat(e.target.value) }));
        $('spacingSlider').addEventListener('input', e => updateState({ letterSpacing: parseInt(e.target.value, 10) }));
        $('lineHeightSlider').addEventListener('input', e => updateState({ lineHeight: parseFloat(e.target.value) }));
        $('rotationSlider').addEventListener('input', e => updateState({ rotation: parseInt(e.target.value, 10) }));

        // Papel y medidas
        $('paperSizeSelect').addEventListener('change', e => updateState({ paperSize: e.target.value }, { immediate: true }));
        $('orientationGroup').addEventListener('click', e => {
            const btn = e.target.closest('.orient-btn');
            if (btn) updateState({ orientation: btn.dataset.orient }, { immediate: true });
        });
        $('customWidthInput').addEventListener('input', e => updateState({ customWidthCm: parseFloat(e.target.value) || 21 }));
        $('customHeightInput').addEventListener('input', e => updateState({ customHeightCm: parseFloat(e.target.value) || 29.7 }));
        $('marginSlider').addEventListener('input', e => updateState({ marginMm: parseInt(e.target.value, 10) }));

        // Letras / banderines
        $('lettersPerPage').addEventListener('change', e => {
            const val = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
            updateState({ lettersPerPage: val }, { immediate: true });
        });
        $('shapeGroup').addEventListener('click', e => {
            const btn = e.target.closest('.shape-btn');
            if (btn) updateState({ shape: btn.dataset.shape }, { immediate: true });
        });
        $('shapeFillPicker').addEventListener('input', e => updateState({ shapeFill: e.target.value }));
        $('togglePunchHoles').addEventListener('change', e => updateState({ punchHoles: e.target.checked }, { immediate: true }));

        // Título
        $('alignGroup').addEventListener('click', e => {
            const btn = e.target.closest('.align-btn');
            if (btn) updateState({ titleAlign: btn.dataset.align }, { immediate: true });
        });
        $('titleFrameSelect').addEventListener('change', e => updateState({ titleFrame: e.target.value }, { immediate: true }));
        $('bannerFrameSelect').addEventListener('change', e => updateState({ titleFrame: e.target.value }, { immediate: true }));

        // Pancarta gigante
        $('bannerColsSlider').addEventListener('input', e => updateState({ bannerCols: parseInt(e.target.value, 10) }));
        $('bannerRowsSlider').addEventListener('input', e => updateState({ bannerRows: parseInt(e.target.value, 10) }));
        $('overlapSlider').addEventListener('input', e => updateState({ overlapMm: parseInt(e.target.value, 10) }));

        // Guías
        $('toggleGuides').addEventListener('change', e => updateState({ showGuides: e.target.checked }, { immediate: true }));
        $('toggleCropMarks').addEventListener('change', e => updateState({ showCropMarks: e.target.checked }, { immediate: true }));
        $('togglePageNumbers').addEventListener('change', e => updateState({ showPageNumbers: e.target.checked }, { immediate: true }));

        // Visor: vista lista/cuadrícula, zoom y descargas por página
        $('btnViewList').addEventListener('click', () => { previewViewMode = 'list'; updateViewModeUI(); });
        $('btnViewGrid').addEventListener('click', () => { previewViewMode = 'grid'; updateViewModeUI(); });
        $('zoomSelect').addEventListener('change', applyZoomSetting);
        $('previewArea').addEventListener('click', async e => {
            const pngBtn = e.target.closest('[data-dl-png]');
            if (pngBtn && currentLayout) {
                const idx = parseInt(pngBtn.dataset.dlPng, 10);
                showToast(`Exportando hoja ${idx + 1} en PNG...`);
                await EXPORTER.exportPagePNG(idx, currentLayout, state);
                return;
            }
            const svgBtn = e.target.closest('[data-dl-svg]');
            if (svgBtn && currentLayout) {
                const idx = parseInt(svgBtn.dataset.dlSvg, 10);
                EXPORTER.exportPageSVG(idx, currentLayout, state);
                showToast(`Vector SVG hoja ${idx + 1} descargado`, 'success');
            }
        });

        // Header: Plantillas, Diseños, Undo/Redo, Compartir, Tema, PDF, Imprimir
        const openTemplates = () => {
            $('templatesModal').classList.remove('hidden');
            $('templatesModal').classList.add('flex');
        };
        const closeTemplates = () => {
            $('templatesModal').classList.add('hidden');
            $('templatesModal').classList.remove('flex');
        };
        $('btnOpenTemplates').addEventListener('click', openTemplates);
        $('btnAllTemplatesLink').addEventListener('click', openTemplates);
        $('btnCloseTemplatesModal').addEventListener('click', closeTemplates);
        $('templatesModal').addEventListener('click', e => {
            if (e.target === $('templatesModal')) closeTemplates();
        });
        document.body.addEventListener('click', e => {
            const tplBtn = e.target.closest('[data-template-id]');
            if (!tplBtn) return;
            applyTemplate(tplBtn.dataset.templateId);
            closeTemplates();
        });

        // Diseños guardados
        const openDesigns = () => {
            renderSavedDesigns();
            $('saveDesignName').value = (state.text || '').replace(/\n/g, ' ').slice(0, 28);
            $('designsModal').classList.remove('hidden');
            $('designsModal').classList.add('flex');
        };
        const closeDesigns = () => {
            $('designsModal').classList.add('hidden');
            $('designsModal').classList.remove('flex');
        };
        $('btnOpenDesigns').addEventListener('click', openDesigns);
        $('btnCloseDesignsModal').addEventListener('click', closeDesigns);
        $('designsModal').addEventListener('click', e => {
            if (e.target === $('designsModal')) closeDesigns();
        });
        $('btnSaveCurrentDesign').addEventListener('click', () => {
            const name = ($('saveDesignName').value || '').trim() || 'Mi pancarta';
            const list = getSavedDesigns();
            list.unshift({
                id: String(Date.now()),
                name,
                date: new Date().toLocaleDateString('es-ES'),
                state: Object.assign({}, state)
            });
            saveDesignsList(list.slice(0, 25));
            renderSavedDesigns();
            showToast(`💾 "${name}" guardado`, 'success');
        });
        $('savedDesignsList').addEventListener('click', e => {
            const loadBtn = e.target.closest('[data-load-design]');
            if (loadBtn) {
                const found = getSavedDesigns().find(d => d.id === loadBtn.dataset.loadDesign);
                if (found) {
                    state = Object.assign({}, PRESETS.DEFAULT_STATE, found.state);
                    syncControlsFromState();
                    persistState();
                    pushHistory(true);
                    scheduleRender();
                    closeDesigns();
                    showToast(`Diseño "${found.name}" cargado`, 'success');
                }
                return;
            }
            const delBtn = e.target.closest('[data-del-design]');
            if (delBtn) {
                const next = getSavedDesigns().filter(d => d.id !== delBtn.dataset.delDesign);
                saveDesignsList(next);
                renderSavedDesigns();
            }
        });

        $('btnUndo').addEventListener('click', undo);
        $('btnRedo').addEventListener('click', redo);
        $('btnDarkMode').addEventListener('click', toggleTheme);
        $('btnShareLink').addEventListener('click', handleShareLink);
        $('btnExportPdf').addEventListener('click', () => handleExportPdf(false));
        $('btnPrint').addEventListener('click', triggerPrint);

        // Atajos de teclado (PC)
        document.addEventListener('keydown', e => {
            const isMeta = e.ctrlKey || e.metaKey;
            if (isMeta && e.key.toLowerCase() === 'p') {
                e.preventDefault();
                triggerPrint();
            } else if (isMeta && e.key.toLowerCase() === 'z' && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') {
                e.preventDefault();
                if (e.shiftKey) redo();
                else undo();
            } else if (e.key === 'Escape') {
                closeFontModal();
                closeTemplates();
                closeDesigns();
                if (mobileSheetOpen) setMobileSheetOpen(false);
            }
        });
    }

    /* ==================== INICIALIZACIÓN ==================== */
    function init() {
        initTheme();
        populateStaticOptions();
        state = loadInitialState();
        bindEvents();
        switchTab('text');
        syncControlsFromState();
        pushHistory(true);

        // Precargar fuentes destacadas en segundo plano
        FONTS.preloadFeatured();

        // Primer renderizado (esperando fuentes)
        renderAll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
