// Portal HyS · 5 · Radiaciones › Entrega y devolución de dosímetros (RadEntrega.gs) · versión 0 (26/12/2026)
// Lo mismo que Melani y Macarena cargan en «Mi establecimiento», con las mismas marcas: Higiene y Seguridad lo ve y también puede cargar.
let RENT = null;
const rentServ = () => { const o = {}; RENT.personas.forEach(p => (o[p.servicio] = o[p.servicio] || []).push(p)); return o; };
async function radEntrega(arg, op) {
  op = op || {}; const serv = decodeURIComponent(arg || '');
  if (!RENT || op.fresco || op.periodo) {
    cargando('#radent', 'Abriendo la entrega de dosímetros…');
    let r; try { r = await api('p_rad_ent_datos', { periodo: op.periodo || (RENT && RENT.periodo) || '' }, 120000); } catch (e) { return; }
    if (!r.ok) return marco('#radent', '<div class="cab"><h1>Entrega y devolución de dosímetros</h1></div><div class="aviso error">' + esc(r.mensaje || r.error || 'No se pudo leer.') + '</div>');
    RENT = r;
  }
  const S = rentServ(), n = RENT.personas.length, d = RENT.personas.filter(p => p.dev).length, L = S[serv];
  const quien = (f, q) => f ? '<div class="mu peq">' + esc([fechaTxt(f), q].filter(Boolean).join(' · ')) + '</div>' : '';
  const chk = (p, k, f, q) => '<td><label style="display:inline-flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" data-rent="' + esc(p.id) + '" data-k="' + k + '"' + (p[k] ? ' checked' : '') + ' style="width:20px;height:20px"> ' + (p[k] ? 'Sí' : 'No') + '</label>' + quien(p[f], p[q]) + '</td>';
  const estado = l => { const t = l.length, e = l.filter(p => p.ent).length, v = l.filter(p => p.dev).length, m = l.filter(p => p.env).length;
    return v === t && e === t ? (m === t ? ['ok', 'Completo'] : ['wa', 'Falta enviar']) : e || v ? ['wa', 'En curso'] : ['gr', 'Sin empezar']; };
  const cab = '<div class="cab"><div><span class="mu peq"><a class="link" href="#rad">5 · Radiaciones ionizantes</a>' + (L ? ' › <a class="link" href="#radent">Entrega y devolución</a>' : '') + '</span><h1>' + (L ? esc(serv) : 'Entrega y devolución de dosímetros') + '</h1><span class="mu peq">Se entrega el nuevo de <b>' + esc(RENT.nuevo) + '</b> y se recibe el usado de <b>' + esc(RENT.usado) + '</b>. Trelew: HZT y HMH.</span></div>' +
    '<div class="filtros"><label class="f">Recambio<select class="c" id="reP">' + RENT.periodos.map(p => '<option value="' + esc(p[0]) + '"' + (p[0] === RENT.periodo ? ' selected' : '') + '>' + esc(p[1]) + '</option>').join('') + '</select></label><button class="btn sec" id="reAct">Actualizar</button></div></div>';
  if (!L) {
    const nov = RENT.personas.filter(p => p.nov);
    marco('#radent', cab + '<div class="aviso">' + (!n ? 'No hay personal con dosímetro.' : d === n ? '<b>Están todos los usados.</b>' : '<b>Faltan recibir ' + (n - d) + ' de ' + n + ' usados.</b>') + '</div>' +
      '<section class="card tabla"><div style="overflow-x:auto"><table><thead><tr><th>Servicio</th><th>Nuevos entregados</th><th>Usados recibidos</th><th>Enviados a MKS</th><th>Estado</th></tr></thead><tbody>' +
      Object.keys(S).sort((a, b) => a.localeCompare(b, 'es')).map(s => { const l = S[s], t = l.length, c = k => l.filter(p => p[k]).length, e = estado(l), v = l.find(p => p.env);
        return '<tr class="cl" data-serv="' + esc(s) + '"><td><a class="link" href="#radent/' + encodeURIComponent(s) + '"><b>' + esc(s) + '</b></a></td><td>' + c('ent') + ' de ' + t + '</td><td>' + c('dev') + ' de ' + t + '</td><td>' + (v ? c('env') + ' de ' + t + '<div class="mu peq">' + esc(fechaTxt(v.env) + (v.guia ? ' · guía ' + v.guia : ' · sin guía')) + '</div>' : 'Sin registrar') + '</td><td><span class="chip ' + e[0] + '">' + e[1] + '</span></td></tr>'; }).join('') + '</tbody></table></div></section>' +
      '<section class="card"><h2>Novedades de este recambio</h2>' + (nov.length ? nov.map(p => '<p style="margin:6px 0"><b>' + esc(p.nombre) + '</b> · ' + esc(p.servicio) + ': ' + esc(p.nov + (p.novDet ? '. ' + p.novDet : '')) + '</p>').join('') : '<p class="mu">Sin novedades cargadas.</p>') + '</section>');
    document.querySelectorAll('tr[data-serv]').forEach(t => t.onclick = () => location.hash = '#radent/' + encodeURIComponent(t.dataset.serv));
  } else {
    const listos = L.filter(p => p.dev && !p.env), C = {};
    marco('#radent', cab + '<section class="card tabla"><div style="overflow-x:auto"><table><thead><tr><th>Persona</th><th>Nuevo entregado</th><th>Usado recibido</th><th>Enviado a MKS</th><th>Novedad</th></tr></thead><tbody>' +
      L.map(p => '<tr><td><b>' + esc(p.nombre) + '</b></td>' + chk(p, 'ent', 'fEnt', 'qEnt') + chk(p, 'dev', 'fDev', 'qDev') + '<td>' + (p.env ? esc(fechaTxt(p.env)) + (p.guia ? '<div class="mu peq">guía ' + esc(p.guia) + '</div>' : '') : '—') + '</td><td>' + (p.nov ? '<span class="chip wa">' + esc(p.nov) + '</span><div class="mu peq">' + esc(p.novDet) + '</div>' : '') + '<button class="btn sec" data-renov="' + esc(p.id) + '">' + (p.nov ? 'Cambiar' : 'Registrar') + '</button></td></tr>').join('') + '</tbody></table></div></section>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn pri" id="reG" disabled>Guardar las marcas</button><button class="btn sec" id="reE"' + (listos.length ? '' : ' disabled') + '>Registrar el envío a MKS (' + listos.length + ')</button></div>');
    document.querySelectorAll('[data-rent]').forEach(c => c.onchange = () => { const p = L.find(x => x.id === c.dataset.rent), k = c.dataset.k, o = C[p.id] = C[p.id] || { id: p.id };
      if (c.checked === p[k]) delete o[k]; else o[k] = c.checked; if (Object.keys(o).length < 2) delete C[p.id];
      const m = Object.keys(C).length; $('reG').disabled = !m; $('reG').textContent = m ? 'Guardar las marcas (' + m + ')' : 'Guardar las marcas'; $('reE').disabled = !!m || !listos.length; });
    const listo = (r, m) => { RENT = r; RADT = null; RADD = {}; toast(m); radEntrega(encodeURIComponent(serv)); };
    $('reG').onclick = async () => { const b = $('reG'); b.disabled = true; b.textContent = 'Guardando…';
      try { const r = await api('p_rad_ent_guardar', { periodo: RENT.periodo, cambios: Object.values(C) }, 120000); if (!r.ok) throw new Error(r.mensaje || 'No se pudo guardar.'); listo(r, 'Guardado.'); }
      catch (e) { b.disabled = false; b.textContent = 'Guardar las marcas'; toast(e.message || 'No se pudo guardar.'); } };
    $('reE').onclick = () => modal('Envío a MKS · ' + serv, [['fecha', 'Fecha del envío', 'date'], ['guia', 'Número de guía o de seguimiento']], { fecha: new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }, async o => {
      const r = await api('p_rad_ent_envio', { periodo: RENT.periodo, servicio: serv, fecha: o.fecha, guia: o.guia }, 120000); if (!r.ok) return r.mensaje || 'No se pudo guardar.'; listo(r, 'Envío registrado.'); return ''; });
    document.querySelectorAll('[data-renov]').forEach(b => b.onclick = () => { const p = L.find(x => x.id === b.dataset.renov);
      modal('Novedad · ' + p.nombre, [['novedad', '¿Qué pasó?', RENT.novedades], ['detalle', 'Detalle', null, 1]], { novedad: p.nov, detalle: p.novDet }, async o => {
        const r = await api('p_rad_ent_novedad', { periodo: RENT.periodo, id: p.id, novedad: o.novedad, detalle: o.detalle }, 120000); if (!r.ok) return r.mensaje || 'No se pudo guardar.'; listo(r, 'Novedad guardada.'); return ''; }); });
  }
  $('reP').onchange = e => radEntrega(arg, { periodo: e.target.value });
  $('reAct').onclick = () => radEntrega(arg, { fresco: true });
}
