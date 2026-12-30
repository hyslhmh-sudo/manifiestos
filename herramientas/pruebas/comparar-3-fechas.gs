// Compara las respuestas con Utilities.formatDate y con la cuenta directa, y mide por función
function PERFIL_ESCENAS_(P, olvida) {
  const U = Utilities, R = {}, notas = [], limpia = s => s.replace(/"(actualizado|calculado|segundos)":("[^"]*"|[\d.]+)/g, '');
  const rapido = new Proxy({}, { get: (o, k) => k === 'formatDate' ? (d, z, f) => z !== TZ ? U.formatDate(d, z, f) : f === 'yyyy-MM-dd' ? fISO_(d) : f === 'dd/MM/yyyy' ? fDMA_(d) : f === "yyyy-MM-dd'T'HH:mm" ? fISOh_(d) : U.formatDate(d, z, f) : typeof U[k] === 'function' ? U[k].bind(U) : U[k] });
  const E = { fotos: () => fotosPendientes_('HMH'), man: () => leerManifiestos_(SpreadsheetApp.openById(est_('HMH').libro)), rem: () => remRed_(true), restab: () => resTablero_(true), mi: () => miTablero_('HMH', { portal: true }), mimov: () => miTablero_('HMH', {}), reg: () => regListar_('HMH', true, 24), resumen: () => pResumen_(true), rad: () => { olvida(['rad_base_exp']); return radDetalle_N_('HMH'); }, tb: () => tbTablero_(true) };
  Object.keys(E).forEach(k => { globalThis.Utilities = U; if (k !== 'tb') P('viejo ' + k, () => R[k] = JSON.stringify(E[k]())); });
  globalThis.Utilities = rapido;
  Object.keys(E).forEach(k => { let y; P('NUEVO ' + k, () => y = JSON.stringify(E[k]())); if (k === 'tb') return; const a = limpia(R[k] || ''), b = limpia(y || ''); let i = 0; if (a !== b) while (a[i] === b[i]) i++; P(k + (a === b ? ' IGUAL ' + a.length : ' DISTINTO en ' + i + ' «' + a.slice(i - 40, i + 60) + '» «' + b.slice(i - 40, i + 60) + '»'), () => 0); });
  globalThis.Utilities = U;
}
