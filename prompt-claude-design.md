# Prompt para Claude Design — Dōgu Estudio

Copia todo lo que está debajo de la línea y pégalo en Claude Design (adjunta también la imagen de la paleta y el archivo `Kinetic typography scroll.html`).

---

Diseña, con enfoque **mobile first** y totalmente responsive, el sitio web completo de **Dōgu Estudio**, una startup creativa que trabaja en cuatro áreas: **Programación, Fotografía, Marketing y Diseño gráfico**. El sitio debe sentirse como un estudio de autor: muy interactivo, cinematográfico, con mucho motion ligado al scroll y al cursor. Todo el copy va en español.

## 1. Sistema visual

### Paleta (de la imagen adjunta "Sutil y Profesional")
| Token | Hex | Uso |
|---|---|---|
| `--mist` | `#90AFC5` | Diseño gráfico |
| `--stone` | `#336B87` | Marketing |
| `--shadow` | `#2A3132` | Programación |
| `--autumn` | `#763626` | Fotografía |
| `--paper` | `#EEF1F2` | Fondo neutro del home y texto sobre fondos oscuros |

Asignación de color por área (fondo de su sección en el home y fondo completo de su página):
- **Programación → `#2A3132` shadow**: oscuro como un editor de código; texto en `--paper`, acentos en `--mist`.
- **Fotografía → `#763626` autumn foliage**: cálido como un cuarto oscuro y la luz de la hora dorada; texto en `--paper`.
- **Marketing → `#336B87` stone**: confianza, datos, crecimiento; texto en `--paper`, acentos en `--mist`.
- **Diseño gráfico → `#90AFC5` mist**: lienzo claro y abierto; texto en `--shadow`, acentos en `--autumn`.

Comprueba contraste AA en cada combinación texto/fondo.

### Tipografía
- **Principal: Capriola** (Google Fonts) — títulos, logotipo "Dōgu Estudio", palabras cinéticas. Ojo: Capriola solo tiene peso 400; consigue el impacto con tamaño (clamp hasta ~14vw), tracking negativo, versiones outline (`-webkit-text-stroke`) y contraste relleno/contorno, no con negritas.
- **Secundaria: Advent Pro** (variable 100–900) — cuerpo, navegación, etiquetas, números, microcopy en mayúsculas con tracking amplio. Aprovecha que es variable: anima `font-weight` al hacer hover o con el scroll.
- Respeta el macrón: siempre "Dōgu".

### Textura y detalles
- Grano sutil (SVG feTurbulence) fijo sobre toda la página.
- Cursor personalizado: punto con `mix-blend-mode: difference` que crece sobre elementos interactivos y muestra una etiqueta ("ver", "abrir", "arrastrar") según el contexto.
- Scroll suave tipo Lenis.
- Transiciones entre páginas: cortina del color del área de destino que cubre la pantalla y se retira.

## 2. Títulos cinéticos (obligatorio en TODOS los títulos)

Todos los títulos del sitio usan tipografía cinética ligada al scroll, basada en los efectos del archivo HTML adjunto (GSAP + ScrollTrigger, `scrub`). Usa este repertorio y repártelo para que no se repita en secciones contiguas:

1. **Fly-out hero**: palabras que salen a izquierda/derecha con `skewX` y escala al hacer scroll.
2. **Split**: la palabra se duplica (relleno + outline) y se separa en dos mitades mientras aparece una palabra pequeña en el centro.
3. **Skew marquee**: líneas que se desplazan en direcciones opuestas con skew según la velocidad del scroll.
4. **Scale**: la palabra crece hasta llenar la pantalla y se desvanece.
5. **Char spread / explode**: las letras se separan, rotan y se dispersan.
6. **Rotate chars**: cada letra gira 360° con desfase.
7. **Wipe reveal**: `clip-path` que revela la versión rellena sobre la versión outline.

Secciones con pin (`position: sticky` / ScrollTrigger pin) para los efectos de split, scale, spread, rotate y wipe. Respeta `prefers-reduced-motion`: sin pin ni scrub, solo un fade.

## 3. Navegación global
Barra flotante tipo píldora con blur: logotipo "Dōgu Estudio" a la izquierda, enlaces a las 4 áreas y un botón "Hablemos". Al pasar el cursor por cada enlace aparece un punto del color de esa área. En móvil, menú a pantalla completa con las 4 áreas en Capriola enorme, cada una sobre su color.

## 4. Home

### 4.1 Hero con parallax
- Presentación de la empresa: "Dōgu" significa herramienta en japonés; somos el estudio que reúne las herramientas para construir una marca: código, imagen, estrategia y diseño.
- Composición en capas con parallax de profundidad (3–5 capas a distinta velocidad con el scroll y con el movimiento del ratón): el título "Dōgu Estudio" en Capriola enorme, formas o fotografías recortadas de las 4 áreas flotando detrás y delante del texto, y un subtítulo en Advent Pro.
- Al hacer scroll, aplica el efecto **fly-out** al título (efecto 1).
- Indicador de scroll animado y una línea con las 4 áreas como chips de color.
- Referencias de 21st.dev:
  - Layer Parallax Hero — https://21st.dev/@erikvalencia1/components/layer-parallax-hero
  - Experience Hero (profundidad que reacciona al cursor) — https://21st.dev/@hardikkashiyani123456788/components/experience-hero
  - Agency Hero / Kiln (tipografía gigante con textura animada) — https://21st.dev/@clevision/components/kiln-pixel-heat-hero

### 4.2 Las 4 áreas (en este orden)
Cada sección ocupa al menos el alto de la pantalla, usa el color de su área como fondo y el cambio de color entre secciones es una transición suave del fondo ligada al scroll. Cada una tiene: título cinético, una frase corta, un adelanto interactivo y un CTA "Ver [área]" que lleva a su página.

1. **Programación** (`#2A3132`) — título con efecto **split** ("CÓDIGO"). Adelanto: una terminal que escribe sola los servicios (`$ dogu build --web --apps --ecommerce`).
   - Terminal — https://21st.dev/@dillionverma/components/terminal
   - Split Developer Hero with Interactive Code Terminal — https://21st.dev/@themeocean/components/split-developer-hero-with-interactive-code-terminal
2. **Fotografía** (`#763626`) — título con efecto **wipe reveal** ("ENCUADRE"), como una imagen revelándose. Adelanto: galería que se despliega en 3D con el scroll.
   - 3D Parallax Unfurling Gallery — https://21st.dev/@piyushxdev/components/3d-parallax-unfurling-gallery
3. **Marketing** (`#336B87`) — título con efecto **scale** ("CRECER"). Adelanto: métricas con contadores que suben al entrar en pantalla.
   - Number Ticker — https://21st.dev/@danielpetho/components/basic-number-ticker
   - Animated Stat Cards — https://21st.dev/@themeocean/components/animated-stat-cards
4. **Diseño gráfico** (`#90AFC5`) — título con efecto **char spread** ("FORMA"). Adelanto: tarjetas de proyectos que se apilan al hacer scroll.
   - Scroll Stacking Cards — https://21st.dev/@aakashmehra/components/scroll-stacking-cards

Entre secciones, una franja de **skew marquee** con palabras clave de las 4 áreas.

### 4.3 Footer
Fondo `#2A3132`. Título cinético gigante "Hablemos" con efecto **rotate chars**, email y redes sociales con hover magnético, enlaces a las 4 páginas (cada uno con su punto de color), y una línea final en Advent Pro: "Dōgu Estudio — herramientas para marcas que se mueven". Ticker infinito con los servicios.

## 5. Páginas de área (una por área)

Las cuatro páginas comparten estructura, pero cada una tiene como fondo el color de su área y un componente estrella propio. Estructura:

1. **Hero de área**: nombre del área en Capriola a pantalla completa con un efecto cinético distinto en cada página, más una frase de posicionamiento.
2. **Desde cuándo lo hacemos**: año de inicio y años de experiencia con un contador animado grande (ej. "Desde 2018 — 7 años"), junto con 2 o 3 métricas (proyectos, clientes, horas). Deja los valores como placeholders editables.
3. **Cómo trabajamos**: proceso en 4 o 5 pasos (descubrir → planear → crear → entregar → acompañar, adaptado a cada área) presentado como timeline con pin y scroll horizontal; cada paso tiene un título cinético corto.
4. **Trabajos realizados**: portafolio con el componente estrella del área (ver abajo); cada proyecto se abre en un modal o vista de detalle con transición compartida (shared layout).
5. **CTA final**: "¿Tienes un proyecto de [área]?" con botón al contacto y un enlace a la siguiente área (con preview del color siguiente).

Componente estrella por página:
- **Programación** (`#2A3132`): proyectos como ventanas de editor con código que se escribe en vivo y mockups de navegador; hover con efecto glitch/scramble en los títulos.
  - Code Block animado — https://21st.dev/@skyleen77/components/primitives-animate-code-block
- **Fotografía** (`#763626`): galería inmersiva a pantalla completa; las fotos dominan, el texto se reduce. Scroll horizontal de series y lightbox.
  - Immersive Scroll Gallery — https://21st.dev/@ishamsu/components/immersive-scroll-gallery
  - Scroll Horizontal Gallery — https://21st.dev/@motiondotdev/components/motion-scroll-horizontal
  - Domino Scroll Image Gallery — https://21st.dev/@dhxwhy/components/domino-gallery
- **Marketing** (`#336B87`): casos de éxito con resultados en gráficos que se dibujan al hacer scroll (antes/después, % de crecimiento).
  - Dot Graph Card — https://21st.dev/@aloksivastava1025/components/dot-graph-card
  - Number Ticker Growth Metrics — https://21st.dev/@shadcnspace/components/number-ticker-04
- **Diseño gráfico** (`#90AFC5`): portafolio con lista de proyectos en la que, al pasar el cursor, aparece una preview flotante que sigue al ratón, más un hero con trazos SVG que se dibujan solos.
  - Portfolio Projects Showcase — https://21st.dev/@wrapcoders/components/portfolio-projects-showcase
  - Path Drawing Portfolio Hero — https://21st.dev/@httpsdesign-layercomja/components/path-drawing-portfolio-hero

Usa estos componentes por su estructura y su comportamiento, pero adáptalos siempre a la paleta y a la tipografía de Dōgu; no copies su estilo visual.

## 6. Requisitos técnicos y de calidad
- Stack sugerido: React + Framer Motion para microinteracciones, layout y transiciones; GSAP + ScrollTrigger para los títulos cinéticos con pin y scrub; Lenis para el scroll suave.
- **Mobile first (obligatorio)**: diseña y maqueta primero para móvil (base de 360–390 px) y escala hacia arriba con `min-width` media queries. Breakpoints: 360 (base), 640 (móvil grande), 768 (tablet), 1024 (laptop), 1280 y 1536 (desktop grande). Todo el sitio debe ser 100% responsive en cada breakpoint, sin scroll horizontal accidental.
  - Tipografía fluida con `clamp()` en todos los títulos y textos; los títulos cinéticos no deben desbordarse en 360 px (parte las palabras largas en líneas o reduce el tamaño).
  - Áreas táctiles de al menos 44 × 44 px; nada depende de hover. Todo lo que en desktop se activa con hover (previews de proyectos, cursor con etiquetas, glitch) debe tener un equivalente con tap o con la posición del scroll en móvil.
  - Efectos en móvil: reduce las distancias (x, escala, rotación), acorta la duración de los pins, desactiva el cursor personalizado y el parallax por ratón (sustitúyelo por un parallax ligero ligado al scroll o al giroscopio, si está disponible) y mantén los títulos cinéticos.
  - Usa `svh`/`dvh` en lugar de `vh` para las secciones a pantalla completa, para que la barra del navegador móvil no rompa los pins.
  - Las timelines horizontales y las galerías pasan a swipe o scroll-snap en móvil; las rejillas pasan de 1 columna en móvil a 2 en tablet y a 3–4 en desktop.
  - Imágenes responsive (`srcset`/`sizes`, AVIF/WebP, lazy loading) y safe areas (`env(safe-area-inset-*)`) en la navegación y el footer.
  - Muestra cada pantalla en móvil, tablet y desktop.
- Rendimiento: anima solo `transform`, `opacity` y `clip-path`; aplica `will-change` solo durante la animación.
- Accesibilidad: `prefers-reduced-motion`, foco visible, textos alternativos en las imágenes y navegación completa con teclado.
- Contenido: usa placeholders realistas en español para proyectos, años y métricas, marcados para poder editarlos después.

Entregables: Home, Programación, Fotografía, Marketing y Diseño gráfico, diseñadas mobile first y mostradas en móvil, tablet y desktop.
