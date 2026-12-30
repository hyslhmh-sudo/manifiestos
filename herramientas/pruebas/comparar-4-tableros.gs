// Tableros: lo que da la versión publicada (nombre original) contra lo nuevo (nombre terminado en N_), y cada parte por separado
const U_REAL_ = Utilities;
function PERFIL_ESCENAS_(P, olvida) {
  globalThis.Utilities = new Proxy({}, { get: (o, k) => k === 'formatDate' ? (d, z, f) => z !== TZ ? U_REAL_.formatDate(d, z, f) : f === 'yyyy-MM-dd' ? fISO_(d) : f === 'dd/MM/yyyy' ? fDMA_(d) : f === "yyyy-MM-dd'T'HH:mm" ? fISOh_(d) : U_REAL_.formatDate(d, z, f) : typeof U_REAL_[k] === 'function' ? U_REAL_[k].bind(U_REAL_) : U_REAL_[k] });
  const limpia = s => String(s).replace(/"(actualizado|calculado|segundos|personalAl|huella)":("[^"]*"|[\d.]+)/g, ''), ig = (n, a, b) => { a = limpia(a); b = limpia(b); let i = 0; if (a !== b) while (a[i] === b[i]) i++; P(n + (a === b ? ' IGUAL ' + a.length : ' DISTINTO en ' + i + ' «' + a.slice(Math.max(0, i - 60), i + 80) + '» «' + b.slice(Math.max(0, i - 60), i + 80) + '»'), () => 0); };
  const J = JSON.stringify, N = {}, sinCache = () => { pcBump_N_(); PCG_N_ = ''; CAPS_SELLO_N_ = null; };
  sinCache(); olvida(['caps_dnis', 'caps_res']);
  P('NUEVO resumen', () => N.resumen = J(pResumen_N_(false))); P('NUEVO ficha', () => N.ficha = J(pFicha_N_('HMH', false)));
  P('NUEVO parte 1', () => N.p1 = tbTablero_N_(false, 1)); P('NUEVO parte 2', () => N.p2 = tbTablero_N_(false, 2)); P('NUEVO parte 3', () => N.p3 = tbTablero_N_(false, 3));
  P('NUEVO rem', () => N.rem = J(remRed_N_(false))); P('NUEVO inc', () => N.inc = J(incTablero_N_(false))); P('NUEVO rnov', () => N.rnov = J(rnovAvisos_N_())); P('NUEVO dac', () => N.dac = J(dacAvisos_N_()));
  P('NUEVO restab', () => N.res = J(resTablero_N_(false))); P('NUEVO diag', () => N.diag = J(pDiagTablero_N_())); P('NUEVO equipo', () => N.eq = J(eqActividad_N_(false))); P('NUEVO mipyv', () => { olvida(['mipyv']); N.mip = J(plagMipyv_N_()); });
  P('con memoria: 1', () => tbTablero_N_(false, 1)); P('con memoria: restab', () => resTablero_N_(false));
  PCG_N_ = ''; olvida(['p_tablero', 'p_resumen', 'res_tablero3', 'rem_red', 'inc_tablero', 'rnov_avisos', 'dac_avisos', 'mipyv', 'eq_act', 'diag_tablero', 'p_ficha_HMH', 'p_resumen_trab', 'caps_dnis', 'caps_res']);
  let T; P('viejo tablero', () => T = tbTablero_(true)); const X = Object.assign({}, N.p1, N.p3, { acciones: N.p1.acciones.concat(N.p2.acciones, N.p1.accAgua), plagas: N.p1.plagas.concat(N.p2.plagas) });
  Object.keys(T).filter(k => !/^(actualizado|calculado)$/.test(k)).forEach(k => ig('tablero.' + k, J(T[k]), J(X[k])));
  ig('rem', J(remRed_(true)), N.rem); ig('inc', J(incTablero_(true)), N.inc); ig('rnov', J(rnovAvisos_()), N.rnov); ig('dac', J(dacAvisos_()), N.dac); ig('restab', J(resTablero_(true)), N.res); ig('mipyv', J(plagMipyv_()), N.mip);
  ig('resumen', J(pResumen_('todo')), N.resumen); ig('ficha', J(pFicha_('HMH', true)), N.ficha); ig('diag', J(pDiagTablero_()), N.diag); ig('equipo', J(eqActividad_(true)), N.eq);
  olvida(['p_tablero', 'p_resumen', 'res_tablero3', 'rem_red', 'inc_tablero', 'rnov_avisos', 'dac_avisos', 'mipyv', 'eq_act', 'diag_tablero', 'p_ficha_HMH', 'p_resumen_trab', 'caps_dnis', 'caps_res']);
}
