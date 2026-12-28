// ------------------------------------------------------------------ Infraestructura › Sustancias químicas (28/12/2026)
// Belén: que Macarena complete el inventario desde el celular («Mi establecimiento») y verlo en el portal. Esta pantalla solo lee (p_quim, Quimicos.gs):
// para corregir está la planilla. Los dos hospitales van por separado. Lo que figura «Ya no está» no cuenta en los totales.
let QMP = null, QMF = { hosp: '', ver: '', serv: '', q: '' };
const QM_HOSP = [['HMH', 'Hospital María Humphreys'], ['HZT', 'Hospital Zonal Trelew']];
const qmSD = v => !v || v === 's/d' ? '' : v, qmHay = p => p.sit !== 'Ya no está';
const qmVenc = p => p.sit === 'Vencido' || (qmHay(p) && /^\d{4}-/.test(p.vence) && p.vence < new Date().toLocaleDateString('sv-SE'));
// Lo que conviene mirar: [clave, nombre, condición, color]
const QM_VER = [['venc', 'Vencidos', qmVenc, 'er'], ['sinid', 'Sin identificar', p => p.sit === 'Sin identificar', 'er'], ['desuso', 'En desuso', p => p.sit === 'En desuso', 'wa'],
  ['etiq', 'Sin etiqueta original', p => /Trasvasado|Ilegible|Sin etiqueta/.test(p.etiq), 'wa'], ['fds', 'Sin ficha de seguridad', p => p.fds === 'No', 'wa'], ['grupo', 'Sin grupo', p => !p.grupo, 'nd'], ['falta', 'Falta revisar en el lugar', p => p.ok !== 'Sí', 'nd']];
const qmChip = (t, n) => { const c = { er: ['#FBE3DE', '#B4361F'], wa: ['#FFF1D6', '#8A5A00'], ok: ['#E3F4E8', '#1E6B3A'], nd: ['#EEF1F3', '#55606A'] }[n || 'nd'];
  return '<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700;background:' + c[0] + ';color:' + c[1] + '">' + esc(t) + '</span>'; };
const qmFotos = p => String(p.foto || '').split(' | ').filter(u => /^https:/.test(u)).map((u, i, L) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">Foto' + (L.length > 1 ? ' ' + (i + 1) : '') + ' ↗</a>').join(' · ');

async function pantallaQuimicos(fresco) {
  marco('#quim', '<div class="cab"><div><span class="mu peq">Infraestructura</span><h1>Sustancias químicas</h1><span class="mu peq">Qué productos hay en cada servicio, dónde se guardan y cómo están. Se carga desde el celular, en «Mi establecimiento».</span></div>' +
    '<div class="filtros"><button class="btn sec" id="qmAct">Actualizar</button><button class="btn sec" id="qmImp" hidden>Imprimir</button><a class="btn sec" id="qmLib" target="_blank" rel="noopener" hidden>Planilla ↗</a><a class="btn sec" id="qmFot" target="_blank" rel="noopener" hidden>Fotos ↗</a></div></div>' +
    '<div id="qmBox"><section class="card"><div class="mu">Leyendo el inventario…</div></section></div>' +
    '<style>.qmS{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px;align-items:start}.qmS tr[data-s]{cursor:pointer}.qmS tr[data-s]:hover{background:#F4F8FA}.qmF{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.qmF button{font:inherit;font-size:14px;border:1px solid var(--ln);background:#fff;border-radius:999px;padding:6px 12px;cursor:pointer}.qmF button.on{background:#0D313F;color:#fff}' +
    '.qmP{border-top:1px solid var(--ln);padding:10px 0;overflow-wrap:anywhere}#qmBox .card{min-width:0}#qmBox details>summary{cursor:pointer;font-weight:700;padding:10px 0;border-top:1px solid var(--ln)}</style>');
  $('qmAct').onclick = () => pantallaQuimicos(true); $('qmImp').onclick = qmImprimir;
  if (!QMP || fresco) { try { QMP = await api('p_quim', {}, 120000); } catch (e) { QMP = null; } }
  if (!$('qmBox')) return;
  if (!QMP || !QMP.ok) { $('qmBox').innerHTML = '<section class="card"><div class="aviso error">' + esc((QMP && QMP.mensaje) || 'No se pudo leer el inventario. Tocá «Actualizar».') + '</div></section>'; QMP = null; return; }
  $('qmImp').hidden = false; $('qmLib').href = QMP.libro; $('qmLib').hidden = false; if (QMP.fotos) { $('qmFot').href = QMP.fotos; $('qmFot').hidden = false; }
  qmPintar();
}
const qmLista = () => { const q = qmN(QMF.q), v = QM_VER.find(x => x[0] === QMF.ver);
  return QMP.productos.filter(p => (QMF.ver ? qmHay(p) && v[2](p) : true) && (!QMF.hosp || p.hosp === QMF.hosp) && (!QMF.serv || p.serv === QMF.serv) && (!q || qmN([p.prod, p.serv, p.lugar, p.grupo, p.uso, p.obs].join(' ')).indexOf(q) >= 0)); };
const qmN = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
function qmPintar() {
  const hosp = h => { const S = QMP.servicios.filter(s => s.hosp === h[0]).sort((a, b) => a.orden - b.orden), P = QMP.productos.filter(p => p.hosp === h[0] && qmHay(p)), ok = P.filter(p => p.ok === 'Sí').length, fin = S.filter(s => s.estado === 'Terminado').length, con = S.filter(s => s.estado !== 'Sin empezar' || P.some(p => p.serv === s.serv)), sin = S.filter(s => con.indexOf(s) < 0);
    return '<section class="card"><h2 style="margin:0 0 4px;font-size:17px">' + h[1] + '</h2><div class="mu peq">' + fin + ' de ' + S.length + ' servicios terminados · ' + P.length + ' productos, ' + ok + ' revisados en el lugar</div>' +
      '<table class="tabla" style="width:100%;margin-top:8px"><thead><tr><th>Servicio</th><th>Revisados</th><th>Estado</th></tr></thead><tbody>' + con.map(s => { const L = P.filter(p => p.serv === s.serv), a = L.filter(p => QM_VER.slice(0, 5).some(v => v[2](p))).length;
        return '<tr data-s="' + esc(s.serv) + '" data-h="' + h[0] + '" tabindex="0"><td><b>' + esc(s.serv) + '</b>' + (a ? '<br><span class="mu peq">' + a + ' para mirar</span>' : '') + (s.obs ? '<br><span class="mu peq">' + esc(s.obs) + '</span>' : '') + '</td><td>' + (L.length ? L.filter(p => p.ok === 'Sí').length + ' de ' + L.length : '0') + '</td><td>' + qmChip(s.estado, s.estado === 'Terminado' ? 'ok' : s.estado === 'En proceso' ? 'wa' : 'nd') + '</td></tr>'; }).join('') + '</tbody></table>' +
      (sin.length ? '<details style="margin-top:8px"><summary>Sin empezar y sin productos (' + sin.length + ')</summary>' + sin.map(s => '<div style="padding:4px 0">' + esc(s.serv) + (s.fecha ? ' <span class="mu peq">· fecha propuesta ' + esc(fechaTxt(s.fecha)) + '</span>' : '') + '</div>').join('') + '</details>' : '') + '</section>'; };
  const lug = QMP.lugares || [];
  $('qmBox').innerHTML = '<div class="qmS">' + QM_HOSP.map(hosp).join('') + '</div><section class="card" id="qmL" style="margin-top:12px"></section>' +
    (lug.length ? '<section class="card" style="margin-top:12px"><h2 style="margin:0;font-size:17px">Lugares de guardado revisados (' + lug.length + ')</h2>' + QM_HOSP.map(h => { const L = lug.filter(l => l.hosp === h[0]); return L.length ? '<details' + (lug.length < 6 ? ' open' : '') + '><summary>' + h[1] + ' (' + L.length + ')</summary>' + L.map(l => '<div class="qmP"><b>' + esc(l.serv) + ' · ' + esc(l.lugar) + '</b> <span class="mu peq">' + esc(fechaTxt(l.fecha)) + '</span><br>' + (l.no.length ? qmChip('No cumple', 'er') + ' ' + l.no.map(esc).join(' · ') : qmChip(l.sin ? l.sin + ' sin contestar' : 'Cumple', l.sin ? 'nd' : 'ok')) + (l.obs ? '<br><span class="peq">' + esc(l.obs) + '</span>' : '') + '</div>').join('') + '</details>' : ''; }).join('') + '</section>' : '');
  document.querySelectorAll('#qmBox tr[data-s]').forEach(t => { const f = () => { QMF = { hosp: t.dataset.h, serv: t.dataset.s, ver: '', q: '' }; qmPintarLista(); $('qmL').scrollIntoView({ behavior: 'smooth' }); }; t.onclick = f; t.onkeydown = e => { if (e.key === 'Enter') f(); }; });
  qmPintarLista();
}
function qmFicha(p) {
  const dd = (t, v) => qmSD(v) ? '<span class="mu">' + t + ':</span> ' + esc(v) : '', ch = [];
  if (!qmHay(p)) ch.push(qmChip('Ya no está')); else { if (qmVenc(p)) ch.push(qmChip('Vencido', 'er')); if (/desuso|identificar/.test(p.sit)) ch.push(qmChip(p.sit, p.sit === 'En desuso' ? 'wa' : 'er')); if (/Trasvasado|Ilegible|Sin etiqueta/.test(p.etiq)) ch.push(qmChip(p.etiq === 'Ilegible' ? 'Etiqueta ilegible' : p.etiq, 'wa')); if (p.fds === 'No') ch.push(qmChip('Sin ficha', 'wa')); ch.push(p.ok === 'Sí' ? qmChip('Revisado' + (p.fecha ? ' ' + fechaTxt(p.fecha) : ''), 'ok') : qmChip('Falta revisar')); }
  return '<div class="qmP"><b>' + esc(p.prod) + '</b> ' + ch.join(' ') + '<div class="peq" style="margin-top:4px">' + [dd('Cantidad', p.cant), dd('Envase', p.envase), dd('Dónde', p.lugar), dd('Junto a', p.junto), dd('Uso', p.uso), dd('Gastan', p.consumo), dd('Vence', /^\d{4}-/.test(p.vence) ? fechaTxt(p.vence) : p.vence)].filter(Boolean).join(' · ') + '</div>' +
    (p.atencion ? '<div class="peq" style="color:#B4361F">' + esc(p.atencion) + '</div>' : '') + '<div class="mu peq">N.º ' + esc(p.n) + (p.grupo ? ' · Grupo ' + esc(p.grupo) : '') + (p.obs ? ' · ' + esc(p.obs) : '') + (qmFotos(p) ? ' · ' + qmFotos(p) : '') + '</div></div>';
}
function qmPintarLista() {
  const base = QMP.productos.filter(p => qmHay(p) && (!QMF.hosp || p.hosp === QMF.hosp) && (!QMF.serv || p.serv === QMF.serv)), b = (k, v, t, on) => '<button data-k="' + k + '" data-v="' + esc(v) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '">' + t + '</button>';
  $('qmL').innerHTML = '<h2 style="margin:0;font-size:17px">Productos</h2><div class="qmF">' + b('hosp', '', 'Los dos hospitales', !QMF.hosp) + QM_HOSP.map(h => b('hosp', h[0], h[0], QMF.hosp === h[0] && !QMF.serv)).join('') + (QMF.serv ? b('serv', '', esc(QMF.hosp + ' · ' + QMF.serv) + ' ✕', true) : '') + '</div>' +
    '<div class="qmF">' + b('ver', '', 'Todos', !QMF.ver) + QM_VER.map(v => { const n = base.filter(v[2]).length; return n || QMF.ver === v[0] ? b('ver', v[0], v[1] + ' (' + n + ')', QMF.ver === v[0]) : ''; }).join('') + '</div>' +
    '<input class="c" id="qmQ" type="search" aria-label="Buscar un producto" placeholder="Buscar un producto, un servicio o un lugar" value="' + esc(QMF.q) + '" style="width:100%;max-width:460px"><div id="qmR" style="margin-top:8px"></div>';
  document.querySelectorAll('#qmL .qmF button').forEach(x => x.onclick = () => { QMF[x.dataset.k] = x.dataset.v; if (x.dataset.k === 'hosp') QMF.serv = ''; qmPintarLista(); });
  $('qmQ').oninput = e => { QMF.q = e.target.value; qmRes(); }; qmRes();
}
function qmRes() {
  const L = qmLista(), G = {}; L.forEach(p => { const k = p.hosp + ' · ' + p.serv; (G[k] = G[k] || []).push(p); }); const K = Object.keys(G), ab = K.length === 1 || (L.length <= 20 && (QMF.q || QMF.ver));
  $('qmR').innerHTML = K.length ? K.map(k => '<details' + (ab ? ' open' : '') + '><summary>' + esc(k) + ' (' + G[k].length + ')</summary>' + G[k].map(qmFicha).join('') + '</details>').join('') : '<div class="mu">No hay productos con ese filtro.</div>';
}
function qmImprimir() {
  const L = qmLista(), w = window.open('', '_blank'); if (!w) return toast('El navegador bloqueó la ventana para imprimir.');
  const v = x => esc(qmSD(x) || 's/d'), t = [QMF.hosp || 'HMH y HZT', QMF.serv, QMF.ver ? QM_VER.find(x => x[0] === QMF.ver)[1] : '', QMF.q].filter(Boolean).join(' · ');
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Inventario de sustancias químicas</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:"Plus Jakarta Sans",Arial,sans-serif;font-size:8.5pt;color:#3A4A52}h1{color:#0D313F;font-size:14pt;margin:0}table{border-collapse:collapse;width:100%;margin-top:8px}td,th{border:1px solid #9FB0B8;padding:3px 5px;text-align:left;vertical-align:top}th{color:#0D313F}tr{break-inside:avoid}footer{text-align:center;margin-top:10px;font-size:7.5pt}footer img{height:26px}</style></head><body><h1>Inventario de sustancias químicas</h1><div>' + esc(t) + ' · ' + L.length + ' productos · ' + new Date().toLocaleDateString('es-AR') + '</div><table><thead><tr><th>N.º</th><th>Servicio</th><th>Producto</th><th>Cantidad</th><th>Dónde se guarda</th><th>Situación</th><th>Etiqueta</th><th>Ficha</th><th>Vence</th><th>Revisado</th></tr></thead><tbody>' +
    L.map(p => '<tr><td>' + esc(p.n) + '</td><td>' + esc(p.hosp + ' · ' + p.serv) + '</td><td><b>' + esc(p.prod) + '</b>' + (p.atencion ? '<br>' + esc(p.atencion) : '') + '</td><td>' + v(p.cant) + '</td><td>' + v(p.lugar) + '</td><td>' + v(p.sit) + '</td><td>' + v(p.etiq) + '</td><td>' + v(p.fds) + '</td><td>' + (/^\d{4}-/.test(p.vence) ? fechaTxt(p.vence) : v(p.vence)) + '</td><td>' + (p.ok === 'Sí' ? 'Sí' : 'No') + '</td></tr>').join('') +
    '</tbody></table><footer><img id="lg" src="https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png"><br>Servicio de Higiene y Seguridad Laboral</footer></body></html>');
  w.document.close(); w.onload = () => { w.focus(); w.print(); };
}
