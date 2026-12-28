# 🎨 Pancarta Studio (`plantilla-pancarta`)

> Crea **pancartas gigantes**, **banderines recortables**, **letras para goma EVA** y **títulos imprimibles** en cualquier tamaño de papel, directamente desde **iPhone, Android u ordenador**, sin instalar nada.

---

## ✨ Novedades y Características Principales

### 🧩 3 Modos de Creación
1. **🔤 Letras / Guirnalda**: Imprime 1, 2, 3, 4, 6, 8, 9, 12 o todas las letras por hoja con **tamaño uniforme**, protección automática para letras anchas (`M`, `W`), y **7 formas recortables de banderín** (sin forma, tarjeta, triangular, cola de golondrina, escudo, círculo y hexágono) con **marcas de agujeros para cuerda**.
2. **📰 Título / Cartel**: Crea portadas, letreros y carteles multilínea (con subtítulo opcional, alineación y **marcos decorativos**) o imprime **una palabra gigante por hoja**.
3. **📣 Pancarta Gigante (Mosaico)**: Divide automáticamente cualquier frase en **2 a 10 columnas × 1 a 3 filas** de hojas con **solapas de pegado configurables (0–15 mm)**, marcas de corte, numeración de montaje (`Fila 1 · Col 2`) y cálculo exacto del tamaño montado en centímetros.

### ✍️ 63 Tipografías con Selector Visual en Vivo
* **Selector visual con búsqueda y 6 categorías** (Impacto, Fiesta, Elegantes/Caligrafía, Manuscritas/Escolares, Deportivas/Modernas, Clásicas/Temáticas) donde ves cada fuente escrita con **tu propio texto**.
* Carga dinámica bajo demanda para que vaya rapidísimo en móvil.
* Control de **MAYÚSCULAS / Tal cual / Título / minúsculas**, espaciado entre letras, interlineado, rotación, símbolos rápidos (`¡ ¿ Ñ ★ ♥ ✿ ♫`) y **🪞 Modo Espejo** (ideal para calcar en goma EVA / foami, cartulina o papel transfer).

### 🎨 Estilos, Paletas y Ahorro de Tinta
* **7 estilos vectoriales nítidos**: Sólido, Contorno (con color y grosor personalizables), Bicolor (relleno + borde exterior limpio), Sombra 3D, Degradado, Rayas y Lunares.
* **9 paletas de color**: Un solo color, Alternar 2 colores, Arcoíris Fiesta, Pastel Dulce, Neón, Elegante Dorado, Navidad, Halloween y Océano.
* Botón 1-clic de **🌿 Ahorro de tinta** y **8 plantillas rápidas** (Cumpleaños, Te echaremos de menos, Pancarta Gigante, Molde Goma EVA, Baby Shower, Título Elegante, Evento/Oferta, Póster 2×2).

### 📄 Tamaños Reales de Papel e Impresión Exacta
* **Formatos incluidos**: **A4**, **A3**, **A5**, **Carta (Letter)**, **Oficio (Legal)**, **Cuadrado** y **Personalizado en cm**, en orientación Vertical u Horizontal y con márgenes ajustables (`0–25 mm`).
* Motor SVG en **milímetros reales**: lo que ves en la pantalla del iPhone coincide al milímetro con lo que sale por la impresora (AirPrint, Android o PC), sin letras encogidas ni páginas en blanco extra.

### 📤 Exportación y Flujo Móvil ↔ Ordenador
* **🖨️ Impresión directa vectorial** (`window.print()`).
* **📄 Exportar PDF multipágina** en dimensiones reales (con botón **Enviar PDF** nativo en iPhone/Android vía AirDrop, WhatsApp o Archivos).
* **🖼️ Descarga individual por hoja** en **PNG** (alta resolución) y **SVG vectorial** (ideal para Cricut, Silhouette o imprenta).
* **🔗 Compartir enlace**: diseña en tu iPhone y ábrelo exactamente igual en tu ordenador para imprimir.
* **💾 Guardado automático** + gestor de **Mis Diseños** + **Modo Oscuro** + soporte **PWA** (añadir a pantalla de inicio en iOS/Android).

---

## 🚀 Uso Rápido

No requiere instalación, Node.js ni paso de compilación:

1. Abre `index.html` directamente en cualquier navegador moderno (Safari en iPhone, Chrome en Android, Edge/Chrome/Firefox en PC) o publícalo en **GitHub Pages**.
2. Escribe tu mensaje, elige modo, tipografía y tamaño de papel.
3. Pulsa **Imprimir** o **PDF**.

---

## 📁 Estructura del Proyecto

* `index.html` — Interfaz responsive (panel lateral en PC + barra inferior y cajón deslizable en móvil)
* `styles.css` — Estilos táctiles, safe-areas de iPhone, modo oscuro y reglas `@media print` en mm
* `manifest.json` — Configuración PWA para instalar en pantalla de inicio
* `js/fonts.js` — Catálogo y cargador dinámico de 63 Google Fonts
* `js/presets.js` — Tamaños de papel, paletas, formas de banderín, marcos y plantillas
* `js/renderer.js` — Motor de composición exacta en milímetros y renderizador SVG
* `js/exporter.js` — Exportación de PDF multipágina, PNG de alta resolución y SVG vectorial
* `js/app.js` — Gestión de estado, historial Deshacer/Rehacer, persistencia y modales
