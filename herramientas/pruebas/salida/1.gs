
// --- funciones nuevas para comparar ---
let PERS_TODOS_N_ = null;
function persIndice_N_(soloHojas) {   // soloHojas (30/12/2026): lista de hojas a leer; sin ella, todas
  const bt = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BASE_TRABAJADORES_ID')), L = [];
  bt.getSheets().forEach(sh => { const hoja = sh.getName(); if (PERS_NO_HOJAS.indexOf(hoja) >= 0 || (soloHojas && soloHojas.indexOf(hoja.trim()) < 0) || sh.getLastRow() < 6) return;
    const H = bjCabTrab_(sh); if (H.indexOf('DNI') < 0) return;
    sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().forEach((v, i) => { const dni = String(v[H.indexOf('DNI')]).replace(/\D/g, ''); if (!dni) return;
      L.push({ hoja: hoja, fila: 6 + i, H: H, v: v, dni: dni, tokens: persTokens_(v[H.indexOf('APELLIDOS')] + ' ' + v[H.indexOf('NOMBRES')]) }); }); });
  return L;
}
function persTodos_N_() {   // filas de TODOS (22 columnas; la última es el establecimiento), una sola lectura por pedido
  if (PERS_TODOS_N_) return PERS_TODOS_N_;
  const T = pBT_().getSheetByName('TODOS'), n = T ? T.getLastRow() - 5 : 0;
  return PERS_TODOS_N_ = n > 0 ? T.getRange(6, 1, n, 22).getValues() : [];
}
function persIndiceDe_N_(dnis) {
  const pido = {}, donde = {}, hojas = {}; dnis.forEach(d => { d = String(d || '').replace(/\D/g, ''); if (d) pido[d] = true; });
  if (!Object.keys(pido).length) return [];
  persTodos_N_().forEach(r => { const d = String(r[1]).replace(/\D/g, ''); if (pido[d]) { donde[d] = true; hojas[String(r[21]).trim()] = true; } });
  // Un DNI que no está en TODOS (recién cargado, o escrito como texto) se busca en todo el libro
  const faltan = Object.keys(pido).filter(d => !donde[d]);
  if (faltan.length > 5) return persIndice_N_().filter(x => pido[x.dni]);
  faltan.forEach(d => pBT_().createTextFinder('^\\D*' + d.split('').join('[. ]?') + '\\D*$').useRegularExpression(true).findAll().forEach(c => {
    const h = c.getSheet().getName(); if (PERS_NO_HOJAS.indexOf(h) < 0) hojas[h.trim()] = true; }));
  const L = persIndice_N_(Object.keys(hojas)).filter(x => pido[x.dni]), hay = {}; L.forEach(x => hay[x.dni] = true);
  return Object.keys(donde).some(d => !hay[d]) ? persIndice_N_().filter(x => pido[x.dni]) : L;   // si algo no coincide, se lee todo como antes
}
function persBuscarBase_N_(texto, dni, cod) {
  dni = String(dni || '').replace(/\D/g, '');
  if (dni) { const L = persIndiceDe_N_([dni]); if (L.length) return persBuscar_(L, '', dni, cod); }
  const T = persTodos_N_(); if (!T.length) return persBuscar_(persIndice_N_(), texto, '', cod);
  const r = persBuscar_(T.map(v => ({ hoja: String(v[21]).trim(), dni: String(v[1]).replace(/\D/g, ''), tokens: persTokens_(v[2] + ' ' + v[3]) })).filter(x => x.dni), texto, '', cod);
  if (!r.p) return r;
  const p = persIndiceDe_N_([r.p.dni]).find(x => x.hoja.trim() === r.p.hoja); return p ? { p: p } : persBuscar_(persIndice_N_(), texto, '', cod);
}
let RAD_PIX_N_ = {};
function radPersIx_N_(dnis) {   // DNI › ficha (null si no está)
  const faltan = dnis.filter(d => d && !(d in RAD_PIX_N_));
  if (faltan.length) { faltan.forEach(d => RAD_PIX_N_[d] = null);
    persIndiceDe_N_(faltan).forEach(x => { const y = RAD_PIX_N_[x.dni]; if (!y || (y.hoja === 'SIN_ASIGNAR' && x.hoja !== 'SIN_ASIGNAR')) RAD_PIX_N_[x.dni] = x; }); }
  return RAD_PIX_N_;
}
function radBaseUno_N_(dni) { const x = radPersIx_N_([dni])[dni]; if (!x) return null; const b = radBaseDe_(x); Object.keys(b).forEach(f => { if (!b[f]) delete b[f]; }); return b; }
function radBaseOlvidar_N_() { RAD_PIX_N_ = {}; PERS_TODOS_N_ = null; try { CacheService.getScriptCache().removeAll(['rad_base_ix', 'rad_base_exp']); } catch (e) {} }
function radBaseExp_N_(per) {
  const dnis = Array.from(new Set(per.map(p => String(p.DNI || '').replace(/\D/g, '')).filter(Boolean)));
  if (!dnis.length) return {};
  let sello = ''; try { sello = String(DriveApp.getFileById(PropertiesService.getScriptProperties().getProperty('BASE_TRABAJADORES_ID')).getLastUpdated().getTime()); } catch (e) {}
  const g = sello ? cacheGet_('rad_base_exp') : null, ix = g && g.sello === sello ? g.ix : {};
  if (dnis.every(d => d in ix)) return ix;
  const faltan = dnis.filter(d => !(d in ix)); radPersIx_N_(faltan); faltan.forEach(d => { ix[d] = radBaseUno_N_(d); });
  if (sello) cachePut_('rad_base_exp', { sello: sello, ix: ix }, 21600);
  return ix;
}
function radDniBase_N_(dni) {
  dni = String(dni || '').replace(/\D/g, ''); if (dni.length < 6) return null;
  const b = radBaseUno_N_(dni); return b ? Object.assign({ dni: dni, nombre: '', cuil: '', email: '', telefono: '', funcion: '', servicio: '', servicios: '', titulo: '', matricula: '', est: '', estado: '' }, b) : null;
}
function radConBase_N_(per) {
  let ix = {}; try { ix = radBaseExp_N_(per); } catch (e) { return per; }
  return per.map(p => { const b0 = ix[String(p.DNI || '').replace(/\D/g, '')]; if (!b0) return Object.assign({}, p, { EN_BASE: 'No' });
    const b = Object.assign({ nombre: '', cuil: '', email: '', telefono: '', funcion: '', servicio: '', servicios: '', titulo: '', matricula: '', est: '', estado: '' }, b0), o = Object.assign({}, p, { EN_BASE: 'Sí', BASE_ESTADO: b.estado, BASE_EST: b.est });
    [['APELLIDO_Y_NOMBRE', b.nombre], ['CUIL', b.cuil], ['EMAIL', b.email], ['TELEFONO', b.telefono], ['FUNCION', b.funcion], ['SERVICIO', b.servicio], ['SERVICIOS', b.servicios || b.servicio], ['TITULO', b.titulo], ['MATRICULA', b.matricula]]
      .forEach(c => { if (c[1]) o[c[0]] = c[1]; else if (bjVacio_(o[c[0]])) o[c[0]] = ''; });
    return o; });
}
function radCruce_N_(cod, per) {
  const ix = radBaseIndice_N_(), norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return per.filter(p => !/^Baja/.test(p.ESTADO_DOSIMETRO)).map(p => {
    const d = String(p.DNI || '').replace(/\D/g, ''), b = d ? ix[d] : null, dif = [];
    let estado = !d ? 'sin_dni' : !b ? 'no_base' : /baja|traslado|renuncia|jubil|fallec/i.test(b.estado) ? 'baja' : b.est && b.est !== cod ? 'otro_est' : 'ok';
    if (b) {
      if (b.nombre && norm(b.nombre) !== norm(p.APELLIDO_Y_NOMBRE)) dif.push(['APELLIDO_Y_NOMBRE', p.APELLIDO_Y_NOMBRE, b.nombre]);
      if (b.cuil && String(b.cuil).replace(/\D/g, '') !== String(p.CUIL || '').replace(/\D/g, '')) dif.push(['CUIL', p.CUIL, b.cuil]);
      if (b.servicio && norm(b.servicio) !== norm(p.SERVICIO)) dif.push(['SERVICIO', p.SERVICIO, b.servicio]);
      if (b.funcion && norm(b.funcion) !== norm(p.FUNCION)) dif.push(['FUNCION', p.FUNCION, b.funcion]);
      if (estado === 'ok' && dif.length) estado = 'difiere';
    }
    return { id: p.ID, nombre: p.APELLIDO_Y_NOMBRE, dni: d, estado: estado, base: b, dif: dif };
  });
}
function radSugeridas_N_(cod) {
  const ya = {}; radLeer_('PERSONAL_EXPUESTO', RAD.H_PER).forEach(p => ya[String(p.DNI).replace(/\D/g, '')] = true);
  return persTodos_N_().filter(r => limpio_(r[21]) === cod && !/baja|traslado/i.test(r[19]) && r[1] !== '' && !ya[String(r[1]).replace(/\D/g, '')] &&
    /radiol|rayos|imagen|bioim|tomogr|mamogr|hemodin|odont|radiof/i.test([r[5], r[6], r[7]].join(' ')))
    .slice(0, 80).map(r => ({ dni: String(r[1]).replace(/\D/g, ''), cuil: limpio_(r[0]), nombre: [r[2], r[3]].filter(Boolean).join(', '), funcion: limpio_(r[5] || r[6]), servicio: limpio_(r[7]) }));
}
function radBaseIndice_N_() {
  const ix = {};
  persTodos_N_().forEach(r => { const d = String(r[1]).replace(/\D/g, ''); if (d) ix[d] = { dni: d, cuil: limpio_(r[0]), nombre: [r[2], r[3]].filter(Boolean).join(', '),
    funcion: limpio_(r[5] || r[6]), servicio: limpio_(r[7]), est: limpio_(r[21]), estado: limpio_(r[19]) }; });
  return ix;
}
function radDetalle_N_(cod) {
  cod = limpio_(cod); const D = radDatos_(), hoy = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const de = l => l.filter(x => x.ESTABLECIMIENTO === cod);
  const docs = de(D.doc).filter(d => d.ESTADO !== 'Anulado');
  const req = D.req.filter(r => r.ACTIVO !== 'No').map(r => ({ id: r.ID, alcance: r.ALCANCE, requisito: r.REQUISITO, norma: r.NORMA, como: r.COMO_SE_CUMPLE, docTipo: r.DOC_TIPO,
    docs: r.DOC_TIPO ? docs.filter(d => d.TIPO === r.DOC_TIPO && d.ESTADO === 'Vigente').map(d => ({ titulo: d.TITULO, archivo: d.ARCHIVO, vence: d.VENCE })) : null }));
  const mov = radLeer_('MOVIMIENTOS', RAD.H_MOV).filter(m => limpio_(m.ESTABLECIMIENTO) === cod).slice(-200).reverse();
  return { ok: true, cod: cod, hoy: hoy, resumen: radResumenEst_(cod, D, hoy), personal: radConBase_N_(de(D.per)), movimientos: mov,
    controles: de(D.con).sort((a, b) => String(b.PERIODO).localeCompare(String(a.PERIODO))), meses: radBims_(6, 1),   // últimos 6 bimestres (un año)
    eventos: de(D.eve).reverse(), salas: de(D.sal).map(s => Object.assign(s, { hab: radEstadoFecha_(s.HABILITACION_VENCE, hoy), lev: radEstadoFecha_(s.LEVANTAMIENTO_PROXIMO, hoy), cc: radEstadoFecha_(s.CONTROL_CALIDAD_PROXIMO, hoy) })),
    documentos: docs.reverse(), requisitos: req, sugeridas: radSugeridas_N_(cod), cruce: radCruce_N_(cod, de(D.per)), sitios: radSitiosEst_(cod, D.sit),
    listas: { rxSitio: RAD.RX_SITIO, sectores: RAD.SECTORES, tiposDosi: RAD.TIPOS_DOSI, estadosDosi: RAD.ESTADOS_DOSI, tiposEve: RAD.TIPOS_EVE, equipos: RAD.EQUIPOS, tiposDoc: RAD.TIPOS_DOC, estadosInv: RAD.ESTADOS_INV, causasInv: RAD.CAUSAS_INV },
    investigaciones: de(D.inv).reverse(),
    dosis: de(D.dos).filter(d => d.ESTADO !== 'Anulado').sort((a, b) => String(b.PERIODO_HASTA).localeCompare(String(a.PERIODO_HASTA)) || String(a.APELLIDO_Y_NOMBRE).localeCompare(String(b.APELLIDO_Y_NOMBRE))),
    cubiertos: radMesesCubiertos_(D.dos, cod), limites: { anual: RAD.LIM_ANUAL, periodo: RAD.LIM_PERIODO },
    mksCorreo: typeof radMksCorreo_ === 'function' ? radMksCorreo_() : '', carpeta: radCarpetaEst_(cod).getUrl(), carpetaDosimetria: radCarpetaEst_(cod, ['Dosimetría']).getUrl(), libro: pRad_().getUrl() };
}
function pDiagCapacitacion_N_(cod, bt, filas) {
  if (bt) return pDiagCapacitacionCalc_N_(cod, bt, filas);
  const c = CacheService.getScriptCache(), k = 'diag_cap_' + limpio_(cod); try { const v = c.get(k); if (v) return JSON.parse(v); } catch (e) {}
  const o = pDiagCapacitacionCalc_N_(cod); try { c.put(k, JSON.stringify(o), 10800); } catch (e) {} return o;
}
function pDiagCapacitacionCalc_N_(cod, bt, filas) {
  const sh = filas ? null : (bt || pBT_()).getSheetByName(limpio_(cod)); if (!sh && !filas) return null;
  const cap = pDiagCapResiduos_(), desde = Utilities.formatDate(new Date(Date.now() - 365 * 864e5), TZ, 'yyyy-MM-dd');
  const act = (filas || pFilasTrab_(sh).map(f => f.v)).filter(v => v[19] === 'Activo' || v[19] === '');
  const ok = v => { const f = cap[pDni_(v[1])]; return !!f && f >= desde; };
  const lim = act.filter(v => DIAG_LIMPIEZA.test([v[5], v[6], v[7]].join(' ')));
  const pct = (a, b) => b ? Math.round(1000 * a / b) / 10 : '';
  const res = { activos: act.length, capacitados: act.filter(ok).length, limpieza: lim.length, limpiezaCap: lim.filter(ok).length, alguna: act.filter(v => cap[pDni_(v[1])]).length };
  res.pct = pct(res.capacitados, res.activos); res.pctLimpieza = pct(res.limpiezaCap, res.limpieza);
  // Sugerencia para el punto PER06 (personal de residuos capacitado en el último año)
  const base = res.limpieza ? res.pctLimpieza : res.pct;
  res.sugerencia = base === '' ? '' : base >= 70 ? 'Cumple' : base > 0 ? 'Parcial' : 'No cumple';
  return res;
}
function pDiagTablero_N_() {
  const c = CacheService.getScriptCache(), k = cacheGet_('diag_tablero'); if (k) return k;   // 30/11/2026: memoria comprimida en partes
  const dg = pDG_(), items = pDiagItems_(true), porId = {}; items.forEach(i => porId[i.ID] = i);
  const ult = pDiagLista_(), ids = {}; Object.keys(ult).forEach(cod => ids[ult[cod].ID_DIAG] = cod);
  const E = pEstablecimientos_(), nombres = {}, areas = {}; E.filas.forEach(f => { nombres[limpio_(f.v[0])] = f.v[1]; areas[limpio_(f.v[0])] = f.v[4]; });
  const hall = [], porEst = {}, l8 = { poe: {}, vacuna: {}, capac: {}, formacion: {} }, cierre = {};
  pTabla_(dg.getSheetByName('RESPUESTAS'), DIAG_H_RESP.length).forEach(r => {
    const cod = ids[r.v[0]]; if (!cod) return;
    const it = porId[r.v[3]]; if (!it) return;
    const resp = { resp: r.v[4], valor: r.v[5] };
    // Línea 8
    if (it.ID === 'PER05') l8.poe[cod] = r.v[5];
    if (it.ID === 'PER02') l8.vacuna[cod] = r.v[5];
    if (it.ID === 'PER06') l8.capac[cod] = r.v[4];
    if (it.ID === 'PER07') String(r.v[5] || '').split('|').filter(Boolean).forEach(x => l8.formacion[x] = (l8.formacion[x] || 0) + 1);
    if (/^CIE0[123]$/.test(it.ID)) { const m = cierre[it.ID] = cierre[it.ID] || {}; String(r.v[5] || '').split('|').filter(Boolean).forEach(x => m[x] = (m[x] || 0) + 1); }
    const v = pDiagValor_(it, resp); if (v == null) return;
    const grav = it.TIPO === 'CPN' ? (resp.resp === 'No cumple' ? 1 : resp.resp === 'Parcial' ? 0.5 : 0) : it.TIPO === 'ESCALA' ? (pNivel_(resp.valor) <= 3 ? 1 - v : 0) : 1 - v;
    if (!grav) return;
    const q = pDiagCuadrante_(it, grav >= 1 || (it.TIPO === 'ESCALA' && pNivel_(resp.valor) <= 2) ? 1 : grav);
    hall.push({ cod: cod, sitio: r.v[2], id: it.ID, item: it.ITEM, seccion: it.SECCION, resp: it.TIPO === 'CPN' ? r.v[4] : r.v[5], obs: r.v[6], fotos: String(r.v[7] || '').split(' | ').filter(Boolean), q: q, grav: grav, critico: it.CRITICO === 'Sí', meta: it.META_L8 });
    const p = porEst[cod] = porEst[cod] || { Q1: 0, Q2: 0, Q3: 0, Q4: 0 }; p[q]++;
  });
  const est = Object.keys(ult).map(cod => ({ cod: cod, nombre: nombres[cod] || cod, area: areas[cod] || '', fecha: ult[cod].FECHA, estado: ult[cod].ESTADO, pct: ult[cod].PORCENTAJE, msn: ult[cod].MATRIZ_MSN, criticos: ult[cod].CRITICOS_NO_CUMPLE, q: porEst[cod] || { Q1: 0, Q2: 0, Q3: 0, Q4: 0 } }));
  const n = est.length, cuenta = (m, f) => Object.keys(m).filter(k => f(m[k])).length;
  // Meta 6 con el registro de capacitaciones (todos los establecimientos, no solo los diagnosticados)
  let regAct = 0, regCap = 0, regLim = 0, regLimCap = 0;
  try { const bt = pBT_(), por = {}; persTodos_N_().forEach(v => { if (v[1] !== '') (por[limpio_(v[21])] = por[limpio_(v[21])] || []).push(v); });
    E.filas.forEach(f => { const r = pDiagCapacitacion_N_(limpio_(f.v[0]), bt, por[limpio_(f.v[0])]); if (!r) return; regAct += r.activos; regCap += r.capacitados; regLim += r.limpieza; regLimCap += r.limpiezaCap; const e = est.find(x => x.cod === limpio_(f.v[0])); if (e) e.cap = r; }); } catch (e) {}
  const out = { ok: true, establecimientos: est, hallazgos: hall, totalEstablecimientos: E.filas.length, cierre: cierre,
    l8: { evaluados: n, poeTodos: cuenta(l8.poe, v => v === 'Todos'), poeResp: Object.keys(l8.poe).length, vacunaCompleta: cuenta(l8.vacuna, v => v === 'Cobertura completa'), vacunaResp: Object.keys(l8.vacuna).length,
      capacitados: cuenta(l8.capac, v => v === 'Cumple'), capacResp: Object.keys(l8.capac).length, formacion: l8.formacion,
      registro: { activos: regAct, capacitados: regCap, limpieza: regLim, limpiezaCap: regLimCap } },
    actualizado: new Date().toISOString() };
  cachePut_('diag_tablero', out, 1800);
  return out;
}
function medirVelTemporal() {
  const L = [], T = (n, f) => { const t = Date.now(); let r; try { r = f(); } catch (e) { r = 'ERR ' + e.message + ' ' + String(e.stack).slice(0, 200); } L.push(n + ': ' + (Date.now() - t) + ' ms' + (typeof r === 'string' ? ' [' + r.slice(0, 500) + ']' : '')); return r; };
  const J = x => JSON.stringify(x), igual = (n, a, b) => { const x = J(a), y = J(b); let i = 0; if (x !== y) while (x[i] === y[i]) i++; L.push('   ' + n + (x === y ? ' IGUAL (' + String(x).length + ')' : ' DISTINTO en ' + i + ' largo ' + String(x).length + '/' + String(y).length)); };
  const todo = T('viejo persIndice', () => persIndice_());
  const per = radDatos_().per;
  // Radiaciones: primero lo nuevo, sin memoria
  radBaseOlvidar_(); radBaseOlvidar_N_();
  const n1 = T('nuevo rad detalle HMH', () => radDetalle_N_('HMH')), n2 = T('nuevo rad detalle HZT', () => radDetalle_N_('HZT')), n3 = T('nuevo rad detalle HSST', () => radDetalle_N_('HSST'));
  const nb = T('nuevo expuestos', () => radConBase_N_(per));
  radBaseOlvidar_(); RAD_PIX_ = (() => { const ix = {}; todo.forEach(x => { const y = ix[x.dni]; if (!y || (y.hoja === 'SIN_ASIGNAR' && x.hoja !== 'SIN_ASIGNAR')) ix[x.dni] = x; }); return ix; })();
  igual('detalle HMH', radDetalle_('HMH'), n1); igual('detalle HZT', radDetalle_('HZT'), n2); igual('detalle HSST', radDetalle_('HSST'), n3); igual('expuestos', radConBase_(per), nb);
  // Búsqueda por DNI y por nombre
  const m = [3, 700, 2500, 4100, 6900].map(i => todo[i % todo.length]);
  m.forEach((x, i) => { const nom = persVal_(x, 'APELLIDOS') + ' ' + persVal_(x, 'NOMBRES'), cod = i % 2 ? x.hoja : 'HMH';
    if (i < 3) igual('dni ' + i, radDniBase_(x.dni), T('nuevo dni', () => radDniBase_N_(x.dni)));
    igual('buscar ' + i, persBuscar_(todo, nom, '', cod), T('nuevo nombre', () => persBuscarBase_N_(nom, '', cod))); });
  igual('nombre corto', persBuscar_(todo, 'gonzalez maria', '', 'HMH'), persBuscarBase_N_('gonzalez maria', '', 'HMH'));
  igual('no existe', persBuscar_(todo, 'zzz yyy', '1234567', 'HMH'), T('nuevo no existe', () => persBuscarBase_N_('zzz yyy', '1234567', 'HMH')));
  T('buscador encuentra', () => { const d = m[2].dni; return 'hojas ' + pBT_().createTextFinder('^\\D*' + d.split('').join('[. ]?') + '\\D*$').useRegularExpression(true).findAll().map(c => c.getSheet().getName()).join(',') + ' · real ' + m[2].hoja; });
  // Diagnóstico
  const c = CacheService.getScriptCache(), quita = () => ['diag_tablero'].forEach(k => { try { cachePut_(k, null, 1); } catch (e) {} c.remove(k); });
  quita(); const dn = T('nuevo diag', () => pDiagTablero_N_()); quita(); const dv = T('viejo diag', () => pDiagTablero_()); [dn, dv].forEach(x => { if (x) delete x.actualizado; }); igual('diagnóstico', dv, dn);
  Logger.log(L.join('\n'));
}
