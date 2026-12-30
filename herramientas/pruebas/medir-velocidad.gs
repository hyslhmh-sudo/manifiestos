
function medirVelTemporal() {
  const L = []; const T = (n, f) => { const t = Date.now(); let r = ''; try { r = f(); } catch (e) { r = 'ERR ' + e.message; } L.push(n + ': ' + (Date.now() - t) + ' ms' + (typeof r === 'number' || typeof r === 'string' ? ' [' + String(r).slice(0, 700) + ']' : '')); return r; };
  const bt = pBT_(), T0 = bt.getSheetByName('TODOS'), filas = T('TODOS', () => T0.getRange(6, 1, T0.getLastRow() - 5, 22).getValues());
  const P = T('persIndice', () => persIndice_());
  T('conteo', () => 'todos ' + filas.length + ' hojas ' + P.length);
  // comparación por hoja: DNI, estado, función y servicio, en el mismo orden
  const a = {}, b = {}; const sel = [0, 1, 2, 3, 5, 6, 7, 19]; const k = v => sel.map(j => String(v[j] == null ? '' : v[j])).join('¦');
  P.forEach(x => (a[x.hoja] = a[x.hoja] || []).push(k(x.v))); filas.forEach(r => (b[String(r[21]).trim()] = b[String(r[21]).trim()] || []).push(k(r)));
  T('hojas distintas', () => { let n = 0, d = 0; const mal = []; Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).forEach(h => { const x = a[h] || [], y = b[h] || []; if (x.length !== y.length) mal.push(h + ' ' + x.length + '/' + y.length); let c = 0; for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) c++; if (c) mal.push(h + ' dif ' + c); }); return mal.length + ': ' + mal.join(' | '); });
  T('ejemplo dif', () => { for (const h in a) for (let i = 0; i < a[h].length; i++) if (b[h] && b[h][i] !== a[h][i]) { const x = a[h][i].split('¦'), y = b[h][i].split('¦'); return h + ' col ' + x.map((v, j) => v !== y[j] ? sel[j] + ':' + (v ? 'con' : 'sin') + '/' + (y[j] ? 'con' : 'sin') : '').filter(Boolean).join(','); } return 'ninguna'; });
  T('orden columnas', () => { const hs = {}; P.forEach(x => hs[x.hoja] = x.H.slice(0, 22).join(',')); return Array.from(new Set(Object.keys(hs).map(h => hs[h]))).length + ' ' + hs.HMH + ' // ' + P.find(x => x.hoja === 'HMH').H.slice(22).join(','); });
  const per = radLeer_('PERSONAL_EXPUESTO', RAD.H_PER); const enT = {}; filas.forEach(r => { const d = String(r[1]).replace(/\D/g, ''); if (d) (enT[d] = enT[d] || []).push(String(r[21])); });
  T('expuestos', () => { const c = {}; let no = 0, sin = 0; per.forEach(p => { const d = String(p.DNI || '').replace(/\D/g, ''); if (!d) { sin++; return; } if (!enT[d]) no++; else c[enT[d].join('+')] = (c[enT[d].join('+')] || 0) + 1; }); return per.length + ' sin dni ' + sin + ' fuera ' + no + ' ' + JSON.stringify(c); });
  T('formula', () => T0.getRange('A6').getFormula().slice(0, 60));
  T('rem', () => { remRed_(true); return 0; }); T('dac', () => { CacheService.getScriptCache().remove('dac_avisos'); dacAvisos_(); return 0; }); T('inc', () => { incTablero_(true); return 0; }); T('rnov', () => { CacheService.getScriptCache().remove('rnov_avisos'); rnovAvisos_(); return 0; });
  T('eq actividad', () => { portalAccion_({ accion: 'p_eq_actividad', datos: {} }); return 0; });
  T('res tablero', () => { resTablero_(true); return 0; });
  Logger.log(L.join('\n'));
}
