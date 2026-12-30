// ============================================================
// ESTADO GENERAL
// ============================================================
let currentModule = null; // "mipyv" | "saneamiento" | "hys"
let currentOperario = null; // { id, nombre }

let stepList = [];
let stepIndex = 0;

let fotosDataUrls = []; // hasta 5 (plagas y limpieza)
let operarioAcompanante = null; // nombre del otro operario, o null si trabajó solo/a
let acompananteRespondido = false;

// ============================================================
// NAVEGACIÓN
// ============================================================
const screensEl = document.getElementById("screens");
const progressFill = document.getElementById("progressFill");
const progressWrap = document.getElementById("progressWrap");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");
const bottomBar = document.getElementById("bottomBar");
const brandLabel = document.getElementById("brandLabel");
const homeBtn = document.getElementById("homeBtn");

function goHome() {
  if (typeof btGuardar === "function") btGuardar();   // fotos.js: lo que estaba cargando no se pierde
  currentModule = null;
  if (hayVersionNueva && !sincronizando) { window.location.reload(); return; }
  cargarCatalogosGuardados(); // por si se descargaron listas nuevas mientras cargaba
  document.body.classList.remove("mode-saneamiento", "mode-hys", "mode-tanques", "mode-edificio");
  brandLabel.textContent = "Red HZT";
  progressWrap.style.display = "none";
  bottomBar.style.display = "none";
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.querySelector('.screen[data-step="home"]').classList.add("active");
  screensEl.scrollTop = 0;
  if (typeof avisosPintar === "function") avisosPintar();
  borradorMostrarAviso();
  if (typeof btMostrarAviso === "function") btMostrarAviso();   // fotos.js
  if (typeof tqAvisoHome === "function") { tqPintarHome(); tqAvisoHome(); }
  if (typeof edPintarHome === "function") edPintarHome();
  if (typeof jorRevisar === "function") jorRevisar();   // jornada diaria (jornada.js, 08/11/2026)
}
homeBtn.addEventListener("click", goHome);

function enterModule(mod) {
  currentModule = mod;
  if (typeof hrLimpiar === "function") hrLimpiar();   // horas.js
  resetTareaHys();
  operarioAcompanante = null;
  acompananteRespondido = false;
  document.body.classList.remove("mode-saneamiento", "mode-hys", "mode-tanques", "mode-edificio");
  if (mod === "edificio") {   // relevamiento de edificios: agua, desagües, canaletas y techos (edificio.js, 03/11/2026)
    document.body.classList.add("mode-edificio");
    brandLabel.textContent = "Relevamiento de edificios";
    stepList = ["quien", "acompanante", "e-main"];
    if (typeof edEntrar === "function") edEntrar();
  } else if (mod === "tanques") {   // tanques y cisternas de la red Trelew (tanques.js, 28/10/2026)
    document.body.classList.add("mode-tanques");
    brandLabel.innerHTML = 'Tanques y cisternas <small style="font-weight:600;font-size:.78em">(relevamiento y limpieza)</small>';   // 26/11/2026: nombre completo, la aclaración más chica para que entre en el celular
    stepList = ["quien", "acompanante", "t-main"];
    if (typeof tqEntrar === "function") tqEntrar();
    const av = document.getElementById("tqBorradorAviso"); if (av) av.style.display = "none";
  } else if (mod === "hys") {
    document.body.classList.add("mode-hys");
    brandLabel.textContent = "Higiene y Seguridad";
    stepList = ["quien", "acompanante", "h-tipo"];
    reiniciarPantallasHys();
  } else if (mod === "saneamiento") {
    document.body.classList.add("mode-saneamiento");
    brandLabel.textContent = "Limpieza";
    bEmpezar();
  } else {
    brandLabel.textContent = "Plagas";
    bEmpezar();   // botones.js
  }
  progressWrap.style.display = "block";
  bottomBar.style.display = "flex";
  stepIndex = 0;
  showStep(stepList[0]);
}

document.getElementById("goMipyv").addEventListener("click", () => enterModule("mipyv"));
document.getElementById("goSaneamiento").addEventListener("click", () => enterModule("saneamiento"));
document.getElementById("goHys").addEventListener("click", () => enterModule("hys"));
document.getElementById("goTanques").addEventListener("click", () => enterModule("tanques"));

function showStep(name) {
  const conBotones = /^b-/.test(name);   // plagas y limpieza (botones.js)
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.toggle("active", s.dataset.step === (conBotones ? "b" : name));
  });
  const pos = stepList.indexOf(name) + 1;
  progressFill.style.width = Math.max(8, (pos / stepList.length) * 100) + "%";
  backBtn.style.visibility = pos <= 1 ? "hidden" : "visible";
  const isSentScreen = name === "m-sent" || name === "s-sent" || name === "h-sent" || name === "t-main" || name === "e-main";   // t-main y e-main tienen sus propios botones
  bottomBar.style.display = isSentScreen ? "none" : "flex";
  nextBtn.disabled = !canAdvance(name);
  const isConfirm = name === "b-fin" || name === "h-confirm";
  nextBtn.textContent = isConfirm ? "Enviar" : "Siguiente";
  screensEl.scrollTop = 0;

  if (conBotones) bPintar(true);
  if (name === "acompanante") actualizarLabelAcompanante();
  if (name === "horario") actualizarPantallaHorario();
  if (name === "h-lugares") renderLugaresHys();
  if (name === "h-extintores") renderExtintores();
  if (name === "h-detalle") prepararDetalleHys();
  if (name === "h-hallazgos") prepararHallazgosHys();
  if (name === "h-confirm") renderResumenHys();
  if (name === "t-main" && typeof tqRender === "function") tqRender();
  if (name === "e-main" && typeof edRender === "function") edRender();
  if (currentModule === "hys" && name !== "h-sent") borradorProgramar();
  if (typeof btProgramar === "function") { if (name === "m-sent" || name === "s-sent") btBorrar(currentModule); else btProgramar(); }   // fotos.js
}

function canAdvance(name) {
  if (/^b-/.test(name)) return bListo(name);
  switch (name) {
    case "quien": return !!currentOperario;
    case "acompanante": return acompananteRespondido;
    case "horario": return validarHorario();
    case "h-tipo": return !!tareaHys.tipo_tarea;
    case "h-lugares": return tareaHys.lugares.length > 0;
    case "h-extintores": return extintoresListo();
    case "h-detalle": return validarDetalleHys();
    default: return true;
  }
}

// La hora de fin tiene que ser posterior a la de inicio (las horas vienen
// como "HH:MM", así que se pueden comparar como texto).
const avisoHorario = document.createElement("div");
avisoHorario.style.cssText = "display:none; margin-top:14px; padding:12px; border-radius:12px; background:#FDECEA; color:#8A1C12; font-weight:600;";
document.querySelector('.screen[data-step="horario"]').appendChild(avisoHorario);

function validarHorario() {
  const errores = [];
  if (horaInicioEl.value && horaFinEl.value && horaFinEl.value <= horaInicioEl.value) {
    errores.push("Tu hora de finalización tiene que ser después de la de inicio.");
  }
  if (pideHorarioAcompanante() && horaInicioAcompEl.value && horaFinAcompEl.value && horaFinAcompEl.value <= horaInicioAcompEl.value) {
    errores.push(`La hora de finalización de ${operarioAcompanante} tiene que ser después de la de inicio.`);
  }
  avisoHorario.textContent = errores.join(" ");
  avisoHorario.style.display = errores.length ? "block" : "none";
  if (errores.length) return false;
  if (!horaInicioEl.value || !horaFinEl.value) return false;
  if (pideHorarioAcompanante() && (!horaInicioAcompEl.value || !horaFinAcompEl.value)) return false;
  return true;
}

function goNext() {
  const current = stepList[stepIndex];
  if (!canAdvance(current)) return;
  if (/^b-/.test(current)) { bAvanzar(current); return; }
  if (current === "h-confirm") { sendTareaHys(); return; }
  if (stepIndex < stepList.length - 1) stepIndex++;
  showStep(stepList[stepIndex]);
}
function goBack() {
  if (stepIndex > 0) stepIndex--;
  showStep(stepList[stepIndex]);
}
nextBtn.addEventListener("click", goNext);
backBtn.addEventListener("click", goBack);

// ============================================================
// PASO COMPARTIDO — QUIEN SOS
// ============================================================
const operarioGrid = document.getElementById("operarioGrid");
function renderOperarios() {
operarioGrid.innerHTML = "";
// 06/11/2026: cada uno carga a su nombre (el que entró con su contraseña); Belén (HyS) puede elegir cualquiera
const yoId = typeof accesoOperarioId === "function" ? accesoOperarioId() : "";
const lista = (!yoId || (typeof accesoEsHys === "function" && accesoEsHys())) ? OPERARIOS : OPERARIOS.filter(op => op.id === yoId);
(lista.length ? lista : OPERARIOS).forEach(op => {
  const btn = document.createElement("button");
  btn.className = "tile big person-tile";
  btn.innerHTML = `<div class="avatar">${op.inicial}</div><div class="label">${op.nombre}</div>`;
  btn.onclick = () => {
    currentOperario = op;
    [...operarioGrid.children].forEach(c => c.classList.remove("selected"));
    btn.classList.add("selected");
    nextBtn.disabled = false;
    setTimeout(goNext, 180);
  };
  operarioGrid.appendChild(btn);
});
}
renderOperarios();

// ============================================================
// PASO COMPARTIDO — ACOMPAÑANTE (trabajó solo o con el otro operario)
// ============================================================
const acompanadoLabel = document.getElementById("acompanadoLabel");
document.getElementById("soloBtn").addEventListener("click", () => {
  operarioAcompanante = null;
  acompananteRespondido = true;
  setTimeout(goNext, 180);
});
document.getElementById("acompanadoBtn").addEventListener("click", () => {
  const otro = OPERARIOS.find(op => op.id !== currentOperario.id);
  operarioAcompanante = otro ? otro.nombre : null;
  acompananteRespondido = true;
  setTimeout(goNext, 180);
});
function actualizarLabelAcompanante() {
  const otro = OPERARIOS.find(op => currentOperario && op.id !== currentOperario.id);
  acompanadoLabel.textContent = "Trabajé con " + (otro ? otro.nombre : "el otro operario");
}

// ============================================================
// PASO COMPARTIDO — HORARIO (hora de inicio/fin, propia y del acompañante)
// ============================================================
const horaInicioEl = document.getElementById("horaInicio");
const horaFinEl = document.getElementById("horaFin");
const horarioAcompananteWrap = document.getElementById("horarioAcompananteWrap");
const horaInicioAcompLabel = document.getElementById("horaInicioAcompLabel");
const horaFinAcompLabel = document.getElementById("horaFinAcompLabel");
const horaInicioAcompEl = document.getElementById("horaInicioAcomp");
const horaFinAcompEl = document.getElementById("horaFinAcomp");

// En "Otra tarea de HyS" no se piden los horarios del acompañante
// (la hoja tareas_hys guarda un solo horario por tarea).
function pideHorarioAcompanante() {
  return !!operarioAcompanante && currentModule !== "hys";
}

function actualizarPantallaHorario() {
  const caja = document.getElementById("hrHys");   // los mismos dos campos de siempre, adentro de horas.js
  caja.innerHTML = hrHtml("hys", ["", ""], horaInicioEl.value, horaFinEl.value);
  const I = hrCampos(caja); [horaInicioEl, horaFinEl].forEach((el, i) => { el.hidden = true; I[i].replaceWith(el); });
  const hayAcompanante = pideHorarioAcompanante();
  horarioAcompananteWrap.style.display = hayAcompanante ? "block" : "none";
  if (hayAcompanante) {
    horaInicioAcompLabel.textContent = `Hora de inicio de ${operarioAcompanante}`;
    horaFinAcompLabel.textContent = `Hora de finalización de ${operarioAcompanante}`;
  }
}

// 27/11/2026 (Belén): cada tarea pide entrada y salida. Para tanques y relevamiento de edificios (un solo horario; si trabajaron
// juntos, vale para los dos). Los campos usan data-dato="hora_inicio" / "hora_fin".
function horarioTareaHtml(ini, fin) {   // 26/12/2026: se escriben (horas.js)
  return `<div class="ext-preg" style="margin-top:16px">🕐 Horario de esta tarea</div><div class="step-sub">A qué hora empezaste y terminaste${operarioAcompanante ? " (vale para los dos)" : ""}. Suma en «Mis horas».</div>
    ${hrHtml("tarea", ['data-dato="hora_inicio"', 'data-dato="hora_fin"'], ini, fin)}`;
}
function horarioTareaFalta(ini, fin) {
  if (!ini || !fin) return "horario (entrada y salida)";
  if (fin <= ini) return "la hora de fin tiene que ser después de la de inicio";
  return "";
}

function guardarHorarios(objetivo) {
  objetivo.hora_inicio = horaInicioEl.value || null;
  objetivo.hora_fin = horaFinEl.value || null;
  objetivo.hora_inicio_acompanante = operarioAcompanante ? (horaInicioAcompEl.value || null) : null;
  objetivo.hora_fin_acompanante = operarioAcompanante ? (horaFinAcompEl.value || null) : null;
}

[horaInicioEl, horaFinEl, horaInicioAcompEl, horaFinAcompEl].forEach(el => {
  el.addEventListener("input", () => {
    if (stepList[stepIndex] === "horario") nextBtn.disabled = !canAdvance("horario");
  });
});

// ============================================================
// PLAGAS Y LIMPIEZA: lo que comparten con botones.js (26/12/2026)
// Las pantallas de los dos módulos se arman en botones.js. Acá queda la parte de datos: casos y trabajos sin terminar, y dosis.
// ============================================================
const INTERVENCIONES_KEY = "mipyv_intervenciones_abiertas_v1";
function getIntervencionesAbiertas() { return JSON.parse(localStorage.getItem(INTERVENCIONES_KEY) || "[]"); }
function setIntervencionesAbiertas(list) { localStorage.setItem(INTERVENCIONES_KEY, JSON.stringify(list)); }

// Copias de las listas abiertas que manda la planilla (última descarga).
// Se usan también sin señal. A esa lista se le suma lo que este celular
// tiene todavía sin enviar, para que se vea al instante.
const INTERV_PLANILLA_KEY = "mipyv_intervenciones_planilla_v1";
const TRABAJOS_PLANILLA_KEY = "mipyv_trabajos_planilla_v1";
function leerCopia(clave) {
  try { const c = JSON.parse(localStorage.getItem(clave) || "null"); return c && Array.isArray(c.lista) ? c.lista : null; }
  catch (err) { return null; }
}
function guardarCopia(clave, lista) {
  try { localStorage.setItem(clave, JSON.stringify({ fecha: new Date().toISOString(), lista })); } catch (err) { /* sin espacio */ }
}
async function colaSegura() {
  try { return await colaListar(); } catch (err) { return []; }
}

async function intervencionesParaMostrar() {
  const dePlanilla = leerCopia(INTERV_PLANILLA_KEY);
  if (!dePlanilla) return getIntervencionesAbiertas(); // nunca se descargó: lista propia del celular
  const lista = dePlanilla.map(iv => ({ ...iv }));
  const visitasPendientes = (await colaSegura())
    .filter(it => it.tipo === "visita").map(it => it.data)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  visitasPendientes.forEach(v => {
    const clave = v.protocolo_existente || "PENDIENTE-" + v.id_visita;
    const idx = lista.findIndex(iv => iv.protocolo === clave || (iv.alias || []).includes(clave));
    if (v.resultado === "Requiere otra visita") {
      const reg = {
        protocolo: idx >= 0 ? lista[idx].protocolo : clave,
        alias: idx >= 0 ? lista[idx].alias : [clave],
        id_establecimiento: v.id_establecimiento, establecimiento: v.establecimiento,
        tipo_establecimiento: v.tipo_establecimiento, id_plaga: v.id_plaga,
        tipo_plaga: v.tipo_plaga, sector: v.sector,
      };
      if (idx >= 0) lista[idx] = reg; else lista.push(reg);
    } else if (idx >= 0) {
      lista.splice(idx, 1); // se cerró con una visita que todavía no se envió
    }
  });
  return lista;
}

const TRABAJOS_KEY = "mipyv_trabajos_abiertos_v1";
function getTrabajosAbiertos() { return JSON.parse(localStorage.getItem(TRABAJOS_KEY) || "[]"); }
function setTrabajosAbiertos(list) { localStorage.setItem(TRABAJOS_KEY, JSON.stringify(list)); }

async function trabajosParaMostrar() {
  const dePlanilla = leerCopia(TRABAJOS_PLANILLA_KEY);
  if (!dePlanilla) return getTrabajosAbiertos(); // nunca se descargó: lista propia del celular
  const lista = dePlanilla.map(t => ({ ...t }));
  (await colaSegura()).forEach(it => {
    const id = it.data && it.data.id_trabajo;
    if (it.tipo === "trabajo_nuevo" && !lista.some(t => t.id_trabajo === id)) {
      lista.push({ id_trabajo: id, id_establecimiento: it.data.id_establecimiento, establecimiento: it.data.establecimiento, fecha_inicio: it.data.fecha_inicio, estado: "Abierto" });
    }
    if (it.tipo === "cierre_trabajo") {
      const idx = lista.findIndex(t => t.id_trabajo === id);
      if (idx >= 0) lista.splice(idx, 1);
    }
  });
  return lista;
}

// Dosis según plaga + producto. Si el producto es "sin aplicación"
// (familia inspeccion en la hoja productos), no se busca dosis.
function dosisPara(idPlaga, idProducto) {
  const familias = FAMILIA_PRODUCTO[idProducto] || [];
  if (familias.includes("inspeccion")) return DOSIS_SIN_APLICACION;
  if (idPlaga) return DOSIS_FRECUENCIA[`${idPlaga}|${idProducto}`] || DOSIS_DEFAULT;
  // saneamiento: cualquier plaga que use este producto
  const combo = Object.keys(DOSIS_FRECUENCIA).find(k => k.endsWith("|" + idProducto));
  return combo ? DOSIS_FRECUENCIA[combo] : DOSIS_DEFAULT;
}

// ============================================================
// FOTOS: sacarla en el momento o elegirla del teléfono (pedido de Belén, 23/10/2026)
// Hasta 5 fotos por pantalla (las 3 fotos de cada extintor, una por casillero).
// ============================================================
const galeriaInput = document.createElement("input");
galeriaInput.type = "file"; galeriaInput.accept = "image/*"; galeriaInput.style.display = "none";
document.body.appendChild(galeriaInput);
let galeriaCb = null;
galeriaInput.addEventListener("change", (e) => { const fs = Array.from(e.target.files || []); galeriaInput.value = ""; if (fs.length && galeriaCb) galeriaCb(fs); });
function elegirOrigenFoto(camInput, varias, cb) {
  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;z-index:9999";
  ov.innerHTML = `<div style="background:#fff;width:100%;max-width:480px;border-radius:16px 16px 0 0;padding:18px 16px 22px;display:grid;gap:12px">
    <button type="button" data-o="cam" style="font-size:20px;padding:18px;border-radius:12px;border:2px solid #0D313F;background:#0D313F;color:#fff">📷 Sacar foto ahora</button>
    <button type="button" data-o="gal" style="font-size:20px;padding:18px;border-radius:12px;border:2px solid #0D313F;background:#fff;color:#0D313F">🖼️ Elegir del teléfono</button>
    <button type="button" data-o="no" style="font-size:16px;padding:10px;border:0;background:none;color:#4F616B">Cancelar</button></div>`;
  ov.addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]"); if (!b && e.target !== ov) return; ov.remove(); if (!b) return;
    if (typeof btGuardar === "function") btGuardar();   // antes de abrir la cámara (fotos.js)
    if (b.dataset.o === "cam") camInput.click();
    else if (b.dataset.o === "gal") { galeriaInput.multiple = !!varias; galeriaCb = cb; galeriaInput.click(); }
  });
  document.body.appendChild(ov);
}
// Agrega a la lista las fotos elegidas (comprimidas), sin pasar de 5
async function agregarFotos(lista, files, render) {
  let error = false, sobra = false;
  for (const f of files) { if (lista.length >= 5) { sobra = true; break; } try { lista.push(await comprimirFoto(f)); } catch (err) { error = true; } }
  render();
  if (typeof btGuardar === "function") btGuardar();   // la foto queda en el celular enseguida (fotos.js)
  if (sobra) alert("Se cargaron 5 fotos, que es el máximo.");
  else if (error) alert(AVISO_FOTO_FALLO);
}

// ============================================================
// COMPRESIÓN DE FOTOS — lado mayor 1280 px, JPEG calidad 0,7
// (una foto de 3-6 MB queda en unos 200 KB)
// ============================================================
const FOTO_LADO_MAX = 1280;
const FOTO_CALIDAD = 0.7;

// Primero intenta con createImageBitmap (usa menos memoria y respeta la
// orientación de la foto); si el celular no lo tiene, usa el método anterior.
// Si el resultado sale vacío (pasa en celulares con poca memoria), avisa.
async function comprimirFoto(file) {
  if (!file) throw new Error("sin archivo");
  if ("createImageBitmap" in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      try { return dibujarComprimida(bmp, bmp.width, bmp.height); }
      finally { if (bmp.close) bmp.close(); }
    } catch (err) { /* sigue con el método anterior */ }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try { resolve(dibujarComprimida(img, img.naturalWidth, img.naturalHeight)); }
      catch (err) { reject(err); }
      finally { URL.revokeObjectURL(url); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagen ilegible")); };
    img.src = url;
  });
}
function dibujarComprimida(fuente, ancho, alto) {
  if (!ancho || !alto) throw new Error("imagen sin tamaño");
  const escala = Math.min(1, FOTO_LADO_MAX / Math.max(ancho, alto));
  const w = Math.max(1, Math.round(ancho * escala));
  const h = Math.max(1, Math.round(alto * escala));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // fondo blanco por si la imagen trae transparencia
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(fuente, 0, 0, w, h);
  const url = canvas.toDataURL("image/jpeg", FOTO_CALIDAD);
  canvas.width = canvas.height = 0; // libera memoria enseguida
  if (!url || url.length < 1000) throw new Error("la foto salió vacía");
  return url;
}
const AVISO_FOTO_FALLO = "No se pudo cargar la foto.\n\nProbá así: sacala con la cámara común del celular y después, en la app, tocá el casillero y elegí «🖼️ Elegir del teléfono».";

// ============================================================
// COLA OFFLINE + ENVÍO
// ============================================================
// La cola vive en IndexedDB (mucho más espacio que localStorage, que se
// llenaba con una sola foto). Cada registro queda guardado hasta que el
// servidor responde ok: true.
const QUEUE_KEY = "mipyv_queue_v1"; // cola vieja en localStorage (se migra sola)
const COLA_DB = "mipyv_db";
const COLA_STORE = "cola";

function abrirColaDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) { reject(new Error("sin IndexedDB")); return; }
    const req = indexedDB.open(COLA_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(COLA_STORE)) {
        db.createObjectStore(COLA_STORE, { keyPath: "qid", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function colaTx(modo, accion) {
  const db = await abrirColaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(COLA_STORE, modo);
    const store = tx.objectStore(COLA_STORE);
    let resultado;
    accion(store, (r) => { resultado = r; });
    tx.oncomplete = () => { db.close(); resolve(resultado); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

// Agrega uno o varios registros al final de la cola, en orden.
async function colaAgregar(items) {
  await colaTx("readwrite", (store) => {
    items.forEach(it => store.add({ ...it, intentos: 0, ultimo_error: "", agregado: new Date().toISOString() }));
  });
  updateQueueBadge();
}
function colaListar() {
  return colaTx("readonly", (store, set) => {
    const req = store.getAll();
    req.onsuccess = () => set(req.result || []);
  });
}
function colaBorrar(qid) {
  return colaTx("readwrite", (store) => { store.delete(qid); });
}
function colaActualizar(item) {
  return colaTx("readwrite", (store) => { store.put(item); });
}
async function colaContar() {
  try {
    return await colaTx("readonly", (store, set) => {
      const req = store.count();
      req.onsuccess = () => set(req.result);
    });
  } catch (err) { return 0; }
}

// Pasa a IndexedDB lo que haya quedado en la cola vieja de localStorage.
async function migrarColaVieja() {
  let vieja = [];
  try { vieja = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch (err) { vieja = []; }
  if (!vieja.length) return;
  await colaAgregar(vieja);
  localStorage.removeItem(QUEUE_KEY);
}

async function guardarEnCola(items) {
  try {
    await colaAgregar(items);
    try { if (typeof jorRegistrarTareas === "function") jorRegistrarTareas(items); } catch (e) { /* Mis horas: no frena el guardado */ }
    return true;
  } catch (err) {
    alert("No se pudo guardar el registro en el celular. No cierres la app y avisale a Belén.");
    return false;
  }
}

document.getElementById("newVisitBtn").addEventListener("click", () => enterModule("mipyv"));
document.getElementById("sNewBtn").addEventListener("click", () => enterModule("saneamiento"));

// ============================================================
// OTRAS TAREAS DE HIGIENE Y SEGURIDAD (hoja tareas_hys)
// Pasos: tipo de tarea → lugares (uno o varios) → [extintores, solo en
// "Control de extintores"] → qué hiciste + fotos → hallazgos y
// observaciones → horario → confirmar. No pide plaga ni producto.
// ============================================================
let extAbierto = null;      // id del extintor que se está controlando (control de extintores)
let altaAbierta = null;     // uid del extintor nuevo que se está cargando
let tareaHys = {};
let hFotosDataUrls = []; // hasta 5

function resetTareaHys() {
  tareaHys = { tipo_tarea: null, lugares: [], controles: {}, altas: [], ediciones: {}, detalle: "", hallazgos: "", observaciones: "" };
  extAbierto = null; altaAbierta = null;
  hFotosDataUrls = [];
}
resetTareaHys();

const esTareaExtintores = (tipo) => /extintor|matafuego/i.test(tipo || "");
const esTareaOtra = (tipo) => /^otra\b/i.test(String(tipo || "").trim());
function emojiTarea(nombre) {
  const n = String(nombre || "").toLowerCase();
  const par = EMOJI_TAREA_HYS.find(([clave]) => n.includes(clave));
  return par ? par[1] : "📋";
}

// --- h-tipo
const tipoTareaGrid = document.getElementById("tipoTareaGrid");
function renderTiposTarea() {
  tipoTareaGrid.innerHTML = "";
  TIPOS_TAREA_HYS.forEach(nombre => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile" + (tareaHys.tipo_tarea === nombre ? " selected" : "");
    btn.innerHTML = `<div class="emoji">${emojiTarea(nombre)}</div><div class="label">${nombre}</div>`;
    btn.onclick = () => {
      tareaHys.tipo_tarea = nombre;
      armarPasosHys();
      [...tipoTareaGrid.children].forEach(c => c.classList.remove("selected"));
      btn.classList.add("selected");
      nextBtn.disabled = false;
      setTimeout(goNext, 180);
    };
    tipoTareaGrid.appendChild(btn);
  });
}
renderTiposTarea();

function armarPasosHys() {
  stepList = ["quien", "acompanante", "h-tipo", "h-lugares"];
  if (esTareaExtintores(tareaHys.tipo_tarea)) stepList.push("h-extintores");
  stepList.push("h-detalle", "h-hallazgos", "horario", "h-confirm", "h-sent");   // 27/11/2026 (Belén): vuelve el horario en cada tarea; suma en Mis horas y en Control de horas
  stepIndex = stepList.indexOf("h-tipo");
}

// --- h-lugares (varios a la vez)
const TIPOS = ["Todos", "Hospital", "Dependencia", "CAP"];
const hTipoChips = document.getElementById("hTipoChips");
const hLugarGrid = document.getElementById("hLugarGrid");
const hLugaresCuenta = document.getElementById("hLugaresCuenta");
let hTipoFiltro = "Todos";
TIPOS.forEach(t => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip" + (t === "Todos" ? " active" : "");
  chip.textContent = t === "CAP" ? "CAPS" : t;
  chip.onclick = () => {
    hTipoFiltro = t;
    [...hTipoChips.children].forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    renderLugaresHys();
  };
  hTipoChips.appendChild(chip);
});

// Al empezar una tarea nueva: filtro de lugares en "Todos" y nada marcado.
function reiniciarPantallasHys() {
  hTipoFiltro = "Todos";
  [...hTipoChips.children].forEach((c, i) => c.classList.toggle("active", i === 0));
  renderTiposTarea();
}

function renderLugaresHys() {
  hLugarGrid.innerHTML = "";
  const iconFor = { Hospital: "hospital", Dependencia: "building", CAP: "cap" };
  const ext = esTareaExtintores(tareaHys.tipo_tarea);
  if (ext) tareaHys.lugares = tareaHys.lugares.filter(l => !sinExtHys(l.id));
  ESTABLECIMIENTOS.filter(e => (hTipoFiltro === "Todos" || e.tipo === hTipoFiltro) && !(ext && sinExtHys(e.id))).forEach(est => {
    const btn = document.createElement("button");
    btn.type = "button";
    const marcado = tareaHys.lugares.some(l => l.id === est.id);
    btn.className = "tile multi" + (marcado ? " selected" : "");
    btn.innerHTML = `<div class="epp-check"></div>${renderIcon(iconFor[est.tipo])}<div class="label">${est.nombre}</div>`;
    btn.onclick = () => {
      if (tareaHys.lugares.some(l => l.id === est.id)) {
        tareaHys.lugares = tareaHys.lugares.filter(l => l.id !== est.id);
        btn.classList.remove("selected");
      } else {
        tareaHys.lugares.push({ id: est.id, nombre: est.nombre, tipo: est.tipo });
        btn.classList.add("selected");
      }
      // mismo orden que la lista de establecimientos
      const orden = ESTABLECIMIENTOS.map(e => e.id);
      tareaHys.lugares.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
      actualizarCuentaLugares();
      nextBtn.disabled = !canAdvance("h-lugares");
    };
    hLugarGrid.appendChild(btn);
  });
  actualizarCuentaLugares();
}
function actualizarCuentaLugares() {
  const n = tareaHys.lugares.length;
  hLugaresCuenta.textContent = n === 0 ? "" : n === 1 ? "Elegiste 1 lugar: " + tareaHys.lugares[0].nombre
    : `Elegiste ${n} lugares: ` + tareaHys.lugares.map(l => l.nombre).join(", ");
}

// --- h-extintores: control mensual de cada extintor (módulo 10 del sistema HyS)
// La lista sale del inventario del sistema HyS (la manda el servidor con los catálogos).
// Cada extintor: 5 preguntas Sí/No y 3 fotos obligatorias. Se manda al sistema HyS
// (planilla PROTECCIÓN CONTRA INCENDIOS) como registros «control_extintor».
const escX = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
let EXTINTORES_CAT = [];   // [{id, lugares:[id_establecimiento], sitio, nro (N.º de puesto), planta, sector, ubicacion, tipo, agente, kg, inv, vto, ph, ultimo, resultado, cargo}]
let EXTINTORES_LUG = {};   // { id_lugar: { cod, sitio, dep, deps:[dependencias del sitio], plantas } } (Incendio_MIPyV.gs, 29/10/2026)
// Lugares que mantienen sus propios extintores (SITIOS_INC › ACTIVO = No; UGD - Ex APT, Belén, 29/12/2026): no se eligen ni se cuentan para extintores.
const sinExtHys = (idLugar) => !!(EXTINTORES_LUG[idLugar] || {}).sinExt;
const lugarInc = (idLugar) => EXTINTORES_LUG[idLugar] || { cod: "", sitio: "", dep: "", deps: [], plantas: [] };
// Fotos de ejemplo del N.º de puesto (el cartel) y del N.º de inventario (la chapita); si todavía no están, no se muestran
const EXT_EJEMPLO = { puesto: "https://hyslhmh-sudo.github.io/manifiestos/img/ejemplo-puesto.jpg", inventario: "https://hyslhmh-sudo.github.io/manifiestos/img/ejemplo-inventario.jpg" };
const extEjemplo = (k) => `<img src="${EXT_EJEMPLO[k]}" alt="Ejemplo" onerror="this.remove()" style="display:block;max-width:200px;max-height:130px;border-radius:10px;margin:6px 0 4px;border:1px solid var(--gris-borde)">`;
// Lo mismo que revisa el Portal HyS, para avisar antes de mandar (29/10/2026)
function extRevisar(d) {
  const n = String(d.NRO_EXTINTOR || "").trim(), inv = String(d.NRO_INVENTARIO || "").replace(/[\s.\-]/g, "");
  const out = [];
  if (n && !/^\d{1,3}$/.test(n)) out.push("el N.º de puesto lleva solo números (es el del cartel)");
  if (n && inv && inv === n) out.push("el inventario quedó igual al puesto (revisá que no estén cruzados)");
  ["VTO_CARGA", "PRUEBA_HIDRAULICA_VENCE"].forEach(k => { const v = String(d[k] || ""); if (/^\d{4}-/.test(v) && (v < "2000-01-01" || v > "2040-12-31")) out.push((k === "VTO_CARGA" ? "la fecha de la carga" : "la fecha de la prueba hidráulica") + " tiene que ser entre 2000 y 2040"); });
  return out;
}
const extintoresList = document.getElementById("extintoresList");
const PREGUNTAS_EXTINTOR = [
  ["EN_LUGAR", "¿Está en su lugar?"],
  ["ACCESO_LIBRE", "¿Se puede agarrar fácil? (nada adelante)"],
  ["MANOMETRO", "¿La aguja está en verde?"],
  ["PRECINTO", "¿Tiene el precinto (el seguro)?"],
  ["SENALIZACION", "¿Tiene el cartel?"],
];
const FOTOS_EXTINTOR = [
  ["FOTO_PANORAMICA", "📷", "1. Foto de lejos", "Que se vea el extintor y todo alrededor"],
  ["FOTO_MARBETE", "🏷️", "2. Foto de la tarjeta", "La tarjeta con la fecha, que se lea"],
  ["FOTO_INVENTARIO", "🔢", "3. Foto del número", "La chapita con el número de inventario"],
];
let extFotoDestino = null;  // [id, campo] de la foto que se está sacando
const extFotoInput = document.createElement("input");
extFotoInput.type = "file"; extFotoInput.accept = "image/*"; extFotoInput.setAttribute("capture", "environment"); extFotoInput.style.display = "none";
document.body.appendChild(extFotoInput);
extFotoInput.addEventListener("change", (e) => { const file = e.target.files[0]; extFotoInput.value = ""; extFotoPoner(file); });
async function extFotoPoner(file) {
  if (!file || !extFotoDestino) return;
  try {
    const foto = await comprimirFoto(file);
    if (extFotoDestino[0] === "alta") { const a = tareaHys.altas.find(x => x.uid === extFotoDestino[1]); if (a) a.fotos[extFotoDestino[2]] = foto; }
    else { const [id, campo] = extFotoDestino; tareaHys.controles[id].fotos[campo] = foto; }
    renderExtintores();
    borradorGuardar();
  }
  catch (err) { alert(AVISO_FOTO_FALLO); }
}
function controlVacio(e) { const r = {}; PREGUNTAS_EXTINTOR.forEach(([k]) => r[k] = null); const f = {}; FOTOS_EXTINTOR.forEach(([k]) => f[k] = "");
  const iso = (v) => /^\d{4}-\d{2}-\d{2}/.test(v || "") ? v.slice(0, 10) : "";
  return { resp: r, fotos: f, obs: "", sinInv: !!e && (!String(e.inv || "").trim() || /^s\/?d/i.test(e.inv)), vto: iso(e && e.vto), ph: iso(e && e.ph), noSeLee: !!e && !iso(vtoDe(e)), todoOk: false }; }
// «Todo OK» (29/10/2026, como en «Mi establecimiento»): un toque, sin fotos, si la carga está vigente. Si algo está mal, el control completo.
const vtoDe = (e) => { const ed = e && tareaHys.ediciones && tareaHys.ediciones[e.id]; return (ed && ed.VTO_CARGA) || (e && e.vto) || ""; };   // con la corrección de esta tarea, si la hay (28/12/2026)
const puedeTodoOk = (e) => /^\d{4}-\d{2}-\d{2}/.test(vtoDe(e)) && vtoDe(e) >= new Date().toISOString().slice(0, 10);
// Las fotos se cargan una vez (28/12/2026, regla de Belén): en el control son siempre opcionales, también con una respuesta en «No» (29/12/2026)
const controlFotos = (c) => FOTOS_EXTINTOR.filter(([k]) => !(k === "FOTO_MARBETE" && c.noSeLee) && !(k === "FOTO_INVENTARIO" && c.sinInv));   // sin tarjeta o sin chapita, no se pide esa foto
const controlMal = (c) => PREGUNTAS_EXTINTOR.some(([k]) => c.resp[k] === "No");
const extFotosOpc = (c) => !!c.verFotos || FOTOS_EXTINTOR.some(([k]) => !!c.fotos[k]);   // abrió «Actualizar las fotos» o ya sacó alguna
// Completo: 5 respuestas y el vencimiento de la carga (o «No se lee»)
function controlCompleto(c) { if (c && c.todoOk) return true; return !!c && PREGUNTAS_EXTINTOR.every(([k]) => c.resp[k] !== null) && (!!c.vto || !!c.noSeLee); }
// Lo que falta para poder guardar el control (se muestra en el botón)
function controlFaltan(c) {
  const f = [], sinResp = PREGUNTAS_EXTINTOR.filter(([k]) => !c || c.resp[k] === null).length;
  if (sinResp) f.push(sinResp === 1 ? "1 pregunta" : sinResp + " preguntas");
  if (!c || (!c.vto && !c.noSeLee)) f.push("la fecha de la carga (o marcar que no tiene)");
  return f;
}
function textoBotonControl(c) { return controlCompleto(c) ? "Listo, guardar este extintor" : "Falta: " + controlFaltan(c).join(", "); }
function controlEmpezado(c) { return !!c && (!!c.todoOk || PREGUNTAS_EXTINTOR.some(([k]) => c.resp[k] !== null) || FOTOS_EXTINTOR.some(([k]) => !!c.fotos[k])); }
const extintoresDe = (idLugar) => EXTINTORES_CAT.filter(e => (e.lugares || []).indexOf(idLugar) >= 0);
function extNombre(e) { const ed = tareaHys.ediciones && tareaHys.ediciones[e.id], nro = ed ? ed.NRO_EXTINTOR : e.nro; return (nro ? "Puesto " + nro : e.id) + " · " + [e.tipo, e.kg ? e.kg + " kg" : ""].filter(Boolean).join(" "); }
function extintoresListo() {
  const cs = Object.keys(tareaHys.controles).map(k => tareaHys.controles[k]);
  if (cs.some(c => controlEmpezado(c) && !controlCompleto(c))) return false;   // uno a medias
  if (tareaHys.altas.some(a => !altaCompleta(a))) return false;                // un extintor nuevo a medias
  const hayCatalogo = tareaHys.lugares.some(l => extintoresDe(l.id).length);
  return cs.some(controlCompleto) || tareaHys.altas.length > 0 || Object.keys(tareaHys.ediciones).length > 0 || !hayCatalogo;
}
function renderExtintores() {
  extintoresList.innerHTML = "";
  const verTodos = document.createElement("button");   // tabla de consulta (extintores.js, 29/10/2026)
  verTodos.type = "button"; verTodos.className = "ext-agregar"; verTodos.style.marginBottom = "12px";
  verTodos.innerHTML = "📋 Ver todos los extintores cargados";
  verTodos.onclick = () => { if (typeof extTablaAbrir === "function") extTablaAbrir("tabla"); };
  extintoresList.appendChild(verTodos);
  if (typeof escanearExtintor === "function") {   // 📷 lector de las etiquetas QR (escanear.js, 07/11/2026)
    const esc = document.createElement("button");
    esc.type = "button"; esc.className = "ext-agregar"; esc.style.cssText = "margin:0 0 12px;border-style:solid;background:var(--mod-primary);color:#fff";
    esc.innerHTML = "📷 Escanear el QR del extintor";
    esc.onclick = () => escanearExtintor();
    extintoresList.appendChild(esc);
  }
  const mes = new Date().toISOString().slice(0, 7);
  tareaHys.lugares.forEach(l => {
    const lista = extintoresDe(l.id).slice().sort((a, b) => (Number(a.nro) || 9999) - (Number(b.nro) || 9999));
    const card = document.createElement("div");
    card.className = "ext-card";
    const hechos = lista.filter(e => controlCompleto(tareaHys.controles[e.id])).length;
    let html = `<h4>🧯 ${l.nombre}</h4>`;
    if (!lista.length) html += `<div class="ext-preg">No hay extintores cargados para este lugar. Si hay alguno, agregalo con el botón de abajo.</div>`;
    else html += `<div class="step-sub" style="margin:0 0 8px">Controlaste ${hechos} de ${lista.length}. Tocá cada extintor.</div>`;
    card.innerHTML = html;
    lista.forEach(e => {
      const c = tareaHys.controles[e.id], ok = controlCompleto(c), yaMes = String(e.ultimo || "").slice(0, 7) === mes;
      const fila = document.createElement("button");
      fila.type = "button";
      fila.className = "ext-fila" + (ok ? " ok" : "") + (extAbierto === e.id ? " abierta" : "");
      fila.innerHTML = `<span class="ext-ico">${ok ? "✅" : yaMes ? "☑️" : "🧯"}</span><span class="ext-txt"><b>${extNombre(e)}</b>${c && c.todoOk ? '<small class="ext-vto">✅ Todo OK (sin fotos)</small>' : ""}<small>${escX(tareaHys.ediciones[e.id] ? [tareaHys.ediciones[e.id].SECTOR, tareaHys.ediciones[e.id].UBICACION].filter(Boolean).join(" · ") : [e.sector, e.ubicacion].filter(Boolean).join(" · ")) || "&nbsp;"}</small>${tareaHys.ediciones[e.id] ? '<small class="ext-vto wa">✏️ Corregido (lo verifica Higiene y Seguridad)</small>' : ""}${avisoVto(e)}${yaMes && !ok ? "<small>Ya controlado este mes</small>" : ""}</span>`;
      fila.onclick = () => { extAbierto = extAbierto === e.id ? null : e.id; altaAbierta = null; if (!tareaHys.controles[e.id]) tareaHys.controles[e.id] = controlVacio(e); renderExtintores(); };
      card.appendChild(fila);
      if (extAbierto === e.id) card.appendChild(panelControl(e, l));
    });
    // Extintores nuevos de este lugar (los que no estaban en la lista)
    tareaHys.altas.filter(a => a.lugar.id === l.id).forEach(a => {
      const ok = altaCompleta(a), fila = document.createElement("button");
      fila.type = "button";
      fila.className = "ext-fila nuevo" + (ok ? " ok" : "") + (altaAbierta === a.uid ? " abierta" : "");
      fila.innerHTML = `<span class="ext-ico">${ok ? "✅" : "➕"}</span><span class="ext-txt"><b>Extintor nuevo${a.datos.TIPO ? " · " + escX(a.datos.TIPO) : ""}${a.datos.CAPACIDAD_KG ? " " + escX(a.datos.CAPACIDAD_KG) + " kg" : ""}</b><small>${escX([a.datos.SECTOR, a.datos.UBICACION].filter(Boolean).join(" · ")) || "Completá los datos y sacá las 3 fotos"}</small></span>`;
      fila.onclick = () => { altaAbierta = altaAbierta === a.uid ? null : a.uid; extAbierto = null; renderExtintores(); };
      card.appendChild(fila);
      if (altaAbierta === a.uid) card.appendChild(panelAlta(a));
    });
    // 26/12/2026 (Belén: «que los cargue Paulo»): vuelve el alta desde la app MIP. El permiso está en BASE COMÚN › ACCESOS › fila MIPyV › INCENDIO.
    const mas = document.createElement("button");
    mas.type = "button"; mas.className = "ext-agregar";
    mas.innerHTML = "➕ Agregar un extintor que no está en la lista";
    mas.onclick = () => { const a = altaVacia(l); tareaHys.altas.push(a); altaAbierta = a.uid; extAbierto = null; renderExtintores(); };
    card.appendChild(mas);
    if (typeof avTanquesEnLugar === "function") card.insertAdjacentHTML("beforeend", avTanquesEnLugar(l.id));   // 27/12/2026: aprovechar la visita para relevar los tanques (avisos.js)
    extintoresList.appendChild(card);
  });
  nextBtn.disabled = !canAdvance("h-extintores");
}
function panelControl(e, l) {
  const c = tareaHys.controles[e.id];
  const panel = document.createElement("div");
  panel.className = "ext-panel";
  const ed = tareaHys.ediciones[e.id];
  let html = `<button type="button" class="ext-editar">✏️ ${ed ? "Corrección guardada · tocá para cambiarla" : "Corregir los datos de este extintor"}</button>`;
  if (c.editando) {
    const v = Object.assign({ NRO_EXTINTOR: e.nro || "", lugar_id: l.id, PLANTA: e.planta || "", SECTOR: e.sector || "", UBICACION: e.ubicacion || "", TIPO: e.tipo || "", AGENTE: e.agente || "", CAPACIDAD_KG: String(e.kg || "").replace(".", ","), NRO_INVENTARIO: e.inv || "", VTO_CARGA: /^\d{4}-/.test(e.vto || "") ? e.vto.slice(0, 10) : "", PRUEBA_HIDRAULICA_VENCE: /^\d{4}-/.test(e.ph || "") ? e.ph.slice(0, 10) : "" }, ed || {});
    c.borrador = Object.assign({}, v, c.borrador || {});
    const b = c.borrador;
    const lg = lugarInc(b.lugar_id);
    const sectorHtml = lg.dep ? `<div class="ext-preg">Dependencia</div><div class="step-sub" style="margin:0 0 8px"><b>${escX(lg.dep)}</b></div>`
      : lg.deps.length ? `<div class="ext-preg">Dependencia (sector)</div><div class="ext-opc" data-ed="SECTOR">${lg.deps.map(x => `<button type="button" class="${b.SECTOR === x ? "on" : ""}" data-valor="${escX(x)}">${escX(x)}</button>`).join("")}</div>`
      : `<div class="ext-preg">Sector o servicio</div><input class="ext-inp" data-ed="SECTOR" value="${escX(b.SECTOR)}">`;
    html += `<div class="ext-edicion"><div class="ext-preg">N.º de puesto (el número del cartel)</div><input class="ext-inp" data-ed="NRO_EXTINTOR" inputmode="numeric" maxlength="3" value="${escX(b.NRO_EXTINTOR)}" placeholder="Ej.: 12">${extEjemplo("puesto")}
      <div class="ext-preg">¿En qué lugar está?</div><select class="ext-inp" data-ed="lugar_id">${ESTABLECIMIENTOS.filter(x => !sinExtHys(x.id) || x.id === b.lugar_id).map(x => `<option value="${escX(x.id)}"${x.id === b.lugar_id ? " selected" : ""}>${escX(x.nombre)}</option>`).join("")}</select>
      ${plantasDe(b.lugar_id, b.PLANTA).length === 1 ? "" : `<div class="ext-preg">Planta</div><div class="ext-opc" data-ed="PLANTA">${plantasDe(b.lugar_id, b.PLANTA).map(x => `<button type="button" class="${b.PLANTA === x ? "on" : ""}" data-valor="${escX(x)}">${escX(x)}</button>`).join("")}</div>`}
      ${sectorHtml}
      <div class="ext-preg">¿Dónde está exactamente?</div><input class="ext-inp" data-ed="UBICACION" value="${escX(b.UBICACION)}">
      ${[["TIPO", 4], ["AGENTE", 5]].map(([k, n]) => { const cp = CAMPOS_ALTA[n], ops = cp[3].concat(b[k] && cp[3].indexOf(b[k]) < 0 ? [b[k]] : []); return `<div class="ext-preg">${cp[1]}</div><div class="ext-opc" data-ed="${k}">${ops.map(x => `<button type="button" class="${b[k] === x ? "on" : ""}" data-valor="${escX(x)}">${x === "s/d" ? "No se ve" : escX(x)}</button>`).join("")}</div>`; }).join("")}
      <div class="ext-preg">¿De cuántos kilos?</div><input class="ext-inp" data-ed="CAPACIDAD_KG" inputmode="decimal" value="${escX(b.CAPACIDAD_KG)}">
      <div class="ext-preg">N.º de inventario (la chapita; si no tiene, s/d)</div><input class="ext-inp" data-ed="NRO_INVENTARIO" value="${escX(b.NRO_INVENTARIO)}">
      <div class="ext-preg">¿Hasta cuándo dura la carga? (la fecha de la tarjeta, aunque esté vencida)</div><input class="ext-inp" type="date" data-ed="VTO_CARGA" value="${escX(b.VTO_CARGA)}">
      <div class="ext-preg">¿Hasta cuándo vale la prueba hidráulica? (si figura)</div><input class="ext-inp" type="date" data-ed="PRUEBA_HIDRAULICA_VENCE" value="${escX(b.PRUEBA_HIDRAULICA_VENCE)}">
      <button type="button" class="ext-listo ext-ed-ok">Guardar la corrección</button><button type="button" class="ext-quitar ext-ed-no">${ed ? "Deshacer la corrección" : "Cancelar"}</button></div>`;
  }
  if (c.todoOk) {   // con «Todo OK» no se muestra la corrección (primero se deshace)
    html = `<div class="ext-preg" style="margin-top:14px">✅ Marcaste «Todo OK»: en su lugar, se puede agarrar, aguja en verde, precinto y cartel. Va sin fotos.</div>
      <button type="button" class="ext-quitar ext-todook-no">Deshacer «Todo OK» (hacer el control completo)</button>
      <div class="ext-preg" style="margin-top:16px">Comentario (opcional)</div><textarea class="ext-com" rows="2" placeholder="Algo que quieras contar de este extintor">${escX(c.obs || "")}</textarea>`;
    panel.innerHTML = html;
    panel.querySelector(".ext-com").oninput = (ev) => { c.obs = ev.target.value; };
    panel.querySelector(".ext-todook-no").onclick = () => { c.todoOk = false; renderExtintores(); };
    return panel;
  }
  html += puedeTodoOk(e)
    ? `<button type="button" class="ext-listo ext-todook" style="margin:12px 0 4px">✅ Todo OK · está todo bien (un toque, sin fotos)</button><div class="step-sub" style="margin:0 0 6px">Si algo está mal, contestá abajo.</div>`
    : `<div class="step-sub" style="margin:10px 0 6px">${/^\d{4}-/.test(vtoDe(e)) ? "La carga está vencida" : "No tiene fecha de carga"}: contestá las preguntas y revisá la fecha de la tarjeta.</div>`;
  PREGUNTAS_EXTINTOR.forEach(([k, preg]) => {
    html += `<div class="ext-preg">${preg}</div><div class="sino" data-campo="${k}">
      <button type="button" class="si${c.resp[k] === "Sí" ? " on" : ""}" data-valor="Sí">Sí</button>
      <button type="button" class="no${c.resp[k] === "No" ? " on" : ""}" data-valor="No">No</button></div>`;
  });
  html += `<div class="ext-sinfotos step-sub" style="margin-top:16px${controlMal(c) ? ";display:none" : ""}">📷 No hacen falta fotos: quedan las que ya están guardadas.${extFotosOpc(c) ? "" : `<br><button type="button" class="ext-agregar ext-verfotos" style="margin-top:8px">📷 ¿Cambió la tarjeta? Actualizar las fotos (opcional)</button>`}</div><div class="ext-confotos"${controlMal(c) || extFotosOpc(c) ? "" : ' style="display:none"'}><div class="ext-preg" style="margin-top:16px">${controlMal(c) ? "Fotos de la falla (opcional: si podés, sacá la que muestre lo que está mal)" : "Fotos nuevas (opcional: sacá solo las que cambiaron)"}</div><div class="ext-fotos">`;
  controlFotos(c).forEach(([k, ico, tit, ayuda]) => {
    html += c.fotos[k]
      ? `<button type="button" class="ext-foto lista" data-foto="${k}"><img src="${c.fotos[k]}" alt="${tit}"><b>${tit}</b><small>Lista · tocá para sacarla de nuevo</small></button>`
      : `<button type="button" class="ext-foto" data-foto="${k}"><span class="ext-foto-ico">${ico}</span><b>${tit}</b><small>${ayuda}</small></button>`;
  });
  html += `</div></div><div class="ext-preg" style="margin-top:16px">¿Hasta cuándo dura la carga? (mirá la tarjeta)</div>
    <input class="ext-inp ext-vto-inp" type="date" value="${c.noSeLee ? "" : escX(c.vto)}">
    <label class="ext-chk"><input type="checkbox" class="ext-nose"${c.noSeLee ? " checked" : ""}> No tiene fecha, no se lee o no tiene tarjeta</label>
    <div class="ext-preg">¿Hasta cuándo vale la prueba hidráulica? (si figura)</div>
    <input class="ext-inp ext-ph-inp" type="date" value="${escX(c.ph)}">
    <div class="ext-preg" style="margin-top:16px">Comentario (opcional)</div><textarea class="ext-com" rows="2" placeholder="Algo que quieras contar de este extintor">${escX(c.obs || "")}</textarea>`;
  html += `<button type="button" class="ext-listo"${controlCompleto(c) ? "" : " disabled"}>${escX(textoBotonControl(c))}</button>`;
  panel.innerHTML = html;
  panel.querySelector(".ext-com").oninput = (ev) => { c.obs = ev.target.value; };
  const bOk = panel.querySelector(".ext-todook"); if (bOk) bOk.onclick = () => { c.todoOk = true; c.editando = false; extAbierto = null; renderExtintores(); borradorGuardar(); };
  const bVf = panel.querySelector(".ext-verfotos"); if (bVf) bVf.onclick = () => { c.verFotos = true; renderExtintores(); };
  const actListo = () => { const mal = controlMal(c); panel.querySelector(".ext-confotos").style.display = mal || extFotosOpc(c) ? "" : "none"; panel.querySelector(".ext-sinfotos").style.display = mal ? "none" : ""; const b = panel.querySelector(".ext-listo:not(.ext-ed-ok)"), ok = controlCompleto(c); b.disabled = !ok; b.textContent = textoBotonControl(c); nextBtn.disabled = !canAdvance("h-extintores"); };
  panel.querySelector(".ext-vto-inp").onchange = panel.querySelector(".ext-vto-inp").oninput = (ev) => { c.vto = ev.target.value; if (c.vto && c.noSeLee) { c.noSeLee = false; panel.querySelector(".ext-nose").checked = false; } actListo(); };
  panel.querySelector(".ext-ph-inp").onchange = panel.querySelector(".ext-ph-inp").oninput = (ev) => { c.ph = ev.target.value; };
  panel.querySelector(".ext-nose").onchange = (ev) => { c.noSeLee = ev.target.checked; renderExtintores(); };
  panel.querySelectorAll(".sino").forEach(grupo => grupo.querySelectorAll("button").forEach(b => {
    b.onclick = () => { c.resp[grupo.dataset.campo] = b.dataset.valor; renderExtintores(); };
  }));
  panel.querySelectorAll("[data-foto]").forEach(b => { b.onclick = () => { extFotoDestino = [e.id, b.dataset.foto]; elegirOrigenFoto(extFotoInput, false, fs => extFotoPoner(fs[0])); }; });
  panel.querySelector(".ext-listo:not(.ext-ed-ok)").onclick = () => { if (controlCompleto(c)) { extAbierto = null; renderExtintores(); } };
  // Corrección del nombre y la ubicación (queda pendiente de verificar por Higiene y Seguridad)
  panel.querySelector(".ext-editar").onclick = () => { c.editando = !c.editando; c.borrador = null; renderExtintores(); };
  if (c.editando) {
    const b = c.borrador;
    panel.querySelectorAll("input[data-ed], select[data-ed]").forEach(i => { i.oninput = i.onchange = () => { b[i.dataset.ed] = i.value; if (i.dataset.ed === "lugar_id") renderExtintores(); }; });
    panel.querySelectorAll(".ext-opc[data-ed] button").forEach(x => { x.onclick = () => { b[x.closest(".ext-opc").dataset.ed] = x.dataset.valor; renderExtintores(); }; });
    panel.querySelector(".ext-ed-ok").onclick = () => {
      const lgb = lugarInc(b.lugar_id); if (lgb.dep) b.SECTOR = lgb.dep;
      if (!String(b.SECTOR || "").trim() || !String(b.UBICACION || "").trim()) { alert("El sector y dónde está no pueden quedar vacíos."); return; }
      const malEd = extRevisar(b); if (malEd.length) { alert("Revisá: " + malEd.join("; ") + "."); return; }
      const vacios = [["TIPO", "el tipo"], ["AGENTE", "qué tiene adentro"], ["CAPACIDAD_KG", "los kilos"], ["NRO_INVENTARIO", "el inventario (si no tiene, s/d)"], ["VTO_CARGA", "la fecha de la carga"]].filter(([k]) => !String(b[k] || "").trim() && String(e[{ TIPO: "tipo", AGENTE: "agente", CAPACIDAD_KG: "kg", NRO_INVENTARIO: "inv", VTO_CARGA: "vto" }[k]] || "").trim());
      if (vacios.length) { alert("No puede quedar vacío: " + vacios.map(x => x[1]).join(", ") + "."); return; }
      if (b.VTO_CARGA) { c.vto = b.VTO_CARGA; c.noSeLee = false; } if (b.PRUEBA_HIDRAULICA_VENCE) c.ph = b.PRUEBA_HIDRAULICA_VENCE;   // el control de esta tarea va con la fecha corregida
      const lug = ESTABLECIMIENTOS.find(x => x.id === b.lugar_id);
      tareaHys.ediciones[e.id] = Object.assign({}, b, { lugar_nombre: lug ? lug.nombre : b.lugar_id });
      c.editando = false; c.borrador = null; renderExtintores();
    };
    panel.querySelector(".ext-ed-no").onclick = () => { delete tareaHys.ediciones[e.id]; c.editando = false; c.borrador = null; renderExtintores(); };
  }
  return panel;
}

// Aviso de vencimiento de la carga en la fila del extintor (vencida, o 30 días antes)
function avisoVto(e) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(e.vto || "")) return "";
  const hoy = new Date().toISOString().slice(0, 10), lim = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), f = e.vto.slice(8, 10) + "/" + e.vto.slice(5, 7) + "/" + e.vto.slice(0, 4);
  if (e.vto < hoy) return `<small class="ext-vto er">⚠️ Carga vencida (${f})</small>`;
  if (e.vto <= lim) return `<small class="ext-vto wa">⏰ La carga vence el ${f}</small>`;
  return "";
}

// --- Agregar un extintor que no está en la lista: todos los datos y las 3 fotos son obligatorios.
// Se manda al sistema HyS (módulo 10, hoja EXTINTORES) como registro «alta_extintor».
// Plantas de cada lugar: salen de la columna «plantas» de la hoja establecimientos
// (separadas por coma, ej.: «Subsuelo, Planta baja, 1er piso, 2do piso»).
// Si un lugar no la tiene cargada, se ofrecen las opciones generales.
// Desde el 29/10/2026 las plantas son las del Portal HyS (vienen con la lista de lugares); estas quedan si no hay señal todavía.
const PLANTAS_POR_DEFECTO = ["Subsuelo", "Planta baja", "1er piso", "2do piso", "3er piso", "Única", "Vehículo"];
function listaPlantas(v) { return String(v == null ? "" : v).split(/[,;]/).map(x => x.trim()).filter(x => x && x.toLowerCase() !== "s/d"); }
function plantasDe(idLugar, valorActual) {
  const lg = lugarInc(idLugar);
  const lista = (lg.plantas && lg.plantas.length ? lg.plantas : PLANTAS_POR_DEFECTO).slice();
  if (valorActual && lista.indexOf(valorActual) < 0) lista.push(valorActual); // que se vea lo que ya estaba cargado
  return lista;
}
const CAMPOS_ALTA = [
  ["PLANTA", "¿En qué planta está?", "botones", PLANTAS_POR_DEFECTO],
  ["SECTOR", "Sector o servicio", "sector", "Ej.: Guardia, sala de espera"],
  ["UBICACION", "¿Dónde está exactamente?", "texto", "Ej.: en la pared, al lado de la puerta"],
  ["TIPO", "Tipo (está escrito en el extintor)", "botones", ["ABC", "BC", "K", "D", "Otro", "s/d"]],
  ["AGENTE", "¿Qué tiene adentro?", "botones", ["PQS", "CO2", "Agua", "AFFF (espuma)", "HCFC 123", "HCFC-236fa", "Acetato de potasio", "s/d"]],
  ["CAPACIDAD_KG", "¿De cuántos kilos?", "numero", "Ej.: 5"],
  ["NRO_INVENTARIO", "N.º de inventario (la chapita)", "inventario", "El de la chapita patrimonial · si no tiene, s/d"],
  ["VTO_CARGA", "¿Hasta cuándo dura la carga? (la fecha de la tarjeta, aunque esté vencida)", "fecha", "", true],
  ["PRUEBA_HIDRAULICA_VENCE", "¿Hasta cuándo vale la prueba hidráulica? (si figura; si no, dejala vacía)", "fecha", "", true],
];
let altaN = 0;
function altaVacia(l) { const d = {}; CAMPOS_ALTA.forEach(([k]) => d[k] = ""); const f = {}; FOTOS_EXTINTOR.forEach(([k]) => f[k] = ""); return { uid: "A" + (++altaN) + "-" + Date.now(), lugar: { id: l.id, nombre: l.nombre }, datos: d, fotos: f, obs: "" }; }
// Kilos: acepta «5», «2,5», «2.5» o «5 kg»; devuelve el número con punto, o "" si no hay número
function kilosNormal(v) { const m = String(v || "").replace(/\s*[,.]\s*/, ".").match(/\d+(\.\d+)?/); return m ? m[0] : ""; }   // «2,5», «2, 5», «2.5» o «2,5 kg» → 2.5 (03/11/2026: «2, 5» se guardaba como 2)
// 28/12/2026 (Belén: «revisar que pueda cargar todo»): lo que no se ve o no tiene queda «s/d» y se anota qué falta. Sin tarjeta no se pide su foto; sin chapita, tampoco.
const esSd = (v) => /^s\/?d/i.test(String(v || "").trim());
const ALTA_SD = { CAPACIDAD_KG: "No se ven los kilos", NRO_INVENTARIO: "No tiene chapita o no se lee", VTO_CARGA: "Sin fecha de vencimiento" };
// 29/12/2026 (Belén: «no puede cargar los que no tienen fecha de vencimiento»): la fecha no traba nunca. Vacía = «s/d», queda anotado y la foto de la tarjeta es opcional.
const altaSinFecha = (a) => !String(a.datos.VTO_CARGA || "").trim() || esSd(a.datos.VTO_CARGA);
const altaFotosVe = (a) => FOTOS_EXTINTOR.filter(([k]) => !(k === "FOTO_INVENTARIO" && esSd(a.datos.NRO_INVENTARIO)));
const altaFotosPide = (a) => FOTOS_EXTINTOR.filter(([k]) => !(k === "FOTO_MARBETE" && altaSinFecha(a)) && !(k === "FOTO_INVENTARIO" && esSd(a.datos.NRO_INVENTARIO)));
const altaSd = (a) => [["TIPO", "tipo"], ["AGENTE", "agente"], ["CAPACIDAD_KG", "kilos"], ["NRO_INVENTARIO", "chapita de inventario"], ["VTO_CARGA", "fecha de vencimiento de la carga"]].filter(([k]) => k === "VTO_CARGA" ? altaSinFecha(a) : esSd(a.datos[k])).map(x => x[1]);
function altaValor(a, k) { return k === "CAPACIDAD_KG" && !esSd(a.datos[k]) ? kilosNormal(a.datos[k]) : String(a.datos[k] || "").trim(); }
function altaFaltan(a) {
  const f = CAMPOS_ALTA.filter(([k, , , , opc]) => !opc && !altaValor(a, k)).map(([, tit]) => tit.replace(/[¿?]/g, "").replace(/\s*\(.*\)\s*/, "").trim().toLowerCase());
  const sinFoto = altaFotosPide(a).filter(([k]) => !a.fotos[k]).length;
  if (sinFoto) f.push(sinFoto === 1 ? "1 foto" : sinFoto + " fotos");
  return f.concat(extRevisar(a.datos));
}
function altaCompleta(a) { return altaFaltan(a).length === 0; }
function textoBotonAlta(a) { return altaCompleta(a) ? "Listo, guardar este extintor nuevo" : "Falta: " + altaFaltan(a).join(", "); }
function panelAlta(a) {
  const panel = document.createElement("div");
  panel.className = "ext-panel";
  let html = `<div class="step-sub" style="margin:8px 0 0">Completá todo y sacá las fotos. Si algo no se ve o no lo tiene, tocá el botón de ese dato: se guarda igual y queda anotado.</div>
    <div class="ext-preg">🏷️ Número de puesto</div><div class="step-sub" style="margin:0 0 8px"><b>No lo pongas vos: lo pone el sistema.</b> Cuando se envía, la app te dice qué número va en el cartel. Si ya tiene un cartel con número, contalo en el comentario.</div>`;
  const lg = lugarInc(a.lugar.id);
  if (lg.dep) a.datos.SECTOR = lg.dep;   // entró por una dependencia (p. ej. Vacunatorio)
  CAMPOS_ALTA.forEach(([k, tit, tipo, x]) => {
    if (tipo === "sector") {
      if (lg.dep) { html += `<div class="ext-preg">Dependencia</div><div class="step-sub" style="margin:0 0 8px"><b>${escX(lg.dep)}</b></div>`; return; }
      if (lg.deps.length) { html += `<div class="ext-preg">Dependencia (sector)</div><div class="ext-opc" data-campo="SECTOR">` + lg.deps.map(v => `<button type="button" class="${a.datos.SECTOR === v ? "on" : ""}" data-valor="${escX(v)}">${escX(v)}</button>`).join("") + `</div>`; return; }
      tipo = "texto";
    }
    if (k === "PLANTA" && lg.plantas && lg.plantas.length === 1) { a.datos.PLANTA = lg.plantas[0]; return; }   // CAPS: una sola planta, no se pregunta (Belén, 29/12/2026)
    html += `<div class="ext-preg">${tit}</div>`;
    if (ALTA_SD[k] && esSd(a.datos[k])) { html += `<div class="step-sub" style="margin:0 0 8px">⚠️ <b>${ALTA_SD[k]}</b>: queda anotado. <button type="button" data-sdno="${k}" style="border:0;background:none;color:inherit;text-decoration:underline;font:inherit;padding:0">Deshacer</button></div>`; return; }
    const bSd = ALTA_SD[k] ? `<button type="button" class="ext-agregar" data-sd="${k}" style="margin-top:8px">${ALTA_SD[k]}</button>` : "";
    if (tipo === "inventario") { html += `<input class="ext-inp" data-campo="${k}" type="text" value="${escX(a.datos[k] || "")}" placeholder="${escX(x)}">${extEjemplo("inventario")}${bSd}`; return; }
    const opciones = k === "PLANTA" ? plantasDe(a.lugar.id, a.datos.PLANTA) : x;
    if (tipo === "botones") html += `<div class="ext-opc" data-campo="${k}">` + opciones.map(v => `<button type="button" class="${a.datos[k] === v ? "on" : ""}" data-valor="${v}">${v === "s/d" ? "No se ve" : v}</button>`).join("") + `</div>`;
    else html += `<input class="ext-inp" data-campo="${k}" type="${tipo === "fecha" ? "date" : "text"}"${tipo === "numero" ? ' inputmode="decimal"' : ""} value="${escX(a.datos[k] || "")}" placeholder="${escX(x || "")}">${k === "VTO_CARGA" ? '<div class="step-sub" style="margin:6px 0 0">Si no tiene fecha, no se lee o no tiene tarjeta, <b>dejalo vacío</b>: se guarda igual y queda anotado.</div>' : ""}${bSd}`;
  });
  html += `<div class="ext-preg" style="margin-top:16px">Sacá las fotos</div><div class="ext-fotos">`;
  altaFotosVe(a).forEach(([k, ico, tit, ayuda0]) => {
    const ayuda = k === "FOTO_MARBETE" ? ayuda0 + ". Si no tiene fecha, es opcional" : ayuda0;
    html += a.fotos[k]
      ? `<button type="button" class="ext-foto lista" data-foto="${k}"><img src="${a.fotos[k]}" alt="${tit}"><b>${tit}</b><small>Lista · tocá para sacarla de nuevo</small></button>`
      : `<button type="button" class="ext-foto" data-foto="${k}"><span class="ext-foto-ico">${ico}</span><b>${tit}</b><small>${ayuda}</small></button>`;
  });
  html += `</div><div class="ext-preg" style="margin-top:16px">Comentario (opcional)</div><textarea class="ext-com" rows="2" placeholder="Algo que quieras contar de este extintor">${escX(a.obs || "")}</textarea>`;
  html += `<button type="button" class="ext-listo"${altaCompleta(a) ? "" : " disabled"}>${escX(textoBotonAlta(a))}</button>`;
  html += `<button type="button" class="ext-quitar">Quitar este extintor nuevo</button>`;
  panel.innerHTML = html;
  const boton = panel.querySelector(".ext-listo");
  const actualizar = () => { const ok = altaCompleta(a); boton.disabled = !ok; boton.textContent = textoBotonAlta(a); nextBtn.disabled = !canAdvance("h-extintores"); };
  panel.querySelectorAll(".ext-opc").forEach(g => g.querySelectorAll("button").forEach(b => { b.onclick = () => { a.datos[g.dataset.campo] = b.dataset.valor; renderExtintores(); }; }));
  panel.querySelectorAll(".ext-inp").forEach(inp => { inp.oninput = inp.onchange = () => { a.datos[inp.dataset.campo] = inp.value; actualizar(); }; });
  panel.querySelectorAll("[data-sd],[data-sdno]").forEach(b => { b.onclick = () => { a.datos[b.dataset.sd || b.dataset.sdno] = b.dataset.sd ? "s/d" : ""; renderExtintores(); borradorGuardar(); }; });
  panel.querySelector(".ext-com").oninput = (ev) => { a.obs = ev.target.value; };
  panel.querySelectorAll("[data-foto]").forEach(b => { b.onclick = () => { extFotoDestino = ["alta", a.uid, b.dataset.foto]; elegirOrigenFoto(extFotoInput, false, fs => extFotoPoner(fs[0])); }; });
  boton.onclick = () => { if (altaCompleta(a)) { altaAbierta = null; renderExtintores(); } };
  panel.querySelector(".ext-quitar").onclick = () => { if (confirm("¿Quitar este extintor nuevo? Se borra lo que cargaste.")) { tareaHys.altas = tareaHys.altas.filter(x => x !== a); altaAbierta = null; renderExtintores(); } };
  return panel;
}
function altaNombre(a) { return "Nuevo · " + [a.datos.TIPO, a.datos.AGENTE, a.datos.CAPACIDAD_KG ? a.datos.CAPACIDAD_KG + " kg" : ""].filter(Boolean).join(" ") + " · " + [a.datos.SECTOR, a.datos.UBICACION].filter(Boolean).join(", ") + " · inventario " + a.datos.NRO_INVENTARIO; }

// Texto del control de extintores: una línea por extintor controlado (va a "detalle")
// y lo que está mal (va a "hallazgos").
function textoExtintores() {
  const lineas = [], problemas = [];
  tareaHys.lugares.forEach(l => {
    extintoresDe(l.id).forEach(e => {
      const c = tareaHys.controles[e.id]; if (!controlCompleto(c)) return;
      const fx = (v) => v ? v.split("-").reverse().join("/") : "";
      if (c.todoOk) { lineas.push(`${l.nombre} · ${extNombre(e)} (${e.id}): Todo OK (control rápido, sin fotos)` + (c.obs && c.obs.trim() ? " · Comentario: " + c.obs.trim() : "")); return; }
      lineas.push(`${l.nombre} · ${extNombre(e)} (${e.id}): ` + PREGUNTAS_EXTINTOR.map(([k, p]) => p.replace(/[¿?]/g, "").replace(/ \(.*\)/, "") + " " + c.resp[k]).join(" · ") + " · carga hasta " + (c.noSeLee ? "no se lee" : fx(c.vto)) + (c.ph ? " · prueba hidráulica hasta " + fx(c.ph) : "") + (FOTOS_EXTINTOR.some(([k]) => c.fotos[k]) ? " · con fotos nuevas" : " · sin fotos nuevas") + (c.obs && c.obs.trim() ? " · Comentario: " + c.obs.trim() : ""));
      const hoyIso = new Date().toISOString().slice(0, 10);
      if (!c.noSeLee && c.vto && c.vto < hoyIso) problemas.push(`${l.nombre} · ${extNombre(e)}: carga vencida (${fx(c.vto)})`);
      if (c.noSeLee) problemas.push(`${l.nombre} · ${extNombre(e)}: la tarjeta no se lee o no tiene`);
      const mal = PREGUNTAS_EXTINTOR.filter(([k]) => c.resp[k] === "No").map(([, p]) => "No: " + p.replace(/[¿?]/g, "").replace(/ \(.*\)/, "").toLowerCase());
      if (mal.length) problemas.push(`${l.nombre} · ${extNombre(e)}: ${mal.join("; ")}`);
    });
    extintoresDe(l.id).forEach(e => { const ed = tareaHys.ediciones[e.id]; if (!ed) return;
      lineas.push(`${l.nombre} · ${e.id}: corrección → ` + [ed.NRO_EXTINTOR ? "puesto " + ed.NRO_EXTINTOR : "", ed.lugar_nombre, ed.PLANTA ? "planta " + ed.PLANTA.toLowerCase() : "", ed.SECTOR, ed.UBICACION, ed.TIPO, ed.AGENTE, ed.CAPACIDAD_KG ? ed.CAPACIDAD_KG + " kg" : "", ed.NRO_INVENTARIO ? "inventario " + ed.NRO_INVENTARIO : "", ed.VTO_CARGA ? "carga hasta " + ed.VTO_CARGA.split("-").reverse().join("/") : ""].filter(Boolean).join(" · "));
    });
    tareaHys.altas.filter(a => a.lugar.id === l.id && altaCompleta(a)).forEach(a => {
      lineas.push(`${l.nombre} · ${altaNombre(a)}: cargado como nuevo con ${FOTOS_EXTINTOR.filter(([k]) => a.fotos[k]).length} foto(s)${altaSd(a).length ? " · sin dato: " + altaSd(a).join(", ") : ""}` + (a.obs && a.obs.trim() ? " · Comentario: " + a.obs.trim() : ""));
    });
  });
  return { lineas, problemas };
}
// Registros para el sistema HyS (uno por extintor controlado)
function registrosControlExtintores(idTarea) {
  const out = [];
  Object.keys(tareaHys.controles).forEach((id, i) => {
    const c = tareaHys.controles[id]; if (!controlCompleto(c)) return;
    const d = { id_control: idTarea + "-E" + (i + 1), id_tarea: idTarea, ID_EXTINTOR: id, fecha: new Date().toISOString(),
      operario: currentOperario ? currentOperario.nombre : "", operario_acompanante: operarioAcompanante || "",
      fotos_base64: c.todoOk || !FOTOS_EXTINTOR.some(([k]) => c.fotos[k]) ? [] : FOTOS_EXTINTOR.map(([k]) => c.fotos[k] || ""), OBSERVACIONES: (c.obs || "").trim(), todoOk: !!c.todoOk,
      VTO_CARGA: c.todoOk ? "" : c.noSeLee ? "s/d (no se lee)" : c.vto, PRUEBA_HIDRAULICA_VENCE: c.todoOk ? "" : c.ph || "" };
    PREGUNTAS_EXTINTOR.forEach(([k]) => d[k] = c.todoOk ? "Sí" : c.resp[k]);
    out.push({ tipo: "control_extintor", data: d });
  });
  return out;
}
// Registros de las correcciones de nombre o ubicación (una por extintor)
function registrosEdicionExtintores(idTarea) {
  return Object.keys(tareaHys.ediciones).map((id, i) => {
    const ed = tareaHys.ediciones[id], e = EXTINTORES_CAT.find(x => x.id === id) || {}, mas = {};
    // 28/12/2026 (Belén: «dejar que él cargue y corrija los datos»): de estos datos se manda solo lo que cambió
    [["TIPO", e.tipo], ["AGENTE", e.agente], ["CAPACIDAD_KG", e.kg], ["NRO_INVENTARIO", e.inv], ["VTO_CARGA", e.vto], ["PRUEBA_HIDRAULICA_VENCE", e.ph]].forEach(([k, antes]) => { const v = String(ed[k] || "").trim();
      if (v && v.replace(",", ".") !== String(antes || "").trim().replace(",", ".")) mas[k] = k === "CAPACIDAD_KG" ? kilosNormal(v) || v : v; });
    return { tipo: "editar_extintor", data: { ...mas, id_edit: idTarea + "-C" + (i + 1), id_tarea: idTarea, ID_EXTINTOR: id, NRO_EXTINTOR: ed.NRO_EXTINTOR, PLANTA: ed.PLANTA, SECTOR: ed.SECTOR, UBICACION: ed.UBICACION,
      lugar_id: ed.lugar_id, lugar_nombre: ed.lugar_nombre, fecha: new Date().toISOString(), operario: currentOperario ? currentOperario.nombre : "", operario_acompanante: operarioAcompanante || "" } };
  });
}
// Registros de los extintores agregados (uno por extintor nuevo)
// N.º de puesto de un extintor nuevo (29/12/2026, Belén: «mejor que él no ponga números»): el operario no lo escribe. Lo pone la app al enviar (extNumeroHys),
// el próximo libre del edificio, y le dice qué cartel colocar.
const normSitio = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
function registrosAltaExtintores(idTarea) {
  return tareaHys.altas.filter(altaCompleta).map((a, i) => {
    const d = Object.assign({ id_alta: idTarea + "-A" + (i + 1), id_tarea: idTarea, lugar_id: a.lugar.id, lugar_nombre: a.lugar.nombre, fecha: new Date().toISOString(),
      operario: currentOperario ? currentOperario.nombre : "", operario_acompanante: operarioAcompanante || "",
      fotos_base64: FOTOS_EXTINTOR.map(([k]) => altaFotosVe(a).some(f => f[0] === k) ? a.fotos[k] || "" : ""), OBSERVACIONES: [altaSd(a).length ? "Sin dato: " + altaSd(a).join(", ") + "." : "", (a.obs || "").trim()].filter(Boolean).join(" ") }, a.datos, { NRO_EXTINTOR: "", puesto_auto: true, CAPACIDAD_KG: altaValor(a, "CAPACIDAD_KG"), VTO_CARGA: altaSinFecha(a) ? "s/d" : a.datos.VTO_CARGA });
    return { tipo: "alta_extintor", data: d };
  });
}

// --- h-detalle (qué hiciste + fotos)
const hDetalle = document.getElementById("hDetalle");
const hDetalleSub = document.getElementById("hDetalleSub");
const hDetalleAviso = document.getElementById("hDetalleAviso");
// En control de extintores lo escrito es opcional (ya está todo contestado).
// En las demás tareas hay que escribir qué se hizo.
function detalleObligatorioHys() { return !esTareaExtintores(tareaHys.tipo_tarea); }
function validarDetalleHys() {
  const ok = !detalleObligatorioHys() || tareaHys.detalle.trim().length > 0;
  hDetalleAviso.style.display = ok || !hDetalle.dataset.tocado ? "none" : "block";
  return ok;
}
function prepararDetalleHys() {
  hDetalle.value = tareaHys.detalle;
  delete hDetalle.dataset.tocado;
  hDetalleAviso.style.display = "none";
  if (esTareaExtintores(tareaHys.tipo_tarea)) {
    hDetalleSub.textContent = "Opcional — si querés contar algo más, escribilo acá";
    hDetalle.placeholder = "Ej.: se cambió de lugar un extintor, se avisó a mantenimiento...";
  } else if (esTareaOtra(tareaHys.tipo_tarea)) {
    hDetalleSub.textContent = "Obligatorio — escribí qué tarea hiciste";
    hDetalle.placeholder = "Ej.: se armó el sector para la capacitación...";
  } else {
    hDetalleSub.textContent = "Obligatorio — contalo con tus palabras";
    hDetalle.placeholder = "Escribí acá qué hiciste...";
  }
  renderHFotoGrid();
  nextBtn.disabled = !canAdvance("h-detalle");
}
hDetalle.addEventListener("input", () => {
  tareaHys.detalle = hDetalle.value;
  hDetalle.dataset.tocado = "1";
  nextBtn.disabled = !canAdvance("h-detalle");
});

const hFotoGrid = document.getElementById("hFotoGrid");
const hPhotoInput = document.getElementById("hPhotoInput");
function renderHFotoGrid() {
  hFotoGrid.innerHTML = "";
  hFotosDataUrls.forEach((url, i) => {
    const box = document.createElement("div");
    box.className = "foto-slot filled";
    box.innerHTML = `<img src="${url}" alt="foto ${i + 1}"><button type="button" class="foto-remove" data-i="${i}">×</button>`;
    hFotoGrid.appendChild(box);
  });
  if (hFotosDataUrls.length < 5) {
    const addBox = document.createElement("button");
    addBox.type = "button";
    addBox.className = "foto-slot add";
    addBox.innerHTML = `<span>+</span><small>${hFotosDataUrls.length}/5</small>`;
    addBox.onclick = () => elegirOrigenFoto(hPhotoInput, true, fs => agregarFotos(hFotosDataUrls, fs, renderHFotoGrid));
    hFotoGrid.appendChild(addBox);
  }
  hFotoGrid.querySelectorAll(".foto-remove").forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      hFotosDataUrls.splice(Number(btn.dataset.i), 1);
      renderHFotoGrid();
    };
  });
}
hPhotoInput.addEventListener("change", (e) => {
  const fs = Array.from(e.target.files || []);
  hPhotoInput.value = "";
  if (fs.length) agregarFotos(hFotosDataUrls, fs, renderHFotoGrid);
});

// --- h-hallazgos (problemas + observaciones, los dos opcionales)
const hHallazgos = document.getElementById("hHallazgos");
const hObservaciones = document.getElementById("hObservaciones");
const hAutoHallazgos = document.getElementById("hAutoHallazgos");
function prepararHallazgosHys() {
  hHallazgos.value = tareaHys.hallazgos;
  hObservaciones.value = tareaHys.observaciones;
  const auto = esTareaExtintores(tareaHys.tipo_tarea) ? textoExtintores().problemas : [];
  hAutoHallazgos.style.display = auto.length ? "block" : "none";
  hAutoHallazgos.textContent = auto.length ? "Ya quedó anotado:\n" + auto.join("\n") : "";
}
hHallazgos.addEventListener("input", () => { tareaHys.hallazgos = hHallazgos.value; });
hObservaciones.addEventListener("input", () => { tareaHys.observaciones = hObservaciones.value; });

// Arma el registro tal como va a la hoja tareas_hys.
function registroTareaHys() {
  const ext = esTareaExtintores(tareaHys.tipo_tarea) ? textoExtintores() : { lineas: [], problemas: [] };
  const detalle = ext.lineas.concat(tareaHys.detalle.trim() ? [tareaHys.detalle.trim()] : []).join("\n");
  const hallazgos = ext.problemas.concat(tareaHys.hallazgos.trim() ? [tareaHys.hallazgos.trim()] : []).join("\n");
  return {
    id_tarea: tareaHys.id_tarea || (tareaHys.id_tarea = "H-" + Date.now()),
    fecha: new Date().toISOString(),
    id_operario: currentOperario ? currentOperario.id : "",
    operario: currentOperario ? currentOperario.nombre : "",
    operario_acompanante: operarioAcompanante || "",
    hora_inicio: horaInicioEl.value || "",
    hora_fin: horaFinEl.value || "",
    id_establecimiento: tareaHys.lugares.map(l => l.id).join(" | "),
    establecimiento: tareaHys.lugares.map(l => l.nombre).join(" | "),
    tipo_tarea: tareaHys.tipo_tarea,
    detalle,
    hallazgos,
    observaciones: tareaHys.observaciones.trim(),
    fotos_base64: hFotosDataUrls,
  };
}

// --- h-confirm
function renderResumenHys() {
  const r = registroTareaHys();
  const rows = [
    ["Operario", r.operario],
    ["Tarea", r.tipo_tarea],
    ["Lugares", tareaHys.lugares.map(l => l.nombre).join(", ")],
    ["Qué hiciste", r.detalle || "—"],
    ["Problemas", r.hallazgos || "Ninguno"],
    ["Fotos", hFotosDataUrls.length ? hFotosDataUrls.length + " foto(s)" : "Sin fotos"],
    ["Horario", (r.hora_inicio || "—") + " a " + (r.hora_fin || "—")],
  ];
  if (operarioAcompanante) rows.splice(1, 0, ["Trabajó junto con", operarioAcompanante]);
  if (esTareaExtintores(r.tipo_tarea)) rows.splice(3, 0, ["Extintores controlados", Object.keys(tareaHys.controles).filter(k => controlCompleto(tareaHys.controles[k])).length + ""]);
  if (esTareaExtintores(r.tipo_tarea) && Object.keys(tareaHys.ediciones).length) rows.splice(4, 0, ["Extintores corregidos", Object.keys(tareaHys.ediciones).length + " (nombre o ubicación)"]);
  if (esTareaExtintores(r.tipo_tarea) && tareaHys.altas.length) rows.splice(4, 0, ["Extintores agregados", tareaHys.altas.filter(altaCompleta).length + " (con sus datos y 3 fotos)"]);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
  document.getElementById("hSummaryList").innerHTML = rows.map(([k, v]) => `
    <div class="summary-card">
      ${renderIcon("generic", 34)}
      <div class="txt"><b>${k}</b><span>${esc(v || "—")}</span></div>
    </div>`).join("");
}

// --- envío
async function sendTareaHys() {
  const record = registroTareaHys();
  nextBtn.disabled = true;
  const controles = esTareaExtintores(tareaHys.tipo_tarea) ? registrosAltaExtintores(record.id_tarea).concat(registrosEdicionExtintores(record.id_tarea), registrosControlExtintores(record.id_tarea)) : [];
  const guardado = await guardarEnCola(controles.concat([{ tipo: "tarea_hys", data: record }]));
  nextBtn.disabled = false;
  if (!guardado) return;
  borradorBorrar();
  document.getElementById("hSentSub").textContent = navigator.onLine
    ? "Tarea registrada — sincronizando…"
    : "Tarea guardada en el celular — se enviará cuando haya señal";
  stepIndex = stepList.length - 1;
  showStep("h-sent");
  trySync();
}

document.getElementById("hNewBtn").addEventListener("click", () => {
  resetTareaHys();
  hDetalle.value = ""; hHallazgos.value = ""; hObservaciones.value = "";
  horaInicioEl.value = ""; horaFinEl.value = "";
  horaInicioAcompEl.value = ""; horaFinAcompEl.value = "";
  renderTiposTarea();
  enterModule("hys");
});

// ============================================================
// BORRADOR DE LA TAREA DE HIGIENE Y SEGURIDAD (27/10/2026)
// En muchos Android, al abrir la cámara el navegador cierra la app para
// liberar memoria y la vuelve a abrir al regresar: se perdía todo lo cargado
// (por eso «no cargaba la foto» en el control de extintores).
// Ahora cada respuesta y cada foto quedan guardadas en el celular al momento.
// Si la app se cierra, al volver ofrece «Seguir con la tarea que estabas
// haciendo» y aparece todo como estaba, fotos incluidas.
// Se borra solo cuando la tarea se envía o el operario la descarta.
// Dura 3 días; después se descarta sola.
// ============================================================
var BORRADOR_DB = "mipyv_borrador", BORRADOR_STORE = "b", BORRADOR_ID = "hys";
var BORRADOR_DIAS = 3;
var borradorTimer = null;

function borradorAbrir() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) { reject(new Error("sin IndexedDB")); return; }
    const req = indexedDB.open(BORRADOR_DB, 1);
    req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains(BORRADOR_STORE)) db.createObjectStore(BORRADOR_STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function borradorTx(modo, accion) {
  const db = await borradorAbrir();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BORRADOR_STORE, modo), st = tx.objectStore(BORRADOR_STORE);
    let r; accion(st, (v) => { r = v; });
    tx.oncomplete = () => { db.close(); resolve(r); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
  });
}
// Se guarda solo si hay una tarea de Higiene y Seguridad con tipo elegido.
function borradorFoto() {
  if (currentModule !== "hys" || !tareaHys.tipo_tarea) return null;
  const paso = stepList[stepIndex];
  if (!paso || paso === "h-sent") return null;
  return {
    guardado: new Date().toISOString(), version: APP_VERSION, paso,
    operario: currentOperario, acompanante: operarioAcompanante, acompananteRespondido,
    tarea: tareaHys, extAbierto, altaAbierta, fotos: hFotosDataUrls,
    horas: [horaInicioEl.value, horaFinEl.value, horaInicioAcompEl.value, horaFinAcompEl.value],
  };
}
async function borradorGuardar() {
  clearTimeout(borradorTimer); borradorTimer = null;
  const b = borradorFoto(); if (!b) return;
  try { await borradorTx("readwrite", (st) => st.put(JSON.parse(JSON.stringify(b)), BORRADOR_ID)); }
  catch (err) { console.warn("No se pudo guardar el borrador en el celular.", err); }
}
function borradorProgramar() { clearTimeout(borradorTimer); borradorTimer = setTimeout(borradorGuardar, 600); }
async function borradorLeer() {
  try {
    const b = await borradorTx("readonly", (st, set) => { const r = st.get(BORRADOR_ID); r.onsuccess = () => set(r.result || null); });
    if (!b || !b.tarea) return null;
    if (Date.now() - new Date(b.guardado).getTime() > BORRADOR_DIAS * 864e5) { borradorBorrar(); return null; }
    return b;
  } catch (err) { return null; }
}
async function borradorBorrar() {
  clearTimeout(borradorTimer); borradorTimer = null;
  try { await borradorTx("readwrite", (st) => st.delete(BORRADOR_ID)); } catch (err) { /* nada */ }
}

// Vuelve a dejar la tarea exactamente donde estaba.
function borradorRestaurar(b) {
  enterModule("hys");
  currentOperario = b.operario || null;
  operarioAcompanante = b.acompanante || null;
  acompananteRespondido = !!b.acompananteRespondido;
  tareaHys = Object.assign({ tipo_tarea: null, lugares: [], controles: {}, altas: [], ediciones: {}, detalle: "", hallazgos: "", observaciones: "" }, b.tarea);
  extAbierto = b.extAbierto || null;
  altaAbierta = b.altaAbierta || null;
  hFotosDataUrls = Array.isArray(b.fotos) ? b.fotos : [];
  const h = b.horas || [];
  horaInicioEl.value = h[0] || ""; horaFinEl.value = h[1] || "";
  horaInicioAcompEl.value = h[2] || ""; horaFinAcompEl.value = h[3] || "";
  hDetalle.value = tareaHys.detalle || ""; hHallazgos.value = tareaHys.hallazgos || ""; hObservaciones.value = tareaHys.observaciones || "";
  // el número de los extintores nuevos sigue desde el último que había
  (tareaHys.altas || []).forEach(a => { const n = parseInt(String(a.uid || "").replace(/^A/, ""), 10); if (n > altaN) altaN = n; });
  renderTiposTarea();
  armarPasosHys();
  const paso = stepList.indexOf(b.paso) >= 0 ? b.paso : "h-lugares";
  // si no quedó cargado quién trabajó, se empieza por ahí
  stepIndex = currentOperario ? stepList.indexOf(paso) : 0;
  showStep(stepList[stepIndex]);
}

// Aviso en la pantalla de inicio
const borradorAviso = document.createElement("div");
borradorAviso.style.cssText = "display:none;margin:0 0 16px;padding:14px;border-radius:14px;background:#FFF4D6;border:2px solid #E0A800;color:#3B2F00";
document.querySelector('.screen[data-step="home"]').prepend(borradorAviso);
async function borradorMostrarAviso() {
  const b = await borradorLeer();
  if (!b || currentModule) { borradorAviso.style.display = "none"; return; }
  const t = b.tarea || {}, f = new Date(b.guardado);
  const cuando = f.toLocaleDateString("es-AR") + " " + f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
  let nFotos = (b.fotos || []).length;
  Object.values(t.controles || {}).forEach(c => { nFotos += Object.values(c.fotos || {}).filter(Boolean).length; });
  (t.altas || []).forEach(a => { nFotos += Object.values(a.fotos || {}).filter(Boolean).length; });
  const lugares = (t.lugares || []).map(l => l.nombre).join(", ");
  borradorAviso.innerHTML = `<div style="font-weight:700;font-size:18px;margin-bottom:6px">⏸️ Tenés una tarea sin terminar</div>
    <div style="margin-bottom:12px">${escX(t.tipo_tarea || "")}${lugares ? " · " + escX(lugares) : ""}<br><small>Guardada el ${escX(cuando)}${nFotos ? " · " + nFotos + " foto(s)" : ""}</small></div>
    <button type="button" data-b="seguir" style="width:100%;font-size:18px;padding:14px;border-radius:12px;border:0;background:#0D313F;color:#fff;margin-bottom:8px">Seguir con la tarea que estabas haciendo</button>
    <button type="button" data-b="descartar" style="width:100%;font-size:15px;padding:10px;border-radius:12px;border:1px solid #8A6D00;background:#fff;color:#3B2F00">Descartarla</button>`;
  borradorAviso.querySelector('[data-b="seguir"]').onclick = () => { borradorAviso.style.display = "none"; borradorRestaurar(b); };
  borradorAviso.querySelector('[data-b="descartar"]').onclick = async () => {
    if (!confirm("¿Descartar la tarea sin terminar? Se borra lo que cargaste, fotos incluidas.")) return;
    await borradorBorrar(); borradorAviso.style.display = "none";
  };
  borradorAviso.style.display = "block";
}

// Guardar mientras se escribe o se contesta, y siempre antes de que la app
// quede en segundo plano (por ejemplo, al abrir la cámara).
document.getElementById("screens").addEventListener("input", () => { if (currentModule === "hys") borradorProgramar(); });
document.getElementById("screens").addEventListener("click", () => { if (currentModule === "hys") borradorProgramar(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && currentModule === "hys") borradorGuardar(); });
window.addEventListener("pagehide", () => { if (currentModule === "hys") borradorGuardar(); });

// ============================================================
// SINCRONIZACIÓN
// ============================================================
async function updateQueueBadge() {
  const n = await colaContar();
  const badge = document.getElementById("queueBadge");
  if (n > 0) { badge.textContent = n + " sin enviar"; badge.classList.add("show"); }
  else { badge.classList.remove("show"); }
}

// Envía un registro y devuelve la respuesta del servidor ({ ok, error }).
// Si no hay red o el servidor no contesta, lanza un error.
async function enviarRegistro(item) {
  const { qid, intentos, ultimo_error, agregado, fotoSerie, fotoN, ...paraEnviar } = item;
  const ctrl = new AbortController();
  const corte = setTimeout(() => ctrl.abort(), 90000); // 90 s máximo por registro
  try {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({}, paraEnviar, { t: accesoToken() })),   // 06/11/2026: permiso del ingreso con contraseña (acceso.js)
      signal: ctrl.signal,
    });
    const texto = await res.text();
    try { return JSON.parse(texto); }
    catch (err) { return { ok: false, codigo: "reintentar", error: "Respuesta no válida del servidor" }; }   // página de error de Google: se reintenta sola
  } finally {
    clearTimeout(corte);
  }
}

// Al abrir: los envíos que quedaron en «No se pudo enviar» solo por un corte (servidor ocupado, el portal no contestó)
// vuelven a la cola normal y se mandan solos (05/11/2026). Los errores de datos (puesto, inventario, fecha…) se quedan.
const ERROR_PASAJERO = /ocupado|no respondi|respuesta no válida|reintenta|tiempo de espera|bloqueo|timeout|tard[oó]|address unavailable|demasiad/i;
async function limpiarErroresPasajeros() {
  try {
    for (const it of await colaListar()) {
      if (it.ultimo_error && ERROR_PASAJERO.test(it.ultimo_error) && !/^(puesto|inventario|datos|fecha|lugar|config|no_existe)$/.test(it.codigo_error || "")) {
        it.ultimo_error = ""; it.codigo_error = ""; it.intentos = 0; await colaActualizar(it);
      }
    }
  } catch (err) { /* sin cola */ }
}

// 29/12/2026 (Belén: una sola numeración por edificio, la pone HyS): extintores que quedaron trabados en un celular porque su número ya lo tenía
// otro del mismo edificio. HyS les asignó el siguiente libre: el celular los manda con ese, con todos sus datos y fotos. Se reconocen por el inventario
// y el número con el que se cargaron; si alguien ya lo corrigió a mano, no se toca.
const EXT_NUMERO_HYS = [
  { inv: "43372", de: "3", a: "5" },   // Sede ex ADOS · PROSATE · al lado de enfermería
  { inv: "43394", de: "1", a: "6" },   // Sede ex ADOS · PROSATE · al lado de administración
  { inv: "98170", de: "3", a: "7" },   // Sede ex ADOS · PROSATE · pasillo de la puerta corrediza
  { inv: "218822", de: "1", a: "8" },  // Sede ex ADOS · Internación de Salud Mental · office de enfermería, subsuelo
  { inv: "217817", de: "2", a: "9" },  // Sede ex ADOS · Internación de Salud Mental · office de enfermería, planta baja
];
// En un edificio con varios servicios se empezaba de 1 en cada uno. Si el número ya lo tiene otro extintor (otro inventario y otro servicio), la app pone
// el próximo libre y le dice al operario qué cartel cambiar. Si es del mismo servicio o el mismo inventario, no: puede ser un error o el mismo equipo.
const soloInv = v => String(v || "").replace(/[\s.\-]/g, "").replace(/^0+/, "");
async function extNumeroHys(item, cola, choca) {
  const d = item.data; if (item.tipo !== "alta_extintor" || !d) return false;
  if (d.puesto_auto) {   // número puesto por el sistema: una vez asignado no cambia (si la respuesta se perdió, el reenvío es el mismo), salvo que el servidor diga que está ocupado
    if (d.NRO_EXTINTOR && !choca) return false;
    const n = extProximoLibre(d, cola); if (!n) return false;   // todavía no bajó la lista de lugares: espera
    const nota = x => "Puesto " + x + " asignado por el sistema: falta colocar el cartel.", antes = d.NRO_EXTINTOR;
    d.NRO_EXTINTOR = String(Math.max(n, (Number(antes) || 0) + 1));
    d.OBSERVACIONES = [nota(d.NRO_EXTINTOR), String(d.OBSERVACIONES || "").replace(nota(antes), "").trim()].filter(Boolean).join(" ");
    await colaActualizar(item); return true;
  }
  const lg = lugarInc(d.lugar_id), sit = normSitio(lg.sitio), inv = soloInv(d.NRO_INVENTARIO), nro = String(Number(d.NRO_EXTINTOR)); if (!sit || !/^\d+$/.test(inv)) return false;
  const fijo = sit === "sede ex ados" && EXT_NUMERO_HYS.find(x => x.inv === inv && x.de === nro);
  let nuevo = fijo ? fijo.a : "";
  if (!nuevo) {   // si el número ya lo puso la app (puesto_cartel), no importa de qué servicio es el que choca: se pasa al siguiente
    const delSitio = EXTINTORES_CAT.filter(e => normSitio(e.sitio) === sit && (!lg.cod || !e.id || String(e.id).split("-")[1] === lg.cod));
    const deps = !!lg.dep || (lg.deps || []).length > 1, sector = normSitio(lg.dep || d.SECTOR);
    const otro = choca ? { inv: choca.NRO_INVENTARIO, sector: choca.SECTOR } : delSitio.find(e => String(Number(e.nro)) === nro);
    if (!deps || !otro || !sector || (!d.puesto_cartel && (!normSitio(otro.sector) || normSitio(otro.sector) === sector)) || soloInv(otro.inv) === inv || delSitio.some(e => soloInv(e.inv) === inv)) return false;
    nuevo = String(Math.max(extProximoLibre(d, cola), choca ? Number(nro) + 1 : 0));
  }
  const antes = d.puesto_cartel || d.NRO_EXTINTOR; d.puesto_cartel = antes;
  const nota = n => "Se cargó como puesto " + antes + ", que ya estaba en uso en el edificio; le corresponde el " + n + ": cambiar el cartel.";
  d.OBSERVACIONES = [String(d.OBSERVACIONES || "").replace(nota(d.NRO_EXTINTOR), "").replace("se le asignó el puesto " + d.NRO_EXTINTOR + ";", "se le asignó el puesto " + nuevo + ";").trim(), nota(nuevo)].filter(Boolean).join(" ");
  d.NRO_EXTINTOR = nuevo; await colaActualizar(item); return true;
}
// Carteles que hay que cambiar: se anotan cuando el extintor ya entró y quedan en el inicio hasta que el operario toca «Listo»
const EXT_CARTELES_KEY = "mipyv_ext_carteles";
function extCarteles() { try { return JSON.parse(localStorage.getItem(EXT_CARTELES_KEY) || "[]"); } catch (e) { return []; } }
function extCartelAnotar(d) {
  if (!d || (!d.puesto_auto && (!d.puesto_cartel || String(d.puesto_cartel) === String(d.NRO_EXTINTOR)))) return;
  const L = extCarteles().filter(x => x.id !== d.id_alta); L.push({ id: d.id_alta, inv: d.NRO_INVENTARIO, antes: d.puesto_cartel || "", nro: d.NRO_EXTINTOR, donde: [d.lugar_nombre, d.PLANTA, d.UBICACION].filter(Boolean).join(" · ") });
  try { localStorage.setItem(EXT_CARTELES_KEY, JSON.stringify(L)); } catch (e) { /* sin lugar */ }
}
// Próximo N.º de puesto libre en el edificio de un extintor que no entró: cuenta los cargados y los que esperan en la cola
function extProximoLibre(d, cola) {
  const lg = lugarInc(d.lugar_id), sit = normSitio(lg.sitio); if (!sit) return 0;
  const usados = EXTINTORES_CAT.filter(e => normSitio(e.sitio) === sit && (!lg.cod || !e.id || String(e.id).split("-")[1] === lg.cod)).map(e => Number(e.nro) || 0)
    .concat((cola || []).filter(it => it.tipo === "alta_extintor" && it.data !== d && normSitio(lugarInc(it.data.lugar_id).sitio) === sit).map(it => Number(it.data.NRO_EXTINTOR) || 0))
    .concat(sit === "sede ex ados" ? EXT_NUMERO_HYS.map(x => Number(x.a)) : []);
  return Math.max(0, ...usados) + 1;
}

// Pone en uso la lista de extintores recién bajada (cargarCatalogosGuardados solo corre en el inicio)
function extListaGuardada() { try { const g = JSON.parse(localStorage.getItem(CATALOGOS_KEY) || "null"), c = g && g.catalogos; if (c && Array.isArray(c.extintores)) EXTINTORES_CAT = c.extintores; if (c && c.extintores_lugares) EXTINTORES_LUG = c.extintores_lugares; } catch (e) { /* queda la que estaba */ } }
let sincronizando = false;
// manual = true cuando el operario toca "Sincronizar" (muestra aviso aunque no haya nada)
// Un solo envío a la vez en el celular, aunque la app esté abierta dos veces (29/12/2026: dos pestañas mandaron lo mismo y quedaron renglones repetidos)
async function trySync(manual) {
  if (sincronizando) return;
  if (!navigator.locks) { await sincronizar(manual); return recargarSiCorresponde(); }
  await navigator.locks.request("mipyv-envio", { ifAvailable: true }, async (turno) => { if (turno) await sincronizar(manual); else if (manual) showSyncFeedback("Ya se está enviando"); });
  recargarSiCorresponde();   // si llegó una versión nueva mientras mandaba, recién ahora
}
async function sincronizar(manual) {
  if (sincronizando) return;
  if (!navigator.onLine) { await updateQueueBadge(); return; }
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.includes("PEGAR_ACA")) return;
  if (typeof accesoToken === "function" && !accesoToken()) return;   // sin ingreso no se manda nada (queda en la cola)

  let cola;
  try { cola = await colaListar(); } catch (err) { return; }
  if (cola.length === 0) { if (manual) showSyncFeedback("Ya está todo sincronizado"); return; }

  sincronizando = true;
  const syncBtn = document.getElementById("syncBtn");
  const originalLabel = syncBtn.textContent;
  syncBtn.textContent = "Enviando…";

  let enviados = 0;
  let listaFresca = false; const carteles = [];
  let sinRed = false;
  let ocupado = false;
  // Si falla algo de un trabajo de saneamiento, lo que sigue de ese mismo
  // trabajo espera (para que el cierre no llegue antes que el inicio).
  const trabajosTrabados = new Set();

  for (const item of cola) {
    const idTrabajo = item.data && item.data.id_trabajo;
    if (idTrabajo && trabajosTrabados.has(idTrabajo)) continue;
    try {
      if (item.tipo === "alta_extintor" && item.data.puesto_auto && !item.data.NRO_EXTINTOR && !listaFresca) { listaFresca = true; await actualizarCatalogosDesdePlanilla(); extListaGuardada(); }   // con la lista al día, el número sale bien de entrada
      await extNumeroHys(item, cola);
      if (item.tipo === "alta_extintor" && item.data.puesto_auto && !item.data.NRO_EXTINTOR) { sinRed = true; continue; }   // sin la lista de lugares no se puede numerar: espera en la cola
      let resp = (typeof fotosMandar === "function" && await fotosMandar(item)) || await enviarRegistro(item);   // primero las fotos, de a una (fotos.js)
      for (let v = 0; v < 5 && resp && resp.codigo === "puesto" && resp.choca && await extNumeroHys(item, cola, resp.choca); v++) resp = await enviarRegistro(item);   // la lista del celular estaba atrasada
      if (resp && resp.ok === true) {
        if (item.tipo === "alta_extintor") {
          const d = item.data; extCartelAnotar(d); if (d.puesto_auto || d.puesto_cartel) carteles.push("N.º " + d.NRO_EXTINTOR + " (" + (d.UBICACION || d.PLANTA) + ")");
          if (!EXTINTORES_CAT.some(e => e.id === resp.id)) EXTINTORES_CAT.push({ id: resp.id, nro: d.NRO_EXTINTOR, sitio: lugarInc(d.lugar_id).sitio, lugares: [d.lugar_id], planta: d.PLANTA, sector: d.SECTOR, ubicacion: d.UBICACION, tipo: d.TIPO, agente: d.AGENTE, kg: d.CAPACIDAD_KG, inv: d.NRO_INVENTARIO, vto: d.VTO_CARGA });   // hasta que baje la lista nueva
        }
        await colaBorrar(item.qid);
        enviados++;
      } else if (resp && resp.codigo === "sin_acceso") {
        // 06/11/2026: el permiso venció o cambió la contraseña: lo cargado queda en la cola tal cual y se pide entrar de nuevo
        sincronizando = false; syncBtn.textContent = originalLabel;
        if (typeof accesoVencido === "function") accesoVencido(resp.mensaje);
        return;
      } else if (resp && resp.codigo === "no_existe" && /extintor/.test(item.tipo || "")) {
        // el extintor ya no está en el sistema HyS (lo dieron de baja o lo borraron): no tiene arreglo, se descarta y se avisa (29/10/2026)
        await colaBorrar(item.qid);
        if (typeof extDescartadoGuardar === "function") extDescartadoGuardar(item, resp.mensaje);
      } else if (resp && resp.codigo === "reintentar") {
        // servidor ocupado o el Portal HyS tardó: NO es un error de datos; queda en la cola y se manda sola en un minuto (05/11/2026)
        item.intentos = (item.intentos || 0) + 1;
        if (item.intentos >= 10) { item.ultimo_error = "No se pudo enviar después de varios intentos (" + (resp.mensaje || resp.error || "servidor ocupado") + "). Tocá «Reintentar ahora» más tarde."; item.codigo_error = "reintentar"; }
        await colaActualizar(item);
        ocupado = true;
        if (item.intentos < 3) break;
        if (idTrabajo) trabajosTrabados.add(idTrabajo);   // ya se probó varias veces: no frena a los demás (29/12/2026)
        continue;
      } else {
        item.intentos = (item.intentos || 0) + 1;
        item.ultimo_error = (resp && (resp.mensaje || resp.error)) || "Error desconocido";
        item.codigo_error = (resp && resp.codigo) || "";
        await colaActualizar(item);
        if (idTrabajo) trabajosTrabados.add(idTrabajo);
      }
    } catch (err) {
      // sin señal real o el servidor no contestó: se corta y se reintenta después
      console.warn("Sin conexión o sin respuesta del servidor; se reintenta después.", err);
      sinRed = true;
      break;
    }
    await updateQueueBadge();
  }

  syncBtn.textContent = originalLabel;
  sincronizando = false;
  const quedan = await colaContar();
  if (enviados > 0) actualizarCatalogosDesdePlanilla(); // refrescar listas abiertas
  if (typeof fotosEstado === "function") fotosEstado(quedan === 0 ? "✅ Llegó todo. Ya podés cerrar la app." : "⏳ Quedó guardado en el celular. Se manda solo cuando haya señal y abras la app.");
  if (carteles.length && typeof fotosEstado === "function") fotosEstado((quedan === 0 ? "✅ Llegó todo. " : "") + "🏷️ Poné en " + (carteles.length === 1 ? "el cartel: " : "los carteles: ") + carteles.join(" · ") + ". También queda anotado en el inicio.");   // fotos.js
  if (quedan === 0) showSyncFeedback(`Listo — se enviaron ${enviados} registro(s)`);
  else if (sinRed) showSyncFeedback(`Sin señal — quedan ${quedan} pendientes, se reintenta solo`);
  else if (ocupado) { showSyncFeedback(`Servidor ocupado — quedan ${quedan}, se mandan solos en un minuto`); setTimeout(() => trySync(), 60000); }
  else showSyncFeedback(`Quedan ${quedan} pendientes — se reintenta más tarde`);
  if (typeof extFallidosAviso === "function") extFallidosAviso();   // aviso «No se pudo enviar» en el inicio (extintores.js)
}

function showSyncFeedback(msg) {
  const badge = document.getElementById("queueBadge");
  badge.textContent = msg;
  badge.classList.add("show");
  setTimeout(() => { updateQueueBadge(); }, 2500);
}

document.getElementById("syncBtn").addEventListener("click", () => trySync(true));
window.addEventListener("online", () => { setNetDot(true); trySync(); });
window.addEventListener("offline", () => setNetDot(false));

function setNetDot(online) {
  document.getElementById("netDot").classList.toggle("offline", !online);
}

// ============================================================
// AYUDA — botón "?" con explicación simple de la pantalla actual
// ============================================================
async function showHelp() {
  const pasoActual = currentModule ? stepList[stepIndex] : "home";
  const texto = AYUDA_TEXTOS[pasoActual] || "Tocá las imágenes grandes para avanzar. Si tenés dudas, preguntale a Belén.";
  const helpText = document.getElementById("helpText");
  helpText.textContent = texto;
  // pie de la ayuda: versión y, en el inicio, el estado de lo pendiente
  const pie = document.createElement("div");
  pie.style.cssText = "margin-top:14px; font-size:.8rem; opacity:.7;";
  let detalle = "Versión " + APP_VERSION;
  if (pasoActual === "home") {
    try {
      const cola = await colaListar();
      if (cola.length) {
        detalle += ` · ${cola.length} registro(s) sin enviar`;
        const conError = cola.find(it => it.ultimo_error);
        if (conError) detalle += ` · último aviso de la planilla: ${conError.ultimo_error}`;
      } else {
        detalle += " · todo enviado";
      }
    } catch (err) { /* sin datos de la cola */ }
  }
  detalle += " · Si algo no anda, avisale a Belén.";
  pie.textContent = detalle;
  helpText.appendChild(pie);
  document.getElementById("helpOverlay").classList.add("show");
}
function hideHelp() {
  document.getElementById("helpOverlay").classList.remove("show");
}
document.getElementById("helpBtn").addEventListener("click", showHelp);
document.getElementById("helpCloseBtn").addEventListener("click", hideHelp);
document.getElementById("helpOverlay").addEventListener("click", (e) => {
  if (e.target.id === "helpOverlay") hideHelp();
});

// ============================================================
// CATÁLOGOS DESDE LA PLANILLA
// Al abrir con señal, la app descarga de la planilla las listas
// (operarios, establecimientos, sectores, plagas, productos, dosis) y
// guarda una copia en el celular. Sin señal usa esa copia; si nunca pudo
// descargar, usa las listas de respaldo de data.js.
// ============================================================
const CATALOGOS_KEY = "mipyv_catalogos_v1";

const esSi = (v) => String(v || "").trim().toUpperCase().startsWith("SI");
const texto = (v) => String(v === undefined || v === null ? "" : v).trim();

function reemplazarLista(lista, nuevos) {
  if (!Array.isArray(nuevos) || nuevos.length === 0) return false; // nunca vaciar una lista
  lista.length = 0;
  nuevos.forEach(x => lista.push(x));
  return true;
}
function reemplazarObjeto(obj, nuevo) {
  if (!nuevo || Object.keys(nuevo).length === 0) return false;
  Object.keys(obj).forEach(k => delete obj[k]);
  Object.assign(obj, nuevo);
  return true;
}

// Convierte lo que devuelve la planilla al formato que usa la app.
function convertirCatalogos(d) {
  const out = {};
  if (Array.isArray(d.operarios)) {
    out.operarios = d.operarios
      .filter(r => texto(r.id_operario) && esSi(r.activo))
      .map(r => ({ id: texto(r.id_operario), nombre: texto(r.nombre), inicial: texto(r.inicial) || texto(r.nombre).charAt(0) }));
  }
  if (Array.isArray(d.establecimientos)) {
    out.establecimientos = d.establecimientos
      .filter(r => texto(r.id_establecimiento) && esSi(r.activo))
      .map(r => ({ id: texto(r.id_establecimiento), nombre: texto(r.nombre), tipo: texto(r.tipo), plantas: listaPlantas(r.plantas) }));
  }
  if (Array.isArray(d.sectores)) {
    out.sectores_hospital = d.sectores.filter(r => texto(r.nombre_sector) && esSi(r.aplica_hospital)).map(r => texto(r.nombre_sector));
    out.sectores_dependencias = d.sectores.filter(r => texto(r.nombre_sector) && esSi(r.aplica_dependencias_caps)).map(r => texto(r.nombre_sector));
  }
  if (Array.isArray(d.plagas)) {
    out.plagas = d.plagas
      .filter(r => texto(r.id_plaga))
      .map(r => ({ id: texto(r.id_plaga), nombre: texto(r.nombre_plaga), icono: texto(r.icono) || "bug" }));
  }
  if (Array.isArray(d.productos)) {
    const activos = d.productos.filter(r => texto(r.id_producto) && !/^(inactivo|no)\b/i.test(texto(r.estado)));
    out.productos = activos.map(r => ({
      id: texto(r.id_producto), nombre: texto(r.nombre_comercial),
      color: texto(r.color) || "#5894A7", icono: texto(r.icono) || "bottle",
    }));
    out.familias = {};
    activos.forEach(r => {
      const fam = texto(r.familia_seguridad).split(",").map(x => x.trim()).filter(Boolean);
      out.familias[texto(r.id_producto)] = fam.length ? fam : ["general"];
    });
  }
  if (Array.isArray(d.extintores)) out.extintores = d.extintores;
  if (d.extintores_lugares && typeof d.extintores_lugares === "object") out.extintores_lugares = d.extintores_lugares;   // lugar → sitio y dependencia (29/10/2026)
  if (d.tanques && Array.isArray(d.tanques.tanques)) out.tanques = d.tanques;   // tanques y cisternas (Tanques_MIPyV.gs)
  if (Array.isArray(d.tipos_tarea)) {
    out.tipos_tarea = d.tipos_tarea.map(texto).filter(Boolean);
  }
  if (Array.isArray(d.dosis_frecuencia)) {
    out.dosis = {};
    d.dosis_frecuencia.forEach(r => {
      if (!texto(r.id_plaga) || !texto(r.id_producto)) return;
      out.dosis[`${texto(r.id_plaga)}|${texto(r.id_producto)}`] = {
        dosis: texto(r.dosis_estandar) || DOSIS_DEFAULT.dosis,
        frecuencia: texto(r.frecuencia_estandar) || DOSIS_DEFAULT.frecuencia,
        puntos: texto(r.puntos_criticos_sugeridos) || "—",
      };
    });
  }
  return out;
}

function aplicarCatalogos(c) {
  if (!c) return;
  reemplazarLista(OPERARIOS, c.operarios);
  reemplazarLista(ESTABLECIMIENTOS, c.establecimientos);
  reemplazarLista(SECTORES_HZT, c.sectores_hospital);
  reemplazarLista(SECTORES_DEPENDENCIAS, c.sectores_dependencias);
  reemplazarLista(PLAGAS, c.plagas);
  reemplazarLista(PRODUCTOS, c.productos);
  reemplazarObjeto(FAMILIA_PRODUCTO, c.familias);
  reemplazarObjeto(DOSIS_FRECUENCIA, c.dosis);
  reemplazarLista(CAPS_SANEAMIENTO, ESTABLECIMIENTOS.filter(e => e.tipo === "CAP"));
  reemplazarLista(TIPOS_TAREA_HYS, c.tipos_tarea);
  if (Array.isArray(c.extintores)) EXTINTORES_CAT = c.extintores;
  if (c.extintores_lugares && typeof c.extintores_lugares === "object") EXTINTORES_LUG = c.extintores_lugares;
  if (typeof extTablaRefrescar === "function") extTablaRefrescar();   // tabla de extintores cargados (extintores.js)
  if (typeof avisosPintar === "function") avisosPintar();   // 03/11/2026: «Para hacer ahora» muestra lo que falta cargar de extintores
  // volver a dibujar las grillas con las listas nuevas
  renderOperarios();
  renderTiposTarea();
}

function cargarCatalogosGuardados() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CATALOGOS_KEY) || "null");
    if (guardado && guardado.catalogos) aplicarCatalogos(guardado.catalogos);
  } catch (err) {
    console.warn("No se pudo leer la copia de catálogos del celular.", err);
  }
}

// Solo actualiza las pantallas si el operario está en el inicio,
// para no cambiarle la lista mientras está cargando una visita.
async function actualizarCatalogosDesdePlanilla() {
  if (!navigator.onLine) return;
  if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.includes("PEGAR_ACA")) return;
  try {
    if (typeof accesoToken === "function" && !accesoToken()) return;   // 06/11/2026: sin ingreso no se descargan datos
    const res = await fetch(CONFIG.APPS_SCRIPT_URL + "?t=" + encodeURIComponent(accesoToken()), { method: "GET" });
    const datos = await res.json();
    if (datos && datos.codigo === "sin_acceso") { if (typeof accesoVencido === "function") accesoVencido(datos.mensaje); return; }
    const catalogos = convertirCatalogos(datos);
    try {
      localStorage.setItem(CATALOGOS_KEY, JSON.stringify({ fecha: new Date().toISOString(), catalogos }));
    } catch (err) { /* sin espacio: se sigue con lo que hay */ }
    // listas de trabajos e intervenciones abiertas: la planilla manda
    if (Array.isArray(datos.trabajos_abiertos)) guardarCopia(TRABAJOS_PLANILLA_KEY, datos.trabajos_abiertos);
    if (Array.isArray(datos.intervenciones_abiertas)) guardarCopia(INTERV_PLANILLA_KEY, datos.intervenciones_abiertas);
    if (!currentModule) aplicarCatalogos(catalogos);
    if (catalogos.tanques && typeof tqAplicarCatalogo === "function") tqAplicarCatalogo(catalogos.tanques);   // aunque esté cargando (no cambia el formulario abierto)
    if (typeof avisosDatos === "function") avisosDatos(datos);   // casos por vencer y solicitudes (avisos.js)
    if (typeof edDatos === "function") edDatos(datos);   // relevamiento de edificios (edificio.js, 03/11/2026)
    if (typeof jorDatos === "function") jorDatos(datos);   // jornada diaria: días que falta cargar (jornada.js, 08/11/2026)
  } catch (err) {
    console.warn("No se pudieron descargar los catálogos de la planilla; se usa la copia del celular.", err);
  }
}

// ============================================================
// INIT
// ============================================================
document.getElementById("iconBug").innerHTML = renderIcon("bug");
document.getElementById("iconBroom").innerHTML = renderIcon("broom");

setNetDot(navigator.onLine);
cargarCatalogosGuardados();
actualizarCatalogosDesdePlanilla();
migrarColaVieja()
  .catch(err => console.warn("No se pudo migrar la cola vieja.", err))
  .finally(async () => { await limpiarErroresPasajeros(); updateQueueBadge(); trySync(); });
// reintento automático cada 5 minutos mientras la app esté abierta
setInterval(() => trySync(), 5 * 60 * 1000);
progressWrap.style.display = "none";
bottomBar.style.display = "none";

document.getElementById("appVersion").textContent = "Versión " + APP_VERSION;
borradorMostrarAviso();

// ============================================================
// ACTUALIZACIÓN AUTOMÁTICA
// El celular revisa si hay versión nueva cada vez que se abre la app.
// Si la hay, la descarga y se recarga sola, pero solo en la pantalla de
// inicio, para no cortar a nadie a mitad de una carga.
// ============================================================
let hayVersionNueva = false;
function recargarSiCorresponde() {
  if (hayVersionNueva && !currentModule && !sincronizando) window.location.reload();   // nunca a mitad de un envío
}
if ("serviceWorker" in navigator) {
  const yaTeniaVersion = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
    .then(reg => { reg.update(); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && navigator.onLine) reg.update().catch(() => {}); }); })   // también al volver a la app sin cerrarla
    .catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!yaTeniaVersion) return; // primera instalación: no hace falta recargar
    hayVersionNueva = true;
    recargarSiCorresponde();
  });
}
