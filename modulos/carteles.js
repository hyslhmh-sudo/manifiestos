// ------------------------------------------------------------------ Mensajes de seguridad · carteles de los lunes (versión 0 · 30/11/2026, pedido de Belén)
// Lista de carteles (de la carpeta «CARTELES HyS · Mensajes de seguridad») con miniatura, tema, fecha de envío, lista y estado.
// «Preparar el envío del lunes» arma un BORRADOR en Gmail (nunca envía): de belenpellegrini.hys, con la lista en CCO y el cartel dentro.
// Datos: planilla LISTAS DE DISTRIBUCIÓN › hojas CARTELES y LISTAS (Carteles.gs › p_cart_…). Sin GitHub, todo se ve en esa planilla.
// 02/12/2026 (15.51): en cada cartel se eligen los destinatarios: una lista guardada, o establecimientos (Todos, HMH, HZT, HSST) y grupos
// (Todos, Mucamas y limpieza, Cocina, Enfermería… y Jefaturas). Los correos salen de la BASE DE TRABAJADORES; se ven antes de armar el borrador.

let CARTD = null;
const CART_EST = { 'Pendiente': ['#EEF1F3', '#55606A'], 'Borrador listo': ['#FFF1D6', '#8A5A00'], 'Enviado': ['#E3F4E8', '#1E6B3A'], 'No se usa': ['#EEF1F3', '#55606A'] };
const cartChip = e => { const c = CART_EST[e] || CART_EST['Pendiente']; return '<span class="chip" style="background:' + c[0] + ';color:' + c[1] + '">' + esc(e) + '</span>'; };
const cartFecha = s => s ? s.split('-').reverse().join('/') : 's/d';
const cartMini = id => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w320';

async function cartelesPantalla(fresco) {
  if (!CARTD || fresco) {
    cargando('#carteles', 'Buscando los carteles…');
    try { const r = await api('p_cart_lista', { fresco: !!fresco }, 90000); CARTD = r && r.ok ? r : { carteles: [], listas: [], error: (r && (r.mensaje || r.error)) || 'No se pudo leer la lista.' }; }
    catch (e) { CARTD = { carteles: [], listas: [], error: 'No se pudo conectar. Probá de nuevo en un rato.' }; }
    if (location.hash.replace(/^#/, '').split('/')[0] !== 'carteles') return;
  }
  const D = CARTD, C = D.carteles || [], L = D.listas || [];
  const prox = C.find(c => c.fecha === D.lunes && c.estado !== 'Enviado' && c.estado !== 'No se usa') || C.filter(c => c.estado === 'Pendiente').sort((a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999'))[0];
  const cuenta = e => C.filter(c => c.estado === e).length;
  const optsEst = sel => ['Pendiente', 'Borrador listo', 'Enviado', 'No se usa'].map(e => '<option' + (e === sel ? ' selected' : '') + '>' + e + '</option>').join('');
  const tarjeta = c => '<div class="card" style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start" data-cid="' + esc(c.id) + '">' +
    '<a href="' + esc(c.url) + '" target="_blank" rel="noopener" style="flex:none"><img src="' + cartMini(c.id) + '" alt="Cartel: ' + esc(c.titulo) + '" loading="lazy" style="width:120px;height:170px;object-fit:cover;border-radius:8px;border:1px solid #DCE3E7;background:#F3F6F8" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'ms\',textContent:\'image\',style:\'font-size:64px;color:#9AA9B2;width:120px;text-align:center\'}))"></a>' +
    '<div style="flex:1 1 240px;min-width:220px;display:flex;flex-direction:column;gap:6px">' +
      '<label class="peq mu">Título (va en el asunto)<input class="c" data-k="TITULO" value="' + esc(c.titulo) + '"></label>' +
      '<div class="peq mu">' + esc(c.tema) + ' · ' + cartChip(c.estado) + (c.enviado ? ' · enviado el ' + cartFecha(c.enviado) : '') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<label class="peq mu" style="flex:1 1 140px">Fecha de envío<input class="c" type="date" data-k="FECHA_ENVIO" value="' + esc(c.fecha) + '"></label>' +
        '<label class="peq mu" style="flex:1 1 140px">Estado<select class="c" data-k="ESTADO">' + optsEst(c.estado) + '</select></label></div>' +
      '<div class="peq"><span class="mu">Destinatarios:</span> <b data-dtx>' + esc(c.lista || '(según el tema)') + '</b> <span class="mu" data-dn>' + cartCuantosTxt(c.lista) + '</span>' +
        '<input type="hidden" data-k="LISTA" value="' + esc(c.lista || '') + '"> <button class="btn sec" type="button" data-dd style="padding:2px 10px;font-size:13px">Elegir destinatarios</button></div>' +
      '<div data-dpanel hidden></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn sec" type="button" data-cg="' + esc(c.id) + '">Guardar</button>' +
        (c.estado !== 'Enviado' && c.estado !== 'No se usa' ? '<button class="btn sec" type="button" data-cb="' + esc(c.id) + '">Armar el borrador con este</button>' : '') +
        (c.estado === 'Borrador listo' ? '<button class="btn pri" type="button" data-ce="' + esc(c.id) + '">Ya lo envié</button>' : '') + '</div></div></div>';
  // Orden: primero los que tienen fecha (más cercana arriba), después los pendientes sin fecha, al final los enviados y los que no se usan
  const peso = c => c.estado === 'Enviado' ? 3 : c.estado === 'No se usa' ? 4 : c.fecha ? 1 : 2;
  const orden = C.slice().sort((a, b) => peso(a) - peso(b) || (a.fecha || '').localeCompare(b.fecha || '') || a.tema.localeCompare(b.tema));
  marco('#carteles', '<div class="cab"><div><span class="mu peq">Más · Mensajes de seguridad</span><h1>Carteles de los lunes</h1>' +
    '<span class="mu peq">Cada lunes sale un cartel como mensaje de seguridad. «Preparar el envío del lunes» arma el borrador en Gmail (de belenpellegrini.hys, con la lista en CCO y el cartel dentro del correo). Nada se envía solo: lo revisás y lo enviás vos desde Gmail.</span></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec" type="button" id="cartAct">↻ Actualizar</button></div></div>' +
    (D.error ? '<section class="card"><b>No se pudo cargar.</b><div class="mu peq">' + esc(D.error) + ' Mientras tanto, todo está en la planilla de listas › hoja CARTELES.</div></section>' : '') +
    '<section class="card" style="border-left:4px solid var(--pa)"><h2 style="font-size:17px;margin:0 0 6px">Lunes ' + cartFecha(D.lunes) + '</h2>' +
      (prox ? '<div class="peq">Va <b>' + esc(prox.titulo) + '</b> (' + esc(prox.tema) + ')' + (prox.lista ? ' para <b>' + esc(prox.lista) + '</b> ' + cartCuantosTxt(prox.lista) : '') + '. ' + (prox.estado === 'Borrador listo' ? 'El borrador ya está en Gmail.' : '') + '</div>' : '<div class="peq">No quedan carteles pendientes: subí uno nuevo a la carpeta.</div>') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn pri" type="button" id="cartLunes"' + (prox ? '' : ' disabled') + '>Preparar el envío del lunes</button>' +
      '<a class="btn sec" href="' + esc(D.gmail || 'https://mail.google.com/mail/u/0/#drafts') + '" target="_blank" rel="noopener">Abrir borradores de Gmail ↗</a></div>' +
      '<div class="mu peq" style="margin-top:8px">Pendientes ' + cuenta('Pendiente') + ' · borrador listo ' + cuenta('Borrador listo') + ' · enviados ' + cuenta('Enviado') + (D.nuevos ? ' · ' + D.nuevos + ' cartel(es) nuevo(s) sumado(s) de la carpeta' : '') + '</div></section>' +
    '<section class="card"><h2 style="font-size:16px;margin:0 0 6px">Listas de distribución</h2><div class="peq">' + (L.length ? L.map(l => '<b>' + esc(l.lista) + '</b> ' + l.cuantos + ' correos' + (l.activa ? '' : ' (inactiva)') + (l.para ? ' <span class="mu">· ' + esc(l.para) + '</span>' : '') + ' <span class="mu peq">(' + esc((l.est || []).join(' + ') + ' · ' + (l.grupos || []).join(' + ') + (l.jef ? ' + Jefaturas' : '')) + ')</span>').join('<br>') : 's/d') + '</div>' +
      '<div class="mu peq" style="margin-top:6px">Los correos salen solos de la base de personal (solo personal activo con correo cargado): ' + cartCobertura() + '. Para guardar una lista nueva, agregá una fila en la hoja LISTAS (establecimientos, grupos y si suma jefaturas).</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + (D.hoja ? '<a class="btn sec" href="' + esc(D.hoja) + '" target="_blank" rel="noopener">Planilla (CARTELES y LISTAS) ↗</a>' : '') +
      (D.carpeta ? '<a class="btn sec" href="' + esc(D.carpeta) + '" target="_blank" rel="noopener">Carpeta de carteles (subir uno nuevo) ↗</a>' : '') + '</div></section>' +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">' + (orden.length ? orden.map(tarjeta).join('') : '<section class="card mu">Todavía no hay carteles en la carpeta.</section>') + '</div>' +
    '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>');
  $('cartAct').onclick = () => cartelesPantalla(true);
  if ($('cartLunes')) $('cartLunes').onclick = () => cartBorrador('');
  // Antes de armar el borrador se guarda lo que está en la tarjeta (destinatarios, fecha, título), para no usar lo anterior
  document.querySelectorAll('[data-cb]').forEach(b => b.onclick = async () => {
    const card = b.closest('[data-cid]'), d = { id: b.dataset.cb }; card.querySelectorAll('[data-k]').forEach(i => d[i.dataset.k] = i.value);
    b.disabled = true; const r = await api('p_cart_guardar', d).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); b.disabled = false; if (!r || !r.ok) return toast((r && r.mensaje) || 'No se pudo guardar.');
    cartBorrador(b.dataset.cb); });
  document.querySelectorAll('[data-ce]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await api('p_cart_enviado', { id: b.dataset.ce }).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); if (r && r.ok) { toast('Marcado como enviado.'); cartelesPantalla(true); } else { b.disabled = false; toast((r && r.mensaje) || 'No se pudo guardar.'); } });
  document.querySelectorAll('[data-dd]').forEach(b => b.onclick = () => cartDestPanel(b.closest('[data-cid]')));
  document.querySelectorAll('[data-cg]').forEach(b => b.onclick = async () => {
    const card = b.closest('[data-cid]'), d = { id: b.dataset.cg }; card.querySelectorAll('[data-k]').forEach(i => d[i.dataset.k] = i.value);
    b.disabled = true; const r = await api('p_cart_guardar', d).catch(() => ({ ok: false, mensaje: 'No se pudo conectar con el sistema. Probá de nuevo.' })); b.disabled = false;
    if (r && r.ok) { toast('Guardado.'); cartelesPantalla(true); } else toast((r && r.mensaje) || 'No se pudo guardar.');
  });
}
async function cartBorrador(id) {
  if (!confirm(id ? '¿Armo el borrador en Gmail con este cartel? No se envía: lo revisás y lo enviás vos.' : '¿Armo el borrador del lunes en Gmail? No se envía: lo revisás y lo enviás vos.')) return;
  toast('Armando el borrador…');
  const r = await api('p_cart_lunes', { id: id }, 90000).catch(() => ({ ok: false, mensaje: 'No hubo respuesta. Antes de repetir, mirá en Borradores de Gmail si ya se armó.' }));
  if (!r || !r.ok) return toast((r && r.mensaje) || 'No se pudo armar el borrador.');
  alert((r.partes > 1 ? r.partes + ' borradores listos' : 'Borrador listo') + ' en Gmail: «Mensaje de seguridad · ' + r.titulo + '», para ' + r.lista + ' (' + r.cuantos + ' correos en CCO), lunes ' + cartFecha(r.fecha) + '.' + (r.aviso ? '\n\n' + r.aviso : '') + '\n\nAbrilo en Gmail › Borradores, revisalo y envialo. Después tocá «Ya lo envié».');
  cartelesPantalla(true);
}

// ------------------------------------------------------------------ Destinatarios (02/12/2026)
// Texto guardado: nombre de una lista guardada, o «HMH + HZT · Cocina + Jefaturas». Vacío = la lista del tema.
const cartSep = t => String(t || '').split(/\s*[+,]\s*/).map(x => x.trim()).filter(Boolean);
function cartFiltro(t) {
  const D = CARTD || {}, L = D.listas || [];
  t = String(t || '').trim(); if (!t) return null;
  const l = L.find(x => x.lista.toLowerCase() === t.toLowerCase()); if (l) return { est: l.est || [], grupos: (l.grupos || []).concat(l.jef ? ['Jefaturas'] : []), extra: l.extra || 0, lista: l.lista, cuantos: l.cuantos };
  const p = t.split(/\s*·\s*/); return { est: cartSep(p[0]), grupos: cartSep(p[1] || 'Todos'), extra: 0 };
}
function cartCorreos(f) {
  const B = (CARTD && CARTD.base) || [], todosE = !f.est.length || f.est.includes('Todos'), todosG = !f.grupos.length || f.grupos.includes('Todos'), jef = f.grupos.includes('Jefaturas'), out = new Set();
  B.forEach(p => { if (!todosE && !f.est.includes(p[1])) return; if (todosG || f.grupos.includes(p[2]) || (jef && p[3])) out.add(p[0]); });
  return Array.from(out).sort();
}
function cartCuantosTxt(t) { const f = cartFiltro(t); if (!f) return ''; const n = f.lista ? f.cuantos : cartCorreos(f).length; return '(' + n + ' correos' + (f.extra ? ', ' + f.extra + ' extra' : '') + ')'; }
function cartCobertura() { const B = (CARTD && CARTD.base) || [], E = (CARTD && CARTD.estab) || []; return E.map(e => e + ' ' + new Set(B.filter(p => p[1] === e).map(p => p[0])).size).join(' · ') || 's/d'; }
function cartDestPanel(card) {
  const pan = card.querySelector('[data-dpanel]'); if (!pan.hidden) { pan.hidden = true; pan.innerHTML = ''; return; }
  const D = CARTD || {}, L = (D.listas || []).filter(l => l.activa), E = D.estab || [], G = D.grupos || [], inp = card.querySelector('[data-k="LISTA"]');
  const f0 = cartFiltro(inp.value) || { est: ['Todos'], grupos: ['Todos'] };
  const est = new Set(f0.lista ? [] : f0.est), gr = new Set(f0.lista ? [] : f0.grupos); let guardada = f0.lista || '';
  const chk = (tipo, v, on, n) => '<label class="chip" style="cursor:pointer;display:inline-flex;gap:4px;align-items:center;margin:2px;background:' + (on ? '#DCEBF0' : '#F3F6F8') + '"><input type="checkbox" data-t="' + tipo + '" value="' + esc(v) + '"' + (on ? ' checked' : '') + '>' + esc(v) + (n != null ? ' <span class="mu">' + n + '</span>' : '') + '</label>';
  const pinta = () => {
    const f = guardada ? cartFiltro(guardada) : { est: Array.from(est), grupos: Array.from(gr) }, C = cartCorreos(f), B = D.base || [];
    const eSel = guardada ? [] : Array.from(est), enE = p => !eSel.length || eSel.includes('Todos') || eSel.includes(p[1]);
    const cuenta = g => new Set(B.filter(p => enE(p) && (g === 'Jefaturas' ? p[3] : p[2] === g)).map(p => p[0])).size;
    const n = f.lista ? f.cuantos : C.length, partes = Math.ceil(n / (D.tope || 400));
    pan.innerHTML = '<div style="border:1px solid #DCE3E7;border-radius:10px;padding:10px;margin-top:6px;background:#FBFCFD">' +
      (L.length ? '<div class="peq"><b>Listas guardadas</b><br>' + L.map(l => '<label class="chip" style="cursor:pointer;margin:2px;display:inline-flex;gap:4px;background:' + (guardada === l.lista ? '#DCEBF0' : '#F3F6F8') + '"><input type="radio" name="g' + esc(card.dataset.cid) + '" data-t="lista" value="' + esc(l.lista) + '"' + (guardada === l.lista ? ' checked' : '') + '>' + esc(l.lista) + ' <span class="mu">' + l.cuantos + '</span></label>').join('') + '</div><div class="mu peq" style="margin:6px 0">o armá los destinatarios:</div>' : '') +
      '<div class="peq"><b>Establecimientos</b><br>' + chk('est', 'Todos', !guardada && (est.has('Todos') || !est.size)) + E.map(e => chk('est', e, !guardada && est.has(e), new Set(B.filter(p => p[1] === e).map(p => p[0])).size)).join('') + '</div>' +
      '<div class="peq" style="margin-top:6px"><b>Grupos</b><br>' + chk('gr', 'Todos', !guardada && (gr.has('Todos') || !gr.size)) + G.map(g => chk('gr', g, !guardada && gr.has(g), cuenta(g))).join('') + '</div>' +
      '<div class="peq" style="margin-top:8px"><b>' + n + ' correos</b>' + (f.extra ? ' (incluye ' + f.extra + ' correos extra de la lista, que no están en la base y no se muestran abajo)' : '') + (partes > 1 ? ' · <span style="color:#8A5A00">pasa de ' + (D.tope || 400) + ': se arman ' + partes + ' borradores (Gmail admite unos 500 destinatarios por día; enviá una parte por día)</span>' : '') + (n ? '' : ' · <span style="color:#8A5A00">no hay correos cargados para esta elección</span>') + '</div>' +
      '<details style="margin-top:4px"><summary class="peq" style="cursor:pointer">Ver los correos</summary><div class="peq mu" style="max-height:180px;overflow:auto;word-break:break-all">' + (C.map(esc).join(', ') || 's/d') + '</div></details>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn pri" type="button" data-ok>Usar estos destinatarios</button><button class="btn sec" type="button" data-no>Cancelar</button></div>' +
      '<div class="mu peq" style="margin-top:6px">Después tocá «Guardar». Los grupos salen de la función de cada persona en la base de personal; los que no tienen correo cargado no reciben el cartel.</div></div>';
    pan.querySelectorAll('input[data-t]').forEach(i => i.onchange = () => {
      if (i.dataset.t === 'lista') { guardada = i.value; return pinta(); }
      guardada = ''; const S = i.dataset.t === 'est' ? est : gr;
      if (i.value === 'Todos') { S.clear(); if (i.checked) S.add('Todos'); } else { S.delete('Todos'); i.checked ? S.add(i.value) : S.delete(i.value); }
      pinta(); });
    pan.querySelector('[data-no]').onclick = () => { pan.hidden = true; pan.innerHTML = ''; };
    pan.querySelector('[data-ok]').onclick = () => {
      let t = guardada;
      if (!t) { const e = Array.from(est).filter(x => x !== 'Todos'), g = Array.from(gr).filter(x => x !== 'Todos'); t = (e.length ? e.join(' + ') : 'Todos') + ' · ' + (g.length ? g.join(' + ') : 'Todos'); }
      inp.value = t; card.querySelector('[data-dtx]').textContent = t; card.querySelector('[data-dn]').textContent = cartCuantosTxt(t);
      pan.hidden = true; pan.innerHTML = ''; toast('Destinatarios elegidos. Tocá «Guardar».'); };
  };
  pan.hidden = false; pinta();
}
