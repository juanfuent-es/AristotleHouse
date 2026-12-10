# Aristotle House — Contrato de sistema de diseño e implementación web

**Versión:** 1.0 · 9 dic 2026
**Para:** el asistente de código en Visual Studio Code (Claude) que construye el sitio.
**Fuentes:** los decks "Aristotle House Credentials V2" (narrativa, 21 diapositivas) y "Aristotle House Deck V1" (sistema visual, 45 diapositivas), ambos de diciembre de 2026. Todos los colores, tipografías y textos de este contrato salen de esos archivos.

---

## 0. Cómo usar este contrato

1. Lee el contrato completo antes de escribir cualquier archivo.
2. Las reglas marcadas **DEBE** y **NO DEBE** son obligatorias. Si una tarea choca con una regla, la regla gana: detente y pregunta.
3. No inventes colores, tamaños, textos, cifras ni componentes. Si algo falta, pregunta o deja un hueco marcado como pendiente (sección 13).
4. Trabaja por fases (sección 12) y en commits pequeños, uno por componente o por vista.
5. Antes de cerrar cada fase, revisa la lista de aceptación (sección 14).

---

## 1. Brief

**Qué es:** el sitio informativo de Aristotle House, una agencia boutique de marketing experiencial que se lanza desde Dubái en 2027.

**Qué tiene que hacer el sitio:**
- Presentar los servicios (antes, durante y después de un evento).
- Contar quiénes son: el nombre de Aristóteles, el método y el sistema Telos.
- Mostrar proyectos (casos).
- Llevar al contacto.

**Cómo se tiene que sentir:** como entrar a una de sus experiencias. La idea central es "Where experience becomes understanding": primero se siente y después se entiende. Visualmente, mármol clásico leído con cámara térmica: entonces y ahora.

**Estado del contenido:** la agencia arranca de cero. Los nombres de clientes, cifras, casos y equipo son **contenido de posicionamiento** (de muestra), y está bien usarlos tal cual. Todo dato de muestra debe estar en el contenido marcado `sample: true` (sección 6.4) para poder cambiarlo después sin tocar vistas.

**Idioma del sitio:** inglés. El árabe aparece como elemento gráfico (sección 4.6).

**Entorno:** el proyecto ya existe en Rails y se publica en un subdominio de pruebas para revisar avances.

---

## 2. Stack y reglas técnicas

### 2.1 Stack

| Capa | Tecnología | Regla |
| --- | --- | --- |
| Framework | Ruby on Rails (la versión del proyecto existente) | No cambiar de versión sin pedirlo |
| Vistas | ERB: layouts, vistas y parciales | Ni Slim ni HAML |
| Estilos | Tailwind CSS v4 con la gema `tailwindcss-rails` | Única forma de dar estilo |
| JavaScript | Hotwire: Turbo + Stimulus, con importmap | Ni React, ni Vue, ni jQuery, ni librerías de animación |
| Imágenes | Asset pipeline del proyecto (Propshaft o Sprockets) | Siempre con `image_tag` |
| Tipografías | Google Fonts: Zalando Sans Expanded e Inter | Cargadas una vez en el layout |

**Si el proyecto está en Tailwind v3:** detente y pregunta. No migres por tu cuenta. En v4 los tokens viven en el archivo de entrada de Tailwind (`app/assets/tailwind/application.css`). En v3 vivían en `config/tailwind.config.js`.

### 2.2 Reglas de estilo (obligatorias)

- **DEBE:** todo el estilo se escribe con clases de Tailwind en el markup ERB.
- **DEBE:** todos los valores de diseño (colores, fuentes, tamaños, espacios especiales, radios, sombras, degradados, curvas de animación) se declaran como tokens en el bloque de tema del archivo de entrada de Tailwind. Los nombres son los de la sección 3.
- **NO DEBE:** usar atributos `style=""` en ningún elemento.
- **NO DEBE:** usar etiquetas `<style>` en vistas ni en el layout.
- **NO DEBE:** crear archivos de estilo aparte (.css, .scss, .sass) ni hojas por componente. El único archivo de estilos es el de entrada de Tailwind.
- **NO DEBE:** usar valores arbitrarios de Tailwind con medidas o colores literales (por ejemplo, corchetes con un hex o con píxeles). Si hace falta un valor nuevo, se agrega como token en el tema y se documenta en este contrato.
- **NO DEBE:** usar `@apply` para crear clases de componente. Un componente es un parcial, no una clase CSS.
- **Contenido permitido en el archivo de entrada de Tailwind, y nada más:**
  1. La importación de Tailwind.
  2. El bloque de tema con los tokens de la sección 3.
  3. Las variables semánticas de los dos temas (sección 3.2), sobre los selectores de tema.
  4. Una variante personalizada para el tema claro (sección 3.2).
  5. Las utilidades personalizadas de la sección 3.7: degradados, texto en degradado, fundidos y pantalla de grano.
- **DEBE:** las variantes de un componente se resuelven con mapas de clases en Ruby (sección 6.3), no con condicionales de clases sueltos en cada vista.
- **DEBE:** el orden de clases sigue el de Prettier para Tailwind, si el proyecto lo tiene; si no, este orden: layout → caja → tipografía → color → estados → responsive.

### 2.3 Reglas de JavaScript

- **DEBE:** cada interacción es un controlador de Stimulus (sección 8). Nada de JavaScript dentro de las vistas.
- **DEBE:** mejora progresiva. Sin JavaScript, todo el contenido se lee y todos los enlaces funcionan.
- **DEBE:** respetar `prefers-reduced-motion` y quitar animaciones y conteos cuando esté activo.
- **NO DEBE:** usar librerías externas de JavaScript sin pedirlo.

---

## 3. Tokens

Nombres en Tailwind v4: un color `ink` produce `bg-ink`, `text-ink`, `border-ink`, etc. Una fuente `display` produce `font-display`. Un tamaño `h1` produce `text-h1`.

### 3.1 Colores de marca (no cambian con el tema)

| Token | Valor | Uso |
| --- | --- | --- |
| `ink` | #0b0a0f | Fondo nocturno; texto sobre fondos claros |
| `black` | #000000 | Solo fotografía, data chips sobre foto y logo negro |
| `bone` | #f2efe8 | Fondo diurno; texto sobre ink |
| `paper` | #faf9f5 | Superficie elevada sobre hueso |
| `lyceum` | #4b2ef5 | Violeta de marca. Rellenos, puntos, texto de acento sobre hueso. **Nunca como texto sobre ink** (2.8:1) |
| `lavender` | #c7b8ff | Texto de acento sobre ink (11:1) |
| `signal` | #ff4fb4 | El punto ●, acentos, foco sobre ink. **Nunca como texto pequeño sobre hueso** (2.6:1) |
| `ember` | #ff7a5c | Tercer paso del espectro: puntos y degradados |
| `heat` | #ffefc2 | Punto más caliente del espectro; fondo de chips calientes |
| `smoke` | #8e8a99 | Texto secundario sobre ink (5.9:1) |
| `mist` | #a9a4b0 | Texto terciario sobre ink (8.1:1) |
| `stone` | #5a5766 | Texto secundario sobre hueso (6.1:1) |
| `graphite` | #2a2635 | Superficie elevada nocturna |
| `line-night` | #3a3644 | Filetes sobre ink (solo decorativo) |
| `line-day` | #d9d4ca | Filetes sobre hueso (solo decorativo) |

### 3.2 Colores semánticos y temas

El sitio es **nocturno por defecto**. Hay dos temas, que se eligen con un atributo `data-theme` en `<body>` o en una `<section>`:

- **night** (por defecto, fondo ink): Home, Work, Project, Contact.
- **day** (fondo hueso): bloques de lectura larga en About y Services, índice y glosario.

Los componentes usan **solo** estos tokens semánticos, nunca los de marca directamente, salvo donde la sección 7 lo indique:

| Token semántico | Valor en night | Valor en day | Uso |
| --- | --- | --- | --- |
| `surface` | ink | bone | Fondo de página o sección |
| `surface-raised` | graphite | paper | Tarjetas y paneles |
| `fg` | bone | ink | Texto principal |
| `fg-muted` | smoke | stone | Texto secundario, metadatos |
| `fg-soft` | mist | stone | Pies de foto, notas |
| `accent` | lavender | lyceum | Texto de acento, enlaces activos |
| `accent-fill` | lyceum | lyceum | Rellenos de acento |
| `line` | line-night | line-day | Filetes y bordes decorativos |
| `line-strong` | bone | ink | Bordes de botón y de control |
| `chip` | bone | ink | Fondo del data chip |
| `chip-fg` | ink | bone | Texto del data chip |
| `focus` | signal | lyceum | Anillo de foco |

**Regla:** los tokens semánticos se declaran como colores del tema que apuntan a variables, y las variables cambian según el `data-theme` más cercano. Así una sección `day` dentro de una página `night` funciona sin clases extra.

### 3.3 Tipografía

| Token | Familia | Pesos | Uso |
| --- | --- | --- | --- |
| `font-display` | Zalando Sans Expanded | 600 (SemiBold), 700 (Bold) | Titulares, numerales, cifras grandes, wordmark en texto |
| `font-body` | Inter | 400, 500, 600, 700 | Todo el texto de lectura, data chips, navegación |

Respaldo de `display`: "Arial Black", system-ui, sans-serif. Respaldo de `body`: system-ui, "Segoe UI", sans-serif.

**Escala** (el deck mide 1920 px; la web toma 1440 px como referencia, ≈ ×0.75; los tamaños fluidos van de móvil a escritorio):

| Token | Tamaño | Interlineado | Tracking | Familia y peso | Uso |
| --- | --- | --- | --- | --- | --- |
| `text-mega` | clamp(5rem, 16vw, 15rem) | 0.9 | -0.04em | display 600 | Numerales de capítulo ("04"), cifra héroe ("+38%"), "Thank you." |
| `text-display` | clamp(3rem, 8vw, 7.5rem) | 0.92 | -0.04em | display 600 | Titular de portada |
| `text-h1` | clamp(2.25rem, 5vw, 4.5rem) | 0.95 | -0.04em | display 600 | Titular de sección |
| `text-h2` | clamp(1.75rem, 3.2vw, 2.75rem) | 1.0 | -0.03em | display 700, MAYÚSCULAS | Afirmaciones ("WE UNDERSTAND BRANDS, THEN BUILD THEM WORLDS.") |
| `text-h3` | clamp(1.25rem, 2vw, 1.75rem) | 1.1 | -0.02em | display 600 | Títulos de bloque, nombres |
| `text-h4` | 1.125rem | 1.3 | 0 | body 700 | Etiquetas fuertes (BEFORE, DURING, AFTER) |
| `text-lead` | clamp(1.125rem, 1.6vw, 1.375rem) | 1.45 | 0 | body 400 | Entradillas |
| `text-body` | 1rem | 1.55 | 0 | body 400 | Párrafos |
| `text-small` | 0.875rem | 1.5 | 0 | body 400 | Texto de apoyo |
| `text-readout` | 0.75rem | 1.3 | 0.04em | body 500, MAYÚSCULAS | Data chips, metadatos, coordenadas |
| `text-micro` | 0.6875rem | 1.4 | 0.04em | body 500 | Notas legales ("SAMPLE NUMBERS") |

Tracking adicional: `tracking-wide-spaced` = 0.3em, solo para la palabra de sección espaciada ("R E S U L T S").

**Reglas tipográficas:**
- **DEBE:** Zalando solo en titulares y cifras; nunca en párrafos.
- **DEBE:** los titulares grandes en Zalando llevan siempre su tracking negativo.
- **DEBE:** los titulares terminan en punto cuando son frase ("Our method, logged."). En la marca, el punto final de un titular puede ir en `signal` (como "INDEX." en el deck).
- **NO DEBE:** usar más de dos pesos en un mismo bloque.
- **DEBE:** el ancho de párrafo no pasa del token `max-w-measure` (62ch).

### 3.4 Espaciado y retícula

- Escala base: la de Tailwind (múltiplos de 4 px). No se redefine.
- Tokens extra:

| Token | Valor | Uso |
| --- | --- | --- |
| `gutter` | clamp(20px, 4.5vw, 64px) | Margen lateral de página (el deck usa 64) |
| `section` | clamp(64px, 10vw, 160px) | Aire vertical entre secciones |
| `max-w-site` | 1440px | Ancho máximo del contenido |
| `max-w-measure` | 62ch | Ancho máximo de párrafo |

- Retícula: 12 columnas en escritorio (≥1024 px), 6 en tableta y 4 en móvil. Columna gap = 24 px (escala 6) y en escritorio 32 px (escala 8).
- Los textos largos ocupan 5 a 7 columnas; nunca la página completa.

### 3.5 Formas, bordes y sombras

| Token | Valor | Uso |
| --- | --- | --- |
| `rounded-none` | 0 | Por defecto en todo: la marca es recta |
| `rounded-chip` | 2px | Data chips |
| `rounded-full` | 999px | Puntos ● y botón píldora |

- **DEBE:** separar con filetes de 1 px (`line`) y con espacio, no con sombras.
- **NO DEBE:** usar sombras, tarjetas redondeadas ni tarjetas con borde de color a la izquierda.

### 3.6 Movimiento

| Token | Valor | Uso |
| --- | --- | --- |
| `ease-ah` | cubic-bezier(0.2, 0.7, 0.1, 1) | Toda transición |
| `duration-fast` | 160ms | Hover, foco |
| `duration-slow` | 600ms | Entradas de imagen, revelados |

- El movimiento imita el calor que sube: de abajo hacia arriba y de frío a caliente. Nada de rebotes ni giros.

### 3.7 Degradados y utilidades personalizadas

Son las únicas utilidades propias permitidas. Se definen en el archivo de entrada de Tailwind.

| Utilidad | Definición | Uso |
| --- | --- | --- |
| `bg-spectrum` | Lineal 90°: lyceum 0% → lavender 32% → signal 62% → ember 84% → heat 100% | Barras, botón espectro, numerales |
| `bg-spectrum-rise` | Lineal 180°, muestreado de la portada: ink 0% · ink 30% · #1e1475 44% · #3e2bbb 50% · #5034e9 56% · #c0acff 61% · #e266c4 72% · #f243a0 78% · #ff5074 89% · #ff8a70 94% · heat 100% | Portada, cierre y la banda "el calor sube" |
| `text-spectrum` | El mismo degradado horizontal recortado al texto, con color transparente | Palabras clave, numerales, cifras |
| `fade-bottom` | Ink de 0% a 85% de opacidad, de arriba hacia abajo | Texto sobre foto, abajo |
| `fade-left` | Ink de 90% a 0% de opacidad, de izquierda a derecha | Texto sobre foto, a la izquierda |

**Reglas del espectro:**
- **DEBE:** el espectro va siempre de frío a caliente (violeta → calor), de izquierda a derecha o de abajo hacia arriba. Nunca invertido.
- **DEBE:** se usa en máximo un elemento protagonista por pantalla.
- **NO DEBE:** aplicarse a párrafos ni a texto menor de `text-h3`.
- **DEBE:** la secuencia de puntos fríos a calientes (lyceum → signal → ember) marca orden o progresión (antes, durante, después; pasos del método).

### 3.8 Breakpoints

Los de Tailwind: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Se diseña mobile-first y se valida en 375, 768, 1024, 1440 y 1920.

---

## 4. Principios visuales

### 4.1 La idea
Mármol clásico (entonces) + lectura térmica (ahora). Cada página combina las dos cosas: algo que se siente y algo que se mide.

### 4.2 Fondos
Nocturno por defecto. El hueso se usa en bloques de lectura y para cambiar el ritmo. Una página no alterna más de tres veces entre night y day.

### 4.3 Fotografía (cuatro familias)

| Familia | Qué es | Dónde |
| --- | --- | --- |
| Heat (lectura térmica) | Bustos, manos y multitudes en paleta térmica violeta → rosa → amarillo | Héroes, divisores de capítulo, Telos |
| Marble (mármol) | Esculturas en blanco y negro | "Then", About, contrapunto del calor |
| Field (campo) | Fotos reales de eventos: escenarios, instalaciones, multitudes | Casos y servicios |
| Grounds (fondos) | El degradado espectral y fondos oscuros | Portada, cierre |

- **DEBE:** a sangre (full bleed) o en bloques rectos; nunca con esquinas redondeadas ni marcos.
- **DEBE:** el texto sobre foto lleva `fade-bottom` o `fade-left`, nunca una caja semitransparente.
- **DEBE:** toda imagen tiene `alt` descriptivo; las decorativas llevan `alt` vacío.

### 4.4 Data chips y lecturas
El rasgo más propio del sistema son las etiquetas tipo lectura de instrumento ("82% DWELL", "FIELD READ · OBS. 0417", "SUBJECT 0417"). Se ponen sobre fotos y junto a cifras, como si la imagen estuviera siendo medida.

### 4.5 Metadatos de marca
Los textos de coordenadas funcionan como firma del sitio: "DUBAI, UAE · 25.2048° N 55.2708° E", códigos como "PRCPTN-01", "MMRY-02", "N° 001 / AH/27". Van en `text-readout` y `fg-muted`, en esquinas o junto al pie de página.

### 4.6 Árabe
"المعلم الأول" (*al-Mu'allim al-Awwal*, el Primer Maestro) aparece como gráfico en degradado, con las imágenes `arabic-first-teacher-1` y `-2`. Zalando e Inter no tienen árabe. Si se decide escribirlo como texto, la fuente árabe es una decisión pendiente (sección 13).

### 4.7 Iconografía
- No hay librería de iconos. Se usan dos glifos tipográficos: el punto **●** (en `signal`) y la flecha **→**.
- **NO DEBE:** usar emojis ni iconos de librerías (Heroicons, Font Awesome…).

---

## 5. Voz y contenido

- **Tono:** seguro, breve y sensorial. Frases cortas. Sin superlativos vacíos.
- **Mayúsculas:** las afirmaciones (`text-h2`) van en MAYÚSCULAS; los titulares de sección en tipo oración ("Our method, logged."); las etiquetas y data chips en MAYÚSCULAS.
- **Persona:** "we" para la agencia, "you" para el cliente o la marca.
- **Cifras:** con su unidad o etiqueta ("+38% DWELL TIME", "41K GUESTS"). Separador de miles con coma.
- **Lemas fijos** (no se reescriben):
  - "Where experience becomes understanding."
  - "We build to learn. We learn to build."
  - "Felt first. Then understood."
  - "Pay for the minds, not the machinery."
  - "A launch is a hypothesis. The room is where you test it."
- **NO DEBE:** reescribir, resumir ni "mejorar" textos de la sección 9. Se usan tal cual.

---

## 6. Arquitectura en Rails

### 6.1 Rutas y controladores

| Ruta | Controlador#acción | Vista | Tema |
| --- | --- | --- | --- |
| `/` | `pages#home` | `pages/home` | night |
| `/services` | `pages#services` | `pages/services` | night con bloques day |
| `/about` | `pages#about` | `pages/about` | night con bloques day |
| `/work` | `projects#index` | `projects/index` | night |
| `/work/:slug` | `projects#show` | `projects/show` | night |
| `/contact` | `pages#contact` | `pages/contact` | night |
| `/playground` | `playground#index` | `playground/index` | ambos |

- `/playground` solo existe cuando una variable de entorno lo habilita (por ejemplo, en el subdominio de pruebas). En producción final responde 404.
- Los controladores no tienen lógica de presentación: cargan contenido (6.4) y renderizan.

### 6.2 Estructura de vistas

| Carpeta | Qué contiene |
| --- | --- |
| `app/views/layouts/application.html.erb` | `<html lang="en">`, fuentes, header, `yield`, footer, `data-theme` del body |
| `app/views/components/` | Parciales de componentes (sección 7). Uno por componente: `_button.html.erb`, `_readout.html.erb`… |
| `app/views/sections/` | Parciales de sección de página, que componen componentes: `_hero.html.erb`, `_phases.html.erb`… |
| `app/views/pages/`, `projects/`, `playground/` | Vistas: solo ordenan secciones, sin markup propio |
| `app/helpers/components_helper.rb` | Mapas de variantes a clases (6.3) |
| `app/javascript/controllers/` | Controladores de Stimulus (sección 8) |
| `config/content/` | Contenido en YAML (6.4) |

**Reglas de parciales:**
- **DEBE:** cada parcial de componente declara sus *strict locals* en la primera línea (Rails 7.1+), con valores por defecto. Si el proyecto es anterior a 7.1, documenta los locals en un comentario ERB en la primera línea.
- **DEBE:** los componentes reciben datos por locals o por un bloque (`yield`) para contenido libre. No leen variables de instancia del controlador.
- **DEBE:** un componente acepta un local `classes` para ajustes de posición (márgenes y columnas), nunca para cambiar colores ni tipografía.
- **DEBE:** las secciones reciben el objeto de contenido que necesitan y nada más.
- **NO DEBE:** haber markup duplicado: si un patrón aparece dos veces, es un componente.

### 6.3 Variantes

- Cada componente con variantes tiene en `ComponentsHelper` un mapa constante de variante → cadena de clases Tailwind completa, y un método que la devuelve, con una variante por defecto.
- **DEBE:** las cadenas de clases están escritas completas y literales (Tailwind solo detecta clases escritas enteras; nunca se construyen por interpolación).
- Si el proyecto ya usa la gema `tailwind_merge`, se puede usar para combinar `classes`. No se instala sin pedirlo.

### 6.4 Contenido

**Fase 1 (ahora):** YAML en `config/content/`, cargado por un objeto Ruby simple (por ejemplo `Content`) que devuelve estructuras de solo lectura. Archivos:

| Archivo | Contenido |
| --- | --- |
| `site.yml` | Nombre, lema, navegación, contacto, coordenadas, redes |
| `home.yml` | Textos de cada sección del Home |
| `services.yml` | Las tres fases con sus servicios, y la lista de servicios |
| `about.yml` | Why Aristotle, Telos, método, modelo de valor |
| `projects.yml` | Lista de proyectos |
| `team.yml` | Equipo |
| `stats.yml` | Cifras |

**Fase 2 (más adelante):** modelos ActiveRecord con los mismos campos. Las vistas no deben cambiar al pasar de YAML a base de datos.

**Modelo de Project:**

| Campo | Tipo | Ejemplo |
| --- | --- | --- |
| `slug` | string | the-room-that-listened-back |
| `title` | string | The room that listened back. |
| `client` | string | Client name |
| `kind` | string | Launch / Brand activation / Night market |
| `year` | integer | 2027 |
| `city` | string | Dubai |
| `summary` | string (1 línea) | A sound room that changed with every guest. |
| `hero_image` | string (nombre de asset) | heat-crowd-pixel |
| `gallery` | lista de assets | field-light-cones, field-lit-room… |
| `challenge`, `idea`, `execution` | texto | (sección 9.5) |
| `results` | lista de {value, label} | +38% · Dwell time vs. last launch |
| `quote` | {text, author, role} | opcional |
| `readouts` | lista de strings | GUEST 0417, 82% DWELL |
| `sample` | boolean | true |
| `featured` | boolean | aparece en el Home |
| `position` | integer | orden |

**Modelo de Service:** `phase` (before/during/after), `name`, `position`.
**Modelo de TeamMember:** `name`, `role`, `studio` (opcional), `portrait` (asset), `crew_number`, `sample`.
**Modelo de Stat:** `value`, `label`, `context`, `sample`.

**Regla de datos de muestra:** cuando `sample` es verdadero, el Playground muestra una marca "SAMPLE"; el sitio público no la muestra, pero el pie de cada caso lleva la nota en `text-micro`: "SAMPLE NUMBERS" mientras exista contenido de muestra.

### 6.5 Imágenes

- **DEBE:** todas las imágenes están en `app/assets/images/ah/` con los nombres de la sección 11 y se usan con `image_tag`, con `alt`, `width`, `height`, `loading="lazy"` (excepto la del héroe, con `fetchpriority="high"`) y `decoding="async"`.
- **DEBE:** usar WebP. Los logos van en SVG.
- **NO DEBE:** usar imágenes de fondo en CSS para fotos con contenido; las fotos son `<img>` con `object-cover`.

---

## 7. Inventario de componentes

Cada componente es un parcial en `app/views/components/`. La tabla de locals dice qué recibe; "Estilo" describe el resultado en tokens, no en código.

### 7.1 Primitivos

**Button** — `components/_button`
- Locals: `label` (string, obligatorio), `href` (string, obligatorio), `variant` (`primary` | `spectrum` | `ghost`, por defecto `primary`), `arrow` (boolean, por defecto true), `classes`.
- Estilo:
  - `primary`: fondo `fg`, texto `surface`.
  - `spectrum`: fondo `bg-spectrum` y texto ink. Solo uno por página.
  - `ghost`: borde de 1 px `line-strong`, texto `fg`.
  - Comunes: `text-readout`, padding 14 × 22 px de la escala, `rounded-none`. La flecha → se desplaza 4 px en hover con `duration-fast`.
- Estados: hover (la flecha se mueve; `ghost` se rellena con `fg`), foco (anillo de 2 px `focus` con separación de 2 px), deshabilitado (opacidad 40%, sin puntero).
- Accesibilidad: es un `<a>` si navega y un `<button>` si actúa. Área táctil mínima de 44 px.

**ArrowLink** — `components/_arrow_link`
- Locals: `label`, `href`, `classes`.
- Estilo: `text-small` en `fg`, subrayado de 1 px en `line` que pasa a `accent` en hover, con flecha →.

**Readout** (data chip) — `components/_readout`
- Locals: `text` (string), `tone` (`solid` | `outline` | `heat` | `on-photo`, por defecto `solid`), `dot` (boolean), `classes`.
- Estilo:
  - `solid`: fondo `chip`, texto `chip-fg`.
  - `outline`: borde de 1 px `line-strong`, texto `fg`.
  - `heat`: fondo heat, texto ink.
  - `on-photo`: fondo black, texto bone.
  - Comunes: `text-readout` en MAYÚSCULAS, padding 6 × 10 px, `rounded-chip`. Con `dot`, un punto ● en `signal` antes del texto.
- Uso: cifras sobre fotos, códigos de observación, etiquetas de caso (CASE 01 · CLIENT NAME · LAUNCH · 2027).

**Eyebrow** — `components/_eyebrow`
- Locals: `text`, `dot` (boolean, por defecto true).
- Estilo: `text-readout` `fg-muted` con ● en `signal`. Ejemplo: "● PERCEIVED".

**SpectrumText** — `components/_spectrum_text`
- Locals: bloque con el texto y `tag` (h1, h2, span…).
- Estilo: aplica `text-spectrum`. Solo `text-h3` o mayor.

**Dot** — `components/_dot`
- Locals: `tone` (`cold` = lyceum | `warm` = signal | `hot` = ember | `heat`), `size` (`sm` 8 px | `md` 12 px | `lg` 64 px).
- Uso: secuencias frío → caliente; las bolitas grandes del método.

**MetaStrip** — `components/_meta_strip`
- Locals: `items` (lista de strings; por defecto, los de `site.yml`).
- Estilo: fila en `text-readout` `fg-muted` separada por " · ". Ejemplo: "DUBAI, UAE · 25.2048° N 55.2708° E · CREDENTIALS 2027".

**Logo** — `components/_logo`
- Locals: `variant` (`wordmark` | `stacked` | `monogram`), `tone` (`bone` | `ink`), `classes`.
- Usa los SVG de la sección 11. `alt`: "Aristotle House". Nunca se redibuja, se recolorea, se deforma ni se le pone degradado.

**Rule** — `components/_rule`
- Filete horizontal de 1 px en `line`; variante `strong` en `line-strong`.

### 7.2 Compuestos

**SiteHeader** — `components/_site_header`
- Contenido: logo wordmark a la izquierda; navegación Work, Services, About, Contact; botón "Let's talk" (`ghost`) a la derecha.
- Comportamiento: fijo arriba, transparente sobre el héroe y con fondo `surface` y filete inferior `line` después de 80 px de scroll (controlador `header`). En móvil, menú a pantalla completa en ink con los enlaces en `text-h1` (controlador `menu`).
- Accesibilidad: `<header>` + `<nav aria-label="Main">`, enlace activo con `aria-current="page"` y color `accent`, enlace "Skip to content" visible al recibir foco.

**SiteFooter** — `components/_site_footer`
- Contenido: "Where experience becomes understanding." en `text-h2`; email, teléfono, estudio y web; MetaStrip; logo monogram; banda `bg-spectrum-rise` de 120 px en el borde superior ("el calor sube").
- Datos de contacto (de muestra): hello@aristotlehouse.com · +971 4 000 0000 · Warehouse No. 3, Dubai Investment Park · aristotlehouse.com.

**ChapterMarker** — `components/_chapter_marker`
- Locals: `number` ("01"), `title` ("Why Aristotle"), `image` (opcional, asset heat), `align` (`left` | `split`).
- Estilo: numeral en `text-mega` con `text-spectrum`; título en `text-h1`; con imagen, la imagen térmica ocupa la mitad derecha a sangre.
- Uso: abre cada capítulo (01 Why Aristotle, 02 What we do, 03 Our work, 04 The minds in the house).

**Statement** — `components/_statement`
- Locals: `headline` (MAYÚSCULAS, `text-h2`), `highlight` (parte del titular en `text-spectrum`, opcional), `body` (opcional), `aside` (opcional).
- Ejemplo: "WE UNDERSTAND BRANDS, THEN BUILD THEM WORLDS." con "WE BUILD WORLDS, THEN UNDERSTAND PEOPLE." resaltado.

**Stat** — `components/_stat`
- Locals: `value` ("+38%"), `label` ("DWELL TIME"), `context` (opcional), `size` (`md` = `text-h1` | `lg` = `text-mega`).
- Estilo: cifra en `font-display` `fg` (en `lg`, `text-spectrum`); etiqueta en `text-readout` `fg-muted`.
- Interacción: controlador `count-up` opcional.

**PhaseColumn** — `components/_phase_column`
- Locals: `phase` (`before` | `during` | `after`), `title`, `items` (lista).
- Estilo: encabezado con Dot (before = lyceum, during = signal, after = ember) + `text-h4` MAYÚSCULAS; filete `line`; lista en `text-small` `fg-muted`, con filetes entre elementos.

**InputCard** (entradas de Telos) — `components/_input_card`
- Locals: `label` (INTERACTION, OBSERVATION, CONVERSATION, CONSENT), `body`.
- Estilo: etiqueta en `text-readout` `accent`; cuerpo en `text-small`; filete superior `line`. Sin caja ni fondo.

**MethodStep** — `components/_method_step`
- Locals: `number`, `name` (Perception, Memory, Experience, Understanding), `body`, `time` (opcional, "17:02:11").
- Estilo: un Dot `lg` que se calienta del paso 1 al 4 (lyceum → lavender → signal → ember); nombre en `text-h3`.

**ProjectCard** — `components/_project_card`
- Locals: `project` (objeto del modelo), `layout` (`tall` | `wide`).
- Estilo: imagen a sangre (`object-cover`, proporción 4:5 en `tall` y 16:9 en `wide`) con `fade-bottom`; sobre la imagen, abajo: Readouts `on-photo` (CLIENT · KIND · YEAR) y el título en `text-h3` bone. En hover, la imagen escala a 1.03 en `duration-slow` y aparece "View case →".
- Accesibilidad: toda la tarjeta es un solo enlace; el título es el nombre accesible.

**CaseHero** — `components/_case_hero`
- Locals: `project`.
- Estilo: imagen a sangre de 100 svh con `fade-bottom`; título en `text-display` MAYÚSCULAS que puede salirse del margen derecho (como "THE ROOM THAT LISTENED BACK."), con Readouts arriba.

**CaseBlock** — `components/_case_block`
- Locals: `number` ("01"), `label` (CHALLENGE, IDEA, EXECUTION, RESULTS), `body`.
- Estilo: "01 · CHALLENGE" en `text-readout` `accent`; cuerpo en `text-body`, ancho `max-w-measure`.

**Quote** — `components/_quote`
- Locals: `text`, `author`, `role`, `tone` (`plain` | `spectrum-card`).
- Estilo: `plain` con texto en `text-h3` y comillas tipográficas; `spectrum-card` con tarjeta recta `bg-spectrum-rise` y texto ink. Usa `<figure>`, `<blockquote>` y `<figcaption>`.

**CrewBadge** — `components/_crew_badge`
- Locals: `member`, `offset` (`0` | `1` | `2`: altura a la que "cuelga").
- Estilo: tarjeta vertical de proporción de credencial en `paper`, con cordón (filete vertical de 1 px `line-strong` hacia arriba), franja `bg-spectrum` arriba, "CREW 01" en Readout, retrato, nombre en `text-h3` ink y rol en `text-readout` `stone`.

**ThenNow** (revelado mármol / calor) — `components/_then_now`
- Locals: `then_image` (marble), `now_image` (heat), `then_label` ("335 BC · MARBLE"), `now_label` ("2027 · HEAT").
- Estilo: dos imágenes superpuestas del mismo tamaño; una línea vertical bone divide las dos; Readouts en las esquinas.
- Interacción: controlador `reveal` (sección 8). Sin JavaScript, se ven las dos imágenes una junto a otra.

**HeatField** (imagen con lecturas) — `components/_heat_field`
- Locals: `image`, `readouts` (lista de {text, x, y} en porcentajes de una retícula fija de 12 × 12, para no usar valores arbitrarios), `caption`.
- Estilo: imagen térmica a sangre con Readouts sobre ella y una línea de 1 px que une cada chip con su punto. Pie en `text-micro`: "FIELD READ · OBS. 0417".
- Nota: las posiciones se resuelven con clases de columna y fila de la retícula, no con estilos en línea.

**LogoWall** — `components/_logo_wall`
- Locals: `logos` (lista de assets o nombres).
- Estilo: retícula de 5 × 3 con filetes `line`. Mientras no haya logos, cada celda muestra "CLIENT LOGO" en `text-readout` `fg-muted`.

**CTA Band** — `components/_cta_band`
- Locals: `headline`, `button`.
- Estilo: fondo `bg-spectrum-rise` a todo el ancho; el titular en `text-display` ink, alineado abajo a la izquierda.

**SectionHeader** — `components/_section_header`
- Locals: `eyebrow`, `title`, `counter` (opcional, "14 / 30"), `meta` (opcional).
- Estilo: fila superior con eyebrow a la izquierda y "Aristotle House® · Dubai" a la derecha en `text-readout`; título `text-h1` debajo.

---

## 8. Interacciones (Stimulus)

| Controlador | Dónde | Comportamiento | Sin JavaScript |
| --- | --- | --- | --- |
| `menu` | SiteHeader | Abre y cierra el menú móvil, bloquea el scroll, cierra con Esc, devuelve el foco y usa `aria-expanded` | Los enlaces se ven en una fila |
| `header` | SiteHeader | Agrega fondo y filete al pasar 80 px de scroll | El header queda con fondo |
| `reveal` | ThenNow | Arrastrar o mover el puntero revela el calor sobre el mármol; con teclado, un `input type="range"` accesible y con etiqueta controla la división | Las dos imágenes, una junto a otra |
| `count-up` | Stat | Cuenta de 0 al valor al entrar en pantalla (IntersectionObserver), una sola vez, en 1.2 s | La cifra final |
| `in-view` | Imágenes y titulares | Al entrar en pantalla: desplazamiento de 24 px hacia arriba y de opacidad 0 a 1 en `duration-slow` | Todo visible |
| `theme-preview` | Solo Playground | Cambia `data-theme` entre night y day para comparar | — |

- **DEBE:** con `prefers-reduced-motion`, `count-up` muestra el valor final y `in-view` no anima.
- **NO DEBE:** usar scroll-jacking, cursores personalizados ni sonido automático.

---

## 9. Vistas y contenido

Cada vista es una lista ordenada de secciones. El texto entre comillas es el texto final (sección 5).

### 9.1 Home (`/`, night)

1. **Hero** — imagen `heat-hand-reach` a sangre a 100 svh con `fade-left`. Eyebrow "● PERCEIVED". Titular `text-display`: "Where experience becomes understanding." Lead: "We build worlds for brands, then study how people move through them. Every project makes the next one smarter." Readouts: "RSPNS-04", "82% DWELL · 1,284 GUESTS". MetaStrip abajo.
2. **Statement** — "WE UNDERSTAND BRANDS, THEN BUILD THEM WORLDS." resaltando "WE BUILD WORLDS, THEN UNDERSTAND PEOPLE." Cuerpo: "A full-service experiential agency, launching from Dubai. For brands across the Middle East, we build the whole world, end to end. For fellow agencies, we are the house behind yours." Aside en `text-spectrum`: "We build to learn. We learn to build." y debajo "Every experience pays off twice: in the moment, and in what we learn from it."
3. **Why Aristotle (avance)** — ChapterMarker "01 · Why Aristotle" con `heat-bust-aristotle`. Texto: "In the Arabic philosophical tradition, Aristotle is the First Teacher." ArrowLink "Why Aristotle →" a /about.
4. **Then / Now** — ThenNow con `marble-hand` y `heat-felt-first`; etiquetas "335 BC · MARBLE" / "2027 · HEAT"; titular "Same instinct. New instruments."
5. **Services (avance)** — Statement "ONE HOUSE, FROM THE FIRST IDEA TO THE LAST POST." + tres PhaseColumn (contenido en 9.2) + Button ghost "All services" a /services.
6. **Telos (avance)** — HeatField con `heat-crowd-map`. Título "Intelligence, built into every touchpoint." Tres InputCard (9.3). Readout heat: "CONSENT FIRST. ANONYMOUS BY DESIGN."
7. **Selected work** — SectionHeader "OUR WORK" / "Worlds we've built." + 3 ProjectCard destacados + Button "All work" a /work.
8. **Numbers** — fondo night; título "The numbers tell their own story."; Stats: "97%" REMEMBERED THE BRAND A WEEK LATER · "77%" WOULD COME BACK NEXT YEAR · "62%" SHARED SOMETHING ON THE NIGHT. Nota `text-micro`: "SAMPLE NUMBERS".
9. **Pay for the minds** — tema day. Statement "PAY FOR THE MINDS, NOT THE MACHINERY." Cuerpo: "Every dirham goes to the best independent minds, methods and makers in experiential. Not to our overhead or a network's quota." Tres columnas cuyos títulos van en `text-h2`: MINDS en lyceum, METHODS en `text-spectrum` y MAKERS en signal (permitido sobre hueso solo a ese tamaño):
   - MINDS: "Independent thinkers and creators, many leading their own studios, assembled for each brief."
   - METHODS: "Telos and our tools, on every project."
   - MAKERS: "Our production, AV and technology partners, in one team."
   - Pie en `accent`: "Scale up or down. Pay for the work, never for idle capacity."
10. **CTA Band** — "Felt first. Then understood." + Button primary "Let's talk" a /contact.

### 9.2 Services (`/services`)

1. **Hero** — ChapterMarker "02 · What we do" con `field-stage-crowd`.
2. **Statement** — "ONE HOUSE, FROM THE FIRST IDEA TO THE LAST POST."
3. **Phases** (day) — tres PhaseColumn:
   - BEFORE: Strategy and ideation · Experience design · Technical drawings and build · Teaser content and social launch.
   - DURING: Production management · AV, lighting and screens · Live operation on the day · Live content and social.
   - AFTER: Recap films and content · Ongoing social · Insight from every touchpoint · Build storage and management.
4. **Line-up** — la lista de servicios como cartel de festival, cada uno en `text-h1` con su número en Readout: Point of sale [01] · Brand activations [02] · Consumer events [03] · Corporate events [04] · AV, lighting and screens [05] · Traditional media [06] · Non-traditional media [07] · Content engine [08]. Alternan `fg` y `accent`. Imagen `heat-hands-touch` a la derecha.
5. **Thirteen weeks, one team.** — cuatro columnas con banda `bg-spectrum` arriba, una por fase:
   - WEEKS 1 TO 2 · Strategy: Brief response and kick-off workshop with your team · Audience, venue and competitor research · Readings from comparable past events · Three creative territories, presented together · Recommended route, budget and timeline · Sign-off on route and scope.
   - WEEKS 3 TO 6 · Design: Experience design and full guest journey · Spatial layout, 3D visuals and walkthrough · Event identity, signage and wayfinding · Content plan and social calendar · Run of show, version one · Design sign-off and build budget lock.
   - WEEKS 6 TO 11 · Build and live: Technical drawings, permits and venue sign-off · Fabrication, AV, lighting and screens · Sensor install and consent signage · Crew, hosts, training and rehearsals · Four event days with nightly readings · Teardown and venue handback.
   - WEEKS 12 TO 13 · After: Recap film and 120 social assets · Field report with heatmaps and benchmarks · Report in English and Arabic · Debrief workshop with your team · Retail and media recommendations · Brief for the next world.
   - Nota `text-micro`: "Dates are indicative and confirmed after kick-off. Venue permits can add up to two weeks in peak season."
6. **CTA Band**.

### 9.3 About (`/about`)

1. **Hero** — ChapterMarker "01 · Why Aristotle" con `heat-bust-aristotle`.
2. **Question** (day) — titular `text-h2`: "WHY NAME AN EXPERIENTIAL AGENCY AFTER A PHILOSOPHER?" Respuesta: "Because Aristotle stands for curiosity, rigour and learning by doing. Here, he also carries a second name…"
3. **The First Teacher** — fondo `accent-fill` (lyceum) a sangre; a la izquierda las imágenes árabes; a la derecha el titular "In the Arabic philosophical tradition, Aristotle is the First Teacher." y dos bloques:
   - WHO HONOURED HIM: "The great thinkers of the Islamic golden age, Ibn Sina and Ibn Rushd among them, studied, extended and challenged his work, and even carried it on to Europe."
   - WHAT IT MEANS FOR US: "A name already honoured in the region, standing for knowledge and learning. We promise brands the same, and the craft to deliver it."
   - Texto bone sobre lyceum (6:1).
4. **The axiom** — night. Intro: "More than 2,300 years ago, the First Teacher understood something every great experience still depends on." Titular `text-h2`: "“NOTHING IS IN THE MIND THAT WAS NOT FIRST IN THE SENSES.”" con "FIRST IN THE SENSES." en `text-spectrum`. Nota: "“Nihil est in intellectu quod non sit prius in sensu.” How medieval scholars summed up Aristotle."
5. **Then and now** — `heat-aristotle-face` a la izquierda; a la derecha:
   - THEN · 4TH CENTURY BC: "Aristotle argues that without perception, no one could learn or understand anything."
   - NOW · EVERY ACTIVATION AND EVENT: "People believe what they have felt. The brands they remember are the ones they experienced directly."
6. **Method** — "Aristotle's path. Our method." / "Understanding is built step by step. Each project moves through the same four readings." Cuatro MethodStep:
   - 01 Perception: "How people enter a world and take it in."
   - 02 Memory: "What stays with them, and what they share."
   - 03 Experience: "The patterns across thousands of guests."
   - 04 Understanding: "Why they responded. It shapes the next world."
7. **Telos** — "Intelligence, built into every touchpoint." / "We run everything through Telos. It's the system that puts impact first. We decide what an experience should change before we design it, and carry what we learn into the next world." Cuatro InputCard:
   - INTERACTION: "Every choice a guest makes tells us something: which door they take, what they pick up, when they put it down."
   - OBSERVATION: "Thermal and footfall readings show where the room holds people and where it lets them go."
   - CONVERSATION: "What guests share before, during and after tells us what they will remember, in their own words."
   - CONSENT: "Guests see what we measure at the door. We count crowds and never identify people."
   Imagen: `marble-thinker`.
8. **The problem** — imagen `heat-hand-light` a sangre; titular `text-h2`: "BRANDS SPEND HEAVILY ON EXPERIENCES. MOST OF WHAT THEY COULD LEARN WALKS OUT THE DOOR WHEN THE EVENT ENDS." Cuerpo: "Our proprietary AI program, built with behavioural scientists, analyses everything we gather and turns it into insight."
9. **Point of view** — Quote `spectrum-card`: "A launch is a hypothesis. The room is where you test it." — NAME SURNAME, FOUNDER · ARISTOTLE HOUSE. Al lado, cuatro bloques numerados (01) a (04): "The current model doesn't work." · "Reading is not tracking." · "One team, one memory." · "A report people read." (textos completos en el Deck V1, diapositiva 34).
10. **The minds in the house** — ChapterMarker "04" con `heat-minds`; CrewBadges del equipo (team.yml): Layla Haddad, Head of Strategy · Omar Saeed, Head of Data and Intelligence · Sara Al Mansoori, Head of Production · Daniel Ortiz, Head of Art. Todos `sample: true`.
11. **Glossary** (day) — "Words we use." en dos columnas: Dwell · Reading · Heatmap · Isotherm · Touchpoint · Consent layer · Content engine · Field report · Peak · Route (definiciones en el Deck V1, diapositiva 39).
12. **CTA Band**.

### 9.4 Work (`/work`)

1. **SectionHeader** — "OUR WORK" / "Worlds we've built." / "Our founders, independent thinkers and partners have built for [brands and sectors, with permission]."
2. **Grid** — ProjectCards alternando `tall` y `wide` en la retícula de 12 columnas (7 + 5, 5 + 7…), ordenados por `position`.
3. **Logo wall** — "Brands we've built worlds for." con LogoWall de 15 celdas.
4. **CTA Band**.

### 9.5 Project (`/work/:slug`) — plantilla con el caso de muestra

1. **CaseHero** — "THE ROOM THAT LISTENED BACK." sobre `field-red-stage`; Readouts "CASE 01", "CLIENT NAME", "LAUNCH", "2027".
2. **Case blocks** — cuatro CaseBlock:
   - 01 · CHALLENGE: "The brand needed to launch a product most people had only seen online, to an audience that has seen every launch. Last year's event drew a crowd but held it for less than ten minutes, and almost nobody posted about the product itself. The team needed a launch that people would stay in, film and talk about, with numbers they could take to the board."
   - 02 · IDEA: "A sound room that changed with every guest. Sensors in the floor turned movement into music, so the more people moved, the more the room played. No two visits sounded the same, which gave every guest a reason to film their own. The product was the instrument: picking it up changed the key of the whole room."
   - 03 · EXECUTION: "Five rooms on one route over four days. We built and ran the space, the crew and the content studio on site, and read the room every evening to move hosts and product moments to where attention was highest the next day. By day three, the second room held guests twice as long as on day one."
   - 04 · RESULTS: Stats "+38%" Dwell time vs. last launch · "41K" Guests over four days · "31%" Guests who posted on the night.
3. **Plates** — galería tipo collage, con las fotos numeradas (01) a (04): `field-light-cones`, `field-portrait-glow`, `field-lit-room`, `field-crowd-mono`.
4. **Heat of the floor** — HeatField con `heat-crowd-pixel` y Readouts DWELL +38% · GUESTS 41K · TOUCHES 9.3K · SHARED 31%.
5. **Client quote** — Quote plain: "They didn't just build our launch. They told us what our guests felt." — NAME SURNAME · MARKETING DIRECTOR.
6. **Next case** — ProjectCard `wide` del siguiente proyecto.

**Proyectos de muestra para `projects.yml`:**

| slug | Título | Tipo | Hero |
| --- | --- | --- | --- |
| the-room-that-listened-back | The room that listened back. | Launch · 2027 | field-red-stage |
| one-night-1284-guests | One night, 1,284 guests. | Night market · 2027 | field-installation |
| heat-of-the-floor | Heat of the floor. | Brand activation · 2027 | heat-crowd-pixel |
| projection-hall | Projection hall. | Consumer event · 2027 | field-data-wall |

### 9.6 Contact (`/contact`)

1. Titular `text-mega`: "Thank you." (o "Let's talk." en el héroe), sobre `ground-spectrum`.
2. Cuatro bloques en las esquinas: EMAIL hello@aristotlehouse.com · PHONE +971 4 000 0000 · STUDIO Warehouse No. 3, Dubai Investment Park · WEB aristotlehouse.com.
3. Sin formulario en esta versión: el email es un `mailto:`. El formulario es una decisión pendiente (sección 13).

### 9.7 Playground (`/playground`)

Es la página de revisión del sistema y la primera que se construye. Muestra, en este orden:

1. **Colores:** muestra de cada token de marca y de cada semántico en los dos temas, con nombre, valor y contraste.
2. **Degradados:** las cinco utilidades de 3.7.
3. **Tipografía:** cada token de la escala con un texto real de la sección 9.
4. **Espaciado y retícula:** la escala, `gutter`, `section` y la retícula de 12 columnas visible.
5. **Componentes:** cada componente de la sección 7 con todas sus variantes y estados (hover y foco forzados en ejemplos estáticos), en night y en day.
6. **Imágenes:** las cuatro familias de la sección 11.
7. **Vistas:** enlaces a cada página.

Cada bloque lleva el nombre del parcial y sus locals en `text-readout`, para que diseño y desarrollo hablen de lo mismo. El selector `theme-preview` va arriba, fijo.

---

## 10. Accesibilidad y rendimiento

**Pares de contraste permitidos para texto:**

| Texto | Fondo | Contraste | Permitido para |
| --- | --- | --- | --- |
| bone | ink | 17.2:1 | Todo |
| smoke | ink | 5.9:1 | Todo |
| lavender | ink | 11:1 | Todo |
| signal | ink | 6.6:1 | Todo |
| ember | ink | 7.7:1 | Todo |
| ink | bone | 17.2:1 | Todo |
| stone | bone | 6.1:1 | Todo |
| lyceum | bone | 6.1:1 | Todo |
| bone | lyceum | 6.1:1 | Todo |
| ink | signal / heat / ember / lavender | ≥ 6.6:1 | Todo |
| lyceum | ink | 2.8:1 | **Prohibido** como texto |
| signal | bone | 2.6:1 | Solo `text-h2` o mayor |

- **DEBE:** el foco es visible siempre: anillo de 2 px en `focus` con separación de 2 px.
- **DEBE:** usar HTML semántico: un solo `h1` por página; landmarks `header`, `nav`, `main` y `footer`.
- **DEBE:** el texto sobre fotos cumple 4.5:1 gracias al fundido; revísalo en cada imagen.
- **DEBE:** imágenes con `width` y `height` para que la página no salte al cargar.
- **Objetivos de Lighthouse en móvil:** Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.
- **DEBE:** cargar las fuentes con `display=swap`, con preconexión a Google Fonts y solo los pesos de 3.3.
- **DEBE:** cada página tiene `<title>` ("Page — Aristotle House"), meta description e imagen Open Graph (`ground-spectrum`).

---

## 11. Assets

Todos van en `app/assets/images/ah/`. Las imágenes están en WebP optimizado (máximo 1920 px de ancho) y los logos en SVG.

**Logos** (`logo/`):

| Archivo | Uso |
| --- | --- |
| `wordmark-bone.svg` | Wordmark sobre fondos oscuros (header, footer) |
| `wordmark-ink.svg` | Wordmark sobre hueso |
| `stacked-bone.svg` | Logo apilado (ARIS-TOTLE HOUSE®) para portadas |
| `monogram-bone.svg` | Monograma "A": favicon y footer |

**Heat (lecturas térmicas):** `heat-bust-aristotle`, `heat-aristotle-face`, `heat-head-profile`, `heat-hand-reach`, `heat-felt-first`, `heat-crowd-map`, `heat-crowd-pixel`, `heat-statues-violet`, `heat-statues-ember`, `heat-minds`, `heat-hand-light`, `heat-stage-signal`, `heat-portrait`, `heat-walkers`, `heat-hands-touch`.

**Marble (mármol):** `marble-hand`, `marble-thinker`, `marble-group`, `marble-bust-night`, `marble-columns-night`.

**Field (eventos):** `field-stage-crowd`, `field-installation`, `field-light-cones`, `field-lit-room`, `field-data-wall`, `field-red-stage`, `field-portrait-glow`, `field-crowd-mono`.

**Grounds y gráficos:** `ground-spectrum`, `arabic-first-teacher-1`, `arabic-first-teacher-2`.

**Regla:** antes de producción se confirma el derecho de uso de cada imagen. Las fotos de stock (Unsplash) se pueden usar, pero ningún caso real puede ilustrarse con ellas.

---

## 12. Fases de trabajo

1. **Fundaciones:** tokens en el archivo de entrada de Tailwind (sección 3), fuentes en el layout, temas night y day, `ComponentsHelper` vacío, carpetas de la sección 6.2 y ruta `/playground` con los bloques 1 a 4 de 9.7.
2. **Primitivos:** los componentes de 7.1, cada uno en el Playground.
3. **Compuestos:** los componentes de 7.2, cada uno en el Playground, con su controlador de Stimulus cuando aplique (sección 8).
4. **Contenido:** archivos YAML (6.4) y el objeto que los lee.
5. **Vistas:** Home, Work y Project, Services, About y Contact, en ese orden.
6. **Pulido:** accesibilidad, rendimiento y metadatos (sección 10).

Al terminar cada fase: despliegue al subdominio de pruebas y lista de lo hecho y lo pendiente.

---

## 13. Fuera de alcance y decisiones pendientes

**Fuera de alcance en esta versión:** CMS, formulario de contacto con envío, blog, versión en árabe, analítica, cookies.

**Decisiones pendientes** (no decidir por tu cuenta; dejar el hueco y avisar):
- Fuente árabe compañera, si el árabe pasa a ser texto.
- Logos reales de clientes para el LogoWall.
- Retratos reales del equipo.
- Si "the house behind yours" (servicio a otras agencias) tiene página propia.
- Dominio final y si `/playground` queda público en producción.

---

## 14. Lista de aceptación

Una tarea está terminada solo si cumple todo esto:

- [ ] No hay ningún atributo `style=""` en el proyecto.
- [ ] No hay etiquetas `<style>` en vistas ni layouts.
- [ ] No existe ningún archivo de estilos aparte del de entrada de Tailwind.
- [ ] No hay valores arbitrarios de Tailwind con colores o medidas literales.
- [ ] Todo color, fuente y tamaño usado existe en la sección 3.
- [ ] Cada componente es un parcial en `app/views/components/` con locals declarados y está en el Playground con todas sus variantes.
- [ ] Las vistas solo ordenan secciones; no tienen markup propio.
- [ ] Los textos coinciden palabra por palabra con la sección 9.
- [ ] El sitio funciona y se lee sin JavaScript.
- [ ] Con `prefers-reduced-motion` no hay animaciones.
- [ ] Todos los pares de color de texto están en la tabla de la sección 10.
- [ ] Se navega todo con teclado y el foco siempre es visible.
- [ ] Se ve bien en 375, 768, 1024, 1440 y 1920 px.
- [ ] Lighthouse móvil cumple los objetivos de la sección 10.

---

## 15. Cambios acordados (10 de diciembre de 2026)

El sitio se trabaja en un servidor de exploración, no en el dominio final. Para que se pueda presentar como algo vivo se acordó lo siguiente; donde contradice a las secciones anteriores, manda esta sección.

**Rutas.** El sitio nuevo vive en la raíz: `/`, `/services`, `/about`, `/work`, `/work/:slug`, `/credentials` y `/contact`. El holding screen pasa a `/coming-soon` y la página de contacto antigua a `/legacy/contact`. Las direcciones `/playground/home`, `/playground/services`, etc. redirigen a las nuevas.

- `/system` es el sistema de diseño (lo que la sección 9.7 llamaba Playground), dividido en `/system/foundations`, `/system/components` y `/system/images`, con su propia barra: páginas, bloques de la página y selector night/day.
- `/playground` es el espacio de exploración: los programas de calor en vivo, con un panel dat.GUI para cada uno, el GLSL a la vista y "Copy settings" para llevar los valores a la página.
- `/credentials` es el deck Credentials como página, por capítulos, con los textos de este contrato y las mismas secciones y tratamientos del sitio.

**JavaScript.** Se permiten GSAP (con ScrollTrigger y SplitText) y Three.js. Three.js y dat.GUI se cargan solo en las páginas que dibujan calor (import dinámico). Sigue prohibido el cursor personalizado grande.

**Movimiento** (tokens nuevos en el tema): `animate-breathe` (el espectro se desliza dentro de un titular, siempre frío a la izquierda) y `animate-live` (el punto de una lectura en curso). GSAP usa `expo.out`, la curva más cercana a `ease-ah`.

**Utilidades nuevas** (archivo de entrada de Tailwind, sección 15): `text-spectrum-live`, `underline-spectrum`, `bg-glow`, `filter-thermal`, `sweep-x`, `sweep-edge`, `draw-on-hover` y `grain`.

**Tratamientos de imagen:**

| Tratamiento | Qué hace | Dónde |
| --- | --- | --- |
| `components/_heat_image` (CSS) | Debajo, la foto; encima, su lectura térmica, que entra de izquierda a derecha con una línea de calor en el borde. Las fotos `heat-*` empiezan en gris (mármol) y vuelven a su calor; las demás pasan por el filtro térmico SVG. En hover (`group/sweep`) o una vez al entrar en pantalla (`trigger: :scroll`). | Tarjetas de trabajo, capítulos, credenciales, imágenes del sistema |
| `thermal` (WebGL) | La foto leída como cámara térmica: mármol a un lado de la línea, lectura al otro. La línea entra al cargar, sigue al puntero y se mece sola; el puntero deja calor que sube y se apaga. | Héroe de Home |
| `isotherm` (WebGL) | La imagen como mapa de isotermas; cuerpos de calor que se mueven; el puntero es uno más. | Telos (HeatField) |
| `rise` (WebGL) | El fondo `bg-spectrum-rise` en movimiento: aire caliente que sube; el nivel de calor sigue al scroll o entra al cargar. | Contact, portada de Credentials, CTA Band, banda del footer |

Cada programa deja su imagen (o su degradado) debajo: sin JavaScript, sin WebGL o con `prefers-reduced-motion`, la página se ve como en las secciones anteriores.

**Interacciones nuevas** (Stimulus): `heat`, `split` (titulares que suben línea por línea), `glow` (luz que sigue al puntero dentro de una tarjeta), `sweep`, `lab` (Playground). `header` ahora se esconde al bajar y vuelve al subir; `reveal` cruza la línea al entrar en pantalla.

**Componentes nuevos:** `_index_row` (fila de índice que se llena desde abajo, con regla espectro y flecha que se dibuja), `_arrow` (la flecha en SVG, con su gemela en espectro), `_heat_image`, `_heat_layers` y `_defs` (filtro térmico y degradado de trazos, una vez por página).

**Contenido.** Se quitaron los huecos que no venían del contrato (capítulos "Copy to come" de los casos de muestra). Quedan los que el contrato marca como pendientes: logos de clientes, retratos del equipo y los textos de las diapositivas 34 y 39 del Deck V1.
