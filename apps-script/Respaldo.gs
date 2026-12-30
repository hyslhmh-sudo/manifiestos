/**
 * SISTEMA HyS · COPIA SEMANAL DE LAS PLANILLAS (24/12/2026, pedido de Belén)
 * Todos los domingos a las 23 h guarda una copia en Excel (.xlsx) de cada planilla del sistema en
 *   Drive › SISTEMA HyS › COPIAS DE LAS PLANILLAS › aaaa-mm-dd
 * Se copian las planillas de BASE COMÚN › LIBROS (TIPO «Libro»), las que usa «Datos · editar todo» y las de RESP.EXTRA. Para sumar una: una fila en LIBROS con su ID.
 * Es Excel y no una copia de Google para no duplicar los programas ni los formularios pegados a cada planilla. No copia fotos ni PDF.
 * Quedan las últimas 8 semanas y la primera copia de cada mes durante un año. Lo más viejo va a la papelera de Drive (30 días más).
 * El resultado queda en BASE COMÚN › RESPALDOS: una fila por copia, con lo que no se pudo copiar.
 * RECUPERAR: abrir la carpeta de la fecha, abrir el .xlsx con Hojas de cálculo y copiar las filas que faltan a la planilla original.
 *   No reemplazar la planilla original por la copia: las aplicaciones usan la original.
 * A mano: respaldarAhora(). Activar: instalarRespaldo(). Comprobar que se puede recuperar (solo lee): probarRespaldo().
 * No envía correos.
 */
const RESP = {
  CARPETA: 'COPIAS DE LAS PLANILLAS', HOJA: 'RESPALDOS', PROP: 'RESPALDO_CARPETA', SIGUE: 'RESPALDO_SIGUE',
  H: ['FECHA', 'ESTADO', 'COPIADAS', 'TOTAL', 'NO_SE_PUDIERON_COPIAR', 'CARPETA', 'TERMINADO'],
  SEMANAS: 8, MESES: 12, TANDA_MS: 210000, MIME: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  EXTRA: [
    ['1Bd4K-7mfSEiZTRIHrH02GXqr_WdzuEXr7Yh2BZQddIM', 'Agua · Tablero de análisis de laboratorio'],
    ['1vYUS1gUbde9UFePLNbhJpZhzAdL8daAUMt6uQXn5ZzU', 'Desvíos de residuos del HSST'],
    ['17EGhqhTp9zezWyEre2jxrx4qC1naYQqs_u7UymSybd0', 'Relevamiento de edificios'],
    ['16Zz9U_2kzfr1wBF1sf-5pSrgcz831_Ma16cpA_po4HQ', 'Carga de fuego'],
    ['1TDJI7SvA3brLob9Vep_gUoZZCWnye0-E2tzIwa7rtUI', 'Ergonomía'],
    ['1rco4msCJ4lXGTD1HZua-KQFPmAoivSxWjRRIiQGZrhk', 'Índice de Seguridad Hospitalaria'],
    ['1_GPvgh0zfiZsCkv-ds5n8N0ZGV_t788fa6HYb36TVKw', 'Datos de la herramienta de planos']
  ]
};

// Una sola vez desde el editor: deja la copia de los domingos y hace la primera
function instalarRespaldo() { soloInterno_(arguments);
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'respaldarPlanillas').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('respaldarPlanillas').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(23).inTimezone(TZ).create();
  return respaldarAhora_();
}
function respaldarPlanillas() { soloInterno_(arguments); return respaldarAhora_(); }
function respaldarAhora() { soloInterno_(arguments); return respaldarAhora_.apply(null, arguments); }
function respaldarAhora_() {
  const fecha = fISO_(new Date()), libros = respLibros_();
  const e = { fecha: fecha, carpeta: respSub_(respRaiz_(), fecha).getId(), i: 0, ok: 0, mal: libros.mal, libros: libros.L };
  respGuardar_(e); respFila_(e, 'En curso');
  return respTanda_();
}
function respaldarSigue() { soloInterno_(arguments); return respTanda_(); }

// Copia de a tandas. La continuación queda programada antes de empezar: si Google corta la ejecución, sigue sola.
function respTanda_() {
  const t0 = Date.now(), e = respLeer_(); if (!e) { respBorrarSigue_(); return 'No hay ninguna copia en curso.'; }
  respBorrarSigue_(); ScriptApp.newTrigger('respaldarSigue').timeBased().after(8 * 60 * 1000).create();
  // si una misma planilla corta la ejecución tres veces, se anota y se sigue con la próxima
  e.rep = e.desde === e.i ? (e.rep || 0) + 1 : 0; e.desde = e.i;
  if (e.rep >= 3 && e.i < e.libros.length) { e.mal.push(e.libros[e.i][1] + ' (tarda demasiado)'); e.i++; e.rep = 0; e.desde = e.i; }
  respGuardar_(e);
  const carpeta = DriveApp.getFolderById(e.carpeta), ya = {};
  const it = carpeta.getFiles(); while (it.hasNext()) ya[it.next().getName()] = 1;
  while (e.i < e.libros.length) {
    if (Date.now() - t0 > RESP.TANDA_MS) { respGuardar_(e); respBorrarSigue_(); ScriptApp.newTrigger('respaldarSigue').timeBased().after(60 * 1000).create(); return 'Copiadas ' + e.ok + ' de ' + e.libros.length + '; sigue sola en un minuto.'; }
    const b = e.libros[e.i], nombre = respNombre_(b);
    if (ya[nombre]) e.ok++;
    else try { carpeta.createFile(respXlsx_(b[0]).setName(nombre)); e.ok++; } catch (x) { e.mal.push(b[1] + ' (' + String(x.message || x).slice(0, 80) + ')'); }
    e.i++; respGuardar_(e);
  }
  respBorrarSigue_(); PropertiesService.getScriptProperties().deleteProperty(RESP.SIGUE);
  respFila_(e, e.mal.length ? 'Incompleta' : 'Completa');
  if (!e.mal.length) respLimpiar_();   // solo se retiran copias viejas cuando la nueva salió completa
  const t = 'Copia del ' + e.fecha + ': ' + e.ok + ' de ' + (e.libros.length + e.mal.filter(m => /no se pudo abrir/.test(m)).length) + (e.mal.length ? '. Faltaron: ' + e.mal.join('; ') : '.');
  Logger.log(t); return t;
}

function respXlsx_(id) {
  const url = 'https://docs.google.com/spreadsheets/d/' + id + '/export?format=xlsx', op = { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
  let cod = 0;
  for (let k = 0; k < 3; k++) {
    if (k) Utilities.sleep(5000 * k);
    const r = UrlFetchApp.fetch(url, op); cod = r.getResponseCode();
    if (cod !== 200) continue;
    const b = r.getBlob(), c = b.getBytes();
    if (c.length > 1000 && c[0] === 80 && c[1] === 75) return b.setContentType(RESP.MIME);   // un .xlsx empieza con «PK»; si no, Google devolvió una página de error
    cod = 'archivo no válido';
  }
  throw new Error('no se pudo descargar: ' + cod);
}

// Planillas a copiar, sin repetir. Lo que figura en LIBROS y no se puede abrir se anota: no se saltea en silencio.
function respLibros_() {
  const L = [], mal = [], visto = {};
  const add = (id, nombre) => { id = String(id || '').trim(); if (!id || visto[id]) return; visto[id] = 1;
    try { const f = DriveApp.getFileById(id); if (f.isTrashed()) throw new Error('papelera'); if (f.getMimeType() === MimeType.GOOGLE_SHEETS) L.push([id, String(nombre || f.getName()).slice(0, 70)]); }
    catch (x) { mal.push((nombre || id) + ' (no se pudo abrir)'); } };
  const sh = pBC_().getSheetByName(LIB.HOJA); if (sh) libLeer_(sh, LIB.H).filter(o => o.TIPO === 'Libro').forEach(o => add(o.ID, o.NOMBRE));
  (datLibros_(true).libros || []).forEach(b => add(b.id, b.nombre));
  RESP.EXTRA.forEach(x => add(x[0], x[1]));
  return { L: L, mal: mal };
}
function respNombre_(b) { return b[1].replace(/[\\\/:*?"<>|]/g, '-') + ' · ' + b[0].slice(0, 6) + '.xlsx'; }

function respRaiz_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty(RESP.PROP);
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (x) {}
  const f = DriveApp.getFolderById(LIB.SISTEMA_HYS).createFolder(RESP.CARPETA); P.setProperty(RESP.PROP, f.getId()); return f;
}
function respSub_(raiz, nombre) { const it = raiz.getFoldersByName(nombre); while (it.hasNext()) { const f = it.next(); if (!f.isTrashed()) return f; } return raiz.createFolder(nombre); }

// El avance se guarda en un archivo de la carpeta (una propiedad del script admite solo 9 KB)
function respGuardar_(e) {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty(RESP.SIGUE), t = JSON.stringify(e);
  if (id) try { DriveApp.getFileById(id).setContent(t); return; } catch (x) {}
  P.setProperty(RESP.SIGUE, respRaiz_().createFile('avance de la copia (no borrar).json', t, 'application/json').getId());
}
function respLeer_() {
  const id = PropertiesService.getScriptProperties().getProperty(RESP.SIGUE); if (!id) return null;
  try { return JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString()); } catch (x) { return null; }
}
function respBorrarSigue_() { ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'respaldarSigue').forEach(t => ScriptApp.deleteTrigger(t)); }

function respFila_(e, estado) {
  const bc = pBC_(); let sh = bc.getSheetByName(RESP.HOJA);
  if (!sh) { sh = bc.insertSheet(RESP.HOJA); encabezar_(sh, 'Copias de las planillas', 'Una fila por copia semanal. La escribe el sistema (Respaldo.gs). ESTADO: Completa, Incompleta (mirar NO_SE_PUDIERON_COPIAR) o En curso.', RESP.H); }
  const f = pTabla_(sh, RESP.H.length).find(r => respDia_(r.v[0]) === e.fecha), fila = f ? f.fila : Math.max(sh.getLastRow(), 5) + 1;
  sh.getRange(fila, 1, 1, RESP.H.length).setValues([[e.fecha, estado, e.ok, e.ok + e.mal.length + Math.max(0, e.libros.length - e.i), e.mal.join('; '), 'https://drive.google.com/drive/folders/' + e.carpeta,
    estado === 'En curso' ? '' : Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm')]]);
}
function respDia_(v) { return v instanceof Date ? fISO_(v) : String(v).trim(); }

// Qué fechas se conservan: las últimas RESP.SEMANAS y la primera de cada mes de los últimos RESP.MESES meses
function respConservar_(fechas) {
  const F = fechas.slice().sort().reverse(), ok = {}, mes = {};
  F.slice(0, RESP.SEMANAS).forEach(f => ok[f] = 1);
  F.forEach(f => mes[f.slice(0, 7)] = f);   // de la más nueva a la más vieja: queda la primera del mes
  Object.keys(mes).sort().reverse().slice(0, RESP.MESES).forEach(m => ok[mes[m]] = 1);
  return ok;
}
function respLimpiar_() {
  const C = {}, it = respRaiz_().getFolders();
  while (it.hasNext()) { const f = it.next(), n = f.getName(); if (/^\d{4}-\d{2}-\d{2}$/.test(n) && !f.isTrashed()) C[n] = f; }
  const ok = respConservar_(Object.keys(C));
  Object.keys(C).filter(n => !ok[n]).forEach(n => C[n].setTrashed(true));
}

// Prueba de recuperación: abre las copias más nuevas como planilla de Google, las compara hoja por hoja con la original y borra lo que abrió.
// La copia abierta se pone en la zona horaria de la original: si no, todas las fechas parecen distintas aunque se vean iguales.
// Separa las celdas cargadas a mano de las que se calculan con fórmula (pueden cambiar solas). También puede haber cambios hechos después de la copia: conviene correrla enseguida.
function probarRespaldo() { soloInterno_(arguments);
  const ids = [pBC_().getId(), PropertiesService.getScriptProperties().getProperty('BASE_TRABAJADORES_ID'), CFG.GENERAL, '1Bd4K-7mfSEiZTRIHrH02GXqr_WdzuEXr7Yh2BZQddIM', '1Cg8884XTihxQYRc7CE1JPqngTquMpNr5uqQPot4uhGI', '10lyFIV8UDQGGiNu3DegHiyxqR5xinSgn82XFmO5VWw0'];
  const F = [], it = respRaiz_().getFolders(); while (it.hasNext()) { const f = it.next(); if (/^\d{4}-\d{2}-\d{2}$/.test(f.getName()) && !f.isTrashed()) F.push(f); }
  if (!F.length) return 'Todavía no hay copias.';
  const carp = F.sort((a, b) => a.getName() < b.getName() ? 1 : -1)[0], A = {}, ia = carp.getFiles(); while (ia.hasNext()) { const f = ia.next(); A[(f.getName().match(/· (.{6})\.xlsx$/) || [])[1]] = f; }
  const t0 = Date.now(), out = ids.map(id => {
    const a = A[String(id).slice(0, 6)]; if (!a) return id + ': SIN COPIA'; if (Date.now() - t0 > 270000) return a.getName() + ': sin probar (falta de tiempo)';
    let tmp = '';
    try {
      const r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + a.getId() + '/copy', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, payload: JSON.stringify({ name: 'PRUEBA DE COPIA (se borra sola)', mimeType: MimeType.GOOGLE_SHEETS }) });
      if (r.getResponseCode() !== 200) return a.getName() + ': NO SE PUDO ABRIR (' + r.getResponseCode() + ')';
      tmp = JSON.parse(r.getContentText()).id;
      const O = SpreadsheetApp.openById(id), C = SpreadsheetApp.openById(tmp); let hojas = 0, celdas = 0; const dif = [];
      C.setSpreadsheetTimeZone(O.getSpreadsheetTimeZone()); SpreadsheetApp.flush();
      O.getSheets().forEach(s => {
        if (s.getName() === RESP.HOJA) return;   // cambia durante la misma copia
        const c = C.getSheetByName(s.getName()) || C.getSheetByName(s.getName().slice(0, 31)); if (!c) { dif.push(s.getName() + ': falta la hoja'); return; }
        const nf0 = s.getLastRow(), nf = Math.min(nf0, c.getMaxRows()), nc = s.getLastColumn(); hojas++; if (!nf || !nc) return;
        if (nf < nf0) dif.push(s.getName() + ': ' + (nf0 - nf) + ' filas menos que la original');
        if (c.getMaxColumns() < nc) { dif.push(s.getName() + ': menos columnas que la original'); return; }
        const x = s.getRange(1, 1, nf, nc).getValues(), y = c.getRange(1, 1, nf, nc).getValues(); let d = 0, calc = 0, ej = '', fo = null;
        const n = v => v instanceof Date ? Math.round(v.getTime() / 60000) : typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : String(v).replace(/\r/g, '').trim();
        x.forEach((fila, i) => fila.forEach((v, j) => { celdas++; if (n(v) !== n(y[i][j])) { if (!fo) fo = s.getRange(1, 1, nf, nc).getFormulas(); if (fo[i][j]) { calc++; return; } d++; if (!ej) ej = s.getRange(i + 1, j + 1).getA1Notation() + ', ' + respTipo_(v) + ' → ' + respTipo_(y[i][j]); } }));
        if (d || calc) dif.push(s.getName() + ': ' + (d ? d + ' cargadas distintas (primera, ' + ej + ')' : '') + (d && calc ? ' y ' : '') + (calc ? calc + ' calculadas' : ''));
      });
      return a.getName() + ': ' + hojas + ' hojas, ' + celdas + ' celdas, ' + (dif.length ? 'DIFERENCIAS → ' + dif.join(' | ') : 'todo igual');
    } catch (x) { return a.getName() + ': ERROR ' + x.message; }
    finally { if (tmp) try { DriveApp.getFileById(tmp).setTrashed(true); } catch (x) {} }
  });
  const t = carp.getName() + '\n' + out.join('\n'); Logger.log(t); return t;
}
const respTipo_ = v => v instanceof Date ? 'fecha' : v === '' ? 'vacía' : typeof v === 'number' ? 'número' : typeof v === 'boolean' ? 'casilla' : 'texto';
