/* =========================================================
   CATÁLOGO DE TIPOGRAFÍAS (63 fuentes de Google Fonts)
   Carga dinámica bajo demanda + soporte completo de carga
   ========================================================= */

window.BANNER_FONTS = (function () {
    const CATEGORIES = [
        { id: 'all', label: 'Todas', icon: '✨' },
        { id: 'impact', label: 'Impacto y Pancartas', icon: '💪' },
        { id: 'fun', label: 'Fiesta y Divertidas', icon: '🎉' },
        { id: 'elegant', label: 'Elegantes y Caligrafía', icon: '🖋️' },
        { id: 'handwritten', label: 'Manuscritas y Escolares', icon: '✏️' },
        { id: 'sport', label: 'Deportivas y Modernas', icon: '⚡' },
        { id: 'themed', label: 'Clásicas y Temáticas', icon: '🎭' }
    ];

    const LIST = [
        // --- IMPACTO Y PANCARTAS ---
        { id: 'anton', name: 'Anton', label: 'Impacto', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Anton', featured: true },
        { id: 'bebas', name: 'Bebas Neue', label: 'Condensada', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Bebas+Neue', featured: true },
        { id: 'oswald', name: 'Oswald', label: 'Titular Alto', category: 'impact', weight: 700, fallback: 'sans-serif', api: 'Oswald:wght@700' },
        { id: 'archivo-black', name: 'Archivo Black', label: 'Bloque Sólido', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Archivo+Black', featured: true },
        { id: 'bungee', name: 'Bungee', label: 'Urbana', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Bungee', featured: true },
        { id: 'alfa-slab', name: 'Alfa Slab One', label: 'Súper Gruesa', category: 'impact', weight: 400, fallback: 'serif', api: 'Alfa+Slab+One' },
        { id: 'black-ops', name: 'Black Ops One', label: 'Stencil / Militar', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Black+Ops+One' },
        { id: 'passion', name: 'Passion One', label: 'Expresiva', category: 'impact', weight: 700, fallback: 'sans-serif', api: 'Passion+One:wght@700' },
        { id: 'sigmar', name: 'Sigmar One', label: 'Fuerte Redonda', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Sigmar+One' },
        { id: 'ultra', name: 'Ultra', label: 'Ultra Negrita', category: 'impact', weight: 400, fallback: 'serif', api: 'Ultra' },
        { id: 'rubik-mono', name: 'Rubik Mono One', label: 'Ancha Geométrica', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Rubik+Mono+One' },
        { id: 'staatliches', name: 'Staatliches', label: 'Cartel Moderno', category: 'impact', weight: 400, fallback: 'sans-serif', api: 'Staatliches' },

        // --- FIESTA Y DIVERTIDAS ---
        { id: 'fredoka', name: 'Fredoka', label: 'Redondita', category: 'fun', weight: 700, fallback: 'sans-serif', api: 'Fredoka:wght@700', featured: true },
        { id: 'baloo2', name: 'Baloo 2', label: 'Alegre Suave', category: 'fun', weight: 800, fallback: 'sans-serif', api: 'Baloo+2:wght@800', featured: true },
        { id: 'chewy', name: 'Chewy', label: 'Gomitas', category: 'fun', weight: 400, fallback: 'cursive', api: 'Chewy', featured: true },
        { id: 'bangers', name: 'Bangers', label: 'Cómic', category: 'fun', weight: 400, fallback: 'cursive', api: 'Bangers', featured: true },
        { id: 'lilita', name: 'Lilita One', label: 'Fiesta', category: 'fun', weight: 400, fallback: 'sans-serif', api: 'Lilita+One' },
        { id: 'titan', name: 'Titan One', label: 'Burbujas', category: 'fun', weight: 400, fallback: 'sans-serif', api: 'Titan+One' },
        { id: 'luckiest', name: 'Luckiest Guy', label: 'Dibujos', category: 'fun', weight: 400, fallback: 'cursive', api: 'Luckiest+Guy' },
        { id: 'shrikhand', name: 'Shrikhand', label: 'Groovy 70s', category: 'fun', weight: 400, fallback: 'cursive', api: 'Shrikhand' },
        { id: 'boogaloo', name: 'Boogaloo', label: 'Divertida', category: 'fun', weight: 400, fallback: 'cursive', api: 'Boogaloo' },
        { id: 'modak', name: 'Modak', label: 'Globo Gordita', category: 'fun', weight: 400, fallback: 'cursive', api: 'Modak' },
        { id: 'sniglet', name: 'Sniglet', label: 'Infantil', category: 'fun', weight: 800, fallback: 'cursive', api: 'Sniglet:wght@800' },
        { id: 'bubblegum', name: 'Bubblegum Sans', label: 'Chicle', category: 'fun', weight: 400, fallback: 'cursive', api: 'Bubblegum+Sans' },
        { id: 'carter', name: 'Carter One', label: 'Póster Fiesta', category: 'fun', weight: 400, fallback: 'cursive', api: 'Carter+One' },

        // --- ELEGANTES Y CALIGRAFÍA ---
        { id: 'playfair', name: 'Playfair Display', label: 'Editorial Lujo', category: 'elegant', weight: 800, fallback: 'serif', api: 'Playfair+Display:wght@800', featured: true },
        { id: 'cinzel', name: 'Cinzel', label: 'Imperial', category: 'elegant', weight: 700, fallback: 'serif', api: 'Cinzel:wght@700', featured: true },
        { id: 'abril', name: 'Abril Fatface', label: 'Póster Chic', category: 'elegant', weight: 400, fallback: 'serif', api: 'Abril+Fatface' },
        { id: 'great-vibes', name: 'Great Vibes', label: 'Caligrafía Boda', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Great+Vibes', featured: true },
        { id: 'dancing', name: 'Dancing Script', label: 'Cursiva Fluida', category: 'elegant', weight: 700, fallback: 'cursive', api: 'Dancing+Script:wght@700', featured: true },
        { id: 'pacifico', name: 'Pacifico', label: 'Pincel Retro', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Pacifico' },
        { id: 'lobster', name: 'Lobster', label: 'Vintage', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Lobster' },
        { id: 'satisfy', name: 'Satisfy', label: 'Refinada', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Satisfy' },
        { id: 'kaushan', name: 'Kaushan Script', label: 'Pincelada', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Kaushan+Script' },
        { id: 'yellowtail', name: 'Yellowtail', label: 'Clásica Años 50', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Yellowtail' },
        { id: 'cookie', name: 'Cookie', label: 'Dulce', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Cookie' },
        { id: 'sacramento', name: 'Sacramento', label: 'Fina Elegante', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Sacramento' },
        { id: 'allura', name: 'Allura', label: 'Invitación', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Allura' },
        { id: 'dafoe', name: 'Mr Dafoe', label: 'Sofisticada', category: 'elegant', weight: 400, fallback: 'cursive', api: 'Mr+Dafoe' },

        // --- MANUSCRITAS Y ESCOLARES ---
        { id: 'permanent', name: 'Permanent Marker', label: 'Rotulador', category: 'handwritten', weight: 400, fallback: 'cursive', api: 'Permanent+Marker', featured: true },
        { id: 'caveat', name: 'Caveat', label: 'A Mano', category: 'handwritten', weight: 700, fallback: 'cursive', api: 'Caveat:wght@700' },
        { id: 'gloria', name: 'Gloria Hallelujah', label: 'Cuaderno', category: 'handwritten', weight: 400, fallback: 'cursive', api: 'Gloria+Hallelujah' },
        { id: 'patrick', name: 'Patrick Hand', label: 'Escolar Clara', category: 'handwritten', weight: 400, fallback: 'cursive', api: 'Patrick+Hand' },
        { id: 'kalam', name: 'Kalam', label: 'Bolígrafo', category: 'handwritten', weight: 700, fallback: 'cursive', api: 'Kalam:wght@700' },
        { id: 'amatic', name: 'Amatic SC', label: 'Alta Artesanal', category: 'handwritten', weight: 700, fallback: 'cursive', api: 'Amatic+SC:wght@700' },
        { id: 'indie', name: 'Indie Flower', label: 'Tiza Suave', category: 'handwritten', weight: 400, fallback: 'cursive', api: 'Indie+Flower' },
        { id: 'shadows', name: 'Shadows Into Light', label: 'Ligera', category: 'handwritten', weight: 400, fallback: 'cursive', api: 'Shadows+Into+Light' },
        { id: 'covered', name: 'Covered By Your Grace', label: 'Pintada', category: 'handwritten', weight: 400, fallback: 'cursive', api: 'Covered+By+Your+Grace' },

        // --- DEPORTIVAS Y MODERNAS ---
        { id: 'montserrat', name: 'Montserrat', label: 'Moderna Negra', category: 'sport', weight: 900, fallback: 'sans-serif', api: 'Montserrat:wght@900', featured: true },
        { id: 'syne', name: 'Syne', label: 'Diseño Actual', category: 'sport', weight: 800, fallback: 'sans-serif', api: 'Syne:wght@800' },
        { id: 'racing', name: 'Racing Sans One', label: 'Carreras', category: 'sport', weight: 400, fallback: 'sans-serif', api: 'Racing+Sans+One' },
        { id: 'fugaz', name: 'Fugaz One', label: 'Veloz Itálica', category: 'sport', weight: 400, fallback: 'sans-serif', api: 'Fugaz+One' },
        { id: 'russo', name: 'Russo One', label: 'Deportiva', category: 'sport', weight: 400, fallback: 'sans-serif', api: 'Russo+One' },
        { id: 'righteous', name: 'Righteous', label: 'Geométrica', category: 'sport', weight: 400, fallback: 'sans-serif', api: 'Righteous' },
        { id: 'orbitron', name: 'Orbitron', label: 'Futurista', category: 'sport', weight: 800, fallback: 'sans-serif', api: 'Orbitron:wght@800' },
        { id: 'audiowide', name: 'Audiowide', label: 'Tecno', category: 'sport', weight: 400, fallback: 'sans-serif', api: 'Audiowide' },

        // --- CLÁSICAS Y TEMÁTICAS ---
        { id: 'roboto-slab', name: 'Roboto Slab', label: 'Clásica', category: 'themed', weight: 800, fallback: 'serif', api: 'Roboto+Slab:wght@800' },
        { id: 'merriweather', name: 'Merriweather', label: 'Prensa Clásica', category: 'themed', weight: 900, fallback: 'serif', api: 'Merriweather:wght@900' },
        { id: 'monoton', name: 'Monoton', label: 'Neón Retro', category: 'themed', weight: 400, fallback: 'cursive', api: 'Monoton' },
        { id: 'pixel', name: 'Press Start 2P', label: 'Videojuego Pixel', category: 'themed', weight: 400, fallback: 'monospace', api: 'Press+Start+2P' },
        { id: 'creepster', name: 'Creepster', label: 'Halloween', category: 'themed', weight: 400, fallback: 'cursive', api: 'Creepster' },
        { id: 'christmas', name: 'Mountains of Christmas', label: 'Navidad', category: 'themed', weight: 700, fallback: 'cursive', api: 'Mountains+of+Christmas:wght@700' },
        { id: 'rye', name: 'Rye', label: 'Circo / Oeste', category: 'themed', weight: 400, fallback: 'serif', api: 'Rye' }
    ];

    const byId = {};
    LIST.forEach(f => { byId[f.id] = f; });

    const requested = new Set();
    const loaded = new Set();

    function getById(id) {
        return byId[id] || LIST[0];
    }

    function getCssFamily(fontObj) {
        const f = typeof fontObj === 'string' ? getById(fontObj) : (fontObj || LIST[0]);
        return `"${f.name}", ${f.fallback}`;
    }

    function injectStylesheet(fontsToLoad) {
        const fresh = fontsToLoad.filter(f => f && !requested.has(f.id));
        if (fresh.length === 0) return Promise.resolve();

        fresh.forEach(f => requested.add(f.id));

        // Google Fonts CSS2 URL (chunks of up to 15 to keep URLs compact)
        const chunks = [];
        for (let i = 0; i < fresh.length; i += 15) {
            chunks.push(fresh.slice(i, i + 15));
        }

        const promises = chunks.map(chunk => new Promise((resolve) => {
            const families = chunk.map(f => `family=${f.api}`).join('&');
            const url = `https://fonts.googleapis.com/css2?${families}&display=swap`;
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = url;
            link.onload = () => resolve();
            link.onerror = () => resolve();
            document.head.appendChild(link);
        }));

        return Promise.all(promises);
    }

    async function ensureFontLoaded(fontId, sampleText) {
        const f = getById(fontId);
        await injectStylesheet([f]);

        if (loaded.has(f.id)) return f;

        if (document.fonts && document.fonts.load) {
            const spec = `${f.weight} 48px "${f.name}"`;
            const text = (sampleText && sampleText.trim()) ? sampleText.slice(0, 30) : 'ABCÑáéíóú123';
            try {
                await Promise.race([
                    document.fonts.load(spec, text),
                    new Promise(r => setTimeout(r, 2500))
                ]);
            } catch (_) {
                // ignore font load errors when offline
            }
        }
        loaded.add(f.id);
        return f;
    }

    function preloadFeatured() {
        return injectStylesheet(LIST.filter(f => f.featured));
    }

    function preloadCategory(categoryId) {
        const subset = categoryId === 'all'
            ? LIST
            : LIST.filter(f => f.category === categoryId);
        return injectStylesheet(subset);
    }

    return {
        CATEGORIES,
        LIST,
        getById,
        getCssFamily,
        ensureFontLoaded,
        preloadFeatured,
        preloadCategory
    };
})();
