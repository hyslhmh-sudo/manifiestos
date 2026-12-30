// ------------------------------------------------------------------ Del plan a la tarea (versión 0 · 30/12/2026, pedido de Belén)
// «Poder hacer operativo lo planificado y escrito y asignarlo»: cada acción del Plan de acción se reparte en tareas con persona y fecha.
// No hay hoja nueva. Cada tarea va donde esa persona ya la ve, con el N.º de la acción (AC-…) como referencia:
//   Macarena y Melani: BASE COMÚN › TAREAS_HYS (OBSERVACIONES «Acción AC-…») · las ven en «Mi establecimiento».
//   Paulo y Javier: EQUIPO_TRABAJOS (OBSERVACIONES «Acción AC-…») · se ven en Equipo HyS; la app MIP todavía no las muestra.
//   Belén: RECORDATORIOS (columna TAREA = AC-…) · se ven en Hoy.
// La acción no se cierra sola: cuando están todas hechas, avisa y la cierra Belén. No cambia el Apps Script.
const PT = { d: null, t: 0, pide: null };
const PT_MOD = { 1: 'Residuos', 2: 'Agua', 3: 'Plagas', 7: 'Incendio' };
const ptRef = s => (/\bAC-\d{4,}\b/.exec(String(s || '')) || [''])[0];
const ptUrls = s => esc(s).replace(/https:\/\/[^\s<>"]+/g, u => '<a href="' + u + '" target="_blank" rel="noopener">Ver el documento ↗</a>');
function ptLeer(fresco) {
  if (PT.pide) return PT.pide;
  if (!fresco && PT.d && Date.now() - PT.t < 300000) return Promise.resolve(PT.d);
  PT.pide = Promise.all([api('p_eq_datos', { fresco: true }, 60000).then(r => { if (!r || !r.ok) throw new Error('equipo'); return r; }), eqHojaTareas(), recHoja('r')]).then(([e, t, r]) => {
    const L = {}, pone = (ac, x) => { if (ac) (L[ac] = L[ac] || []).push(x); };
    t.filas.forEach(o => { if (o.TAREA) pone(ptRef(o.OBSERVACIONES), { id: o.ID, quien: o.PARA, que: o.TAREA, plazo: eqIso(o.PLAZO_2) || eqIso(o.PLAZO), hecha: /^hecha/i.test(o.ESTADO), donde: 'Mi establecimiento' }); });
    e.trabajos.forEach(o => { if (o.ESTADO !== 'Ya no corresponde') pone(ptRef(o.OBSERVACIONES), { id: o.ID, quien: o.PERSONA, que: o.TRABAJO, plazo: o.PLAZO, hecha: o.ESTADO === 'Hecho', nota: o.ESTADO === 'No se pudo' ? 'No se pudo' + (o.RESULTADO ? ': ' + o.RESULTADO : '') : '', donde: 'Equipo HyS' }); });
    r.filas.forEach(o => { if (/^AC-\d+$/.test(o.TAREA || '') && !/^cuadrante$/i.test(o.TIPO)) pone(o.TAREA, { id: o.ID, quien: 'Belén', que: o.TEMA, plazo: recIso(o.PLAZO), hecha: /^hecho/i.test(o.ESTADO), cuando: recIso(o.HECHO_EL), donde: 'Hoy' }); });
    PT.d = { L: L, equipo: e.personas.filter(p => p.ESTADO !== 'Inactivo'), th: t }; PT.t = Date.now(); return PT.d;
  }).finally(() => { PT.pide = null; });
  return PT.pide;
}
const ptCuenta = l => l.filter(x => x.hecha).length + ' de ' + l.length + (l.length === 1 ? ' tarea hecha' : ' tareas hechas');
// En la lista del Plan de acción: cuánto lleva cada acción que ya tiene tareas
function ptLista() {
  if (!document.querySelector('[data-pt]')) return;
  ptLeer().then(d => document.querySelectorAll('[data-pt]').forEach(s => { const l = d.L[s.dataset.pt]; s.textContent = l ? ptCuenta(l) : ''; })).catch(() => {});
}
// Dentro de una acción: sus tareas y el formulario para asignar otra
async function ptAccion(a, fresco) {
  const m = document.querySelector('#ov .modal'); if (!m) return;
  let c = $('ptCaja'); if (!c) { c = document.createElement('section'); c.id = 'ptCaja'; c.className = 'card'; c.style.cssText = 'margin:0 0 12px;padding:12px 14px'; m.insertBefore(c, $('mErr')); }
  c.dataset.ac = a.ID; if (!fresco && !(PT.d && Date.now() - PT.t < 300000)) c.innerHTML = '<b>Tareas de esta acción</b><div class="mu peq">Buscando…</div>';
  let d; try { d = await ptLeer(fresco); } catch (e) { if ($('ptCaja') === c) { c.innerHTML = '<b>Tareas de esta acción</b><div class="peq">No se pudieron leer. <button class="link" type="button" id="ptRe">Reintentar</button></div>'; $('ptRe').onclick = () => ptAccion(a, true); } return; }
  if ($('ptCaja') !== c || c.dataset.ac !== a.ID) return;
  const hoy = recHoy(), l = (d.L[a.ID] || []).slice().sort((x, y) => (x.cuando || x.plazo || '9999').localeCompare(y.cuando || y.plazo || '9999')), n = l.filter(x => x.hecha).length;
  const fila = x => '<div style="display:flex;gap:10px;justify-content:space-between;border-top:1px solid #E3EBEE;padding:8px 0"><div style="min-width:0"><b>' + esc(String(x.quien || 's/d')) + '</b> · ' + esc(x.que) + '<div class="mu peq">' + esc(x.id) + ' · en ' + esc(x.donde) + (x.nota ? ' · ' + esc(x.nota) : '') + '</div></div><div class="peq" style="text-align:right;white-space:nowrap;font-weight:700;color:' + (x.hecha ? '#1F7A4D' : x.plazo && x.plazo < hoy ? '#B4361F' : 'inherit') + '">' + (x.hecha ? 'Hecha' + (x.cuando ? '<br>' + eqF(x.cuando) : '') : (x.plazo ? eqF(x.plazo) : 'sin fecha')) + '</div></div>';
  c.innerHTML = '<b>Tareas de esta acción</b>' + (l.length ? '<div style="height:8px;border-radius:8px;background:#DFE9EC;margin:8px 0 4px;overflow:hidden"><div style="height:100%;width:' + Math.round(n / l.length * 100) + '%;background:#1F7A4D"></div></div><div class="mu peq" style="margin-bottom:6px">' + ptCuenta(l) + '</div>' + l.map(fila).join('') : '<div class="mu peq" style="margin:4px 0 6px">Todavía no tiene. Repartila en pasos, cada uno con una persona y una fecha.</div>') +
    (l.length && n === l.length && a.abierta !== false && !/^(Hecha|Eficaz)$/.test(a.ESTADO) ? '<div class="aviso peq" style="margin:6px 0">Están todas hechas. Verificá el resultado y cambiá el estado de la acción.</div>' : '') +
    '<details id="ptNueva" style="margin-top:6px"><summary style="cursor:pointer;font-weight:700">+ Asignar una tarea</summary><div class="campos" style="margin-top:8px">' +
      '<label class="f">Para quién<select class="c" id="ptQ"><option value=""></option><option value="*">Belén (yo)</option>' + d.equipo.map(p => '<option value="' + esc(p.ID) + '">' + esc(p.NOMBRE) + (eqLic(p) ? ' (de licencia)' : '') + '</option>').join('') + '</select></label>' +
      '<label class="f">Hasta cuándo<input class="c" type="date" id="ptP"></label>' +
      '<label class="f ancho">Qué tiene que hacer<textarea class="c" id="ptT"></textarea></label><label class="f ancho">Detalle (si hace falta)<textarea class="c" id="ptD"></textarea></label></div>' +
      '<div class="mu peq" id="ptDonde" style="margin:6px 0"></div><div class="aviso error" id="ptErr" hidden></div><button class="btn pri" type="button" id="ptOk">Asignar</button></details>';
  const per = () => d.equipo.find(p => p.ID === $('ptQ').value), enMi = p => /establecimiento/i.test(p.CARGA_EN);
  $('ptQ').onchange = () => { const v = $('ptQ').value, p = per(); $('ptDonde').textContent = v === '*' ? 'Te va a aparecer en Hoy.' : p ? (enMi(p) ? 'La va a ver en «Mi establecimiento» apenas la asignes.' : 'Queda en Equipo HyS. Su app todavía no muestra tareas: avisale vos.') : ''; };
  $('ptOk').onclick = async () => {
    const v = $('ptQ').value, p = per(), que = $('ptT').value.trim(), det = $('ptD').value.trim(), pl = $('ptP').value, err = t => { $('ptErr').textContent = t; $('ptErr').hidden = !t; };
    if (!v || !que || !pl) return err('Completá para quién, qué tiene que hacer y hasta cuándo.');
    if (pl < hoy) return err('La fecha ya pasó.');
    if (l.some(x => !x.hecha && eqN(x.que) === eqN(que))) return err('Esa tarea ya está asignada en esta acción.');
    err(''); $('ptOk').disabled = true; $('ptOk').textContent = 'Asignando…'; let e = '';
    try { e = v === '*' ? await recAgregar({ TIPO: 'Averiguar', TEMA: que, DETALLE: det, PLAZO: recAr(pl), LINK: '#ges', ESTADO: 'Pendiente', TAREA: a.ID }) : enMi(p) ? await ptEnMi(a, p, que, det, pl) : await ptEnEquipo(a, p, que, det, pl); } catch (x) { e = 'No se pudo conectar con el sistema. Antes de repetir, cerrá y abrí la acción para ver si quedó.'; }
    if ($('ptCaja') !== c) return;
    if (e) { $('ptOk').disabled = false; $('ptOk').textContent = 'Asignar'; return err(e); }
    toast('Tarea asignada.'); EQD = null;
    // Ya se guardó: se agrega a la lista sin volver a leer las tres hojas (tardaba más de 10 s). La próxima vez que se abra, se lee todo de nuevo.
    (d.L[a.ID] = d.L[a.ID] || []).push({ id: 'recién asignada', quien: p ? p.NOMBRE.split(' ')[0] : 'Belén', que: que, plazo: pl, hecha: false, donde: !p ? 'Hoy' : enMi(p) ? 'Mi establecimiento' : 'Equipo HyS' });
    PT.d = d; PT.t = Date.now(); await ptAccion(a); ptLista(); PT.t = 0;
  };
}
async function ptEnEquipo(a, p, que, det, pl) {
  const r = await api('p_eq_guardar', { hoja: 'EQUIPO_TRABAJOS', campos: { PERSONA: p.NOMBRE, TRABAJO: que + (det ? '. ' + det : ''), LUGAR: [a.ESTABLECIMIENTO, a.SITIO].filter(Boolean).join(' · '), PLAZO: pl, PRIORIDAD: 'Media', OBSERVACIONES: 'Acción ' + a.ID } }, 60000);
  return r && r.ok ? '' : (r && r.mensaje) || 'No se pudo guardar.';
}
async function ptEnMi(a, p, que, det, pl) {   // el número y las columnas salen de la planilla como está ahora
  const h = await eqHojaTareas(), n = Math.max(0, ...h.filas.map(f => Number((/^TH-(\d+)$/.exec(f.ID || '') || [0, 0])[1]))) + 1, val = {};
  const est = /^(HZT|HMH|HSST)$/.test(a.ESTABLECIMIENTO) ? a.ESTABLECIMIENTO : 'HZT';
  const o = { ID: 'TH-' + String(n).padStart(3, '0'), ESTABLECIMIENTO: est, PARA: p.NOMBRE.split(' ')[0], MODULO: PT_MOD[parseInt(a.MODULO)] || 'Documentos', TAREA: que, DETALLE: det || 'Es parte de: ' + a.ACCION, PLAZO: recAr(pl), ESTADO: 'Abierta', CREADO: recAr(recHoy()), OBSERVACIONES: 'Acción ' + a.ID };
  for (const k of Object.keys(o)) { const j = h.cab.indexOf(k); if (j < 0) return 'En la planilla de tareas no está la columna «' + k + '».'; val[j] = o[k]; }
  const r = await api('p_dat_agregar', { id: HOY_BC, hoja: 'TAREAS_HYS', enc: 5, valores: val }, 60000);
  return r && r.ok ? '' : (r && r.mensaje) || 'No se pudo guardar.';
}
