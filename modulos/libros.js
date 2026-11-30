// ------------------------------------------------------------------ Libros y carpetas de cada módulo (30/11/2026, pedido de Belén)
// Lista las planillas (Sheets) y las carpetas de Drive de cada módulo, para abrirlas directo y subir documentos (contratos, notas, protocolos).
// La fuente es BASE COMÚN › LIBROS (Libros.gs › p_lib_lista), que se corrige a mano desde la planilla.
// En las planillas: lo amarillo es lo que falta completar; lo que escribe el sistema está protegido (solo Belén lo puede editar).

let LIBD = null, LIBT = 0;
const LIB_ICO = { '1': 'recycling', '2': 'water_drop', '3': 'pest_control', '4': 'soup_kitchen', '5': 'radiology', '6': 'domain', '7': 'fire_extinguisher', '8': 'badge', '9': 'school', '10': 'folder_open', '11': 'insights', '12': 'accessibility_new' };
const LIB_EST = /^[^·]+ · (Hospital|Puesto Sanitario)\b/, LIB_ACTIVOS = /^(HZT|HMH|HSST) · /;
const libNum = m => (String(m || '').match(/^(\d+)\s*·/) || [])[1] || '';
// 30/11/2026 (Belén: «es incómodo el panel de esta manera»): cada módulo ocupa todo el ancho; los grupos sin número (Núcleo, Mensajes de seguridad) también tienen botón
const libClave = m => libNum(m) || String(m || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function librosPantalla(filtro) {
  if (filtro === 'actualizar') { LIBD = null; location.hash = '#libros'; return; }   // botón «Actualizar la lista»
  const activo = '#libros' + (filtro ? '/' + filtro : '');
  if (!LIBD || Date.now() - LIBT > 120000) {
    if (!LIBD) cargando(activo, 'Buscando los libros y carpetas…');
    try { const r = await api('p_lib_lista', {}, 60000); if (r && r.ok) { LIBD = r; LIBT = Date.now(); } else if (!LIBD) LIBD = { items: [], error: (r && (r.mensaje || r.error)) || 'No se pudo leer la lista.' }; }
    catch (e) { if (!LIBD) LIBD = { items: [], error: 'No se pudo conectar. Probá de nuevo en un rato.' }; }
    if (location.hash.replace(/^#/, '').split('/')[0] !== 'libros') return;
  }
  const items = LIBD.items || [], mods = [];
  items.forEach(x => { if (mods.indexOf(x.modulo) < 0) mods.push(x.modulo); });
  mods.sort((a, b) => (Number(libNum(a)) || 99) - (Number(libNum(b)) || 99));
  const ver = filtro ? mods.filter(m => libClave(m) === String(filtro)) : mods;
  const chips = '<div class="tcCols" role="group" aria-label="Elegir módulo" style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0">' +
    '<a class="btn ' + (filtro ? 'sec' : 'pri') + '" href="#libros">Todos</a>' +
    mods.map(m => '<a class="btn ' + (libClave(m) === String(filtro) ? 'pri' : 'sec') + '" href="#libros/' + libClave(m) + '">' + esc(m) + '</a>').join('') +
    '<a class="btn sec" href="#libros/actualizar" title="Volver a leer BASE COMÚN › LIBROS">↻ Actualizar la lista</a></div>';
  const tarjeta = m => {
    const L = items.filter(x => x.modulo === m), libros = L.filter(x => x.tipo === 'Libro'), carpetas = L.filter(x => x.tipo === 'Carpeta');
    // 30/11/2026: los libros de establecimientos que no están activos (todos salvo HZT, HMH y HSST) van juntos y plegados, para que la lista sea corta
    const deRed = x => LIB_EST.test(x.nombre || '') && !LIB_ACTIVOS.test(x.nombre || '');
    const principales = libros.filter(x => !deRed(x)), otros = libros.filter(deRed);
    // Fila: ícono + nombre y explicación (ancho libre) + botón a la derecha; en pantallas angostas el botón pasa abajo, sin tapar el texto
    const fila = (x, ico, boton) => '<div style="display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 0;border-top:1px solid #EEF2F4">' +
      '<span class="ms" aria-hidden="true" style="color:var(--pa);font-size:22px;flex:none">' + ico + '</span>' +
      '<div style="flex:1 1 260px;min-width:220px"><b style="display:block;color:var(--az)">' + esc(x.nombre || 's/d') + '</b>' + (x.que ? '<span class="mu peq">' + esc(x.que) + '</span>' : '') + '</div>' +
      (x.url ? '<a class="btn ' + (x.tipo === 'Carpeta' ? 'pri' : 'sec') + '" href="' + esc(x.url) + '" target="_blank" rel="noopener" style="white-space:nowrap;flex:none;margin-left:auto">' + boton + ' ↗</a>' : '<span class="mu peq">sin enlace (s/d)</span>') + '</div>';
    return '<section class="card" style="display:flex;flex-direction:column;gap:4px">' +
      '<h2 style="font-size:17px;margin:0 0 4px;display:flex;gap:8px;align-items:center"><span class="ms" aria-hidden="true">' + (LIB_ICO[libNum(m)] || 'folder') + '</span>' + esc(m) + '</h2>' +
      (libros.length ? principales.map(x => fila(x, 'table_view', 'Abrir planilla')).join('') : '<div class="mu peq" style="padding:6px 0">Este módulo no tiene planilla propia: sus datos están en BASE COMÚN.</div>') +
      (otros.length ? '<details style="border-top:1px solid #EEF2F4;padding-top:8px"><summary style="cursor:pointer;color:var(--az);font-weight:600">Otros establecimientos de la red (' + otros.length + ')</summary>' +
        '<div class="mu peq" style="padding:4px 0">Libros de los establecimientos que todavía no están activos en el sistema.</div>' + otros.map(x => fila(x, 'table_view', 'Abrir planilla')).join('') + '</details>' : '') +
      carpetas.map(x => fila(x, 'drive_folder_upload', 'Abrir carpeta para subir')).join('') + '</section>';
  };
  marco(activo, '<div class="cab"><div><span class="mu peq">Más</span><h1>Libros y carpetas</h1>' +
    '<span class="mu peq">Las planillas y las carpetas de Drive de cada módulo. En las planillas, <b style="background:#FFF4C2;padding:0 4px">lo amarillo</b> es lo que falta completar; lo que escribe el sistema (títulos, encabezados, columnas que se calculan y hojas de resumen) está protegido: solo vos lo podés editar. En cada carpeta podés subir contratos, notas, protocolos y otros documentos.</span></div></div>' +
    (LIBD.error ? '<section class="card"><b>No se pudo cargar la lista.</b><div class="mu peq">' + esc(LIBD.error) + ' Mientras tanto, la lista está en BASE COMÚN › LIBROS.</div></section>' : '') +
    chips + '<div style="display:flex;flex-direction:column;gap:12px">' + ver.map(tarjeta).join('') + '</div>' +
    (LIBD.hoja ? '<p class="mu peq" style="margin-top:14px">¿Falta un libro o una carpeta, o está en otro módulo? Corregilo en <a href="' + esc(LIBD.hoja) + '" target="_blank" rel="noopener">BASE COMÚN › LIBROS ↗</a>.</p>' : '') +
    '<div class="tcPie"><img src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png" alt="Higiene y Seguridad Laboral · Hospitales más seguros para las personas"></div>');
}
