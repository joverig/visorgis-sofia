/*! WayFar · © 2026 joverig. Todos los derechos reservados. Prohibida su copia, modificación o reutilización sin autorización escrita. */
/* Iconos de línea de WayFar (24×24, trazo redondeado). Sustituyen a los emojis, que cambian de aspecto en cada móvil.
 *   WayFarIconos.svg('avion', 22)       → icono en el color del texto (currentColor)
 *   WayFarIconos.tiempo(codigoWMO, 30)  → icono del tiempo, con sus propios colores */
(function () {
  const T = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const P = {
    avion: '<path d="M21 4 3 11l6.5 2.5L12 20l3-5.5L21 4z"/><path d="M9.5 13.5 21 4"/>',
    coche: '<path d="M5 17h14v-4.5L17 7H7l-2 5.5z"/><path d="M5 17v2.5M19 17v2.5M5 12.5h14"/><circle cx="8" cy="14.8" r=".6" fill="currentColor"/><circle cx="16" cy="14.8" r=".6" fill="currentColor"/><path d="M10 7V4.5h4V7"/>',
    casa: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>',
    pin: '<path d="M12 21s-7-6.1-7-11.4a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.6" r="2.6"/>',
    euro: '<path d="M17.5 6.6A7 7 0 1 0 17.5 17.4"/><path d="M4 10h9.5M4 14h9.5"/>',
    idea: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    abrigo: '<path d="M9 3h6l5 4-2.5 3.5L16 9.5V21H8V9.5L6.5 10.5 4 7z"/><path d="M12 3v18M9 3l3 4 3-4"/>',
    tiempo: '<circle cx="8.5" cy="8" r="3"/><path d="M8.5 2.5v1M3 8h1M4.6 4.1l.7.7M12.4 4.1l-.7.7"/><path d="M8 20h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8.3 12.6 3.7 3.7 0 0 0 8 20z"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'
  };
  const svg = (n, t) => '<svg viewBox="0 0 24 24" width="' + (t || 22) + '" height="' + (t || 22) + '" aria-hidden="true" ' + T + '>' + (P[n] || '') + '</svg>';

  /* Tiempo: sol dorado, nube gris, nieve y lluvia azules */
  const SOL = '#d4961f', NUBE = '#7d8794', AGUA = '#4f86b3';
  const nube = (dy) => '<path d="M7 ' + (17 + dy) + 'h10a3.6 3.6 0 0 0 .3-7.2A5.2 5.2 0 0 0 7.2 ' + (10.6 + dy) + 'A3.3 3.3 0 0 0 7 ' + (17 + dy) + 'z" fill="#fff" stroke="' + NUBE + '"/>';
  const sol = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fbe7b3" stroke="' + SOL + '"/>' +
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180); return '<path d="M' + (cx + c * (r + 1.8)).toFixed(1) + ' ' + (cy + s * (r + 1.8)).toFixed(1) + 'L' + (cx + c * (r + 3.4)).toFixed(1) + ' ' + (cy + s * (r + 3.4)).toFixed(1) + '" stroke="' + SOL + '"/>'; }).join('');
  const DIB = {
    sol: sol(12, 12, 4.2),
    claros: sol(8.5, 8.5, 3) + nube(2),
    nube: nube(0),
    niebla: nube(-3) + '<path d="M5 18h14M7 21h10" stroke="' + NUBE + '"/>',
    lluvia: nube(-3) + '<path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3" stroke="' + AGUA + '"/>',
    nieve: nube(-3) + '<g fill="' + AGUA + '"><circle cx="8" cy="18.5" r="1.1"/><circle cx="12" cy="20.5" r="1.1"/><circle cx="16" cy="18.5" r="1.1"/></g>',
    tormenta: nube(-3) + '<path d="M12.5 15.5 10 19.5h3.5l-2 3.5" stroke="' + SOL + '"/>'
  };
  const tipo = (c) => c <= 1 ? 'sol' : c <= 2 ? 'claros' : c <= 3 ? 'nube' : c <= 48 ? 'niebla' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'nieve' : c >= 95 ? 'tormenta' : 'lluvia';
  const tiempo = (c, t) => '<svg viewBox="0 0 24 24" width="' + (t || 28) + '" height="' + (t || 28) + '" aria-hidden="true" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + DIB[tipo(c)] + '</svg>';

  window.WayFarIconos = { svg, tiempo, nombres: Object.keys(P) };
})();
