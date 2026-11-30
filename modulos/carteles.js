// ------------------------------------------------------------------ Mensajes de seguridad · carteles de los lunes (versión 0 · 30/11/2026, pedido de Belén)
// Lista de carteles (de la carpeta «CARTELES HyS · Mensajes de seguridad») con miniatura, tema, fecha de envío, lista y estado.
// «Preparar el envío del lunes» arma un BORRADOR en Gmail (nunca envía): de belenpellegrini.hys, con la lista en CCO y el cartel dentro.
// Datos: planilla LISTAS DE DISTRIBUCIÓN › hojas CARTELES y LISTAS (Carteles.gs › p_cart_…). Sin GitHub, todo se ve en esa planilla.

let CARTD = null;
const CART_EST = { 'Pendiente': ['#EEF1F3', '#55606A'], 'Borrador listo': ['#FFF1D6', '#8A5A00'], 'Enviado': ['#E3F4E8', '#1E6B3A'], 'No se usa': ['#EEF1F3', '#55606A'] };
const cartChip = e => { const c = CART_EST[e] || CART_EST['Pendiente']; return '<span class="chip" style="background:' + c[0] + ';color:' + c[1] + '">' + esc(e) + '</span>'; };
const cartFecha = s => s ? s.split('-').reverse().join('/') : 's/d';
const cartMini = id => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w320';

async function cartelesPantalla(fresco) {
  if (!CARTD || fresco) {
    cargando('#carteles', 'Buscando los carteles…');
    try { const r = await api('p_cart_lista', {}, 90000); CARTD = r && r.ok ? r : { carteles: [], listas: [], error: (r && (r.mensaje || r.error)) || 'No se pudo leer la lista.' }; }
    catch (e) { CARTD = { carteles: [], listas: [], error: 'No se pudo conectar. Probá de nuevo en un rato.' }; }
    if (location.hash.replace(/^#/, '').split('/')[0] !== 'carteles') return;
  }
  const D = CARTD, C = D.carteles || [], L = D.listas || [];
  const prox = C.find(c => c.fecha === D.lunes && c.estado !== 'Enviado' && c.estado !== 'No se usa') || C.filter(c => c.estado === 'Pendiente').sort((a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999'))[0];
  const cuenta = e => C.filter(c => c.estado === e).length;
  const optsLista = sel => '<option value="">(según el tema)</option>' + L.filter(l => l.activa).map(l => '<option' + (l.lista === sel ? ' selected' : '') + '>' + esc(l.lista) + '</option>').join('');
  const optsEst = sel => ['Pendiente', 'Borrador listo', 'Enviado', 'No se usa'].map(e => '<option' + (e === sel ? ' selected' : '') + '>' + e + '</option>').join('');
  const tarjeta = c => '<div class="card" style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start" data-cid="' + esc(c.id) + '">' +
    '<a href="' + esc(c.url) + '" target="_blank" rel="noopener" style="flex:none"><img src="' + cartMini(c.id) + '" alt="Cartel: ' + esc(c.titulo) + '" loading="lazy" style="width:120px;height:170px;object-fit:cover;border-radius:8px;border:1px solid #DCE3E7;background:#F3F6F8" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'ms\',textContent:\'image\',style:\'font-size:64px;color:#9AA9B2;width:120px;text-align:center\'}))"></a>' +
    '<div style="flex:1 1 240px;min-width:220px;display:flex;flex-direction:column;gap:6px">' +
      '<label class="peq mu">Título (va en el asunto)<input class="c" data-k="TITULO" value="' + esc(c.titulo) + '"></label>' +
      '<div class="peq mu">' + esc(c.tema) + ' · <span class="chip ' + (CART_EST[c.estado] || 'nd') + '">' + esc(c.estado) + '</span>' + (c.enviado ? ' · enviado el ' + cartFecha(c.enviado) : '') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<label class="peq mu" style="flex:1 1 140px">Fecha de envío<input class="c" type="date" data-k="FECHA_ENVIO" value="' + esc(c.fecha) + '"></label>' +
        '<label class="peq mu" style="flex:1 1 140px">Lista<select class="c" data-k="LISTA">' + optsLista(c.lista) + '</select></label>' +
        '<label class="peq mu" style="flex:1 1 140px">Estado<select class="c" data-k="ESTADO">' + optsEst(c.estado) + '</select></label></div>' +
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
      (prox ? '<div class="peq">Va <b>' + esc(prox.titulo) + '</b> (' + esc(prox.tema) + ')' + (prox.lista ? ' a la lista <b>' + esc(prox.lista) + '</b>' : '') + '. ' + (prox.estado === 'Borrador listo' ? 'El borrador ya está en Gmail.' : '') + '</div>' : '<div class="peq">No quedan carteles pendientes: subí uno nuevo a la carpeta.</div>') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn pri" type="button" id="cartLunes"' + (prox ? '' : ' disabled') + '>Preparar el envío del lunes</button>' +
      '<a class="btn sec" href="' + esc(D.gmail || 'https://mail.google.com/mail/u/0/#drafts') + '" target="_blank" rel="noopener">Abrir borradores de Gmail ↗</a></div>' +
      '<div class="mu peq" style="margin-top:8px">Pendientes ' + cuenta('Pendiente') + ' · borrador listo ' + cuenta('Borrador listo') + ' · enviados ' + cuenta('Enviado') + (D.nuevos ? ' · ' + D.nuevos + ' cartel(es) nuevo(s) sumado(s) de la carpeta' : '') + '</div></section>' +
    '<section class="card"><h2 style="font-size:16px;margin:0 0 6px">Listas de distribución</h2><div class="peq">' + (L.length ? L.map(l => '<b>' + esc(l.lista) + '</b> ' + l.cuantos + ' correos' + (l.activa ? '' : ' (inactiva)') + (l.para ? ' <span class="mu">· ' + esc(l.para) + '</span>' : '')).join('<br>') : 's/d') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + (D.hoja ? '<a class="btn sec" href="' + esc(D.hoja) + '" target="_blank" rel="noopener">Planilla (CARTELES y LISTAS) ↗</a>' : '') +
      (D.carpeta ? '<a class="btn sec" href="' + esc(D.carpeta) + '" target="_blank" rel="noopener">Carpeta de carteles (subir uno nuevo) ↗</a>' : '') + '</div></section>' +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">' + (orden.length ? orden.map(tarjeta).join('') : '<section class="card mu">Todavía no hay carteles en la carpeta.</section>') + '</div>' +
    '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>');
  $('cartAct').onclick = () => cartelesPantalla(true);
  if ($('cartLunes')) $('cartLunes').onclick = () => cartBorrador('');
  document.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => cartBorrador(b.dataset.cb));
  document.querySelectorAll('[data-ce]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await api('p_cart_enviado', { id: b.dataset.ce }); if (r && r.ok) { toast('Marcado como enviado.'); cartelesPantalla(true); } else { b.disabled = false; toast((r && r.mensaje) || 'No se pudo guardar.'); } });
  document.querySelectorAll('[data-cg]').forEach(b => b.onclick = async () => {
    const card = b.closest('[data-cid]'), d = { id: b.dataset.cg }; card.querySelectorAll('[data-k]').forEach(i => d[i.dataset.k] = i.value);
    b.disabled = true; const r = await api('p_cart_guardar', d); b.disabled = false;
    if (r && r.ok) { toast('Guardado.'); cartelesPantalla(true); } else toast((r && r.mensaje) || 'No se pudo guardar.');
  });
}
async function cartBorrador(id) {
  if (!confirm(id ? '¿Armo el borrador en Gmail con este cartel? No se envía: lo revisás y lo enviás vos.' : '¿Armo el borrador del lunes en Gmail? No se envía: lo revisás y lo enviás vos.')) return;
  toast('Armando el borrador…');
  const r = await api('p_cart_lunes', { id: id }, 90000);
  if (!r || !r.ok) return toast((r && r.mensaje) || 'No se pudo armar el borrador.');
  alert('Borrador listo en Gmail: «Mensaje de seguridad · ' + r.titulo + '», lista ' + r.lista + ' (' + r.cuantos + ' correos en CCO), lunes ' + cartFecha(r.fecha) + '.' + (r.aviso ? '\n\n' + r.aviso : '') + '\n\nAbrilo en Gmail › Borradores, revisalo y envialo. Después tocá «Ya lo envié».');
  cartelesPantalla(true);
}
