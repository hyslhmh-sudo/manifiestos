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
  const tot = L.reduce((a, x) => ({ y1: a.y1 + x.A.y1, y3: a.y3 + x.A.y3, ret: a.ret + x.A.ret }), { y1: 0, y3: 0, ret: 0 });
  const pct = (v, t) => t ? '<br><span class="mu peq">' + Math.round(100 * v / t) + ' %</span>' : '';
  const cant = (v, u) => '<span style="white-space:nowrap">' + resNum(v) + ' ' + esc(u) + '</span>';
  // TIPO de BASE COMÚN › SITIOS: «Edificio» = el hospital; «Dispositivo» = dependencia (consultorios, PROSATE…); «CAPS»
  const sitioNom = (e, s) => { let t = s.tipo; if (/edificio/i.test(t)) t = 'Hospital'; else if (/dispositivo/i.test(t)) t = 'Dependencia';
    else if (!t) t = s.sitio === e.cod || /central/i.test(s.sitio) ? 'Hospital' : /^caps/i.test(s.sitio) ? 'CAPS' : 's/d'; return { t: t, o: RES_TIPO_ORDEN(t) }; };
  const filas = L.map(x => { const e = x.e, A = x.A, ab = !!RESF.abiertos[e.cod];
    const S = A.sitios.map(s => Object.assign({ k: sitioNom(e, s) }, s)).sort((a, b) => a.k.o - b.k.o || b.y1 - a.y1);
    return '<tr class="ra" data-ra="' + esc(e.cod) + '" style="cursor:pointer"><td><span class="ms" aria-hidden="true" style="font-size:18px;vertical-align:-4px">' + (ab ? 'expand_less' : 'expand_more') + '</span> <b>' + esc(e.nombre) + '</b><div class="mu peq">' + esc(e.cod) + ' · ' + A.sitios.length + ' sitio' + (A.sitios.length === 1 ? '' : 's') + '</div></td>' +
      '<td><b>' + cant(A.y1, e.unidadY1 || u1) + '</b>' + pct(A.y1, tot.y1) + '</td><td>' + (A.y3 ? '<b>' + cant(A.y3, e.unidadY3 || u3) + '</b>' + pct(A.y3, tot.y3) : '—') + '</td><td>' + A.ret + '</td></tr>' +
      (ab ? S.map(s => '<tr style="background:var(--fondo2,#F4F8FA)"><td style="padding-left:34px">' + esc(s.sitio) + ' <span class="chip ' + (s.k.o === 0 ? 'ok' : 'gr') + ' mini">' + esc(s.k.t) + '</span></td><td>' + (s.y1 ? cant(s.y1, e.unidadY1 || u1) + pct(s.y1, A.y1) : '—') + '</td><td>' + (s.y3 ? cant(s.y3, e.unidadY3 || u3) + pct(s.y3, A.y3) : '—') + '</td><td>' + s.ret + '</td></tr>').join('') : ''); }).join('');
  return '<section class="card tabla"><div style="padding:14px 18px;border-bottom:1px solid var(--ln);display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between"><div><h2>Total anual por hospital</h2><span class="mu peq">Y1 y Y3 retirados en el año ' + (enCurso ? '(en curso, hasta hoy)' : 'calendario') + ', según los manifiestos cargados. Tocá un hospital para ver cada sitio: el hospital, sus CAPS y demás dependencias.</span></div>' +
    '<label class="f">Año<select class="c" id="rsAnio">' + anios.map(a => '<option' + (a === anio ? ' selected' : '') + '>' + a + '</option>').join('') + '</select></label></div>' +
    '<div style="overflow-x:auto"><table><thead><tr><th>Hospital</th><th>Y1 · biopatogénicos</th><th>Y3 · farmacéuticos</th><th>Retiros</th></tr></thead><tbody>' +
    (L.length ? filas + '<tr style="border-top:2px solid var(--ln)"><td><b>Total</b></td><td><b>' + cant(tot.y1, u1) + '</b></td><td><b>' + cant(tot.y3, u3) + '</b></td><td><b>' + tot.ret + '</b></td></tr>' : '<tr><td colspan="4" class="mu">Sin manifiestos cargados en ' + anio + '.</td></tr>') +
    '</tbody></table></div><p class="mu peq" style="padding:0 18px 12px;margin:0">Y3 incluye los retiros cargados como mezcla «Y48+Y3». El porcentaje debajo de cada cantidad es la parte de cada hospital en el total (y de cada sitio en su hospital). Tipo de sitio: BASE COMÚN › SITIOS › TIPO.</p></section>';
}
async function resTablero(fresco) {
  if (!(await resDatos(fresco))) return;
  const T = REST, A = FILTRO.area, hoy = T.hoy, mesAct = hoy.slice(0, 7), M = T.meses;
  const E = T.establecimientos.filter(e => !A || e.area === A), act = E.filter(e => e.activo), sinC = (T.sinCarga || []).filter(e => !A || e.area === A).concat(E.filter(e => !e.activo));
  const areas = Array.from(new Set(T.establecimientos.concat(T.sinCarga || []).map(e => e.area))).filter(Boolean).sort();
  const sum = (l, f) => l.reduce((a, e) => a + f(e), 0);
  const serie = M.map(m => ({ m: m, r: sum(act, e => e.retiros[m] || 0), y1: sum(act, e => e.y1[m] || 0), y3: sum(act, e => e.y3[m] || 0) }));
  const maxR = Math.max(1, ...serie.map(s => s.r));
  const diasChip = d => d == null ? '<span class="chip gr">Sin retiros</span>' : '<span class="chip ' + (d > 30 ? 'er' : d > 10 ? 'wa' : 'ok') + '">' + d + ' día' + (d === 1 ? '' : 's') + '</span>';
  const mini = e => '<div style="display:flex;gap:2px;align-items:flex-end;height:26px" aria-label="Retiros por mes">' + M.map(m => { const v = e.retiros[m] || 0, mx = Math.max(1, ...M.map(x => e.retiros[x] || 0));
    return '<span title="' + RES_MES(m) + ': ' + v + ' retiro(s)' + (e.certs[m] ? ' · certificado ' + esc(e.certs[m]) : v && m < mesAct ? ' · sin certificado' : '') + '" style="width:7px;height:' + Math.max(2, Math.round(24 * v / mx)) + 'px;border-radius:2px;background:' + (!v ? 'var(--ln)' : e.certs[m] || m >= mesAct ? 'var(--az)' : '#C0392B') + '"></span>'; }).join('') + '</div>';
  // Requiere atención
  const at = [];
  act.forEach(e => { const h = '#res/' + encodeURIComponent(e.cod);
    if (e.dias > 30) at.push(['er', e.dias + ' días sin retiro cargado', e.nombre, h]); else if (e.dias > 10) at.push(['wa', e.dias + ' días sin retiro cargado', e.nombre, h]);
    const viejos = e.sinCert.filter(s => s.nivel === 'er'); if (viejos.length) at.push(['er', viejos.length + ' mes(es) con retiros sin certificado de tratamiento', e.nombre + ' · ' + viejos.map(s => RES_MES(s.mes)).join(', '), h]);
    e.sinCert.filter(s => s.nivel === 'wa').forEach(s => at.push(['wa', 'Falta el certificado de ' + RES_MES(s.mes), e.nombre, h]));
    e.fotos.forEach(f => at.push([f.vencida ? 'er' : 'wa', f.n + ' manifiesto(s) sin foto de ' + RES_MES(f.mes), e.nombre + ' · plazo ' + fechaTxt(f.limite), h]));
    const atr = e.sitios.filter(s => s.atrasado); if (atr.length) at.push(['gr', atr.length + ' sitio(s) sin manifiesto según la frecuencia pactada', e.nombre + ' · ' + atr.slice(0, 4).map(s => s.sitio + ' (' + s.dias + ' d)').join(', '), h]); });
  try { if (typeof mnAvisos === 'function') at.push(...mnAvisos(hoy)); } catch (e) {}   // 15.42 · matrices de Nación
  const orden = { er: 0, wa: 1, gr: 2 }; at.sort((a, b) => orden[a[0]] - orden[b[0]]);
  const kpi = (t, v, s, col, h) => '<' + (h ? 'a href="' + h + '"' : 'div') + ' class="kpi2"><span>' + t + '</span><b' + (col ? ' style="color:' + col + '"' : '') + '>' + v + '</b><small>' + s + '</small></' + (h ? 'a' : 'div') + '>';
  const K = { mes: sum(act, e => e.retiros[mesAct] || 0), ant: sum(act, e => e.retiros[M[10]] || 0), m10: act.filter(e => e.dias > 10).length, m30: act.filter(e => e.dias > 30).length,
    sc: sum(act, e => e.sinCert.filter(s => s.nivel === 'er').length), scp: act.filter(e => e.sinCert.some(s => s.nivel === 'wa')).length, fo: sum(act, e => sum(e.fotos, f => f.n)), conDiag: E.concat(T.sinCarga || []).filter(e => (!A || e.area === A) && e.diag).length };
  const total = (T.sinCarga || []).filter(e => !A || e.area === A).length + E.length;
  marco('#res', '<div class="cab"><div><span class="mu peq">1 · Residuos</span><h1>Tablero de residuos peligrosos</h1><span class="mu peq">Manifiestos y certificados de tratamiento cargados por los establecimientos (libro general). Datos al ' + new Date(T.actualizado).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) + '.</span></div>' +
    '<div class="filtros"><label class="f">Área<select class="c" id="rsA"><option value="">Toda la provincia</option>' + areas.map(a => '<option' + (a === A ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select></label>' +
    '<a class="link" href="' + esc(T.libro) + '" target="_blank" rel="noopener">Libro general ↗</a><button class="btn sec" id="rsAct">Actualizar</button></div></div>' +
    '<div class="tb5">' + kpi('Con cargas', act.length + ' de ' + total, 'establecimientos con manifiestos en los últimos 12 meses') +
      kpi('Retiros del mes', K.mes, RES_MES(M[10]) + ': ' + K.ant + ' retiro(s)') +
      kpi('Más de 10 días sin retiro', K.m10, K.m30 ? K.m30 + ' con más de 30 días' : 'ninguno con más de 30 días', K.m30 ? 'var(--er)' : K.m10 ? 'var(--wa)' : '') +
      kpi('Certificados faltantes', K.sc, (K.scp ? K.scp + ' establecimiento(s) esperan el del mes pasado · ' : '') + 'meses con retiros sin certificado', K.sc ? 'var(--er)' : '') +
      kpi('Manifiestos sin foto', K.fo, 'de los que cargan con la aplicación (plazo: día 10 del mes siguiente)', K.fo ? 'var(--wa)' : '') +
      kpi('Con diagnóstico', K.conDiag + ' de ' + total, 'diagnóstico de residuos', '', '#diag') + '</div>' + resAnualHtml(E) + resMatrizHtml() +
    '<div class="tb2"><section class="card" style="min-width:0"><h2>Retiros por mes</h2><span class="mu peq">Cantidad de manifiestos (retiros) de los establecimientos con cargas' + (A ? ' del área' : '') + '. Debajo, lo retirado de Y1 y Y3.</span>' +
      '<div style="display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;align-items:end;height:150px;margin-top:14px">' + serie.map(s => '<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%" title="' + RES_MES(s.m) + ': ' + s.r + ' retiro(s) · Y1 ' + resNum(s.y1) + ' · Y3 ' + resNum(s.y3) + '"><b class="peq">' + (s.r || '') + '</b><span style="width:100%;max-width:34px;height:' + Math.max(2, Math.round(110 * s.r / maxR)) + 'px;background:' + (s.m === mesAct ? 'var(--az2,#5A8DA6)' : 'var(--az)') + ';border-radius:4px 4px 0 0"></span></div>').join('') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin-top:4px">' + serie.map(s => '<span class="mu" style="font-size:10.5px;text-align:center">' + RES_MES(s.m).replace(' ', '<br>') + '</span>').join('') + '</div>' +
      [['Y1', 'y1'], ['Y3', 'y3']].map(([t, k]) => '<div style="display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin-top:6px;border-top:1px solid var(--ln);padding-top:4px">' + serie.map((s, i) => '<span class="peq" style="text-align:center;font-size:10.5px' + (i ? '' : ';position:relative') + '" title="' + t + ' ' + RES_MES(s.m) + '">' + (i ? '' : '<b class="mu" style="position:absolute;left:-2px;top:-14px;font-size:10px">' + t + '</b>') + (s[k] ? resNum(s[k]) : '—') + '</span>').join('') + '</div>').join('') + '</section>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:6px;min-width:0"><h2>Requiere atención</h2>' + (at.length ? at.slice(0, 16).map(v => '<a class="at" href="' + v[3] + '"><span class="tag ' + v[0] + '">' + (v[0] === 'er' ? 'Urgente' : v[0] === 'wa' ? 'Pronto' : 'Revisar') + '</span><span><b>' + esc(v[1]) + '</b><small>' + esc(v[2]) + '</small></span></a>').join('') + (at.length > 16 ? '<span class="mu peq">Y ' + (at.length - 16) + ' más en la tabla.</span>' : '') : '<p class="mu" style="margin:0">Nada pendiente con lo cargado.</p>') + '</section></div>' +
    '<section class="card tabla"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Por establecimiento</h2><span class="mu peq">Barras: retiros de cada mes (rojo = mes con retiros y sin certificado). Tocá un establecimiento para ver sus sitios y meses.</span></div><div style="overflow-x:auto"><table><thead><tr><th>Establecimiento</th><th>Último retiro</th><th>Últimos 12 meses</th><th>Certificados</th><th>Fotos</th><th>Sitios</th><th>Diagnóstico</th></tr></thead><tbody>' +
      (act.length ? act.map(e => '<tr class="cl" data-cod="' + esc(e.cod) + '"><td><b>' + esc(e.nombre) + '</b><div class="mu peq">' + esc(e.cod) + ' · ' + esc(String(e.area || '').replace('Área Programática ', '')) + '</div></td><td>' + (e.ultimo ? fechaTxt(e.ultimo) + '<br>' : '') + diasChip(e.dias) + '</td><td>' + mini(e) + '</td>' +
        '<td>' + (e.sinCert.length ? e.sinCert.map(s => '<span class="chip ' + s.nivel + ' mini">' + RES_MES(s.mes) + '</span>').join(' ') : '<span class="chip ok mini">Al día</span>') + '</td>' +
        '<td>' + (e.fotos.length ? '<span class="chip ' + (e.fotos.some(f => f.vencida) ? 'er' : 'wa') + ' mini">' + sum(e.fotos, f => f.n) + ' sin foto</span>' : '<span class="mu">—</span>') + '</td>' +
        '<td class="peq">' + e.sitios.length + (e.sitios.some(s => s.atrasado) ? ' <span class="chip gr mini">' + e.sitios.filter(s => s.atrasado).length + ' atrasado(s)</span>' : '') + '</td><td>' + chipDiag(e.diag) + '</td></tr>').join('')
        : '<tr><td colspan="7" class="mu">Ningún establecimiento' + (A ? ' del área' : '') + ' cargó manifiestos en los últimos 12 meses.</td></tr>') + '</tbody></table></div></section>' +
    (sinC.length ? '<details class="card"><summary><b>Sin manifiestos en los últimos 12 meses (' + sinC.length + ')</b></summary><p class="mu peq">Todavía no cargan (o no están habilitados). Tocá uno para abrir su ficha.</p><div style="display:flex;flex-wrap:wrap;gap:6px">' +
      sinC.sort((a, b) => String(a.nombre).localeCompare(String(b.nombre))).map(e => '<a class="btn sec" style="min-height:30px;padding:4px 10px" href="#ficha/' + encodeURIComponent(e.cod) + '">' + esc(e.nombre) + '</a>').join('') + '</div></details>' : '') +
    '<p class="mu peq">Días sin retiro: desde el último manifiesto cargado (verde hasta 10 días, amarillo de 11 a 30, rojo más de 30). Certificado: uno por mes con retiros, del operador (Ley 24.051 y Dto. 831/93); el del mes pasado figura «pendiente» hasta fin de este mes. Frecuencia pactada de cada sitio: BASE COMÚN › SITIOS. Los datos se guardan 10 minutos; «Actualizar» los trae en el momento.</p>');
  $('rsA').onchange = e => { FILTRO.area = e.target.value; resTablero(); };
  $('rsAct').onclick = () => resTablero(true);
  if ($('rsAnio')) $('rsAnio').onchange = e => { RESF.anio = e.target.value; resTablero(); };
  document.querySelectorAll('tr.ra[data-ra]').forEach(tr => tr.onclick = () => { const c = tr.dataset.ra; RESF.abiertos[c] = !RESF.abiertos[c]; resTablero(); });
  document.querySelectorAll('tr.cl[data-cod]').forEach(tr => tr.onclick = () => location.hash = '#res/' + encodeURIComponent(tr.dataset.cod));
  resMatrizEnlazar(); resMatrizCargar(false);
}
// Detalle de un establecimiento: meses (retiros, cantidades, certificado, fotos) y sitios (último manifiesto y frecuencia pactada)
async function resEst(cod) {
  if (!(await resDatos(false))) return;
  const T = REST, e = T.establecimientos.find(x => x.cod === cod), mesAct = T.hoy.slice(0, 7);
  const cargarCto = () => { if (typeof rcoDatos === 'function') rcoDatos(false).then(T => { const b = $('resEstCto'); if (b) b.innerHTML = '<h2>Contrato y costo</h2>' + rcoEstTabla(T, cod); }).catch(() => { const b = $('resEstCto'); if (b) b.innerHTML = '<h2>Contrato y costo</h2><p class="mu peq" style="margin:0">No se pudo leer el contrato.</p>'; }); };
  if (!e) { marco('#res', '<div class="cab"><div><span class="mu peq"><a class="link" href="#res">1 · Residuos › Tablero</a></span><h1>' + esc(cod) + '</h1></div></div><div class="card"><p class="mu" style="margin:0">Sin manifiestos cargados en los últimos 12 meses. <a class="link" href="#ficha/' + encodeURIComponent(cod) + '">Abrir la ficha</a></p></div>' + '<section class="card" id="resEstCto"><h2>Contrato y costo</h2><p class="mu peq" style="margin:0">Leyendo el contrato…</p></section>'); return cargarCto(); }
  const fotoDe = m => e.fotos.find(f => f.mes === m);
  const contrato = '<section class="card" id="resEstCto"><h2>Contrato y costo</h2><p class="mu peq" style="margin:0">Leyendo el contrato…</p></section>';
  marco('#res', '<div class="cab"><div><span class="mu peq"><a class="link" href="#res">1 · Residuos › Tablero</a> › ' + esc(e.cod) + '</span><h1>' + esc(e.nombre) + '</h1><span class="mu peq">Último retiro cargado: ' + (e.ultimo ? fechaTxt(e.ultimo) + ' (' + e.dias + ' días)' : 'ninguno') + '</span></div>' +
    '<div class="filtros"><a class="btn sec" href="#ficha/' + encodeURIComponent(e.cod) + '">Ficha</a><a class="btn sec" href="#diag/' + encodeURIComponent(e.cod) + '">Diagnóstico</a><a class="btn sec" href="#aud">Auditorías</a></div></div>' +
    '<div class="tb2"><section class="card tabla" style="min-width:0"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Mes por mes</h2></div><div style="overflow-x:auto"><table><thead><tr><th>Mes</th><th>Retiros</th><th>Y1</th><th>Y3</th><th>Certificado</th><th>Fotos</th></tr></thead><tbody>' +
      T.meses.slice().reverse().map(m => { const r = e.retiros[m] || 0, f = fotoDe(m), c = e.certs[m], sc = e.sinCert.find(s => s.mes === m);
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
  if (RS) { const k = mnCols(RS, { est: 'establecimiento', sit: 'sitio', area: 'area', mod: 'modelo', obl: 'obligatoria', obs: 'observaciones' });
    (RS.filas || []).forEach(f => { const v = f.v; if (!v[k.est] || !v[k.sit]) return;
      sitios[clave(v[k.est], v[k.sit])] = { est: v[k.est], sitio: v[k.sit], area: v[k.area] || '', tipo: v[k.mod] || '', oblig: !/^no/i.test(String(v[k.obl] || '').trim()), nota: v[k.obs] || '', m: [] }; }); }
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
  const S = D.sitios.filter(s => s.oblig && (!FILTRO.area || s.area === FILTRO.area)), out = [], foco = mnFoco(hoyISO), ant = mnSig(foco, -1);
  const venc = ant >= RES_MN.desde ? S.filter(s => mnEstado(s, ant, hoyISO).e === 'falta') : [];
  if (venc.length) out.push(['er', venc.length + ' matriz(ces) de Nación de ' + mnPerTxt(ant) + ' sin hacer', venc.slice(0, 4).map(s => s.sitio).join(', ') + (venc.length > 4 ? '…' : ''), '#res']);
  const dias = Math.round((new Date(mnVence(foco) + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 86400000), pend = S.filter(s => mnEstado(s, foco, hoyISO).e === 'pend');
  if (pend.length && dias <= 45) out.push([dias <= 15 ? 'er' : 'wa', 'Matriz de Nación de ' + mnPerTxt(foco) + ': faltan ' + pend.length + ' de ' + S.length, 'vence el ' + fechaTxt(mnVence(foco)) + ' (' + dias + ' días)', '#res']);
  return out;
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
  const A = FILTRO.area, todos = D.sitios.filter(s => !A || s.area === A || !s.area), oblig = todos.filter(s => s.oblig);
  const cols = [mnSig(foco, -3), mnSig(foco, -2), mnSig(foco, -1), foco];
  const est = (s, p) => mnEstado(s, p, hoyISO), cnt = (p, e) => oblig.filter(s => est(s, p).e === e).length;
  const nH = cnt(foco, 'hecha'), nP = cnt(foco, 'pend') + cnt(foco, 'falta'), ant = mnSig(foco, -1), nVen = ant >= RES_MN.desde ? cnt(ant, 'falta') : 0;
  const ultimos = oblig.map(s => s.m.filter(x => x.res != null).pop()).filter(Boolean), rojos = ultimos.filter((x, i) => mnColor(x.res, x.tipo) === 'er').length;
  const dias = Math.round((new Date(mnVence(foco) + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 86400000);
  const kpi = (t, v, sub, col) => '<div class="kpi2"><span>' + t + '</span><b' + (col ? ' style="color:' + col + '"' : '') + '>' + v + '</b><small>' + sub + '</small></div>';
  const resumen = '<div class="tb5" style="padding:12px 18px">' + kpi('Próxima: ' + mnPerTxt(foco), nH + ' de ' + oblig.length, 'hechas · faltan ' + nP + ' · vence el ' + fechaTxt(mnVence(foco)) + ' (' + dias + ' días)', nP && dias <= 15 ? 'var(--er)' : nP && dias <= 45 ? 'var(--wa)' : '') +
    kpi(mnPerTxt(ant), ant >= RES_MN.desde ? nVen : '—', ant >= RES_MN.desde ? 'vencidas sin hacer' : 'todavía no era obligatoria (desde ' + mnPerTxt(RES_MN.desde) + ')', nVen ? 'var(--er)' : '') +
    kpi('Última matriz en rojo', rojos, 'de ' + ultimos.length + ' sitios con resultado', rojos ? 'var(--er)' : '') + '</div>';
  const celda = (s, p) => { const x = est(s, p);
    if (x.e === 'hecha') return x.m.res == null ? '<span class="chip gr mini" title="Enviada; falta el resultado">s/d</span>' : '<span class="chip ' + mnColor(x.m.res, s.tipo) + ' mini" title="Evaluada el ' + (x.m.fecha ? fechaTxt(x.m.fecha) : 's/d') + '">' + x.m.res.toFixed(2).replace('.', ',') + '</span>';
    if (x.e === 'falta') return '<span class="chip er mini">Falta</span>'; if (x.e === 'pend') return '<span class="chip gr mini">Pendiente</span>'; return '<span class="mu peq">—</span>'; };
  const ests = {}; todos.forEach(s => (ests[s.est] = ests[s.est] || []).push(s));
  const orden = s => mnCon(s.tipo) ? 0 : 1;
  const filas = Object.keys(ests).sort((a, b) => { const fa = ests[a].filter(s => s.oblig && est(s, foco).e !== 'hecha').length, fb = ests[b].filter(s => s.oblig && est(s, foco).e !== 'hecha').length; return (ests[b].some(s => s.m.length) - ests[a].some(s => s.m.length)) || a.localeCompare(b); }).map(n => {
    let S = ests[n].sort((a, b) => orden(a) - orden(b) || a.sitio.localeCompare(b.sitio)); const ab = !!RES_MN.abiertos[n];
    const faltan = S.filter(s => s.oblig && est(s, foco).e !== 'hecha').length; if (RES_MN.soloFaltan && !faltan) return '';
    if (RES_MN.soloFaltan) S = S.filter(s => s.oblig && est(s, foco).e !== 'hecha');
    const conR = S.map(s => s.m.filter(x => x.res != null).pop()).filter(Boolean), prom = conR.length ? conR.reduce((a, x) => a + x.res, 0) / conR.length : null;
    return '<tr class="mn" data-mn="' + esc(n) + '" style="cursor:pointer"><td><span class="ms" aria-hidden="true" style="font-size:18px;vertical-align:-4px">' + (ab ? 'expand_less' : 'expand_more') + '</span> <b>' + esc(n) + '</b><div class="mu peq">' + S.length + ' sitio' + (S.length === 1 ? '' : 's') +
      (faltan ? ' · <span style="color:var(--er)">' + faltan + ' sin la de ' + mnPerCorto(foco) + '</span>' : ' · al día') + (prom != null ? ' · promedio ' + prom.toFixed(2).replace('.', ',') : '') + '</div></td>' +
      cols.map(p => { const h = S.filter(s => est(s, p).e === 'hecha').length, ob = S.filter(s => s.oblig && p >= RES_MN.desde).length; return '<td class="peq">' + (h || ob ? h + (ob ? ' de ' + ob : '') : '<span class="mu">—</span>') + '</td>'; }).join('') + '<td></td></tr>' +
      (ab ? S.map(s => { const u = s.m.filter(x => x.res != null), ul = u[u.length - 1], pe = u[u.length - 2], d = ul && pe ? Math.round((ul.res - pe.res) * 100) / 100 : null;
        return '<tr style="background:var(--fondo2,#F4F8FA)"><td style="padding-left:34px">' + esc(s.sitio) + ' <a class="chip gr mini" href="' + (mnCon(s.tipo) ? RES_MN.form.con : RES_MN.form.sin) + '" target="_blank" rel="noopener" title="Abrir el formulario REDCap">' + (mnCon(s.tipo) ? 'Con internación' : 'Sin internación') + ' ↗</a>' +
          (!s.oblig ? ' <span class="chip gr mini">No obligatoria</span>' : '') + (s.nota && !/^(caps|puesto sanitario)$/i.test(s.nota) ? '<div class="mu peq">' + esc(s.nota) + '</div>' : '') + (ul && ul.obs ? '<div class="mu peq">' + esc(ul.obs) + '</div>' : '') + '</td>' +
          cols.map(p => '<td>' + celda(s, p) + '</td>').join('') + '<td>' + mnSpark(s) + (d == null ? '' : '<div class="peq" style="color:' + (d > 0 ? 'var(--ok,#2E7D32)' : d < 0 ? 'var(--er)' : 'inherit') + '">' + (d > 0 ? '▲ +' : d < 0 ? '▼ ' : '= ') + d.toFixed(2).replace('.', ',') + '</div>') + '</td></tr>'; }).join('') : ''); }).join('');
  return '<section class="card tabla" id="resMatriz">' + cab('La última columna es la próxima a hacer.') + resumen + '<div style="overflow-x:auto"><table><thead><tr><th>Establecimiento / sitio</th>' + cols.map(p => '<th>' + mnPerTxt(p) + (p === foco ? '<br><span class="mu peq">próxima</span>' : '') + '</th>').join('') + '<th>Evolución</th></tr></thead><tbody>' +
    (filas || '<tr><td colspan="6" class="mu">' + (RES_MN.soloFaltan ? 'No falta ninguna matriz de ' + mnPerTxt(foco) + '.' : 'Todavía no hay sitios en MATRIZ_NACION_SITIOS.') + '</td></tr>') + '</tbody></table></div>' +
    '<p class="mu peq" style="padding:0 18px 12px;margin:0">Una matriz evaluada de enero a junio cuenta para marzo; de julio a diciembre, para septiembre. «Falta»: obligatoria y vencida (31/03 o 30/09); «Pendiente»: todavía en plazo; «—»: no era obligatoria (desde ' + mnPerTxt(RES_MN.desde) + ') o el sitio no la hace. Color según la escala de la matriz: con internación, rojo hasta 3, amarillo de 3,01 a 4,5 y verde desde 4,51; sin internación, rojo hasta 2, amarillo de 2,01 a 4 y verde desde 4,01. Cada matriz enviada en REDCap se agrega como una fila en el libro general › MATRIZ_NACION; quién la hace y con qué modelo, en MATRIZ_NACION_SITIOS. El PDF de cada matriz se guarda en Drive › MÓDULO 1 · RESIDUOS › MATRICES DE NACIÓN · REDCap, en la carpeta de su período. Es aparte de la auditoría de HyS.</p></section>';
}
function resMatrizEnlazar() {
  const redibujar = () => { const b = $('resMatriz'); if (b) { b.outerHTML = resMatrizHtml(); resMatrizEnlazar(); } };
  if ($('rsMnAct')) $('rsMnAct').onclick = () => resMatrizCargar(true);
  if ($('rsMnFal')) $('rsMnFal').onchange = e => { RES_MN.soloFaltan = e.target.checked; redibujar(); };
  document.querySelectorAll('tr.mn[data-mn]').forEach(tr => tr.onclick = () => { const n = tr.dataset.mn; RES_MN.abiertos[n] = !RES_MN.abiertos[n]; redibujar(); });
}
