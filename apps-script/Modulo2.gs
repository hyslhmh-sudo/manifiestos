/**
 * SISTEMA HyS · MÓDULO 2 · DOCUMENTOS (Fase 5 de la separación en módulos)
 * Arma la carpeta propia del módulo y MUEVE (no copia) lo que es documental. Al mover, los archivos y carpetas conservan
 * su enlace y su ID: la biblioteca, los contratos y los formularios siguen abriendo igual desde el portal y desde
 * «Mi establecimiento».
 *
 *   SISTEMA HyS › MÓDULO 2 · DOCUMENTOS
 *     ├ Biblioteca HyS                      guías, POE, protocolos, PTS y manuales (hoja BASE COMÚN › BIBLIOTECA_HYS)
 *     ├ Contratos y documentación           la carpeta 08 CONTRATOS Y DOCUMENTACIÓN, con sus subcarpetas
 *     ├ Formularios para imprimir           F-AGU, F-PLG y demás formularios
 *     ├ Establecimientos                    una carpeta por establecimiento con sus «Documentos propios»
 *     └ Respaldo
 *
 * Los registros siguen donde están: BIBLIOTECA_HYS y DOCUMENTOS_EST en la BASE COMÚN, y la numeración HYSL en el libro
 * general › REGISTRO_DOCUMENTOS. Solo cambian de lugar las carpetas de Drive.
 * Se puede ejecutar más de una vez: lo que ya se movió no se vuelve a tocar.
 */

const MOD2 = {
  SIS: '16AIJZcmxG9EBM3-D-J4vRtvruHK9DVrA',          // Drive › TRABAJO › SISTEMA HyS
  NOMBRE: 'MÓDULO 2 · DOCUMENTOS',
  SUB: ['Biblioteca HyS', 'Contratos y documentación', 'Formularios para imprimir', 'Establecimientos', 'Respaldo'],
  PROP_EST: 'DOC_EST_CARPETA'                       // Propiedad del script: carpeta «Establecimientos» del módulo
};

// Carpeta «Documentos propios» de un establecimiento dentro del módulo (la crea si hace falta).
// Si el módulo todavía no se armó, devuelve null y «Mi establecimiento» sigue usando la carpeta de siempre.
function docCarpetaEst_(cod) {
  const id = PropertiesService.getScriptProperties().getProperty(MOD2.PROP_EST); if (!id) return null;
  const vieja = audCarpetaEst_(cod); if (!vieja) return null;
  try { return carpeta_(carpeta_(DriveApp.getFolderById(id), vieja.getName()), 'Documentos propios'); } catch (e) { return null; }
}

function moverAModuloDocumentos() {
  const t0 = Date.now(), p = PropertiesService.getScriptProperties();
  const raiz = carpeta_(DriveApp.getFolderById(MOD2.SIS), MOD2.NOMBRE), sub = {};
  ['Establecimientos', 'Respaldo'].forEach(n => sub[n] = carpeta_(raiz, n));
  p.setProperty(MOD2.PROP_EST, sub['Establecimientos'].getId());
  const enCarpeta = (f, c) => { const it = f.getParents(); while (it.hasNext()) if (it.next().getId() === c.getId()) return true; return false; };
  // Pasa el contenido de «origen» a «destino» (para no dejar dos carpetas con el mismo nombre); la vacía va a la papelera
  const volcar = (origen, destino) => {
    const fs = origen.getFiles(); while (fs.hasNext()) fs.next().moveTo(destino);
    const ds = origen.getFolders(); while (ds.hasNext()) { const d = ds.next(), ya = destino.getFoldersByName(d.getName()); if (ya.hasNext()) volcar(d, ya.next()); else d.moveTo(destino); }
    if (!origen.getFiles().hasNext() && !origen.getFolders().hasNext()) origen.setTrashed(true);
  };
  const log = [];

  // 1. Carpetas generales: se mueve la carpeta entera (conserva su ID y su enlace) y se le pone el nombre del módulo.
  const generales = [
    ['Biblioteca HyS', p.getProperty('BIBLIOTECA_CARPETA')],
    ['Contratos y documentación', p.getProperty('CONTRATOS_CARPETA') || MI_CONTRATOS_CARPETA],
    ['Formularios para imprimir', p.getProperty('FORM_CARPETA') || MI_FORM_CARPETA]
  ];
  generales.forEach(([nombre, id]) => {
    if (!id) {   // la biblioteca todavía no tenía carpeta: se crea dentro del módulo y queda registrada para el portal
      if (nombre !== 'Biblioteca HyS') { log.push(nombre + ': no tiene carpeta'); return; }
      const nueva = carpeta_(raiz, nombre); p.setProperty('BIBLIOTECA_CARPETA', nueva.getId()); log.push(nombre + ': creada en el módulo'); return;
    }
    try {
      const f = DriveApp.getFolderById(id);
      if (enCarpeta(f, raiz)) { log.push(nombre + ': ya estaba'); return; }
      const antes = f.getName(); f.moveTo(raiz); if (antes !== nombre) f.setName(nombre);
      log.push(nombre + ': movida' + (antes !== nombre ? ' (antes «' + antes + '»)' : ''));
    } catch (e) { log.push(nombre + ': no se pudo mover (' + e.message + ')'); }
  });

  // 2. «Documentos propios» de cada establecimiento
  const sh = pBC_().getSheetByName('ESTABLECIMIENTOS'), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  const cods = pTabla_(sh, H.length).map(r => limpio_(r.v[0])).filter(Boolean);
  let movidos = 0, sinCarpeta = 0, cortado = false;
  for (let i = 0; i < cods.length; i++) {
    if (Date.now() - t0 > 4.5 * 60 * 1000) { cortado = true; break; }
    const vieja = audCarpetaEst_(cods[i]); if (!vieja) continue;
    const it = vieja.getFoldersByName('Documentos propios'); if (!it.hasNext()) { sinCarpeta++; continue; }
    const destino = carpeta_(carpeta_(sub['Establecimientos'], vieja.getName()), 'Documentos propios');
    while (it.hasNext()) volcar(it.next(), destino);
    movidos++;
  }
  CacheService.getScriptCache().removeAll(['p_resumen', 'p_tablero', 'cfg_inf']);
  Logger.log((cortado ? 'Se cortó por tiempo: volvé a ejecutar para seguir. ' : 'Listo. ') + log.join(' · ') +
    ' · Documentos propios movidos: ' + movidos + ' establecimientos (sin documentos: ' + sinCarpeta + '). Carpeta del módulo: ' + raiz.getUrl());
}

// ------------------------------------------------------------------ Documentos de los establecimientos (portal, clave de HyS)
// Vista de toda la red, carga y corrección desde el portal (misma hoja DOCUMENTOS_EST y misma carpeta que «Mi establecimiento»),
// y avisos de vencimiento para el tablero. El vencimiento es un dato que se carga (FECHA_VENCIMIENTO); si no tiene, no avisa.
const DOCEST_TEMAS = ['Residuos', 'Agua', 'Plagas', 'Seguridad', 'Cocina', 'Otro'];
const DOCEST_TIPOS = ['Manual', 'Guía', 'POE', 'Protocolo', 'PTS', 'Plan', 'Instructivo', 'Registro', 'Otro'];
const DOCEST_AVISO_DIAS = 60;
function docEstEstado_(d, hoy) {
  if (!regVivo_(d)) return 'anulado';
  if (d.ESTADO === 'Reemplazado') return 'reemplazado';
  const v = d.FECHA_VENCIMIENTO; if (!v) return 'sinvenc';
  if (v < hoy) return 'vencido';
  const lim = new Date(hoy + 'T12:00:00'); lim.setDate(lim.getDate() + DOCEST_AVISO_DIAS);
  return v <= Utilities.formatDate(lim, TZ, 'yyyy-MM-dd') ? 'porvencer' : 'vigente';
}
function docEstLista_() {
  const hoy = miHoy_(), E = pEstablecimientos_().filas.map(f => ({ cod: limpio_(f.v[0]), nombre: limpio_(f.v[1]), tipo: limpio_(f.v[3]), area: limpio_(f.v[4]) })).filter(e => e.cod);
  const docs = miLeer_('DOCUMENTOS_EST').map(d => ({ id: d.ID, cod: d.ESTABLECIMIENTO, tema: d.TEMA, tipo: d.TIPO, codigo: d.CODIGO, titulo: d.TITULO, version: d.VERSION, vigencia: d.FECHA_VIGENCIA,
    vence: d.FECHA_VENCIMIENTO || '', url: d.ARCHIVO, cargo: d.CARGO, cargado: d.CARGADO, obs: d.OBSERVACIONES, lugar: d.LUGAR, punto: d.PUNTO_LEGAJO, estado: docEstEstado_(d, hoy) }));
  return { ok: true, legajo: legajoLeer_(), planos: planosLeer_(), nte: legajoNte_(), hoy: hoy, documentos: docs, establecimientos: E, temas: DOCEST_TEMAS, tipos: DOCEST_TIPOS, avisoDias: DOCEST_AVISO_DIAS };
}
// Alta (con archivo) o corrección (ID_EDITAR) de cualquier establecimiento
function docEstGuardar_(x) {
  const cod = limpio_(x.cod), quien = 'Higiene y Seguridad (portal)'; if (!cod || !est_(cod)) return { ok: false, mensaje: 'Elegí el establecimiento.' };
  if (!limpio_(x.TITULO)) return { ok: false, mensaje: 'Falta el nombre completo del documento.' };
  const ep = x.PUNTO_LEGAJO ? '' : docSoloPdf_(x.archivo); if (ep) return { ok: false, mensaje: ep };   // legajo técnico: también fotos de la hoja firmada (hasta 5)
  if (x.FECHA_VIGENCIA && x.FECHA_VENCIMIENTO && x.FECHA_VENCIMIENTO < x.FECHA_VIGENCIA) return { ok: false, mensaje: 'El vencimiento es anterior a la vigencia: revisá las fechas.' };
  if (x.url && !/^https:\/\/(docs|drive)\.google\.com\//.test(x.url)) return { ok: false, mensaje: 'El enlace tiene que ser de Google Drive.' };
  const r = x.ID_EDITAR ? regEditar_(cod, 'DOCUMENTOS_EST', 'ID', x.ID_EDITAR, true, x, quien) : miDocumento_(cod, x, quien);
  CacheService.getScriptCache().remove('p_tablero');
  return r;
}
// Documentos propios: solo PDF (también si el teléfono no informa el tipo: se reconoce por el contenido)
function docSoloPdf_(a) {
  if (!a || !a.base64) return '';
  const b = String(a.base64).replace(/^data:[^,]+,/, '');
  if (!/pdf/i.test(a.tipo || '') && !/^JVBER/.test(b)) return 'Solo se aceptan archivos PDF. Si el documento está en papel, escanealo como PDF.';
  a.tipo = 'application/pdf'; return '';
}
function docEstAnular_(x) {
  const cod = limpio_(x.cod), motivo = limpio_(x.motivo); if (!motivo) return { ok: false, mensaje: 'Escribí el motivo.' };
  if (!regMarcar_('DOCUMENTOS_EST', 'ID', x.id, cod, 'Higiene y Seguridad (portal)', motivo)) return { ok: false, mensaje: 'No encontré ese documento.' };
  CacheService.getScriptCache().remove('p_tablero');
  return { ok: true };
}
// ------------------------------------------------------------------ Legajo técnico (24/12/2026; Belén: «en lugares, intentar armar una estructura para legajo tec»)
// Los documentos van a DOCUMENTOS_EST, con LUGAR y PUNTO_LEGAJO. BASE COMÚN › LEGAJO_TECNICO guarda solo lo que cambia en un lugar:
// si el punto no corresponde (APLICA = No), quién es el responsable y observaciones. Se puede escribir a mano. La lista de puntos está en modulos/legajo.js.
function legajoLeer_() {
  if (!pBC_().getSheetByName('LEGAJO_TECNICO')) return [];   // se crea con el primer cambio
  return miLeer_('LEGAJO_TECNICO').map(f => ({ cod: f.CODIGO, lugar: f.LUGAR, punto: f.PUNTO, aplica: f.APLICA, resp: f.RESPONSABLE, obs: f.OBSERVACIONES }));
}
function legajoGuardar_(x) {
  const cod = limpio_(x.cod), lugar = limpio_(x.lugar), punto = limpio_(x.punto); if (!cod || !est_(cod)) return { ok: false, mensaje: 'Elegí el establecimiento.' };
  if (!/^\d{1,2}[a-d]?$/.test(punto)) return { ok: false, mensaje: 'Falta el punto del legajo.' };
  const o = { CODIGO: cod, LUGAR: lugar, PUNTO: punto, NOMBRE: limpio_(x.nombre), APLICA: /^no$/i.test(limpio_(x.APLICA)) ? 'No' : 'Sí', RESPONSABLE: limpio_(x.RESPONSABLE), OBSERVACIONES: limpio_(x.OBSERVACIONES), ACTUALIZADO: miHoy_() };
  const f = miLeer_('LEGAJO_TECNICO').find(r => r.CODIGO === cod && r.LUGAR === lugar && r.PUNTO === punto);
  if (f) miCambiar_('LEGAJO_TECNICO', f.fila, o); else miAgregar_('LEGAJO_TECNICO', o);
  const log = ['APLICA', 'RESPONSABLE', 'OBSERVACIONES'].filter(k => String(f ? f[k] : '') !== o[k]).map(k => [new Date(), 'LEGAJO_TECNICO', cod, k + ' · ' + (lugar || cod) + ' · punto ' + punto, f ? f[k] : '', o[k], 'Portal HyS']);
  if (log.length) pHistorial_(pBC_(), log);
  return { ok: true };
}
// Planos de la herramienta «Circuitos sobre planos» (26/12/2026; Belén: «debería de alguna manera estar unido a esto»). Solo lee: la planilla la escribe la
// herramienta. Cada renglón de «capas» es un archivo de trabajo (mapa de riesgos, evacuación, extintores…) y «plano» dice de qué edificio y planta es.
// x = cuántos puntos y rutas tiene cargados (0 = todavía vacío); f = el último cambio. Si no se puede leer, el legajo sigue como si no hubiera planos.
const PLANOS_LIBRO = '1_GPvgh0zfiZsCkv-ds5n8N0ZGV_t788fa6HYb36TVKw', PLANOS_PISOS = { ss: 'Subsuelo', pb: 'Planta baja', pa: 'Planta alta', p1: '1.er piso', p2: '2.º piso', te: 'Terraza', az: 'Azotea' };
function planosLeer_() {
  const c = CacheService.getScriptCache(), k = c.get('planos_legajo'); if (k) return JSON.parse(k);
  try {
    const ss = SpreadsheetApp.openById(PLANOS_LIBRO), leer = (h, col, n) => { const s = ss.getSheetByName(h), u = s ? s.getLastRow() : 0; return u < 2 ? [] : s.getRange(2, col, u - 1, n).getValues(); }, x = {}, u = {}, dia = v => v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : '';
    ['marcas', 'circuitos'].forEach(h => leer(h, 5, 2).forEach(f => { if (f[0]) { x[f[0]] = (x[f[0]] || 0) + 1; const d = dia(f[1]); if (d > (u[f[0]] || '')) u[f[0]] = d; } }));
    const L = leer('capas', 1, 6).map(f => { const m = /^f[hp]-(hmh|hzt|hsst)-(\w+)$/.exec(String(f[1])); return m && { id: String(f[0]), cod: m[1].toUpperCase(), lugar: '', piso: PLANOS_PISOS[m[2]] || 's/d', tema: limpio_(f[2]), n: limpio_(f[3]), f: [dia(f[5]), u[f[0]] || ''].sort().pop(), x: x[f[0]] || 0 }; }).filter(Boolean);
    try { c.put('planos_legajo', JSON.stringify(L), 600); } catch (e) {}
    return L;
  } catch (e) { return []; }
}
// Última NTE generada por el sistema para cada hospital (la guarda Riesgos.gs › nteGenerar_)
function legajoNte_() {
  const o = {}; try { const p = PropertiesService.getScriptProperties(); ['HMH', 'HZT', 'HSST'].forEach(c => { const u = JSON.parse(p.getProperty('NTE_' + docCodEst_(nteGrupo_(c).duenio)) || 'null'); if (u) o[c] = { fecha: u.fecha, codigo: u.codigo, url: u.url }; }); } catch (e) {}
  return o;
}
// «Armar legajo» (24/12/2026; Belén: «un botón que diga armar legajo para que junte toda la info y la arme en un doc editable e imprimible», con cada
// informe inserto en su anexo). El portal junta los datos y pide, en orden: legajoCrear_ (tapa e índice), legajoAnexar_ (un tramo por vez, así no se
// corta por tiempo) y legajoCerrar_ (lo anota en DOCUMENTOS_EST con PUNTO_LEGAJO = L). Un PDF no se puede insertar en un documento de Google: el portal
// lo convierte en imágenes, página por página (legajoArchivo_ le pasa el archivo). Cada armado es un documento nuevo; el anterior no se toca.
const LEGAJO_CARPETA = 'Legajo técnico', LEGAJO_MAX = 25 * 1024 * 1024;
function legajoDir_(cod) { const d = docCarpetaEst_(cod) || audCarpetaEst_(cod); if (!d) throw new Error('El establecimiento no tiene carpeta en ESTABLECIMIENTOS › CARPETA.'); return carpeta_(d, LEGAJO_CARPETA); }
function legajoDoc_(id) {   // solo se escribe en documentos que están en una carpeta «Legajo técnico»
  const p = DriveApp.getFileById(String(id || '')).getParents(); if (!p.hasNext() || p.next().getName() !== LEGAJO_CARPETA) throw new Error('Ese documento no es un legajo armado por el sistema.');
  return DocumentApp.openById(id);
}
function legajoTabla_(b, filas, anchos) {   // rápida: da formato a la tabla entera y no celda por celda (los listados pueden tener cientos de renglones)
  if (!filas || !filas.length) return;
  const t = b.appendTable(filas.map(f => f.map(c => String(c == null || c === '' ? ' ' : c)))), A = DocumentApp.Attribute, a = {}, h = {};
  a[A.FONT_FAMILY] = INF2.FUENTE; a[A.FONT_SIZE] = 8.5; a[A.FOREGROUND_COLOR] = INF2.TEXTO; a[A.BOLD] = false; h[A.FOREGROUND_COLOR] = '#FFFFFF'; h[A.BOLD] = true;
  t.editAsText().setAttributes(a); t.setBorderColor(INF2.GRIS).setBorderWidth(0.5);
  const r = t.getRow(0); r.editAsText().setAttributes(h); for (let j = 0; j < r.getNumCells(); j++) { r.getCell(j).setBackgroundColor(INF2.AZUL); if (anchos && anchos[j]) t.setColumnWidth(j, anchos[j]); }
  infEst_(b.appendParagraph(''), 6, INF2.TEXTO, false);
}
function legajoBloques_(b, L) {
  (L || []).forEach(o => {
    if (o.t === 'anexo') { b.appendPageBreak(); infEst_(b.appendParagraph(o.x).setHeading(DocumentApp.ParagraphHeading.HEADING1), 16, INF2.AZUL, true).setSpacingAfter(4); }
    else if (o.t === 'h') infEst_(b.appendParagraph(o.x).setHeading(DocumentApp.ParagraphHeading.HEADING2), 11.5, INF2.AZUL, true).setSpacingBefore(8).setSpacingAfter(4);
    else if (o.t === 'p') infEst_(b.appendParagraph(o.x).setHeading(DocumentApp.ParagraphHeading.NORMAL), 10, INF2.TEXTO, false).setSpacingAfter(4);
    else if (o.t === 'link') infEst_(b.appendParagraph(o.x), 10, INF2.TEXTO, false).editAsText().setLinkUrl(o.u);
    else if (o.t === 'tabla') legajoTabla_(b, o.f, o.a);
    else if (o.t === 'img') { const im = b.appendImage(Utilities.newBlob(Utilities.base64Decode(String(o.b).replace(/^data:[^,]+,/, '')), 'image/jpeg', 'pagina.jpg')), w = im.getWidth(), al = im.getHeight(), k = Math.min(632 / w, 840 / al);   // en píxeles: el ancho útil de la hoja (476 puntos) son 634
      im.setWidth(Math.round(w * k)).setHeight(Math.round(al * k)); }
  });
}
function legajoCrear_(x) {
  const cod = limpio_(x.cod); if (!est_(cod)) return { ok: false, mensaje: 'Elegí el establecimiento.' };
  const doc = DocumentApp.create(limpio_(x.titulo) + ' · ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH.mm')); DriveApp.getFileById(doc.getId()).moveTo(legajoDir_(cod));
  const b = doc.getBody(); b.setPageWidth(595.3).setPageHeight(841.9).setMarginTop(56).setMarginBottom(56).setMarginLeft(62).setMarginRight(57);
  infEst_(b.getChild(0).asParagraph(), 6, INF2.TEXTO, false);
  infEst_(b.appendParagraph('Legajo técnico de higiene y seguridad').setHeading(DocumentApp.ParagraphHeading.TITLE), 22, INF2.AZUL, true).setSpacingAfter(4);
  (x.datos || []).forEach(s => infEst_(b.appendParagraph(s), 10.5, INF2.TEXTO, false).setSpacingAfter(2));
  legajoBloques_(b, x.bloques);
  const pie = doc.addFooter(); infEst_(pie.appendParagraph(limpio_(x.pie)), 7.5, INF2.PATA, false);
  try { const im = pie.appendParagraph('').appendInlineImage(UrlFetchApp.fetch('https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png').getBlob()), k = 30 / im.getHeight(); im.setWidth(Math.round(im.getWidth() * k)).setHeight(30); } catch (e) {}
  doc.saveAndClose(); return { ok: true, doc: doc.getId(), url: doc.getUrl() };
}
function legajoAnexar_(x) { const d = legajoDoc_(x.doc); legajoBloques_(d.getBody(), x.bloques); d.saveAndClose(); return { ok: true }; }
function legajoCerrar_(x) {
  const d = legajoDoc_(x.doc);
  return miDocumento_(limpio_(x.cod), { TEMA: 'Seguridad', TIPO: 'Otro', TITULO: limpio_(x.titulo), VERSION: '0', FECHA_VIGENCIA: miHoy_(), url: d.getUrl(), LUGAR: limpio_(x.lugar), PUNTO_LEGAJO: 'L', OBSERVACIONES: limpio_(x.obs) }, 'Higiene y Seguridad (portal)');
}
// Archivo de Drive para insertar: PDF, fotos (o la carpeta con las fotos) y documentos de Google, que salen como PDF
function legajoArchivo_(x) {
  const u = String(x.url || ''), id = (/[-\w]{25,}/.exec(u) || [])[0]; if (!id) return { ok: false, mensaje: 'El enlace no es de Drive.' };
  const uno = f => { let m = f.getMimeType(), b; if (/^application\/vnd\.google-apps\.(document|spreadsheet|presentation)$/.test(m)) { b = f.getAs('application/pdf'); m = 'application/pdf'; } else if (m !== 'application/pdf' && !/^image\/(jpeg|png|webp|gif)$/.test(m)) return { n: f.getName(), m: 'otro' }; else { if (f.getSize() > LEGAJO_MAX) return { n: f.getName(), m: 'grande' }; b = f.getBlob(); }
    const by = b.getBytes(); return by.length > LEGAJO_MAX ? { n: f.getName(), m: 'grande' } : { n: f.getName(), m: m, b: Utilities.base64Encode(by) }; };
  try {
    if (/\/folders\//.test(u)) { const it = DriveApp.getFolderById(id).getFiles(), L = []; while (it.hasNext() && L.length < 10) L.push(it.next()); return { ok: true, archivos: L.sort((a, b) => a.getName().localeCompare(b.getName(), 'es')).map(uno) }; }
    return { ok: true, archivos: [uno(DriveApp.getFileById(id))] };
  } catch (e) { return { ok: false, mensaje: 'No se pudo abrir el archivo.' }; }
}
// Para el tablero general: cantidades y documentos vencidos o por vencer
function docEstResumen_() {
  const hoy = miHoy_(), D = miLeer_('DOCUMENTOS_EST').map(d => Object.assign(d, { est: docEstEstado_(d, hoy) })).filter(d => /vigente|sinvenc|porvencer|vencido/.test(d.est));
  return { total: D.length, establecimientos: Array.from(new Set(D.map(d => d.ESTABLECIMIENTO))).length,
    avisos: D.filter(d => d.est === 'vencido' || d.est === 'porvencer').map(d => ({ cod: d.ESTABLECIMIENTO, id: d.ID, codigo: d.CODIGO, titulo: d.TITULO, vence: d.FECHA_VENCIMIENTO, estado: d.est }))
      .sort((a, b) => String(a.vence).localeCompare(String(b.vence))) };
}
function docEstPortal_(accion, x) {
  switch (accion) {
    case 'p_docest_lista': return docEstLista_();
    case 'p_docest_guardar': return conLock_(() => docEstGuardar_(x));
    case 'p_docest_legajo': return conLock_(() => legajoGuardar_(x));
    case 'p_docest_crear': return legajoCrear_(x);
    case 'p_docest_anexar': return legajoAnexar_(x);
    case 'p_docest_archivo': return legajoArchivo_(x);
    case 'p_docest_cerrar': return conLock_(() => legajoCerrar_(x));
    case 'p_docest_anular': return conLock_(() => docEstAnular_(x));
  }
  return { ok: false, error: 'Acción desconocida.' };
}
