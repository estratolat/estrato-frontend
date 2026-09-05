'use client';

import { TileLayer } from 'react-leaflet';

// Capas base compartidas por TODOS los mapas de ESTRATO.
//
// Historial de proveedores:
// - CARTO (basemaps.cartocdn.com/light_all): usado hasta 2026-08-25, cuando
//   CARTO empezó a exigir API key y los tiles salieron con marca "API KEY
//   REQUIRED" en rojo. Reemplazado por ESRI.
// - ESRI World Light Gray Canvas: sin API key ni registro, estilo claro
//   similar al de CARTO. Se compone de dos capas: base + etiquetas.
//
// Si en el futuro hay que cambiar de proveedor o agregar una key,
// este es el ÚNICO archivo que hay que tocar.

// ESRI llega nativamente hasta zoom 16; con maxNativeZoom Leaflet reescala
// el último nivel disponible en lugar de mostrar huecos grises.
const MAX_NATIVE_ZOOM = 16;

export default function BaseTiles() {
  return (
    <>
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        attribution='Tiles &copy; Esri, HERE, Garmin, USGS, NGA &mdash; © OpenStreetMap contributors'
        maxZoom={19}
        maxNativeZoom={MAX_NATIVE_ZOOM}
      />
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
        attribution=""
        maxZoom={19}
        maxNativeZoom={MAX_NATIVE_ZOOM}
      />
    </>
  );
}