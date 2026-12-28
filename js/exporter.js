/* =========================================================
   EXPORTADOR DE ALTA RESOLUCIÓN (PDF MULTIPÁGINA, PNG, SVG)
   Compatible con iPhone (iOS Safari), Android y Escritorio
   ========================================================= */

window.BANNER_EXPORTER = (function () {
    const MAX_CANVAS_PIXELS = 9500000; // Seguro para límite de memoria en iOS Safari

    function getPxPerMm(pageW, pageH, desiredDpi) {
        const target = (desiredDpi || 200) / 25.4;
        const pixels = (pageW * target) * (pageH * target);
        if (pixels <= MAX_CANVAS_PIXELS) return target;
        return Math.sqrt(MAX_CANVAS_PIXELS / (pageW * pageH));
    }

    function createStripePattern(ctx, color, pxPerMm) {
        const size = Math.max(12, Math.round(6 * pxPerMm));
        const pCanvas = document.createElement('canvas');
        pCanvas.width = size;
        pCanvas.height = size;
        const pCtx = pCanvas.getContext('2d');
        pCtx.fillStyle = '#ffffff';
        pCtx.fillRect(0, 0, size, size);
        pCtx.strokeStyle = color;
        pCtx.lineWidth = size * 0.42;
        pCtx.beginPath();
        pCtx.moveTo(-size, size);
        pCtx.lineTo(size, -size);
        pCtx.moveTo(0, size * 2);
        pCtx.lineTo(size * 2, 0);
        pCtx.moveTo(-size * 0.5, size * 0.5);
        pCtx.lineTo(size * 0.5, -size * 0.5);
        pCtx.moveTo(0, size);
        pCtx.lineTo(size, 0);
        pCtx.stroke();
        const pat = ctx.createPattern(pCanvas, 'repeat');
        if (pat && pat.setTransform) {
            pat.setTransform(new DOMMatrix().scale(1 / pxPerMm, 1 / pxPerMm));
        }
        return pat;
    }

    function createDotsPattern(ctx, color, pxPerMm) {
        const size = Math.max(14, Math.round(6.5 * pxPerMm));
        const pCanvas = document.createElement('canvas');
        pCanvas.width = size;
        pCanvas.height = size;
        const pCtx = pCanvas.getContext('2d');
        pCtx.fillStyle = color;
        pCtx.fillRect(0, 0, size, size);
        pCtx.fillStyle = 'rgba(255,255,255,0.88)';
        pCtx.beginPath();
        pCtx.arc(size / 2, size / 2, size * 0.23, 0, Math.PI * 2);
        pCtx.fill();
        const pat = ctx.createPattern(pCanvas, 'repeat');
        if (pat && pat.setTransform) {
            pat.setTransform(new DOMMatrix().scale(1 / pxPerMm, 1 / pxPerMm));
        }
        return pat;
    }

    function drawTextWithSpacing(ctx, text, x, y, spacingMm, strokeFirst, hasFill, hasStroke) {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        if (!spacingMm || Math.abs(spacingMm) < 0.05) {
            if (strokeFirst) {
                if (hasStroke) ctx.strokeText(text, x, y);
                if (hasFill) ctx.fillText(text, x, y);
            } else {
                if (hasFill) ctx.fillText(text, x, y);
                if (hasStroke) ctx.strokeText(text, x, y);
            }
            return;
        }

        // Fallback compatible en todos los navegadores (incl. iOS Safari) para letter-spacing manual
        const chars = Array.from(text);
        let curX = x;
        for (const ch of chars) {
            if (strokeFirst) {
                if (hasStroke) ctx.strokeText(ch, curX, y);
                if (hasFill) ctx.fillText(ch, curX, y);
            } else {
                if (hasFill) ctx.fillText(ch, curX, y);
                if (hasStroke) ctx.strokeText(ch, curX, y);
            }
            curX += ctx.measureText(ch).width + spacingMm;
        }
    }

    function drawStyledTextCanvas(ctx, opts, pxPerMm) {
        const {
            text, x, y, fontSize, fontObj, letterSpacingMm,
            styleMode, mainColor, secondaryColor, strokeWidth, hollowBg,
            cx, cy, rotation, mirror
        } = opts;

        const family = window.BANNER_FONTS.getCssFamily(fontObj);
        const weight = fontObj.weight || 400;

        ctx.save();
        if (rotation && Math.abs(rotation) > 0.1) {
            ctx.translate(cx, cy);
            ctx.rotate((rotation * Math.PI) / 180);
            ctx.translate(-cx, -cy);
        }
        if (mirror) {
            ctx.translate(cx * 2, 0);
            ctx.scale(-1, 1);
        }

        ctx.font = `${weight} ${fontSize}px ${family}`;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        const sec = secondaryColor || '#111827';

        if (styleMode === 'shadow3d') {
            const offset = Math.max(1.4, Math.min(fontSize * 0.06, 7));
            ctx.fillStyle = sec;
            ctx.strokeStyle = sec;
            ctx.lineWidth = Math.max(0.8, strokeWidth * 0.9);
            drawTextWithSpacing(ctx, text, x + offset, y + offset, letterSpacingMm, true, true, true);

            ctx.fillStyle = mainColor;
            ctx.strokeStyle = sec;
            ctx.lineWidth = Math.max(0.8, strokeWidth * 0.9);
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, true, true, true);
        } else if (styleMode === 'outline') {
            ctx.fillStyle = hollowBg || '#ffffff';
            ctx.strokeStyle = mainColor;
            ctx.lineWidth = strokeWidth * 2;
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, true, true, true);
        } else if (styleMode === 'dual') {
            ctx.fillStyle = mainColor;
            ctx.strokeStyle = sec;
            ctx.lineWidth = strokeWidth * 1.65;
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, true, true, true);
        } else if (styleMode === 'gradient') {
            const mW = Math.max(fontSize, ctx.measureText(text).width);
            const grad = ctx.createLinearGradient(x, y - fontSize * 0.8, x + mW, y + fontSize * 0.2);
            grad.addColorStop(0, mainColor);
            grad.addColorStop(1, sec);
            ctx.fillStyle = grad;
            ctx.strokeStyle = sec;
            ctx.lineWidth = strokeWidth > 0 ? Math.min(strokeWidth * 0.45, 1.4) : 0;
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, true, true, ctx.lineWidth > 0);
        } else if (styleMode === 'stripes') {
            ctx.fillStyle = createStripePattern(ctx, mainColor, pxPerMm) || mainColor;
            ctx.strokeStyle = mainColor;
            ctx.lineWidth = Math.max(1.2, strokeWidth);
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, true, true, true);
        } else if (styleMode === 'dots') {
            ctx.fillStyle = createDotsPattern(ctx, mainColor, pxPerMm) || mainColor;
            ctx.strokeStyle = sec;
            ctx.lineWidth = Math.max(1.0, strokeWidth * 0.9);
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, true, true, true);
        } else {
            ctx.fillStyle = mainColor;
            drawTextWithSpacing(ctx, text, x, y, letterSpacingMm, false, true, false);
        }

        ctx.restore();
    }

    function drawCropMarksCanvas(ctx, x, y, w, h, len) {
        const L = len || 4.5;
        ctx.save();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 0.35;
        ctx.setLineDash([]);
        ctx.beginPath();
        // TL
        ctx.moveTo(x, y - 1); ctx.lineTo(x, Math.max(0.5, y - L));
        ctx.moveTo(x - 1, y); ctx.lineTo(Math.max(0.5, x - L), y);
        // TR
        ctx.moveTo(x + w, y - 1); ctx.lineTo(x + w, Math.max(0.5, y - L));
        ctx.moveTo(x + w + 1, y); ctx.lineTo(x + w + L, y);
        // BL
        ctx.moveTo(x, y + h + 1); ctx.lineTo(x, y + h + L);
        ctx.moveTo(x - 1, y + h); ctx.lineTo(Math.max(0.5, x - L), y + h);
        // BR
        ctx.moveTo(x + w, y + h + 1); ctx.lineTo(x + w, y + h + L);
        ctx.moveTo(x + w + 1, y + h); ctx.lineTo(x + w + L, y + h);
        ctx.stroke();
        ctx.restore();
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
        const rr = Math.min(r || 0, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rr, y);
        ctx.lineTo(x + w - rr, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
        ctx.lineTo(x + w, y + h - rr);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
        ctx.lineTo(x + rr, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
        ctx.lineTo(x, y + rr);
        ctx.quadraticCurveTo(x, y, x + rr, y);
        ctx.closePath();
    }

    function drawTitleFrameCanvas(ctx, frameId, x, y, w, h, color) {
        if (!frameId || frameId === 'none') return;
        ctx.save();
        ctx.strokeStyle = color || '#1e293b';
        ctx.fillStyle = 'transparent';
        ctx.setLineDash([]);
        switch (frameId) {
            case 'simple':
                ctx.lineWidth = 1.2;
                drawRoundRect(ctx, x, y, w, h, 2);
                ctx.stroke();
                break;
            case 'double':
                ctx.lineWidth = 1.4;
                drawRoundRect(ctx, x, y, w, h, 1.5);
                ctx.stroke();
                ctx.lineWidth = 0.55;
                drawRoundRect(ctx, x + 3.2, y + 3.2, w - 6.4, h - 6.4, 1);
                ctx.stroke();
                break;
            case 'dashed':
                ctx.lineWidth = 1.3;
                ctx.setLineDash([5, 3.5]);
                drawRoundRect(ctx, x, y, w, h, 3);
                ctx.stroke();
                break;
            case 'bold':
                ctx.lineWidth = 3.4;
                drawRoundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 2);
                ctx.stroke();
                break;
            case 'corners': {
                const L = Math.min(w, h) * 0.11;
                ctx.save();
                ctx.globalAlpha = 0.55;
                ctx.lineWidth = 0.45;
                ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
                ctx.restore();
                ctx.lineWidth = 1.8;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(x, y + L); ctx.lineTo(x, y); ctx.lineTo(x + L, y);
                ctx.moveTo(x + w - L, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + L);
                ctx.moveTo(x, y + h - L); ctx.lineTo(x, y + h); ctx.lineTo(x + L, y + h);
                ctx.moveTo(x + w - L, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - L);
                ctx.stroke();
                break;
            }
        }
        ctx.restore();
    }

    function drawFooterNoteCanvas(ctx, pageW, pageH, text) {
        if (!text) return;
        ctx.save();
        ctx.font = '400 2.8px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(text, pageW - 4, pageH - 2.6);
        ctx.restore();
    }

    /**
     * Renderiza una página exacta a un <canvas> de alta resolución
     */
    function renderPageToCanvas(page, layout, state, dpi) {
        const { pageW, pageH, fontObj } = layout;
        const totalPages = layout.pages.length;
        const pxPerMm = getPxPerMm(pageW, pageH, dpi || 200);

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(pageW * pxPerMm);
        canvas.height = Math.round(pageH * pxPerMm);
        const ctx = canvas.getContext('2d');
        ctx.scale(pxPerMm, pxPerMm);

        // Fondo blanco base
        ctx.fillStyle = page.kind === 'banner' ? '#ffffff' : (state.pageBg || '#ffffff');
        ctx.fillRect(0, 0, pageW, pageH);

        if (page.kind === 'letters') {
            page.items.forEach(item => {
                const { cellX, cellY, cellW, cellH, geom } = item;

                if (state.showGuides && state.shape === 'none') {
                    ctx.save();
                    ctx.strokeStyle = '#cbd5e1';
                    ctx.lineWidth = 0.45;
                    ctx.setLineDash([3.5, 2.5]);
                    ctx.strokeRect(cellX, cellY, cellW, cellH);
                    ctx.restore();
                }

                if (state.shape !== 'none') {
                    ctx.save();
                    ctx.fillStyle = state.shapeFill || '#ffffff';
                    ctx.strokeStyle = state.showGuides ? '#94a3b8' : (item.color || '#1e293b');
                    ctx.lineWidth = state.showGuides ? 0.6 : 0.8;
                    ctx.lineJoin = 'round';
                    ctx.setLineDash(state.showGuides ? [3.5, 2.2] : []);

                    if (geom.type === 'rect') {
                        drawRoundRect(ctx, geom.x, geom.y, geom.w, geom.h, geom.rx);
                        ctx.fill();
                        ctx.stroke();
                    } else if (geom.type === 'circle') {
                        ctx.beginPath();
                        ctx.arc(geom.cx, geom.cy, geom.r, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                    } else if (geom.type === 'polygon') {
                        ctx.beginPath();
                        geom.points.forEach((pt, idx) => {
                            if (idx === 0) ctx.moveTo(pt[0], pt[1]);
                            else ctx.lineTo(pt[0], pt[1]);
                        });
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                    }
                    ctx.restore();

                    if (state.punchHoles && geom.holes.length) {
                        const hr = Math.max(1.8, Math.min(cellW, cellH) * 0.02);
                        geom.holes.forEach(h => {
                            ctx.save();
                            ctx.fillStyle = '#ffffff';
                            ctx.strokeStyle = '#94a3b8';
                            ctx.lineWidth = 0.45;
                            ctx.beginPath();
                            ctx.arc(h.x, h.y, hr, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.stroke();
                            ctx.restore();
                        });
                    }
                }

                if (state.showCropMarks) {
                    drawCropMarksCanvas(ctx, cellX, cellY, cellW, cellH, 3.5);
                }

                if (!item.isSpace) {
                    drawStyledTextCanvas(ctx, {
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
                    }, pxPerMm);
                }
            });

            if (state.showPageNumbers) {
                const label = state.mirror
                    ? `Espejo · Hoja ${page.pageIndex + 1}/${totalPages}`
                    : `Hoja ${page.pageIndex + 1}/${totalPages}`;
                drawFooterNoteCanvas(ctx, pageW, pageH, label);
            }
        } else if (page.kind === 'title') {
            const fr = page.frameRect;
            drawTitleFrameCanvas(ctx, state.titleFrame, fr.x, fr.y, fr.w, fr.h, state.secondaryColor || state.color);

            if (state.showGuides) {
                ctx.save();
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 0.4;
                ctx.setLineDash([3, 2.5]);
                ctx.strokeRect(page.margin, page.margin, pageW - page.margin * 2, pageH - page.margin * 2);
                ctx.restore();
            }
            if (state.showCropMarks) {
                drawCropMarksCanvas(ctx, page.margin, page.margin, pageW - page.margin * 2, pageH - page.margin * 2, 4);
            }

            if (page.block) {
                const { fontSize, letterSpacingMm, cx, cy, lines } = page.block;
                lines.forEach(line => {
                    drawStyledTextCanvas(ctx, {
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
                        cx, cy,
                        rotation: state.rotation,
                        mirror: state.mirror
                    }, pxPerMm);
                });
            }

            if (page.subtitle) {
                const subFontSize = Math.max(6, Math.min(14, pageW * 0.042));
                ctx.save();
                if (state.mirror) {
                    ctx.translate(pageW, 0);
                    ctx.scale(-1, 1);
                }
                ctx.font = `700 ${subFontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
                ctx.fillStyle = state.secondaryColor || state.color;
                ctx.globalAlpha = 0.85;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'alphabetic';
                ctx.fillText(page.subtitle, pageW / 2, page.subY);
                ctx.restore();
            }

            if (state.showPageNumbers && (totalPages > 1 || state.mirror)) {
                const label = state.mirror
                    ? `Espejo · ${page.pageIndex + 1}/${totalPages}`
                    : `${page.pageIndex + 1}/${totalPages}`;
                drawFooterNoteCanvas(ctx, pageW, pageH, label);
            }
        } else if (page.kind === 'banner') {
            ctx.save();
            ctx.beginPath();
            ctx.rect(page.margin, page.margin, page.printW, page.printH);
            ctx.clip();

            ctx.fillStyle = state.pageBg || '#ffffff';
            ctx.fillRect(page.margin, page.margin, page.printW, page.printH);

            ctx.translate(page.margin - page.tileX, page.margin - page.tileY);

            if (state.titleFrame && state.titleFrame !== 'none') {
                drawTitleFrameCanvas(ctx, state.titleFrame, 3, 3, page.totalW - 6, page.totalH - 6, state.secondaryColor || state.color);
            }

            if (page.block) {
                const { fontSize, letterSpacingMm, cx, cy, lines } = page.block;
                lines.forEach(line => {
                    drawStyledTextCanvas(ctx, {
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
                        cx, cy,
                        rotation: state.rotation,
                        mirror: state.mirror
                    }, pxPerMm);
                });
            }
            ctx.restore();

            if (state.showGuides) {
                ctx.save();
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 0.4;
                ctx.setLineDash([3, 2.5]);
                ctx.strokeRect(page.margin, page.margin, page.printW, page.printH);

                if (page.overlap > 0 && page.col < page.cols - 1) {
                    const gx = page.margin + page.printW - page.overlap;
                    ctx.fillStyle = 'rgba(59, 130, 246, 0.07)';
                    ctx.fillRect(gx, page.margin, page.overlap, page.printH);
                    ctx.strokeStyle = '#3b82f6';
                    ctx.setLineDash([2.5, 2]);
                    ctx.beginPath();
                    ctx.moveTo(gx, page.margin);
                    ctx.lineTo(gx, page.margin + page.printH);
                    ctx.stroke();

                    ctx.save();
                    ctx.translate(gx + page.overlap / 2, page.margin + page.printH / 2);
                    ctx.rotate(-Math.PI / 2);
                    ctx.font = `400 ${Math.min(3.2, page.overlap * 0.45)}px system-ui, sans-serif`;
                    ctx.fillStyle = 'rgba(59, 130, 246, 0.75)';
                    ctx.textAlign = 'center';
                    ctx.fillText('SOLAPA · PEGAR SIGUIENTE HOJA', 0, 1);
                    ctx.restore();
                }

                if (page.overlap > 0 && page.row < page.rows - 1) {
                    const gy = page.margin + page.printH - page.overlap;
                    ctx.fillStyle = 'rgba(59, 130, 246, 0.07)';
                    ctx.fillRect(page.margin, gy, page.printW, page.overlap);
                    ctx.strokeStyle = '#3b82f6';
                    ctx.setLineDash([2.5, 2]);
                    ctx.beginPath();
                    ctx.moveTo(page.margin, gy);
                    ctx.lineTo(page.margin + page.printW, gy);
                    ctx.stroke();

                    ctx.font = `400 ${Math.min(3.2, page.overlap * 0.45)}px system-ui, sans-serif`;
                    ctx.fillStyle = 'rgba(59, 130, 246, 0.75)';
                    ctx.textAlign = 'center';
                    ctx.fillText('SOLAPA · PEGAR FILA INFERIOR', page.margin + page.printW / 2, gy + page.overlap * 0.65);
                }
                ctx.restore();
            }

            if (state.showCropMarks) {
                drawCropMarksCanvas(ctx, page.margin, page.margin, page.printW, page.printH, 4);
            }

            if (state.showPageNumbers) {
                const coord = `Fila ${page.row + 1} · Col ${page.col + 1} (${page.pageIndex + 1}/${totalPages})`;
                drawFooterNoteCanvas(ctx, pageW, pageH, state.mirror ? `Espejo · ${coord}` : coord);
            }
        }

        return canvas;
    }

    function slugifyFilename(text) {
        const clean = (text || 'pancarta')
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 32);
        return clean || 'pancarta';
    }

    function triggerBlobDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 1500);
    }

    function loadJsPdf() {
        if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            s.onload = () => {
                if (window.jspdf && window.jspdf.jsPDF) resolve(window.jspdf.jsPDF);
                else reject(new Error('No se pudo cargar jsPDF'));
            };
            s.onerror = () => reject(new Error('Sin conexión para cargar el generador PDF'));
            document.head.appendChild(s);
        });
    }

    /**
     * Genera y descarga (o comparte en móvil) el PDF multipágina listo para imprimir
     */
    async function exportPDF(layout, state, options) {
        const opts = options || {};
        if (!layout || !layout.pages || layout.pages.length === 0) {
            throw new Error('Escribe algún texto primero.');
        }

        await window.BANNER_FONTS.ensureFontLoaded(state.fontId, state.text);
        const jsPDF = await loadJsPdf();

        const { pageW, pageH } = layout;
        const orientation = pageW > pageH ? 'landscape' : 'portrait';
        const pdf = new jsPDF({
            orientation,
            unit: 'mm',
            format: [pageW, pageH],
            compress: true
        });

        const dpi = layout.pages.length > 12 ? 150 : 200;

        for (let i = 0; i < layout.pages.length; i++) {
            if (opts.onProgress) opts.onProgress(i + 1, layout.pages.length);
            // Ceder un frame para mantener fluida la UI móvil
            await new Promise(r => setTimeout(r, 10));

            if (i > 0) pdf.addPage([pageW, pageH], orientation);
            const canvas = renderPageToCanvas(layout.pages[i], layout, state, dpi);
            const imgData = canvas.toDataURL('image/jpeg', 0.94);
            pdf.addImage(imgData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
            // Liberar memoria del canvas en iOS Safari inmediatamente
            canvas.width = 1;
            canvas.height = 1;
        }

        const filename = `${slugifyFilename(state.text)}-${state.paperSize}.pdf`;
        const blob = pdf.output('blob');

        // En iPhone/Android, si se pidió compartir y el navegador soporta compartir archivos
        if (opts.share && navigator.canShare) {
            const file = new File([blob], filename, { type: 'application/pdf' });
            if (navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: state.text || 'Mi Pancarta',
                    text: 'Pancarta lista para imprimir en PDF',
                    files: [file]
                });
                return { shared: true, filename };
            }
        }

        triggerBlobDownload(blob, filename);
        return { shared: false, filename };
    }

    /**
     * Descarga una página concreta como imagen PNG de alta resolución
     */
    async function exportPagePNG(pageIndex, layout, state) {
        if (!layout || !layout.pages[pageIndex]) return;
        await window.BANNER_FONTS.ensureFontLoaded(state.fontId, state.text);
        const canvas = renderPageToCanvas(layout.pages[pageIndex], layout, state, 220);
        const filename = `${slugifyFilename(state.text)}-hoja-${pageIndex + 1}.png`;
        return new Promise((resolve) => {
            canvas.toBlob(blob => {
                if (blob) triggerBlobDownload(blob, filename);
                canvas.width = 1;
                canvas.height = 1;
                resolve(filename);
            }, 'image/png');
        });
    }

    /**
     * Descarga una página concreta como archivo SVG vectorial (ideal Cricut / imprenta)
     */
    function exportPageSVG(pageIndex, layout, state) {
        if (!layout || !layout.pages[pageIndex]) return;
        const svg = window.BANNER_RENDERER.renderPageSvg(layout.pages[pageIndex], layout, state);
        const fontObj = layout.fontObj;
        const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        styleEl.textContent = `@import url('https://fonts.googleapis.com/css2?family=${fontObj.api}&display=swap');`;
        svg.insertBefore(styleEl, svg.firstChild);

        const serializer = new XMLSerializer();
        const source = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(svg);
        const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
        const filename = `${slugifyFilename(state.text)}-hoja-${pageIndex + 1}.svg`;
        triggerBlobDownload(blob, filename);
        return filename;
    }

    return {
        exportPDF,
        exportPagePNG,
        exportPageSVG,
        renderPageToCanvas
    };
})();
