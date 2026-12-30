// ------------------------------------------------------------------ Tareas: lo que ya se hizo y matriz de 4 cuadrantes (30/12/2026)
// Belén: «esta parte no muestra que ya inicié con reclamos o averiguaciones, parece que no se hizo nada» y «¿podés presentar acciones, tareas, etc. como la matriz de 4 cuadrantes?».
// Todo sale de BASE COMÚN › RECORDATORIOS, columna TAREA (el nombre de la tarea, o el número de la acción; varios, separados con «;»):
//   · TIPO «Espero respuesta», sin terminar: la tarea dice que se espera respuesta y de quién.
//   · TIPO «Gestión», o cualquier otro ya hecho: la tarea está en gestión. Una nota en borrador o algo para averiguar no cuenta como hecho.
//   · TIPO «Cuadrante»: Belén movió la tarea a mano. TEMA = cuadrante, DETALLE = por qué. Con ESTADO «Anulado» vuelve al cuadrante automático.
// No cambia el Apps Script: usa la lectura y la escritura de modulos/recordatorios.js.
const MTZ = [   // [clave, nombre, qué va, color]
  ['ya', 'Hacer ya', 'Urgente, y el próximo paso es tuyo.', 'er'],
  ['plan', 'Planificar', 'Importante para la salud o por ley, con tiempo.', 'pa'],
  ['otro', 'Reclamar o delegar', 'Urgente, pero el próximo paso es de otro.', 'wa'],
  ['luego', 'Puede esperar', 'Sin riesgo para las personas y sin urgencia.', 'gr']
];
const MTZ_NOMBRE = { na: 'Agua no apta', ext: 'Extintores', inv: 'Investigaciones', ret: 'Retiros', cert: 'Certificados', mat: 'Matrices de Nación', mue: 'Análisis de agua', tan: 'Limpieza de tanques', man: 'Limpieza por Mantenimiento', obr: 'Obra de tanques', inct: 'Control de incendio', incx: 'Problemas de incendio', desv: 'Desvíos', nov: 'Novedades de residuos', coc: 'Cocina', pla: 'Plagas', san: 'Saneamiento', dos: 'Dosimetría', rad: 'Radiaciones', inf: 'Mediciones y RGRL', doc: 'Documentos', aud: 'Auditorías internas', tinv: 'Inventario de tanques', err: 'Libro de agua', sr: 'Acciones sin responsable', otro: 'Otros temas', eq: 'Trabajos del equipo', reg: 'Aviso', cla: 'Clases', val: 'Altas para validar', cop: 'Copia semanal' };
const MTZ_EQUIPO = ['ret', 'tinv'];   // las puede hacer el equipo
const MTZ_ESPERA = ['san', 'sr', 'eq', 'otro', 'reg', 'cla', 'val', 'cop', 'aud'];   // orden y carga: no son un riesgo ni una obligación legal
const MTZ_DIAS = 90;   // una gestión terminada hace más que esto no cuenta: la tarea de hoy ya es otra
const mtzG = t => t.k.split('|')[0];
function mtzNombre(t) {
  const g = mtzG(t), r = t.k.slice(g.length + 1);
  if (g === 'plan') return /^AC-/.test(r) ? r : 'Plan ' + r.replace('·', ' ');
  return (MTZ_NOMBRE[g] || g) + (HOY_G[g] && HOY_G[g].porRed ? (r === 'R' ? ' Rawson' : ' Trelew') : g === 'reg' && r ? ' ' + r : '');
}
const mtzDatos = () => { if (!REC.d) REC.d = LS.get('rec', null); return REC.d && REC.d.r && REC.d.r.cab.indexOf('TAREA') >= 0 ? REC.d.r.filas : null; };   // null: sin leer, o sin la columna
const mtzCerrada = f => /^(hecho|listo)/i.test(f.ESTADO || '');
const mtzDe = (f, t) => { const L = String(f.TAREA || '').split(/[;\n]/).map(tcNorm).filter(Boolean); return L.indexOf(tcNorm(mtzNombre(t))) >= 0 || t.L.some(x => x.id && L.indexOf(tcNorm(x.id)) >= 0); };
// Agrega a cada tarea: ges (lo hecho, lo más nuevo primero), pend (anotado sin hacer), est ('espera', 'gestion' o ''), mov (fila que la movió), cu (cuadrante)
function mtzSumar(T) {
  const F = mtzDatos();
  T.forEach(t => {
    t.ges = []; t.pend = []; t.mov = null; t.est = '';
    (F || []).filter(f => f.TAREA && !/^anulad/i.test(f.ESTADO || '') && mtzDe(f, t)).forEach(f => {
      if (/^cuadrante/i.test(f.TIPO)) { if (MTZ.some(m => tcNorm(m[1]) === tcNorm(f.TEMA)) && (!t.mov || f.fila > t.mov.fila)) t.mov = f; return; }
      const cerr = mtzCerrada(f), esp = /^espero/i.test(f.TIPO), g = /^gesti/i.test(f.TIPO), dia = recIso(f.HECHO_EL) || recIso(f.FECHA);
      const e = { f: recIso(f.FECHA), t: f.TEMA || f.DETALLE, d: f.TEMA ? f.DETALLE : '', o: f.OBSERVACIONES || '', u: recUrl(f.LINK), p: recIso(f.PLAZO), esp: esp && !cerr, g: g };
      if (e.esp || ((cerr || g) && (!dia || recDias(dia) >= -MTZ_DIAS))) t.ges.push(e); else if (!cerr && !g) t.pend.push(e);
    });
    t.ges.sort((a, b) => (b.esp - a.esp) || (a.f < b.f ? 1 : a.f > b.f ? -1 : 0));
    t.est = t.ges.some(e => e.esp) ? 'espera' : t.ges.length ? 'gestion' : '';
    t.auto = mtzAuto(t); t.cu = t.mov ? MTZ.find(m => tcNorm(m[1]) === tcNorm(t.mov.TEMA))[0] : t.auto[0];
  });
  return T;
}
// El criterio, en un solo lugar: [cuadrante, por qué]
function mtzAuto(t) {
  const g = mtzG(t), hoy = hoyISO(), urg = t.n === 'er' || (g === 'plan' && t.L.some(x => x.fecha && x.fecha <= hoy));
  if (urg && t.est === 'espera') return ['otro', 'es urgente y se espera una respuesta'];
  if (urg && t.dep === 'inst') return ['otro', 'es urgente y lo resuelve la institución o una empresa'];
  if (urg && MTZ_EQUIPO.indexOf(g) >= 0) return ['otro', 'es urgente y lo puede hacer el equipo'];
  if (urg) return ['ya', 'es urgente y el próximo paso es de HyS'];
  return MTZ_ESPERA.indexOf(g) >= 0 ? ['luego', 'no es urgente y no pone en riesgo a las personas'] : ['plan', 'es importante y todavía hay tiempo'];
}
const mtzTxt = e => e.t + (e.d ? '. ' + e.d : '');
// Etiqueta y último paso, a la vista sin abrir la tarea
function mtzChip(t) {
  if (!t.est) return '';
  const v = t.ges.some(e => e.esp && e.p && e.p < recHoy());
  return '<span class="chip ' + (v ? 'er' : 'pa') + '">' + (v ? 'Volver a reclamar' : t.est === 'espera' ? 'Espero respuesta' : 'En gestión') + '</span>';
}
const mtzLinea = t => t.est ? '<small class="mzU"><b>' + (t.ges[0].esp ? 'Espero respuesta:' : (t.ges[0].f ? recAr(t.ges[0].f).slice(0, 5) + ':' : 'Hecho:')) + '</b> ' + esc(tcCorto(mtzTxt(t.ges[0]), 150)) + (t.ges.length > 1 ? ' <u>y ' + (t.ges.length - 1) + ' más</u>' : '') + '</small>' : '';
function mtzDentro(t) {
  const it = (e, p) => '<li>' + (p ? '' : '<b>' + (e.f ? recAr(e.f) : 's/d') + '</b> ') + esc(mtzTxt(e)) + (e.p ? ' <span class="mu">Hasta el ' + recAr(e.p) + '.</span>' : '') + (e.o && !p ? '<small>' + esc(e.o) + '</small>' : '') + (e.u ? ' <a href="' + esc(e.u) + '"' + (e.u[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + recQue(e.u) + '</a>' : '') + '</li>';
  if (!mtzDatos()) return '';
  const E = t.ges.filter(e => e.esp), H = t.ges.filter(e => !e.esp);
  return '<div class="mzH">' + (E.length ? '<h3>Espero respuesta</h3><ul>' + E.map(e => it(e)).join('') + '</ul>' : '') + (H.length ? '<h3>Lo que ya se hizo</h3><ul>' + H.map(e => it(e)).join('') + '</ul>' : '') +
    (t.pend.length ? '<h3>Anotado, sin hacer</h3><ul>' + t.pend.map(e => it(e, true)).join('') + '</ul>' : '') + (!t.ges.length ? '<p class="mu">Todavía no hay nada anotado.</p>' : '') + '</div>';
}
function mtzPie(t) {
  if (!mtzDatos()) return '';
  return '<button class="btn sec" type="button" data-mza="' + esc(t.k) + '">Anotar lo que hice</button>' +
    '<label class="mzM">Mover a <select class="c" data-mzm="' + esc(t.k) + '">' + MTZ.map(m => '<option value="' + m[0] + '"' + (m[0] === t.cu ? ' selected' : '') + '>' + m[1] + '</option>').join('') + (t.mov ? '<option value="auto">Volver al automático</option>' : '') + '</select></label>' +
    '<small class="mu mzP">' + (t.mov ? 'Movida a mano' + (t.mov.DETALLE ? ': ' + esc(t.mov.DETALLE) : '') + '.' : 'Está en «' + MTZ.find(m => m[0] === t.cu)[1] + '» porque ' + t.auto[1] + '.') + '</small>';
}
function mtzPintar(V) {
  const mas = tcPlanGes().filter(a => a.abierta && !a.vencida && a.limite && Date.parse(a.limite) - Date.parse(hoyISO()) > 7 * 864e5).length;
  return '<div class="mzG">' + MTZ.map(m => { const L = V.filter(t => t.cu === m[0]); return '<section class="mzQ mz-' + m[0] + '" aria-label="' + m[1] + '"><header><h2>' + m[1] + ' <span class="chip ' + m[3] + '">' + L.length + '</span></h2><small>' + m[2] + '</small></header><div class="hyL">' +
    (L.map(hoyTarea).join('') || '<p class="mu" style="margin:0">Nada acá.</p>') + (m[0] === 'plan' && mas ? '<a class="mzMas" href="#ges">Y ' + hoyPl(mas, 'acción del plan que vence', 'acciones del plan que vencen') + ' más adelante</a>' : '') + '</div></section>'; }).join('') + '</div>';
}
function mtzEnlazar(T, pintar) {
  const de = k => T.find(t => t.k === k);
  document.querySelectorAll('[data-mza]').forEach(b => b.onclick = () => mtzAnotar(de(b.dataset.mza), pintar));
  document.querySelectorAll('[data-mzm]').forEach(s => s.onchange = async () => {
    const t = de(s.dataset.mzm), v = s.value; s.disabled = true; let e;
    try { e = await mtzMover(t, v); } catch (x) { e = x.message || 'No se pudo guardar.'; }
    s.disabled = false; if (e) { s.value = t.cu; toast('No se movió. ' + e); return; }
    toast(v === 'auto' ? 'Volvió al cuadrante automático.' : 'Movida a «' + MTZ.find(m => m[0] === v)[1] + '».'); pintar(); recPedir(true, pintar);
  });
}
// Los cambios se guardan en RECORDATORIOS. Antes de escribir se lee la hoja como está ahora: si ya hay una fila que mueve esta tarea, se corrige esa
const mtzMover = (t, v) => mtzMoverClave(mtzNombre(t), f => mtzDe(f, t), v, t.t);
async function mtzMoverClave(n, es, v, titulo) {   // también la usan los recordatorios
  const h = await recHoja('r'), viejas = h.filas.filter(f => /^cuadrante/i.test(f.TIPO) && f.TAREA && !/^anulad/i.test(f.ESTADO || '') && es(f)), u = viejas[viejas.length - 1] && viejas.reduce((a, b) => a.fila > b.fila ? a : b);
  // si mientras tanto llegó una lectura anterior al cambio, no la deja tapar lo recién guardado
  const queda = e => { if (!e) { REC.d = Object.assign({}, REC.d, { r: h }); LS.set('rec', REC.d); } return e; };
  queda('');
  if (v === 'auto') { for (const f of viejas) { const e = await recGuardar({ k: 'r', fila: f.fila, o: f }, { ESTADO: 'Anulado' }); if (e) return e; } return queda(''); }
  const q = MTZ.find(m => m[0] === v)[1];
  if (u) return queda(await recGuardar({ k: 'r', fila: u.fila, o: u }, { TEMA: q, FECHA: recAr(recHoy()), DETALLE: '' }));
  return recAgregar({ TIPO: 'Cuadrante', TEMA: q, OBSERVACIONES: titulo || '', TAREA: n, ESTADO: 'Hecho', HECHO_EL: recAr(recHoy()) }, h);
}
function mtzAnotar(t, pintar) {
  modal('Anotar lo que hice', [['q', 'Qué hiciste', null, true], ['f', 'Cuándo', 'date'], ['a', 'A quién se lo pediste (si corresponde)'], ['m', 'Por qué medio', { lista: ['Correo electrónico', 'WhatsApp', 'Nota interna', 'Teléfono', 'En persona'] }], ['e', '¿Esperás respuesta?', ['Sí', 'No']], ['p', 'Hasta cuándo esperás (si tiene fecha)', 'date'], ['l', 'Enlace al correo o la nota (si tiene)']], { f: recHoy(), e: 'No' }, async v => {
    if (!v.q.trim()) return 'Escribí qué hiciste.';
    if (!v.f) return 'Falta la fecha.';
    if (v.l.trim() && !recUrl(v.l)) return 'El enlace tiene que empezar con https://';
    const esp = v.e === 'Sí', f = recAr(v.f);
    const c = { TIPO: esp ? 'Espero respuesta' : 'Gestión', FECHA: f, TEMA: v.q.trim(), DETALLE: [v.a.trim() ? 'A ' + v.a.trim() : '', v.m.trim() ? v.m.trim() + ' del ' + f.slice(0, 5) : ''].filter(Boolean).join('. '), LINK: v.l.trim(), TAREA: mtzNombre(t), ESTADO: esp ? 'Pendiente' : 'Hecho' };
    if (esp) c.PLAZO = recAr(v.p); else c.HECHO_EL = f;
    const e = await recAgregar(c); if (!e) { toast('Anotado.'); setTimeout(pintar, 50); recPedir(true, pintar); } return e;
  }, '<p style="margin:0"><b>' + esc(t.t) + '</b></p><p class="mu" style="margin:0">Si esperás respuesta, también aparece en Recordatorios. Cuando te contesten, se marca ahí.</p>');
}
(function () {
  const s = document.createElement('style'); s.id = 'mtzCss';
  s.textContent = '.hyT .mzU{color:var(--tx,#26363D);margin-top:6px;overflow-wrap:anywhere}.hyT .mzU b{display:inline;font-size:inherit;color:inherit}.hyT .mzU u{white-space:nowrap}.mzC{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}' +
    '.mzH{padding:4px 0 12px}.mzH h3{margin:10px 0 4px;font-size:13px;color:var(--mu)}.mzH ul{margin:0;padding:0;list-style:none}.mzH li{font-size:14px;padding:6px 0;overflow-wrap:anywhere}.mzH li b{display:inline;font-size:inherit;color:inherit}.mzH p{margin:8px 0 0}' +
    '.hyA{align-items:center}.mzM{display:flex;gap:8px;align-items:center;font-size:14px;font-weight:600}.mzM select{width:auto;min-height:42px}.hyT .mzP{flex-basis:100%;margin:0}' +
    '.mzG{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:stretch}.mzQ{border:1px solid var(--ln);border-top:4px solid var(--ln);border-radius:12px;padding:14px;background:#F7F9FA}.mzQ header{margin-bottom:12px}.mzQ h2{margin:0;font-size:18px}.mzQ header small{color:var(--mu);font-size:13.5px}.mz-ya{border-top-color:var(--er)}.mz-plan{border-top-color:var(--pa)}.mz-otro{border-top-color:var(--wa)}' +
    '.mzQ .hyT>summary{flex-wrap:wrap;padding:12px 14px}.mzQ .hyT>summary>span:first-child{flex:1 1 100%}.mzQ .hyT summary small:not(.mzU){display:none}.mzQ .hyT[open] summary small:not(.mzU){display:block}.mzQ .hyT[open] .mzU{display:none}.mzQ .mzC{justify-content:flex-start}.mzQ .hyC{padding:0 14px 14px}.mzMas{font-size:14px;padding:4px 2px}.mzV{margin-left:auto}' +
    '@media(max-width:820px){.mzG{grid-template-columns:minmax(0,1fr)}.mz-ya{order:1}.mz-otro{order:2}.mz-plan{order:3}.mz-luego{order:4}.mzV{margin-left:0}}@media(max-width:640px){.hyT>summary:has(.mzC){flex-wrap:wrap}.hyT>summary:has(.mzC)>span:first-child{flex:1 1 100%}.mzC{justify-content:flex-start}.mzM{flex-basis:100%}.mzM select{flex:1}}';
  document.head.appendChild(s);
})();
