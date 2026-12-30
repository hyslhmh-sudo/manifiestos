/**
 * SISTEMA HyS · LIBROS Y CARPETAS POR MÓDULO (30/11/2026, pedido de Belén)
 * 1) BASE COMÚN › LIBROS: cada planilla y cada carpeta de Drive del sistema, con su módulo. La lee el portal
 *    (pantalla «Libros y carpetas», p_lib_lista). Se corrige a mano: MODULO, NOMBRE, QUE_SE_HACE_ACA y MARCAR.
 *    MARCAR: «Sí» (color y bloqueo), «Solo color» (pinta lo que hay que completar, sin bloquear) o «No».
 * 2) Marcado de cada planilla (marcarLibros):
 *    - lo que hay que completar: celdas vacías de las filas ya empezadas, en amarillo claro (formato condicional:
 *      cuando se completan, el color se va solo);
 *    - lo que escribe el sistema (títulos y encabezados, columnas con fórmulas y hojas de resumen): protegido,
 *      solo Belén (dueña de los libros) puede editarlo. Las aplicaciones del sistema corren a nombre de Belén y siguen escribiendo.
 *    BASE COMÚN › LIBROS_HOJAS dice cómo se trata cada hoja: TIPO «Carga», «Sistema» o «Sin marcar», y si hace falta,
 *    COLUMNAS_A_COMPLETAR (encabezados separados por coma; vacío = todas las que no tienen fórmula).
 *    Se puede volver a correr cuando se quiera: primero saca lo que puso antes (protecciones «HyS ·» y el formato amarillo).
 * No envía correos.
 */

// 30/11/2026 (Belén: «ok, hacer»): las hojas que llena el sistema o una aplicación pasan a «Sistema» (sin amarillo; protegidas enteras,
// salvo en los libros «Solo color») y se vuelve a marcar todo. Se puede volver a correr: solo cambia las hojas de LIB_SISTEMA_HOJAS que digan «Carga».
function ajustarHojasSistema() { soloInterno_(arguments);
  const hs = pBC_().getSheetByName(LIB.HOJAS); if (!hs) return 'Falta LIBROS_HOJAS: correr instalarLibros.';
  const jT = LIB.HH.indexOf('TIPO'), jN = LIB.HH.indexOf('NOTA'), L = libLeer_(hs, LIB.HH), cambios = [];
  L.forEach(o => {
    if (!/^carga$/i.test(String(o.TIPO).trim()) || !libEsSistema_(o.LIBRO_ID, o.HOJA)) return;
    hs.getRange(o.fila, jT + 1).setValue('Sistema');
    hs.getRange(o.fila, jN + 1).setValue('La llena el sistema o una aplicación (30/11/2026); se puede cambiar.');
    cambios.push(o.LIBRO + ' › ' + o.HOJA);
  });
  const t = 'Pasadas a «Sistema»: ' + cambios.length + (cambios.length ? ' (' + cambios.join(', ') + ')' : '') + ' · ' + marcarLibros_();
  Logger.log(t); return t;
}
// Hojas que llena el sistema o una aplicación, por libro (además de LIB_HOJA_SISTEMA, que mira solo el nombre)
const LIB_SISTEMA_HOJAS = {
  '1ydG2somMrg5T2iv8G6DVH9HJawl32VVeMJz_eURrQJ4': /^(BANDEJA|BANDEJA_DESCARTADOS|ERRORES_SISTEMA|ALERTAS|MANIFIESTOS|ESCANEADOS|ANULADOS|REMISION_OBS|CRUCE_PERSONAL|CONTROL RETIROS|CONSUMO VS CUPO|AVANCE|MAPA|REGISTRO_DOCUMENTOS)$/i,   // libro general (residuos)
  '1rjKzrfo3KGTyKgyaCEKV0B15ZSi8b1j0zIAY8wAgYwQ': /^(GES_HALLAZGOS|HISTORIAL|PAPELERA)$/i,   // BASE COMÚN
  '1Cg8884XTihxQYRc7CE1JPqngTquMpNr5uqQPot4uhGI': /^(INSCRIPCIONES|REGISTROS|CERTIFICADOS|CORREOS)$/i   // CAPACITACIONES (solo color)
};
function libEsSistema_(id, hoja) { const r = LIB_SISTEMA_HOJAS[String(id).trim()]; return LIB_HOJA_SISTEMA.test(String(hoja)) || !!(r && r.test(String(hoja).trim())); }

// Una sola vez desde el editor (y cada vez que se sume un libro o una carpeta): arma el inventario y marca las planillas
function instalarLibros() { soloInterno_(arguments);
  const t1 = armarLibros_();
  const t2 = marcarLibros_();
  Logger.log(t1 + ' · ' + t2); return t1 + ' · ' + t2;
}

const LIB = {
  HOJA: 'LIBROS', H: ['MODULO', 'TIPO', 'NOMBRE', 'QUE_SE_HACE_ACA', 'ID', 'URL', 'MARCAR', 'ACTUALIZADO'],
  HOJAS: 'LIBROS_HOJAS', HH: ['LIBRO_ID', 'LIBRO', 'HOJA', 'TIPO', 'COLUMNAS_A_COMPLETAR', 'NOTA', 'MARCADO'],
  COLOR: '#FFF4C2',
  SISTEMA_HYS: '16AIJZcmxG9EBM3-D-J4vRtvruHK9DVrA',   // carpeta SISTEMA HyS (Drive de Belén)
  MODULOS: ['1 · Residuos', '2 · Agua', '3 · Plagas', '4 · Cocinas', '5 · Radiaciones', '6 · Infraestructura', '7 · Incendio', '8 · Personal y RAR', '9 · Capacitaciones', '10 · Documentos', '11 · Plan de acción', '12 · Ergonomía', 'Núcleo del sistema'],
  TANDA_MS: 200000
};
// Módulo según el nombre del libro o la carpeta (el orden importa)
const LIB_REGLAS = [
  ['12 · Ergonomía', /ergon/i], ['9 · Capacitaciones', /capacit/i], ['5 · Radiaciones', /radia|dosim/i], ['4 · Cocinas', /cocin/i],
  ['7 · Incendio', /incend|extint/i], ['3 · Plagas', /plaga|mipyv|\bmip\b/i], ['2 · Agua', /agua/i],
  ['8 · Personal y RAR', /trabajador|personal|siniest|\brar\b/i], ['6 · Infraestructura', /infraestr|edific|rgrl|m[oó]dulo 8|servicios/i],
  ['10 · Documentos', /document|bibliot|nota/i], ['11 · Plan de acción', /gesti[oó]n|plan de acci/i],
  ['1 · Residuos', /residu|manifiest|desv[ií]o|hospital|zonal|subzonal|humphreys|^(hzt|hmh|hsst)\b/i],
  ['Núcleo del sistema', /base com[uú]n|clave|general/i]
];
// Libros de las aplicaciones que tienen su propio código (MIPyV, Desvíos, Capacitaciones): solo color, sin bloqueo
const LIB_EXTRA = [
  ['1JFNEftNEbLDw0hWRRw1H_Dy7IcJ8RuC8Dpuv9HWeebk', '3 · Plagas', 'Planilla de la app MIP (MIPyV)', 'Solo color'],
  ['14bK84HUpTXXGcBBQ737SUScFWHOykUh9V50VTpiVCXw', '1 · Residuos', 'Desvíos del recorrido de residuos (HMH)', 'Solo color'],
  ['1Cg8884XTihxQYRc7CE1JPqngTquMpNr5uqQPot4uhGI', '9 · Capacitaciones', 'CAPACITACIONES · Sistema HyS', 'Solo color']
];
// Hojas que escribe el sistema (se protegen enteras)
const LIB_HOJA_SISTEMA = /^(_|inicio$|tablero|resumen|indicadores|historial|cumplimiento|matriz|tc_historial|tiempos|papelera|informe|diag_|reporte|avisos|log$|calculo|c[aá]lculo|estad[ií]stic|ayuda$|leeme$|din[aá]micas$|empez[aá] ac[aá]$)|\(para leer\)/i;   // 30/11/2026: + AYUDA, LEEME, Dinamicas, «(para leer)» y EMPEZÁ ACÁ (MIP)

function libModulo_(nombre) { const n = String(nombre || ''); for (const r of LIB_REGLAS) if (r[1].test(n)) return r[0]; return 'Núcleo del sistema'; }
function libHoja_(nombre, H, titulo, desc) {
  const bc = pBC_(); let sh = bc.getSheetByName(nombre);
  if (!sh) { sh = bc.insertSheet(nombre); encabezar_(sh, titulo, desc, H); }
  return sh;
}
function libLeer_(sh, H) {
  const n = sh.getLastRow() - 5; if (n < 1) return [];
  return sh.getRange(6, 1, n, H.length).getValues().map((r, i) => { const o = { fila: 6 + i }; H.forEach((h, j) => o[h] = r[j]); return o; }).filter(o => String(o[H[0]] || o[H[2]] || '').trim());
}

// Inventario: libros del sistema (los mismos que «Datos · editar todo») + los de las apps + carpetas de SISTEMA HyS.
// Lo que ya está en la hoja no se pisa (se respetan los cambios a mano); solo se suman los nuevos.
function armarLibros() { soloInterno_(arguments); return armarLibros_.apply(null, arguments); }
function armarLibros_() {
  return conLock_(() => {
    const sh = libHoja_(LIB.HOJA, LIB.H, 'Libros y carpetas de cada módulo',
      'Lo lee el portal (Más › Libros y carpetas, y en cada módulo). Se puede corregir a mano: MODULO, NOMBRE, QUE_SE_HACE_ACA y MARCAR («Sí», «Solo color» o «No»). Lo arma instalarLibros (Libros.gs).');
    const L = libLeer_(sh, LIB.H), ya = {}; L.forEach(o => ya[String(o.ID).trim()] = 1);
    const hoy = fISO_(new Date()), nuevas = [];
    const add = (mod, tipo, nombre, que, id, url, marcar) => { id = String(id || '').trim(); if (!id || ya[id]) return; ya[id] = 1;
      nuevas.push({ MODULO: mod, TIPO: tipo, NOMBRE: nombre, QUE_SE_HACE_ACA: que, ID: id, URL: url, MARCAR: marcar, ACTUALIZADO: hoy }); };
    const QUE_L = 'Planilla del módulo. Lo amarillo es lo que falta completar; lo que escribe el sistema está protegido.';
    const QUE_C = 'Carpeta del módulo: subí acá contratos, notas, protocolos, certificados y otros documentos.';
    // 1) Libros de las apps con su propio código
    LIB_EXTRA.forEach(x => { try { const f = DriveApp.getFileById(x[0]); add(x[1], 'Libro', x[2], QUE_L, x[0], f.getUrl(), x[3]); } catch (e) {} });
    // 2) Libros del sistema
    try { (datLibros_(true).libros || []).forEach(b => {
      const claves = /clave/i.test(b.nombre || '') || b.id === CFG.CLAVES;
      add(libModulo_(b.nombre), 'Libro', b.nombre, claves ? 'Claves de acceso: solo Belén.' : QUE_L, b.id, b.url, claves ? 'No' : 'Sí'); }); } catch (e) {}
    // 3) Carpetas de SISTEMA HyS (y una por módulo si falta, para poder subir documentos)
    const conCarpeta = {};
    try { const it = DriveApp.getFolderById(LIB.SISTEMA_HYS).getFolders();
      while (it.hasNext()) { const f = it.next(), n = f.getName(); if (!/m[oó]dulo/i.test(n) || f.isTrashed()) continue;
        const m = libModulo_(n.replace(/^m[oó]dulo\s*\d+\s*·?\s*/i, '')); conCarpeta[m] = 1; add(m, 'Carpeta', n, QUE_C, f.getId(), f.getUrl(), ''); } } catch (e) {}
    L.filter(o => o.TIPO === 'Carpeta').forEach(o => conCarpeta[o.MODULO] = 1);
    try { const raiz = DriveApp.getFolderById(LIB.SISTEMA_HYS);
      LIB.MODULOS.filter(m => m !== 'Núcleo del sistema' && m !== '12 · Ergonomía' && !conCarpeta[m]).forEach(m => {
        const n = 'EJE ' + m.toUpperCase() + ' · DOCUMENTOS', f = raiz.createFolder(n); add(m, 'Carpeta', n, QUE_C, f.getId(), f.getUrl(), ''); }); } catch (e) {}
    if (nuevas.length) gesAgregar_(sh, LIB.H, nuevas);
    const t = 'Libros y carpetas: ' + (L.length + nuevas.length) + ' en total (' + nuevas.length + ' nuevos).'; Logger.log(t); return t;
  });
}

// Marca las planillas por tandas (como el precalentado: si no termina en 4 minutos, sigue sola al minuto)
function marcarLibros() { soloInterno_(arguments); return marcarLibros_.apply(null, arguments); }
function marcarLibros_() { return libMarcar_('0|0'); }
function marcarLibrosSigue() { soloInterno_(arguments);
  libBorrarSigue_();
  return libMarcar_(PropertiesService.getScriptProperties().getProperty('LIB_SIGUE') || '0|0');
}
function libBorrarSigue_() { ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'marcarLibrosSigue').forEach(t => ScriptApp.deleteTrigger(t)); }
function libSeguir_(min) { libBorrarSigue_(); ScriptApp.newTrigger('marcarLibrosSigue').timeBased().after(min * 60 * 1000).create(); }
// Marca de a tandas: mira el reloj después de cada hoja (BASE COMÚN sola tiene unas 50) y guarda por dónde va (LIB_SIGUE = «libro|hoja»).
// Red de seguridad (30/11/2026): al empezar deja programada la continuación a los 7 minutos; si Google corta la ejecución a los 6, sigue sola desde la última hoja hecha.
function libMarcar_(desde) {
  const t0 = Date.now(), P = PropertiesService.getScriptProperties();
  const sh = pBC_().getSheetByName(LIB.HOJA); if (!sh) return 'Falta armarLibros.';
  libSeguir_(7);
  const libros = libLeer_(sh, LIB.H).filter(o => o.TIPO === 'Libro' && !/^no$/i.test(String(o.MARCAR).trim()) && String(o.ID).trim());
  const hs = libHoja_(LIB.HOJAS, LIB.HH, 'Cómo se marca cada hoja de cada libro',
    'TIPO: «Carga» (se pinta lo que falta completar y se protegen encabezados y columnas con fórmulas), «Sistema» (la escribe el sistema: se protege entera) o «Sin marcar». COLUMNAS_A_COMPLETAR: encabezados separados por coma; vacío = todas las columnas sin fórmula. Después de cambiar algo, correr marcarLibros (Libros.gs).');
  const HL = libLeer_(hs, LIB.HH), porClave = {}; HL.forEach(o => porClave[o.LIBRO_ID + '|' + o.HOJA] = o);
  const pos = String(desde || '0|0').split('|').map(n => Math.max(0, Number(n) || 0));
  const hechos = []; let i = pos[0], j0 = pos[1] || 0, corte = '';
  for (; i < libros.length && !corte; i++, j0 = 0) {
    const b = libros[i], soloColor = /color/i.test(String(b.MARCAR));
    try {
      const ss = SpreadsheetApp.openById(String(b.ID).trim()), hojas = ss.getSheets(); let n = 0;
      for (let j = j0; j < hojas.length; j++) {
        if (Date.now() - t0 > LIB.TANDA_MS) { corte = i + '|' + j; break; }
        const s = hojas[j], k = ss.getId() + '|' + s.getName(); let cfg = porClave[k], nueva = false;
        if (!cfg) { cfg = { LIBRO_ID: ss.getId(), LIBRO: ss.getName(), HOJA: s.getName(), TIPO: libEsSistema_(ss.getId(), s.getName()) ? 'Sistema' : 'Carga', COLUMNAS_A_COMPLETAR: '', NOTA: 'Propuesto por el sistema; se puede cambiar.', MARCADO: '' }; porClave[k] = cfg; nueva = true; }
        let r = ''; try { r = libMarcarHoja_(s, cfg, soloColor); } catch (e) { r = 'error: ' + e.message; }
        if (r) n++;
        cfg.MARCADO = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') + (r ? ' · ' + r : '');
        if (nueva) gesAgregar_(hs, LIB.HH, [cfg]);
        P.setProperty('LIB_SIGUE', i + '|' + (j + 1));
      }
      hechos.push(ss.getName() + ' (' + n + ' hojas' + (corte ? ', sigue' : '') + ')');
    } catch (e) { hechos.push(b.NOMBRE + ': ' + e.message); }
    if (!corte) P.setProperty('LIB_SIGUE', (i + 1) + '|0');
  }
  if (corte) i = Number(corte.split('|')[0]);
  // MARCADO de las hojas que ya estaban en LIBROS_HOJAS, de una sola vez
  try {
    const jM = LIB.HH.indexOf('MARCADO'), L = libLeer_(hs, LIB.HH);
    if (L.length) {
      const f0 = L[0].fila, col = hs.getRange(f0, jM + 1, L[L.length - 1].fila - f0 + 1, 1), vals = col.getValues(); let cambio = false;
      L.forEach(o => { const c = porClave[o.LIBRO_ID + '|' + o.HOJA]; if (c && c.MARCADO && c.MARCADO !== o.MARCADO) { vals[o.fila - f0][0] = c.MARCADO; cambio = true; } });
      if (cambio) col.setValues(vals);
    }
  } catch (e) {}
  libBorrarSigue_();
  if (corte) { P.setProperty('LIB_SIGUE', corte); libSeguir_(1); hechos.push('sigue en 1 minuto desde el libro ' + (i + 1) + ' de ' + libros.length); }
  else { P.deleteProperty('LIB_SIGUE'); hechos.push('terminado: ' + libros.length + ' libros'); }
  const t = 'Marcado: ' + hechos.join(' · '); Logger.log(t); return t;
}

// Una hoja: saca lo que puso antes y vuelve a marcar. Devuelve un resumen corto o '' si no hizo nada.
function libMarcarHoja_(s, cfg, soloColor) {
  // 1) Sacar lo anterior
  s.getProtections(SpreadsheetApp.ProtectionType.RANGE).concat(s.getProtections(SpreadsheetApp.ProtectionType.SHEET))
    .forEach(p => { if (/^HyS ·/.test(p.getDescription() || '')) p.remove(); });
  const reglas = s.getConditionalFormatRules(), quedan = reglas.filter(r => { const c = r.getBooleanCondition(); return !(c && String(c.getBackground() || '').toUpperCase() === LIB.COLOR); });
  if (quedan.length !== reglas.length) s.setConditionalFormatRules(quedan);
  const tipo = String(cfg.TIPO || '').trim();
  if (/sin marcar/i.test(tipo)) return '';
  const soloDueno = p => { try { p.removeEditors(p.getEditors()); if (p.canDomainEdit()) p.setDomainEdit(false); } catch (e) {} return p; };
  // 2) Hoja del sistema: entera protegida
  if (/sistema/i.test(tipo)) { if (soloColor) return 'sistema (solo color: sin cambios)'; soloDueno(s.protect().setDescription('HyS · hoja que escribe el sistema')); return 'hoja del sistema protegida'; }
  // 3) Hoja de carga
  const nf = s.getLastRow(), nc = s.getLastColumn(); if (nf < 1 || nc < 1) return '';
  const v = s.getRange(1, 1, Math.min(12, nf), nc).getValues(), enc = (typeof datEncabezado_ === 'function') ? datEncabezado_(v) : 1;
  const H = (v[enc - 1] || []).map(x => String(x).trim()); if (!H.some(Boolean)) return '';
  const nd = Math.max(0, nf - enc), conFormula = new Array(nc).fill(false);
  if (nd) s.getRange(enc + 1, 1, Math.min(nd, 200), nc).getFormulas().forEach(r => r.forEach((f, j) => { if (f) conFormula[j] = true; }));
  const pedidas = String(cfg.COLUMNAS_A_COMPLETAR || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
  const completar = H.map((h, j) => !!h && !conFormula[j] && (!pedidas.length || pedidas.indexOf(h.toUpperCase()) >= 0));
  // Grupos de columnas seguidas
  const grupos = (marca) => { const g = []; let ini = -1; for (let j = 0; j <= marca.length; j++) { const x = j < marca.length && marca[j]; if (x && ini < 0) ini = j; if (!x && ini >= 0) { g.push([ini, j - 1]); ini = -1; } } return g; };
  const filasMax = s.getMaxRows(), desde = enc + 1, alto = Math.max(1, filasMax - enc), col = j => { let c = '', n = j + 1; while (n) { const m = (n - 1) % 26; c = String.fromCharCode(65 + m) + c; n = Math.floor((n - 1) / 26); } return c; };
  const nuevas = [];
  // Amarillo: celda vacía en una fila ya empezada (alguna celda de la fila tiene algo)
  // «Fila empezada» = alguna de las columnas para completar tiene algo (las columnas con fórmula no cuentan, porque pueden venir llenas de antemano)
  const GC = grupos(completar), empezada = GC.map(g => 'COUNTA($' + col(g[0]) + desde + ':$' + col(g[1]) + desde + ')').join('+');
  GC.forEach(g => {
    const rango = s.getRange(desde, g[0] + 1, alto, g[1] - g[0] + 1);
    nuevas.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND(' + empezada + '>0,ISBLANK(' + col(g[0]) + desde + '))').setBackground(LIB.COLOR).setRanges([rango]).build());
  });
  if (nuevas.length) s.setConditionalFormatRules(s.getConditionalFormatRules().concat(nuevas));
  if (soloColor) return nuevas.length + ' grupo(s) en amarillo';
  // Protecciones: encabezado y columnas con fórmulas
  soloDueno(s.getRange(1, 1, enc, s.getMaxColumns()).protect().setDescription('HyS · título y encabezados'));
  let np = 1; grupos(conFormula).forEach(g => { soloDueno(s.getRange(desde, g[0] + 1, alto, g[1] - g[0] + 1).protect().setDescription('HyS · columnas que calcula el sistema')); np++; });
  return nuevas.length + ' grupo(s) en amarillo · ' + np + ' protección(es)';
}

// Portal · pantalla «Libros y carpetas»
function libPortal_(accion, x) {
  if (accion !== 'p_lib_lista') return { ok: false, error: 'Acción desconocida.' };
  const sh = pBC_().getSheetByName(LIB.HOJA); if (!sh) return { ok: true, items: [], falta: true };
  return { ok: true, items: libLeer_(sh, LIB.H).filter(o => String(o.MODULO || '').indexOf('12 ·') !== 0).map(o => ({ modulo: String(o.MODULO || 'Núcleo del sistema'), tipo: String(o.TIPO || ''), nombre: String(o.NOMBRE || ''), que: String(o.QUE_SE_HACE_ACA || ''), url: String(o.URL || ''), marcar: String(o.MARCAR || '') })),
    hoja: pBC_().getUrl() + '#gid=' + sh.getSheetId() };
}
