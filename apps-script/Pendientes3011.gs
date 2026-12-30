/**
 * 30/11/2026 · Una sola vez (ok de Belén: «Dos reglas más del Plan de acción: COC-02 y PLA-02»). Programa en BASE COMÚN › GES_REGLAS:
 * - COC-02: puntos «No cumple» de BPM del último relevamiento de cocina cerrado o enviado (sin los ítems HACCP), un hallazgo por establecimiento.
 * - PLA-02: sector sin tratar (visita de MIP «No se pudo acceder al sector» sin otra visita después al mismo lugar y sector).
 *   Cambia la definición anterior («falta marcar qué hallazgo es crítico»: la app no tiene ese dato).
 * Las dos entran a la Bandeja como «Sugerido». Queda en HISTORIAL. No envía correos. Después correr probarReglas() para ver qué detecta.
 */
function activarCoc02Pla023011() { soloInterno_(arguments);
  const t = conLock_(() => {
    const sh = gregHoja_(), L = gesLeer_(sh, GREG.H), out = [];
    const cambios = {
      'COC-02': { ACTIVA: 'Sí', MOTOR: 'Programada', COMO_SE_DETECTA: 'Puntos «No cumple» del último relevamiento de cocina cerrado o enviado de cada establecimiento. HACCP es oportunidad de mejora, no hallazgo (no cuentan los ítems HACCP). Un hallazgo por establecimiento, con la lista.' },
      'PLA-02': { ACTIVA: 'Sí', MOTOR: 'Programada', REGLA: 'Sector sin tratar: no se pudo acceder en la visita', COMO_SE_DETECTA: 'Visita de la app MIP con resultado «No se pudo acceder al sector» y sin una visita posterior al mismo lugar y sector. Un hallazgo por lugar y sector.',
        ACCION: 'Coordinar con el sector el acceso y hacer el tratamiento pendiente' }
    };
    Object.keys(cambios).forEach(id => {
      const o = L.find(r => r.ID === id); if (!o) { out.push(id + ': no está en GES_REGLAS'); return; }
      const d = cambios[id], cam = [];
      Object.keys(d).forEach(k => { if (String(o[k]) !== String(d[k])) { cam.push([new Date(), GREG.HOJA, id, k, o[k], d[k], 'Claude · ok de Belén 30/11/2026']); o[k] = d[k]; } });
      if (cam.length) { o.ACTUALIZADO = gesHoy_(); delete o.p; gesEscribir_(sh, GREG.H, o.fila, o); pHistorial_(pBC_(), cam); }
      out.push(id + ': ' + cam.length + ' cambio(s)');
    });
    return out.join(' · ');
  });
  Logger.log(t); return t;
}

/**
 * 30/11/2026 · Una sola vez (Belén: «¿y dónde están en mi portal?»). Suma a BASE COMÚN › LIBROS la carpeta de carteles y la planilla de
 * listas de distribución, módulo «Mensajes de seguridad», para que aparezcan en el portal › Más › Libros y carpetas. No envía nada.
 */
function sumarCartelesLibros3011() { soloInterno_(arguments);
  const sh = pBC_().getSheetByName(LIB.HOJA), L = libLeer_(sh, LIB.H), ya = {}, hoy = fISO_(new Date()); L.forEach(o => ya[String(o.ID).trim()] = 1);
  const filas = [
    { MODULO: 'Mensajes de seguridad', TIPO: 'Carpeta', NOMBRE: 'CARTELES HyS · Mensajes de seguridad', QUE_SE_HACE_ACA: 'Carteles de HyS para el mensaje de seguridad de cada lunes. Subí acá cada cartel nuevo.', ID: '188v2-qeysFxCt3H4VwkowGzi8cWXOFnm', URL: 'https://drive.google.com/drive/folders/188v2-qeysFxCt3H4VwkowGzi8cWXOFnm', MARCAR: '', ACTUALIZADO: hoy },
    { MODULO: 'Mensajes de seguridad', TIPO: 'Libro', NOMBRE: 'LISTAS DE DISTRIBUCIÓN · Mensajes de seguridad (v0)', QUE_SE_HACE_ACA: 'Correos por hospital y servicio y listas de distribución (Extintores, Evacuación, Residuos…). Lo amarillo de LISTAS se completa.', ID: '1r9BcIA-HwOfxMknyGX5vS_rqjvmFWB4sRX2gYCrxKhE', URL: 'https://docs.google.com/spreadsheets/d/1r9BcIA-HwOfxMknyGX5vS_rqjvmFWB4sRX2gYCrxKhE/edit', MARCAR: 'No', ACTUALIZADO: hoy }
  ].filter(o => !ya[o.ID]);
  if (filas.length) sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, filas.length, LIB.H.length).setValues(filas.map(o => LIB.H.map(h => o[h] == null ? '' : o[h])));
  if (typeof pcBump_ === 'function') try { pcBump_(); } catch (e) {}
  const t = 'Mensajes de seguridad en Libros y carpetas: ' + filas.length + ' fila(s) nueva(s).'; Logger.log(t); return t;
}

/**
 * 30/11/2026 · Una sola vez. Decisiones de Belén en la hoja «Pendientes de Belén · Plan de acción y Bandeja» (Claude Sheets, 30/11):
 * - Responsable «Belén Pellegrini» en AC-0042 a AC-0047 (inscripción como generador y DDJJ de residuos de HZT, HMH y HSST).
 * - Bandeja: confirma 10 hallazgos (pasan al Plan de acción, responsable Belén Pellegrini, con la acción que propone su regla).
 *   Quedan en la Bandeja («Ver después») los 4 siniestros: HZ-0075 a HZ-0078. No se descarta ninguno. No envía correos.
 */
function aplicarDecisionesBandeja3011() { soloInterno_(arguments);
  const RESP = 'Belén Pellegrini', out = [];
  ['AC-0042', 'AC-0043', 'AC-0044', 'AC-0045', 'AC-0046', 'AC-0047'].forEach(id => {
    const r = gesAccionGuardar_({ id: id, datos: { RESPONSABLE: RESP } }); out.push(id + ': ' + (r.ok ? (r.cambios ? 'responsable cargado' : 'ya estaba') : r.mensaje)); });
  let R = {}; try { R = gregLeer_().R; } catch (e) {}
  const HL = gesLeer_(gesHal_(), GES.H_HAL);
  ['HZ-0079', 'HZ-0098', 'HZ-0101', 'HZ-0104', 'HZ-0080', 'HZ-0091', 'HZ-0092', 'HZ-0093', 'HZ-0094', 'HZ-0095'].forEach(id => {
    const h = HL.find(o => o.ID === id); if (!h) { out.push(id + ': no está'); return; }
    const m = String(h.CLAVE || '').match(/^REG\|([A-Z]+-\d+)\|/), rg = m && R[m[1]], acc = { RESPONSABLE: RESP };
    if (rg && rg.ACCION) acc.ACCION = rg.ACCION + ' (' + h.ESTABLECIMIENTO + ')';
    if (rg && rg.REQUIERE_DIRECCION) acc.REQUIERE_DIRECCION = rg.REQUIERE_DIRECCION;
    if (rg && Number(rg.PLAZO_DIAS)) acc.PLAZO_DIAS = Number(rg.PLAZO_DIAS);
    const r = gesBandeja_({ id: id, decision: 'confirmar', accion: acc });
    out.push(id + ': ' + (r.ok ? 'confirmado' + (r.accion ? ' → ' + r.accion : '') : r.mensaje));
  });
  const t = out.join(' · '); Logger.log(t); return t;
}

/**
 * 30/11/2026 · Una sola vez (Belén: «¿qué queda para el 5? ¿podés adelantar?»). Programa la regla CAP-01 (capacitación obligatoria no cumplida
 * en el plazo): BASE COMÚN › GES_REGLAS › CAP-01 queda ACTIVA «Sí», MOTOR «Programada», PARAMETROS «plazo=2027-03-31» (meta de la red).
 * Hasta esa fecha no genera hallazgos; después, uno por establecimiento a la Bandeja (Sugerido). Queda en HISTORIAL. No envía correos.
 */
function activarCap013011() { soloInterno_(arguments);
  const t = conLock_(() => {
    const sh = gregHoja_(), L = gesLeer_(sh, GREG.H), o = L.find(r => r.ID === 'CAP-01'); if (!o) return 'No encontré CAP-01 en GES_REGLAS.';
    const d = { ACTIVA: 'Sí', MOTOR: 'Programada', PARAMETROS: 'plazo=2027-03-31', COMO_SE_DETECTA: 'Personal de HZT y HMH con capacitaciones obligatorias pendientes (CAPACITACIONES › CUMPLIMIENTO_PERSONAS), vencido el plazo de la red. Un hallazgo por establecimiento.' }, cam = [];
    Object.keys(d).forEach(k => { if (String(o[k]) !== String(d[k])) { cam.push([new Date(), GREG.HOJA, 'CAP-01', k, o[k], d[k], 'Claude · pedido de Belén 30/11/2026']); o[k] = d[k]; } });
    if (cam.length) { o.ACTUALIZADO = gesHoy_(); delete o.p; gesEscribir_(sh, GREG.H, o.fila, o); pHistorial_(pBC_(), cam); }
    return 'CAP-01: ' + cam.length + ' cambio(s). Hasta el 31/03/2027 no genera hallazgos.';
  });
  Logger.log(t); return t;
}

/**
 * 30/11/2026 · Una sola vez (Belén: «Macarena puede corregir todo lo de HZT/HMH»).
 * Agrega la columna CORRIGE a BASE COMÚN › ACCESOS (si falta) y pone «Todo» en la fila activa de Macarena Schischke (se busca por apellido).
 * Con «Todo», en «Mi establecimiento» › «Mis registros» corrige y anula lo que cargó cualquiera en sus establecimientos (Registros.gs › regMio_).
 * Queda en BASE COMÚN › HISTORIAL. No envía correos. Se puede volver a correr: no duplica.
 */
function corrigeMacarena3011() { soloInterno_(arguments);
  const t = conLock_(() => {
    const sh = pBC_().getSheetByName('ACCESOS'), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(h => String(h).trim());
    let j = H.indexOf('CORRIGE');
    if (j < 0) { j = H.length; while (j > 0 && !H[j - 1]) j--; sh.getRange(5, j + 1).setValue('CORRIGE'); }
    const jN = H.indexOf('APELLIDO_Y_NOMBRE'), jE = H.indexOf('ESTADO'), V = sh.getRange(6, 1, Math.max(1, sh.getLastRow() - 5), Math.max(H.length, j + 1)).getValues();
    const i = V.findIndex(r => /schischke/i.test(String(r[jN])) && /^activ/i.test(String(r[jE]))); if (i < 0) return 'No encontré a Macarena Schischke activa en ACCESOS.';
    const antes = V[i][j] || ''; sh.getRange(6 + i, j + 1).setValue('Todo');
    pHistorial_(pBC_(), [[new Date(), 'ACCESOS', 'HZT, HMH', 'CORRIGE · Macarena Schischke', antes, 'Todo', 'Claude · pedido de Belén 30/11/2026']]);
    CacheService.getScriptCache().removeAll(['accesos', 'acc_hab', 'acc_hab_est']);
    return 'ACCESOS › CORRIGE (columna ' + (j + 1) + ') = «Todo» para Macarena (fila ' + (6 + i) + ').';
  });
  Logger.log(t); return t;
}

/**
 * 30/11/2026 · Una sola vez (Belén: «son trámites largos y voy a tardar»).
 * La inscripción como generador (RES-04) y la DDJJ de residuos (RES-05) pasan de 30 a 180 días (plazo «Planificar»):
 *   - en GES_REGLAS (para lo que entre de ahora en más) y
 *   - en las acciones abiertas que ya entraron (AC-0042 a AC-0047): PLAZO_DIAS 180 y FECHA_LIMITE = FECHA_ALTA + 180 días.
 * Se cambian solo esas celdas, con nota en HISTORIAL de la acción y en BASE COMÚN › HISTORIAL. No envía correos.
 */
function plazoTramites3011() { soloInterno_(arguments);
  const DIAS = 180, QUIEN = 'Claude · pedido de Belén 30/11/2026 (trámites largos)';
  const t = conLock_(() => {
    const bc = pBC_(), cam = [];
    // 1) Reglas
    const gs = bc.getSheetByName('GES_REGLAS'), GH = gs.getRange(5, 1, 1, gs.getLastColumn()).getValues()[0].map(String), jP = GH.indexOf('PLAZO_DIAS');
    pTabla_(gs, GH.length).forEach(r => { const id = limpio_(r.v[0]); if (['RES-04', 'RES-05'].indexOf(id) < 0 || jP < 0) return;
      if (Number(r.v[jP]) === DIAS) return; gs.getRange(r.fila, jP + 1).setValue(DIAS); cam.push([new Date(), 'GES_REGLAS', id, 'PLAZO_DIAS', r.v[jP], DIAS, QUIEN]); });
    // 2) Acciones abiertas de RES-04 y RES-05
    const as = bc.getSheetByName('GES_ACCIONES'), AH = as.getRange(5, 1, 1, as.getLastColumn()).getValues()[0].map(String), c = h => AH.indexOf(h);
    const hs = bc.getSheetByName('GES_HALLAZGOS'), HH = hs.getRange(5, 1, 1, hs.getLastColumn()).getValues()[0].map(String);
    const halReg = {}; pTabla_(hs, HH.length).forEach(r => { const cl = String(r.v[HH.indexOf('CLAVE')] || ''); if (/^REG\|RES-0[45]\|/.test(cl)) halReg[limpio_(r.v[0])] = cl; });
    pTabla_(as, AH.length).forEach(r => {
      const hal = limpio_(r.v[c('HALLAZGO')]), est = limpio_(r.v[c('ESTADO')]); if (!halReg[hal] || /hecha|eficaz|no se realiza/i.test(est)) return;
      const alta = r.v[c('FECHA_ALTA')] instanceof Date ? r.v[c('FECHA_ALTA')] : new Date(String(r.v[c('FECHA_ALTA')]).slice(0, 10) + 'T12:00:00');
      const lim = new Date(alta.getTime()); lim.setDate(lim.getDate() + DIAS); const limT = fISO_(lim);
      const antesP = r.v[c('PLAZO_DIAS')], antesL = r.v[c('FECHA_LIMITE')] instanceof Date ? fISO_(r.v[c('FECHA_LIMITE')]) : String(r.v[c('FECHA_LIMITE')]);
      as.getRange(r.fila, c('PLAZO_DIAS') + 1).setValue(DIAS); as.getRange(r.fila, c('FECHA_LIMITE') + 1).setValue(limT);
      if (c('HISTORIAL') >= 0) { const h0 = String(r.v[c('HISTORIAL')] || ''); as.getRange(r.fila, c('HISTORIAL') + 1).setValue((h0 ? h0 + '\n' : '') + fDMA_(new Date()) + ': plazo ' + antesP + ' → ' + DIAS + ' días (trámite largo), límite ' + antesL + ' → ' + limT + '.'); }
      if (c('ACTUALIZADO') >= 0) as.getRange(r.fila, c('ACTUALIZADO') + 1).setValue(fISO_(new Date()));
      cam.push([new Date(), 'GES_ACCIONES', limpio_(r.v[0]), 'PLAZO_DIAS / FECHA_LIMITE', antesP + ' / ' + antesL, DIAS + ' / ' + limT, QUIEN]);
    });
    if (cam.length) pHistorial_(bc, cam);
    return 'Plazos cambiados: ' + cam.length + ' (' + cam.map(x => x[2]).join(', ') + ').';
  });
  Logger.log(t); return t;
}

/**
 * 30/11/2026 · Una sola vez desde el editor (pedido de Belén: «son todos pendientes»).
 * En BASE COMÚN › ESTABLECIMIENTOS, para los establecimientos activos (HZT, HMH y HSST):
 *   RES_INSCRIPCION_GENERADOR = «No (pendiente)», RES_INSCRIPCION_VENCE = «No corresponde (sin inscripción)»,
 *   RES_DDJJ_ULTIMA = «No (pendiente)» y SIMULACRO_ULTIMO = «No (pendiente)».
 * Con «No» las reglas RES-04, RES-05 e INC-04 generan su hallazgo (antes, con «s/d (revisar)», no avisaban).
 * Deja el cambio en HISTORIAL y después trae los hallazgos al Plan de acción (lo mismo que «Traer de los módulos»).
 * No envía correos. Cuando haya una fecha real, se carga encima en la planilla o en el portal.
 */
function marcarPendientes3011() { soloInterno_(arguments);
  const VAL = { RES_INSCRIPCION_GENERADOR: 'No (pendiente)', RES_INSCRIPCION_VENCE: 'No corresponde (sin inscripción)',
    RES_DDJJ_ULTIMA: 'No (pendiente)', SIMULACRO_ULTIMO: 'No (pendiente)' };
  const t1 = conLock_(() => {
    const sh = pBC_().getSheetByName('ESTABLECIMIENTOS'), EH = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String), cam = [];
    const jE = EH.indexOf('ESTADO_EN_SISTEMA');
    pTabla_(sh, EH.length).forEach(r => {
      const cod = limpio_(r.v[0]); if (!cod || !/^activa/i.test(limpio_(r.v[jE]))) return;
      Object.keys(VAL).forEach(h => {
        const j = EH.indexOf(h); if (j < 0) return;
        const antes = limpio_(r.v[j]); if (antes && !/^s\/d/i.test(antes)) return;   // si ya hay un dato real, no se pisa
        sh.getRange(r.fila, j + 1).setValue(VAL[h]);
        cam.push([new Date(), 'ESTABLECIMIENTOS', cod, h, antes, VAL[h], 'Claude · pedido de Belén 30/11/2026 (son todos pendientes)']);
      });
    });
    if (cam.length) pHistorial_(pBC_(), cam);
    return 'Marcados como pendientes: ' + cam.length + ' dato(s).';
  });
  Logger.log(t1);
  const r = gesTraer_({});
  const t2 = 'Traer de los módulos: ' + JSON.stringify(r).slice(0, 1500);
  Logger.log(t2);
  return t1 + ' · ' + t2;
}

// 01/12/2026 · Medición de velocidad (solo lee): cuánto tarda cada parte del resumen del portal y del tablero de residuos
function medirResumenYResiduos0112() { soloInterno_(arguments);
  const t = (nom, f) => { const a = Date.now(); try { f(); } catch (e) { Logger.log(nom + ' ERROR ' + e.message); } Logger.log(nom + ': ' + ((Date.now() - a) / 1000).toFixed(1) + ' s'); };
  t('pEstablecimientos_', () => pEstablecimientos_());
  t('clavesEstados_', () => clavesEstados_());
  t('pResumenTrab_ (memoria)', () => pResumenTrab_(false));
  t('pDiagLista_', () => pDiagLista_());
  t('libro general MANIFIESTOS', () => { const g = SpreadsheetApp.openById(CFG.GENERAL), gm = g.getSheetByName('MANIFIESTOS'); gm.getRange(6, 1, gm.getLastRow() - 5, 12).getValues(); });
  t('pResumen_ completo (sin memoria)', () => pResumen_(true));
  t('resTablero_ completo (sin memoria)', () => resTablero_(true));
  t('resTablero_ (con memoria)', () => resTablero_(false));
}
// 02/12/2026 · Medición (solo lee): cuánto tarda cada parte del tablero de control (p_tablero)
function medirTablero0212() { soloInterno_(arguments);
  const t = (nom, f) => { const a = Date.now(); try { f(); } catch (e) { Logger.log(nom + ' ERROR ' + e.message); } Logger.log(nom + ': ' + ((Date.now() - a) / 1000).toFixed(1) + ' s'); };
  t('tbTablero_ (memoria)', () => tbTablero_(false));
  t('remRed_', () => remRed_(false));
  t('incTablero_', () => incTablero_(false));
  t('rnovAvisos_', () => rnovAvisos_());
  t('dacAvisos_', () => dacAvisos_());
}
