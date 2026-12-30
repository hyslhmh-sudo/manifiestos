// ------------------------------------------------------------------ Equipo HyS (versión 0 · 02/12/2026, pedido de Belén)
// Personal del Servicio (Macarena, Melani, Javier y Paulo): funciones, responsabilidades, metas, trabajos asignados y qué cargó cada uno
// día a día desde el 01/07/2026 (Mi establecimiento del HZT y del HMH, y la app MIP; solo lectura). Lo ve solo Belén.
// Datos: BASE COMÚN › EQUIPO, EQUIPO_FUNCIONES y EQUIPO_TRABAJOS (Equipo.gs › p_eq_…). Sin GitHub, todo se corrige en esas hojas.
// 30/12/2026 (Belén: «actualizar a mediano, corto y largo plazo; en cada uno debe figurar profesiograma y ficha; en equipo, el doc de funciones y misiones»):
// se suman las tareas de BASE COMÚN › TAREAS_HYS (las que Macarena y Melani ven en «Mi establecimiento»), para no cargarlas dos veces; acá son solo para ver.
// Los enlaces salen de EQUIPO: columnas PROFESIOGRAMA, PUESTO_PROFESIOGRAMA, FICHA_FUNCIONES y FUNCIONES_Y_MISIONES (esta última, una sola vez, en cualquier fila).

let EQD = null, EQA = null, EQT = { filas: [], url: '', error: '' };
const eqF = s => s ? String(s).slice(0, 10).split('-').reverse().join('/') : 's/d';
const eqDias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const eqChipT = e => '<span class="chip mini ' + ({ 'Pendiente': 'gr', 'En curso': 'pa', 'Hecho': 'ok', 'No se pudo': 'er', 'Vigente': 'pa', 'Cumplida': 'ok', 'No cumplida': 'er', 'Ya no corresponde': 'gr' }[e] || 'gr') + '">' + esc(e || 's/d') + '</span>';
const eqPrio = p => p === 'Alta' ? '<span class="chip mini er">Alta</span>' : p === 'Baja' ? '<span class="chip mini gr">Baja</span>' : '<span class="chip mini wa">' + esc(p || 'Media') + '</span>';
// De licencia (29/12/2026, Belén): se elige en BASE COMÚN › EQUIPO › ESTADO. Reemplaza al aviso de «días hábiles sin cargar»; al volver, poner «Activo».
const eqLic = p => /^de licencia$/i.test(String(p.ESTADO || '').trim());
const eqAbierto = t => !/^(Hecho|No se pudo|Ya no corresponde)$/.test(t.ESTADO);
const eqDe = (t, nombre) => String(t.PERSONA || '').split(/\s*,\s*/).indexOf(nombre) >= 0;
// Días hábiles (lunes a viernes) entre una fecha y hoy, sin contar la fecha
function eqHabiles(desde, hoy) { let n = 0; const d = new Date(desde + 'T12:00:00'), h = new Date(hoy + 'T12:00:00'); while (d < h) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w && w < 6 && d < h) n++; } return n; }

// Tareas de «Mi establecimiento» (TAREAS_HYS) con la misma forma que un trabajo del equipo. Se buscan por título de columna, no por posición.
const eqN = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const eqIso = s => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '').trim()); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : /^\d{4}-\d{2}-\d{2}/.test(s || '') ? String(s).slice(0, 10) : ''; };
async function eqHojaTareas() {   // la hoja entera, por nombre de columna
  const out = { filas: [], cab: [], url: '' }; let desde = 0, r;
  do {
    r = await api('p_dat_hoja', { id: HOY_BC, hoja: 'TAREAS_HYS', enc: 5, orden: 'nuevas', desde: desde }, 60000);
    if (!r || !r.ok) throw new Error((r && r.mensaje) || 'No se pudo leer la hoja.');
    out.url = r.url || ''; out.cab = r.cab;
    r.filas.forEach(f => { if (out.filas.some(x => x.fila === f.fila)) return; const o = { fila: f.fila }; r.cab.forEach((c, j) => o[c] = String(f.v[j] == null ? '' : f.v[j]).trim()); out.filas.push(o); });
    desde += r.porPagina || 100;
  } while (r.filas.length && desde < r.total);
  return out;
}
async function eqTareas() {
  const h = await eqHojaTareas();
  return { url: h.url, error: '', filas: h.filas.filter(o => o.TAREA && !/^aviso/i.test(o.MODULO) && /^(abierta)?$/i.test(o.ESTADO)).map(o => ({ th: 1, fila: o.fila, ID: o.ID || 's/d', para: (o.PARA || '').split(/\s*[,;]\s*/).map(eqN).filter(Boolean), PERSONA: o.PARA || 's/d', TRABAJO: o.TAREA, DETALLE: o.DETALLE, LUGAR: [o.ESTABLECIMIENTO, o.SITIO].filter(Boolean).join(' · '), PLAZO: eqIso(o.PLAZO_2) || eqIso(o.PLAZO), PRIORIDAD: /urgente/i.test(o.TAREA) ? 'Alta' : '', ESTADO: 'Pendiente', ASIGNADO_EL: eqIso(o.CREADO), OBSERVACIONES: o.OBSERVACIONES })) };
}
// Trabajos asignados desde acá + tareas de «Mi establecimiento» de alguien del equipo (las de Belén no van)
function eqTodos() {
  const P = EQD.personas.filter(p => p.ESTADO !== 'Inactivo');
  return EQD.trabajos.concat(EQT.filas.map(t => { const N = P.filter(p => { const n = eqN(p.NOMBRE); return t.para.some(q => n === q || n.split(' ')[0] === q); }).map(p => p.NOMBRE); return N.length ? Object.assign({}, t, { PERSONA: N.join(', ') }) : null; }).filter(Boolean));
}
// Corto: vencidos y hasta un mes · mediano: de uno a tres meses · largo: más de tres meses. Sale del plazo, así que se mueven solos.
const EQ_PLAZOS = [['c', 'Corto plazo', 'vencidos y hasta un mes'], ['m', 'Mediano plazo', 'de uno a tres meses'], ['l', 'Largo plazo', 'más de tres meses'], ['s', 'Sin fecha', 'falta poner el plazo']];
const eqTramo = t => { if (!t.PLAZO) return 's'; const d = eqDias(EQD.hoy, t.PLAZO); return d <= 31 ? 'c' : d <= 92 ? 'm' : 'l'; };
const eqPorPlazo = (a, b) => (a.PLAZO || '9999').localeCompare(b.PLAZO || '9999');
function eqGrupos(L) {
  return EQ_PLAZOS.map(g => { const l = L.filter(t => eqTramo(t) === g[0]).sort(eqPorPlazo); if (!l.length) return '';
    return '<details class="eqTr" data-tr="' + g[0] + '"' + (EQP.cerr.has(g[0]) ? '' : ' open') + ' style="margin-top:10px"><summary style="cursor:pointer;font-weight:700;padding:6px 0">' + g[1] + ' (' + l.length + ') <span class="mu peq" style="font-weight:400">· ' + g[2] + '</span></summary>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' + l.map(eqFilaTrabajo).join('') + '</div></details>'; }).join('');
}
const eqDeAccion = t => { const m = /\bAC-\d{4,}\b/.exec(t.OBSERVACIONES || ''); return m ? ' · <a href="#ges">viene de la acción ' + m[0] + '</a>' : ''; };
function eqBindGrupos() { document.querySelectorAll('.eqTr').forEach(d => d.ontoggle = () => EQP.cerr[d.open ? 'delete' : 'add'](d.dataset.tr)); }
const eqLink = u => /^https:\/\//.test(String(u || '').trim()) ? String(u).trim() : '';
const eqDoc = (u, n, falta) => eqLink(u) ? '<a class="btn sec" href="' + esc(eqLink(u)) + '" target="_blank" rel="noopener">' + n + ' ↗</a>' : '<span class="peq mu">' + n + ': s/d' + (falta ? ' (' + falta + ')' : '') + '</span>';

async function equipoPantalla(fresco) {
  const sub = decodeURIComponent(location.hash.replace(/^#equipo\/?/, ''));
  if (!EQD || fresco) {
    cargando('#equipo', 'Buscando el equipo…');
    const [d, a, t] = await Promise.all([api('p_eq_datos', {}, 60000).catch(() => null), api('p_eq_actividad', { fresco: !!fresco }, 300000).catch(() => null), eqTareas().catch(e => ({ filas: [], url: '', error: (e && e.message) || 'No se pudo leer la hoja.' }))]);
    EQT = t;
    EQD = d && d.ok ? d : { personas: [], funciones: [], trabajos: [], error: (d && (d.mensaje || d.error)) || 'No se pudo leer el equipo.' };
    EQA = a && a.ok ? a : { registros: [], errores: [(a && (a.mensaje || a.error)) || 'No se pudo leer lo cargado.'] };
    if (location.hash.replace(/^#/, '').split('/')[0] !== 'equipo') return;
  }
  return sub ? eqPersona(sub) : eqInicio();
}
function eqResumenPersona(p) {
  const hoy = EQD.hoy, R = (EQA.registros || []).filter(r => r.p.indexOf(p.ID) >= 0);
  const ult = R.length ? R[0].f : '', mes = hoy.slice(0, 7), sem = new Date(hoy + 'T12:00:00'); sem.setDate(sem.getDate() - 6);
  const semIso = sem.toISOString().slice(0, 10);
  return { R: R, ult: ult, sinCargar: ult ? eqHabiles(ult, hoy) : null, semana: R.filter(r => r.f >= semIso).length, mes: R.filter(r => r.f.slice(0, 7) === mes).length,
    dias: new Set(R.filter(r => r.f.slice(0, 7) === mes).map(r => r.f)).size,
    abiertos: eqTodos().filter(t => eqDe(t, p.NOMBRE) && eqAbierto(t)), metas: EQD.funciones.filter(f => f.PERSONA === p.NOMBRE && f.TIPO === 'Meta' && /^(Vigente|En curso)$/.test(f.ESTADO)) };
}
function eqAtencion() {
  const hoy = EQD.hoy, it = [];
  eqTodos().filter(eqAbierto).forEach(t => { if (!t.PLAZO) return; const d = eqDias(hoy, t.PLAZO);
    if (d < 0) it.push([0, '<b>Vencido hace ' + (-d) + ' día(s):</b> ' + esc(t.TRABAJO) + ' · ' + esc(t.PERSONA) + ' (plazo ' + eqF(t.PLAZO) + ')']);
    else if (d <= 7) it.push([1, '<b>Vence ' + (d ? 'en ' + d + ' día(s)' : 'hoy') + ':</b> ' + esc(t.TRABAJO) + ' · ' + esc(t.PERSONA)]); });
  EQD.funciones.filter(f => f.TIPO === 'Meta' && /^(Vigente|En curso)$/.test(f.ESTADO) && f.PLAZO).forEach(f => { const d = eqDias(hoy, f.PLAZO);
    if (d < 0) it.push([0, '<b>Meta con plazo vencido:</b> ' + esc(f.DESCRIPCION) + ' · ' + esc(f.PERSONA) + ' (' + eqF(f.PLAZO) + ')']);
    else if (d <= 15) it.push([1, '<b>Meta por vencer (' + eqF(f.PLAZO) + '):</b> ' + esc(f.DESCRIPCION) + ' · ' + esc(f.PERSONA)]); });
  EQD.personas.filter(p => p.ESTADO !== 'Inactivo' && !eqLic(p)).forEach(p => { const r = eqResumenPersona(p);
    if (r.sinCargar == null) it.push([2, esc(p.NOMBRE) + ': no hay nada cargado a su nombre desde el ' + eqF(EQA.desde) + '.']);
    else if (r.sinCargar >= 3) it.push([1, esc(p.NOMBRE) + ': no carga nada hace ' + r.sinCargar + ' días hábiles (último: ' + eqF(r.ult) + ').']); });
  return it.sort((a, b) => a[0] - b[0]);
}
function eqCabecera(titulo, sub) {
  const H = EQD.hojas || {};
  return '<div class="cab"><div><span class="mu peq">Más · Personal del Servicio' + (sub ? ' · <a href="#equipo">Equipo HyS</a>' : '') + '</span><h1>' + esc(titulo) + '</h1>' +
    '<span class="mu peq">Funciones, metas y trabajos de cada uno, y lo que cargó día a día en «Mi establecimiento» y en la app MIP desde el ' + eqF(EQA.desde || '2026-07-01') + '. Lo ves solo vos.</span></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec" type="button" id="eqAct">↻ Actualizar</button>' +
    (H.EQUIPO_TRABAJOS ? '<a class="btn sec" href="' + esc(H.EQUIPO_TRABAJOS) + '" target="_blank" rel="noopener">Planilla ↗</a>' : '') + '</div></div>' +
    (EQD.error ? '<section class="card"><b>No se pudo cargar el equipo.</b><div class="mu peq">' + esc(EQD.error) + ' Mientras tanto, todo está en BASE COMÚN › EQUIPO, EQUIPO_FUNCIONES y EQUIPO_TRABAJOS.</div></section>' : '') +
    (EQT.error && !EQD.error ? '<div class="aviso peq" style="margin-bottom:10px">No se pudieron leer las tareas de «Mi establecimiento»: faltan en esta pantalla. Tocá «↻ Actualizar».</div>' : '') +
    ((EQA.errores || []).length ? '<div class="aviso peq" style="margin-bottom:10px">No se pudo leer todo lo cargado: ' + esc(EQA.errores.join(' · ')) + '</div>' : '');
}
const eqPie = '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>';
function eqFormTrabajo(nombre) {
  const P = EQD.personas.filter(p => p.ESTADO !== 'Inactivo');
  return '<details class="card" id="eqNuevoT"' + (nombre ? '' : '') + '><summary style="cursor:pointer;font-weight:700">+ Asignar un trabajo</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">' +
    '<div class="peq mu">Para quién</div><div style="display:flex;gap:12px;flex-wrap:wrap">' + P.map(p => '<label class="peq"><input type="checkbox" class="eqPer" value="' + esc(p.NOMBRE) + '"' + (p.NOMBRE === nombre ? ' checked' : '') + '> ' + esc(p.NOMBRE) + '</label>').join('') + '</div>' +
    '<label class="peq mu">Qué hay que hacer<textarea id="eqTT" rows="2" style="width:100%"></textarea></label>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><label class="peq mu" style="flex:2 1 200px">Dónde<input id="eqTL" placeholder="Ej.: CAPS Amaya, HMH planta baja"></label>' +
    '<label class="peq mu" style="flex:1 1 140px">Plazo<input id="eqTP" type="date"></label>' +
    '<label class="peq mu" style="flex:1 1 120px">Prioridad<select id="eqTR">' + EQD.prioridades.map(p => '<option' + (p === 'Media' ? ' selected' : '') + '>' + p + '</option>').join('') + '</select></label></div>' +
    '<div><button class="btn pri" type="button" id="eqTG">Asignar</button></div></div></details>';
}
function eqBindForm(volver) {
  if (!$('eqTG')) return;
  $('eqTG').onclick = async () => {
    const per = [...document.querySelectorAll('.eqPer:checked')].map(i => i.value), c = { PERSONA: per.join(', '), TRABAJO: $('eqTT').value.trim(), LUGAR: $('eqTL').value.trim(), PLAZO: $('eqTP').value, PRIORIDAD: $('eqTR').value };
    if (!per.length || !c.TRABAJO) return toast('Elegí para quién y escribí qué hay que hacer.');
    $('eqTG').disabled = true; const r = await api('p_eq_guardar', { hoja: 'EQUIPO_TRABAJOS', campos: c }).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); $('eqTG').disabled = false;
    if (r && r.ok) { toast('Trabajo asignado (' + r.id + ').'); await eqRecargarDatos(); volver(); } else toast((r && r.mensaje) || 'No se pudo guardar.');
  };
}
async function eqRecargarDatos() { const d = await api('p_eq_datos', { fresco: true }, 60000).catch(() => null); if (d && d.ok) EQD = d; }
// Tarea de «Mi establecimiento»: solo para ver. La cierra quien la tiene con «Listo», o se corrige en la planilla.
function eqFilaTarea(t) {
  const venc = t.PLAZO && t.PLAZO < EQD.hoy;
  return '<div class="card" style="padding:12px 14px;' + (venc ? 'border-left:4px solid var(--er)' : '') + '" data-th="' + esc(t.ID) + '">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>' + esc(t.TRABAJO) + '</b> ' + (t.PRIORIDAD ? eqPrio(t.PRIORIDAD) + ' ' : '') + '<span class="chip mini pa">En «Mi establecimiento»</span></div>' +
    '<div class="peq mu">' + esc(t.PERSONA) + (t.LUGAR ? ' · ' + esc(t.LUGAR) : '') + ' · asignado ' + eqF(t.ASIGNADO_EL) + ' · plazo ' + eqF(t.PLAZO) + ' · ' + esc(t.ID) + eqDeAccion(t) + '</div>' +
    (t.DETALLE ? '<details class="peq" style="margin-top:4px"><summary style="cursor:pointer">Ver detalle</summary><div style="margin-top:4px">' + esc(t.DETALLE) + '</div></details>' : '') +
    '<div class="peq mu" style="margin-top:4px">Se cierra sola cuando toca «Listo».' + (eqLink(EQT.url) ? ' <a href="' + esc(EQT.url) + '&range=A' + t.fila + '" target="_blank" rel="noopener">Cambiar el plazo en la planilla ↗</a>' : '') + '</div></div>';
}
function eqFilaTrabajo(t) {
  if (t.th) return eqFilaTarea(t);
  const venc = eqAbierto(t) && t.PLAZO && t.PLAZO < EQD.hoy;
  return '<div class="card" style="padding:12px 14px;' + (venc ? 'border-left:4px solid var(--er)' : '') + '" data-tid="' + esc(t.ID) + '">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>' + esc(t.TRABAJO) + '</b> ' + eqPrio(t.PRIORIDAD) + ' ' + eqChipT(t.ESTADO) + '</div>' +
    '<div class="peq mu">' + esc(t.PERSONA) + (t.LUGAR ? ' · ' + esc(t.LUGAR) : '') + ' · asignado ' + eqF(t.ASIGNADO_EL) + ' · plazo ' + eqF(t.PLAZO) + (t.CERRADO_EL ? ' · cerrado ' + eqF(t.CERRADO_EL) : '') + ' · ' + esc(t.ID) + eqDeAccion(t) + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;align-items:flex-end">' +
    '<label class="peq mu" style="flex:0 1 150px">Estado<select data-k="ESTADO">' + EQD.estTra.concat(EQD.estTra.indexOf(t.ESTADO) < 0 && t.ESTADO ? [t.ESTADO] : []).map(e => '<option' + (e === t.ESTADO ? ' selected' : '') + '>' + e + '</option>').join('') + '</select></label>' +
    '<label class="peq mu" style="flex:0 1 150px">Plazo<input type="date" data-k="PLAZO" value="' + esc(t.PLAZO) + '"></label>' +
    '<label class="peq mu" style="flex:1 1 220px">Resultado o motivo<input data-k="RESULTADO" value="' + esc(t.RESULTADO) + '"></label>' +
    '<button class="btn sec" type="button" data-tg="' + esc(t.ID) + '">Guardar</button></div></div>';
}
// El servidor pide siempre la persona y el trabajo (o la función): sin ellos rechazaba el cambio de estado (corregido el 30/12/2026)
function eqConFijos(lista, id, claves, c) { const o = EQD[lista].find(x => x.ID === id) || {}; claves.forEach(k => { if (c[k] == null) c[k] = o[k] || ''; }); return c; }
function eqBindTrabajos(volver) {
  document.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => {
    const card = b.closest('[data-tid]'), c = {}; card.querySelectorAll('[data-k]').forEach(i => c[i.dataset.k] = i.value);
    b.disabled = true; const r = await api('p_eq_guardar', { hoja: 'EQUIPO_TRABAJOS', id: b.dataset.tg, campos: eqConFijos('trabajos', b.dataset.tg, ['PERSONA', 'TRABAJO'], c) }).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); b.disabled = false;
    if (r && r.ok) { toast('Guardado.'); await eqRecargarDatos(); volver(); } else toast((r && r.mensaje) || 'No se pudo guardar.');
  });
}

function eqInicio() {
  const P = EQD.personas.filter(p => p.ESTADO !== 'Inactivo'), aten = eqAtencion(), abiertos = eqTodos().filter(eqAbierto), mision = EQD.personas.map(p => eqLink(p.FUNCIONES_Y_MISIONES)).find(Boolean) || '';
  const tarjeta = p => { const r = eqResumenPersona(p);
    return '<a class="card" href="#equipo/' + encodeURIComponent(p.ID) + '" style="text-decoration:none;color:inherit;display:block;flex:1 1 230px;min-width:220px">' +
      '<div style="font-size:17px;font-weight:700;color:var(--az)">' + esc(p.NOMBRE) + '</div><div class="peq mu">' + esc(p.ROL || 's/d') + ' · carga en ' + esc(p.CARGA_EN || 's/d') + '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px" class="peq">' +
      '<div><b style="font-size:20px">' + r.semana + '</b><br><span class="mu">cargas en 7 días</span></div>' +
      '<div><b style="font-size:20px">' + r.mes + '</b><br><span class="mu">en el mes (' + r.dias + ' días)</span></div>' +
      '<div><b style="font-size:20px">' + r.abiertos.length + '</b><br><span class="mu">trabajos abiertos</span></div>' +
      '<div><b style="font-size:20px">' + r.metas.length + '</b><br><span class="mu">metas en curso</span></div></div>' +
      '<div class="peq" style="margin-top:8px">' + (r.ult ? 'Última carga: <b>' + eqF(r.ult) + '</b>' + (!eqLic(p) && r.sinCargar >= 3 ? ' <span class="chip mini wa">' + r.sinCargar + ' días hábiles sin cargar</span>' : '') : '<span class="chip mini gr">Sin cargas registradas</span>') + (eqLic(p) ? ' <span class="chip mini pa">De licencia</span>' : '') + '</div></a>'; };
  marco('#equipo', eqCabecera('Equipo HyS') +
    '<section class="card" style="margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div><b>Funciones y misiones del Servicio</b><div class="peq mu">Misión, funciones y perfil de cada puesto. Versión 0, para tu revisión.</div></div>' +
      eqDoc(mision, 'Abrir documento', 'falta el enlace en BASE COMÚN › EQUIPO') + '</section>' +
    '<section class="card" style="border-left:4px solid var(--pa)"><h2 style="font-size:17px;margin:0 0 6px">Necesita tu atención</h2>' +
      (aten.length ? '<ul class="peq" style="margin:0;padding-left:18px">' + aten.map(a => '<li>' + a[1] + '</li>').join('') + '</ul>' : '<div class="peq">Nada vencido ni por vencer, y todos cargaron en los últimos días hábiles.</div>') + '</section>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' + (P.length ? P.map(tarjeta).join('') : '<section class="card mu">Todavía no hay personas en BASE COMÚN › EQUIPO.</section>') + '</div>' +
    '<h2 style="font-size:17px;margin:18px 0 8px">Trabajos abiertos (' + abiertos.length + ')</h2>' + eqFormTrabajo('') +
    (abiertos.length ? eqGrupos(abiertos) : '<section class="card mu peq" style="margin-top:8px">No hay trabajos abiertos.</section>') +
    '<div class="mu peq" style="margin-top:10px">Lo cargado se calculó el ' + esc(EQA.calculado || 's/d') + '. Solo cuenta lo que dice quién lo cargó: lo viejo sin ese dato no aparece.</div>' + eqPie);
  $('eqAct').onclick = () => equipoPantalla(true);
  eqBindForm(eqInicio); eqBindTrabajos(eqInicio); eqBindGrupos();
}

function eqPersona(id) {
  const p = EQD.personas.find(x => x.ID === id || x.NOMBRE === id);
  if (!p) { marco('#equipo', eqCabecera('Equipo HyS', 1) + '<section class="card">No encontré a esa persona en BASE COMÚN › EQUIPO.</section>'); $('eqAct').onclick = () => equipoPantalla(true); return; }
  const r = eqResumenPersona(p), F = EQD.funciones.filter(f => f.PERSONA === p.NOMBRE), T = eqTodos().filter(t => eqDe(t, p.NOMBRE)), abi = T.filter(eqAbierto), cerr = T.filter(t => !eqAbierto(t)).sort((a, b) => (b.CERRADO_EL || '').localeCompare(a.CERRADO_EL || ''));
  const fijas = F.filter(f => f.TIPO !== 'Meta'), metas = F.filter(f => f.TIPO === 'Meta');
  const meses = [...new Set(r.R.map(x => x.f.slice(0, 7)))].sort().reverse();
  const mesSel = EQP.mes && meses.indexOf(EQP.mes) >= 0 ? EQP.mes : (meses[0] || EQD.hoy.slice(0, 7));
  const delMes = r.R.filter(x => x.f.slice(0, 7) === mesSel), porDia = {};
  delMes.forEach(x => (porDia[x.f] = porDia[x.f] || []).push(x));
  const nomMes = m => { const [a, b] = m.split('-'); return ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][+b - 1] + ' ' + a; };
  const filaF = f => '<div class="card" style="padding:10px 14px" data-fid="' + esc(f.ID) + '"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>' + esc(f.DESCRIPCION) + '</b> <span class="chip mini pa">' + esc(f.TIPO) + '</span> ' + eqChipT(f.ESTADO) + '</div>' +
    '<div class="peq mu">' + [f.ALCANCE, f.META_MEDIBLE ? 'cómo se mide: ' + f.META_MEDIBLE : '', f.PLAZO ? 'plazo ' + eqF(f.PLAZO) : '', f.AVANCE ? 'avance: ' + f.AVANCE : ''].filter(Boolean).map(esc).join(' · ') + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;align-items:flex-end"><label class="peq mu" style="flex:0 1 170px">Estado<select data-k="ESTADO">' + EQD.estFun.map(e => '<option' + (e === f.ESTADO ? ' selected' : '') + '>' + e + '</option>').join('') + '</select></label>' +
    (f.TIPO === 'Meta' ? '<label class="peq mu" style="flex:1 1 200px">Avance<input data-k="AVANCE" value="' + esc(f.AVANCE) + '" placeholder="Ej.: 6 de 11 CAPS"></label>' : '') +
    '<button class="btn sec" type="button" data-fg="' + esc(f.ID) + '">Guardar</button></div></div>';
  const formF = tipo => '<details class="card" style="padding:10px 14px"><summary style="cursor:pointer;font-weight:700">+ ' + (tipo === 'Meta' ? 'Nueva meta' : 'Nueva función o responsabilidad') + '</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px" data-nf="' + tipo + '">' +
    (tipo === 'Meta' ? '' : '<label class="peq mu">Tipo<select data-k="TIPO"><option>Función</option><option>Responsabilidad</option></select></label>') +
    '<label class="peq mu">' + (tipo === 'Meta' ? 'Meta' : 'Descripción') + '<input data-k="DESCRIPCION" placeholder="' + (tipo === 'Meta' ? 'Ej.: relevar los 11 CAPS de la red Trelew' : 'Ej.: carga de manifiestos de los CAPS') + '"></label>' +
    '<label class="peq mu">Alcance (dónde)<input data-k="ALCANCE" placeholder="Ej.: HZT y CAPS de la red Trelew"></label>' +
    (tipo === 'Meta' ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><label class="peq mu" style="flex:2 1 200px">Cómo se mide<input data-k="META_MEDIBLE" placeholder="Ej.: 11 relevamientos cargados"></label><label class="peq mu" style="flex:1 1 140px">Plazo<input type="date" data-k="PLAZO"></label></div>' : '') +
    '<div><button class="btn pri" type="button" data-fn="' + tipo + '">Guardar</button></div></div></details>';
  const diaHtml = d => { const L = porDia[d], temas = {}; L.forEach(x => temas[x.t] = (temas[x.t] || 0) + 1);
    const w = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(d + 'T12:00:00').getDay()];
    return '<details class="card" style="padding:10px 14px"><summary style="cursor:pointer"><b>' + w + ' ' + eqF(d) + '</b> · ' + L.length + ' carga(s) · ' + Object.keys(temas).map(t => '<span class="chip mini pa">' + esc(t) + ' ' + temas[t] + '</span>').join(' ') + '</summary>' +
      '<ul class="peq" style="margin:8px 0 0;padding-left:18px">' + L.map(x => '<li><b>' + esc(x.q) + '</b>' + (x.l ? ' · ' + esc(x.l) : '') + (x.h ? ' · ' + esc(x.h) : '') + ' <span class="mu">(' + esc(x.o) + (x.p.length > 1 ? ', con ' + esc(x.p.filter(i => i !== p.ID).map(i => (EQD.personas.find(z => z.ID === i) || {}).NOMBRE || i).join(', ')) : '') + ')</span>' + (x.d ? '<br><span class="mu">' + esc(x.d) + '</span>' : '') + '</li>').join('') + '</ul></details>'; };
  marco('#equipo', eqCabecera(p.NOMBRE, 1) +
    '<section class="card"><div class="peq">' + esc(p.ROL || 's/d') + ' · ' + esc(p.VINCULO || 's/d') + ' · ' + esc(p.ESTABLECIMIENTOS || 's/d') + ' · carga en ' + esc(p.CARGA_EN || 's/d') + (p.OBSERVACIONES ? ' · ' + esc(p.OBSERVACIONES) : '') + (eqLic(p) ? ' <span class="chip mini pa">De licencia</span>' : '') + '</div>' +
      '<div class="peq" style="margin-top:6px">' + r.semana + ' cargas en 7 días · ' + r.mes + ' en el mes · última ' + eqF(r.ult) + ' · ' + r.R.length + ' desde el ' + eqF(EQA.desde) + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">' + eqDoc(p.PROFESIOGRAMA, 'Profesiograma') + (eqLink(p.PROFESIOGRAMA) && p.PUESTO_PROFESIOGRAMA ? '<span class="peq mu">en el documento: «' + esc(p.PUESTO_PROFESIOGRAMA) + '»</span>' : '') + eqDoc(p.FICHA_FUNCIONES, 'Ficha del puesto') + '<span class="peq mu">Versión 0, para tu revisión</span></div></section>' +
    '<h2 style="font-size:17px;margin:16px 0 8px">Funciones y responsabilidades</h2><div style="display:flex;flex-direction:column;gap:8px">' + fijas.map(filaF).join('') + formF('Función') + '</div>' +
    '<h2 style="font-size:17px;margin:16px 0 8px">Metas</h2><div style="display:flex;flex-direction:column;gap:8px">' + metas.map(filaF).join('') + formF('Meta') + '</div>' +
    '<h2 style="font-size:17px;margin:16px 0 8px">Trabajos asignados</h2>' + eqFormTrabajo(p.NOMBRE) +
    (abi.length ? eqGrupos(abi) : '<section class="card mu peq" style="margin-top:8px">Sin trabajos abiertos.</section>') +
    (cerr.length ? '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700;padding:6px 0">Terminados o reemplazados (' + cerr.length + ')</summary><div style="display:flex;flex-direction:column;gap:8px">' + cerr.map(eqFilaTrabajo).join('') + '</div></details>' : '') +
    '<h2 style="font-size:17px;margin:16px 0 8px">Día a día</h2>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">' + (meses.length ? meses.map(m => '<button class="btn ' + (m === mesSel ? 'pri' : 'sec') + '" type="button" data-mes="' + m + '">' + nomMes(m) + '</button>').join('') : '') + '</div>' +
    '<div style="display:flex;flex-direction:column;gap:6px">' + (Object.keys(porDia).length ? Object.keys(porDia).sort().reverse().map(diaHtml).join('') : '<section class="card mu peq">No hay cargas a su nombre en este período.</section>') + '</div>' + eqPie);
  $('eqAct').onclick = () => equipoPantalla(true);
  const volver = () => eqPersona(id);
  eqBindForm(volver); eqBindTrabajos(volver); eqBindGrupos();
  document.querySelectorAll('[data-mes]').forEach(b => b.onclick = () => { EQP.mes = b.dataset.mes; volver(); });
  document.querySelectorAll('[data-fg]').forEach(b => b.onclick = async () => {
    const card = b.closest('[data-fid]'), c = {}; card.querySelectorAll('[data-k]').forEach(i => c[i.dataset.k] = i.value);
    b.disabled = true; const x = await api('p_eq_guardar', { hoja: 'EQUIPO_FUNCIONES', id: b.dataset.fg, campos: eqConFijos('funciones', b.dataset.fg, ['PERSONA', 'DESCRIPCION'], c) }).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); b.disabled = false;
    if (x && x.ok) { toast('Guardado.'); await eqRecargarDatos(); volver(); } else toast((x && x.mensaje) || 'No se pudo guardar.');
  });
  document.querySelectorAll('[data-fn]').forEach(b => b.onclick = async () => {
    const box = b.closest('[data-nf]'), c = { PERSONA: p.NOMBRE, TIPO: box.dataset.nf }; box.querySelectorAll('[data-k]').forEach(i => c[i.dataset.k] = i.value.trim());
    if (!c.DESCRIPCION) return toast('Escribí la descripción.');
    b.disabled = true; const x = await api('p_eq_guardar', { hoja: 'EQUIPO_FUNCIONES', campos: c }).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); b.disabled = false;
    if (x && x.ok) { toast('Guardado (' + x.id + ').'); await eqRecargarDatos(); volver(); } else toast((x && x.mensaje) || 'No se pudo guardar.');
  });
}
const EQP = { mes: '', cerr: new Set() };
