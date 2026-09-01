# Plan: Simplificación final del módulo Inteligencia Electoral

## Problema observado

El rediseño anterior no resolvió la confusión del usuario:

1. Aún se ven tabs viejos (Catálogos / Cargar / Análisis / Consultor IA) en producción → posible caché de Vercel o deploy no reflejado.
2. El usuario no entiende qué hace cada sección:
   - ¿Para qué sirve “Cargar”?
   - ¿Qué es el catálogo?
   - ¿Cuál es el orden de pasos?
3. Falta texto guía en cada paso.

## Objetivo

Convertir Inteligencia Electoral en un flujo lineal, guiado, donde:

- La vista principal sea **Consultor IA**.
- Todo lo de administración de datos quede detrás de un único botón **“Preparar datos”**.
- Cada pantalla tenga una explicación de qué se hace y por qué.
- El sistema indique visualmente qué pasos ya están listos y cuáles faltan.

## Approach propuesto: Wizard flexible con progreso

No forzamos al usuario a completar pasos en orden estricto, pero le mostramos:

1. **Barra de progreso / checklist** dentro del panel de preparación.
2. **Cada paso con encabezado explicativo** (título + descripción + estado).
3. **Vista principal del consultor** con tarjeta de “preparación de datos” que resume qué falta.

## Cambios concretos

### 1. Header superior

- Eliminar botón redundante “Consultor IA” (ya es la vista por defecto).
- Dejar solo:
  - Selector de elección.
  - Botón **“Preparar datos”** (icono de caja de herramientas o engrane) que abre el drawer de configuración.
  - Botón pequeño de ayuda / tooltip (opcional v1).

### 2. Vista principal del Consultor IA

#### A. Sin elección seleccionada

Mostrar un empty state grande:

- Título: “Bienvenido al Consultor IA de Campaña”.
- Subtítulo: “Para empezar, crea o selecciona una elección. Luego configura los datos que la IA usará para asesorarte.”
- Pasos visuales numerados:
  1. Crear elección y actores.
  2. Cargar sábanas de resultados (opcional).
  3. Seleccionar histórico electoral (opcional).
  4. Preguntar a la IA.
- CTA principal: **“Preparar mi primera elección”** (abre drawer en paso Catálogos).

#### B. Con elección seleccionada

- Tarjeta **“Datos listos para consultar”**:
  - Chips de datos detectados (sábanas, histórico, votantes, líderes, etc.).
  - Badges de sugerencias (actor principal, rival, histórico, territorio).
  - Botón “Preparar más datos” que abre el drawer.
- Instrucción clara: “Escribe tu pregunta o elige una sugerida. La IA usará los datos activos.”
- Formulario de consulta con tooltips breves.

### 3. Drawer “Preparar datos”

- Encabezado: “Preparar datos de campaña” + subtítulo explicativo.
- Navegación tipo wizard lateral (4 pasos numerados):
  1. **Catálogos** — partidos, elecciones, actores.
  2. **Cargar sábanas** — resultados por casilla.
  3. **Análisis** — revisar secciones y ganadores.
  4. **Mapa** — visualización territorial.
- Cada paso muestra:
  - Título.
  - Descripción corta (qué se hace aquí y por qué sirve).
  - Indicador de estado (pendiente / completo / parcial).
  - Contenido del paso.

### 4. Instrucciones por paso

#### Catálogos

- “Aquí defines quiénes compiten:
  - **Partidos**: siglas y color.
  - **Elección**: cargo y año (ej. Alcalde 2027).
  - **Actores / Coaliciones**: candidato o alianza que busca votos.
  La IA usa esto para saber de quién hablas.”

#### Cargar

- “La **sábana** es el archivo Excel con los resultados oficiales por casilla.
  Con ella la IA calcula ganador por sección, votos nulos, participación, etc.”
- Botón grande: “Descargar plantilla de ejemplo”.
- Lista de columnas esperadas (con tooltip).

#### Análisis

- “Revisa el resumen por sección. Puedes analizar una sección específica con IA para entender riesgo y oportunidad.”

#### Mapa

- “Visualiza las secciones coloreadas por ganador. Requiere que hayas cargado sábanas o histórico.”

### 5. Lógica de progreso (frontend)

Calcular localmente estado de cada paso:

- `catalogosCompleto`: partidos.length > 0 && elecciones.length > 0 && actores.length > 0.
- `cargaCompleta`: sábanasCount > 0.
- `analisisCompleto`: sábanasCount > 0 || seccionesDesdeHistorico.length > 0.
- `mapaCompleto`: geojsonMapa exists.

Mostrar badges: “Pendiente” / “Listo”.

### 6. Backend

- No requiere cambios mayores; el endpoint `/estado` ya devuelve datos y sugerencias.
- Posible mejora futura: endpoint `/pasos-pendientes` que resuma directamente qué falta.

## Archivos a modificar

1. `src/app/dashboard/inteligencia-electoral/page.tsx`
   - Rediseñar header.
   - Reemplazar vista principal por empty state + panel de datos.
   - Reorganizar drawer como wizard con encabezados explicativos.
   - Agregar textos guía en cada paso.
2. Posiblemente ajustar `globals.css` si se agregan clases auxiliares (opcional).

## Validación

- `npx next build` debe pasar.
- El header no debe mostrar tabs viejos.
- Al abrir el drawer debe verse el wizard de 4 pasos con descripciones.
- Al no tener elección debe verse el empty state con pasos.

## Nota sobre deploy

Antes de rediseñar, se recomienda al usuario hacer un hard refresh (Ctrl+F5 / Cmd+Shift+R) o abrir en ventana de incógnito para confirmar si el deploy actual ya refleja el rediseño anterior. Si aún aparecen tabs viejos, revisar el dashboard de Vercel para descartar un deploy fallido o caché de ruta.
