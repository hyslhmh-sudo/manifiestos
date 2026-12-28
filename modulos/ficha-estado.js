// Portal HyS · «Cómo está» en la ficha de cada lugar (27/12/2026; Belén: «cuando entro a establecimientos se tiene que ver su info, por ejemplo lo que cargan Javier
// y Paulo: si tiene agua potable, RGRL, PAT, cómo están sus canaletas, desagües, plagas, capacitación, cuántos trabajan, quiénes, función, residuos»).
// No guarda nada ni necesita planillas nuevas. Lee: libro de agua (TB.lab), app MIP (p_edif y p_mipyv), legajo (legFilas), residuos (REST) y BASE DE TRABAJADORES (p_trab_lugar).
// Si un dato no está cargado dice s/d. Vale para el hospital, sus CAPS y las otras sedes.
const FE = { per: {}, ab: {} };   // per: personal por hospital; ab: listas abiertas, para no cerrarlas al redibujar
const FE_CARGO = { HMH: 'SOMI' };   // edificio y plagas a cargo de una empresa: no se piden ni figuran como falta (Belén, 27/12/2026: «hmh solo lo hace somi […] en hmh no hago ese trabajo»)
const FE_CH = { ok: 'Bien', wa: 'Ver', er: 'Urgente', gr: 's/d' };
const feGen = t => String(t || '').replace(/\/as?\b/g, '');   // «Enfermero/a» → «Enfermero»
const feSd = t => { t = String(t || '').trim(); return /^(s\s*\/\s*[dn]|-)?$/i.test(t) ? '' : t; };
function fePedir(cod) {
  if (!EDIF && !FE.pide) { FE.pide = true; api('p_edif', {}, 120000).then(r => { if (r && r.ok !== false) EDIF = r; else FE.edErr = true; }).catch(() => { FE.edErr = true; }).then(() => { FE.pide = false; if (flVigente(FL.cod)) flPintar(FL.cod); }); }
  if (!FE.per[cod]) { FE.per[cod] = { ley: true }; api('p_trab_lugar', { cod: cod }, 120000).then(r => { FE.per[cod] = r && r.ok ? r : { err: true }; }).catch(() => { FE.per[cod] = { err: true }; }).then(() => { if (flVigente(cod)) flPintar(cod); if (FE.per[cod].err) delete FE.per[cod]; }); }
}
// Renglón: [nombre, detalle en HTML, estado, texto del estado]
const feR = (n, d, e, t) => '<div class="feR"><b>' + n + '</b><span>' + d + '</span>' + (e ? '<i class="chip ' + e + '">' + (t || FE_CH[e]) + '</i>' : '<i></i>') + '</div>';
const feG = (t, ruta, filas, mas) => '<section class="feG"><h3>' + t + (ruta ? ' <a href="' + ruta + '">' + (mas || 'Abrir') + '</a>' : '') + '</h3>' + filas.join('') + '</section>';
const feMas = (k, t, h) => '<details class="feM" data-fek="' + k + '"' + (FE.ab[k] ? ' open' : '') + '><summary>' + t + '</summary>' + h + '</details>';
const feLey = '<span class="mu">Leyendo…</span>', feNo = t => '<span class="mu">' + t + '</span>';
// El último relevamiento de cada parte del lugar; el estado que se muestra es el peor
function feEdif(cod, L) {
  if (!EDIF || !EDIF.filas) return null;
  const K = lugClaves(cod), v = {}; if (cod !== 'HZT') return [];
  EDIF.filas.filter(f => K(f.lugar).kk === L.k).forEach(f => { const ex = L.k === LUG_EXADOS.k, p = ex ? tcNorm(f.lugar) : L.k ? 'uno' : tcNorm(f.parte); if (!v[p]) v[p] = ex ? Object.assign({}, f, { parte: f.lugar }) : f; });   // vienen del más nuevo al más viejo
  return Object.values(v);
}
// Tanques de un servicio: la limpieza vale un año, igual que en el legajo (punto 10b)
function feTanques(x) {
  const t = x.tanques || {}, q = aguaTanques(x), f = legIso(t.primera) || legIso(t.ultima), v = f ? legMas(f, 12) : '', n = hoyPl(t.n || 0, 'tanque', 'tanques');
  if (q === 'sd') return [feNo('No hay tanques cargados'), 'gr', 's/d'];
  if (q === 'mant') return [n + '. La limpieza la hace el mantenimiento del lugar', 'gr', 'No es de HyS'];
  if (q === 'obra') return [n + '. Sin acceso: necesita una obra', 'wa', 'Falta obra'];
  if (q === 'na') return [n + '. Hay que repetir la limpieza: el último análisis dio no apta', 'er', 'Falta limpieza'];
  if (!v) return [n + ' sin fecha de limpieza', 'er', 'Sin fecha'];
  return [n + '. Última limpieza: ' + fechaTxt(f), v < legHoy() ? 'er' : 'ok', v < legHoy() ? 'Falta limpieza' : 'Limpios'];
}
function feAguaEdificio(cod, L, F) {
  const K = lugClaves(cod), R = [], listo = TB && !TB.vacio && TB.lab, X = listo ? agLugares().filter(a => a.cod === cod && K(a.lugar).kk === L.k) : [], x = X[0], ha = '#agua/' + (cod === 'HSST' ? 'Rawson' : 'Trelew');
  if (X.length > 1) {   // un edificio con tanques por servicio (Sede ex ADOS): un renglón de agua y uno de tanques por cada uno
    R.push('<p class="feP">Es un solo edificio con varios tanques. Cada servicio tiene los suyos y su propio análisis.</p>');
    X.forEach(a => { const r = aguaResp(a), t = feTanques(a), n = esc(lugServicio(a.lugar)); R.push(feR(n + '<br><small class="mu">¿Es potable?</small>', esc(agPorque(a)), { si: 'ok', no: 'er', ns: 'wa' }[r], { si: 'Sí', no: 'No', ns: 'No se sabe' }[r]), '<div class="feS">' + feR('<small class="mu">Tanques</small>', t[0], t[1], t[2]) + '</div>'); });
  } else if (!listo) R.push(feR('¿El agua es potable?', feLey));
  else if (!x) R.push(feR('¿El agua es potable?', 'No hay ningún análisis de este lugar.', 'gr'));
  else { const r = aguaResp(x); R.push(feR('¿El agua es potable?', esc(agPorque(x)), { si: 'ok', no: 'er', ns: 'wa' }[r], { si: 'Sí', no: 'No', ns: 'No se sabe' }[r])); }
  const t = X.length > 1 ? null : F.find(f => f.k === '10b'); if (t) R.push(feR('Tanques', esc(legDet(t)) || feNo('Sin datos'), t.e, t.e === 'ok' ? 'Limpios' : t.e === 'gr' || !t.e ? 's/d' : /obra/.test(t.d) ? 'Falta obra' : /sin fecha/.test(t.d) ? 'Sin fecha' : 'Falta limpieza'));
  const E = feEdif(cod, L), N = { agua: 'Cañerías y canillas', desagues: 'Desagües y cloacas', canaletas: 'Canaletas', techos: 'Techos' };
  if (FE_CARGO[cod]) R.push(feR('Cañerías, desagües, canaletas y techos', 'Lo hace ' + FE_CARGO[cod] + '. No es trabajo de HyS.', 'ok', 'A cargo de ' + FE_CARGO[cod]));
  else if (E === null) R.push(feR('Edificio', FE.edErr ? feNo('No se pudo leer') : feLey));
  else if (!E.length) R.push(feR('Edificio', feNo(cod === 'HZT' ? 'Javier y Paulo todavía no lo relevaron.' : 'No entra en el relevamiento de Javier y Paulo. Desagües, canaletas y techos: s/d.'), 'gr'));
  else { const O = { er: 0, wa: 1, nd: 2, ok: 3 };
    const raro = t => /^((el|la|los|las|esta|estan) )*(techos?|canaletas?|desagues?|agua)?( ?(esta|estan))?( el techo| la canaleta)? ?(todo )?(bien|en (buenas |buen )?(condiciones|estado))\.?$/.test(tcNorm(t));   // marcaron «Requiere arreglo» pero escribieron que está bien
    EDIF_TEMAS.forEach(tm => { const l = E.slice().sort((a, b) => O[edifNivel(a[tm[0]])] - O[edifNivel(b[tm[0]])]), p = l[0], n = edifNivel(p[tm[0]]), mal = l.filter(f => /er|wa/.test(edifNivel(f[tm[0]]))), falta = feSd(p[tm[0] + '_falta']), duda = E.length === 1 && /er|wa/.test(n) && raro(falta);
      const que = E.length > 1 ? (mal.length ? hoyPl(mal.length, 'sector', 'sectores') + ' de ' + E.length + ': ' + esc(hoyLista(mal.map(f => f.parte), 4)) : 'Sin problemas en ' + hoyPl(E.length, 'sector', 'sectores')) : duda ? 'Marcaron «' + esc(p[tm[0]]) + '», pero escribieron «' + esc(falta) + '»' : esc(falta) || (n === 'ok' ? esc(p[tm[0]]) : feNo('No anotaron qué falta'));
      R.push(feR(N[tm[0]], que, n === 'nd' || duda ? 'gr' : n, duda ? 'Preguntarles' : n === 'nd' ? 'Sin ver' : n === 'er' ? 'Arreglo urgente' : n === 'wa' ? 'Arreglar' : /no tiene/i.test(p[tm[0]]) ? 'No tiene' : 'Bien')); });
    const rg = [].concat(...E.map(f => edifRg(f).split(/\s*\|\s*/).filter(Boolean).map(t => (E.length > 1 ? '<b>' + esc(f.parte) + ':</b> ' : '') + esc(t.charAt(0).toUpperCase() + t.slice(1))))); if (rg.length) R.push(feR('Otros riesgos', '<ul class="feU">' + rg.map(t => '<li>' + t + '</li>').join('') + '</ul>', 'er', hoyPl(rg.length, 'riesgo', 'riesgos')));
    const u = E.slice().sort((a, b) => b.fecha.localeCompare(a.fecha))[0], ver = f => '<button type="button" class="link" data-fee="' + esc(f.id_relev) + '">';
    R.push('<p class="feP">' + (feSd(u.operario_acompanante) ? 'Lo revisaron ' : 'Lo revisó ') + esc([u.operario, u.operario_acompanante].filter(feSd).join(' y ') || 's/d') + '. Último: ' + fechaTxt(u.fecha) + '. ' + (E.length > 1 ? '</p>' + feMas('ed', 'Ver los ' + E.length + ' sectores, con fotos', '<ul class="feU">' + E.map(f => '<li>' + ver(f) + esc(f.parte) + '</button> <span class="mu">' + fechaTxt(f.fecha) + '</span></li>').join('') + '</ul>') : ver(u) + 'Ver el relevamiento y las fotos</button></p>'));
  }
  return feG('Agua y edificio', ha, R, 'Ir a Agua');
}
function feTrabajos(cod, L) {
  const K = lugClaves(cod), R = [], de = a => (a || []).filter(x => (x.cod ? x.cod === cod : cod === 'HZT') && K(x.sitio || x.lugar).kk === L.k && feSd(x.sitio || x.lugar)), corto = (t, n) => { t = feSd(t).replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '…' : t; };
  if (FE_CARGO[cod]) return feG('Plagas', '', [feR('Plagas', 'Lo hace ' + FE_CARGO[cod] + '. No es trabajo de HyS.', 'ok', 'A cargo de ' + FE_CARGO[cod])]);
  if (!MIPYV) return feG('Plagas y trabajos de Javier y Paulo', '#plagas', [feR('Plagas', FL.falla ? feNo('No se pudo leer') : feLey)], 'Ir a Plagas');
  const V = de(MIPYV.visitas), to = TB && !TB.vacio ? (TB.acciones || []).filter(a => a.cod === cod && K(a.sitio).kk === L.k && tcEsPlagas(a)) : [], sa = to.filter(a => /saneamiento/i.test(a.que)), ab = to.filter(a => sa.indexOf(a) < 0), u = V[0], S = de(MIPYV.saneamiento);
  R.push(feR('Plagas', (ab.length ? esc(ab.map(a => String(a.que || 'Caso abierto').replace(/^Caso (abierto|de plagas): /, '')).join(' · ')) : u || cod === 'HZT' ? 'No hay casos abiertos' : 'No hay nada cargado de plagas') + (u ? '. Última visita: ' + fechaTxt(u.fecha) + (feSd(u.plaga) ? ', ' + esc(u.plaga.toLowerCase()) : '') : ab.length || cod === 'HZT' ? '. Sin visitas cargadas' : ''), ab.length ? 'wa' : u ? 'ok' : 'gr', ab.length ? hoyPl(ab.length, 'caso abierto', 'casos abiertos') : u ? 'Sin casos' : 's/d'));
  if (!S.length && sa.length) R.push(feR('Limpieza y saneamiento', hoyPl(sa.length, 'trabajo sin terminar', 'trabajos sin terminar'), 'wa', 'Sin terminar'));
  if (S.length) R.push(feR('Limpieza y saneamiento', hoyPl(S.length, 'trabajo sin terminar', 'trabajos sin terminar') + ', desde el ' + fechaTxt(S.map(x => x.desde).sort()[0]), 'wa', 'Sin terminar'));
  const T = [].concat(V.map(x => ({ f: x.fecha, q: 'Plagas · ' + feSd(x.plaga), d: feSd(x.resultado) || feSd(x.motivo), o: x })), de(MIPYV.avances).map(x => ({ f: x.fecha, q: 'Limpieza y saneamiento', d: [feSd(x.tareas), feSd(x.detalle)].filter(Boolean).join('. '), o: x })),
    de(MIPYV.tareas).map(x => ({ f: x.fecha, q: feSd(x.tipo) || 'Otro trabajo', d: feSd(x.detalle), o: x })), de(MIPYV.otros).filter(x => !/relevamiento de edificio/i.test(x.cat + ' ' + x.tipo)).map(x => ({ f: x.fecha, q: [feSd(x.cat), feSd(x.tipo)].filter(Boolean).join(' · '), d: feSd(x.detalle).replace(/( · )?Caso PENDIENTE-\S+/, ''), o: x }))).filter(x => x.f).sort((a, b) => b.f.localeCompare(a.f));
  const it = x => '<li><b>' + fechaTxt(x.f) + '</b> ' + esc(x.q) + (x.d ? '. ' + esc(corto(x.d, 170)) : '') + ' <span class="mu">' + esc([x.o.operario, x.o.acompanante].filter(feSd).join(' y ')) + '</span>' + (x.o.fotos || []).slice(0, 5).map((h, i) => ' <a href="' + esc(h) + '" target="_blank" rel="noopener">Foto ' + (i + 1) + ' ↗</a>').join('') + '</li>';
  if (T.length) R.push('<div class="feR feRl"><b>Lo último que cargaron</b><ul class="feU">' + T.slice(0, 3).map(it).join('') + '</ul></div>' + (T.length > 3 ? feMas('mip', 'Ver todo lo que cargaron (' + T.length + ')', '<ul class="feU">' + T.slice(3).map(it).join('') + '</ul>') : ''));
  else if (cod === 'HZT') R.push(feR('Lo que cargaron', feNo('Todavía no cargaron nada de este lugar')));
  return feG(cod === 'HZT' ? 'Plagas y trabajos de Javier y Paulo' : 'Plagas', '#plagas', R, 'Ir a Plagas');
}
function feSeguridad(cod, L, F) {
  const N = { '3a': 'RGRL', '9c': 'PAT (puesta a tierra)', '8': 'Extintores', '7a': 'Plan de evacuación' };
  return feG('Seguridad', '', Object.keys(N).map(k => { const x = F.find(f => f.k === k) || {}; return feR(x.h ? '<a href="' + esc(x.h) + '">' + N[k] + '</a>' : N[k], (esc(legDet(x)) || feNo('Sin documento ni fecha')) + (x.docs || []).slice(0, 1).map(d => ' <a href="' + esc(d.u) + '" target="_blank" rel="noopener">Abrir ↗</a>').join(''), x.e || null, x.e === 'gr' ? 's/d' : LEG_EST[x.e]); }));
}
function fePersonal(cod, L) {
  const P = FE.per[cod], K = lugClaves(cod), tr = '#trab/' + encodeURIComponent(cod), fin = R => feG('Personal y capacitación', tr, R, 'Ir a Trabajadores');
  if (!P || P.err) return fin([feR('Trabajan acá', feNo('No se pudo leer'))]); if (P.ley) return fin([feR('Trabajan acá', feLey)]);
  const sin = P.filas.filter(x => !feSd(x.t) || /s\/d/i.test(x.t)), G = L.k ? P.filas.filter(x => feSd(x.t) && !/s\/d/i.test(x.t) && K(x.t).kk === L.k) : P.filas, hosp = !L.k;
  if (!G.length) return fin([feR('Trabajan acá', 'Nadie tiene cargado este lugar en Trabajadores. En el ' + esc(cod) + ' hay ' + hoyPl(sin.length, 'persona', 'personas') + ' sin lugar cargado.', 'gr'), '<p class="feP">Se completa en la ficha de cada persona, en «Sitio».</p>']);
  const cu = (l, k) => { const m = {}; l.forEach(x => k(x).forEach(y => m[y] = (m[y] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')); }, todos = hosp && P.filas.some(x => feSd(x.t) && K(x.t).kk), deCaps = sin.filter(x => /caps|primer nivel|[aá]rea externa/i.test([x.s, x.d, x.t].join(' '))), con = G.filter(x => x.c.length), fun = cu(G, x => [feGen(feSd(x.f)) || 's/d']), tem = cu(con, x => x.c);
  const R = [feR('Trabajan acá', '<strong>' + hoyPl(G.length, 'persona', 'personas') + '</strong>' + (todos ? ', contando los CAPS y las otras sedes' : '') + ': ' + esc(fun.slice(0, hosp ? 8 : 20).map(x => x[0].toLowerCase() + ' ' + x[1]).join(', ')) + (hosp && fun.length > 8 ? ' y otras funciones' : ''))];
  R.push(feR('Capacitación', con.length ? con.length + ' de ' + G.length + ' con alguna capacitación. ' + esc(tem.slice(0, 5).map(x => x[0] + ': ' + x[1]).join(' · ')) : 'Ninguna de las ' + G.length + ' personas tiene una capacitación cargada.', con.length ? (con.length === G.length ? 'ok' : 'wa') : 'er', Math.round(100 * con.length / G.length) + ' %'));
  if (!hosp) R.push(feMas('per', 'Ver quiénes son (' + G.length + ')', '<table class="feT"><thead><tr><th>Nombre</th><th>Función</th><th>Capacitaciones</th></tr></thead><tbody>' + G.slice().sort((a, b) => a.n.localeCompare(b.n, 'es')).map(x => { const d = feGen(feSd(x.d)), f = feGen(feSd(x.f)) || 's/d'; return '<tr><td><b>' + esc(x.n) + '</b></td><td>' + esc(f + (d && !/^(otra|otro|sin especificar)$/i.test(d) && tcNorm(d).slice(0, -1) !== tcNorm(f).slice(0, -1) ? ' · ' + d : '')) + '</td><td>' + (x.c.length ? esc(x.c.join(', ')) : feNo('Sin capacitación')) + '</td></tr>'; }).join('') + '</tbody></table>'));
  if (!hosp && deCaps.length) R.push('<p class="feP">Puede faltar gente: hay ' + hoyPl(deCaps.length, 'persona', 'personas') + ' de CAPS o Área Externa del ' + esc(cod) + ' sin decir en qué lugar trabajan. Se completa en Trabajadores, en «Sitio».</p>');
  return fin(R);
}
function feResiduos(cod, L, F) {
  const K = lugClaves(cod), hr = '#res/' + encodeURIComponent(cod), E = REST && REST.ok ? (REST.establecimientos || []).find(e => e.cod === cod) : null, R = [];
  if (!REST) R.push(feR('Último retiro', feLey));
  else { const S = E && (E.sitios || []).filter(s => K(s.sitio).kk === L.k && s.dias != null).sort((a, b) => a.dias - b.dias)[0];
    R.push(S && S.dias != null ? feR('Último retiro cargado', fechaTxt(S.ultimo) + ', hace ' + hoyPl(S.dias, 'día', 'días') + (feSd(S.frecuencia) ? '. Frecuencia: ' + esc(S.frecuencia) : '') + (S.atrasado ? '. Puede faltar cargar manifiestos.' : ''), S.atrasado ? 'wa' : 'ok', S.atrasado ? 'Ver' : 'Al día') : feR('Último retiro cargado', feNo('Sin manifiestos de este lugar'), 'gr')); }
  const p = F.find(f => f.k === '14'); if (p) R.push(feR('Plan de gestión', (esc(legDet(p)) || feNo('Sin documento')) + (p.docs || []).slice(0, 1).map(d => ' <a href="' + esc(d.u) + '" target="_blank" rel="noopener">Abrir ↗</a>').join(''), p.e || null, p.e === 'gr' ? 's/d' : p.e === 'ok' ? 'Cargado' : LEG_EST[p.e]));
  const P = FE.per[cod], G = P && P.filas ? P.filas.filter(x => feSd(x.t) && K(x.t).kk === L.k) : [];   // meta de los planes de residuos: 5 por CAPS (Belén, 27/12/2026)
  if (L.k && L.caps && G.length) { const n = G.filter(x => x.c.some(t => /residuo/i.test(t))).length; R.push(feR('Capacitados en residuos', hoyPl(n, 'persona', 'personas') + '. La meta del plan es de 5 como mínimo.', n >= 5 ? 'ok' : 'wa', n >= 5 ? 'Cumplida' : 'Faltan ' + (5 - n))); }
  return feG('Residuos', hr, R, 'Ir a Residuos');
}
function feHtml(cod, L) { const F = legFilas(cod, L);
  return '<div class="feH"><h2>Cómo está</h2></div><div class="feC">' + [feAguaEdificio(cod, L, F), feTrabajos(cod, L), fePersonal(cod, L), feSeguridad(cod, L, F), feResiduos(cod, L, F)].join('') + '</div>'; }
function fePintar(cod, L) {
  let c = $('fEst'); if (!c) { const b = $('fDocs'); if (!b) return; c = document.createElement('section'); c.id = 'fEst'; c.className = 'card tabla'; b.before(c); }
  try { c.innerHTML = feHtml(cod, L); } catch (e) { c.innerHTML = '<div class="aviso error" style="margin:14px">No se pudo armar el estado del lugar. Tocá «Actualizar» o volvé a entrar.</div>'; console.error(e); return; }
  c.querySelectorAll('.feM').forEach(d => d.ontoggle = () => { FE.ab[d.dataset.fek] = d.open; });
  c.querySelectorAll('[data-fee]').forEach(b => b.onclick = () => { const f = EDIF.filas.find(x => x.id_relev === b.dataset.fee); if (f) edifVer(f); });
}
(function () { const s = document.createElement('style'); s.id = 'feCss';
  s.textContent = '.feH{padding:14px 18px 10px}.feH h2{margin:0}.feG{border-top:1px solid var(--ln);padding:12px 18px 14px}.feG h3{margin:0 0 4px;font-size:16px;color:var(--az);display:flex;justify-content:space-between;gap:10px;align-items:baseline}.feG h3 a{font-size:13px;font-weight:400;white-space:nowrap}' +
    '.feR{display:grid;grid-template-columns:190px minmax(0,1fr) auto;gap:4px 14px;align-items:start;padding:8px 0;border-top:1px solid #EEF2F4;font-size:14.5px;line-height:1.45}.feG h3+.feR{border-top:0}.feR>span{overflow-wrap:anywhere}.feR i{font-style:normal;justify-self:end}.feRl{grid-template-columns:190px minmax(0,1fr)}.feU{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;overflow-wrap:anywhere}' +
    '.feS .feR{border-top:0;padding-top:0}.feP{margin:6px 0 0;font-size:13.5px;color:var(--mu)}.feM{margin-top:6px}.feM>summary{cursor:pointer;color:var(--az);font-weight:700;font-size:14px;padding:6px 0}.feT{width:100%;font-size:14px}.feT td,.feT th{padding:7px 10px 7px 0;text-align:left;vertical-align:top}' +
    '@media(max-width:640px){.feG,.feH{padding-left:14px;padding-right:14px}.feR{grid-template-columns:minmax(0,1fr) auto}.feR>span{grid-column:1/-1;grid-row:2}.feRl{grid-template-columns:minmax(0,1fr)}.feT thead{display:none}.feT tr{display:block;border-top:1px solid #EEF2F4;padding:6px 0}.feT td{display:block;padding:1px 0;border:0}}';
  document.head.appendChild(s); })();
