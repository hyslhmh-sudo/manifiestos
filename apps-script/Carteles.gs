/**
 * SISTEMA HyS · MENSAJES DE SEGURIDAD · CARTELES DE LOS LUNES (versión 0 · 30/11/2026, pedido de Belén)
 * «Quiero usar estos carteles como mensajes de seguridad y enviar todos los lunes un nuevo mensaje (cartel).»
 *
 * Carteles: Drive › SISTEMA HyS › «CARTELES HyS · Mensajes de seguridad», una subcarpeta por tema (01 · Protección contra
 * incendios, 02 · Seguridad eléctrica…). La subcarpeta «00 · Paquetes completos» (zip y PDF) no se lista.
 * Datos: planilla «LISTAS DE DISTRIBUCIÓN · Mensajes de seguridad (v0)», hoja CARTELES (una fila por cartel; se sincroniza sola
 * con la carpeta) y hoja LISTAS (los correos de cada lista, columna «CORREOS PARA COPIAR EN CCO»).
 * «Preparar el envío del lunes» arma un BORRADOR en Gmail (nunca envía): de belenpellegrini.hys@gmail.com, para ella misma,
 * con la lista en CCO y el cartel dentro del correo. Belén lo revisa y lo envía. Después marca «Ya lo envié».
 * Si GitHub no anda, todo se ve y se corrige en la planilla (hoja CARTELES).
 * Entrada: Portal.gs › portalAccion_ (acciones p_cart_…).
 */
const CART = {
  CARPETA: '188v2-qeysFxCt3H4VwkowGzi8cWXOFnm',
  LIBRO: '1r9BcIA-HwOfxMknyGX5vS_rqjvmFWB4sRX2gYCrxKhE',
  HOJA: 'CARTELES',
  H: ['ID_ARCHIVO', 'TITULO', 'TEMA', 'FECHA_ENVIO', 'LISTA', 'ESTADO', 'ENVIADO_EL', 'ID_BORRADOR', 'NOMBRE_ARCHIVO', 'URL', 'OBSERVACIONES', 'ACTUALIZADO'],
  ESTADOS: ['Pendiente', 'Borrador listo', 'Enviado', 'No se usa'],
  REMITENTE: 'belenpellegrini.hys@gmail.com',
  FIRMA: 'Belén Pellegrini\nServicio de Higiene y Seguridad Laboral · HZT y HMH\nbelenpellegrini.hys@gmail.com'
};
const cartTxt_ = v => v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v == null ? '' : v).trim();

// «Cartel_prevencion_de_incendios.png» → «Prevencion de incendios» (el título se corrige a mano en la hoja)
function cartTitulo_(n) {
  const t = String(n || '').replace(/\.[a-z0-9]+$/i, '').replace(/^(cartel|flyer)[_\s-]*/i, '').replace(/^\d+[_\s-]*/, '').replace(/[_-]+/g, ' ').trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 's/d';
}
const cartTema_ = n => String(n || '').replace(/^\d+\s*·\s*/, '').trim();

function cartHoja_() {
  const ss = SpreadsheetApp.openById(CART.LIBRO); let sh = ss.getSheetByName(CART.HOJA);
  if (!sh) {
    sh = ss.insertSheet(CART.HOJA, 0);
    sh.getRange(1, 1).setValue('CARTELES · Mensaje de seguridad de cada lunes (versión 0)').setFontSize(14).setFontWeight('bold').setFontColor('#254F6B');
    sh.getRange(2, 1).setValue('Una fila por cartel de la carpeta «CARTELES HyS · Mensajes de seguridad» (se suman solos). Completá lo amarillo: TÍTULO (como va en el asunto), FECHA_ENVIO (el lunes que sale) y LISTA (de la hoja LISTAS). ' +
      'ESTADO: Pendiente → «Borrador listo» (el portal armó el borrador en Gmail) → Enviado (lo marcás vos). «No se usa» lo saca de la rotación. Nada se envía solo.').setWrap(true);
    sh.getRange(2, 1, 1, 8).merge(); sh.setRowHeight(2, 54);
    sh.getRange(5, 1, 1, CART.H.length).setValues([CART.H]).setFontWeight('bold').setBackground('#DCEBF0');
    sh.setFrozenRows(5); sh.setColumnWidth(2, 280); sh.setColumnWidth(3, 220); sh.setColumnWidth(11, 260);
    sh.getRange(6, 2, 500, 4).setBackground('#FFF8D6');
    sh.getRange(6, 4, 500, 1).setNumberFormat('dd/mm/yyyy');
    sh.getRange(6, 6, 500, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CART.ESTADOS, true).build());
    sh.setTabColor('#C8E6C9');
  }
  return sh;
}
function cartLeer_() {
  const sh = cartHoja_(); if (sh.getLastRow() < 6) return [];
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(cartTxt_);
  return sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().map((r, i) => { const o = { _fila: 6 + i }; H.forEach((h, j) => { if (h) o[h] = r[j] instanceof Date ? r[j] : cartTxt_(r[j]); }); return o; }).filter(o => o.ID_ARCHIVO);
}
function cartEscribir_(o) {
  const sh = cartHoja_(), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(cartTxt_);
  o.ACTUALIZADO = new Date();
  sh.getRange(o._fila, 1, 1, H.length).setValues([H.map(h => o[h] == null ? '' : o[h])]);
}

// Suma a la hoja los carteles nuevos de la carpeta (imágenes de las subcarpetas de tema; la «00 · Paquetes» no)
function cartSincronizar_() {
  const ya = {}; cartLeer_().forEach(o => ya[o.ID_ARCHIVO] = 1);
  const nuevos = [], raiz = DriveApp.getFolderById(CART.CARPETA);
  const mirar = (carpeta, tema) => { const it = carpeta.getFiles(); while (it.hasNext()) { const f = it.next(); if (ya[f.getId()] || !/^image\//.test(f.getMimeType()) || f.isTrashed()) continue;
    nuevos.push({ ID_ARCHIVO: f.getId(), TITULO: cartTitulo_(f.getName()), TEMA: tema, FECHA_ENVIO: '', LISTA: '', ESTADO: 'Pendiente', NOMBRE_ARCHIVO: f.getName(), URL: f.getUrl(), ACTUALIZADO: new Date() }); } };
  mirar(raiz, 's/d');
  const sub = raiz.getFolders(); while (sub.hasNext()) { const c = sub.next(); if (/^00\b/.test(c.getName())) continue; mirar(c, cartTema_(c.getName())); }
  if (nuevos.length) { const sh = cartHoja_(), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(cartTxt_);
    sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, nuevos.length, H.length).setValues(nuevos.map(o => H.map(h => o[h] == null ? '' : o[h]))); }
  return nuevos.length;
}

// Listas de distribución (hoja LISTAS): nombre, para qué, cuántos y los correos
function cartListas_() {
  const sh = SpreadsheetApp.openById(CART.LIBRO).getSheetByName('LISTAS'); if (!sh || sh.getLastRow() < 6) return [];
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(cartTxt_), j = k => H.indexOf(k);
  return sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().filter(r => cartTxt_(r[j('LISTA')]) && cartTxt_(r[j('ACTIVA')])).map(r => {   // sin ACTIVA no es una lista (el pie de la hoja)
    const correos = cartTxt_(r[j('CORREOS PARA COPIAR EN CCO')]).split(/[,;\s]+/).map(s => s.trim().toLowerCase()).filter(s => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));
    return { lista: cartTxt_(r[j('LISTA')]), para: cartTxt_(r[j('PARA QUÉ MENSAJES')]), activa: !/^no/i.test(cartTxt_(r[j('ACTIVA')])), correos: correos.filter((c, i) => correos.indexOf(c) === i) };
  });
}
// Lunes que viene (si hoy es lunes, hoy)
// Próximo lunes; si hoy es lunes, hoy hasta las 12 y después el de la semana siguiente
function cartLunes_() { const d = new Date(), h = Number(Utilities.formatDate(d, TZ, 'H')); d.setHours(12, 0, 0, 0); if (d.getDay() === 1 && h >= 12) d.setDate(d.getDate() + 7); while (d.getDay() !== 1) d.setDate(d.getDate() + 1); return d; }
const cartIso_ = d => d instanceof Date ? Utilities.formatDate(d, TZ, 'yyyy-MM-dd') : (String(d || '').match(/^\d{4}-\d{2}-\d{2}/) || [''])[0];

// ------------------------------------------------------------------ Portal
function cartPortal_(accion, x) {
  if (accion === 'p_cart_lista') return cartDatos_(x);
  if (accion === 'p_cart_guardar') return conLock_(() => cartGuardar_(x));
  if (accion === 'p_cart_lunes') return conLock_(() => cartPreparar_(x));
  if (accion === 'p_cart_enviado') return conLock_(() => cartGuardar_({ id: x.id, ESTADO: 'Enviado', ENVIADO_EL: new Date() }));
  return { ok: false, mensaje: 'Acción desconocida: ' + accion };
}
function cartDatos_(x) {
  const nuevos = cartSincronizar_();
  const L = cartListas_(), C = cartLeer_().map(o => ({ id: o.ID_ARCHIVO, titulo: o.TITULO || 's/d', tema: o.TEMA || 's/d', fecha: cartIso_(o.FECHA_ENVIO), lista: o.LISTA, estado: o.ESTADO || 'Pendiente',
    enviado: cartIso_(o.ENVIADO_EL), borrador: !!o.ID_BORRADOR, url: o.URL, archivo: o.NOMBRE_ARCHIVO, obs: o.OBSERVACIONES }));
  const ss = SpreadsheetApp.openById(CART.LIBRO);
  return { ok: true, carteles: C, nuevos: nuevos, lunes: cartIso_(cartLunes_()), listas: L.map(l => ({ lista: l.lista, para: l.para, activa: l.activa, cuantos: l.correos.length })),
    hoja: ss.getUrl() + '#gid=' + cartHoja_().getSheetId(), carpeta: 'https://drive.google.com/drive/folders/' + CART.CARPETA, gmail: 'https://mail.google.com/mail/u/0/#drafts' };
}
function cartGuardar_(x) {
  const o = cartLeer_().find(c => c.ID_ARCHIVO === String(x.id || '')); if (!o) return { ok: false, mensaje: 'No encontré ese cartel en la hoja CARTELES.' };
  ['TITULO', 'TEMA', 'LISTA', 'ESTADO', 'OBSERVACIONES'].forEach(k => { if (x[k] != null) o[k] = String(x[k]).trim(); });
  if (x.FECHA_ENVIO != null) o.FECHA_ENVIO = /^\d{4}-\d{2}-\d{2}$/.test(String(x.FECHA_ENVIO)) ? new Date(x.FECHA_ENVIO + 'T12:00:00') : '';
  if (x.ENVIADO_EL) o.ENVIADO_EL = x.ENVIADO_EL;
  if (o.ESTADO && CART.ESTADOS.indexOf(o.ESTADO) < 0) return { ok: false, mensaje: 'Estado desconocido: ' + o.ESTADO };
  cartEscribir_(o); return { ok: true };
}
// Arma el borrador del cartel del lunes. Si x.id viene, ese cartel; si no, el que tiene fecha ese lunes o el próximo «Pendiente».
function cartPreparar_(x) {
  const C = cartLeer_(), lunes = cartLunes_(), iso = cartIso_(lunes);
  let o = x.id ? C.find(c => c.ID_ARCHIVO === String(x.id)) : C.find(c => cartIso_(c.FECHA_ENVIO) === iso && c.ESTADO !== 'Enviado' && c.ESTADO !== 'No se usa');
  if (!o) o = C.filter(c => (c.ESTADO || 'Pendiente') === 'Pendiente').sort((a, b) => (cartIso_(a.FECHA_ENVIO) || '9999').localeCompare(cartIso_(b.FECHA_ENVIO) || '9999') || a._fila - b._fila)[0];
  if (!o) return { ok: false, mensaje: 'No quedan carteles pendientes. Subí uno nuevo a la carpeta de carteles.' };
  const L = cartListas_().filter(l => l.activa);
  // La lista del cartel; si no tiene, la que corresponde al tema (incendio → Extintores, residuos → Residuos, evacuación → Evacuación); si no, la primera activa
  const porTema = /incend|extint/i.test(o.TEMA) ? /extint/i : /residu|biol/i.test(o.TEMA) ? /residu/i : /evacu/i.test(o.TEMA) ? /evacu/i : null;
  const lista = (o.LISTA && L.find(l => l.lista === o.LISTA)) || (porTema && L.find(l => porTema.test(l.lista))) || L[0];
  if (!lista) return { ok: false, mensaje: 'No hay listas activas en la hoja LISTAS.' };
  const yo = String(Session.getEffectiveUser().getEmail() || '').toLowerCase(), bcc = lista.correos.filter(c => c !== CART.REMITENTE && c !== yo);
  if (!bcc.length) return { ok: false, mensaje: 'La lista «' + lista.lista + '» no tiene correos.' };
  const f = DriveApp.getFileById(o.ID_ARCHIVO), img = f.getBlob().setName(f.getName());
  const titulo = o.TITULO || cartTitulo_(f.getName()), asunto = 'Mensaje de seguridad · ' + titulo;
  const texto = 'Hola, ¿cómo están?\n\nLes comparto el mensaje de seguridad de esta semana: ' + titulo.toLowerCase() + '. Les pido que lo lean y lo compartan en su sector.\n\nQuedo a disposición por cualquier consulta.\n\n' + CART.FIRMA;
  const html = '<p>Hola, ¿cómo están?</p><p>Les comparto el mensaje de seguridad de esta semana: <b>' + titulo.toLowerCase().replace(/[<>&]/g, '') + '</b>. Les pido que lo lean y lo compartan en su sector.</p>' +
    '<p><img src="cid:cartel" alt="' + titulo.replace(/"/g, '') + '" style="max-width:600px;width:100%"></p><p>Quedo a disposición por cualquier consulta.</p><p>' + CART.FIRMA.replace(/\n/g, '<br>') + '</p>';
  let desde = ''; try { desde = yo === CART.REMITENTE || GmailApp.getAliases().map(a => a.toLowerCase()).indexOf(CART.REMITENTE) >= 0 ? CART.REMITENTE : ''; } catch (e) {}
  const op = { htmlBody: html, inlineImages: { cartel: img }, bcc: bcc.join(','), name: 'Belén Pellegrini · Higiene y Seguridad Laboral' };
  if (desde) op.from = desde; else op.replyTo = CART.REMITENTE;
  if (o.ID_BORRADOR) { try { GmailApp.getDraft(o.ID_BORRADOR).deleteDraft(); } catch (e) {} }   // si había uno viejo de este cartel, se reemplaza
  const dr = GmailApp.createDraft(CART.REMITENTE, asunto, texto, op);
  o.ID_BORRADOR = dr.getId(); o.ESTADO = 'Borrador listo'; o.LISTA = lista.lista; if (!cartIso_(o.FECHA_ENVIO)) o.FECHA_ENVIO = lunes;
  cartEscribir_(o);
  return { ok: true, id: o.ID_ARCHIVO, titulo: titulo, lista: lista.lista, cuantos: bcc.length, fecha: cartIso_(o.FECHA_ENVIO), gmail: 'https://mail.google.com/mail/u/0/#drafts?compose=' + dr.getMessage().getId(),
    aviso: desde ? '' : 'Gmail no tiene «Enviar como» ' + CART.REMITENTE + ': antes de enviarlo, cambiá el remitente a mano.' };
}
