// ============================================================
// FOTOS: que no se pierdan y que lleguen (26/12/2026, pedido de Belén: «siempre tienen problemas para cargar fotos, no llegan, se les cuelga»)
// 1) Plagas y Saneamiento guardan la tarea en el celular a cada paso, con sus fotos (antes solo lo hacían extintores, tanques y edificios).
//    Si el celular cierra la app al abrir la cámara, al volver aparece «Seguir con la tarea».
// 2) Las fotos viajan de a una. La que llegó no se vuelve a mandar: si se corta la señal, sigue desde la que falta.
//    Servidor: Fotos_MIPyV.gs. Si el servidor todavía no lo tiene, el envío sale todo junto, como antes.
// Usa la misma base del celular que el borrador de Higiene y Seguridad (borradorTx, en app.js). Se carga después de app.js.
// ============================================================
const BT_IDS = { mipyv: "plagas", saneamiento: "saneamiento" };   // módulo → clave en la base del celular
const BT_FIN = { mipyv: "m-sent", saneamiento: "s-sent" };
let btTimer = null, btCadena = Promise.resolve();

function btFoto() {
  const paso = stepList[stepIndex];
  if (!BT_IDS[currentModule] || !paso || paso === BT_FIN[currentModule]) return null;
  if (!(currentModule === "mipyv" ? visita.id_establecimiento : trabajo.id_establecimiento)) return null;   // todavía no eligió el lugar: no hay nada que perder
  return { modulo: currentModule, guardado: new Date().toISOString(), paso: paso, pasos: stepList.slice(), operario: currentOperario, acompanante: operarioAcompanante, acompananteRespondido: acompananteRespondido,
    visita: visita, intervencion: intervencion, fotos: currentModule === "mipyv" ? fotosDataUrls : sFotosDataUrls, obs: obsSeleccionadas, notas: notasOperador.value,
    trabajo: trabajo, avance: avance, detalle: detalleSeleccionados, detalleExtra: detalleExtraTextos, sNotas: notasSaneamiento.value,
    horas: [horaInicioEl.value, horaFinEl.value, horaInicioAcompEl.value, horaFinAcompEl.value] };
}
// Los guardados van en fila: así uno viejo nunca pisa a uno nuevo, ni aparece después de enviar.
function btGuardar() {
  clearTimeout(btTimer); btTimer = null;
  const b = btFoto(); if (!b) return btCadena;
  const copia = JSON.parse(JSON.stringify(b));
  btCadena = btCadena.then(() => borradorTx("readwrite", (st) => st.put(copia, BT_IDS[copia.modulo]))).catch((e) => console.warn("No se pudo guardar la tarea en el celular.", e));
  return btCadena;
}
function btProgramar() { if (!BT_IDS[currentModule]) return; clearTimeout(btTimer); btTimer = setTimeout(btGuardar, 500); }
function btBorrar(modulo) {
  clearTimeout(btTimer); btTimer = null;
  btCadena = btCadena.then(() => borradorTx("readwrite", (st) => st.delete(BT_IDS[modulo]))).catch(() => {});
  return btCadena;
}
async function btLeer(modulo) {
  try {
    await btCadena;
    const b = await borradorTx("readonly", (st, set) => { const r = st.get(BT_IDS[modulo]); r.onsuccess = () => set(r.result || null); });
    if (b && Date.now() - new Date(b.guardado).getTime() > BORRADOR_DIAS * 864e5) { btBorrar(modulo); return null; }
    return b;
  } catch (e) { return null; }
}
// Deja la tarea como estaba, en la misma pantalla y con las fotos.
function btSeguir(b) {
  enterModule(b.modulo);
  currentOperario = b.operario; operarioAcompanante = b.acompanante || null; acompananteRespondido = !!b.acompananteRespondido;
  [horaInicioEl, horaFinEl, horaInicioAcompEl, horaFinAcompEl].forEach((el, i) => { el.value = (b.horas || [])[i] || ""; });
  if (b.modulo === "mipyv") {
    visita = b.visita; intervencion = b.intervencion; fotosDataUrls = b.fotos || [];
    obsSeleccionadas = b.obs || []; notasOperador.value = b.notas || "";
    [...obsChips.children].forEach((c) => c.classList.toggle("active", obsSeleccionadas.includes(c.textContent)));
    renderSectores(); if (visita.id_producto) applyDosisFrecuencia(); renderFotoGrid();
  } else {
    trabajo = b.trabajo; avance = b.avance; sFotosDataUrls = b.fotos || [];
    detalleSeleccionados = b.detalle || []; detalleExtraTextos = b.detalleExtra || {}; notasSaneamiento.value = b.sNotas || "";
    [...detalleChips.children].forEach((c, i) => c.classList.toggle("active", detalleSeleccionados.includes(DETALLE_CHIPS_SANEAMIENTO[i])));
    [...tareasGrid.children].forEach((c, i) => c.classList.toggle("selected", avance.tareas.includes(TAREAS_SANEAMIENTO[i].nombre)));
    if (avance.id_producto_biocida) applyDosisFrecuenciaSaneamiento();
    renderDetalleExtra(); renderSFotoGrid();
  }
  stepList = b.pasos; stepIndex = Math.max(0, stepList.indexOf(b.paso));
  showStep(stepList[stepIndex]);
}

// Aviso en el inicio: una tarjeta por tarea sin terminar
const btAviso = document.createElement("div");
document.querySelector('.screen[data-step="home"]').prepend(btAviso);
async function btMostrarAviso() {
  const L = (await Promise.all(Object.keys(BT_IDS).map(btLeer))).filter(Boolean);
  if (currentModule) return;
  btAviso.innerHTML = L.map((b, i) => {
    const plagas = b.modulo === "mipyv", lugar = (plagas ? b.visita : b.trabajo).establecimiento, n = (b.fotos || []).length;
    return `<div style="margin:0 0 16px;padding:14px;border-radius:14px;background:#FFF4D6;border:2px solid #E0A800;color:#3B2F00">
      <div style="font-weight:800;font-size:18px;margin-bottom:4px">⏸️ No terminaste esta tarea</div>
      <div style="margin-bottom:12px">${plagas ? "Plagas" : "Limpieza y saneamiento"} · ${escX(lugar)}${n ? " · 📷 " + n : ""}</div>
      <button type="button" data-seguir="${i}" style="width:100%;font:inherit;font-weight:800;font-size:18px;padding:16px;border-radius:12px;border:0;background:#0D313F;color:#fff;margin-bottom:8px">▶️ Seguir</button>
      <button type="button" data-borrar="${i}" style="width:100%;font:inherit;font-size:15px;padding:12px;border-radius:12px;border:1px solid #8A6D00;background:#fff;color:#3B2F00">🗑️ Borrar</button></div>`; }).join("");
  btAviso.querySelectorAll("[data-seguir]").forEach((x) => (x.onclick = () => { btAviso.innerHTML = ""; btSeguir(L[+x.dataset.seguir]); }));
  btAviso.querySelectorAll("[data-borrar]").forEach((x) => (x.onclick = async () => { if (!confirm("¿Borrar esta tarea? Se borran también las fotos.")) return; await btBorrar(L[+x.dataset.borrar].modulo); btMostrarAviso(); }));
}
["input", "click"].forEach((ev) => document.getElementById("app").addEventListener(ev, btProgramar));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") btGuardar(); });
window.addEventListener("pagehide", btGuardar);
btMostrarAviso();

// ---------- Envío: las fotos, de a una ----------
let fotosSueltas = true;   // false si el servidor todavía no las recibe de a una
// Lo que ve el operario después de «Enviar» (el botón de arriba queda cortado en un celular chico)
function fotosEstado(t) { ["sentSub", "sSentSub", "hSentSub"].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = t; }); }
// Lugares del registro donde hay una foto sin mandar: [objeto o lista, clave]
function fotosDe(x, out) {
  out = out || [];
  if (x && typeof x === "object") Object.keys(x).forEach((k) => { if (typeof x[k] === "string") { if (/^data:image\//.test(x[k])) out.push([x, k]); } else fotosDe(x[k], out); });
  return out;
}
// Devuelve null si ya se puede mandar el registro, o la respuesta del servidor si hay que cortar. Si no hay señal, tira error (como enviarRegistro).
async function fotosMandar(item) {
  if (!fotosSueltas || /extintor/.test(item.tipo || "")) return null;   // las de extintores van directo al portal, con su propio circuito
  const F = fotosDe(item.data), btn = document.getElementById("syncBtn");
  for (let i = 0; i < F.length; i++) {
    const [o, k] = F[i];
    btn.textContent = "📷 " + (i + 1) + " de " + F.length;
    fotosEstado("📷 Mandando foto " + (i + 1) + " de " + F.length + ". No cierres la app.");
    if (!item.fotoSerie) item.fotoSerie = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    item.fotoN = item.fotoN || 0;
    const r = await enviarRegistro({ tipo: "foto", data: { id_foto: item.fotoSerie + "-" + item.fotoN, foto: o[k] } });
    if (r && r.ok === true && r.ref) { o[k] = r.ref; item.fotoN++; await colaActualizar(item); continue; }
    if (r && /desconocido/i.test(r.error || "")) { fotosSueltas = false; return null; }
    return r || { ok: false, codigo: "reintentar", error: "Sin respuesta" };
  }
  btn.textContent = "Enviando…";
  return null;
}
