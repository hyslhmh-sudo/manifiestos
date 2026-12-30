/**
 * SISTEMA HyS · AUTOCONTROL DIARIO (29/12/2026, pedido de Belén: «no puedo perder tanto tiempo con esto»)
 * Todos los días a las 5:30 revisa solo si algo quedó mal guardado. NO corrige ni borra nada y NO manda correos.
 *   - Residuos: que cada manifiesto y certificado cargado desde la aplicación esté igual en el libro del establecimiento y en el general.
 *   - Repetidos: códigos repetidos, dos controles del mismo equipo el mismo día, dos extintores con el mismo N.º de inventario.
 *   - Cargas de incendio rechazadas sin ver, errores del sistema del último día y copia semanal atrasada.
 * El resultado de cada día queda en BASE COMÚN › AUTOCONTROL. Si hay algo para mirar, aparece en Recordatorios («Para averiguar») en UNA sola fila
 * (ID RC-AUTO) que se marca «Hecho» sola cuando se resuelve.
 * Instalar una vez desde el editor: instalarAutocontrol(). Probar sin escribir nada: probarAutocontrol().
 */
const AUC = { HOJA: 'AUTOCONTROL', ID: 'RC-AUTO', DIAS: 60, H: ['FECHA', 'RESULTADO', 'CUANTOS', 'DETALLE'] };

function instalarAutocontrol() { soloInterno_(arguments);
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'autocontrolDiario').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('autocontrolDiario').timeBased().everyDays(1).atHour(5).nearMinute(30).inTimezone(TZ).create();
  return autocontrolDiario_();
}
function probarAutocontrol() { soloInterno_(arguments); const r = aucRevisar_(); Logger.log(r.length ? r.join('\n') : 'Todo en orden.'); return r; }
function autocontrolDiario() { soloInterno_(arguments); return autocontrolDiario_.apply(null, arguments); }
function autocontrolDiario_() {
  const r = aucRevisar_();
  conLock_(() => { aucAnotar_(r); aucRecordar_(r); });
  Logger.log(r.length ? r.join('\n') : 'Todo en orden.'); return r;
}

// Cada control por separado: si uno falla, se anota y siguen los demás
function aucRevisar_() {
  const out = [], hoy = new Date(), desde = fISO_(new Date(hoy.getTime() - AUC.DIAS * 864e5));
  [['Residuos', () => aucResiduos_()], ['Repetidos', () => aucRepetidos_(desde)], ['Incendio', () => aucIncendio_(desde)], ['Errores', () => aucErrores_(hoy)], ['Copia semanal', () => aucCopia_(hoy)]]
    .forEach(([n, fn]) => { try { fn().forEach(t => out.push(t)); } catch (e) { out.push(n + ': no se pudo revisar (' + String(e.message || e).slice(0, 120) + ')'); } });
  return out;
}
const aucFilas_ = sh => { const n = sh ? sh.getLastRow() - 5 : 0; return n > 0 ? sh.getRange(6, 1, n, sh.getLastColumn()).getValues() : []; };
// Cuántas filas tiene cada carga de la aplicación (app:…) en una hoja; col = columna de observaciones (desde 0)
function aucCargas_(filas, col, filtro) { const m = {}; filas.forEach(r => { if (filtro && !filtro(r)) return; const x = /app:([\w-]+)/.exec(String(r[col] || '')); if (x) m[x[1]] = (m[x[1]] || 0) + 1; }); return m; }
function aucResiduos_() {
  const out = [], g = SpreadsheetApp.openById(CFG.GENERAL), G = { MANIFIESTOS: aucFilas_(g.getSheetByName('MANIFIESTOS')), CERTIFICADOS: aucFilas_(g.getSheetByName('CERTIFICADOS')) };
  listaActivos_().map(x => x.id).forEach(cod => {
    const E = est_(cod); if (!E || !E.libro) return; const ss = SpreadsheetApp.openById(E.libro);
    [['MANIFIESTOS', 12, 13, 'manifiesto(s)'], ['CERTIFICADOS', 7, 7, 'certificado(s)']].forEach(([h, cE, cG, nom]) => {
      const a = aucCargas_(aucFilas_(ss.getSheetByName(h)), cE), b = aucCargas_(G[h], cG, r => limpio_(r[0]) === limpio_(E.nombre));
      const faltan = Object.keys(a).filter(k => (b[k] || 0) < a[k]).length, sobran = Object.keys(b).filter(k => (a[k] || 0) < b[k]).length;
      if (faltan) out.push(cod + ': ' + faltan + ' ' + nom + ' no están en el libro general');
      if (sobran) out.push(cod + ': ' + sobran + ' ' + nom + ' están de más en el libro general');
    });
  });
  return out;
}
function aucVeces_(L) { const m = {}; L.filter(Boolean).forEach(k => m[k] = (m[k] || 0) + 1); return Object.keys(m).filter(k => m[k] > 1); }
function aucRepetidos_() {
  return ['RESERVORIOS', 'AGUA_LIMPIEZAS', 'AGUA_INSPECCIONES', 'PLAGAS_CASOS', 'PLAGAS_REGISTROS', 'DOCUMENTOS_EST'].map(h => { const r = aucVeces_(miLeer_(h).map(o => o[MI_H[h][0]])); return r.length ? h + ': código repetido ' + r.slice(0, 5).join(', ') : ''; }).filter(Boolean);
}
function aucIncendio_(desde) {
  if (!PropertiesService.getScriptProperties().getProperty(INC.P_LIBRO)) return [];
  const out = [], E = incLeer_('EXTINTORES', INC.H_EXT).filter(e => e.ID), C = incLeer_('CONTROLES', INC.H_CON).filter(c => c.ID);
  const pon = (L, t) => { if (L.length) out.push('Incendio: ' + t + ' ' + L.slice(0, 5).join(', ')); };
  pon(aucVeces_(E.map(e => e.ID)), 'código de equipo repetido');
  pon(aucVeces_(E.filter(e => !/baja/i.test(e.ESTADO || '')).map(e => { const v = incSinNro_(e.NRO_INVENTARIO); return /\d/.test(v) ? v : ''; })), 'dos extintores con el mismo N.º de inventario:');
  pon(aucVeces_(C.filter(c => c.ESTADO !== 'Anulado' && incISO_(c.FECHA) >= desde).map(c => c.ID_EXTINTOR + ' el ' + incTxt_(incISO_(c.FECHA)))), 'dos controles del mismo equipo el mismo día:');
  const sh = pInc_().getSheetByName('RECHAZOS_INC');
  if (sh) { const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String), j = H.indexOf('ESTADO'), n = aucFilas_(sh).filter(r => r[0] && /^pend/i.test(String(r[j] || ''))).length; if (n) out.push('Incendio: ' + n + ' carga(s) que no entraron, sin ver'); }
  return out;
}
function aucErrores_(hoy) {
  const sh = SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('ERRORES_SISTEMA'); if (!sh || !sh.getLastRow()) return [];
  const d0 = Math.max(1, sh.getLastRow() - 199), L = sh.getRange(d0, 1, sh.getLastRow() - d0 + 1, 3).getValues().filter(r => r[0] instanceof Date && hoy - r[0] < 864e5);
  return L.length ? ['Errores del sistema en el último día: ' + L.length + ' (' + L.map(r => r[2]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5).join(', ') + ')'] : [];
}
function aucCopia_(hoy) {
  const sh = pBC_().getSheetByName('RESPALDOS'); if (!sh) return [];
  const f = aucFilas_(sh).filter(r => /^completa/i.test(String(r[1]))).map(r => miF_(r[0])).sort().pop() || '';
  return !f || (hoy - new Date(f + 'T12:00:00')) / 864e5 > 9 ? ['Copia semanal: la última completa es del ' + (f ? f.split('-').reverse().join('/') : 's/d')] : [];
}
function aucAnotar_(r) {
  const bc = pBC_(); let sh = bc.getSheetByName(AUC.HOJA);
  if (!sh) { sh = bc.insertSheet(AUC.HOJA); sh.getRange(1, 1).setValue('Autocontrol diario'); sh.getRange(2, 1).setValue('Lo escribe el sistema: una fila por día. No corrige nada; avisa en Recordatorios si hay algo para mirar.'); sh.getRange(5, 1, 1, AUC.H.length).setValues([AUC.H]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#0D313F'); sh.setFrozenRows(5); }
  sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, 1, 4).setValues([[Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'), r.length ? 'Para mirar' : 'Todo en orden', r.length, r.join('\n').slice(0, 5000)]]);
}
// Una sola fila en RECORDATORIOS (RC-AUTO): solo toca esa fila
function aucRecordar_(r) {
  const sh = pBC_().getSheetByName('RECORDATORIOS'); if (!sh) return;
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x).trim()), L = aucFilas_(sh), i = L.findIndex(x => String(x[H.indexOf('ID')]) === AUC.ID), hoy = fDMA_(new Date());
  if (i < 0 && !r.length) return;
  const o = { ID: AUC.ID, TIPO: 'Averiguar', TEMA: 'Autocontrol del sistema: ' + r.length + (r.length === 1 ? ' cosa para mirar' : ' cosas para mirar'), DETALLE: r.slice(0, 4).join(' · ') + (r.length > 4 ? ' · y ' + (r.length - 4) + ' más' : ''), LINK: 'https://docs.google.com/spreadsheets/d/' + pBC_().getId() + '/edit', ESTADO: 'Pendiente', HECHO_EL: '' };
  const abierta = i >= 0 && !/^hecho/i.test(String(L[i][H.indexOf('ESTADO')]));
  if (!r.length) { if (!abierta) return; Object.keys(o).forEach(k => delete o[k]); o.ESTADO = 'Hecho'; o.HECHO_EL = hoy; }
  else if (!abierta) o.FECHA = hoy;
  const f = i >= 0 ? 6 + i : Math.max(sh.getLastRow(), 5) + 1;
  Object.keys(o).forEach(k => { const j = H.indexOf(k); if (j >= 0) sh.getRange(f, j + 1).setValue(o[k]); });
}
