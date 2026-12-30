// ------------------------------------------------------------------ Portal simplificado (24/12/2026)
// Belén: «QUIERO QUE REVISEMOS A FONDO MI PORTAL PARA MEJORAR SIMPLIFICAR, OPERATIVIZAR». Aprobó: inicio = lista corta de tareas, menú de 16 entradas,
// solo HMH, HZT, HSST y sus CAPS a la vista, y pantallas unidas sin borrar datos.
// Acá están: el menú (NAVM), las pestañas de cada módulo, «Hoy» (tareas), y «Lugares».
// Las tareas salen de los mismos avisos que cuenta el mapa (tcHallazgos, modulos/tablero-control.js): cada aviso urgente o pronto cae en una sola tarea.
// No cambia el Apps Script. Las pantallas que salieron del menú siguen andando: están en «Mis herramientas» (modulos/herramientas.js).

// ---- Menú: [ruta, ícono, nombre, pestañas [[ruta, nombre, subpestañas]], botones [[ruta o dirección, nombre]]]
const NAVM = [
  ['#rec', 'checklist', 'Hoy', [['#rec', 'Recordatorios'], ['#inicio', 'Tareas'], ['#capval', 'Para validar']]],
  ['#est', 'apartment', 'Lugares', []],
  ['#herr', 'apps', 'Mis herramientas', []],
  ['#res', 'recycling', 'Residuos', [['#res', 'Tablero'], ['#desvacc', 'Desvíos'], ['#resnov', 'Novedades'], ['#resfrec', 'Frecuencias'], ['#rescosto', 'Contrato y costos'], ['#aud', 'Evaluación', [['#aud', 'Auditorías'], ['#resmat', 'Matrices de Nación']]]], [['#resinf', 'Hacer informe']]],
  ['#agua', 'water_drop', 'Agua', [], [[() => AGUA_INF.tablero, 'Libro de agua']]],
  ['#plagas', 'pest_control', 'Plagas', [], [[() => API_URL + '?p=mipyv', 'Registro MIPyV']]],
  ['#cocper', 'soup_kitchen', 'Cocinas', [['#cocper', 'Personas'], ['#coc', 'Tablero'], ['#cocdiag', 'Relevamiento']]],
  ['#rad', 'radiology', 'Radiaciones', [['#rad', 'Tablero'], ['#radent', 'Entrega y devolución de dosímetros'], ['#radest', 'Personas, dosis y equipos']], [['#radform', 'Formularios del dosímetro']]],
  ['#m8', 'domain', 'Infraestructura', [['#m8', 'Tablero'], ['#m8serv', 'Edificios y servicios'], ['#medic', 'Mediciones'], ['#asc', 'Ascensores'], ['#rgrl', 'RGRL'], ['#edif', 'Relevamiento de edificios'], ['#rcaps', 'Relevamiento de CAPS'], ['#quim', 'Sustancias químicas']], [['#m8rel/nuevo', 'Nuevo relevamiento']]],
  ['#inc', 'fire_extinguisher', 'Incendio', [['#inc', 'Tablero'], ['#incest/HMH', 'HMH'], ['#incest/HZT', 'HZT y CAPS'], ['#incest/HSST', 'HSST y CAPS'], ['#incnov', 'Novedades']], [['#inc/qr', 'Etiquetas QR']]],
  ['#sin', 'badge', 'Personal y siniestros', [['#sin', 'Siniestros'], ['#sinest', 'Estadísticas'], ['#trab', 'Personas', [['#trab', 'Buscar'], ['#bandeja', 'Para revisar'], ['#nte', 'NTE · expuestos'], ['#importar', 'Importar base'], ['#modelos', 'Modelos']]]]],
  ['#cap', 'school', 'Capacitaciones', [['#cap', 'Tablero'], ['#capcump', 'Cumplimiento', [['#capcump', 'Por servicio'], ['#capmat', 'Matriz']]], ['#capdic', 'Clases', [['#capdic', 'Dictados'], ['#capag', 'Agenda'], ['#capcat', 'Catálogo'], ['#capfir', 'Firmantes']]],
    ['#capper', 'Personas', [['#capper', 'Personas y certificados'], ['#capcont', 'Contactos']]], ['#capinv', 'Correos', [['#capinv', 'Invitar'], ['#capcorreo', 'Bandeja']]]], [['#capinf', 'Hacer informe']]],
  ['#notas', 'folder_open', 'Documentos', [['#notas', 'Notas'], ['#docs', 'Informes'], ['#docest', 'De los establecimientos'], ['#bib', 'Biblioteca']], [[() => NOTA_URL, 'Nueva nota'], [() => SEG_URL, 'Envío y respuesta'], [() => REC_URL, 'Nota recibida'], [() => ANTE_URL, 'Antecedentes']]],
  ['#ges', 'task_alt', 'Plan de acción', [['#ges', 'Acciones'], ['#ges/hallazgos', 'Hallazgos'], ['#ges/inversion', 'Inversión'], ['#mapa', 'Mapa e indicadores']]],
  ['#equipo', 'groups', 'Equipo HyS', [['#equipo', 'Tareas'], ['#plghs', 'Horas']]],
  ['#carteles', 'campaign', 'Carteles', []],
  ['#accesos', 'settings', 'Ajustes', [['#accesos', 'Accesos'], ['#ges/reglas', 'Reglas'], ['#ges/alcance', 'Alcance'], ['#datos', 'Datos']]]
];
// Pantallas de detalle: se marcan en la pestaña de la que dependen
const NAV_ALIAS = { '#ficha': '#est', '#inv': '#sin', '#buscar': '#trab', '#audr': '#aud', '#plan': '#ges', '#capficha': '#capcat', '#capalta': '#capcat', '#capdicnuevo': '#capdic', '#capins': '#capdic', '#capserv': '#capcump', '#capjef': '#capcump', '#m8rel': '#m8serv', '#m8plan': '#m8',
  '#resinf': '#res', '#radform': '#radest', '#capinf': '#cap', '#diag': '#herr', '#aguadiag': '#herr', '#plgdiag': '#herr', '#m8libros': '#herr', '#incubic': '#herr', '#tablero': '#herr', '#acciones': '#herr', '#libros': '#herr', '#imprimir': '#herr' };

// Pestaña que corresponde a la pantalla: primero la dirección exacta (#ges/hallazgos), después la ruta sin argumento
function navDonde(activo) {
  const base = String(activo || '#inicio').split('/')[0], h = location.hash || '#inicio';
  let cand = [NAV_ALIAS[base] || base];
  if (h.split('/')[0] === base) cand = [h.split('/').slice(0, 2).join('/')].concat(cand);
  for (const c of cand) for (const m of NAVM) {
    for (const t of m[3]) { for (const s of t[2] || []) if (s[0] === c) return { m: m, t: t, s: s }; if (t[0] === c) return { m: m, t: t, s: null }; }
    if (m[0] === c) return { m: m, t: null, s: null };
  }
  return { m: null, t: null, s: null };
}
const navCuenta = r => { let n = 0;
  if (r === '#capval') n = typeof CAPV !== 'undefined' && CAPV && CAPV.grupos ? CAPV.grupos.length : 0;
  return n ? ' <span class="nvN">' + n + '</span>' : ''; };
function navMenu(activo) {
  const d = navDonde(activo);
  return NAVM.map(m => (m[0] === '#res' ? '<div class="titu mod">Módulos</div>' : m[0] === '#ges' ? '<div class="titu mod">Gestión</div>' : '') +
    '<a href="' + m[0] + '" class="' + (d.m === m ? 'on' : '') + '"' + (d.m === m ? ' aria-current="page"' : '') + '><span class="ms" aria-hidden="true">' + m[1] + '</span>' + m[2] + '</a>').join('');
}
function navTabs(activo) {
  const d = navDonde(activo); if (!d.m || (!d.m[3].length && !(d.m[4] || []).length)) return '';
  const a = (r, t, on) => '<a href="' + r + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + t + navCuenta(r) + '</a>';
  const bot = (d.m[4] || []).map(b => { const ext = typeof b[0] === 'function', u = ext ? b[0]() : b[0]; return '<a class="nvB" href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + b[1] + (ext ? ' ↗' : '') + '</a>'; }).join('');
  return '<div class="nvT"><nav aria-label="' + esc(d.m[2]) + '">' + d.m[3].map(t => a(t[0], t[1], d.t === t)).join('') + '</nav>' + (bot ? '<span class="nvBs">' + bot + '</span>' : '') + '</div>' +
    (d.t && d.t[2] ? '<nav class="nvS" aria-label="' + esc(d.t[1]) + '">' + d.t[2].map(s => a(s[0], s[1], d.s === s)).join('') + '</nav>' : '');
}
(function () {
  const s = document.createElement('style'); s.id = 'hoyCss';
  s.textContent = 'main>.cab>div>span.mu.peq:first-child:not(:only-child){display:none}#main>.nvT+.cab,#main>.nvS+.cab{margin-top:0}.nvT{display:flex;gap:8px 18px;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;border-bottom:1px solid var(--ln)}.nvT nav{display:flex;flex-wrap:wrap;gap:0 4px}.nvT nav a{padding:10px 12px;text-decoration:none;color:var(--mu);font-weight:600;font-size:14.5px;border-bottom:3px solid transparent;margin-bottom:-1px}.nvT nav a:hover{color:var(--az)}.nvT nav a.on{color:var(--az);border-bottom-color:var(--az);font-weight:700}' +
    '.nvBs{display:flex;flex-wrap:wrap;gap:4px 14px;padding:8px 0}.nvB{font-weight:700;font-size:13.5px}.nvS{display:flex;flex-wrap:wrap;gap:6px;margin-top:-10px}.nvS a{padding:7px 13px;border-radius:999px;border:1px solid var(--ln);background:#fff;text-decoration:none;font-size:13.5px;font-weight:600}.nvS a.on{background:var(--az);border-color:var(--az);color:#fff}' +
    '.nvN{display:inline-block;background:var(--erbg);color:var(--er);border-radius:999px;font-size:11.5px;font-weight:700;padding:1px 7px}' +
    '.hyF{display:flex;gap:8px;flex-wrap:wrap}.hyL{display:flex;flex-direction:column;gap:8px}.hyT{background:#fff;border:1px solid var(--ln);border-radius:12px}.hyT>summary{list-style:none;cursor:pointer;display:flex;gap:6px 14px;align-items:center;padding:14px 18px}.hyT>summary::-webkit-details-marker{display:none}.hyT>summary>span:first-child{flex:1;min-width:0}.hyT b{display:block;font-size:15.5px;color:var(--az);line-height:1.3}.hyT small{display:block;font-size:13.5px;color:var(--mu);margin-top:3px}.hyT>summary:hover b{text-decoration:underline;text-underline-offset:3px}' +
    '.hyC{padding:0 18px 16px}.hyC a.l{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid #EEF2F4;text-decoration:none;color:inherit;font-size:14px}.hyC a.l:hover{color:var(--pa)}.hyC a.l span:last-child{white-space:nowrap;color:var(--mu);font-size:13px}.hyA{display:flex;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid #EEF2F4}' +
    '.lgT td,.lgT th{padding:9px 12px}.lgT td:first-child{font-weight:600}.lgE{text-decoration:none;color:inherit;display:inline-block;vertical-align:top}.lgE .chip{white-space:normal}.lgE small{display:block;color:var(--mu);font-size:13px;margin-top:2px}@media(max-width:640px){.hyT>summary{padding:12px 14px;align-items:flex-start}.hyC{padding:0 14px 14px}.lgT table,.lgT tbody,.lgT tr,.lgT td{display:block}.lgT thead{display:none}.lgT tr{border-top:1px solid var(--ln);padding:8px 0}.lgT td{border:0;padding:3px 14px}.lgT td[data-l]::before{content:attr(data-l) ": ";color:var(--mu);font-size:13px}}';
  document.head.appendChild(s);
})();

// ------------------------------------------------------------------ Hoy: los avisos agrupados en tareas
const HOY = { dep: '', lista: LS.get('hyLista', false), abiertas: new Set(), t0: Date.now() };
const hoyRed = cod => /HSST/.test(cod || '') ? 'R' : 'T';
const hoyUn = l => Array.from(new Set(l.filter(Boolean)));
const hoyLista = (l, n) => { l = hoyUn(l); n = n || 4; return l.length > n ? l.slice(0, n).join(', ') + ' y ' + (l.length - n) + ' más' : l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || ''; };
const hoyCod = x => x.cod || String(x.col || '').split('·')[0];
const hoyEs = (x, cod) => hoyCod(x) === cod || (x.cods || []).indexOf(cod) >= 0;   // un aviso puede ser de varios hospitales (certificado de la Red Trelew)
const hoyRedCod = x => x.red || hoyCod(x);
const hoySuma = L => L.reduce((s, x) => s + (x.k || 0), 0);
const hoyPl = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
// Meses seguidos: «jul, sep y oct 2026» en lugar de repetir el año
const hoyMeses = l => { const y = {}; hoyUn(l).forEach(m => { const p = m.split(' '); (y[p[1] || ''] = y[p[1] || ''] || []).push(p[0]); }); return Object.keys(y).map(k => (y[k].length > 1 ? y[k].slice(0, -1).join(', ') + ' y ' + y[k][y[k].length - 1] : y[k][0]) + ' ' + k).join(', '); };
const hoyHosp = L => hoyUn(L.map(hoyCod));
const hoyPedir = (que, L) => 'Me dirijo a usted a fin de solicitar ' + que + ':\n' + hoyUn(L).map(x => '- ' + x).join('\n');
// Cada grupo: orden, de quién depende, título, detalle y (si corresponde) el pedido para copiar. L = avisos del grupo sin los del plan; P = acciones del plan que tratan lo mismo
const HOY_G = {
  na: { o: 0, dep: 'hys', porRed: 1, t: L => 'Resolver el agua NO APTA de ' + hoyLista(L.map(x => x.s)), d: (L, P, sr) => (L[0].fecha ? 'Hasta el ' + fechaTxt(L[0].fecha) + '. ' : '') + (sr ? 'La acción no tiene responsable.' : '') },
  plan: { o: 1, t: L => L.length > 1 ? 'Reclamar a ' + hoyQuien(L[0].resp) + ' ' + L.length + ' acciones del ' + hoyLista(L.map(hoyCod)) : tcCorto(L[0].que, 95), d: L => { const v = L.filter(x => x.n === 'er').length; return L.length > 1 ? hoyPl(v, 'vencida', 'vencidas') + (L.length - v ? ' y ' + hoyPl(L.length - v, 'vence', 'vencen') + ' esta semana' : '') + '. ' + hoyLista(L.map(x => tcCorto(x.que, 45)), 2) : (L[0].n === 'er' ? 'Venció el ' : 'Vence el ') + fechaTxt(L[0].fecha) + (L[0].resp ? ' · ' + L[0].resp : '') + ' · ' + hoyCod(L[0]); },
    p: L => L[0].dep === 'inst' && L[0].resp ? hoyPedir('la resolución de las siguientes acciones', L.map(x => String(x.que).trim() + (x.donde && x.donde !== x.cod ? ' (' + x.donde + ')' : '') + ' · plazo ' + fechaTxt(x.fecha))) : '' },
  ext: { o: 2, dep: 'inst', t: L => 'Pedir la recarga de ' + hoyPl(hoySuma(L), 'extintor', 'extintores') + ' del ' + hoyLista(L.map(hoyCod)), d: L => hoyLista(L.map(x => x.s + ' ' + x.k), 5) + '.', p: L => hoyPedir('la recarga de los siguientes extintores', L.map(x => x.s + ': ' + x.t.replace(/^[^:]*: /, ''))) },
  inv: { o: 3, dep: 'hys', t: L => 'Cerrar ' + hoyPl(hoySuma(L), 'investigación de siniestro', 'investigaciones de siniestros'), d: L => hoyLista(L.map(x => x.k + ' del ' + hoyCod(x))) + '.' },
  ret: { o: 4, dep: 'hys', porRed: 1, t: (L, r) => 'Averiguar qué pasó con los retiros de ' + (r === 'R' ? 'Rawson' : 'la red Trelew y el HMH'), d: L => hoyPl(hoyUn(L.map(x => x.s)).length, 'sitio', 'sitios') + ' sin retiro o sin manifiestos cargados. En cada uno: no hubo retiro, falta cargarlo o ya no corresponde.', p: L => 'Me dirijo a usted a fin de solicitar que confirme, para cada sitio, si hubo retiro de residuos y falta cargar el manifiesto, o si no hubo retiro:\n' + hoyUn(L.filter(x => x.dias).map(x => '- ' + x.s + ': ' + x.dias + ' días sin retiro registrado')).join('\n') },
  cert: { o: 5, dep: 'inst', t: () => 'Pedir a Impeesa los certificados que faltan', d: L => hoyUn(L.map(hoyRedCod)).map(c => c + ': ' + hoyMeses(L.filter(x => hoyRedCod(x) === c).map(x => x.s))).join('; ') + '.', p: L => hoyPedir('los certificados de tratamiento y disposición final que se detallan', hoyUn(L.map(hoyRedCod)).map(c => (c === 'Red Trelew' ? 'Red Trelew (HMH, HZT y CAPS)' : c) + ': ' + hoyMeses(L.filter(x => hoyRedCod(x) === c).map(x => x.s)))) },
  mat: { o: 5.5, dep: 'hys', t: () => 'Hacer las matrices de Nación', d: L => hoyLista(L.map(x => x.t), 2) + '.' },
  mue: { o: 6, dep: 'hys', porRed: 1, t: (L, r) => (L.length === 1 ? 'Pedir el análisis de agua de ' : 'Pedir los análisis de agua de ') + (r === 'R' ? 'Rawson' : 'la red Trelew'), d: L => hoyPl(hoyUn(L.map(x => x.s)).length, 'lugar', 'lugares') + ': ' + hoyLista(L.map(x => x.s)) + '.', p: L => hoyPedir('el muestreo de agua de los siguientes lugares', L.map(x => x.s)) },
  man: { o: 5.4, dep: 'inst', porRed: 1, t: L => 'Pedir a Mantenimiento la limpieza de tanques de ' + hoyLista(L.map(x => x.s)), d: () => 'Primero la limpieza: sin eso no se puede hacer el análisis completo. El análisis se pide después.', p: L => hoyPedir('la limpieza y desinfección de los tanques de agua de los siguientes lugares, con su comprobante. Es necesaria para poder hacer el análisis completo del agua', L.map(x => x.s)) },
  tan: { o: 5.5, dep: 'hys', porRed: 1, t: (L, r) => 'Programar ' + hoyPl(hoySuma(L), 'limpieza de tanque', 'limpiezas de tanques') + (r === 'R' ? ' en Rawson' : ' en Trelew'), d: L => { const s = hoyUn([].concat.apply([], L.map(x => String(x.s || '').split(', ')))); return (s.length && s[0] ? hoyLista(s) : hoyLista(L.map(hoyCod))) + '. Van antes de pedir el análisis.'; } },
  obr: { o: 5.6, dep: 'inst', porRed: 1, t: L => 'Pedir la obra de los tanques de agua de ' + hoyLista(L.map(x => x.s)), d: () => 'No hay acceso para limpiarlos.', p: L => hoyPedir('la obra que permita acceder a los tanques de agua para su limpieza y desinfección en los siguientes lugares', L.map(x => x.s)) },
  inct: { o: 8, dep: 'hys', t: L => 'Hacer el control mensual de ' + hoyPl(hoySuma(L), 'equipo', 'equipos') + ' de incendio', d: L => hoyLista(L.map(x => x.s + ' ' + x.k), 5) + '.' },
  incx: { o: 9, dep: 'inst', t: L => 'Resolver ' + hoyPl(L.length, 'problema', 'problemas') + ' de extintores y equipos de incendio', d: L => hoyLista(L.map(x => x.t), 2) + '.' },
  desv: { o: 10, dep: 'hys', t: () => 'Verificar los desvíos del recorrido de residuos', d: L => L.map(x => String(x.t).split(' · ')[0].replace(' (se repiten o persisten)', '')).join('; ') + '.' },
  nov: { o: 11, dep: 'inst', t: () => 'Resolver las novedades de residuos', d: L => hoyLista(L.map(x => x.t), 2) + '.' },
  coc: { o: 12, dep: 'inst', t: () => 'Pedir los carnets y libretas de cocina que faltan', d: L => L.map(x => hoyCod(x) + ': ' + x.t).join('; ') + '.' },
  pla: { o: 13, dep: 'hys', t: L => 'Cerrar ' + hoyPl(L.length, 'caso de plagas', 'casos de plagas'), d: L => hoyLista(L.map(x => x.t), 2) + '.' },
  san: { o: 14, dep: 'hys', t: L => 'Cerrar ' + hoyPl(L.length, 'trabajo', 'trabajos') + ' de saneamiento', d: L => hoyLista(L.map(x => x.s || hoyCod(x))) + '. Figuran abiertos en la app de los operarios.' },
  dos: { o: 15, dep: 'hys', t: () => 'Pedir el informe de dosimetría que falta', d: L => hoyLista(L.map(x => hoyCod(x) + ': ' + x.s)) + '.', p: L => hoyPedir('el informe de dosimetría', L.map(x => hoyCod(x) + ' · ' + x.s)) },
  rad: { o: 16, t: L => 'Resolver ' + hoyPl(L.length, 'tema', 'temas') + ' de radiaciones', d: L => hoyLista(L.map(x => hoyCod(x) + ': ' + x.t), 2) + '.' },
  inf: { o: 17, dep: 'inst', t: () => 'Renovar mediciones y RGRL', d: L => hoyLista(L.map(x => hoyCod(x) + ': ' + x.t), 3) + '.' },
  doc: { o: 18, t: L => 'Renovar ' + hoyPl(L.length, 'documento', 'documentos'), d: L => hoyLista(L.map(x => (hoyCod(x) ? hoyCod(x) + ': ' : '') + x.t), 3) + '.' },
  aud: { o: 19, dep: 'hys', t: L => 'Verificar ' + hoyPl(L.length, 'auditoría interna', 'auditorías internas'), d: L => hoyLista(L.map(hoyCod)) + '.' },
  tinv: { o: 5.7, dep: 'hys', porRed: 1, t: (L, r) => L[0].k == null ? 'Cargar el inventario de tanques del ' + hoyLista(L.map(hoyCod)) : 'Cargar los tanques de ' + hoyPl(L.length, 'lugar', 'lugares') + (r === 'R' ? ' de Rawson' : ' de Trelew'), d: L => L[0].k == null ? 'Sin inventario no se sabe qué tanque hay que limpiar.' : hoyLista(L.map(x => x.s)) + '. Sin eso no se puede limpiar ni pedir el análisis.' },
  err: { o: 21, dep: 'hys', t: () => 'No se pudo leer el libro de agua', d: () => 'Los análisis no se muestran. Tocá «Actualizar».' },
  sr: { o: 22, dep: 'hys', t: L => 'Asignar responsable a ' + hoyPl(hoySuma(L), 'acción', 'acciones') + ' del plan', d: L => hoyLista(L.map(hoyCod)) + '.' },
  otro: { o: 23, t: L => hoyPl(L.length, 'tema', 'temas') + ' para ver', d: L => hoyLista(L.map(x => x.t), 2) + '.' },
  eq: { o: 24, dep: 'hys', t: L => 'Revisar ' + hoyPl(L.length, 'trabajo vencido', 'trabajos vencidos') + ' del equipo', d: L => hoyLista([].concat.apply([], L.map(x => String(x.s || '').split(/,\s*/)))) + '.' },
  reg: { o: 25, dep: 'hys', t: L => L.length > 1 ? 'Ver ' + L.length + ' avisos de ' + L[0].mod.replace(/^\d+ · /, '').toLowerCase() : tcCorto(L[0].que, 95), d: L => L.length > 1 ? hoyLista(L.map(x => hoyCod(x) + ': ' + tcCorto(x.que, 60)), 2) + '.' : hoyCod(L[0]) + ' · ' + L[0].mod.replace(/^\d+ · /, '') + '.' },
  cla: { o: 25.5, dep: 'hys', t: L => 'Completar ' + hoyPl(L.length, 'clase que ya pasó', 'clases que ya pasaron'), d: L => hoyLista(L.map(x => x.s), 2) + '. Cargá quiénes vinieron, o suspendela si no se dio.' },
  val: { o: 26, dep: 'hys', t: L => 'Validar ' + hoyPl(L[0].k, 'alta o cambio', 'altas o cambios') + ' de la secretaría', d: () => 'Capacitaciones y personas.' },
  cop: { o: 27, dep: 'hys', t: () => 'Revisar la copia semanal de las planillas', d: L => L[0].s }
};
// Copia semanal de las planillas (Respaldo.gs, 24/12/2026): se lee BASE COMÚN › RESPALDOS y solo avisa si la última falló o se atrasó
const HOY_BC = '1rjKzrfo3KGTyKgyaCEKV0B15ZSi8b1j0zIAY8wAgYwQ';
function hoyCopiaAviso(filas, hoy) {   // filas: [fecha aaaa-mm-dd, estado, …]; devuelve qué pasó, o '' si está todo bien
  const F = (filas || []).map(f => ({ f: String(f[0] || '').trim(), e: String(f[1] || '').trim(), mal: String(f[4] || '').trim() })).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x.f)).sort((a, b) => a.f < b.f ? 1 : -1);
  if (!F.length) return '';
  const dias = f => Math.round((Date.parse(hoy) - Date.parse(f)) / 864e5), u = F[0], b = F.find(x => x.e === 'Completa');
  if (u.e === 'Incompleta') return 'La del ' + fechaTxt(u.f) + ' quedó incompleta. Faltó: ' + tcCorto(u.mal || 's/d', 120) + '.';
  if (u.e === 'En curso' && dias(u.f) >= 1) return 'La del ' + fechaTxt(u.f) + ' no terminó.';
  return dias(u.f) > 8 ? 'La última copia completa es del ' + (b ? fechaTxt(b.f) : 's/d') + '.' : '';
}
function hoyCopiaPedir() {
  if (HOY.copT && Date.now() - HOY.copT < 600000) return; HOY.copT = Date.now();
  api('p_dat_hoja', { id: HOY_BC, hoja: 'RESPALDOS', enc: 5, orden: 'nuevas' }, 60000).then(r => { if (r && r.ok) { HOY.cop = r.filas.map(f => f.v); if (/^#?(inicio)?$/.test(location.hash) && $('ov').hidden) inicio(); } }).catch(() => {});
}
const hoyQuien = r => String(r || '').split(/ [·(-] ?/)[0].trim() || 'la institución';
// Una acción del plan que trata lo mismo que otro grupo se suma a esa tarea, si es del mismo módulo y del mismo hospital. Ante la duda queda como tarea aparte.
const HOY_ABS = [['ext', '7', /^(gestionar |pedir )?(la )?recarg/i], ['cert', '1', /^(pedir|reclamar|solicitar)\b.{0,40}certificado/i], ['ret', '1', /^cargar los manifiestos/i], ['coc', '4', /carnet|libreta/i], ['dos', '5', /dos[ií]metr|informe de dosis/i], ['na', '2', /no apta/i], ['tan', '2', /^(limpi|programar).*tanque/i], ['mue', '2', /muestreo/i]];

// El agua de un lugar está en una sola tarea, la del paso que toca: lo que hable del muestreo puede estar en la de los tanques
const HOY_JUNTAS = { mue: ['mue', 'man', 'tan', 'tinv', 'obr'], tan: ['tan', 'man', 'tinv', 'obr'] };
function hoyTareas(H) {
  const conDias = new Set(H.filter(x => x.g === 'ret' && x.dias).map(x => hoyCod(x) + '|' + x.s)); H = H.filter(x => !(x.g === 'ret' && !x.dias && conDias.has(hoyCod(x) + '|' + x.s)));   // un renglón por sitio
  const G = {}, meter = (g, r, x, plan) => { const k = g + '|' + (HOY_G[g].porRed ? hoyRed(hoyCod(x)) : r || ''), z = G[k] = G[k] || { g: g, k: k, L: [], P: [], sr: false }; (plan ? z.P : z.L).push(x); return z; };
  const V = H.filter(x => x.n === 'er' || x.n === 'wa'), plan = V.filter(x => x.g === 'plan'), resto = V.filter(x => x.g !== 'plan' && x.g !== 'sr'), sr = V.filter(x => x.g === 'sr');
  resto.forEach(x => meter(HOY_G[x.g] ? x.g : 'otro', x.regla || '', x));
  const busca = (g, x) => { const k = g + '|' + (HOY_G[g].porRed ? hoyRed(hoyCod(x)) : ''), z = G[k]; return z && z.L.some(y => hoyEs(y, hoyCod(x))) ? z : null; };
  const donde = (g, x) => (HOY_JUNTAS[g] || [g]).map(y => busca(y, x)).find(Boolean);
  const quedan = [];
  plan.forEach(x => { const a = HOY_ABS.find(r => String(x.mod || '').split(' ')[0] === r[1] && r[2].test(x.que || '') && donde(r[0], x)); if (a) donde(a[0], x).P.push(x); else quedan.push(x); });
  quedan.forEach(x => meter('plan', x.dep === 'inst' && x.resp ? hoyCod(x) + '·' + hoyQuien(x.resp) : x.id, x));
  sr.forEach(x => { const z = G['na|' + hoyRed(hoyCod(x))]; if (z && (x.que || []).every(q => /agua|apta|muestr|tanque|grifer/i.test(q)) && z.L.some(y => y.col === x.col)) { z.P.push(x); z.sr = true; } else meter('sr', '', x); });
  return Object.values(G).map(z => { const D = HOY_G[z.g], red = z.k.split('|')[1], T = z.L.concat(z.P);
    return { k: z.k, o: D.o, n: T.some(x => x.n === 'er') ? 'er' : 'wa', dep: D.dep || (T.every(x => x.dep === 'inst') ? 'inst' : 'hys'), t: D.t(z.L, red), d: D.d(z.L, z.P, z.sr), p: D.p ? D.p(z.L) : '', L: T }; })
    .sort((a, b) => TC_NIV[a.n] - TC_NIV[b.n] || a.o - b.o || b.L.length - a.L.length);
}
// 24/12/2026 (Belén: no sabe qué es confirmar o descartar, y no le sirve): no hay más bandeja de sugeridos. Lo que detecta una regla y no va directo al plan
// se ve en la tarea que ya trata ese tema en el mismo hospital; si no hay ninguna, es una tarea más (una por regla). Se va sola cuando se resuelve en su módulo.
const HOY_REGLA = { 'RES-03': 'cert', 'RES-07': 'ret', 'AGU-01': 'na', 'AGU-02': 'mue', 'AGU-03': 'tan', 'PLA-01': 'pla', 'COC-01': 'coc', 'RAD-02': 'rad', 'RAD-03': 'dos', 'RAD-04': 'rad', 'INF-01': 'inf', 'INC-02': 'ext', 'PER-01': 'inv', 'PER-02': 'inv', 'DOC-01': 'doc' };
function hoyReglas(H) {
  return (GESD.hallazgos || []).filter(h => h.ESTADO === 'Sugerido').map(h => {
    const r = (/^[A-Z]{3}-\d{2}/.exec(h.REFERENCIA_ORIGEN || '') || [''])[0], g = HOY_REGLA[r];
    if (g && H.some(y => (HOY_JUNTAS[g] || [g]).indexOf(y.g) >= 0 && (y.n === 'er' || y.n === 'wa') && hoyEs(y, h.ESTABLECIMIENTO))) return null;
    const eje = TC_EJES.find(e => e[0] === String(h.MODULO || '').split(' ')[0]);
    return { g: 'reg', regla: r || h.ID, n: 'wa', dep: 'hys', col: '', cod: h.ESTABLECIMIENTO, mod: String(h.MODULO || 'Gestión'), que: h.DESCRIPCION, t: h.ESTABLECIMIENTO + ' · ' + tcCorto(h.DESCRIPCION, 140), h: eje ? eje[3] : '#ges/hallazgos', fecha: '' };
  }).filter(Boolean);
}
// Lo que espera una decisión y no estaba en el tablero: trabajos vencidos del equipo, avisos de las reglas y altas para validar
function hoyExtras(H, listo) {
  const E = [], hoy = hoyISO(), x = (g, t, h, o) => E.push(Object.assign({ g: g, n: 'wa', dep: 'hys', col: '', t: t, h: h, fecha: '' }, o));
  const Q = typeof EQD !== 'undefined' && EQD && EQD.trabajos && EQD.trabajos.length ? EQD : TC.eq;
  if (Q) Q.trabajos.filter(t => eqAbierto(t) && t.PLAZO && t.PLAZO < hoy).forEach(t => x('eq', t.TRABAJO + ' · ' + t.PERSONA, '#equipo', { s: t.PERSONA, fecha: t.PLAZO }));
  try { mnAvisos(hoy).forEach(a => x('mat', a[1] + ', ' + a[2], a[3], { n: a[0], eje: '1' })); } catch (e) {}
  if (listo && tcGesListo()) E.push.apply(E, hoyReglas(H));   // con todos los módulos leídos: si no, parecería que falta la tarea
  const cop = hoyCopiaAviso(HOY.cop, hoy); if (cop) x('cop', cop, 'https://docs.google.com/spreadsheets/d/' + HOY_BC + '/edit', { s: cop });
  if (typeof capClasesAbiertas === 'function') capClasesAbiertas().forEach(c => { const f = String(c.fecha).slice(0, 5), i = Number(c.inscriptos) || 0; x('cla', tcCorto(c.nombre, 60) + ' del ' + f + (i ? ': ' + hoyPl(i, 'inscripto', 'inscriptos') + ' y ningún asistente' : ': ningún asistente'), '#capins/' + encodeURIComponent(c.id), { eje: '9', s: tcCorto(c.nombre, 60) + ' (' + f + (i ? ', ' + hoyPl(i, 'inscripto', 'inscriptos') : '') + ')' }); });
  if (typeof CAPV !== 'undefined' && CAPV && CAPV.grupos && CAPV.grupos.length) x('val', hoyPl(CAPV.grupos.length, 'grupo', 'grupos') + ' para validar', '#capval', { k: CAPV.grupos.length });
  return E;
}
const hoyLinea = x => '<a class="l" href="' + esc(x.h) + '"><span>' + esc((!x.red && hoyCod(x) && String(x.t).indexOf(hoyCod(x)) < 0 ? hoyCod(x) + ' · ' : '') + x.t) + '</span><span>' + (x.fecha ? fechaTxt(x.fecha) : '') + '</span></a>';
const hoyTarea = t => '<details class="hyT" data-hy="' + esc(t.k) + '"' + (HOY.abiertas.has(t.k) ? ' open' : '') + '><summary><span><b>' + esc(t.t) + '</b><small>' + esc(t.d) + '</small>' + mtzLinea(t) + '</span><span class="mzC">' + mtzChip(t) + '<span class="chip ' + t.n + '">' + (t.n === 'er' ? 'Urgente' : 'Pronto') + '</span></span></summary><div class="hyC">' + mtzDentro(t) +
    t.L.slice().sort((a, b) => TC_NIV[a.n] - TC_NIV[b.n]).map(hoyLinea).join('') + (t.p || mtzDatos() ? '<div class="hyA">' + (t.p ? '<button class="btn pri" type="button" data-hyp="' + esc(t.k) + '">Copiar el pedido</button>' : '') + mtzPie(t) + '</div>' : '') + '</div></details>';
function hoyEnlazar(T, pintar) {
  mtzEnlazar(T, pintar || (() => {}));   // modulos/tareas-matriz.js
  document.querySelectorAll('[data-hy]').forEach(d => d.addEventListener('toggle', () => HOY.abiertas[d.open ? 'add' : 'delete'](d.dataset.hy)));
  document.querySelectorAll('[data-hyp]').forEach(b => b.onclick = async () => { const t = T.find(z => z.k === b.dataset.hyp); try { await navigator.clipboard.writeText(t.p); toast('Pedido copiado: pegalo en tu correo o nota y revisalo.'); } catch (e) { prompt('Copiá el pedido:', t.p); } });
}
// Las mismas tareas de Hoy, solo las de un módulo: van arriba del tablero de ese módulo, así los dos lugares dicen siempre lo mismo.
// num: '1' = Residuos (el número del eje), o una función que dice qué avisos van (la ficha de un hospital). ruta y pintar: para redibujar cuando llegan los datos que faltan.
function hoyDelModulo(num, ruta, pintar, fresco) {
  const otra = () => { if (location.hash === ruta && $('ov').hidden) pintar(); };
  if (!TB) TB = LS.get('tab', null);
  if (fresco) { tbDetras.t = 0; hoyDelModulo.ges = 0; }
  tbDetras(otra);
  if ((!GESD || Date.now() - GES_T > 300000) && !(Date.now() - hoyDelModulo.ges < 60000)) { hoyDelModulo.ges = Date.now(); api('p_ges_datos', {}, 180000).then(r => { if (r && r.ok) { GESD = r; GES_T = Date.now(); otra(); } }).catch(() => {}); }
  const listo = !!TB && !!RES && !!tcGesListo(); let T = [];
  if (TB && RES) { const H = tcHallazgos({ TB: TB, cols: tcColumnas() }).H, del = typeof num === 'function' ? num : x => x.eje === num || String(x.mod || '').split(' ')[0] === num;
    T = mtzSumar(hoyTareas(H.concat(hoyExtras(H, listo)).filter(x => x.n && del(x)))); }
  recPedir(false, otra);
  const html = '<section style="display:flex;flex-direction:column;gap:8px"><h2 style="margin:0">' + (T.length ? 'Para hacer' : listo ? 'Nada pendiente' : 'Armando la lista…') + '</h2><div class="hyL">' + T.map(hoyTarea).join('') + '</div>' + (T.length && !listo ? '<span class="mu peq">Todavía faltan datos: la lista puede crecer.</span>' : '') + '</section>';
  return { html: html, tareas: T, enlazar: () => hoyEnlazar(T, otra) };
}
function hoyPintar(ctx) {
  tcEstilos(); tcPedirExtras(); hoyCopiaPedir(); if (typeof capClasesPedir === 'function') capClasesPedir();
  const { TB } = ctx, cols = tcColumnas(), X = tcHallazgos({ TB: TB, cols: cols });
  tcGuardarDia(TB, X.H.filter(x => x.n));
  const falta = TB.vacio ? ['el tablero'] : TC_EJES.filter(e => !tcEjeListo(e[0])).map(e => e[1]).concat(REST ? [] : ['Residuos']), tarde = Date.now() - HOY.t0 > 120000;
  const enHoy = () => { if (/^#?(inicio)?$/.test(location.hash) && $('ov').hidden) inicio(); }; recPedir(false, enHoy);
  const T = mtzSumar(hoyTareas(X.H.concat(hoyExtras(X.H, !falta.length || tarde)))), ges = !!mtzDatos(), nI = T.filter(t => t.est).length, av = X.H.filter(x => x.n === 'av');
  if (HOY.dep === 'sin' && !ges) HOY.dep = '';
  const cuenta = d => T.filter(t => !d || (d === 'sin' ? !t.est : t.dep === d)).length, V = T.filter(t => !HOY.dep || (HOY.dep === 'sin' ? !t.est : t.dep === HOY.dep)), nE = T.filter(t => t.n === 'er').length;
  marco('#inicio', '<div class="cab"><div><span class="mu peq">' + new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }) + '</span><h1>' + (TB.vacio ? 'Armando la lista…' : T.length ? hoyPl(T.length, 'tarea', 'tareas') + (nE ? ', ' + hoyPl(nE, 'urgente', 'urgentes') : '') + (ges ? ' · ' + hoyPl(nI, 'ya iniciada', 'ya iniciadas') : '') : falta.length ? 'Armando la lista…' : 'Nada pendiente') + '</h1></div><div class="filtros"><button class="btn sec" id="tbAct">Actualizar</button></div></div>' +
    (falta.length ? '<div class="aviso" id="hyFalta">' + (tarde ? 'No llegaron los datos de ' : 'Todavía faltan los datos de ') + esc(hoyLista(falta, 9)) + '. La lista puede crecer.' + (tarde ? ' Tocá «Actualizar».' : '') + '</div>' : '') +
    '<div class="hyF" role="group" aria-label="De quién depende">' + [['', 'Todas'], ['hys', 'Depende de HyS'], ['inst', 'Depende de la institución']].concat(ges ? [['sin', 'Sin empezar']] : []).map(d => '<button type="button" class="fchip' + (HOY.dep === d[0] ? ' on' : '') + '" aria-pressed="' + (HOY.dep === d[0]) + '" data-hyd="' + d[0] + '">' + d[1] + ' (' + cuenta(d[0]) + ')</button>').join('') + '<button type="button" class="fchip mzV" id="hyVer">' + (HOY.lista ? 'Ver en 4 cuadrantes' : 'Ver en lista') + '</button></div>' +
    (REC.err.r ? '<div class="aviso error">No se pudo leer lo que ya se hizo en cada tarea. ' + (ges ? 'Lo que se ve puede haber cambiado. ' : '') + 'Tocá «Actualizar».</div>' : REC.pide && !(REC.d && Date.now() - (REC.d.t || 0) < REC_FRESCO) ? '<div class="aviso" role="status">Buscando lo último que se hizo en cada tarea…</div>' : '') +
    (V.length && !HOY.lista ? mtzPintar(V) : '<div class="hyL">' + (V.map(hoyTarea).join('') || '<div class="card mu">' + (T.length ? 'Ninguna tarea en este grupo.' : 'Nada pendiente con los datos cargados.') + '</div>') + '</div>') +
    (av.length ? '<details class="hyT" data-hy="av"' + (HOY.abiertas.has('av') ? ' open' : '') + '><summary><span><b>Para saber</b><small>' + hoyPl(av.length, 'aviso que no pide', 'avisos que no piden') + ' nada hoy.</small></span></summary><div class="hyC">' + av.map(hoyLinea).join('') + '</div></details>' : '') +
    '<p class="mu peq" style="margin:0">Una tarea sale sola de la lista cuando se carga lo que falta. Datos al ' + new Date(TB.actualizado).toLocaleString('es-AR') + (TC.act && Date.parse(TB.actualizado) < TC.act ? ', actualizando…' : '') + '.</p>' +
    '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>');
  document.querySelectorAll('[data-hyd]').forEach(b => b.onclick = () => { HOY.dep = b.dataset.hyd; inicio(); });
  hoyEnlazar(T, enHoy);
  $('hyVer').onclick = () => { HOY.lista = !HOY.lista; LS.set('hyLista', HOY.lista); inicio(); };
  $('tbAct').onclick = () => { HOY.t0 = Date.now(); recPedir(true, enHoy); tcActualizar(); };
}

// ------------------------------------------------------------------ Lugares: HMH, HZT, HSST y sus CAPS en una sola pantalla
// Clave de un lugar: '' es el hospital; la usan la lista de lugares y el legajo técnico (modulos/legajo.js)
// 28/12/2026 (Belén: «son el mismo edificio: ex ados en italia y moreno. hay varios tanques de agua y cada cual está identificado con el servicio al que distribuye»):
// todos los servicios de la Sede ex ADOS van en un solo lugar. En Agua cada servicio sigue con sus tanques y sus análisis.
const LUG_EXADOS = { k: 'sede ex ados', s: 'Sede ex ADOS (Italia y Moreno)', re: /^((sede )?ex ados|adolescencia|prosate|vacunatorio( central)?|internacion (de )?salud mental|consultorios externos|cesia|(ugd - )?ex (apt|area programatica))$/ };
const lugServicio = s => { const p = String(s || '').split(' · '); return p[0] === 'Consultorios Externos' ? p.join(' · ') : p[p.length - 1]; };   // «Sede ex ADOS · Adolescencia» → «Adolescencia»
function lugClaves(cod) {
  const nom = {}; (TCI.d && TCI.d.caps || []).filter(c => c.cod === cod).forEach(c => c.nombres.forEach(n => nom[tcNorm(n)] = c.nombres[0]));
  // El mismo lugar se escribe distinto en cada libro («Salud Mental · CIT» y «CIT»; «Centro Ocupacional Hilando Caminos» e «Hilando Caminos»; «Casas de convivencia» y «Casa Tutelada»)
  return s => { s = String(s || cod).trim(); const p = s.split(' · '), k = tcNorm(p[0] === cod ? cod : p[p.length - 1]).replace(/^centro (ocupacional|de rehabilitacion) /, '').replace(/ trelew$/, '').replace(/^casas de convivencia$/, 'casa tutelada'), exados = cod === 'HZT' && LUG_EXADOS.re.test(k), central = k === tcNorm(cod) || /^(hzt|hsst|hmh) central$/.test(k) || /^hospital /.test(k); if (exados) return { kk: LUG_EXADOS.k, nombre: '' }; return { kk: central ? '' : tcNorm(nom[k] || k), nombre: nom[k] || '' }; };
}
function lugFilas(cod) {
  const F = {}, caps = (TCI.d && TCI.d.caps || []).filter(c => c.cod === cod), clave = lugClaves(cod);
  const f = (s, caps) => { s = String(s || cod).trim(); const { kk, nombre } = clave(s), central = !kk; return F[kk] = F[kk] || { s: central ? cod : kk === LUG_EXADOS.k ? LUG_EXADOS.s : nombre || s, k: kk, central: central, caps: !!nombre || tcEsCaps(s) || caps }; };
  caps.forEach(c => f(c.nombres[0], true));
  const E = REST && REST.ok ? (REST.establecimientos || []).find(e => e.cod === cod) : null;
  (E && E.sitios || []).forEach(s => { const x = f(s.sitio); if (s.dias != null && (x.dias == null || s.dias < x.dias)) { x.dias = s.dias; x.atr = s.atrasado; } });
  ((TB && TB.puntos) || []).filter(p => p.cod === cod).forEach(p => { const x = f(p.sitio), o = ['noapta', 'vencida', 'sin', 'porvencer', 'esperando', 'aldia']; if (!x.agua || o.indexOf(p.estado) < o.indexOf(x.agua)) x.agua = p.estado; if (x.k === LUG_EXADOS.k) (x.serv = x.serv || []).push({ n: lugServicio(p.sitio), e: p.estado }); });
  ((INCT && INCT.lugares) || []).filter(l => l.cod === cod && l.r).forEach(l => { const x = f(l.sitio, /^caps$/i.test(l.tipo || '')); x.ext = (x.ext || 0) + (l.r.total || 0); x.extV = (x.extV || 0) + (l.r.cargaVencida || 0); x.extP = (x.extP || 0) + (l.r.porVencer || 0); x.extS = (x.extS || 0) + (l.r.cargaSd || 0); if (l.r.total) (x.extL = x.extL || []).push(l.sitio); });
  return Object.values(F).sort((a, b) => b.central - a.central || (b.caps ? 1 : 0) - (a.caps ? 1 : 0) || a.s.localeCompare(b.s, 'es'));
}
// 28/12/2026 (Belén: «hay varios sitios con extintores cargados, sin embargo no aparece ninguno en lugares»): los extintores llegan después de dibujar la lista.
// Al llegar se vuelve a dibujar, sin mover la pantalla. Mientras tanto dice «Leyendo…»: s/d queda solo para lo que de verdad no está cargado.
function lugRedibujar() { if (location.hash !== '#est' || !$('ov').hidden) return; const y = window.scrollY; lugares(); requestAnimationFrame(() => window.scrollTo(0, y)); }
async function lugares() {
  if (!RES) { const g = LS.get('res', null); if (g) { RES = g; refrescarRes(); } else { cargando('#est', 'Buscando los lugares…'); try { RES = await api('p_resumen', {}, 240000); LS.set('res', RES); } catch (e) { return; } } }
  if (!TB) TB = LS.get('tab', null); if (!TCI.d) TCI.d = LS.get('tcInd', null);
  tcEstilos(); tcPedirExtras(); if (!TB || !TB.puntos) tbDetras(lugRedibujar);
  if (!REST && !(Date.now() - TC.resT < 300000)) { TC.resT = Date.now(); api('p_res_tablero', {}, 180000).then(r => { TC.resF = !(r && r.ok); if (r && r.ok) { REST = r; LS.set('resTab', r); } lugRedibujar(); }).catch(() => { TC.resF = true; lugRedibujar(); }); }
  const AG = { noapta: ['er', 'NO APTA'], vencida: ['wa', 'Muestreo vencido'], sin: ['wa', 'Sin análisis'], porvencer: ['wa', 'Vence pronto'], esperando: ['pa', 'Esperando resultado'], aldia: ['ok', 'Al día'] };
  const chip = (c, t) => '<span class="chip ' + c + '">' + t + '</span>', sd = '<span class="mu">s/d</span>', falta = (hay, mal) => hay ? sd : '<span class="mu">' + (mal ? 'No se pudo leer' : 'Leyendo…') + '</span>';
  const orden = ['HMH', 'HZT', 'HSST'], E = estActivos().sort((a, b) => (orden.indexOf(a.cod) + 9) % 9 - (orden.indexOf(b.cod) + 9) % 9);
  // Con varios servicios en un edificio se cuenta cada estado: un solo servicio con problemas no describe a los demás
  const agua = x => !x.agua ? falta(TB && TB.puntos) : !x.serv || x.serv.length < 2 ? chip.apply(null, AG[x.agua] || ['gr', esc(x.agua)]) : Object.keys(AG).map(e => [e, x.serv.filter(v => v.e === e).length]).filter(v => v[1]).map(v => chip(AG[v[0]][0], AG[v[0]][1] + ': ' + hoyPl(v[1], 'servicio', 'servicios'))).join(' ');
  // 29/12/2026 (Belén: «no sé cómo leer los extintores de Adolescencia»): dice cuántos hay en cada caso y al tocarlo abre la lista. Un extintor sin fecha no cuenta como al día.
  const ext = x => { if (!x.ext) return falta(INCT, TC.incF); const P = incCargaPartes(x.extV, x.extP, x.extS), sv = x.k === LUG_EXADOS.k && x.extL.length === 1 && incServicios(x.cod, x.extL[0]) || [], cod = x.cod;
    return '<a class="lgE" href="#incest/' + encodeURIComponent(cod) + (x.extL.length === 1 ? '/' + encodeURIComponent(x.extL[0]) : '') + '" title="Ver la lista de extintores">' + chip(x.extV ? 'er' : P.length ? 'wa' : 'ok', P.join(' · ') || x.ext + ' al día') + '<small>' + (sv.length === 1 ? esc(hoyPl(x.ext, 'extintor', 'extintores') + ', ' + (x.ext > 1 ? 'todos ' : '') + 'de ' + sv[0].n) + '. ' : sv.length ? esc(incServTxt(sv)) + '. ' : P.length ? 'de ' + hoyPl(x.ext, 'extintor', 'extintores') + '. ' : '') + '<u>Ver lista</u></small></a>'; };
  marco('#est', '<div class="cab"><div><h1>Lugares</h1><span class="mu peq">Los tres hospitales y sus CAPS. Tocá un lugar para ver cómo está: agua, edificio, plagas, personal, capacitación, seguridad y residuos.</span></div></div>' + E.map(e => { const L = lugFilas(e.cod);
    return '<section class="card tabla lgT"><div class="sec-tit" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h2>' + esc(e.nombre) + '</h2><span class="mu peq">' + Number(e.trabajadores || 0).toLocaleString('es-AR') + ' trabajadores · <a href="#ficha/' + encodeURIComponent(e.cod) + '"><b>Abrir la ficha</b></a></span></div>' +
      '<table><thead><tr><th>Lugar</th><th>Último retiro de residuos</th><th>Agua</th><th>Extintores</th></tr></thead><tbody>' + (L.length ? L : [{ s: e.cod }]).map(x => '<tr class="cl" data-cod="' + esc(e.cod) + '"' + (!x.central ? ' data-lug="' + esc(x.s) + '"' : '') + '><td>' + esc(x.s) + (x.caps && !tcEsCaps(x.s) ? ' <span class="mu peq">CAPS</span>' : '') + (x.serv ? '<div class="mu peq">' + esc(x.serv.map(v => v.n).join(', ')) + '</div>' : '') + '</td><td data-l="Retiro">' + (x.dias == null ? falta(REST, TC.resF) : chip(x.atr ? (x.dias > 30 ? 'er' : 'wa') : 'ok', 'hace ' + hoyPl(x.dias, 'día', 'días'))) + '</td><td data-l="Agua">' + agua(x) + '</td><td data-l="Extintores">' + ext(Object.assign({ cod: e.cod }, x)) + '</td></tr>').join('') + '</tbody></table></section>'; }).join('') +
    '<p class="mu peq" style="margin:0">s/d: no hay ningún dato cargado de ese lugar. Los otros ' + (RES.filas.length - E.length) + ' establecimientos de la provincia siguen guardados: están en <a href="#est/provincia">la matriz provincial</a> y en Capacitaciones.</p>');
  if (INCT && INCT.lugares && INCT.lugares.some(l => l.cod === 'HZT' && l.r && l.r.total && lugClaves('HZT')(l.sitio).kk === LUG_EXADOS.k)) incServPedir('HZT', lugRedibujar);   // de qué servicio son
  document.querySelectorAll('.lgT a.lgE').forEach(a => a.onclick = ev => { ev.stopPropagation(); INCF.ver = 'todos'; INCF.q = ''; INCP.abiertos.gExtintor = true; });
  document.querySelectorAll('.lgT tr.cl').forEach(tr => tr.onclick = () => location.hash = '#ficha/' + encodeURIComponent(tr.dataset.cod) + (tr.dataset.lug ? '/l/' + encodeURIComponent(tr.dataset.lug) : ''));
}
