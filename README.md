# Proyecto de Enfermería — Hospital de Ortopedia

Sistema web (PWA) de gestión de enfermería del **Hospital de Ortopedia**.
Permite llevar el **kardex**, el **rol de turnos**, la **marca** de asistencia,
las **veladas**, los **días festivos** y la **configuración general** de la unidad.

© 2026 JCBECMAT. Todos los derechos reservados.

---

## 1. Cómo está hecho

- **Frontend:** HTML + CSS + JavaScript puro (sin framework de build).
- **Estilos:** Variables CSS, fuente *Inter* y *Segoe UI*.
- **Iconos:** [Lucide](https://lucide.dev) (menú lateral) y [Font Awesome 6](https://fontawesome.com) (login).
- **Gráficas del dashboard:** [Chart.js](https://www.chartjs.org).
- **Base de datos / auth:** [Firebase Firestore](https://firebase.google.com) (modo `compat`).
- **Autenticación de usuarios:** Google Apps Script (web app) que valida usuario/contraseña y devuelve `nombre` + `privilegio`.
- **PWA:** `manifest.json` + service worker (`sw.js`) para instalación y uso offline.
- **Imágenes:** logos alojados en `i.ibb.co` (referenciados por URL).

---

## 2. Estructura del proyecto

```
proyecto_enfermeria/
├── index.html            ← Página de LOGIN (punto de entrada)
├── inicio.html           ← Dashboard / pantalla principal tras login
├── menu.html             ← Menú lateral (se inyecta con fetch() en cada página)
├── kardex.html           ← Módulo Kardex (cuestionario)
├── formato_kardex.html   ← Formato imprimible "Rol Vacacional" (se abre desde kardex)
├── anecdotario.html      ← Módulo Anecdotario (cuestionario)
├── formato_anecdotario.html ← Formato imprimible "Anecdotario y Evaluación" (anverso + reverso, Carta horizontal)
├── datos_generales.html  ← Configuración institucional y de personal (?src=base | ?src=datos)
├── rol.html              ← Rol de turnos
├── marca.html            ← Marca de asistencia
├── veladas.html          ← Veladas
├── dias_festivos.html    ← Días festivos
├── servicio.html         ← ⚠ PLACEHOLDER (ver sección 5)
├── categoria.html        ← ⚠ PLACEHOLDER (ver sección 5)
├── manifest.json         ← Manifest de la PWA (completo/funcional)
├── sw.js                 ← Service Worker (completo/funcional)
└── README.md             ← Este documento
```

> Nota: todos los HTML están **en la misma carpeta (plano)** para que los enlaces
> relativos entre páginas (`href="inicio.html"`, `fetch('menu.html')`, etc.) funcionen.
> No muevas los HTML a subcarpetas sin reajustar las rutas.

---

## 3. Archivos entregados por el usuario (10)

| Archivo | Líneas | Título | Función |
|---|---:|---|---|
| `index.html` | 307 | Inicio de Sesión \| Enfermería | Login. Llama a Google Apps Script, guarda `usuario`/`nombre`/`privilegio` en `localStorage` y registra al usuario en Firestore (`usuarios`). |
| `inicio.html` | 224 | Inicio \| Enfermería | Dashboard con tarjetas de estadísticas y gráficas (Chart.js). |
| `menu.html` | 23 | — | Fragmento HTML del menú lateral. Se inyecta con `fetch('menu.html')` en todas las páginas internas. |
| `kardex.html` | 438 | Kardex \| Enfermería | Listado/edición del kardex; botón que abre `formato_kardex.html`. |
| `formato_kardex.html` | 1057 | Formato de Rol Vacacional \| Enfermería | Formato imprimible del kardex/rol vacacional. |
| `datos_generales.html` | 252 | Datos Generales \| Enfermería | Formulario de información institucional y personal de enfermería. Lee el parámetro `?src=base` o `?src=datos` para resaltar el botón activo. |
| `rol.html` | 253 | Rol \| Enfermería | Gestión del rol de turnos. |
| `marca.html` | 255 | Marca \| Enfermería | Marca de asistencia. |
| `veladas.html` | 285 | Veladas \| Enfermería | Gestión de veladas. |
| `dias_festivos.html` | 253 | Días Festivos \| Enfermería | Gestión de días festivos. |

**Entrega posterior (anecdotario):** el usuario entregó además dos bloques de
código — *ANECDOTARIO FRONTAL* (anverso) y *ANECDOTARIO REVERSO* — que se
combinaron en un solo archivo:

| Archivo | Origen | Función |
|---|---|---|
| `formato_anecdotario.html` | Anverso + Reverso (entregados por el usuario) | Formato imprimible del anecdotario, 2 páginas Carta horizontal. Se añadió el shell de la app, el rellenado dinámico de datos y la descarga PDF. |

---

## 4. Archivos añadidos para que el proyecto sea navegable

Estos archivos **no** estaban entre los entregados pero **sí** eran referenciados
por el código existente (o fueron pedidos expresamente); se incluyen para que la
navegación, la PWA y el módulo anecdotario funcionen:

| Archivo | Origen | Estado |
|---|---|---|
| `manifest.json` | `index.html` (`<link rel="manifest" href="manifest.json">`) | ✅ Funcional (manifest de la PWA) |
| `sw.js` | `index.html` (`navigator.serviceWorker.register('./sw.js')`) | ✅ Funcional (service worker cache-first) |
| `servicio.html` | `menu.html` enlace "Servicio" | ⚠ **PLACEHOLDER** — marco vacío con el mismo estilo. **Reemplázalo por tu versión real.** |
| `categoria.html` | `menu.html` enlace "Categoría" | ⚠ **PLACEHOLDER** — marco vacío con el mismo estilo. **Reemplázalo por tu versión real.** |
| `anecdotario.html` | Pedido por el usuario (ítem "Anecdotario" del menú) | ✅ Cuestionario funcional (Nombre, Matrícula, Categoría, CURP + Delegación/Unidad autollenados de Firebase). Botones *Cancelar* y *Enviar anecdotario*. Al enviar guarda en Firebase (`anecdotario`) y redirige a `formato_anecdotario.html` para descargar el PDF. |

Los dos placeholders ya incluyen el header, el menú lateral inyectado y la
configuración de Firebase, así que al reemplazarlos solo tienes que añadir el
formulario/tabla propios del módulo.

---

## 5. Configuración de Firebase

El proyecto usa **dos** proyectos de Firebase distintos (ya configurados en el código):

### 5.1 Login (`index.html`) — proyecto `loretoapp-2ca14`
```
authDomain:   loretoapp-2ca14.firebaseapp.com
projectId:    loretoapp-2ca14
```
Solo se usa para registrar/actualizar el documento del usuario en la colección
`usuarios` tras un login correcto.

### 5.2 Resto de la app — proyecto `enfermeria-7e72e`
```
authDomain:   enfermeria-7e72e.firebaseapp.com
projectId:    enfermeria-7e72e
```
Colecciones usadas (detectadas en el código):
- `configuracion` → documento `datos_generales` (información institucional y de personal).
- `kardex` → registros del kardex.
- `anecdotario` → registros del anecdotario (doc = matrícula del trabajador).
- `usuarios` → usuarios (también desde el login).

> ⚠ **Seguridad:** las API keys de Firebase están embebidas en el código frontend.
> Esto es normal en apps web (las claves de Firebase web son públicas), pero
> asegúrate de tener **reglas de Firestore** correctas en la consola de Firebase
> para no exponer escrituras públicas.

---

## 6. Autenticación (Google Apps Script)

`index.html` valida usuario/contraseña contra un Google Apps Script desplegado
como web app:

```
POST https://script.google.com/macros/s/AKfycbxRaB2bWj5gpct37Uo_3kM1-utx2vLBlY4ZThug0iVg23NgEmLuS1ijqUROAZ_293RT/exec
Content-Type: text/plain;charset=utf-8
Body: {"usuario": "...", "contrasena": "..."}
```

Respuesta esperada (JSON):
- Éxito: `{ "success": true, "nombre": "...", "privilegio": "..." }`
- Fallo: `{ "success": false, "mensaje": "..." }`

Tras el éxito se guarda en `localStorage`:
- `usuario` → el ID ingresado
- `nombre` → nombre devuelto
- `privilegio` → privilegio devuelto

y se redirige a `inicio.html`.

---

## 7. Cómo ejecutarlo

Como las páginas cargan el menú con `fetch('menu.html')` y registran un
service worker, **no abras los archivos con `file://`** (el navegador bloquea
el fetch local). Sírvelo por HTTP:

**Opción A — Python (rápida, para probar en local):**
```bash
cd proyecto_enfermeria
python3 -m http.server 8080
# Abre http://localhost:8080/index.html
```

**Opción B — Node:**
```bash
cd proyecto_enfermeria
npx serve .
```

**Opción C — Hosting estático:** sube toda la carpeta a Firebase Hosting,
Netlify, GitHub Pages, Vercel, etc. No hace falta build.

---

## 8. Cosas a tener en cuenta / pendientes

1. **`servicio.html` y `categoria.html` son placeholders.** Sustitúyelos por
   las versiones reales cuando las tengas; si no, el menú llevará a una página
   "pendiente" (no rompe nada, pero no hace nada útil todavía).
2. **Logos en `i.ibb.co`:** si esos enlaces caducan, los logos dejarán de verse.
   Considera descargarlos y servirlos localmente (por ejemplo en una carpeta
   `assets/`).
3. **Reglas de Firestore:** revisa que las reglas del proyecto `enfermeria-7e72e`
   permitan lectura/escritura solo a usuarios autenticados o autorizados.
4. **Service worker:** `sw.js` usa `enfermeria-cache-v1`. Si cambias los
   archivos y quieres forzar la actualización en los dispositivos que ya lo
   instalaron, sube el número de versión del cache (`CACHE_NAME`).
5. **`maximum-scale=1.0, user-scalable=no`** está en varias páginas: impide el
   zoom del usuario. Si necesitas accesibilidad, quita ese atributo.

---

## 9. Mapa de navegación

```
index.html (login)
   │  (login OK)
   ▼
inicio.html ──┐
   │          │  (todas las páginas internas cargan menu.html por fetch)
   ▼          │
kardex.html   │
   │          │
   └──► formato_kardex.html
              │
anecdotario.html
   │  (Enviar anecdotario → guarda en Firebase + localStorage)
   ▼
formato_anecdotario.html?auto=1  (anverso + reverso, descarga PDF Carta horizontal)
              │
datos_generales.html (?src=base | ?src=datos)
rol.html
marca.html
dias_festivos.html
veladas.html
servicio.html   (placeholder)
categoria.html  (placeholder)
```

---

## 10. Módulo Anecdotario (detalle)

### 10.1 Flujo

1. El usuario abre **`anecdotario.html`** desde el menú lateral (ítem *Anecdotario*,
   icono `notebook-pen`).
2. El cuestionario **autollenar** Delegación y Unidad de Servicios Médicos desde
   Firebase (`configuracion/datos_generales`). Estos dos campos van deshabilitados.
3. El usuario captura **Nombre, Matrícula, Categoría y CURP**.
   - Si ya existe un `anecdotarioDatos` o `kardexDatos` en `localStorage`, los
     campos del trabajador se precargan para confirmar/editar.
4. Botones (igual que el kardex): **Cancelar** (limpia) y **Enviar anecdotario**.
5. Al enviar: guarda en `localStorage('anecdotarioDatos')` y en Firestore
   (`anecdotario/<matrícula>`) y redirige a
   `formato_anecdotario.html?auto=1`.
6. `formato_anecdotario.html` rellena el formato y **descarga automáticamente**
   el PDF (con botón *Descargar PDF* como respaldo si el navegador bloquea
   la descarga automática).

### 10.2 El formato (`formato_anecdotario.html`)

- **Una sola hoja** con dos páginas: **Anverso** y **Reverso**, cada una a
  1056×816 px (Carta horizontal, 11″×8.5″).
- **Anverso**: encabezado IMSS, título, datos de filiación (Delegación, Unidad,
  Año, Nombre, Matrícula, Categoría, CURP) y tabla de evaluación con 12 meses
  y los conceptos I–X.
- **Reverso**: tabla Mes / Día / Anécdota / Área de Responsabilidad / Firma,
  con celdas diagonales para los 12 meses. El nombre del Jefe de Enfermeras se
  toma de `configuracion.jefe_enfermeras` (con el valor original como respaldo).
  El reverso **no** lleva datos del kardex ni del cuestionario del kardex.

### 10.3 Descarga de PDF idéntica en laptop, tablet y celular

La descarga usa la misma técnica probada de `formato_kardex.html`
(**html2canvas + jsPDF**) con dos mejoras clave:

1. **Ancho fijo de render (1056 px)**: cada hoja se clona en un contenedor
   *off-screen* a 1056 px de ancho antes de renderizarla con `html2canvas`.
   Así el PDF se genera **siempre igual**, sin importar el tamaño de pantalla
   del dispositivo (celular, tablet o laptop).
2. **Dos páginas**: el anverso se pinta en la página 1 del PDF, se añade una
   página nueva (`pdf.addPage()`) y el reverso se pinta en la página 2.
   Resultado: **`jsPDF('l','pt','letter')` → Carta horizontal, 2 páginas**.

Parámetros de render:
- `html2canvas` con `scale: 2` (≈192 DPI, nitidez suficiente para impresión).
- Imagen embebida como **JPEG (q=0.92)** en vez de PNG: el PNG de texto
  anti-alias pesa decenas de MB; JPEG mantiene texto y líneas nítidos y reduce
  el archivo a **≈300 KB** (probado: 2 páginas Carta horizontal, ~311 KB).
- Línea diagonal del reverso: **SVG en línea** (`<line>`) en lugar del
  `background-image: url(data:image/svg+xml,…)` original, porque html2canvas
  renderiza el SVG en línea de forma fiable (verificado).

Alternativa nativa: el CSS `@media print` con `@page { size: letter landscape }`
permite también imprimir a PDF desde el diálogo del navegador (vectorial),
aunque la descarga por JS es la recomendada para móvil.

### 10.4 Parámetros de URL de `formato_anecdotario.html`

Se puede abrir directamente y pasar los datos por URL (todas opcionales):

```
formato_anecdotario.html?nombre=...&matricula=...&categoria=...&curp=...
                       &delegacion=...&unidad=...&ano=...&auto=1
```

Prioridad de origen de datos: **URL → `localStorage('anecdotarioDatos')` →
`localStorage('kardexDatos')` → Firebase `configuracion/datos_generales`**.
Si `auto=1`, la descarga del PDF se dispara automáticamente al cargar.

