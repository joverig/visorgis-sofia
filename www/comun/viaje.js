/*! WayFar · © 2026 joverig. Todos los derechos reservados. Prohibida su copia, modificación o reutilización sin autorización escrita. */
/* Configuración del viaje: TODO lo que distingue la app real de la demo atemporal está aquí.
 * La rama `demo` tiene su propia versión de este archivo y git no la mezcla con la de `main`
 * (ver .gitattributes de la rama demo). El código de diseño es el mismo en las dos ramas. */
window.VIAJE = {
  demo: false,
  prefijo: '',                         // prefijo de las claves de almacenamiento del navegador
  nombreFijo: null,                    // texto fijo del saludo; null = se pregunta el nombre
  saludo: 'Hola, ',
  salida: '2026-12-04T15:50:00Z',      // despegue de la ida (UTC): FR6410, 16:50 en Madrid
  salidaRelativaHoras: null,           // demo: horas que faltan para despegar al abrir la página
  diaInicialHoy: true,                 // el itinerario abre en el día de hoy si cae en el viaje
  sufijoDia: ' de diciembre',          // «Sábado 5» + « de diciembre»
  personas: 7,                         // para el total del grupo en Gastos (null = no se muestra)
  tiempo: { inicio: '2026-12-04', fin: '2026-12-08', fijo: null },   // fijo: previsión de ejemplo
  registro: 'https://script.google.com/macros/s/AKfycbyLLrlcPudFnKTtUbtzpXds8oCTJ-65Ldrc2ATxFBOWwyOhfVZMGGgy4X8qqniFzQJtRA/exec',   // dirección /exec de la hoja de registro de uso (null = no se envía nada)
  aterriza: null,                      // sustituye datos de Aterrizamos (casa, vuelos)
  textos: {}                           // [data-viaje="clave"] → HTML alternativo
};
(function () {
  const V = window.VIAJE;
  const despegue = V.salidaRelativaHoras != null ? Date.now() + V.salidaRelativaHoras * 3600e3 : Date.parse(V.salida);
  V.clave = (k) => (V.prefijo || '') + k;
  V.despegue = () => despegue;
  const aplicar = () => {
    const t = V.textos || {};
    document.querySelectorAll('[data-viaje]').forEach((e) => { const k = e.getAttribute('data-viaje'); if (t[k] != null) e.innerHTML = t[k]; });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar); else aplicar();
})();
