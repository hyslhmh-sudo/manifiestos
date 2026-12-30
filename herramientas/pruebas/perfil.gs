// Perfil: cuánto tarda cada función por dentro (tiempo propio), por pantalla. Solo lee.
function medirVelTemporal() {
  const G = globalThis, ST = [], sal = []; let A = {};
  const nombres = PERFIL_FUNCIONES_;
  nombres.forEach(n => { const f = G[n]; if (typeof f !== 'function') return; G[n] = function () { const m = { h: 0 }, t = Date.now(); ST.push(m); try { return f.apply(this, arguments); } finally { const d = Date.now() - t; ST.pop(); if (ST.length) ST[ST.length - 1].h += d; const a = A[n] = A[n] || [0, 0, 0]; a[0]++; a[1] += d - m.h; a[2] += d; } }; });
  const P = (n, f) => { A = {}; const t = Date.now(); let e = ''; try { f(); } catch (x) { e = ' ERR ' + x.message; } const tot = Date.now() - t;
    sal.push('## ' + n + ' ' + tot + e + ' :: ' + Object.keys(A).filter(k => A[k][1] > 120).sort((a, b) => A[b][1] - A[a][1]).slice(0, 16).map(k => k + ' x' + A[k][0] + ' ' + A[k][1] + (A[k][2] > A[k][1] * 1.3 ? '/' + A[k][2] : '')).join(' · ')); };
  const c = CacheService.getScriptCache(), olvida = L => { try { c.removeAll(L); } catch (e) {} };
  PERFIL_ESCENAS_(P, olvida);
  Logger.log(sal.join('\n'));
}
