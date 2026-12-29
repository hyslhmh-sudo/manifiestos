// Portal HyS · 7 · Protección contra incendios (Incendio.gs) · versión 0 (14/10/2026) · tablero con pestañas 08/11/2026 · 15.51 (09/12/2026): lista de un lugar con extintores, hidrantes y pulsadores por separado y ordenados por N.º · 15.52 (10/12/2026): cargas que no entraron
// Inventario de extintores de la red Trelew y del HSST, vencimientos (carga y prueba hidráulica) y control mensual con 3 fotos
// obligatorias (panorámica con el entorno, marbete y N.º de inventario). Alarma: 3 meses sin control.
// Se carga desde portal.html (<script src>). Para el portal de respaldo, herramientas/armar_respaldo.py lo junta en un solo archivo.
let INCT = null, INCD = {}, INCF = { sitio: '', ver: 'todos', q: '' }, INCNL = null;
// Hidrantes y pulsadores de alarma (24/11/2026, Incendio.gs › INC_EQ): mismo inventario, columna EQUIPO. Por ahora solo en el HMH.
const incEqDe = e => (e && e.EQUIPO) || 'Extintor';
const incEqCfg = (D, q) => ((D && D.listas && D.listas.equipos) || {})[q] || null;
const incEqNroP = (D, e) => { const C = incEqCfg(D, incEqDe(e)); return C && e.NRO_EXTINTOR ? C.letra + '-' + e.NRO_EXTINTOR : e.NRO_EXTINTOR; };
const incEqTxt = (D, e) => incEqDe(e) === 'Extintor' ? (e.NRO_EXTINTOR ? 'N.º ' + e.NRO_EXTINTOR : e.ID) : (incEqDe(e) === 'Hidrante' ? '🚒 Hidrante ' : '🔔 Pulsador ') + (incEqNroP(D, e) || e.ID);
const incLink = (u, t) => u ? '<a class="link" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + ' ↗</a>' : '';
const incPend = e => /^pendiente/i.test(e.VERIFICACION || '');
const incNom = c => { const f = (RES && RES.filas || []).find(x => x.cod === c); return f ? f.nombre : c; };
function incNoInstalado(hash, r) {
  return marco(hash, '<div class="cab"><div><span class="mu peq">7 · Protección contra incendios</span><h1>Protección contra incendios</h1></div></div><div class="aviso ' + (r && r.instalado === false ? '' : 'error') + '">' + esc((r && (r.mensaje || r.error)) || 'No se pudo leer el módulo.') + '</div>' +
    (r && r.instalado === false ? '<section class="card"><h2>Cómo se instala</h2><ol class="peq"><li>En el editor de Apps Script del «Sistema HyS», elegí la función <b>construirModuloIncendio</b> y tocá «Ejecutar» (una sola vez).</li><li>Después elegí <b>importarExtintoresIncendio</b> y tocá «Ejecutar»: trae los extintores de la planilla «Inventario de Extintores».</li><li>Volvé acá y tocá «Actualizar».</li></ol></section>' : ''));
}

// ------------------------------------------------------------------ Notas internas por extintores vencidos (IncendioNotas.gs, 07/11/2026)
// Una nota por lugar (CAPS, hospital, dispositivo, ambulancias; en Sede ex ADOS, por dependencia) a la Dirección Asociada Administrativa,
// con la tabla de los extintores con la carga o la prueba hidráulica vencida. Queda como borrador (s/n) en DOCUMENTOS › REGISTRO.
async function incNotasPintar(idCaja, cod, sitio, fresco) {
  const caja = $(idCaja); if (!caja) return;
  if (!INCNL || fresco) { try { INCNL = await api('p_inc_notas', {}, 120000); } catch (e) { caja.innerHTML = ''; return; } }
  if (!$(idCaja)) return;
  if (!INCNL.ok) { caja.innerHTML = '<span class="mu peq">' + esc(INCNL.mensaje || 'No se pudieron leer los extintores vencidos.') + '</span>'; return; }
  const G = INCNL.grupos.filter(g => (!cod || [].concat(cod).indexOf(g.cod) >= 0) && (!sitio || g.sitio === sitio));
  if (!G.length) { caja.innerHTML = typeof cod === 'string' ? '' : '<h2>Notas por extintores vencidos</h2><div class="mu peq">No hay extintores con la carga ni la prueba hidráulica vencida.</div>'; return; }
  const pend = G.filter(g => g.sinNota).length;
  caja.innerHTML = '<h2>📄 Notas por extintores vencidos</h2><span class="mu peq">Una nota interna por lugar a la Dirección Asociada Administrativa, con la tabla de los vencidos (inventario, tipo, agente, peso y vencimiento). Queda como borrador, sin número.' + (pend ? ' <b>' + pend + (pend > 1 ? ' lugares' : ' lugar') + ' sin nota.</b>' : '') + '</span>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><label class="f">N.º de nota (opcional)<input class="c" id="' + idCaja + 'Nro" placeholder="vacío = s/n" style="max-width:140px"></label>' +
    '<label class="f">Notas anteriores (opcional)<input class="c" id="' + idCaja + 'Ant" placeholder="ej.: 150/2025, 98/2026" style="max-width:200px"></label></div>' +
    '<span class="mu peq">Las notas internas anteriores sobre extintores que tienen número en el registro se agregan solas a «Antecedentes».</span>' +
    G.map((g, i) => '<div class="at" style="align-items:flex-start"><span class="tag ' + (g.sinNota ? 'er' : 'ok') + '">' + (g.sinNota ? 'Sin nota' : 'Con nota') + '</span><span style="flex:1"><a class="link" href="#incest/' + encodeURIComponent(g.cod) + '/' + encodeURIComponent(g.sitio) + '" title="Abrir los extintores de este lugar para releer o confirmar los datos"><b>' + esc(g.lugar) + '</b> ↗</a>' + (typeof cod === 'string' ? '' : ' <span class="mu peq">· ' + esc(g.cod) + '</span>') + '<small>' +
      g.ext.length + (g.ext.length > 1 ? ' extintores vencidos' : ' extintor vencido') + (g.sinNota && g.sinNota < g.ext.length ? ' · ' + g.sinNota + ' todavía sin nota' : '') +
      g.notas.map(n => ' · <a class="link" href="' + esc(n.url) + '" target="_blank" rel="noopener">Nota ' + esc(n.nro) + (n.fecha ? ' del ' + fechaTxt(n.fecha) : '') + ' ↗</a>').join('') + '</small><span id="' + idCaja + 'R' + i + '" class="peq"></span></span>' +
      '<span style="display:flex;flex-direction:column;gap:4px"><button class="btn ' + (g.sinNota ? 'pri' : 'sec') + '" data-incn="' + i + '" style="white-space:nowrap">📄 ' + (g.sinNota ? 'Nota: recarga' : 'Otra nota: recarga') + '</button>' +
      '<button class="btn sec" data-incc="' + i + '" style="white-space:nowrap">➕ Recarga + adquisición</button></span></div>').join('');
  // Genera la nota: solo recarga, o recarga + adquisición de extintores (por tipo) y chapas baliza
  const generar = async (i, b, compra) => { const g = G[i], todos = !g.sinNota;
    if (todos && !confirm('Ya hay una nota con estos extintores. ¿Generar otra nota igual?')) return 'cancelado';
    const txt0 = b.textContent; b.disabled = true; b.textContent = 'Armando la nota…';
    try { const r = await api('p_inc_nota', { cod: g.cod, lugar: g.lugar, todos: todos, nro: ($(idCaja + 'Nro') || {}).value || '', antecedentes: ($(idCaja + 'Ant') || {}).value || '', compra: compra || null }, 180000); if (!r.ok) throw new Error(r.mensaje || 'No se pudo generar la nota.');
      $(idCaja + 'R' + i).innerHTML = '<br>✅ Borrador listo: <a class="link" href="' + esc(r.url) + '" target="_blank" rel="noopener">abrir la nota ↗</a>'; b.textContent = 'Nota generada'; INCNL = null; return ''; }
    catch (e) { b.disabled = false; b.textContent = txt0; toast(e.message || 'No se pudo generar la nota.'); return e.message || 'No se pudo generar la nota.'; } };
  caja.querySelectorAll('[data-incn]').forEach(b => b.onclick = ev => { ev.stopPropagation(); generar(+b.dataset.incn, b, null); });
  const AG = ['PQS', 'CO2', 'HCFC 123', 'HCFC-236fa', 'Agua', 'AFFF (espuma)', 'Acetato de potasio', 'Encapsulador (baterías de litio)'], CL = ['ABC', 'BC', 'A', 'K', 'D'];
  caja.querySelectorAll('[data-incc]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const i = +b.dataset.incc, g = G[i];
    const campos = []; [1, 2, 3].forEach(n => campos.push(['C' + n, 'Extintores ' + n + ': cantidad'], ['A' + n, 'Agente', AG], ['T' + n, 'Clase', CL], ['K' + n, 'Kg']));
    campos.push(['CH', 'Chapas baliza de reposición (aparte de las de los extintores nuevos)']);
    const e0 = g.ext[0] || {}, val = { C1: '1', A1: AG.indexOf(e0.agente) >= 0 ? e0.agente : '', T1: CL.indexOf(e0.tipo) >= 0 ? e0.tipo : '', K1: e0.kg && e0.kg !== 's/d' ? e0.kg : '', CH: '' };
    modal('Recarga + adquisición · ' + g.lugar, campos, val, async out => {
      const compra = { extintores: [1, 2, 3].map(n => ({ cant: out['C' + n], agente: out['A' + n], clase: out['T' + n], kg: out['K' + n] })).filter(x => parseInt(x.cant, 10) > 0), chapas: out.CH };
      if (!compra.extintores.length && !(parseInt(compra.chapas, 10) > 0)) return 'Poné al menos un extintor o una chapa baliza para comprar.';
      if (compra.extintores.some(x => !x.agente || !x.kg)) return 'En cada extintor a comprar poné el agente y los kg.';
      const r = await generar(i, b, compra); return r === 'cancelado' ? '' : r; },
      '<p class="mu peq" style="margin:0">La nota pide la recarga de los ' + g.ext.length + ' vencidos y, además, la adquisición de lo que pongas acá (hasta 3 tipos de extintor). Por cada extintor nuevo se piden solos su chapa baliza y su soporte; abajo, las chapas baliza de reposición (rotas o faltantes). También pide los equipos de reserva mientras dura la recarga (IRAM 3517-2, 3.4.3). Ej.: 1 · HCFC 123 · ABC · 5.</p>'); });
}

// 10/12/2026 (pedido de Belén: «que cuando no permita cargar un extintor muestre por qué»): intentos de agregar o corregir un equipo que el
// sistema rechazó desde «Mi establecimiento» o la app MIP (Incendio.gs › RECHAZOS_INC): quién, cuándo, qué escribió, por qué no entró y con
// qué equipo chocó. Se marcan «✓ Visto». También avisan en «Requiere atención».
// 24/12/2026 (Belén no entendía la tabla): una frase con qué pasó y otra con qué hacer. Los intentos repetidos sobre los mismos equipos van juntos.
function incRchGrupos(R) {
  const G = {};
  R.forEach(r => { const id = (/[A-Z]{3}-[A-Z]+-\d+/.exec(r.ACCION || '') || [''])[0], ch = String(r.CHOCA_CON || '').split(' · '), k = ch[0] ? [id || r.QUIEN + r.NRO + '/' + r.INVENTARIO, ch[0]].sort().join('|') : r.ID; (G[k] = G[k] || []).push(r); });
  return Object.values(G);
}
// Una sola numeración por edificio, la pone HyS (Belén, 29/12/2026): desde qué N.º hay libres
function incProximoLibre(D, r) {
  const n = icUso(D).filter(e => e.SITIO === r.SITIO && incEqDe(e) === (r.EQUIPO || 'Extintor')).map(e => Number(e.NRO_EXTINTOR) || 0); return n.length ? Math.max(...n) + 1 : 0;
}
// El equipo que no había entrado ya está cargado (mismo inventario y edificio, aunque con otro número): no queda nada por hacer
const incRchCargado = (D, r) => /^Alta/.test(r.ACCION || '') && /\d/.test(r.INVENTARIO || '') && icUso(D).some(e => e.SITIO === r.SITIO && e.NRO_INVENTARIO === r.INVENTARIO);
function incRchTexto(l, D) {
  const r = l[0], q = String(r.EQUIPO || 'Extintor').toLowerCase(), alta = !/^Correcci/.test(r.ACCION || ''), quien = r.QUIEN || 'Alguien', ch = String(r.CHOCA_CON || '').split(' · ').slice(1);
  const otro = ch.length ? (/^puesto/.test(ch[0]) ? 'el del ' : 'el ') + ch[0] + (ch.length > 1 ? ' (' + ch.slice(1).join(', ') + ')' : '') : 'otro equipo';
  const este = 'el ' + q + (r.NRO ? (q === 'extintor' ? ' del puesto ' : ' N.º ') + r.NRO : '') + (r.SECTOR ? ' (' + [r.PLANTA, r.SECTOR, r.UBICACION].filter(Boolean).join(', ') + ')' : r.SITIO ? ' (' + r.SITIO + ')' : '');
  const que = quien + ' quiso ' + (alta ? 'agregar ' : 'corregir ') + este + (r.CODIGO === 'inventario' && r.INVENTARIO ? ' con el inventario ' + r.INVENTARIO : '') + '. ';
  if (!ch.length) return { que: que + 'No entró: ' + String(r.MOTIVO || 's/d').replace(/^No se (guardó|agregó): /, ''), hacer: 'Avisale a ' + quien + ' que lo cargue de nuevo.' };
  const libre = alta && r.CODIGO === 'puesto' && D ? incProximoLibre(D, r) : 0;
  if (libre) return { que: que + 'No entró porque ese número ya lo tiene ' + otro + '. En cada edificio los números no se repiten, aunque sean de servicios distintos.', hacer: 'Si es otro equipo, lleva un número libre de ' + r.SITIO + ' (del ' + libre + ' en adelante) y hay que cambiarle el cartel. ' + quien + ' lo corrige en ' + (r.ORIGEN === 'App MIP' ? 'la app MIP › «No se pudo enviar» › «Corregir», sin cargar todo de nuevo.' : '«Mi establecimiento» y lo guarda otra vez.') };
  return { que: que + 'No entró porque ese número ya lo tiene ' + otro + '.', hacer: 'Hay que mirar ' + (r.CODIGO === 'inventario' ? 'la chapita' : 'el cartel') + ' de los dos. Si están cambiados de lugar, ' + quien + ' lo corrige en «Mi establecimiento» › «Corregir o mover un equipo» › «Se intercambió de lugar con otro equipo». Si fue un error de número, no hay que hacer nada: tocá «Listo».' };
}
function incRchCard(D) {
  const R = (D.rechazos || []).filter(r => !incRchCargado(D, r)); if (!R.length) return '';
  const f = t => String(t || '').slice(8, 10) + '/' + String(t || '').slice(5, 7), G = incRchGrupos(R);
  return '<section class="card" style="border-left:5px solid var(--er)"><h2 style="margin:0">' + (G.length > 1 ? G.length + ' cargas no entraron' : 'Una carga no entró') + '</h2>' +
    G.map(l => { const t = incRchTexto(l, D); return '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start;border-top:1px solid var(--ln);margin-top:10px;padding-top:10px"><div style="flex:1;min-width:240px"><b>' + esc(t.que) + '</b><div style="margin-top:4px">' + esc(t.hacer) + '</div>' +
      '<div class="mu peq" style="margin-top:4px">' + f(l[0].FECHA) + (l.length > 1 ? ' · ' + l.length + ' intentos' : '') + ' · ' + esc(l[0].ORIGEN || '') + '</div></div><button class="btn sec" data-rchvisto="' + esc(l.map(r => r.ID).join(',')) + '">Listo</button></div>'; }).join('') +
    '<p class="mu peq" style="margin:10px 0 0">El aviso se va solo cuando el dato queda cargado.</p></section>';
}
function incRecargar(D, msg) { if (msg) toast(msg); INCT = null; TB = null; INCNL = null; delete INCD[D.cod]; incEst(encodeURIComponent(D.cod), true); }

// ---------- Alta o corrección de un extintor. En el alta todo es obligatorio, también las 3 fotos (pedido de Belén 14/10/2026).
// Pisos reales de cada edificio (Belén, 29/12/2026): la lista «Planta» sigue al lugar elegido; en los CAPS queda «Única» sola
function incPlantasModal(D) {
  const s = document.querySelector('#ov [data-k="SITIO"]'), p = document.querySelector('#ov [data-k="PLANTA"]'), m = D.listas.plantasSitio; if (!s || !p || !m) return;
  const inicial = p.value, poner = () => { const ops = (m[s.value] || D.listas.plantas).slice(), v = p.value; if (inicial && ops.indexOf(inicial) < 0) ops.push(inicial);
    p.innerHTML = '<option value=""></option>' + ops.map(o => '<option>' + esc(o) + '</option>').join(''); p.value = ops.indexOf(v) >= 0 && v ? v : ops.length === 1 ? ops[0] : ''; };
  poner(); s.addEventListener('change', poner);
}
function incExtForm(D, e) {
  const L = D.listas, iso = v => /^\d{4}-\d{2}-\d{2}/.test(v || '') ? v.slice(0, 10) : '', fotos = {};
  const v = Object.assign({ ESTABLECIMIENTO: D.cod, SITIO: INCF.sitio || (D.sitios[0] || {}).SITIO, ESTADO: 'Operativo', PRUEBA_HIDRAULICA_VENCE: '' }, e || {});
  v.VTO_CARGA = iso(v.VTO_CARGA); const phTxt = /^s\/d/i.test(v.PRUEBA_HIDRAULICA_VENCE || ''); v.PRUEBA_HIDRAULICA_VENCE = iso(v.PRUEBA_HIDRAULICA_VENCE);
  modal(e ? 'Extintor ' + (e.NRO_EXTINTOR ? 'N.º ' + e.NRO_EXTINTOR : e.ID) : 'Agregar extintor', [['SITIO', 'Lugar', D.sitios.map(s => s.SITIO)], ['NRO_EXTINTOR', 'Nombre o N.º del extintor'], ['NRO_CHAPA', 'N.º de chapa'], ['PLANTA', 'Planta', L.plantas],
    ['SECTOR', 'Sector o servicio'], ['UBICACION', 'Ubicación (detalle)'], ['TIPO', 'Tipo', L.tipos], ['AGENTE', 'Agente extintor', L.agentes], ['CAPACIDAD_KG', 'Capacidad (kg)'], ['NRO_INVENTARIO', 'N.º de inventario'],
    ['VTO_CARGA', 'Vencimiento de la carga', 'date'], ['PRUEBA_HIDRAULICA_VENCE', 'Vencimiento de la prueba hidráulica', 'date'], ['ESTADO', 'Estado', L.estados], ['OBSERVACIONES', 'Observaciones', null, 1]], v,
    async out => {
      if (!out.SITIO) return 'Elegí el lugar.'; if (!out.TIPO) return 'Elegí el tipo de extintor.';
      if (!out.VTO_CARGA) out.VTO_CARGA = 's/d';   // sin fecha (29/12/2026): igual que en la app MIP y «Mi establecimiento»
      if (!e) { const faltan = (L.requeridos || []).filter(r => !String(out[r[0]] || '').trim()).map(r => r[1]); if (faltan.length) return 'Falta completar: ' + faltan.join(', ') + '.';
        const sinF = L.fotos.filter(f => !fotos[f[0]] && !(f[0] === 'FOTO_MARBETE' && out.VTO_CARGA === 's/d') && !(f[0] === 'FOTO_INVENTARIO' && /^s\/?d/i.test(out.NRO_INVENTARIO))).map(f => f[1]); if (sinF.length) return 'Faltan las fotos: ' + sinF.join(', ') + '.'; }
      if (!out.PRUEBA_HIDRAULICA_VENCE) out.PRUEBA_HIDRAULICA_VENCE = 's/d (revisar)';
      const r = await api('p_inc_ext_guardar', Object.assign({ ID: e ? e.ID : '', ESTABLECIMIENTO: D.cod, fotos: fotos }, out), 180000); if (!r.ok) return r.mensaje || 'No se pudo guardar.';
      incRecargar(D, (e ? 'Extintor actualizado.' : 'Extintor agregado (' + r.id + ').') + (r.aviso ? ' Correo: ' + r.aviso : '')); return '';
    }, (e && e.CAMBIOS ? '<div class="card" style="margin:12px 0;padding:10px 14px"><b>Cambios anteriores</b><div class="mu peq" style="white-space:pre-line;max-height:140px;overflow:auto">' + esc(e.CAMBIOS) + '</div></div>' : '') +
      (e && incPend(e) ? '<p class="mu peq" style="margin:0 0 8px">Está pendiente de verificar: al guardar desde acá queda verificado.</p>' : '') +
      incFotosHtml(L, e ? 'Fotos (opcional: solo para reemplazar las que tiene)' : 'Fotos') +
      '<p class="mu peq" style="margin:0">' + (e ? '' : 'Para agregar un extintor completá los datos. Si no tiene N.º de inventario, escribí «s/d»; si no tiene fecha de vencimiento, dejala vacía. Lo que no tiene no lleva foto. ') +
      (phTxt || !e ? 'Prueba hidráulica: si no la sabés, dejala vacía y queda «s/d (revisar)».' : '') + '</p>');
  incFotosOnchange(fotos); incPlantasModal(D);
}
// Entradas de las 3 fotos (panorámica con el entorno, marbete y N.º de inventario), para el alta y para el control
function incFotosHtml(L, titulo) {
  return '<div class="card" style="margin:12px 0;padding:12px 14px;background:var(--pa1)"><b>' + esc(titulo) + '</b><div class="campos" style="margin-top:8px">' +
    L.fotos.map(f => '<label class="f">' + esc(f[1]) + '<input class="c" type="file" accept="image/*" capture="environment" data-incfoto="' + f[0] + '"><span class="mu peq" id="if_' + f[0] + '">' + esc(f[2]) + '</span></label>').join('') + '</div></div>';
}
function incFotosOnchange(fotos) {
  document.querySelectorAll('#ov [data-incfoto]').forEach(inp => inp.onchange = async () => { const f = inp.files[0], k = inp.dataset.incfoto, msg = $('if_' + k); if (!f) return;
    try { if (!/^image\//.test(f.type)) throw new Error('Tiene que ser una foto.'); fotos[k] = await achicar(f); msg.textContent = 'Lista: ' + f.name; msg.style.color = 'var(--ok)'; } catch (x) { delete fotos[k]; msg.textContent = x.message || 'No se pudo leer la foto.'; msg.style.color = 'var(--er)'; } });
}

// ---------- Control mensual: en los extintores, fotos opcionales; en hidrantes y pulsadores, una si algo está mal (29/12/2026, pedido de Belén)
const incHayMal = (chequeos, out) => chequeos.some(c => out[c[0]] === 'No') || Array.from(document.querySelectorAll('#ov [data-incprob]:checked')).some(x => !/^(Carga vencida|Sin tarjeta \(marbete\) o ilegible)$/.test(x.value)) || (!!out.ESTADO && !/^(Operativo|Recargar)$/.test(out.ESTADO));
function incControlForm(D, e) {
  const L = D.listas, fotos = {}, hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const campos = [['FECHA', 'Fecha del control', 'date']].concat(L.chequeos.map(c => [c[0], c[1], ['Sí', 'No']]), [['ESTADO', 'Estado del extintor (si cambió)', L.estados], ['VTO_CARGA', 'Vencimiento de la carga (tarjeta) · vacío si no tiene o no se lee', 'date'], ['PRUEBA_HIDRAULICA_VENCE', 'Vencimiento de la prueba hidráulica (si figura)', 'date'], ['OBSERVACIONES', 'Observaciones', null, 1]]);
  const extra = (L.problemas ? '<div class="card" style="margin:12px 0;padding:12px 14px"><b>¿Tiene algún problema?</b> <span class="mu peq">Marcá todos los que correspondan; si no tiene ninguno, no marques nada.' + (e.ESTABLECIMIENTO === 'HMH' ? ' En el HMH, si hay un problema o alguna verificación da «No», se avisa por correo a SOMI y a Mantenimiento.' : '') + '</span><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:4px 12px;margin-top:8px">' +
    L.problemas.map(p => '<label class="peq" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-incprob value="' + esc(p) + '">' + esc(p) + '</label>').join('') + '</div></div>' : '') + incFotosHtml(L, 'Fotos (opcional: si tiene una falla o cambió la tarjeta)') +
    '<p class="mu peq" style="margin:0">Si no sacás ninguna, quedan las que ya están guardadas. ' + esc([e.ID, e.SITIO, e.SECTOR, e.UBICACION].filter(Boolean).join(' · ')) + ' · carga ' + (e.VTO_CARGA ? 'hasta ' + fechaTxt(e.VTO_CARGA) : 'sin dato') + '. Revisá los vencimientos contra la tarjeta y corregilos si no coinciden. Si alguna verificación da «No» o la carga está vencida, el control queda «Con observaciones» (y en el HMH se avisa por correo).</p>';
  modal('Control · ' + (e.NRO_EXTINTOR ? 'extintor N.º ' + e.NRO_EXTINTOR : e.ID), campos, { FECHA: hoy, VTO_CARGA: /^\d{4}-/.test(e.VTO_CARGA || '') ? e.VTO_CARGA.slice(0, 10) : '', PRUEBA_HIDRAULICA_VENCE: /^\d{4}-/.test(e.PRUEBA_HIDRAULICA_VENCE || '') ? e.PRUEBA_HIDRAULICA_VENCE.slice(0, 10) : '' }, async out => {
    if (!out.VTO_CARGA) out.VTO_CARGA = 's/d';   // sin tarjeta o sin fecha: se controla igual (29/12/2026)
    const faltan = L.chequeos.filter(c => !out[c[0]]).map(c => c[1]); if (faltan.length) return 'Falta responder: ' + faltan.join(', ') + '.';
    const datos = Object.assign({ ID_EXTINTOR: e.ID, fotos: fotos, PROBLEMAS: Array.from(document.querySelectorAll('#ov [data-incprob]:checked')).map(x => x.value) }, out); if (!datos.ESTADO) delete datos.ESTADO; if (!datos.PRUEBA_HIDRAULICA_VENCE) delete datos.PRUEBA_HIDRAULICA_VENCE;
    const r = await api('p_inc_control', datos, 180000); if (!r.ok) return r.mensaje || 'No se pudo guardar.';
    incRecargar(D, 'Control guardado: ' + r.resultado + '.' + (r.aviso ? ' Correo: ' + r.aviso : '')); return '';
  }, extra);
  incFotosOnchange(fotos);
}

// ---------- Hidrantes y pulsadores de alarma (24/11/2026): alta, corrección y control. Hasta 5 fotos por campo; en el alta, al menos una.
function incEqFotosHtml(titulo) {
  return '<div class="card" style="margin:12px 0;padding:12px 14px;background:var(--pa1)"><b>' + esc(titulo) + '</b><div class="campos" style="margin-top:8px"><label class="f">Fotos del equipo (hasta 5)<input class="c" type="file" accept="image/*" multiple data-inceqfoto><span class="mu peq" id="if_EQ">El equipo y su entorno: que se vea dónde está, el cartel y el acceso.</span></label></div></div>';
}
function incEqFotosOnchange(fotos) {
  const inp = document.querySelector('#ov [data-inceqfoto]'); if (!inp) return;
  inp.onchange = async () => { const msg = $('if_EQ'), L = Array.from(inp.files || []).slice(0, 5); fotos.FOTO_PANORAMICA = [];
    try { for (const f of L) { if (!/^image\//.test(f.type)) throw new Error('Tienen que ser fotos.'); fotos.FOTO_PANORAMICA.push(await achicar(f)); }
      if (!L.length) delete fotos.FOTO_PANORAMICA; msg.textContent = L.length ? L.length + ' foto(s) lista(s)' + ((inp.files || []).length > 5 ? ' (se toman las primeras 5)' : '') : 'Sin fotos'; msg.style.color = 'var(--ok)'; }
    catch (x) { delete fotos.FOTO_PANORAMICA; msg.textContent = x.message || 'No se pudo leer la foto.'; msg.style.color = 'var(--er)'; } };
}
function incEqForm(D, e, q) {
  const C = incEqCfg(D, q) || { tipos: [], equipamiento: [], nombre: q, letra: '' }, R = (D.listas.equipos && D.listas.equipos.respuestas) || ['Sí', 'No', 'No sé'], fotos = {};
  const v = Object.assign({ SITIO: INCF.sitio || (D.sitios[0] || {}).SITIO, ESTADO: 'Operativo', TIPO: C.tipos.length === 1 ? C.tipos[0] : '' }, e || {});
  const campos = [['SITIO', 'Lugar', D.sitios.map(s => s.SITIO)], ['NRO_EXTINTOR', 'N.º del cartel (solo el número; se muestra ' + C.letra + '-1, ' + C.letra + '-2…)'], ['PLANTA', 'Planta', D.listas.plantas], ['SECTOR', 'Sector o servicio'], ['UBICACION', 'Ubicación (detalle)'], ['TIPO', 'Tipo', C.tipos]]
    .concat(e ? [['ESTADO', 'Estado', ['Operativo', 'Fuera de servicio', 'Baja']]] : C.equipamiento.map(x => [x[0], x[1], R])).concat([['OBSERVACIONES', 'Observaciones', null, 1]]);
  modal(e ? C.nombre + ' ' + (incEqNroP(D, e) || e.ID) : 'Agregar ' + C.nombre.toLowerCase(), campos, v, async out => {
    if (!out.SITIO) return 'Elegí el lugar.'; if (!/^\d{1,3}$/.test(String(out.NRO_EXTINTOR || '').trim())) return 'El N.º del cartel lleva solo números (hasta 3).';
    const faltan = [['PLANTA', 'la planta'], ['SECTOR', 'el sector'], ['UBICACION', 'la ubicación'], ['TIPO', 'el tipo']].concat(e ? [] : C.equipamiento.map(x => [x[0], '«' + x[1].toLowerCase() + '»'])).filter(r => !String(out[r[0]] || '').trim()).map(r => r[1]);
    if (faltan.length) return 'Falta completar: ' + faltan.join(', ') + '.';
    if (!e && !(fotos.FOTO_PANORAMICA || []).length) return 'Falta al menos una foto del ' + C.nombre.toLowerCase() + '.';
    const r = await api('p_inc_ext_guardar', Object.assign({ ID: e ? e.ID : '', ESTABLECIMIENTO: D.cod, EQUIPO: q, fotos: fotos }, out), 180000); if (!r.ok) return r.mensaje || 'No se pudo guardar.';
    incRecargar(D, e ? C.nombre + ' actualizado.' : C.nombre + ' agregado: ' + (r.nro || '') + ' (' + r.id + ').'); return '';
  }, (e && e.CAMBIOS ? '<div class="card" style="margin:12px 0;padding:10px 14px"><b>Cambios anteriores</b><div class="mu peq" style="white-space:pre-line;max-height:140px;overflow:auto">' + esc(e.CAMBIOS) + '</div></div>' : '') +
    (e && incPend(e) ? '<p class="mu peq" style="margin:0 0 8px">Está pendiente de verificar: al guardar desde acá queda verificado.</p>' : '') +
    incEqFotosHtml(e ? 'Fotos (opcional: solo para reemplazar las que tiene)' : 'Fotos: al menos una') +
    '<p class="mu peq" style="margin:0">Agente, kilos, inventario, carga y prueba hidráulica: no corresponden. Cada tipo numera su cartel desde 1 en cada edificio. Versión 0.</p>');
  incEqFotosOnchange(fotos); incPlantasModal(D);
}
function incEqControlForm(D, e) {
  const C = incEqCfg(D, incEqDe(e)) || { chequeos: [], problemas: [], nombre: incEqDe(e) }, fotos = {}, hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const campos = [['FECHA', 'Fecha del control', 'date']].concat(C.chequeos.map(c => [c[0], c[1], ['Sí', 'No']]), [['ESTADO', 'Estado (si cambió)', ['Operativo', 'Fuera de servicio']], ['OBSERVACIONES', 'Observaciones', null, 1]]);
  const extra = '<div class="card" style="margin:12px 0;padding:12px 14px"><b>¿Tiene algún problema?</b> <span class="mu peq">Marcá todos los que correspondan; si no tiene ninguno, no marques nada.</span><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:4px 12px;margin-top:8px">' +
    C.problemas.map(p => '<label class="peq" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-incprob value="' + esc(p) + '">' + esc(p) + '</label>').join('') + '</div></div>' + incEqFotosHtml('Fotos: solo si algo está mal (al menos una)') +
    '<p class="mu peq" style="margin:0">Si está todo bien, dejalas vacías: quedan las que ya están guardadas. ' + esc([e.ID, e.SITIO, e.SECTOR, e.UBICACION].filter(Boolean).join(' · ')) + '. Si alguna verificación da «No» o marcás un problema, el control queda «Con observaciones».</p>';
  modal('Control · ' + C.nombre.toLowerCase() + ' ' + (incEqNroP(D, e) || e.ID), campos, { FECHA: hoy }, async out => {
    const faltan = C.chequeos.filter(c => !out[c[0]]).map(c => c[1]); if (faltan.length) return 'Falta responder: ' + faltan.join(', ') + '.';
    if (incHayMal(C.chequeos, out) && !(fotos.FOTO_PANORAMICA || []).length) return 'Hay algo mal en este equipo: falta al menos una foto.';
    const datos = Object.assign({ ID_EXTINTOR: e.ID, fotos: fotos, PROBLEMAS: Array.from(document.querySelectorAll('#ov [data-incprob]:checked')).map(x => x.value) }, out); if (!datos.ESTADO) delete datos.ESTADO;
    const r = await api('p_inc_control', datos, 180000); if (!r.ok) return r.mensaje || 'No se pudo guardar.';
    incRecargar(D, 'Control guardado: ' + r.resultado + '.'); return '';
  }, extra);
  incEqFotosOnchange(fotos);
}

// ------------------------------------------------------------------ Novedades y recorridas de seguridad (IncendioServicios.gs)
// Lo que informa Seguridad (MAREM) y el resto: recorridas con puntos en «No» (con foto) y novedades. HyS las ve y las marca resueltas.
let INCNP = null;
async function incNovPortal(fresco) {
  if (!INCNP || fresco) { cargando('#incnov', 'Leyendo las novedades…'); try { INCNP = await api('p_inc_novedades', {}, 120000); } catch (e) { return; } }
  if (!INCNP.ok) { const r = INCNP; INCNP = null; return incNoInstalado('#incnov', r); }
  const fila = (n, ab) => '<tr><td style="white-space:nowrap">' + fechaTxt(n.FECHA) + (n.HORA ? '<div class="mu peq">' + esc(n.HORA) + '</div>' : '') + '</td><td><b>' + esc(n.TIPO) + '</b><div class="mu peq">' + esc(n.ORIGEN || '') + (n.ID_EXTINTOR ? ' · ' + esc(n.ID_EXTINTOR) : '') + '</div></td>' +
    '<td>' + esc(n.ESTABLECIMIENTO) + ' · ' + esc(n.SECTOR) + '</td><td class="peq" style="max-width:280px">' + esc(n.DETALLE || '') + (n.FOTO ? '<div>' + incLink(n.FOTO, 'Foto') + '</div>' : '') + '</td><td class="peq">' + esc(n.QUIEN || '') + '</td>' +
    '<td>' + (ab ? '<button class="btn pri" data-nres="' + esc(n.ID) + '">Resuelta</button>' : '<span class="chip ok">Resuelta</span><div class="mu peq">' + fechaTxt(n.RESUELTO) + (n.RESOLUCION ? ' · ' + esc(n.RESOLUCION) : '') + (n.RESUELTO_POR ? ' · ' + esc(n.RESUELTO_POR) : '') + '</div>') + '</td></tr>';
  const tabla = (L, ab) => '<div style="overflow-x:auto"><table><thead><tr><th>Fecha</th><th>Qué</th><th>Dónde</th><th>Detalle</th><th>Quién</th><th></th></tr></thead><tbody>' + L.map(n => fila(n, ab)).join('') + '</tbody></table></div>';
  marco('#incnov', '<div class="cab"><div><span class="mu peq"><a class="link" href="#inc">7 · Protección contra incendios</a></span><h1>Novedades y recorridas</h1><span class="mu peq">Recorridas de seguridad y novedades (principio de incendio, alarma, uso de un extintor, salidas obstruidas…). Se avisan por correo solo a Higiene y Seguridad.</span></div>' +
    '<div class="filtros">' + incLink(INCNP.libro, 'Planilla del módulo') + '<button class="btn sec" id="inAct">Actualizar</button></div></div>' +
    '<section class="card tabla"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Abiertas (' + INCNP.abiertas.length + ')</h2></div>' + (INCNP.abiertas.length ? tabla(INCNP.abiertas, true) : '<p class="mu" style="padding:14px 18px">No hay novedades abiertas.</p>') + '</section>' +
    (INCNP.recorridas.length ? '<section class="card tabla"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Últimas recorridas</h2></div><div style="overflow-x:auto"><table><thead><tr><th>Fecha</th><th>Sector</th><th>Resultado</th><th>Puntos en «No»</th><th>Quién</th></tr></thead><tbody>' +
      INCNP.recorridas.map(r => '<tr><td>' + fechaTxt(r.FECHA) + ' ' + esc(r.HORA || '') + '</td><td>' + esc(r.ESTABLECIMIENTO) + ' · ' + esc(r.SECTOR) + '</td><td><span class="chip ' + (/sin/i.test(r.RESULTADO) ? 'ok' : 'wa') + '">' + esc(r.RESULTADO) + '</span></td><td class="peq">' + esc(r.PUNTOS_NO || '—') + '</td><td class="peq">' + esc(r.QUIEN || '') + '</td></tr>').join('') + '</tbody></table></div></section>' : '') +
    (INCNP.resueltas.length ? '<section class="card tabla"><div style="padding:14px 18px;border-bottom:1px solid var(--ln)"><h2>Resueltas</h2></div>' + tabla(INCNP.resueltas, false) + '</section>' : ''));
  $('inAct').onclick = () => incNovPortal(true);
  document.querySelectorAll('[data-nres]').forEach(b => b.onclick = () => { const n = INCNP.abiertas.find(x => x.ID === b.dataset.nres);
    modal('Novedad resuelta · ' + n.TIPO, [['RESOLUCION', 'Qué se hizo (opcional)', null, 1]], {}, async out => { const r = await api('p_inc_nov_resolver', { ID: n.ID, RESOLUCION: out.RESOLUCION || '' }, 120000); if (!r.ok) return r.mensaje || 'No se pudo guardar.';
      INCNP = null; INCT = null; TB = null; toast('Novedad marcada como resuelta.'); incNovPortal(true); return ''; }, '<p class="mu peq" style="margin:0">' + esc(n.SECTOR + ' · ' + (n.DETALLE || '')) + '</p>'); });
}
