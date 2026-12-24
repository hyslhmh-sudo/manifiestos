// Portal HyS · Ficha de cada hospital (24/12/2026; Belén: «el tablero de control de cada módulo está mal diseñado y no muestra lo útil»).
// Reemplaza a la matriz urgencia × gravedad. Contesta dos preguntas: qué hay que hacer en este hospital (las mismas tareas de Hoy) y qué documentos y controles
// están al día, vencidos o sin cargar. No guarda nada ni necesita planillas nuevas: junta lo que ya leen los módulos.
let FL = { cod: '', t: 0 };
function fichaLugar(cod) {
  FL.cod = cod; if (!REST) REST = LS.get('resTab', null); tcEstilos(); flPintar(cod); flPedir(cod);
}
const flVigente = cod => FL.cod === cod && !!$('fHacer');
// Lo que falta leer se pide sin frenar la pantalla; al llegar cada dato se redibujan las dos partes de arriba
function flPedir(cod) {
  const una = (falta, accion, poner) => { if (!falta) return; api(accion, {}, 180000).then(r => { if (r && r.ok !== false) { poner(r); if (flVigente(cod)) flPintar(cod); } }).catch(() => { FL.falla = true; if (flVigente(cod)) flPintar(cod); }); };
  FL.falla = false;
  una(!INCT, 'p_inc_tablero', r => { if (r.lugares) INCT = r; });
  una(!RADT, 'p_rad_tablero', r => { RADT = r; });
  una(!REST, 'p_res_tablero', r => { REST = r; LS.set('resTab', r); });
  una(!RG, 'p_rgrl_datos', r => { RG = r; });
  una(!DE.L, 'p_docest_lista', r => { DE.L = r; });
}
// Renglones: [nombre, estado, detalle, dirección]. Estados: ok, wa (vence pronto), er (vencido o falta), gr (sin cargar), null (leyendo)
function flFilas(cod) {
  const F = [], ce = encodeURIComponent(cod), add = (g, n, e, d, h) => F.push({ g: g, n: n, e: e, d: d, h: h });
  const de = l => (l || []).filter(x => x.cod === cod), lug = l => hoyLista(l.map(x => String(x.sitio || x.lugar || '').split(' · ').pop()).filter(x => x && x !== cod), 5);
  const listo = !!TB && !TB.vacio, ley = 'Leyendo…', sin = '';
  // Agua, plagas y cocina
  if (listo) {
    const P = de(TB.puntos), na = P.filter(p => p.estado === 'noapta'), ve = P.filter(p => p.estado === 'vencida'), sa = P.filter(p => p.estado === 'sin'), pv = P.filter(p => p.estado === 'porvencer');
    if (TB.labError) add('Agua, plagas y cocina', 'Análisis de agua', 'gr', 'No se pudo leer el libro de agua', '#agua');
    else add('Agua, plagas y cocina', 'Análisis de agua', !P.length ? 'gr' : na.length || ve.length ? 'er' : sa.length || pv.length ? 'wa' : 'ok', !P.length ? sin : [na.length ? 'NO APTA: ' + lug(na) : '', ve.length ? 'Vencido en ' + hoyPl(ve.length, 'lugar', 'lugares') + (lug(ve) ? ': ' + lug(ve) : '') : '', pv.length ? 'Vence pronto: ' + (lug(pv) || cod) : '', sa.length ? 'Sin análisis: ' + (lug(sa) || cod) : ''].filter(Boolean).join('. ') || 'Al día en ' + hoyPl(P.length, 'lugar', 'lugares'), '#agua');
    const T = de(TB.tanques).filter(t => t.estado !== 'riego'), tv = T.filter(t => t.estado === 'vencida'), ts = T.filter(t => t.estado === 'sin'), si = T.length && !T.some(t => tcCol(t.cod, t.sitio) === cod);   // hay de los CAPS, ninguno del hospital
    add('Agua, plagas y cocina', 'Limpieza de tanques', !T.length ? 'gr' : tv.length || si ? 'er' : ts.length ? 'wa' : 'ok', !T.length ? 'Sin inventario de tanques' : [si ? 'Falta el inventario de tanques del hospital' : '', tv.length ? hoyPl(tv.length, 'vencida', 'vencidas') + (lug(tv) ? ': ' + lug(tv) : '') : '', ts.length ? hoyPl(ts.length, 'tanque', 'tanques') + ' sin fecha de limpieza' : ''].filter(Boolean).join('. ') || hoyPl(T.length, 'tanque al día', 'tanques al día'), '#agua');
    const G = (TB.acciones || []).filter(a => a.cod === cod && tcEsPlagas(a));
    add('Agua, plagas y cocina', 'Plagas', G.some(a => a.vencida) ? 'er' : G.length ? 'wa' : 'ok', G.length ? hoyPl(G.length, 'caso abierto', 'casos abiertos') : 'Sin casos abiertos', '#plagas');
    const K = de(TB.cocina)[0];
    if (K) add('Agua, plagas y cocina', 'Carnets y libretas de cocina', K.vencidos ? 'er' : K.porVencer ? 'wa' : 'ok', [K.vencidos ? hoyPl(K.vencidos, 'persona', 'personas') + ' sin carnet o libreta vigente' : '', K.porVencer ? hoyPl(K.porVencer, 'vence', 'vencen') + ' en 60 días' : ''].filter(Boolean).join('. ') || 'Al día', '#cocper/' + ce);
  } else add('Agua, plagas y cocina', 'Agua, plagas y cocina', null, ley, '#agua');
  // Residuos
  const E = REST && REST.ok ? (REST.establecimientos || []).find(e => e.cod === cod) : null;
  if (!REST) add('Residuos', 'Certificados de disposición final', null, ley, '#res/' + ce);
  else if (!E) add('Residuos', 'Certificados de disposición final', 'gr', 'Sin manifiestos cargados', '#res/' + ce);
  else { const c = E.sinCert || [], f = c.filter(x => x.nivel === 'er'); add('Residuos', 'Certificados de disposición final', f.length ? 'er' : c.length ? 'wa' : 'ok', c.length ? 'Faltan: ' + hoyMeses(c.map(x => tcMesTxt(x.mes))) : 'Al día', '#res/' + ce); }
  // Lo que se escribe en BASE COMÚN › ESTABLECIMIENTOS y controla una regla: si no hay hallazgo abierto, solo se dice que no figura pendiente
  const regla = (id, g, n, d) => { if (!tcGesListo()) return add(g, n, null, ley, '#ges'); const h = (GESD.hallazgos || []).find(x => x.ESTABLECIMIENTO === cod && String(x.REFERENCIA_ORIGEN || '').indexOf(id) === 0 && !/cerr|descart|resuel/i.test(x.ESTADO || ''));
    add(g, n, h ? 'er' : 'gr', h ? (/vencid|más de/i.test(h.DESCRIPCION) ? String(h.DESCRIPCION).replace(/^[^:]*: /, '') : d) : 's/d', h ? '#ges/hallazgos' : '#ges'); };
  regla('RES-04', 'Residuos', 'Inscripción como generador', 'Pendiente'); regla('RES-05', 'Residuos', 'Declaración jurada de residuos', 'No presentada');
  // Incendio y evacuación
  const vivos = DE.L && DE.L.documentos ? DE.L.documentos.filter(d => d.cod === cod && deVivo(d)) : null;
  const doc = (g, n, re) => { if (!vivos) return add(g, n, FL.falla ? 'gr' : null, FL.falla ? 'No se pudo leer' : ley, '#docest/' + ce); const l = vivos.filter(d => re.test(tcNorm(d.titulo))), v = l.filter(d => d.estado === 'vencido'), d = v[0] || l[0];
    add(g, n, !d ? 'gr' : d.estado === 'vencido' ? 'er' : d.estado === 'porvencer' ? 'wa' : 'ok', !d ? sin : (d.vence ? (d.estado === 'vencido' ? 'Venció el ' : 'Vence el ') + fechaTxt(d.vence) : 'Cargado'), '#docest/' + ce); };
  if (INCT && INCT.lugares) { const L = de(INCT.lugares).filter(l => l.r && l.r.total), s = k => L.reduce((a, l) => a + (l.r[k] || 0), 0), cv = L.filter(l => l.r.cargaVencida), at = s('controlAtrasado') + s('sinControl');
    add('Incendio y evacuación', 'Extintores y equipos', !L.length ? 'gr' : cv.length ? 'er' : at || s('porVencer') ? 'wa' : 'ok', !L.length ? sin : [cv.length ? hoyPl(s('cargaVencida'), 'carga vencida', 'cargas vencidas') + ' en ' + lug(cv) : '', s('porVencer') ? hoyPl(s('porVencer'), 'carga vence', 'cargas vencen') + ' pronto' : '', at ? hoyPl(at, 'control mensual pendiente', 'controles mensuales pendientes') : ''].filter(Boolean).join('. ').replace(/ en $/, '') || hoyPl(s('total'), 'equipo al día', 'equipos al día'), '#incest/' + ce);
  } else add('Incendio y evacuación', 'Extintores y equipos', null, ley, '#incest/' + ce);
  doc('Incendio y evacuación', 'Plan de evacuación', /evacuacion/); regla('INC-04', 'Incendio y evacuación', 'Simulacro de evacuación', 'Sin simulacro registrado');
  // Mediciones y riesgos
  const MR = 'Mediciones y riesgos';
  if (RG && RG.ok) { [['Puesta a tierra', /tierra/], ['Iluminación', /iluminacion/], ['Ruido', /ruido/]].forEach(t => { const l = (RG.mediciones || []).filter(m => m.ESTABLECIMIENTO === cod && m.ESTADO === 'Vigente' && t[1].test(tcNorm(m.TIPO))).sort((a, b) => String(a.VENCE).localeCompare(String(b.VENCE))), m = l[0];
      add(MR, 'Medición: ' + t[0].toLowerCase(), !m ? 'gr' : m.estadoVto === 'vencida' ? 'er' : m.estadoVto === 'porvencer' ? 'wa' : 'ok', !m ? sin : (m.estadoVto === 'vencida' ? 'Venció el ' : 'Vence el ') + fechaTxt(m.VENCE), '#medic'); });
    const r = (RG.rgrl || []).filter(x => x.ESTABLECIMIENTO === cod).sort((a, b) => String(b.VENCE).localeCompare(String(a.VENCE)))[0];
    add(MR, 'RGRL', !r ? 'gr' : r.estadoVto === 'vencida' ? 'er' : r.estadoVto === 'porvencer' ? 'wa' : 'ok', !r ? sin : (r.estadoVto === 'vencida' ? 'Venció el ' : 'Vence el ') + fechaTxt(r.VENCE), r ? '#rgrl/' + encodeURIComponent(r.ID) : '#rgrl');
  } else add(MR, 'Mediciones y RGRL', FL.falla ? 'gr' : null, FL.falla ? 'No se pudo leer' : ley, '#medic');
  doc(MR, 'Mapa de riesgos', /mapa de riesgo/);
  const R = RADT && RADT.ok ? (RADT.establecimientos || []).find(e => e.cod === cod) : null, rr = R && R.r;
  if (rr && (rr.personas || rr.equipos)) { const p = [rr.anormalesAbiertos ? hoyPl(rr.anormalesAbiertos, 'dosis anormal sin cerrar', 'dosis anormales sin cerrar') : '', rr.extraviados ? hoyPl(rr.extraviados, 'dosímetro extraviado', 'dosímetros extraviados') : '', rr.habVencidas ? hoyPl(rr.habVencidas, 'habilitación vencida', 'habilitaciones vencidas') : ''].filter(Boolean), m = (rr.faltanMeses || []).map(x => typeof radBim === 'function' ? radBim(x) : x);
    add(MR, 'Dosimetría y rayos X', p.length ? 'er' : m.length ? 'wa' : 'ok', p.concat(m.length ? ['Falta el informe de ' + m.join(', ')] : []).join('. ') || 'Al día', '#radest/' + ce); }
  // Capacitación
  const t = FICHAS[cod] && FICHAS[cod].trabajadores; if (t && t.activos) add('Capacitación', 'Personas capacitadas', '', t.capacitados + ' de ' + t.activos + ' (' + Math.round(100 * t.capacitados / t.activos) + ' %)', '#capcump');
  return F;
}
function flPintar(cod) {
  const a = $('fHacer'), b = $('fDocs'); if (!a || !b) return;
  const X = hoyDelModulo(x => hoyCod(x) === cod, location.hash, () => { if (flVigente(cod)) flPintar(cod); });
  a.innerHTML = X.html; X.enlazar();
  const F = flFilas(cod), EST = { ok: 'Al día', wa: 'Pronto', er: 'Pendiente', gr: 'Sin cargar' }, n = e => F.filter(x => x.e === e).length;
  let g = '';
  b.innerHTML = '<div style="padding:14px 18px 6px"><h2>Documentos y controles</h2><span class="mu peq">' + [n('er') ? hoyPl(n('er'), 'pendiente', 'pendientes') : '', n('wa') ? n('wa') + ' para ver pronto' : '', n('ok') + ' al día', n('gr') ? n('gr') + ' sin cargar' : ''].filter(Boolean).join(' · ') + '</span></div>' +
    F.map(x => { const c = g !== x.g ? '<h3 class="flG">' + esc(x.g) + '</h3>' : ''; g = x.g;
      return c + '<a class="flR" href="' + esc(x.h) + '"><b>' + esc(x.n) + '</b><span>' + esc(x.d) + '</span>' + (x.e ? '<i class="chip ' + x.e + '">' + EST[x.e] + '</i>' : '<i></i>') + '</a>'; }).join('');
}
(function () { const s = document.createElement('style'); s.id = 'flCss';
  s.textContent = '.flG{margin:0;padding:12px 18px 4px;font-size:13px;color:var(--mu)}.flR{display:grid;grid-template-columns:240px minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:10px 18px;border-top:1px solid #EEF2F4;text-decoration:none;color:inherit;font-size:14px}.flR:hover b{text-decoration:underline}.flR b{color:var(--az)}.flR i{font-style:normal}.flD>summary{cursor:pointer;font-weight:700;color:var(--az)}.flD>.flI{display:flex;flex-direction:column;gap:14px;margin-top:14px}' +
    '@media(max-width:640px){.flR{grid-template-columns:minmax(0,1fr) auto;padding:10px 14px}.flR span{grid-column:1/-1;grid-row:2}.flG{padding:12px 14px 4px}}';
  document.head.appendChild(s); })();
