// ------------------------------------------------------------------ Recordatorios (27/12/2026)
// Belén: «una especie de pantalla recordatoria principal en donde me resumas lo que trabajamos, las notas que debo enviar, informes, averiguaciones, etc».
// Es la primera pestaña de «Hoy» y lo primero que se ve al entrar. «Tareas» (modulos/hoy.js) queda igual, al lado: ahí está lo que avisan los módulos; acá, lo que tiene que hacer ella.
// Dos fuentes, un solo lugar por dato:
//   · DOCUMENTOS › REGISTRO: las notas en Borrador son «para enviar»; las enviadas con el plazo de respuesta vencido van a «Espero respuesta».
//   · BASE COMÚN › RECORDATORIOS: todo lo demás. Se carga desde acá o a mano en la planilla.
// Una fila de tipo Nota con el mismo enlace que una nota del registro no se repite: agrega su aviso y su plazo a esa nota.
// No cambia el Apps Script: lee con p_dat_hoja y escribe con p_dat_guardar y p_dat_agregar (avisan si la fila cambió y dejan HISTORIAL).
const REC_REG = '1OZmvW2-FypFH78tUMrxT_xSGGBtpCckGPAw8MkHyRuw';   // libro de documentos (hoja REGISTRO, encabezados en la fila 3)
const REC_H = { r: { id: () => HOY_BC, hoja: 'RECORDATORIOS', enc: 5 }, n: { id: () => REC_REG, hoja: 'REGISTRO', enc: 3 } };
// 29/12/2026 (Belén: «no entiendo mucho las opciones» y «todo más claro, y si ya me contestaron escribir qué»): cada lista dice qué es, y su botón, qué pasó
const REC_SEC = [   // [clave, título, tipo en la planilla, qué dice si no hay nada, qué es, botón para cerrar, qué se puede escribir, cómo se anota en OBSERVACIONES]
  ['notas', 'Notas para enviar', 'Nota', 'No hay notas en borrador.', 'Todavía no salieron.', 'Ya la envié', '', ''],
  ['inf', 'Informes y documentos', 'Informe', 'Ningún informe pendiente.', 'Para revisar, completar o firmar.', 'Ya está terminado', 'Algo para anotar (si querés)', 'Terminado'],
  ['ave', 'Para averiguar', 'Averiguar', 'Nada para averiguar.', 'Datos que faltan.', 'Ya lo averigüé', 'Qué averiguaste (si querés)', 'Averiguado'],
  ['dec', 'Para decidir', 'Decidir', 'Nada para decidir.', 'Esperan tu decisión.', 'Ya lo decidí', 'Qué decidiste (si querés)', 'Decisión'],
  ['esp', 'Espero respuesta', 'Espero respuesta', 'No se espera ninguna respuesta.', 'Ya lo pediste. Si todavía no te contestaron, no toques nada.', 'Ya me contestaron', 'Qué te contestaron', 'Respuesta']
];
const recSecDe = o => REC_SEC.find(x => tcNorm(x[2]) === tcNorm(o.TIPO)) || REC_SEC[2];
const REC_VIEJA = 30, REC_VER = 4, REC_DIAS = 3;   // días para que un borrador sea viejo · renglones a la vista · días de trabajo a la vista
// 29/12/2026 (Belén: «ayer enviamos todo y el portal está así»): al abrir se veía, sin aviso, lo guardado el día anterior hasta que contestaba la planilla (casi un minuto).
// Ahora lo guardado hace más de 10 minutos se ve atenuado, con su fecha, sin números y sin botones para cambiarlo, hasta que llega lo último.
const REC_FRESCO = 600000;
const REC = { lista: LS.get('rcLista', false), ab: new Set(), d: null, t: 0, pide: false, otra: false, err: {}, mas: new Set(), cerr: new Set(['viejas', 'cont'].concat(window.innerWidth <= 640 ? ['inf', 'ave', 'dec', 'esp'] : [])), listos: {} };   // en el celular entra una sección abierta; las otras se abren con un toque

const recIso = s => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '').trim()); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : /^\d{4}-\d{2}-\d{2}/.test(s || '') ? String(s).slice(0, 10) : ''; };
const recAr = iso => iso ? iso.split('-').reverse().join('/') : '';
const recHoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const recDias = iso => Math.round((Date.parse(iso) - Date.parse(recHoy())) / 864e5);
const recDoc = u => (/[-\w]{25,}/.exec(String(u || '')) || [''])[0];
const recUrl = u => /^(https:\/\/|#)/.test(String(u || '').trim()) ? String(u).trim() : '';

// Trae la hoja entera (de a 100 filas) y la devuelve por nombre de columna, así no importa si se mueven
async function recHoja(k) {
  const h = REC_H[k], out = { filas: [], cab: [], url: '' }, antes = (REC.d && REC.d[k] && REC.d[k].filas.length) || 0; let desde = 0, r;
  const pag = d => api('p_dat_hoja', { id: h.id(), hoja: h.hoja, enc: h.enc, orden: 'nuevas', desde: d }, 60000), P = {};
  for (let d = 0; d < Math.max(antes, 1); d += 100) { P[d] = pag(d); P[d].catch(() => {}); }   // las páginas que ya se sabe que hay se piden juntas
  do {
    r = await (P[desde] || pag(desde));
    if (!r || !r.ok) throw new Error((r && r.mensaje) || 'No se pudo leer ' + h.hoja + '.');
    out.cab = r.cab; out.url = r.url;
    r.filas.forEach(f => { if (out.filas.some(x => x.fila === f.fila)) return; const o = { fila: f.fila }; r.cab.forEach((c, j) => { o[c] = String(f.v[j] == null ? '' : f.v[j]).trim(); }); out.filas.push(o); });
    desde += r.porPagina || 100;
  } while (r.filas.length && desde < r.total);
  return out;
}
async function recPedir(fresco, luego) {   // luego: qué redibujar al terminar (Tareas y los tableros, 30/12/2026)
  if (luego && (REC.pide || fresco || Date.now() - REC.t >= 120000)) REC.luego = luego;
  if (REC.pide) { if (fresco) REC.otra = true; return; }   // si se guardó algo mientras se leía, se vuelve a leer al terminar
  if (!fresco && Date.now() - REC.t < 120000) return;
  REC.pide = true; REC.err = {};
  const [r, n] = await Promise.all(['r', 'n'].map(k => recHoja(k).catch(e => { REC.err[k] = e.message || 'error'; return null; })));
  REC.pide = false; if (REC.otra) { REC.otra = false; return recPedir(true); }
  REC.t = Date.now();
  REC.d = { r: r || (REC.d && REC.d.r) || null, n: n || (REC.d && REC.d.n) || null, t: r && n ? Date.now() : (REC.d && REC.d.t) || 0 };
  if (r && n) { LS.set('rec', REC.d); REC.listos = {}; }
  if (location.hash === '#rec' && $('ov').hidden) recPintar();
  const l = REC.luego; REC.luego = null; if (l) l();
}

// ---- Qué va en cada sección
function recArmar(d) {
  const S = {}, hechos = []; REC_SEC.forEach(s => S[s[0]] = []); S.viejas = []; const cont = [];   // cont: lo que ya contestaron en los últimos 30 días
  const reciente = iso => iso && recDias(iso) >= -REC_VIEJA;
  const R = (d.r ? d.r.filas : []).filter(f => f.TEMA || f.DETALLE), abierto = f => !/^(hecho|listo|anulad)/i.test(f.ESTADO || ''), extra = {};
  const N = d.n ? d.n.filas : [], cn = d.n ? d.n.cab : [], col = re => cn.find(c => re.test(c)) || '', cDest = col(/^destinatario/i), cEnl = col(/^enlace/i), cVence = col(/^vence resp/i), cResp = col(/^fecha de resp/i);
  const enReg = new Set(N.map(f => recDoc(f[cEnl])).filter(Boolean));
  R.forEach(f => {
    if (/^(gesti|cuadrante)/i.test(f.TIPO)) return;   // son de Tareas (modulos/tareas-matriz.js)
    if (/^trabajad/i.test(f.TIPO)) { hechos.push({ f: recIso(f.FECHA), t: f.TEMA, d: f.DETALLE, u: recUrl(f.LINK) }); return; }
    if (!abierto(f)) {
      const m = /(?:^| · )Respuesta del (\d{2}\/\d{2}\/\d{4}): ([\s\S]*)$/.exec(f.OBSERVACIONES || '');
      if (m && recSecDe(f)[0] === 'esp' && reciente(recIso(m[1]))) cont.push({ f: recIso(m[1]), t: f.TEMA || f.DETALLE, d: m[2], u: recUrl(f.LINK) });
      return;
    }
    const s = recSecDe(f), id = recDoc(f.LINK);
    if (s[0] === 'notas' && id && enReg.has(id)) { extra[id] = f; return; }
    S[s[0]].push({ k: 'r', s: s, fila: f.fila, o: f, t: f.TEMA || f.DETALLE, d: f.TEMA ? f.DETALLE : '', u: recUrl(f.LINK), p: recIso(f.PLAZO) });
  });
  N.forEach(f => {
    if (!/^nota/i.test(f.Tipo || '')) return;
    const id = recDoc(f[cEnl]), x = extra[id], F = recIso(f.Fecha), nro = /^\d+$/.test(f['N.º'] || '') ? 'N.º ' + f['N.º'] : '';
    const it = { k: 'n', fila: f.fila, o: f, t: f.Asunto || 's/d', u: recUrl(f[cEnl]), f: F };
    if (/^borrador/i.test(f.Estado || '')) {
      it.d = ['Para ' + (f[cDest] || 's/d'), x ? x.DETALLE : ''].filter(Boolean).join('. '); it.p = x ? recIso(x.PLAZO) : '';
      S[!x && F && recDias(F) <= -REC_VIEJA ? 'viejas' : 'notas'].push(it);
    } else if (/^enviada/i.test(f.Estado || '') && !f[cResp] && recIso(f[cVence]) && recIso(f[cVence]) < recHoy()) {
      it.d = [nro, f[cDest], 'enviada el ' + recAr(recIso(f['Fecha de envío']) || F)].filter(Boolean).join(' · '); it.p = recIso(f[cVence]); it.resp = true; S.esp.push(it);
    }
  });
  const cQue = col(/^respuesta/i);
  N.forEach(f => { if (/^nota/i.test(f.Tipo || '') && /^respondida/i.test(f.Estado || '') && f[cQue] && reciente(recIso(f[cResp]))) cont.push({ f: recIso(f[cResp]), t: f.Asunto || 's/d', d: f[cQue], u: recUrl(f[cEnl]) }); });
  cont.sort((a, b) => a.f < b.f ? 1 : -1);
  const orden = (a, b) => (a.p || '9') < (b.p || '9') ? -1 : (a.p || '9') > (b.p || '9') ? 1 : (b.f || '') < (a.f || '') ? -1 : 1;
  Object.keys(S).forEach(k => S[k].sort(orden));
  const dias = {}; hechos.forEach(h => (dias[h.f] = dias[h.f] || []).push(h));
  return { S: S, cont: cont, dias: Object.keys(dias).sort().reverse().map(f => ({ f: f, L: dias[f] })) };
}

// ---- Dibujo
const recChip = i => { if (!i.p) return ''; const n = recDias(i.p); return '<span class="chip ' + (n < 0 ? 'er' : n <= 7 ? 'wa' : 'gr') + '">' + (i.resp ? 'Esperabas la respuesta para el ' + recAr(i.p).slice(0, 5) : n < 0 ? 'Atrasado: era para el ' + recAr(i.p).slice(0, 5) : n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : 'Hasta el ' + recAr(i.p).slice(0, 5)) + '</span>'; };
const recQue = u => u[0] === '#' ? 'Ir a la pantalla' : /mail\.google/.test(u) ? 'Ver el correo' : /\/(spreadsheets|forms)\//.test(u) ? 'Ver la planilla' : /\/document\//.test(u) ? 'Ver el documento' : /\/folders\//.test(u) ? 'Ver la carpeta' : 'Ver el archivo';
const recAbrir = u => u ? '<a class="btn sec" href="' + esc(u) + '"' + (u[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + recQue(u) + '</a>' : '';
function recFila(i) {
  const c = i.k + i.fila, b = (a, t) => '<button class="btn sec" type="button" data-rec="' + a + '" data-c="' + c + '">' + t + '</button>';
  if (REC.listos[c]) return '<div class="rcI listo"><div>' + esc(i.t) + '<small>' + esc(REC.listos[c]) + '</small></div></div>';
  return '<div class="rcI"><div><b>' + esc(i.t) + '</b>' + (i.d ? '<small>' + esc(i.d) + '</small>' : '') + recChip(i) + '</div><div class="rcB">' + recAbrir(i.u) +
    (i.k === 'r' ? b('listo', i.s[5]) + b('editar', 'Cambiar texto o fecha') : i.resp ? b('contesto', 'Ya me contestaron') : b('enviada', 'Ya la envié') + b('anular', 'Ya no va')) + '</div></div>';
}
// ---- Matriz de 4 cuadrantes (30/12/2026, Belén: «los recordatorios tb deben seguir la matriz de 4 cuadrantes»). Mismos nombres y colores que en Tareas (modulos/tareas-matriz.js)
const REC_MTZ = { ya: 'Atrasado, o vence en los próximos 7 días.', plan: 'Con fecha más adelante.', otro: 'Ya lo pediste: falta que te contesten.', luego: 'Sin fecha, o lo dejaste para después.' };
const recClave = i => i.k === 'r' ? i.o.ID || i.t : 'Nota ' + (recDoc(i.u) || i.t);
function recCuad(i, mov) {   // [cuadrante, por qué, fila que lo movió]
  const c = tcNorm(recClave(i)), m = mov.filter(f => String(f.TAREA).split(/[;\n]/).some(x => tcNorm(x) === c)).pop();
  if (m) return [MTZ.find(q => tcNorm(q[1]) === tcNorm(m.TEMA))[0], '', m];
  if (i.sec === 'esp') return ['otro', 'falta que te contesten'];
  if (!i.p) return ['luego', 'no tiene fecha'];
  return recDias(i.p) <= 7 ? ['ya', recDias(i.p) < 0 ? 'está atrasado' : 'vence en los próximos 7 días'] : ['plan', 'todavía hay tiempo'];
}
function recTarjeta(i) {
  const c = i.k + i.fila, b = (a, t) => '<button class="btn sec" type="button" data-rec="' + a + '" data-c="' + c + '">' + t + '</button>';
  if (REC.listos[c]) return '<div class="hyT rcL"><b>' + esc(i.t) + '</b><small>' + esc(REC.listos[c]) + '</small></div>';
  const m = i.cu[2], tipo = i.k === 'n' ? (i.resp ? 'Nota enviada' : 'Nota para enviar') : ({ notas: 'Nota para enviar', inf: 'Informe', ave: 'Averiguar', dec: 'Decidir', esp: 'Espero respuesta' })[i.sec];
  return '<details class="hyT" data-ra="' + c + '"' + (REC.ab.has(c) ? ' open' : '') + '><summary><span><b>' + esc(REC.ab.has(c) ? i.t : tcCorto(i.t, 100)) + '</b></span><span class="mzC"><span class="chip pa">' + tipo + '</span>' + recChip(i) + '</span></summary><div class="hyC">' + (i.t.length > 100 && !REC.ab.has(c) ? '<p class="rcP">' + esc(i.t) + '</p>' : '') + (i.d ? '<p class="rcP">' + esc(i.d) + '</p>' : '') + (i.k === 'r' && i.o.OBSERVACIONES ? '<p class="rcP mu">' + esc(i.o.OBSERVACIONES) + '</p>' : '') +
    '<div class="hyA">' + recAbrir(i.u) + (i.k === 'r' ? b('listo', i.s[5]) + b('editar', 'Cambiar texto o fecha') : i.resp ? b('contesto', 'Ya me contestaron') : b('enviada', 'Ya la envié') + b('anular', 'Ya no va')) +
    (REC.d.r && REC.d.r.cab.indexOf('TAREA') >= 0 ? '<label class="mzM">Mover a <select class="c" data-rmz="' + c + '">' + MTZ.map(q => '<option value="' + q[0] + '"' + (q[0] === i.cu[0] ? ' selected' : '') + '>' + q[1] + '</option>').join('') + (m ? '<option value="auto">Volver al automático</option>' : '') + '</select></label>' : '') +
    '<small class="mu mzP">' + (m ? 'Movido a mano' + (m.DETALLE ? ': ' + esc(m.DETALLE) : '') + '.' : 'Está en «' + MTZ.find(q => q[0] === i.cu[0])[1] + '» porque ' + i.cu[1] + '.') + '</small></div></div></details>';
}
function recMatriz(S, espera) {
  const mov = (REC.d.r ? REC.d.r.filas : []).filter(f => /^cuadrante/i.test(f.TIPO) && f.TAREA && !/^anulad/i.test(f.ESTADO || '') && MTZ.some(q => tcNorm(q[1]) === tcNorm(f.TEMA))).sort((a, b) => a.fila - b.fila), T = [];
  Object.keys(S).forEach(k => S[k].forEach(i => { i.sec = k; i.cu = recCuad(i, mov); T.push(i); }));
  const o = (a, b) => (a.p || '9') < (b.p || '9') ? -1 : (a.p || '9') > (b.p || '9') ? 1 : 0;
  return '<div class="mzG">' + MTZ.map(q => { const L = T.filter(i => i.cu[0] === q[0]).sort((a, b) => q[0] === 'luego' && !a.cu[2] !== !b.cu[2] ? (a.cu[2] ? 1 : -1) : o(a, b)), k = 'mz' + q[0], V = REC.mas.has(k) ? L : L.slice(0, 6);
    return '<section class="mzQ mz-' + q[0] + '" aria-label="' + q[1] + '"><header><h2>' + q[1] + ' <span class="chip ' + q[3] + '">' + (espera ? '…' : L.length) + '</span></h2><small>' + REC_MTZ[q[0]] + '</small></header><div class="hyL">' + (V.map(recTarjeta).join('') || '<p class="mu" style="margin:0">Nada acá.</p>') +
      (L.length > V.length ? '<button class="link" type="button" data-rm="' + k + '">Ver más (' + (L.length - V.length) + ')</button>' : '') + '</div></section>'; }).join('') + '</div>';
}
function recSeccion(k, tit, L, vacio, nota) {
  const todo = REC.mas.has(k), V = todo ? L : L.slice(0, REC_VER);
  return '<details class="hyT rcS" id="rc_' + k + '" data-rs="' + k + '"' + (REC.cerr.has(k) ? '' : ' open') + '><summary><span><b>' + tit + '</b>' + (nota ? '<small>' + nota + '</small>' : '') + '</span><span class="chip ' + (L.length ? 'pa' : 'gr') + '">' + L.length + '</span></summary><div class="hyC">' +
    (V.map(recFila).join('') || '<p class="mu" style="margin:0">' + vacio + '</p>') + (L.length > V.length ? '<div class="hyA"><button class="link" type="button" data-rm="' + k + '">Ver más (' + (L.length - V.length) + ')</button></div>' : '') + '</div></details>';
}
// Lo que ya contestaron: plegado, para volver a leer qué dijeron
function recContestado(L) {
  if (!L.length) return '';
  return '<details class="hyT rcS" id="rc_cont" data-rs="cont"' + (REC.cerr.has('cont') ? '' : ' open') + '><summary><span><b>Ya te contestaron</b><small>En los últimos ' + REC_VIEJA + ' días. Tocá para ver qué dijeron.</small></span><span class="chip gr">' + L.length + '</span></summary><div class="hyC">' +
    L.map(i => '<div class="rcI"><div><b>' + esc(i.t) + '</b><small>' + recAr(i.f) + ' · ' + esc(i.d) + '</small></div><div class="rcB">' + recAbrir(i.u) + '</div></div>').join('') + '</div></details>';
}
function recPintar() {
  if (!REC.d) REC.d = LS.get('rec', null);
  const fecha = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!REC.d || (!REC.d.r && !REC.d.n)) {
    if (REC.err.r || REC.err.n) marco('#rec', '<div class="cab"><h1>Recordatorios</h1></div><div class="aviso error">No se pudieron leer los recordatorios. <button class="link" id="rcAct" type="button">Probar de nuevo</button></div>');
    else cargando('#rec', 'Buscando los recordatorios…');
    if ($('rcAct')) $('rcAct').onclick = () => { REC.err = {}; recPedir(true); recPintar(); };
    return;
  }
  const viejo = Date.now() - (REC.d.t || 0) > REC_FRESCO, espera = viejo && !REC.err.r && !REC.err.n;
  const guardado = REC.d.t ? new Date(REC.d.t).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(', ', ' a las ') : '';
  const A = recArmar(REC.d), S = A.S, V = REC.mas.has('dias') ? A.dias : A.dias.slice(0, REC_DIAS);
  const falla = [REC.err.r ? 'los recordatorios' : '', REC.err.n ? 'el registro de notas' : ''].filter(Boolean);
  const dia = f => f === recHoy() ? 'Hoy' : f ? new Date(f + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Sin fecha';
  marco('#rec', '<div class="cab"><div><span class="mu peq">' + fecha + '</span><h1>Recordatorios</h1></div><div class="filtros"><button class="btn sec" id="rcVer" type="button">' + (REC.lista ? 'Ver en 4 cuadrantes' : 'Ver en lista') + '</button><button class="btn pri" id="rcMas" type="button">Agregar recordatorio</button><button class="btn sec" id="rcAct" type="button">Actualizar</button></div></div>' +
    (falla.length ? '<div class="aviso error">No se pudo leer ' + falla.join(' ni ') + '. ' + (REC.d.t ? 'Lo que se ve es del ' + guardado + ' y puede haber cambiado.' : 'Falta esa parte.') + ' Tocá «Actualizar».</div>' : '') +
    (espera ? '<div class="aviso" role="status"><b>Buscando lo último…</b> Puede tardar un minuto.' + (guardado ? ' Lo que se ve abajo es del ' + guardado + ' y puede haber cambiado.' : '') + '</div>' : '') +
    '<div class="rcVs' + (espera ? ' vieja' : '') + '">' +
    (REC.lista ? '<div class="rcN">' + REC_SEC.map(s => '<button type="button" data-ir="' + s[0] + '"><b>' + (espera ? '…' : S[s[0]].length) + '</b><span>' + s[1] + '</span></button>').join('') + '<button type="button" data-ir="dias"><b>' + (espera ? '…' : A.dias.length ? A.dias[0].L.length : 0) + '</b><span>Lo último que trabajamos</span></button></div>' +
    '<div class="rcG"><div class="hyL">' + REC_SEC.map(s => recSeccion(s[0], s[1], S[s[0]], s[3], s[4]) + (s[0] === 'notas' && S.viejas.length ? recSeccion('viejas', 'Borradores de hace más de un mes', S.viejas, '', 'Decidí si se envían o si ya no van.') : '')).join('') + recContestado(A.cont) + '</div>'
      : recMatriz(S, espera) + '<div class="rcG"><div class="hyL">' + (recContestado(A.cont) || '<div class="card mu">Todavía no hay respuestas anotadas en los últimos ' + REC_VIEJA + ' días.</div>') + '</div>') +
    '<section class="card rcD" id="rc_dias"><h2>Lo que trabajamos</h2>' + (V.map(d => '<h3>' + esc(dia(d.f)) + '</h3><ul>' + d.L.map(h => '<li>' + (h.u ? '<a href="' + esc(h.u) + '"' + (h.u[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + esc(h.t) + '</a>' : '<b>' + esc(h.t) + '</b>') + (h.d ? ' <span>' + esc(h.d) + '</span>' : '') + '</li>').join('') + '</ul>').join('') || '<p class="mu">Todavía no hay nada anotado.</p>') +
    (A.dias.length > V.length ? '<button class="link" type="button" data-rm="dias">Ver días anteriores</button>' : '') + '</section></div></div>' +
    '<p class="mu peq" style="margin:0">Las notas salen solas del ' + (REC.d.n ? '<a href="' + esc(REC.d.n.url) + '" target="_blank" rel="noopener">registro de notas</a>' : 'registro de notas') + '. Lo demás está en ' + (REC.d.r ? '<a href="' + esc(REC.d.r.url) + '" target="_blank" rel="noopener">la planilla de recordatorios</a>' : 'la planilla de recordatorios') + '.</p>' +
    '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>');
  const T = [].concat.apply([], Object.keys(S).map(k => S[k])), busca = c => T.find(i => i.k + i.fila === c);
  document.querySelectorAll('[data-rs]').forEach(x => x.addEventListener('toggle', () => REC.cerr[x.open ? 'delete' : 'add'](x.dataset.rs)));
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { REC.mas.add(b.dataset.rm); recPintar(); });
  document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { const x = $('rc_' + b.dataset.ir); if (x.tagName === 'DETAILS') x.open = true; x.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  document.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => recAccion(b.dataset.rec, busca(b.dataset.c)));
  if (espera) document.querySelectorAll('.rcVs [data-rec], .rcVs [data-rmz]').forEach(b => { b.disabled = true; });
  document.querySelectorAll('[data-ra]').forEach(x => x.addEventListener('toggle', () => REC.ab[x.open ? 'add' : 'delete'](x.dataset.ra)));
  document.querySelectorAll('[data-rmz]').forEach(x => x.onchange = async () => {
    const i = busca(x.dataset.rmz), v = x.value; x.disabled = true; let e;
    try { e = await mtzMoverClave(recClave(i), f => String(f.TAREA).split(/[;\n]/).some(y => tcNorm(y) === tcNorm(recClave(i))), v, i.t); } catch (y) { e = y.message || 'No se pudo guardar.'; }
    x.disabled = false; if (e) { x.value = i.cu[0]; toast('No se movió. ' + e); return; }
    toast(v === 'auto' ? 'Volvió al cuadrante automático.' : 'Movido a «' + MTZ.find(q => q[0] === v)[1] + '».'); if (location.hash === '#rec' && $('ov').hidden) recPintar(); recPedir(true);
  });
  $('rcVer').onclick = () => { REC.lista = !REC.lista; LS.set('rcLista', REC.lista); recPintar(); };
  $('rcMas').onclick = () => recForm(null);
  $('rcAct').onclick = () => { toast('Actualizando…'); REC.err = {}; recPedir(true); };
}
function recordatorios() { tcEstilos(); if (!REC.d) REC.d = LS.get('rec', null); recPintar(); recPedir(); }
// Al volver a la pestaña (o si quedó abierta de un día para el otro) se vuelve a leer
function recVolver() {
  if (document.visibilityState !== 'visible' || location.hash !== '#rec' || !CLAVE || !$('ov') || !$('ov').hidden || REC.pide || Date.now() - REC.t < 120000) return;
  if (REC.d && Date.now() - (REC.d.t || 0) > REC_FRESCO) { const y = window.scrollY; REC.err = {}; recPintar(); requestAnimationFrame(() => window.scrollTo(0, y)); }
  recPedir();
}
document.addEventListener('visibilitychange', recVolver); window.addEventListener('focus', recVolver);

// ---- Cambios: solo las celdas tocadas, y avisando si la fila cambió en la planilla
async function recGuardar(i, cambios) {   // cambios: { nombre de columna: valor }. Devuelve '' o el mensaje de error
  const h = REC_H[i.k], cab = REC.d[i.k].cab, C = {}, antes = {}, id = i.k === 'r' ? 'ID' : 'Asunto';
  for (const c of Object.keys(cambios)) { const j = cab.indexOf(c); if (j < 0) return 'En la planilla no está la columna «' + c + '».'; C[j] = cambios[c]; antes[j] = i.o[c] || ''; }
  if (cab.indexOf(id) >= 0) antes[cab.indexOf(id)] = i.o[id] || '';   // si la fila se movió, no se escribe en otra
  const r = await api('p_dat_guardar', { id: h.id(), hoja: h.hoja, enc: h.enc, fila: i.fila, cambios: C, antes: antes }, 60000);
  if (!r || !r.ok) return (r && r.mensaje) || 'No se pudo guardar.';
  Object.assign(i.o, cambios); LS.set('rec', REC.d); return '';
}
function recMarcar(i, texto) { REC.listos[i.k + i.fila] = texto; toast(texto); recPedir(true); }
async function recAccion(a, i) {
  if (!i) return;
  const col = re => REC.d[i.k].cab.find(c => re.test(c)) || '';
  if (a === 'editar') return recForm(i);
  if (a === 'listo') {   // lo que se escribe se suma al final de OBSERVACIONES, sin tocar lo que ya había
    const s = i.s, esp = s[0] === 'esp';
    return modal(s[5], [['f', esp ? 'Cuándo te contestaron' : 'Fecha', 'date']].concat(s[6] ? [['r', s[6], null, true]] : []), { f: recHoy() }, async v => {
      const que = String(v.r || '').trim(), f = recAr(v.f || recHoy());
      if (esp && !que) return 'Escribí qué te contestaron.';
      const c = { ESTADO: 'Hecho', HECHO_EL: f };
      if (que) c.OBSERVACIONES = [i.o.OBSERVACIONES, s[7] + ' del ' + f + ': ' + que].filter(Boolean).join(' · ');
      const e = await recGuardar(i, c); if (!e) recMarcar(i, esp ? 'Guardado. Pasa a «Ya te contestaron».' : 'Guardado. Sale de la lista.'); return e;
    }, '<p style="margin:0"><b>' + esc(i.t) + '</b></p><p class="mu" style="margin:0">Al guardar sale de esta lista. No se borra.' + (esp ? ' Si te contestaron pero falta algo, tocá «Cancelar» y usá «Cambiar texto o fecha» para anotarlo.' : '') + '</p>');
  }
  if (a === 'enviada') return modal('Ya la envié', [['f', 'Fecha de envío', 'date'], ['n', 'N.º de nota (si tiene)'], ['m', 'Medio de envío', { lista: ['Mesa de Entradas', 'Correo electrónico', 'Entrega en mano', 'Expediente', 'Otro'] }]], { f: recHoy(), n: /^\d+$/.test(i.o['N.º'] || '') ? i.o['N.º'] : '', m: i.o['Medio de envío'] }, async v => {
    if (!v.f) return 'Falta la fecha de envío.';
    const c = { Estado: 'Enviada' }; c['Fecha de envío'] = recAr(v.f); if (v.n.trim()) c['N.º'] = v.n.trim(); if (v.m.trim()) c['Medio de envío'] = v.m.trim();
    const e = await recGuardar(i, c); if (!e) recMarcar(i, 'Quedó como enviada en el registro.'); return e; }, '<p style="margin:0">' + esc(i.t) + '</p>');
  if (a === 'anular') return modal('Ya no va', [], {}, async () => { const e = await recGuardar(i, { Estado: 'Anulada' }); if (!e) recMarcar(i, 'Quedó como anulada en el registro.'); return e; }, '<p style="margin:0">' + esc(i.t) + '</p><p class="mu" style="margin:0">No se borra: en el registro queda como «Anulada». El documento tampoco se toca.</p>');
  if (a === 'contesto') return modal('Ya me contestaron', [['f', 'Cuándo te contestaron', 'date'], ['r', 'Qué te contestaron', null, true]], { f: recHoy(), r: i.o[col(/^respuesta/i)] }, async v => {
    if (!v.f) return 'Falta la fecha de respuesta.';
    if (!v.r.trim()) return 'Escribí qué te contestaron.';
    const c = { Estado: 'Respondida' }; c[col(/^fecha de resp/i)] = recAr(v.f); if (v.r.trim()) c[col(/^respuesta/i)] = v.r.trim();
    const e = await recGuardar(i, c); if (!e) recMarcar(i, 'Guardado. Pasa a «Ya te contestaron».'); return e; }, '<p style="margin:0"><b>' + esc(i.t) + '</b></p><p class="mu" style="margin:0">En el registro queda como «Respondida». No se borra.</p>');
}
// Agrega una fila. El número sale de la planilla como está ahora. Devuelve '' o el mensaje de error
async function recAgregar(c, h) {
  if (!h) { try { h = await recHoja('r'); } catch (e) { return e.message; } }
  const n = Math.max(0, ...h.filas.map(f => Number((/^RC-(\d+)$/.exec(f.ID || '') || [0, 0])[1]))) + 1, val = {}, o = Object.assign({ ID: 'RC-' + String(n).padStart(3, '0'), FECHA: recAr(recHoy()) }, c);
  for (const k of Object.keys(o)) { const j = h.cab.indexOf(k); if (j < 0) return 'En la planilla no está la columna «' + k + '».'; val[j] = o[k]; }
  const r = await api('p_dat_agregar', { id: REC_H.r.id(), hoja: REC_H.r.hoja, enc: REC_H.r.enc, valores: val }, 60000);
  if (!r || !r.ok) return (r && r.mensaje) || 'No se pudo guardar.';
  if (REC.d) { h.filas.push(Object.assign({ fila: r.fila }, Object.fromEntries(h.cab.map(k => [k, ''])), o)); REC.d.r = h; LS.set('rec', REC.d); }   // se ve enseguida
  return '';
}
function recForm(i) {
  const o = i ? i.o : {}, tipos = REC_SEC.map(s => s[2]).concat('Trabajado');
  modal(i ? 'Cambiar texto o fecha' : 'Nuevo recordatorio', [['TIPO', 'En qué lista va', tipos], ['PLAZO', 'Hasta cuándo (si tiene)', 'date'], ['TEMA', 'Qué hay que recordar', null, true], ['DETALLE', 'Detalle', null, true], ['LINK', 'Enlace']], { TIPO: o.TIPO || 'Averiguar', PLAZO: recIso(o.PLAZO), TEMA: o.TEMA, DETALLE: o.DETALLE, LINK: o.LINK }, async v => {
    if (!v.TEMA.trim()) return 'Escribí qué hay que recordar.';
    if (v.LINK.trim() && !recUrl(v.LINK)) return 'El enlace tiene que empezar con https://';
    const c = { TIPO: v.TIPO || 'Averiguar', PLAZO: recAr(v.PLAZO), TEMA: v.TEMA.trim(), DETALLE: v.DETALLE.trim(), LINK: v.LINK.trim() };
    if (i) { Object.keys(c).forEach(k => { if (c[k] === (o[k] || '') || (k === 'PLAZO' && recIso(o.PLAZO) === v.PLAZO)) delete c[k]; }); const e = Object.keys(c).length ? await recGuardar(i, c) : ''; if (!e) { toast('Guardado.'); recPedir(true); } return e; }
    const e = await recAgregar(Object.assign(c, { ESTADO: v.TIPO === 'Trabajado' ? 'Hecho' : 'Pendiente' })); if (e) return e;
    toast('Agregado.'); recPedir(true); return '';
  });
}
(function () {
  const s = document.createElement('style'); s.id = 'recCss';
  s.textContent = '.rcVs{display:grid;gap:16px}.rcVs.vieja .rcS,.rcVs.vieja .rcD,.rcVs.vieja .mzQ .hyL{opacity:.55}.rcP{margin:0 0 8px;font-size:14px;overflow-wrap:anywhere}.rcL{padding:12px 14px;color:var(--mu)}.rcL b{color:inherit}.rcVs.vieja .rcS summary .chip{visibility:hidden}.rcN{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}.rcN button{background:#fff;border:1px solid var(--ln);border-radius:12px;padding:12px 14px;text-align:left;cursor:pointer;font:inherit;color:inherit}.rcN button:hover{border-color:var(--az)}.rcN b{display:block;font-size:24px;color:var(--az);line-height:1.2}.rcN span{font-size:13px;color:var(--mu);font-weight:600}' +
    '.rcG{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:16px;align-items:start}.rcS{scroll-margin-top:12px}.rcI{display:flex;gap:10px 16px;justify-content:space-between;align-items:flex-start;padding:12px 0;border-top:1px solid #EEF2F4}.rcI>div:first-child{flex:1;min-width:0;overflow-wrap:anywhere}.rcI b{font-size:14.5px;font-weight:600;color:inherit}.rcI small{display:block;color:var(--mu);font-size:13px;margin:2px 0 0}.rcI .chip{margin-top:6px}.rcI.listo{color:var(--mu)}' +
    '.rcB{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:300px}.rcB .btn{min-height:36px;padding:6px 11px;font-size:13px;border-color:var(--ln)}' +
    '.rcD h3{margin:16px 0 6px;font-size:13px;color:var(--mu)}.rcD h3::first-letter{text-transform:uppercase}.rcD ul{margin:0;padding:0;list-style:none}.rcD li{padding:7px 0;border-top:1px solid #EEF2F4;font-size:14px;overflow-wrap:anywhere}.rcD li a,.rcD li b{font-weight:600}.rcD li span{color:var(--mu)}' +
    '@media(max-width:1100px){.rcG{grid-template-columns:minmax(0,1fr)}}@media(max-width:640px){.rcN{grid-template-columns:repeat(2,minmax(0,1fr))}.rcI{flex-direction:column}.rcB{max-width:none;justify-content:flex-start}.rcB .btn{min-height:42px}}';
  document.head.appendChild(s);
})();
