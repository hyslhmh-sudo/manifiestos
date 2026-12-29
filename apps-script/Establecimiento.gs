/**
 * SISTEMA HyS · «MI ESTABLECIMIENTO» (servidor)
 * Lo usa la app de los establecimientos (la de manifiestos) con la clave de cada establecimiento: acciones «m_…».
 * Todo vive en la BASE COMÚN, en hojas que se crean solas la primera vez:
 *   RESERVORIOS y PUNTOS_MUESTREO   inventario de tanques, cisternas y canillas (se carga una vez y se edita)
 *   AGUA_LIMPIEZAS · AGUA_ANALISIS  registros con la foto del formulario F-AGU-01 o del informe del laboratorio
 *   PLAGAS_CASOS · PLAGAS_REGISTROS manejo integrado de plagas (aviso, intervención, seguimiento, recorrida)
 *   DOCUMENTOS_EST                  manuales, guías, POE, protocolos y PTS propios de cada establecimiento
 * Accidentes de trabajo (pestaña Personal): se guardan en MÓDULO 4 › LIBRO ACCIDENTES DE TRABAJO (Modulo4.gs).
 * Archivos: carpeta del establecimiento (ESTABLECIMIENTOS › CARPETA) › Plagas; los Documentos propios, en MÓDULO 2 · DOCUMENTOS (Modulo2.gs), y Agua, en MÓDULO 3 · AGUA (Modulo3.gs).
 * Hospitales con dos edificios (HMH → HZT, ESTABLECIMIENTOS › COMITES_COMPARTIDOS) comparten red, tablero y carpeta.
 * Criterios: Dto. 351/79, arts. 57 y 58; procesos provinciales DPSB (limpieza 2026-2031 y toma de muestra 2025-2030);
 * normas locales en AGUA_NORMATIVA. No envía correos.
 * 29/10/2026 (pedido de Belén, red Rawson): relevamiento de estado de tanques cada 6 meses (acción m_inspeccion, hoja AGUA_INSPECCIONES,
 *   la misma que usa la app MIP en la red Trelew), limpieza con los datos del Formulario 1 / F-AGU-01 (agua al 20 %, mL de lavandina 5,5 %,
 *   sin cloro: lo mide el DPSB) y carga del Formulario 2 firmado (personal designado, acción m_form2 → DOCUMENTOS_EST).
 * 22/10/2026: las acciones «m_res_nov…» (novedades de residuos) se derivan a ResiduosNovedades.gs › resNovRed_.
 */

const MI_FORM_CARPETA = '1R5OZ-KlYEhnmDYNGTJeeAk8B2fbP_H3R';
const MI_CONTRATOS_CARPETA = '193FJ2fkLu2kHJjU-zMenUB34cRWwjuXZ';   // Drive › SISTEMA HyS › 08 CONTRATOS Y DOCUMENTACIÓN (compartida) · Propiedades del script: CONTRATOS_CARPETA   // Drive › SISTEMA HyS › Formularios para imprimir (se puede cambiar en Propiedades del script: FORM_CARPETA)
const MI_H = {
  RESERVORIOS: ['CODIGO_TANQUE', 'ESTABLECIMIENTO', 'SITIO', 'UBICACION', 'TIPO', 'USO', 'CAPACIDAD_L', 'MATERIAL', 'TAPA', 'ACCESO', 'QUIEN_LIMPIA', 'FRECUENCIA_LIMPIEZA_MESES', 'ULTIMA_LIMPIEZA', 'PROXIMA_LIMPIEZA', 'ESTADO', 'OBSERVACIONES', 'ACTUALIZADO'],
  PUNTOS_MUESTREO: ['CODIGO_PUNTO', 'ESTABLECIMIENTO', 'SITIO', 'UBICACION', 'TANQUE_ASOCIADO', 'FUENTE', 'USO', 'ULTIMO_BACTERIOLOGICO', 'ULTIMO_FISICOQUIMICO', 'ULTIMO_RESULTADO', 'ESTADO', 'OBSERVACIONES'],
  AGUA_LIMPIEZAS: ['ID', 'FECHA', 'ESTABLECIMIENTO', 'CODIGO_TANQUE', 'PROCEDIMIENTO', 'HORA_CORTE', 'HORA_REHABILITACION', 'HORAS_CERRADO', 'DESINFECTANTE', 'CONCENTRACION_GL', 'VOLUMEN_L', 'CLORO_PPM', 'TURBIDEZ_NTU', 'TAPA', 'MUESTRA_TOMADA', 'ARCHIVO', 'CARGO', 'CARGADO', 'OBSERVACIONES'],
  AGUA_ANALISIS: ['ID', 'FECHA_TOMA', 'ESTABLECIMIENTO', 'CODIGO_PUNTO', 'TIPO', 'MOTIVO', 'LABORATORIO', 'CLORO_PPM', 'RESULTADO', 'FECHA_RESULTADO', 'ARCHIVO', 'CARGO', 'CARGADO', 'ESTADO_ACCION', 'OBSERVACIONES'],
  PLAGAS_CASOS: ['CASO', 'ESTABLECIMIENTO', 'SITIO', 'SECTOR', 'FECHA', 'PLAGA', 'EVIDENCIA', 'CANTIDAD', 'AVISO_DE', 'ESTADO', 'PROXIMA_REVISION', 'ARCHIVO', 'OBSERVACIONES', 'ACTUALIZADO'],
  PLAGAS_REGISTROS: ['ID', 'CASO', 'FECHA', 'TIPO', 'ESTABLECIMIENTO', 'SITIO', 'SECTOR', 'ACCIONES', 'QUIMICO', 'PRODUCTO', 'RESULTADO', 'DECISION', 'PROXIMA_REVISION', 'ARCHIVO', 'CARGO', 'CARGADO', 'OBSERVACIONES'],
  AGUA_INSPECCIONES: ['ID', 'FECHA', 'ESTABLECIMIENTO', 'SITIO', 'CODIGO_TANQUE', 'TAPA', 'FISURAS', 'OXIDO', 'SEDIMENTO', 'OLOR_TURBIDEZ', 'FLOTANTE_OK',
    'VENTILACION_MALLA', 'INSECTOS', 'ACCESO_SEGURO', 'CLORO_MG_L', 'RESULTADO', 'PROXIMA_INSPECCION', 'FOTOS', 'QUIEN', 'CARGADO', 'OBSERVACIONES'],   // mismas columnas que mipyv/Tanques_MIPyV.gs
  DOCUMENTOS_EST: ['ID', 'ESTABLECIMIENTO', 'TEMA', 'TIPO', 'CODIGO', 'TITULO', 'VERSION', 'FECHA_VIGENCIA', 'ARCHIVO', 'CARGO', 'CARGADO', 'ESTADO', 'OBSERVACIONES', 'FECHA_VENCIMIENTO',
    'LUGAR', 'PUNTO_LEGAJO'],   // legajo técnico (24/12/2026): LUGAR = CAPS (vacío: el hospital); PUNTO_LEGAJO = punto de la guía (1 a 13; con letra si tiene partes, p. ej. 7a)
  LEGAJO_TECNICO: ['CODIGO', 'LUGAR', 'PUNTO', 'NOMBRE', 'APLICA', 'RESPONSABLE', 'OBSERVACIONES', 'ACTUALIZADO']
};
const MI_AYUDA = {
  AGUA_LIMPIEZAS: 'Una fila por limpieza de tanque o cisterna. La carga la app «Mi establecimiento» con la foto del formulario F-AGU-01 firmado.',
  AGUA_ANALISIS: 'Una fila por análisis de agua (bacteriológico cada 6 meses y físico-químico cada 12, Dto. 351/79). Si da NO APTA: limpieza y nueva muestra en no más de 15 días hábiles (proceso provincial DPSB).',
  AGUA_INSPECCIONES: 'Relevamiento de estado de cada tanque o cisterna cada 6 meses (POE de limpieza: inspección visual semestral). Lo cargan la app MIP (red Trelew) y «Mi establecimiento».',
  PLAGAS_CASOS: 'Un caso por aparición de plaga. Se cierra con dos revisiones seguidas sin actividad.',
  PLAGAS_REGISTROS: 'Intervenciones, seguimientos de eficacia y recorridas preventivas, con la foto del formulario F-PLG-02, 03 o 04.',
  DOCUMENTOS_EST: 'Manuales, guías, POE, protocolos y PTS propios de cada establecimiento. Para reemplazar uno, cargar la versión nueva: la anterior queda como «Reemplazado». LUGAR: solo si es de un CAPS. PUNTO_LEGAJO: punto del legajo técnico.',
  LEGAJO_TECNICO: 'Legajo técnico de cada lugar (Portal HyS › Lugares › ficha): solo lo que cambia. LUGAR vacío = el hospital; si no, el CAPS. PUNTO: 1 a 13 de la guía (p. ej. 13 = ascensores). APLICA: Sí o No. RESPONSABLE: quién lo mantiene al día.'
};

// ------------------------------------------------------------------ Hojas y utilidades
function miHoja_(nombre) {
  const bc = pBC_(); let sh = bc.getSheetByName(nombre); const H = MI_H[nombre];
  if (!sh) {
    sh = bc.insertSheet(nombre);
    sh.getRange(1, 1).setValue(nombre).setFontSize(14).setFontWeight('bold').setFontColor('#0D313F');
    sh.getRange(2, 1).setValue(MI_AYUDA[nombre] || '').setFontStyle('italic').setFontColor('#4F616B');
    sh.getRange(5, 1, 1, H.length).setValues([H]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#0D313F');
    sh.setFrozenRows(5);
  }
  return sh;
}
const miF_ = v => v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v == null ? '' : v).trim();
// 29/12/2026: en las columnas de fecha, «s/d» escrito a mano vale como vacío y «05/03/2026» escrito como texto vale como fecha (antes salía «vence en null días»)
const MI_FECHAS = /^(FECHA|FECHA_TOMA|FECHA_RESULTADO|FECHA_VIGENCIA|FECHA_VENCIMIENTO|ULTIMA_LIMPIEZA|PROXIMA_LIMPIEZA|PROXIMA_REVISION|PROXIMA_INSPECCION|ULTIMO_BACTERIOLOGICO|ULTIMO_FISICOQUIMICO)$/;
const miFecha_ = v => { const s = miF_(v); if (/^s\/?d$/i.test(s)) return ''; const m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : s; };
let MI_MEMO = null;   // hojas ya leídas mientras se arma un tablero (miTablero_, que solo lee): cada una se lee una sola vez
function miLeer_(nombre) {
  if (MI_MEMO) return MI_MEMO[nombre] || (MI_MEMO[nombre] = miLeerHoja_(nombre));
  return miLeerHoja_(nombre);
}
function miLeerHoja_(nombre) {
  const sh = miHoja_(nombre), H = MI_H[nombre], n = sh.getLastRow() - 5; if (n < 1) return [];
  return sh.getRange(6, 1, n, Math.min(H.length, sh.getMaxColumns())).getValues().map((r, i) => { const o = { fila: 6 + i }; H.forEach((h, j) => o[h] = MI_FECHAS.test(h) ? miFecha_(r[j]) : miF_(r[j])); return o; }).filter(o => o[H[0]]);
}
function miAgregar_(nombre, o) { const sh = miHoja_(nombre), H = MI_H[nombre]; sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, 1, H.length).setValues([H.map(h => o[h] == null ? '' : o[h])]); }
function miCambiar_(nombre, fila, o) { const sh = miHoja_(nombre), H = MI_H[nombre]; Object.keys(o).forEach(k => { const j = H.indexOf(k); if (j >= 0) sh.getRange(fila, j + 1).setValue(o[k]); }); }
// Columnas agregadas al final de una hoja que ya existía: escribe solo los encabezados que faltan (24/12/2026)
function miEncabezar_(nombre) {
  const sh = miHoja_(nombre), H = MI_H[nombre]; if (sh.getMaxColumns() < H.length) sh.insertColumnsAfter(sh.getMaxColumns(), H.length - sh.getMaxColumns());
  sh.getRange(5, 1, 1, H.length).getValues()[0].forEach((v, j) => { if (String(v).trim() === '') sh.getRange(5, j + 1).setValue(H[j]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#0D313F'); });
}
const miHoy_ = () => Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
const miSumarMeses_ = (f, m) => { if (!/^\d{4}-\d{2}-\d{2}/.test(String(f || ''))) return ''; f = String(f).slice(0, 10); const d = new Date(f + 'T12:00:00'); d.setMonth(d.getMonth() + Number(m || 12)); return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); };
const miDias_ = f => /^\d{4}-\d{2}-\d{2}$/.test(String(f || '')) ? Math.round((new Date(f + 'T12:00:00') - new Date(miHoy_() + 'T12:00:00')) / 864e5) : null;
function miSumarHabiles_(f, n) { const d = new Date(f + 'T12:00:00'); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
// Agua, plagas, documentos y carpeta son de cada establecimiento (el HMH tiene sus propios tanques, cisternas y red de incendio).
// Solo la Red HyS se comparte entre HZT y HMH (miRedCods_).
function miGrupo_(cod) { return { dueno: cod, cods: [cod] }; }
function miRedCods_(cod) { try { return pComiteGrupo_(pComiteDueno_(cod)); } catch (e) { return [cod]; } }
// Sitios del establecimiento para el inventario y las cargas: edificio, dispositivos y CAPS de la BASE COMÚN (sin los municipales)
function miSitios_(cod) {
  const sh = pBC_().getSheetByName('SITIOS'), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String), ix = c => H.indexOf(c);
  const orden = { Edificio: 0, Dispositivo: 1, CAPS: 2 };
  return pTabla_(sh, H.length).filter(r => limpio_(r.v[0]) === cod && limpio_(r.v[1]) && !(ix('DEPENDENCIA') >= 0 && /municipal/i.test(limpio_(r.v[ix('DEPENDENCIA')]))) && !/\((MCR|MRT)\)/.test(limpio_(r.v[1])) && !(ix('ESTADO') >= 0 && /baja|cerrad/i.test(limpio_(r.v[ix('ESTADO')]))))
    .map(r => ({ s: limpio_(r.v[1]), t: limpio_(r.v[ix('TIPO') >= 0 ? ix('TIPO') : 4]) }))
    .sort((a, b) => (orden[a.t] == null ? 3 : orden[a.t]) - (orden[b.t] == null ? 3 : orden[b.t]) || a.s.localeCompare(b.s, 'es')).map(x => x.s);
}
function miId_(pref, cod, lista, campo) { const anio = miHoy_().slice(0, 4), base = pref + '-' + cod + '-' + anio + '-'; const n = Math.max(0, ...lista.filter(o => String(o[campo]).indexOf(base) === 0).map(o => Number(String(o[campo]).slice(base.length).match(/^\d*/)[0]) || 0)) + 1; return base + String(n).padStart(3, '0'); }   // 29/12/2026: sigue del número más alto (contar filas repetía el código si se borraba una a mano)

// Guarda un archivo (foto o PDF en base64) en la carpeta del establecimiento › tema › subcarpeta
function miArchivo_(cod, tema, sub, a) {
  if (!a || !a.base64) return '';
  // Cada tema va a la carpeta de su módulo: Documentos propios → MÓDULO 2 (Modulo2.gs), Agua → MÓDULO 3 (Modulo3.gs),
  // Plagas → MÓDULO 5 (Modulo5.gs). Si el módulo no está armado, a la carpeta de siempre del establecimiento.
  const dueno = miGrupo_(cod).dueno;
  const enModulo = tema === 'Documentos propios' && typeof docCarpetaEst_ === 'function' ? docCarpetaEst_(dueno)
    : tema === 'Agua' && typeof aguaCarpetaEst_ === 'function' ? aguaCarpetaEst_(dueno)
    : tema === 'Plagas' && typeof plagCarpetaEst_ === 'function' ? plagCarpetaEst_(dueno) : null;
  const raiz = audCarpetaEst_(miGrupo_(cod).dueno) || audCarpetaEst_(cod); if (!raiz && !enModulo) throw new Error('El establecimiento no tiene carpeta en ESTABLECIMIENTOS › CARPETA.');
  let dir = enModulo || carpeta_(raiz, tema); if (sub) dir = carpeta_(dir, sub);
  // Hasta 5 fotos por campo (23/10/2026): con varias, queda una carpeta con todas y se devuelve su enlace (Codigo.gs › guardarFotos_)
  return guardarFotos_(dir, (a.nombre || tema).replace(/[^\w.\- ]+/g, '_').slice(0, 80) + '_' + Date.now(), a);
}

// ------------------------------------------------------------------ Entrada (acciones «m_…», ya con la clave validada)
function miRed_(d) {
  const cod = limpio_(d.est), x = d.datos || {}, quien = String(x.quien || '').trim(), maestra = esMaestra_(d.clave);
  const yo = d._yo || null, corr = (tipo, fn) => x.reemplaza ? regCorregir_(cod, tipo, x.reemplaza, maestra, quien, fn, '', yo) : fn();   // corrección desde «Mis registros» (Registros.gs)
  if (/^m_desv_/.test(String(d.accion))) return typeof dacMiRed_ === 'function' ? dacMiRed_(d) : { ok: false, mensaje: 'Falta instalar DesviosAcciones.gs.' };   // 1 · Residuos › supervisión de desvíos (Star Union, 22/10/2026)
  if (/^m_res_nov/.test(String(d.accion))) return typeof resNovRed_ === 'function' ? resNovRed_(d) : { ok: false, mensaje: 'Falta instalar ResiduosNovedades.gs.' };   // 1 · Residuos › novedades de residuos (ResiduosNovedades.gs, 22/10/2026)
  switch (d.accion) {
    case 'm_tablero': return miTablero_(cod);
    case 'm_reservorio': return conLock_(() => miGuardarInv_(cod, 'RESERVORIOS', 'CODIGO_TANQUE', /cisterna/i.test(x.TIPO) ? 'C' : 'T', x));
    // Los puntos de muestreo (canillas) los asigna Higiene y Seguridad desde la ficha de cada dependencia, no el referente ni Mantenimiento (29/10/2026)
    case 'm_punto': return maestra ? conLock_(() => miGuardarInv_(cod, 'PUNTOS_MUESTREO', 'CODIGO_PUNTO', 'P', x)) : { ok: false, mensaje: 'Los puntos de muestreo (canillas) los asigna Higiene y Seguridad.' };
    case 'm_limpieza': return conLock_(() => corr('limpieza', () => miLimpieza_(cod, x, quien)));
    case 'm_analisis': return conLock_(() => corr('analisis', () => miAnalisis_(cod, x, quien)));
    case 'm_inspeccion': return conLock_(() => miInspeccion_(cod, x, quien));   // relevamiento de estado cada 6 meses (29/10/2026)
    case 'm_relev_dep': return conLock_(() => miRelevDep_(cod, x, quien));   // hoja de relevamiento de una dependencia completa (29/10/2026)
    case 'm_form2': return conLock_(() => miForm2_(cod, x, quien));   // Formulario 2 firmado: personal designado y capacitado (29/10/2026)
    case 'm_plaga_aviso': return conLock_(() => x.CASO_EDITAR ? regEditar_(cod, 'PLAGAS_CASOS', 'CASO', x.CASO_EDITAR, maestra, x, quien, yo) : miPlagaAviso_(cod, x, quien));
    case 'm_plaga_registro': return conLock_(() => corr('plaga', () => miPlagaRegistro_(cod, x, quien)));
    case 'm_accidente': return conLock_(() => { const res = typeof accGuardar_ === 'function' ? accGuardar_(cod, x, quien) : { ok: false, mensaje: 'El módulo de accidentes no está instalado.' };   // Modulo4.gs
      if (res && res.ok && x.op === 'corregir' && x._thCerrar) { try { thCerrar_(cod, { id: x._thCerrar, resultado: 'Lo corrigió' }, quien); } catch (e) {} }   // tarea de HyS que pedía revisar el siniestro (24/11/2026)
      return res; });
    case 'm_documento': if (typeof docSoloPdf_ === 'function') { const ep = docSoloPdf_(x.archivo); if (ep) return { ok: false, mensaje: ep }; } return conLock_(() => x.ID_EDITAR ? regEditar_(cod, 'DOCUMENTOS_EST', 'ID', x.ID_EDITAR, maestra, x, quien, yo) : miDocumento_(cod, x, quien));
    case 'm_registros': return regListar_(cod, maestra, Math.min(12, Math.max(1, Number(x.meses) || 1)), yo);
    case 'm_foto_man': return conLock_(() => regFotoMan_(cod, String(x.id || ''), x.archivo, quien));
    case 'm_anular': return conLock_(() => regAnular_(cod, x, maestra, yo));
    case 'm_reabrir': return conLock_(() => regReabrir_(cod, x, maestra, yo));   // relevamiento de cocina enviado: vuelve a borrador para corregirlo (30/11/2026)
    case 'm_th_hecha': return conLock_(() => thCerrar_(cod, x, quien));   // tarea de HyS: «Está correcto como se cargó» o «Ya lo corregí» (24/11/2026)
  }
  return { ok: false, error: 'Acción desconocida.' };
}

// ------------------------------------------------------------------ Inventario (alta y edición; el código lo pone el sistema)
function miGuardarInv_(cod, hoja, campoCod, letra, x) {
  const G = miGrupo_(cod), lista = miLeer_(hoja), hoy = miHoy_();
  const estDel = x.ESTABLECIMIENTO && G.cods.indexOf(x.ESTABLECIMIENTO) >= 0 ? x.ESTABLECIMIENTO : cod;
  const editables = hoja === 'RESERVORIOS' ? ['SITIO', 'UBICACION', 'TIPO', 'USO', 'CAPACIDAD_L', 'MATERIAL', 'TAPA', 'ACCESO', 'QUIEN_LIMPIA', 'FRECUENCIA_LIMPIEZA_MESES', 'ESTADO', 'OBSERVACIONES']
    : ['SITIO', 'UBICACION', 'TANQUE_ASOCIADO', 'FUENTE', 'USO', 'ESTADO', 'OBSERVACIONES'];
  const o = {}; editables.forEach(k => { if (k in x) o[k] = String(x[k] == null ? '' : x[k]).trim(); });
  if (x[campoCod]) {   // edición
    const f = lista.find(r => r[campoCod] === x[campoCod] && G.cods.indexOf(r.ESTABLECIMIENTO) >= 0); if (!f) return { ok: false, mensaje: 'No encontré ' + x[campoCod] + '.' };
    if (hoja === 'RESERVORIOS') o.ACTUALIZADO = hoy;
    miCambiar_(hoja, f.fila, o);
    const log = Object.keys(o).filter(k => k !== 'ACTUALIZADO' && String(f[k]) !== o[k]).map(k => [new Date(), hoja, f.ESTABLECIMIENTO, k + ' · ' + x[campoCod], f[k], o[k], 'Mi establecimiento' + (x.quien ? ' (' + x.quien + ')' : '')]);
    if (log.length) pHistorial_(pBC_(), log);
    return { ok: true, codigo: x[campoCod] };
  }
  if (!o.UBICACION) return { ok: false, mensaje: 'Falta la ubicación.' };
  const pref = estDel + '-' + letra, n = Math.max(0, ...lista.filter(r => String(r[campoCod]).indexOf(pref) === 0).map(r => Number(String(r[campoCod]).slice(pref.length).match(/^\d*/)[0]) || 0)) + 1, codigo = pref + String(n).padStart(2, '0');   // 29/12/2026: sigue del más alto
  const fila = Object.assign({ ESTADO: 'Activo' }, o); fila[campoCod] = codigo; fila.ESTABLECIMIENTO = estDel;
  if (hoja === 'RESERVORIOS') { fila.FRECUENCIA_LIMPIEZA_MESES = fila.FRECUENCIA_LIMPIEZA_MESES || 12; fila.ACTUALIZADO = hoy; }
  miAgregar_(hoja, fila);
  return { ok: true, codigo: codigo };
}

// ------------------------------------------------------------------ Agua
function miLimpieza_(cod, x, quien) {
  const G = miGrupo_(cod), R = miLeer_('RESERVORIOS').find(r => r.CODIGO_TANQUE === x.CODIGO_TANQUE && G.cods.indexOf(r.ESTABLECIMIENTO) >= 0);
  if (!R) return { ok: false, mensaje: 'Elegí un tanque o cisterna de la lista.' };
  if (!x.FECHA) return { ok: false, mensaje: 'Falta la fecha.' };
  if (!(x.archivo && x.archivo.base64) && !x.fotoUrl) return { ok: false, mensaje: 'Falta la foto o el PDF del formulario de limpieza firmado.' };
  // Formulario 1 / F-AGU-01 (29/10/2026): agua cargada = 20 % de la capacidad y 2 mL de lavandina 5,5 % por litro (110 ppm); el cloro lo mide el DPSB
  const nuevo = x.LAVANDINA_ML != null && x.LAVANDINA_ML !== '';
  if (nuevo) x = Object.assign({}, x, { DESINFECTANTE: 'Lavandina 5,5 % · ' + x.LAVANDINA_ML + ' mL en el 20 % del tanque (110 ppm)', CONCENTRACION_GL: '55', VOLUMEN_L: x.AGUA_L || 's/d', CLORO_PPM: 'Lo mide el DPSB', TURBIDEZ_NTU: '' });
  const url = x.archivo && x.archivo.base64 ? miArchivo_(cod, 'Agua', x.FECHA.slice(0, 4), Object.assign({ nombre: 'F-AGU-01_' + R.CODIGO_TANQUE + '_' + x.FECHA }, x.archivo)) : x.fotoUrl;
  let poe = '';
  if (x.poe && x.poe.base64) {   // primera vez (o versión nueva) del POE propio: queda como documento del establecimiento
    poe = miArchivo_(cod, 'Documentos propios', 'Agua', Object.assign({ nombre: 'POE_limpieza_tanques' }, x.poe));
    miDocumento_(cod, { TEMA: 'Agua', TIPO: 'POE', CODIGO: x.POE_CODIGO || '', TITULO: 'POE de limpieza y desinfección de tanques y cisternas', VERSION: x.POE_VERSION || '', url: poe }, quien);
  }
  const L = miLeer_('AGUA_LIMPIEZAS');
  miAgregar_('AGUA_LIMPIEZAS', { ID: miId_('LIM', R.ESTABLECIMIENTO, L, 'ID'), FECHA: x.FECHA, ESTABLECIMIENTO: R.ESTABLECIMIENTO, CODIGO_TANQUE: R.CODIGO_TANQUE, PROCEDIMIENTO: x.PROCEDIMIENTO || 'Proceso provincial',
    HORA_CORTE: x.HORA_CORTE || '', HORA_REHABILITACION: x.HORA_REHABILITACION || '', HORAS_CERRADO: x.HORAS_CERRADO || '', DESINFECTANTE: x.DESINFECTANTE || '', CONCENTRACION_GL: x.CONCENTRACION_GL || '',
    VOLUMEN_L: x.VOLUMEN_L || '', CLORO_PPM: x.CLORO_PPM || '', TURBIDEZ_NTU: x.TURBIDEZ_NTU || '', TAPA: x.TAPA || R.TAPA, MUESTRA_TOMADA: x.MUESTRA_TOMADA || '', ARCHIVO: url, CARGO: quien, CARGADO: miHoy_(), OBSERVACIONES: x.OBSERVACIONES || '' });
  const freq = Number(R.FRECUENCIA_LIMPIEZA_MESES) || 12;
  // 29/12/2026: cargar una limpieza vieja no pisa la fecha de una más nueva
  if (!/^\d{4}-\d{2}-\d{2}/.test(R.ULTIMA_LIMPIEZA) || x.FECHA >= R.ULTIMA_LIMPIEZA) miCambiar_('RESERVORIOS', R.fila, { ULTIMA_LIMPIEZA: x.FECHA, PROXIMA_LIMPIEZA: miSumarMeses_(x.FECHA, freq), TAPA: x.TAPA || R.TAPA, ACTUALIZADO: miHoy_() });
  if (x.POE_CODIGO || poe) { const sh = pBC_().getSheetByName('ESTABLECIMIENTOS'), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String), j = H.indexOf('POE_LIMPIEZA_TANQUES');
    const f = pTabla_(sh, H.length).find(r => limpio_(r.v[0]) === G.dueno); if (j >= 0 && f) sh.getRange(f.fila, j + 1).setValue('Propio: ' + (x.POE_CODIGO || 'POE') + (x.POE_VERSION ? ' v' + x.POE_VERSION : '') + (poe ? ' · ' + poe : '')); }
  return { ok: true, proxima: miSumarMeses_(x.FECHA, freq) };
}
// 24/12/2026 (Belén): los análisis se cargan solo en el libro de agua. Se responde con el enlace también a las cargas que quedaron en cola en un celular
// y a la hoja CARGA MANUAL: no se pierde el dato, el aviso queda en la carga y dice dónde va.
function miAnalisis_() {
  return { ok: false, mensaje: AGUA_LAB_AVISO + '. No se guardó acá: pasale el informe a Higiene y Seguridad.' };
}

// Relevamiento de estado de un tanque o cisterna (cada 6 meses). Mismas preguntas que la app MIP (Tanques_MIPyV.gs) y que el
// punto 7 del Formulario 1, sin cloro (lo mide el DPSB). Resultado: Conforme · Requiere limpieza · Requiere reparación · ambas.
const MI_INSP = [['FISURAS', 'No', 'reparación', 'fisuras o pérdidas'], ['OXIDO', 'No', 'reparación', 'óxido o deterioro'], ['SEDIMENTO', 'No', 'limpieza', 'barro o sedimento'],
  ['OLOR_TURBIDEZ', 'No', 'limpieza', 'olor o turbidez'], ['FLOTANTE_OK', 'Sí', 'reparación', 'flotante o válvulas con fallas'], ['VENTILACION_MALLA', 'Sí', 'reparación', 'ventilación sin malla'],
  ['INSECTOS', 'No', 'limpieza', 'insectos o restos de animales'], ['ACCESO_SEGURO', 'Sí', 'reparación', 'acceso inseguro']];
function miInspeccion_(cod, x, quien) {
  const G = miGrupo_(cod), R = miLeer_('RESERVORIOS').find(r => r.CODIGO_TANQUE === x.CODIGO_TANQUE && G.cods.indexOf(r.ESTABLECIMIENTO) >= 0);
  if (!R) return { ok: false, mensaje: 'Elegí un tanque o cisterna de la lista.' };
  const fecha = /^\d{4}-\d{2}-\d{2}/.test(x.FECHA || '') ? x.FECHA.slice(0, 10) : miHoy_();
  if (!/^(Sí, en condiciones|Deficiente|No tiene)$/.test(x.TAPA || '')) return { ok: false, mensaje: 'Falta responder cómo está la tapa.' };
  const falta = MI_INSP.filter(q => !/^(Sí|No|No corresponde)$/.test(x[q[0]] || ''));   // 30/10/2026: «No corresponde» (p. ej. malla en tanques sin ventilación)
  if (falta.length) return { ok: false, mensaje: 'Faltan ' + falta.length + ' respuesta(s) del relevamiento.' };
  let limpiar = false, reparar = x.TAPA !== 'Sí, en condiciones'; const prob = reparar ? ['tapa ' + x.TAPA.toLowerCase()] : [];
  MI_INSP.forEach(q => { if (x[q[0]] !== q[1] && x[q[0]] !== 'No corresponde') { prob.push(q[3]); if (q[2] === 'limpieza') limpiar = true; else reparar = true; } });
  const resultado = limpiar && reparar ? 'Requiere limpieza y reparación' : limpiar ? 'Requiere limpieza' : reparar ? 'Requiere reparación' : 'Conforme';
  // 30/10/2026: si ya hay un relevamiento de ese tanque con esa fecha (por ejemplo, un reenvío), se reemplaza en vez de duplicarlo
  const L = miLeer_('AGUA_INSPECCIONES'), prev = L.find(i => i.CODIGO_TANQUE === R.CODIGO_TANQUE && String(i.FECHA).slice(0, 10) === fecha), id = prev ? prev.ID : miId_('INS', R.ESTABLECIMIENTO, L, 'ID');
  const fotos = x.archivo && x.archivo.base64 ? miArchivo_(cod, 'Agua', fecha.slice(0, 4), Object.assign({ nombre: 'Relevamiento_' + R.CODIGO_TANQUE + '_' + fecha }, x.archivo)) : (x.fotoUrl || '');
  const o = { ID: id, FECHA: fecha, ESTABLECIMIENTO: R.ESTABLECIMIENTO, SITIO: R.SITIO, CODIGO_TANQUE: R.CODIGO_TANQUE, TAPA: x.TAPA, CLORO_MG_L: 'Lo mide el DPSB', RESULTADO: resultado,
    PROXIMA_INSPECCION: miSumarMeses_(fecha, 6), FOTOS: fotos, QUIEN: quien + ' · Mi establecimiento', CARGADO: miHoy_(),
    OBSERVACIONES: [prob.length ? 'Problemas: ' + prob.join('; ') + '.' : '', String(x.OBSERVACIONES || '').trim()].filter(Boolean).join(' ') };
  MI_INSP.forEach(q => o[q[0]] = x[q[0]]);
  if (prev) miCambiar_('AGUA_INSPECCIONES', prev.fila, o); else miAgregar_('AGUA_INSPECCIONES', o);
  miCambiar_('RESERVORIOS', R.fila, { TAPA: x.TAPA, ACTUALIZADO: miHoy_() });
  return { ok: true, id: id, resultado: resultado, aviso: resultado === 'Conforme' ? '' : resultado + ': ' + prob.join(', ') + '.' };
}
// Hoja de relevamiento de una dependencia (Formulario 3 / F-AGU-02, versión 0): mapeo y estado de todos sus tanques y cisternas en una sola carga.
// Primero valida todo; después actualiza o da de alta cada tanque (RESERVORIOS) y registra su relevamiento (AGUA_INSPECCIONES) con la hoja firmada.
function miRelevDep_(cod, x, quien) {
  const L = Array.isArray(x.tanques) ? x.tanques : [], G = miGrupo_(cod), R = miLeer_('RESERVORIOS');
  if (!L.length) return { ok: false, mensaje: 'No hay tanques en la hoja.' };
  // 30/10/2026 (Belén): la foto o el PDF de la hoja firmada es opcional
  const fecha = /^\d{4}-\d{2}-\d{2}/.test(x.FECHA || '') ? x.FECHA.slice(0, 10) : miHoy_();
  for (let i = 0; i < L.length; i++) {
    const t = L[i], n = 'Columna ' + (i + 1);
    if (t.CODIGO_TANQUE && !R.some(r => r.CODIGO_TANQUE === t.CODIGO_TANQUE && G.cods.indexOf(r.ESTABLECIMIENTO) >= 0)) return { ok: false, mensaje: n + ': no encontré ' + t.CODIGO_TANQUE + '.' };
    if (!String(t.UBICACION || '').trim()) return { ok: false, mensaje: n + ': falta la ubicación.' };
    if (t.ESTADO !== 'Fuera de uso') { if (!/^(Sí, en condiciones|Deficiente|No tiene)$/.test(t.TAPA || '')) return { ok: false, mensaje: n + ': falta la tapa.' };
      if (MI_INSP.some(q => !/^(Sí|No|No corresponde)$/.test(t[q[0]] || ''))) return { ok: false, mensaje: n + ': faltan respuestas del estado.' }; }
  }
  const url = x.archivo && x.archivo.base64 ? miArchivo_(cod, 'Agua', fecha.slice(0, 4), Object.assign({ nombre: 'Relevamiento_' + String(x.SITIO || 'dependencia').replace(/\s+/g, '_') + '_' + fecha }, x.archivo)) : '';
  const quien2 = quien + (x.RELEVO ? ' (relevó: ' + x.RELEVO + ')' : ''), res = [];
  L.forEach(t => {
    const inv = { SITIO: x.SITIO || '', UBICACION: t.UBICACION, TIPO: t.TIPO || '', USO: t.USO || '', CAPACIDAD_L: t.CAPACIDAD_L || '', MATERIAL: t.MATERIAL || '', ACCESO: t.ACCESO || '', ESTADO: t.ESTADO || 'Activo', quien: quien2 };
    if (t.OBSERVACIONES) inv.OBSERVACIONES = t.OBSERVACIONES;
    if (t.CODIGO_TANQUE) inv.CODIGO_TANQUE = t.CODIGO_TANQUE;
    const g = miGuardarInv_(cod, 'RESERVORIOS', 'CODIGO_TANQUE', /cisterna/i.test(t.TIPO) ? 'C' : 'T', inv); if (!g.ok) throw new Error(g.mensaje);
    if (t.ESTADO === 'Fuera de uso') { res.push(g.codigo + ': fuera de uso'); return; }
    const r = miInspeccion_(cod, Object.assign({}, t, { CODIGO_TANQUE: g.codigo, FECHA: fecha, fotoUrl: url, archivo: null }), quien2); if (!r.ok) throw new Error(r.mensaje);
    res.push(g.codigo + ': ' + r.resultado);
  });
  return { ok: true, aviso: res.join(' · ') };
}
// Formulario 2 firmado (registro de personal designado y capacitado para la limpieza de tanques): queda como documento propio del
// establecimiento (DOCUMENTOS_EST, tema Agua); el que se carga después reemplaza al anterior. Hasta 5 fotos o un PDF.
function miForm2_(cod, x, quien) {
  if (!(x.archivo && x.archivo.base64)) return { ok: false, mensaje: 'Falta la foto o el PDF del Formulario 2 firmado.' };
  return miDocumento_(cod, { TEMA: 'Agua', TIPO: 'Registro', CODIGO: 'Formulario 2', TITULO: 'Registro de personal designado y capacitado (Formulario 2 · limpieza de tanques)',
    FECHA_VIGENCIA: x.FECHA || miHoy_(), archivo: Object.assign({ nombre: 'Formulario_2_personal_designado_' + (x.FECHA || miHoy_()) }, x.archivo), OBSERVACIONES: x.OBSERVACIONES || '' }, quien);
}

// ------------------------------------------------------------------ Plagas
function miPlagaAviso_(cod, x, quien) {
  if (!x.SECTOR) return { ok: false, mensaje: 'Falta el sector.' };
  const C = miLeer_('PLAGAS_CASOS'), est = x.ESTABLECIMIENTO && miGrupo_(cod).cods.indexOf(x.ESTABLECIMIENTO) >= 0 ? x.ESTABLECIMIENTO : cod, caso = miId_('PLG', est, C, 'CASO');
  const url = miArchivo_(cod, 'Plagas', caso, Object.assign({ nombre: 'Aviso_' + caso }, x.archivo || {}));
  miAgregar_('PLAGAS_CASOS', { CASO: caso, ESTABLECIMIENTO: est, SITIO: x.SITIO || '', SECTOR: x.SECTOR, FECHA: x.FECHA || miHoy_(), PLAGA: x.PLAGA || 's/d (revisar)', EVIDENCIA: x.EVIDENCIA || '', CANTIDAD: x.CANTIDAD || '',
    AVISO_DE: quien, ESTADO: 'Abierto', PROXIMA_REVISION: '', ARCHIVO: url, OBSERVACIONES: x.OBSERVACIONES || '', ACTUALIZADO: miHoy_() });
  return { ok: true, caso: caso };
}
// Intervención, seguimiento de eficacia o recorrida preventiva (la recorrida no necesita caso)
// Desde el 12/10/2026 no hay «aviso de aparición»: la primera intervención (CASO = NUEVO) abre el caso.
function miPlagaRegistro_(cod, x, quien) {
  const G = miGrupo_(cod);
  if (!(x.archivo && x.archivo.base64) && !x.fotoUrl) return { ok: false, mensaje: 'Falta la foto del formulario firmado.' };   // 29/12/2026: antes de abrir el caso (si no, cada intento dejaba un caso vacío)
  if (x.TIPO === 'Intervención' && (!x.CASO || x.CASO === 'NUEVO')) {
    if (!x.SECTOR || !x.PLAGA) return { ok: false, mensaje: 'Para el caso nuevo faltan el sector y la plaga.' };
    const C0 = miLeer_('PLAGAS_CASOS'), estN = x.ESTABLECIMIENTO && G.cods.indexOf(x.ESTABLECIMIENTO) >= 0 ? x.ESTABLECIMIENTO : cod, nuevo = miId_('PLG', estN, C0, 'CASO');
    miAgregar_('PLAGAS_CASOS', { CASO: nuevo, ESTABLECIMIENTO: estN, SITIO: x.SITIO || '', SECTOR: x.SECTOR, FECHA: x.FECHA || miHoy_(), PLAGA: x.PLAGA, EVIDENCIA: '', CANTIDAD: '',
      AVISO_DE: quien, ESTADO: 'Abierto', PROXIMA_REVISION: '', ARCHIVO: '', OBSERVACIONES: 'Caso abierto con la primera intervención', ACTUALIZADO: miHoy_() });
    x = Object.assign({}, x, { CASO: nuevo });
  }
  const C = miLeer_('PLAGAS_CASOS'), caso = x.CASO ? C.find(c => c.CASO === x.CASO && G.cods.indexOf(c.ESTABLECIMIENTO) >= 0) : null;
  if (x.TIPO !== 'Recorrida' && !caso) return { ok: false, mensaje: 'Elegí el caso.' };
  const R = miLeer_('PLAGAS_REGISTROS'), est = caso ? caso.ESTABLECIMIENTO : (x.ESTABLECIMIENTO && G.cods.indexOf(x.ESTABLECIMIENTO) >= 0 ? x.ESTABLECIMIENTO : cod), id = miId_('REG', est, R, 'ID');
  const url = x.archivo && x.archivo.base64 ? miArchivo_(cod, 'Plagas', caso ? caso.CASO : 'Recorridas', Object.assign({ nombre: x.TIPO + '_' + id }, x.archivo)) : x.fotoUrl;
  const prox = x.PROXIMA_REVISION || (x.TIPO === 'Intervención' ? Utilities.formatDate(new Date(Date.now() + 7 * 864e5), TZ, 'yyyy-MM-dd') : '');
  miAgregar_('PLAGAS_REGISTROS', { ID: id, CASO: caso ? caso.CASO : '', FECHA: x.FECHA || miHoy_(), TIPO: x.TIPO, ESTABLECIMIENTO: est, SITIO: x.SITIO || (caso ? caso.SITIO : ''), SECTOR: x.SECTOR || (caso ? caso.SECTOR : ''),
    ACCIONES: x.ACCIONES || '', QUIMICO: x.QUIMICO || 'No', PRODUCTO: x.PRODUCTO || '', RESULTADO: x.RESULTADO || '', DECISION: x.DECISION || '', PROXIMA_REVISION: prox, ARCHIVO: url, CARGO: quien, CARGADO: miHoy_(), OBSERVACIONES: x.OBSERVACIONES || '' });
  if (caso) {
    let estado = 'En seguimiento';
    if (x.TIPO === 'Seguimiento' && /cerrar/i.test(x.DECISION || '')) {
      const previo = R.filter(r => r.CASO === caso.CASO && r.TIPO === 'Seguimiento' && regVivo_(r)).pop();   // lo anulado no cuenta
      estado = /sin actividad/i.test(x.RESULTADO || '') && previo && /sin actividad/i.test(previo.RESULTADO) ? 'Cerrado' : 'En seguimiento';
    }
    miCambiar_('PLAGAS_CASOS', caso.fila, { ESTADO: estado, PROXIMA_REVISION: estado === 'Cerrado' ? '' : prox, ACTUALIZADO: miHoy_() });
    return { ok: true, id: id, estado: estado, aviso: /cerrar/i.test(x.DECISION || '') && estado !== 'Cerrado' ? 'El caso se cierra con dos revisiones seguidas «sin actividad»; queda en seguimiento.' : '' };
  }
  return { ok: true, id: id };
}

// ------------------------------------------------------------------ Documentos propios (manuales, guías, POE, protocolos, PTS)
function miDocumento_(cod, x, quien) {
  if (!x.TITULO) return { ok: false, mensaje: 'Falta el título.' };
  const url = x.url || miArchivo_(cod, 'Documentos propios', x.TEMA || 'Otro', Object.assign({ nombre: (x.CODIGO || x.TIPO || 'Documento') }, x.archivo || {}));
  if (!url) return { ok: false, mensaje: 'Falta el archivo (PDF o foto).' };
  miEncabezar_('DOCUMENTOS_EST');
  const G = miGrupo_(cod), D = miLeer_('DOCUMENTOS_EST'), lugar = String(x.LUGAR || '').trim();
  // Si hay uno vigente del mismo lugar con el mismo código o el mismo título, queda reemplazado
  D.filter(d => G.cods.indexOf(d.ESTABLECIMIENTO) >= 0 && d.ESTADO === 'Vigente' && d.LUGAR === lugar && ((x.CODIGO && d.CODIGO === x.CODIGO) || d.TITULO === x.TITULO))
    .forEach(d => miCambiar_('DOCUMENTOS_EST', d.fila, { ESTADO: 'Reemplazado' }));
  const id = miId_('DOC', G.dueno, D, 'ID');
  miAgregar_('DOCUMENTOS_EST', { ID: id, ESTABLECIMIENTO: G.dueno, TEMA: x.TEMA || 'Otro', TIPO: x.TIPO || 'Otro', CODIGO: x.CODIGO || '', TITULO: x.TITULO, VERSION: x.VERSION || '', FECHA_VIGENCIA: x.FECHA_VIGENCIA || '',
    ARCHIVO: url, CARGO: quien, CARGADO: miHoy_(), ESTADO: 'Vigente', OBSERVACIONES: x.OBSERVACIONES || '', FECHA_VENCIMIENTO: x.FECHA_VENCIMIENTO || '', LUGAR: lugar, PUNTO_LEGAJO: x.PUNTO_LEGAJO || '' });
  CacheService.getScriptCache().remove('p_tablero');
  return { ok: true, id: id, url: url };
}
// Formularios y contratos: se leen de Drive una vez cada tanto y se guardan en caché (más rápido, 14.50)
// 30/11/2026: memoria comprimida en partes (cacheGet_/cachePut_ de Portal.gs): lo de más de 100 KB antes no se guardaba
function miCacheJson_(k, seg, fn) { const g = cacheGet_(k); if (g) return g; const v = fn(); if (v && !v.error) cachePut_(k, v, seg); return v; }
function miFormularios_() { return miCacheJson_('mi_formularios', 21600, miFormularios0_); }
function miFormularios0_() {
  const id = PropertiesService.getScriptProperties().getProperty('FORM_CARPETA') || MI_FORM_CARPETA, out = [];
  try { const it = DriveApp.getFolderById(id).getFiles(); while (it.hasNext()) { const f = it.next(); out.push({ nombre: f.getName().replace(/\.pdf$/i, '').replace(/_/g, ' '), url: 'https://drive.google.com/uc?export=download&id=' + f.getId(), ver: f.getUrl() }); } }
  catch (e) { return { error: 'No se pudo leer la carpeta de formularios.', lista: [] }; }
  out.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); return { lista: out };
}

// Contratos y documentación compartida: archivos de la carpeta 08 y de sus subcarpetas (la subcarpeta es el grupo).
// Cada archivo queda visible para quien tenga el enlace (solo lectura), así lo pueden abrir los referentes desde la aplicación.
function miContratos_() { return miCacheJson_('mi_contratos', 3600, miContratos0_); }
function miContratos0_() {
  const id = PropertiesService.getScriptProperties().getProperty('CONTRATOS_CARPETA') || MI_CONTRATOS_CARPETA, out = [];
  const leer = (dir, grupo) => {
    const it = dir.getFiles();
    while (it.hasNext()) { const f = it.next();
      try { if (f.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
      out.push({ grupo: grupo, nombre: f.getName().replace(/\.pdf$/i, '').replace(/_/g, ' '), url: 'https://drive.google.com/uc?export=download&id=' + f.getId(), ver: f.getUrl(), fecha: Utilities.formatDate(f.getLastUpdated(), TZ, 'yyyy-MM-dd') }); }
    const sub = dir.getFolders(); while (sub.hasNext()) { const d = sub.next(); leer(d, d.getName()); }
  };
  try { leer(DriveApp.getFolderById(id), 'General'); } catch (e) { return { error: 'No se pudo leer la carpeta de contratos y documentación.', lista: [] }; }
  out.sort((a, b) => a.grupo.localeCompare(b.grupo, 'es') || a.nombre.localeCompare(b.nombre, 'es')); return { lista: out };
}

// ------------------------------------------------------------------ Tablero: pendientes y datos de cada módulo
function miTablero_(cod, op) { MI_MEMO = {}; try { return miTableroArmar_(cod, op); } finally { MI_MEMO = null; } }
// Manifiestos sin foto para la ficha del portal: se guardan mientras el libro de residuos del establecimiento no cambie (26/12/2026)
function miFotosPend_(cod) {
  let sello = ''; try { sello = DriveApp.getFileById(est_(cod).libro).getLastUpdated().getTime() + '|' + miHoy_(); } catch (e) {}
  const k = 'mi_fotos_' + cod, g = sello ? cjGet_(k) : null; if (g && g.sello === sello) return g.L;
  const L = fotosPendientes_(cod); if (sello) cjPut_(k, { sello: sello, L: L }, 21600);
  return L;
}
function miTableroArmar_(cod, op) { // op.portal: la ficha del portal no necesita formularios, contratos ni biblioteca (más rápido, 14.49)
  const G = miGrupo_(cod), de = l => l.filter(r => G.cods.indexOf(r.ESTABLECIMIENTO) >= 0 && regVivo_(r)), hoy = miHoy_(), P = [];
  const pend = (nivel, tema, texto, detalle, ir) => P.push({ nivel: nivel, tema: tema, texto: texto, detalle: detalle, ir: ir });
  // Red HyS (para «¿Quién sos?»)
  const RC = miRedCods_(cod), red = pTabla_(pBC_().getSheetByName('RED_HYS'), P_RED_COLS.length).filter(r => RC.indexOf(limpio_(r.v[0])) >= 0 && !/baja|inactiv/i.test(String(r.v[12])))
    .map(r => ({ nombre: limpio_(r.v[1]), rol: limpio_(r.v[4]), telefono: limpio_(r.v[7]) })).filter(p => p.nombre);
  // Agua: tanques
  const T = de(miLeer_('RESERVORIOS')).filter(t => !/fuera/i.test(t.ESTADO)), Pm = de(miLeer_('PUNTOS_MUESTREO')).filter(p => !/fuera/i.test(p.ESTADO));
  if (!T.length) pend('wa', 'agua', 'Cargá tus tanques y cisternas', 'Con la hoja de relevamiento por dependencia que completa Mantenimiento: se carga una dependencia por vez y quedan el mapeo y el estado.', 'agua_alta');
  // Relevamiento de estado cada 6 meses (AGUA_INSPECCIONES, también lo carga la app MIP en la red Trelew)
  const sinRel = [], sinLim = [];
  const INS = {}; de(miLeer_('AGUA_INSPECCIONES')).forEach(i => { if (!INS[i.CODIGO_TANQUE] || i.FECHA > INS[i.CODIGO_TANQUE].FECHA) INS[i.CODIGO_TANQUE] = i; });
  const tanques = T.map(t => { const prox = t.PROXIMA_LIMPIEZA || (t.ULTIMA_LIMPIEZA ? miSumarMeses_(t.ULTIMA_LIMPIEZA, t.FRECUENCIA_LIMPIEZA_MESES || 12) : ''), d = miDias_(prox);
    const ui = INS[t.CODIGO_TANQUE], pi = ui ? miSumarMeses_(ui.FECHA, 6) : ''   /* 03/11/2026: relevamiento semestral (Belén); se calcula siempre desde la fecha */, di = miDias_(pi), insp = ui ? { fecha: ui.FECHA, resultado: ui.RESULTADO, proxima: pi } : null;
    if (!/fuera/i.test(t.ESTADO)) { if (!ui || di < 0) sinRel.push(t.CODIGO_TANQUE + (t.SITIO ? ' (' + t.SITIO + ')' : ''));   // se agrupan en un solo pendiente
      if (ui && /limpieza/i.test(ui.RESULTADO) && (!t.ULTIMA_LIMPIEZA || t.ULTIMA_LIMPIEZA < ui.FECHA)) pend('er', 'agua', t.CODIGO_TANQUE + ': el relevamiento pide limpiarlo', ui.FECHA + ' · ' + ui.RESULTADO, 'agua_limpieza');
      if (ui && /reparaci/i.test(ui.RESULTADO)) pend('wa', 'agua', t.CODIGO_TANQUE + ': necesita una reparación', ui.FECHA + ' · ' + String(ui.OBSERVACIONES || '').slice(0, 120), 'agua_insp'); }
    const riego = /riego/i.test(t.USO), est = riego ? 'riego' : !t.ULTIMA_LIMPIEZA ? 'sin' : d < 0 ? 'vencida' : d <= 30 ? 'porvencer' : 'aldia';
    { if (est === 'vencida') pend('er', 'agua', t.CODIGO_TANQUE + ': limpieza vencida', 'Vencía el ' + prox, 'agua_limpieza'); else if (est === 'porvencer') pend('wa', 'agua', t.CODIGO_TANQUE + ': la limpieza vence en ' + d + ' días', t.UBICACION, 'agua_limpieza'); else if (est === 'sin') sinLim.push(t.CODIGO_TANQUE); }
    return { codigo: t.CODIGO_TANQUE, est: t.ESTABLECIMIENTO, sitio: t.SITIO, ubicacion: t.UBICACION, tipo: t.TIPO, uso: t.USO, capacidad: t.CAPACIDAD_L, material: t.MATERIAL, inv: t.ESTADO, tapa: t.TAPA, acceso: t.ACCESO, quienLimpia: t.QUIEN_LIMPIA,
      frecuencia: t.FRECUENCIA_LIMPIEZA_MESES, ultima: t.ULTIMA_LIMPIEZA, proxima: prox, estado: est, obs: t.OBSERVACIONES, insp: insp }; });
  if (sinRel.length) pend('wa', 'agua', sinRel.length === 1 ? sinRel[0] + ': falta el relevamiento de estado' : sinRel.length + ' tanques o cisternas sin relevamiento de estado al día', (sinRel.length > 1 ? sinRel.join(', ') + ' · ' : '') + 'Se hace cada 6 meses con la hoja de relevamiento por dependencia', 'agua_insp');
  if (sinLim.length) pend('wa', 'agua', sinLim.length === 1 ? sinLim[0] + ': sin limpieza registrada' : sinLim.length + ' tanques o cisternas sin limpieza registrada', (sinLim.length > 1 ? sinLim.join(', ') + ' · ' : '') + 'Cargá la última que se hizo, con el formulario firmado', 'agua_limpieza');
  // Agua: canillas y análisis
  // 24/12/2026: del libro de agua (AguaLab.gs). Si no se puede leer, se avisa; no se da por al día
  const f0 = f => String(f || '').split('-').reverse().join('/'); let lab = [], labError = '';
  try { lab = aguaLabLugares_().filter(x => G.cods.indexOf(x.cod) >= 0); } catch (e) { labError = e.message; }
  if (labError) pend('wa', 'agua', 'No se pudo leer el libro de agua', 'Los análisis no se muestran: ' + labError, 'agua_analisis');
  { const por = e => lab.filter(x => aguaLabEstado_(x, hoy) === e), junta = (e, nivel, uno, varios, det) => { const l = por(e); if (l.length) pend(nivel, 'agua', l.length === 1 ? l[0].lugar + ': ' + uno : l.length + ' lugares ' + varios, l.map(det).join(' · '), 'agua_analisis'); };
    por('noapta').forEach(x => pend('er', 'agua', x.lugar + ': agua NO APTA', 'Canillas: ' + (aguaLabNoAptas_(x) || 's/d') + ' · limpiar, desinfectar y tomar nueva muestra antes del ' + (f0(aguaLabIso_(x.limite)) || 's/d'), 'agua_analisis'));
    junta('vencida', 'er', 'análisis bacteriológico vencido', 'con el análisis bacteriológico vencido', x => x.lugar + ' (venció el ' + f0(aguaLabIso_(x.parcial)) + ')');
    junta('sin', 'wa', 'sin análisis bacteriológico registrado', 'sin análisis bacteriológico registrado', x => x.lugar);
    junta('porvencer', 'wa', 'el bacteriológico vence en 30 días o menos', 'con el bacteriológico por vencer', x => x.lugar + ' (' + f0(aguaLabIso_(x.parcial)) + ')');
    junta('esperando', 'ok', 'esperando el resultado del laboratorio', 'esperando el resultado del laboratorio', x => x.lugar + ' (muestra del ' + f0(aguaLabIso_(x.ultimo)) + ')'); }
  const puntos = Pm.map(p => ({ codigo: p.CODIGO_PUNTO, est: p.ESTABLECIMIENTO, sitio: p.SITIO, ubicacion: p.UBICACION, tanque: p.TANQUE_ASOCIADO, fuente: p.FUENTE, uso: p.USO, inv: p.ESTADO }));   // inventario de canillas, sin resultados
  // Plagas
  const C = de(miLeer_('PLAGAS_CASOS')).filter(c => c.ESTADO !== 'Cerrado');
  C.forEach(c => { const d = miDias_(c.PROXIMA_REVISION);
    if (!c.PROXIMA_REVISION) pend('wa', 'plagas', c.CASO + ': falta la intervención', c.PLAGA + ' · ' + c.SECTOR, 'plagas_intervencion');
    else if (d <= 0) pend(d < 0 ? 'er' : 'wa', 'plagas', c.CASO + ': revisión de eficacia ' + (d < 0 ? 'atrasada' : 'hoy'), c.PLAGA + ' · ' + c.SECTOR, 'plagas_seguimiento'); });
  // Residuos: auditoría interna del mes (Auditoria.gs · 24/12/2026, Belén: una vez por mes, ella o Macarena)
  try { if (hoy >= audInternaDesde_() && audInternaToca_(cod)) { const e = audInternaMes_(cod, hoy.slice(0, 7));
    if (e !== 'hecha') pend('wa', 'residuos', e ? 'Auditoría interna del mes sin terminar' : 'Auditoría interna del mes sin hacer', e ? 'Seguí donde la dejaste' : 'Recorrida corta de residuos, desde el celular', 'auditoria'); } } catch (e) {}
  // Residuos: manifiestos sin foto (recordatorio; desde 2027 bloquea la carga pasado el día límite)
  try { const mesHoy = hoy.slice(0, 7);
    (op && op.portal ? miFotosPend_(cod) : fotosPendientes_(cod)).forEach(p => { const vencido = hoy > p.limite, regla = p.mes >= FOTO_REGLA_DESDE;
      pend(vencido ? 'er' : p.mes < mesHoy ? 'wa' : 'ok', 'residuos', p.n + ' manifiesto(s) de ' + p.nombre + ' sin foto',
        (vencido ? (regla ? 'Venció el ' + p.limite.split('-').reverse().join('/') + ': no se pueden cargar manifiestos nuevos hasta subirlas' : 'Venció el ' + p.limite.split('-').reverse().join('/')) : 'Subilas antes del ' + p.limite.split('-').reverse().join('/')) +
        ' · desde «Mis registros» o con el lote .zip del mes', 'fotos'); }); } catch (e) {}
  // Documentos propios con vencimiento cargado: vencidos y por vencer (60 días)
  de(miLeer_('DOCUMENTOS_EST')).filter(d => d.ESTADO === 'Vigente' && d.FECHA_VENCIMIENTO).forEach(d => { const dd = miDias_(d.FECHA_VENCIMIENTO), n = (d.CODIGO ? d.CODIGO + ' · ' : '') + d.TITULO;
    if (dd < 0) pend('er', 'documentos', n + ': vencido', 'Venció el ' + d.FECHA_VENCIMIENTO.split('-').reverse().join('/') + ' · cargá la versión nueva', 'documentos');
    else if (dd <= 60) pend('wa', 'documentos', n + ': vence en ' + dd + ' días', 'Revisalo y cargá la versión nueva cuando esté lista', 'documentos'); });
  // Tareas que asigna HyS con plazo (BASE COMÚN › TAREAS_HYS, 03/11/2026): «Urgente» para la persona de PARA
  try { thPendientes_(G, P); } catch (e) {}
  const orden = { er: 0, wa: 1, ok: 2 }; P.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
  const docs = de(miLeer_('DOCUMENTOS_EST')).filter(d => d.ESTADO === 'Vigente' && d.PUNTO_LEGAJO !== 'L')   // el legajo armado tiene datos personales: solo en el portal
    .map(d => ({ id: d.ID, tema: d.TEMA, tipo: d.TIPO, codigo: d.CODIGO, titulo: d.TITULO, version: d.VERSION, vigencia: d.FECHA_VIGENCIA, vence: d.FECHA_VENCIMIENTO, url: d.ARCHIVO, cargado: d.CARGADO }));
  const E = pBC_().getSheetByName('ESTABLECIMIENTOS'), EH = E.getRange(5, 1, 1, E.getLastColumn()).getValues()[0].map(String), ef = pTabla_(E, EH.length).find(r => limpio_(r.v[0]) === G.dueno), ev = c => ef && EH.indexOf(c) >= 0 ? limpio_(ef.v[EH.indexOf(c)]) : '';
  const carpeta = ev('CARPETA'), rapido = !!(op && op.portal), F = rapido ? { lista: [] } : miFormularios_(), CT = rapido ? { lista: [] } : miContratos_();
  // 03/11/2026 (Belén): muestreos del laboratorio provincial (DPSB) de la red del establecimiento, los mismos del portal
  // (libro «Agua · Tablero de análisis de laboratorio», AguaLab.gs). Solo para ver: el pedido al DPSB lo hace HyS.
  lab = lab.map(x => ({ lugar: x.lugar, red: x.red, ultimo: x.ultimo, muestras: x.muestras, situacion: aguaLabEstado_(x, hoy), bact: aguaLabIso_(x.bact), fq: aguaLabIso_(x.fq),
    noAptas: x.noAptas, que: x.que, aviso: x.aviso, limite: x.limite, parcial: x.parcial, completo: x.completo, tanques: x.tanques || null, res: x.res || [] }));
  return { ok: true, est: cod, dueno: G.dueno, grupo: G.cods, red: red, pendientes: P, lab: lab, labError: labError, tanques: tanques, puntos: puntos, casos: C.map(c => ({ caso: c.CASO, est: c.ESTABLECIMIENTO, sitio: c.SITIO, sector: c.SECTOR, fecha: c.FECHA, plaga: c.PLAGA, estado: c.ESTADO, proxima: c.PROXIMA_REVISION })),
    documentos: docs, biblioteca: !rapido && typeof bibPara_ === 'function' ? bibPara_(G.dueno) : [], formularios: F.lista, formulariosError: F.error || '', contratos: CT.lista, contratosError: CT.error || '', carpeta: /^https?:/.test(carpeta) ? carpeta : (carpeta ? 'https://drive.google.com/drive/folders/' + carpeta : ''),
    accidentes: typeof accActivo_ === 'function' ? accActivo_(cod) : false,   // pestaña Personal (Modulo4.gs)
    poe: { limpieza: ev('POE_LIMPIEZA_TANQUES') || 'Provincial (DPSB)', muestra: ev('POE_TOMA_MUESTRA') || 'Provincial (DPSB)' }, sitios: miSitios_(cod), hoy: hoy,
    form2: (docs.filter(d => d.codigo === 'Formulario 2' && d.tema === 'Agua').pop() || null) };
}
// ------------------------------------------------------------------ TAREAS QUE ASIGNA HyS (03/11/2026, pedido de Belén)
// BASE COMÚN › TAREAS_HYS: una fila por tarea, editable a mano o desde el portal (Datos · editar todo). Aparece como «Urgente» arriba de
// «Lo que tenés pendiente» en «Mi establecimiento» del ESTABLECIMIENTO, solo para quien se llama como PARA (vacío = todos los que tienen
// el MODULO; Higiene y Seguridad la ve siempre). PLAZO y PLAZO_2 (segundo plazo, opcional). ESTADO = Hecha la saca de la lista.
// Si MODULO = Incendio, muestra cuántos extintores hay cargados en el lugar (SITIO vacío = todo el establecimiento) y cuántos se cargaron desde la fecha CREADO.
// 24/11/2026 (Belén, 2.ª parte): REGISTRO también puede ser un extintor, hidrante o pulsador («Extintor 57» = puesto, o el ID EXT-HMH-055) o un
// siniestro («Siniestro <N.º CH>»): «Ver y revisar» abre su ficha con el aviso. Toda tarea se cierra desde «Mi establecimiento» con «✅ Listo».
// Al guardar la corrección del equipo (i_ext_editar) o del siniestro (m_accidente op corregir), la tarea se cierra sola con «Lo corrigió».
// 24/11/2026 (Belén): PARA admite varias personas separadas por coma (ej.: «Melani, Macarena»). REGISTRO (opcional) apunta a un registro
// cargado para que lo revisen (ej.: «Manifiesto 133074»): en «Mis registros» ese registro aparece primero, marcado, con «Corregir» y
// «Está correcto como se cargó». Cualquiera de las dos cierra la tarea (ESTADO = Hecha) y deja en OBSERVACIONES quién, cuándo y qué hizo.
const TH_H = ['ID', 'ESTABLECIMIENTO', 'SITIO', 'PARA', 'MODULO', 'TAREA', 'DETALLE', 'PLAZO', 'PLAZO_2', 'ESTADO', 'CREADO', 'OBSERVACIONES', 'REGISTRO'];
const TH_IR = { incendio: 'incendio', residuos: 'fotos', agua: 'agua_alta', plagas: 'plagas_intervencion', documentos: 'documentos', siniestros: 'siniestros', accidentes: 'siniestros' };
function thHoja_() {
  const ss = pBC_(); let sh = ss.getSheetByName('TAREAS_HYS'); if (sh) return sh;
  sh = ss.insertSheet('TAREAS_HYS');
  encabezar_(sh, 'Tareas que asigna Higiene y Seguridad', 'Una fila por tarea. Aparece como «Urgente» en «Lo que tenés pendiente» de Mi establecimiento del ESTABLECIMIENTO, para la persona de PARA (vacío = todos los que tienen el MODULO). PLAZO_2: segundo plazo (opcional). Para sacarla: ESTADO = Hecha (no borrar la fila).', TH_H,
    ['Lo pone el sistema o a mano (TH-001…).', 'Código (HMH, HZT…).', 'Lugar (opcional): como en SITIOS.', 'Nombre de la persona (opcional; varias, separadas por coma).', 'Incendio · Residuos · Agua · Plagas · Documentos · Siniestros', 'Qué hay que hacer (corto).', 'Más detalle (opcional).', 'dd/mm/aaaa', 'dd/mm/aaaa (opcional)', 'Abierta · Hecha', 'dd/mm/aaaa', 'Al cerrarla, el sistema anota quién, cuándo y qué hizo.', 'Registro a revisar (opcional). Ej.: Manifiesto 133074 · Extintor 57 (puesto) o EXT-HMH-055 · Siniestro <N.º CH>']);
  lista_(sh, 4, 500, ['Incendio', 'Residuos', 'Agua', 'Plagas', 'Documentos', 'Siniestros']); lista_(sh, 9, 500, ['Abierta', 'Hecha']);
  sh.getRange(6, 8, 500, 2).setNumberFormat('dd/mm/yyyy'); sh.getRange(6, 11, 500, 1).setNumberFormat('dd/mm/yyyy');
  return sh;
}
const thISO_ = v => { if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd'); const s = limpio_(v); let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return m[0];
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; };
const thTxt_ = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
function thPendientes_(G, P) {
  const sh = pBC_().getSheetByName('TAREAS_HYS'); if (!sh) return;
  pTabla_(sh, TH_H.length).forEach(r => { const o = {}; TH_H.forEach((h, i) => o[h] = r.v[i]);
    const cod = limpio_(o.ESTABLECIMIENTO), esAviso = /^aviso/i.test(limpio_(o.MODULO));
    // MODULO = «Aviso» (27/11/2026, pedido de Belén): nota en rojo para la persona de PARA que se lee una vez y desaparece (botón «Entendido» → ESTADO = Hecha).
    // Con ESTABLECIMIENTO vacío o «Todos» aparece en cualquier establecimiento en que entre esa persona.
    if (!/^abierta/i.test(limpio_(o.ESTADO) || 'Abierta') || !limpio_(o.TAREA) || (!(esAviso && (!cod || /^todos/i.test(cod))) && G.cods.indexOf(cod) < 0)) return;
    if (esAviso) { P.push({ aviso: true, nivel: 'er', tema: 'aviso', texto: limpio_(o.TAREA), detalle: limpio_(o.DETALLE), para: limpio_(o.PARA), hys: true, id: limpio_(o.ID), est: cod, tarea: limpio_(o.TAREA), info: limpio_(o.DETALLE) }); return; }
    const p1 = thISO_(o.PLAZO), p2 = thISO_(o.PLAZO_2), d1 = miDias_(p1), d2 = miDias_(p2), tema = limpio_(o.MODULO).toLowerCase();
    const plazo = !p1 ? '' : d1 >= 0 ? 'Plazo: ' + thTxt_(p1) + (d1 === 0 ? ' (hoy)' : d1 === 1 ? ' (mañana)' : ' (faltan ' + d1 + ' días)') + (p2 ? ' · segundo plazo: ' + thTxt_(p2) : '')
      : p2 && d2 >= 0 ? 'Venció el primer plazo (' + thTxt_(p1) + '). Último plazo: ' + thTxt_(p2) + (d2 === 0 ? ' (hoy)' : ' (faltan ' + d2 + ' días)')
      : 'Plazo vencido el ' + thTxt_(p2 || p1);
    let avance = '';
    if (tema === 'incendio' && typeof incLeer_ === 'function') { try { const desde = thISO_(o.CREADO), sit = limpio_(o.SITIO);
      // Solo extintores (25/11/2026, pedido de Belén): los hidrantes y los pulsadores no cuentan en «Cargados»; solo los del establecimiento (y del lugar, si la tarea lo dice).
      const L = incLeer_('EXTINTORES', INC.H_EXT).filter(e => limpio_(e.ESTABLECIMIENTO) === cod && (!sit || sinTildes_(e.SITIO) === sinTildes_(sit)) && !/baja/i.test(e.ESTADO) && (typeof incEq_ !== 'function' || incEq_(e) === 'Extintor'));
      const nuevos = desde ? L.filter(e => /alta/i.test(String(e.CAMBIOS || '')) && String(e.CAMBIOS || '').split('\n').some(l => /: Alta/.test(l) && thISO_(l.slice(0, 10)) >= desde)).length : 0;
      avance = 'Extintores cargados: ' + L.length + (desde ? ' (' + nuevos + ' desde el ' + thTxt_(desde) + ')' : ''); } catch (e) {} }
    P.push({ nivel: 'er', tema: tema, texto: '⚠️ ' + limpio_(o.TAREA) + (limpio_(o.SITIO) ? ' · ' + limpio_(o.SITIO) : ''), detalle: [plazo, avance, limpio_(o.DETALLE)].filter(Boolean).join(' · '),
      ir: TH_IR[tema] || '', para: limpio_(o.PARA), hys: true, id: limpio_(o.ID), est: cod, tarea: limpio_(o.TAREA), info: limpio_(o.DETALLE), registro: limpio_(o.REGISTRO) });
  });
}
// ¿El texto de REGISTRO («Manifiesto 133074», «Certificado 5521», o el ID de la carga) apunta a este registro de «Mis registros»?
function thApunta_(ref, r) {
  const s = sinTildes_(ref).toLowerCase(); if (!s || !r) return false;
  if (r.tipo && s.indexOf(String(r.tipo).toLowerCase()) !== 0 && s.indexOf(String(r.id || '').toLowerCase()) < 0) return false;
  const num = String(r.nro || (r.datos && (r.datos.nro || r.datos.ncert)) || '').trim(), numRe = num.toLowerCase().replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  return (num && new RegExp('(^|\\D)' + numRe + '(\\D|$)').test(s)) || (r.id && s.indexOf(String(r.id).toLowerCase()) >= 0);
}
// Cerrar una tarea desde «Mi establecimiento»: x = { id, resultado ('Está correcto como se cargó' | 'Lo corrigió'), comentario }
function thCerrar_(cod, x, quien) {
  const sh = pBC_().getSheetByName('TAREAS_HYS'); if (!sh) return { ok: false, mensaje: 'No encontré la hoja de tareas.' };
  const G = miGrupo_(cod), id = limpio_(x.id), fila = pTabla_(sh, TH_H.length).find(r => limpio_(r.v[0]) === id && (G.cods.indexOf(limpio_(r.v[1])) >= 0 || (/^aviso/i.test(limpio_(r.v[4])) && (!limpio_(r.v[1]) || /^todos/i.test(limpio_(r.v[1]))))));
  if (!fila) return { ok: false, mensaje: 'No encontré esa tarea.' };
  if (/^hecha/i.test(limpio_(fila.v[9]))) return { ok: true, aviso: 'La tarea ya estaba cerrada.' };
  thMarcar_(sh, fila, quien, limpio_(x.resultado) || 'Hecha', limpio_(x.comentario));
  return { ok: true };
}
// Al corregir un registro desde «Mis registros» (Registros.gs › regCorregir_), se cierran las tareas abiertas que apuntaban a él
function thCerrarPorRegistro_(cod, r, quien, resultado) {
  const sh = pBC_().getSheetByName('TAREAS_HYS'); if (!sh) return 0;
  const G = miGrupo_(cod); let n = 0;
  pTabla_(sh, TH_H.length).forEach(f => { if (/^hecha/i.test(limpio_(f.v[9])) || G.cods.indexOf(limpio_(f.v[1])) < 0 || !thApunta_(f.v[12], r)) return; thMarcar_(sh, f, quien, resultado, ''); n++; });
  return n;
}
function thMarcar_(sh, fila, quien, resultado, comentario) {
  const hoy = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy'), previa = limpio_(fila.v[11]);
  const nota = hoy + ' · ' + (quien || 's/d') + ': ' + resultado + (comentario ? ' («' + comentario + '»)' : '');
  sh.getRange(fila.fila, 10).setValue('Hecha'); sh.getRange(fila.fila, 12).setValue(previa ? previa + ' · ' + nota : nota);
  pHistorial_(pBC_(), [[new Date(), 'TAREAS_HYS', limpio_(fila.v[1]), 'ESTADO · ' + limpio_(fila.v[0]), 'Abierta', 'Hecha · ' + resultado, quien || 's/d']]);
  if (typeof pcBump_ === 'function') pcBump_();
}
// Ejecutar una vez desde el editor: crea la hoja y carga las dos tareas de Melani del 03/11/2026 (no duplica)
function cargarTareasMelani3nov() {
  const sh = thHoja_(), ya = pTabla_(sh, TH_H.length).map(r => limpio_(r.v[0]));
  const filas = [['TH-001', 'HMH', '', 'Melani', 'Incendio', 'Cargar todos los extintores del HMH', 'Con N.º de puesto (el cartel), planta, sector, inventario y las 3 fotos.', new Date('2026-11-06T12:00:00'), new Date('2026-11-12T12:00:00'), 'Abierta', new Date('2026-11-03T12:00:00'), ''],
    ['TH-002', 'HZT', 'Ambulancias', 'Melani', 'Incendio', 'Cargar los extintores de las ambulancias', 'Un extintor por ambulancia: en «Dónde está» poné la patente o el número de móvil.', new Date('2026-11-06T12:00:00'), new Date('2026-11-12T12:00:00'), 'Abierta', new Date('2026-11-03T12:00:00'), '']].filter(f => ya.indexOf(f[0]) < 0);
  if (filas.length) sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, filas.length, TH_H.length).setValues(filas);
  if (typeof pcBump_ === 'function') pcBump_();
  Logger.log(filas.length + ' tarea(s) cargada(s) en BASE COMÚN › TAREAS_HYS.'); return filas.length;
}
