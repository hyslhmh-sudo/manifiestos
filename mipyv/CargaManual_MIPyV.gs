/**
 * MIPyV · Orden del libro y CARGA MANUAL de respaldo (30/11/2026, pedido de Belén: «es un lío el libro de MIP;
 * si tengo que completarlo a mano no entiendo nada»).
 *
 * 1) Hoja «EMPEZÁ ACÁ» (primera): qué es cada hoja, si se toca o no, con enlace.
 * 2) Hojas ordenadas por grupo y con color: para leer (celeste), para completar (amarillo), CARGA MANUAL (verde),
 *    lo llena la app (gris, ocultas). No se cambia ningún nombre de hoja ni de columna: la app sigue igual.
 * 3) Hoja «CARGA MANUAL»: si la app o GitHub fallan, se carga una fila simple (fecha dd/mm/aaaa, listas para elegir)
 *    y el sistema la pasa a las hojas de la app (visitas, avances_saneamiento, tareas_hys, hallazgos) y a TODO LO CARGADO.
 *    Corre sola cada 6 horas y desde el menú MIPyV › «Registrar ahora la CARGA MANUAL». No envía correos.
 *
 * Primera vez: ejecutar instalarOrdenYCargaManualMip() (primera función de este archivo).
 */
function instalarOrdenYCargaManualMip() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  cmMipPreparar_(ss);
  ordenarLibroMip_(ss);
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'procesarCargaManualMip').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('procesarCargaManualMip').timeBased().everyHours(6).create();
  const t = 'Libro ordenado, EMPEZÁ ACÁ y CARGA MANUAL listos; la CARGA MANUAL se registra sola cada 6 horas.';
  Logger.log(t); return t;
}

// ------------------------------------------------------------------ Grupos de hojas
const MIP_CM_HOJA = 'CARGA MANUAL';
const MIP_INICIO = 'EMPEZÁ ACÁ';
const MIP_GRUPOS = [
  { titulo: 'Para leer', color: '#CFE8F3', oculta: false, hojas: [
    ['RESUMEN', 'Qué hicieron Javier y Paulo: un renglón por trabajo, cómo quedó y qué los frenó. Es la hoja para mirar primero. Se arma sola.'],
    ['TODO LO CARGADO', 'Todo lo que Javier y Paulo cargaron en la app, carga por carga: fecha, quién, qué, dónde y resumen.'],
    ['VISITAS (para leer)', 'Visitas de control de plagas con fecha en dd/mm/aaaa, horario y horas.'],
    ['SANEAMIENTO (para leer)', 'Trabajos de limpieza y saneamiento, con fecha y horario.'],
    ['HORAS (para leer)', 'Horas de trabajo de cada operario por día.'],
    ['Tablero', 'Resúmenes y gráficos (horas por persona y mes, visitas por mes, saneamiento por lugar).'],
    ['seguimientos_vencidos', 'Visitas que pidieron otra visita y ya pasó la fecha. Se rehace sola cada día.'],
    ['JORNADAS', 'Entrada, salida y pausa de cada operario.'],
    ['solicitudes', 'Pedidos y avisos que Javier y Paulo mandan a HyS desde la app.'],
    ['Dinamicas', 'Tablas dinámicas de apoyo.'] ] },
  { titulo: 'Para cargar a mano (respaldo)', color: '#C8E6C9', oculta: false, hojas: [
    [MIP_CM_HOJA, 'Si la app no anda: cargá acá una visita, un saneamiento, una tarea de HyS o un aviso de plaga. Una fila por cosa. El sistema la pasa sola a la app.'] ] },
  { titulo: 'Para completar vos (listas que usa la app)', color: '#FFF2B3', oculta: false, hojas: [
    ['establecimientos', 'Lugares donde trabaja la app (HZT, HMH, dependencias y CAPS). «activo» NO = no aparece en la app.'],
    ['sectores', 'Servicios y sectores de cada lugar.'],
    ['plagas', 'Tipos de plaga, con lo que hay que saber de cada una.'],
    ['productos', 'Biocidas con su hoja de seguridad. «estado» Inactivo = no aparece en la app.'],
    ['dosis_frecuencia', 'Dosis y frecuencia por plaga y producto. Solo HyS.'],
    ['operarios', 'Quiénes usan la app. «activo» NO = da de baja.'],
    ['configuracion', 'Correos, tipos de tarea de HyS y el mensaje de inicio de la app.'],
    ['LEEME', 'Explicación técnica de las hojas.'] ] },
  { titulo: 'Lo llena la app: no se toca (ocultas)', color: '#D9D9D9', oculta: true, hojas: [
    ['visitas', 'Visitas de plagas tal cual llegan de la app (fecha en hora universal).'],
    ['avances_saneamiento', 'Avances de saneamiento tal cual llegan de la app.'],
    ['trabajos_saneamiento', 'Trabajos de saneamiento abiertos y cerrados.'],
    ['hallazgos', 'Avisos de plaga.'],
    ['tareas_hys', 'Otras tareas de HyS (extintores, señalización, recorridas). Solo se toca la columna revisado_hys.'],
    ['intervenciones_mipyv', 'Intervenciones del sistema anterior.'],
    ['relevamiento_edificio', 'Relevamiento de edificios (agua, desagües, techos).'],
    ['cierres_casos', 'Casos de plagas cerrados.'],
    ['accesos_app', 'Ingresos a la app. No tocar.'],
    ['papelera', 'Lo que se borró. No tocar.'] ] }
];

function ordenarLibroMip_(ss) {
  let ini = ss.getSheetByName(MIP_INICIO); if (!ini) ini = ss.insertSheet(MIP_INICIO, 0);
  const orden = ['RESUMEN', MIP_INICIO].filter(n => ss.getSheetByName(n)), filas = [], links = [], gid = n => { const s = ss.getSheetByName(n); return s ? s.getSheetId() : null; };
  MIP_GRUPOS.forEach(g => g.hojas.forEach(h => { if (ss.getSheetByName(h[0]) && orden.indexOf(h[0]) < 0) orden.push(h[0]); }));
  ss.getSheets().forEach(s => { if (orden.indexOf(s.getName()) < 0) orden.push(s.getName()); });   // las que no estén en la lista quedan al final, sin tocar
  orden.forEach((n, i) => { const s = ss.getSheetByName(n); ss.setActiveSheet(s); ss.moveActiveSheet(i + 1); });
  ss.setActiveSheet(ini);
  MIP_GRUPOS.forEach(g => g.hojas.forEach(h => { const s = ss.getSheetByName(h[0]); if (!s) return; s.setTabColor(g.color); if (g.oculta) s.hideSheet(); else s.showSheet(); }));
  ini.setTabColor('#254F6B');
  // Contenido de EMPEZÁ ACÁ
  ini.clear(); ini.getImages().forEach(im => im.remove());
  const url = ss.getUrl();
  filas.push(['MIP RED HZT · Cómo está ordenado este libro', '', '']);
  filas.push(['Javier y Paulo cargan desde la app. Vos mirás lo de «Para leer», mantenés las listas amarillas y, solo si la app no anda, cargás en CARGA MANUAL. Las hojas grises las llena la app: están ocultas para que no se toquen (Ver › Hojas ocultas, si alguna vez hace falta).', '', '']);
  filas.push(['', '', '']);
  const colores = [];
  MIP_GRUPOS.forEach(g => {
    filas.push([g.titulo, '', '']); colores.push([filas.length, g.color, true]);
    filas.push(['Hoja', 'Qué es', 'Ir']); colores.push([filas.length, '#F3F3F3', false]);
    g.hojas.forEach(h => { const id = gid(h[0]); if (id == null) return;
      filas.push([h[0], h[1], g.oculta ? '(oculta)' : 'Abrir']); if (!g.oculta) links.push([filas.length, url + '#gid=' + id]); });
    filas.push(['', '', '']);
  });
  filas.push(['Menú MIPyV › «Registrar ahora la CARGA MANUAL» pasa en el momento lo que cargaste a mano. Si no, se pasa solo cada 6 horas.', '', '']);
  filas.push(['Hospitales más seguros para las personas · Servicio de Higiene y Seguridad Laboral', '', '']);
  ini.getRange(1, 1, filas.length, 3).setValues(filas);
  links.forEach(l => ini.getRange(l[0], 3).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('Abrir').setLinkUrl(l[1]).build()));
  ini.getRange(1, 1).setFontSize(16).setFontWeight('bold').setFontColor('#254F6B');
  ini.getRange(2, 1, 1, 3).merge().setWrap(true).setVerticalAlignment('top'); ini.setRowHeight(2, 60);
  colores.forEach(c => { const r = ini.getRange(c[0], 1, 1, 3).setBackground(c[1]).setFontWeight('bold'); if (c[2]) r.setFontSize(12); });
  ini.getRange(4, 2, filas.length, 1).setWrap(true);
  ini.setColumnWidth(1, 230); ini.setColumnWidth(2, 560); ini.setColumnWidth(3, 90); ini.setHiddenGridlines(true);
  ini.getRange(filas.length, 1).setFontColor('#6C9A96').setFontStyle('italic');
  try { ini.insertImage('https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png', 1, filas.length + 2).setWidth(180).setHeight(60); } catch (e) {}
  ss.setActiveSheet(ini); ss.moveActiveSheet(ss.getSheetByName('RESUMEN') ? 2 : 1);
}

// ------------------------------------------------------------------ CARGA MANUAL
const MIP_CM_H = ['QUÉ CARGÁS', 'FECHA', 'HORA INICIO', 'HORA FIN', 'QUIÉN LO HIZO', 'ACOMPAÑANTE', 'LUGAR', 'SECTOR (si sabés)', 'PLAGA', 'PRODUCTO',
  'DOSIS', 'RESULTADO', 'TIPO DE TAREA', 'QUÉ SE HIZO', 'OBSERVACIONES', 'N.º DE CASO (si tiene)', 'ENLACE A FOTOS (si tiene)', 'ESTADO (lo escribe el sistema)', 'ID (sistema)'];
const MIP_CM_QUE = ['Visita de control de plagas', 'Saneamiento (limpieza)', 'Tarea de HyS', 'Aviso de plaga'];
const MIP_CM_RES = ['Resuelto', 'Requiere otra visita', 'No se pudo acceder al sector', 'Saneamiento: continúa', 'Saneamiento: terminado'];
const MIP_CM_HYS = 'Belén Pellegrini (HyS)';
const MIP_CM_FILA = 5;   // los datos empiezan en la fila 5 (encabezados en la 4)

function cmMipPreparar_(ss) {
  let sh = ss.getSheetByName(MIP_CM_HOJA), nueva = false;
  if (!sh) { sh = ss.insertSheet(MIP_CM_HOJA, 1); nueva = true; }
  if (nueva || !String(sh.getRange(4, 1).getValue()) || !sh.getFrozenRows()) {   // arma o completa el formato (se puede repetir sin perder datos)
    sh.getRange(1, 1).setValue('CARGA MANUAL · respaldo si la app no anda').setFontSize(14).setFontWeight('bold').setFontColor('#254F6B');
    sh.getRange(2, 1).setValue('Una fila por cosa. Completá lo amarillo: elegí de las listas y escribí la fecha como 30/11/2026 y la hora como 9:30. ' +
      'Visita: lugar, plaga y resultado. Saneamiento: lugar y qué se hizo (resultado «continúa» o «terminado»). Tarea de HyS: lugar, tipo de tarea y qué se hizo. Aviso de plaga: lugar, plaga y qué se vio. ' +
      'El sistema la registra sola cada 6 horas (o en el momento desde el menú MIPyV) y escribe «Registrado» o qué falta en ESTADO. Lo registrado no se vuelve a cargar.');
    sh.getRange(2, 1, 1, 12).merge().setWrap(true).setVerticalAlignment('top'); sh.setRowHeight(2, 64);
    sh.getRange(4, 1, 1, MIP_CM_H.length).setValues([MIP_CM_H]).setFontWeight('bold').setBackground('#F3F3F3').setWrap(true);
    sh.setFrozenRows(4);
    const w = [190, 95, 80, 80, 170, 150, 190, 170, 150, 170, 120, 190, 170, 320, 260, 120, 200, 260, 140];
    w.forEach((x, i) => sh.setColumnWidth(i + 1, x));
    sh.getRange(MIP_CM_FILA, 1, 300, 17).setBackground('#FFF8D6');
    sh.getRange(MIP_CM_FILA, 18, 300, 2).setBackground('#EEEEEE').setFontColor('#555555');
    sh.getRange(MIP_CM_FILA, 2, 300, 1).setNumberFormat('dd/mm/yyyy');
    sh.getRange(MIP_CM_FILA, 3, 300, 2).setNumberFormat('@');
    sh.getRange(MIP_CM_FILA, 14, 300, 2).setWrap(true);
    try { sh.getRange(MIP_CM_FILA, 18, 300, 2).protect().setDescription('ESTADO e ID: los escribe el sistema').setWarningOnly(true); } catch (e) {}
  }
  cmMipListas_(ss, sh);
  return sh;
}

function cmMipTabla_(ss, nombre) {
  const sh = ss.getSheetByName(nombre); if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues(), H = v[0].map(String);
  return v.slice(1).map(r => { const o = {}; H.forEach((h, i) => o[h] = r[i]); return o; });
}
const cmMipSi_ = x => !/^no/i.test(String(x || '').trim());

function cmMipCatalogos_(ss) {
  const est = cmMipTabla_(ss, 'establecimientos').filter(o => o.id_establecimiento && cmMipSi_(o.activo));
  const ope = cmMipTabla_(ss, 'operarios').filter(o => o.id_operario && cmMipSi_(o.activo));
  const pla = cmMipTabla_(ss, 'plagas').filter(o => o.id_plaga);
  const prd = cmMipTabla_(ss, 'productos').filter(o => o.id_producto && !/inactiv/i.test(o.estado));
  const sec = cmMipTabla_(ss, 'sectores').filter(o => o.id_sector);
  const tar = cmMipTabla_(ss, 'configuracion').filter(o => o.clave === 'tipo_tarea' && o.valor).map(o => String(o.valor));
  return { est, ope, pla, prd, sec, tar };
}

function cmMipListas_(ss, sh) {
  const C = cmMipCatalogos_(ss), n = 300;
  const lista = (col, valores) => { if (!valores.length) return;
    sh.getRange(MIP_CM_FILA, col, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(valores.slice(0, 500), true).setAllowInvalid(false).build()); };
  const quien = C.ope.map(o => String(o.nombre)).concat([MIP_CM_HYS]);
  lista(1, MIP_CM_QUE);
  sh.getRange(MIP_CM_FILA, 2, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).setHelpText('Fecha como 30/11/2026').build());
  lista(5, quien); lista(6, quien);
  lista(7, C.est.map(o => String(o.nombre)));
  lista(8, C.sec.map(o => String(o.nombre_sector)));
  lista(9, C.pla.map(o => String(o.nombre_plaga)));
  lista(10, ['No se usó producto'].concat(C.prd.map(o => String(o.nombre_comercial))));
  lista(12, MIP_CM_RES);
  lista(13, C.tar);
}

/** Menú MIPyV › «Actualizar las listas de la CARGA MANUAL» (después de sumar un lugar, una plaga o un producto). */
function actualizarListasCargaManualMip() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); cmMipPreparar_(ss);
  try { ss.toast('Listas de la CARGA MANUAL actualizadas.', 'MIPyV', 6); } catch (e) {}
}
/** Menú MIPyV › «Ordenar el libro (EMPEZÁ ACÁ)». */
function ordenarLibroMip() { ordenarLibroMip_(SpreadsheetApp.getActiveSpreadsheet()); }

function cmMipHora_(x) {
  if (x instanceof Date) return Utilities.formatDate(x, Session.getScriptTimeZone(), 'H:mm');
  const m = String(x || '').trim().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(h|hs)?$/i); if (!m) return '';
  const h = Number(m[1]), mi = Number(m[2] || 0); return h < 24 && mi < 60 ? h + ':' + String(mi).padStart(2, '0') : '';
}

/** Registra las filas de CARGA MANUAL sin ESTADO «Registrado». Menú MIPyV › «Registrar ahora la CARGA MANUAL» y cada 6 horas. */
function procesarCargaManualMip() {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(30000)) return 'Ocupado: se intenta en la próxima vuelta.';
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(MIP_CM_HOJA); if (!sh || sh.getLastRow() < MIP_CM_FILA) return 'Nada para registrar.';
    const C = cmMipCatalogos_(ss), N = sh.getLastRow() - MIP_CM_FILA + 1, V = sh.getRange(MIP_CM_FILA, 1, N, MIP_CM_H.length).getValues();
    const porNombre = (L, k, x) => L.find(o => String(o[k]).trim().toLowerCase() === String(x || '').trim().toLowerCase());
    let ok = 0, mal = 0, base = Date.now();
    V.forEach((r, i) => {
      const fila = MIP_CM_FILA + i, que = String(r[0]).trim(); if (!que || /^registrad/i.test(String(r[17]))) return;
      const falta = [], set = (estado, id) => id ? sh.getRange(fila, 18, 1, 2).setValues([[estado, id]]) : sh.getRange(fila, 18).setValue(estado);   // el ID ya reservado no se borra
      try {
        const f = r[1] instanceof Date ? new Date(r[1]) : null; if (!f) falta.push('la fecha');
        const hi = cmMipHora_(r[2]), hf = cmMipHora_(r[3]);
        const lug = porNombre(C.est, 'nombre', r[6]); if (!lug) falta.push('el lugar');
        const quienTxt = String(r[4] || '').trim(), op = porNombre(C.ope, 'nombre', quienTxt);
        const quien = op ? { id: op.id_operario, nombre: String(op.nombre) } : quienTxt === MIP_CM_HYS ? { id: 'hys', nombre: 'Belén Pellegrini' } : null;
        if (!quien && que !== 'Aviso de plaga') falta.push('quién lo hizo');
        const aco = String(r[5] || '').trim().replace(MIP_CM_HYS, 'Belén Pellegrini');
        const sec = porNombre(C.sec, 'nombre_sector', r[7]), pla = porNombre(C.pla, 'nombre_plaga', r[8]);
        const prdTxt = String(r[9] || '').trim(), prd = porNombre(C.prd, 'nombre_comercial', prdTxt);
        const res = String(r[11] || '').trim(), tipoT = String(r[12] || '').trim(), hizo = String(r[13] || '').trim(), obs = String(r[14] || '').trim(), caso = String(r[15] || '').trim(), fotos = String(r[16] || '').trim();
        if ((que === 'Visita de control de plagas' || que === 'Aviso de plaga') && !pla) falta.push('la plaga');
        if (que === 'Visita de control de plagas' && ['Resuelto', 'Requiere otra visita', 'No se pudo acceder al sector'].indexOf(res) < 0) falta.push('el resultado de la visita');
        if (que === 'Tarea de HyS' && !tipoT) falta.push('el tipo de tarea');
        if (que !== 'Visita de control de plagas' && !hizo) falta.push('qué se hizo');
        if (falta.length) { set('Falta ' + falta.join(', ')); mal++; return; }
        if (hi) { const p = hi.split(':'); f.setHours(Number(p[0]), Number(p[1]), 0, 0); } else f.setHours(12, 0, 0, 0);
        const fechaIso = f.toISOString(), ms = cmMipIdFila_(sh, fila, r[18], base++), nota = 'Carga manual de HyS (' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy') + ')';
        let tipo, hoja, data;
        if (que === 'Visita de control de plagas') {
          tipo = 'visita'; hoja = SHEET_VISITAS;
          data = { id_visita: 'V-' + ms, fecha: fechaIso, id_operario: quien.id, operario: quien.nombre, id_establecimiento: lug.id_establecimiento, establecimiento: lug.nombre,
            id_sector: sec ? sec.id_sector : '', sector: sec ? sec.nombre_sector : '', motivo: hizo, id_plaga: pla.id_plaga, tipo_plaga: pla.nombre_plaga,
            id_producto: prd ? prd.id_producto : '', producto: prd ? prd.nombre_comercial : 'No se usó producto', dosis_aplicada: String(r[10] || '').trim() || (prd ? 's/d' : 'No aplica — no se usó producto'),
            resultado: res, observaciones: obs, protocolo: caso, operario_acompanante: aco, tipo_establecimiento: lug.tipo || '', hora_inicio: hi, hora_fin: hf,
            foto_url: fotos, revisado_hys: 'Revisado (' + nota + ')' };
        } else if (que === 'Saneamiento (limpieza)') {
          tipo = 'avance'; hoja = SHEET_AVANCES;
          const tr = cmMipTrabajo_(ss, lug, quien, fechaIso, ms);
          const termina = res === 'Saneamiento: terminado';
          data = { id_avance: 'A-' + ms, id_trabajo: tr, fecha: fechaIso, id_operario: quien.id, operario: quien.nombre, id_establecimiento: lug.id_establecimiento, establecimiento: lug.nombre,
            tareas: 'Carga manual', detalle: hizo, foto_url: fotos, cierre: termina ? 'terminado' : 'continua', operario_acompanante: aco, notas: [obs, nota].filter(Boolean).join(' · '),
            producto_biocida: prd ? prd.nombre_comercial : '', dosis_biocida: String(r[10] || '').trim(), hora_inicio: hi, hora_fin: hf };
          if (termina) { if (!cmMipYaEsta_(ss, hoja, data.id_avance)) agregarFila(ss.getSheetByName(hoja), data); anotarTodo_(ss, tipo, data, fotos ? [fotos] : []);
            if (marcarTrabajoCerrado(ss, tr, fechaIso)) anotarTodo_(ss, 'cierre_trabajo', { fecha: fechaIso, id_trabajo: tr + '-fin', operario: quien.nombre, establecimiento: lug.nombre, lugar: lug.nombre }, []);
            set('Registrado ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm') + ' · trabajo terminado', data.id_avance); ok++; return; }
        } else if (que === 'Tarea de HyS') {
          tipo = 'tarea_hys'; hoja = SHEET_TAREAS;
          data = { id_tarea: 'H-' + ms, fecha: fechaIso, operario: quien.nombre, operario_acompanante: aco, hora_inicio: hi, hora_fin: hf, id_establecimiento: lug.id_establecimiento,
            establecimiento: lug.nombre, tipo_tarea: tipoT, detalle: hizo, hallazgos: '', foto_url: fotos, observaciones: [obs, nota].filter(Boolean).join(' · '), revisado_hys: 'Revisado (' + nota + ')' };
        } else if (que === 'Aviso de plaga') {
          tipo = 'hallazgo'; hoja = SHEET_HALLAZGOS;
          data = { id_hallazgo: 'HZ-' + ms, fecha: fechaIso, hora: hi, id_establecimiento: lug.id_establecimiento, establecimiento: lug.nombre, id_sector: sec ? sec.id_sector : '', sector: sec ? sec.nombre_sector : '',
            reportante: quien ? quien.nombre : (quienTxt || 's/d'), id_plaga: pla.id_plaga, tipo_plaga: pla.nombre_plaga, descripcion: [hizo, obs].filter(Boolean).join(' · '), foto_url: fotos, estado: 'Pendiente' };
        } else { set('No reconozco «' + que + '»: elegilo de la lista.'); mal++; return; }
        const hs = ss.getSheetByName(hoja); if (!hs) throw new Error('Falta la hoja ' + hoja + ' (menú MIPyV › Preparar planilla).');
        if (!cmMipYaEsta_(ss, hoja, data[ID_POR_HOJA[hoja]])) agregarFila(hs, data); anotarTodo_(ss, tipo, data, fotos ? [fotos] : []);
        set('Registrado ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'), data[ID_POR_HOJA[hoja]] || ''); ok++;
      } catch (e) { set('No se pudo registrar: ' + e.message); mal++; }
    });
    const t = 'CARGA MANUAL: ' + ok + ' registrada(s)' + (mal ? ', ' + mal + ' con algo para corregir (mirá ESTADO)' : '') + '.';
    try { ss.toast(t, 'MIPyV', 8); } catch (e) {}
    Logger.log(t); return t;
  } finally { try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); } }
}

// 29/12/2026: el número del registro se escribe en la fila ANTES de registrar. Si se corta a la mitad, la próxima vuelta usa el mismo y no lo carga dos veces.
function cmMipIdFila_(sh, fila, previo, nuevo) {
  const m = /(\d{10,})/.exec(String(previo || '')); if (m) return Number(m[1]);
  sh.getRange(fila, 19).setValue('en curso ' + nuevo); SpreadsheetApp.flush(); return nuevo;
}
function cmMipYaEsta_(ss, hoja, id) {
  const sh = ss.getSheetByName(hoja); if (!sh || sh.getLastRow() < 2 || !id) return false;
  const c = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String).indexOf(ID_POR_HOJA[hoja]); if (c < 0) return false;
  return sh.getRange(2, c + 1, sh.getLastRow() - 1, 1).getValues().some(r => String(r[0]) === String(id));
}

// Saneamiento: usa el trabajo abierto del lugar o abre uno nuevo (como la app)
function cmMipTrabajo_(ss, lug, quien, fechaIso, ms) {
  const sh = ss.getSheetByName(SHEET_TRABAJOS); if (!sh) throw new Error('Falta la hoja ' + SHEET_TRABAJOS + '.');
  const T = cmMipTabla_(ss, SHEET_TRABAJOS).filter(o => String(o.id_establecimiento) === String(lug.id_establecimiento) && /abierto/i.test(o.estado));
  if (T.length) return String(T[T.length - 1].id_trabajo);
  const id = 'T-' + ms, d = { id_trabajo: id, id_establecimiento: lug.id_establecimiento, establecimiento: lug.nombre, fecha_inicio: fechaIso, fecha_fin: '', estado: 'Abierto', operario_inicio: quien.nombre };
  agregarFila(sh, d); anotarTodo_(ss, 'trabajo_nuevo', Object.assign({}, d, { fecha: fechaIso, operario: quien.nombre }), []);
  return id;
}
