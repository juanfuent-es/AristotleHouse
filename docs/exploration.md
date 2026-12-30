# Aristotle House — Contrato de sistema de diseño e implementación web

**Versión:** 2.1 · 16 dic 2026 (reemplaza la 2.0 del 15 dic y la 1.0 del 9 dic 2026)
**Para:** el asistente de código en Visual Studio Code (Claude) que construye el sitio.
**Fuentes:** los decks "Aristotle House Credentials V2" (narrativa, 21 diapositivas) y "Aristotle House Deck V1" (sistema visual, 45 diapositivas), ambos de diciembre de 2026. Todos los colores, tipografías y textos de este contrato salen de esos archivos.

**Cambios en v2:** principios rectores (1.1); Three.js, Lenis y Active Storage en el stack; arquitectura nueva sin página de servicios, con The House como scroll narrativo y credenciales por persona; casos con la estructura Before / During / After y notas de las mentes; proceso compartido; bustos 3D; humans.txt; admin con constructor de casos, firmas de correo y piezas para redes; preloader propuesto.

**Cambios en v2.1:** los diseños de los decks son la referencia visual obligatoria (sección 4.8); la credencial es la CrewBadge del Deck V1; nueva secuencia de entrada del Home en tres tiempos (9.0); TeamList, MindsGrid, HeroLockup y ChapterCard tomados de los decks; link de perfil en cada mente; cards exportables como imagen.

---

## 0. Cómo usar este contrato

1. Lee el contrato completo antes de escribir cualquier archivo.
2. Las reglas marcadas **DEBE** y **NO DEBE** son obligatorias. Si una tarea choca con una regla, la regla gana: detente y pregunta.
3. No inventes colores, tamaños, textos, cifras ni componentes. Si algo falta, pregunta o deja un hueco marcado como pendiente (sección 15).
4. Trabaja por fases (sección 14) y en commits pequeños, uno por componente o por vista.
5. Antes de cerrar cada fase, revisa la lista de aceptación (sección 16).
6. Los decks son la referencia visual. Todo componente que ya tiene diseño en los decks (sección 4.8) se construye como está ahí. No se rediseña; si algo no se puede llevar a web tal cual, pregunta.

---

## 1. Brief

**Qué es:** el sitio de Aristotle House, una agencia boutique de marketing experiencial que se lanza desde Dubái en 2027.

**Qué tiene que hacer el sitio:**
- Hacer sentir, desde el primer movimiento, lo que la agencia hace en sus experiencias.
- Mostrar el trabajo (Work) como escaparate principal, con casos contados de principio a fin.
- Mostrar a las personas que piensan cada proyecto: las mentes de la casa.
- Compartir el proceso, no solo el resultado.
- Llevar al contacto.

**Estado del contenido:** la agencia arranca de cero. Los nombres de clientes, cifras, casos y equipo son **contenido de posicionamiento** (de muestra), y está bien usarlos tal cual. Todo dato de muestra debe estar marcado `sample: true` (sección 6.4) para poder cambiarlo después sin tocar vistas.

**Idioma del sitio:** inglés. El árabe aparece como elemento gráfico (sección 4.6).

**Entorno:** el proyecto ya existe en Rails y se publica en un subdominio de pruebas para revisar avances.

### 1.1 Principios rectores (en orden de prioridad)

1. **Felt first, then understood.** Cada vista y cada sección se siente primero (movimiento, calor, respuesta a la persona) y se entiende después (texto). Aun así, el nombre y lo que es la agencia ("Aristotle House · Experiential Agency") son legibles desde el primer cuadro, mientras el efecto corre.
2. **La casa de Aristóteles.** El sitio se recorre como una casa: se entra, se llega al patio, se pasa a los cuartos. Mapa de la casa:

   | Espacio de la casa | En el sitio |
   | --- | --- |
   | La entrada (el busto) | Primera pantalla del Home y de The House |
   | El patio (desde donde se ven todos los cuartos) | El Home |
   | El *andron* (donde se recibe a los invitados) | Work: el escaparate |
   | El peripato (el pasillo donde se enseñaba caminando) | The House (`/house`): un scroll narrativo |
   | La biblioteca y el jardín | El proceso compartido y las páginas de cada mente |

   Referencia histórica: Aristóteles enseñaba en los pasillos con columnas del Liceo (*peripatoi*); por eso su escuela se llamó peripatética. Su sucesor, Teofrasto, dejó "el jardín, el paseo y las casas junto al jardín" a los amigos que quisieran estudiar ahí en común. Aristotle House es eso: una casa de mentes independientes.
3. **Pay for the minds, not the machinery.** Las personas aparecen en todo el sitio: cada caso está firmado por las mentes que lo pensaron, con notas suyas.
4. **Compartir el proceso.** Los casos muestran cómo nació la idea, cómo se construyó y qué salió, con material de proceso real (bocetos, pruebas, fotos de montaje).
5. **Humans, not machines.** La marca mide (lecturas térmicas, Telos) para entender a las personas, no para vigilarlas. El sitio lo dice pronto y lo demuestra: consentimiento visible, nada se guarda de la visita, y un `humans.txt` público con las mentes de la casa.
6. **La curiosidad como motor.** El sitio muestra una parte y deja ver que hay más: el calor revela lo que el mármol esconde, las series "01 / 04" avisan que falta algo y las puertas dejan asomarse antes de entrar.

---

## 2. Stack y reglas técnicas

### 2.1 Stack

| Capa | Tecnología | Regla |
| --- | --- | --- |
| Framework | Ruby on Rails (la versión del proyecto existente) | No cambiar de versión sin pedirlo |
| Vistas | ERB: layouts, vistas y parciales | Ni Slim ni HAML |
| Estilos | Tailwind CSS v4 con la gema `tailwindcss-rails` | Única forma de dar estilo al sitio y al admin |
| JavaScript | Hotwire: Turbo + Stimulus, con importmap | Ni React, ni Vue, ni jQuery |
| 3D | Three.js, fijado a una versión exacta en importmap | Solo para los bustos y escenas de la sección 8 |
| Scroll suave | Lenis, fijado a una versión exacta en importmap | Solo en The House, `/house` (sección 8) |
| Archivos subidos | Active Storage | Fotos de personas, mapas de profundidad, imágenes de casos, material de proceso |
| Imágenes estáticas | Asset pipeline del proyecto (Propshaft o Sprockets) | Siempre con `image_tag` |
| Tipografías | Google Fonts: Zalando Sans Expanded e Inter | Cargadas una vez en el layout |
| Autenticación del admin | La que ya tenga el proyecto; si no tiene, el generador de autenticación de Rails 8 | Preguntar antes de instalar una gema |

**Si el proyecto está en Tailwind v3:** detente y pregunta. No migres por tu cuenta. En v4 los tokens viven en el archivo de entrada de Tailwind (`app/assets/tailwind/application.css`). En v3 vivían en `config/tailwind.config.js`.

### 2.2 Reglas de estilo (obligatorias)

- **DEBE:** todo el estilo se escribe con clases de Tailwind en el markup ERB.
- **DEBE:** todos los valores de diseño (colores, fuentes, tamaños, espacios especiales, radios, sombras, degradados, curvas de animación) se declaran como tokens en el bloque de tema del archivo de entrada de Tailwind. Los nombres son los de la sección 3.
- **NO DEBE:** usar atributos `style=""` en ningún elemento. Única excepción: las firmas de correo (sección 13.4).
- **NO DEBE:** usar etiquetas `<style>` en vistas ni en el layout.
- **NO DEBE:** crear archivos de estilo aparte (.css, .scss, .sass) ni hojas por componente. El único archivo de estilos es el de entrada de Tailwind.
- **NO DEBE:** usar valores arbitrarios de Tailwind con medidas o colores literales (por ejemplo, corchetes con un hex o con píxeles). Si hace falta un valor nuevo, se agrega como token en el tema y se documenta en este contrato.
- **NO DEBE:** usar `@apply` para crear clases de componente. Un componente es un parcial, no una clase CSS.
- **Contenido permitido en el archivo de entrada de Tailwind, y nada más:**
  1. La importación de Tailwind.
  2. El bloque de tema con los tokens de la sección 3.
  3. Las variables semánticas de los dos temas (sección 3.2), sobre los selectores de tema.
  4. Una variante personalizada para el tema claro (sección 3.2).
  5. Las utilidades personalizadas de la sección 3.7: degradados, texto en degradado y fundidos.
  6. Las animaciones como tokens `--animate-*` del tema, con sus `@keyframes` (por ejemplo, el calor que sube en la entrada, sección 9.0).
- **DEBE:** el SVG de la entrada (9.0) toma sus colores de los tokens: el servidor los escribe como atributos del SVG (`stop-color`), nunca como `style=""`.
- **DEBE:** las variantes de un componente se resuelven con mapas de clases en Ruby (sección 6.3), no con condicionales de clases sueltos en cada vista.
- **DEBE:** el orden de clases sigue el de Prettier para Tailwind, si el proyecto lo tiene; si no, este orden: layout → caja → tipografía → color → estados → responsive.

### 2.3 Reglas de JavaScript

- **DEBE:** cada interacción es un controlador de Stimulus (sección 8). Nada de JavaScript dentro de las vistas.
- **DEBE:** mejora progresiva. Sin JavaScript ni WebGL, todo el contenido se lee, todos los enlaces funcionan y cada busto se ve como imagen térmica fija.
- **DEBE:** respetar `prefers-reduced-motion`: sin Lenis, sin animaciones de scroll, bustos fijos y cifras en su valor final.
- **DEBE:** las únicas librerías externas son Three.js y Lenis, con versión exacta. Nada más (ni GSAP, ni librerías de animación) sin aprobación.
- **DEBE:** una sola escena WebGL activa por pantalla. Se pausa cuando sale de vista o la pestaña está oculta, y se destruye al cambiar de página con Turbo.
- **DEBE:** cuidar el rendimiento en móvil: densidad de píxeles limitada a 2, texturas de máximo 2048 px y una sola imagen de profundidad por busto.
- **NO DEBE:** enviar ni guardar ningún dato de comportamiento de la visita (sección 8, `visit-readout`).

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

- **night** (por defecto, fondo ink): Home, Work, Caso, credenciales y Contact.
- **day** (fondo hueso): escenas de lectura larga de The House y bloques de texto de los casos.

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
| Marble (mármol) | Esculturas en blanco y negro | "Then", The House, contrapunto del calor |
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
"المعلم الأول" (*al-Mu'allim al-Awwal*, el Primer Maestro) aparece como gráfico en degradado, con las imágenes `arabic-first-teacher-1` y `-2`. Zalando e Inter no tienen árabe. Si se decide escribirlo como texto, la fuente árabe es una decisión pendiente (sección 15).

### 4.7 Iconografía
- No hay librería de iconos. Se usan dos glifos tipográficos: el punto **●** (en `signal`) y la flecha **→**.
- **NO DEBE:** usar emojis ni iconos de librerías (Heroicons, Font Awesome…).

---

### 4.8 Referencias de los decks (obligatorias)

| Componente o vista | Diapositiva de referencia | Qué se toma tal cual |
| --- | --- | --- |
| HeroLockup (entrada del Home) | Credentials V2 #1 | Monograma del busto sobre el wordmark, tagline abajo a la izquierda, degradado que sube de ink a calor |
| ChapterCard (01 Why Aristotle, 04 The minds in the house) | Credentials V2 #3 y #19 | Numeral en degradado, filete en espectro, título en MAYÚSCULAS, imagen térmica a la derecha o de fondo |
| The First Teacher | Credentials V2 #5 | Fondo lyceum, árabe en degradado a la izquierda, texto y dos bloques a la derecha |
| El axioma | Credentials V2 #6 | Cita en MAYÚSCULAS con "FIRST IN THE SENSES." en espectro |
| Then / Now | Credentials V2 #7 | Retrato térmico a la izquierda, THEN y NOW a la derecha |
| MindsGrid | Credentials V2 #19 | Retratos térmicos en retícula a sangre, con el título del capítulo encima |
| Who we are (capítulo) | Deck V1 #7 | Numeral "01", "Who we are" y el busto térmico de perfil |
| TeamList | Deck V1 #31 | Nombres en grande uno debajo de otro, el activo en signal, su retrato al lado y el rol a la derecha |
| CrewBadge (la credencial) | Deck V1 #32 | Gafete colgando de un cordón: monograma "A", "CREW 01", franja en espectro, retrato, nombre, rol y código de barras |
| Method | Deck V1 #16 | Cuatro puntos que se calientan de izquierda a derecha |
| Entrevista | Deck V1 #35 | Retrato a sangre a la izquierda, preguntas y respuestas en dos columnas |

Las imágenes de referencia están en el PDF de los decks convertidos y en las láminas de contacto del proyecto.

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

| Ruta | Controlador#acción | Vista | Espacio de la casa | Tema |
| --- | --- | --- | --- | --- |
| `/` | `pages#home` | `pages/home` | Entrada y patio | night |
| `/work` | `cases#index` | `cases/index` | *Andron*: el escaparate | night |
| `/work/:slug` | `cases#show` | `cases/show` | Un cuarto: el caso completo | night |
| `/house` | `pages#house` | `pages/house` | El peripato: scroll narrativo | night con escenas day |
| `/house/:slug` | `minds#show` | `minds/show` | La credencial de una mente | night |
| `/contact` | `pages#contact` | `pages/contact` | El jardín | night |
| `/humans.txt` | `humans#show` | texto plano generado | — | — |
| `/admin/...` | espacio de nombres `Admin` | sección 13 | — | admin |
| `/playground` | `playground#index` | `playground/index` | — | ambos |

- No hay página de servicios. "From the first idea to the last post" es la estructura de cada caso (sección 9.3) y una escena de The House (sección 9.4).
- La etiqueta del menú para `/house` es una decisión pendiente (sección 15): "The House", "We are" o "About". Por defecto, "The House".
- `/playground` solo existe cuando una variable de entorno lo habilita. En producción final responde 404.
- `/admin` exige sesión iniciada. Nunca se indexa (`noindex` y fuera del sitemap).
- Los controladores públicos no tienen lógica de presentación: cargan contenido (6.4) y renderizan.

### 6.2 Estructura de vistas

| Carpeta | Qué contiene |
| --- | --- |
| `app/views/layouts/application.html.erb` | Sitio público: `<html lang="en">`, fuentes, header, `yield`, footer, `data-theme` del body |
| `app/views/layouts/admin.html.erb` | Admin: mismos tokens, navegación lateral, sin efectos |
| `app/views/components/` | Parciales de componentes (sección 7), uno por componente |
| `app/views/sections/` | Parciales de sección de página, que componen componentes |
| `app/views/scenes/` | Escenas del scroll narrativo de The House (sección 9.4), una por parcial |
| `app/views/pages/`, `cases/`, `minds/`, `playground/` | Vistas: solo ordenan secciones o escenas, sin markup propio |
| `app/views/admin/` | Vistas del admin (sección 13) |
| `app/views/exports/` | Plantillas de salida: firmas de correo y piezas para redes (sección 13.4 y 13.5) |
| `app/helpers/components_helper.rb` | Mapas de variantes a clases (6.3) |
| `app/javascript/controllers/` | Controladores de Stimulus (sección 8) |

**Reglas de parciales:**
- **DEBE:** cada parcial de componente declara sus *strict locals* en la primera línea (Rails 7.1+), con valores por defecto. Si el proyecto es anterior a 7.1, documenta los locals en un comentario ERB en la primera línea.
- **DEBE:** los componentes reciben datos por locals o por un bloque (`yield`) para contenido libre. No leen variables de instancia del controlador.
- **DEBE:** un componente acepta un local `classes` para ajustes de posición (márgenes y columnas), nunca para cambiar colores ni tipografía.
- **DEBE:** las secciones reciben el objeto de contenido que necesitan y nada más.
- **DEBE:** los componentes del sitio y del admin son los mismos parciales. El admin muestra la vista previa con los componentes reales.
- **NO DEBE:** haber markup duplicado: si un patrón aparece dos veces, es un componente.

### 6.3 Variantes

- Cada componente con variantes tiene en `ComponentsHelper` un mapa constante de variante → cadena de clases Tailwind completa, y un método que la devuelve, con una variante por defecto.
- **DEBE:** las cadenas de clases están escritas completas y literales (Tailwind solo detecta clases escritas enteras; nunca se construyen por interpolación).
- Si el proyecto ya usa la gema `tailwind_merge`, se puede usar para combinar `classes`. No se instala sin pedirlo.

### 6.4 Contenido y modelos

El contenido vive en la base de datos y se edita desde el admin (sección 13). Los datos de muestra se cargan con `db/seeds.rb`, todos con `sample: true`.

**Mind** (una persona de la casa)

| Campo | Tipo | Ejemplo / regla |
| --- | --- | --- |
| `name` | string | Daniel Zacatenco |
| `slug` | string | daniel-zacatenco |
| `role` | string | Photographer |
| `relationship` | enum: `founder`, `partner`, `independent`, `collaborator` | La casa es una red: no todas son personas de planta |
| `studio` | string, opcional | Nombre de su propio estudio |
| `city` | string | Dubai |
| `mind_number` | integer | Se muestra "MIND N° 007" |
| `bio` | texto corto (máx. 280 caracteres) | En primera persona o tercera, sin superlativos |
| `curiosity` | string corto | "What I'm studying now: …" (opcional) |
| `photo` | Active Storage | Foto original (sección 12) |
| `depth_map` | Active Storage | Mapa de profundidad en escala de grises del mismo tamaño que la foto (sección 12) |
| `thermal_still` | Active Storage, generado | Retrato térmico fijo (respaldo, firma, `og:image`) |
| `profile_url` | string | Link principal de la persona (Behance, Instagram, LinkedIn o web). Se muestra en la credencial y en la firma |
| `links` | lista de {label, url} | Redes adicionales, opcional |
| `email`, `phone` | strings | Para la firma y la credencial |
| `published` | boolean | |
| `position` | integer | |
| `sample` | boolean | |

**House** (la casa como una mente más): un único registro de configuración con nombre ("Aristotle House"), tipo ("Experiential Agency"), busto (`heat-bust-aristotle` y su mapa de profundidad), contacto, coordenadas y redes. La casa se presenta con HeroLockup (Credentials V2 #1) y tiene su propia CrewBadge "CREW 00".

**Case** (un caso de estudio)

| Campo | Tipo | Regla |
| --- | --- | --- |
| `brand` | string | Puma |
| `title` | string | Frase corta con punto final |
| `slug` | string | |
| `kind` | string | Launch / Brand activation / Consumer event… |
| `year`, `city` | integer, string | |
| `insight` | texto (máx. 280 caracteres) | La idea central que la casa vio en esa marca. Ejemplo de tono: "Young users needed a space to belong, and to show what they create." |
| `insight_author` | referencia a Mind | Quién firma el insight |
| `hero_media` | Active Storage | Imagen o video del héroe |
| `before`, `during`, `after` | tres registros `CasePhase` | Obligatorios los tres para publicar |
| `results` | lista de {value, label} | +38% · Dwell time |
| `minds` | muchos a muchos con Mind, con `contribution` (string) | Quién trabajó y qué hizo |
| `status` | enum: `draft`, `review`, `published` | Solo `published` es público |
| `featured`, `position`, `sample` | | |

**CasePhase** (una fase de un caso)

| Campo | Tipo | Regla |
| --- | --- | --- |
| `phase` | enum: `before`, `during`, `after` | |
| `headline` | string | Before: "The first idea." · During: "The room." · After: "The last post." (por defecto; editable) |
| `body` | texto | Máx. 600 caracteres |
| `media` | Active Storage, varios | Con pie de foto obligatorio |
| `readouts` | lista de strings | "82% DWELL", "OBS. 0417" |
| `mind_notes` | registros `MindNote` | De 0 a 3 por fase |
| `process_entries` | registros `ProcessEntry` | De 0 a 6 por fase |

**MindNote** (el comentario de una mente)

| Campo | Tipo | Regla |
| --- | --- | --- |
| `mind` | referencia a Mind | Obligatorio: una nota siempre tiene autor |
| `body` | texto (máx. 240 caracteres) | En primera persona: qué vio, qué decidió y por qué |
| `kind` | enum: `insight`, `decision`, `learning` | Se muestra como etiqueta |

**ProcessEntry** (material de proceso)

| Campo | Tipo | Regla |
| --- | --- | --- |
| `media` | Active Storage | Boceto, prueba, foto de montaje, video corto |
| `caption` | string | Qué es y en qué momento pasó |
| `captured_on` | fecha | Se muestra como "LOG · 14.03.27" |
| `mind` | referencia a Mind, opcional | Quién lo hizo |
| `public` | boolean | El material puede quedarse solo para uso interno |

**Regla de datos de muestra:** cuando `sample` es verdadero, el Playground y el admin muestran una marca "SAMPLE"; el sitio público lleva la nota "SAMPLE NUMBERS" en `text-micro` en cada caso mientras exista contenido de muestra.

### 6.5 Imágenes

- **DEBE:** las imágenes estáticas de marca están en `app/assets/images/ah/` con los nombres de la sección 11 y se usan con `image_tag`, con `alt`, `width`, `height`, `loading="lazy"` (excepto la del héroe, con `fetchpriority="high"`) y `decoding="async"`.
- **DEBE:** las imágenes subidas se sirven con variantes de Active Storage en WebP, a 640, 1280 y 1920 px de ancho, con `srcset`.
- **DEBE:** los logos van en SVG.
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
- Contenido: logo wordmark a la izquierda; navegación Work, The House, Contact (sección 7.3); botón "Let's talk" (`ghost`) a la derecha.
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

**CaseCard** — `components/_case_card`
- Locals: `case_study` (un registro Case; no se usa `case` porque es palabra reservada de Ruby), `layout` (`tall` | `wide`).
- Estilo: imagen a sangre (`object-cover`, proporción 4:5 en `tall` y 16:9 en `wide`) con `fade-bottom`; sobre la imagen, abajo: Readouts `on-photo` (CLIENT · KIND · YEAR) y el título en `text-h3` bone. En hover, la imagen escala a 1.03 en `duration-slow` y aparece "View case →".
- Accesibilidad: toda la tarjeta es un solo enlace; el título es el nombre accesible.

**CaseHero** — `components/_case_hero`
- Locals: `case_study`.
- Estilo: imagen a sangre de 100 svh con `fade-bottom`; título en `text-display` MAYÚSCULAS que puede salirse del margen derecho (como "THE ROOM THAT LISTENED BACK."), con Readouts arriba.

**CaseBlock** — `components/_case_block`
- Locals: `number` ("01"), `label` (CHALLENGE, IDEA, EXECUTION, RESULTS), `body`.
- Estilo: "01 · CHALLENGE" en `text-readout` `accent`; cuerpo en `text-body`, ancho `max-w-measure`.

**Quote** — `components/_quote`
- Locals: `text`, `author`, `role`, `tone` (`plain` | `spectrum-card`).
- Estilo: `plain` con texto en `text-h3` y comillas tipográficas; `spectrum-card` con tarjeta recta `bg-spectrum-rise` y texto ink. Usa `<figure>`, `<blockquote>` y `<figcaption>`.

**CrewBadge** (la credencial) — `components/_crew_badge` — referencia: Deck V1 #32
- Es la pieza de identidad de cada mente y de la casa. Se construye como en el deck.
- Locals: `mind` (un Mind o la House), `size` (`hang` | `card` | `export`), `offset` (`0` | `1` | `2`: altura a la que cuelga en `hang`), `interactive` (boolean).
- Anatomía, de arriba hacia abajo:
  1. Cordón: filete vertical de 1 px `line-strong` hacia arriba (solo en `hang`).
  2. Franja superior con `bg-spectrum`.
  3. Monograma "A" (`monogram`) a la izquierda y "CREW 0X" (desde `mind_number`) en Readout a la derecha.
  4. Retrato térmico (`thermal_still`). En `card` con `interactive`, el cursor lo calienta (DepthBust).
  5. Nombre en `font-display` ink y rol en `text-readout` lyceum.
  6. Código de barras decorativo, generado como SVG a partir de `mind_number` (siempre el mismo para la misma persona).
- Fondo de la tarjeta: `paper`, sin esquinas redondeadas.
- `size="export"`: la misma tarjeta a 1080 × 1350 para descargar como imagen (sección 13.6).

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

### 7.3 Cambios y componentes nuevos (v2)

**Cambios a la sección 7.2:**
- **CaseCard** (antes ProjectCard): abajo del título muestra los MindChips de quienes trabajaron en el caso (máximo 4 y luego "+2").
- `CaseBlock` queda reemplazado por **PhaseChapter**.
- **CrewBadge** es la credencial (Deck V1 #32). No hay otro diseño de credencial.
- `SiteHeader`: la navegación queda en Work, The House, Contact.

**HeroLockup** — `components/_hero_lockup` — referencia: Credentials V2 #1
- Locals: ninguno (lee la House).
- Anatomía: el monograma del busto (logo apilado) arriba a la izquierda, el wordmark "Aristotle House®" grande sobre la banda del degradado y el tagline "Where experience becomes understanding." abajo a la izquierda.
- Es la segunda capa de la entrada (sección 9.0).

**ChapterCard** — `components/_chapter_card` — referencia: Credentials V2 #3 y #19
- Locals: `number` ("01"), `title` ("WHY ARISTOTLE"), `image` (asset térmico), `layout` (`side` = imagen a la derecha, como V2 #3 | `full` = imagen de fondo, como V2 #19), `exportable` (boolean).
- Anatomía: numeral en `text-mega` con `text-spectrum`, filete corto en `bg-spectrum` debajo, título en `text-h2` MAYÚSCULAS, número de página en `text-readout` abajo a la derecha.
- Reemplaza a ChapterMarker de 7.2.
- Con `exportable`, se puede descargar como imagen igual que la firma (sección 13.6).

**TeamList** — `components/_team_list` — referencia: Deck V1 #31
- Locals: `minds`.
- Anatomía: los nombres en `font-display`, uno por línea, grandes; el rol de cada uno alineado a la derecha en `text-readout` `fg-muted`, en la misma fila.
- Interacción: al pasar el cursor o dar foco a un nombre, ese nombre pasa a `signal` y su retrato térmico aparece junto a él (posición fija, como en el deck). Clic o Enter: va a `/house/:slug`.
- Sin cursor (móvil): cada nombre muestra su retrato pequeño a la izquierda.

**MindsGrid** — `components/_minds_grid` — referencia: Credentials V2 #19
- Locals: `minds`, `number`, `title`.
- Anatomía: retratos térmicos en retícula a sangre (3 columnas en escritorio), con ChapterCard `full` encima ("04 · THE MINDS IN THE HOUSE").

**DepthBust** — `components/_depth_bust`
- Locals: `photo`, `depth_map`, `thermal_still`, `alt`, `palette` (`spectrum` por defecto).
- Qué hace: un plano de Three.js desplazado por el mapa de profundidad (relieve, no cabeza completa), con un shader que pinta la luminancia de la foto con el espectro de la marca (ink → lyceum → lavender → signal → ember → heat).
- Respuesta a la persona (controlador `depth-bust`):
  - El cursor "calienta" la zona por donde pasa: el calor se suma y se enfría poco a poco, como una cámara térmica.
  - El busto gira según el puntero, máximo 12° en cada eje, con amortiguación.
  - En móvil: el dedo calienta al tocar y arrastrar, y el giro viene del giroscopio solo si la persona da permiso. Sin permiso, gira levemente con el scroll.
- Respaldo: `thermal_still` como `<img>` mientras carga, sin WebGL y con `prefers-reduced-motion`.
- **NO DEBE:** girar más de 12°: con un mapa de profundidad de una foto 2D, los costados se deforman.

**MindChip** — `components/_mind_chip`
- Locals: `mind`, `contribution` (opcional).
- Estilo: retrato térmico circular de 32 px (única excepción redonda junto al punto ●), nombre en `text-small` y rol o contribución en `text-readout` `fg-muted`. Es un enlace a `/house/:slug`.

**MindNote** — `components/_mind_note`
- Locals: `note` (registro MindNote).
- Estilo: etiqueta `kind` arriba (INSIGHT · DECISION · LEARNING) en `text-readout` `accent`; texto en `text-lead` `fg`, con comillas tipográficas; debajo, el MindChip del autor. Filete vertical de 1 px `line` a la izquierda como "margen de cuaderno" (es un filete, no un borde de color de tarjeta).
- Uso: el insight del caso arriba de todo y las notas dentro de cada fase. Es el guiño visible de "pay for the minds".

**PhaseChapter** — `components/_phase_chapter`
- Locals: `phase` (registro CasePhase), `index` ("01", "02", "03").
- Anatomía: numeral + nombre de fase (BEFORE / DURING / AFTER) con su Dot (lyceum, signal, ember); `headline` en `text-h1`; `body`; galería de `media`; MindNotes; Readouts; tira de ProcessEntries.
- Una barra de progreso fija y delgada con `bg-spectrum` indica en qué fase va la lectura del caso. Se llena de frío a caliente.

**ProcessEntry** — `components/_process_entry`
- Locals: `entry`.
- Estilo: imagen o video en proporción libre, sin recorte forzado; pie en `text-small`; Readout `outline` con "LOG · 14.03.27"; MindChip si tiene autor.

**ProcessStrip** — `components/_process_strip`
- Locals: `entries`.
- Estilo: fila horizontal con scroll lateral (con teclado y con arrastre), como una mesa de trabajo. Título: "From the process." Muestra un máximo de 12 entradas.

**VisitReadout** — `components/_visit_readout`
- Locals: ninguno (lee la visita en el navegador).
- Estilo: Readouts `outline` fijos en una esquina, en `text-readout`: "YOUR VISIT · 00:42 DWELL · 3 ROOMS · PEAK: THE HOUSE". Una línea en `text-micro`: "This reads your visit in your browser. Nothing is stored or sent."
- Se puede cerrar y no vuelve a aparecer en la sesión.

**Colonnade** (escena del peripato) — `components/_colonnade`
- Locals: `count` (número de columnas, por defecto 7).
- Qué es: bandas verticales de luz y sombra (columnas abstractas, sin capiteles ni ornamento) que pasan mientras se hace scroll, como caminar por un pasillo con columnas. Se construye con bloques de color y degradados del sistema, no con imágenes de columnas.
- **NO DEBE:** usar columnas griegas literales (capiteles, frontones): dicen "banco" o "despacho de abogados".

**HouseMap** — `components/_house_map`
- Locals: `current` (el cuarto actual).
- Qué es: un índice mínimo del recorrido ("ENTRANCE · COURTYARD · ANDRON · PERIPATOS · GARDEN") en `text-readout`, con el cuarto actual en `accent`. Aparece en el pie de página y en el menú móvil.

---

## 8. Interacciones (Stimulus)

| Controlador | Dónde | Comportamiento | Sin JavaScript, sin WebGL o con movimiento reducido |
| --- | --- | --- | --- |
| `menu` | SiteHeader | Abre y cierra el menú móvil, bloquea el scroll, cierra con Esc, devuelve el foco y usa `aria-expanded` | Los enlaces se ven en una fila |
| `header` | SiteHeader | Agrega fondo y filete al pasar 80 px de scroll | El header queda con fondo |
| `depth-bust` | DepthBust | Escena Three.js del busto: calor bajo el cursor o el dedo, giro de máximo 12°, pausa fuera de vista (sección 7.3) | Retrato térmico fijo |
| `heat-field` | Héroe del Home | El cursor deja una estela de calor sobre la primera pantalla (el espectro aparece donde pasas). Es lo primero que se siente | La imagen térmica fija |
| `smooth-scroll` | Solo `/house` | Lenis con interpolación suave; se apaga en móvil si el desempeño baja y siempre con movimiento reducido | Scroll nativo |
| `scene` | Cada escena de The House | Expone el avance de 0 a 1 de la escena mientras cruza la pantalla, para mover capas, temperatura y texto. Sin librerías de animación: Lenis + IntersectionObserver | Contenido completo y estático |
| `colonnade` | Colonnade | Mueve las bandas de luz con el avance del scroll | Bandas fijas |
| `reveal` | ThenNow | Arrastrar o mover el puntero revela el calor sobre el mármol; con teclado, un `input type="range"` accesible | Las dos imágenes, una junto a otra |
| `count-up` | Stat | Cuenta de 0 al valor al entrar en pantalla, una sola vez, en 1.2 s | La cifra final |
| `phase-progress` | Caso | Llena la barra de fase de frío a caliente | Sin barra |
| `visit-readout` | Layout público | Cuenta en memoria el tiempo en la página, los cuartos visitados y el de mayor permanencia. Nunca usa cookies, almacenamiento ni red | No aparece |
| `in-view` | Imágenes y titulares | Al entrar en pantalla: desplazamiento de 24 px hacia arriba y de opacidad 0 a 1 en `duration-slow` | Todo visible |
| `theme-preview` | Solo Playground | Cambia `data-theme` entre night y day | — |

- **DEBE:** el texto principal de cada pantalla es legible en el primer cuadro, aunque el efecto siga corriendo.
- **NO DEBE:** usar scroll-jacking (el scroll siempre avanza a la velocidad de la persona), cursores personalizados que oculten el cursor del sistema ni sonido automático.

---

## 9. Vistas y contenido

Cada vista es una lista ordenada de secciones o escenas. El texto entre comillas es texto final de los decks (sección 5). El texto marcado **[PROPUESTA]** no está en los decks: se usa como provisional y necesita aprobación de Daniel antes de producción.

### 9.0 La entrada del Home en tres tiempos

Objetivo: que se sienta desde el primer cuadro. El público principal está en Dubái, con conexiones rápidas y dispositivos de gama alta, pero la entrada no depende de eso: su primer tiempo no carga nada.

1. **El degradado (0 ms).** Un SVG inline en el HTML, armado por el servidor a partir de los tokens (`bg-spectrum-rise`, Credentials V2 #1). Lleva un motion nativo de SVG o CSS: el calor sube de abajo hacia arriba. Sin imágenes, sin JavaScript, sin WebGL.
   - [PROPUESTA, pendiente de aprobación] Encima, en `text-readout`, la lectura de Dubái: "DUBAI, UAE · 25.2048° N 55.2708° E · 31°C · 14:32 GST". Temperatura y hora reales, escritas por el servidor en el HTML (en caché cada 15 minutos). Si la fuente falla, solo las coordenadas.
2. **La marca (≈ 0.3 s).** Entra HeroLockup sobre el degradado, como en Credentials V2 #1. Mientras, cargan en segundo plano Three.js y el busto.
3. **El rostro (cuando el busto está listo).** El degradado se queda como fondo y el busto térmico de Aristóteles (DepthBust) emerge del calor. El cursor lo calienta (`heat-field` y `depth-bust`). El HeroLockup se reacomoda para dejarle lugar.

- Si WebGL no está disponible o hay movimiento reducido, el tiempo 3 muestra el retrato térmico fijo.
- La entrada completa solo corre en la primera visita de la sesión; en las siguientes, el Home abre directo en el tiempo 3.
- Storyboard de referencia: "Home Aristotle House - storyboard.png".

### 9.1 Home (`/`) — la entrada y el patio

1. **Entrada** — la secuencia de 9.0: degradado, HeroLockup y el busto de Aristóteles (DepthBust con `heat-bust-aristotle`) que responde al cursor.
2. **01 · Why Aristotle** — ChapterCard `side` con `heat-bust-aristotle` (Credentials V2 #3). ArrowLink "Why Aristotle" a /house.
3. **Statement** — "WE UNDERSTAND BRANDS, THEN BUILD THEM WORLDS." resaltando "WE BUILD WORLDS, THEN UNDERSTAND PEOPLE." Cuerpo: "A full-service experiential agency, launching from Dubai. For brands across the Middle East, we build the whole world, end to end. For fellow agencies, we are the house behind yours."
4. **Work destacado** — 3 CaseCards con sus mentes. Button "All work" a /work.
5. **From the first idea to the last post** — tres columnas BEFORE / DURING / AFTER con el texto de 9.4, escena 6, en versión corta. ArrowLink "How we work" a /house.
6. **Las mentes** — TeamList (Deck V1 #31) con todas las mentes publicadas. Título: "PAY FOR THE MINDS, NOT THE MACHINERY." ArrowLink "Meet the house" a /house.
7. **From the process** — ProcessStrip con las últimas entradas públicas de proceso.
8. **CTA Band** — "Felt first. Then understood." + Button primary "Let's talk" a /contact.

### 9.2 Work (`/work`) — el *andron*, el escaparate

1. **SectionHeader** — "OUR WORK" / "Worlds we've built."
2. **Grid** — CaseCards alternando `tall` y `wide` en la retícula de 12 columnas (7 + 5, 5 + 7…), ordenados por `position`. Al pasar el cursor por una tarjeta, la imagen pasa a su lectura térmica y aparecen las MindChips.
3. **Logo wall** — "Brands we've built worlds for." con LogoWall.
4. **CTA Band**.

### 9.3 Caso (`/work/:slug`) — From the first idea to the last post

La estructura es la misma para todos los casos. Es el corazón del sitio.

1. **Héroe** — CaseHero con `brand`, `title` y Readouts (CASE 01 · KIND · YEAR · CITY).
2. **El insight** — MindNote grande con el `insight` del caso y su autor. Ejemplo de tono [PROPUESTA]: "Young users needed a space to belong, and to show what they create." — firmado por la mente que lo vio.
3. **01 · BEFORE · "The first idea."** — PhaseChapter: el reto, cómo se llegó a la idea, territorios descartados, bocetos y pruebas (ProcessEntries), notas de las mentes.
4. **02 · DURING · "The room."** — PhaseChapter: la construcción y los días del evento, lecturas en vivo (HeatField), fotos y video, notas de las mentes.
5. **03 · AFTER · "The last post."** — PhaseChapter: resultados (Stats), el contenido que salió (posts, recap), el *field report* y lo aprendido. Cierra con un MindNote `learning`: qué se lleva la casa al siguiente mundo.
6. **The minds on this case** — los MindChips de todas las personas del caso con su `contribution`, como créditos de película.
7. **Siguiente caso** — CaseCard `wide`.

La barra `phase-progress` acompaña la lectura de las fases 3 a 5.

### 9.4 The House (`/house`) — el peripato, scroll narrativo

Un solo scroll con Lenis (`smooth-scroll`), dividido en escenas (`app/views/scenes/`). Cada escena se siente primero (imagen, calor, movimiento) y se entiende después (texto). El HouseMap marca el avance.

1. **The entrance** — "01 · Who we are" como en Deck V1 #7: numeral, título y el busto térmico de perfil (DepthBust con `heat-head-profile`). "An experiential agency built on the senses."
2. **The question** (day) — "WHY NAME AN EXPERIENTIAL AGENCY AFTER A PHILOSOPHER?" / "Because Aristotle stands for curiosity, rigour and learning by doing."
3. **The First Teacher** (fondo lyceum, texto bone) — a la izquierda las imágenes `arabic-first-teacher-1` y `-2`; a la derecha "In the Arabic philosophical tradition, Aristotle is the First Teacher." y dos bloques:
   - WHO HONOURED HIM: "The great thinkers of the Islamic golden age, Ibn Sina and Ibn Rushd among them, studied, extended and challenged his work, and even carried it on to Europe."
   - WHAT IT MEANS FOR US: "A name already honoured in the region, standing for knowledge and learning. We promise brands the same, and the craft to deliver it."
4. **The axiom** — "“NOTHING IS IN THE MIND THAT WAS NOT FIRST IN THE SENSES.”" con "FIRST IN THE SENSES." en `text-spectrum`. ThenNow con `marble-hand` y `heat-felt-first`.
5. **The peripatos** — Colonnade: bandas de luz que pasan con el scroll. [PROPUESTA] "Aristotle taught while walking, under the colonnades of the Lyceum. We still learn by moving through the room." Readout: "LYCEUM · ATHENS · 335 BC".
6. **From the first idea to the last post** — tres PhaseColumns:
   - BEFORE: Strategy and ideation · Experience design · Technical drawings and build · Teaser content and social launch.
   - DURING: Production management · AV, lighting and screens · Live operation on the day · Live content and social.
   - AFTER: Recap films and content · Ongoing social · Insight from every touchpoint · Build storage and management.
7. **The method** — "Aristotle's path. Our method." "Understanding is built step by step. Each project moves through the same four readings." Cuatro MethodSteps, cuyo Dot se calienta con el avance de la escena:
   - 01 Perception: "How people enter a world and take it in."
   - 02 Memory: "What stays with them, and what they share."
   - 03 Experience: "The patterns across thousands of guests."
   - 04 Understanding: "Why they responded. It shapes the next world."
8. **Telos** — "Intelligence, built into every touchpoint." Cuatro InputCards:
   - INTERACTION: "Every choice a guest makes tells us something: which door they take, what they pick up, when they put it down."
   - OBSERVATION: "Thermal and footfall readings show where the room holds people and where it lets them go."
   - CONVERSATION: "What guests share before, during and after tells us what they will remember, in their own words."
   - CONSENT: "Guests see what we measure at the door. We count crowds and never identify people."
   - Readout: "EXPERIENTIAL INTELLIGENCE · HUMAN FIRST" (Deck V1). Aquí aparece el VisitReadout por primera vez: la página lee la visita de la persona, en su navegador y declarado.
9. **Pay for the minds, not the machinery** (day) — Statement "PAY FOR THE MINDS, NOT THE MACHINERY." Cuerpo: "Every dirham goes to the best independent minds, methods and makers in experiential. Not to our overhead or a network's quota." Tres columnas con títulos en `text-h2` (MINDS en lyceum, METHODS en `text-spectrum`, MAKERS en signal):
   - MINDS: "Independent thinkers and creators, many leading their own studios, assembled for each brief."
   - METHODS: "Telos and our tools, on every project."
   - MAKERS: "Our production, AV and technology partners, in one team."
   - Pie en `accent`: "Scale up or down. Pay for the work, never for idle capacity."
10. **The minds in the house** — MindsGrid (Credentials V2 #19) y después las CrewBadges `hang` de todas las mentes publicadas, colgando como en Deck V1 #32, cada una enlazada a su credencial.
11. **From the process** — ProcessStrip.
12. **The garden** — [PROPUESTA] cita del testamento de Teofrasto en `text-h3`: "The garden and the walk and the houses adjoining the garden… to such of my friends… as may wish to study literature and philosophy there in common." Fuente en `text-micro`: "Theophrastus, in Diogenes Laërtius, Lives 5.52. Trans. R. D. Hicks (1925)." Debajo: "Come study with us." + Button "Let's talk".

### 9.5 Credencial de una mente (`/house/:slug`)

1. **CrewBadge** de la persona en grande, con su retrato como DepthBust, y su `profile_url` como enlace principal.
2. **Bio** y "What I'm studying now" (`curiosity`), si existe.
3. **Notes** — sus MindNotes en los casos publicados, cada una enlazada a su caso.
4. **Cases** — CaseCards de los casos donde trabajó, con su `contribution`.
5. **From their process** — sus ProcessEntries públicas.
6. **Contacto** — email y enlaces.
7. **Volver a la casa** — ArrowLink a /house.

### 9.6 Contact (`/contact`) — el jardín

1. "Let's talk." en `text-mega` sobre `ground-spectrum`.
2. EMAIL · PHONE · STUDIO · WEB (datos de `House`).
3. Sin formulario en esta versión: el email es un `mailto:`.

### 9.7 humans.txt (`/humans.txt`)

Texto plano generado desde la base de datos, con este orden:
- Encabezado: "/* THE HUMANS BEHIND ARISTOTLE HOUSE */" y el lema "Felt first. Then understood."
- "/* THE HOUSE */": nombre, ciudad y web.
- "/* MINDS */": por cada mente publicada, nombre, rol, ciudad y enlace a su credencial.
- "/* SITE */": fecha de última actualización, idioma, stack (Rails, Tailwind, Three.js, Lenis).
- El footer del sitio enlaza a `/humans.txt` con el texto "Humans, not machines."

### 9.8 Playground (`/playground`)

Igual que en v1 (colores, degradados, tipografía, espaciado, componentes con variantes y estados, imágenes, vistas), más:
- Cada componente nuevo de 7.3 en todos sus tamaños, junto a la miniatura de la diapositiva del deck que lo define.
- Un DepthBust de prueba con controles para ajustar intensidad de calor, profundidad y giro (solo en el Playground).
- La entrada (9.0) reproducible con un botón.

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

## 12. Personas y bustos

### 12.1 La foto
- De frente, de hombros hacia arriba, mirando a cámara o a tres cuartos leves.
- Luz pareja, sin sombras duras en un lado de la cara.
- Fondo liso y separado de la persona.
- Mínimo 2000 px del lado corto, en JPG o PNG.
- Sin lentes oscuros, gorras ni manos cerca de la cara (el mapa de profundidad falla en esos bordes).
- Cada persona da su consentimiento por escrito para el uso de su retrato y su versión térmica.

### 12.2 Del retrato al busto
1. **Recorte:** la foto se recorta al busto en proporción 4:5, centrada en la cara.
2. **Profundidad:** se genera un mapa de profundidad en escala de grises (cerca = claro, lejos = oscuro) del mismo tamaño que el recorte, con un modelo de estimación de profundidad monocular. Dónde corre ese paso (en el servidor, en un servicio externo o a mano y subido desde el admin) es una decisión pendiente (sección 15). Mientras tanto, el admin acepta subir el mapa a mano.
3. **Lectura térmica:** el shader pinta la luminancia de la foto con el espectro (ink → lyceum → lavender → signal → ember → heat). Las zonas más cercanas (nariz, frente, pómulos) se calientan un poco más, como en una cámara real.
4. **Respaldo fijo:** del mismo shader se exporta `thermal_still` (PNG, 1200 × 1500) para la imagen sin WebGL, la firma y `og:image`.

### 12.3 Límites conocidos (no prometer más)
- Un mapa de profundidad de una foto 2D da un relieve, no una cabeza completa. Por eso el giro máximo es de 12°.
- El pelo suelto y las orejas generan bordes rotos: se resuelven con un desvanecido hacia ink en los bordes del busto.

---

## 13. Admin

Espacio privado en `/admin`, con sesión iniciada. Mismos tokens y componentes que el sitio, en una interfaz funcional: navegación lateral, formularios claros, vista previa en vivo con los parciales reales (Turbo Frames). Sin efectos ni WebGL en las pantallas de edición, salvo en la vista previa del busto.

### 13.1 Mentes
- Alta, edición y publicación de cada Mind (campos de 6.4).
- Al subir la foto: recorte guiado a 4:5, carga del mapa de profundidad y vista previa del busto con el componente real.
- Lo mínimo para dar de alta a una mente: nombre, puesto (rol), link de perfil (`profile_url`) y foto.
- Desde la ficha de cada mente se generan: su CrewBadge, su página `/house/:slug`, su firma de correo (13.4), su CrewBadge como imagen (13.6) y su entrada en `humans.txt`.

### 13.2 Constructor de casos
- Formulario guiado en cinco pasos, en el orden del caso: 1) datos y héroe, 2) insight y autor, 3) BEFORE, 4) DURING, 5) AFTER y resultados.
- En cada fase: texto, media con pie, readouts, MindNotes (elegir autor de la lista de mentes) y ProcessEntries.
- Asignar mentes al caso con su `contribution`.
- Indicador de completitud: un caso no se puede publicar sin las tres fases, el insight con autor, al menos una mente y pies de foto en toda la media.
- Estados: `draft` → `review` → `published`. Vista previa en vivo con la plantilla real del caso.

### 13.3 Proceso
- Biblioteca de ProcessEntries: subir material, asignar autor, fecha y caso, y marcar si es público.

### 13.4 Generador de firmas de correo
- Una firma por mente, generada desde su ficha.
- Anatomía: una versión horizontal de la CrewBadge (Deck V1 #32): franja en espectro arriba, monograma "A", retrato térmico fijo (`thermal_still`, 96 × 120 px mostrado, servido al doble de resolución), nombre, rol, "● Aristotle House", `profile_url`, teléfono, email, web y la línea "Felt first. Then understood." en `text-micro`.
- Salida: HTML listo para pegar en Gmail, Outlook y Apple Mail, más botones "Copiar firma" y "Descargar .html".
- Opción de retrato animado (GIF corto del busto calentándose). Outlook de escritorio puede mostrar solo el primer cuadro: el primer cuadro debe funcionar solo.
- **Excepción a la sección 2.2:** el HTML de firmas de correo es una salida para clientes de correo, que ignoran las clases. Solo en las plantillas de `app/views/exports/signatures/` se permiten estilos en línea y tablas de maquetación, con valores copiados de los tokens. Esta excepción no aplica a ninguna otra vista.
- Las imágenes de la firma se sirven desde el dominio de la agencia con URL fija.

### 13.5 Generador de piezas para redes
- Desde un caso publicado se genera un carrusel de Instagram en 4:5 (1080 × 1350) con esta narrativa fija:
  1. Portada: marca, título del caso y la imagen héroe en lectura térmica.
  2. Insight: el MindNote del insight, con el retrato y nombre del autor.
  3. BEFORE: "The first idea." + una imagen + una línea.
  4. DURING: "The room." + una imagen + una lectura.
  5. AFTER: "The last post." + la cifra principal.
  6. Minds: los retratos de las mentes del caso.
  7. Cierre: logo y "Felt first. Then understood."
- También una versión historia (1080 × 1920) con las mismas piezas.
- La persona que diseña solo elige imagen y encuadre por lámina y una cifra a destacar. Tipografía, color y retícula vienen de los tokens y no se pueden cambiar desde aquí.
- Salida: descarga de un ZIP con los PNG y un archivo de texto con el caption sugerido (insight + créditos de las mentes).
- Cómo se renderizan las PNG (en el navegador o en el servidor) es una decisión pendiente (sección 15).
- "Publicar en perfil" significa publicar el caso en el sitio. Publicar directo en Instagram queda fuera de alcance (requiere la API de Meta y una cuenta business).

### 13.6 Cards exportables
- La CrewBadge de cada mente y las ChapterCards marcadas `exportable` (por ejemplo, "01 · Why Aristotle") se descargan como PNG a 1080 × 1350, con el mismo diseño que en el sitio.
- Sirven para redes, presentaciones y para que cada persona comparta su credencial.
- Se renderizan igual que las piezas de 13.5 (decisión pendiente en la sección 15).

---

## 14. Fases de trabajo

1. **Fundaciones:** tokens en el archivo de entrada de Tailwind (sección 3), fuentes, temas night y day, estructura de carpetas (6.2) y `/playground` con colores, degradados, tipografía y espaciado.
2. **Primitivos y compuestos:** los componentes de 7.1, 7.2 y 7.3 sin WebGL, cada uno en el Playground.
3. **La entrada interactiva:** la secuencia de 9.0 (degradado SVG, HeroLockup y DepthBust con el busto de Aristóteles), primero en el Playground y después en el Home. Es la prioridad: lo primero que se siente.
4. **Modelos y seeds:** Mind, House, Case, CasePhase, MindNote y ProcessEntry con datos de muestra.
5. **Vistas públicas:** Home, Caso, Work, The House (con Lenis y escenas), credencial de mente, Contact y `humans.txt`.
6. **Admin:** mentes, constructor de casos, proceso, firmas y piezas para redes, en ese orden.
7. **Pulido:** accesibilidad, rendimiento y metadatos (sección 10).

Al terminar cada fase: despliegue al subdominio de pruebas y lista de lo hecho y lo pendiente.

---

## 15. Fuera de alcance y decisiones pendientes

**Fuera de alcance en esta versión:** blog, versión en árabe, publicación directa en Instagram, formulario de contacto con envío, analítica, cookies.

**Decisiones pendientes** (no decidir por tu cuenta; dejar el hueco y avisar):
- Etiqueta del menú para `/house`: "The House", "We are" o "About".
- Aprobación del preloader con datos de Dubái (9.0) y de la fuente de datos del clima y la hora.
- Dónde se genera el mapa de profundidad de los retratos (12.2).
- Dónde se renderizan las piezas para redes (13.5).
- Textos marcados [PROPUESTA] en la sección 9.
- Fuente árabe compañera, si el árabe pasa a ser texto.
- Logos reales de clientes, retratos y consentimientos del equipo.
- Si "the house behind yours" (servicio a otras agencias) tiene un lugar propio.
- Dominio final y si `/playground` queda público en producción.

---

## 16. Lista de aceptación

Una tarea está terminada solo si cumple todo esto:

- [ ] No hay ningún atributo `style=""` en el proyecto, salvo en `app/views/exports/signatures/` (13.4).
- [ ] No hay etiquetas `<style>` en vistas ni layouts.
- [ ] No existe ningún archivo de estilos aparte del de entrada de Tailwind.
- [ ] No hay valores arbitrarios de Tailwind con colores o medidas literales.
- [ ] Todo color, fuente y tamaño usado existe en la sección 3.
- [ ] Cada componente es un parcial en `app/views/components/` con locals declarados y está en el Playground con todas sus variantes.
- [ ] Las vistas solo ordenan secciones o escenas; no tienen markup propio.
- [ ] Los textos coinciden palabra por palabra con la sección 9; los [PROPUESTA] están marcados en el seed.
- [ ] El sitio funciona y se lee sin JavaScript y sin WebGL: cada busto tiene su retrato térmico fijo.
- [ ] Con `prefers-reduced-motion` no hay Lenis, animaciones ni bustos en movimiento.
- [ ] El texto principal de cada pantalla es legible en el primer cuadro.
- [ ] Ninguna escena WebGL sigue corriendo fuera de vista ni después de cambiar de página.
- [ ] `visit-readout` no usa cookies, almacenamiento ni red.
- [ ] Todo caso publicado tiene sus tres fases, insight con autor y al menos una mente.
- [ ] Todos los pares de color de texto están en la tabla de la sección 10.
- [ ] Se navega todo con teclado y el foco siempre es visible.
- [ ] Se ve bien en 375, 768, 1024, 1440 y 1920 px.
- [ ] Lighthouse móvil cumple los objetivos de la sección 10 en Home, Caso y The House.

---

## 17. Exploración: qué se construyó y qué sigue (16 dic 2026)

Donde esta sección contradice a las anteriores, manda esta.

### 17.1 Idea que guía todo

**Feel first, then understood.** Curiosidad, rigor y aprendizaje se sienten antes de leerse: el calor aparece antes que el texto, las letras se calientan con el scroll y las caras responden a quien las mira.

### 17.2 Construido

| Pieza | Dónde | Qué hace |
| --- | --- | --- |
| Entrada del Home (9.0) | `/` | 1) SVG con el degradado y una turbulencia que sube, sin cargar nada. 2) El nombre sobre el calor. 3) El busto 3D sale del calor, que se queda como fondo; el nombre vuela al header. El cursor calienta y lleva una mira pequeña. La secuencia corre una vez por sesión. |
| Dubái en vivo | `/` | Hora y temperatura reales, escritas por el servidor con lo que ya tiene guardado y actualizadas en la página. El aire mueve el fondo: sol, temperatura, viento y humedad. Sin pronóstico no se muestra temperatura. |
| Who we are | `/house` | Scroll narrativo con Lenis: el busto gira de perfil a frente, la pregunta, el First Teacher, el axioma letra por letra, Then / Now, el peripato (columnata), Before / During / After, el método, Telos, Pay for the minds, las mentes, el jardín y el cierre. |
| Artistas | `/admin/artists` | Nombre, puesto, una red social, busto en GLB y los proyectos donde trabajó con su contribución. El busto se ve antes de guardar. |
| El espacio de los bustos | `/house` y cada caso | Los bustos juntos: el elegido te mira, los demás lo miran a él. |
| Página de cada persona | `/house/:slug` | Su busto, puesto, red social y casos. |

### 17.3 Decisiones

- **Artist es el modelo** (la sección 6.4 lo llama Mind). Es un perfil, no una cuenta: nadie inicia sesión con él.
- **Busto = modelo 3D (GLB)**, no foto con mapa de profundidad (sección 12). Al ser una cabeza completa, no aplica el límite de 12° de giro.
- **GLB:** hasta 25 MB, ideal de 1 a 2 MB, texturas incluidas, mirando al frente, cabeza y hombros. Compresión Meshopt sí; Draco no.
- **Sin busto todavía:** aparece el de la casa dibujado con isotermas y el texto "Bust pending".
- **Proyectos:** siguen en `config/content/projects.yml`; cada contribución apunta al `slug` del proyecto.
- **Stack:** se mantiene el del proyecto (Vite, CarrierWave y GSAP, acordado el 10 de diciembre) en lugar de importmap, Active Storage y "sin GSAP" (secciones 2.1 y 2.3).
- **Rutas:** `/house` es la página nueva; la anterior está en `/legacy/house` y se sigue editando en `/house/edit`. En el menú, The House reemplaza a About; `/about` sigue en línea sin enlace en el menú.

### 17.4 Por pensar: la casa de Aristóteles

Todavía no se diseña. La intención es que la parte final del sitio se sienta como recorrer su casa, en una versión minimalista desde la que se lleguen a todas las secciones. Ya hay piezas para probarla:

| Cuarto | Sección | Pieza que ya existe |
| --- | --- | --- |
| Entrada | Home | El busto que sale del calor |
| Patio | Índice de la casa | Por diseñar |
| *Andron* | Work | Las tarjetas y los casos |
| Peripato | The House | La columnata |
| Biblioteca | Las mentes | El espacio de los bustos |
| Jardín | Contact | El fondo que sube |

Preguntas abiertas: ¿se camina con scroll o se elige una puerta?, ¿reemplaza al menú o convive con él?, ¿los bustos viven en un cuarto propio o aparecen en todos?

### 17.4b Mientras tanto, la Home es la pantalla de espera (21 dic 2026)

- `/` muestra siempre la pantalla de espera, centrada en el eje del busto (31 dic): "Aristotle House" en vidrio de corte recto (peso fijo 700), "Experiential agency" y "Coming soon". Al pie: lugar y coordenadas, "Live colours from Dubai. Feel them." y hora con clima. Detrás sube el calor, como en Rise y en la entrada del sitio, a la hora real de Dubái. `/?gui` abre un dat.GUI, solo para el cliente, con hora, temperatura, humedad, viento, nubes, el material del texto (opacidad, tintes, refracción, dispersión, iridiscencia, brillo, ondulación, bisel y grosor) y los colores. Textos en `config/content/holding.yml`; lógica en `app/javascript/holding/`.
- Día y noche los decide el reloj de Dubái, no el sol: de 06:00 a 18:00 hueso, de 18:00 a 06:00 tinta; alrededor de las 06:00 y las 18:00 sube una banda de calor (`Climate#twilight`) con espectro propio (`dawn` sobre hueso, `dusk` sobre tinta), por encima de la palabra. La noche es casi negra. Desde el 30 dic la palabra es vidrio ahumado de día y esmerilado de noche: refracta lo que tiene detrás, pero de día solo quita luz y de noche solo la suma, para que no se pierda en el violeta. El servidor ya escribe `day` o `night` en el `<html>`, así que no hay salto.
- Entra con el degradado que sube (el mismo SVG de la entrada del sitio, con colores de día o de noche), y el busto aparece encima en 1,4 s.
- El cursor deja una estela del espectro: caliente donde está y violeta al enfriarse.
- La Home del sitio nuevo se movió a `/welcome`; `?at=13:00` sigue sirviendo para ver otra hora.

### 17.4c Interiores de los casos (31 dic 2026)

- Un caso se cuenta por momentos (`story` en `config/content/projects.yml`), con la estructura del Playground: foto a pantalla completa, número y texto arriba a la izquierda, y después sus fotos. Cada momento usa una lectura: `line`, `sensor`, `isotherm` o `touch` (`ComponentsHelper::BEATS`). Son distintas a propósito, para que el cliente elija.
- Película: con `public/static/editor/<slug>.mp4` se reproduce la nuestra dentro del programa térmico; sin archivo, el título espera en Heat type y Vimeo se abre en su lugar.
- La misma pantalla (`components/_stage`) lleva Welcome (servicios, Telos, mentes), Services (Before, During, After) y About (el problema). Los capítulos con imagen (`components/_chapter_marker`) son ahora a pantalla completa, con el térmico siguiendo el cursor, y las afirmaciones se encienden con el scroll. The House y Credentials usan los mismos componentes, así que cambian también. Los textos no se tocaron.
- El sitio nuevo ya usa las tipografías de `public/fonts`, no las de Google.

### 17.5 Pendiente

- Bustos reales, red social y consentimiento de cada persona. Los cuatro perfiles actuales son de muestra.
- Aprobar los textos marcados `proposal: true` en `config/content/house.yml` (peripato y jardín).
- De las secciones 6 a 13, sin construir: casos en base de datos con Before / During / After, notas de las mentes, material de proceso, VisitReadout, firmas de correo, piezas para redes y cards exportables.
- Antes del lanzamiento: `demo: false` en `config/initializers/site.rb` (hoy todo se ve sin login; guardar y borrar sí lo pide) y contraseñas reales en lugar de las de `db/seeds.rb`.
