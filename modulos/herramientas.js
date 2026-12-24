// ------------------------------------------------------------------ Mis herramientas (24/12/2026)
// Belén: «en mi portal hys debería poder acceder a todas las herramientas que tengo». Una sola pantalla, a la vista en el menú, con buscador:
// aplicaciones, formularios, planillas y carpetas de cada módulo, pantallas del portal que no están en el menú y respaldo si GitHub no anda.
// Reemplaza a «Más opciones» (#mas lleva acá). Planillas y carpetas: BASE COMÚN › LIBROS (p_lib_lista, la misma lista de #libros), más HER_LIBROS si faltan ahí.

const HER = { q: '' };
const HER_WEB = 'https://hyslhmh-sudo.github.io/';
// [nombre, explicación, dirección, ícono, palabras para el buscador]
const herApps = () => [
  ['Mi establecimiento', 'Donde cargan Macarena, Melani, los referentes, SOMI y MAREM', APP_URL, 'home_work', 'manifiestos referentes'],
  ['MIPyV', 'Registro de plagas de Javier y Paulo', RESPALDO ? API_URL + '?p=mipyv' : HER_WEB + 'manifiestos/mipyv/', 'pest_control', 'plagas saneamiento mip'],
  ['Desvíos HMH', 'Carga de los operarios de Star Union', HER_WEB + 'manifiestos/desvios/', 'report', 'residuos star union recorrido'],
  ['Desvíos HSST', 'La misma carga, para Rawson', HER_WEB + 'manifiestos/desvios/?e=HSST', 'report', 'residuos rawson santa teresita'],
  ['Evaluaciones', 'Diagnósticos que completan los referentes', RESPALDO ? API_URL + '?p=diagnostico' : HER_WEB + 'manifiestos/diagnostico.html', 'fact_check', 'diagnostico referentes'],
  ['Agenda de capacitaciones', 'La página pública para inscribirse', HER_WEB + 'capacitaciones/agenda.html', 'event', 'cursos inscripcion'],
  ['Certificados de capacitaciones', 'Donde cada trabajador baja los suyos', HER_WEB + 'capacitaciones/certificados.html', 'workspace_premium', 'cursos diploma'],
  ['Sitio público de HyS', 'La página que ve todo el personal', HER_WEB, 'public', 'web pagina'],
  ['Residuos hospitalarios', 'Página de residuos HZT y HMH, con el etiquetador SIEQ', HER_WEB + 'residuos-hmh/', 'recycling', 'etiquetas sieq'],
  ['Emergencias (STAR-H)', 'Preparación y respuesta a emergencias y desastres', HER_WEB + 'starh/', 'emergency', 'comite crisis coe contingencia'],
  ['Circuitos sobre planos', 'Planos con circuitos de residuos, evacuación y extintores', 'https://claude.ai/artifact/WTUemmDoPztxnSyxqcJBGr', 'map', 'croquis hzt hsst caps'],
  ['Planos de evacuación HMH', 'Editor de los planos de evacuación', 'https://claude.ai/artifact/TeVy56YJY8rQHZkJbHibtY', 'floor', 'evacuacion croquis']
];
const herForm = () => [
  ['Nueva nota', 'Arma la nota y le pone número', NOTA_URL, 'edit_note', 'documentos'],
  ['Envío y respuesta de notas', 'Anotar cuándo se envió y qué contestaron', SEG_URL, 'forward_to_inbox', 'seguimiento documentos'],
  ['Nota recibida', 'Cargar una nota que llegó', REC_URL, 'mail', 'documentos'],
  ['Antecedentes', 'Notas y documentos anteriores', ANTE_URL, 'history', 'documentos'],
  ['Pedido de muestreo de agua', 'Formulario del laboratorio provincial (DPSB), en blanco', AGUA_INF.dpsb, 'science', 'dpsb analisis'],
  ['Hojas para imprimir', 'Controles y relevamientos en papel, en blanco o completados', '#imprimir', 'print', 'papel planilla checklist'],
  ['Etiquetas QR de extintores', 'Para imprimir y pegar', '#inc/qr', 'qr_code_2', 'incendio'],
  ['Formularios del dosímetro', 'F-RAD-01, 02 y 03', '#radform', 'radiology', 'radiaciones f-rad'],
  ['Listas de campo', 'Para relevar edificios y servicios', M8_LINKS.campo, 'checklist', 'infraestructura relevamiento']
];
const herGuardadas = () => [
  ['Diagnóstico de residuos', '', '#diag', 'recycling', ''], ['Diagnóstico de agua', '', '#aguadiag', 'water_drop', ''], ['Diagnóstico de plagas', '', '#plgdiag', 'pest_control', ''],
  ['Problemáticas', '', '#tablero', 'warning', ''], ['Libros para la red', 'Planillas de relevamiento para otros hospitales', '#m8libros', 'domain', ''], ['Ubicaciones de extintores del HMH', '', '#incubic', 'fire_extinguisher', ''],
  ['Ergonomía', '', '#ergo', 'accessibility_new', ''], ['Ergonomía · medidas', '', '#ergomed', 'accessibility_new', ''], ['Matriz provincial', 'Todos los establecimientos de Chubut', '#est/provincia', 'grid_on', '']
];
const herAyuda = () => [
  ['Manual del Portal', '', MANUAL_URL, 'menu_book', ''], ['Manual de respaldo', 'Cómo seguir si GitHub no anda', MANUAL_RESP_URL, 'menu_book', ''],
  ['Guía de ergonomía (Res. 886)', '', 'https://claude.ai/artifact/8DNNwjucJwJUCTegYzv87w', 'menu_book', '']
].concat(RESPALDO ? [] : [['Portal de respaldo', 'El mismo portal, sin GitHub', API_URL + '?p=portal', 'backup', ''], ['Mi establecimiento de respaldo', '', API_URL + '?p=app', 'backup', ''], ['Evaluaciones de respaldo', '', API_URL + '?p=diagnostico', 'backup', '']]);
// Libros y carpetas en uso que todavía no están en BASE COMÚN › LIBROS: si se agregan ahí, no se repiten
const HER_LIBROS = () => [
  { modulo: '2 · Agua', tipo: 'Libro', nombre: 'Libro de agua (análisis y tanques)', url: AGUA_INF.tablero },
  { modulo: '2 · Agua', tipo: 'Carpeta', nombre: 'Informes de agua · red Trelew', url: AGUA_INF.trelew },
  { modulo: '2 · Agua', tipo: 'Carpeta', nombre: 'Informes de agua · red Rawson', url: AGUA_INF.rawson },
  { modulo: '2 · Agua', tipo: 'Carpeta', nombre: 'Subir informes de agua', url: AGUA_INF.subir },
  { modulo: '12 · Ergonomía', tipo: 'Libro', nombre: 'Planilla de ergonomía', url: 'https://docs.google.com/spreadsheets/d/1TDJI7SvA3brLob9Vep_gUoZZCWnye0-E2tzIwa7rtUI/edit' }
];
// Palabras con las que también se busca cada módulo
const HER_PAL = { '1': 'manifiestos impeesa', '2': 'tanques analisis muestreo', '3': 'mip mipyv saneamiento', '4': 'carnets alimentos', '5': 'dosimetros rayos', '6': 'edificios rgrl mediciones', '7': 'extintores hidrantes matafuegos', '8': 'accidentes siniestros trabajadores', '9': 'cursos certificados', '10': 'notas informes' };
const herId = u => (String(u || '').match(/[-\w]{25,}/) || [u])[0];
const herNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Nombre para leer: sin «· Sistema HyS» ni todo en mayúsculas; las carpetas generales del módulo dicen «Carpeta del módulo»
function herNombre(x) {
  let n = String(x.nombre || 's/d').replace(/ · Sistema HyS$/i, '').replace(/ \(v0\)$/i, '');
  if (x.tipo === 'Carpeta' && /^(M[ÓO]DULO|EJE) \d+ · /i.test(n)) return 'Carpeta del módulo';
  if (n === n.toUpperCase() && n.length > 6) n = n.toLowerCase().replace(/(^|· )([a-záéíóúñ])/g, (m, a, b) => a + b.toUpperCase());
  return n;
}
function herLibros() {
  const L = ((LIBD && LIBD.items) || (LS.get('herLib', null) || [])).filter(x => x.url), ids = new Set(L.map(x => herId(x.url)));
  return L.concat(HER_LIBROS().filter(x => !ids.has(herId(x.url))));
}
const herEsRed = x => LIB_EST.test(x.nombre || '') && !LIB_ACTIVOS.test(x.nombre || '');
// Todas las pantallas del menú, con el nombre de su módulo, para encontrarlas con el buscador
function herPantallas() {
  const R = [], ya = new Set(), p = (h, n, m, i, w) => { if (typeof h !== 'string' || ya.has(h)) return; ya.add(h); R.push([n === m ? m : m + ' · ' + n, '', h, i, w || '']); };
  NAVM.forEach(m => { if (m[0] === '#herr') return; const w = HER_PAL[Object.keys(LIB_ICO).find(k => LIB_ICO[k] === m[1])]; p(m[0], m[2], m[2], m[1], w); m[3].forEach(t => { p(t[0], t[1], m[2], m[1], w); (t[2] || []).forEach(s => p(s[0], s[1], m[2], m[1], w)); }); (m[4] || []).forEach(b => p(b[0], b[1], m[2], m[1], w)); });
  return R;
}
(function () {
  const s = document.createElement('style'); s.id = 'herCss';
  s.textContent = '.herB{position:relative;max-width:640px}.herB .ms{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--mu);pointer-events:none}.herB input{width:100%;box-sizing:border-box;min-height:50px;padding-left:46px;font-size:16px}' +
    '.herG{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.herA{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--ln);border-radius:12px;padding:14px 16px;text-decoration:none;color:inherit;min-height:44px}.herA:hover,.herA:focus-visible{border-color:var(--pa);background:var(--pa1,#EEF5F7)}.herA .ms{color:var(--pa);font-size:24px;flex:none}.herA b{display:block;color:var(--az);font-size:15px;line-height:1.3}.herA small{display:block;color:var(--mu);font-size:13px;margin-top:2px;line-height:1.4}' +
    '.herM{display:grid;grid-template-columns:220px minmax(0,1fr);gap:6px 18px;padding:13px 0;border-top:1px solid #EEF2F4}.herM:first-of-type{border-top:0}.herM>b{color:var(--az);display:flex;gap:8px;align-items:center;align-self:start;padding-top:6px}.herM>b .ms{color:var(--pa);font-size:20px}.herL{display:flex;flex-wrap:wrap;gap:8px}.herL a{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--ln);border-radius:9px;padding:8px 12px;text-decoration:none;font-size:14px;background:#fff}.herL a:hover{border-color:var(--pa)}.herL a .ms{font-size:18px;color:var(--mu)}.herL details{width:100%}.herL summary{cursor:pointer;color:var(--az);font-size:14px;padding:6px 0}.herL details[open]>div{display:flex;flex-wrap:wrap;gap:8px;padding-top:6px}' +
    '.herS{display:flex;flex-direction:column;gap:12px}.herS>h2{font-size:18px}@media(max-width:640px){.herM{grid-template-columns:1fr}.herG{grid-template-columns:1fr}.herL a{min-height:44px;box-sizing:border-box}}';
  document.head.appendChild(s);
})();
const herExt = h => h.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener"';
const herCard = x => !x[2] ? '' : '<a class="herA" href="' + esc(x[2]) + '"' + herExt(x[2]) + '><span class="ms" aria-hidden="true">' + x[3] + '</span><span><b>' + esc(x[0]) + (herExt(x[2]) ? ' ↗' : '') + '</b>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</span></a>';
const herSec = (t, L) => '<section class="herS"><h2>' + t + '</h2><div class="herG">' + L.map(herCard).join('') + '</div></section>';
const herChip = x => '<a href="' + esc(x.url) + '" target="_blank" rel="noopener"><span class="ms" aria-hidden="true">' + (x.tipo === 'Carpeta' ? 'folder' : 'table_view') + '</span>' + esc(herNombre(x)) + ' ↗</a>';

function herCuerpo() {
  const q = herNorm(HER.q).split(/\s+/).filter(Boolean), libros = herLibros();
  if (q.length) {
    const deLib = libros.map(x => [herNombre(x), String(x.modulo).replace(/^\d+ · /, '') + ' · ' + (x.tipo === 'Carpeta' ? 'carpeta de Drive' : 'planilla'), x.url, x.tipo === 'Carpeta' ? 'folder' : 'table_view', x.nombre + ' ' + x.tipo + ' planilla ' + (HER_PAL[libNum(x.modulo)] || '')]);
    const ya = new Set(), R = herApps().concat(herForm(), herPantallas(), deLib, herGuardadas(), herAyuda()).filter(x => { if (!x[2] || ya.has(x[2])) return false; const t = herNorm(x[0] + ' ' + x[1] + ' ' + x[4]); if (!q.every(p => t.indexOf(p) >= 0)) return false; ya.add(x[2]); return true; });
    return '<section class="herS"><h2 aria-live="polite">' + (R.length ? hoyPl(R.length, 'resultado', 'resultados') : 'No hay nada con ese nombre') + '</h2>' + (R.length ? '<div class="herG">' + R.slice(0, 60).map(herCard).join('') + '</div>' : '<p class="mu" style="margin:0">Probá con otra palabra o borrá la búsqueda para ver todo.</p>') + '</section>';
  }
  const mods = Array.from(new Set(libros.map(x => x.modulo))).sort((a, b) => (Number(libNum(a)) || 99) - (Number(libNum(b)) || 99));
  const filaMod = m => { const L = libros.filter(x => x.modulo === m).sort((a, b) => (a.tipo === 'Carpeta') - (b.tipo === 'Carpeta')), red = L.filter(herEsRed);
    return '<div class="herM"><b><span class="ms" aria-hidden="true">' + (LIB_ICO[libNum(m)] || 'folder') + '</span>' + esc(String(m).replace(/^\d+ · /, '').replace('Núcleo del sistema', 'Datos generales')) + '</b><div class="herL">' + L.filter(x => !herEsRed(x)).map(herChip).join('') +
      (red.length ? '<details><summary>Otros hospitales de la provincia (' + red.length + ')</summary><div>' + red.map(herChip).join('') + '</div></details>' : '') + '</div></div>'; };
  return herSec('Aplicaciones', herApps()) + herSec('Formularios y hojas', herForm()) +
    '<section class="herS"><h2>Planillas y carpetas</h2><div class="card" style="padding:4px 18px">' + mods.map(filaMod).join('') + '</div>' + (LIBD && LIBD.error ? '<p class="mu peq" style="margin:0">La lista completa no se pudo leer. Actualizá la página en un rato.</p>' : !LIBD ? '<p class="mu peq" style="margin:0" id="herLee">Actualizando la lista…</p>' : LIBD.hoja ? '<p class="mu peq" style="margin:0">¿Falta alguna? Agregala en <a href="' + esc(LIBD.hoja) + '" target="_blank" rel="noopener">BASE COMÚN, hoja LIBROS ↗</a> y aparece acá.</p>' : '') + '</section>' +
    herSec('Pantallas que no están en el menú', herGuardadas()) + herSec('Manuales y respaldo', herAyuda());
}
function herPantalla() {
  tcEstilos();
  marco('#herr', '<div class="cab"><div><h1>Mis herramientas</h1></div></div><label class="herB"><span class="ms" aria-hidden="true">search</span><input class="c" id="herQ" type="search" autocomplete="off" placeholder="Buscar una aplicación, planilla, carpeta o pantalla" aria-label="Buscar una herramienta" value="' + esc(HER.q) + '"></label>' +
    '<div id="herC" style="display:flex;flex-direction:column;gap:26px">' + herCuerpo() + '</div>' +
    '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>');
  const pinta = () => { if ($('herC')) $('herC').innerHTML = herCuerpo(); };
  $('herQ').oninput = e => { HER.q = e.target.value; pinta(); };
  if (LIBD && Date.now() - LIBT <= 120000) return;
  api('p_lib_lista', {}, 60000).then(r => { if (r && r.ok) { LIBD = r; LIBT = Date.now(); LS.set('herLib', r.items); } else if (!LIBD) LIBD = { items: LS.get('herLib', []), error: 'No se pudo leer.' }; pinta(); })
    .catch(() => { if (!LIBD) LIBD = { items: LS.get('herLib', []) || [], error: 'No se pudo leer.' }; pinta(); });
}
