// Portal HyS · 9 · Capacitaciones · Tablero (16.08, 24/12/2026). Belén: «el tablero de control de cada módulo está mal diseñado y no muestra lo útil», y antes: «van primero las obligatorias cumplidas».
// Responde, en este orden: qué hay que cerrar, cuánto se cumplió, qué conviene dictar, a qué servicio, y qué clases vienen. Los números del año y el detalle por establecimiento quedan plegados.
// Lee el libro CAPACITACIONES (c_tablero, c_cumplimiento y c_dictados). No escribe nada.
let CAPCUT = null, CAPDI = null;   // cumplimiento por servicio y dictados de los últimos 60 días
const CAPTB = { hosp: '', todos: false, abiertos: {} };
const capTbRepintar = () => { if ($('ov').hidden) { if (location.hash === '#cap') capTablero(); else if (/^#?(inicio)?$/.test(location.hash)) inicio(); } };
// Clases que ya pasaron y no tienen ningún asistente: también es una tarea de «Hoy» (hoyExtras)
function capClasesPedir(fresco) {
  if (!CAPDI) CAPDI = LS.get('capDi', null);
  if (capClasesPedir.t && !fresco && Date.now() - capClasesPedir.t < 600000) return; capClasesPedir.t = Date.now();
  capApi('c_dictados', { dias: 60 }, 120000).then(r => { const antes = JSON.stringify(capClasesAbiertas()); CAPDI = { lista: r.lista.map(x => ({ id: x.id, fecha: x.fecha, nombre: x.nombre, ahora: x.ahora, estado: x.estado, inscriptos: x.inscriptos, asistentes: x.asistentes, auto: x.auto })) }; LS.set('capDi', CAPDI); if (JSON.stringify(capClasesAbiertas()) !== antes) capTbRepintar(); }).catch(() => { capClasesPedir.t = 0; });
}
const capClasesAbiertas = () => ((CAPDI && CAPDI.lista) || []).filter(x => !x.auto && x.fecha && !Number(x.asistentes) && !/cancel|suspend/i.test(x.estado + ' ' + x.ahora) && capDicPasado(Object.assign({}, x, { ahora: '' })));
function capCumPedir(fresco) {
  if (!CAPCUT) CAPCUT = LS.get('capCut', null);
  if (capCumPedir.t && !fresco && Date.now() - capCumPedir.t < 600000) return; capCumPedir.t = Date.now(); capCumPedir.falla = false;
  capApi('c_cumplimiento', { fresco: !!fresco }, 240000).then(r => { CAPCUT = { kpi: r.kpi, caps: r.caps, secuencia: r.secuencia, calculado: r.calculado, servicios: r.servicios.map(s => ({ servicio: s.servicio, est: s.est, personal: s.personal, pct: s.pct, conAlguna: s.conAlguna, faltan: s.faltan, elegibles: s.elegibles, sug: s.sugeridas && s.sugeridas[0] ? s.sugeridas[0].corto : '' })) }; LS.set('capCut', CAPCUT); capTbRepintar(); })
    .catch(() => { capCumPedir.t = Date.now() - 540000; capCumPedir.falla = true; if (!CAPCUT) capTbRepintar(); });
}
function capTbEstilos() {
  if ($('capTbCss')) return; const s = document.createElement('style'); s.id = 'capTbCss';
  s.textContent = '.ctK{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0}.ctK>div{padding:4px 18px;border-left:1px solid var(--ln)}.ctK>div:first-child{border-left:0;padding-left:0}.ctK b{display:block;font-size:30px;line-height:1.15;color:var(--az)}.ctK span{font-size:13.5px;font-weight:700}.ctK small{display:block;color:var(--mu);font-size:13.5px}' +
    '.ctR{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px 18px;align-items:center;padding:11px 18px;border-top:1px solid #EEF2F4;color:inherit;text-decoration:none;font-size:14.5px}.ctR b{color:var(--az)}.ctR small{display:block;color:var(--mu);font-size:13px}.ctR .n{text-align:right;font-weight:700;white-space:nowrap}.ctR .btn{min-height:36px;padding:6px 14px;font-size:13.5px;white-space:nowrap}' +
    '.ctS{display:grid;grid-template-columns:minmax(0,1.5fr) 84px 130px minmax(0,1.2fr);gap:4px 16px;align-items:center;padding:9px 18px;border-top:1px solid #EEF2F4;color:inherit;text-decoration:none;font-size:14.5px}a.ctS:hover b,a.ctR:hover b{text-decoration:underline}.ctS b{color:var(--az)}.ctS.h{font-size:12.5px;font-weight:700;color:var(--mu);border-top:0}.ctS small{color:var(--mu);font-size:13px}.ctB{display:flex;align-items:center;gap:8px}.ctB i{flex:1;height:8px;border-radius:9px;background:#E3EAED;overflow:hidden}.ctB i>i{display:block;height:100%;background:#5894A7;border-radius:0}.ctB span{min-width:38px;text-align:right;font-weight:700}' +
    '.ctH{padding:14px 18px 10px;display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:space-between;align-items:flex-end}.ctH h2{margin:0}.ctD>summary{cursor:pointer;font-weight:700;color:var(--az);padding:14px 18px}.ctD>div{padding:0 18px 16px;display:flex;flex-direction:column;gap:18px}.ctD h3{margin:0 0 8px;font-size:15px}' +
    '@media(max-width:640px){.ctK{grid-template-columns:minmax(0,1fr);gap:10px}.ctK>div{border-left:0;padding:0;border-top:1px solid var(--ln);padding-top:10px}.ctK>div:first-child{border-top:0;padding-top:0}.ctR{grid-template-columns:minmax(0,1fr) auto;padding:11px 14px}.ctR .btn{grid-column:1/-1;justify-self:start}.ctS{grid-template-columns:minmax(0,1fr) 110px;padding:10px 14px}.ctS.h{display:none}.ctS .ctp{display:none}.ctS .ctg{grid-column:1/-1}}';
  document.head.appendChild(s);
}
// Qué conviene dictar: por capacitación obligatoria, a cuántas personas les falta y cuántas la pueden hacer ya (incendio va en orden: extintores, seguridad humana, evacuación)
function capTbDictar() {
  const C = CAPCUT, S = C.servicios, F = {};
  S.forEach(s => Object.keys(s.faltan || {}).forEach(c => { const f = F[c] = F[c] || { c: c, n: 0, e: 0, s: [] }; f.n += s.faltan[c]; f.e += (s.elegibles || {})[c] || 0; f.s.push([s.servicio, s.faltan[c]]); }));
  const nom = c => { const x = C.caps[c] || {}; return x.corto && x.corto.length < (x.nombre || '').length ? x.corto : x.nombre || c; }, sec = C.secuencia || [];
  const L = Object.values(F).sort((a, b) => b.e - a.e || b.n - a.n), antes = c => { const i = sec.indexOf(c); return i > 0 ? nom(sec[i - 1]) : ''; };
  const fila = f => '<div class="ctR"><span><b>' + esc(nom(f.c)) + '</b><small>' + (f.e < f.n && antes(f.c) ? 'Va después de «' + esc(antes(f.c)) + '»: hoy la ' + (f.e === 1 ? 'puede hacer 1 persona' : 'pueden hacer ' + f.e) + '.' : 'Donde más falta: ' + f.s.sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => esc(x[0]) + ' (' + x[1] + ')').join(', ') + '.') + '</small></span><span class="n">' + f.n.toLocaleString('es-AR') + ' <span class="mu" style="font-weight:400">personas</span></span><a class="btn sec" href="#capdicnuevo/' + encodeURIComponent(f.c) + '">Nueva clase</a></div>';
  const v = L.slice(0, 5), r = L.slice(5);
  return '<section class="card tabla" style="padding:0"><div class="ctH"><div><h2>Qué conviene dictar</h2><span class="mu peq">Obligatorias que faltan, en el HMH y el HZT. Las 5 que más personas pueden hacer ya.</span></div><a class="btn sec" href="#capag">Abrir horarios</a></div>' + v.map(fila).join('') +
    (r.length ? '<details class="ctD" data-ct="dic"' + (CAPTB.abiertos.dic ? ' open' : '') + '><summary>Ver las otras ' + r.length + ' obligatorias</summary>' + r.map(fila).join('') + '</details>' : '') + '</section>';
}
function capTbServicios() {
  const pr = new Set(CAPT.semaforo.servicios.filter(s => s.prioritario).map(s => s.servicio)), MIN = CAPT.semaforo.minPersonas || 3, H = CAPTB.hosp;
  const T = CAPCUT.servicios.filter(s => !H || (s.est || {})[H]), G = T.filter(s => s.personal >= MIN).sort((a, b) => pr.has(b.servicio) - pr.has(a.servicio) || b.personal - a.personal), ch = T.filter(s => s.personal < MIN), V = CAPTB.todos ? G : G.slice(0, 10);
  const est = s => Object.keys(s.est || {}).sort().map(k => k + (Object.keys(s.est).length > 1 ? ' ' + s.est[k] : '')).join(', ');
  return '<section class="card tabla" style="padding:0" id="ctSer"><div class="ctH"><div><h2>Cómo está cada servicio</h2><span class="mu peq">Primero los prioritarios, después los que tienen más personal. Tocá uno para ver a quién le falta.</span></div><div class="cpn">' + [['', 'Todos'], ['HMH', 'HMH'], ['HZT', 'HZT']].map(x => '<button type="button" class="fchip' + (H === x[0] ? ' on' : '') + '" aria-pressed="' + (H === x[0]) + '" data-cth="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></div>' +
    '<div class="ctS h"><span>Servicio</span><span>Personal</span><span>Cumplido</span><span>Conviene empezar por</span></div>' +
    V.map(s => '<a class="ctS" href="#capserv/' + encodeURIComponent(s.servicio) + '"><span><b>' + esc(s.servicio) + '</b> <small>' + esc(est(s)) + (pr.has(s.servicio) ? ' · prioritario' : '') + '</small></span><span class="ctp">' + s.personal + '</span><span class="ctB"><i><i style="width:' + Math.min(100, s.pct) + '%"></i></i><span>' + s.pct + ' %</span></span><small class="ctg">' + esc(tcCorto(s.sug || 'Nada pendiente', 60)) + '</small></a>').join('') +
    '<div style="padding:12px 18px;border-top:1px solid #EEF2F4;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center">' + (G.length > 10 ? '<button type="button" class="btn sec" id="ctTod">' + (CAPTB.todos ? 'Ver menos' : 'Ver los ' + G.length + ' servicios') + '</button>' : '') +
    (ch.length ? '<span class="mu peq">Hay otros ' + ch.length + ' nombres de servicio con 1 o 2 personas. Muchos son el mismo servicio escrito distinto. <a href="#capcump">Verlos en Cumplimiento</a></span>' : '') + '</div></section>';
}
function capTbClases(T) {
  const D = {}, hoy = new Date().toISOString().slice(0, 10); T.dictados.filter(d => d.fecha >= hoy).forEach(d => { const k = d.codigo; (D[k] = D[k] || { n: String(d.nombre).replace(/^CAP-HYS-\d+ · /, ''), L: [], x: d }).L.push(d); });
  const f = d => d.fecha.slice(8, 10) + '/' + d.fecha.slice(5, 7), G = Object.values(D);
  return '<section class="card tabla" style="padding:0"><div class="ctH"><h2>Próximas clases</h2><a class="btn sec" href="#capdicnuevo">Nueva clase</a></div>' +
    (G.length ? G.map(g => '<a class="ctR" href="#capdic"><span><b>' + esc(g.n) + '</b><small>' + g.L.map(f).join(', ') + ' · ' + esc(g.x.hora || 's/d') + ' · ' + esc(g.x.modalidad || 's/d') + (g.L.some(d => d.abierta === false) ? ' · falta abrirla' : '') + '</small></span></a>').join('') : '<p class="mu" style="margin:0;padding:4px 18px 16px">No hay clases con fecha.</p>') +
    (T.abiertas.length ? '<div class="ctH" style="border-top:1px solid var(--ln)"><h3 style="margin:0;font-size:15px">Siempre disponibles, con link</h3></div>' + T.abiertas.map(c => '<div class="ctR"><span><b>' + esc(c.nombre) + '</b><small>' + c.registros + ' registros en el ciclo</small></span><span class="cpn">' + (c.link ? '<button class="btn sec capCopiar" type="button" data-l="' + esc(c.link) + '">Copiar link</button>' + (c.qr ? '<a class="btn sec" href="' + esc(c.qr) + '" target="_blank" rel="noopener">QR ↗</a>' : '') : '<span class="mu peq">Sin link</span>') + '</span></div>').join('') : '') + '</section>';
}
function capTbAnio(T) {
  const K = T.kpi, hoyM = new Date().toISOString().slice(0, 7);
  const M = T.meses, maxM = Math.max(4, ...M.map(m => m.n)), W = 640, Hh = 210, x0 = 36, b = 180, k = 150 / maxM, paso = (W - x0 - 8) / M.length, bw = Math.min(30, paso - 10);
  const nomM = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  let sv = ''; [0, .5, 1].forEach(f => { const v = Math.round(maxM * f), y = b - v * k; sv += '<line x1="' + x0 + '" y1="' + y + '" x2="' + W + '" y2="' + y + '" stroke="#D6DEE2"/><text x="' + (x0 - 8) + '" y="' + (y + 4) + '" font-size="11" fill="#5B6B73" text-anchor="end">' + v + '</text>'; });
  M.forEach((m, i) => { const x = x0 + 6 + i * paso, h = m.n * k, col = m.mes >= hoyM ? '#5894A7' : '#0D313F';
    if (m.n) sv += '<g><title>' + nomM[Number(m.mes.slice(5, 7)) - 1] + ' ' + m.mes.slice(0, 4) + ': ' + m.n + ' registros</title><rect x="' + x + '" y="' + (b - h) + '" width="' + bw + '" height="' + h + '" rx="3" fill="' + col + '"/><text x="' + (x + bw / 2) + '" y="' + (b - h - 5) + '" font-size="11" font-weight="700" fill="#0D313F" text-anchor="middle">' + m.n + '</text></g>';
    sv += '<text x="' + (x + bw / 2) + '" y="' + (b + 18) + '" font-size="11" fill="#5B6B73" text-anchor="middle">' + nomM[Number(m.mes.slice(5, 7)) - 1] + '</text>'; });
  const meses = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="100%" role="img" aria-label="Registros por mes del ciclo">' + sv + '</svg>' +
    leyenda([['Hasta septiembre: histórico, tal como se cargó', '#0D313F'], ['Mes en curso', '#5894A7']]);
  // Participación
  const part = '<div style="overflow-x:auto"><table class="peq" style="width:100%;border-collapse:collapse"><thead><tr style="text-align:left;color:var(--mu);font-size:11.5px;letter-spacing:.5px"><th style="padding:6px 8px">CAPACITACIÓN</th><th style="padding:6px 8px;text-align:right">REGISTROS</th><th style="padding:6px 8px;text-align:right">PERSONAS</th><th style="padding:6px 8px;text-align:right">APROBADOS</th></tr></thead><tbody>' +
    T.participacion.map(p => '<tr style="border-top:1px solid #EEF2F4"><td style="padding:8px">' + esc(p.nombre) + '</td><td style="padding:8px;text-align:right">' + p.registros + '</td><td style="padding:8px;text-align:right">' + p.personas + '</td><td style="padding:8px;text-align:right">' + (p.aprobados ? p.aprobados : '—') + '</td></tr>').join('') +
    '</tbody></table></div><span class="mu peq">Registros: asistencias y evaluaciones (en los programas, cada encuentro cuenta). «—»: sin evaluación.</span>';

  const PE = (T.semaforo && T.semaforo.porEstablecimiento) || [], est = PE.map(e => '<tr style="border-top:1px solid #EEF2F4"><td style="padding:8px"><b>' + esc(e.nombre) + '</b></td><td style="padding:8px;text-align:right">' + e.personas + '</td><td style="padding:8px;text-align:right">' + e.registros + '</td><td style="padding:8px;white-space:nowrap"><button class="link capEstVer" type="button" data-est="' + esc(e.nombre) + '">Ver personas</button></td></tr><tr class="capEstFila" data-estf="' + esc(e.nombre) + '" hidden><td colspan="4" style="padding:0 8px 12px"></td></tr>').join('');
  return '<section class="card" style="padding:0"><details class="ctD" data-ct="anio"' + (CAPTB.abiertos.anio ? ' open' : '') + '><summary>Números del ciclo: ' + K.registros.toLocaleString('es-AR') + ' registros de ' + K.personas.toLocaleString('es-AR') + ' personas</summary><div>' +
    '<p class="mu" style="margin:0">Aprobó el ' + K.aprobacion + ' % de las evaluaciones rendidas. Por público: ' + T.publico.map(p => esc(String(p[0]).toLowerCase().replace('trelew', 'Trelew').replace('chubut', 'Chubut')) + ' ' + p[1]).join(', ') + '.</p>' +
    '<div style="max-width:720px"><h3>Registros por mes</h3>' + meses + '</div><div><h3>Por capacitación</h3>' + part + '</div></div></details></section>' +
    (est ? '<section class="card" style="padding:0"><details class="ctD" data-ct="est"' + (CAPTB.abiertos.est ? ' open' : '') + '><summary>Personas capacitadas de cada establecimiento (' + PE.length + ')</summary><div style="overflow-x:auto"><table class="peq" style="width:100%;border-collapse:collapse"><thead><tr style="text-align:left;color:var(--mu)"><th style="padding:6px 8px">Establecimiento</th><th style="padding:6px 8px;text-align:right">Personas</th><th style="padding:6px 8px;text-align:right">Registros</th><th></th></tr></thead><tbody>' + est + '</tbody></table><span class="mu peq">Sale del establecimiento de cada persona (libro CAPACITACIONES, hoja PERSONAS).</span></div></details></section>' : '');
}
async function capTablero(fresco) {
  if (!CAPT) CAPT = LS.get('capt', null);
  // Lo guardado en el navegador se muestra enseguida; si tiene más de 10 minutos se actualiza solo
  if (CAPT && !fresco && !capTablero.pidiendo && (!CAPT.calculado || Date.now() - Date.parse(CAPT.calculado) > 600000)) {
    capTablero.pidiendo = true; setTimeout(async () => { try { if (location.hash === '#cap') { const r = await capApi('c_tablero', { fresco: true }, 180000); CAPT = r; LS.set('capt', r); capTablero.error = ''; if (location.hash === '#cap' && $('ov').hidden) capTablero(); } } catch (e) { capTablero.error = capMsg(e); } finally { setTimeout(() => { capTablero.pidiendo = false; }, 60000); } }, 200);
  }
  if (!CAPT || fresco) {
    if (!CAPT) cargando('#cap', 'Armando el tablero de capacitaciones…'); else toast('Actualizando…');
    try { CAPT = await capApi('c_tablero', { fresco: !!fresco }, 180000); LS.set('capt', CAPT); capTablero.error = ''; }
    catch (e) { if (!CAPT) return marco('#cap', capError(e)); capTablero.error = capMsg(e); toast('No se pudo actualizar: se muestran los últimos datos guardados.'); }
    if (location.hash.split('/')[0] !== '#cap') return;
  }
  capTbEstilos(); capClasesPedir(fresco); capCumPedir(fresco);
  const T = CAPT, K = T.kpi, C = CAPCUT, meta = C ? C.kpi.diasMeta : Math.ceil((Date.parse(T.ciclo.meta) - Date.now()) / 864e5);
  const X = hoyDelModulo(x => x.eje === '9' || x.g === 'val' || String(x.mod || '').split(' ')[0] === '9', '#cap', capTablero, fresco), viejo = Date.now() - Date.parse(T.calculado) > 86400000;
  const faltaC = '<section class="card"><span class="mu">' + (capCumPedir.falla ? 'No se pudo leer el cumplimiento por servicio. Tocá «Actualizar».' : 'Leyendo el cumplimiento de cada servicio…') + '</span></section>';
  marco('#cap', '<div class="cab"><div><h1>Capacitaciones</h1><span class="mu peq">Ciclo ' + esc(T.ciclo.nombre) + ' · datos del ' + new Date(T.calculado).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</span></div><div class="filtros"><a class="btn sec" href="' + CAP_LIBRO + '" target="_blank" rel="noopener">Libro ↗</a><button class="btn sec" id="capAct">Actualizar</button></div></div>' +
    (viejo && capTablero.error ? '<div class="aviso error">No se pudo actualizar: ' + esc(capTablero.error) + '</div>' : '') + X.html +
    '<section class="card"><div class="ctK"><div><span>Obligatorias cumplidas</span><b>' + K.matriz + ' %</b><small>' + (C ? C.kpi.porEst.slice().sort((a, b) => a.codigo.localeCompare(b.codigo)).map(e => esc(e.codigo) + ' ' + e.pct + ' %').join(' · ') + ' · HSST s/d, falta su nómina' : 'HMH y HZT') + '</small></div>' +
      '<div><span>Hicieron al menos una</span><b>' + K.personalCon.toLocaleString('es-AR') + ' de ' + K.personal.toLocaleString('es-AR') + '</b><small>personas del HMH y el HZT, en este ciclo</small></div>' +
      '<div><span>Tiempo para la meta</span><b>' + (meta > 0 ? meta + ' días' : 'Venció') + '</b><small>La meta es el ' + fechaTxt(T.ciclo.meta) + '</small></div></div></section>' +
    (C ? capTbDictar() + capTbServicios() : faltaC) + capTbClases(T) + capTbAnio(T));
  X.enlazar(); $('capAct').onclick = () => capTablero(true);
  capTbSerEnlazar();
  document.querySelectorAll('details[data-ct]').forEach(d => d.ontoggle = () => { CAPTB.abiertos[d.dataset.ct] = d.open; });
  document.querySelectorAll('.capCopiar').forEach(x => x.onclick = () => capCopiar(x.dataset.l, 'Link copiado.'));
  document.querySelectorAll('.capEstVer').forEach(x => x.onclick = async () => {
    const est = x.dataset.est, fila = document.querySelector('.capEstFila[data-estf="' + CSS.escape(est) + '"]'), td = fila.firstElementChild;
    if (!fila.hidden) { fila.hidden = true; x.textContent = 'Ver personas'; return; }
    fila.hidden = false; x.textContent = 'Ocultar'; td.innerHTML = '<div class="mu peq" style="padding:8px">Leyendo las personas de ' + esc(est) + '…</div>';
    let r; try { r = await capApi('c_est_personas', { est: est }, 180000); } catch (e) { td.innerHTML = '<div class="aviso peq">' + esc(capMsg(e)) + '</div>'; return; }
    const L = r.lista || [], cods = (r.capacitaciones || []).map(c => c.codigo);
    // 23/10/2026: en la planilla van los nombres de las capacitaciones, no los códigos
    const nomCap = {}; (r.capacitaciones || []).forEach(c => { nomCap[c.codigo] = c.nombre; });
    const csv = () => { const c = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', cab = ['DNI', 'APELLIDO Y NOMBRE', 'SERVICIO', 'FUNCION', 'ULTIMA FECHA', 'CANTIDAD', 'CAPACITACIONES'];
      const b = new Blob(['\ufeff' + [cab].concat(L.map(p => [p.dni, p.nombre, p.servicio, p.funcion, p.ultima ? fechaTxt(p.ultima) : 's/d', p.caps.length, p.caps.map(k => nomCap[k] || k).join(' · ')])).map(f => f.map(c).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'Capacitados ' + est + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
    td.innerHTML = '<div style="border:1px solid var(--ln);border-radius:10px;padding:10px;background:#FAFCFD;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b>' + L.length + ' persona(s) de ' + esc(r.nombre || est) + '</b><button class="btn sec capEstCsv" style="min-height:30px;padding:3px 10px;font-size:12px">Descargar planilla</button></div>' +
      '<div style="overflow-x:auto;max-height:420px;overflow-y:auto"><table class="peq" style="width:100%;border-collapse:collapse"><thead><tr style="text-align:left;color:var(--mu);font-size:11px"><th style="padding:4px 6px">PERSONA</th><th style="padding:4px 6px">SERVICIO · FUNCIÓN</th><th style="padding:4px 6px">CAPACITACIONES</th><th style="padding:4px 6px">ÚLTIMA</th></tr></thead><tbody>' +
      L.map(p => '<tr style="border-top:1px solid #EEF2F4;cursor:pointer" data-dni="' + esc(p.dni) + '"><td style="padding:5px 6px"><b>' + esc(p.nombre) + '</b><div class="mu">DNI ' + esc(p.dni) + '</div></td><td style="padding:5px 6px">' + esc(p.servicio) + '<div class="mu">' + esc(p.funcion) + '</div></td><td style="padding:5px 6px">' + p.caps.map(c => '<span class="chip mini gr" style="margin:1px" title="' + esc(nomCap[c] || c) + '">' + esc(c.replace('CAP-HYS-', '')) + '</span>').join('') + '</td><td style="padding:5px 6px;white-space:nowrap">' + esc(p.ultima ? fechaTxt(p.ultima) : 's/d') + '</td></tr>').join('') +
      '</tbody></table></div><span class="mu peq">Números de capacitación: ' + (r.capacitaciones || []).map(c => esc(c.codigo.replace('CAP-HYS-', '')) + ' = ' + esc(c.nombre)).join(' · ') + '. Tocá una persona para abrir su ficha.</span></div>';
    td.querySelector('.capEstCsv').onclick = csv;
    td.querySelectorAll('tr[data-dni]').forEach(t => t.onclick = () => location.hash = '#capper/' + encodeURIComponent(t.dataset.dni));
  });
}
function capTbSerEnlazar() {
  document.querySelectorAll('[data-cth]').forEach(b => b.onclick = () => { CAPTB.hosp = b.dataset.cth; CAPTB.todos = false; capTbSerPintar(); });
  if ($('ctTod')) $('ctTod').onclick = () => { CAPTB.todos = !CAPTB.todos; capTbSerPintar(); };
}
function capTbSerPintar() { const b = $('ctSer'); if (b) { b.outerHTML = capTbServicios(); capTbSerEnlazar(); } }
