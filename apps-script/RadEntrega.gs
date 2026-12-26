/**
 * SISTEMA HyS · 5 · RADIACIONES · ENTREGA Y DEVOLUCIÓN DE DOSÍMETROS (versión 0, 26/12/2026, pedido de Belén)
 * Melani y Macarena entregan los dosímetros nuevos, reciben los usados y controlan que estén todos, desde «Mi establecimiento».
 * Módulo propio en ACCESOS: «Dosímetros». No muestra dosis, CUIL, teléfonos ni correos: solo nombre, servicio y número de dosímetro.
 *
 * Hoja ENTREGA_DEVOLUCION del libro de Radiaciones: una fila por persona y por recambio (PERIODO = último mes del bimestre que empieza;
 * lo devuelto es del bimestre anterior). Se puede corregir a mano. La crea el sistema con la primera carga. No borra filas.
 * Acciones: r_ent_datos (solo lee) · r_ent_guardar · r_ent_novedad (deja además el evento en EVENTOS) · r_ent_envio (envío de los usados a MKS).
 * No envía correos. El personal del HZT y el HMH se ve junto, porque hoy está cargado en una sola lista.
 */
const ENT = {
  MODULO: 'Dosímetros', HOJA: 'ENTREGA_DEVOLUCION',
  H: ['ID', 'PERIODO', 'ESTABLECIMIENTO', 'SERVICIO', 'ID_PERSONA', 'DNI', 'APELLIDO_Y_NOMBRE', 'ENTREGADO', 'FECHA_ENTREGA', 'ENTREGO', 'DEVUELTO', 'FECHA_DEVOLUCION', 'RECIBIO',
    'NOVEDAD', 'DETALLE_NOVEDAD', 'ID_EVENTO', 'ENVIO_MKS_FECHA', 'ENVIO_MKS_GUIA', 'ENVIO_CARGADO_POR', 'ACTUALIZADO'],
  // Novedad → tipo de evento (vacío: queda solo en esta hoja)
  NOVEDADES: { 'No devolvió el usado': 'Dosímetro no devuelto', 'Lo perdió': 'Extravío de dosímetro', 'Se lo robaron': 'Extravío de dosímetro', 'Está dañado': 'Dosímetro dañado', 'Está de licencia o ausente': '', 'Otra': 'Otro' },
  DIA_CAMBIO: 15   // desde este día del último mes del bimestre se muestra el recambio siguiente (MKS despacha antes de que empiece)
};
try { if (ACC_MODULOS.indexOf(ENT.MODULO) < 0) ACC_MODULOS.push(ENT.MODULO); if (ACC_SOLO_PERSONAL.indexOf(ENT.MODULO) < 0) ACC_SOLO_PERSONAL.push(ENT.MODULO); } catch (e) {}

function entHoja_(crear) {
  const ss = pRad_(); let sh = ss.getSheetByName(ENT.HOJA);
  if (!sh && crear) {
    sh = ss.insertSheet(ENT.HOJA);
    encabezar_(sh, 'Entrega y devolución de dosímetros', 'Una fila por persona y por recambio. PERIODO: último mes del bimestre del dosímetro nuevo (aaaa-mm); el devuelto es del bimestre anterior. La cargan Melani y Macarena desde «Mi establecimiento»; se puede corregir a mano.', ENT.H);
    lista_(sh, 7, 3000, ['Sí', 'No']); lista_(sh, 10, 3000, ['Sí', 'No']); sh.getRange(6, 2, 3000, 1).setNumberFormat('@');
    [9, 12, 17].forEach(c => sh.getRange(6, c, 3000, 1).setNumberFormat('dd/mm/yyyy')); sh.setFrozenColumns(7);
  }
  return sh;
}
// Servicio como lo separa MKS (cada uno es un sobre distinto)
function entServicio_(p) {
  const s = sinTildes_([p.SERVICIO, p.SERVICIOS].join(' ')).toLowerCase(), sec = sinTildes_(p.SECTOR_EXPOSICION).toLowerCase();
  if (/prosate/.test(sinTildes_(p.SITIO).toLowerCase()) || /prosate/.test(s)) return 'Rx PROSATE';
  if (/cirujan/.test(s)) return 'Quirófano - Cirujanos';
  if (/traumatolog/.test(s)) return 'Quirófano - Traumatólogos';
  if (/quirofano/.test(s) || /quirofano/.test(sec)) return 'Quirófano';
  if (/radiolog|tomogra|mamogra/.test(sec) || /imagen|radiolog/.test(s)) return 'Radiología';
  return /odonto/.test(s + sec) || !sec ? 'Odontología' : 'Otros';
}
function entPeriodo_(hoy) {
  let y = +hoy.slice(0, 4), m = +hoy.slice(5, 7); const d = +hoy.slice(8, 10);
  if (m % 2 === 0 && d >= ENT.DIA_CAMBIO) { m++; if (m > 12) { m = 1; y++; } }
  return y + '-' + String(m % 2 ? m + 1 : m).padStart(2, '0');
}
function entSumar_(per, bim) { let y = +per.slice(0, 4), m = +per.slice(5, 7) + 2 * bim; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + String(m).padStart(2, '0'); }
const entOk_ = per => /^\d{4}-(02|04|06|08|10|12)$/.test(per);
function entUnidad_(cod) { return cod === 'HZT' || cod === 'HMH' ? ['HZT', 'HMH'] : [cod]; }
function entFilas_() { return entHoja_(false) ? radLeer_(ENT.HOJA, ENT.H).map(f => Object.assign(f, { PERIODO: String(f.PERIODO).slice(0, 7), ESTABLECIMIENTO: limpio_(f.ESTABLECIMIENTO) })) : []; }
function entPersonas_(cod) { const U = entUnidad_(cod); return radLeer_('PERSONAL_EXPUESTO', RAD.H_PER).filter(p => p.ID && U.indexOf(limpio_(p.ESTABLECIMIENTO)) >= 0); }

function entDatos_(cod, per) {
  const act = entPeriodo_(Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd')); if (!entOk_(per)) per = act;
  const U = entUnidad_(cod), F = {}; entFilas_().forEach(f => { if (f.PERIODO === per && U.indexOf(f.ESTABLECIMIENTO) >= 0) F[f.ID_PERSONA] = f; });
  // «Extraviado» también entra: a quien lo perdió se le entrega el nuevo en el recambio siguiente
  const personas = entPersonas_(cod).filter(p => /^(Activo|Extraviado)$/.test(p.ESTADO_DOSIMETRO) || F[p.ID]).map(p => { const f = F[p.ID] || {};
    return { id: p.ID, nombre: limpio_(p.APELLIDO_Y_NOMBRE), servicio: f.SERVICIO || entServicio_(p), nro: String(p.DOSIMETRO_NRO || ''), ent: f.ENTREGADO === 'Sí', fEnt: f.FECHA_ENTREGA || '', qEnt: f.ENTREGO || '',
      dev: f.DEVUELTO === 'Sí', fDev: f.FECHA_DEVOLUCION || '', qDev: f.RECIBIO || '', nov: f.NOVEDAD || '', novDet: f.DETALLE_NOVEDAD || '', env: f.ENVIO_MKS_FECHA || '', guia: String(f.ENVIO_MKS_GUIA || '') }; })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  return { ok: true, periodo: per, nuevo: radBimTxt_(per), usado: radBimTxt_(entSumar_(per, -1)), periodos: [act, entSumar_(act, -1), entSumar_(act, -2)].map(p => [p, radBimTxt_(p)]), personas: personas, novedades: Object.keys(ENT.NOVEDADES) };
}
// Aplica fn(fila, persona) a las personas indicadas; crea la fila si falta. Guarda las nuevas de una vez.
function entAplicar_(cod, per, ids, fn) {
  if (!entOk_(per)) return { ok: false, mensaje: 'El período no es válido: actualizá la pantalla.' };
  const sh = entHoja_(true), P = {}, F = {}; entPersonas_(cod).forEach(p => P[p.ID] = p);
  if (ids.some(id => !P[id])) return { ok: false, mensaje: 'Una de las personas no es de este establecimiento: actualizá la pantalla.' };
  entFilas_().forEach(f => { if (f.PERIODO === per) F[f.ID_PERSONA] = f; });
  const nuevas = [], ahora = new Date();
  ids.forEach((id, i) => {
    const p = P[id], a = F[id], o = {}; ENT.H.forEach(h => o[h] = a ? a[h] : '');
    if (!a) { o.ID = radId_('ED', p.ESTABLECIMIENTO) + i; o.PERIODO = per; o.ESTABLECIMIENTO = limpio_(p.ESTABLECIMIENTO); o.SERVICIO = entServicio_(p); o.ID_PERSONA = id; o.DNI = p.DNI; o.APELLIDO_Y_NOMBRE = p.APELLIDO_Y_NOMBRE; }
    ['FECHA_ENTREGA', 'FECHA_DEVOLUCION', 'ENVIO_MKS_FECHA'].forEach(h => o[h] = radFecha_(o[h]));
    fn(o, p); o.ACTUALIZADO = ahora;
    if (a) radActualizar_(ENT.HOJA, ENT.H, a.fila, o); else nuevas.push(ENT.H.map(h => o[h] == null ? '' : o[h]));
  });
  if (nuevas.length) sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, nuevas.length, ENT.H.length).setValues(nuevas);
  return { ok: true };
}
// cambios: [{ id, ent: true|false, dev: true|false }] (solo lo que cambió)
function entGuardar_(cod, x, quien) {
  const C = {}; (x.cambios || []).forEach(c => { if (c && c.id) C[c.id] = Object.assign(C[c.id] || {}, c); });
  const ids = Object.keys(C); if (!ids.length) return { ok: false, mensaje: 'No hay cambios para guardar.' };
  const hoy = new Date(), pon = (o, si, a, b, c) => { o[a] = si ? 'Sí' : 'No'; o[b] = si ? hoy : ''; o[c] = si ? quien : ''; };
  const r = entAplicar_(cod, x.periodo, ids, o => { const c = C[o.ID_PERSONA];
    if (c.ent != null && !!c.ent !== (o.ENTREGADO === 'Sí')) pon(o, c.ent, 'ENTREGADO', 'FECHA_ENTREGA', 'ENTREGO');
    if (c.dev != null && !!c.dev !== (o.DEVUELTO === 'Sí')) { pon(o, c.dev, 'DEVUELTO', 'FECHA_DEVOLUCION', 'RECIBIO'); if (!c.dev) o.ENVIO_MKS_FECHA = o.ENVIO_MKS_GUIA = o.ENVIO_CARGADO_POR = ''; } });
  return r.ok ? entDatos_(cod, x.periodo) : r;
}
function entNovedad_(cod, x, quien) {
  if (!(x.novedad in ENT.NOVEDADES)) return { ok: false, mensaje: 'Elegí qué pasó.' };
  if (x.novedad === 'Otra' && !limpio_(x.detalle)) return { ok: false, mensaje: 'Contá qué pasó.' };
  const p = entPersonas_(cod).find(o => o.ID === x.id); if (!p) return { ok: false, mensaje: 'Esa persona no es de este establecimiento.' };
  if (!entOk_(x.periodo)) return { ok: false, mensaje: 'El período no es válido: actualizá la pantalla.' };
  const tipo = ENT.NOVEDADES[x.novedad], usado = entSumar_(x.periodo, -1); let ev = '';
  if (tipo) {
    // Si se corrige el detalle de la misma novedad, se actualiza su evento (mientras siga abierto) en vez de cargar otro
    const fila = entFilas_().find(f => f.PERIODO === x.periodo && f.ID_PERSONA === p.ID), ult = fila && fila.NOVEDAD ? String(fila.ID_EVENTO || '').split(' · ').pop() : '';
    const eve = ult ? radLeer_('EVENTOS', RAD.H_EVE).find(e => e.ID === ult && e.TIPO === tipo && e.ESTADO === 'Abierto') : null;
    const r = radEventoGuardar_({ ID: eve ? eve.ID : '', ESTABLECIMIENTO: limpio_(p.ESTABLECIMIENTO), TIPO: tipo, ID_PERSONA: p.ID, SITIO: p.SITIO, PERIODO: usado, NOVEDAD: { 'Lo perdió': 'Pérdida', 'Se lo robaron': 'Robo', 'Está dañado': 'Daño o rotura' }[x.novedad] || '',
      DESCRIPCION: x.novedad + ' · recambio ' + radBimTxt_(x.periodo) + (limpio_(x.detalle) ? '. ' + limpio_(x.detalle) : ''), archivo: x.archivo }, quien);
    if (!r.ok) return r; ev = eve ? '' : r.id;
  }
  const r2 = entAplicar_(cod, x.periodo, [p.ID], o => { o.NOVEDAD = x.novedad; o.DETALLE_NOVEDAD = limpio_(x.detalle); if (ev) o.ID_EVENTO = [o.ID_EVENTO, ev].filter(Boolean).join(' · '); });
  return r2.ok ? entDatos_(cod, x.periodo) : r2;
}
// Envío de los usados a MKS: se anota en quienes ya devolvieron y todavía no tenían envío (si hay un segundo envío, no pisa el primero)
function entEnvio_(cod, x, quien) {
  const f = radFecha_(x.fecha); if (!f) return { ok: false, mensaje: 'Falta la fecha del envío.' };
  const ids = entDatos_(cod, x.periodo).personas.filter(p => p.servicio === x.servicio && p.dev && !p.env).map(p => p.id);
  if (!ids.length) return { ok: false, mensaje: 'No hay dosímetros devueltos sin enviar en este servicio.' };
  const r = entAplicar_(cod, x.periodo, ids, o => { o.ENVIO_MKS_FECHA = f; o.ENVIO_MKS_GUIA = limpio_(x.guia); o.ENVIO_CARGADO_POR = quien; });
  return r.ok ? entDatos_(cod, x.periodo) : r;
}
function entRed_(d) {
  const x = d.datos || {}, cod = limpio_(d.est), quien = limpio_(x.quien) || 'Mi establecimiento';
  if (d.accion === 'r_ent_datos') return entDatos_(cod, x.periodo);
  if (d.accion === 'r_ent_guardar') return conLock_(() => entGuardar_(cod, x, quien));
  if (d.accion === 'r_ent_novedad') return conLock_(() => entNovedad_(cod, x, quien));
  if (d.accion === 'r_ent_envio') return conLock_(() => entEnvio_(cod, x, quien));
  return { ok: false, error: 'Acción desconocida.' };
}
