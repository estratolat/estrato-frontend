# Plan: Simplificar "Preparar datos" en Inteligencia Electoral

## Objetivo
Que el usuario entienda en 3 pasos claros cómo preparar su campaña para el Consultor IA, sin necesidad de conocer conceptos técnicos como "actor", "sábana" o "vincular histórico".

## Problemas actuales
1. El drawer mezcla 4 pestañas (catálogos, carga, análisis, mapa) con dependencias ocultas.
2. El formulario de "Actores" pide demasiados campos técnicos antes de saber si se subirá Excel o histórico.
3. El histórico se presenta como algo que "hay que vincular", aunque ya esté cargado en el sistema.
4. Análisis y Mapa se sienten como configuración, cuando en realidad son vistas/resultados.

## Propuesta de UX

### Drawer "Preparar datos" como checklist vertical de 3 pasos
Cada paso se despliega como acordeón. Solo se habilita el siguiente cuando el anterior esté listo.

#### Paso 1 — Define tu elección
- Formulario prominente: Nombre (sugerido automáticamente), Año, Cargo.
- Lista compacta de elecciones creadas.
- Guía: "Primero le dices a la IA qué cargo y año vas a contender."

#### Paso 2 — ¿Quién compite?
- Tarjetas de "candidatos / fuerzas" con campos mínimos:
  - Nombre visual.
  - Color.
  - ¿Es coalición? (check que muestra campo de nombre de coalición).
  - Partido (select opcional).
- Alias Excel y tipo de voto se ocultan por defecto; solo aparecen si el usuario elige "Subir sábana oficial" en el paso 3.
- Guía: "Aquí defines a los que buscan votos: tú, tu rival, partidos, coaliciones o independientes."

#### Paso 3 — ¿De dónde vienen los votos?
Tres tarjetas grandes; el usuario elige UNA:

1. **Usar histórico ya cargado**
   - El sistema detecta automáticamente el histórico que coincida con año/cargo/municipio del tenant.
   - Si solo hay uno compatible, aparece pre-seleccionado con botón "Usar este histórico".
   - Estado: LISTO si ya se seleccionó.

2. **Subir sábana oficial**
   - Botón para descargar plantilla.
   - Input de archivo Excel/CSV.
   - Aquí sí se muestran los campos técnicos de actores (alias Excel, tipo de voto) al guardar/editar.

3. **Empezar en blanco**
   - Permite continuar sin datos de votos; la IA usará otras fuentes (votantes, líderes, encuestas, etc.).

### Análisis y Mapa salen del wizard
- En la vista principal aparecen dos botones/cards: "Ver análisis por sección" y "Ver mapa territorial".
- Se habilitan solo cuando el paso 3 tiene datos (sábanas o histórico).
- Al abrir, se cargan las secciones correspondientes sin salir del consultor IA.

## Cambios técnicos

### Backend (`estrato-backend`)
- Archivo: `src/inteligencia-electoral/inteligencia-electoral.service.ts`
  - Refinar `estadoInteligencia` para devolver un `historicoSugerido` que haga match entre:
    - `eleccion.puesto` ↔ `resultadoHistorico.tipo_eleccion` (mapeo: Alcalde→ayuntamiento, Diputaciones Federales→diputado_federal, etc.).
    - `eleccion.anio` ↔ `resultadoHistorico.anio` (preferir año anterior más cercano).
    - Territorio del tenant (municipio/estado) si está disponible.
  - Devolver flag claro: `datos.fuente` = `ninguna` | `historico` | `sabana` | `ambas`.
  - Devolver mensajes de paso más sencillos y orientados al usuario.
- Archivo: `src/inteligencia-electoral/inteligencia-electoral.controller.ts`
  - Nuevo endpoint opcional: `POST /elecciones/:id/vincular-historico` que confirma la selección automática (no requiere cambio en BD porque la vinculación es lógica, pero sirve para telemetría/auditoría y para disparar un análisis masivo inicial).

### Frontend (`estrato-frontend`)
- Archivo principal: `src/app/dashboard/inteligencia-electoral/page.tsx`
  - Reestructurar drawer `mostrarConfigAvanzada` con 3 pasos acordeón.
  - Crear subcomponentes inline (o extraer a helpers) para:
    - `PasoEleccion`.
    - `PasoCompetidores`.
    - `PasoFuenteVotos`.
  - Ocultar alias Excel y tipo_voto en formulario de competidor por defecto.
  - Detectar automáticamente histórico sugerido desde `estadoInteligencia.sugerencias.historicoAutoSeleccion`.
  - Agregar botón "Usar este histórico" que llame al nuevo endpoint y refresque el estado.
  - En vista principal, agregar cards de acceso rápido a Análisis y Mapa (fuera del wizard).
- Archivo: `src/lib/api.ts`
  - Agregar `vincularHistorico(eleccionId, seleccion)`.

### No se modifica
- Modelos de Prisma (la vinculación histórico-elección sigue siendo lógica por parámetros).
- Lógica de consulta IA (solo se mejoran los defaults de selección).

## Flujo de verificación
1. `npx next build` sin errores en frontend.
2. `npm run build` sin errores en backend.
3. Deploy backend en Vercel/Render/VPS según corresponda.
4. Deploy frontend en Vercel producción.
5. Revisar en `https://estrato.lat/dashboard/inteligencia-electoral`:
   - Drawer muestra 3 pasos.
   - Paso 2 accesible incluso con elección seleccionada.
   - Paso 3 detecta histórico y muestra tarjeta "Usar este histórico".
   - Análisis y Mapa son botones en la vista principal.

## Archivos a tocar
- `estrato-frontend/src/app/dashboard/inteligencia-electoral/page.tsx`
- `estrato-frontend/src/lib/api.ts`
- `estrato-backend/src/inteligencia-electoral/inteligencia-electoral.service.ts`
- `estrato-backend/src/inteligencia-electoral/inteligencia-electoral.controller.ts`
- Posiblemente `estrato-backend/src/inteligencia-electoral/dto/*.ts` si el nuevo endpoint requiere DTO.
