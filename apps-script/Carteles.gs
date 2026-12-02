/**
 * SISTEMA HyS · MENSAJES DE SEGURIDAD · CARTELES DE LOS LUNES (versión 0 · 30/11/2026, pedido de Belén)
 * «Quiero usar estos carteles como mensajes de seguridad y enviar todos los lunes un nuevo mensaje (cartel).»
 *
 * Carteles: Drive › SISTEMA HyS › «CARTELES HyS · Mensajes de seguridad», una subcarpeta por tema (01 · Protección contra
 * incendios, 02 · Seguridad eléctrica…). La subcarpeta «00 · Paquetes completos» (zip y PDF) no se lista.
 * Datos: planilla «LISTAS DE DISTRIBUCIÓN · Mensajes de seguridad», hoja CARTELES (una fila por cartel; se sincroniza sola
 * con la carpeta) y hoja LISTAS (listas guardadas).
 * 02/12/2026 (Belén: «debería poder elegir: todos / personal de limpieza / cocina / enfermería / HSST / HMH»):
 *  · Los destinatarios se arman solos desde la BASE DE TRABAJADORES (hojas HMH, HZT y HSST; solo ESTADO «Activo» y con EMAIL):
 *    establecimiento × grupo de función (cartGrupo_) y jefaturas (CARGO_CONDUCCION). Nadie escribe correos a mano salvo los extra.
 *  · En cada cartel se eligen uno o varios establecimientos y uno o varios grupos, o una lista guardada. Se guarda en CARTELES › LISTA
 *    como texto: «HMH + HZT · Cocina + Mucamas y limpieza» (o el nombre de la lista guardada).
 *  · LISTAS: ESTABLECIMIENTOS y GRUPOS (antes SERVICIOS) definen la lista; SUMA JEFATURAS la amplía; CORREOS EXTRA se suman a mano.
 *    CUÁNTOS CORREOS y CORREOS PARA COPIAR EN CCO los escribe el sistema cada vez que se abre la pantalla (sirven sin GitHub).
 *  · Gmail personal admite unos 500 destinatarios por día: si la lista pasa de CART.TOPE, se arman varios borradores (partes).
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
  FIRMA: 'Belén Pellegrini\nServicio de Higiene y Seguridad Laboral · HZT y HMH\nbelenpellegrini.hys@gmail.com',
  ESTAB: ['HMH', 'HZT', 'HSST'],   // hojas de la BASE DE TRABAJADORES que se usan (para sumar otro, agregarlo acá)
  TOPE: 400                        // destinatarios por borrador (Gmail personal: unos 500 por día)
};
// Grupos de función (la columna FUNCION se escribe distinto en cada base: se agrupa por palabras). El orden es el de la pantalla.
const CART_GRUPOS = [
  ['Mucamas y limpieza', /mucam|maestranz|limpiez/i],
  ['Cocina', /cocin|nutric/i],
  ['Enfermería', /enferm/i],
  ['Médicos', /^m[eé]d[i]?c|anestes|cirujan|traumat|cardi[oó]log|ginec|pediatr|neonat|^radi[oó]log|neumon|nefr[oó]l|diabet|oftalm|endocrin|otorrin|psiquiatr|^patol[oó]g|histopat|residente/i],
  ['Técnicos', /t[eé]cnic|^t[eé]c\.|tstc|instrument|bioim[aá]gen|esteriliz/i],
  ['Otros profesionales de salud', /profesional|bioqu|psic|kines|odont|obstetr|terap|farmac|fonoaud|social|epidemi|educaci[oó]n f/i],
  ['Administrativos', /administ|secretar|operador\/a de apoyo|operador de apoyo|contador|inform[aá]t/i],
  ['Lavadero y ropería', /lavader|roper/i],
  ['Mantenimiento y servicios generales', /mantenim|electromed|chofer|camiller|porter|seguridad|mayordom|radio|residuos/i],
  ['Agentes sanitarios', /comunitari|terreno|sanitari/i],
  ['Otros', /./]
];
const cartGrupo_ = f => { f = String(f || '').trim(); if (!f || /^s\/d/i.test(f)) return 'Otros'; for (const g of CART_GRUPOS) if (g[1].test(f)) return g[0]; return 'Otros'; };
const CART_JEF = 'Jefaturas';
const cartMail_ = s => String(s || '').split(/[,;\s]+/).map(x => x.trim().toLowerCase()).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
const cartPartes_ = s => String(s || '').split(/\s*[+,]\s*/).map(x => x.trim()).filter(Boolean);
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

// Personas con correo de la BASE DE TRABAJADORES: [{e: correo, est, g: grupo, j: jefatura}] (memoria 30 min)
function cartBase_(fresco) {
  const K = 'cart_base_v1'; if (!fresco) { const m = cjGet_(K); if (m) return m; }
  const bt = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BASE_TRABAJADORES_ID')), L = [];
  CART.ESTAB.forEach(est => { const sh = bt.getSheetByName(est); if (!sh || sh.getLastRow() < 6) return;
    const H = bjCabTrab_(sh), j = k => H.indexOf(k);
    sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().forEach(r => {
      if (j('ESTADO') >= 0 && cartTxt_(r[j('ESTADO')]) && !/^activ/i.test(cartTxt_(r[j('ESTADO')]))) return;   // bajas afuera
      const mails = cartMail_(r[j('EMAIL')]); if (!mails.length) return;
      const g = cartGrupo_(r[j('FUNCION')]), jef = j('CARGO_CONDUCCION') >= 0 && !!cartTxt_(r[j('CARGO_CONDUCCION')]) && !/^s\/d/i.test(cartTxt_(r[j('CARGO_CONDUCCION')]));
      mails.forEach(e => L.push({ e: e, est: est, g: g, j: jef ? 1 : 0 }));
    }); });
  cjPut_(K, L, 1800); return L;
}
// Filtro → correos. f = {est: [..] o ['Todos'], grupos: [..] o ['Todos'] (puede incluir «Jefaturas»), jef: bool, extra: [..]}
function cartFiltrar_(B, f) {
  const todosE = !f.est.length || f.est.some(x => /^todos$/i.test(x)), G = f.grupos.filter(x => x !== CART_JEF);
  const todosG = !f.grupos.length || f.grupos.some(x => /^todos$/i.test(x)), jef = f.jef || f.grupos.indexOf(CART_JEF) >= 0;
  const out = [];
  B.forEach(p => { if (!todosE && f.est.indexOf(p.est) < 0) return;
    if (todosG || G.indexOf(p.g) >= 0 || (jef && p.j)) out.push(p.e); });
  (f.extra || []).forEach(e => out.push(e));
  return out.filter((c, i) => out.indexOf(c) === i);
}
// Texto guardado en el cartel → filtro. «HMH + HZT · Cocina + Jefaturas» o el nombre de una lista guardada.
function cartLeerTexto_(t, listas) {
  t = cartTxt_(t); const l = listas.find(x => x.lista.toLowerCase() === t.toLowerCase()); if (l) return l;
  if (!t) return null; const p = t.split(/\s*·\s*/);
  return { lista: t, est: cartPartes_(p[0]), grupos: cartPartes_(p[1] || 'Todos'), jef: false, extra: [], activa: true, armada: true };
}
// Listas guardadas (hoja LISTAS). Columnas por nombre: LISTA, PARA QUÉ MENSAJES, ESTABLECIMIENTOS, GRUPOS (o SERVICIOS), SUMA JEFATURAS,
// ACTIVA, CUÁNTOS CORREOS, OBSERVACIONES, CORREOS PARA COPIAR EN CCO (lo escribe el sistema) y CORREOS EXTRA (a mano).
function cartListas_(B, escribir) {
  const sh = SpreadsheetApp.openById(CART.LIBRO).getSheetByName('LISTAS'); if (!sh || sh.getLastRow() < 6) return [];
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(cartTxt_), j = k => H.indexOf(k);
  const jG = j('GRUPOS') >= 0 ? j('GRUPOS') : j('SERVICIOS'), V = sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues(), L = [];
  V.forEach((r, i) => { if (!cartTxt_(r[j('LISTA')]) || !cartTxt_(r[j('ACTIVA')])) return;   // sin ACTIVA no es una lista (el pie de la hoja)
    const l = { lista: cartTxt_(r[j('LISTA')]), para: cartTxt_(r[j('PARA QUÉ MENSAJES')]), activa: !/^no/i.test(cartTxt_(r[j('ACTIVA')])),
      est: cartPartes_(r[j('ESTABLECIMIENTOS')] || 'Todos'), grupos: cartPartes_(jG >= 0 ? r[jG] : 'Todos'),
      jef: /^s[ií]/i.test(cartTxt_(r[j('SUMA JEFATURAS')])), extra: j('CORREOS EXTRA') >= 0 ? cartMail_(r[j('CORREOS EXTRA')]) : [], _fila: 6 + i };
    l.correos = B ? cartFiltrar_(B, l) : []; L.push(l); });
  if (escribir && B && j('CUÁNTOS CORREOS') >= 0 && j('CORREOS PARA COPIAR EN CCO') >= 0) L.forEach(l => {
    sh.getRange(l._fila, j('CUÁNTOS CORREOS') + 1).setValue(l.correos.length);
    sh.getRange(l._fila, j('CORREOS PARA COPIAR EN CCO') + 1).setValue(l.correos.join(', ')); });
  return L;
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
  const B = cartBase_(!!x.fresco), L = cartListas_(B, true), C = cartLeer_().map(o => ({ id: o.ID_ARCHIVO, titulo: o.TITULO || 's/d', tema: o.TEMA || 's/d', fecha: cartIso_(o.FECHA_ENVIO), lista: o.LISTA, estado: o.ESTADO || 'Pendiente',
    enviado: cartIso_(o.ENVIADO_EL), borrador: !!o.ID_BORRADOR, url: o.URL, archivo: o.NOMBRE_ARCHIVO, obs: o.OBSERVACIONES }));
  const ss = SpreadsheetApp.openById(CART.LIBRO);
  return { ok: true, carteles: C, nuevos: nuevos, lunes: cartIso_(cartLunes_()), listas: L.map(l => ({ lista: l.lista, para: l.para, activa: l.activa, cuantos: l.correos.length, est: l.est, grupos: l.grupos, jef: l.jef, extra: l.extra.length })),
    base: B.map(p => [p.e, p.est, p.g, p.j]), estab: CART.ESTAB, grupos: CART_GRUPOS.map(g => g[0]).concat([CART_JEF]), tope: CART.TOPE,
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
  const B = cartBase_(false), L = cartListas_(B, false).filter(l => l.activa);
  // Destinatarios: lo elegido en el cartel (lista guardada o «establecimientos · grupos»); si no tiene, la lista del tema; si no, la primera activa
  const porTema = /incend|extint/i.test(o.TEMA) ? /extint/i : /residu|biol/i.test(o.TEMA) ? /residu/i : /evacu/i.test(o.TEMA) ? /evacu/i : null;
  let lista = o.LISTA ? cartLeerTexto_(o.LISTA, L) : null;
  if (lista && lista.armada) lista.correos = cartFiltrar_(B, lista);
  if (!lista) lista = (porTema && L.find(l => porTema.test(l.lista))) || L[0];
  if (!lista) return { ok: false, mensaje: 'Elegí los destinatarios del cartel (no hay listas activas en la hoja LISTAS).' };
  const yo = String(Session.getEffectiveUser().getEmail() || '').toLowerCase(), bcc = lista.correos.filter(c => c !== CART.REMITENTE && c !== yo);
  if (!bcc.length) return { ok: false, mensaje: '«' + lista.lista + '» no tiene correos cargados en la base de personal.' };
  const f = DriveApp.getFileById(o.ID_ARCHIVO), img = f.getBlob().setName(f.getName());
  const titulo = o.TITULO || cartTitulo_(f.getName()), asunto = 'Mensaje de seguridad · ' + titulo;
  const texto = 'Hola, ¿cómo están?\n\nLes comparto el mensaje de seguridad de esta semana: ' + titulo.toLowerCase() + '. Les pido que lo lean y lo compartan en su sector.\n\nQuedo a disposición por cualquier consulta.\n\n' + CART.FIRMA;
  const html = '<p>Hola, ¿cómo están?</p><p>Les comparto el mensaje de seguridad de esta semana: <b>' + titulo.toLowerCase().replace(/[<>&]/g, '') + '</b>. Les pido que lo lean y lo compartan en su sector.</p>' +
    '<p><img src="cid:cartel" alt="' + titulo.replace(/"/g, '') + '" style="max-width:600px;width:100%"></p><p>Quedo a disposición por cualquier consulta.</p><p>' + CART.FIRMA.replace(/\n/g, '<br>') + '</p>';
  let desde = ''; try { desde = yo === CART.REMITENTE || GmailApp.getAliases().map(a => a.toLowerCase()).indexOf(CART.REMITENTE) >= 0 ? CART.REMITENTE : ''; } catch (e) {}
  const op = { htmlBody: html, name: 'Belén Pellegrini · Higiene y Seguridad Laboral' };
  if (desde) op.from = desde; else op.replyTo = CART.REMITENTE;
  // Borradores anteriores de este cartel (uno o varios, separados por coma): se reemplazan
  String(o.ID_BORRADOR || '').split(',').filter(Boolean).forEach(id => { try { GmailApp.getDraft(id.trim()).deleteDraft(); } catch (e) {} });
  const partes = []; for (let i = 0; i < bcc.length; i += CART.TOPE) partes.push(bcc.slice(i, i + CART.TOPE));
  const ids = partes.map((p, i) => { const a = partes.length > 1 ? asunto + ' (parte ' + (i + 1) + ' de ' + partes.length + ')' : asunto;
    return GmailApp.createDraft(CART.REMITENTE, a, texto, Object.assign({}, op, { bcc: p.join(','), inlineImages: { cartel: img.copyBlob() } })).getId(); });
  o.ID_BORRADOR = ids.join(','); o.ESTADO = 'Borrador listo'; o.LISTA = lista.lista; if (!cartIso_(o.FECHA_ENVIO)) o.FECHA_ENVIO = lunes;
  cartEscribir_(o);
  const aviso = [desde ? '' : 'Gmail no tiene «Enviar como» ' + CART.REMITENTE + ': antes de enviarlo, cambiá el remitente a mano.',
    partes.length > 1 ? 'Son ' + bcc.length + ' correos: quedaron ' + partes.length + ' borradores de hasta ' + CART.TOPE + '. Gmail admite unos 500 destinatarios por día: enviá una parte por día.' : ''].filter(Boolean).join('\n\n');
  return { ok: true, id: o.ID_ARCHIVO, titulo: titulo, lista: lista.lista, cuantos: bcc.length, partes: partes.length, fecha: cartIso_(o.FECHA_ENVIO), gmail: 'https://mail.google.com/mail/u/0/#drafts', aviso: aviso };
}
