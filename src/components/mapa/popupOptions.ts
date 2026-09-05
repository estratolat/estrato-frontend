// Opciones comunes para todos los popups de los mapas de ESTRATO.
//
// Problema que resuelven: sin límite de altura, un popup con contenido largo
// (casillas, tablas del histórico electoral, referencias) puede medir más que
// el contenedor del mapa; Leaflet lo recorta en el borde y el botón de cerrar
// queda fuera del área visible.
//
// - maxHeight: la ventana nunca mide más que eso; el contenido hace scroll
//   interno y el botón de cerrar siempre queda visible
// - autoPanPadding: margen extra al reencuadrar el mapa cuando se abre un
//   popup cerca del borde

import type { PopupOptions } from 'leaflet';

export const POPUP_OPCIONES: PopupOptions = {
  maxWidth: 320,
  maxHeight: 300,
  autoPan: true,
  autoPanPadding: [24, 24],
};