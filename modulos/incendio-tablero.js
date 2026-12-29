// Portal HyS · 7 · Incendio · Tablero y lista de un lugar (16.14, 24/12/2026). Belén: «el tablero de control de cada módulo está mal diseñado y no muestra lo útil» y «debería ser desplegable».
// Tablero: qué hay que hacer (recarga, control del mes y cambios para revisar, en una sola lista), cada lugar en un renglón y las notas de recarga.
// Lista de un lugar: extintores, hidrantes y pulsadores por separado y por N.º (pedido del 09/12/2026), un renglón por equipo que se abre con todos los datos, fotos y botones.
// Lee p_inc_tablero y p_inc_detalle (Incendio.gs). Los formularios de alta, control y corrección están en incendio.js.
// Por ciudad (Belén, 24/12/2026: «tiene que estar por ciudad»): se ve Trelew o Rawson, y nunca se suman. INCP.cods son los hospitales de la ciudad elegida.
const INC_RED = { Trelew: ['HMH', 'HZT'], Rawson: ['HSST'] };
const INCP = { red: LS.get('incRed', '') === 'Rawson' ? 'Rawson' : 'Trelew', get cods() { return INC_RED[this.red]; }, pidiendo: {}, falla: {}, n: {}, abiertos: {}, filas: {} };
const icFecha = v => /^\d{4}-\d{2}-\d{2}/.test(v || '') ? fechaTxt(v) : /^\d{1,2}\/\d{1,2}\/\d{4}/.test(v || '') ? String(v).slice(0, 10) : 's/d';
const icN = (n, a, b) => n.toLocaleString('es-AR') + ' ' + (n === 1 ? a : b);
const icFaltaCtl = e => !e.est.baja && (e.est.toca || e.est.control !== 'aldia');
const icUso = D => D.extintores.filter(e => !e.est.baja);
// Las mismas palabras en Lugares, en la ficha y en el tablero (29/12/2026, Belén: «adolescencia dice uno de 3 y no da buena calidad de info»)
const incCargaPartes = (v, p, s) => [[v, 'vencido', 'vencidos'], [p, 'vence pronto', 'vencen pronto'], [s, 'sin fecha', 'sin fecha']].filter(x => x[0]).map(x => icN(x[0], x[1], x[2]));
// En un edificio con varios servicios (SITIOS_INC › DEPENDENCIAS, hoy la Sede ex ADOS), cuántos hay en cada uno y cómo están: [{ n, total, t }]. null = todavía no se leyó
function incServicios(cod, sitio) {
  const D = INCD[cod]; if (!D || !D.ok) return null; if (((D.sitios.find(x => x.SITIO === sitio) || {}).DEPENDENCIAS || []).length < 2) return [];
  const G = {}; icUso(D).filter(e => e.SITIO === sitio && incEqDe(e) === 'Extintor').forEach(e => { const k = e.SECTOR || 'Servicio s/d'; (G[k] = G[k] || []).push(e); });
  return Object.keys(G).sort((a, b) => a.localeCompare(b, 'es')).map(k => { const c = x => G[k].filter(e => e.est.carga === x).length; return { n: k, total: G[k].length, t: incCargaPartes(c('vencida'), c('porvencer'), c('sd')).join(', ') || 'al día' }; });
}
const incServTxt = S => S.map(x => x.n + ': ' + x.t).join('. ');
// Pide la lista de un establecimiento una sola vez, sin frenar la pantalla que la necesita
function incServPedir(cod, listo) {
  if (INCD[cod] || INCP.pidiendo[cod] || INCP.falla[cod]) return; INCP.pidiendo[cod] = true;
  api('p_inc_detalle', { cod: cod, fresco: false }, 180000).then(r => { if (r && r.ok) { INCD[cod] = r; INC_T[cod] = Date.now(); } else INCP.falla[cod] = true; }).catch(() => { INCP.falla[cod] = true; }).then(() => { INCP.pidiendo[cod] = false; listo(); });
}
// Control del mes: el de diciembre se puede hacer hasta el 5 de enero (Incendio.gs › incControlEstado_)
function icControl(L) {
  const falta = L.filter(icFaltaCtl), v = falta.filter(e => e.est.control === 'aldia').map(e => e.est.vtoControl).filter(Boolean).sort()[0] || '', M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return { total: L.length, falta: falta.length, hechos: L.length - falta.length, atrasados: falta.filter(e => e.est.control !== 'aldia').length, vto: v, mes: v ? M[(Number(v.slice(5, 7)) + 10) % 12] : '' };
}
function incTbEstilos() {
  capTbEstilos(); if ($('incTbCss')) return; const s = document.createElement('style'); s.id = 'incTbCss';
  s.textContent = '.agC{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.agC button{font:inherit;text-align:left;cursor:pointer;background:#fff;color:inherit;border:2px solid var(--ln);border-radius:12px;padding:12px 16px}.agC button.on{background:var(--az);border-color:var(--az);color:#fff}.agC b{display:block;font-size:19px}.agC span{font-size:13.5px;opacity:.9}.agC em{font-style:normal;font-weight:700}.icL{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr);gap:4px 18px;align-items:center;padding:11px 18px;border-top:1px solid #EEF2F4;color:inherit;text-decoration:none;font-size:14.5px}.icL b{color:var(--az)}a.icL:hover b{text-decoration:underline}.icL small{display:block;color:var(--mu);font-size:13px}.icL.h{font-size:12.5px;font-weight:700;color:var(--mu);border-top:0;padding:4px 18px 8px}.icPs{display:flex;flex-direction:column;gap:8px;margin-top:-12px}.icP{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:14px 18px}.icP>div:first-child{flex:1 1 320px;min-width:0}.icP b{display:block;color:var(--az);font-size:15.5px}.icP small{display:block;color:var(--mu);font-size:13.5px}.icP .cpn{margin:0}.icMal{color:var(--er);font-weight:700}' +
    '.icE{border-top:1px solid #EEF2F4}.icE>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:64px minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.2fr);gap:2px 16px;align-items:center;padding:10px 2px;font-size:14.5px}.icE>summary::-webkit-details-marker{display:none}.icE>summary b{color:var(--az)}.icE>summary:hover b{text-decoration:underline}.icE small{display:block;color:var(--mu);font-size:13px}.icE .fin{text-align:right}.icE .chip{margin:2px 0 2px 4px}' +
    '.icX{background:var(--bg);border-radius:10px;padding:14px 16px;margin:0 0 12px}.icX dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px 18px;margin:0 0 12px}.icX dt{font-size:12.5px;color:var(--mu)}.icX dd{margin:0;font-size:14.5px}.icX p{margin:0 0 10px;font-size:14px}' +
    '@media(max-width:640px){.icL{grid-template-columns:minmax(0,1fr);padding:12px 14px}.icL.h{display:none}.icL [data-l]::before{content:attr(data-l) ": ";color:var(--mu)}.icE>summary{grid-template-columns:52px minmax(0,1fr)}.icE>summary>span:nth-child(3){grid-column:2}.icE .fin{grid-column:2;text-align:left}.icE .chip{margin:2px 4px 2px 0}}';
  document.head.appendChild(s);
}
// 28/12/2026 (Belén: «el portal no actualiza los extintores»): lo leído quedaba en la memoria de la pestaña hasta recargar la página, y «Actualizar»
// no volvía a leer la lista de equipos. Ahora vale 1 minuto (después se vuelve a pedir, sin borrar lo que se ve) y se revisa al volver a la pestaña.
const INC_T = {}, incVieja = k => Date.now() - (INC_T[k] || 0) > 60000;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !/^#inc(est)?(\/|$)/.test(location.hash) || !$('ov') || !$('ov').hidden || (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) return;
  if (incVieja(location.hash.split('/')[0] === '#inc' ? 't' : decodeURIComponent(location.hash.split('/')[1] || ''))) { const y = window.scrollY; router(); requestAnimationFrame(() => window.scrollTo(0, y)); }
});
// El detalle de cada establecimiento (de ahí sale el control del mes) llega en segundo plano
function incTbPedir(fresco) {
  INCP.cods.forEach(c => { if ((INCD[c] && !fresco && !incVieja(c)) || INCP.pidiendo[c] || (INCP.falla[c] && !fresco) || !INCT.lugares.some(L => L.cod === c && L.r.total)) return;
    INCP.pidiendo[c] = true; INCP.falla[c] = false;
    api('p_inc_detalle', { cod: c, fresco: !!fresco }, 180000).then(r => { if (r && r.ok) { INCD[c] = r; INC_T[c] = Date.now(); } else INCP.falla[c] = true; }).catch(() => { INCP.falla[c] = true; })
      .then(() => { INCP.pidiendo[c] = false; if (location.hash.split('/')[0] === '#inc' && $('icCada') && $('ov').hidden) incTbDatos(); }); });
}
// Números y lugares: se redibujan solos cuando llega cada detalle, sin tocar las notas que se estén armando
function incTbDatos() {
  const W = INCT.lugares.filter(L => INCP.cods.indexOf(L.cod) >= 0), con = W.filter(L => L.r.total), sin = W.filter(L => !L.r.total), cods = INCP.cods.filter(c => con.some(L => L.cod === c)), listos = cods.filter(c => INCD[c]), falta = cods.filter(c => !INCD[c]);
  const por = k => cods.map(c => [c, con.filter(L => L.cod === c).reduce((s, L) => s + (L.r[k] || 0), 0)]).filter(x => x[1]);
  const C = icControl([].concat(...listos.map(c => icUso(INCD[c])))), ver = por('paraVerificar'), nv = ver.reduce((s, x) => s + x[1], 0);
  const espera = falta.some(c => INCP.falla[c]) ? 'No se pudo leer ' + falta.join(' y ') + '. Tocá «Actualizar».' : 'Leyendo ' + falta.join(' y ') + '…';
  // 28/12/2026 (Belén: «esta pantalla es bastante confusa»): un solo «Para hacer». Antes había tres números con totales distintos (116, 173 y 151) que repetían la tarea de recarga.
  const red = c => c === 'HMH' ? 'HMH' : c + ' y sus CAPS', boton = (c, q, n) => '<button type="button" class="btn sec" data-icver="' + c + '" data-icq="' + q + '">Ver ' + red(c) + ' (' + n + ')</button>';
  const clases = L => ['Extintor', 'Hidrante', 'Pulsador'].map(k => [k, L.filter(e => incEqDe(e) === k).length]).filter(x => x[1]).map(x => icN(x[1], x[0].toLowerCase(), x[0] === 'Extintor' ? 'extintores' : x[0] === 'Hidrante' ? 'hidrantes' : 'pulsadores')).join(' y ');
  const pend = listos.map(c => [c, icUso(INCD[c]).filter(icFaltaCtl)]).filter(x => x[1].length), tarea = (t, d, chip, bot) => '<div class="card icP"><div><b>' + t + '</b><small>' + d + '</small></div>' + (chip ? '<span class="chip ' + chip[0] + '">' + chip[1] + '</span>' : '') + '<div class="cpn">' + bot + '</div></div>';
  const filas = !con.length ? '' : (falta.length ? '<div class="card icP"><div><b>Control del mes</b><small>' + espera + '</small></div></div>' : C.falta ? tarea('Hacer el control' + (C.mes ? ' de ' + C.mes : ' del mes') + ': ' + (C.falta === 1 ? 'falta 1 equipo' : 'faltan ' + C.falta + ' equipos'), pend.map(x => red(x[0]) + ': ' + clases(x[1])).join('. ') + '.' + (C.atrasados ? ' ' + icN(C.atrasados, 'atrasado', 'atrasados') + '.' : ''), C.atrasados ? ['er', 'Atrasado'] : C.vto ? ['gr', 'Hasta el ' + fechaTxt(C.vto)] : null, pend.map(x => boton(x[0], 'sinctl', x[1].length)).join('')) : '') +
    (nv ? tarea(nv === 1 ? 'Revisar 1 cambio que cargó el equipo' : 'Revisar ' + nv + ' cambios que cargó el equipo', 'Los hicieron desde el celular y falta tu visto bueno.', null, ver.map(x => boton(x[0], 'verificar', x[1])).join('')) : '');
  $('icNum').innerHTML = !con.length ? '<div class="card"><h2 style="margin:0 0 6px">En ' + INCP.red + ' no hay extintores cargados</h2><p style="margin:0">No quiere decir que no haya: nadie los cargó en el portal. Tocá un lugar para agregar el primero.</p></div>' : filas;
  $('icNum').hidden = con.length > 0 && !filas; incTbTitulo();
  const fila = L => { const r = L.r, E = INCD[L.cod] ? icUso(INCD[L.cod]).filter(e => e.SITIO === L.sitio) : null, c = E && icControl(E), v = E && E.map(e => e.est.carga === 'aldia' || e.est.carga === 'porvencer' ? e.VTO_CARGA : '').filter(Boolean).sort()[0];
    const car = incCargaPartes(r.cargaVencida, r.porVencer, r.cargaSd), sv = incServicios(L.cod, L.sitio) || [];
    const h = r.equipos && r.equipos.Hidrante.total, p = r.equipos && r.equipos.Pulsador.total;
    return '<a class="icL" href="#incest/' + encodeURIComponent(L.cod) + '/' + encodeURIComponent(L.sitio) + '"><span><b>' + esc(L.sitio === L.cod ? incNom(L.cod) : (L.tipo === 'CAPS' && !/^CAPS/.test(L.sitio) ? 'CAPS ' : '') + L.sitio) + '</b></span><span data-l="Equipos">' + icN(r.total, 'extintor', 'extintores') + (h || p ? '<small>' + [h ? icN(h, 'hidrante', 'hidrantes') : '', p ? icN(p, 'pulsador', 'pulsadores') : ''].filter(Boolean).join(' · ') + '</small>' : '') + '</span>' +
      '<span data-l="Carga del extintor">' + (car.length ? (r.cargaVencida ? '<span class="icMal">' + car.join(' · ') + '</span>' : car.join(' · ')) : 'Al día') + (r.conObs ? ' · <span class="icMal">' + r.conObs + ' con problema</span>' : '') + (sv.length ? '<small>' + esc(incServTxt(sv)) + '</small>' : '') + (v ? '<small>' + (r.cargaVencida ? 'De los demás, el próximo' : 'El próximo') + ' vence el ' + fechaTxt(v) + '</small>' : '') + '</span>' +
      '<span data-l="Control' + (C.mes ? ' de ' + C.mes : '') + '">' + (c ? (!c.falta ? 'Completo' : !c.hechos ? 'Sin empezar' : c.falta === 1 ? 'Falta 1 equipo' : 'Faltan ' + c.falta + ' equipos') + (c.atrasados ? '<small class="icMal">' + icN(c.atrasados, 'atrasado', 'atrasados') + '</small>' : '') : '…') + '</span></a>'; };
  const orden = (a, b) => INCP.cods.indexOf(a.cod) - INCP.cods.indexOf(b.cod) || b.r.total - a.r.total;
  $('icCada').innerHTML = '<div class="ctH"><div><h2>Cada lugar · ' + INCP.red + '</h2><span class="mu peq">' + (con.length ? 'Tocá un lugar para ver sus equipos y cargar el control.' : 'Todavía sin equipos cargados.') + '</span></div></div>' + (con.length ? '<div class="icL h"><span>Lugar</span><span>Equipos</span><span>Carga del extintor</span><span>Control' + (C.mes ? ' de ' + C.mes : ' del mes') + '</span></div>' : '') + con.sort(orden).map(fila).join('') +
    (sin.length ? '<details class="ctD" data-icd="sin" style="border-top:1px solid var(--ln)"' + (INCP.abiertos.sin || !con.length ? ' open' : '') + '><summary>' + icN(sin.length, 'lugar todavía no tiene extintores cargados', 'lugares todavía no tienen extintores cargados') + '</summary><div>' + INCP.cods.map(c => { const S = sin.filter(L => L.cod === c); return S.length ? '<div><h3>' + esc(incNom(c)) + ' (' + S.length + ')</h3><div class="cpn">' + S.map(L => '<a class="fchip" style="text-decoration:none" href="#incest/' + encodeURIComponent(L.cod) + '/' + encodeURIComponent(L.sitio) + '">' + esc(L.sitio) + '</a>').join('') + '</div></div>' : ''; }).join('') + '</div></details>' : '');
  document.querySelectorAll('[data-icver]').forEach(b => b.onclick = () => { INCF.ver = b.dataset.icq; INCF.q = ''; location.hash = '#incest/' + b.dataset.icver; });
  incTbPliegues($('icCada'));
}
const incTbPliegues = caja => caja.querySelectorAll('details[data-icd]').forEach(d => d.ontoggle = () => { INCP.abiertos[d.dataset.icd] = d.open; });
const incTbTareas = fresco => hoyDelModulo(x => (x.eje === '7' || String(x.mod || '').split(' ')[0] === '7') && (!hoyCod(x) || hoyRed(hoyCod(x)) === INCP.red[0]), '#inc', incTbHacer, fresco);
function incTbHacer() { const c = $('icHacer'); if (!c) return; const X = incTbTareas(); c.innerHTML = X.html; X.enlazar(); incTbTitulo(); }
// Las tareas del módulo y las de esta pantalla van en una sola lista: el título no puede decir «Nada pendiente» si abajo hay algo
function incTbTitulo() { const h = $('icHacer') && $('icHacer').querySelector('h2'), n = $('icNum'); if (!h || !n) return; if (h.dataset.t === undefined) h.dataset.t = h.textContent; h.textContent = n.querySelector('.icP') ? 'Para hacer' : h.dataset.t; }
async function incTablero(fresco) {
  if (!RES) { const g = LS.get('res', null); if (g) { RES = g; refrescarRes(); } }
  const sub = (location.hash.split('/')[1] || '').toLowerCase(); incTbEstilos();
  if (sub === 'qr') return incQrPantalla(fresco);
  if (/^(trelew|rawson)$/.test(sub)) { INCP.red = sub === 'rawson' ? 'Rawson' : 'Trelew'; LS.set('incRed', INCP.red); history.replaceState(null, '', '#inc'); }
  if (!INCT || fresco || incVieja('t')) { cargando('#inc', 'Armando el tablero de incendio…'); try { INCT = await api('p_inc_tablero', { fresco: !!fresco }, 180000); INC_T.t = Date.now(); } catch (e) { return; } if (location.hash.split('/')[0] !== '#inc') return; }
  if (!INCT.ok) { const r = INCT; INCT = null; return incNoInstalado('#inc', r); }
  if (sub === 'notas') INCP.abiertos.notas = true;
  const X = incTbTareas(fresco), ciudad = r => { const V = INCT.lugares.filter(L => INC_RED[r].indexOf(L.cod) >= 0), n = V.reduce((s, L) => s + (L.r.total || 0), 0), v = V.reduce((s, L) => s + (L.r.cargaVencida || 0), 0);
    return '<button type="button" class="' + (INCP.red === r ? 'on' : '') + '" aria-pressed="' + (INCP.red === r) + '" data-icr="' + r + '"><b>' + r + '</b><span>' + (r === 'Trelew' ? 'HMH, HZT y sus CAPS' : 'HSST y sus CAPS') + ' · ' + icN(n, 'extintor', 'extintores') + (v ? ' · <em>' + icN(v, 'vencido', 'vencidos') + '</em>' : '') + '</span></button>'; };
  marco('#inc', '<div class="cab"><div><h1>Incendio</h1></div><div class="filtros"><a class="btn sec" href="' + esc(INCT.libro) + '" target="_blank" rel="noopener">Planilla ↗</a><a class="btn sec" href="' + esc(INCT.carpeta) + '" target="_blank" rel="noopener">Fotos ↗</a><button class="btn sec" id="icAct">Actualizar</button></div></div>' +
    '<div class="agC" role="group" aria-label="Ciudad">' + ciudad('Trelew') + ciudad('Rawson') + '</div><div id="icHacer">' + X.html + '</div><section id="icNum" class="icPs"></section><section class="card tabla" style="padding:0" id="icCada"></section>' +
    '<section class="card" style="padding:0" id="icNo"><details class="ctD" data-icd="notas"' + (INCP.abiertos.notas ? ' open' : '') + '><summary>Notas para pedir la recarga<span class="mu" id="icNoN" style="font-weight:400"></span></summary><div><div id="icNotas"><span class="mu peq">Buscando extintores vencidos…</span></div></div></details></section>' +
    '<section class="card" style="padding:0" id="icAv"><details class="ctD" data-icd="av"' + (INCP.abiertos.av ? ' open' : '') + '><summary>Correo de extintores con problemas y cómo se calculan los avisos</summary><div><p style="margin:0">Si un equipo tiene un problema, sale un solo correo por día (6 h) a SOMI y Mantenimiento, y se repite cada 3 días hasta que se marque resuelto. <button class="link" id="icResumen">Mandar el correo ahora</button></p><p style="margin:0">La carga y la prueba hidráulica avisan 30 días antes. El control de cada mes se puede hacer hasta el día 5 del mes siguiente. Dto. 351/79, cap. 18 y Anexo VII.</p></div></details></section>');
  X.enlazar(); $('icAct').onclick = () => { INCP.falla = {}; incTablero(true); };
  document.querySelectorAll('[data-icr]').forEach(b => b.onclick = () => { INCP.red = b.dataset.icr; LS.set('incRed', INCP.red); incTablero(); });
  incTbDatos(); incTbPedir(fresco); incTbPliegues($('icNo')); incTbPliegues($('icAv'));
  $('icResumen').onclick = async () => { if (!confirm('¿Mandar ahora el correo con todos los extintores con problemas abiertos?')) return; const r = await api('p_inc_resumen', {}, 180000); toast(r.ok ? (r.enviados && r.enviados.length ? r.enviados.join(' · ') : 'No hay extintores con problemas para avisar.') : (r.mensaje || 'No se pudo mandar.')); };
  incNotasPintar('icNotas', INCP.cods, null, !!fresco).then(() => { const b = $('icNoN'); if (!b) return; const G = INCNL && INCNL.ok ? INCNL.grupos.filter(g => INCP.cods.indexOf(g.cod) >= 0) : [], n = INCNL && INCNL.ok ? G.filter(g => g.sinNota).length : 0; b.textContent = !INCNL || !INCNL.ok ? '' : !G.length ? ' · nada vencido' : n ? ' · ' + icN(n, 'lugar sin nota', 'lugares sin nota') : ' · todos con nota'; });
}
function incQrPantalla(fresco) {
  marco('#inc', '<div class="cab"><div><a class="link peq" href="#inc">← Incendio</a><h1>Etiquetas QR</h1></div><div class="filtros"><button class="btn sec" id="icAct">Actualizar</button></div></div><section class="card" id="icEtiq" style="min-width:0"></section>');
  $('icAct').onclick = () => incqPintar('icEtiq', true); incqPintar('icEtiq', !!fresco);
}

// ------------------------------------------------------------------ Equipos de un establecimiento (o de un lugar)
const INC_VER = [['todos', 'Todos', () => true], ['falla', 'Con problema abierto', e => e.falla], ['obs', 'Con observación', e => e.est.conObs], ['vencida', 'Carga vencida', e => e.est.carga === 'vencida'], ['porvencer', 'Vence en 30 días', e => e.est.carga === 'porvencer' || e.est.prueba === 'porvencer'],
  ['sinfecha', 'Sin fecha de vencimiento', e => !e.est.baja && e.est.carga === 'sd'],
  ['verificar', 'Para verificar', e => incPend(e)], ['sinctl', 'Falta el control del mes', icFaltaCtl], ['baja', 'De baja', e => e.est.baja]];
async function incEst(a, fresco) {
  if (!RES) { const g = LS.get('res', null); if (g) { RES = g; refrescarRes(); } }
  const H = location.hash.replace(/^#incest\/?/, '').split('/').map(decodeURIComponent), cod = String(a || '').split('/').map(decodeURIComponent)[0];
  if (!cod) return location.hash = '#inc';
  const sitio = H[0] === cod ? H[1] || '' : '';   // el lugar sale siempre de la dirección
  if (INCP.cod !== cod + '/' + sitio) { if (INCP.cod !== undefined) INCF.q = ''; INCP.cod = cod + '/' + sitio; INCP.n = {}; INCP.filas = {}; }
  INCF.sitio = sitio; incTbEstilos();
  if (!INCD[cod] || fresco || incVieja(cod)) { cargando('#incest', 'Abriendo los equipos de ' + incNom(cod) + '…'); try { INCD[cod] = await api('p_inc_detalle', { cod: cod, fresco: !!fresco }, 180000); INC_T[cod] = Date.now(); } catch (e) { return; } if (location.hash.indexOf('#incest/' + encodeURIComponent(cod)) !== 0) return; }
  const D = INCD[cod]; if (!D.ok) { delete INCD[cod]; return incNoInstalado('#incest', D); }
  const E = D.extintores.filter(e => !sitio || e.SITIO === sitio), uso = E.filter(e => !e.est.baja), eqs = ((D.listas.equipos || {}).disponibles || []);
  const S = D.sitios.find(s => s.SITIO === sitio) || D.sitios[0] || {}, chips = INC_VER.map(v => [v[0], v[1], v[0] === 'todos' ? E.length : E.filter(v[2]).length]).filter(v => v[0] === 'todos' || v[2]);
  if (!chips.some(v => v[0] === INCF.ver)) INCF.ver = 'todos';
  const venc = uso.filter(e => e.est.carga === 'vencida' || e.est.prueba === 'vencida').length, C = icControl(uso);
  marco('#incest', '<div class="cab"><div><h1>' + esc(sitio && sitio !== cod ? sitio : incNom(cod)) + '</h1><span class="mu peq">' + (uso.length ? (C.falta ? 'Control' + (C.mes ? ' de ' + C.mes : '') + ': ' + C.hechos + ' de ' + C.total + (C.vto ? ', hasta el ' + fechaTxt(C.vto) : '') + '. ' : 'Control del mes completo. ') : '') + 'Controlan: ' + esc(S.RESPONSABLES_CONTROL || 's/d') + '.</span></div>' +
    '<div class="filtros">' + (D.sitios.length > 1 ? '<label class="f">Lugar<select class="c" id="icSit"><option value="">Todos los lugares</option>' + D.sitios.map(s => '<option' + (s.SITIO === sitio ? ' selected' : '') + '>' + esc(s.SITIO) + '</option>').join('') + '</select></label>' : '') +
    '<button class="btn pri" id="icNuevo">Agregar extintor</button>' + (eqs.indexOf('Hidrante') >= 0 ? '<button class="btn sec" id="icNuevoH">Agregar hidrante</button><button class="btn sec" id="icNuevoP">Agregar pulsador</button>' : '') + '<button class="btn sec" id="icAct">Actualizar</button></div></div>' + incRchCard(D) +
    (venc ? '<section class="card" style="padding:0" id="icNo"><details class="ctD" data-icd="notas"' + (INCP.abiertos.notas ? ' open' : '') + '><summary>Pedir la recarga: ' + icN(venc, 'extintor vencido', 'extintores vencidos') + '</summary><div><div id="icNotasEst"><span class="mu peq">Buscando…</span></div></div></details></section>' : '') +
    (E.length ? '<section class="card"><div class="cpn" role="group" aria-label="Qué equipos ver">' + chips.map(v => '<button type="button" class="fchip' + (v[0] === INCF.ver ? ' on' : '') + '" aria-pressed="' + (v[0] === INCF.ver) + '" data-icv="' + v[0] + '">' + v[1] + ' (' + v[2] + ')</button>').join('') + '</div>' +
      (E.length > 15 ? '<label class="f" style="max-width:420px;margin-top:12px">Buscar<input class="c" type="search" id="icQ" value="' + esc(INCF.q) + '" placeholder="N.º, inventario, sector o planta"></label>' : '') + '<div id="icLista" style="margin-top:14px"></div></section>'
      : '<section class="card"><p class="mu" style="margin:0">Todavía no hay equipos cargados' + (sitio ? ' en este lugar' : '') + '.</p></section>'));
  incEstLista(D, E);
  const repintar = () => incEst(encodeURIComponent(cod));
  if ($('icSit')) $('icSit').onchange = e => { location.hash = '#incest/' + encodeURIComponent(cod) + (e.target.value ? '/' + encodeURIComponent(e.target.value) : ''); };
  document.querySelectorAll('[data-icv]').forEach(b => b.onclick = () => { INCF.ver = b.dataset.icv; INCP.n = {}; document.querySelectorAll('[data-icv]').forEach(x => { const on = x === b; x.className = 'fchip' + (on ? ' on' : ''); x.setAttribute('aria-pressed', on); }); incEstLista(D, E); });
  if ($('icQ')) $('icQ').oninput = e => { INCF.q = e.target.value; INCP.n = {}; incEstLista(D, E); };
  $('icAct').onclick = () => incEst(encodeURIComponent(cod), true);
  $('icNuevo').onclick = () => incExtForm(D, null);
  if ($('icNuevoH')) { $('icNuevoH').onclick = () => incEqForm(D, null, 'Hidrante'); $('icNuevoP').onclick = () => incEqForm(D, null, 'Pulsador'); }
  document.querySelectorAll('[data-rchvisto]').forEach(b => b.onclick = async () => { const r = await api('p_inc_rechazo_visto', { ids: b.dataset.rchvisto.split(',') }, 60000); if (!r.ok) return toast(r.mensaje || 'No se pudo marcar.'); incRecargar(D, 'Listo: el aviso ya no aparece.'); });
  if (venc) { incTbPliegues($('icNo')); incNotasPintar('icNotasEst', cod, sitio || null, !!fresco); }
}
function incEstFila(D, e) {
  const i = D.extintores.indexOf(e), q = incEqDe(e), ext = q === 'Extintor', ver = incPend(e), camb = String(e.CAMBIOS || '').split('\n')[0], ch = [], s = e.est;
  if (e.falla) ch.push(['er', 'Problema abierto']); if (s.baja) ch.push(['gr', 'De baja']); else if (s.conObs || !/^Operativo/.test(e.ESTADO || '')) ch.push(['er', e.ESTADO || 'Estado s/d']);
  if (s.carga === 'vencida') ch.push(['er', 'Carga vencida']); else if (s.carga === 'porvencer') ch.push(['wa', 'Vence pronto']); else if (s.carga === 'sd') ch.push(['wa', 'Sin fecha de vencimiento']);
  if (s.prueba === 'vencida') ch.push(['er', 'Prueba vencida']); else if (s.prueba === 'porvencer') ch.push(['wa', 'Prueba vence pronto']);
  if (s.control === 'atrasado') ch.push(['er', 'Control atrasado']); if (ver && INCF.ver !== 'verificar') ch.push(['wa', 'Para verificar']);
  const dato = (t, v) => '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>', fotos = [incLink(e.FOTO_PANORAMICA, ext ? 'Panorámica' : 'Fotos'), incLink(e.FOTO_MARBETE, 'Marbete'), incLink(e.FOTO_INVENTARIO, 'Inventario')].filter(Boolean).join(' · ');
  const tipo = [e.TIPO, e.AGENTE].filter(x => x && x !== 'No corresponde').join(' · ') || 's/d', kg = e.CAPACIDAD_KG && e.CAPACIDAD_KG !== 'No corresponde' ? String(e.CAPACIDAD_KG).replace('.', ',') + ' kg' : '';
  // En un edificio con varios servicios (SITIOS_INC › DEPENDENCIAS, hoy la Sede ex ADOS) va primero el servicio: 29/12/2026, no se veía que eran de Adolescencia
  const varios = ((D.sitios.find(x => x.SITIO === e.SITIO) || {}).DEPENDENCIAS || []).length > 1 && e.SECTOR, lugar = varios ? e.SECTOR : e.UBICACION || e.SECTOR, resto = varios ? e.UBICACION : e.UBICACION ? e.SECTOR : '';
  return '<details class="icE" data-ice="' + esc(e.ID) + '"' + (INCP.filas[e.ID] ? ' open' : '') + '><summary><b>' + esc(ext ? (e.NRO_EXTINTOR ? 'N.º ' + e.NRO_EXTINTOR : 's/n') : incEqNroP(D, e) || 's/n') + '</b><span>' + (varios ? '<b>' + esc(lugar) + '</b>' : esc(lugar || 's/d')) + '<small>' + esc([INCF.sitio || D.sitios.length < 2 ? '' : e.SITIO, e.PLANTA, resto].filter(Boolean).join(' · ')) + '</small>' + (ver && INCF.ver === 'verificar' && camb ? '<small style="color:var(--tx)">' + esc(tcCorto(camb, 130)) + '</small>' : '') + '</span>' +
    '<span>' + esc(tipo) + (kg ? '<small>' + esc(kg) + '</small>' : '') + '</span><span class="fin">' + ch.map(c => '<span class="chip ' + c[0] + '">' + esc(c[1]) + '</span>').join('') + '<small>' + (ext ? 'Carga hasta ' + icFecha(e.VTO_CARGA) + ' · ' : '') + (icFecha(e.ULTIMO_CONTROL) === 's/d' ? 'sin control cargado' : 'control ' + icFecha(e.ULTIMO_CONTROL)) + '</small></span></summary><div class="icX">' +
    (e.falla ? '<p><b>Problema desde el ' + fechaTxt(e.falla.FECHA) + ':</b> ' + esc(e.falla.PROBLEMAS || 's/d') + '. ' + icN(e.falla.AVISOS || 0, 'correo enviado', 'correos enviados') + '.</p>' : '') +
    '<dl>' + dato('Código', esc(e.ID)) + (ext ? dato('N.º de inventario', esc(e.NRO_INVENTARIO || 's/d')) + dato('Chapa baliza', esc(e.NRO_CHAPA || 's/d')) + dato('Prueba hidráulica', icFecha(e.PRUEBA_HIDRAULICA_VENCE)) : '') + dato('Estado', esc(e.ESTADO || 's/d')) + dato('Resultado del último control', esc(e.RESULTADO_CONTROL || 's/d')) + dato('Fotos', fotos || 's/d') + '</dl>' +
    (e.OBSERVACIONES ? '<p><b>Observaciones:</b> ' + esc(e.OBSERVACIONES) + '</p>' : '') + (camb ? '<p><b>Último cambio:</b> ' + esc(camb) + '</p>' : '') +
    '<div class="cpn">' + (e.falla ? '<button class="btn pri" data-resol="' + i + '">Marcar resuelto</button>' : '') + (ver ? '<button class="btn pri" data-verif="' + esc(e.ID) + '">Verificar</button>' : '') + '<button class="btn ' + (ver || e.falla ? 'sec' : 'pri') + '" data-ctl="' + i + '">Cargar control</button><button class="btn sec" data-edit="' + i + '">Editar</button></div></div></details>';
}
function incEstLista(D, E) {
  const caja = $('icLista'); if (!caja) return;
  const f = (INC_VER.find(v => v[0] === INCF.ver) || INC_VER[0])[2], q = sinTildesJs(INCF.q).trim(), num = e => { const n = parseInt(String(e.NRO_EXTINTOR || '').trim(), 10); return isNaN(n) ? 1e6 : n; };
  const V = E.filter(e => f(e) && (!q || sinTildesJs([e.ID, 'n.º ' + e.NRO_EXTINTOR, incEqNroP(D, e), e.NRO_INVENTARIO, e.NRO_CHAPA, e.SITIO, e.SECTOR, e.UBICACION, e.PLANTA, e.TIPO, e.AGENTE].join(' ')).indexOf(q) >= 0));
  const orden = (a, b) => (INCF.sitio ? 0 : String(a.SITIO || '').localeCompare(String(b.SITIO || ''), 'es')) || num(a) - num(b) || String(a.ID).localeCompare(String(b.ID));
  const G = [['Extintor', 'Extintores'], ['Hidrante', 'Hidrantes'], ['Pulsador', 'Pulsadores de alarma']].map(g => ({ k: g[0], t: g[1], L: V.filter(e => incEqDe(e) === g[0]).sort(orden) })).filter(g => g.L.length), pend = V.filter(incPend);
  const abre = g => INCP.abiertos['g' + g.k] !== undefined ? INCP.abiertos['g' + g.k] : G.length === 1 || !!q || INCF.ver !== 'todos';
  caja.innerHTML = (INCF.ver === 'verificar' && pend.length ? '<div style="display:flex;gap:10px 16px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px"><span style="flex:1;min-width:240px">Alguien del equipo los agregó o los cambió. Si está bien, tocá «Verificar». Si no, abrilo y tocá «Editar».</span><button class="btn pri" id="icVerTodo">Verificar ' + (pend.length > 1 ? 'los ' + pend.length : 'este') + '</button></div>' : '') +
    (G.map(g => { const n = INCP.n[g.k] || 20; return '<details class="plg" data-icg="' + g.k + '"' + (abre(g) ? ' open' : '') + '><summary>' + g.t + ' <span class="mu">(' + g.L.length + ')</span></summary><div>' + g.L.slice(0, n).map(e => incEstFila(D, e)).join('') + (g.L.length > n ? '<div class="plgP"><span class="mu peq">Se ven ' + n + ' de ' + g.L.length + '</span><button type="button" class="btn sec" data-icm="' + g.k + '">Ver más</button></div>' : '') + '</div></details>'; }).join('') || '<div class="mu">Nada con esa búsqueda.</div>');
  // Lo que ella abre o cierra se recuerda; un cambio hecho por la búsqueda o el filtro, no
  caja.querySelectorAll('details[data-icg]>summary').forEach(s => s.onclick = () => { INCP.abiertos['g' + s.parentElement.dataset.icg] = !s.parentElement.open; });
  caja.querySelectorAll('details[data-ice]').forEach(d => d.ontoggle = () => { INCP.filas[d.dataset.ice] = d.open; });
  caja.querySelectorAll('[data-icm]').forEach(b => b.onclick = () => { INCP.n[b.dataset.icm] = (INCP.n[b.dataset.icm] || 20) + 50; incEstLista(D, E); });
  const verificar = async (ids, b) => { b.disabled = true; let r; try { r = await api('p_inc_verificar', { ids: ids }, 120000); } catch (e) { b.disabled = false; return; } if (!r.ok) { b.disabled = false; return toast(r.mensaje || 'No se pudo verificar.'); } incRecargar(D, r.verificados + (r.verificados === 1 ? ' equipo verificado.' : ' equipos verificados.')); };
  if ($('icVerTodo')) $('icVerTodo').onclick = ev => { if (pend.length === 1 || confirm('¿Dar por buenos los ' + pend.length + ' cambios?')) verificar(pend.map(e => e.ID), ev.target); };
  caja.querySelectorAll('[data-verif]').forEach(b => b.onclick = () => verificar([b.dataset.verif], b));
  caja.querySelectorAll('[data-ctl]').forEach(b => b.onclick = () => { const e = D.extintores[+b.dataset.ctl]; incEqDe(e) === 'Extintor' ? incControlForm(D, e) : incEqControlForm(D, e); });
  caja.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { const e = D.extintores[+b.dataset.edit]; incEqDe(e) === 'Extintor' ? incExtForm(D, e) : incEqForm(D, e, incEqDe(e)); });
  caja.querySelectorAll('[data-resol]').forEach(b => b.onclick = () => { const e = D.extintores[+b.dataset.resol];
    modal('Problema resuelto · ' + incEqTxt(D, e), [['RESOLUCION', 'Qué se hizo (opcional)', null, 1]], {}, async out => {
      const r = await api('p_inc_resolver', { ID_EXTINTOR: e.ID, RESOLUCION: out.RESOLUCION || '' }, 120000); if (!r.ok) return r.mensaje || 'No se pudo guardar.';
      incRecargar(D, 'Problema marcado como resuelto.' + (r.aviso ? ' ' + r.aviso : '')); return '';
    }, '<p class="mu peq" style="margin:0">Problemas: ' + esc(e.falla.PROBLEMAS || '') + '. Detectado el ' + fechaTxt(e.falla.FECHA) + ' por ' + esc(e.falla.DETECTO || 's/d') + '. Al marcarlo resuelto deja de ir en el correo y el cierre se avisa en el próximo correo.</p>'); });
}
