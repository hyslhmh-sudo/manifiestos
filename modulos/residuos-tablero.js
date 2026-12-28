// Portal HyS · 1 · Residuos · Tablero general (versión 14.22, 13/10/2026; «Total anual por hospital» 14.28, 10/11/2026). Lee p_res_tablero (ResiduosTablero.gs): manifiestos y certificados del
// libro general, en el momento (guardado 10 minutos). Además actualiza en la matriz (RES) el último retiro de cada establecimiento.
let REST = null, RESF = { verTodos: false, anio: '', abiertos: {} };
const RES_MES = m => { const x = /^(\d{4})-(\d{2})/.exec(m || ''); return x ? ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+x[2] - 1] + ' ' + x[1].slice(2) : (m || ''); };
const resNum = n => (Math.round((Number(n) || 0) * 10) / 10).toLocaleString('es-AR');
// Pone en RES (matriz provincial) el último retiro, los retiros Y1 del mes y los días sin retiro que trae el tablero de residuos
function resActualizarRes(T) {
  if (!RES || !T || !T.ok) return false; let cambio = false; const mes = T.hoy.slice(0, 7);
  T.establecimientos.forEach(e => { const f = RES.filas.find(x => x.cod === e.cod); if (!f) return;
    if (f.ultimoRetiro !== e.ultimo || f.diasSinRetiro !== e.dias) { f.ultimoRetiro = e.ultimo; f.diasSinRetiro = e.dias; cambio = true; }
    const rm = e.retiros[mes] || 0; if (f.retirosMes !== rm) { f.retirosMes = rm; cambio = true; } });
  if (cambio) LS.set('res', RES); return cambio;
}
async function resDatos(fresco) {
  if (!RES) { const g = LS.get('res', null); if (g) { RES = g; refrescarRes(); } }
  if (!REST) REST = LS.get('resTab', null);
  if (!REST || fresco) { if (!REST) cargando('#res', 'Leyendo manifiestos y certificados…'); else toast('Actualizando…');
    try { const r = await api('p_res_tablero', { fresco: !!fresco }, 180000); if (!r.ok) throw new Error(r.mensaje || 'No se pudo leer.'); REST = r; LS.set('resTab', r); resActualizarRes(r); }
    catch (e) { if (!REST) { marco('#res', '<div class="aviso error">' + esc(e.message || 'No se pudo leer el tablero de residuos.') + '</div>'); return false; } }
  } else if (!resDatos.pidio) {   // datos guardados en el equipo: se muestran ya y se actualizan por detrás
    resDatos.pidio = true; api('p_res_tablero', {}, 180000).then(r => { if (r && r.ok) { REST = r; LS.set('resTab', r); resActualizarRes(r); if ($('ov').hidden) { if (location.hash === '#res') resTablero(); else if (/^#res\//.test(location.hash)) resEst(decodeURIComponent(location.hash.split('/')[1])); } } }).catch(() => {});
  }
  return true;
}
// 14.28 · Total anual de Y1 y Y3 por hospital (año calendario). Tocá un hospital para ver cada sitio: el hospital, sus CAPS y demás dependencias.
const RES_TIPO_ORDEN = t => /hospital/i.test(t) ? 0 : /^caps/i.test(t) ? 2 : 1;   // hospital, dependencias (dispositivos), CAPS
function resAnualHtml(E) {
  if (!E.some(e => e.anual)) return '<section class="card"><h2>Total anual por hospital</h2><p class="mu peq" style="margin:0">Tocá «Actualizar» (arriba) para traer los totales anuales.</p></section>';
  const anios = Array.from(new Set([].concat(...E.map(e => Object.keys(e.anual || {}))))).sort().reverse();
  if (!anios.length) return '';
  const anio = anios.indexOf(RESF.anio) >= 0 ? RESF.anio : anios[0], hoy = REST.hoy, enCurso = anio === hoy.slice(0, 4);
  const L = E.filter(e => e.anual && e.anual[anio]).map(e => ({ e: e, A: e.anual[anio] })).sort((a, b) => b.A.y1 - a.A.y1);
  const u1 = L.map(x => x.e.unidadY1).find(Boolean) || 'dm³', u3 = L.map(x => x.e.unidadY3).find(Boolean) || u1;
  // 24/12/2026 (Belén: «tiene que estar por ciudad»): Trelew (HMH y HZT) y Rawson (HSST) no se suman
  const suma = l => l.reduce((a, x) => ({ y1: a.y1 + x.A.y1, y3: a.y3 + x.A.y3, ret: a.ret + x.A.ret }), { y1: 0, y3: 0, ret: 0 }), ciu = [['T', 'Trelew'], ['R', 'Rawson']].map(c => ({ n: c[1], l: L.filter(x => hoyRed(x.e.cod) === c[0]) })).filter(c => c.l.length);
  const pct = (v, t) => t ? '<br><span class="mu peq">' + Math.round(100 * v / t) + ' %</span>' : '';
  const cant = (v, u) => '<span style="white-space:nowrap">' + resNum(v) + ' ' + esc(u) + '</span>';
  // TIPO de BASE COMÚN › SITIOS: «Edificio» = el hospital; «Dispositivo» = dependencia (consultorios, PROSATE…); «CAPS»
  const sitioNom = (e, s) => { let t = s.tipo; if (/edificio/i.test(t)) t = 'Hospital'; else if (/dispositivo/i.test(t)) t = 'Dependencia';
    else if (!t) t = s.sitio === e.cod || /central/i.test(s.sitio) ? 'Hospital' : /^caps/i.test(s.sitio) ? 'CAPS' : 's/d'; return { t: t, o: RES_TIPO_ORDEN(t) }; };
  const filas = (l, tot) => l.map(x => { const e = x.e, A = x.A, ab = !!RESF.abiertos[e.cod];
    const S = A.sitios.map(s => Object.assign({ k: sitioNom(e, s) }, s)).sort((a, b) => a.k.o - b.k.o || b.y1 - a.y1);
    return '<tr class="ra" data-ra="' + esc(e.cod) + '" style="cursor:pointer"><td><span class="ms" aria-hidden="true" style="font-size:18px;vertical-align:-4px">' + (ab ? 'expand_less' : 'expand_more') + '</span> <b>' + esc(e.nombre) + '</b><div class="mu peq">' + esc(e.cod) + ' · ' + A.sitios.length + ' sitio' + (A.sitios.length === 1 ? '' : 's') + '</div></td>' +
      '<td><b>' + cant(A.y1, e.unidadY1 || u1) + '</b>' + pct(A.y1, tot.y1) + '</td><td>' + (A.y3 ? '<b>' + cant(A.y3, e.unidadY3 || u3) + '</b>' + pct(A.y3, tot.y3) : '—') + '</td><td>' + A.ret + '</td></tr>' +
      (ab ? S.map(s => '<tr style="background:var(--fondo2,#F4F8FA)"><td style="padding-left:34px">' + esc(s.sitio) + ' <span class="chip ' + (s.k.o === 0 ? 'ok' : 'gr') + ' mini">' + esc(s.k.t) + '</span></td><td>' + (s.y1 ? cant(s.y1, e.unidadY1 || u1) + pct(s.y1, A.y1) : '—') + '</td><td>' + (s.y3 ? cant(s.y3, e.unidadY3 || u3) + pct(s.y3, A.y3) : '—') + '</td><td>' + s.ret + '</td></tr>').join('') : ''); }).join('');
  return '<section class="card tabla"><div style="padding:14px 18px;border-bottom:1px solid var(--ln);display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between"><div><h2>Total anual por hospital</h2><span class="mu peq">Y1 y Y3 retirados en el año ' + (enCurso ? '(en curso, hasta hoy)' : 'calendario') + ', según los manifiestos cargados. Tocá un hospital para ver cada sitio: el hospital, sus CAPS y demás dependencias.</span></div>' +
    '<label class="f">Año<select class="c" id="rsAnio">' + anios.map(a => '<option' + (a === anio ? ' selected' : '') + '>' + a + '</option>').join('') + '</select></label></div>' +
    '<div style="overflow-x:auto"><table><thead><tr><th>Hospital</th><th>Y1 · biopatogénicos</th><th>Y3 · farmacéuticos</th><th>Retiros</th></tr></thead><tbody>' +
    (L.length ? ciu.map(c => { const tot = suma(c.l); return '<tr style="background:#EAF2F5;border-top:2px solid var(--ln)"><td colspan="4"><b>' + c.n + '</b></td></tr>' + filas(c.l, tot) + (c.l.length > 1 ? '<tr style="border-top:2px solid var(--ln)"><td><b>Total ' + c.n + '</b></td><td><b>' + cant(tot.y1, u1) + '</b></td><td><b>' + cant(tot.y3, u3) + '</b></td><td><b>' + tot.ret + '</b></td></tr>' : ''); }).join('') : '<tr><td colspan="4" class="mu">Sin manifiestos cargados en ' + anio + '.</td></tr>') +
    '</tbody></table></div><p class="mu peq" style="padding:0 18px 12px;margin:0">Y3 incluye los retiros cargados como mezcla «Y48+Y3». El porcentaje debajo de cada cantidad es la parte de cada hospital en el total de su ciudad (y de cada sitio en su hospital). Tipo de sitio: BASE COMÚN › SITIOS › TIPO.</p></section>';
}
// 16.05 · 24/12/2026 (Belén: «el tablero de control de cada módulo está mal diseñado y no muestra lo útil»). Dos cosas: qué hay que hacer (las mismas tareas de Hoy)
// y la grilla de retiros por lugar y mes, con el certificado de cada hospital. El total del año queda plegado. Las matrices de Nación pasaron a #resmat (Evaluación).
// 26/12/2026 (Belén): el certificado de disposición final es uno por mes para toda la Red Trelew (todos los edificios del HMH y del HZT y sus CAPS), no por
// establecimiento como el manifiesto. Junta los establecimientos que comparten certificado: sirve cargado en cualquiera de los dos y se reclama una sola vez.
const RES_CERT_RED = [{ red: 'Red Trelew', cods: ['HMH', 'HZT'] }];
function resCertRed(T) {
  const E = (T && T.establecimientos || []).filter(e => e.activo !== false), G = [];
  E.forEach(e => { const r = RES_CERT_RED.find(x => x.cods.indexOf(e.cod) >= 0), red = r ? r.red : e.cod; let g = G.find(x => x.red === red); if (!g) G.push(g = { red: red, varios: !!r, cods: [], certs: {}, sinCert: [] });
    g.cods.push(e.cod); Object.keys(e.certs || {}).forEach(m => { const n = String(e.certs[m]).replace(/ \((HMH|HZT)\)$/, ''); if (!g.certs[m]) g.certs[m] = n; }); });
  G.forEach(g => { E.filter(e => g.cods.indexOf(e.cod) >= 0).forEach(e => (e.sinCert || []).forEach(s => { if (!g.certs[s.mes] && !g.sinCert.some(x => x.mes === s.mes)) g.sinCert.push(s); })); g.sinCert.sort((a, b) => a.mes < b.mes ? -1 : 1); });
  return G;
}
const resCertDe = (T, cod) => resCertRed(T).find(g => g.cods.indexOf(cod) >= 0) || { red: cod, cods: [cod], certs: {}, sinCert: [] };
let RESG = null;   // retiros por sitio y mes (p_res_frecuencias, período por omisión)
function resGrillaCargar(fresco) {
  if (!RESG) RESG = LS.get('resFrec__', null);
  if (resGrillaCargar.t && !fresco && Date.now() - resGrillaCargar.t < 300000) return;
  resGrillaCargar.t = Date.now(); resGrillaCargar.falla = false;
  api('p_res_frecuencias', { desde: '', hasta: '', fresco: !!fresco }, 180000).then(r => { if (!r || !r.ok) throw new Error('x'); r._clave = 'resFrec__'; RESG = r; LS.set('resFrec__', r); resGrillaPintar(); })
    .catch(() => { resGrillaCargar.t = 0; resGrillaCargar.falla = true; resGrillaPintar(); });
}
function resGrillaPintar() { const b = $('resGri'); if (b && location.hash === '#res') { b.outerHTML = resGrillaHtml(); resGrillaEnlazar(); } }
function resGrillaEnlazar() { document.querySelectorAll('#resGri [data-rgt]').forEach(b => b.onclick = () => toast(b.dataset.rgt)); }
function resEstilos() {
  if ($('resCss')) return; const s = document.createElement('style'); s.id = 'resCss';
  s.textContent = '.rgT{border-collapse:collapse;width:100%}.rgT th,.rgT td{padding:7px 4px;text-align:center;border-top:1px solid #EEF2F4;font-size:14px}.rgT thead th{font-size:12px;color:var(--mu);border-top:0;font-weight:700;background:none;text-transform:none;letter-spacing:0}.rgT th:first-child,.rgT td:first-child{text-align:left;padding-left:18px;min-width:150px;position:sticky;left:0;background:#fff;z-index:1}.rgT td:last-child,.rgT th:last-child{padding-right:18px;white-space:nowrap;text-align:right}' +
    '.rgT tr.h td{background:#EAF2F5;border-top:2px solid var(--ln);font-weight:700;color:var(--az)}.rgT tr.c td{font-size:12.5px;padding-top:4px;padding-bottom:10px}.rgT tr.red td{background:#F4F8FA;border-top:2px solid var(--ln);padding-top:8px}.rgT .rgq{min-height:0;font:inherit;font-weight:700;width:30px;height:28px;border-radius:7px;border:1.5px dashed #C0392B;background:#FDF1EE;color:#8E2A17;cursor:pointer;padding:0}.rgT .rgq.wa{border-color:#C98A1B;background:#FDF6E7;color:#7A4800}.rgT .f{color:#8E2A17;font-weight:700}.rgT .p{color:#7A4800;font-weight:700}.rgT .s{color:#185A37;font-weight:700}' +
    '#resGri,#resGri .rgC{overflow:visible}.rgT thead th{position:sticky;top:0;background:#fff;z-index:2;box-shadow:0 1px 0 var(--ln)}.rgT thead th:first-child{z-index:3}@media(min-width:641px) and (max-width:1000px){.rgT th,.rgT td{padding:7px 1px;font-size:13px}.rgT th:first-child,.rgT td:first-child{min-width:104px;padding-left:10px}.rgT td:last-child,.rgT th:last-child{padding-right:10px;white-space:normal}.rgT .rgq{width:26px}}' +   // 28/12/2026 (Belén): los meses quedan a la vista al bajar (con overflow en la tarjeta, sticky no funciona)
    '.rgL{padding:8px 18px 14px;font-size:13.5px}@media(max-width:640px){.rgT .v{display:none}.rgT td,.rgT th{font-size:13px;padding:6px 1px}.rgT th:first-child,.rgT td:first-child{min-width:84px;padding-left:10px}.rgT td:last-child,.rgT th:last-child{padding-right:10px;white-space:normal;min-width:50px;font-size:12px}.rgT tr.c td{font-size:11.5px}.rgT .rgq{width:25px}}';
  document.head.appendChild(s);
}
function resGrillaHtml() {
  const T = REST, M = T.meses, mesAct = T.hoy.slice(0, 7), E = T.establecimientos.filter(e => e.activo).sort((a, b) => ['HMH', 'HZT', 'HSST'].indexOf(a.cod) - ['HMH', 'HZT', 'HSST'].indexOf(b.cod));
  const viejo = i => i < M.length - 6 ? ' class="v"' : '', F = {}; (RESG && RESG.sitios || []).forEach(s => F[s.cod + '|' + s.sitio] = s.porMes);
  const cab = '<section class="card tabla" id="resGri"><div style="padding:14px 18px 8px"><h2>Retiros de cada lugar</h2><span class="mu peq">Manifiestos cargados por mes. <b>?</b> = no hay ninguno cargado ese mes.</span></div>';
  if (!E.length) return cab + '<p class="mu rgL" style="margin:0">Ningún manifiesto cargado en los últimos 12 meses.</p></section>';
  const dias = d => d == null ? 's/d' : d === 0 ? 'hoy' : d + ' día' + (d === 1 ? '' : 's');
  const CR = resCertRed(T);
  const filas = E.map(e => {
    const g = CR.find(x => x.cods.indexOf(e.cod) >= 0), ultimo = E.filter(x => g.cods.indexOf(x.cod) >= 0).pop() === e;   // el certificado va una vez, debajo del último hospital que cubre
    const uno = e.sitios.length === 1, quietos = e.sitios.filter(s => s.dias > 180), S = uno ? [] : e.sitios.filter(s => !(s.dias > 180)).sort((a, b) => (b.sitio === e.cod || / central$/i.test(b.sitio) ? 1 : 0) - (a.sitio === e.cod || / central$/i.test(a.sitio) ? 1 : 0) || a.sitio.localeCompare(b.sitio, 'es'));
    const celdas = (pm, nom) => { let empezo = false; return M.map((m, i) => { const v = pm[m] || 0; if (v) empezo = true;
      return '<td' + viejo(i) + '>' + (v || (empezo || !M.some(x => pm[x]) ? '<button type="button" class="rgq' + (m === mesAct ? ' wa' : '') + '" data-rgt="' + esc(nom + ', ' + RES_MES(m) + ': no hay manifiestos cargados. ' + (m === mesAct ? 'El mes no terminó.' : 'Puede que no hubo retiro o que falte cargarlo.')) + '" aria-label="' + esc(nom + ', ' + RES_MES(m) + ', sin manifiestos') + '">?</button>' : '<span class="mu">·</span>')) + '</td>'; }).join(''); };
    return '<tr class="h"><td><a class="link" href="#res/' + encodeURIComponent(e.cod) + '">' + esc(e.cod) + '</a></td>' + M.map((m, i) => '<td' + viejo(i) + '>' + (e.retiros[m] || 0) + '</td>').join('') + '<td>' + dias(e.dias) + '</td></tr>' +
      S.map(s => { const pm = F[e.cod + '|' + s.sitio]; return '<tr><td>' + esc(s.sitio === e.cod ? 'Hospital' : s.sitio) + '</td>' + (pm ? celdas(pm, s.sitio) : '<td colspan="' + M.length + '" class="mu peq">' + (resGrillaCargar.falla && !RESG ? 'No se pudo leer. Tocá «Actualizar».' : RESG ? 'Sin manifiestos en estos meses' : 'Leyendo…') + '</td>') + '<td class="peq">' + (s.atrasado ? '<b style="color:' + (s.dias > 30 ? 'var(--er)' : 'var(--wa)') + '">' + dias(s.dias) + '</b>' : dias(s.dias)) + '</td></tr>'; }).join('') +
      (quietos.length ? '<tr class="c"><td colspan="' + (M.length + 2) + '" style="white-space:normal;text-align:left;padding-right:18px">Más de 6 meses sin retiro: ' + quietos.map(s => '<b>' + esc(s.sitio) + '</b> (' + fechaTxt(s.ultimo) + ')').join(', ') + '.</td></tr>' : '') +
      (!ultimo ? '' : '<tr class="' + 'c' + (g.varios ? ' red' : '') + '"><td>Certificado' + (g.varios ? '<br><b>' + esc(g.red) + '</b>' : '') + '</td>' + M.map((m, i) => { const c = g.certs[m], f = g.sinCert.find(x => x.mes === m); return '<td' + viejo(i) + '>' + (c ? '<span class="s" title="N.º ' + esc(c) + '">Sí</span>' : f ? '<span class="' + (f.nivel === 'er' ? 'f' : 'p') + '">' + (f.nivel === 'er' ? 'Falta' : 'Espera') + '</span>' : '<span class="mu">—</span>') + '</td>'; }).join('') + '<td></td></tr>'); }).join('');
  return cab + '<div class="rgC"><table class="rgT"><thead><tr><th>Lugar</th>' + M.map((m, i) => '<th' + viejo(i) + '>' + RES_MES(m).split(' ')[0] + (i === 0 || /-01$/.test(m) ? '<br>' + m.slice(0, 4) : '') + '</th>').join('') + '<th>Sin retiro</th></tr></thead><tbody>' + filas + '</tbody></table></div></section>';
}
async function resTablero(fresco) {
  if (!(await resDatos(fresco))) return;
  resEstilos(); resGrillaCargar(fresco); if (typeof resMatrizCargar === 'function') resMatrizCargar(false); resEvolCargar(false);
  const T = REST, X = hoyDelModulo('1', '#res', resTablero, fresco);
  const anual = resAnualHtml(T.establecimientos.filter(e => e.activo));
  marco('#res', '<div class="cab"><div><h1>Residuos</h1><span class="mu peq">Datos al ' + new Date(T.actualizado).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) + '</span></div>' +
    '<div class="filtros"><a class="link" href="' + esc(T.libro) + '" target="_blank" rel="noopener">Libro general ↗</a><button class="btn sec" id="rsAct">Actualizar</button></div></div>' +
    X.html + resGrillaHtml() + (anual ? '<details class="card" id="rsAnu"' + (RESF.verAnual ? ' open' : '') + '><summary><b>Total del año (dm³)</b></summary><div style="margin-top:12px">' + anual + '</div></details>' : ''));
  X.enlazar(); resGrillaEnlazar();
  $('rsAct').onclick = () => resTablero(true);
  if ($('rsAnu')) $('rsAnu').addEventListener('toggle', () => RESF.verAnual = $('rsAnu').open);
  if ($('rsAnio')) $('rsAnio').onchange = e => { RESF.anio = e.target.value; resTablero(); };
  document.querySelectorAll('tr.ra[data-ra]').forEach(tr => tr.onclick = () => { const c = tr.dataset.ra; RESF.abiertos[c] = !RESF.abiertos[c]; resTablero(); });
}
// Evaluación › Matrices de Nación (#resmat): lo mismo que antes estaba en el tablero
async function resMatrices() {
  if (!(await resDatos(false))) return; FILTRO.area = '';   // esta pantalla ya no tiene el filtro de área
  marco('#resmat', '<div class="cab"><div><h1>Matrices de Nación</h1></div></div>' + resMatrizHtml() + resEvolHtml());
  resMatrizEnlazar(); resMatrizCargar(false); resEvolEnlazar(); resEvolCargar(false);
}
// Detalle de un establecimiento: meses (retiros, cantidades, certificado, fotos) y sitios (último manifiesto y frecuencia pactada)
async function resEst(cod) {
  if (!(await resDatos(false))) return;
  const T = REST, e = T.establecimientos.find(x => x.cod === cod), mesAct = T.hoy.slice(0, 7);
  const cargarCto = () => { if (typeof rcoDatos === 'function') rcoDatos(false).then(T => { const b = $('resEstCto'); if (b) b.innerHTML = '<h2>Contrato y costo</h2>' + rcoEstTabla(T, cod); }).catch(() => { const b = $('resEstCto'); if (b) b.innerHTML = '<h2>Contrato y costo</h2><p class="mu peq" style="margin:0">No se pudo leer el contrato.</p>'; }); };
  if (!e) { marco('#res', '<div class="cab"><div><span class="mu peq"><a class="link" href="#res">1 · Residuos › Tablero</a></span><h1>' + esc(cod) + '</h1></div></div><div class="card"><p class="mu" style="margin:0">Sin manifiestos cargados en los últimos 12 meses. <a class="link" href="#ficha/' + encodeURIComponent(cod) + '">Abrir la ficha</a></p></div>' + '<section class="card" id="resEstCto"><h2>Contrato y costo</h2><p class="mu peq" style="margin:0">Leyendo el contrato…</p></section>'); return cargarCto(); }
  const fotoDe = m => e.fotos.find(f => f.mes === m), g = resCertDe(T, cod);
  const contrato = '<section class="card" id="resEstCto"><h2>Contrato y costo</h2><p class="mu peq" style="margin:0">Leyendo el contrato…</p></section>';
  marco('#res', '<div class="cab"><div><span class="mu peq"><a class="link" href="#res">1 · Residuos › Tablero</a> › ' + esc(e.cod) + '</span><h1>' + esc(e.nombre) + '</h1><span class="mu peq">Último retiro cargado: ' + (e.ultimo ? fechaTxt(e.ultimo) + ' (' + e.dias + ' días)' : 'ninguno') + '</span></div>' +
    '<div class="filtros"><a class="btn sec" href="#ficha/' + encodeURIComponent(e.cod) + '">Ficha</a><a class="btn sec" href="#diag/' + encodeURIComponent(e.cod) + '">Diagnóstico</a><a class="btn sec" href="#aud">Auditorías</a></div></div>' +
    '<div class="tb2"><section class="card tabla" style="min-width:0"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Mes por mes</h2></div><div style="overflow-x:auto"><table><thead><tr><th>Mes</th><th>Retiros</th><th>Y1</th><th>Y3</th><th>Certificado' + (g.varios ? ' (' + esc(g.red) + ')' : '') + '</th><th>Fotos</th></tr></thead><tbody>' +
      T.meses.slice().reverse().map(m => { const r = e.retiros[m] || 0, f = fotoDe(m), c = g.certs[m], sc = g.sinCert.find(s => s.mes === m);
        return '<tr><td><b>' + RES_MES(m) + '</b></td><td>' + (r || '—') + '</td><td>' + (e.y1[m] ? resNum(e.y1[m]) + ' ' + esc(e.unidadY1) : '—') + '</td><td>' + (e.y3[m] ? resNum(e.y3[m]) + ' ' + esc(e.unidadY3) : '—') + '</td>' +
          '<td>' + (c ? '<span class="chip ok mini">N.º ' + esc(c) + '</span>' : sc ? '<span class="chip ' + sc.nivel + ' mini">' + (sc.nivel === 'wa' ? 'Pendiente' : 'Falta') + '</span>' : m >= mesAct ? '<span class="mu peq">mes en curso</span>' : '<span class="mu">—</span>') + '</td>' +
          '<td>' + (f ? '<span class="chip ' + (f.vencida ? 'er' : 'wa') + ' mini">' + f.n + ' sin foto</span>' : '<span class="mu">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
    '<section class="card tabla" style="min-width:0"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Sitios</h2><span class="mu peq">Último manifiesto de cada sitio y frecuencia de retiro pactada (BASE COMÚN › SITIOS).</span></div><div style="overflow-x:auto"><table><thead><tr><th>Sitio</th><th>Último</th><th>Frecuencia</th></tr></thead><tbody>' +
      e.sitios.map(s => '<tr><td><b>' + esc(s.sitio) + '</b></td><td>' + fechaTxt(s.ultimo) + '<br><span class="chip ' + (s.atrasado ? (s.dias > 30 ? 'er' : 'wa') : 'ok') + ' mini">' + s.dias + ' días</span></td><td class="peq">' + esc(s.frecuencia) + '<div class="mu">esperable: hasta ' + s.limite + ' días</div></td></tr>').join('') + '</tbody></table></div></section></div>' + contrato);
  cargarCto();
}
// 15.42 · Matrices ponderadas de Nación (REDCap), 01/12/2026. Tarea obligatoria de HyS: dos por año, marzo y septiembre (desde marzo de 2027), para todos los
// establecimientos y CAPS de MATRIZ_NACION_SITIOS, con el modelo con o sin internación. Una matriz de enero a junio cuenta para marzo; de julio a diciembre, para septiembre.
// Lee el libro general › MATRIZ_NACION (resultados) y MATRIZ_NACION_SITIOS (quién la hace) con p_dat_hoja (Datos.gs): no necesita versión nueva de la app web.
const RES_MN = { libro: '1ydG2somMrg5T2iv8G6DVH9HJawl32VVeMJz_eURrQJ4', hoja: 'MATRIZ_NACION', hojaSit: 'MATRIZ_NACION_SITIOS', desde: '2027-1', carpeta: 'https://drive.google.com/drive/folders/1Q4hAd_q5YwsnCq2yNY78GTfyCeFx9YWo', datos: null, leyendo: false, abiertos: {}, soloFaltan: false,
  form: { con: 'https://redcap.msal.gov.ar/surveys/?s=JKWE7N8FNR', sin: 'https://redcap.msal.gov.ar/surveys/?s=T4MKKTERR7' } };
const mnNum = v => { const n = Number(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) && String(v).trim() !== '' ? n : null; };
const mnFecha = v => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(v || '')); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; };
const mnNorm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const mnCon = t => /^con/i.test(String(t || '').trim());
// 15.47 · Establecimientos habilitados en el sistema (HMH, HSST y HZT, en ese orden); el resto de la red se muestra compacto hasta que se habilite
const mnOrdenEst = e => { const n = mnNorm(e); return /humphreys/.test(n) ? 0 : /santa teresita/.test(n) ? 1 : /zonal trelew/.test(n) ? 2 : 9; };
const mnActivo = e => mnOrdenEst(e) < 9;
// Período: «2027-1» = marzo 2027 (enero a junio), «2026-2» = septiembre 2026 (julio a diciembre). Vence el último día de marzo o de septiembre.
const mnPer = f => f ? f.slice(0, 4) + '-' + (+f.slice(5, 7) <= 6 ? 1 : 2) : '';
const mnPerTxt = p => (p.slice(-1) === '1' ? 'Marzo ' : 'Septiembre ') + p.slice(0, 4);
const mnPerCorto = p => (p.slice(-1) === '1' ? 'Mar ' : 'Sep ') + p.slice(2, 4);
const mnVence = p => p.slice(0, 4) + (p.slice(-1) === '1' ? '-03-31' : '-09-30');
const mnSig = (p, n) => { let a = +p.slice(0, 4), s = +p.slice(-1); for (let i = 0; i < Math.abs(n); i++) { if (n > 0) { s === 1 ? s = 2 : (s = 1, a++); } else { s === 2 ? s = 1 : (s = 2, a--); } } return a + '-' + s; };
// Escala de la matriz: con internación rojo hasta 3, amarillo hasta 4,5; sin internación rojo hasta 2, amarillo hasta 4; arriba, verde
function mnColor(r, tipo) { if (r == null) return 'gr'; const con = mnCon(tipo); return r <= (con ? 3 : 2) ? 'er' : r <= (con ? 4.5 : 4) ? 'wa' : 'ok'; }
async function mnHoja(hoja) {   // lee la hoja completa (p_dat_hoja devuelve de a 100 filas)
  let desde = 0, filas = [], R;
  do { R = await api('p_dat_hoja', { id: RES_MN.libro, hoja: hoja, enc: 5, desde: desde }, 60000); if (!R || !R.ok) throw new Error((R && R.mensaje) || 'No se pudo leer la hoja ' + hoja + '.');
    filas = filas.concat(R.filas || []); desde += (R.filas || []).length; } while ((R.filas || []).length && desde < (R.total || 0));
  return Object.assign({}, R, { filas: filas });
}
function mnCols(R, nombres) { const c = {}; Object.keys(nombres).forEach(k => c[k] = R.cab.findIndex(h => mnNorm(h).indexOf(nombres[k]) === 0)); return c; }
function mnLeer(R, RS) {
  const c = mnCols(R, { est: 'establecimiento', sit: 'sitio', tipo: 'tipo', fe: 'fecha de evaluacion', res: 'resultado', env: 'fecha de envio', obs: 'observaciones' });
  const F = (R.filas || []).map(f => { const v = f.v, fecha = mnFecha(v[c.fe]), env = mnFecha(v[c.env]);
    return { est: v[c.est] || '', sitio: v[c.sit] || '', tipo: v[c.tipo] || '', fecha: fecha, env: env, per: mnPer(fecha || env), res: mnNum(v[c.res]), obs: c.obs >= 0 ? v[c.obs] : '' }; }).filter(f => f.est && f.sitio);
  const sitios = {}, clave = (e, s) => mnNorm(e) + '|' + mnNorm(s);
  if (RS) { const k = mnCols(RS, { est: 'establecimiento', sit: 'sitio', area: 'area', mod: 'modelo', obl: 'obligatoria', obs: 'observaciones', rn: 'nombre en redcap', rs: 'codigo sisa', rla: 'campo latitud', rlo: 'campo longitud' });
    (RS.filas || []).forEach(f => { const v = f.v; if (!v[k.est] || !v[k.sit]) return;
      sitios[clave(v[k.est], v[k.sit])] = { est: v[k.est], sitio: v[k.sit], area: v[k.area] || '', tipo: v[k.mod] || '', oblig: !/^no/i.test(String(v[k.obl] || '').trim()), nota: v[k.obs] || '', m: [],
        rc: { nom: k.rn >= 0 ? v[k.rn] || '' : '', sisa: k.rs >= 0 ? v[k.rs] || '' : '', lat: k.rla >= 0 ? v[k.rla] || '' : '', lon: k.rlo >= 0 ? v[k.rlo] || '' : '' } }; }); }
  F.forEach(f => { const k = clave(f.est, f.sitio); const s = sitios[k] = sitios[k] || { est: f.est, sitio: f.sitio, area: '', tipo: f.tipo, oblig: false, nota: 'No está en MATRIZ_NACION_SITIOS', m: [] }; s.m.push(f); if (!s.tipo) s.tipo = f.tipo; });
  Object.keys(sitios).forEach(k => sitios[k].m.sort((a, b) => (a.fecha || a.env).localeCompare(b.fecha || b.env)));
  return { url: R.url, sitios: Object.keys(sitios).map(k => sitios[k]), leido: new Date().toISOString() };
}
async function resMatrizCargar(fresco) {
  if (!RES_MN.datos) RES_MN.datos = LS.get('resMatriz2', null);
  if (RES_MN.leyendo || (RES_MN.datos && !fresco && resMatrizCargar.hecho)) return;
  RES_MN.leyendo = true;
  try { const R = await mnHoja(RES_MN.hoja); let RS = null; try { RS = await mnHoja(RES_MN.hojaSit); } catch (e) {}
    RES_MN.datos = mnLeer(R, RS); RES_MN.error = ''; LS.set('resMatriz2', RES_MN.datos); resMatrizCargar.hecho = true; }
  catch (e) { RES_MN.error = e.message || 'No se pudo leer la hoja MATRIZ_NACION.'; }
  RES_MN.leyendo = false;
  const b = $('resMatriz'); if (b) { b.outerHTML = resMatrizHtml(); resMatrizEnlazar(); }
  const v = $('resEvol'); if (v && typeof resEvolHtml === 'function') { v.outerHTML = resEvolHtml(); resEvolEnlazar(); }
}
// Estado de cada sitio en un período: hecha (con su matriz), falta (obligatoria y vencida), pendiente (obligatoria y por vencer) o no exigible
function mnEstado(s, p, hoyISO) {
  const m = s.m.filter(x => x.per === p).pop();
  if (m) return { e: 'hecha', m: m };
  if (!s.oblig || p < RES_MN.desde) return { e: 'nx' };
  return { e: hoyISO > mnVence(p) ? 'falta' : 'pend' };
}
// Período a controlar: el primero obligatorio que todavía no venció; si hay uno anterior vencido con faltantes, también se cuenta aparte
function mnFoco(hoyISO) { let p = mnPer(hoyISO); if (hoyISO > mnVence(p)) p = mnSig(p, 1); if (p < RES_MN.desde) p = RES_MN.desde; return p; }
function mnAvisos(hoyISO) {   // para «Requiere atención»
  const D = RES_MN.datos || LS.get('resMatriz2', null); if (!D) return [];
  const S = D.sitios.filter(s => s.oblig && mnActivo(s.est) && (!FILTRO.area || s.area === FILTRO.area)), out = [], foco = mnFoco(hoyISO), ant = mnSig(foco, -1);
  const venc = ant >= RES_MN.desde ? S.filter(s => mnEstado(s, ant, hoyISO).e === 'falta') : [];
  if (venc.length) out.push(['er', venc.length + (venc.length === 1 ? ' matriz' : ' matrices') + ' de Nación de ' + mnPerTxt(ant) + ' sin hacer', venc.slice(0, 4).map(s => s.sitio).join(', ') + (venc.length > 4 ? '…' : ''), '#resmat']);
  const dias = Math.round((new Date(mnVence(foco) + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 86400000), pend = S.filter(s => mnEstado(s, foco, hoyISO).e === 'pend');
  if (pend.length && dias <= 45) out.push([dias <= 15 ? 'er' : 'wa', 'Matriz de Nación de ' + mnPerTxt(foco) + ': faltan ' + pend.length + ' de ' + S.length, 'vence el ' + fechaTxt(mnVence(foco)) + ' (' + dias + ' días)', '#resmat']);
  return out.concat(typeof evHysAvisos === 'function' ? evHysAvisos(hoyISO) : []);   // 15.44 · también la matriz de HyS
}
function mnSpark(s) {   // evolución de todos los resultados del sitio
  const v = s.m.filter(x => x.res != null); if (v.length < 2) return '';
  const W = 70, H = 22, xs = i => Math.round(2 + i * (W - 4) / (v.length - 1)), ys = r => Math.round(H - 2 - (r / 6) * (H - 4));
  return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-label="Evolución" style="vertical-align:middle"><polyline fill="none" stroke="var(--az,#254F6B)" stroke-width="1.6" points="' + v.map((x, i) => xs(i) + ',' + ys(x.res)).join(' ') + '"/>' +
    v.map((x, i) => '<circle cx="' + xs(i) + '" cy="' + ys(x.res) + '" r="2.2" fill="' + ({ er: '#C0392B', wa: '#E0A100', ok: '#2E7D32' }[mnColor(x.res, s.tipo)] || '#999') + '"><title>' + mnPerTxt(x.per) + ': ' + x.res.toFixed(2).replace('.', ',') + '</title></circle>').join('') + '</svg>';
}
function resMatrizHtml() {
  const D = RES_MN.datos || LS.get('resMatriz2', null), hoyISO = (REST && REST.hoy) || new Date().toISOString().slice(0, 10), foco = mnFoco(hoyISO);
  const cab = (sub) => '<div style="padding:14px 18px;border-bottom:1px solid var(--ln);display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between"><div><h2>Matrices ponderadas de Nación</h2><span class="mu peq">Tarea obligatoria de HyS: dos por año, en marzo y en septiembre, para cada establecimiento y CAPS (modelo con o sin internación). ' + (sub || '') + '</span></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="peq" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="rsMnFal"' + (RES_MN.soloFaltan ? ' checked' : '') + '> Solo lo que falta</label>' +
    (D && D.url ? '<a class="link" href="' + esc(D.url) + '" target="_blank" rel="noopener">Hojas ↗</a>' : '') + '<a class="link" href="' + RES_MN.carpeta + '" target="_blank" rel="noopener">Carpeta de PDF ↗</a><a class="link" href="' + RES_MN.form.con + '" target="_blank" rel="noopener">REDCap con internación ↗</a><a class="link" href="' + RES_MN.form.sin + '" target="_blank" rel="noopener">sin internación ↗</a><button class="btn sec" id="rsMnAct">Actualizar</button></div></div>';
  if (!D) return '<section class="card tabla" id="resMatriz">' + cab() + '<p class="mu peq" style="padding:12px 18px;margin:0">' + (RES_MN.error ? esc(RES_MN.error) : 'Leyendo las matrices…') + '</p></section>';
  const A = FILTRO.area, todos = D.sitios.filter(s => !A || s.area === A || !s.area), oblig = todos.filter(s => s.oblig && mnActivo(s.est));
  const cols = [mnSig(foco, -3), mnSig(foco, -2), mnSig(foco, -1), foco];
  const est = (s, p) => mnEstado(s, p, hoyISO), cnt = (p, e) => oblig.filter(s => est(s, p).e === e).length;
  const nH = cnt(foco, 'hecha'), nP = cnt(foco, 'pend') + cnt(foco, 'falta'), ant = mnSig(foco, -1), nVen = ant >= RES_MN.desde ? cnt(ant, 'falta') : 0;
  const ultimos = oblig.map(s => s.m.filter(x => x.res != null).pop()).filter(Boolean), rojos = ultimos.filter((x, i) => mnColor(x.res, x.tipo) === 'er').length;
  const dias = Math.round((new Date(mnVence(foco) + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 86400000);
  const kpi = (t, v, sub, col) => '<div class="kpi2"><span>' + t + '</span><b' + (col ? ' style="color:' + col + '"' : '') + '>' + v + '</b><small>' + sub + '</small></div>';
  const resumen = '<div class="tb5" style="padding:12px 18px">' + kpi('Próxima: ' + mnPerTxt(foco), nH + ' de ' + oblig.length, 'hechas · faltan ' + nP + ' · vence el ' + fechaTxt(mnVence(foco)) + ' (' + dias + ' días)', nP && dias <= 15 ? 'var(--er)' : nP && dias <= 45 ? 'var(--wa)' : '') +
    kpi(mnPerTxt(ant), ant >= RES_MN.desde ? nVen : '—', ant >= RES_MN.desde ? 'vencidas sin hacer' : 'todavía no era obligatoria (desde ' + mnPerTxt(RES_MN.desde) + ')', nVen ? 'var(--er)' : '') +
    kpi('Última matriz en rojo', rojos, 'de ' + ultimos.length + ' sitios con resultado', rojos ? 'var(--er)' : '') +
    (typeof evHysSitios === 'function' && (RES_EV.datos || LS.get('resEvol1', null)) ? (() => { const H = evHysSitios(), h = H.filter(s => evHysEstado(s, foco, hoyISO).e === 'hecha').length;   // 15.44 · matriz de HyS (con internación)
      return kpi('HyS · ' + mnPerTxt(foco), h + ' de ' + H.length, 'matriz de Higiene y Seguridad (solo con internación)', H.length - h && dias <= 15 ? 'var(--er)' : H.length - h && dias <= 45 ? 'var(--wa)' : ''); })() : '') + '</div>';
  const celda = (s, p) => { const x = est(s, p);
    if (x.e === 'hecha') return x.m.res == null ? '<span class="chip gr mini" title="Enviada; falta el resultado">s/d</span>' : '<span class="chip ' + mnColor(x.m.res, s.tipo) + ' mini" title="Evaluada el ' + (x.m.fecha ? fechaTxt(x.m.fecha) : 's/d') + '">' + x.m.res.toFixed(2).replace('.', ',') + '</span>';
    if (x.e === 'falta') return '<span class="chip er mini">Falta</span>'; if (x.e === 'pend') return '<span class="chip gr mini">Pendiente</span>'; return '<span class="mu peq">—</span>'; };
  const ests = {}; todos.forEach(s => (ests[s.est] = ests[s.est] || []).push(s));
  const orden = s => mnCon(s.tipo) ? 0 : 1;
  const filas = Object.keys(ests).sort((a, b) => mnOrdenEst(a) - mnOrdenEst(b) || a.localeCompare(b)).map(n => { if (!mnActivo(n)) return '';
    let S = ests[n].sort((a, b) => orden(a) - orden(b) || a.sitio.localeCompare(b.sitio)); const ab = !!RES_MN.abiertos[n];
    const faltan = S.filter(s => s.oblig && est(s, foco).e !== 'hecha').length; if (RES_MN.soloFaltan && !faltan) return '';
    if (RES_MN.soloFaltan) S = S.filter(s => s.oblig && est(s, foco).e !== 'hecha');
    const conR = S.map(s => s.m.filter(x => x.res != null).pop()).filter(Boolean), prom = conR.length ? conR.reduce((a, x) => a + x.res, 0) / conR.length : null;
    return '<tr class="mn" data-mn="' + esc(n) + '" style="cursor:pointer"><td><span class="ms" aria-hidden="true" style="font-size:18px;vertical-align:-4px">' + (ab ? 'expand_less' : 'expand_more') + '</span> <b>' + esc(n) + '</b><div class="mu peq">' + S.length + ' sitio' + (S.length === 1 ? '' : 's') +
      (faltan ? ' · <span style="color:var(--er)">' + faltan + ' sin la de ' + mnPerCorto(foco) + '</span>' : ' · al día') + (prom != null ? ' · promedio ' + prom.toFixed(2).replace('.', ',') : '') + '</div></td>' +
      cols.map(p => { const h = S.filter(s => est(s, p).e === 'hecha').length, ob = S.filter(s => s.oblig && p >= RES_MN.desde).length; return '<td class="peq">' + (h || ob ? h + (ob ? ' de ' + ob : '') : '<span class="mu">—</span>') + '</td>'; }).join('') + '<td></td></tr>' +
      (ab ? S.map(s => { const u = s.m.filter(x => x.res != null), ul = u[u.length - 1], pe = u[u.length - 2], d = ul && pe ? Math.round((ul.res - pe.res) * 100) / 100 : null;
        return '<tr style="background:var(--fondo2,#F4F8FA)"><td style="padding-left:34px">' + esc(s.sitio) + ' <a class="chip gr mini" href="' + esc(typeof mnLink === 'function' ? mnLink(s, mnCon(s.tipo) ? 'con' : 'sin') : (mnCon(s.tipo) ? RES_MN.form.con : RES_MN.form.sin)) + '" target="_blank" rel="noopener" title="Abrir REDCap con los datos de la última matriz enviada: revisá, firmá y enviá">' + (mnCon(s.tipo) ? 'Con internación' : 'Sin internación') + ' ↗</a>' + (mnCon(s.tipo) && typeof mnLink === 'function' ? ' <a class="chip gr mini" href="' + esc(mnLink(s, 'hys')) + '" target="_blank" rel="noopener" title="Abrir la matriz de HyS en REDCap con los datos de la última enviada">HyS ↗</a>' : '') +
          (!s.oblig ? ' <span class="chip gr mini">No obligatoria</span>' : '') + (mnCon(s.tipo) && typeof evHysEstado === 'function' ? (() => { const E = RES_EV.datos || LS.get('resEvol1', null), h = E ? E.det.hys.filter(x => mnNorm(x.sitio) === mnNorm(s.sitio) && x.res != null).pop() : null; return h ? ' <span class="chip ' + evColorHys(h.res) + ' mini" title="Última matriz de HyS: ' + mnPerTxt(h.per) + '">HyS ' + h.res.toFixed(2).replace('.', ',') + '</span>' : ''; })() : '') + (s.nota && !/^(caps|puesto sanitario)$/i.test(s.nota) ? '<div class="mu peq">' + esc(s.nota) + '</div>' : '') + (ul && ul.obs ? '<div class="mu peq">' + esc(ul.obs) + '</div>' : '') + '</td>' +
          cols.map(p => '<td>' + celda(s, p) + '</td>').join('') + '<td>' + mnSpark(s) + (d == null ? '' : '<div class="peq" style="color:' + (d > 0 ? 'var(--ok,#2E7D32)' : d < 0 ? 'var(--er)' : 'inherit') + '">' + (d > 0 ? '▲ +' : d < 0 ? '▼ ' : '= ') + d.toFixed(2).replace('.', ',') + '</div>') + '</td></tr>'; }).join('') : ''); }).join('');
  const otrosN = Object.keys(ests).filter(n => !mnActivo(n)).sort((a, b) => a.localeCompare(b)), abO = !!RES_MN.abiertos.__otros;
  const otros = otrosN.length && !RES_MN.soloFaltan ? '<tr class="mn" data-mn="__otros" style="cursor:pointer"><td colspan="6"><span class="ms" aria-hidden="true" style="font-size:18px;vertical-align:-4px">' + (abO ? 'expand_less' : 'expand_more') + '</span> <b>Otros establecimientos de la red</b> <span class="chip gr mini">Aún no habilitados</span><div class="mu peq">' + otrosN.length + ' establecimientos · ' + otrosN.reduce((a, n) => a + ests[n].length, 0) + ' sitios · no cuentan en el control hasta que se habiliten</div></td></tr>' +
    (abO ? otrosN.map(n => { const u = ests[n].map(s => s.m.filter(x => x.res != null).pop()).filter(Boolean).pop();
      return '<tr style="background:var(--fondo2,#F4F8FA)"><td colspan="6" class="peq" style="padding:6px 18px 6px 34px">' + esc(n) + ' <span class="mu">· ' + ests[n].length + ' sitio' + (ests[n].length === 1 ? '' : 's') + ' · ' + (mnCon(ests[n][0].tipo) ? 'con' : 'sin') + ' internación · ' + (u ? 'última matriz ' + u.res.toFixed(2).replace('.', ',') + ' (' + mnPerTxt(u.per) + ')' : 'sin matrices cargadas') + '</span></td></tr>'; }).join('') : '') : '';
  return '<section class="card tabla" id="resMatriz">' + cab('La última columna es la próxima a hacer.') + resumen + '<div style="overflow-x:auto"><table><thead><tr><th>Establecimiento / sitio</th>' + cols.map(p => '<th>' + mnPerTxt(p) + (p === foco ? '<br><span class="mu peq">próxima</span>' : '') + '</th>').join('') + '<th>Evolución</th></tr></thead><tbody>' +
    ((filas + otros) || '<tr><td colspan="6" class="mu">' + (RES_MN.soloFaltan ? 'No falta ninguna matriz de ' + mnPerTxt(foco) + '.' : 'Todavía no hay sitios en MATRIZ_NACION_SITIOS.') + '</td></tr>') + '</tbody></table></div>' +
    '<p class="mu peq" style="padding:0 18px 12px;margin:0">Una matriz evaluada de enero a junio cuenta para marzo; de julio a diciembre, para septiembre. «Falta»: obligatoria y vencida (31/03 o 30/09); «Pendiente»: todavía en plazo; «—»: no era obligatoria (desde ' + mnPerTxt(RES_MN.desde) + ') o el sitio no la hace. Color según la escala de la matriz: con internación, rojo hasta 3, amarillo de 3,01 a 4,5 y verde desde 4,51; sin internación, rojo hasta 2, amarillo de 2,01 a 4 y verde desde 4,01. Cada matriz enviada en REDCap se agrega como una fila en el libro general › MATRIZ_NACION; quién la hace y con qué modelo, en MATRIZ_NACION_SITIOS. El PDF de cada matriz se guarda en Drive › MÓDULO 1 · RESIDUOS › MATRICES DE NACIÓN · REDCap, en la carpeta de su período. Los establecimientos con internación además hacen la matriz de Higiene y Seguridad de Nación en los mismos meses (hoja MATRIZ_HYS; chip «HyS» con su último resultado). Los botones «Con internación», «Sin internación» y «HyS» de cada sitio abren REDCap prellenado con los datos y puntajes de la última matriz enviada de ese sitio y la fecha de hoy: revisá lo que cambió, firmá y enviá. Arriba van el HMH, el HSST y el HZT con sus sitios (habilitados en el sistema); el resto de la red queda agrupado en «Otros establecimientos de la red» y no cuenta en el control hasta que se habilite. Es aparte de la auditoría de HyS. Para ver cada dependencia en detalle, más abajo: «Evolución por dependencia».</p></section>';
}
function resMatrizEnlazar() {
  const redibujar = () => { const b = $('resMatriz'); if (b) { b.outerHTML = resMatrizHtml(); resMatrizEnlazar(); } };
  if ($('rsMnAct')) $('rsMnAct').onclick = () => resMatrizCargar(true);
  if ($('rsMnFal')) $('rsMnFal').onchange = e => { RES_MN.soloFaltan = e.target.checked; redibujar(); };
  document.querySelectorAll('tr.mn[data-mn]').forEach(tr => tr.onclick = () => { const n = tr.dataset.mn; RES_MN.abiertos[n] = !RES_MN.abiertos[n]; redibujar(); });
}

// 15.44 · Evolución por dependencia (01/12/2026, pedido de Belén). Elegís un establecimiento o CAPS y se ve, a lo largo de los años, el resultado de la
// matriz de residuos de Nación y, en los establecimientos con internación, el de la matriz de Higiene y Seguridad de Nación (REDCap ?s=F9MAYEN4JW, obligatoria
// en marzo y septiembre desde marzo de 2027). Muestra el puntaje de cada pregunta en cada período, cuánto cambió y dónde se pierden más puntos.
// Lee el libro general › MATRIZ_NACION_SIN, MATRIZ_NACION_CON, MATRIZ_HYS y MATRIZ_NACION_PREGUNTAS con p_dat_hoja: no necesita versión nueva de la app web.
const RES_EV = { hojas: { sin: 'MATRIZ_NACION_SIN', con: 'MATRIZ_NACION_CON', hys: 'MATRIZ_HYS', preg: 'MATRIZ_NACION_PREGUNTAS' }, formHys: 'https://redcap.msal.gov.ar/surveys/?s=F9MAYEN4JW',
  carpetaHys: 'https://drive.google.com/drive/folders/1j9jFQjryOvGKExg2Xaksy5srLv1foXxG', datos: null, leyendo: false, sel: LS.get('resEvolSel', '') };
const evModelo = { sin: 'Sin internación', con: 'Con internación', hys: 'HyS con internación' };
function evColorHys(r) { return r == null ? 'gr' : r <= 2 ? 'er' : r <= 3.5 ? 'wa' : 'ok'; }   // escala de la matriz de HyS: rojo hasta 2, amarillo hasta 3,5, verde desde 3,51
function evColorHysG(r) { return r != null && r > 5 ? 'ok2' : evColorHys(r); }   // en el gráfico, verde oscuro desde 5,01
function evColorPunto(v) { return v == null ? 'gr' : v <= 2 ? 'er' : v <= 4 ? 'wa' : 'ok'; }
function evLeer(H) {
  const preg = {};
  (H.preg.filas || []).forEach(f => { const v = f.v, mod = String(v[0] || '').trim(); if (!mod || !mnNum(v[1])) return;
    (preg[mod] = preg[mod] || []).push({ n: mnNum(v[1]), cod: v[2], bloque: v[3] || '', preg: v[4] || '', peso: mnNum(v[5]) || 0, ops: v.slice(6, 13) }); });
  const det = {};
  ['sin', 'con', 'hys'].forEach(t => { const R = H[t]; if (!R) { det[t] = []; return; }
    const cs = R.cab.map((h, i) => { const m = /^(\d+)\s*·/.exec(h); return m ? [+m[1], i] : null; }).filter(Boolean);
    const ci = n => R.cab.findIndex(h => mnNorm(h).indexOf(n) === 0), cS = ci('sitio'), cP = ci('periodo'), cF = ci('fecha de evaluacion'), cR = ci('resultado'), cE = ci('fecha de envio'), cO = ci('observaciones');
    det[t] = (R.filas || []).map(f => { const v = f.v, fecha = mnFecha(v[cF]), p = /^\d{4}-[12]$/.test(String(v[cP] || '').trim()) ? String(v[cP]).trim() : mnPer(fecha);
      const pts = {}; cs.forEach(([n, i]) => pts[n] = mnNum(v[i]));
      return { sitio: v[cS] || '', per: p, fecha: fecha, res: mnNum(v[cR]), pts: pts, env: cE >= 0 ? mnFecha(v[cE]) : '', obs: cO >= 0 ? v[cO] || '' : '' }; }).filter(x => x.sitio && x.per)
      .sort((a, b) => a.per.localeCompare(b.per) || (a.fecha || '').localeCompare(b.fecha || '')); });
  return { preg: preg, det: det, url: { sin: H.sin && H.sin.url, con: H.con && H.con.url, hys: H.hys && H.hys.url, preg: H.preg && H.preg.url }, leido: new Date().toISOString() };
}
async function resEvolCargar(fresco) {
  if (!RES_EV.datos) RES_EV.datos = LS.get('resEvol1', null);
  if (RES_EV.leyendo || (RES_EV.datos && !fresco && resEvolCargar.hecho)) return;
  RES_EV.leyendo = true;
  try { const H = {}; for (const k of Object.keys(RES_EV.hojas)) { try { H[k] = await mnHoja(RES_EV.hojas[k]); } catch (e) { if (k === 'preg') throw e; } }
    RES_EV.datos = evLeer(H); RES_EV.error = ''; LS.set('resEvol1', RES_EV.datos); resEvolCargar.hecho = true; }
  catch (e) { RES_EV.error = e.message || 'No se pudieron leer las hojas de detalle de las matrices.'; }
  RES_EV.leyendo = false;
  const b = $('resEvol'); if (b) { b.outerHTML = resEvolHtml(); resEvolEnlazar(); }
  const m = $('resMatriz'); if (m && RES_MN.datos) { m.outerHTML = resMatrizHtml(); resMatrizEnlazar(); }   // para el resumen de la matriz de HyS
}
// Sitios con internación que tienen que hacer la matriz de HyS (los «Con internación» obligatorios de MATRIZ_NACION_SITIOS) y su estado en un período
function evHysSitios() { const D = RES_MN.datos || LS.get('resMatriz2', null); return D ? D.sitios.filter(s => s.oblig && mnActivo(s.est) && mnCon(s.tipo) && (!FILTRO.area || s.area === FILTRO.area || !s.area)) : []; }
function evHysEstado(s, p, hoyISO) {
  const E = RES_EV.datos || LS.get('resEvol1', null), m = E ? E.det.hys.filter(x => mnNorm(x.sitio) === mnNorm(s.sitio) && x.per === p).pop() : null;
  if (m) return { e: 'hecha', m: m }; if (p < RES_MN.desde) return { e: 'nx' }; return { e: hoyISO > mnVence(p) ? 'falta' : 'pend' };
}
function evHysAvisos(hoyISO) {
  const E = RES_EV.datos || LS.get('resEvol1', null); if (!E) return [];
  const S = evHysSitios(), foco = mnFoco(hoyISO), ant = mnSig(foco, -1), out = [];
  const venc = ant >= RES_MN.desde ? S.filter(s => evHysEstado(s, ant, hoyISO).e === 'falta') : [];
  if (venc.length) out.push(['er', venc.length + (venc.length === 1 ? ' matriz' : ' matrices') + ' de HyS de Nación de ' + mnPerTxt(ant) + ' sin hacer', venc.map(s => s.sitio).join(', '), '#resmat']);
  const dias = Math.round((new Date(mnVence(foco) + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 86400000), pend = S.filter(s => evHysEstado(s, foco, hoyISO).e === 'pend');
  if (pend.length && dias <= 45) out.push([dias <= 15 ? 'er' : 'wa', 'Matriz de HyS de Nación de ' + mnPerTxt(foco) + ': faltan ' + pend.length + ' de ' + S.length, 'vence el ' + fechaTxt(mnVence(foco)) + ' (' + dias + ' días)', '#resmat']);
  return out;
}
// Gráfico de líneas: resultado de cada matriz (0 a 6) en su fecha real de evaluación. 15.48: eje de tiempo con años, fecha de cada punto,
// etiquetas que no se pisan y márgenes para que no se corten los textos de los extremos.
// 15.49 (pedido de Belén): cada punto y cada tramo toman el color de la escala de su matriz (rojo, amarillo, verde; el tramo pasa del color de un
// punto al del siguiente); residuos va en línea continua y HyS en línea punteada.
const evFechaCorta = f => f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : 's/d';
const evPerFecha = (f, per) => f ? evFechaCorta(f) : mnPerTxt(per);
const EV_HEX = { er: '#D32F2F', wa: '#E0A100', ok: '#2E9E4F', ok2: '#1B5E20', gr: '#8A9AA3' };
let evGrafN = 0;
function evGrafico(series) {
  const fx = p => p.fecha || (p.per.slice(0, 4) + (p.per.slice(-1) === '1' ? '-03-31' : '-09-30'));
  const P0 = [].concat(...series.map(s => s.pts.filter(p => p.res != null).map(fx)));
  if (!P0.length) return '';
  const ms = f => new Date(f + 'T12:00:00').getTime(), dia = 86400000, gid = 'evg' + (++evGrafN);
  let t0 = Math.min(...P0.map(ms)), t1 = Math.max(...P0.map(ms)); const pad = Math.max(45 * dia, (t1 - t0) * 0.06); t0 -= pad; t1 += pad;
  const W = 720, H = 260, L = 38, R = 24, T = 16, B = 46, x = t => L + (t - t0) * (W - L - R) / (t1 - t0), y = v => T + (6 - v) * (H - T - B) / 6;
  let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:820px;height:auto;font-family:inherit" role="img" aria-label="Evolución de los resultados por fecha de evaluación">', defs = '';
  [0, 1, 2, 3, 4, 5, 6].forEach(v => g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E3EAEE"' + (v ? ' stroke-dasharray="2 4"' : '') + '/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="#6B7C85">' + v + '</text>');
  const a0 = new Date(t0).getFullYear(), a1 = new Date(t1).getFullYear();
  for (let a = a0; a <= a1; a++) { const ini = Math.max(t0, ms(a + '-01-01')), fin = Math.min(t1, ms((a + 1) + '-01-01'));
    if (ms(a + '-01-01') > t0) g += '<line x1="' + x(ini) + '" x2="' + x(ini) + '" y1="' + T + '" y2="' + (H - B + 6) + '" stroke="#C9D5DC"/>';
    if (x(fin) - x(ini) > 30) g += '<text x="' + ((x(ini) + x(fin)) / 2) + '" y="' + (H - 8) + '" font-size="12" font-weight="700" text-anchor="middle" fill="#254F6B">' + a + '</text>'; }
  const todos = []; series.forEach((s, si) => s.pts.filter(p => p.res != null).forEach(p => { const f = fx(p);
    todos.push({ si: si, s: s, p: p, f: f, X: x(ms(f)), Y: y(p.res), c: EV_HEX[s.colF(p.res)] || EV_HEX.gr }); }));
  const fechasEje = []; todos.slice().sort((a, b) => a.X - b.X).forEach(q => { if (!fechasEje.some(e => Math.abs(e.X - q.X) < 62)) fechasEje.push(q); });
  fechasEje.forEach(q => g += '<line x1="' + q.X + '" x2="' + q.X + '" y1="' + (H - B) + '" y2="' + (H - B + 4) + '" stroke="#6B7C85"/><text x="' + q.X + '" y="' + (H - B + 16) + '" font-size="10.5" text-anchor="middle" fill="#6B7C85">' + evFechaCorta(q.f) + '</text>');
  // Tramos: degradé del color de un punto al del siguiente; continua (residuos) o punteada (HyS)
  series.forEach((s, si) => { const Q = todos.filter(q => q.si === si);
    for (let i = 1; i < Q.length; i++) { const A = Q[i - 1], Bq = Q[i], id = gid + '_' + si + '_' + i;
      defs += '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + A.X + '" y1="' + A.Y + '" x2="' + Bq.X + '" y2="' + Bq.Y + '"><stop offset="0" stop-color="' + A.c + '"/><stop offset="1" stop-color="' + Bq.c + '"/></linearGradient>';
      g += '<line x1="' + A.X + '" y1="' + A.Y + '" x2="' + Bq.X + '" y2="' + Bq.Y + '" stroke="url(#' + id + ')" stroke-width="3" stroke-linecap="round"' + (s.punteada ? ' stroke-dasharray="2 7"' : '') + '/>'; } });
  todos.forEach(q => { const otro = todos.find(o => o !== q && Math.abs(o.X - q.X) < 46 && Math.abs(o.Y - q.Y) < 26), abajo = otro && q.Y > otro.Y || otro && q.Y === otro.Y && q.si > otro.si;
    const ly = abajo ? q.Y + 20 : q.Y - 11, ax = Math.min(W - R - 14, Math.max(L + 14, q.X)), v = q.p.res.toFixed(2).replace('.', ',');
    g += (q.s.punteada ? '<circle cx="' + q.X + '" cy="' + q.Y + '" r="5.5" fill="#fff" stroke="' + q.c + '" stroke-width="3">' : '<circle cx="' + q.X + '" cy="' + q.Y + '" r="6" fill="' + q.c + '" stroke="#fff" stroke-width="2">') +
      '<title>' + esc(q.s.nom) + ' · ' + evPerFecha(q.p.fecha, q.p.per) + ' (' + mnPerTxt(q.p.per) + '): ' + v + '</title></circle>' +
      '<text x="' + ax + '" y="' + ly + '" font-size="12" font-weight="700" text-anchor="middle" fill="' + q.c + '" stroke="#fff" stroke-width="3" paint-order="stroke">' + v + '</text>'; });
  const muestra = s => '<svg width="34" height="12" style="vertical-align:middle;margin-right:6px"><line x1="3" y1="6" x2="31" y2="6" stroke="#6B7C85" stroke-width="3" stroke-linecap="round"' + (s.punteada ? ' stroke-dasharray="2 7"' : '') + '/>' +
    (s.punteada ? '<circle cx="17" cy="6" r="4" fill="#fff" stroke="#6B7C85" stroke-width="2.5"/>' : '<circle cx="17" cy="6" r="4.5" fill="#6B7C85"/>') + '</svg>';
  const chip = (c, t) => '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + EV_HEX[c] + ';vertical-align:middle;margin-right:4px"></span>' + t + '</span>';
  return g + '<defs>' + defs + '</defs></svg>' +
    '<div class="peq" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-top:2px">' + series.filter(s => s.pts.some(p => p.res != null)).map(s => '<span>' + muestra(s) + esc(s.nom) + '</span>').join('') +
    '<span class="mu">Color según la escala de cada matriz:</span>' + chip('er', 'rojo') + chip('wa', 'amarillo') + chip('ok', 'verde') + (series.some(s => s.punteada) ? chip('ok2', 'verde oscuro (HyS desde 5,01)') : '') + '</div>' +
    '<p class="mu peq" style="margin:4px 0 0">Cada punto es una matriz, en su fecha de evaluación; el tramo cambia de color de una matriz a la siguiente. Pasá el dedo o el mouse por un punto para ver el detalle.</p>';
}
// Tabla de preguntas por período para un tipo de matriz
function evTabla(t, filas, preg, colorRes) {
  if (!filas.length) return '<p class="mu peq" style="margin:8px 0 0">Todavía no hay puntajes por pregunta cargados para esta dependencia. Se cargan en el libro general › ' + RES_EV.hojas[t] + '.</p>';
  const F = filas.slice(-6), ul = F[F.length - 1], pe = F[F.length - 2], fmt = v => v == null ? 's/d' : String(v);
  const bloques = []; preg.forEach(q => { if (bloques.indexOf(q.bloque) < 0) bloques.push(q.bloque); });
  const pb = (f, b) => { const Q = preg.filter(q => q.bloque === b && f.pts[q.n] != null), w = Q.reduce((a, q) => a + q.peso, 0); return w ? Q.reduce((a, q) => a + q.peso * f.pts[q.n], 0) / w : null; };
  const head = '<tr><th>Pregunta</th>' + F.map(f => '<th style="text-align:center;white-space:nowrap">' + evPerFecha(f.fecha, f.per) + '<div class="mu peq" style="font-weight:400">' + mnPerTxt(f.per) + '</div></th>').join('') + (pe ? '<th style="text-align:center">Cambio</th>' : '') + '<th style="text-align:center" title="Puntos del resultado final (sobre 6) que se pierden en esta pregunta en la última matriz">Pierde</th></tr>';
  const fRes = '<tr style="background:var(--fondo2,#F4F8FA)"><td><b>Resultado de la matriz</b></td>' + F.map(f => '<td style="text-align:center"><span class="chip ' + colorRes(f.res) + ' mini">' + (f.res == null ? 's/d' : f.res.toFixed(2).replace('.', ',')) + '</span></td>').join('') +
    (pe ? '<td style="text-align:center">' + evDelta(ul.res, pe.res, 2) + '</td>' : '') + '<td style="text-align:center"><b>' + (ul.res == null ? '' : (6 - ul.res).toFixed(2).replace('.', ',')) + '</b></td></tr>';
  let cuerpo = '';
  bloques.forEach(b => {
    cuerpo += '<tr><td style="padding-top:10px"><b>' + esc(b) + '</b> <span class="mu peq">(promedio ponderado del bloque)</span></td>' + F.map(f => { const v = pb(f, b); return '<td style="text-align:center;padding-top:10px">' + (v == null ? '<span class="mu peq">s/d</span>' : '<span class="peq" style="font-weight:700">' + v.toFixed(1).replace('.', ',') + '</span>') + '</td>'; }).join('') + (pe ? '<td style="text-align:center;padding-top:10px">' + evDelta(pb(ul, b), pb(pe, b), 1) + '</td>' : '') + '<td></td></tr>';
    preg.filter(q => q.bloque === b).forEach(q => { const v = ul.pts[q.n], txt = v == null ? '' : q.ops[v] || '', pierde = v == null ? null : q.peso * (6 - v) / 6;
      cuerpo += '<tr><td style="padding-left:16px">' + q.n + ' · ' + esc(q.preg) + (txt && txt !== '—' ? '<div class="mu peq">Hoy: ' + esc(txt) + '</div>' : '') + '</td>' +
        F.map(f => { const x = f.pts[q.n]; return '<td style="text-align:center"><span class="chip ' + evColorPunto(x) + ' mini" title="' + esc(x == null ? 'Sin dato' : (q.ops[x] || '')) + '">' + fmt(x) + '</span></td>'; }).join('') +
        (pe ? '<td style="text-align:center">' + evDelta(v, pe.pts[q.n], 0) + '</td>' : '') + '<td style="text-align:center" class="peq">' + (pierde ? pierde.toFixed(2).replace('.', ',') : pierde === 0 ? '0' : '') + '</td></tr>'; }); });
  const top = preg.map(q => ({ q: q, v: ul.pts[q.n], p: ul.pts[q.n] == null ? 0 : q.peso * (6 - ul.pts[q.n]) / 6 })).filter(x => x.p > 0).sort((a, b) => b.p - a.p).slice(0, 5);
  return (top.length ? '<div style="margin:10px 0"><b class="peq">Dónde se pierden más puntos en la última matriz (' + evPerFecha(ul.fecha, ul.per) + ')</b><ol class="peq" style="margin:4px 0 0;padding-left:20px">' +
    top.map(x => '<li>' + esc(x.q.preg) + ': tiene ' + x.v + ' de 6 y resta ' + x.p.toFixed(2).replace('.', ',') + ' punto' + (x.p >= 1.995 && x.p < 2.005 ? '' : 's') + ' al resultado' + (x.q.ops[6] && x.q.ops[6] !== '—' ? ' · con 6: «' + esc(x.q.ops[6]) + '»' : '') + '</li>').join('') + '</ol></div>' : '') +
    '<div style="overflow-x:auto"><table><thead>' + head + '</thead><tbody>' + fRes + cuerpo + '</tbody></table></div>';
}
function evDelta(a, b, dec) { if (a == null || b == null) return '<span class="mu peq">—</span>'; const d = Math.round((a - b) * Math.pow(10, dec)) / Math.pow(10, dec);
  return '<span class="peq" style="font-weight:700;color:' + (d > 0 ? '#2E7D32' : d < 0 ? 'var(--er)' : 'var(--mu)') + '">' + (d > 0 ? '▲ +' : d < 0 ? '▼ ' : '= ') + d.toFixed(dec).replace('.', ',') + '</span>'; }
function resEvolHtml() {
  const D = RES_MN.datos || LS.get('resMatriz2', null), E = RES_EV.datos || LS.get('resEvol1', null);
  const cab = (sel, lk) => '<div style="padding:14px 18px;border-bottom:1px solid var(--ln);display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between"><div><h2>Evolución por dependencia</h2><span class="mu peq">Elegí un establecimiento o CAPS: resultado de cada matriz de Nación a lo largo de los años, el puntaje de cada pregunta y dónde se pierden más puntos.</span></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">' + (sel || '') + (lk || '<a class="link" href="' + RES_EV.formHys + '" target="_blank" rel="noopener">REDCap HyS ↗</a>') + '<a class="link" href="' + RES_EV.carpetaHys + '" target="_blank" rel="noopener">PDF de HyS ↗</a><button class="btn sec" id="rsEvAct">Actualizar</button></div></div>';
  if (!D || !E) return '<section class="card tabla" id="resEvol">' + cab() + '<p class="mu peq" style="padding:12px 18px;margin:0">' + esc(RES_EV.error || RES_MN.error || 'Leyendo las matrices…') + '</p></section>';
  // Lista de dependencias: las de MATRIZ_NACION_SITIOS y las que tengan matrices cargadas
  // Clave: establecimiento + sitio (hay nombres repetidos, como el CAPS Sarmiento de Trelew y el Hospital Rural Sarmiento); el detalle por pregunta va al dueño del nombre
  const L = {}, kS = s => mnNorm(s.est) + '|' + mnNorm(s.sitio);
  D.sitios.forEach(s => { L[kS(s)] = { sitio: s.sitio, est: s.est, tipo: s.tipo, area: s.area, m: s.m, n: s.m.length, ref: s }; });
  ['sin', 'con', 'hys'].forEach(t => E.det[t].forEach(x => { const d = evDueno(x.sitio), k = d ? kS(d) : '|' + mnNorm(x.sitio); if (!L[k]) L[k] = { sitio: x.sitio, est: '', tipo: t === 'sin' ? 'Sin internación' : 'Con internación', m: [], n: 0, ref: null }; L[k].n++; }));
  const ks = Object.keys(L).filter(k => !FILTRO.area || !L[k].area || L[k].area === FILTRO.area);
  if (!RES_EV.sel || !L[RES_EV.sel]) RES_EV.sel = ks.find(k => mnNorm(L[k].sitio) === 'hmh') || ks.sort((a, b) => L[b].n - L[a].n)[0] || '';
  const grupos = {}; ks.forEach(k => (grupos[L[k].est || 'Otros'] = grupos[L[k].est || 'Otros'] || []).push(k));
  const sel = '<label class="f">Dependencia<select class="c" id="rsEvSel">' + Object.keys(grupos).sort((a, b) => mnOrdenEst(a) - mnOrdenEst(b) || a.localeCompare(b)).map(g => '<optgroup label="' + esc(g) + '">' +
    grupos[g].sort((a, b) => (mnCon(L[b].tipo) - mnCon(L[a].tipo)) || L[a].sitio.localeCompare(L[b].sitio)).map(k => '<option value="' + esc(k) + '"' + (k === RES_EV.sel ? ' selected' : '') + '>' + esc(L[k].sitio) + (L[k].n ? '' : ' (sin matrices)') + '</option>').join('') + '</optgroup>').join('') + '</select></label>';
  const s = L[RES_EV.sel]; if (!s) return '<section class="card tabla" id="resEvol">' + cab(sel) + '<p class="mu peq" style="padding:12px 18px;margin:0">No hay dependencias cargadas.</p></section>';
  const con = mnCon(s.tipo), tR = con ? 'con' : 'sin', propio = !s.ref || evEsDueno(s.ref), de = t => propio ? E.det[t].filter(x => mnNorm(x.sitio) === mnNorm(s.sitio)) : [];
  // Resultados de residuos: MATRIZ_NACION (todas las enviadas) completado con el detalle; HyS: MATRIZ_HYS
  const res = {}; s.m.forEach(x => { if (x.per) res[x.per] = { per: x.per, res: x.res, fecha: x.fecha || '' }; }); de(tR).forEach(x => { if (!res[x.per] || res[x.per].res == null) res[x.per] = { per: x.per, res: x.res, fecha: x.fecha || '' }; else if (!res[x.per].fecha) res[x.per].fecha = x.fecha || ''; });
  const R = Object.keys(res).sort().map(p => res[p]), Hy = de('hys').map(x => ({ per: x.per, res: x.res, fecha: x.fecha || '' }));
  const ult = (A) => A.filter(x => x.res != null), uR = ult(R), uH = ult(Hy);
  const kpi = (t, v, sub, col) => '<div class="kpi2"><span>' + t + '</span><b' + (col ? ' style="color:' + col + '"' : '') + '>' + v + '</b><small>' + sub + '</small></div>';
  const kv = (A, colorF) => { const a = A[A.length - 1], b = A[A.length - 2]; if (!a) return ['s/d', 'sin matrices cargadas', ''];
    return [a.res.toFixed(2).replace('.', ','), evPerFecha(a.fecha, a.per) + (b ? ' · antes ' + b.res.toFixed(2).replace('.', ',') + ' (' + evPerFecha(b.fecha, b.per) + ')' : ' · primera matriz'), { er: 'var(--er)', wa: 'var(--wa)', ok: '#2E7D32' }[colorF(a.res)] || '']; };
  const k1 = kv(uR, r => mnColor(r, s.tipo)), k2 = kv(uH, evColorHys), pri = uR[0];
  const resumen = '<div class="tb5" style="padding:12px 18px">' + kpi('Residuos · última matriz', k1[0], k1[1], k1[2]) + (con ? kpi('HyS · última matriz', k2[0], k2[1], k2[2]) : '') +
    kpi('Desde la primera', pri && uR.length > 1 ? evDelta(uR[uR.length - 1].res, pri.res, 2) : '—', pri ? 'residuos: ' + pri.res.toFixed(2).replace('.', ',') + ' el ' + evPerFecha(pri.fecha, pri.per) + ' · ' + uR.length + ' matriz(ces)' : 'sin matrices', '') + '</div>';
  const graf = evGrafico([{ nom: 'Residuos (' + (con ? 'con' : 'sin') + ' internación) · línea continua', colF: r => mnColor(r, s.tipo), pts: R }]
    .concat(con ? [{ nom: 'Higiene y Seguridad · línea punteada', colF: evColorHysG, punteada: true, pts: Hy }] : []));
  const escala = con ? 'Residuos con internación: rojo hasta 3, amarillo hasta 4,5, verde desde 4,51. HyS: rojo hasta 2, amarillo hasta 3,5, verde desde 3,51, verde oscuro desde 5,01.' : 'Residuos sin internación: rojo hasta 2, amarillo hasta 4, verde desde 4,01.';
  const faltaDet = R.filter(x => !de(tR).some(d => d.per === x.per)).map(x => mnPerTxt(x.per));
  const sm = s.ref || { sitio: s.sitio, tipo: s.tipo, m: s.m, rc: {} };
  const lk = '<a class="btn pri" href="' + esc(mnLink(sm, tR)) + '" target="_blank" rel="noopener" title="REDCap con los datos de la última matriz enviada: revisá, firmá y enviá">Hacer la de residuos ↗</a>' + (con ? '<a class="btn sec" href="' + esc(mnLink(sm, 'hys')) + '" target="_blank" rel="noopener" title="REDCap con los datos de la última matriz de HyS enviada">Hacer la de HyS ↗</a>' : '');
  // El HZT quedó temporalmente sin internación en junio de 2026 (hasta nuevo aviso); por decisión de Belén sigue como establecimiento con internación
  const notaTmp = con && /zonal trelew/.test(mnNorm(s.est)) ? '<p class="peq" style="margin:0 18px 6px;padding:8px 12px;border-left:3px solid var(--wa);background:var(--fondo2,#F4F8FA)">Desde junio de 2026 el HZT está temporalmente sin internación, hasta nuevo aviso. Sigue registrado como establecimiento con internación: hace la matriz de residuos con internación y la de HyS.</p>' : '';
  return '<section class="card tabla" id="resEvol">' + cab(sel, lk) + resumen + notaTmp +
    '<div style="padding:4px 18px 8px">' + (graf || '<p class="mu peq">Sin resultados cargados.</p>') + '</div>' +
    '<div style="padding:0 18px 12px"><h3 style="margin:10px 0 2px">Residuos · puntaje por pregunta</h3><span class="mu peq">Cada pregunta va de 0 a 6. «Pierde»: cuánto le resta al resultado final en la última matriz (según el peso de la pregunta en REDCap). Pasá el dedo o el mouse sobre un puntaje para ver qué significa.' + (faltaDet.length ? ' Sin el detalle por pregunta: ' + faltaDet.join(', ') + ' (falta el PDF o cargar la fila).' : '') + '</span>' +
    evTabla(tR, de(tR), (E.preg[evModelo[tR]] || []), r => mnColor(r, s.tipo)) + '</div>' +
    (con ? '<div style="padding:0 18px 12px"><h3 style="margin:14px 0 2px">Higiene y Seguridad · puntaje por pregunta</h3><span class="mu peq">Matriz de HyS de Nación para establecimientos con internación (obligatoria en marzo y septiembre desde ' + mnPerTxt(RES_MN.desde) + ').</span>' +
      evTabla('hys', de('hys'), (E.preg[evModelo.hys] || []), evColorHys) + '</div>' : '') +
    '<p class="mu peq" style="padding:0 18px 12px;margin:0">' + escala + ' Puntaje de cada pregunta: rojo 0 a 2, amarillo 3 y 4, verde 5 y 6. El promedio de cada bloque está ponderado por el peso de sus preguntas. Datos: libro general › MATRIZ_NACION, MATRIZ_NACION_SIN, MATRIZ_NACION_CON, MATRIZ_HYS y MATRIZ_NACION_PREGUNTAS (qué significa cada puntaje y su peso).</p></section>';
}
function resEvolEnlazar() {
  if ($('rsEvAct')) $('rsEvAct').onclick = () => { resMatrizCargar(true); resEvolCargar(true); };
  if ($('rsEvSel')) $('rsEvSel').onchange = e => { RES_EV.sel = e.target.value; LS.set('resEvolSel', RES_EV.sel); const b = $('resEvol'); if (b) { b.outerHTML = resEvolHtml(); resEvolEnlazar(); } };
}
// 15.45 · Link a REDCap prellenado (pedido de Belén, 01/12/2026): abre el formulario con los datos de la última matriz enviada de ese sitio (nombre, SISA,
// coordenadas, responsable y puntaje de cada pregunta) y la fecha de hoy. Ella revisa, firma y envía. Los datos del encabezado salen de MATRIZ_NACION_SITIOS
// (Nombre en REDCap, Código SISA, campos latitud y longitud); los puntajes, de la última fila del sitio en MATRIZ_NACION_SIN, MATRIZ_NACION_CON o MATRIZ_HYS.
function mnLink(s, t) {
  const base = t === 'hys' ? RES_EV.formHys : t === 'con' ? RES_MN.form.con : RES_MN.form.sin, rc = s.rc || {}, E = RES_EV.datos || LS.get('resEvol1', null);
  const ult = s.m && s.m.length ? s.m[s.m.length - 1] : null, hoy = (REST && REST.hoy) || new Date().toISOString().slice(0, 10);
  const p = { jurisdiccion: '4', establecimiento: rc.nom || String(s.sitio || '').toUpperCase(), sisaroto: rc.sisa || (ult && ult.sisa) || '', responsable_ca: 'PELLEGRINI BELÉN',
    mail_de_contacto: 'belenpellegrini.hys@gmail.com', fecha_evaluacion: hoy, latitud: rc.lat || '', longitud: rc.lon || '' };
  if (E && (!s.est || evEsDueno(s))) { const d = (E.det[t] || []).filter(x => mnNorm(x.sitio) === mnNorm(s.sitio)).pop(), P = E.preg[evModelo[t]] || [];
    if (d) P.forEach(q => { const v = d.pts[q.n]; if (v != null && q.cod) p['puntaje_' + q.cod] = String(v); }); }
  return base + Object.keys(p).filter(k => p[k] !== '').map(k => '&' + k + '=' + encodeURIComponent(p[k])).join('');
}
// Sitio «dueño» de un nombre repetido: el que tiene matrices cargadas en MATRIZ_NACION (si hay empate, el primero de la lista)
function evDueno(nombre) { const D = RES_MN.datos || LS.get('resMatriz2', null); if (!D) return null;
  const S = D.sitios.filter(x => mnNorm(x.sitio) === mnNorm(nombre)); if (S.length < 2) return S[0] || null;
  return S.slice().sort((a, b) => b.m.length - a.m.length)[0]; }
function evEsDueno(s) { const d = evDueno(s.sitio); return !d || mnNorm(d.est) === mnNorm(s.est); }
