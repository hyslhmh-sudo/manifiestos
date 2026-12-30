// ============================================================
// TANQUES Y CISTERNAS — red Trelew, sin el HMH (28/10/2026, pedido de Belén)
// Javier y Paulo cargan:
//  · el relevamiento de cada tanque o cisterna (datos + estado + fotos),
//  · la revisión (relevamiento de estado) cada 6 meses, separada de la limpieza (POE-AGU-001, 10.1),
//  · cada limpieza, con la foto del F-AGU-01-T firmado (el PDF se descarga desde acá para imprimir).
// Se guarda en la BASE COMÚN del sistema HyS (Apps Script › Tanques_MIPyV.gs): RESERVORIOS, AGUA_INSPECCIONES y AGUA_LIMPIEZAS.
// Funciona sin señal: lo cargado queda en la cola y se manda solo. Lo que se está cargando se guarda en el celular
// (fotos incluidas) por si la app se cierra al abrir la cámara.
// ============================================================
let TANQUES_CAT = { lugares: [], tanques: [], hoy: "", meses_inspeccion: 6 };
const TQ_LOCAL_KEY = "mipyv_tanques_local_v1";     // lo cargado en este celular que todavía no volvió de la planilla
// formulario para imprimir: va en la app y anda sin señal; desde el respaldo de Google (?p=mipyv) se abre el de GitHub
const TQ_F1_PDF = /github\.io$|^localhost$/.test(location.hostname) ? "F-AGU-01-T.pdf" : "https://hyslhmh-sudo.github.io/manifiestos/mipyv/F-AGU-01-T.pdf";
const TQ_POE_URL = "https://drive.google.com/file/d/1Shg_2wJYtw8xK6G0_VpbjfxEF7FWckol/view";   // POE-AGU-001 completo (Drive)
const TQ_PREGS = [
  ["FISURAS", "¿Tiene fisuras o pierde agua?", "No"],
  ["OXIDO", "¿Tiene óxido o está deteriorado?", "No"],
  ["SEDIMENTO", "¿Se ve barro o sedimento en el fondo?", "No"],
  ["OLOR_TURBIDEZ", "¿El agua tiene olor raro o se ve turbia?", "No"],
  ["FLOTANTE_OK", "¿El flotante y las válvulas andan bien?", "Sí"],
  ["VENTILACION_MALLA", "¿La ventilación tiene malla?", "Sí"],
  ["INSECTOS", "¿Hay insectos, nidos o restos de animales?", "No"],
  ["ACCESO_SEGURO", "¿Se puede llegar al tanque de forma segura?", "Sí"],
];
const TQ_LIMPIAR = ["SEDIMENTO", "OLOR_TURBIDEZ", "INSECTOS"];
const TQ_OPC = {
  TAPA: ["Sí, en condiciones", "Deficiente", "No tiene"],
  TIPO: ["Tanque elevado", "Cisterna", "Tanque de bombeo", "Otro"],
  USO: ["Consumo humano", "Consumo y reserva de incendio", "Reserva de incendio", "Riego", "Mixto"],
  MATERIAL: ["Plástico", "Fibrocemento", "Hormigón", "Acero inoxidable", "Otro", "No sé"],
  ACCESO: ["Escalera fija", "Escalera móvil", "A nivel", "Espacio confinado", "Otro"],
  MUESTRA_TOMADA: ["Ya se pidió", "Pendiente", "No corresponde esta vez"],
};
// 26/11/2026 (Belén): «¿Pudiste hacer todo?» al terminar una limpieza o cloración. Si no, 3 pasos simples:
// qué no se pudo, por qué, y foto + «¿Qué pasó?» escrito. Va a Belén como «Aviso en un establecimiento» (Solicitudes a Belén)
// y la limpieza queda anotada como PARCIAL. Palabras simples: nada de «protocolo» ni «institución».
const TQ_NO_QUE = [["🚰", "Limpiar una canilla"], ["🔧", "Cambiar o tocar un flexible"], ["💧", "Algo del tanque"], ["❓", "Otra cosa"]];
const TQ_NO_POR = [["💥", "Está roto"], ["⚠️", "Se puede romper"], ["🧰", "Falta algo"], ["🚫", "No llego o no es seguro"]];
let tq = { vista: "lugares", lugar: null, codigo: null, form: null, aviso: "" };

const tqHoy = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const tqFecha = (iso) => /^\d{4}-\d{2}-\d{2}/.test(iso || "") ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "—";
function tqMas(iso, meses) { if (!/^\d{4}-\d{2}-\d{2}/.test(iso || "")) return ""; const d = new Date(iso.slice(0, 10) + "T12:00:00"); d.setMonth(d.getMonth() + meses); return d.toISOString().slice(0, 10); }
const tqDias = (iso) => /^\d{4}-\d{2}-\d{2}/.test(iso || "") ? Math.round((new Date(iso.slice(0, 10) + "T12:00:00") - new Date(tqHoy() + "T12:00:00")) / 864e5) : null;
const tqNum = (v) => { const n = Number(String(v == null ? "" : v).replace(/\./g, "").replace(",", ".")); return isNaN(n) ? null : n; };
const tqComa = (n) => String(Math.round(n * 100) / 100).replace(".", ",");

// ---------- datos: lo que vino de la planilla + lo cargado en este celular
function tqLocal() { try { return JSON.parse(localStorage.getItem(TQ_LOCAL_KEY) || "null") || { tanques: {}, altas: [] }; } catch (e) { return { tanques: {}, altas: [] }; } }
function tqLocalGuardar(l) { try { localStorage.setItem(TQ_LOCAL_KEY, JSON.stringify(l)); } catch (e) { /* sin espacio */ } }
function tqTanques() {
  const L = tqLocal();
  const lista = (TANQUES_CAT.tanques || []).map(t => {
    const o = Object.assign({}, t), x = L.tanques[t.codigo] || {};
    ["ultima_insp", "ultima_limpieza"].forEach(k => { if (x[k] && (!o[k] || x[k] > o[k])) { o[k] = x[k]; if (k === "ultima_insp") o.resultado_insp = x.resultado_insp; if (k === "ultima_limpieza") o.proxima_limpieza = x.proxima_limpieza; } });
    ["ubicacion", "tipo", "uso", "capacidad", "material", "acceso", "tapa"].forEach(k => { if (x[k]) o[k] = x[k]; });
    if (x.fuera) o.fuera = true;
    return o;
  }).filter(t => !t.fuera);
  L.altas.forEach(a => lista.push({ codigo: "", uid: a.uid, pendiente: true, lugares: [a.lugar_id], ubicacion: a.UBICACION, tipo: a.TIPO, uso: a.USO, capacidad: a.CAPACIDAD_L, tapa: a.TAPA, acceso: a.ACCESO, ultima_insp: a.FECHA, resultado_insp: a.resultado, ultima_limpieza: a.ULTIMA_LIMPIEZA || "" }));
  return lista;
}
const tqDe = (idLugar) => tqTanques().filter(t => (t.lugares || []).indexOf(idLugar) >= 0);

// 03/11/2026 (Belén: «se confunde relevamiento con limpieza»): son DOS tareas distintas y se muestran por separado,
// cada una con su estado en palabras simples: ✅ hecha · ⏰ toca pronto · ❗ hay que hacerla.
//  · Limpieza (cada 12 meses): vaciar, cepillar y desinfectar el tanque, con el F-AGU-01-T firmado.
//  · Revisión (relevamiento, cada 6 meses): mirar cómo está el tanque (tapa, fisuras, barro, olor…). No se limpia.
// 27/12/2026 (Belén, CAPS Constitución): tanques sin acceso, que no se pueden limpiar ni revisar hasta que se haga una obra.
// Sale de RESERVORIOS › ACCESO («Sin acceso: requiere obra»). No es una tarea de los operarios: no cuenta como pendiente.
const tqObra = t => /\bobra\b/i.test(t.acceso || "");
function tqDos(t) {
  const uso = String(t.uso || ""), r = {};
  if (tqObra(t)) return { limp: { nivel: "ok", txt: "🚧 No se puede limpiar: falta hacer una obra" }, rev: { nivel: "ok", txt: "🚧 No se puede llegar: falta hacer una obra" }, extra: [] };
  if (/riego/i.test(uso)) r.limp = { nivel: "ok", txt: "No se limpia por norma (agua de riego)" };
  else {
    const pl = t.proxima_limpieza || (t.ultima_limpieza ? tqMas(t.ultima_limpieza, 12) : ""), dl = tqDias(pl);
    const pide = /limpieza/i.test(t.resultado_insp || "") && t.ultima_insp && (!t.ultima_limpieza || t.ultima_limpieza < t.ultima_insp);
    if (!t.ultima_limpieza) r.limp = { nivel: "er", txt: "❗ Hay que limpiarlo (no hay ninguna limpieza cargada)" };
    else if (pide) r.limp = { nivel: "er", txt: "❗ Hay que limpiarlo: la última revisión encontró barro, olor o bichos" };
    else if (dl < 0) r.limp = { nivel: "er", txt: "❗ Hay que limpiarlo: venció el " + tqFecha(pl) + " (último: " + tqFecha(t.ultima_limpieza) + ")" };
    else if (dl <= 30) r.limp = { nivel: "wa", txt: "⏰ Toca limpiarlo el " + tqFecha(pl) + (dl ? " (faltan " + dl + " días)" : " (hoy)") };
    else r.limp = { nivel: "ok", txt: "✅ Hecha el " + tqFecha(t.ultima_limpieza) + " · la próxima toca el " + tqFecha(pl) };
  }
  const pi = t.ultima_insp ? tqMas(t.ultima_insp, TANQUES_CAT.meses_inspeccion || 6) : "", di = tqDias(pi);
  if (!t.ultima_insp) r.rev = { nivel: "er", txt: "❗ Hay que hacerle el relevamiento (nunca se cargó uno)" };
  else if (di < 0) r.rev = { nivel: "er", txt: "❗ Hay que hacerle el relevamiento: venció el " + tqFecha(pi) + " (última: " + tqFecha(t.ultima_insp) + ")" };
  else if (di <= 15) r.rev = { nivel: "wa", txt: "⏰ Toca el relevamiento el " + tqFecha(pi) + (di ? " (faltan " + di + " días)" : " (hoy)") };
  else r.rev = { nivel: "ok", txt: "✅ Hecha el " + tqFecha(t.ultima_insp) + " · la próxima toca el " + tqFecha(pi) };
  r.extra = [];
  if (t.pendiente) r.extra.push({ nivel: "wa", txt: "⏳ Recién cargado: se envía cuando haya señal" });
  if (/reparaci/i.test(t.resultado_insp || "")) r.extra.push({ nivel: "wa", txt: "🔧 Necesita una reparación (la gestiona Higiene y Seguridad)" });
  return r;
}
// Compatibilidad: lista de avisos del tanque (para contar lo que falta)
function tqEstado(t) { const d = tqDos(t); return [d.limp, d.rev].concat(d.extra); }
const tqFaltaLimp = t => tqDos(t).limp.nivel === "er";
const tqFaltaRev = t => tqDos(t).rev.nivel === "er";
// Resumen de un lugar: dos renglones, uno por tarea
function tqResumenLugar(T) {
  if (T.length && T.every(tqObra)) return { limp: { nivel: "ok", txt: "🚧 No se pueden limpiar: falta hacer una obra" }, rev: { nivel: "ok", txt: "No tenés que hacer nada. Lo gestiona Higiene y Seguridad" } };
  const nL = T.filter(tqFaltaLimp).length, nR = T.filter(tqFaltaRev).length, wL = T.filter(t => tqDos(t).limp.nivel === "wa").length, wR = T.filter(t => tqDos(t).rev.nivel === "wa").length;
  const n = T.length, de = x => x === n ? (n === 1 ? "el tanque" : "los " + n) : x + " de " + n;
  const u = T.map(t => t.ultima_limpieza).filter(Boolean).sort().pop();
  return {
    limp: nL ? { nivel: "er", txt: "🧽 Limpieza: ❗ hay que limpiar " + de(nL) } : wL ? { nivel: "wa", txt: "🧽 Limpieza: ⏰ toca pronto en " + de(wL) } : { nivel: "ok", txt: "🧽 Limpieza: ✅ al día" + (u ? " (última " + tqFecha(u) + ")" : "") },
    rev: nR ? { nivel: "er", txt: "📋 Relevamiento: ❗ hay que relevar " + de(nR) } : wR ? { nivel: "wa", txt: "📋 Relevamiento: ⏰ toca pronto en " + de(wR) } : { nivel: "ok", txt: "📋 Relevamiento: ✅ al día" }
  };
}
// Para la pantalla de inicio: lugares con limpieza vencida (lo urgente)
function tqUrgentes() {
  return (TANQUES_CAT.lugares || []).map(l => { const T = tqDe(l.id), n = T.filter(tqFaltaLimp).length; return n ? { lugar: l, n: n } : null; }).filter(Boolean);
}
const tqPeor = (avs) => avs.some(a => a.nivel === "er") ? "er" : avs.some(a => a.nivel === "wa") ? "wa" : "ok";

// ---------- catálogo (lo llama app.js › aplicarCatalogos y actualizarCatalogosDesdePlanilla)
async function tqAplicarCatalogo(c) {
  if (!c || !Array.isArray(c.tanques)) return;
  TANQUES_CAT = c;
  // las altas que ya salieron de la cola están en la planilla: se sacan de la copia local
  try {
    const cola = await colaListar(), enCola = new Set(cola.filter(it => it.tipo === "alta_tanque").map(it => it.data && it.data.id_alta));
    const L = tqLocal(); L.altas = L.altas.filter(a => enCola.has(a.uid));
    // Lo corregido en este celular se muestra hasta que llega a la planilla; después manda la planilla (29/12/2026)
    const pend = new Set(cola.map(it => it.data && it.data.CODIGO_TANQUE).filter(Boolean));
    Object.keys(L.tanques).forEach(k => { if (!pend.has(k) && !(Date.now() - (L.tanques[k].t || 0) < 10 * 60000)) delete L.tanques[k]; });
    tqLocalGuardar(L);
  } catch (e) { /* sin cola: se deja como está */ }
  tqPintarHome();
  if (currentModule === "tanques" && !tq.form) tqRender();
}

// ---------- inicio: tarjeta del módulo con los avisos
function tqPintarHome() {
  const sub = document.getElementById("tqHomeSub"); if (!sub) return;
  const T = tqTanques(), n = T.length;
  if (!n) { sub.textContent = (TANQUES_CAT.lugares || []).length ? "Red Trelew" : "Tocá Sincronizar con señal para ver los tanques"; if (typeof avisosPintar === "function") avisosPintar(); return; }
  const L = TANQUES_CAT.lugares || [], lugL = L.filter(l => tqDe(l.id).some(tqFaltaLimp)).length, lugR = L.filter(l => tqDe(l.id).some(tqFaltaRev)).length;
  sub.textContent = (lugL || lugR) ? [lugL ? "❗ " + lugL + (lugL === 1 ? " lugar para limpiar" : " lugares para limpiar") : "", lugR ? "📋 " + lugR + (lugR === 1 ? " lugar para relevar" : " lugares para relevar") : ""].filter(Boolean).join(" · ") : "✅ Todo al día";
  if (typeof avisosPintar === "function") avisosPintar();
}

// ---------- pantalla principal (data-step="t-main")
const tqBox = () => document.getElementById("tanquesBox");
function tqRender() {
  const box = tqBox(); if (!box) return;
  if (tq.form) return tqRenderForm();
  if (tq.vista === "poe") return tqRenderPoe();
  if (tq.vista === "altaPregunta" && tq.lugar) return tqRenderAltaPregunta();
  if (tq.vista === "lugar" && tq.lugar) return tqRenderLugar();
  tqRenderLugares();
}
function tqBotonesDoc() {
  return `<div class="tq-docs"><a class="ext-editar tq-doc" href="${TQ_F1_PDF}" download="F-AGU-01-T Limpieza de tanque.pdf" target="_blank" rel="noopener">📄 Descargar el F-AGU-01-T para imprimir (PDF)</a>
    <button type="button" class="ext-editar tq-doc" data-tq="poe">📘 Cómo se limpia un tanque (nuestro protocolo)</button></div>`;
}
function tqAvisoHtml() { if (!tq.aviso) return ""; const a = tq.aviso; tq.aviso = ""; return `<div class="tq-ok">${escX(a)}</div>`; }
function tqRenderLugares() {
  const box = tqBox(), L = TANQUES_CAT.lugares || [];
  let h = tqAvisoHtml() + (typeof avMensajeTanquesHtml === "function" ? avMensajeTanquesHtml() : "") + tqBotonesDoc();   // 08/11/2026: el mensaje de HyS sobre tanques va acá, no en el inicio
  if (!L.length) h += `<div class="ext-card"><div class="ext-preg">Todavía no se descargó la lista de lugares.</div><div class="step-sub">Tocá «Sincronizar» arriba, con señal, y volvé a entrar.</div></div>`;
  h += `<div class="step-sub" style="margin:6px 0 8px">Elegí el lugar. Arriba, los que tienen algo para hacer (❗).</div>`;
  const orden = l => { const T = tqDe(l.id); if (!T.length) return 3; if (T.every(tqObra)) return 4; const R = tqResumenLugar(T); return R.limp.nivel === "er" ? 0 : R.rev.nivel === "er" ? 1 : 2; };
  L.slice().sort((a, b) => orden(a) - orden(b)).forEach(l => {
    const T = tqDe(l.id);
    if (!T.length) { h += `<button type="button" class="ext-fila" data-lugar="${escX(l.id)}"><span class="ext-ico">➕</span><span class="ext-txt"><b>${escX(l.nombre)}</b><small>Sin tanques cargados · tocá para agregarlos</small></span></button>`; return; }
    const R = tqResumenLugar(T), peor = [R.limp.nivel, R.rev.nivel].indexOf("er") >= 0 ? "er" : [R.limp.nivel, R.rev.nivel].indexOf("wa") >= 0 ? "wa" : "ok";
    h += `<button type="button" class="ext-fila${peor === "ok" ? " ok" : ""}" data-lugar="${escX(l.id)}"><span class="ext-ico">${T.every(tqObra) ? "🚧" : peor === "er" ? "❗" : peor === "wa" ? "⏰" : "✅"}</span><span class="ext-txt"><b>${escX(l.nombre)}</b><small>${T.every(tqObra) ? "Tanques sin acceso" : T.length + (T.length === 1 ? " tanque o cisterna" : " tanques o cisternas")}</small>` +
      [R.limp, R.rev].map(x => `<small class="ext-vto ${x.nivel === "ok" ? "" : x.nivel}">${escX(x.txt)}</small>`).join("") + `</span></button>`;
  });
  box.innerHTML = h;
  box.querySelectorAll("[data-lugar]").forEach(b => b.onclick = () => { tq.vista = "lugar"; tq.lugar = L.find(x => x.id === b.dataset.lugar); tqRender(); screensEl.scrollTop = 0; });
  tqBind(box);
}
// 26/11/2026 (Belén: «Javier y Paulo no saben cargar la limpieza en tanques, por eso agregan uno»): la limpieza se carga
// desde el lugar, con un botón grande arriba, y se eligen todos los tanques que se limpiaron juntos.
// Antes de agregar un tanque, si el lugar ya tiene, se pregunta si de verdad es uno nuevo.
const tqReales = (idLugar) => tqDe(idLugar).filter(t => !t.pendiente && t.codigo && !tqObra(t));
const tqUbicGenerica = (u) => !String(u || "").trim() || /^s\/d/i.test(String(u).trim()) || /^(tanque|cisterna)\s*(n\.?\s*º?\s*)?\d*\s*$/i.test(String(u).trim());
function tqRenderLugar() {
  const box = tqBox(), l = tq.lugar, T = tqDe(l.id), R = tqReales(l.id);
  let h = `<button type="button" class="ext-quitar tq-volver" data-tq="volver">← Volver a los lugares</button>` + tqAvisoHtml() +
    `<div class="step-title" style="font-size:1.25rem">${escX(l.nombre)}</div>`;
  if (R.length) h += `<button type="button" class="ext-listo tq-azul" data-tq="limpLugar" style="margin:6px 0 4px">🧽 Registrar una limpieza<br><small style="font-weight:600">Tocá acá si limpiaste ${R.length === 1 ? "el tanque" : "uno o varios tanques"} de este lugar</small></button>
    <div class="step-sub" style="margin:4px 0 10px">Estos son ${R.length === 1 ? "el tanque" : "los " + R.length + " tanques"} de ${escX(l.nombre)}. Para el <b>📋 relevamiento</b> (revisar cómo está, cada 6 meses, sin limpiar) o para corregir sus datos, tocá el tanque.</div>`;
  if (!T.length) h += `<div class="ext-card"><div class="ext-preg">No hay tanques ni cisternas cargados en este lugar.</div><div class="step-sub">Agregá cada uno con el botón de abajo: datos, cómo está y una foto.</div></div>`;
  T.forEach(t => {
    const D = tqDos(t), avs = tqEstado(t), peor = tqPeor(avs), abierto = !t.pendiente && tq.codigo === t.codigo;
    h += `<button type="button" class="ext-fila${peor === "ok" ? " ok" : ""}${abierto ? " abierta" : ""}${t.pendiente ? " nuevo" : ""}" data-cod="${escX(t.codigo)}"${t.pendiente ? " disabled" : ""}>
      <span class="ext-ico">${/cisterna/i.test(t.tipo) ? "🛢️" : "💧"}</span><span class="ext-txt"><b>${escX(t.codigo || "Nuevo")}${t.tipo && !/^s\/d/i.test(t.tipo) ? " · " + escX(t.tipo) : ""}${Number(t.capacidad) ? " · " + escX(Number(t.capacidad).toLocaleString("es-AR") + " L") : ""}</b>
      <small>${escX(t.ubicacion || "s/d")}</small>${!t.pendiente && !tqObra(t) && tqUbicGenerica(t.ubicacion) ? `<small class="ext-vto wa">📝 Falta decir dónde está (por ejemplo «torre del fondo, el de la izquierda»): tocá el tanque › ✏️ Corregir los datos</small>` : ""}<small class="ext-vto ${D.limp.nivel === "ok" ? "" : D.limp.nivel}"><b>🧽 Limpieza:</b> ${escX(D.limp.txt)}</small><small class="ext-vto ${D.rev.nivel === "ok" ? "" : D.rev.nivel}"><b>📋 Relevamiento:</b> ${escX(D.rev.txt)}</small>${D.extra.map(a => `<small class="ext-vto ${a.nivel}">${escX(a.txt)}</small>`).join("")}</span></button>`;
    if (abierto && tqObra(t)) h += `<div class="ext-panel"><div class="step-sub" style="margin:0">No se puede llegar a los tanques. Hace falta una obra, que gestiona Higiene y Seguridad. No tenés que hacer nada.</div></div>`;
    else if (abierto) h += `<div class="ext-panel"><div class="step-sub" style="margin:0 0 8px">¿Qué hiciste hoy con este tanque?</div>
      <button type="button" class="ext-listo tq-azul" data-accion="limp">🧽 Lo limpié<br><small style="font-weight:600">Vaciar, cepillar y desinfectar · con el F-AGU-01-T firmado</small></button>
      <button type="button" class="ext-listo" data-accion="insp">📋 Relevamiento: lo revisé (sin limpiar)<br><small style="font-weight:600">Tapa, fisuras, barro, olor, bichos y los datos que falten (litros)</small></button>
      <button type="button" class="ext-editar" data-accion="edit">✏️ Corregir los datos de este tanque (dónde está, litros…)</button>
      <div class="step-sub" style="margin-top:8px">Tapa: ${escX(t.tapa || "s/d")} · acceso: ${escX(t.acceso || "s/d")}</div></div>`;
  });
  h += `<button type="button" class="ext-agregar" data-tq="alta">➕ ${T.length ? "Agregar un tanque que NO está en la lista" : "Agregar un tanque o cisterna"}</button>` + tqBotonesDoc();
  box.innerHTML = h;
  box.querySelectorAll("[data-cod]").forEach(b => b.onclick = () => { if (!b.dataset.cod) return; tq.codigo = tq.codigo === b.dataset.cod ? null : b.dataset.cod; tqRender(); });
  box.querySelectorAll("[data-accion]").forEach(b => b.onclick = () => tqAbrirForm(b.dataset.accion, tqTanques().find(t => t.codigo === tq.codigo)));
  tqBind(box);
}
function tqBind(box) {
  box.querySelectorAll("[data-tq]").forEach(b => b.onclick = () => {
    const a = b.dataset.tq;
    if (a === "poe") { tq.vistaAntes = tq.vista; tq.vista = "poe"; tqRender(); screensEl.scrollTop = 0; }
    else if (a === "volver") { tq.vista = tq.vista === "poe" ? (tq.vistaAntes || "lugares") : "lugares"; if (tq.vista === "lugares") tq.codigo = null; tqRender(); screensEl.scrollTop = 0; }
    else if (a === "alta") { if (tq.lugar && tqReales(tq.lugar.id).length && tq.vista !== "altaPregunta") { tq.vista = "altaPregunta"; tqRender(); screensEl.scrollTop = 0; } else { if (tq.vista === "altaPregunta") tq.vista = "lugar"; tqAbrirForm("alta", null); } }
    else if (a === "limpLugar") { tq.vista = "lugar"; tqAbrirForm("limp", null); }
    else if (a === "volverLugar") { tq.vista = "lugar"; tqRender(); screensEl.scrollTop = 0; }
  });
}
// 26/11/2026: antes de agregar un tanque en un lugar que ya tiene, se pregunta (así no se repiten tanques para cargar una limpieza)
function tqRenderAltaPregunta() {
  const l = tq.lugar, R = tqReales(l.id);
  tqBox().innerHTML = `<button type="button" class="ext-quitar tq-volver" data-tq="volverLugar">← Volver</button>
    <div class="step-title" style="font-size:1.25rem">¿Es un tanque nuevo?</div>
    <div class="ext-card"><div class="ext-preg">${escX(l.nombre)} ya tiene ${R.length === 1 ? "este tanque cargado" : "estos " + R.length + " tanques cargados"}:</div>
    <ul class="tq-ol">${R.map(t => `<li><b>${escX(t.codigo)}</b>${t.tipo && !/^s\/d/i.test(t.tipo) ? " · " + escX(t.tipo) : ""}${Number(t.capacidad) ? " · " + escX(Number(t.capacidad).toLocaleString("es-AR") + " L") : ""} · ${escX(t.ubicacion || "s/d")}</li>`).join("")}</ul>
    <div class="step-sub">Si limpiaste o revisaste ${R.length === 1 ? "ese tanque" : "alguno de estos"}, NO lo agregues de nuevo: cargá la limpieza. Agregá un tanque solo si es otro que no está en la lista.</div></div>
    <button type="button" class="ext-listo tq-azul" data-tq="limpLugar">🧽 No es nuevo: quiero cargar una limpieza</button>
    <button type="button" class="ext-listo" data-tq="volverLugar">📋 No es nuevo: quiero hacer el relevamiento o corregir datos</button>
    <button type="button" class="ext-agregar" data-tq="alta">➕ Sí, es otro tanque que no está en la lista</button>`;
  tqBind(tqBox());
}

// ---------- protocolo resumido (anda sin señal)
function tqRenderPoe() {
  const pasos = [
    ["Antes", ["Avisar el corte a los sectores. Si es el único tanque del lugar, prever agua.", "Guantes de nitrilo o PVC, antiparras, ropa impermeable y botas. Tanque alto: escalera segura y arnés.", "Si hay que meterse adentro (espacio confinado): permiso firmado por Higiene y Seguridad, medir el aire, arnés con línea de vida y alguien afuera mirando todo el tiempo. Nunca solo."]],
    ["Paso 1 · Limpieza", ["Cerrar la entrada de agua.", "Vaciar, dejando solo el agua justa para cepillar.", "Cerrar las salidas a las cañerías.", "Cepillar piso, paredes y tapa con cepillo de cerdas plásticas. SIN detergente.", "Vaciar del todo, sacar el barro y enjuagar."]],
    ["Paso 2 · Desinfección", ["Cargar agua de red SOLO hasta el 20 % del tanque (un quinto de la altura): tanque de 1.000 L → 200 L de agua. No se llena.", "En esa agua, agregar lavandina al 5,5 %: 2 mL por cada litro de agua cargada (110 ppm). Tanque de 1.000 L → 200 L de agua → 400 mL de lavandina; de 2.750 L → 550 L → 1.100 mL.", "Cerrar la entrada y dejar todo cerrado mínimo 3 horas (mejor 6)."]],
    ["Paso 3 · Enjuague", ["Abrir todas las canillas hasta vaciar el agua con cloro.", "Abrir la entrada y dejar correr hasta que el olor y el sabor a cloro sean aceptables.", "Tapar bien el tanque (no sirve lona ni nylon).", "El cloro no se mide acá: lo mide Saneamiento (DPSB) cuando toma la muestra.", "Completar y firmar el F-AGU-01-T y sacarle una foto acá, en «Registrar una limpieza»."]],
    ["Relevamiento cada 6 meses (no es la limpieza)", ["Mirar cada tanque (tapa, fisuras, óxido, barro, olor, bichos) y cargarlo en «📋 Relevamiento». Si no se saben los litros, elegir el tamaño más parecido (queda como estimado). Si hay barro, olor, agua turbia o bichos, hay que limpiarlo aunque no toque."]],
  ];
  tqBox().innerHTML = `<button type="button" class="ext-quitar tq-volver" data-tq="volver">← Volver</button>
    <div class="step-title" style="font-size:1.25rem">Cómo se limpia un tanque</div><div class="step-sub">Resumen de nuestro protocolo POE-AGU-001 (Higiene y Seguridad HZT/HMH). El detalle está en el F-AGU-01-T.</div>` +
    pasos.map(([t, l]) => `<div class="ext-card"><h4>${t}</h4><ol class="tq-ol">${l.map(x => "<li>" + escX(x) + "</li>").join("")}</ol></div>`).join("") +
    tqBotonesDoc().replace(/<button[^]*?<\/button>/, "") +
    `<a class="ext-editar tq-doc" href="${TQ_POE_URL}" target="_blank" rel="noopener">📘 Ver el POE-AGU-001 completo (necesita señal)</a>`;
  tqBind(tqBox());
}

// ---------- formularios
function tqFormVacio(accion, t) {
  const f = { accion: accion, codigo: t ? t.codigo : "", lugar: tq.lugar, uid: "TQ" + Date.now() + Math.floor(Math.random() * 1000), FECHA: tqHoy(), datos: {}, fotos: [], obs: "" };
  if (accion === "alta" || accion === "insp") { TQ_PREGS.forEach(([k]) => f.datos[k] = null); f.datos.TAPA = accion === "insp" && t ? (TQ_OPC.TAPA.indexOf(t.tapa) >= 0 ? t.tapa : null) : null; f.datos.CLORO_MG_L = ""; }
  if (accion === "alta") Object.assign(f.datos, { UBICACION: "", TIPO: null, USO: "Consumo humano", CAPACIDAD_L: "", MATERIAL: null, ACCESO: null, ULTIMA_LIMPIEZA: "" });
  if (accion === "limp") {
    Object.assign(f.datos, { HORA_CORTE: "", HORA_REHABILITACION: "", HORAS_CERRADO: "", VOLUMEN_L: "", LAVANDINA_ML: "", TAPA: t && TQ_OPC.TAPA.indexOf(t.tapa) >= 0 ? t.tapa : null, MUESTRA_TOMADA: null, capacidad: t ? t.capacidad : "", DOSIS_OK: true });
    // 26/11/2026: se pueden cargar juntos todos los tanques que se limpiaron (desde el botón del lugar vienen todos tildados)
    f.codigos = t ? [t.codigo] : (tq.lugar ? tqReales(tq.lugar.id).map(x => x.codigo) : []);
    f.CLORACION_OTRO_DIA = false; f.FECHA_CLORACION = "";   // 26/11/2026 (Belén): la limpieza se termina en el día; solo una cloración puede ser otro día
  }
  if (accion === "edit") Object.assign(f.datos, { UBICACION: t.ubicacion || "", TIPO: t.tipo || null, USO: t.uso || null, CAPACIDAD_L: t.capacidad || "", MATERIAL: t.material || null, ACCESO: t.acceso || null, FUERA: false });
  return f;
}
// tanques elegidos en la limpieza (formularios guardados antes del 26/11/2026 no tienen la lista: se usa el código)
const tqSel = (f) => Array.isArray(f.codigos) ? f.codigos : (f.codigo ? [f.codigo] : []);
// dosis de nuestro método: agua al 20 % de la capacidad y 2 mL de lavandina 5,5 % por litro (110 ppm)
const tqDosis = (cap) => cap ? { agua: Math.round(cap * 0.2), lav: Math.round(cap * 0.2) * 2 } : null;
function tqAbrirForm(accion, t) { tq.form = tqFormVacio(accion, t); tqBorradorGuardar(); tqRender(); screensEl.scrollTop = 0; }
const TQ_TITULO = { alta: "Agregar un tanque o cisterna", insp: "Relevamiento del tanque (revisión sin limpiar)", limp: "Registrar una limpieza", edit: "Corregir los datos" };

function tqFaltan(f) {
  const d = f.datos, x = [];
  if (f.accion === "alta" || f.accion === "edit") {
    if (!String(d.UBICACION || "").trim()) x.push("dónde está");
    if (!d.TIPO) x.push("tipo"); if (!d.USO) x.push("uso");
    if (!tqNum(d.CAPACIDAD_L)) x.push("capacidad"); if (!d.ACCESO) x.push("acceso");
  }
  if (f.accion === "alta" || f.accion === "insp") {
    if (!d.TAPA) x.push("tapa");
    const sin = TQ_PREGS.filter(([k]) => !d[k]).length; if (sin) x.push(sin === 1 ? "1 pregunta" : sin + " preguntas");
    if (!f.fotos.length) x.push("una foto");
  }
  if (f.accion === "limp") {
    if (!tqSel(f).length) x.push("qué tanques limpiaste");
    if (f.CLORACION_OTRO_DIA && !f.FECHA_CLORACION) x.push("día de la cloración");
    if (f.CLORACION_OTRO_DIA && f.FECHA_CLORACION && f.FECHA && f.FECHA_CLORACION < f.FECHA) x.push("la cloración tiene que ser el mismo día de la limpieza o después");
    if (!d.HORAS_CERRADO) x.push("horas cerrado");
    if (!d.TAPA) x.push("tapa");   // 02/11/2026: la foto del F-AGU-01-T es opcional por ahora (pedido de Belén)
    if (!f.todo) x.push("si pudiste hacer todo");
    if (f.todo === "no") { if (!f.noQue) x.push("qué no pudiste hacer"); else if (!f.noPor) x.push("por qué"); else if (String(f.noTxt || "").trim().length < 4) x.push("escribí qué pasó"); }
  }
  if (!f.FECHA) x.push("fecha");
  if (f.accion !== "edit") { const hz = horarioTareaFalta(d.hora_inicio, d.hora_fin); if (hz) x.push(hz); }
  return x;
}
// 03/11/2026 (Belén): si no saben cuántos litros tiene, eligen el tamaño más parecido y queda como ESTIMADA.
const TQ_CAP_EST = ["500", "750", "1000", "1100", "2500", "5000", "10000"];
function tqCapBloque(d, titulo) {
  return `<div class="ext-preg">${titulo || "Capacidad (litros)"}</div><input class="ext-inp" inputmode="numeric" data-dato="CAPACIDAD_L" value="${escX(d.CAPACIDAD_L || "")}" placeholder="Ej.: 1100 (el número que dice el tanque)">
    <div class="step-sub" style="margin-top:6px">¿No sabés cuántos litros tiene? Tocá el tamaño más parecido: queda anotado como <b>estimado</b>.</div>
    <div class="ext-opc tq-capest">${TQ_CAP_EST.map(v => `<button type="button" class="${d.CAP_EST && String(d.CAPACIDAD_L) === v ? "on" : ""}" data-capest="${v}">${Number(v).toLocaleString("es-AR")} L</button>`).join("")}</div>
    <label class="ext-chk"><input type="checkbox" data-dato="CAP_EST"${d.CAP_EST ? " checked" : ""}> Es un número estimado (no se sabe el exacto)</label>`;
}
const tqSinDato = v => !v || /^s\/d/i.test(String(v)) || String(v) === "Otro";
function tqOpc(campo, valores, actual) { return `<div class="ext-opc" data-campo="${campo}">${valores.map(v => `<button type="button" class="${actual === v ? "on" : ""}" data-valor="${escX(v)}">${escX(v)}</button>`).join("")}</div>`; }
function tqRenderForm() {
  const f = tq.form, d = f.datos, box = tqBox(), t = tqTanques().find(x => x.codigo === f.codigo);
  let h = `<button type="button" class="ext-quitar tq-volver" data-f="cancelar">← Cancelar</button>
    <div class="step-title" style="font-size:1.25rem">${TQ_TITULO[f.accion]}</div>
    <div class="step-sub">${escX(f.lugar ? f.lugar.nombre : "")}${t ? " · " + escX(t.codigo) + " · " + escX(t.ubicacion || "") : ""}</div><div class="ext-card tq">`;
  if (f.accion === "limp") {
    // 26/11/2026: ¿qué tanques limpiaste? (todos los del lugar; se destilda el que no se limpió)
    const R = f.lugar ? tqReales(f.lugar.id) : [], sel = tqSel(f);
    if (R.length > 1 || (R.length === 1 && !sel.length)) h += `<div class="ext-preg">¿Qué tanques limpiaste?</div><div class="step-sub">Tildá todos los que limpiaste en esta tarea. Si alguno no se limpió, destildalo.</div>` +
      R.map(x => `<label class="ext-chk"><input type="checkbox" data-tqsel="${escX(x.codigo)}"${sel.indexOf(x.codigo) >= 0 ? " checked" : ""}> <b>${escX(x.codigo)}</b>${x.tipo && !/^s\/d/i.test(x.tipo) ? " · " + escX(x.tipo) : ""}${Number(x.capacidad) ? " · " + escX(Number(x.capacidad).toLocaleString("es-AR") + " L") : ""} · ${escX(x.ubicacion || "s/d")}</label>`).join("") +
      `<div class="step-sub" style="margin:6px 0 12px">¿Limpiaste un tanque que no está en esta lista? Cancelá y agregalo primero con «➕ Agregar un tanque que NO está en la lista».</div>`;
    h += `<div class="ext-preg">¿Qué día hiciste la limpieza?</div><input class="ext-inp" type="date" data-dato="FECHA" value="${escX(f.FECHA)}" max="${tqHoy()}">
      <div class="step-sub">La limpieza se empieza y se termina el mismo día.</div>
      <label class="ext-chk"><input type="checkbox" data-dato="CLORACION_OTRO_DIA"${f.CLORACION_OTRO_DIA ? " checked" : ""}> Se hizo una cloración otro día (después de la limpieza)</label>` +
      (f.CLORACION_OTRO_DIA ? `<div class="ext-preg">¿Qué día se hizo la cloración?</div><input class="ext-inp" type="date" data-dato="FECHA_CLORACION" value="${escX(f.FECHA_CLORACION || "")}" min="${escX(f.FECHA || "")}" max="${tqHoy()}">` : "");
  } else h += `<div class="ext-preg">Fecha</div><input class="ext-inp" type="date" data-dato="FECHA" value="${escX(f.FECHA)}" max="${tqHoy()}">`;
  if (f.accion === "alta" || f.accion === "edit") {
    h += `<div class="ext-preg">¿Dónde está exactamente?</div><input class="ext-inp" data-dato="UBICACION" value="${escX(d.UBICACION)}" placeholder="Ej.: techo del edificio principal, patio del fondo"><div class="step-sub">Solo dónde está este tanque. Si hay más tanques o una cisterna, agregá cada uno aparte con «Agregar un tanque o cisterna».</div>
      <div class="ext-preg">Tipo</div>${tqOpc("TIPO", TQ_OPC.TIPO, d.TIPO)}
      <div class="ext-preg">¿Para qué se usa el agua?</div>${tqOpc("USO", TQ_OPC.USO, d.USO)}
      ${tqCapBloque(d)}
      <div class="ext-preg">Material (si se sabe)</div>${tqOpc("MATERIAL", TQ_OPC.MATERIAL, d.MATERIAL)}
      <div class="ext-preg">¿Cómo se llega?</div>${tqOpc("ACCESO", TQ_OPC.ACCESO, d.ACCESO)}`;
    if (f.accion === "alta") h += `<div class="ext-preg">Última limpieza (si se sabe)</div><input class="ext-inp" type="date" data-dato="ULTIMA_LIMPIEZA" value="${escX(d.ULTIMA_LIMPIEZA)}" max="${tqHoy()}">`;
    if (f.accion === "edit") h += `<label class="ext-chk"><input type="checkbox" data-dato="FUERA"${d.FUERA ? " checked" : ""}> Este tanque ya no se usa (fuera de uso)</label>`;
  }
  if (f.accion === "insp" && t && (!tqNum(t.capacidad) || tqSinDato(t.tipo) || tqSinDato(t.acceso))) {
    h += `<h4 style="margin-top:16px">Datos que faltan de este tanque</h4><div class="step-sub">Si los sabés, completalos ahora (no es obligatorio).</div>` +
      (!tqNum(t.capacidad) ? tqCapBloque(d) : "") + (tqSinDato(t.tipo) ? `<div class="ext-preg">Tipo</div>${tqOpc("TIPO", TQ_OPC.TIPO, d.TIPO)}` : "") +
      (tqSinDato(t.acceso) ? `<div class="ext-preg">¿Cómo se llega?</div>${tqOpc("ACCESO", TQ_OPC.ACCESO, d.ACCESO)}` : "");
  }
  if (f.accion === "alta" || f.accion === "insp") {
    h += `<h4 style="margin-top:16px">${f.accion === "alta" ? "¿Cómo está?" : "Mirá el tanque y contestá"}</h4><div class="ext-preg">¿Cómo está la tapa?</div>${tqOpc("TAPA", TQ_OPC.TAPA, d.TAPA)}`;
    TQ_PREGS.forEach(([k, preg, bien]) => {
      const mal = d[k] && d[k] !== bien;
      h += `<div class="ext-preg">${preg}</div><div class="sino tq-sino" data-campo="${k}"><button type="button" class="${d[k] === "Sí" ? "on" : ""}" data-valor="Sí">Sí</button><button type="button" class="${d[k] === "No" ? "on" : ""}" data-valor="No">No</button></div>` +
        (mal ? `<small class="ext-vto ${TQ_LIMPIAR.indexOf(k) >= 0 ? "er" : "wa"}">${TQ_LIMPIAR.indexOf(k) >= 0 ? "⚠️ Hay que limpiarlo aunque no toque" : "⚠️ Necesita arreglo: anotalo en Observaciones"}</small>` : "");
    });
  }
  if (f.accion === "limp") {
    const sel = tqSel(f), uno = sel.length === 1 ? tqTanques().find(x => x.codigo === sel[0]) : null;
    if (uno && !tqNum(uno.capacidad)) h += `<div class="tq-info">Este tanque no tiene cargados los litros: completalos para calcular la lavandina.</div>` + tqCapBloque(d, "¿De cuántos litros es el tanque?");
    h += `<div class="tq-info">Usá el F-AGU-01-T impreso y seguí los pasos. Para desinfectar se carga <b>solo el 20 % del tanque</b> y en esa agua va la lavandina al 5,5 %: <b>2 mL por cada litro de agua</b> (110 ppm).` +
      (sel.length ? `<br>` + sel.map(c => { const x = tqTanques().find(y => y.codigo === c), cap = tqNum(x && x.capacidad) || (uno ? tqNum(d.CAPACIDAD_L) : null), dz = tqDosis(cap); return `· <b>${escX(c)}</b>: ` + (dz ? `${cap.toLocaleString("es-AR")} L → <b>${dz.agua.toLocaleString("es-AR")} L de agua y ${dz.lav.toLocaleString("es-AR")} mL de lavandina</b>` : `no tiene cargados los litros`); }).join("<br>") : "") + `</div>
      <div class="tq-dos"><div><div class="ext-preg">Hora de corte</div><input class="ext-inp" type="time" data-dato="HORA_CORTE" value="${escX(d.HORA_CORTE)}"></div>
      <div><div class="ext-preg">Hora en que volvió el agua</div><input class="ext-inp" type="time" data-dato="HORA_REHABILITACION" value="${escX(d.HORA_REHABILITACION)}"></div></div>
      <div class="ext-preg">¿Cuántas horas quedó cerrado con la lavandina?</div>${tqOpc("HORAS_CERRADO", ["3", "4", "5", "6", "Más de 6"], d.HORAS_CERRADO)}
      <label class="ext-chk"><input type="checkbox" data-dato="DOSIS_OK"${d.DOSIS_OK ? " checked" : ""}> Usé el agua y la lavandina que dice arriba${sel.length > 1 ? " en cada tanque" : ""}</label>`;
    if (!d.DOSIS_OK) {
      const dz = uno ? tqDosis(tqNum(uno.capacidad) || tqNum(d.CAPACIDAD_L)) : null;
      h += `<div class="step-sub">Anotá lo que usaste${sel.length > 1 ? " (en total o por tanque, contalo en Observaciones)" : ""}:</div>
      <div class="tq-dos"><div><div class="ext-preg">Litros de agua que cargaste</div><input class="ext-inp" inputmode="decimal" data-dato="VOLUMEN_L" value="${escX(d.VOLUMEN_L)}" placeholder="${dz ? "Ej.: " + dz.agua : "Ej.: 200"}"></div>
      <div><div class="ext-preg">mL de lavandina que usaste</div><input class="ext-inp" inputmode="decimal" data-dato="LAVANDINA_ML" value="${escX(d.LAVANDINA_ML)}" placeholder="${dz ? "Ej.: " + dz.lav : "Ej.: 400"}"></div></div>`;
    }
    h += `<div class="ext-preg">¿Cómo quedó la tapa?</div>${tqOpc("TAPA", TQ_OPC.TAPA, d.TAPA)}
      <div class="ext-preg">Análisis de laboratorio (lo pide Higiene y Seguridad)</div>${tqOpc("MUESTRA_TOMADA", TQ_OPC.MUESTRA_TOMADA, d.MUESTRA_TOMADA)}`;
  }
  if (f.accion === "limp") {
    const bt = (campo, op) => `<div class="tq-nobtn">${op.map(([e, t]) => `<button type="button" class="${f[campo] === t ? "on" : ""}" data-no="${campo}" data-valor="${escX(t)}"><span>${e}</span>${escX(t)}</button>`).join("")}</div>`;
    h += `<div class="tq-todo"><div class="ext-preg" style="font-size:1.15rem">¿Pudiste hacer todo?</div>
      <div class="tq-sino2"><button type="button" class="${f.todo === "si" ? "on si" : ""}" data-todo="si">✅ Sí</button><button type="button" class="${f.todo === "no" ? "on no" : ""}" data-todo="no">❌ No</button></div>`;
    if (f.todo === "no") {
      h += `<div class="ext-preg">1 · ¿Qué no pudiste hacer?</div>` + bt("noQue", TQ_NO_QUE);
      if (f.noQue) h += `<div class="ext-preg">2 · ¿Por qué?</div>` + bt("noPor", TQ_NO_POR);
      if (f.noQue && f.noPor) h += `<div class="ext-preg">3 · 📷 Sacale una foto · hasta 5</div><div class="foto-grid" id="tqNoFotoGrid"></div>
        <div class="ext-preg">¿Qué pasó?</div><textarea class="ext-com" rows="3" data-dato="noTxt" placeholder="Ej.: el flexible de la canilla de enfermería está roto">${escX(f.noTxt || "")}</textarea>`;
    }
    h += `</div>`;
  }
  if (f.accion !== "edit") {
    const tit = f.accion === "limp" ? "Foto del F-AGU-01-T firmado (opcional por ahora)" : "Fotos del tanque (de afuera y, si se puede, de adentro)";
    h += `<div class="ext-preg" style="margin-top:16px">${tit} · hasta 5</div><div class="foto-grid" id="tqFotoGrid"></div>`;
  }
  if (f.accion !== "edit") h += horarioTareaHtml(d.hora_inicio, d.hora_fin);   // 27/11/2026: horario de cada tarea
  h += `<div class="ext-preg" style="margin-top:16px">Observaciones${f.accion === "edit" ? "" : " (opcional)"}</div><textarea class="ext-com" rows="3" data-dato="obs" placeholder="Lo que quieras contar">${escX(f.obs)}</textarea>`;
  const faltan = tqFaltan(f);
  h += `<button type="button" class="ext-listo" data-f="guardar"${faltan.length ? " disabled" : ""}>${faltan.length ? "Falta: " + escX(faltan.join(", ")) : "Listo, guardar"}</button></div>`;
  box.innerHTML = h;
  if (f.accion !== "edit") tqPintarFotos();
  if (f.accion === "limp" && f.todo === "no" && f.noQue && f.noPor) tqPintarFotosNo();
  box.querySelectorAll("[data-todo]").forEach(b => b.onclick = () => { f.todo = b.dataset.todo; if (f.todo === "si") { f.noQue = ""; f.noPor = ""; } tqBorradorGuardar(); const y = screensEl.scrollTop; tqRenderForm(); screensEl.scrollTop = y; });
  box.querySelectorAll("[data-no]").forEach(b => b.onclick = () => { f[b.dataset.no] = b.dataset.valor; tqBorradorGuardar(); const y = screensEl.scrollTop; tqRenderForm(); screensEl.scrollTop = y; });
  // eventos
  box.querySelectorAll("[data-dato]").forEach(i => {
    const k = i.dataset.dato, poner = () => { const v = i.type === "checkbox" ? i.checked : i.value; if (k === "FECHA") f.FECHA = v; else if (k === "FECHA_CLORACION") f.FECHA_CLORACION = v; else if (k === "noTxt") f.noTxt = v; else if (k === "CLORACION_OTRO_DIA") { f.CLORACION_OTRO_DIA = v; if (!v) f.FECHA_CLORACION = ""; } else if (k === "obs") f.obs = v; else d[k] = v; };
    i.oninput = () => { poner(); tqBorradorProgramar(); tqActualizarBoton(); };
    i.onchange = () => { poner(); tqBorradorGuardar(); tqActualizarBoton(); if (/CLORO|DOSIS_OK|FECHA|CLORACION/.test(k)) { const y = screensEl.scrollTop; tqRenderForm(); screensEl.scrollTop = y; } };   // aviso de cloro fuera de rango; dosis; fechas
  });
  box.querySelectorAll("[data-tqsel]").forEach(i => i.onchange = () => {
    const c = i.dataset.tqsel, s = tqSel(f).filter(x => x !== c); if (i.checked) s.push(c);
    const orden = (f.lugar ? tqReales(f.lugar.id) : []).map(x => x.codigo); f.codigos = orden.filter(x => s.indexOf(x) >= 0);
    f.codigo = f.codigos.length === 1 ? f.codigos[0] : "";
    tqBorradorGuardar(); const y = screensEl.scrollTop; tqRenderForm(); screensEl.scrollTop = y;
  });
  box.querySelectorAll("[data-capest]").forEach(b => b.onclick = () => { d.CAPACIDAD_L = b.dataset.capest; d.CAP_EST = true; tqBorradorGuardar(); const y = screensEl.scrollTop; tqRenderForm(); screensEl.scrollTop = y; });
  box.querySelectorAll(".ext-opc[data-campo] button, .sino[data-campo] button").forEach(b => b.onclick = () => {
    const k = b.parentElement.dataset.campo; d[k] = d[k] === b.dataset.valor && b.parentElement.classList.contains("ext-opc") && ["MATERIAL", "MUESTRA_TOMADA"].indexOf(k) >= 0 ? null : b.dataset.valor;
    tqBorradorGuardar(); const y = screensEl.scrollTop; tqRenderForm(); screensEl.scrollTop = y;
  });
  box.querySelector('[data-f="cancelar"]').onclick = () => { if (tqEmpezado(f) && !confirm("¿Salir sin guardar? Se borra lo que cargaste en este formulario.")) return; tq.form = null; tqBorradorBorrar(); tqRender(); };
  box.querySelector('[data-f="guardar"]').onclick = tqGuardar;
}
function tqActualizarBoton() { const b = tqBox().querySelector('[data-f="guardar"]'); if (!b) return; const x = tqFaltan(tq.form); b.disabled = !!x.length; b.textContent = x.length ? "Falta: " + x.join(", ") : "Listo, guardar"; }
function tqEmpezado(f) { return !!f && (f.fotos.length > 0 || !!f.obs.trim() || f.accion === "edit" || TQ_PREGS.some(([k]) => f.datos[k]) || !!String(f.datos.UBICACION || f.datos.HORAS_CERRADO || f.datos.VOLUMEN_L || "").trim()); }

// fotos (hasta 5; usa la compresión y el selector cámara / galería de app.js)
const tqFotoInput = document.createElement("input");
tqFotoInput.type = "file"; tqFotoInput.accept = "image/*"; tqFotoInput.setAttribute("capture", "environment"); tqFotoInput.style.display = "none";
document.body.appendChild(tqFotoInput);
tqFotoInput.addEventListener("change", (e) => { const fs = Array.from(e.target.files || []); tqFotoInput.value = ""; if (fs.length && tq.form) agregarFotos(tq.form.fotos, fs, () => { tqPintarFotos(); tqActualizarBoton(); tqBorradorGuardar(); }); });
function tqPintarFotos() {
  const g = document.getElementById("tqFotoGrid"); if (!g || !tq.form) return;
  const F = tq.form.fotos;
  g.innerHTML = F.map((u, i) => `<div class="foto-slot filled"><img src="${u}" alt="foto ${i + 1}"><button type="button" class="foto-remove" data-i="${i}">×</button></div>`).join("") +
    (F.length < 5 ? `<button type="button" class="foto-slot add"><span>+</span><small>${F.length}/5</small></button>` : "");
  g.querySelectorAll(".foto-remove").forEach(b => b.onclick = (e) => { e.stopPropagation(); F.splice(Number(b.dataset.i), 1); tqPintarFotos(); tqActualizarBoton(); tqBorradorGuardar(); });
  const add = g.querySelector(".foto-slot.add");
  if (add) add.onclick = () => { tqBorradorGuardar(); elegirOrigenFoto(tqFotoInput, true, fs => agregarFotos(F, fs, () => { tqPintarFotos(); tqActualizarBoton(); tqBorradorGuardar(); })); };
}

// fotos del problema (paso 3 de «¿Pudiste hacer todo?»), aparte de las del F-AGU-01-T
const tqNoFotoInput = document.createElement("input");
tqNoFotoInput.type = "file"; tqNoFotoInput.accept = "image/*"; tqNoFotoInput.setAttribute("capture", "environment"); tqNoFotoInput.style.display = "none";
document.body.appendChild(tqNoFotoInput);
tqNoFotoInput.addEventListener("change", (e) => { const fs = Array.from(e.target.files || []); tqNoFotoInput.value = ""; if (fs.length && tq.form) { tq.form.fotosNo = tq.form.fotosNo || []; agregarFotos(tq.form.fotosNo, fs, () => { tqPintarFotosNo(); tqActualizarBoton(); tqBorradorGuardar(); }); } });
function tqPintarFotosNo() {
  const g = document.getElementById("tqNoFotoGrid"); if (!g || !tq.form) return;
  const F = tq.form.fotosNo = tq.form.fotosNo || [];
  g.innerHTML = F.map((u, i) => `<div class="foto-slot filled"><img src="${u}" alt="foto ${i + 1}"><button type="button" class="foto-remove" data-i="${i}">×</button></div>`).join("") +
    (F.length < 5 ? `<button type="button" class="foto-slot add"><span>+</span><small>${F.length}/5</small></button>` : "");
  g.querySelectorAll(".foto-remove").forEach(b => b.onclick = (e) => { e.stopPropagation(); F.splice(Number(b.dataset.i), 1); tqPintarFotosNo(); tqBorradorGuardar(); });
  const add = g.querySelector(".foto-slot.add");
  if (add) add.onclick = () => { tqBorradorGuardar(); elegirOrigenFoto(tqNoFotoInput, true, fs => agregarFotos(F, fs, () => { tqPintarFotosNo(); tqBorradorGuardar(); })); };
}

// ---------- guardar: a la cola (se manda solo con señal)
async function tqGuardar() {
  const f = tq.form, d = f.datos; if (tqFaltan(f).length) return;
  const base = { operario: currentOperario ? currentOperario.nombre : "", id_operario: currentOperario ? currentOperario.id : "", operario_acompanante: operarioAcompanante || "",
    fecha: new Date().toISOString(), FECHA: f.FECHA, hora_inicio: d.hora_inicio || "", hora_fin: d.hora_fin || "", OBSERVACIONES: f.obs.trim(), lugar_id: f.lugar ? f.lugar.id : "", lugar_nombre: f.lugar ? f.lugar.nombre : "" };
  const preg = {}; TQ_PREGS.forEach(([k]) => preg[k] = d[k]);
  let item;
  if (f.accion === "alta") item = { tipo: "alta_tanque", data: Object.assign(base, preg, { id_alta: f.uid, UBICACION: d.UBICACION.trim(), TIPO: d.TIPO, USO: d.USO, CAPACIDAD_L: String(tqNum(d.CAPACIDAD_L)), CAPACIDAD_ESTIMADA: d.CAP_EST ? "Sí" : "", MATERIAL: d.MATERIAL && d.MATERIAL !== "No sé" ? d.MATERIAL : "", ACCESO: d.ACCESO, TAPA: d.TAPA, CLORO_MG_L: d.CLORO_MG_L, ULTIMA_LIMPIEZA: d.ULTIMA_LIMPIEZA, fotos_base64: f.fotos.slice() }) };
  if (f.accion === "insp") item = { tipo: "inspeccion_tanque", data: Object.assign(base, preg, { id_insp: f.uid, CODIGO_TANQUE: f.codigo, TAPA: d.TAPA, CLORO_MG_L: d.CLORO_MG_L, fotos_base64: f.fotos.slice() }) };
  // 26/11/2026: una limpieza por cada tanque tildado (mismos datos y fotos del F-AGU-01-T); con «usé la dosis indicada»
  // se anotan el agua y la lavandina de nuestro método para cada tanque, según sus litros.
  let itemsLimp = [];
  if (f.accion === "limp") {
    const sel = tqSel(f), varios = sel.length > 1;
    const nota = [f.CLORACION_OTRO_DIA && f.FECHA_CLORACION ? "Limpieza el " + tqFecha(f.FECHA) + "; cloración el " + tqFecha(f.FECHA_CLORACION) : "",
      varios ? "Limpieza conjunta de " + sel.join(", ") : "",
      f.todo === "no" ? "PARCIAL: no se pudo «" + f.noQue + "» (" + f.noPor + "): " + String(f.noTxt || "").trim() : "", d.DOSIS_OK ? "Dosis según el método de HyS (agua al 20 % del tanque, 110 ppm)" : ""].filter(Boolean).join(" · ");
    itemsLimp = sel.map((c, i) => {
      const x = tqTanques().find(y => y.codigo === c), cap = tqNum(x && x.capacidad) || (!varios ? tqNum(d.CAPACIDAD_L) : null), dz = d.DOSIS_OK ? tqDosis(cap) : null;
      return { tipo: "limpieza_tanque", data: Object.assign({}, base, { id_limpieza: varios ? f.uid + "-" + (i + 1) : f.uid, CODIGO_TANQUE: c, HORA_CORTE: d.HORA_CORTE, HORA_REHABILITACION: d.HORA_REHABILITACION, HORAS_CERRADO: d.HORAS_CERRADO,
        VOLUMEN_L: d.DOSIS_OK ? (dz ? String(dz.agua) : "") : d.VOLUMEN_L, LAVANDINA_ML: d.DOSIS_OK ? (dz ? String(dz.lav) : "") : d.LAVANDINA_ML, TAPA: d.TAPA, MUESTRA_TOMADA: d.MUESTRA_TOMADA || "",
        OBSERVACIONES: [nota, base.OBSERVACIONES].filter(Boolean).join(" · "), fotos_base64: f.fotos.slice() }) };
    });
    item = itemsLimp[0];
    // lo que no se pudo hacer va a Belén como aviso (Solicitudes a Belén › Aviso en un establecimiento), con sus fotos
    if (f.todo === "no") itemsLimp.push({ tipo: "solicitud", data: { id_solicitud: "S-" + f.uid, fecha: new Date().toISOString(), operario: base.operario, tipo: "Aviso en un establecimiento",
      id_establecimiento: base.lugar_id, establecimiento: base.lugar_nombre, que: "No se pudo: " + f.noQue + " · " + f.noPor, cantidad: "",
      detalle: String(f.noTxt || "").trim() + " · Tanques: " + sel.join(", ") + " · " + (f.FECHA_CLORACION ? "limpieza del " + tqFecha(f.FECHA) + " y cloración del " + tqFecha(f.FECHA_CLORACION) : "limpieza del " + tqFecha(f.FECHA)) + " · Aviso cargado desde Tanques y cisternas.",
      justificacion: "", fotos_base64: (f.fotosNo || []).slice(0, 5) } });
  }
  if (f.accion === "edit") item = { tipo: "editar_tanque", data: Object.assign(base, { id_edit: f.uid, CODIGO_TANQUE: f.codigo, UBICACION: d.UBICACION.trim(), TIPO: d.TIPO, USO: d.USO, CAPACIDAD_L: String(tqNum(d.CAPACIDAD_L)), CAPACIDAD_ESTIMADA: d.CAP_EST ? "Sí" : "", MATERIAL: d.MATERIAL && d.MATERIAL !== "No sé" ? d.MATERIAL : "", ACCESO: d.ACCESO, ESTADO: d.FUERA ? "Fuera de uso" : "" }) };
  // 03/11/2026: en el relevamiento o la limpieza se pueden completar los datos que le faltan al tanque (litros, tipo, acceso)
  const items = f.accion === "limp" ? itemsLimp.slice() : [item], extra = {};
  if ((f.accion === "insp" || (f.accion === "limp" && tqSel(f).length === 1)) && f.codigo) {
    if (tqNum(d.CAPACIDAD_L)) { extra.CAPACIDAD_L = String(tqNum(d.CAPACIDAD_L)); extra.CAPACIDAD_ESTIMADA = d.CAP_EST ? "Sí" : ""; }
    if (f.accion === "insp" && d.TIPO) extra.TIPO = d.TIPO; if (f.accion === "insp" && d.ACCESO) extra.ACCESO = d.ACCESO;
    if (Object.keys(extra).length) items.push({ tipo: "editar_tanque", data: Object.assign({}, base, extra, { id_edit: f.uid + "D", CODIGO_TANQUE: f.codigo }) });
  }
  const btn = tqBox().querySelector('[data-f="guardar"]'); if (btn) btn.disabled = true;
  if (!(await guardarEnCola(items))) { if (btn) btn.disabled = false; return; }
  // lo cargado se ve enseguida en la lista, aunque no haya señal
  const L = tqLocal(), resultado = f.accion === "alta" || f.accion === "insp" ? tqResultado(d) : "";
  if (f.accion === "alta") L.altas.push({ uid: f.uid, lugar_id: base.lugar_id, UBICACION: d.UBICACION.trim(), TIPO: d.TIPO, USO: d.USO, CAPACIDAD_L: String(tqNum(d.CAPACIDAD_L)), TAPA: d.TAPA, ACCESO: d.ACCESO, FECHA: f.FECHA, resultado: resultado, ULTIMA_LIMPIEZA: d.ULTIMA_LIMPIEZA });
  else if (f.accion === "limp") tqSel(f).forEach(c => { const x = L.tanques[c] = L.tanques[c] || {}; x.ultima_limpieza = f.FECHA; x.proxima_limpieza = tqMas(f.FECHA, 12); x.tapa = d.TAPA; if (c === f.codigo && extra.CAPACIDAD_L) x.capacidad = extra.CAPACIDAD_L; });
  else {
    const x = L.tanques[f.codigo] = L.tanques[f.codigo] || {};
    if (f.accion === "insp") { x.ultima_insp = f.FECHA; x.resultado_insp = resultado; x.tapa = d.TAPA; }
    if (extra.CAPACIDAD_L) x.capacidad = extra.CAPACIDAD_L; if (extra.TIPO) x.tipo = extra.TIPO; if (extra.ACCESO) x.acceso = extra.ACCESO;
    if (f.accion === "limp") { x.ultima_limpieza = f.FECHA; x.proxima_limpieza = tqMas(f.FECHA, 12); x.tapa = d.TAPA; }
    if (f.accion === "edit") { Object.assign(x, { ubicacion: d.UBICACION.trim(), tipo: d.TIPO, uso: d.USO, capacidad: String(tqNum(d.CAPACIDAD_L)), material: d.MATERIAL || "", acceso: d.ACCESO }); if (d.FUERA) x.fuera = true; }
  }
  (f.accion === "limp" ? tqSel(f) : [f.codigo]).forEach(c => { if (L.tanques[c]) L.tanques[c].t = Date.now(); });
  tqLocalGuardar(L);
  await tqBorradorBorrar();
  tq.aviso = (f.accion === "alta" ? "Tanque agregado" : f.accion === "insp" ? "Revisión guardada" + (resultado !== "Conforme" ? ": " + resultado.toLowerCase() : ": conforme") : f.accion === "limp" ? (f.todo === "no" ? "Limpieza guardada como PARCIAL y aviso enviado a Belén" : tqSel(f).length > 1 ? "Limpieza guardada en " + tqSel(f).length + " tanques (" + tqSel(f).join(", ") + ")" : "Limpieza guardada") : "Corrección guardada") +
    (navigator.onLine ? " · se está enviando." : " · se envía sola cuando haya señal.");
  tq.form = null; tq.vista = "lugar"; tq.codigo = null; tqRender(); screensEl.scrollTop = 0; tqPintarHome();
  trySync();
}
function tqResultado(d) {
  const lim = TQ_LIMPIAR.some(k => d[k] === "Sí") || (String(d.CLORO_MG_L || "").trim() !== "" && tqNum(d.CLORO_MG_L) !== null && (tqNum(d.CLORO_MG_L) < 0.2 || tqNum(d.CLORO_MG_L) > 2));
  const rep = d.TAPA !== "Sí, en condiciones" || TQ_PREGS.some(([k, , bien]) => TQ_LIMPIAR.indexOf(k) < 0 && d[k] !== bien);
  return lim && rep ? "Requiere limpieza y reparación" : lim ? "Requiere limpieza" : rep ? "Requiere reparación" : "Conforme";
}

// ---------- borrador: lo que se está cargando queda en el celular (fotos incluidas), por si la app se cierra con la cámara
const TQB_DB = "mipyv_tanques_borrador", TQB_ST = "b";
function tqbAbrir() { return new Promise((res, rej) => { if (!("indexedDB" in window)) return rej(new Error("sin IndexedDB")); const r = indexedDB.open(TQB_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(TQB_ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function tqbTx(modo, fn) { const db = await tqbAbrir(); return new Promise((res, rej) => { const tx = db.transaction(TQB_ST, modo), st = tx.objectStore(TQB_ST); let out; fn(st, v => out = v); tx.oncomplete = () => { db.close(); res(out); }; tx.onerror = () => { db.close(); rej(tx.error); }; }); }
let tqbTimer = null;
function tqBorradorProgramar() { clearTimeout(tqbTimer); tqbTimer = setTimeout(tqBorradorGuardar, 500); }
async function tqBorradorGuardar() {
  if (!tq.form) return;
  try { await tqbTx("readwrite", st => st.put({ form: tq.form, operario: currentOperario, acompanante: operarioAcompanante, guardado: Date.now() }, "form")); } catch (e) { /* sin IndexedDB */ }
}
async function tqBorradorBorrar() { clearTimeout(tqbTimer); try { await tqbTx("readwrite", st => st.delete("form")); } catch (e) { } tqPintarHome(); tqAvisoHome(); }
async function tqBorradorLeer() { try { const b = await tqbTx("readonly", (st, set) => { const r = st.get("form"); r.onsuccess = () => set(r.result); }); if (b && Date.now() - b.guardado > 3 * 864e5) { await tqBorradorBorrar(); return null; } return b || null; } catch (e) { return null; } }
// aviso en el inicio para seguir con un formulario a medias
async function tqAvisoHome() {
  const av = document.getElementById("tqBorradorAviso"); if (!av) return;
  const b = currentModule ? null : await tqBorradorLeer();
  if (!b) { av.style.display = "none"; return; }
  av.innerHTML = `<div style="font-weight:700;margin-bottom:6px">⏸️ Tenés un formulario de tanques sin terminar</div><div style="margin-bottom:10px">${escX(TQ_TITULO[b.form.accion] || "")} · ${escX(b.form.lugar ? b.form.lugar.nombre : "")}${b.form.codigo ? " · " + escX(b.form.codigo) : ""}${b.form.fotos.length ? " · " + b.form.fotos.length + " foto(s)" : ""}</div>
    <button type="button" data-b="seguir" style="width:100%;font-size:17px;padding:12px;border-radius:12px;border:0;background:#0D313F;color:#fff;margin-bottom:8px">Seguir con el formulario</button>
    <button type="button" data-b="descartar" style="width:100%;font-size:15px;padding:9px;border-radius:12px;border:1px solid #8A6D00;background:#fff;color:#3B2F00">Descartarlo</button>`;
  av.querySelector('[data-b="seguir"]').onclick = () => {
    av.style.display = "none";
    currentOperario = b.operario || currentOperario; operarioAcompanante = b.acompanante || null; acompananteRespondido = true;
    enterModule("tanques"); stepIndex = stepList.indexOf("t-main"); tq.form = b.form; tq.lugar = b.form.lugar; tq.vista = "lugar"; tq.codigo = b.form.codigo || null; showStep("t-main");
  };
  av.querySelector('[data-b="descartar"]').onclick = async () => { if (!confirm("¿Descartar el formulario sin terminar? Se borra lo cargado, fotos incluidas.")) return; await tqBorradorBorrar(); };
  av.style.display = "block";
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && currentModule === "tanques") tqBorradorGuardar(); });
window.addEventListener("pagehide", () => { if (currentModule === "tanques") tqBorradorGuardar(); });

// ---------- entrada al módulo (app.js › enterModule y showStep)
function tqEntrar() { tq = { vista: "lugares", lugar: null, codigo: null, form: null, aviso: "" }; }

// al cargar: copia guardada del catálogo
try { const g = JSON.parse(localStorage.getItem("mipyv_catalogos_v1") || "null"); if (g && g.catalogos && g.catalogos.tanques) TANQUES_CAT = g.catalogos.tanques; } catch (e) { }
tqPintarHome();
tqAvisoHome();
