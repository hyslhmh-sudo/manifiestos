/**
 * SISTEMA HyS · NÚCLEO › CÓDIGO ÚNICO DE CADA SITIO (fase 1 de la reorganización · 30/11/2026, ok de Belén)
 *
 * Problema: los sitios (edificio, dispositivos y CAPS de cada establecimiento) se identificaban solo por su nombre, y el mismo
 * lugar está escrito de distintas maneras según el libro («Amaya», «CAPS Amaya», «Centro de Salud Ramón Carrillo»…).
 * Solución, en tres pasos:
 *   1) sitInstalarCodigos(): agrega a BASE COMÚN › SITIOS las columnas ID_SITIO (código único, por ejemplo HZT-AMAYA) y
 *      OTROS_NOMBRES (todas las formas en que aparece ese sitio, separadas por « | »). No cambia ninguna columna existente
 *      (los módulos leen SITIOS por posición: las columnas nuevas van al final).
 *   2) sitRelevarNombres(): recorre los libros (manifiestos, extintores, tanques y canillas, MIP, relevamiento de CAPS,
 *      radiaciones) y deja en BASE COMÚN › SITIOS_NOMBRES cada nombre usado, cuántas veces, dónde, a qué sitio corresponde
 *      y qué hacer (DECISION). No cambia nada en los libros.
 *   3) sitAplicarNombres(): en las filas de SITIOS_NOMBRES con DECISION «Cambiar al nombre del sistema», reemplaza ese
 *      nombre por el de SITIOS en el libro y la hoja indicados. Cada cambio queda en BASE COMÚN › HISTORIAL.
 * Para el código: sitResolver_(est, texto) devuelve { id, sitio } aunque el nombre esté escrito distinto.
 * Todo se puede revisar y corregir a mano en BASE COMÚN (SITIOS y SITIOS_NOMBRES).
 */
const SIT = {
  COL_ID: 'ID_SITIO', COL_OTROS: 'OTROS_NOMBRES', HOJA_N: 'SITIOS_NOMBRES',
  H_N: ['ESTABLECIMIENTO', 'NOMBRE_USADO', 'DONDE', 'VECES', 'ID_SITIO', 'SITIO_DEL_SISTEMA', 'ESTADO', 'DECISION', 'APLICADO'],
  DECISIONES: ['Cambiar al nombre del sistema', 'Dejar así', 'Es un sitio nuevo (agregar a SITIOS)'],
  MIP: '1JFNEftNebLDw0hWRRw1H_Dy7IcJ8RuC8Dpuv9HWeebk'
};
const sitSlug_ = s => sinTildes_(s).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').trim();

// ------------------------------------------------------------------ Lectura de SITIOS (con las columnas nuevas)
function sitTabla_() {
  const sh = pBC_().getSheetByName('SITIOS'), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(limpio_);
  return { sh: sh, H: H, F: pTabla_(sh, H.length), j: c => H.indexOf(c) };
}
let SIT_IX_ = null;
// Índice: «est|nombre normalizado» y «*|nombre normalizado» → { id, sitio, est }
function sitIndice_() {
  if (SIT_IX_) return SIT_IX_;
  const T = sitTabla_(), ix = {}, put = (est, nom, o) => { const k = sinTildes_(nom); if (!k) return; if (!ix[est + '|' + k]) ix[est + '|' + k] = o; if (!ix['*|' + k]) ix['*|' + k] = o; else if (ix['*|' + k].id !== o.id) ix['*|' + k].ambiguo = true; };
  T.F.forEach(r => { const v = r.v, est = limpio_(v[0]), sitio = limpio_(v[1]); if (!est || !sitio || /^baja/i.test(limpio_(v[T.j('ESTADO')]))) return;
    const o = { id: T.j(SIT.COL_ID) >= 0 ? limpio_(v[T.j(SIT.COL_ID)]) : '', sitio: sitio, est: est };
    [sitio, limpio_(v[2]), limpio_(v[T.j('NOMBRE_REFES')])].concat(T.j(SIT.COL_OTROS) >= 0 ? limpio_(v[T.j(SIT.COL_OTROS)]).split(/\s*\|\s*/) : []).forEach(n => { if (n && !/^s\/d/i.test(n)) put(est, n, o); });
    // también sin la palabra «CAPS» / «Centro de Salud» adelante
    put(est, sitio.replace(/^(caps|centro de salud)\s+/i, ''), o);
  });
  SIT_IX_ = ix; return ix;
}
/** Sitio del sistema que corresponde a un nombre (aunque esté escrito distinto). est puede ser '' (busca en todos). */
function sitResolver_(est, texto) {
  const ix = sitIndice_(), k = sinTildes_(String(texto || '').replace(/^\s*(caps|centro de salud)\s+/i, '')), k2 = sinTildes_(texto);
  const o = ix[(est || '*') + '|' + k2] || ix[(est || '*') + '|' + k] || (est ? ix['*|' + k2] || ix['*|' + k] : null);
  return o && !(o.ambiguo && !est) ? o : null;
}

// ------------------------------------------------------------------ 1) Códigos
/** Una sola vez (se puede volver a correr: no cambia los códigos ya puestos). */
function sitInstalarCodigos() { soloInterno_(arguments);
  const T = sitTabla_(); let { sh, H } = T;
  [SIT.COL_ID, SIT.COL_OTROS].forEach(c => { if (H.indexOf(c) < 0) { sh.getRange(5, H.length + 1).setValue(c).setFontWeight('bold').setBackground('#DCEBF0'); H = H.concat([c]); } });
  const n = Math.max(0, sh.getLastRow() - 5); if (!n) return 'SITIOS vacía.';
  const V = sh.getRange(6, 1, n, H.length).getValues(), jI = H.indexOf(SIT.COL_ID), jO = H.indexOf(SIT.COL_OTROS), jE = H.indexOf('ESTADO'), jR = H.indexOf('NOMBRE_REFES');
  // Otros nombres desde la app MIP (nombre que usa MIPyV para ese sitio) y desde el relevamiento de CAPS (barrio · nombre oficial)
  const otros = {}, suma = (est, sitio, nom) => { nom = limpio_(nom); if (!nom || /^s\/d/i.test(nom)) return; const k = est + '|' + sinTildes_(sitio); (otros[k] = otros[k] || []).push(nom); };
  try { const m = SpreadsheetApp.openById(SIT.MIP).getSheetByName('establecimientos').getDataRange().getValues(), h = m[0].map(limpio_);
    m.slice(1).forEach(r => { const est = limpio_(r[h.indexOf('codigo_sistema')]), sit = limpio_(r[h.indexOf('sitio_sistema')]); if (est && sit) suma(est, sit, r[h.indexOf('nombre')]); }); } catch (e) {}
  try { (CAPS_REL.CAPS || []).forEach(c => { suma('HZT', c[0], c[0] + (c[1] ? ' · ' + c[1] : '')); if (c[1]) suma('HZT', c[0], c[1].replace(/[«»]/g, '')); }); } catch (e) {}
  // 30/11/2026: la primera tanda de códigos se rehace una sola vez con el formato definitivo (palabras separadas por guion), antes de que se usen
  const P = PropertiesService.getScriptProperties(); if (!P.getProperty('SIT_IDS_V2')) { V.forEach(r => r[jI] = ''); P.setProperty('SIT_IDS_V2', 'Sí'); }
  V.forEach(r => { if (r[jI] instanceof Date) r[jI] = ''; });   // un código como «28-JULIO» lo había tomado como fecha: se rehace
  sh.getRange(6, jI + 1, n, 1).setNumberFormat('@');   // texto: que ningún código se lea como fecha o número
  const usados = {}; V.forEach(r => { const id = limpio_(r[jI]); if (id) usados[id] = 1; });
  let nuevos = 0;
  V.forEach(r => {
    const est = limpio_(r[0]), sitio = limpio_(r[1]); if (!est || !sitio) return;
    if (!limpio_(r[jI])) {
      const pal = t => sitSlug_(t).split(' ').filter(w => w && !/^(DE|DEL|LA|EL|LOS|LAS|Y)$/.test(w));
      const e = pal(est).join('-'), deEst = pal(est);
      const resto = pal(String(sitio).replace(/^(caps|centro de salud|hospital( (rural|zonal|subzonal))?|puesto sanitario)\s+/i, '')).filter(w => deEst.indexOf(w) < 0).map(w => w.slice(0, 12));
      let base = sinTildes_(sitio) === sinTildes_(est) || !resto.length ? e : e + '-' + resto.join('-'), id = base, i = 2;
      while (usados[id]) id = base + '-' + (i++);
      r[jI] = id; usados[id] = 1; nuevos++;
    }
    // OTROS_NOMBRES: lo que ya tenía + nombre oficial + REFES + MIP + relevamiento de CAPS (sin repetir y sin el nombre del sistema)
    const ya = limpio_(r[jO]).split(/\s*\|\s*/).filter(Boolean), cand = ya.concat([limpio_(r[2]), jR >= 0 ? limpio_(r[jR]) : ''], otros[est + '|' + sinTildes_(sitio)] || []), vistos = {}, fin = [];
    vistos[sinTildes_(sitio)] = 1;
    cand.forEach(nm => { const k = sinTildes_(nm); if (!k || /^s d/.test(k) || vistos[k]) return; vistos[k] = 1; fin.push(nm); });
    r[jO] = fin.join(' | ');
  });
  sh.getRange(6, jI + 1, n, 1).setValues(V.map(r => [r[jI]]));
  sh.getRange(6, jO + 1, n, 1).setValues(V.map(r => [r[jO]]));
  sh.getRange(3, 1).setValue('ID_SITIO = código único de cada sitio (no cambia aunque se corrija el nombre). OTROS_NOMBRES = otras formas en que aparece ese sitio en los libros, separadas por « | ».');
  SIT_IX_ = null; try { CacheService.getScriptCache().remove('accesos'); } catch (e) {}
  const t = 'SITIOS: ' + nuevos + ' código(s) nuevo(s) en ID_SITIO y OTROS_NOMBRES completo.'; Logger.log(t); return t;
}

// ------------------------------------------------------------------ 2) Nombres usados en los libros
function sitFuentes_() {
  const E = pEstablecimientos_(), aCod = {}; E.filas.forEach(r => { const c = limpio_(r.v[0]); if (!c) return; aCod[sinTildes_(c)] = c; E.H.forEach((h, j) => { if (/^NOMBRE/.test(String(h)) && limpio_(r.v[j])) aCod[sinTildes_(r.v[j])] = c; }); });
  const cod = v => aCod[sinTildes_(v)] || limpio_(v), out = [];
  const de = (donde, ref, filas) => filas.forEach(f => { if (limpio_(f.sitio)) out.push({ est: cod(f.est), sitio: limpio_(f.sitio), donde: donde, ref: ref }); });
  try { const sh = SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('MANIFIESTOS'), n = sh.getLastRow() - 5;
    if (n > 0) de('Libro general › MANIFIESTOS (col. B)', { libro: CFG.GENERAL, hoja: 'MANIFIESTOS', col: 2, colEst: 1, cod: true }, sh.getRange(6, 1, n, 2).getValues().map(r => ({ est: r[0], sitio: r[1] }))); } catch (e) { out.push({ error: 'Manifiestos: ' + e.message }); }
  try { de('PROTECCIÓN CONTRA INCENDIOS › EXTINTORES', { tipo: 'inc', hoja: 'EXTINTORES' }, incLeer_('EXTINTORES', INC.H_EXT).map(o => ({ est: o.ESTABLECIMIENTO, sitio: o.SITIO }))); } catch (e) { out.push({ error: 'Extintores: ' + e.message }); }
  ['RESERVORIOS', 'PUNTOS_MUESTREO'].forEach(h => { try { de('DIAGNÓSTICO DE AGUA › ' + h, { tipo: 'mi', hoja: h }, miLeer_(h).map(o => ({ est: o.ESTABLECIMIENTO, sitio: o.SITIO }))); } catch (e) { out.push({ error: h + ': ' + e.message }); } });
  try { const m = SpreadsheetApp.openById(SIT.MIP).getSheetByName('establecimientos').getDataRange().getValues(), h = m[0].map(limpio_);
    de('MIP › establecimientos (sitio_sistema)', { libro: SIT.MIP, hoja: 'establecimientos', fila1: 2, col: h.indexOf('sitio_sistema') + 1, colEst: h.indexOf('codigo_sistema') + 1 }, m.slice(1).map(r => ({ est: r[h.indexOf('codigo_sistema')], sitio: r[h.indexOf('sitio_sistema')] }))); } catch (e) { out.push({ error: 'MIP: ' + e.message }); }
  try { de('Relevamiento de CAPS › RELEVAMIENTOS', { tipo: 'caps' }, capsLeer_('RELEVAMIENTOS').map(o => ({ est: 'HZT', sitio: String(o.CAPS || '').split(' · ')[0] }))); } catch (e) {}
  try { de('RADIACIONES › PERSONAL_EXPUESTO', { tipo: 'rad', hoja: 'PERSONAL_EXPUESTO' }, radLeer_('PERSONAL_EXPUESTO', RAD.H_PER).map(o => ({ est: o.ESTABLECIMIENTO, sitio: o.SITIO }))); } catch (e) {}
  return out;
}
/** Arma BASE COMÚN › SITIOS_NOMBRES. No cambia nada en los libros. Se puede volver a correr (conserva las DECISION ya elegidas). */
function sitRelevarNombres() { soloInterno_(arguments);
  SIT_IX_ = null;
  const F = sitFuentes_(), grupos = {}, errores = F.filter(f => f.error).map(f => f.error);
  F.filter(f => !f.error).forEach(f => { const k = f.est + '|' + f.sitio + '|' + f.donde; (grupos[k] = grupos[k] || { est: f.est, sitio: f.sitio, donde: f.donde, ref: f.ref, n: 0 }).n++; });
  const bc = pBC_(); let sh = bc.getSheetByName(SIT.HOJA_N); const previas = {};
  if (sh && sh.getLastRow() > 5) { const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(limpio_);
    sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().forEach(r => { previas[limpio_(r[0]) + '|' + limpio_(r[1]) + '|' + limpio_(r[2])] = { d: limpio_(r[H.indexOf('DECISION')]), a: limpio_(r[H.indexOf('APLICADO')]) }; }); }
  if (!sh) sh = bc.insertSheet(SIT.HOJA_N);
  sh.clear();
  sh.getRange(1, 1).setValue('Nombres de sitios usados en los libros').setFontSize(14).setFontWeight('bold');
  sh.getRange(2, 1).setValue('Cada nombre de sitio que aparece en los libros, dónde y cuántas veces, y a qué sitio de SITIOS corresponde. ESTADO: «Coincide» (igual al del sistema), «Otra escritura» (es el mismo sitio escrito distinto) o «No está en SITIOS». ' +
    'Elegí la DECISION y corré sitAplicarNombres() (o el menú Sistema HyS › Bases y libros › «Corregir nombres de sitios») para cambiar en los libros los marcados «Cambiar al nombre del sistema». Lo aplicado queda en HISTORIAL.').setWrap(true);
  sh.getRange(2, 1, 1, 8).merge(); sh.setRowHeight(2, 60);
  sh.getRange(5, 1, 1, SIT.H_N.length).setValues([SIT.H_N]).setFontWeight('bold').setBackground('#DCEBF0'); sh.setFrozenRows(5);
  const filas = Object.keys(grupos).map(k => grupos[k]).map(g => {
    const o = sitResolver_(g.est, g.sitio), igual = o && o.sitio === g.sitio && o.est === g.est;
    const estado = igual ? 'Coincide' : o ? 'Otra escritura' : 'No está en SITIOS', p = previas[g.est + '|' + g.sitio + '|' + g.donde] || {};
    // Se corrigen solos: extintores, tanques y canillas, radiaciones y MIP. Los manifiestos (libro general y 38 libros) y el relevamiento de CAPS, a mano.
    const editable = g.ref && ((g.ref.tipo && g.ref.tipo !== 'caps') || g.ref.libro === SIT.MIP);
    return [g.est, g.sitio, g.donde, g.n, o ? o.id || 's/d' : '', o ? o.sitio : '', estado, p.d || (estado === 'Otra escritura' && editable ? SIT.DECISIONES[0] : estado === 'Coincide' ? '' : 'Dejar así'), p.a || ''];
  }).sort((a, b) => ({ 'No está en SITIOS': 0, 'Otra escritura': 1, 'Coincide': 2 }[a[6]] - { 'No está en SITIOS': 0, 'Otra escritura': 1, 'Coincide': 2 }[b[6]]) || a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  if (filas.length) {
    sh.getRange(6, 1, filas.length, SIT.H_N.length).setValues(filas);
    sh.getRange(6, 8, filas.length, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(SIT.DECISIONES, true).build()).setBackground('#FFF8D6');
  }
  sh.setColumnWidth(2, 240); sh.setColumnWidth(3, 280); sh.setColumnWidth(6, 200); sh.setColumnWidth(8, 230);
  const cuenta = e => filas.filter(f => f[6] === e).length;
  const t = 'SITIOS_NOMBRES: ' + filas.length + ' nombres · coinciden ' + cuenta('Coincide') + ' · otra escritura ' + cuenta('Otra escritura') + ' · no están en SITIOS ' + cuenta('No está en SITIOS') + (errores.length ? ' · no se pudo leer: ' + errores.join('; ') : '');
  Logger.log(t); return t;
}

// ------------------------------------------------------------------ 3) Corregir en los libros
/** Cambia en los libros los nombres marcados «Cambiar al nombre del sistema» en SITIOS_NOMBRES. */
function sitAplicarNombres() { soloInterno_(arguments);
  SIT_IX_ = null;
  const sh = pBC_().getSheetByName(SIT.HOJA_N); if (!sh || sh.getLastRow() < 6) return 'Primero corré sitRelevarNombres().';
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(limpio_), V = sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues(), j = c => H.indexOf(c);
  const pend = V.map((r, i) => ({ r: r, fila: 6 + i })).filter(x => limpio_(x.r[j('DECISION')]) === SIT.DECISIONES[0] && !limpio_(x.r[j('APLICADO')]) && limpio_(x.r[j('SITIO_DEL_SISTEMA')]));
  if (!pend.length) return 'No hay nombres marcados para cambiar.';
  const cambios = {}, hist = [], hoy = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
  pend.forEach(x => { const d = limpio_(x.r[j('DONDE')]); (cambios[d] = cambios[d] || []).push({ est: limpio_(x.r[0]), de: limpio_(x.r[1]), a: limpio_(x.r[j('SITIO_DEL_SISTEMA')]), fila: x.fila }); });
  const fuentes = {}; sitFuentes_().forEach(f => { if (f.ref && !fuentes[f.donde]) fuentes[f.donde] = f.ref; });
  const resumen = [];
  Object.keys(cambios).forEach(donde => {
    const ref = fuentes[donde], L = cambios[donde]; let n = 0;
    try {
      let shL, colS, colE = 0, fila1 = 6, codDe = v => limpio_(v);
      if (!ref) throw new Error('fuente desconocida');
      if (ref.libro && ref.libro !== SIT.MIP) throw new Error('los manifiestos se corrigen a mano (libro general y libro del establecimiento)');
      if (ref.libro) { shL = SpreadsheetApp.openById(ref.libro).getSheetByName(ref.hoja); colS = ref.col; colE = ref.colEst || 0; fila1 = ref.fila1 || 6; }
      else if (ref.tipo === 'inc') { shL = pInc_().getSheetByName(ref.hoja); colS = INC.H_EXT.indexOf('SITIO') + 1; colE = INC.H_EXT.indexOf('ESTABLECIMIENTO') + 1; }
      else if (ref.tipo === 'mi') { shL = miHoja_(ref.hoja); colS = MI_H[ref.hoja].indexOf('SITIO') + 1; colE = MI_H[ref.hoja].indexOf('ESTABLECIMIENTO') + 1; }
      else if (ref.tipo === 'rad') { shL = pRad_().getSheetByName(ref.hoja); colS = RAD.H_PER.indexOf('SITIO') + 1; colE = RAD.H_PER.indexOf('ESTABLECIMIENTO') + 1; }
      else throw new Error('esta fuente se corrige a mano');
      if (ref.cod) { const E = pEstablecimientos_(), m = {}; E.filas.forEach(r => { const c = limpio_(r.v[0]); m[sinTildes_(c)] = c; E.H.forEach((h, k) => { if (/^NOMBRE/.test(String(h)) && limpio_(r.v[k])) m[sinTildes_(r.v[k])] = c; }); }); codDe = v => m[sinTildes_(v)] || limpio_(v); }
      const nF = shL.getLastRow() - fila1 + 1; if (nF < 1) return;
      const S = shL.getRange(fila1, colS, nF, 1).getValues(), Es = colE ? shL.getRange(fila1, colE, nF, 1).getValues() : null;
      let tocado = false;
      S.forEach((r, i) => { const s = limpio_(r[0]), e = Es ? codDe(Es[i][0]) : ''; const c = L.find(x => x.de === s && (!Es || x.est === e)); if (c) { r[0] = c.a; n++; tocado = true; } });
      if (tocado) shL.getRange(fila1, colS, nF, 1).setValues(S);
      L.forEach(c => { sh.getRange(c.fila, j('APLICADO') + 1).setValue('Cambiado ' + hoy); hist.push([new Date(), donde, c.est, 'SITIO', c.de, c.a, 'Código único de sitios (Sitios.gs)']); });
      resumen.push(donde + ': ' + n + ' celda(s)');
    } catch (e) { L.forEach(c => sh.getRange(c.fila, j('APLICADO') + 1).setValue('No se pudo: ' + e.message)); resumen.push(donde + ': no se pudo (' + e.message + ')'); }
  });
  if (hist.length) try { pHistorial_(pBC_(), hist); } catch (e) {}
  if (typeof pcBump_ === 'function') try { pcBump_(); } catch (e) {}
  const t = 'Nombres de sitios corregidos · ' + resumen.join(' · '); Logger.log(t); return t;
}
