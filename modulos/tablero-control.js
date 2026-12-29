// ------------------------------------------------------------------ Tablero de control (inicio) · versión 2 (06/11/2026)
// Pedido de Belén: «no me permite saber de manera rápida qué está pasando, cómo está todo; es difícil de ver; no integra todos los ejes».
// Una sola fuente: cada aviso de los 11 ejes (12 · Ergonomía estuvo del 09/11 al 30/11/2026; en pausa) se arma acá como un «hallazgo del tablero» {eje, col, n, t, h, dep, fecha}.
// De esa lista salen la frase del día, los números, el mapa ejes × establecimientos, «Hoy, primero esto» y los próximos 30 días.
// Solo lee lo que ya traen p_tablero, p_res_tablero, p_rad_tablero, p_inc_tablero, p_sin_est y el tablero de capacitaciones (c_tablero).
// No cambia el Apps Script. Lo que el dato no trae por sitio (tanques, canillas, siniestros, radiaciones…) queda en la columna del hospital.

const TC_CAPS = { HZT: 'CAPS red Trelew', HSST: 'CAPS HSST (Rawson)' };   // hospitales cuyos CAPS van en una columna propia
const TC_EJES = [
  ['1', 'Residuos', 'recycling', '#res'], ['2', 'Agua', 'water_drop', '#agua'], ['3', 'Plagas', 'pest_control', '#plagas'],
  ['4', 'Cocinas', 'soup_kitchen', '#coc'], ['5', 'Radiaciones', 'radiology', '#rad'], ['6', 'Infraestructura', 'domain', '#m8'],
  ['7', 'Incendio', 'fire_extinguisher', '#inc'], ['8', 'Personal y RAR', 'personal_injury', '#sin'], ['9', 'Capacitaciones', 'school', '#cap'],
  ['10', 'Documentos', 'folder_open', '#docest'], ['11', 'Plan de acción', 'task_alt', '#ges']];   // 30/11/2026: 12 · Ergonomía en pausa (decisión de Belén): sale del mapa; el módulo y sus datos siguen en el menú
// 30/11/2026: ejes en construcción sin datos: «En armado: falta X» (celeste, no gris)
const TC_ARMADO = { '4': 'En armado: falta el relevamiento BPM', '5': 'En armado: faltan salas y habilitaciones', '6': 'En armado: falta el RGRL' };
const TC = { ver: '', dep: '', todos: false, sin: null, sinPidio: false, inc: false, cap: false, rad: false, hist: null, histPidio: false, guardado: '', t0: Date.now() };
const TC_NIV = { er: 0, wa: 1, av: 2 };
// 30/11/2026 · Indicadores de gestión: los calcula el Apps Script todas las madrugadas (Indicadores.gs › BASE COMÚN › INDICADORES); acá solo se leen (p_ind_tabla)
const TCI = { d: null, pidio: 0, falta: false, sel: '' };
const TCI_SEM = { 'Bien': 'ok', 'A mirar': 'wa', 'Mal': 'er', 'Sin datos': 'gr' };
const TCI_URL = 'https://docs.google.com/spreadsheets/d/1rjKzrfo3KGTyKgyaCEKV0B15ZSi8b1j0zIAY8wAgYwQ/edit';
const tciNum = v => typeof v === 'number' ? v : (String(v).trim() !== '' && !isNaN(Number(String(v).replace(',', '.'))) ? Number(String(v).replace(',', '.')) : null);
const tciValor = r => { const n = tciNum(r.valor); if (n === null) return 's/d'; const t = n.toLocaleString('es-AR', { maximumFractionDigits: 1 }); return r.uni === '%' ? t + ' %' : t + ' ' + r.uni; };
function tciHtml(cols) {
  if (!TCI.d) TCI.d = LS.get('tcInd', null);
  const D = TCI.d, cab = '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline"><h2 style="font-size:17px;margin:0">Indicadores de gestión</h2><a class="peq" style="font-weight:700" href="' + TCI_URL + '" target="_blank" rel="noopener">Abrir la hoja ↗</a></div>';
  if (!D || !D.filas) return '<section class="card" id="tcInd" style="margin-top:16px;display:flex;flex-direction:column;gap:10px">' + cab + '<div class="mu peq">' + (TCI.falta ? 'Se ven cuando se publique la versión nueva del Apps Script «Sistema HyS» (Indicadores.gs con p_ind_tabla). Mientras tanto están en la hoja INDICADORES de BASE COMÚN.' : 'Cargando…') + '</div></section>';
  const hosp = Array.from(new Set(cols.filter(c => !c.caps).map(c => c.cod))), ver = TC.ver ? String(TC.ver).split('·')[0] : '', H = ver ? hosp.filter(h => h === ver) : hosp;
  const por = {}; D.filas.forEach(r => por[r.est + '|' + r.cod] = r);
  const cods = []; D.filas.forEach(r => { if (!cods.some(c => c.cod === r.cod)) cods.push({ cod: r.cod, ind: r.ind, eje: r.eje }); });
  let ejeAnt = '';
  const filas = cods.map(c => { const sep = c.eje !== ejeAnt ? '<tr><th colspan="' + (H.length + 1) + '" style="padding-top:10px">' + esc(c.eje) + '</th></tr>' : ''; ejeAnt = c.eje;
    return sep + '<tr><td class="eje" style="font-size:13.5px;font-weight:600;color:var(--az)">' + esc(c.ind) + ' <span class="mu peq">' + esc(c.cod) + '</span></td>' + H.map(h => { const r = por[h + '|' + c.cod];
      if (!r) return '<td><span class="tcCel gr">—</span></td>'; const k = h + '|' + c.cod, cl = TCI_SEM[r.sem] || 'gr';
      return '<td><button type="button" class="tcCel ' + cl + '" data-tci="' + esc(k) + '" style="width:100%;border:0;cursor:pointer;font:inherit;font-size:13px;font-weight:700' + (TCI.sel === k ? ';outline:2px solid var(--az)' : '') + '" aria-label="' + esc(c.ind + ' · ' + h + ': ' + tciValor(r) + ' (' + r.sem + ')') + '">' + esc(tciValor(r)) + '</button></td>'; }).join('') + '</tr>'; }).join('');
  let det = '<div class="mu peq">Tocá un valor para ver el detalle: qué está fuera de meta y cómo viene en los últimos días.</div>';
  const R = TCI.sel ? por[TCI.sel] : null;
  if (R) { const serie = (D.hist && D.hist[TCI.sel]) || [], nums = serie.map(x => tciNum(x[1]));
    det = '<div style="display:flex;flex-direction:column;gap:6px"><b style="color:var(--az);font-size:14.5px">' + esc(R.est + ' · ' + R.ind) + '</b>' +
      '<span>' + esc(tciValor(R)) + ' · <b>' + esc(R.sem) + '</b>' + (R.meta !== '' && R.meta != null ? ' · meta ' + esc(String(R.meta)) + (R.uni === '%' ? ' %' : '') : '') + (R.den !== '' && R.den != null ? ' · ' + esc(String(R.num)) + ' de ' + esc(String(R.den)) : '') + '</span>' +
      (R.det ? '<span class="peq">' + esc(R.det) + '</span>' : '') +
      (nums.filter(n => n !== null).length > 1 ? tcBarras(nums, serie.map(x => x[0].slice(8, 10) + '/' + x[0].slice(5, 7)), '#5894A7', 'Valores de los últimos días') : '<span class="mu peq">Cómo viene: se ve a partir del segundo día calculado.</span>') + '</div>'; }
  return '<section class="card" id="tcInd" style="margin-top:16px;display:flex;flex-direction:column;gap:10px">' + cab +
    '<span class="mu peq">Calculados el ' + esc(String(D.fecha || '').split('-').reverse().join('/')) + ' (todas las madrugadas, a las 2 h). Verde = en meta · amarillo = a mirar · rojo = fuera de meta · gris = s/d (falta el dato).</span>' +
    '<div class="tcMapa"><table style="min-width:' + (260 + H.length * 120) + 'px"><thead><tr><th>Indicador</th>' + H.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + filas + '</tbody></table></div>' +
    '<div id="tciDet" style="border-top:1px solid #EEF2F4;padding-top:10px">' + det + '</div></section>';
}
const tcEsCaps = t => /(^|[^a-z])caps([^a-z]|$)/i.test(String(t || ''));
// 08/11/2026: en la red Trelew los CAPS se llaman sin «CAPS» (Amaya, Corradi…): se reconocen por el TIPO_SITIO «CAPS» de los lugares de incendio (BASE COMÚN)
const tcNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*?\)/g, '').replace(/\bcaps\b/g, '').replace(/\bcentro de salud\b/g, '').replace(/\b(dr|dra|ing|ingeniero)\b\.?/g, '').replace(/\s+/g, ' ').trim();   // 30/11/2026: también sin «Centro de Salud», «Dr.» ni «Ing.»
let TC_CAPSSET = null;
// 30/11/2026: la fuente principal es BASE COMÚN › SITIOS (TIPO «CAPS», con nombre oficial y REFES), que llega con los indicadores (p_ind_tabla › caps);
// los lugares de incendio con TIPO_SITIO «CAPS» se suman. Así un CAPS sin extintores cargados igual va a la columna de CAPS.
function tcCapsSet() {
  const L = [];
  const I = (typeof TCI !== 'undefined' && TCI.d && TCI.d.caps) ? TCI.d.caps : null;
  if (I) I.forEach(c => c.nombres.forEach(n => L.push(c.cod + '|' + tcNorm(n))));
  if (INCT && INCT.lugares) INCT.lugares.filter(l => /^caps$/i.test(String(l.tipo || ''))).forEach(l => L.push(l.cod + '|' + tcNorm(l.sitio)));
  if (L.length) { TC_CAPSSET = new Set(L); LS.set('tcCaps', L); }
  else if (!TC_CAPSSET) TC_CAPSSET = new Set(LS.get('tcCaps', []) || []);
  return TC_CAPSSET;
}
const tcCol = (cod, lugar, tipo) => TC_CAPS[cod] && (tcEsCaps(lugar) || /^caps$/i.test(String(tipo || '')) || tcCapsSet().has(cod + '|' + tcNorm(String(lugar || '').split(' · ')[0]))) ? cod + '·CAPS' : cod;
const tcDias = f => { if (!f) return null; const d = new Date(String(f).slice(0, 10) + 'T12:00:00'); return isNaN(d) ? null : Math.round((d - new Date(new Date().toISOString().slice(0, 10) + 'T12:00:00')) / 864e5); };
const tcEsPlagas = a => a.origen === 'Plagas' || a.origen === 'Plagas (MIPyV)';
const tcEsPlan = a => !tcEsPlagas(a) && a.origen !== 'Agua';   // agua NO APTA y muestreos van en 2 · Agua
// 11 · Plan de acción (09/11/2026): las acciones del Plan de acción (BASE COMÚN › GES_ACCIONES, las mismas de #ges; GESD de modulos/gestion.js)
const tcGesListo = () => typeof GESD !== 'undefined' && !!GESD && !!GESD.ok;
const tcEsHys = r => /hys|higiene|pellegrini|bel[eé]n/i.test(String(r || ''));
const tcPlanGes = () => tcGesListo() ? GESD.acciones.filter(a => a.abierta || a.verificar).map(a => ({ id: a.ID, cod: a.ESTABLECIMIENTO, donde: a.SITIO, limite: String(a.FECHA_LIMITE || '').slice(0, 10), vencida: !!a.vencida,
  abierta: !!a.abierta, verificar: !!a.verificar, sinRespuesta: !!a.sinRespuesta, estado: a.ESTADO, que: a.ACCION, modulo: a.MODULO, resp: (typeof gesTieneResp === 'function' ? gesTieneResp(a) : !!a.RESPONSABLE) ? a.RESPONSABLE : '' })) : [];
// 24/11/2026: ¿ya llegaron los datos del eje? Mientras no, el eje dice «Cargando…» (antes decía «Al día» y el Plan de acción «0 / 0» los primeros segundos)
const tcEjeListo = e => ({ '5': !!RADT, '7': !!INCT, '8': !!TC.sin, '9': !!CAPT, '11': tcGesListo(), '12': typeof ERG === 'undefined' || !!ERG })[e] !== false;
const tcCorto = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
const tcMesTxt = m => { const n = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return m ? n[Number(String(m).slice(5, 7)) - 1] + ' ' + String(m).slice(0, 4) : ''; };

function tcEstilos() {
  if (document.getElementById('tcCss')) return;
  const s = document.createElement('style'); s.id = 'tcCss';
  s.textContent = '.tcFrase{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.tcFrase .ms{font-size:34px}.tcFrase p{margin:0}' +
    '.tcCols{display:flex;gap:6px;flex-wrap:wrap}.tcCols button{font:inherit;font-size:13.5px;font-weight:700;border-radius:999px;padding:8px 14px;border:1px solid var(--ln);background:#fff;color:var(--az);cursor:pointer;min-height:40px}.tcCols button.on{background:var(--az);border-color:var(--az);color:#fff}' +
    '.tcGrid{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;margin-top:14px}.tcMain{flex:999 1 620px;min-width:0}.tcSide{flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:16px}' +
    '.tcMapa{overflow-x:auto}.tcMapa table{border-collapse:separate;border-spacing:5px;width:100%;min-width:900px}.tcMapa th{font-size:11.5px;letter-spacing:.6px;text-transform:uppercase;color:var(--mu);text-align:left;padding:2px 4px;font-weight:800}' +
    '.tcMapa th a{color:var(--mu);text-decoration:none}.tcMapa th a:hover{color:var(--az);text-decoration:underline}.tcMapa th.sel,.tcMapa th.sel a{color:var(--az)}' +
    '.tcMapa td.eje{position:sticky;left:0;background:#fff;z-index:1;min-width:170px;padding:2px 4px}.tcMapa td.eje a{display:flex;gap:8px;align-items:center;text-decoration:none;color:var(--az);font-weight:700;font-size:14px}.tcMapa td.eje .ms{color:var(--pa);font-size:20px}.tcMapa td.eje small{display:block;font-size:11.5px;font-weight:700}' +
    '.tcCel{display:flex;gap:6px;align-items:center;border-radius:8px;padding:8px 10px;font-size:13px;font-weight:600;text-decoration:none;min-height:30px;line-height:1.25}.tcCel .ms{font-size:16px;flex:none}' +
    '.tcCel.er{background:#F8E3DE;color:#8E2A17}.tcCel.wa{background:#FBF0DC;color:#7A4800}.tcCel.av{background:#E7F0F3;color:#2E5E70}.tcCel.ok{background:#E3F1E8;color:#185A37}.tcCel.gr{background:#EEF2F4;color:#55656D}.tcCel:hover{outline:2px solid var(--pa)}' +
    'td.dim .tcCel{opacity:.45}.tcLey{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--mu)}.tcLey span{display:flex;gap:4px;align-items:center}.tcLey .ms{font-size:16px}' +
    '.tcHoy a.fila{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid #EEF2F4;text-decoration:none;color:inherit}.tcHoy a.fila>.ms{font-size:22px;flex:none}.tcHoy a.fila b{display:block;font-size:14px;color:var(--az)}.tcHoy a.fila small{display:block;font-size:12.5px;color:var(--mu)}.tcHoy a.fila i{display:block;font-style:normal;font-size:11.5px;font-weight:800;margin-top:2px}' +
    '.tcAg{display:flex;gap:12px;align-items:center;padding:7px 0;border-top:1px solid #EEF2F4;text-decoration:none;color:inherit}.tcAg>span:first-child{display:flex;flex-direction:column;align-items:center;width:46px;flex:none;background:#EAF2F5;border-radius:8px;padding:4px 0;color:var(--az)}.tcAg>span:first-child b{font-size:17px}.tcAg>span:first-child small{font-size:11px;text-transform:uppercase}.tcAg b{color:var(--az);font-size:13.5px}.tcAg small{display:block;color:var(--mu);font-size:12.5px}' +
    '.tcBar{display:flex;gap:8px;align-items:flex-end;height:110px}.tcBar>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%;min-width:0}.tcBar>div span{font-size:11px;font-weight:700}.tcBar>div i{display:block;width:100%;border-radius:4px 4px 0 0}.tcBarL{display:flex;gap:8px;font-size:11px;color:var(--mu)}.tcBarL span{flex:1;text-align:center;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.tcPie{display:flex;justify-content:center;margin:22px 0 8px}.tcPie img{width:75%;max-width:620px;height:auto}';
  document.head.appendChild(s);
}

// Pide (una sola vez por sesión, sin bloquear) lo que el tablero necesita además de p_tablero; al llegar, redibuja si se sigue en el inicio
function tcPedirExtras() {
  if (!REST) REST = LS.get('resTab', null);
  const otra = () => { if (/^#?(inicio|mapa)?$/.test(location.hash) && $('ov').hidden) inicio(); };
  // 27/11/2026: se vuelven a pedir si pasaron más de 5 minutos (antes, una sola vez por sesión)
  const vence = k => !TC[k] || (typeof TC[k] === 'number' && Date.now() - TC[k] > 300000);
  if (vence('rad')) { TC.rad = Date.now(); api('p_rad_tablero', {}, 180000).then(r => { if (r && r.ok) { RADT = r; otra(); } }).catch(() => {}); }
  // 29/12/2026: al llegar un dato nuevo, INCT se vacía y «Lugares» quedaba en «Leyendo…» hasta 5 minutos: se vuelve a pedir si no hay ninguno en camino
  if (vence('inc') || (!INCT && !TC.incP && !TC.incF)) { TC.inc = Date.now(); TC.incP = true; api('p_inc_tablero', {}, 180000).finally(() => { TC.incP = false; }).then(r => { TC.incF = !(r && r.ok !== false && r.lugares); if (!TC.incF) { INCT = r; otra(); } lugRedibujar(); }).catch(() => { TC.incF = true; lugRedibujar(); }); }
  if (vence('sinPidio')) { TC.sinPidio = Date.now(); const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5);
    api('p_sin_est', { desde: d.toISOString().slice(0, 10), hasta: new Date().toISOString().slice(0, 10), est: '' }, 180000).then(r => { if (r && r.ok) { TC.sin = r; otra(); } }).catch(() => {}); }
  if (!TC.ges && typeof GESD !== 'undefined' && (!GESD || typeof GES_T === 'undefined' || Date.now() - GES_T > 300000)) { TC.ges = true;   // 11 · Plan de acción (09/11/2026)
    api('p_ges_datos', {}, 180000).then(r => { if (r && r.ok) { GESD = r; if (typeof GES_T !== 'undefined') GES_T = Date.now(); otra(); } }).catch(() => {}); }
  if (false && !TC.ergo && typeof ergCargar === 'function') {   // 30/11/2026: Ergonomía en pausa, no se pide
   TC.ergo = true; ergCargar().then(() => otra()).catch(() => {}); }   // 12 · Ergonomía (09/11/2026)
  if (!TCI.pidio || Date.now() - TCI.pidio > 300000) { TCI.pidio = Date.now(); api('p_ind_tabla', {}, 60000).then(r => { if (r && r.ok) { TCI.d = r; TCI.falta = false; LS.set('tcInd', r); } else TCI.falta = true; otra(); }).catch(() => {}); }   // indicadores (30/11/2026)
  if (vence('histPidio')) { TC.histPidio = Date.now(); api('p_tc_hist', {}, 60000).then(r => { if (r && r.ok) TC.hist = r.filas || []; else { TC.hist = []; TC.histFalta = true; } otra(); }).catch(() => { TC.hist = []; TC.histFalta = true; }); }
  if (vence('eqPidio')) { TC.eqPidio = Date.now(); api('p_eq_datos', {}, 60000).then(r => { if (r && r.ok) { TC.eq = r; otra(); } }).catch(() => {}); }   // trabajos vencidos del equipo, para «Hoy»
  if (!TC.cap && typeof capApi === 'function') { TC.cap = true; if (!CAPT) CAPT = LS.get('capt', null);
    if (!CAPT || !CAPT.calculado || Date.now() - Date.parse(CAPT.calculado) > 3600000) capApi('c_tablero', {}, 180000).then(r => { if (r) { CAPT = r; LS.set('capt', r); otra(); } }).catch(() => {}); }
}

// Arma la lista única de hallazgos del tablero (eje × columna)
function tcHallazgos(ctx) {
  const { TB, cols } = ctx, H = [], has = {}, okT = {}, enCol = {}; cols.forEach(c => enCol[c.k] = true); TC_CAPSSET = null; tcCapsSet();
  const add = (eje, col, n, t, h, dep, fecha, g, x) => H.push(Object.assign({ eje: eje, col: col, n: n, t: t, h: h || TC_EJES.find(e => e[0] === eje)[3], dep: dep, fecha: fecha || '', g: g || '' }, x));   // g y x: a qué tarea de «Hoy» va y sus datos (modulos/hoy.js)
  const hay = (eje, col, txt) => { (has[eje] = has[eje] || {})[col] = true; if (txt != null) (okT[eje] = okT[eje] || {})[col] = txt; };
  const ficha = (cod, t) => '#ficha/' + encodeURIComponent(cod) + (t ? '/' + t : '');
  const hoy = new Date().toISOString().slice(0, 10);

  // 1 · Residuos: sitios con retiros atrasados (tablero de residuos), certificados, remisión semanal, novedades y desvíos
  const minD = {};
  if (REST && REST.ok) (REST.establecimientos || []).forEach(e => {
    (e.sitios || []).forEach(s => { const k = tcCol(e.cod, s.sitio); hay('1', k); if (s.dias != null) minD[k] = Math.min(minD[k] == null ? 1e9 : minD[k], s.dias);
      if (s.atrasado) add('1', k, s.dias > 30 ? 'er' : 'wa', (s.sitio === e.cod ? '' : s.sitio + ': ') + s.dias + ' días sin retiro', ficha(e.cod), 'inst', '', 'ret', { s: s.sitio, dias: s.dias, cod: e.cod }); });
  });
  // 26/12/2026: un aviso por mes y por certificado; el de la Red Trelew cubre al HMH, al HZT y a los CAPS (resCertRed, en residuos-tablero.js)
  if (REST && REST.ok) resCertRed(REST).forEach(g => { const c0 = g.cods.indexOf('HZT') >= 0 ? 'HZT' : g.cods[0];
    g.sinCert.forEach(c => add('1', c0, c.nivel, 'Falta el certificado de disposición final de ' + tcMesTxt(c.mes) + (g.varios ? ' de toda la ' + g.red : ''), '#res', 'inst', '', 'cert', { s: tcMesTxt(c.mes), cod: c0, cods: g.cods, red: g.varios ? g.red : '' })); });
  if (!(REST && REST.ok)) (RES.filas || []).filter(f => f.diasSinRetiro != null).forEach(f => { hay('1', f.cod); minD[f.cod] = f.diasSinRetiro; if (f.diasSinRetiro > 10) add('1', f.cod, f.diasSinRetiro > 30 ? 'er' : 'wa', f.diasSinRetiro + ' días sin retiro', ficha(f.cod), 'inst', '', 'ret', { s: f.cod, dias: f.diasSinRetiro }); });
  Object.keys(minD).forEach(k => hay('1', k, 'Al día · último retiro hace ' + minD[k] + ' días'));
  const RM = TB.remision || {};
  if (RM.activa) (RM.avisos || []).filter(x => !x.silenciado).forEach(x => add('1', tcCol(x.cod, x.sitio), 'wa', x.sitio + ': sin manifiestos cargados de las últimas 2 semanas', ficha(x.cod), 'inst', '', 'ret', { s: x.sitio, cod: x.cod }));
  (RM.observaciones || []).filter(o => o.fecha >= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)).forEach(o => add('1', tcCol(o.cod, o.sitio), 'av', o.sitio + ': no se recibieron manifiestos (semana del ' + fechaTxt(o.semana) + ')', ficha(o.cod), 'inst'));
  (TB.resnov || []).forEach(x => add('1', x.cod, x.nivel, x.texto, '#resnov', 'inst', '', 'nov'));
  (TB.desvacc || []).forEach(x => add('1', x.cod, x.nivel, x.texto, '#desvacc', 'inst', '', 'desv'));

  // 2 · Agua: muestreos del laboratorio (por lugar), tanques y canillas (por establecimiento), sin inventario
  (TB.lab || []).filter(y => y.grupo !== 'Otros').forEach(y => { const k = tcCol(y.cod, y.lugar); hay('2', k);
    // 24/12/2026: un solo aviso por lugar, con lo que toca ahora (aguaPaso, en agua-tablero.js). Primero los tanques, después el pedido.
    const p = aguaPaso(y), h = aguaRuta(y), e = (t, m, l) => add('2', k, l || 'er', t + ' · ' + y.lugar, h, 'hys', y.limite, m, { s: y.lugar, cod: y.cod, k: p.n });
    if (p.k === 'na') e('Agua NO APTA', 'na'); else if (p.k === 'limpiar') e('Limpiar ' + p.n + (p.n > 1 ? ' tanques' : ' tanque'), 'tan', p.pide ? 'er' : 'wa'); else if (p.k === 'tanques') e('Cargar los tanques', 'tinv');
    else if (p.k === 'obra') add('2', k, 'wa', 'Pedir la obra de los tanques · ' + y.lugar, h, 'inst', '', 'obr', { s: y.lugar, cod: y.cod });
    else if (p.k === 'pedir' || p.k === 'mant') e(p.k === 'mant' ? 'Pedir la limpieza a Mantenimiento y el análisis' : 'Pedir el análisis', 'mue', /pedir ahora/i.test(y.aviso) ? 'wa' : 'er'); });
  const tq = TB.tanques || [];
  // 08/11/2026: tanques y canillas traen el SITIO (Tablero.gs), así los de los CAPS van en su columna
  const colAg = t => tcCol(t.cod, t.sitio), kAg = Array.from(new Set(tq.map(colAg)));
  kAg.forEach(k => { hay('2', k); const cod = k.split('·')[0], deK = l => l.filter(t => colAg(t) === k && t.estado === 'vencida');
    const tv = deK(tq), lug = l => Array.from(new Set(l.map(t => t.sitio).filter(x => x && x !== cod))).join(', ');
    if (tv.length && !(TB.lab || []).length) add('2', k, 'er', tv.length + (tv.length > 1 ? ' limpiezas de tanque vencidas' : ' limpieza de tanque vencida') + (lug(tv) ? ' · ' + lug(tv) : ''), ficha(cod, 'agua'), 'hys', '', 'tan', { k: tv.length, s: lug(tv), cod: cod }); });
  if (TB.labError) cols.filter(c => !c.caps).forEach(c => add('2', c.k, 'wa', 'No se pudo leer el libro de agua: los análisis no se muestran', '#agua', 'hys', '', 'err'));
  if (!(TB.lab || []).length) (TB.noApta || []).forEach(a => add('2', tcCol(a.cod, a.sitio), 'er', 'Agua NO APTA en ' + a.punto + (a.sitio && a.sitio !== a.cod ? ' · ' + a.sitio : ''), ficha(a.cod), 'hys', a.limite, 'na', { s: a.sitio || a.cod, cod: a.cod }));
  if (!TB.vacio && !(TB.lab || []).length) cols.filter(c => !c.caps).forEach(c => { if (!kAg.some(k => k === c.k)) add('2', c.k, 'er', 'Sin inventario de tanques', ficha(c.cod, 'agua'), 'hys', '', 'tinv'); });
  cols.forEach(c => { if (has['2'] && has['2'][c.k]) hay('2', c.k, 'Tanques y análisis al día'); });

  // 3 · Plagas: casos abiertos y revisiones (plan único, origen Plagas)
  (TB.acciones || []).filter(tcEsPlagas).forEach(a => add('3', tcCol(a.cod, a.donde), a.vencida ? 'er' : 'wa', String(a.que || 'Caso de plagas').replace(/^Caso abierto: /, 'Caso abierto · ') + (a.donde && a.donde !== a.cod ? ' · ' + a.donde : ''), '#plagas', 'hys', a.limite, /saneamiento/i.test(a.que || '') ? 'san' : 'pla', { s: a.donde, cod: a.cod }));
  cols.forEach(c => hay('3', c.k, 'Sin casos abiertos'));

  // 4 · Cocinas: carnets y libretas (los CAPS no tienen cocina)
  (TB.cocina || []).forEach(c => { if (c.vencidos) add('4', c.cod, 'er', c.vencidos + (c.vencidos > 1 ? ' personas' : ' persona') + ' sin carnet o libreta vigente', '#cocper/' + encodeURIComponent(c.cod), 'inst', '', 'coc');
    if (c.porVencer) add('4', c.cod, 'wa', c.porVencer + (c.porVencer > 1 ? ' carnets o libretas vencen' : ' carnet o libreta vence') + ' en 60 días', '#cocper/' + encodeURIComponent(c.cod), 'inst', '', 'coc'); });
  cols.filter(c => !c.caps).forEach(c => hay('4', c.k, 'Sin vencimientos'));

  // 5 · Radiaciones
  if (RADT && RADT.ok) RADT.establecimientos.filter(e => enCol[e.cod]).forEach(e => { const r = e.r, h = '#radest/' + encodeURIComponent(e.cod); if (!(r.personas || r.equipos)) return;
    hay('5', e.cod, (r.activos || 0) + ' con dosímetro · al día');
    if (r.anormalesAbiertos) add('5', e.cod, 'er', r.anormalesAbiertos + ' registro(s) anormal(es) de dosimetría', h + '/eve', 'hys', '', 'rad');
    if (r.extraviados) add('5', e.cod, 'er', r.extraviados + ' dosímetro(s) extraviado(s)', h + '/per', 'inst', '', 'rad');
    if (r.habVencidas) add('5', e.cod, 'er', r.habVencidas + ' habilitación(es) de rayos X vencida(s)', h + '/sal', 'inst', '', 'rad');
    if (r.invAbiertas) add('5', e.cod, 'wa', r.invAbiertas + ' investigación(es) de dosis abierta(s)', h + '/inv', 'hys', '', 'rad');
    if ((r.faltanMeses || []).length) add('5', e.cod, 'wa', 'Falta el informe de dosimetría ' + r.faltanMeses.map(m => typeof radBim === 'function' ? radBim(m) : m).join(', '), h + '/con', 'hys', '', 'dos', { s: r.faltanMeses.map(m => typeof radBim === 'function' ? radBim(m) : m).join(', ') }); });

  // 6 · Infraestructura: mediciones con vencimiento y RGRL
  (TB.mediciones || []).forEach(m => { const k = tcCol(m.cod, m.lugar); hay('6', k);
    if (m.estado === 'vencida') add('6', k, 'er', m.tipo + ' vencida' + (m.lugar && m.lugar !== m.cod ? ' · ' + m.lugar : ''), '#medic', 'inst', m.vence, 'inf');
    else if (m.estado === 'porvencer') add('6', k, 'wa', m.tipo + ' vence el ' + fechaTxt(m.vence), '#medic', 'inst', m.vence, 'inf'); });
  (TB.rgrl || []).forEach(r => { const k = tcCol(r.cod, r.lugar), h = '#rgrl/' + encodeURIComponent(r.id); hay('6', k);
    if (r.estadoVto === 'vencida') add('6', k, 'wa', 'RGRL vencido' + (r.lugar && r.lugar !== r.cod ? ' · ' + r.lugar : ''), h, 'hys', r.vence, 'inf');
    else if (r.vence) add('6', k, null, 'RGRL vence' + (r.lugar && r.lugar !== r.cod ? ' · ' + r.lugar : ''), h, 'hys', r.vence);   // solo para «Próximos 30 días»
    if (r.noVencidas) add('6', k, 'er', r.noVencidas + ' condición(es) del RGRL sin regularizar en fecha', h, 'inst', '', 'inf'); });
  cols.forEach(c => { if (has['6'] && has['6'][c.k]) hay('6', c.k, (TB.rgrl || []).some(r => tcCol(r.cod, r.lugar) === c.k) ? 'RGRL y mediciones al día' : 'Mediciones al día · RGRL sin cargar'); });

  // 7 · Incendio: extintores por lugar
  if (INCT && INCT.lugares) INCT.lugares.forEach(L => { if (L.r && L.r.total) hay('7', tcCol(L.cod, L.sitio, L.tipo), 'Extintores al día'); });
  ((TB.incendio || {}).avisos || []).forEach(x => { const k = tcCol(x.cod, x.sitio); hay('7', k, 'Extintores al día');
    if (x.nivel === 'er' || x.nivel === 'wa' || x.nivel === 'av') add('7', k, x.nivel, (x.sitio === x.cod ? '' : x.sitio + ': ') + String(x.texto).split(' (')[0], x.h || '#incest/' + encodeURIComponent(x.cod) + '/' + encodeURIComponent(x.sitio), /control|verificar/i.test(x.texto) ? 'hys' : 'inst', '', /recarg|carga (vencida|por vencer)/i.test(x.texto) ? 'ext' : /control mensual/i.test(x.texto) ? 'inct' : 'incx', { s: x.sitio, cod: x.cod, k: parseInt(x.texto, 10) || 0 }); });

  // 8 · Personal y RAR: siniestros de los últimos 6 meses (investigaciones e ILT) y altas propuestas para la base
  if (TC.sin && TC.sin.ok) { const pend = {}, ilt = {};
    (TC.sin.lista || []).forEach(s => { if (!enCol[s.est]) return; hay('8', s.est, 'Sin pendientes');
      if (['Rechazado', 'Inculpable'].indexOf(s.estado) < 0 && s.inv === 'Sin investigar') { const d = -tcDias(s.fecha); (pend[s.est] = pend[s.est] || { n: 0, viejas: 0 }).n++; if (d > 15) pend[s.est].viejas++; }
      if (s.estado === 'En ILT') ilt[s.est] = (ilt[s.est] || 0) + 1; });
    Object.keys(pend).forEach(c => { const p = pend[c]; add('8', c, p.viejas ? 'er' : 'wa', p.n + (p.n > 1 ? ' investigaciones de siniestro pendientes' : ' investigación de siniestro pendiente') + (p.viejas ? ' (' + p.viejas + ' con más de 15 días)' : ''), '#sin', 'hys', '', 'inv', { k: p.n }); });
    Object.keys(ilt).forEach(c => add('8', c, 'av', ilt[c] + (ilt[c] > 1 ? ' personas en ILT' : ' persona en ILT'), '#sin', 'inst'));
    cols.filter(c => !c.caps).forEach(c => hay('8', c.k, (has['8'] && has['8'][c.k]) ? 'Sin pendientes' : 'Sin siniestros en 6 meses')); }
  const P = (TB.modulos || {}).personal || {}, altas = P.altasPersonas != null ? P.altasPersonas : (P.bandeja || 0);
  if (altas) add('8', '', 'av', altas + ' alta(s) propuesta(s) para la base de trabajadores', '#bandeja', 'hys');

  // 9 · Capacitaciones: personas capacitadas en el ciclo, por establecimiento
  if (CAPT && CAPT.semaforo) (CAPT.semaforo.porEstablecimiento || []).forEach(e => { const f = RES.filas.find(x => x.cod === e.cod || x.cod === e.nombre || sinTil(x.nombre) === sinTil(e.nombre)); const cod = f ? f.cod : e.cod;
    if (cod && enCol[cod]) hay('9', cod, (e.personas || 0) + ' personas capacitadas en el ciclo'); });
  (((TB.modulos || {}).capacitaciones || {}).lista || []).forEach(t => add('9', '', null, 'Capacitación: ' + t.cap + (t.hora ? ' · ' + t.hora : ''), '#capag', 'hys', t.fecha));

  // 10 · Documentos: de los establecimientos y de HyS (biblioteca)
  ((TB.docsEst || {}).avisos || []).forEach(d => add('10', d.cod, d.estado === 'vencido' ? 'er' : 'wa', (d.codigo || 'Documento') + (d.estado === 'vencido' ? ' vencido' : ' vence el ' + fechaTxt(d.vence)), '#docest/' + encodeURIComponent(d.cod), 'inst', d.vence, 'doc'));
  (TB.docsRevisar || []).forEach(d => add('10', '', d.dias < 0 ? 'er' : 'wa', d.codigo + (d.dias < 0 ? ': revisión vencida' : ': llega a su revisión'), '#bib', 'hys', d.revision, 'doc'));
  cols.filter(c => !c.caps).forEach(c => hay('10', c.k, 'Sin vencimientos'));

  // 11 · Plan de acción (desde el 09/11/2026 lee el Plan de acción, #ges, en lugar de los planes de cada informe) y auditorías para verificar
  if (tcGesListo()) {
    const pc = {}, depA = a => a.resp ? (tcEsHys(a.resp) ? 'hys' : 'inst') : 'hys';
    tcPlanGes().forEach(a => { const k = tcCol(a.cod, a.donde), d = tcDias(a.limite), xp = { id: a.id, cod: a.cod, que: a.que, resp: a.resp, donde: a.donde, mod: a.modulo }, x = pc[k] = pc[k] || { t: 0, v: 0, p: 0, sr: 0, srL: [], ver: 0, eleva: 0, hys: 0 };
      if (a.verificar) { x.ver++; return; }
      x.t++; if (depA(a) === 'hys') x.hys++; if (!a.resp) { x.sr++; x.srL.push((a.modulo || '') + ' ' + a.que); } if (a.sinRespuesta) x.eleva++;
      // 24/11/2026: una línea por acción vencida o que vence esta semana (antes una sola línea «2 acciones vencidas de 12», que el gráfico por eje contaba como 1)
      if (a.vencida) { x.v++; add('11', k, 'er', 'Vencida ' + a.id + ': ' + tcCorto(a.que, 70), '#ges', depA(a), a.limite, 'plan', xp); }
      else if (d != null && d >= 0 && d <= 7) { x.p++; add('11', k, 'wa', 'Vence esta semana ' + a.id + ': ' + tcCorto(a.que, 60), '#ges', depA(a), a.limite, 'plan', xp); }
      else if (d != null && d >= 0) add('11', k, null, 'Vence ' + a.id + ': ' + tcCorto(a.que, 70), '#ges', depA(a), a.limite); });   // solo para «Próximos 30 días»
    Object.keys(pc).forEach(k => { const x = pc[k], enPlazo = x.t - x.v;
      hay('11', k, enPlazo ? enPlazo + (enPlazo > 1 ? ' acciones abiertas en plazo' : ' acción abierta en plazo') : 'Sin acciones abiertas');
      if (x.sr) add('11', k, 'wa', x.sr + (x.sr > 1 ? ' acciones sin responsable' : ' acción sin responsable'), '#ges', 'hys', '', 'sr', { k: x.sr, que: x.srL });
      if (x.eleva) add('11', k, 'av', x.eleva + ' elevada(s) a la Dirección sin respuesta', '#ges', 'inst');
      if (x.ver) add('11', k, 'av', x.ver + (x.ver > 1 ? ' acciones hechas' : ' acción hecha') + ': verificar la eficacia', '#ges', 'hys'); });
  }
  ((TB.auditorias || {}).paraVerificar || []).forEach(a => add('11', a.cod, 'wa', 'Auditoría interna para verificar · ' + a.id, '#audr/' + encodeURIComponent(a.id), 'hys', '', 'aud'));
  if (tcGesListo()) cols.forEach(c => { if (!(has['11'] && has['11'][c.k])) hay('11', c.k, 'Sin acciones abiertas'); });   // sin el Plan de acción todavía: «Cargando…»

  // 12 · Ergonomía (09/11/2026): puestos y medidas del Protocolo de Ergonomía (Res. SRT 886/15), con los datos de modulos/ergonomia.js (ERG)
  if (TC_EJES.some(e => e[0] === '12') && typeof ERG !== 'undefined' && ERG && typeof ergResumen === 'function') {   // 30/11/2026: solo si el eje 12 vuelve al mapa
    const hoyE = ergHoy(), por = {};
    (ERG.puestos || []).filter(p => !/^baja/i.test(p.ESTADO || '')).forEach(p => { const k = tcCol(p.ESTABLECIMIENTO, p.SITIO), r = ergResumen(p), x = por[k] = por[k] || { p: 0, sinI: 0, falta: 0, n3: 0, reh: 0 };
      x.p++; if (!r.I.length) x.sinI++; else if (r.estado === 'Falta completar') x.falta++;
      if (r.peor === 3 && !r.abiertas.length) x.n3++; if (r.estado === 'Rehacer (más de 1 año)') x.reh++; });
    (ERG.medidas || []).filter(m => m.ESTADO !== 'Cumplida').forEach(m => { const k = tcCol(m.ESTABLECIMIENTO, m.SITIO), lim = ergIso(m.FECHA_LIMITE), d = tcDias(lim), dep = /instituc/i.test(m.DEPENDE_DE || '') ? 'inst' : 'hys';
      if (lim && lim < hoyE) add('12', k, 'er', 'Medida vencida: ' + String(m.DESCRIPCION || '').slice(0, 60), '#ergomed', dep, lim);
      else if (d != null && d <= 30) add('12', k, 'wa', 'Medida vence el ' + fechaTxt(lim) + ': ' + String(m.DESCRIPCION || '').slice(0, 50), '#ergomed', dep, lim); });
    (ERG.medidas || []).filter(m => m.FECHA_IMPLEMENTACION && !m.FECHA_CIERRE).forEach(m => { const f = ergMas(ergIso(m.FECHA_IMPLEMENTACION), 30), d = tcDias(f);
      if (d != null && d <= 7) add('12', tcCol(m.ESTABLECIMIENTO, m.SITIO), 'wa', 'Reevaluar el puesto (30 días después de implementar la medida)', '#ergomed', 'hys', f); });
    Object.keys(por).forEach(k => { const x = por[k];
      if (x.n3) add('12', k, 'er', x.n3 + (x.n3 > 1 ? ' puestos' : ' puesto') + ' en nivel 3 sin medidas cargadas', '#ergo', 'hys');
      if (x.reh) add('12', k, 'wa', x.reh + (x.reh > 1 ? ' puestos' : ' puesto') + ' para rehacer (más de 1 año)', '#ergo', 'hys');
      if (x.falta) add('12', k, 'av', x.falta + (x.falta > 1 ? ' puestos' : ' puesto') + ' con algo para completar', '#ergo', 'hys');
      if (x.sinI) add('12', k, 'av', x.sinI + ' de ' + x.p + ' puestos sin relevar', '#ergo', 'hys');
      hay('12', k, (x.p - x.sinI) + ' de ' + x.p + ' puestos relevados'); });
  }

  // Lo que no tiene columna propia (otro establecimiento) se cuenta en la red, no en el mapa
  H.forEach(x => { if (x.col && !enCol[x.col]) x.col = ''; });
  return { H: H, has: has, okT: okT };
}

// Casilla del mapa: lo peor de la casilla y una frase corta
function tcCelda(eje, c, X) {
  const L = X.H.filter(x => x.eje === eje && x.col === c.k && x.n), e = TC_EJES.find(z => z[0] === eje);
  const icon = { er: 'error', wa: 'schedule', av: 'info', ok: 'check_circle', gr: 'remove' };
  const conHosp = ['5', '8', '9', '10'].indexOf(eje) >= 0 && c.caps;   // dato solo por establecimiento
  let n, t, h = e[3], tip = '';
  if (L.length) { L.sort((a, b) => TC_NIV[a.n] - TC_NIV[b.n]); n = L[0].n; const er = L.filter(x => x.n === 'er').length, wa = L.filter(x => x.n === 'wa').length, av = L.filter(x => x.n === 'av').length;
    t = L[0].t + (L.length > 1 ? ' (y ' + (L.length - 1) + ' más)' : '');
    h = L[0].h; tip = L.map(x => '• ' + x.t).join('\n'); }
  else if (conHosp) { n = 'gr'; t = 'Incluido en ' + c.cod; }
  else if (eje === '5' && c.cod === 'HMH' && RADT && RADT.ok && !(X.has['5'] && X.has['5'][c.k])) { n = 'gr'; t = 'Incluido en HZT'; }   // 24/11/2026: Radiología HZT/HMH es una sola unidad (dosímetros y habilitaciones se cargan en HZT)
  else if (eje === '4' && c.caps) { n = 'gr'; t = 'No corresponde'; }
  else if (X.has[eje] && X.has[eje][c.k]) { n = 'ok'; t = (X.okT[eje] || {})[c.k] || 'Al día'; }
  else { n = 'gr'; t = eje === '5' && !RADT ? 'Cargando…' : eje === '7' && !INCT ? 'Sin avisos' : eje === '8' && !TC.sin ? 'Cargando…' : eje === '9' && !CAPT ? 'Cargando…' : eje === '12' && !(typeof ERG !== 'undefined' && ERG) ? 'Cargando…' : eje === '11' && !tcGesListo() ? 'Cargando…' : TC_ARMADO[eje] || 's/d'; if (TC_ARMADO[eje] && t === TC_ARMADO[eje]) n = 'av'; }
  if (!L.length && !c.caps) h = ({ '1': '#ficha/' + encodeURIComponent(c.cod), '2': '#ficha/' + encodeURIComponent(c.cod) + '/agua', '4': '#cocper/' + encodeURIComponent(c.cod), '5': '#radest/' + encodeURIComponent(t === 'Incluido en HZT' ? 'HZT' : c.cod), '7': '#incest/' + encodeURIComponent(c.cod), '10': '#docest/' + encodeURIComponent(c.cod) })[eje] || h;
  return '<td' + (TC.ver && TC.ver !== c.k ? ' class="dim"' : '') + '><a class="tcCel ' + n + '" href="' + h + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '><span class="ms" aria-hidden="true">' + icon[n] + '</span><span>' + esc(t) + '</span></a></td>';
}

// Historial (TableroHistorial.gs › TC_HISTORIAL): una foto por día de toda la red, cuando ya llegaron todos los datos
function tcGuardarDia(TB, conNivel) {
  const hoy = new Date().toISOString().slice(0, 10); if (TB.vacio || TC.guardado === hoy || TC.histFalta) return;   // sin la versión nueva del Apps Script (p_tc_hist) no se intenta guardar
  const listo = RADT && INCT && TC.sin && CAPT && REST && (typeof GESD === 'undefined' || tcGesListo()); if (!listo && Date.now() - TC.t0 < 90000) { if (!TC.espera) TC.espera = setTimeout(() => { TC.espera = null; if (/^#?(inicio|mapa)?$/.test(location.hash) && $('ov').hidden) inicio(); }, 95000); return; }
  TC.guardado = hoy; const ejes = {}; TC_EJES.forEach(e => ejes[e[0]] = conNivel.filter(x => x.eje === e[0] && (x.n === 'er' || x.n === 'wa')).length);
  const foto = { fecha: hoy, er: conNivel.filter(x => x.n === 'er').length, wa: conNivel.filter(x => x.n === 'wa').length, av: conNivel.filter(x => x.n === 'av').length, ejes: ejes };
  api('p_tc_hist', { guardar: foto }, 60000).then(r => { if (r && r.ok) TC.hist = r.filas || []; }).catch(() => { TC.guardado = ''; });
}

function tcBarras(vals, etiquetas, color, aria) {
  const max = Math.max(1, ...vals.filter(v => v != null));
  return '<div class="tcBar" role="img" aria-label="' + esc(aria) + '">' + vals.map(v => v == null ? '<div><span class="mu">s/d</span></div>' : '<div><span>' + v + '</span><i style="height:' + Math.max(3, Math.round(80 * v / max)) + 'px;background:' + color + '"></i></div>').join('') + '</div>' +
    '<div class="tcBarL" aria-hidden="true">' + etiquetas.map(e => '<span>' + esc(e) + '</span>').join('') + '</div>';
}

// Columnas del mapa: los hospitales activos y, aparte, sus CAPS (también las usa «Hoy», modulos/hoy.js)
function tcColumnas() {
  const cols = []; estActivos().forEach(f => cols.push({ k: f.cod, t: f.cod, nombre: f.nombre, cod: f.cod }));
  Object.keys(TC_CAPS).forEach(cod => { if (cols.some(c => c.cod === cod)) cols.push({ k: cod + '·CAPS', t: TC_CAPS[cod], nombre: TC_CAPS[cod], cod: cod, caps: true }); });
  return cols;
}
function tcPintar(ctx) {
  tcEstilos(); tcPedirExtras();
  const { TB } = ctx;
  const cols = tcColumnas();
  if (TC.ver && !cols.some(c => c.k === TC.ver)) TC.ver = '';
  const X = tcHallazgos({ TB: TB, cols: cols }), conNivel = X.H.filter(x => x.n);
  tcGuardarDia(TB, conNivel);
  const enVer = x => !TC.ver || x.col === TC.ver;
  const V = conNivel.filter(enVer), nEr = V.filter(x => x.n === 'er').length, nWa = V.filter(x => x.n === 'wa').length;
  const estEje = eje => { const L = conNivel.filter(x => x.eje === eje && enVer(x)); return L.some(x => x.n === 'er') ? 'er' : L.some(x => x.n === 'wa') ? 'wa' : tcEjeListo(eje) ? 'ok' : 'ld'; };
  const ejesEr = TC_EJES.filter(e => estEje(e[0]) === 'er'), alDia = TC_EJES.filter(e => estEje(e[0]) === 'ok').length, nCarga = TC_EJES.filter(e => estEje(e[0]) === 'ld').length;
  const urg = V.filter(x => x.n === 'er' || x.n === 'wa'), dHys = urg.filter(x => x.dep === 'hys').length, dInst = urg.length - dHys;
  const plan = tcPlanGes().filter(a => a.abierta && (!TC.ver || tcCol(a.cod, a.donde) === TC.ver)), planV = plan.filter(a => a.vencida).length;   // 09/11/2026: del Plan de acción (#ges)
  const colTxt = TC.ver ? (cols.find(c => c.k === TC.ver) || {}).nombre : '';

  // 1) La frase del día
  const frase = '<section class="card tcFrase" style="margin-top:14px"><span class="ms" aria-hidden="true" style="color:' + (nEr ? '#B4361F' : nWa ? '#8A5200' : '#1E6B42') + '">' + (nEr ? 'report' : nWa ? 'schedule' : 'verified') + '</span><div style="flex:1 1 420px">' +
    '<p style="font-size:18px;font-weight:700;color:var(--az)">' + (TB.vacio ? 'Armando el tablero…' : nEr ? (colTxt ? colTxt + ': ' : 'Hoy hay ') + nEr + (nEr > 1 ? ' temas urgentes' : ' tema urgente') + ' en ' + ejesEr.length + (ejesEr.length > 1 ? ' ejes: ' : ' eje: ') + ejesEr.map(e => e[1]).join(', ') + '.' : nWa ? (colTxt ? colTxt + ': ' : '') + 'Nada urgente. Hay ' + nWa + ' tema(s) para atender pronto.' : (colTxt ? colTxt + ': ' : '') + 'Todo al día con los datos cargados.') + '</p>' +
    '<p class="mu" style="font-size:14px;margin-top:4px">' + (urg.length ? dHys + ' de lo urgente y próximo depende de HyS y ' + dInst + ' de recursos institucionales. ' : '') + alDia + ' de ' + TC_EJES.length + ' ejes al día' + (nCarga ? ' (' + nCarga + ' todavía cargando)' : '') + '.</p></div></section>';
  // 2) Números clave
  const kpi = (h, t, v, s, col, uf) => '<a class="kpi2" href="' + h + '"' + (uf ? ' data-tcdep="' + uf + '"' : '') + '><span>' + t + '</span><b' + (col ? ' style="color:' + col + '"' : '') + '>' + v + '</b><small>' + s + '</small></a>';
  const nums = '<div class="tb5" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-top:14px">' +
    kpi('#inicio', 'URGENTE', nEr, 'vencido o con riesgo: resolver primero', nEr ? '#B4361F' : '') + kpi('#inicio', 'PRONTO', nWa, 'vence en 30 días o hay que verificar', nWa ? '#8A5200' : '') +
    kpi('#tcMapa', 'EJES AL DÍA', alDia + ' / ' + TC_EJES.length, 'sin nada urgente ni próximo', '#1E6B42') + (tcGesListo() ? kpi('#ges', 'PLAN DE ACCIÓN', planV + ' / ' + plan.length, 'acciones vencidas de las abiertas', planV ? '#B4361F' : '') : kpi('#ges', 'PLAN DE ACCIÓN', '…', 'cargando el Plan de acción', '#5B6B73')) +
    kpi('#inicio', 'DEPENDE DE HyS', dHys, 'de lo urgente y próximo · el resto, de la institución', '', 'hys') + '</div>';
  // 3) Mapa ejes × establecimientos
  const mapa = '<section class="card" id="tcMapa" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline"><h2 style="font-size:17px">Mapa de la gestión · ' + TC_EJES.length + ' ejes × establecimientos</h2><span class="mu peq">Cada casilla dice qué pasa · tocala para ir al detalle</span></div>' +
    '<div class="tcMapa"><table><thead><tr><th>Eje</th>' + cols.map(c => '<th' + (TC.ver === c.k ? ' class="sel"' : '') + ' title="' + esc(c.nombre) + '">' + (c.caps ? esc(c.t) : '<a href="#ficha/' + encodeURIComponent(c.cod) + '">' + esc(c.t) + '</a>') + '</th>').join('') + '</tr></thead><tbody>' +
    TC_EJES.map(e => { const s = estEje(e[0]); return '<tr><td class="eje"><a href="' + e[3] + '"><span class="ms" aria-hidden="true">' + e[2] + '</span><span>' + e[0] + ' · ' + esc(e[1]) + '<small style="color:' + ({ er: '#B4361F', wa: '#8A5200', ok: '#1E6B42', ld: '#5B6B73' }[s]) + '">' + ({ er: 'Urgente', wa: 'Pronto', ok: 'Al día', ld: 'Cargando…' }[s]) + '</small></span></a></td>' + cols.map(c => tcCelda(e[0], c, X)).join('') + '</tr>'; }).join('') +
    '</tbody></table></div><div class="tcLey"><span><span class="ms" aria-hidden="true" style="color:#B4361F">error</span>Urgente: vencido o con riesgo</span><span><span class="ms" aria-hidden="true" style="color:#8A5200">schedule</span>Pronto: vence en 30 días o a verificar</span><span><span class="ms" aria-hidden="true" style="color:#2E5E70">info</span>Aviso</span><span><span class="ms" aria-hidden="true" style="color:#1E6B42">check_circle</span>Al día</span><span><span class="ms" aria-hidden="true" style="color:#5B6B73">remove</span>s/d, no corresponde o se ve en el hospital</span></div></section>';
  const ejeN = k => (TC_EJES.find(e => e[0] === k) || [k, ''])[1], colN = k => { const c = cols.find(z => z.k === k); return c ? (c.caps ? c.t : c.cod) : 'Red'; };   // 24/12/2026: la lista «Hoy, primero esto» pasó a #inicio (modulos/hoy.js)
  // 5) Próximos 30 días
  const hoyS = new Date().toISOString().slice(0, 10), lim = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  const ag = X.H.filter(x => x.fecha && /^\d{4}-\d{2}-\d{2}/.test(x.fecha) && x.fecha.slice(0, 10) >= hoyS && x.fecha.slice(0, 10) <= lim && enVer(x)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const vistos = {}, ag2 = ag.filter(x => { const k = x.eje + x.col + x.t + x.fecha; if (vistos[k]) return false; vistos[k] = 1; return true; }).slice(0, 8);
  const mesC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const agHtml = '<section class="card" style="display:flex;flex-direction:column;gap:4px"><h2 style="font-size:17px;margin-bottom:4px">Próximos 30 días</h2>' +
    (ag2.length ? ag2.map(x => '<a class="tcAg" href="' + x.h + '"><span><b>' + x.fecha.slice(8, 10) + '</b><small>' + mesC[Number(x.fecha.slice(5, 7)) - 1] + '</small></span><span><b>' + esc(x.t || ejeN(x.eje) + ': vencimiento') + '</b><small>' + x.eje + ' · ' + esc(ejeN(x.eje)) + (x.col ? ' · ' + esc(colN(x.col)) : '') + '</small></span></a>').join('')
      : '<div class="mu peq">No hay fechas cargadas para los próximos 30 días.</div>') + '</section>';
  // 6) Cómo viene · últimos 6 meses
  const m6 = (TB.meses || []).slice(-6), mE = m6.map(m => mesC[Number(m.slice(5, 7)) - 1]);
  const ret = m6.map(m => Object.keys(TB.retiros || {}).reduce((s, a) => s + (((TB.retiros[a] || {})[m] || {}).Y1 || 0) + (((TB.retiros[a] || {})[m] || {}).Y3 || 0), 0));
  const sinM = {}; ((TC.sin && TC.sin.por && TC.sin.por.mes) || []).forEach(p => sinM[p[0]] = p[1]);
  const capM = {}; ((CAPT && CAPT.meses) || []).forEach(p => capM[p.mes] = p.n);
  const porEje = TC_EJES.map(e => conNivel.filter(x => x.eje === e[0] && (x.n === 'er' || x.n === 'wa') && enVer(x)).length);
  const tarj = (t, cuerpo, s, link) => '<section class="card" style="display:flex;flex-direction:column;gap:8px;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="color:var(--az);font-size:14.5px">' + t + '</b>' + (link ? '<a class="peq" style="font-weight:700" href="' + link + '">Ver</a>' : '') + '</div>' + cuerpo + '<span class="mu peq">' + s + '</span></section>';
  const tend = '<h2 style="margin:18px 0 8px;font-size:17px">Cómo viene · últimos 6 meses</h2><div class="tb3" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">' +
    tarj('Urgente y pronto, mes a mes', (() => { const H = TC.hist || [], ult = {}; H.forEach(f => { ult[f.fecha.slice(0, 7)] = f; });
      if (!TC.hist) return '<div class="mu peq">Cargando…</div>'; if (TC.histFalta) return '<div class="mu peq">Falta publicar la versión nueva del Apps Script «Sistema HyS» (Tablero.gs con el historial). Mientras tanto no se guarda.</div>'; if (!H.length) return '<div class="mu peq">Empieza a guardarse hoy: cada día que abras el portal queda una foto de toda la red.</div>';
      return tcBarras(m6.map(m => ult[m] ? (ult[m].er || 0) + (ult[m].wa || 0) : null), mE, '#B4361F', 'Urgente y pronto por mes'); })(),
      'Toda la red · el último día guardado de cada mes (TC_HISTORIAL, desde el 08/11/2026). «s/d»: ese mes no hay foto.', '#tcMapa') +
    tarj('Urgente y próximo, por eje (hoy)', tcBarras(porEje, TC_EJES.map(e => e[0]), '#B4361F', 'Temas urgentes y próximos por eje'), 'Número de eje (1 Residuos … 11 Plan de acción): dónde se concentra lo pendiente hoy.', '#tcMapa') +
    tarj('Retiros de residuos (manifiestos Y1 + Y3)', m6.length ? tcBarras(ret, mE, '#0D313F', 'Retiros por mes: ' + ret.join(', ')) : '<div class="mu peq">Cargando…</div>', 'Toda la red, por mes. Que baje puede ser falta de carga, no de retiro.', '#res') +
    tarj('Siniestros laborales', TC.sin ? tcBarras(m6.map(m => sinM[m] || 0), mE, '#0D313F', 'Siniestros por mes') : '<div class="mu peq">Cargando…</div>', 'Casos del período (sin rechazados ni inculpables) · los carga el Servicio de Personal.', '#sinest') +
    tarj('Registros de capacitación', CAPT ? tcBarras(m6.map(m => capM[m] || 0), mE, '#5894A7', 'Registros de capacitación por mes') : '<div class="mu peq">Cargando…</div>', 'Asistencias y evaluaciones registradas en el mes.', '#cap') + '</div>';
  // Accesos rápidos de documentos (antes, tarjeta «Documentos» del tablero)
  const acc = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px"><a class="btn sec" href="' + NOTA_URL + '" target="_blank" rel="noopener">Nueva nota ↗</a><a class="btn sec" href="' + SEG_URL + '" target="_blank" rel="noopener">Envío y respuesta ↗</a><a class="btn sec" href="' + REC_URL + '" target="_blank" rel="noopener">Nota recibida ↗</a><a class="btn sec" href="#notas">Notas enviadas y recibidas</a></div>';
  const pie = '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>';

  marco('#mapa', '<div class="cab"><div><h1>Mapa e indicadores</h1><span class="mu peq">' + new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (TB.vacio ? ' · cargando datos…' : ' · datos al ' + new Date(TB.actualizado).toLocaleString('es-AR') + (TC.act && Date.parse(TB.actualizado) < TC.act ? ' · <b>actualizando…</b>' : '')) + '</span></div>' +
    '<div class="filtros" style="align-items:center"><div class="tcCols" role="group" aria-label="Ver un establecimiento">' + [{ k: '', t: 'Toda la red' }].concat(cols).map(c => '<button data-tcv="' + esc(c.k) + '" class="' + (TC.ver === c.k ? 'on' : '') + '" aria-pressed="' + (TC.ver === c.k) + '">' + esc(c.caps ? c.t.replace(' (Rawson)', '') : c.t) + '</button>').join('') + '</div><button class="btn sec" id="tbAct">Actualizar</button></div></div>' +
    frase + nums + '<div class="tcGrid"><div class="tcMain">' + mapa + '</div><div class="tcSide">' + agHtml + '</div></div>' + tciHtml(cols) + tend + acc + pie);
  document.querySelectorAll('[data-tcv]').forEach(b => b.onclick = () => { TC.ver = b.dataset.tcv; inicio(); });
  document.querySelectorAll('[data-tci]').forEach(b => b.onclick = () => { TCI.sel = TCI.sel === b.dataset.tci ? '' : b.dataset.tci; inicio(); setTimeout(() => { const l = $('tciDet'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 50); });
  document.querySelectorAll('[data-tcdep]').forEach(a => a.addEventListener('click', () => { HOY.dep = a.dataset.tcdep; }));
  document.querySelectorAll('a[href="#tcMapa"]').forEach(a => a.onclick = e => { e.preventDefault(); const l = $(a.getAttribute('href').slice(1)); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  // 24/11/2026: «Actualizar» también vuelve a leer el Plan de acción y Ergonomía, y la fecha dice «actualizando…» hasta que llegan los datos nuevos
  $('tbAct').onclick = tcActualizar;
}
function tcActualizar() {
 CAMBIO_RES = true; refrescarRes(); TC.rad = TC.inc = TC.sinPidio = TC.cap = TC.ges = false; TCI.pidio = 0; TC.act = Date.now(); if (CAPT) CAPT.calculado = ''; if (typeof GES_T !== 'undefined') GES_T = 0;
    if (typeof ergCargar === 'function') ergCargar(true).then(() => { if (/^#?(inicio|mapa)?$/.test(location.hash) && $('ov').hidden) inicio(); }).catch(() => {}); inicio(true);
}
const sinTil = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
