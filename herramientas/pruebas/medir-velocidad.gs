// Mide cuánto tarda cada parte del portal. Solo lee. Pegar al final de Ergonomia.gs en el editor, ejecutar y sacar (no publicar).
function medirVelTemporal() {
  const L = []; const T = (n, f) => { const t = Date.now(); let r = ''; try { r = f(); } catch (e) { r = 'ERR ' + e.message; } L.push(n + ': ' + (Date.now() - t) + ' ms' + (typeof r === 'number' || typeof r === 'string' ? ' [' + String(r).slice(0, 90) + ']' : '')); return r; };
  const d = new Date(); T('formatDate x2000', () => { for (let i = 0; i < 2000; i++) Utilities.formatDate(new Date(d.getTime() - i * 864e5), TZ, 'yyyy-MM-dd'); return 0; });
  T('getters x2000', () => { let s; for (let i = 0; i < 2000; i++) { const x = new Date(d.getTime() - i * 864e5); s = x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate() + x.getHours(); } return s; });
  T('zona', () => Session.getScriptTimeZone());
  const ss = T('mip abrir', () => plagMipyvLibro_());
  ['establecimientos', 'visitas', 'intervenciones_mipyv', 'trabajos_saneamiento', 'seguimientos_vencidos', 'solicitudes', 'cierres_casos', 'avances_saneamiento', 'tareas_hys', 'TODO LO CARGADO', 'JORNADAS'].forEach(h => {
    T('mip crudo ' + h, () => { const s = ss.getSheetByName(h); if (!s) return 'no'; const v = s.getRange(1, 1, Math.max(1, s.getLastRow()), s.getLastColumn()).getValues(); let f = 0; v.forEach(r => r.forEach(c => { if (c instanceof Date) f++; })); return v.length + 'x' + v[0].length + ' fechas ' + f; });
    T('mip tabla ' + h, () => plagTabla_(ss, h).length); });
  T('mip api', () => { const a = plagMipyvApi_(); return JSON.stringify(a).length; });
  const E = T('est_', () => est_('HMH')); const lb = T('libro HMH', () => SpreadsheetApp.openById(E.libro));
  T('leerManifiestos', () => leerManifiestos_(lb).length); T('leerCertificados', () => leerCertificados_(lb).length); T('fotosPend', () => fotosPendientes_('HMH', lb).length); T('fotosBloqueo', () => fotosBloqueo_('HMH', lb)); T('remEst', () => { remEst_('HMH'); return 0; });
  T('config total', () => { config_('HMH'); return 0; });
  MI_MEMO = {}; ['RESERVORIOS', 'PUNTOS_MUESTREO', 'AGUA_INSPECCIONES', 'PLAGAS_CASOS', 'DOCUMENTOS_EST'].forEach(h => T('mi ' + h, () => miLeer_(h).length)); MI_MEMO = null;
  T('mi grupo', () => { miGrupo_('HMH'); return 0; }); T('agua lugares', () => aguaLabLugares_().length); T('mi aud', () => { audInternaToca_('HMH'); audInternaMes_('HMH', '2026-12'); return 0; }); T('mi formularios', () => { miFormularios_(); return 0; }); T('mi contratos', () => { miContratos_(); return 0; }); T('mi bib', () => { bibPara_('HMH'); return 0; }); T('mi accidentes', () => { accActivo_('HMH'); return 0; }); T('mi sitios', () => { miSitios_('HMH'); return 0; });
  T('m_tablero total', () => { miTablero_('HMH'); return 0; });
  const bt = T('bt abrir', () => pBT_()); T('bt hojas', () => bt.getSheets().length); T('bt caps_res', () => Object.keys(pDiagCapResiduos_()).length); T('bt una hoja', () => { pDiagCapacitacion_('HMH', bt); return 0; }); T('bt TODOS', () => { const s = bt.getSheetByName('TODOS'); return s.getRange(6, 1, s.getLastRow() - 5, 22).getValues().length; });
  const D = T('rad datos', () => radDatos_()); T('rad sello', () => DriveApp.getFileById(bt.getId()).getLastUpdated().getTime()); T('rad sug', () => { radSugeridas_('HMH'); return 0; }); T('rad cruce', () => { radCruce_('HMH', D.per.filter(p => p.ESTABLECIMIENTO === 'HMH')); return 0; }); T('rad conbase', () => { radConBase_(D.per.filter(p => p.ESTABLECIMIENTO === 'HMH')); return 0; }); T('rad carpetas', () => { radCarpetaEst_('HMH').getUrl(); radCarpetaEst_('HMH', ['Dosimetría']).getUrl(); return 0; });
  T('tb tablero', () => { tbTablero_(false); return 0; }); T('tb rem', () => { remRed_(false); return 0; }); T('tb inc', () => { incTablero_(false); return 0; }); T('tb resnov', () => { rnovAvisos_(); return 0; }); T('tb desv', () => { dacAvisos_(); return 0; });
  T('sin est', () => { portalAccion_({ accion: 'p_sin_est', datos: { cod: 'HMH' } }); return 0; }); T('ind tabla', () => { portalAccion_({ accion: 'p_ind_tabla', datos: {} }); return 0; }); T('cv comparar', () => { portalAccion_({ accion: 'p_cv_comparar', datos: {} }); return 0; });
  Logger.log(L.join('\n'));
}
