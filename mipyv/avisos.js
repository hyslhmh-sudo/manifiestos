// ============================================================
// CASOS PARA REVISAR Y SOLICITUDES A BELÉN (25/10/2026, pedido de Belén)
// - Casos: cuando una intervención está por vencer (3 días o menos) o ya venció, la pantalla de inicio
//   lo muestra en rojo y pide indicar el cierre: Resuelto o No resuelto (el biocida no hizo efecto,
//   faltan herramientas o insumos, u otro motivo que hay que explicar).
// - Solicitudes a Belén (la app solo las envía; el estado y la respuesta los ve solo HyS en el portal): reiterar pedidos de biocidas (cuál y cuánto) o EPP, pedir que se gestione un
//   aviso en un establecimiento (hospital, dependencia o CAPS) o dejar registro de una novedad, con hasta 5 fotos.
//   No son urgencias: quedan registradas para que Belén las gestione.
// Todo pasa por la misma cola que las visitas: si no hay señal, se guarda y se envía después.
// El servidor (Casos_Solicitudes_MIPyV.gs) manda la lista de casos y de solicitudes junto con los catálogos.
// ============================================================
// ---------- Mensaje de HyS que se lee una vez (27/11/2026; 26/12/2026: solo para quien va dirigido, pedido de Belén) ----------
// Arriba de todo en el inicio hasta que toca «Entendido»; después no vuelve a aparecer en ese celular.
// «para»: id de la persona (hoja operarios). Para otro mensaje: cambiar el id, el destinatario y los puntos.
var AV_NOTA_UNA_VEZ = { id: "paulo-2026-12-27", para: "paulo", titulo: "📢 Paulo: tarea urgente", puntos: [
  { emo: "🧯", titulo: "Extintores", fecha: "Hasta el martes 5 de enero", texto: "Mirá los que ya están en «Extintores cargados» y cargá los que faltan." },
  { emo: "💧", titulo: "Tanques, en el mismo viaje", fecha: "Donde falte el relevamiento", texto: "Cuando termines los extintores de un lugar, fijate en «Tanques y cisternas» si falta el relevamiento y hacelo. No subas solo, ni con viento, lluvia o piso mojado. Si no es seguro, no subas y avisá." } ], pie: "Gracias. Belén" };
var AV_NOTA_KEY = "mipyv_nota_una_vez_v1";
function avNotaUnaVez() {
  const N = AV_NOTA_UNA_VEZ;
  if (!N || (N.para && (typeof accesoOperarioId !== "function" || accesoOperarioId() !== N.para))) return "";
  const vistas = avLeer(AV_NOTA_KEY, {}); if (vistas[N.id]) return "";
  setTimeout(() => { const b = document.getElementById("avNotaOk"); if (b) b.onclick = () => { const v = avLeer(AV_NOTA_KEY, {}); v[N.id] = new Date().toISOString(); avGuardar(AV_NOTA_KEY, v); avisosPintar(); }; }, 0);
  return `<div style="background:#FDECEC;color:#1A1A1A;border:2px solid #B3261E;border-radius:14px;padding:14px;margin:0 0 14px"><div style="color:#B3261E;font-weight:800;font-size:1.2rem">${avEsc(N.titulo)}</div>` +
    N.puntos.map((x, i) => `<div style="display:flex;gap:10px;background:#fff;border-radius:12px;padding:12px;margin-top:10px"><span style="font-size:1.8rem;line-height:1.1">${x.emo}</span><div><b style="font-size:1.08rem">${N.puntos.length > 1 ? i + 1 + ". " : ""}${avEsc(x.titulo)}</b><div style="color:#B3261E;font-weight:700;margin:2px 0 4px">${avEsc(x.fecha)}</div><div>${avEsc(x.texto)}</div></div></div>`).join("") +
    `<div style="margin-top:10px">${avEsc(N.pie)}</div><button type="button" id="avNotaOk" style="width:100%;margin-top:10px;background:#B3261E;color:#fff;border:0;border-radius:12px;padding:14px;font:inherit;font-weight:700;font-size:1.05rem">Entendido</button></div>`;
}

const AVISOS_KEY = "mipyv_avisos_v1";            // copia de casos y solicitudes que mandó la planilla
const AVISOS_CERRADOS_KEY = "mipyv_casos_cerrados_v1";   // cierres enviados desde este celular (se ocultan al toque)
const AVISOS_YO_KEY = "mipyv_operario_v1";
const MOTIVOS_NR = [
  { id: "El biocida no hizo efecto", emoji: "🧪", t: "El biocida no hizo efecto" },
  { id: "Falta de herramientas o insumos (biocidas)", emoji: "🧰", t: "Faltan herramientas o insumos (biocidas)" },
  { id: "Otro", emoji: "✏️", t: "Otro motivo (explicar)" },
];
const HERRAMIENTAS = ["Pala", "Pico", "Escalera", "Balde", "Espátula", "Rastrillo", "Escobillón", "Escoba", "Carretilla", "Tijera de podar", "Serrucho", "Machete",
  "Azada", "Horquilla", "Manguera", "Varilla para destapar", "Sopapa", "Mochila pulverizadora", "Linterna", "Alargue", "Bolsas de consorcio", "Otra"];
const TIPOS_SOL = [
  { id: "Biocidas", emoji: "🧪", t: "Biocidas", sub: "Qué producto y cuánto" },
  { id: "EPP", emoji: "🧤", t: "EPP", sub: "Guantes, barbijo, anteojos, ropa…" },
  { id: "Herramientas", emoji: "🛠️", t: "Herramientas", sub: "Pala, pico, escalera, balde…" },
  { id: "Aviso en un establecimiento", emoji: "📢", t: "Aviso en un lugar", sub: "Que se avise algo en un hospital, dependencia o CAPS" },
  { id: "Novedad", emoji: "📝", t: "Novedad", sub: "Algo que viste y querés dejar registrado" },
];

const avLeer = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
const avGuardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin espacio */ } };
const avEsc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const avFecha = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "")); return m ? m[3] + "/" + m[2] : ""; };

// Lo llama actualizarCatalogosDesdePlanilla (app.js) con lo que devolvió la planilla
const AVISOS_MSJ_KEY = "mipyv_mensaje_inicio_v1"; const AVISOS_MSJ_TQ_KEY = "mipyv_mensaje_tanques_v1";   // 30/10/2026: mensaje de HyS en la pantalla de inicio (planilla › configuracion › mensaje_inicio)
function avisosDatos(datos) {
  if (datos && typeof datos.mensaje_inicio === "string") { avGuardar(AVISOS_MSJ_KEY, { texto: datos.mensaje_inicio }); avisosPintar(); }
  if (datos && typeof datos.mensaje_tanques === "string") avGuardar(AVISOS_MSJ_TQ_KEY, { texto: datos.mensaje_tanques });   // 08/11/2026: mensaje de HyS dentro de «Tanques y cisternas»
  if (!datos || !Array.isArray(datos.casos)) return;
  avGuardar(AVISOS_KEY, { fecha: new Date().toISOString(), casos: datos.casos });   // las solicitudes no vuelven a la app: su evaluación la ve solo HyS
  // los cierres que la planilla ya registró no hace falta seguir ocultándolos a mano
  const abiertos = {}; datos.casos.forEach((c) => (c.alias || [c.protocolo]).forEach((a) => (abiertos[a] = 1)));
  const cer = avLeer(AVISOS_CERRADOS_KEY, {}); Object.keys(cer).forEach((k) => { if (!abiertos[k] || Date.now() - cer[k] > 3 * 864e5) delete cer[k]; }); avGuardar(AVISOS_CERRADOS_KEY, cer);
  avisosPintar();
}
function avisosCasos() {
  const d = avLeer(AVISOS_KEY, { casos: [] }), cer = avLeer(AVISOS_CERRADOS_KEY, {});
  return (d.casos || []).filter((c) => !cer[c.protocolo]);
}

// ---------- Pantalla de inicio ----------
// 03/11/2026 (Belén): arriba de todo, SOLO lo urgente que falta hacer («❗ Para hacer ahora»), con los datos sincronizados:
// plagas con la 2.ª visita vencida o por vencer y lugares con tanques para limpiar. Después, en cada tarjeta, el estado
// en palabras simples: ✅ hecho · ⏳ en curso · ❗ falta hacer.
function avisosPintar() {
  const box = document.getElementById("avisosHome"); if (!box) return;
  const casos = avisosCasos(), urg = casos.filter((c) => c.urgente).sort((a, b) => a.dias - b.dias);
  const tq = typeof tqUrgentes === "function" ? tqUrgentes() : [];
  const ext = avExtPendientes();
  const tqr = avTanquesPorRelevar();
  const edp = typeof edPendientes === "function" ? edPendientes() : [];   // 03/11/2026: relevamiento de edificios que pidió la Dirección
  const items = urg.map((c, i) => `<button type="button" class="av-item" data-av="caso" data-i="${i}"><span class="av-emo">🐜</span><span><b>${avEsc(c.establecimiento)} · ${avEsc(c.tipo_plaga || "plaga")}</b><small>${c.dias < 0 ? "La 2.ª visita venció hace " + -c.dias + (c.dias === -1 ? " día" : " días") : c.dias === 0 ? "La 2.ª visita vence hoy" : "La 2.ª visita vence en " + c.dias + (c.dias === 1 ? " día" : " días")} · tocá para volver o cerrar el caso</small></span></button>`)
    // 03/11/2026 (Belén: «resumir lo del agua sin desaparecerlo»): un solo renglón para los tanques, con los lugares
    .concat(tq.length ? [`<button type="button" class="av-item" data-av="tq"><span class="av-emo">💧</span><span><b>Tanques · limpiar en ${tq.length === 1 ? "1 lugar" : tq.length + " lugares"}</b><small>${tq.map((x) => avEsc(x.lugar.nombre) + " (" + x.n + ")").join(" · ")} · tocá para ver cuáles</small></span></button>`] : [])
    .concat(edp.length ? [`<button type="button" class="av-item" data-av="ed"><span class="av-emo">🏚️</span><span><b>Relevamiento de edificios · faltan ${edp.length === 1 ? "1 lugar" : edp.length + " lugares"}</b><small>Agua, desagües, canaletas y techos (lo pide la Dirección): ${edp.map((x) => avEsc(x.nombre)).join(" · ")}</small></span></button>`] : [])
    // 03/11/2026 (Belén: «poner lo de extintores carga en caps/hzt/etc»): lugares de la red sin ningún extintor cargado
    // 26/12/2026 (Belén: «que los cargue Paulo»): vuelve a decir en qué lugares falta cargarlos
    .concat(ext && (ext.faltan.length || ext.venc) ? [`<button type="button" class="av-item" data-av="ext"><span class="av-emo">🧯</span><span><b>Extintores · ${ext.faltan.length ? "falta cargarlos en " + (ext.faltan.length === 1 ? "1 lugar" : ext.faltan.length + " lugares") : ext.venc + " con la carga vencida"}</b><small>${ext.faltan.length ? "Sin ningún extintor cargado: " + ext.faltan.map((x) => avEsc(x.nombre)).join(" · ") + (ext.venc ? "<br>⚠️ " + ext.venc + (ext.venc === 1 ? " extintor con la carga vencida" : " extintores con la carga vencida") : "") + "<br>" : ""}Tocá › elegí el lugar › «Control de extintores»${tqr.length ? "<br>💧 En el mismo viaje, mirá si falta relevar los tanques (" + (tqr.length === 1 ? "1 lugar" : tqr.length + " lugares") + ")" : ""}</small></span></button>`] : []);
  box.innerHTML = avNotaUnaVez() + `<div class="av-ahora"><div class="av-ahora-t">${items.length ? "❗ Para hacer ahora" : "✅ No hay nada urgente sin hacer"}</div>${items.join("")}${items.length ? "" : '<div class="av-gris">Igual mirá cada tarjeta: ahí dice qué está hecho y qué falta.</div>'}</div>` + avMensajeHtml();
  box.querySelectorAll("[data-av=caso]").forEach((b) => (b.onclick = () => avCasosLista()));
  box.querySelectorAll("[data-av=tq]").forEach((b) => (b.onclick = () => { const go = document.getElementById("goTanques"); if (go) go.click(); }));   // la lista ya muestra arriba los lugares para limpiar
  box.querySelectorAll("[data-av=ed]").forEach((b) => (b.onclick = () => { const go = document.getElementById("goEdificio"); if (go) go.click(); }));
  box.querySelectorAll("[data-av=ext]").forEach((b) => (b.onclick = () => { const go = document.getElementById("goHys"); if (go) go.click(); }));
  // Estado en cada tarjeta
  const sub = (id, txt) => { const el = document.getElementById(id); if (el) { const s = el.querySelector(".mc-sub"); if (s) s.textContent = txt; } };
  const venc = casos.filter((c) => c.dias < 0).length;
  sub("goMipyv", casos.length ? (venc ? "❗ " + venc + " con la 2.ª visita vencida · " : "") + "⏳ " + casos.length + (casos.length === 1 ? " plaga activa (caso abierto)" : " plagas activas (casos abiertos)") : "✅ Sin plagas activas · tocá para cargar una visita");
  try { const tr = JSON.parse(localStorage.getItem("mipyv_trabajos_planilla_v1") || "null"), n = tr && Array.isArray(tr.lista) ? tr.lista.length : null;
    if (n != null) sub("goSaneamiento", n ? "⏳ " + n + (n === 1 ? " trabajo sin terminar" : " trabajos sin terminar") + " · tocá para seguir" : "✅ Ningún trabajo sin terminar"); } catch (e) {}
  if (ext) sub("goExtTabla", ext.venc ? "❗ " + ext.venc + " con la carga vencida · " + ext.total + " en la lista" : "✅ " + ext.total + " en la lista · ver");
  const sol = document.getElementById("goSolicitudes");
  if (sol) sol.querySelector(".mc-sub").textContent = "Biocidas, EPP, herramientas, avisos, novedades";
}
// Extintores: lugares de la red (sin HMH) sin ningún extintor cargado, los que ya empezaron y los que tienen la carga vencida.
// La Sede ex ADOS cuenta como UN lugar (todas sus dependencias juntas), igual que en la carga.
function avExtPendientes() {
  if (typeof EXTINTORES_LUG === "undefined" || typeof EXTINTORES_CAT === "undefined") return null;
  const ids = Object.keys(EXTINTORES_LUG || {}).filter((id) => !EXTINTORES_LUG[id].sinExt); if (!ids.length) return null;
  const grupos = {}; ids.forEach((id) => { const s = EXTINTORES_LUG[id].sitio || id; (grupos[s] = grupos[s] || []).push(id); });
  const nombre = (s) => grupos[s].length > 1 ? s : (((typeof ESTABLECIMIENTOS !== "undefined" ? ESTABLECIMIENTOS : []).find((e) => e.id === grupos[s][0]) || {}).nombre || s);
  const faltan = [], hechos = [];
  Object.keys(grupos).forEach((s) => { const n = EXTINTORES_CAT.filter((e) => (e.lugares || []).some((id) => grupos[s].indexOf(id) >= 0) || e.sitio === s).length; (n ? hechos : faltan).push({ nombre: nombre(s), n: n }); });
  const hoy = new Date().toISOString().slice(0, 10), venc = EXTINTORES_CAT.filter((e) => /^\d{4}-/.test(e.vto || "") && e.vto < hoy).length;
  return { faltan: faltan, hechos: hechos, venc: venc, total: EXTINTORES_CAT.length, lugares: Object.keys(grupos).length };
}
// 27/12/2026 (Belén: «que aproveche las visitas por extintores para completar relevamientos de tanques y cisternas»):
// lugares donde todavía falta el relevamiento de algún tanque o cisterna. Los que necesitan una obra no cuentan (tqDos).
function avTanquesPorRelevar() {
  if (typeof TANQUES_CAT === "undefined" || typeof tqFaltaRev !== "function") return [];
  return (TANQUES_CAT.lugares || []).map((l) => ({ id: l.id, nombre: l.nombre, n: tqDe(l.id).filter(tqFaltaRev).length })).filter((x) => x.n);
}
// Recuadro al pie de cada lugar en «Control de extintores» (app.js › renderExtintores)
function avTanquesEnLugar(idLugar) {
  const x = avTanquesPorRelevar().find((t) => t.id === idLugar); if (!x) return "";
  return `<div style="background:#E8F4F8;border:2px solid #2E7D9A;border-radius:12px;padding:12px;margin-top:12px;color:#1A1A1A"><b>💧 Ya que estás acá: ${x.n === 1 ? "falta relevar 1 tanque" : "falta relevar " + x.n + " tanques"}</b><div style="margin-top:4px">Primero terminá y guardá los extintores. Después, en el inicio, entrá a «Tanques y cisternas» › ${avEsc(x.nombre)}.</div><div style="margin-top:6px;color:#B3261E;font-weight:700">⚠️ No subas solo, ni con viento, lluvia o piso mojado. Si no es seguro, no subas y avisá.</div></div>`;
}
// Abre un lugar en «Tanques y cisternas» (desde «Para hacer ahora»)
function tq_irLugar(l) { if (typeof tq === "undefined") return; tq.vista = "lugar"; tq.lugar = l; tq.codigo = null; tqRender(); if (typeof screensEl !== "undefined") screensEl.scrollTop = 0; }

// Mensaje de HyS (texto con formato de WhatsApp: *negrita*, viñetas «•»). Se cambia o se borra desde la planilla.
// Mensaje de HyS: el del inicio (configuracion › mensaje_inicio) o el de «Tanques y cisternas» (configuracion › mensaje_tanques, 08/11/2026)
function avMensajeTanquesHtml() { return avMensajeHtml(AVISOS_MSJ_TQ_KEY, "📌 Mensaje de Higiene y Seguridad · tanques y cisternas"); }
function avMensajeHtml(clave, titulo) {
  const m = avLeer(clave || AVISOS_MSJ_KEY, null), txt = m && String(m.texto || "").trim(); if (!txt) return "";
  const lin = txt.split(/\r?\n/).map((l) => avEsc(l).replace(/\*([^*]+)\*/g, "<b>$1</b>"));
  return `<div class="av-msj"><div class="av-msj-t">${titulo || "📌 Mensaje de Higiene y Seguridad"}</div>` + lin.map((l) => l.trim() ? `<div class="av-msj-l${/^\s*•/.test(l) ? " av-msj-v" : ""}">${l}</div>` : `<div class="av-msj-sep"></div>`).join("") + `</div>`;
}

// ---------- Ventana propia (encima de la app) ----------
function avVentana(titulo, html, color) {
  let ov = document.getElementById("avOv");
  if (!ov) { ov = document.createElement("div"); ov.id = "avOv"; document.getElementById("app").appendChild(ov); }
  ov.style.setProperty("--av-c", color || "#0D313F");
  ov.innerHTML = `<div class="av-top"><b>${avEsc(titulo)}</b><button type="button" id="avCerrar" aria-label="Cerrar">✕</button></div><div class="av-cuerpo">${html}</div>`;
  ov.hidden = false; ov.querySelector(".av-cuerpo").scrollTop = 0;
  document.getElementById("avCerrar").onclick = avCerrarVentana;
  return ov;
}
function avCerrarVentana() { const ov = document.getElementById("avOv"); if (ov) { ov.hidden = true; ov.innerHTML = ""; } avisosPintar(); }
const avQuien = () => { const yo = avLeer(AVISOS_YO_KEY, null); return (typeof OPERARIOS !== "undefined" ? OPERARIOS : []).find((o) => yo && o.nombre === yo.nombre) || null; };
function avElegirQuien(sigue) {
  const ops = typeof OPERARIOS !== "undefined" ? OPERARIOS : [];
  const html = `<div class="av-pregunta">¿Quién sos?</div><div class="av-grid">` + ops.map((o, i) => `<button type="button" class="av-tile" data-i="${i}"><span class="av-avatar">${avEsc(o.inicial || o.nombre[0])}</span><span>${avEsc(o.nombre)}</span></button>`).join("") + `</div>`;
  const ov = avVentana("¿Quién sos?", html);
  ov.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { const o = ops[Number(b.dataset.i)]; avGuardar(AVISOS_YO_KEY, { nombre: o.nombre }); sigue(o); }));
}
// fotos: hasta 5 (mismo selector que el resto de la app: cámara o galería)
const avCam = document.createElement("input"); avCam.type = "file"; avCam.accept = "image/*"; avCam.capture = "environment"; avCam.style.display = "none"; document.body.appendChild(avCam);
let avFotosLista = null, avFotosRender = null;
avCam.addEventListener("change", (e) => { const fs = Array.from(e.target.files || []); avCam.value = ""; if (fs.length && avFotosLista) agregarFotos(avFotosLista, fs, avFotosRender); });
function avFotos(cont, lista) {
  avFotosLista = lista;
  avFotosRender = () => {
    cont.innerHTML = lista.map((u, i) => `<div class="foto-slot filled"><img src="${u}" alt="foto ${i + 1}"><button type="button" class="foto-remove" data-i="${i}">×</button></div>`).join("") +
      (lista.length < 5 ? `<button type="button" class="foto-slot add"><span>+</span><small>${lista.length}/5</small></button>` : "");
    cont.querySelectorAll(".foto-remove").forEach((b) => (b.onclick = () => { lista.splice(Number(b.dataset.i), 1); avFotosRender(); }));
    const add = cont.querySelector(".add"); if (add) add.onclick = () => elegirOrigenFoto(avCam, true, (fs) => agregarFotos(lista, fs, avFotosRender));
  };
  avFotosRender();
}
async function avEnviar(item, okTxt) {
  const ok = await guardarEnCola([item]);
  if (ok === false) return false;   // guardarEnCola ya avisó
  await updateQueueBadge(); trySync();
  avVentana("Listo", `<div class="av-listo"><div class="av-emo-g">✅</div><p>${avEsc(okTxt)}</p><p class="av-gris">${navigator.onLine ? "Se está enviando." : "Sin señal: queda guardado y se envía solo cuando haya señal."}</p><button type="button" class="av-btn" id="avFin">Volver al inicio</button></div>`);
  document.getElementById("avFin").onclick = avCerrarVentana;
  return true;
}

// ---------- CASOS ----------
function avCasoTxt(c) {
  return c.dias < 0 ? `<span class="av-chip rojo">Venció hace ${-c.dias} día${c.dias === -1 ? "" : "s"}</span>` : c.dias === 0 ? `<span class="av-chip rojo">Vence hoy</span>`
    : c.urgente ? `<span class="av-chip amarillo">Vence en ${c.dias} día${c.dias === 1 ? "" : "s"}</span>` : `<span class="av-chip verde">Vence el ${avFecha(c.vence)}</span>`;
}
function avCasosLista() {
  const casos = avisosCasos();
  const html = casos.length ? `<p class="av-gris">Los casos que pidieron otra visita. Si ya no hace falta volver, indicá cómo quedó.</p>` + casos.map((c, i) =>
    `<button type="button" class="av-caso${c.urgente ? " urg" : ""}" data-i="${i}"><b>${avEsc(c.establecimiento)} · ${avEsc(c.tipo_plaga || "")}</b>${avCasoTxt(c)}<small>Última visita ${avFecha(c.fecha_ultima)} · ${avEsc(c.operario || "")}${/^PENDIENTE/.test(c.protocolo) ? "" : " · Protocolo " + avEsc(c.protocolo)}</small></button>`).join("")
    : `<div class="av-listo"><div class="av-emo-g">👍</div><p>No hay casos abiertos.</p></div>`;
  const ov = avVentana("Casos para revisar", html, "#B4361F");
  ov.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => avCaso(casos[Number(b.dataset.i)])));
}
function avCaso(c) {
  const cierre = { resultado_cierre: null, motivo: null, detalle: "", fotos: [] };
  const paso1 = () => {
    const ov = avVentana("Cerrar el caso", `<div class="av-ficha"><b>${avEsc(c.establecimiento)} · ${avEsc(c.tipo_plaga || "")}</b>${avCasoTxt(c)}<small>Desde ${avFecha(c.fecha_primera)} · última visita ${avFecha(c.fecha_ultima)}</small>${c.resumen ? `<p>${avEsc(c.resumen)}</p>` : ""}</div>
      <div class="av-pregunta">¿Cómo quedó?</div>
      <button type="button" class="av-grande verde" data-r="Resuelto"><span class="av-emo">✅</span><span><b>Resuelto</b><small>Ya no hace falta volver</small></span></button>
      <button type="button" class="av-grande rojo" data-r="No resuelto"><span class="av-emo">❌</span><span><b>No resuelto</b><small>Contá por qué</small></span></button>
      <p class="av-gris">Si todavía vas a volver, no lo cierres: cargá la próxima visita como siempre (Plagas › el lugar › «Sí, sigo con ese»).</p>`, "#B4361F");
    ov.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { cierre.resultado_cierre = b.dataset.r; cierre.motivo = null; b.dataset.r === "Resuelto" ? paso3() : paso2(); }));
  };
  const paso2 = () => {
    const ov = avVentana("¿Por qué no se resolvió?", `<div class="av-pregunta">¿Por qué no se resolvió?</div>` + MOTIVOS_NR.map((m, i) => `<button type="button" class="av-grande" data-m="${i}"><span class="av-emo">${m.emoji}</span><span><b>${avEsc(m.t)}</b></span></button>`).join("") +
      `<button type="button" class="av-link" id="avAtras">← Volver</button>`, "#B4361F");
    ov.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { cierre.motivo = MOTIVOS_NR[Number(b.dataset.m)].id; paso3(); }));
    document.getElementById("avAtras").onclick = paso1;
  };
  const paso3 = () => {
    const obligatorio = cierre.motivo === "Otro";
    const ov = avVentana(cierre.resultado_cierre, `<div class="av-pregunta">${obligatorio ? "Explicá el motivo" : cierre.resultado_cierre === "Resuelto" ? "¿Algo para agregar? (opcional)" : "Contá qué falta o qué pasó (opcional)"}</div>
      <textarea id="avDet" rows="4" placeholder="${obligatorio ? "Escribí o dictá con el micrófono del teclado" : "Por ejemplo: qué producto o herramienta falta"}">${avEsc(cierre.detalle)}</textarea>
      <div class="av-pregunta" style="margin-top:14px">Fotos (opcional, hasta 5)</div><div class="foto-grid" id="avFot"></div>
      <button type="button" class="av-btn" id="avSig">Seguir</button><button type="button" class="av-link" id="avAtras">← Volver</button>`, "#B4361F");
    avFotos(document.getElementById("avFot"), cierre.fotos);
    document.getElementById("avAtras").onclick = () => (cierre.resultado_cierre === "Resuelto" ? paso1() : paso2());
    document.getElementById("avSig").onclick = () => {
      cierre.detalle = document.getElementById("avDet").value.trim();
      if (obligatorio && cierre.detalle.length < 4) { alert("Explicá el motivo, aunque sea corto."); return; }
      const yo = avQuien(); yo ? paso4(yo) : avElegirQuien(paso4);
    };
  };
  const paso4 = (yo) => {
    const ov = avVentana("Confirmar", `<div class="av-ficha"><b>${avEsc(c.establecimiento)} · ${avEsc(c.tipo_plaga || "")}</b><p><b>${cierre.resultado_cierre === "Resuelto" ? "✅ Resuelto" : "❌ No resuelto"}</b>${cierre.motivo ? " · " + avEsc(cierre.motivo) : ""}</p>${cierre.detalle ? `<p>${avEsc(cierre.detalle)}</p>` : ""}<small>${cierre.fotos.length} foto(s) · lo cierra ${avEsc(yo.nombre)}</small></div>
      <button type="button" class="av-btn" id="avOk">Cerrar el caso</button><button type="button" class="av-link" id="avOtro">No soy ${avEsc(yo.nombre)}</button><button type="button" class="av-link" id="avAtras">← Volver</button>`, "#B4361F");
    document.getElementById("avAtras").onclick = paso3;
    document.getElementById("avOtro").onclick = () => avElegirQuien(paso4);
    document.getElementById("avOk").onclick = async (e) => {
      e.target.disabled = true;
      const data = { id_cierre: "C-" + Date.now(), fecha: new Date().toISOString(), operario: yo.nombre, protocolo: c.protocolo, alias: c.alias || [c.protocolo], id_ultima_visita: c.id_ultima_visita,
        establecimiento: c.establecimiento, tipo_plaga: c.tipo_plaga, resultado_cierre: cierre.resultado_cierre, motivo: cierre.motivo || "", detalle: cierre.detalle, fotos_base64: cierre.fotos.slice(0, 5) };
      const cer = avLeer(AVISOS_CERRADOS_KEY, {}); cer[c.protocolo] = Date.now(); avGuardar(AVISOS_CERRADOS_KEY, cer);
      await avEnviar({ tipo: "cierre_caso", data: data }, "Caso cerrado: " + c.establecimiento + " · " + (c.tipo_plaga || "") + ".");
    };
  };
  paso1();
}

// ---------- SOLICITUDES A BELÉN ----------
function avSolicitudes() {
  const html = `<p class="av-gris" style="margin-top:0">Lo que mandes acá queda registrado para que Belén lo gestione. Si es algo urgente, además llamala.</p><button type="button" class="av-grande" id="avNueva"><span class="av-emo">✉️</span><span><b>Nueva solicitud a Belén</b><small>Biocidas, EPP, herramientas, avisos o novedades</small></span></button>`;
  avVentana("Solicitudes a Belén", html, "#5B4A8A");
  document.getElementById("avNueva").onclick = () => { const yo = avQuien(); yo ? avSolTipo(yo) : avElegirQuien(avSolTipo); };
}
function avSolTipo(yo) {
  const ov = avVentana("¿Qué necesitás?", `<div class="av-pregunta">¿Qué necesitás?</div>` + TIPOS_SOL.map((t, i) => `<button type="button" class="av-grande" data-t="${i}"><span class="av-emo">${t.emoji}</span><span><b>${avEsc(t.t)}</b><small>${avEsc(t.sub)}</small></span></button>`).join("") +
    `<button type="button" class="av-link" id="avOtro">No soy ${avEsc(yo.nombre)}</button>`, "#5B4A8A");
  ov.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => avSolForm(yo, TIPOS_SOL[Number(b.dataset.t)])));
  document.getElementById("avOtro").onclick = () => avElegirQuien(avSolTipo);
}
// Lista de lugares agrupada: hospitales, dependencias (ex ADOS, Pichi Anai, PROSATE…) y CAPS
function avOpcionesLugar(lugares) {
  const grupos = [["Hospital", "Hospitales"], ["Dependencia", "Dependencias"], ["CAP", "CAPS"]];
  const opt = (e) => `<option value="${avEsc(e.id)}">${avEsc(e.nombre)}</option>`;
  const otros = lugares.filter((e) => !grupos.some((g) => g[0] === e.tipo));
  return grupos.map((g) => { const l = lugares.filter((e) => e.tipo === g[0]).sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), "es")); return l.length ? `<optgroup label="${g[1]}">${l.map(opt).join("")}</optgroup>` : ""; }).join("") + otros.map(opt).join("");
}
function avSolForm(yo, tipo) {
  const s = { que: "", cantidad: "", lugar: "", detalle: "", fotos: [] };
  const prods = (typeof PRODUCTOS !== "undefined" ? PRODUCTOS : []).filter((p) => !/^(PRD-1[345])$/.test(p.id)).map((p) => p.nombre);
  const epps = (typeof EPP !== "undefined" ? EPP : []).map((e) => e.nombre).concat(["Ropa de trabajo", "Otro"]);
  const lugares = (typeof ESTABLECIMIENTOS !== "undefined" ? ESTABLECIMIENTOS : []);
  const chips = (lista) => `<div class="chip-row">` + lista.map((x) => `<button type="button" class="chip" data-q="${avEsc(x)}">${avEsc(x)}</button>`).join("") + `</div>`;
  const campos = tipo.id === "Biocidas" ? `<div class="av-pregunta">¿Qué producto?</div>${chips(prods.concat(["Otro"]))}<input id="avQue" placeholder="Producto (si no está en la lista)"><div class="av-pregunta">¿Cuánto?</div><input id="avCant" placeholder="Ej.: 2 litros, 3 jeringas, 1 caja">`
    : tipo.id === "Herramientas" ? `<div class="av-pregunta">¿Qué herramientas? (podés marcar varias)</div>${chips(HERRAMIENTAS)}<input id="avQue" placeholder="Otras herramientas (si no están en la lista)"><div class="av-pregunta">¿Cuántas?</div><input id="avCant" placeholder="Ej.: 1 escalera de 5 escalones, 2 palas"><div class="av-pregunta">¿Para qué las necesitás?</div>`
    : tipo.id === "EPP" ? `<div class="av-pregunta">¿Qué necesitás?</div>${chips(epps)}<input id="avQue" placeholder="Qué (si no está en la lista)"><div class="av-pregunta">¿Cuánto? (cantidad y talle si corresponde)</div><input id="avCant" placeholder="Ej.: 2 pares de guantes, talle L">`
    : tipo.id === "Aviso en un establecimiento" ? `<div class="av-pregunta">¿Dónde?</div><select id="avLugar"><option value="">Elegí el lugar</option>${avOpcionesLugar(lugares)}</select><div class="av-pregunta">¿Qué hay que avisar?</div>`
    : `<div class="av-pregunta">¿Dónde? (opcional)</div><select id="avLugar"><option value="">—</option>${avOpcionesLugar(lugares)}</select><div class="av-pregunta">¿Qué pasó?</div>`;
  const ov = avVentana(tipo.t, `${campos}<textarea id="avDet" rows="4" placeholder="Escribí o dictá con el micrófono del teclado"></textarea>
    <div class="av-pregunta" style="margin-top:14px">Fotos (opcional, hasta 5)</div><div class="foto-grid" id="avFot"></div>
    <button type="button" class="av-btn" id="avOk">Enviar a Belén</button><button type="button" class="av-link" id="avAtras">← Volver</button>`, "#5B4A8A");
  avFotos(document.getElementById("avFot"), s.fotos);
  if (tipo.id === "Herramientas") {   // varias a la vez; el botón Enviar se habilita recién con la justificación
    const q = document.getElementById("avQue"), det = document.getElementById("avDet"), ok = document.getElementById("avOk");
    det.placeholder = "Explicá para qué trabajo y dónde las vas a usar";
    const marcar = () => { ok.disabled = det.value.trim().length < 10; ok.textContent = "Enviar a Belén"; };
    det.addEventListener("input", marcar); marcar();
    ov.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { b.classList.toggle("active"); const sel = Array.from(ov.querySelectorAll("[data-q].active")).map((x) => x.dataset.q).filter((x) => x !== "Otra");
      const extra = q.value.split(",").map((x) => x.trim()).filter((x) => x && HERRAMIENTAS.indexOf(x) < 0); q.value = sel.concat(extra).join(", "); if (b.dataset.q === "Otra" && b.classList.contains("active")) q.focus(); }));
  } else
  ov.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { ov.querySelectorAll("[data-q]").forEach((x) => x.classList.toggle("active", x === b)); const q = document.getElementById("avQue"); if (q) q.value = b.dataset.q === "Otro" ? "" : b.dataset.q; if (q && b.dataset.q === "Otro") q.focus(); }));
  document.getElementById("avAtras").onclick = () => avSolTipo(yo);
  document.getElementById("avOk").onclick = async (e) => {
    const v = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
    s.que = v("avQue"); s.cantidad = v("avCant"); s.detalle = v("avDet"); const idL = v("avLugar");
    const lug = lugares.find((x) => x.id === idL);
    if ((tipo.id === "Biocidas" || tipo.id === "EPP" || tipo.id === "Herramientas") && !s.que) { alert("Indicá qué necesitás."); return; }
    if ((tipo.id === "Biocidas" || tipo.id === "EPP" || tipo.id === "Herramientas") && !s.cantidad) { alert("Indicá cuánto necesitás."); return; }
    if (tipo.id === "Herramientas" && s.detalle.length < 10) { alert("Explicá para qué necesitás las herramientas."); return; }
    if (tipo.id === "Aviso en un establecimiento" && !lug) { alert("Elegí el lugar."); return; }
    if ((tipo.id === "Aviso en un establecimiento" || tipo.id === "Novedad") && s.detalle.length < 4) { alert("Contá qué pasó o qué hay que avisar."); return; }
    e.target.disabled = true;
    await avEnviar({ tipo: "solicitud", data: { id_solicitud: "S-" + Date.now(), fecha: new Date().toISOString(), operario: yo.nombre, tipo: tipo.id, id_establecimiento: lug ? lug.id : "", establecimiento: lug ? lug.nombre : "",
      que: s.que, cantidad: s.cantidad, detalle: s.detalle, justificacion: tipo.id === "Herramientas" ? s.detalle : "", fotos_base64: s.fotos.slice(0, 5) } }, "Solicitud enviada a Belén: " + tipo.t + (s.que ? " · " + s.que : "") + ".");
  };
}

// ---------- Inicio ----------
(function avisosIniciar() {
  const st = document.createElement("style");
  st.textContent = `
#avisosHome:empty{display:none}#avisosHome{margin:0 0 14px}.av-ahora{background:#fff;border:2px solid #C0453A;border-radius:18px;padding:12px;margin:0 0 14px}.av-ahora-t{font-weight:800;color:#8A2B1F;font-size:1.05rem;margin:2px 4px 8px}.av-item{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:#FBE4E1;border:0;border-radius:12px;padding:10px 12px;margin:0 0 8px;font-family:inherit;color:#5A1A13;cursor:pointer}.av-item b{display:block;font-size:.98rem}.av-item small{display:block;font-weight:600;opacity:.9}
.av-urgente,.av-suave,.av-grande,.av-caso,.av-tile{width:100%;border:none;font-family:inherit;text-align:left;display:flex;gap:14px;align-items:center;border-radius:18px;padding:16px;margin:0 0 12px;cursor:pointer}
.av-msj{background:#FFF7E0;border:2px solid #E0B44C;border-radius:18px;padding:14px 16px;margin:0 0 14px;color:#2B2B2B;font-size:.95rem;line-height:1.4}.av-msj-t{font-size:.8rem;font-weight:700;color:#8A6400;margin-bottom:6px;text-transform:uppercase;letter-spacing:.02em}.av-msj b{color:#0D313F}.av-msj-v{padding-left:6px}.av-msj-sep{height:8px}
.av-urgente{background:#B4361F;color:#fff;animation:avLatido 1.6s ease-in-out infinite}.av-suave{background:#EAF1F2;color:#0D313F}
@keyframes avLatido{0%,100%{box-shadow:0 0 0 0 rgba(180,54,31,.5)}50%{box-shadow:0 0 0 8px rgba(180,54,31,0)}}
.av-urgente b,.av-suave b,.av-grande b{display:block;font-size:1.08rem}.av-urgente small,.av-suave small,.av-grande small{display:block;font-size:.85rem;opacity:.9;font-weight:600}
.av-emo{font-size:2.1rem;line-height:1;flex:0 0 auto}.av-emo-g{font-size:3.4rem;text-align:center}
#avOv{position:absolute;inset:0;background:#fff;z-index:50;display:flex;flex-direction:column}#avOv[hidden]{display:none}
.av-top{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:var(--av-c);color:#fff;font-size:1.05rem}
.av-top button{background:rgba(255,255,255,.18);border:0;color:#fff;font-size:1.2rem;width:40px;height:40px;border-radius:50%}
.av-cuerpo{flex:1;overflow-y:auto;padding:18px;-webkit-overflow-scrolling:touch}
.av-pregunta{font-size:1.15rem;font-weight:800;color:var(--av-c);margin:4px 0 10px}
.av-grande{background:#F4F7F8;border:2px solid #D8E1E3;color:#1A1A1A}.av-grande.verde{background:#E8F5EC;border-color:#2E9E5B}.av-grande.rojo{background:#FBEAE7;border-color:#C0453A}
.av-caso{flex-direction:column;align-items:flex-start;gap:4px;background:#F4F7F8;border:2px solid #D8E1E3}.av-caso.urg{border-color:#C0453A;background:#FBEAE7}.av-caso small{color:#4F616B}
.av-chip{display:inline-block;align-self:flex-start;border-radius:999px;padding:3px 10px;font-size:.8rem;font-weight:800}.av-chip.rojo{background:#C0453A;color:#fff}.av-chip.amarillo{background:#E3A426;color:#1A1A1A}.av-chip.verde{background:#2E9E5B;color:#fff}.av-chip.gris{background:#D8E1E3}
.av-ficha{background:#F4F7F8;border-radius:16px;padding:14px;margin:0 0 16px;display:flex;flex-direction:column;gap:6px}.av-ficha p{margin:4px 0 0}.av-ficha small{color:#4F616B}
.av-btn{width:100%;border:0;border-radius:16px;padding:16px;font-family:inherit;font-weight:800;font-size:1.05rem;background:var(--av-c);color:#fff;margin-top:16px}.av-btn:disabled{opacity:.5}
.av-link{display:block;width:100%;background:none;border:0;color:#4F616B;font-family:inherit;font-weight:700;font-size:.95rem;padding:12px;margin-top:4px}
.av-gris{color:#4F616B;font-size:.9rem}.av-listo{text-align:center;padding-top:20px}.av-resp{margin:6px 0 0;background:#fff;border-radius:10px;padding:8px}
.av-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.av-tile{flex-direction:column;justify-content:center;background:#F4F7F8;border:2px solid #D8E1E3;min-height:130px;font-weight:800}
.av-avatar{width:60px;height:60px;border-radius:50%;background:#5894A7;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800}
#avOv textarea,#avOv input,#avOv select{width:100%;font-family:inherit;font-size:1rem;padding:12px;border:2px solid #D8E1E3;border-radius:12px;margin:0 0 10px}
.module-card.solicitudes{background:linear-gradient(135deg,#5B4A8A,#7E6BAE)}`;
  document.head.appendChild(st);
  const home = document.querySelector('.screen[data-step="home"]');
  if (home && !document.getElementById("avisosHome")) {
    const box = document.createElement("div"); box.id = "avisosHome"; home.insertBefore(box, home.querySelector(".module-card"));
    const card = document.createElement("button"); card.type = "button"; card.className = "module-card solicitudes"; card.id = "goSolicitudes";
    card.innerHTML = `<span class="mc-emoji">✉️</span><div><div class="mc-title">Solicitudes a Belén</div><div class="mc-sub">Biocidas, EPP, avisos en CAPS, novedades</div></div>`;
    const ver = document.getElementById("appVersion"); home.insertBefore(card, ver);
    card.onclick = avSolicitudes;
  }
  avisosPintar();
})();
