// Portal HyS · Lugares › Legajo técnico (24/12/2026; Belén: «en lugares, intentar armar una estructura para legajo tec»)
// 11 de los 13 puntos de la guía «Legajo técnico de higiene y seguridad» (Provincia de Buenos Aires, enero de 2026), en su orden, para cada hospital y cada CAPS.
// El botiquín no va: «eliminar, no se justifica en instituciones de salud» (Belén, 24/12/2026). Las constancias de visita tampoco (Belén, 26/12/2026: «quitar»). Esos se numeran del 1 al 11; la clave que se guarda en la
// planilla (2, 3a… 13) es el número de la guía y no cambia.
// El 12, plan de gestión de residuos (clave 14), no está en la guía: lo pidió Belén el 26/12/2026 («no es lo mismo que el manual; en el plan deben estar los planos»).
// No pide cargar nada dos veces: lo que ya está en Agua, Plagas, Incendio, Mediciones, Capacitaciones o Documentos se lee de ahí. Lo que no tiene módulo
// (EPP, ascensores…) se sube acá y queda en BASE COMÚN › DOCUMENTOS_EST (columnas LUGAR y PUNTO_LEGAJO).
// BASE COMÚN › LEGAJO_TECNICO guarda lo que cambia en un lugar: si el punto no corresponde, el responsable y las observaciones (Modulo2.gs).
// nac: la obligación es nacional. frec: cada cuánto y quién lo dice («n» norma nacional, «g» solo la guía). Verificado en argentina.gob.ar el 24/12/2026.
const LEG_P = [
  { n: 1, t: 'Mapa de riesgos', nac: true, norma: 'Res. SRT 905/2015, Anexo I, punto 2', frec: 'Cuando cambia el lugar o las tareas', fd: 'n' },
  { n: 2, t: 'Relevamiento de riesgos', nac: true, norma: 'Res. SRT 463/2009 (RGRL)', frec: 'Una vez por año y ante cambios', fd: 'g' },
  { n: 3, t: 'Capacitaciones', nac: true, norma: 'Dto. 351/79, cap. 21 · Res. SRT 905/2015', frec: 'Plan anual', fd: 'n' },
  { n: 4, t: 'Entrega de EPP y ropa de trabajo', nac: true, norma: 'Res. SRT 299/2011: una planilla por trabajador', frec: 'En cada entrega', fd: 'n' },
  { n: 5, t: 'Plan de incendio y evacuación', nac: true, norma: 'Dto. 351/79, art. 187 · Res. SRT 905/2015, Anexo II', frec: 'Plan, una vez por año; simulacro, cada 6 meses', fd: 'g' },
  { n: 6, t: 'Protección contra incendios', nac: true, norma: 'Dto. 351/79, arts. 176 a 186', frec: 'Inspección cada 3 meses; recarga, una vez por año', fd: 'g' },
  { n: 7, t: 'Mediciones', nac: true, norma: 'Res. SRT 84/2012, 85/2012 y 900/2015', frec: 'Una vez por año', fd: 'n' },
  { n: 8, t: 'Agua y limpieza de tanques', nac: true, norma: 'Dto. 351/79, arts. 57 y 58', frec: 'Bacteriológico cada 6 meses y físico-químico una vez por año (norma). Limpieza de tanques una vez por año (guía)', fd: '' },
  { n: 9, t: 'Control de plagas', nac: false, norma: 'Desinfección, desinsectación y desratización', frec: 'Cada 3 meses', fd: 'g' },
  { n: 10, t: 'Nómina de trabajadores expuestos (NTE)', nac: true, norma: 'Res. SRT 37/2010, 81/2019 y 13/2018', frec: 'Ante cambios (norma) y una vez por año (guía)', fd: '' },
  { n: 11, t: 'Ascensores y montacargas', nac: true, norma: 'Dto. 351/79, art. 137 (seguridad)', frec: 'Mantenimiento una vez por mes', fd: 'g' },
  { n: 12, t: 'Plan de gestión de residuos', nac: false, tag: 'Residuos sanitarios', norma: 'Res. 134/2016 del Ministerio de Salud de la Nación · Código Ambiental del Chubut (Ley XI N.º 35), Título VII · en Trelew, certificado municipal anual', frec: 'Una vez por año y cuando cambia un sector, un circuito o una empresa', fd: '' }
];
// Planos de «Circuitos sobre planos» (planos-hys) que van en el legajo, por tema: mapa de riesgos (1), evacuación (5), incendio (6) y residuos (12). si: viene tildado al armar
const LEG_PLANOS = 'https://hyslhmh-sudo.github.io/planos-hys/', LEG_PISO = ['Subsuelo', 'Planta baja', '1.er piso', '2.º piso', 'Planta alta', 'Terraza', 'Azotea'];
function legPlanos(cod, L, p, vacios) { const re = { 1: /mapa de riesgo/i, 5: /^evacuaci/i, 6: /^incendio/i, 12: /^residuos/i }[p], K = lugClaves(cod); if (!re) return [];
  return ((DE.L && DE.L.planos) || []).filter(x => x.cod === cod && (x.lugar ? K(x.lugar).kk === L.k : !L.k) && re.test(x.tema) && !x.x === !!vacios).map(x => { const n = x.n.replace(/\s*\((bomberos|bloques|v0)[^)]*\)/i, ''); return Object.assign({}, x, { t: n + (tcNorm(n).includes(tcNorm(x.piso)) ? '' : ' · ' + x.piso), u: LEG_PLANOS + '#archivo=' + encodeURIComponent(x.id), si: p !== 6 || /extintores|detecci/i.test(n) }); })
    .sort((a, b) => (b.si - a.si) || a.t.split(' · ')[0].localeCompare(b.t.split(' · ')[0], 'es') || LEG_PISO.indexOf(a.piso) - LEG_PISO.indexOf(b.piso)); }
const LEG_EST = { ok: 'Al día', wa: 'Ver', er: 'Pendiente', gr: 'Sin cargar' };
const LEG_NOAP = { 11: true };   // en los CAPS (una sola planta) no se pide, salvo que se marque «Sí corresponde»
const legHoy = () => (DE.L && DE.L.hoy) || new Date().toISOString().slice(0, 10);
const legIso = v => /^\d{4}-\d{2}-\d{2}/.test(v || '') ? String(v).slice(0, 10) : '';
const legDias = f => Math.round((Date.parse(legHoy() + 'T12:00:00') - Date.parse(f + 'T12:00:00')) / 864e5);
function legMas(f, m) { if (!legIso(f)) return ''; const [y, mo, d] = f.slice(0, 10).split('-').map(Number), u = new Date(Date.UTC(y, mo - 1 + m + 1, 0)).getUTCDate(), x = new Date(Date.UTC(y, mo - 1 + m, Math.min(d, u))); return x.toISOString().slice(0, 10); }

// El hospital y sus CAPS, sin los otros dispositivos
function legLugares(cod) { const L = lugFilas(cod), c = L.find(x => x.central) || { s: cod, k: '', central: true }; return [c].concat(L.filter(x => x.caps && !x.central)); }
function legLugar(cod, nombre) { const L = legLugares(cod); if (!nombre) return L[0]; const k = lugClaves(cod)(nombre).kk; const o = !L.some(x => x.k === k) && lugFilas(cod).find(x => x.k === k); return L.find(x => x.k === k) || (o ? Object.assign({ otro: true }, o) : L[0]); }

// Renglones del legajo de un lugar: { p: punto, k: clave (2, 7a…), t: nombre si el punto tiene partes, dep, e: estado, d: detalle, f: fecha, v: vence, docs, h: dirección, up: se sube acá, m: meses que vale }
function legFilas(cod, L) {
  const F = [], K = lugClaves(cod), del = s => K(s).kk === L.k, ce = encodeURIComponent(cod), hosp = !L.k, hoy = legHoy();
  const cfg = DE.L ? (DE.L.legajo || []).filter(c => c.cod === cod && del(c.lugar)) : [], ley = FL.falla ? 'No se pudo leer' : 'Leyendo…', nada = FL.falla ? 'gr' : null;
  const vivos = DE.L && DE.L.documentos ? DE.L.documentos.filter(d => d.cod === cod && del(d.lugar) && deVivo(d)) : null;
  const add = (p, k, t, dep, o) => { const c = cfg.find(x => String(x.punto) === k) || {}, ap = c.aplica ? !/^no$/i.test(c.aplica) : hosp || !LEG_NOAP[p]; F.push(Object.assign({ p: p, k: k, t: t, dep: dep, e: 'gr', d: '', f: '', v: '', docs: [] }, o, { aplica: ap, resp: c.resp || '', obs: c.obs || '' })); };
  const docs = (k, re) => (vivos || []).filter(d => d.punto ? String(d.punto) === k : re && re.test(tcNorm(d.titulo))).sort((a, b) => String(b.vigencia || b.cargado).localeCompare(String(a.vigencia || a.cargado)));
  // Lo que se sube acá: manda el documento más nuevo
  const sube = (p, k, t, dep, re, m, mas) => { if (!vivos) return add(p, k, t, dep, { e: nada, d: ley, up: true, m: m }); const l = docs(k, re), d = l[0], v = d ? legIso(d.vence) : '';
    add(p, k, t, dep, Object.assign({ e: !d ? 'gr' : v && v < hoy ? 'er' : d.estado === 'porvencer' ? 'wa' : 'ok', f: d ? d.vigencia || d.cargado : '', v: v, docs: l.map(x => ({ t: x.titulo, u: x.url })), up: true, m: m }, !d && mas ? mas : {})); };
  // Lo que ya tiene módulo: si además se subió un papel, el enlace aparece también
  const lee = (p, k, t, dep, o) => { const l = docs(k).map(x => ({ t: x.titulo, u: x.url })); add(p, k, t, dep, Object.assign({ e: nada, d: ley }, o, { docs: l.concat(o && o.docs || []) })); };
  const venc = (v, dias) => !v ? 'ok' : v < hoy ? 'er' : -legDias(v) <= (dias || 60) ? 'wa' : 'ok';

  const pl = p => { const l = legPlanos(cod, L, p), sin = Array.from(new Set(legPlanos(cod, L, p, true).map(x => x.piso))).filter(k => !l.some(x => x.piso === k));   // plantas con el archivo creado y nada dibujado
    return l.length ? { e: sin.length ? 'wa' : 'ok', d: hoyPl(l.length, 'plano', 'planos') + (sin.length ? '. Falta dibujar: ' + hoyLista(sin.map(k => k.toLowerCase()), 3) : ''), f: l.map(x => x.f).filter(Boolean).sort().pop() || '', planos: l } : null; };
  { const m = pl(1); sube(1, '2', '', 'hys', /mapa de riesgo/, 0, m); if (m) F[F.length - 1].planos = m.planos; }
  { const r = RG && RG.ok ? (RG.rgrl || []).filter(x => x.ESTABLECIMIENTO === cod && del(x.LUGAR)).sort((a, b) => String(b.VENCE).localeCompare(String(a.VENCE)))[0] : null;
    lee(2, '3a', 'Relevamiento general (RGRL)', 'hys', RG && RG.ok ? { e: r ? venc(legIso(r.VENCE)) : 'gr', d: '', f: r ? legIso(r.FECHA) : '', v: r ? legIso(r.VENCE) : '', h: r ? '#rgrl/' + encodeURIComponent(r.ID) : '#rgrl' } : { h: '#rgrl' }); }
  sube(2, '3b', 'Agentes de riesgo (RAR)', 'hys', /\brar\b|agentes de riesgo/, 12);
  sube(3, '5a', 'Plan anual', 'hys', /(plan|programa) anual de capacitacion/, 12);
  { const t = FICHAS[cod] && FICHAS[cod].trabajadores;
    lee(3, '5b', 'Personas capacitadas', 'hys', { e: '', d: !t || !t.activos ? 's/d' : t.capacitados + ' de ' + t.activos + ' (' + Math.round(100 * t.capacitados / t.activos) + ' %)' + (hosp ? '' : ' en todo el ' + cod + '. No hay datos separados por CAPS'), h: '#capcump' }); }
  sube(4, '6', '', 'inst', /entrega de (epp|ropa|elementos)/, 0);
  sube(5, '7a', 'Plan', 'hys', /evacuacion|plan de incendio|autoproteccion/, 12);
  { const s = hosp && FICHAS[cod] && FICHAS[cod].datos ? FICHAS[cod].datos.SIMULACRO_ULTIMO : '', f = legIso(s) || (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s || '') ? s.split('/').reverse().map(x => x.padStart(2, '0')).join('-') : ''), v = legMas(f, 6);
    sube(5, '7b', 'Simulacro', 'inst', /simulacro/, 6, f ? { e: venc(v), f: f, v: v } : /^no/i.test(s || '') ? { e: 'er', d: 'Nunca se hizo' } : null); }
  if (pl(5)) add(5, '7c', 'Planos de evacuación', 'hys', pl(5));
  if (INCT && INCT.lugares) { const l = INCT.lugares.filter(x => x.cod === cod && del(x.sitio) && x.r && x.r.total), s = k => l.reduce((a, x) => a + (x.r[k] || 0), 0), at = s('controlAtrasado') + s('sinControl'), cv = s('cargaVencida'), car = incCargaPartes(cv, s('porVencer'), s('cargaSd')), sv = l.length === 1 && L.k ? incServicios(cod, l[0].sitio) || [] : [], tot = hoyPl(s('total'), 'extintor', 'extintores'), c = l.map(x => legIso(x.ultimoControl)).filter(Boolean).sort().pop() || '';
    lee(6, '8', '', 'inst', { e: !l.length ? 'gr' : cv ? 'er' : at || car.length ? 'wa' : 'ok', f: c, h: '#incest/' + ce + (l.length === 1 ? '/' + encodeURIComponent(l[0].sitio) : ''),
      d: !l.length ? 'No hay extintores cargados' : [sv.length === 1 ? tot + (s('total') > 1 ? ', todos' : '') + ' de ' + sv[0].n + ': ' + sv[0].t : sv.length ? tot + '. ' + incServTxt(sv) : tot + ': ' + (car.join(', ') || 'carga al día'), at ? hoyPl(at, 'control mensual pendiente', 'controles mensuales pendientes') : ''].filter(Boolean).join('. ') });
  } else lee(6, '8', '', 'inst', { h: '#incest/' + ce });
  if (pl(6)) add(6, '8b', 'Planos', 'hys', pl(6));
  [['9a', 'Iluminación', /iluminacion/], ['9b', 'Ruido', /ruido/], ['9c', 'Puesta a tierra', /tierra/]].forEach(t => { const m = RG && RG.ok ? (RG.mediciones || []).filter(x => x.ESTABLECIMIENTO === cod && x.ESTADO === 'Vigente' && del(x.LUGAR) && t[2].test(tcNorm(x.TIPO))).sort((a, b) => String(a.VENCE).localeCompare(String(b.VENCE)))[0] : null;
    lee(7, t[0], t[1], 'inst', RG && RG.ok ? { e: m ? venc(legIso(m.VENCE)) : 'gr', d: '', f: m ? legIso(m.FECHA_MEDICION) : '', v: m ? legIso(m.VENCE) : '', res: m ? m.RESULTADO : '', docs: m && /^https?:/.test(m.ARCHIVO || '') ? [{ t: 'Protocolo', u: m.ARCHIVO }] : [], h: '#medic' } : { h: '#medic' }); });
  { const listo = !!TB && !TB.vacio && TB.lab, x = listo ? agLugares().find(a => a.cod === cod && del(a.lugar)) : null, r = x ? aguaResp(x) : '', ha = '#agua/' + (cod === 'HSST' ? 'Rawson' : 'Trelew'), v = x ? [legIso(x.parcial) || legMas(x.ultimo, 6), legIso(x.completo)].filter(Boolean).sort()[0] || '' : '', mal = x ? agMal(x) : [];
    lee(8, '10a', 'Análisis de agua', 'hys', !listo ? { h: ha } : !x || !agIso(x.ultimo) ? { e: 'gr', d: '', h: ha } : { e: r === 'si' ? (v ? venc(v, 30) : 'ok') : 'er', f: x.ultimo, v: r === 'no' ? '' : v, h: ha,
      d: r === 'no' ? 'No apta' + (mal.length ? ' en ' + hoyLista(mal.map(m => m.toLowerCase()), 3) : '') : x.sinConclusion > 0 ? 'El laboratorio no puso conclusión' : r === 'si' ? 'Apta' : 'Vencido' + (agIso(x.fq) ? '' : '. Falta el físico-químico') });
    // La limpieza vale un año (Belén, 11/2026). El dato «limpios» del libro usa el plazo para pedir el muestreo (en el HZT, 30 días): acá no sirve
    const t = x && x.tanques || {}, q = x ? aguaTanques(x) : 'sd', vieja = legIso(t.primera) || legIso(t.ultima), vt = vieja ? legMas(vieja, 12) : '', sf = listo ? (TB.tanques || []).filter(a => a.cod === cod && del(a.sitio) && a.estado === 'sin').length : 0;
    lee(8, '10b', 'Limpieza de tanques', q === 'mant' || q === 'obra' || cod !== 'HZT' ? 'inst' : 'hys', !listo ? { h: ha } : { e: q === 'sd' || q === 'mant' ? 'gr' : q === 'obra' ? 'wa' : q === 'na' || !vt ? 'er' : sf && venc(vt) === 'ok' ? 'wa' : venc(vt), f: q === 'sd' ? '' : legIso(t.ultima), v: q === 'sd' || q === 'na' ? '' : vt, h: ha,
      d: q === 'sd' ? 'No hay tanques cargados' : q === 'mant' ? 'La hace el mantenimiento del lugar' : q === 'obra' ? 'Sin acceso a los tanques: necesita una obra' : hoyPl(t.n, 'tanque', 'tanques') + (q === 'na' ? '. Hay que repetir la limpieza: el último análisis dio no apta' : !vt ? ' sin fecha de limpieza' : sf ? ', ' + sf + ' sin fecha de limpieza' : '') }); }
  { const V = MIPYV && MIPYV.ok ? MIPYV.visitas.filter(x => x.cod === cod && del(x.sitio)).map(x => legIso(x.fecha)).filter(Boolean).sort() : null, u = V && V[V.length - 1], G = TB && !TB.vacio ? (TB.acciones || []).filter(a => a.cod === cod && del(a.sitio) && tcEsPlagas(a)) : [], D = docs('11')[0];
    if (!V) lee(9, '11', '', cod === 'HZT' ? 'hys' : 'inst', { up: true, h: '#plagas' });
    else { const f = [u, D && legIso(D.vigencia)].filter(Boolean).sort().pop() || '', v = legMas(f, 3);
      lee(9, '11', '', cod === 'HZT' ? 'hys' : 'inst', { e: !f ? 'gr' : v < hoy || G.length ? 'wa' : 'ok', f: f, v: v, up: true, m: 3, h: '#plagas', d: G.length ? hoyPl(G.length, 'caso abierto', 'casos abiertos') : '' }); } }
  { const n = DE.L && DE.L.nte && DE.L.nte[cod], v = n ? legMas(n.fecha, 12) : '';
    sube(10, '12', '', 'hys', /\bnte\b|trabajadores expuestos/, 12, n ? { e: venc(v), f: n.fecha, v: v, docs: [{ t: n.codigo, u: n.url }], h: '#nte/' + ce } : { h: '#nte/' + ce }); }
  sube(11, '13', '', 'inst', /ascensor|montacargas/, 1);
  // Informes mensuales (modulos/ascensores.js): vale hasta fin del mes siguiente al último cargado
  if (hosp && /^(HMH|HZT|HSST)$/.test(cod)) { const x = F[F.length - 1], i = vivos ? ascInformes(cod) : [], u = i[i.length - 1], n = i.length ? ascFaltan(cod).length : 0; x.h = '#asc/' + cod; x.up = false;
    if (u) { x.v = legMas(ascMas(u.mes, 1) + '-31', 0); x.e = x.v < hoy ? 'er' : n || u.obs ? 'wa' : 'ok'; x.d = hoyPl(i.length, 'informe mensual', 'informes mensuales') + (n ? '. ' + (n === 1 ? 'Falta ' : 'Faltan ') + hoyPl(n, 'mes', 'meses') : '') + (u.obs ? '. El último tiene observaciones' : ''); } }
  // El plan es un documento; los planos de residuos se leen de la herramienta. Si el plan está cargado ya los trae: al armar el legajo no vienen tildados, para no repetirlos
  { const m = pl(12); sube(12, '14', '', 'hys', /plan de gestion.*residuos/, 12); const x = F[F.length - 1]; if (m) { x.planos = m.planos.map(d => Object.assign({}, d, { si: !x.docs.length })); if (!x.docs.length && x.e === 'gr') x.d = 'Falta el plan. Los planos están'; } }
  return F;
}
const legDet = x => [x.d, x.f ? (x.k === '10a' ? 'Análisis del ' : x.k === '10b' ? 'Última limpieza ' : x.k === '8' ? 'Último control ' : x.k === '11' ? 'Último registro ' : x.planos && !x.docs.length ? 'Último cambio ' : 'Del ') + fechaTxt(x.f) : '', x.v ? (x.v < legHoy() ? 'venció el ' : 'vence el ') + fechaTxt(x.v) : ''].filter(Boolean).join(' · ');
const legResp = x => x.dep === 'hys' ? 'HyS' : 'Institución';
const LEG_TAG = p => p.nac ? '<span class="lgN">Obligación nacional</span>' : p.tag ? '<span class="lgN">' + esc(p.tag) + '</span>' : '<span class="lgG">Solo guía de Buenos Aires</span>';

// El último legajo armado de ese lugar (DOCUMENTOS_EST, PUNTO_LEGAJO = L)
function legUltimo(cod, L) { const K = lugClaves(cod); return ((DE.L && DE.L.documentos) || []).filter(d => d.cod === cod && d.punto === 'L' && K(d.lugar).kk === L.k && deVivo(d)).pop(); }

function legHtml(cod, L) {
  const F = legFilas(cod, L), V = F.filter(x => x.aplica), no = F.filter(x => !x.aplica), falta = d => V.filter(x => x.dep === d && (x.e === 'er' || x.e === 'gr')).length, lug = legLugares(cod), ult = legUltimo(cod, L);
  const res = V.some(x => x.e === null) ? 'Leyendo los datos…' : 'Faltan o están pendientes: ' + falta('hys') + ' de HyS y ' + falta('inst') + ' de la institución. Al día: ' + V.filter(x => x.e === 'ok').length + '.';
  const fila = x => '<div class="lgF">' + (x.t ? '<b>' + esc(x.t) + '</b>' : '') + '<div class="lgD"><span>' + (esc(legDet(x)) || '<span class="mu">Sin documento ni fecha</span>') + '</span>' +
      (x.planos ? '<details class="lgV"><summary>Ver los planos (' + x.planos.length + ')</summary><span class="lgL">' + x.planos.map(d => '<a href="' + esc(d.u) + '" target="_blank" rel="noopener">' + esc(d.t) + ' ↗</a>').join('') + '</span></details>' : '') +
      (x.docs.length ? '<span class="lgL">' + x.docs.slice(0, 3).map(d => '<a href="' + esc(d.u) + '" target="_blank" rel="noopener">' + esc(d.t) + ' ↗</a>').join('') + (x.docs.length > 3 ? '<a href="#docest/' + encodeURIComponent(cod) + '">y ' + (x.docs.length - 3) + ' más</a>' : '') + '</span>' : '') + (x.obs ? '<span class="mu">' + esc(x.obs) + '</span>' : '') + '</div>' +
    '<div class="lgQ"><span>' + legResp(x) + '</span><button type="button" class="link" data-lgr="' + x.k + '">' + (x.resp ? esc(x.resp) : 'Responsable: s/d') + '</button></div>' +
    '<div class="lgE">' + (x.e ? '<i class="chip ' + x.e + '">' + LEG_EST[x.e] + '</i>' : '') + '</div>' +
    '<div class="lgA">' + (x.h ? '<a class="btn sec" href="' + esc(x.h) + '">' + (x.e === 'gr' && !x.up ? 'Cargar' : 'Abrir') + '</a>' : '') + (x.up ? '<button type="button" class="btn sec" data-lgu="' + x.k + '">Subir</button>' : '') + '</div></div>';
  return '<div class="lgH"><div><h2>Legajo técnico · ' + esc(L.central ? cod : L.s) + '</h2><span class="mu peq">' + esc(res) + '</span></div><div class="filtros">' +
      (lug.length > 1 ? '<label class="f">Lugar<select class="c" id="lgSel">' + lug.map(x => '<option value="' + esc(x.k ? x.s : '') + '"' + (x.k === L.k ? ' selected' : '') + '>' + esc(x.central ? cod + ' (hospital)' : x.s) + '</option>').join('') + '</select></label>' : '') + '<button type="button" class="btn sec" id="lgImp">Imprimir el índice</button><button type="button" class="btn pri" id="lgArm">Armar legajo</button></div></div>' +
    (ult ? '<p class="lgU">Último legajo armado: ' + fechaTxt(ult.cargado) + ' · <a href="' + esc(ult.url) + '" target="_blank" rel="noopener">Abrir el documento ↗</a></p>' : '') +
    LEG_P.map(p => { const l = V.filter(x => x.p === p.n); if (!l.length) return '';
      return '<div class="lgP"><div class="lgT"><h3><span>' + p.n + '</span>' + esc(p.t) + '</h3>' + LEG_TAG(p) + '<details><summary>Norma y frecuencia</summary><p>' + esc(p.norma) + '.</p><p>' + esc(p.frec) + (p.fd === 'g' ? ' (lo pide la guía; la norma nacional no fija ese plazo)' : p.fd === 'n' ? ' (norma nacional)' : '') + '.</p></details></div><div class="lgR">' + l.map(fila).join('') + '</div></div>'; }).join('') +
    (no.length ? '<div class="lgP lgX"><span class="mu">No corresponde a este lugar:</span> ' + no.map(x => esc(LEG_P[x.p - 1].t + (x.t ? ', ' + x.t.toLowerCase() : '')) + ' <button type="button" class="link" data-lgr="' + x.k + '">Cambiar</button>').join(' · ') + '</div>' : '') +
    '<p class="mu peq lgN0">«Sin cargar» no quiere decir que no exista: nadie lo cargó. La guía es de la Provincia de Buenos Aires y en Chubut no es obligatoria; lo marcado como «Obligación nacional» sí rige acá.</p>';
}
function legEnlazar(cod, L) {
  const s = $('lgSel'); if (s) s.onchange = () => { location.hash = '#ficha/' + encodeURIComponent(cod) + (s.value ? '/l/' + encodeURIComponent(s.value) : ''); };
  if ($('lgArm')) $('lgArm').onclick = () => legArmar(cod, L);
  if ($('lgImp')) $('lgImp').onclick = () => impPVer('', legHoja(cod, L), 'Legajo técnico · ' + (L.central ? cod : L.s));
  const fil = k => legFilas(cod, L).find(x => x.k === k), nom = x => LEG_P[x.p - 1].t + (x.t ? ' · ' + x.t : '');
  document.querySelectorAll('[data-lgr]').forEach(b => b.onclick = () => { const x = fil(b.dataset.lgr);
    modal(x.p + '. ' + nom(x), [['RESPONSABLE', 'Quién lo mantiene al día'], ['APLICA', '¿Corresponde a este lugar?', ['Sí', 'No']], ['OBSERVACIONES', 'Observaciones', null, 1]], { RESPONSABLE: x.resp, APLICA: x.aplica ? 'Sí' : 'No', OBSERVACIONES: x.obs }, async v => {
      const r = await api('p_docest_legajo', Object.assign({ cod: cod, lugar: L.central ? '' : L.s, punto: x.k, nombre: nom(x) }, v), 60000); if (!r.ok) return r.mensaje || r.error || 'No se pudo guardar.';
      toast('Guardado.'); legRecargar(cod); return ''; }, '<p class="mu peq" style="margin:0">Queda en BASE COMÚN › LEGAJO_TECNICO, donde también se puede cambiar.</p>'); });
  document.querySelectorAll('[data-lgu]').forEach(b => b.onclick = () => legSubir(cod, L, fil(b.dataset.lgu), nom));
}
async function legRecargar(cod) { try { DE.L = await api('p_docest_lista', { fresco: true }, 120000); } catch (e) { toast('Se guardó, pero no se pudo actualizar la pantalla.'); } if (flVigente(cod)) flPintar(cod); }
// Sube un PDF o hasta 5 fotos de la hoja firmada: queda como documento del establecimiento, con el lugar y el punto
function legSubir(cod, L, x, nom) {
  let fotos = [];
  const lug = L.central ? cod : L.s;
  modal('Subir · ' + x.p + '. ' + nom(x), [['TITULO', 'Nombre del documento'], ['FECHA_VIGENCIA', 'Fecha del documento', 'date'], ['FECHA_VENCIMIENTO', 'Vence', 'date'], ['OBSERVACIONES', 'Observaciones', null, 1]], { TITULO: nom(x) + ' · ' + lug, FECHA_VIGENCIA: legHoy(), FECHA_VENCIMIENTO: x.m ? legMas(legHoy(), x.m) : '' }, async v => {
    if (!v.TITULO.trim()) return 'Falta el nombre.'; const url = ($('lgUrl').value || '').trim(); if (!fotos.length && !url) return 'Falta el archivo o el enlace.'; if (!fotos.length && !/^https:\/\/(docs|drive)\.google\.com\//.test(url)) return 'El enlace tiene que ser de Google Drive.'; if (v.FECHA_VIGENCIA > legHoy()) return 'La fecha del documento no puede ser futura.';
    const r = await api('p_docest_guardar', Object.assign({ cod: cod, LUGAR: L.central ? '' : L.s, PUNTO_LEGAJO: x.k, TEMA: x.k === '14' ? 'Residuos' : 'Seguridad', TIPO: x.k === '7a' || x.k === '5a' || x.k === '14' ? 'Plan' : 'Registro' }, fotos.length ? { archivo: { base64: fotos[0].base64, tipo: fotos[0].tipo, nombre: v.TITULO, mas: fotos.slice(1).map(f => f.base64) } } : { url: url }, v), 240000);
    if (!r.ok) return r.mensaje || r.error || 'No se pudo guardar.'; toast('Documento guardado.'); TB = null; legRecargar(cod); return '';
  }, '<label class="f">Un PDF o hasta 5 fotos<input class="c" type="file" id="lgArch" accept="application/pdf,image/*" multiple></label><div class="mu peq" id="lgArchN"></div><label class="f">O el enlace, si ya está en Drive<input class="c" id="lgUrl" placeholder="https://docs.google.com/…"></label><p class="mu peq" style="margin:0">' + (x.m ? 'El vencimiento se calcula solo: ' + hoyPl(x.m, 'mes', 'meses') + ' desde la fecha. Se puede cambiar. ' : '') + 'Si ya hay uno con el mismo nombre, queda reemplazado por este.</p>');
  const fv = document.querySelector('#ov [data-k="FECHA_VIGENCIA"]'), ve = document.querySelector('#ov [data-k="FECHA_VENCIMIENTO"]'); if (x.m) fv.onchange = () => { if (fv.value) ve.value = legMas(fv.value, x.m); };
  $('lgArch').onchange = async () => { const fs = Array.from($('lgArch').files || []), m = $('lgArchN'), pdf = fs.filter(f => f.type === 'application/pdf'); fotos = []; m.textContent = '';
    if (pdf.length) { if (fs.length > 1) return m.textContent = 'Un PDF va solo: elegí un PDF o solo fotos.'; if (pdf[0].size > 6 * 1024 * 1024) return m.textContent = 'El PDF pesa más de 6 MB.';
      fotos = [{ base64: await new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(pdf[0]); }), tipo: 'application/pdf' }]; }
    else { if (fs.length > 5) m.textContent = 'Se toman las primeras 5 fotos. '; const l = []; for (const f of fs.slice(0, 5)) { const y = await impPAchicar(f); if (y) l.push(y); } fotos = l; }
    m.textContent += fotos.length ? 'Listo para guardar: ' + hoyPl(fotos.length, 'archivo', 'archivos') + '.' : 'No se pudo leer el archivo.'; };
}
// Índice para una inspección: una hoja con los puntos que corresponden al lugar
function legHoja(cod, L) {
  const F = legFilas(cod, L).filter(x => x.aplica), e = ((RES && RES.filas) || []).find(x => x.cod === cod), d = (FICHAS[cod] && FICHAS[cod].datos) || {}, sd = v => v && v !== 's/d' ? esc(v) : 's/d';
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Legajo técnico ' + esc(L.central ? cod : L.s) + '</title><style>@page{size:A4;margin:14mm 12mm}*{box-sizing:border-box}body{font:11px/1.4 "Plus Jakarta Sans",Arial,sans-serif;color:#1B2A31;margin:0;padding:14px}h1{font-size:18px;margin:0;color:#0D313F}.s{margin:2px 0 10px;color:#4F616B}table{width:100%;border-collapse:collapse}th{background:#0D313F;color:#fff;text-align:left;padding:5px 6px;font-size:10px;-webkit-print-color-adjust:exact;print-color-adjust:exact}td{border-bottom:1px solid #D5DEE2;padding:5px 6px;vertical-align:top}tr{break-inside:avoid}thead{display:table-header-group}small{color:#4F616B;display:block}.fi{display:flex;gap:40px;margin-top:46px;break-inside:avoid}.fi div{flex:1;border-top:1px solid #1B2A31;padding-top:4px}.pie{margin-top:18px;display:flex;justify-content:space-between;align-items:center;color:#4F616B}.pie img{height:38px}@media screen and (max-width:640px){body{overflow-x:auto}table{min-width:680px}}</style></head><body>' +
    '<h1>Legajo técnico de higiene y seguridad</h1><p class="s">' + esc(L.central ? (e ? e.nombre : cod) : (tcEsCaps(L.s) ? '' : 'CAPS ') + L.s + ' · depende del ' + (e ? e.nombre : cod)) + '<br>' + (L.central ? 'Dirección: ' + sd(d.DIRECCION) + ' · ' : '') + 'Director/a: ' + sd(d.DIRECTOR) + '<br>Índice al ' + fechaTxt(legHoy()) + ' · Versión 0</p>' +
    '<table><thead><tr><th style="width:26px">N.º</th><th style="width:29%">Punto</th><th>Documento o control</th><th style="width:64px">Fecha</th><th style="width:64px">Vence</th><th style="width:62px">Estado</th><th style="width:17%">Responsable</th></tr></thead><tbody>' +
    F.map((x, i) => { const p = LEG_P[x.p - 1], pri = !i || F[i - 1].p !== x.p; return '<tr><td>' + (pri ? '<b>' + p.n + '</b>' : '') + '</td><td>' + (pri ? '<b>' + esc(p.t) + '</b><small>' + (p.nac || p.tag ? esc(p.norma) : 'Solo guía de Buenos Aires') + '</small>' : '') + '</td><td>' + (x.t ? '<b>' + esc(x.t) + '</b> ' : '') + esc(x.d) + x.docs.slice(0, 5).map(y => '<small>' + esc(y.t) + '</small>').join('') + (x.obs ? '<small>' + esc(x.obs) + '</small>' : '') + '</td><td>' + (x.f ? fechaTxt(x.f) : 's/d') + '</td><td>' + (x.v ? fechaTxt(x.v) : '—') + '</td><td>' + (LEG_EST[x.e] || '—') + '</td><td>' + legResp(x) + '<small>' + (x.resp ? esc(x.resp) : 's/d') + '</small></td></tr>'; }).join('') + '</tbody></table>' +
    '<div class="fi"><div>Higiene y Seguridad · firma y aclaración</div><div>Dirección · firma y aclaración</div></div><div class="pie"><span>Estructura basada en la guía «Legajo técnico de higiene y seguridad», Provincia de Buenos Aires, enero de 2026.</span><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div></body></html>';
}
(function () { const s = document.createElement('style'); s.id = 'lgCss';
  s.textContent = '.lgH{display:flex;justify-content:space-between;gap:10px 18px;flex-wrap:wrap;align-items:flex-end;padding:14px 18px}.lgH .filtros{align-items:flex-end}.lgP{border-top:1px solid var(--ln);display:grid;grid-template-columns:250px minmax(0,1fr);gap:4px 22px;padding:12px 18px}.lgT h3{margin:0 0 5px;font-size:15px;display:flex;gap:8px;color:var(--az)}.lgT h3 span{min-width:20px}.lgN,.lgG{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:2px 7px;margin-left:28px;background:#E3EEF2;color:var(--az)}.lgG{background:#fff;border:1px dashed #8A9BA4;color:var(--mu)}.lgT details{margin:5px 0 0 28px;font-size:12.5px;color:var(--mu)}.lgT summary{cursor:pointer}.lgT p{margin:4px 0 0}' +
    '.lgF{display:grid;grid-template-columns:minmax(0,1fr) 140px 88px 150px;gap:2px 14px;align-items:center;padding:5px 0;font-size:14px}.lgF+.lgF{border-top:1px solid #EEF2F4;margin-top:4px;padding-top:9px}.lgF>b{grid-column:1/-1}.lgD{display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}.lgL{display:flex;flex-direction:column;font-size:13px}.lgQ{display:flex;flex-direction:column;align-items:flex-start;font-size:13px}.lgQ .link{text-align:left;font-size:12.5px;padding:2px 0}.lgE i{font-style:normal}.lgA{display:flex;gap:6px;justify-content:flex-end}.lgA .btn{padding:6px 11px;font-size:13px}.lgX{display:block;font-size:14px}.lgV summary{cursor:pointer;font-size:13px;color:var(--az);padding:2px 0}.lgU{margin:0;padding:0 18px 12px;font-size:14px}.lgN0{margin:0;padding:12px 18px;border-top:1px solid var(--ln)}' +
    '@media(max-width:1100px){.lgP{grid-template-columns:minmax(0,1fr)}}@media(max-width:640px){.lgH,.lgP,.lgN0{padding-left:14px;padding-right:14px}.lgF{grid-template-columns:minmax(0,1fr) auto}.lgF .lgD{grid-column:1/-1}.lgF .lgE{justify-self:end;grid-row:auto}.lgA{grid-column:1/-1;justify-content:flex-start}.lgA .btn{min-height:40px}.lgH .filtros,.lgH label.f{width:100%}}';
  document.head.appendChild(s); })();
