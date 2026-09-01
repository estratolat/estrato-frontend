# Plan: Wizard "Preparar datos" conectado a datos reales + simulador de alianzas

## Problema que resolvemos

- El wizard muestra **PEND** aunque ya haya partidos, elección, actores, histórico o mapa cargados.
- El paso 2 se llama "Cargar sábanas", pero muchos proyectos ya tienen **Histórico Electoral** cargado y no usan sábanas de casillas.
- No hay una manera clara de simular escenarios de alianzas.
- El histórico no se vincula automáticamente cuando ya existe.
- Los textos explicativos aún no son suficientes para que el usuario entienda qué hace cada paso.

## Objetivo

Hacer que el wizard refleje el **estado real** de cada campaña y permita simular alianzas, funcionando para cualquier tenant/elección con sus datos independientes.

## Cambios en backend

### 1. Enriquecer `estadoInteligencia` (`/src/inteligencia-electoral/inteligencia-electoral.service.ts`)

Actualmente devuelve:

```ts
{
  eleccion: {...},
  datos: { sábanas, históricos, secciones, votantes, ... },
  fuentes_con_datos: {...},
  historicos_disponibles: [...],
  sugerencias: {...}
}
```

Agregar un nuevo campo `pasos` con el estado de cada paso del wizard:

```ts
pasos: {
  catalogos: { listo: boolean; mensaje: string };
  datos:     { listo: boolean; mensaje: string; fuente?: 'sábanas' | 'histórico' | 'ambas' | null };
  analisis:  { listo: boolean; mensaje: string };
  mapa:      { listo: boolean; mensaje: string };
}
```

Reglas para marcar cada paso como listo:

- **Catálogos**: `partidos.length > 0 && elecciones.length > 0 && actores.length > 0`.
- **Datos**: `sábanas > 0 || históricosDisponibles.length > 0`.
  - `fuente = 'sábanas'` si solo hay sábanas.
  - `fuente = 'histórico'` si solo hay histórico.
  - `fuente = 'ambas'` si hay ambas.
- **Análisis**: `secciones > 0 || seccionesDesdeHistoricoPosibles === true`.
  - Se considera posible si hay datos (sábanas o histórico) y no se ha calculado aún.
- **Mapa**: si existe al menos una capa/capa territorial para esa elección o para el municipio del histórico.
  - Revisar contra el módulo de mapa territorial o capas geográficas existentes.

### 2. Agregar indicador de histórico usable

Incluir en `sugerencias` una bandera clara:

```ts
sugerencias: {
  historicoAutoSeleccion: { anio, tipo_historico, tipo_eleccion, estado_id, municipio_id } | null;
  requiereVincularHistorico: boolean; // true si hay histórico disponible pero no está vinculado a la elección
}
```

Esto permite que el frontend pre-seleccione el histórico sin que el usuario tenga que buscarlo.

### 3. Nuevo endpoint: simular alianzas (opcional, puede ser frontend-only)

Decisión: por simplicidad y para no tocar la BD, el simulador de alianzas se hará **100% en el frontend** usando el prompt de `consultarIA` existente.

El frontend enviará una pregunta tipo:

> "Simula un escenario en el que los partidos [PAN, PRI, PRD] van en alianza contra [MORENA, PT, PVEM]. ¿Quién ganaría en cada sección y cuál sería el margen?"

No requiere cambios de backend.

## Cambios en frontend

### Archivo: `src/app/dashboard/inteligencia-electoral/page.tsx`

#### A. Actualizar el header de los pasos del wizard

Cambiar nombres y descripciones:

| Paso actual | Nuevo nombre | Nueva descripción |
|-------------|--------------|-------------------|
| Catálogos | **Define tu elección** | Partidos, cargo/año y actores/coaliciones |
| Cargar sábanas | **Cargar resultados** | Sábanas de casilla o histórico electoral |
| Análisis | **Analizar secciones** | Revisa secciones y simula alianzas |
| Mapa | **Ver mapa** | Visualización territorial por ganador |

Renderizar el estado usando el campo `pasos` del backend (fallback a lógica local si no llega).

Mostrar:

- Si `listo === true`: badge verde `✓ LISTO` + mini mensaje (ej. "2 sábanas cargadas", "Histórico 2021 vinculado").
- Si `listo === false`: badge ámbar `PEND` + acción sugerida (ej. "Crea al menos un partido y un actor").

#### B. Mejorar textos explicativos por paso

Cada paso debe tener una caja con:

1. **Título claro**: "¿Para qué sirve este paso?"
2. **Explicación en 2-3 oraciones** de por qué se necesita.
3. **Indicador de estado actual**.
4. **Botón de acción principal** si falta algo.

Ejemplo para **Cargar resultados**:

> **¿Para qué sirve este paso?**
> Aquí le dices a la IA de dónde sacar los votos. Puedes subir una sábana oficial por casilla o importar un histórico electoral que ya tengas cargado. La IA con eso calcula el ganador por sección y puede proyectar escenarios.
>
> **Estado actual**: Histórico 2021 detectado ✅
> **Acción**: Revisar análisis por sección.

#### C. Auto-vincular histórico

Al cargar una elección:

1. Si `sugerencias.historicoAutoSeleccion` existe y el usuario no tiene otro histórico seleccionado en `localStorage`, establecer `historicoSeleccion` automáticamente.
2. Mostrar un chip: "Histórico vinculado automáticamente: 2021".
3. Permitir al usuario cambiarlo manualmente si quiere.

#### D. Simulador de alianzas en el paso "Analizar secciones"

Agregar una nueva tarjeta dentro del paso **Análisis**:

**Título**: "Simulador de alianzas"
**Funcionamiento**:

1. Lista todos los partidos/actores de la elección actual con un checkbox cada uno.
2. El usuario puede crear **bloques** (grupos) arrastrando o con un select de "Bloque A", "Bloque B", etc.
3. Botón **"Preguntar a la IA cómo quedaría"**.
4. Al dar clic, se arma automáticamente una pregunta para `consultarIA` usando el contexto actual:

> "Simula un escenario electoral donde [Bloque A: PAN, PRI, PRD] compiten juntos contra [Bloque B: MORENA, PT, PVEM]. Calcula el resultado por sección, el ganador general y las secciones que cambiarían de color. Usa el histórico / sábanas cargadas."

El resultado se muestra en el panel de respuesta de IA y se guarda en el historial.

#### E. Botones de acción rápida en cada paso

En cada paso del wizard, según el estado, mostrar el botón principal:

- **Define tu elección**:
  - Si no hay partidos: "Agregar primer partido".
  - Si no hay elección: "Crear elección".
  - Si no hay actores: "Agregar actor / coalición".
  - Si todo listo: "Ir a cargar resultados".
- **Cargar resultados**:
  - Si no hay datos: "Descargar plantilla de sábana" / "Importar histórico disponible".
  - Si hay datos: "Revisar análisis por sección".
- **Analizar secciones**:
  - Si no hay secciones: "Calcular análisis desde sábanas/histórico".
  - Si hay secciones: "Abrir simulador de alianzas".
- **Ver mapa**:
  - Si no hay mapa: "Ir al Mapa Territorial a subir capa".
  - Si hay mapa: "Ver mapa por ganador".

## Flujo para cada tipo de proyecto

### Proyecto con sábanas de casillas (caso clásico)

1. Define tu elección → LISTO.
2. Cargar resultados → LISTO (sábanas cargadas).
3. Analizar secciones → LISTO (secciones calculadas desde sábanas).
4. Ver mapa → LISTO/PEND según si subieron capa.

### Proyecto con Histórico Electoral (ej. Yazmin / Dolores Hidalgo)

1. Define tu elección → LISTO.
2. Cargar resultados → LISTO (histórico vinculado automáticamente).
3. Analizar secciones → LISTO (secciones cargadas desde histórico).
4. Ver mapa → LISTO/PEND según capa.

### Proyecto nuevo / vacío

1. Define tu elección → PEND → muestra formularios.
2. Cargar resultados → PEND → muestra opciones sábana/histórico.
3. Analizar secciones → PEND → mensaje: primero carga resultados.
4. Ver mapa → PEND → mensaje: primero carga resultados y análisis.

## Archivos a modificar

1. `/Users/gaboibarra/dev/estrato-backend/src/inteligencia-electoral/inteligencia-electoral.service.ts`
   - Enriquecer `estadoInteligencia` con campo `pasos`.
2. `/Users/gaboibarra/dev/estrato-backend/src/inteligencia-electoral/inteligencia-electoral.controller.ts`
   - Confirmar que el endpoint `GET /elecciones/:id/estado` devuelve la nueva estructura.
3. `/Users/gaboibarra/dev/estrato-frontend/src/app/dashboard/inteligencia-electoral/page.tsx`
   - Actualizar wizard: nombres, descripciones, estados, textos explicativos.
   - Agregar auto-vinculación de histórico.
   - Agregar simulador de alianzas.
   - Agregar botones de acción rápida por paso.
4. `/Users/gaboibarra/dev/estrato-frontend/src/lib/api.ts`
   - No requiere cambios, salvo que se agregue endpoint; el simulador usará `consultarIA`.

## Validación

- `npx next build` local debe pasar sin errores de tipo ni JSX.
- Backend compilar (`npm run build` o `npx tsc --noEmit`).
- Deployar a Vercel.
- Verificar con una elección vacía: todos los pasos deben decir PEND con acciones claras.
- Verificar con elección con histórico: pasos deben marcar LISTO y el histórico debe aparecer pre-seleccionado en el Consultor IA.
- Verificar simulador de alianzas: crear dos bloques, preguntar a la IA, recibir respuesta.

## Nota de independencia por proyecto

Todo se calcula por `tenant_id` y `eleccion_id`:

- `partidos`, `elecciones`, `actores` filtran por tenant.
- `resultadoCasilla`, `seccionAnalisisProyeccion` filtran por tenant y elección.
- Históricos disponibles se obtienen por tenant.
- Mapa/GeoJSON se busca por elección.

Por tanto, cada proyecto/campaña verá sus propios checks, sus propios datos y sus propias sugerencias.
