// Portal HyS · Lugares › Legajo técnico › «Armar legajo» (24/12/2026; Belén: «un botón que diga armar legajo para que junte toda la info y la arme en un doc
// editable e imprimible», con los informes de agua, la puesta a tierra, los listados de capacitaciones y lo demás inserto en anexos, y el plan de incendio).
// Junta lo que ya está cargado y crea un documento de Google: tapa, índice y un anexo por punto, con el mismo número que en la pantalla. Los PDF y las fotos entran
// como imágenes, página por página (pdfjs/, de la biblioteca pdf.js de Mozilla). Modulo2.gs › legajoCrear_, legajoAnexar_, legajoArchivo_, legajoCerrar_.
const LEGA_PDFJS = 'https://hyslhmh-sudo.github.io/manifiestos/pdfjs/', LEGA_PAG = 80;   // hasta 80 páginas por archivo
let LEGA_LIB = null;
async function legaPdf() {
  if (!LEGA_LIB) { const base = /github\.io$|^localhost$/.test(location.hostname) ? new URL('pdfjs/', location.href.split('#')[0]).href : LEGA_PDFJS; LEGA_LIB = await import(base + 'pdf.min.mjs'); LEGA_LIB.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs'; LEGA_LIB.base = base; }
  return LEGA_LIB;
}
const legaBytes = b64 => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
// Saca los márgenes blancos de la página: así el informe entra más grande en la hoja
function legaRecorte(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, d = g.getImageData(0, 0, W, H).data; let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = (y * W + x) * 4; if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x1 < 0) return c; const m = 24; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W, x1 + m); y1 = Math.min(H, y1 + m); if (x1 - x0 > W * .95 && y1 - y0 > H * .95) return c;
  const r = document.createElement('canvas'); r.width = x1 - x0; r.height = y1 - y0; r.getContext('2d').drawImage(c, x0, y0, r.width, r.height, 0, 0, r.width, r.height); return r;
}
// Las páginas de un archivo, de a una, como imágenes JPEG legibles al imprimir en A4
async function* legaPaginas(a) {
  if (/^image\//.test(a.m)) { const im = new Image(); await new Promise((ok, mal) => { im.onload = ok; im.onerror = () => mal(new Error('foto')); im.src = 'data:' + a.m + ';base64,' + a.b; });
    const k = Math.min(1, 1500 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); yield { b: c.toDataURL('image/jpeg', .8), i: 1, n: 1 }; return; }
  const L = await legaPdf(), pdf = await L.getDocument({ data: legaBytes(a.b), isEvalSupported: false, standardFontDataUrl: L.base + 'standard_fonts/' }).promise, n = Math.min(pdf.numPages, LEGA_PAG);
  try { for (let i = 1; i <= n; i++) { const p = await pdf.getPage(i), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: 1900 / Math.max(v0.width, v0.height) }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
    await p.render({ canvasContext: c.getContext('2d'), viewport: v, background: '#fff', intent: 'print' }).promise; yield { b: legaRecorte(c).toDataURL('image/jpeg', .78), i: i, n: n, total: pdf.numPages }; p.cleanup(); } } finally { pdf.destroy(); }
}

// Los planos se dibujan en el momento con la herramienta «Circuitos sobre planos», abierta en un marco oculto: salen como están hoy, sin exportar nada a mano.
// Es el mismo sitio, así que usa la conexión que ya está guardada en esta computadora. Desde la copia de respaldo no se puede: quedan como enlace.
async function legaPlanos(avisar) {
  if (location.hostname !== new URL(LEG_PLANOS).hostname) return null; const m = document.createElement('iframe'); m.setAttribute('aria-hidden', 'true'); m.tabIndex = -1; m.title = 'Planos'; m.style.cssText = 'position:fixed;left:-4000px;top:0;width:1300px;height:900px;border:0'; m.src = LEG_PLANOS + '?legajo'; document.body.appendChild(m);
  avisar('Abriendo los planos…'); const est = () => { try { return m.contentWindow.planosLegajo ? m.contentWindow.planosLegajo.estado() : 'leyendo'; } catch (e) { return 'error'; } };
  for (let i = 0; i < 90 && est() === 'leyendo'; i++) await new Promise(r => setTimeout(r, 1000));
  if (est() !== 'listo') { const e = est(); m.remove(); return { mal: e === 'sin conexión' ? 'La herramienta de planos no está conectada en esta computadora' : 'La herramienta de planos no respondió' }; }
  return { cerrar: () => m.remove(), hojas: async (id, anexo, t) => (await m.contentWindow.planosLegajo.dibujar(id, anexo, t)).map(c => { const k = Math.min(1, 2600 / c.height), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return legaRecorte(o).toDataURL('image/jpeg', .85); }) };
}
// Lo que va en cada anexo: { n, t, bloques, archivos: [{ t, u }] }. Los listados que todavía no se leyeron se piden acá
async function legaAnexos(cod, L, F, avisar) {
  const K = lugClaves(cod), del = s => K(s).kk === L.k, V = F.filter(x => x.aplica), A = [], falla = [], nomL = L.central ? cod : L.s;
  const pedir = async (que, fn) => { avisar('Leyendo ' + que + '…'); try { const r = await fn(); if (!r || r.ok === false) throw new Error(); return r; } catch (e) { falla.push(que); return null; } };
  const sd = v => v === 0 ? '0' : v && !/^s\/d/i.test(v) ? String(v) : 's/d', f = v => legIso(v) ? fechaTxt(v) : 's/d', una = l => { const s = {}; return l.filter(x => x.u && !s[x.u] && (s[x.u] = 1)); };
  const inc = await pedir('los extintores', () => api('p_inc_detalle', { cod: cod }, 180000)), mi = await pedir('los tanques', () => api('p_mi', { cod: cod }, 180000)), cap = await pedir('los listados de capacitaciones', () => capApi('c_est_personas', { est: cod }, 180000));
  LEG_P.forEach(p => { const l = V.filter(x => x.p === p.n); if (!l.length) return; const B = [], arch = una([].concat(...l.map(x => x.docs)).map(d => ({ t: d.t, u: d.u })));
    if (p.n === 3 && cap) { const nom = {}; (cap.capacitaciones || []).forEach(c => nom[c.codigo] = c.nombre); let P = cap.lista || [];
      if (!L.central) P = P.filter(x => del(x.servicio));
      if (P.length) { const us = Array.from(new Set([].concat(...P.map(x => x.caps || [])))).sort(), num = c => c.replace('CAP-HYS-', '');
        B.push({ t: 'h', x: 'Personas capacitadas en el ciclo (' + P.length + ')' }, { t: 'p', x: 'El listado incluye a quienes se capacitaron y hoy no figuran como personal activo. El porcentaje de arriba cuenta solo al personal activo.' }, { t: 'tabla', a: [150, 60, 122, 78, 66], f: [['Apellido y nombre', 'DNI', 'Servicio', 'Capacitaciones (N.º)', 'Última']].concat(P.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(x => [x.nombre, sd(x.dni), sd(x.servicio), (x.caps || []).map(num).join(', '), f(x.ultima)])) },
          { t: 'h', x: 'Capacitaciones del listado' }, { t: 'tabla', a: [50, 426], f: [['N.º', 'Nombre']].concat(us.map(c => [num(c), nom[c] || c])) }); } }
    if (p.n === 6 && inc) { const E = (inc.extintores || []).filter(e => del(e.SITIO) && !/baja/i.test(e.ESTADO || '') && !(e.est && e.est.baja)), tipos = Array.from(new Set(E.map(e => (e.est && e.est.equipo) || 'Extintor')));
      tipos.forEach(t => { const T = E.filter(e => ((e.est && e.est.equipo) || 'Extintor') === t).sort((a, b) => (Number(a.NRO_EXTINTOR) || 1e6) - (Number(b.NRO_EXTINTOR) || 1e6)), ex = t === 'Extintor', un = { Extintor: 'Extintores', Hidrante: 'Hidrantes', Pulsador: 'Pulsadores de alarma' }[t] || t;
        B.push({ t: 'h', x: un + ' (' + T.length + ')' }, { t: 'tabla', a: ex ? [34, 154, 90, 66, 66, 66] : [40, 330, 106], f: [ex ? ['N.º', 'Ubicación', 'Tipo y carga', 'Vence la carga', 'Vence la prueba', 'Último control'] : ['N.º', 'Ubicación', 'Último control']].concat(T.map(e => { const ub = [e.PLANTA, e.SECTOR, e.UBICACION].map(sd).filter(x => x !== 's/d').join(' · ') || 's/d';
          return ex ? [sd(e.NRO_EXTINTOR), ub, [e.TIPO, e.AGENTE, e.CAPACIDAD_KG && !/s\/d/i.test(e.CAPACIDAD_KG) ? e.CAPACIDAD_KG + ' kg' : ''].filter(v => v && !/^s\/d/i.test(v)).join(' · ') || 's/d', f(e.VTO_CARGA), f(e.PRUEBA_HIDRAULICA_VENCE), f(e.ULTIMO_CONTROL)] : [sd(e.NRO_EXTINTOR), ub, f(e.ULTIMO_CONTROL)]; })) }); }); }
    if (p.n === 7) { const m = l.filter(x => x.f || x.v); if (m.length) B.push({ t: 'tabla', a: [130, 80, 80, 186], f: [['Medición', 'Fecha', 'Vence', 'Resultado']].concat(m.map(x => [x.t, f(x.f), f(x.v), sd(x.res)])) }); }
    if (p.n === 8) { const x = agLugares().find(a => a.cod === cod && del(a.lugar)), R = x && x.res || [];
      if (R.length) { B.push({ t: 'h', x: 'Último muestreo de agua · ' + f(x.ultimo) }, { t: 'tabla', a: [60, 186, 130, 100], f: [['Informe', 'Dónde se tomó', 'Análisis', 'Resultado']].concat(R.map(r => [sd(r.nro), sd(r.donde), sd(r.analisis), sd(r.resultado)])) }); una(R.map(r => ({ t: 'Informe ' + sd(r.nro) + ' · ' + sd(r.donde), u: r.url }))).forEach(d => arch.push(d)); }
      const T = ((mi && mi.tanques) || []).filter(t => del(t.sitio) && !/baja/i.test(t.estado || '')); if (T.length) B.push({ t: 'h', x: 'Tanques y cisternas (' + T.length + ')' }, { t: 'tabla', a: [70, 176, 70, 80, 80], f: [['Código', 'Ubicación', 'Litros', 'Última limpieza', 'Próxima']].concat(T.map(t => [sd(t.codigo), sd(t.ubicacion), sd(t.capacidad), f(t.ultima), f(t.proxima)])) }); }
    if (p.n === 9) { const desde = legMas(legHoy(), -12), M = ((MIPYV && MIPYV.visitas) || []).filter(v => v.cod === cod && del(v.sitio) && legIso(v.fecha) >= desde); if (M.length) B.push({ t: 'h', x: 'Intervenciones de los últimos 12 meses (' + M.length + ')' }, { t: 'tabla', a: [66, 106, 88, 128, 88], f: [['Fecha', 'Sector', 'Plaga', 'Motivo', 'Resultado']].concat(M.map(v => [f(v.fecha), sd(v.sector), sd(v.plaga), sd(v.motivo), sd(v.resultado)])) }); }
    A.push({ n: p.n, t: p.t, p: p, filas: l, bloques: B, archivos: una(arch), planos: [].concat(...l.map(x => x.planos || [])) }); });
  return { anexos: A, falla: falla, nombre: nomL };
}
function legaEstado(t, pct) { const e = $('lgaE'), b = $('lgaB'); if (e) e.textContent = t; if (b && pct != null) b.style.width = Math.round(pct * 100) + '%'; }
async function legArmar(cod, L) {
  const F = legFilas(cod, L); if (F.some(x => x.e === null)) return toast('Todavía se están leyendo los datos. Probá en unos segundos.');
  const cerrar = () => { $('ov').hidden = true; $('ov').innerHTML = ''; }, caja = (h, pie) => { $('ov').innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="Armar legajo"><h2>Armar legajo · ' + esc(L.central ? cod : L.s) + '</h2>' + h + '<div class="acciones"><div></div><div style="display:flex;gap:8px;flex-wrap:wrap">' + pie + '</div></div></div>'; $('ov').hidden = false; };
  const barra = '<p id="lgaE" role="status" style="margin:0">Buscando lo que hay cargado…</p><div class="lgaP"><i id="lgaB"></i></div>';
  caja(barra, '<button class="btn sec" id="lgaX">Cancelar</button>'); let vivo = true; $('lgaX').onclick = () => { vivo = false; cerrar(); };
  const X = await legaAnexos(cod, L, F, t => legaEstado(t)); if (!vivo) return;
  const con = X.anexos.filter(a => a.bloques.length || a.archivos.length || a.planos.length), sin = X.anexos.filter(a => !a.bloques.length && !a.archivos.length && !a.planos.length);
  const que = a => [a.bloques.filter(b => b.t === 'tabla').length ? 'listado' : '', a.archivos.length ? hoyPl(a.archivos.length, 'archivo', 'archivos') : '', a.planos.length ? hoyPl(a.planos.length, 'plano', 'planos') : ''].filter(Boolean).join(' y ');
  caja('<p style="margin:0">Se crea un documento de Google con el índice y estos anexos. Lo podés editar e imprimir.</p>' + (X.falla.length ? '<div class="aviso error">No se pudieron leer: ' + esc(X.falla.join(', ')) + '. Esos datos no van a estar.</div>' : '') +
    '<div class="lgaL">' + con.map(a => '<label><input type="checkbox" checked data-lga="' + a.n + '"><span><b>Anexo ' + a.n + '. ' + esc(a.t) + '</b><small>' + que(a) + '</small></span></label>' + (a.planos.length ? '<details class="lgaV"><summary>Elegir los planos</summary>' + a.planos.map(p => '<label><input type="checkbox"' + (p.si ? ' checked' : '') + ' data-lgp="' + esc(p.id) + '"><span>' + esc(p.t) + '</span></label>').join('') + '</details>' : '')).join('') + '</div>' +
    (sin.length ? '<p class="mu peq" style="margin:0">Sin nada cargado, figuran en el índice como «Sin cargar»: ' + esc(sin.map(a => a.n + '. ' + a.t).join(' · ')) + '.</p>' : '') + '<p class="mu peq" style="margin:0">El listado de capacitaciones lleva nombre y DNI: fijate con quién compartís el documento.</p>',
    '<button class="btn sec" id="lgaX">Cancelar</button><button class="btn pri" id="lgaOk">Armar</button>');
  $('lgaX').onclick = cerrar;
  $('lgaOk').onclick = async () => { const van = new Set(Array.from(document.querySelectorAll('[data-lga]:checked')).map(c => Number(c.dataset.lga))), pl = new Set(Array.from(document.querySelectorAll('[data-lgp]:checked')).map(c => c.dataset.lgp)), A = con.filter(a => van.has(a.n)).map(a => Object.assign(a, { planos: a.planos.filter(p => pl.has(p.id)) }));
    caja(barra + '<p class="mu peq" style="margin:0">Puede tardar unos minutos. No cierres esta pantalla.</p>', '');
    const salir = e => { e.preventDefault(); e.returnValue = ''; }; window.addEventListener('beforeunload', salir);
    try { const r = await legaHacer(cod, L, F, A);
      caja('<p style="margin:0"><b>Listo.</b> El legajo tiene ' + hoyPl(A.length, 'anexo', 'anexos') + (r.pag ? ' y ' + hoyPl(r.pag, 'página insertada', 'páginas insertadas') : '') + '.</p>' + (r.mal.length ? '<div class="aviso">No se pudieron insertar y quedaron como enlace: ' + esc(r.mal.join(' · ')) + '.</div>' : '') + '<p class="mu peq" style="margin:0">Para imprimirlo: abrilo y tocá Archivo › Imprimir. Si lo armás de nuevo, se crea otro documento y este queda como está.</p>',
        '<button class="btn sec" id="lgaX">Cerrar</button><a class="btn pri" href="' + esc(r.url) + '" target="_blank" rel="noopener">Abrir el legajo ↗</a>');
    } catch (e) { caja('<div class="aviso error">No se pudo terminar: ' + esc(e.message || 'error') + '. Probá de nuevo.</div>', '<button class="btn sec" id="lgaX">Cerrar</button>'); }
    window.removeEventListener('beforeunload', salir); $('lgaX').onclick = cerrar; legRecargar(cod); };
}
async function legaHacer(cod, L, F, A) {
  const pide = async (a, d, ms) => { const r = await api(a, d, ms || 300000); if (!r || !r.ok) throw new Error((r && (r.mensaje || r.error)) || 'sin respuesta del sistema'); return r; };
  const e = ((RES && RES.filas) || []).find(x => x.cod === cod), d = (FICHAS[cod] && FICHAS[cod].datos) || {}, sd = v => v && !/^s\/d/i.test(v) ? v : 's/d', lugar = L.central ? '' : L.s, nom = L.central ? (e ? e.nombre : cod) : (tcEsCaps(L.s) ? '' : 'CAPS ') + L.s, titulo = 'Legajo técnico · ' + (L.central ? cod : nom);
  const V = F.filter(x => x.aplica), hay = new Set(A.map(a => a.n)), total = 2 + A.reduce((s, a) => s + 1 + a.archivos.length + a.planos.length, 0); let hecho = 0, pag = 0; const mal = [], paso = t => legaEstado(t, hecho++ / total);
  paso('Creando el documento…');
  const PL = A.some(a => a.planos.length) ? await legaPlanos(t => legaEstado(t)) || { mal: 'Desde la copia de respaldo no se pueden dibujar' } : null;
  try {
  const doc = await pide('p_docest_crear', { cod: cod, titulo: titulo, pie: titulo + ' · Versión 0 · ' + fechaTxt(legHoy()),
    datos: [nom + (L.central ? '' : ' · depende del ' + (e ? e.nombre : cod)), 'Dirección: ' + (L.central ? sd(d.DIRECCION) : 's/d') + ' · Localidad: ' + sd(d.LOCALIDAD), 'Director/a: ' + (L.central ? sd(d.DIRECTOR) : 's/d'), 'Servicio de Higiene y Seguridad Laboral · Armado el ' + fechaTxt(legHoy()) + ' · Versión 0', 'Estructura basada en la guía de la Provincia de Buenos Aires (enero de 2026)'],
    bloques: [{ t: 'h', x: 'Índice' }, { t: 'tabla', a: [28, 192, 66, 66, 62, 62], f: [['N.º', 'Punto', 'Fecha', 'Vence', 'Estado', 'Responsable']].concat(V.map((x, i) => { const p = LEG_P[x.p - 1], pri = !i || V[i - 1].p !== x.p; return [pri ? String(p.n) : '', (pri ? p.t + (x.t ? ' · ' + x.t : '') + (p.nac || p.tag ? '' : ' (guía de Bs. As.)') + (hay.has(p.n) ? ' · Anexo ' + p.n : '') : x.t), x.f ? fechaTxt(x.f) : 's/d', x.v ? fechaTxt(x.v) : '—', LEG_EST[x.e] || '—', legResp(x) + (x.resp ? ' · ' + x.resp : '')]; })) }] });
  const poner = B => pide('p_docest_anexar', { doc: doc.doc, bloques: B });
  for (const a of A) { paso('Anexo ' + a.n + ': ' + a.t.toLowerCase() + '…');
    await poner([{ t: 'anexo', x: 'Anexo ' + a.n + '. ' + a.t }, { t: 'p', x: 'Norma: ' + a.p.norma + '.' }].concat(a.filas.map(x => ({ t: 'p', x: [x.t, legDet(x) || 'Sin documento ni fecha', x.obs].filter(Boolean).join(' · ') })), a.bloques));
    for (const q of a.planos) { paso('Anexo ' + a.n + ': plano ' + q.t + '…');
      try { if (PL.mal) throw new Error(PL.mal); for (const h of await PL.hojas(q.id, 'Anexo ' + a.n, q.t)) { await poner([{ t: 'img', b: h }]); pag++; } } catch (er) { mal.push('Plano ' + q.t + (PL.mal ? ' (' + PL.mal.toLowerCase() + ')' : '')); await poner([{ t: 'link', x: 'Abrir el plano: ' + q.t, u: q.u }]); } }
    for (const f of a.archivos) { paso('Anexo ' + a.n + ': insertando ' + f.t + '…'); let puesto = 0;
      try { const r = await pide('p_docest_archivo', { url: f.u }); let lote = [{ t: 'h', x: f.t }], n = 0;
        for (const z of r.archivos) { if (!z.b) throw new Error(z.m);
          for await (const h of legaPaginas(z)) { lote.push({ t: 'img', b: h.b }); n++; pag++; if (h.i === h.n && h.total > h.n) { mal.push(f.t + ' (entraron ' + h.n + ' de ' + h.total + ' páginas)'); lote.push({ t: 'link', x: 'Documento completo', u: f.u }); }
            if (n === 3) { legaEstado('Anexo ' + a.n + ': ' + f.t + ', página ' + h.i + ' de ' + h.n + '…'); await poner(lote); puesto += n; lote = []; n = 0; } } }
        if (lote.length) await poner(lote);
      } catch (er) { mal.push(f.t); await poner([puesto ? { t: 'p', x: 'El archivo no entró completo.' } : { t: 'h', x: f.t }, { t: 'link', x: 'Abrir el archivo', u: f.u }]); } } }
  paso('Guardando…'); await pide('p_docest_cerrar', { cod: cod, doc: doc.doc, titulo: titulo, lugar: lugar, obs: hoyPl(A.length, 'anexo', 'anexos') });
  return { url: doc.url, pag: pag, mal: mal };
  } finally { if (PL && PL.cerrar) PL.cerrar(); }
}
(function () { const s = document.createElement('style'); s.id = 'lgaCss';
  s.textContent = '.lgaP{height:8px;border-radius:4px;background:#E4EAED;overflow:hidden}.lgaP i{display:block;height:100%;width:0;background:var(--az);transition:width .3s}.lgaL{display:flex;flex-direction:column}.lgaL label{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid #EEF2F4;cursor:pointer}.lgaL input{margin-top:3px;width:18px;height:18px}.lgaV{padding:0 0 8px 28px}.lgaV summary{cursor:pointer;color:var(--az);font-size:14px}.lgaV label{border:0!important;padding:4px 0!important}.lgaL small{display:block;color:var(--mu)}#ov .modal>p,#ov .modal>.aviso,.lgaP{margin-bottom:10px!important}';
  document.head.appendChild(s); })();
