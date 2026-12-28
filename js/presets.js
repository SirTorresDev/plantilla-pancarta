/* =========================================================
   TAMAÑOS DE PAPEL, PALETAS, FORMAS Y PLANTILLAS RÁPIDAS
   ========================================================= */

window.BANNER_PRESETS = (function () {
    // Dimensiones en milímetros (portrait: w <= h)
    const PAPER_SIZES = {
        a4:     { id: 'a4',     label: 'A4 (21 × 29,7 cm)',        w: 210,   h: 297 },
        a3:     { id: 'a3',     label: 'A3 Grande (29,7 × 42 cm)', w: 297,   h: 420 },
        a5:     { id: 'a5',     label: 'A5 Medio (14,8 × 21 cm)',  w: 148,   h: 210 },
        letter: { id: 'letter', label: 'Carta / Letter (21,6 × 27,9 cm)', w: 215.9, h: 279.4 },
        legal:  { id: 'legal',  label: 'Oficio / Legal (21,6 × 35,6 cm)', w: 215.9, h: 355.6 },
        square: { id: 'square', label: 'Cuadrado (21 × 21 cm)',    w: 210,   h: 210 },
        custom: { id: 'custom', label: 'Personalizado (cm)',       w: 210,   h: 297 }
    };

    const PALETTES = {
        single:    { id: 'single',    label: 'Un solo color',     colors: null },
        alternate: { id: 'alternate', label: 'Alternar 2 colores', colors: null },
        rainbow:   { id: 'rainbow',   label: 'Arcoíris Fiesta',   colors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'] },
        pastel:    { id: 'pastel',    label: 'Pastel Dulce',      colors: ['#f472b6', '#fb923c', '#facc15', '#34d399', '#60a5fa', '#a78bfa'] },
        neon:      { id: 'neon',      label: 'Neón Vibrante',     colors: ['#ff007f', '#00c2ff', '#7b2cbf', '#00b894', '#ff6b00'] },
        gold:      { id: 'gold',      label: 'Elegante Dorado',   colors: ['#1e293b', '#b45309', '#991b1b', '#0f172a', '#ca8a04'] },
        christmas: { id: 'christmas', label: 'Navidad',           colors: ['#dc2626', '#15803d', '#ca8a04'] },
        halloween: { id: 'halloween', label: 'Halloween',         colors: ['#f97316', '#18181b', '#7e22ce', '#65a30d'] },
        ocean:     { id: 'ocean',     label: 'Océano Azul',       colors: ['#0369a1', '#0284c7', '#0891b2', '#0d9488', '#1d4ed8'] }
    };

    const BUNTING_SHAPES = [
        { id: 'none',        label: 'Sin forma',      icon: '⬜' },
        { id: 'rect',        label: 'Tarjeta',        icon: '▭' },
        { id: 'triangle',    label: 'Triangular',     icon: '🔻' },
        { id: 'swallowtail', label: 'Cola golondrina',icon: '🏳️' },
        { id: 'shield',      label: 'Escudo',         icon: '🛡️' },
        { id: 'circle',      label: 'Círculo',        icon: '⭕' },
        { id: 'hexagon',     label: 'Hexágono',       icon: '⬡' }
    ];

    const TITLE_FRAMES = [
        { id: 'none',    label: 'Sin marco' },
        { id: 'simple',  label: 'Línea simple' },
        { id: 'double',  label: 'Doble elegante' },
        { id: 'dashed',  label: 'Punteado' },
        { id: 'bold',    label: 'Póster grueso' },
        { id: 'corners', label: 'Esquinas decorativas' }
    ];

    const QUICK_COLORS = [
        '#111827', '#dc2626', '#ea580c', '#eab308',
        '#16a34a', '#0284c7', '#2563eb', '#7c3aed',
        '#db2777', '#b45309', '#0d9488', '#64748b'
    ];

    const TEMPLATES = [
        {
            id: 'birthday',
            name: 'Feliz Cumpleaños',
            emoji: '🎂',
            desc: 'Banderines triangulares multicolor',
            state: {
                mode: 'letters',
                text: 'FELIZ CUMPLEAÑOS',
                fontId: 'fredoka',
                textCase: 'upper',
                styleMode: 'dual',
                paletteMode: 'rainbow',
                color: '#ef4444',
                secondaryColor: '#1e293b',
                strokeWidth: 2.2,
                shape: 'triangle',
                punchHoles: true,
                shapeFill: '#ffffff',
                pageBg: '#ffffff',
                lettersPerPage: 2,
                orientation: 'landscape',
                paperSize: 'a4',
                marginMm: 8,
                sizePercent: 86,
                showGuides: true,
                showCropMarks: false,
                mirror: false
            }
        },
        {
            id: 'miss-you',
            name: 'Te Echaremos de Menos',
            emoji: '👋',
            desc: 'Clásico limpio para recortar',
            state: {
                mode: 'letters',
                text: 'TE ECHAREMOS DE MENOS',
                fontId: 'chewy',
                textCase: 'upper',
                styleMode: 'outline',
                paletteMode: 'single',
                color: '#111827',
                secondaryColor: '#2563eb',
                strokeWidth: 2.2,
                shape: 'none',
                punchHoles: false,
                shapeFill: '#ffffff',
                pageBg: '#ffffff',
                lettersPerPage: 4,
                orientation: 'portrait',
                paperSize: 'a4',
                marginMm: 6,
                sizePercent: 88,
                showGuides: true,
                showCropMarks: false,
                mirror: false
            }
        },
        {
            id: 'giant-welcome',
            name: 'Pancarta Gigante',
            emoji: '📣',
            desc: 'Mosaico 4 hojas (~1,15 m)',
            state: {
                mode: 'banner',
                text: '¡BIENVENIDOS!',
                fontId: 'bungee',
                textCase: 'upper',
                styleMode: 'dual',
                paletteMode: 'single',
                color: '#2563eb',
                secondaryColor: '#0f172a',
                strokeWidth: 2.4,
                bannerCols: 4,
                bannerRows: 1,
                overlapMm: 10,
                orientation: 'landscape',
                paperSize: 'a4',
                marginMm: 6,
                sizePercent: 88,
                pageBg: '#ffffff',
                showGuides: true,
                showCropMarks: true,
                mirror: false
            }
        },
        {
            id: 'goma-eva',
            name: 'Molde Goma EVA',
            emoji: '✂️',
            desc: 'Contorno espejo ahorro tinta',
            state: {
                mode: 'letters',
                text: 'MI FIESTA',
                fontId: 'baloo2',
                textCase: 'upper',
                styleMode: 'outline',
                paletteMode: 'single',
                color: '#374151',
                secondaryColor: '#111827',
                strokeWidth: 1.4,
                shape: 'none',
                punchHoles: false,
                shapeFill: '#ffffff',
                pageBg: '#ffffff',
                lettersPerPage: 1,
                orientation: 'portrait',
                paperSize: 'a4',
                marginMm: 8,
                sizePercent: 92,
                showGuides: false,
                showCropMarks: false,
                mirror: true
            }
        },
        {
            id: 'baby-shower',
            name: 'Baby Shower',
            emoji: '👶',
            desc: 'Colores pastel y cola golondrina',
            state: {
                mode: 'letters',
                text: 'BIENVENIDO BEBÉ',
                fontId: 'lilita',
                textCase: 'upper',
                styleMode: 'solid',
                paletteMode: 'pastel',
                color: '#f472b6',
                secondaryColor: '#60a5fa',
                strokeWidth: 1.8,
                shape: 'swallowtail',
                punchHoles: true,
                shapeFill: '#fffbeb',
                pageBg: '#ffffff',
                lettersPerPage: 2,
                orientation: 'landscape',
                paperSize: 'a4',
                marginMm: 8,
                sizePercent: 82,
                showGuides: true,
                showCropMarks: false,
                mirror: false
            }
        },
        {
            id: 'elegant-title',
            name: 'Título Elegante',
            emoji: '✨',
            desc: 'Cartel con marco y subtítulo',
            state: {
                mode: 'title',
                text: '¡Felicidades\nGraduados!',
                subtitle: 'PROMOCIÓN 2026',
                fontId: 'playfair',
                textCase: 'as-is',
                styleMode: 'solid',
                paletteMode: 'single',
                color: '#1e293b',
                secondaryColor: '#b45309',
                strokeWidth: 1.5,
                titleFrame: 'double',
                titleAlign: 'center',
                wordPerPage: false,
                orientation: 'landscape',
                paperSize: 'a4',
                marginMm: 12,
                sizePercent: 85,
                pageBg: '#ffffff',
                showGuides: false,
                showCropMarks: false,
                mirror: false
            }
        },
        {
            id: 'comic-event',
            name: 'Cartel Oferta / Evento',
            emoji: '⚡',
            desc: 'Alto impacto con sombra 3D',
            state: {
                mode: 'title',
                text: 'GRAN\nAPERTURA',
                subtitle: 'HOY · ENTRADA LIBRE',
                fontId: 'bangers',
                textCase: 'upper',
                styleMode: 'shadow3d',
                paletteMode: 'single',
                color: '#ef4444',
                secondaryColor: '#111827',
                strokeWidth: 2.0,
                titleFrame: 'bold',
                titleAlign: 'center',
                wordPerPage: false,
                orientation: 'portrait',
                paperSize: 'a4',
                marginMm: 10,
                sizePercent: 88,
                pageBg: '#fef9c3',
                showGuides: false,
                showCropMarks: false,
                mirror: false
            }
        },
        {
            id: 'giant-poster',
            name: 'Póster 2×2 Gigante',
            emoji: '🖼️',
            desc: '4 hojas en cuadrícula (~40×57 cm)',
            state: {
                mode: 'banner',
                text: 'SALA DE\nJUEGOS',
                fontId: 'anton',
                textCase: 'upper',
                styleMode: 'gradient',
                paletteMode: 'single',
                color: '#2563eb',
                secondaryColor: '#ec4899',
                strokeWidth: 2.0,
                bannerCols: 2,
                bannerRows: 2,
                overlapMm: 10,
                orientation: 'portrait',
                paperSize: 'a4',
                marginMm: 6,
                sizePercent: 88,
                pageBg: '#ffffff',
                showGuides: true,
                showCropMarks: true,
                mirror: false
            }
        }
    ];

    const DEFAULT_STATE = {
        mode: 'letters',           // 'letters' | 'title' | 'banner'
        text: 'TE ECHAREMOS DE MENOS',
        subtitle: '',
        fontId: 'fredoka',
        textCase: 'upper',         // 'upper' | 'as-is' | 'lower' | 'title'
        styleMode: 'outline',      // 'solid' | 'outline' | 'dual' | 'shadow3d' | 'gradient' | 'stripes' | 'dots'
        paletteMode: 'single',     // key of PALETTES
        color: '#1d4ed8',
        secondaryColor: '#111827',
        strokeWidth: 2.2,          // mm (0.5 - 6)
        sizePercent: 88,           // 40 - 100
        letterSpacing: 0,          // -5 to 25 (%)
        lineHeight: 1.15,          // 0.85 to 1.8
        rotation: 0,               // -15 to 15 deg
        mirror: false,             // flip horizontally for transfers/EVA foam

        // Papel
        paperSize: 'a4',
        customWidthCm: 21,
        customHeightCm: 29.7,
        orientation: 'portrait',   // 'portrait' | 'landscape'
        marginMm: 6,               // 0, 5, 6, 10, 15
        pageBg: '#ffffff',

        // Modo Letras / Banderines
        lettersPerPage: 4,         // 1, 2, 3, 4, 6, 8, 9, 12, 'all'
        includeSpaces: false,
        uniformSize: true,
        shape: 'none',             // key of BUNTING_SHAPES
        shapeFill: '#ffffff',
        punchHoles: false,

        // Modo Título / Cartel
        titleAlign: 'center',      // 'left' | 'center' | 'right'
        titleFrame: 'none',        // key of TITLE_FRAMES
        wordPerPage: false,

        // Modo Pancarta Gigante (Mosaico)
        bannerCols: 4,             // 2 - 10
        bannerRows: 1,             // 1 - 3
        overlapMm: 10,             // 0 - 15

        // Guías y ayudas
        showGuides: true,
        showCropMarks: false,
        showPageNumbers: true
    };

    function getPageDimensionsMm(state) {
        let w, h;
        if (state.paperSize === 'custom') {
            w = Math.max(50, Math.min(2000, (parseFloat(state.customWidthCm) || 21) * 10));
            h = Math.max(50, Math.min(2000, (parseFloat(state.customHeightCm) || 29.7) * 10));
        } else {
            const p = PAPER_SIZES[state.paperSize] || PAPER_SIZES.a4;
            w = p.w;
            h = p.h;
        }
        if (state.orientation === 'landscape' && h > w) {
            return { w: h, h: w };
        }
        if (state.orientation === 'portrait' && w > h) {
            return { w: h, h: w };
        }
        return { w, h };
    }

    function applyTextCase(str, textCase) {
        if (!str) return '';
        switch (textCase) {
            case 'upper': return str.toLocaleUpperCase('es-ES');
            case 'lower': return str.toLocaleLowerCase('es-ES');
            case 'title':
                return str.replace(/\S+/g, word => {
                    const chars = Array.from(word);
                    if (!chars.length) return '';
                    return chars[0].toLocaleUpperCase('es-ES') + chars.slice(1).join('').toLocaleLowerCase('es-ES');
                });
            default: return str;
        }
    }

    function getColorForIndex(state, idx) {
        if (state.paletteMode === 'single') return state.color;
        if (state.paletteMode === 'alternate') {
            return idx % 2 === 0 ? state.color : state.secondaryColor;
        }
        const pal = PALETTES[state.paletteMode];
        if (pal && pal.colors && pal.colors.length) {
            return pal.colors[idx % pal.colors.length];
        }
        return state.color;
    }

    return {
        PAPER_SIZES,
        PALETTES,
        BUNTING_SHAPES,
        TITLE_FRAMES,
        QUICK_COLORS,
        TEMPLATES,
        DEFAULT_STATE,
        getPageDimensionsMm,
        applyTextCase,
        getColorForIndex
    };
})();
