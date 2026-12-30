function medirVelTemporal() {
  const L = [], T = (n, f) => { const t = Date.now(); let r; try { r = f(); } catch (e) { r = 'ERR ' + e.message + ' ' + String(e.stack).slice(0, 200); } L.push(n + ': ' + (Date.now() - t) + ' ms' + (typeof r === 'string' ? ' [' + r.slice(0, 500) + ']' : '')); return r; };
  const J = x => JSON.stringify(x), igual = (n, a, b) => { const x = J(a), y = J(b); let i = 0; if (x !== y) while (x[i] === y[i]) i++; L.push('   ' + n + (x === y ? ' IGUAL (' + String(x).length + ')' : ' DISTINTO en ' + i + ' largo ' + String(x).length + '/' + String(y).length)); };
  const todo = T('viejo persIndice', () => persIndice_());
  const per = radDatos_().per;
  // Radiaciones: primero lo nuevo, sin memoria
  radBaseOlvidar_(); radBaseOlvidar_N_();
  const n1 = T('nuevo rad detalle HMH', () => radDetalle_N_('HMH')), n2 = T('nuevo rad detalle HZT', () => radDetalle_N_('HZT')), n3 = T('nuevo rad detalle HSST', () => radDetalle_N_('HSST'));
  const nb = T('nuevo expuestos', () => radConBase_N_(per));
  radBaseOlvidar_(); RAD_PIX_ = (() => { const ix = {}; todo.forEach(x => { const y = ix[x.dni]; if (!y || (y.hoja === 'SIN_ASIGNAR' && x.hoja !== 'SIN_ASIGNAR')) ix[x.dni] = x; }); return ix; })();
  igual('detalle HMH', radDetalle_('HMH'), n1); igual('detalle HZT', radDetalle_('HZT'), n2); igual('detalle HSST', radDetalle_('HSST'), n3); igual('expuestos', radConBase_(per), nb);
  // Búsqueda por DNI y por nombre
  const m = [3, 700, 2500, 4100, 6900].map(i => todo[i % todo.length]);
  m.forEach((x, i) => { const nom = persVal_(x, 'APELLIDOS') + ' ' + persVal_(x, 'NOMBRES'), cod = i % 2 ? x.hoja : 'HMH';
    if (i < 3) igual('dni ' + i, radDniBase_(x.dni), T('nuevo dni', () => radDniBase_N_(x.dni)));
    igual('buscar ' + i, persBuscar_(todo, nom, '', cod), T('nuevo nombre', () => persBuscarBase_N_(nom, '', cod))); });
  igual('nombre corto', persBuscar_(todo, 'gonzalez maria', '', 'HMH'), persBuscarBase_N_('gonzalez maria', '', 'HMH'));
  igual('no existe', persBuscar_(todo, 'zzz yyy', '1234567', 'HMH'), T('nuevo no existe', () => persBuscarBase_N_('zzz yyy', '1234567', 'HMH')));
  T('buscador encuentra', () => { const d = m[2].dni; return 'hojas ' + pBT_().createTextFinder('^\\D*' + d.split('').join('[. ]?') + '\\D*$').useRegularExpression(true).findAll().map(c => c.getSheet().getName()).join(',') + ' · real ' + m[2].hoja; });
  // Diagnóstico
  const c = CacheService.getScriptCache(), quita = () => ['diag_tablero'].forEach(k => { try { cachePut_(k, null, 1); } catch (e) {} c.remove(k); });
  quita(); const dn = T('nuevo diag', () => pDiagTablero_N_()); quita(); const dv = T('viejo diag', () => pDiagTablero_()); [dn, dv].forEach(x => { if (x) delete x.actualizado; }); igual('diagnóstico', dv, dn);
  Logger.log(L.join('\n'));
}
