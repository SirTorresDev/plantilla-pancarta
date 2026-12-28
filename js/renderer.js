/* =========================================================
   MOTOR DE COMPOSICIÓN EN MILÍMETROS + RENDERIZADOR SVG
   Soporta 3 modos: Letras/Banderines, Título/Cartel, Pancarta Gigante
   ========================================================= */

window.BANNER_RENDERER = (function () {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    let measureSvg = null;
    let measureText = null;
    let uidCounter = 0;

    function nextUid(prefix) {
        uidCounter += 1;
        return `${prefix}_${uidCounter}`;
    }

    function ensureMeasureNode() {
        if (measureSvg && document.body.contains(measureSvg)) return;
        measureSvg = document.createElementNS(SVG_NS, 'svg');
        measureSvg.setAttribute('id', 'measureSvg');
        measureSvg.setAttribute('class', 'no-print');
        measureSvg.setAttribute('viewBox', '0 0 2000 2000');
        measureSvg.setAttribute('aria-hidden', 'true');
        measureSvg.style.cssText = 'position:fixed;left:-99999px;top:-99999px;width:2000px;height:2000px;visibility:hidden;pointer-events:none;';
        measureText = document.createElementNS(SVG_NS, 'text');
        measureText.setAttribute('x', '0');
        measureText.setAttribute('y', '0');
        measureSvg.appendChild(measureText);
        document.body.appendChild(measureSvg);
    }

    /**
     * Mide el bounding box real de un texto a fontSize=100 (unidades SVG).
     */
    function measureStringAt100(str, fontObj, letterSpacingPct) {
        if (!str || !str.trim()) {
            return { x: 0, y: -70, width: 40, height: 80 };
        }
        ensureMeasureNode();
        const family = window.BANNER_FONTS.getCssFamily(fontObj);
        measureText.setAttribute('font-family', family);
        measureText.setAttribute('font-weight', String(fontObj.weight || 400));
        measureText.setAttribute('font-size', '100');
        if (letterSpacingPct) {
            measureText.setAttribute('letter-spacing', `${letterSpacingPct}px`);
        } else {
            measureText.removeAttribute('letter-spacing');
        }
        measureText.textContent = str;
        try {
            const b = measureText.getBBox();
            if (b && b.width > 0 && b.height > 0) {
                return { x: b.x, y: b.y, width: b.width, height: b.height };
            }
        } catch (_) {
            // fallback
        }
        return { x: 0, y: -75, width: Math.max(40, str.length * 60), height: 90 };
    }

    function el(tag, attrs, parent) {
        const node = document.createElementNS(SVG_NS, tag);
        if (attrs) {
            for (const [k, v] of Object.entries(attrs)) {
                if (v !== undefined && v !== null) node.setAttribute(k, String(v));
            }
        }
        if (parent) parent.appendChild(node);
        return node;
    }

    function getGridDimensions(n, orientation) {
        const map = {
            1: [1, 1],
            2: orientation === 'landscape' ? [1, 2] : [2, 1],
            3: orientation === 'landscape' ? [1, 3] : [3, 1],
            4: [2, 2],
            6: orientation === 'landscape' ? [2, 3] : [3, 2],
            8: orientation === 'landscape' ? [2, 4] : [4, 2],
            9: [3, 3],
            12: orientation === 'landscape' ? [3, 4] : [4, 3]
        };
        if (map[n]) return map[n];
        const r = Math.max(1, Math.floor(Math.sqrt(n)));
        const c = Math.ceil(n / r);
        return orientation === 'landscape' ? [Math.min(r, c), Math.max(r, c)] : [Math.max(r, c), Math.min(r, c)];
    }

    /**
     * Calcula puntos de polígonos o figuras para banderines en una celda (x, y, w, h)
     */
    function getShapeGeometry(shape, x, y, w, h) {
        const pad = Math.min(w, h) * 0.035;
        const sx = x + pad;
        const sy = y + pad;
        const sw = w - pad * 2;
        const sh = h - pad * 2;
        const cx = x + w / 2;
        const cy = y + h / 2;

        switch (shape) {
            case 'rect':
                return {
                    type: 'rect',
                    x: sx, y: sy, w: sw, h: sh, rx: Math.min(sw, sh) * 0.04,
                    safeBox: { cx, cy, w: sw * 0.86, h: sh * 0.84 },
                    holes: [
                        { x: sx + sw * 0.1, y: sy + sh * 0.08 },
                        { x: sx + sw * 0.9, y: sy + sh * 0.08 }
                    ]
                };
            case 'triangle':
                return {
                    type: 'polygon',
                    points: [
                        [sx, sy],
                        [sx + sw, sy],
                        [cx, sy + sh]
                    ],
                    safeBox: { cx, cy: sy + sh * 0.36, w: sw * 0.56, h: sh * 0.46 },
                    holes: [
                        { x: sx + sw * 0.12, y: sy + sh * 0.07 },
                        { x: sx + sw * 0.88, y: sy + sh * 0.07 }
                    ]
                };
            case 'swallowtail':
                return {
                    type: 'polygon',
                    points: [
                        [sx, sy],
                        [sx + sw, sy],
                        [sx + sw, sy + sh],
                        [cx, sy + sh * 0.78],
                        [sx, sy + sh]
                    ],
                    safeBox: { cx, cy: sy + sh * 0.42, w: sw * 0.78, h: sh * 0.58 },
                    holes: [
                        { x: sx + sw * 0.1, y: sy + sh * 0.07 },
                        { x: sx + sw * 0.9, y: sy + sh * 0.07 }
                    ]
                };
            case 'shield':
                return {
                    type: 'polygon',
                    points: [
                        [sx, sy],
                        [sx + sw, sy],
                        [sx + sw, sy + sh * 0.68],
                        [cx, sy + sh],
                        [sx, sy + sh * 0.68]
                    ],
                    safeBox: { cx, cy: sy + sh * 0.44, w: sw * 0.76, h: sh * 0.62 },
                    holes: [
                        { x: sx + sw * 0.1, y: sy + sh * 0.07 },
                        { x: sx + sw * 0.9, y: sy + sh * 0.07 }
                    ]
                };
            case 'circle': {
                const r = Math.min(sw, sh) / 2;
                return {
                    type: 'circle',
                    cx, cy, r,
                    safeBox: { cx, cy, w: r * 1.38, h: r * 1.38 },
                    holes: [
                        { x: cx - r * 0.45, y: cy - r * 0.76 },
                        { x: cx + r * 0.45, y: cy - r * 0.76 }
                    ]
                };
            }
            case 'hexagon': {
                const r = Math.min(sw, sh) / 2;
                const pts = [];
                for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI / 180) * (60 * i - 30);
                    pts.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
                }
                return {
                    type: 'polygon',
                    points: pts,
                    safeBox: { cx, cy, w: r * 1.32, h: r * 1.32 },
                    holes: [
                        { x: cx - r * 0.42, y: cy - r * 0.68 },
                        { x: cx + r * 0.42, y: cy - r * 0.68 }
                    ]
                };
            }
            default:
                return {
                    type: 'none',
                    safeBox: { cx, cy, w: w * 0.88, h: h * 0.88 },
                    holes: []
                };
        }
    }

    /**
     * Genera definiciones SVG (gradientes y patrones) para un estilo y color concretos
     */
    function prepareStylePaint(defs, styleMode, mainColor, secondaryColor, strokeWidth, hollowBg) {
        const result = {
            fill: mainColor,
            stroke: 'none',
            strokeWidth: 0,
            hasShadow: false,
            shadowColor: secondaryColor || '#111827'
        };

        switch (styleMode) {
            case 'outline':
                // Rellenar con el color de fondo + paint-order="stroke fill" oculta contornos internos de fuentes variables
                result.fill = hollowBg || '#ffffff';
                result.stroke = mainColor;
                result.strokeWidth = strokeWidth * 2;
                break;
            case 'dual':
                result.fill = mainColor;
                result.stroke = secondaryColor || '#111827';
                result.strokeWidth = strokeWidth * 1.65;
                break;
            case 'shadow3d':
                result.fill = mainColor;
                result.stroke = secondaryColor || '#111827';
                result.strokeWidth = Math.max(0.8, strokeWidth * 0.9);
                result.hasShadow = true;
                result.shadowColor = secondaryColor || '#111827';
                break;
            case 'gradient': {
                const gradId = nextUid('grad');
                const grad = el('linearGradient', { id: gradId, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
                el('stop', { offset: '0%', 'stop-color': mainColor }, grad);
                el('stop', { offset: '100%', 'stop-color': secondaryColor || '#ec4899' }, grad);
                result.fill = `url(#${gradId})`;
                result.stroke = secondaryColor || mainColor;
                result.strokeWidth = strokeWidth > 0 ? Math.min(strokeWidth * 0.45, 1.4) : 0;
                break;
            }
            case 'stripes': {
                const patId = nextUid('pat');
                const pat = el('pattern', {
                    id: patId, width: 6, height: 6,
                    patternUnits: 'userSpaceOnUse',
                    patternTransform: 'rotate(45)'
                }, defs);
                el('rect', { width: 6, height: 6, fill: '#ffffff' }, pat);
                el('rect', { width: 3, height: 6, fill: mainColor }, pat);
                result.fill = `url(#${patId})`;
                result.stroke = mainColor;
                result.strokeWidth = Math.max(1.2, strokeWidth);
                break;
            }
            case 'dots': {
                const patId = nextUid('dots');
                const pat = el('pattern', {
                    id: patId, width: 6.5, height: 6.5,
                    patternUnits: 'userSpaceOnUse'
                }, defs);
                el('rect', { width: 6.5, height: 6.5, fill: mainColor }, pat);
                el('circle', { cx: 3.25, cy: 3.25, r: 1.5, fill: '#ffffff', opacity: '0.88' }, pat);
                result.fill = `url(#${patId})`;
                result.stroke = secondaryColor || mainColor;
                result.strokeWidth = Math.max(1.0, strokeWidth * 0.9);
                break;
            }
            case 'solid':
            default:
                result.fill = mainColor;
                result.stroke = 'none';
                result.strokeWidth = 0;
                break;
        }
        return result;
    }

    /**
     * Dibuja un texto estilizado dentro de un grupo SVG
     */
    function appendStyledText(parent, defs, opts) {
        const {
            text, x, y, fontSize, fontObj, letterSpacingMm,
            styleMode, mainColor, secondaryColor, strokeWidth, hollowBg,
            cx, cy, rotation, mirror
        } = opts;

        const paint = prepareStylePaint(defs, styleMode, mainColor, secondaryColor, strokeWidth, hollowBg);
        const family = window.BANNER_FONTS.getCssFamily(fontObj);
        const weight = String(fontObj.weight || 400);

        const transforms = [];
        if (rotation && Math.abs(rotation) > 0.1) {
            transforms.push(`rotate(${rotation} ${cx} ${cy})`);
        }
        if (mirror) {
            transforms.push(`translate(${2 * cx} 0) scale(-1 1)`);
        }

        const g = el('g', transforms.length ? { transform: transforms.join(' ') } : null, parent);

        // Sombra 3D desplazada (capa trasera)
        if (paint.hasShadow) {
            const offset = Math.max(1.4, Math.min(fontSize * 0.06, 7));
            const sh = el('text', {
                x: x + offset,
                y: y + offset,
                'font-family': family,
                'font-weight': weight,
                'font-size': fontSize,
                fill: paint.shadowColor,
                stroke: paint.shadowColor,
                'stroke-width': paint.strokeWidth,
                'stroke-linejoin': 'round',
                'stroke-linecap': 'round',
                'paint-order': 'stroke fill',
                'letter-spacing': letterSpacingMm ? `${letterSpacingMm}` : undefined
            }, g);
            sh.textContent = text;
        }

        const t = el('text', {
            x,
            y,
            'font-family': family,
            'font-weight': weight,
            'font-size': fontSize,
            fill: paint.fill,
            stroke: paint.stroke,
            'stroke-width': paint.strokeWidth || undefined,
            'stroke-linejoin': 'round',
            'stroke-linecap': 'round',
            'paint-order': 'stroke fill',
            'letter-spacing': letterSpacingMm ? `${letterSpacingMm}` : undefined
        }, g);
        t.textContent = text;
        return g;
    }

    /**
     * Dibuja marcas de recorte (crop marks) en las esquinas de un rectángulo
     */
    function appendCropMarks(parent, x, y, w, h, len) {
        const L = len || 4.5;
        const g = el('g', { stroke: '#94a3b8', 'stroke-width': 0.35, fill: 'none' }, parent);
        // Top-left
        el('line', { x1: x, y1: y - 1, x2: x, y2: Math.max(0.5, y - L) }, g);
        el('line', { x1: x - 1, y1: y, x2: Math.max(0.5, x - L), y2: y }, g);
        // Top-right
        el('line', { x1: x + w, y1: y - 1, x2: x + w, y2: Math.max(0.5, y - L) }, g);
        el('line', { x1: x + w + 1, y1: y, x2: x + w + L, y2: y }, g);
        // Bottom-left
        el('line', { x1: x, y1: y + h + 1, x2: x, y2: y + h + L }, g);
        el('line', { x1: x - 1, y1: y + h, x2: Math.max(0.5, x - L), y2: y + h }, g);
        // Bottom-right
        el('line', { x1: x + w, y1: y + h + 1, x2: x + w, y2: y + h + L }, g);
        el('line', { x1: x + w + 1, y1: y + h, x2: x + w + L, y2: y + h }, g);
    }

    /**
     * Dibuja marco decorativo para el modo Título / Cartel
     */
    function appendTitleFrame(parent, frameId, x, y, w, h, color) {
        if (!frameId || frameId === 'none') return;
        const c = color || '#1e293b';
        switch (frameId) {
            case 'simple':
                el('rect', { x, y, width: w, height: h, fill: 'none', stroke: c, 'stroke-width': 1.2, rx: 2 }, parent);
                break;
            case 'double':
                el('rect', { x, y, width: w, height: h, fill: 'none', stroke: c, 'stroke-width': 1.4, rx: 1.5 }, parent);
                el('rect', { x: x + 3.2, y: y + 3.2, width: w - 6.4, height: h - 6.4, fill: 'none', stroke: c, 'stroke-width': 0.55, rx: 1 }, parent);
                break;
            case 'dashed':
                el('rect', { x, y, width: w, height: h, fill: 'none', stroke: c, 'stroke-width': 1.3, 'stroke-dasharray': '5 3.5', rx: 3 }, parent);
                break;
            case 'bold':
                el('rect', { x: x + 1.5, y: y + 1.5, width: w - 3, height: h - 3, fill: 'none', stroke: c, 'stroke-width': 3.4, rx: 2 }, parent);
                break;
            case 'corners': {
                const L = Math.min(w, h) * 0.11;
                const g = el('g', { stroke: c, 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, parent);
                el('rect', { x: x + 2.5, y: y + 2.5, width: w - 5, height: h - 5, stroke: c, 'stroke-width': 0.45, opacity: '0.55' }, g);
                // 4 L-corners
                el('path', { d: `M ${x} ${y + L} L ${x} ${y} L ${x + L} ${y}` }, g);
                el('path', { d: `M ${x + w - L} ${y} L ${x + w} ${y} L ${x + w} ${y + L}` }, g);
                el('path', { d: `M ${x} ${y + h - L} L ${x} ${y + h} L ${x + L} ${y + h}` }, g);
                el('path', { d: `M ${x + w - L} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y + h - L}` }, g);
                break;
            }
        }
    }

    /**
     * Etiqueta discreta de página / ensamblaje en esquina inferior
     */
    function appendFooterNote(parent, pageW, pageH, text) {
        if (!text) return;
        const t = el('text', {
            x: pageW - 4,
            y: pageH - 2.6,
            'text-anchor': 'end',
            'font-family': 'system-ui, -apple-system, sans-serif',
            'font-size': 2.8,
            fill: '#94a3b8'
        }, parent);
        t.textContent = text;
    }

    /* =======================================================
       MODO 1: LETRAS / GUIRNALDA / BANDERINES
       ======================================================= */
    function buildLettersLayout(state, pageW, pageH, fontObj) {
        const raw = window.BANNER_PRESETS.applyTextCase(state.text || '', state.textCase);
        const chars = Array.from(raw).filter(ch => {
            if (ch === '\n' || ch === '\r') return false;
            if (!state.includeSpaces && ch === ' ') return false;
            return true;
        });

        if (chars.length === 0) {
            return { pages: [], meta: { totalPages: 0, itemCount: 0, approxLetterCm: '0 × 0' } };
        }

        const perPage = state.lettersPerPage === 'all' ? chars.length : (parseInt(state.lettersPerPage, 10) || 4);
        const [rows, cols] = getGridDimensions(perPage, state.orientation);
        const m = Math.max(0, parseFloat(state.marginMm) || 0);
        const usableW = Math.max(20, pageW - m * 2);
        const usableH = Math.max(20, pageH - m * 2);
        const cellW = usableW / cols;
        const cellH = usableH / rows;

        // Medimos referencia de altura uniforme (usamos 'H' y la altura máxima real de los caracteres presentes)
        const refH = measureStringAt100('H', fontObj, 0);
        let maxGlyphH100 = refH.height;
        const uniqueChars = Array.from(new Set(chars.filter(c => c !== ' ')));
        const glyphMetrics = {};
        uniqueChars.forEach(ch => {
            const bm = measureStringAt100(ch, fontObj, 0);
            glyphMetrics[ch] = bm;
            if (bm.height > maxGlyphH100) maxGlyphH100 = bm.height;
        });

        // Caja segura de una celda de ejemplo
        const sampleGeom = getShapeGeometry(state.shape, 0, 0, cellW, cellH);
        const strokePad = (state.styleMode === 'outline' || state.styleMode === 'dual' || state.styleMode === 'shadow3d')
            ? (state.strokeWidth * 2.2) : 0;
        const availW = Math.max(8, sampleGeom.safeBox.w - strokePad);
        const availH = Math.max(8, sampleGeom.safeBox.h - strokePad);

        // Tamaño base uniforme que ajusta la altura a la caja segura
        const scaleFactor = (state.sizePercent || 88) / 100;
        const uniformFontSize = (availH / maxGlyphH100) * 100 * scaleFactor;

        // Tamaño estimado en cm de una letra media
        const approxHcm = ((maxGlyphH100 / 100) * uniformFontSize / 10).toFixed(1);
        const approxWcm = ((cellW) / 10).toFixed(1);

        const pages = [];
        let globalIdx = 0;

        for (let i = 0; i < chars.length; i += perPage) {
            const slice = chars.slice(i, i + perPage);
            const items = [];

            slice.forEach((ch, slotIdx) => {
                const r = Math.floor(slotIdx / cols);
                const c = slotIdx % cols;
                const cellX = m + c * cellW;
                const cellY = m + r * cellH;
                const geom = getShapeGeometry(state.shape, cellX, cellY, cellW, cellH);

                if (ch === ' ') {
                    items.push({ ch, isSpace: true, cellX, cellY, cellW, cellH, geom, color: state.color });
                    return;
                }

                const bm = glyphMetrics[ch] || refH;
                let fs;
                if (state.uniformSize) {
                    // Uniforme en altura, pero protege letras anchas (W, M) si exceden el ancho
                    const maxFsForWidth = (availW / bm.width) * 100 * Math.min(1, scaleFactor + 0.06);
                    fs = Math.min(uniformFontSize, maxFsForWidth);
                } else {
                    // Cada letra ocupa el máximo posible de su celda
                    const fsH = (availH / bm.height) * 100 * scaleFactor;
                    const fsW = (availW / bm.width) * 100 * scaleFactor;
                    fs = Math.min(fsH, fsW);
                }

                const ratio = fs / 100;
                const tx = geom.safeBox.cx - (bm.x + bm.width / 2) * ratio;
                const ty = geom.safeBox.cy - (bm.y + bm.height / 2) * ratio;

                items.push({
                    ch,
                    isSpace: false,
                    cellX, cellY, cellW, cellH,
                    geom,
                    fontSize: fs,
                    tx, ty,
                    color: window.BANNER_PRESETS.getColorForIndex(state, globalIdx)
                });
                globalIdx += 1;
            });

            pages.push({
                kind: 'letters',
                pageIndex: pages.length,
                rows, cols, cellW, cellH, margin: m,
                items
            });
        }

        return {
            pages,
            meta: {
                totalPages: pages.length,
                itemCount: chars.filter(c => c !== ' ').length,
                dimensionsText: `Letra aprox. ${approxHcm} cm alto · Celda ${approxWcm} × ${(cellH / 10).toFixed(1)} cm`
            }
        };
    }

    function renderLettersPageSvg(page, state, pageW, pageH, fontObj, totalPages) {
        const svg = el('svg', {
            viewBox: `0 0 ${pageW} ${pageH}`,
            width: '100%',
            height: '100%',
            xmlns: SVG_NS,
            class: 'page-svg'
        });
        const defs = el('defs', null, svg);

        // Fondo de página
        el('rect', { x: 0, y: 0, width: pageW, height: pageH, fill: state.pageBg || '#ffffff' }, svg);

        page.items.forEach(item => {
            const { cellX, cellY, cellW, cellH, geom } = item;

            // Guías de corte de celda (solo si shape === 'none' o si showGuides está activo)
            if (state.showGuides && state.shape === 'none') {
                el('rect', {
                    x: cellX, y: cellY, width: cellW, height: cellH,
                    fill: 'none', stroke: '#cbd5e1', 'stroke-width': 0.45, 'stroke-dasharray': '3.5 2.5'
                }, svg);
            }

            // Forma de banderín / tarjeta
            if (state.shape !== 'none') {
                const shapeStroke = state.showGuides ? '#94a3b8' : (item.color || '#1e293b');
                const shapeDash = state.showGuides ? '3.5 2.2' : undefined;
                const shapeSW = state.showGuides ? 0.6 : 0.8;
                const shapeFill = state.shapeFill || '#ffffff';

                if (geom.type === 'rect') {
                    el('rect', {
                        x: geom.x, y: geom.y, width: geom.w, height: geom.h, rx: geom.rx,
                        fill: shapeFill, stroke: shapeStroke, 'stroke-width': shapeSW, 'stroke-dasharray': shapeDash
                    }, svg);
                } else if (geom.type === 'circle') {
                    el('circle', {
                        cx: geom.cx, cy: geom.cy, r: geom.r,
                        fill: shapeFill, stroke: shapeStroke, 'stroke-width': shapeSW, 'stroke-dasharray': shapeDash
                    }, svg);
                } else if (geom.type === 'polygon') {
                    const ptsStr = geom.points.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
                    el('polygon', {
                        points: ptsStr,
                        fill: shapeFill, stroke: shapeStroke, 'stroke-width': shapeSW, 'stroke-dasharray': shapeDash,
                        'stroke-linejoin': 'round'
                    }, svg);
                }

                // Agujeros para colgar con cuerda
                if (state.punchHoles && geom.holes.length) {
                    const hr = Math.max(1.8, Math.min(cellW, cellH) * 0.02);
                    geom.holes.forEach(h => {
                        el('circle', {
                            cx: h.x, cy: h.y, r: hr,
                            fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 0.45
                        }, svg);
                    });
                }
            }

            if (state.showCropMarks) {
                appendCropMarks(svg, cellX, cellY, cellW, cellH, 3.5);
            }

            if (!item.isSpace) {
                appendStyledText(svg, defs, {
                    text: item.ch,
                    x: item.tx,
                    y: item.ty,
                    fontSize: item.fontSize,
                    fontObj,
                    letterSpacingMm: 0,
                    styleMode: state.styleMode,
                    mainColor: item.color,
                    secondaryColor: state.secondaryColor,
                    strokeWidth: state.strokeWidth,
                    hollowBg: state.shape !== 'none' ? (state.shapeFill || '#ffffff') : (state.pageBg || '#ffffff'),
                    cx: geom.safeBox.cx,
                    cy: geom.safeBox.cy,
                    rotation: state.rotation,
                    mirror: state.mirror
                });
            }
        });

        if (state.showPageNumbers) {
            const label = state.mirror
                ? `Espejo · Hoja ${page.pageIndex + 1}/${totalPages}`
                : `Hoja ${page.pageIndex + 1}/${totalPages}`;
            appendFooterNote(svg, pageW, pageH, label);
        }

        return svg;
    }

    /* =======================================================
       MODO 2: TÍTULO / CARTEL (1 HOJA O 1 PALABRA POR HOJA)
       ======================================================= */
    function computeMultilineBlock(lines, boxX, boxY, boxW, boxH, state, fontObj) {
        const spacingPct = parseFloat(state.letterSpacing) || 0;
        const lineHeightMult = parseFloat(state.lineHeight) || 1.15;
        const cleanLines = lines.map(l => l.trim()).filter(Boolean);
        if (cleanLines.length === 0) return null;

        // Medimos cada línea a fontSize=100
        const metrics = cleanLines.map(line => {
            const m = measureStringAt100(line, fontObj, spacingPct);
            return { text: line, m };
        });

        const maxW100 = Math.max(...metrics.map(it => it.m.width), 10);
        const refH100 = Math.max(...metrics.map(it => it.m.height), 40);
        const step100 = refH100 * lineHeightMult;
        const totalH100 = refH100 + (metrics.length - 1) * step100;

        const strokePad = (state.styleMode === 'outline' || state.styleMode === 'dual' || state.styleMode === 'shadow3d')
            ? (state.strokeWidth * 2.5) : 0;
        const availW = Math.max(10, boxW - strokePad);
        const availH = Math.max(10, boxH - strokePad);

        const scaleFactor = (state.sizePercent || 88) / 100;
        const fontSize = Math.min(
            (availW / maxW100) * 100,
            (availH / totalH100) * 100
        ) * scaleFactor;

        const ratio = fontSize / 100;
        const letterSpacingMm = spacingPct * ratio;
        const renderedBlockH = totalH100 * ratio;
        const startTopY = boxY + (boxH - renderedBlockH) / 2;

        const placedLines = metrics.map((it, idx) => {
            const lineW = it.m.width * ratio;
            const lineH = it.m.height * ratio;
            const slotTop = startTopY + idx * (step100 * ratio);
            const slotCenterY = slotTop + (refH100 * ratio) / 2;

            let lineLeftX;
            if (state.titleAlign === 'left') {
                lineLeftX = boxX + strokePad / 2;
            } else if (state.titleAlign === 'right') {
                lineLeftX = boxX + boxW - lineW - strokePad / 2;
            } else {
                lineLeftX = boxX + (boxW - lineW) / 2;
            }

            const tx = lineLeftX - it.m.x * ratio;
            const ty = slotCenterY - (it.m.y + it.m.height / 2) * ratio;

            return {
                text: it.text,
                tx, ty,
                lineW, lineH,
                color: window.BANNER_PRESETS.getColorForIndex(state, idx)
            };
        });

        return {
            fontSize,
            letterSpacingMm,
            cx: boxX + boxW / 2,
            cy: boxY + boxH / 2,
            lines: placedLines
        };
    }

    function buildTitleLayout(state, pageW, pageH, fontObj) {
        const raw = window.BANNER_PRESETS.applyTextCase(state.text || '', state.textCase);
        const subtitle = (state.subtitle || '').trim();
        const m = Math.max(0, parseFloat(state.marginMm) || 0);
        const framePad = state.titleFrame && state.titleFrame !== 'none' ? 10 : 4;

        let chunks;
        if (state.wordPerPage) {
            chunks = raw.split(/\s+/).filter(Boolean).map(w => [w]);
        } else {
            const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
            chunks = lines.length ? [lines] : [];
        }

        if (chunks.length === 0) {
            return { pages: [], meta: { totalPages: 0, itemCount: 0, dimensionsText: '' } };
        }

        const boxX = m + framePad;
        const boxY = m + framePad;
        const boxW = Math.max(20, pageW - (m + framePad) * 2);
        const subReserve = subtitle ? Math.min(28, pageH * 0.13) : 0;
        const boxH = Math.max(20, pageH - (m + framePad) * 2 - subReserve);

        const pages = chunks.map((lines, idx) => {
            const block = computeMultilineBlock(lines, boxX, boxY, boxW, boxH, state, fontObj);
            return {
                kind: 'title',
                pageIndex: idx,
                margin: m,
                frameRect: { x: m + 2, y: m + 2, w: pageW - (m + 2) * 2, h: pageH - (m + 2) * 2 },
                block,
                subtitle,
                subY: pageH - m - framePad - subReserve * 0.25
            };
        });

        return {
            pages,
            meta: {
                totalPages: pages.length,
                itemCount: pages.length,
                dimensionsText: `Cartel ${(pageW / 10).toFixed(1)} × ${(pageH / 10).toFixed(1)} cm`
            }
        };
    }

    function renderTitlePageSvg(page, state, pageW, pageH, fontObj, totalPages) {
        const svg = el('svg', {
            viewBox: `0 0 ${pageW} ${pageH}`,
            width: '100%',
            height: '100%',
            xmlns: SVG_NS,
            class: 'page-svg'
        });
        const defs = el('defs', null, svg);

        el('rect', { x: 0, y: 0, width: pageW, height: pageH, fill: state.pageBg || '#ffffff' }, svg);

        // Marco decorativo
        const fr = page.frameRect;
        appendTitleFrame(svg, state.titleFrame, fr.x, fr.y, fr.w, fr.h, state.secondaryColor || state.color);

        if (state.showGuides) {
            el('rect', {
                x: page.margin, y: page.margin,
                width: pageW - page.margin * 2, height: pageH - page.margin * 2,
                fill: 'none', stroke: '#cbd5e1', 'stroke-width': 0.4, 'stroke-dasharray': '3 2.5'
            }, svg);
        }
        if (state.showCropMarks) {
            appendCropMarks(svg, page.margin, page.margin, pageW - page.margin * 2, pageH - page.margin * 2, 4);
        }

        if (page.block) {
            const { fontSize, letterSpacingMm, cx, cy, lines } = page.block;
            lines.forEach(line => {
                appendStyledText(svg, defs, {
                    text: line.text,
                    x: line.tx,
                    y: line.ty,
                    fontSize,
                    fontObj,
                    letterSpacingMm,
                    styleMode: state.styleMode,
                    mainColor: line.color,
                    secondaryColor: state.secondaryColor,
                    strokeWidth: state.strokeWidth,
                    hollowBg: state.pageBg || '#ffffff',
                    cx,
                    cy,
                    rotation: state.rotation,
                    mirror: state.mirror
                });
            });
        }

        // Subtítulo opcional
        if (page.subtitle) {
            const subFontSize = Math.max(6, Math.min(14, pageW * 0.042));
            const subEl = el('text', {
                x: pageW / 2,
                y: page.subY,
                'text-anchor': 'middle',
                'font-family': 'system-ui, -apple-system, "Segoe UI", sans-serif',
                'font-weight': '700',
                'font-size': subFontSize,
                'letter-spacing': '1.2',
                fill: state.secondaryColor || state.color,
                opacity: '0.85',
                transform: state.mirror ? `translate(${pageW} 0) scale(-1 1)` : undefined
            }, svg);
            subEl.textContent = page.subtitle;
        }

        if (state.showPageNumbers && (totalPages > 1 || state.mirror)) {
            const label = state.mirror
                ? `Espejo · ${page.pageIndex + 1}/${totalPages}`
                : `${page.pageIndex + 1}/${totalPages}`;
            appendFooterNote(svg, pageW, pageH, label);
        }

        return svg;
    }

    /* =======================================================
       MODO 3: PANCARTA GIGANTE (MOSAICO MULTIPÁGINA)
       ======================================================= */
    function buildBannerLayout(state, pageW, pageH, fontObj) {
        const raw = window.BANNER_PRESETS.applyTextCase(state.text || '', state.textCase);
        const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length === 0) {
            return { pages: [], meta: { totalPages: 0, itemCount: 0, dimensionsText: '' } };
        }

        const cols = Math.max(1, Math.min(10, parseInt(state.bannerCols, 10) || 4));
        const rows = Math.max(1, Math.min(4, parseInt(state.bannerRows, 10) || 1));
        const m = Math.max(0, parseFloat(state.marginMm) || 0);
        const ov = Math.max(0, Math.min(20, parseFloat(state.overlapMm) || 0));

        const printW = Math.max(30, pageW - m * 2);
        const printH = Math.max(30, pageH - m * 2);
        const stepW = Math.max(15, printW - ov);
        const stepH = Math.max(15, printH - ov);

        const totalW = cols * printW - (cols - 1) * ov;
        const totalH = rows * printH - (rows - 1) * ov;

        // Generamos el bloque de texto gigante sobre el lienzo virtual (totalW × totalH)
        const pad = Math.min(totalW, totalH) * 0.04;
        const block = computeMultilineBlock(lines, pad, pad, totalW - pad * 2, totalH - pad * 2, state, fontObj);

        const pages = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                pages.push({
                    kind: 'banner',
                    pageIndex: pages.length,
                    row: r,
                    col: c,
                    rows,
                    cols,
                    margin: m,
                    overlap: ov,
                    printW,
                    printH,
                    tileX: c * stepW,
                    tileY: r * stepH,
                    totalW,
                    totalH,
                    block
                });
            }
        }

        return {
            pages,
            meta: {
                totalPages: pages.length,
                itemCount: pages.length,
                totalW,
                totalH,
                dimensionsText: `Montada: ${(totalW / 10).toFixed(0)} × ${(totalH / 10).toFixed(0)} cm (${cols}×${rows} hojas)`
            }
        };
    }

    function renderBannerPageSvg(page, state, pageW, pageH, fontObj, totalPages) {
        const svg = el('svg', {
            viewBox: `0 0 ${pageW} ${pageH}`,
            width: '100%',
            height: '100%',
            xmlns: SVG_NS,
            class: 'page-svg'
        });
        const defs = el('defs', null, svg);

        // Fondo de página
        el('rect', { x: 0, y: 0, width: pageW, height: pageH, fill: '#ffffff' }, svg);

        // Clip al área imprimible de esta hoja
        const clipId = nextUid('tileclip');
        const clip = el('clipPath', { id: clipId }, defs);
        el('rect', { x: page.margin, y: page.margin, width: page.printW, height: page.printH }, clip);

        const contentGroup = el('g', { 'clip-path': `url(#${clipId})` }, svg);

        // Fondo de la pancarta dentro del área imprimible
        el('rect', {
            x: page.margin, y: page.margin,
            width: page.printW, height: page.printH,
            fill: state.pageBg || '#ffffff'
        }, contentGroup);

        // Trasladamos el lienzo virtual gigante para mostrar solo esta baldosa
        const worldG = el('g', {
            transform: `translate(${page.margin - page.tileX} ${page.margin - page.tileY})`
        }, contentGroup);

        // Marco decorativo alrededor de TODA la pancarta gigante si se seleccionó
        if (state.titleFrame && state.titleFrame !== 'none') {
            appendTitleFrame(worldG, state.titleFrame, 3, 3, page.totalW - 6, page.totalH - 6, state.secondaryColor || state.color);
        }

        if (page.block) {
            const { fontSize, letterSpacingMm, cx, cy, lines } = page.block;
            lines.forEach(line => {
                appendStyledText(worldG, defs, {
                    text: line.text,
                    x: line.tx,
                    y: line.ty,
                    fontSize,
                    fontObj,
                    letterSpacingMm,
                    styleMode: state.styleMode,
                    mainColor: line.color,
                    secondaryColor: state.secondaryColor,
                    strokeWidth: state.strokeWidth * 1.4,
                    hollowBg: state.pageBg || '#ffffff',
                    cx,
                    cy,
                    rotation: state.rotation,
                    mirror: state.mirror
                });
            });
        }

        // Guías de corte y solapas de pegado (overlap)
        if (state.showGuides) {
            // Borde del área imprimible
            el('rect', {
                x: page.margin, y: page.margin,
                width: page.printW, height: page.printH,
                fill: 'none', stroke: '#cbd5e1', 'stroke-width': 0.4, 'stroke-dasharray': '3 2.5'
            }, svg);

            // Solapa derecha (pegar la siguiente columna aquí)
            if (page.overlap > 0 && page.col < page.cols - 1) {
                const gx = page.margin + page.printW - page.overlap;
                el('rect', {
                    x: gx, y: page.margin, width: page.overlap, height: page.printH,
                    fill: '#3b82f6', opacity: '0.07'
                }, svg);
                el('line', {
                    x1: gx, y1: page.margin, x2: gx, y2: page.margin + page.printH,
                    stroke: '#3b82f6', 'stroke-width': 0.4, 'stroke-dasharray': '2.5 2'
                }, svg);
                const lbl = el('text', {
                    x: gx + page.overlap / 2,
                    y: page.margin + page.printH / 2,
                    'text-anchor': 'middle',
                    'font-family': 'system-ui, sans-serif',
                    'font-size': Math.min(3.2, page.overlap * 0.45),
                    fill: '#3b82f6',
                    opacity: '0.75',
                    transform: `rotate(-90 ${gx + page.overlap / 2} ${page.margin + page.printH / 2})`
                }, svg);
                lbl.textContent = 'SOLAPA · PEGAR SIGUIENTE HOJA';
            }

            // Solapa inferior (pegar la siguiente fila aquí)
            if (page.overlap > 0 && page.row < page.rows - 1) {
                const gy = page.margin + page.printH - page.overlap;
                el('rect', {
                    x: page.margin, y: gy, width: page.printW, height: page.overlap,
                    fill: '#3b82f6', opacity: '0.07'
                }, svg);
                el('line', {
                    x1: page.margin, y1: gy, x2: page.margin + page.printW, y2: gy,
                    stroke: '#3b82f6', 'stroke-width': 0.4, 'stroke-dasharray': '2.5 2'
                }, svg);
                const lbl = el('text', {
                    x: page.margin + page.printW / 2,
                    y: gy + page.overlap * 0.65,
                    'text-anchor': 'middle',
                    'font-family': 'system-ui, sans-serif',
                    'font-size': Math.min(3.2, page.overlap * 0.45),
                    fill: '#3b82f6',
                    opacity: '0.75'
                }, svg);
                lbl.textContent = 'SOLAPA · PEGAR FILA INFERIOR';
            }
        }

        if (state.showCropMarks) {
            appendCropMarks(svg, page.margin, page.margin, page.printW, page.printH, 4);
        }

        if (state.showPageNumbers) {
            const coord = `Fila ${page.row + 1} · Col ${page.col + 1} (${page.pageIndex + 1}/${totalPages})`;
            appendFooterNote(svg, pageW, pageH, state.mirror ? `Espejo · ${coord}` : coord);
        }

        return svg;
    }

    /* =======================================================
       API PÚBLICA: CONSTRUIR LAYOUT Y RENDERIZAR TODAS LAS PÁGINAS
       ======================================================= */
    function buildLayout(state) {
        const { w: pageW, h: pageH } = window.BANNER_PRESETS.getPageDimensionsMm(state);
        const fontObj = window.BANNER_FONTS.getById(state.fontId);
        let result;

        if (state.mode === 'title') {
            result = buildTitleLayout(state, pageW, pageH, fontObj);
        } else if (state.mode === 'banner') {
            result = buildBannerLayout(state, pageW, pageH, fontObj);
        } else {
            result = buildLettersLayout(state, pageW, pageH, fontObj);
        }

        return {
            pageW,
            pageH,
            fontObj,
            pages: result.pages,
            meta: result.meta
        };
    }

    function renderPageSvg(page, layout, state) {
        const total = layout.pages.length;
        if (page.kind === 'title') {
            return renderTitlePageSvg(page, state, layout.pageW, layout.pageH, layout.fontObj, total);
        }
        if (page.kind === 'banner') {
            return renderBannerPageSvg(page, state, layout.pageW, layout.pageH, layout.fontObj, total);
        }
        return renderLettersPageSvg(page, state, layout.pageW, layout.pageH, layout.fontObj, total);
    }

    return {
        buildLayout,
        renderPageSvg,
        getShapeGeometry
    };
})();
