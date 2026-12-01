/* WayFar · registro de uso. Código para pegar en Extensiones > Apps Script de la hoja de Google «WayFar registro».
 * - La app (real y demo) envía filas con POST: cualquiera puede escribir, pero solo texto corto y validado.
 * - Para leer hace falta la clave secreta (Configuración del proyecto > Propiedades del script > CLAVE),
 *   la misma que guarda herramientas/registro/clave.txt en el ordenador del desarrollador (nunca en GitHub). */
var HOJA = 'Registro';
var CABECERA = ['fecha', 'entorno', 'nombre', 'evento', 'app', 'dispositivo'];

function hoja_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var h = libro.getSheetByName(HOJA);
  if (!h) { h = libro.insertSheet(HOJA); h.appendRow(CABECERA); h.setFrozenRows(1); }
  return h;
}

function texto_(v, n) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   // que nadie cuele fórmulas en la hoja
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var entorno = d.entorno === 'demo' ? 'demo' : 'real';
    var evento = ['nombre nuevo', 'uso'].indexOf(d.evento) >= 0 ? d.evento : 'uso';
    var bloqueo = LockService.getScriptLock();
    bloqueo.waitLock(5000);
    hoja_().appendRow([new Date(), entorno, texto_(d.nombre, 30), evento, texto_(d.app, 20), texto_(d.dispositivo, 12)]);
    bloqueo.releaseLock();
  } catch (err) { /* fila mal formada: se ignora */ }
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  var clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
  if (!clave || !e.parameter || e.parameter.clave !== clave) return ContentService.createTextOutput('no autorizado');
  var filas = hoja_().getDataRange().getValues().slice(1).map(function (f) {
    return {
      fecha: f[0] instanceof Date ? Utilities.formatDate(f[0], 'Europe/Madrid', 'yyyy-MM-dd HH:mm:ss') : String(f[0]),
      entorno: f[1], nombre: String(f[2]).replace(/^'/, ''), evento: f[3], app: f[4], dispositivo: f[5]
    };
  });
  return ContentService.createTextOutput(JSON.stringify(filas)).setMimeType(ContentService.MimeType.JSON);
}
