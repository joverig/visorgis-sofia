/*! WayFar · © 2026 joverig. Todos los derechos reservados. */
/* Registro de uso: anota en la hoja del desarrollador quién abre la web y cada app (una vez por app y sesión)
 * y cuándo alguien escribe su nombre. Sin dirección en VIAJE.registro no envía nada. */
(function () {
  var V = window.VIAJE || {};
  var clave = V.clave || function (k) { return k; };
  var leer = function (alm, k) { try { return alm.getItem(clave(k)); } catch (e) { return null; } };
  var poner = function (alm, k, v) { try { alm.setItem(clave(k), v); } catch (e) { /* sin almacenamiento */ } };
  var APPS = ['itinerario', 'explora', 'comer', 'en-el-tiempo', 'aterrizando'];
  var partes = location.pathname.split('/');
  var app = 'portal';
  APPS.forEach(function (a) { if (partes.indexOf(a) >= 0) app = a; });

  function dispositivo() {
    var d = leer(localStorage, 'wayfar-dispositivo');
    if (!d) { d = Math.random().toString(16).slice(2, 8); poner(localStorage, 'wayfar-dispositivo', d); }
    return d;
  }
  function enviar(evento, nombre) {
    if (!V.registro) return;
    var datos = { entorno: V.demo ? 'demo' : 'real', nombre: nombre || leer(localStorage, 'wayfar-nombre') || '', evento: evento, app: app, dispositivo: dispositivo() };
    try {
      fetch(V.registro, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(datos) });
    } catch (e) { /* sin conexión: no pasa nada */ }
  }
  window.WayFarRegistro = { enviar: enviar };

  // Uso: una vez por app y sesión, y solo si ya sabemos el nombre (la primera vez lo anota «nombre nuevo»)
  if (leer(localStorage, 'wayfar-nombre') && !leer(sessionStorage, 'wayfar-uso-' + app)) {
    poner(sessionStorage, 'wayfar-uso-' + app, '1');
    enviar('uso');
  }
})();
