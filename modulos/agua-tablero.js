// Portal HyS · 2 · Agua · Pantalla rehecha (16.10, 24/12/2026). Belén: «el módulo de agua es imposible de entender».
// Responde, en este orden: dónde se puede tomar el agua, qué hay que hacer ahora y, lugar por lugar, por qué y con qué pasos.
// «Vencido» no es «no apta»: con el análisis vencido no se sabe cómo está el agua. Por eso hay tres respuestas: sí, no y no se sabe.
// Lee TB.lab (Tablero.gs › AguaLab.gs, del libro de agua). Solo escribe los pedidos al DPSB (aglPedir y aglGuardar, en agua-plagas.js).
// 24/12/2026 (Belén: «tiene que estar por ciudad»): se ve una ciudad por vez, Trelew o Rawson, y nunca se suman. El HMH es de Trelew.
const AGT = { red: LS.get('agRed', '') === 'Rawson' ? 'Rawson' : 'Trelew', filas: {}, grupos: { no: true }, extra: false, pedViejos: false, lugar: '' };
const AGT_G = [['no', 'No se puede tomar', 'er', 'No apta'], ['ns', 'No se sabe: falta un análisis al día', 'wa', 'No se sabe'], ['si', 'Se puede tomar', 'ok', 'Apta']];
const agIso = v => /^\d{4}-\d{2}-\d{2}/.test(v || '');
const agF = v => agIso(v) ? fechaTxt(v) : 's/d';
const agLugares = () => ((TB && TB.lab) || []).filter(x => x.grupo !== 'Otros');
const agMal = x => Array.from(new Set((x.res || []).filter(m => /no apta/i.test(m.resultado)).map(m => m.donde)));
// La respuesta sale solo del último análisis; que ya se haya pedido otro no la cambia
function aguaResp(x) { return x.noAptas > 0 ? 'no' : agIso(x.ultimo) && !(x.sinConclusion > 0) && /vigente/i.test(x.estado || '') ? 'si' : 'ns'; }
// Lo que toca hacer ahora en ese lugar. El análisis completo necesita los tanques limpios antes; el de 6 meses, no.
// Lo usan esta pantalla, Hoy y el mapa: así dicen lo mismo.
function aguaPaso(x) {
  const t = x.tanques || {}, q = aguaTanques(x), n = q === 'obra' ? 0 : Math.max(0, (t.n || 0) - (t.limpios || 0)), pide = /urgente|vencido|pedir/i.test(x.aviso || ''), comp = /COMPLETO|URGENTE/.test(x.que || '');
  if (/^solicitado|^muestra tomada/i.test(x.aviso || '')) return { k: 'espera', n: n, comp: comp };
  if (/URGENTE/.test(x.que || '')) return { k: 'na', n: n, comp: true };
  if (q === 'obra' && (comp || !pide)) return { k: 'obra', n: 0, comp: comp, pide: pide };   // 27/12/2026: sin acceso a los tanques, el problema es la obra y no la limpieza
  if (pide && comp) return { k: q === 'sd' ? 'tanques' : q === 'mant' ? 'mant' : q === 'ok' ? 'pedir' : 'limpiar', n: n, comp: true, pide: true };
  if (pide) return { k: 'pedir', n: n, comp: false, pide: true };
  return q === 'urg' || q === 'na' ? { k: 'limpiar', n: n } : { k: 'nada', n: n };
}
function agPasoTxt(x) {
  const p = aguaPaso(x), tq = hoyPl(p.n, 'tanque', 'tanques'), mal = agMal(x);
  return { na: ['Limpiar ' + (p.n ? tq + ' y ' : '') + (mal.length > 1 ? 'las canillas' : 'la canilla') + (mal.length ? ' de ' + hoyLista(mal.map(m => m.toLowerCase()), 3) : ' afectada') + '. Después, pedir otro análisis', agIso(x.limite) ? 'Hasta el ' + fechaTxt(x.limite) : ''],
    limpiar: [p.pide ? 'Limpiar ' + tq + ' y después pedir el análisis' : 'Limpiar ' + tq, ''],
    tanques: ['Cargar sus tanques, limpiarlos y después pedir el análisis', ''],
    obra: ['Pedir la obra: no hay acceso a los tanques y no se pueden limpiar', ''],
    mant: ['Pedirle a Mantenimiento la limpieza del tanque y después pedir el análisis', ''],
    pedir: ['Pedir el análisis', agIso(x.limite) ? (x.limite < new Date().toISOString().slice(0, 10) ? 'Venció el ' : 'Hasta el ') + fechaTxt(x.limite) : ''],
    espera: ['Esperar el resultado', agIso(x.solicitado) ? 'Pedido el ' + fechaTxt(x.solicitado) : ''],
    nada: ['Nada por ahora', agIso(x.desde) ? 'Próximo análisis: desde el ' + fechaTxt(x.desde) : ''] }[p.k];
}
function agPorque(x) {
  const r = aguaResp(x), mal = agMal(x), bien = Array.from(new Set((x.res || []).filter(m => /^apta/i.test(m.resultado)).map(m => m.donde))).filter(d => mal.indexOf(d) < 0);
  if (r === 'no') return 'El análisis del ' + agF(x.ultimo) + ' dio no apta' + (mal.length ? ' en: ' + mal.join(', ') : '') + '.' + (bien.length ? ' Dio apta en: ' + hoyLista(bien, 4) + '.' : '');
  if (r === 'si') return 'El análisis del ' + agF(x.ultimo) + ' dio apta.';
  if (!agIso(x.ultimo)) return 'Nunca se cargó un análisis de este lugar.';
  if (x.sinConclusion > 0) return 'El laboratorio no puso conclusión en el análisis del ' + agF(x.ultimo) + '. Hay que preguntarle al DPSB.';
  return 'El último análisis es del ' + agF(x.ultimo) + ' y dio apta, pero ya pasó el plazo de 6 meses.';
}
function agEstilos() {
  capTbEstilos(); if ($('agtCss')) return; const s = document.createElement('style'); s.id = 'agtCss';
  s.textContent = '.agC{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.agC button{font:inherit;text-align:left;cursor:pointer;background:#fff;color:inherit;border:2px solid var(--ln);border-radius:12px;padding:12px 16px}.agC button.on{background:var(--az);border-color:var(--az);color:#fff}.agC b{display:block;font-size:19px}.agC span{font-size:13.5px;opacity:.9}.agC em{font-style:normal;font-weight:700}' +
    '.agK{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.agK button{font:inherit;text-align:left;cursor:pointer;background:#fff;color:inherit;border:1px solid var(--ln);border-top:5px solid var(--c);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;justify-content:flex-start}.agK button:hover b{text-decoration:underline}.agK span{display:block;font-weight:700;font-size:15px}.agK b{display:block;font-size:30px;line-height:1.2;color:var(--az)}.agK b small{font-size:15px;font-weight:400;color:var(--mu)}.agK em{display:block;font-style:normal;color:var(--mu);font-size:13.5px;line-height:1.4}' +
    '.agR{border-top:1px solid #EEF2F4}.agR>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:minmax(0,1.2fr) 110px minmax(0,1.5fr);gap:4px 18px;align-items:center;padding:11px 2px;font-size:14.5px}.agR>summary::-webkit-details-marker{display:none}.agR>summary b{color:var(--az)}.agR>summary:hover b{text-decoration:underline}.agR small{display:block;color:var(--mu);font-size:13px}.agX{background:var(--bg);border-radius:10px;padding:14px 16px;margin:0 0 12px;font-size:14.5px}.agX>p{margin:0 0 10px}.agX ol{margin:0 0 12px;padding-left:20px}.agX li{margin:5px 0}.agX .hecho{color:var(--mu)}.agX details.plg>summary{font-size:14.5px;padding:10px 2px}.agM{display:flex;flex-wrap:wrap;gap:2px 12px;padding:7px 0;border-top:1px solid #E3EAED;font-size:14px}.agM b{min-width:150px}' +
    '#agPed{display:flex;flex-direction:column;gap:12px}#agPed .aviso{margin:0}.agP{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end}.agP label.f{margin:0;min-width:0;flex:0 1 340px}.agP input.c,.agP select.c{width:100%}.agP label.f:has(input){flex-basis:200px}.agP>.peq{align-self:center}.agM button.link{margin-left:auto;background:none;border:0;padding:4px;font:inherit;color:var(--mu);text-decoration:underline;cursor:pointer}#agPed .agM>b{flex:0 1 300px}' +
    '@media(max-width:640px){.agP label.f,.agP label.f:has(input){flex:1 1 100%}.agP .btn{width:100%}#agPed .agM>b{flex-basis:100%}.agK{grid-template-columns:minmax(0,1fr);gap:8px}.agK button{padding:11px 14px}.agR>summary{grid-template-columns:minmax(0,1fr) auto}.agR>summary>span:last-child{grid-column:1/-1}.agX{padding:12px}}';
  document.head.appendChild(s);
}
function agPasos(x) {
  const p = aguaPaso(x), t = x.tanques || {}, q = aguaTanques(x), mal = agMal(x), L = [], li = (h, tx) => L.push('<li' + (h ? ' class="hecho"' : '') + '>' + tx + (h ? ' <b>Hecho.</b>' : '') + '</li>');
  if (p.k === 'nada') return '';
  if (p.k === 'obra') return '<ol><li>Pedir a la Dirección la obra para poder llegar a los tanques. Depende de la institución, no de HyS.</li><li>Con la obra hecha, limpiarlos y desinfectarlos.</li>' + (p.pide ? '<li>Después, pedir al DPSB el análisis completo.</li>' : '') + '</ol>';
  const quien = q === 'mant' ? 'La hace el mantenimiento del lugar, no HyS: pedir el comprobante.' : x.cod === 'HZT' ? 'La hacen Javier y Paulo, y la registran con el F-AGU-01.' : 'La hace el establecimiento y la registra en «Mi establecimiento».';
  if (q !== 'obra' && (p.comp || p.k === 'limpiar')) { if (q === 'sd') li(false, 'Cargar los tanques y cisternas del lugar: todavía no hay ninguno cargado.');
    if (q === 'ok') li(true, 'Limpiar los tanques (última limpieza: ' + agF(t.ultima) + ').'); else li(false, 'Limpiar y desinfectar ' + (q === 'sd' ? 'los tanques' : hoyPl(p.n, 'tanque', 'tanques') + (t.n > p.n ? ' de ' + t.n : '')) + '. ' + (q === 'na' ? 'La última limpieza (' + agF(t.ultima) + ') fue antes del análisis que dio no apta. ' : q === 'sd' ? '' : agIso(t.ultima) && !t.limpios ? 'Última limpieza: ' + agF(t.ultima) + '. ' : 'Sin limpieza registrada. ') + quien); }
  if (p.k === 'na') li(false, 'Limpiar y desinfectar ' + (mal.length ? (mal.length > 1 ? 'las canillas' : 'la canilla') + ' que dio mal: ' + esc(mal.join(', ')) : 'las canillas que dieron mal') + '.');
  if (p.k === 'espera') { li(true, 'Pedir el análisis al DPSB' + (agIso(x.solicitado) ? ' (' + fechaTxt(x.solicitado) + ')' : '') + '.'); li(false, 'Esperar a que el DPSB tome la muestra y mande el informe.'); }
  else if (p.pide || p.k === 'na') { li(false, 'Pedir al DPSB el análisis ' + (p.comp ? 'completo (bacteriológico y físico-químico)' : 'de los 6 meses (solo bacteriológico)') + (agIso(x.limite) && x.limite >= new Date().toISOString().slice(0, 10) ? ', antes del ' + fechaTxt(x.limite) : '') + '.' + (p.comp ? ' Sin la limpieza no toman la muestra.' : '')); }
  if (p.pide || p.k === 'na' || p.k === 'espera') li(false, 'Cuando llegue el informe, <a href="' + AGUA_INF.subir + '" target="_blank" rel="noopener">subirlo ↗</a>.');
  return '<ol>' + L.join('') + '</ol>';
}
// ---------- Pedidos al DPSB (24/12/2026, Belén: «permitir pedir desde el portal y guardar fechas de solicitudes») ----------
const agEspera = (x, p) => !p.muestra && p === (x.pedidos || [])[0] && !(agIso(x.ultimo) && x.ultimo >= p.fecha);
const agDias = f => Math.max(0, Math.round((new Date(agHoy() + 'T12:00:00') - new Date(f + 'T12:00:00')) / 864e5));
function agPedFila(x, p, conLugar) {
  const e = agEspera(x, p), n = agDias(p.fecha);
  return '<div class="agM" data-agq="' + esc(x.red + '|' + x.lugar + '|' + p.fecha) + '"><b>' + (conLugar ? esc(x.lugar) : fechaTxt(p.fecha)) + '</b>' + (conLugar ? '<span>Pedido el ' + fechaTxt(p.fecha) + '</span>' : '') + (p.tipo && p.tipo !== 's/d' ? '<span>' + esc(p.tipo) + '</span>' : '') +
    '<span' + (e ? ' style="color:var(--wa);font-weight:700"' : ' class="mu"') + '>' + (e ? 'Esperando' + (n ? ' hace ' + hoyPl(n, 'día', 'días') : ' desde hoy') : p.muestra ? 'Muestra tomada el ' + fechaTxt(p.muestra) : 'Sin muestra cargada') + '</span>' + (p.nota && !/^Copiado de/.test(p.nota) ? '<span class="mu">' + esc(p.nota) + '</span>' : '') +
    '<button type="button" class="link" data-agz="1">Quitar</button></div>';
}
const agTipos = t => [['parcial', 'De 6 meses (solo bacteriológico)'], ['completo', 'Completo (también físico-químico)']].map(o => '<option value="' + o[0] + '"' + (o[0] === t ? ' selected' : '') + '>' + o[1] + '</option>').join('');
// Tarjeta «Pedidos al DPSB»: pedir para cualquier lugar, guardar un pedido ya hecho y ver qué se espera
function agPedidos() {
  const c = $('agPed'); if (!c) return; const L = agLugares().filter(x => x.red === AGT.red), T = [];
  L.forEach(x => (x.pedidos || []).forEach(p => T.push([x, p]))); T.sort((a, b) => a[1].fecha < b[1].fecha ? 1 : a[1].fecha > b[1].fecha ? -1 : 0);
  const E = T.filter(z => agEspera(z[0], z[1])), V = T.filter(z => !agEspera(z[0], z[1])), x = L.find(y => y.lugar === AGT.lugar), pend = x && (x.pedidos || []).find(p => agEspera(x, p)), pl = x && aguaPaso(x);
  c.innerHTML = '<h2 style="margin:0">Pedidos de análisis al DPSB · ' + AGT.red + '</h2>' +
    '<div class="agP"><label class="f">Lugar<select class="c" id="agPl"><option value="">Elegí un lugar</option>' + L.map(y => '<option' + (y === x ? ' selected' : '') + '>' + esc(y.lugar) + '</option>').join('') + '</select></label>' +
    (x ? '<label class="f">Análisis<select class="c" id="agPt">' + agTipos(aglTipo(x)) + '</select></label>' : '') + '</div>' +
    (x ? (pend ? '<div class="aviso">Ya hay un pedido del ' + fechaTxt(pend.fecha) + ' en espera.</div>' : pl.k === 'obra' ? '<div class="aviso">Los tanques no se pueden limpiar hasta que se haga la obra. Consultá al DPSB si toma la muestra igual.</div>' : pl.comp && pl.k !== 'pedir' ? '<div class="aviso">Para el completo, primero hay que limpiar los tanques: sin la limpieza el DPSB no toma la muestra.</div>' : '') +
      '<div class="agP"><button type="button" class="btn pri" id="agPa">' + (pend ? 'Volver a abrir el formulario' : 'Pedir el análisis') + ' ↗</button><span class="mu peq">' + (pend ? 'La fecha guardada no cambia.' : 'Abre el formulario del DPSB con los datos puestos y guarda la fecha de hoy.') + '</span></div>' +
      '<div class="agP"><label class="f">¿Ya lo pediste? Fecha<input class="c" type="date" id="agPf" value="' + agHoy() + '" max="' + agHoy() + '"></label><button type="button" class="btn sec" id="agPg">Guardar la fecha</button></div>' : '') +
    '<div><h3>Esperando el resultado <span class="mu">(' + E.length + ')</span></h3>' + (E.length ? E.map(z => agPedFila(z[0], z[1], true)).join('') : '<p class="mu" style="margin:0">No hay pedidos en espera.</p>') + '</div>' +
    (V.length ? '<details class="plg" id="agPv"' + (AGT.pedViejos ? ' open' : '') + '><summary>Pedidos anteriores <span class="mu">(' + V.length + ')</span></summary><div>' + V.slice(0, AGT.pedViejos === 'todos' ? V.length : 20).map(z => agPedFila(z[0], z[1], true)).join('') + (V.length > 20 && AGT.pedViejos !== 'todos' ? '<button type="button" class="btn sec" id="agPm" style="margin-top:8px">Ver más (' + (V.length - 20) + ')</button>' : '') + '</div></details>' : '');
  $('agPl').onchange = e => { AGT.lugar = e.target.value; agPedidos(); };
  if ($('agPv')) $('agPv').ontoggle = e => { AGT.pedViejos = e.target.open && (AGT.pedViejos || true); };
  if ($('agPm')) $('agPm').onclick = () => { AGT.pedViejos = 'todos'; agPedidos(); };
  if (x) {
    $('agPa').onclick = e => { e.target.disabled = true; aglPedir(AGL.lab.indexOf(x), $('agPt').value).finally(() => { e.target.disabled = false; }); };
    $('agPg').onclick = async e => { const f = $('agPf').value; if (!agIso(f) || f > agHoy()) return toast('Elegí la fecha en que hiciste el pedido (no puede ser futura).'); e.target.disabled = true; e.target.textContent = 'Guardando…';
      if (await aglGuardar(x, 'p_agl_solicitar', { fecha: f, tipo: $('agPt').value })) toast('Pedido guardado: ' + x.lugar + ', ' + fechaTxt(f) + '.'); else if (e.target.isConnected) { e.target.disabled = false; e.target.textContent = 'Guardar la fecha'; } };
  }
}
// «Quitar» pide confirmar en el mismo botón: el pedido queda «Anulado» en la planilla, no se borra
function agQuitar(b) {
  if (!b.dataset.si) { b.dataset.si = 1; b.textContent = '¿Quitar este pedido? Sí'; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.si; b.textContent = 'Quitar'; } }, 5000); return; }
  const k = b.closest('[data-agq]').dataset.agq.split('|'), x = AGL.lab.find(y => y.red === k[0] && y.lugar === k[1]); if (!x) return;
  b.disabled = true; b.textContent = 'Quitando…';
  aglGuardar(x, 'p_agl_anular', { fecha: k[2] }).then(ok => { if (ok) toast('Pedido quitado: ' + k[1] + ', ' + fechaTxt(k[2]) + '.'); else if (b.isConnected) { b.disabled = false; delete b.dataset.si; b.textContent = 'Quitar'; } });
}
function agDetalle(x) {
  const p = aguaPaso(x), i = AGL.lab.indexOf(x), t = x.tanques || {}, q = aguaTanques(x), listo = p.k === 'pedir', can = x.canillas && x.canillas !== 's/d' ? x.canillas : 's/d', R = x.res || [];
  const res = R.map(m => '<div class="agM"><b>' + esc(m.donde) + '</b><span>' + esc(m.analisis) + '</span><span' + (/no apta/i.test(m.resultado) ? ' style="color:var(--er);font-weight:700"' : '') + '>' + esc(m.resultado) + '</span>' + (m.detalle && m.detalle !== 's/d' ? '<span class="mu" style="flex-basis:100%">' + esc(m.detalle) + '</span>' : '') + '<span class="mu">N.º ' + esc(m.nro) + '</span>' + (m.url ? '<a href="' + esc(m.url) + '" target="_blank" rel="noopener">Ver informe ↗</a>' : '') + '</div>').join('');
  const pleg = (tt, h) => '<details class="plg"><summary>' + tt + '</summary><div>' + h + '</div></details>';
  return '<p>' + esc(agPorque(x)) + '</p>' + agPasos(x) +
    ('<div class="cpn" style="margin-bottom:12px"><button type="button" class="btn ' + (listo ? 'pri' : 'sec') + '" onclick="aglPedir(' + i + ')">' + (p.k === 'espera' ? 'Volver a abrir el pedido' : 'Pedir el análisis') + ' ↗</button>' + (p.k === 'nada' || p.k === 'obra' || (p.k === 'limpiar' && !p.pide) ? '' : '<button type="button" class="btn sec" id="aglAv' + i + '" onclick="aglAviso(' + i + ')">Avisar al lugar (borrador)</button>') + '</div>') +
    ((x.pedidos || []).length ? pleg('Pedidos al DPSB <span class="mu">(' + x.pedidos.length + ')</span>', x.pedidos.map(q => agPedFila(x, q)).join('')) : '') +
    (R.length ? pleg('Resultados del último análisis <span class="mu">(' + R.length + ')</span>', res) : '') +
    pleg('Tanques <span class="mu">(' + (q === 'obra' ? 'necesitan una obra' : t.n ? t.limpios + ' de ' + t.n + ' con la limpieza al día' : 'sin cargar') + ')</span>', '<p style="margin:0">' + (q === 'obra' ? 'No hay acceso a los tanques: no se pueden limpiar hasta que se haga una obra.' : t.n ? 'Última limpieza: ' + agF(t.ultima) + '. La limpieza vale un año.' + (q === 'na' ? ' Hay que repetirla porque el agua dio no apta.' : '') + (t.quien ? ' Limpia: ' + esc(t.quien) + '.' : '') : 'No hay tanques ni cisternas cargados.') + '</p>') +
    pleg('Fechas y canillas', '<p style="margin:0 0 6px">Último bacteriológico: ' + agF(x.bact) + '. Último físico-químico: ' + agF(x.fq) + '.</p><p style="margin:0 0 6px">Próximo de 6 meses: ' + agF(x.parcial) + '. Próximo completo: ' + (agIso(x.completo) ? agF(x.completo) : 'nunca se hizo uno') + '.</p><p style="margin:0">Canillas: ' + esc(can) + '.</p>') +
    '<p style="margin:12px 0 0"><a class="link" href="#ficha/' + encodeURIComponent(x.cod) + '/agua">Cargar o corregir tanques e historial en la ficha ›</a></p>';
}
function agFila(x) {
  const g = AGT_G.find(z => z[0] === aguaResp(x)), p = agPasoTxt(x), ab = AGT.filas[x.lugar];
  return '<details class="agR" data-agl="' + esc(x.lugar) + '"' + (ab ? ' open' : '') + '><summary><span><b>' + esc(x.lugar) + '</b><small>' + (agIso(x.ultimo) ? 'Último análisis ' + fechaTxt(x.ultimo) : 'Sin análisis') + '</small></span><span><span class="chip ' + g[2] + '">' + g[3] + '</span></span><span>' + esc(p[0]) + (p[1] ? '<small>' + esc(p[1]) + '</small>' : '') + '</span></summary><div class="agX">' + (ab ? agDetalle(x) : '') + '</div></details>';
}
function agLista() {
  const c = $('agLug'); if (!c) return; const L = agLugares().filter(x => x.red === AGT.red);
  c.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:space-between;align-items:center;margin-bottom:6px"><div><h2 style="margin:0">Cada lugar · ' + AGT.red + '</h2><span class="mu peq">Tocá un lugar para ver por qué y qué pasos siguen.</span></div></div>' +
    AGT_G.map(g => { const V = L.filter(x => aguaResp(x) === g[0]); return V.length ? '<details class="plg" data-agg="' + g[0] + '"' + (AGT.grupos[g[0]] ? ' open' : '') + '><summary>' + g[1] + ' <span class="mu">(' + V.length + ')</span></summary><div>' + V.map(agFila).join('') + '</div></details>' : ''; }).join('');
  c.querySelectorAll('details[data-agg]').forEach(d => d.ontoggle = () => { AGT.grupos[d.dataset.agg] = d.open; });
  c.querySelectorAll('details[data-agl]').forEach(d => d.ontoggle = () => { AGT.filas[d.dataset.agl] = d.open; const z = d.lastElementChild; if (d.open && !z.innerHTML) z.innerHTML = agDetalle(AGL.lab.find(x => x.lugar === d.dataset.agl)); });
}
const aguaRuta = x => '#agua/' + encodeURIComponent(x.lugar);
const agCiudad = r => { if (AGT.red !== r) AGT.lugar = ''; AGT.red = r; LS.set('agRed', r); };
async function agua(fresco) {
  const R = '#agua', aca = () => location.hash.split('/')[0] === R && $('ov').hidden;
  if (!RES) { const g = LS.get('res', null); if (g) { RES = g; refrescarRes(); } else { cargando(R, 'Leyendo establecimientos…'); try { RES = await api('p_resumen', {}, 240000); LS.set('res', RES); } catch (e) { return; } } }
  if (!TB) TB = LS.get('tab', null);
  if (!TB || TB.vacio || fresco === true) { cargando(R, 'Leyendo el libro de agua…'); try { tbDetras.t = Date.now(); const n = await api('p_tablero', { fresco: fresco === true }, 240000); if (n && n.ok !== false) { TB = n; LS.set('tab', TB); } } catch (e) { if (!TB || TB.vacio) return; } }
  if (!aca()) return;
  agEstilos(); AGL.lab = Array.isArray(TB.lab) ? TB.lab : [];
  // #agua/<lugar>: desde Hoy se llega directo al lugar, en su ciudad. #agua/Trelew y #agua/Rawson abren esa ciudad.
  const W = agLugares(), q = decodeURIComponent(location.hash.split('/').slice(1).join('/') || ''), y = q && W.find(x => x.lugar === q), nuevo = agua.visto !== location.hash;
  if (nuevo && (y || /^(Trelew|Rawson)$/.test(q))) agCiudad(y ? y.red : q);
  const L = W.filter(x => x.red === AGT.red), de = r => L.filter(x => aguaResp(x) === r), no = de('no'), ns = de('ns'), nunca = ns.filter(x => !agIso(x.ultimo)).length, sc = ns.filter(x => agIso(x.ultimo) && x.sinConclusion > 0).length, viejo = ns.length - nunca - sc;
  // Los datos nuevos que llegan por detrás no cierran lo que está abierto ni mueven la pantalla
  const refrescar = () => { if (aca()) { const y = window.scrollY; agua(); window.scrollTo(0, y); } }, X = hoyDelModulo(x => (x.eje === '2' || String(x.mod || '').split(' ')[0] === '2') && hoyRed(hoyCod(x)) === AGT.red[0], location.hash, refrescar);
  const ciudad = r => { const V = W.filter(x => x.red === r), n = z => V.filter(x => aguaResp(x) === z).length; return '<button type="button" class="' + (AGT.red === r ? 'on' : '') + '" aria-pressed="' + (AGT.red === r) + '" data-agr="' + r + '"><b>' + r + '</b><span>' + (r === 'Trelew' ? 'HMH, HZT y sus CAPS' : 'HSST y sus CAPS') + ' · ' + hoyPl(V.length, 'lugar', 'lugares') + (n('no') ? ' · <em>' + n('no') + ' no apta</em>' : '') + '</span></button>'; };
  const b = (u, t) => '<a class="btn sec" href="' + u + '" target="_blank" rel="noopener">' + t + ' ↗</a>', k = (g, c, t, n, d) => '<button type="button" style="--c:' + c + '" data-agk="' + g + '"><span>' + t + '</span><b>' + n + ' <small>' + (n === 1 ? 'lugar' : 'lugares') + '</small></b><em>' + d + '</em></button>';
  marco(R, '<div class="cab"><div><h1>Agua</h1></div><div class="filtros">' + b(AGUA_INF.subir, 'Subir un informe') + '<button class="btn sec" id="agAct">Actualizar</button></div></div>' +
    (W.length ? '<div class="agC" role="group" aria-label="Ciudad">' + ciudad('Trelew') + ciudad('Rawson') + '</div>' : '') +
    (!W.length || TB.labError ? '<div class="aviso error">No se pudo leer el libro de agua' + (TB.labError ? ': ' + esc(TB.labError) : '') + '. Tocá «Actualizar». Mientras tanto, los análisis están en el <a href="' + AGUA_INF.tablero + '" target="_blank" rel="noopener">libro ↗</a>.</div>' : '') +
    (L.length ? '<section style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:0">¿Dónde se puede tomar el agua en ' + AGT.red + '?</h2><div class="agK">' +
      k('no', 'var(--er)', 'No', no.length, no.length ? no.map(x => esc(x.lugar) + (agMal(x).length ? ': dio mal en ' + esc(hoyLista(agMal(x).map(m => m.toLowerCase()), 3)) : '')).join('. ') + '.' : 'Ningún análisis dio no apta.') +
      k('ns', '#C98A1B', 'No se sabe', ns.length, [viejo ? hoyPl(viejo, 'tiene', 'tienen') + ' el análisis vencido' : '', nunca ? hoyPl(nunca, 'nunca tuvo', 'nunca tuvieron') + ' análisis' : '', sc ? hoyPl(sc, 'quedó', 'quedaron') + ' sin conclusión' : ''].filter(Boolean).join(', ') + (ns.length ? '. No quiere decir que el agua esté mal.' : 'Todos tienen el análisis al día.')) +
      k('si', '#2E7D4F', 'Sí', de('si').length, 'El análisis está al día y dio apta.') + '</div></section>' : '') + '<div id="agHacer">' + X.html + '</div>' + (L.length ? '<section class="card" id="agPed"></section><section class="card" id="agLug"></section>' : '') +
    '<section class="card" style="padding:0"><details class="ctD" id="agMas"' + (AGT.extra ? ' open' : '') + '><summary>Formularios, carpetas y reglas</summary><div>' +
      '<div class="cpn">' + b(AGUA_INF.dpsb, 'Formulario del DPSB en blanco') + b('https://hyslhmh-sudo.github.io/manifiestos/mipyv/F-AGU-01-T.pdf', 'F-AGU-01 · Limpieza de tanques') + (AGT.red === 'Rawson' ? b(AGUA_INF.rawson, 'Informes red Rawson') : b(AGUA_INF.trelew, 'Informes red Trelew')) + b(AGUA_INF.normativa, 'Normativa y POE del DPSB') + b(AGUA_INF.tablero, 'Libro de agua') + '<a class="btn sec" href="#modelos" id="invModelo">Modelo para relevar tanques</a><a class="btn sec" href="#edif">Relevamiento de edificios</a></div>' +
      '<div><h3>Cada cuánto</h3><p style="margin:0">Cada 6 meses, análisis bacteriológico. Una vez por año, el completo (también físico-químico), con los tanques limpios. Si da no apta: limpiar y analizar de nuevo en 15 días hábiles. Dto. 351/79, art. 57, y POE del DPSB.</p></div>' +
      '<div><h3>Quién hace qué</h3><p style="margin:0">HyS: limpieza de tanques, pedido al DPSB y seguimiento. El establecimiento: dar acceso el día de la muestra y hacer las reparaciones.</p></div>' +
      '<div><h3>Si el formulario del DPSB aparece vacío</h3><p style="margin:0">Es un borrador viejo que guardó Google. Abajo de todo tocá «Borrar formulario» y volvé a tocar «Pedir el análisis». Revisalo antes de enviarlo.</p></div></div></details></section>');
  X.enlazar(); agPedidos(); agLista(); $('agPed') && [$('agPed'), $('agLug')].forEach(z => z.addEventListener('click', e => { const q = e.target.closest('[data-agz]'); if (q) agQuitar(q); })); $('agAct').onclick = () => agua(true); $('agMas').ontoggle = e => { AGT.extra = e.target.open; }; $('invModelo').onclick = () => { MOD.tipo = 'INVENTARIO_AGUA'; };
  const abrir = g => { AGT.grupos[g] = true; agLista(); };
  document.querySelectorAll('[data-agk]').forEach(z => z.onclick = () => { abrir(z.dataset.agk); const d = document.querySelector('[data-agg="' + z.dataset.agk + '"]'); if (d) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  document.querySelectorAll('[data-agr]').forEach(z => z.onclick = () => { agCiudad(z.dataset.agr); agua(); });
  if (y && nuevo) { AGT.filas[q] = true; abrir(aguaResp(y)); const d = Array.from(document.querySelectorAll('[data-agl]')).find(z => z.dataset.agl === q); if (d) d.scrollIntoView({ block: 'center' }); }
  agua.visto = location.hash;
}
