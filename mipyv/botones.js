// ============================================================
// PLAGAS Y LIMPIEZA CON BOTONES (26/12/2026, pedido de Belén: que escriban menos, que las respuestas salgan siempre igual,
// y que lo entienda alguien con pocos estudios)
// Una pregunta por pantalla, botones grandes con dibujo y «🔊 Escuchar». Solo se escribe en Observaciones, si quieren.
// Varios días de lo mismo son UN trabajo: si en ese lugar ya hay uno sin terminar, la app pregunta si es el mismo.
// EPP: solo si usó el que corresponde (Sí / No). Los horarios siguen siendo por persona.
// Se carga después de app.js y antes de fotos.js. Guarda en las hojas de siempre (visitas, avances_saneamiento) y suma las
// columnas que_hizo, bolsas, que_falto y aviso_accidente, que usa la hoja RESUMEN (Resumen_MIPyV.gs).
// ============================================================
const B_NOENTRE = "No pude entrar", B_PRODUCTO = "Puse producto", B_SINPLAGA = "No vi nada";
const B_PARTES = [["🚪", "Entrada"], ["🩺", "Consultorio"], ["🍳", "Cocina"], ["🚽", "Baño"], ["🌳", "Patio"], ["🏠", "Techo"], ["📦", "Depósito"], ["🕳️", "Cámara o desagüe"]];
const B_HICE = {
  mipyv: [["👀", "Revisé"], ["🧴", B_PRODUCTO], ["🪹", "Saqué nidos"], ["🕊️", "Saqué palomas muertas"], ["🧹", "Limpié suciedad de paloma"], ["🚧", "Tapé agujeros"], ["🕳️", "Limpié la cámara"], ["🌳", "Limpié el patio"], ["⛔", B_NOENTRE]],
  saneamiento: [["🌿", "Corté yuyos"], ["✂️", "Podé ramas"], ["🛍️", "Junté y embolsé"], ["🗑️", "Saqué basura"], ["🪠", "Destapé el caño"], ["🪵", "Saqué raíces o tierra"], ["🔩", "Cambié un caño"], ["🚰", "Probé con agua"], ["🌧️", "Limpié canaletas"], ["🚧", "Tapé agujeros"], ["🧴", B_PRODUCTO], ["⛔", B_NOENTRE]],
};
const B_FALTA = [["🔧", "Se rompió la máquina"], ["⛽", "Sin nafta, aceite o tanza"], ["🌧️", "Lluvia o viento"], ["🔒", "Estaba cerrado"], ["🪜", "Falta escalera"], ["🧴", "Falta producto"], ["🧤", "Faltan guantes"], ["⏰", "No alcanzó el tiempo"]];
const B_TERMINE = "Sí, terminé", B_SIGUE = "No, falta";
const B_GRUPOS = [["CAP", "CAPS"], ["Hospital", "Hospital"], ["Dependencia", "Otros lugares"]];

let bo = null;          // lo que se va respondiendo (fotos.js lo guarda en el celular)
let bIguales = [];      // trabajos o casos sin terminar en el lugar elegido

function bNuevo() {
  return { id: null, lugar: null, tipo: null, grupo: "CAP", parte: null, servicio: "", id_plaga: null, plaga: null, icono: "", mismo: null, iguales: [], hice: [], bolsas: 0,
    id_producto: null, producto: null, epp: null, quedo: null, falta: [], con: null, otraHora: false, h: ["", "", "", ""], ayer: false, accidente: false, obs: "" };
}
const bPlagas = () => currentModule === "mipyv";
const bConProducto = () => bo.hice.includes(B_PRODUCTO), bNoEntre = () => bo.hice.includes(B_NOENTRE);

// ---------- Pasos ----------
function bPasos() {
  const P = stepList.includes("quien") ? ["quien"] : [];
  P.push("b-lugar");
  if (bPlagas()) P.push("b-parte", "b-plaga");
  if (bo.iguales.length) P.push("b-mismo");
  P.push("b-hice");
  if (bConProducto()) P.push("b-producto");
  if (!bNoEntre()) P.push("b-epp", "b-quedo");
  P.push("b-fotos", "b-hora", "b-fin", bPlagas() ? "m-sent" : "s-sent");
  return P;
}
function bEmpezar() {
  bo = bNuevo(); fotosDataUrls = []; hrEditando.clear();
  const yo = typeof accesoOperarioId === "function" ? OPERARIOS.find((o) => o.id === accesoOperarioId()) : null;
  if (yo) currentOperario = yo;   // entró con su contraseña: no hace falta preguntarle quién es
  stepList = yo ? [] : ["quien"]; stepList = bPasos();
  if (navigator.onLine) actualizarCatalogosDesdePlanilla();   // trae los trabajos sin terminar que cargó el otro
}
function bListo(p) {
  if (p === "b-lugar") return !!bo.id;
  if (p === "b-parte") return !!bo.parte && (bo.tipo !== "Hospital" || !!bo.servicio);
  if (p === "b-plaga") return !!bo.plaga;
  if (p === "b-mismo") return bo.mismo !== null;
  if (p === "b-hice") return bo.hice.length > 0;
  if (p === "b-producto") return !!bo.id_producto;
  if (p === "b-epp") return !!bo.epp;
  if (p === "b-quedo") return bo.quedo === B_TERMINE || (bo.quedo === B_SIGUE && bo.falta.length > 0);
  if (p === "b-hora") return bo.con !== null && bHoraOk(0) && (!(bo.con && bo.otraHora) || bHoraOk(2));
  return true;
}
const bHoraOk = (i) => !!bo.h[i] && !!bo.h[i + 1] && bo.h[i + 1] > bo.h[i];
// «Siguiente» y «Enviar» (lo llama goNext, de app.js)
async function bAvanzar(p) {
  if (p === "b-lugar" && !bPlagas()) await bBuscarIguales();
  if (p === "b-plaga") await bBuscarIguales();
  if (stepList[stepIndex] !== p) return;   // tocó dos veces mientras buscaba
  if (p === "b-fin") { bEnviar(); return; }
  stepList = bPasos(); stepIndex = stepList.indexOf(p) + 1;
  showStep(stepList[stepIndex]);
}

// ---------- ¿Es el mismo trabajo? ----------
const bDia = (f) => { const d = new Date(f); return f && !isNaN(d) ? d.toLocaleDateString("es-AR", { day: "numeric", month: "numeric" }) : ""; };
const bTipoTrabajo = (t) => /ca[ñn]|pluvial|ra[ií]ces|probé con agua/i.test(t || "") ? "Cañerías y desagües" : /roedor/i.test(t || "") ? "Roedores" : t ? "Limpieza del predio" : "";
async function bBuscarIguales() {
  let L;
  if (bPlagas()) {
    L = bo.id_plaga ? (await intervencionesParaMostrar()).filter((x) => x.id_establecimiento === bo.id && x.id_plaga === bo.id_plaga)
      .map((x) => ({ clave: x.protocolo, que: bo.plaga, cuando: x.fecha_ultima || "", sector: x.sector })) : [];
  } else {
    L = (await trabajosParaMostrar()).filter((x) => x.id_establecimiento === bo.id)
      .map((x) => ({ clave: x.id_trabajo, que: bTipoTrabajo(x.ultimas_tareas), cuando: x.ultima_fecha || x.fecha_inicio || "", juntos: [], trabajo: x }));
  }
  L.sort((a, b) => String(b.cuando).localeCompare(String(a.cuando)));
  // Dos trabajos de limpieza abiertos por lo mismo en el mismo lugar son uno solo: se muestra el último y los dos se cierran juntos
  if (!bPlagas()) L = L.filter((x, i) => { const p = x.que && L.slice(0, i).find((y) => y.que === x.que); if (p) p.juntos.push(x.clave); return !p; });
  L = L.slice(0, 3);
  if (JSON.stringify(L.map((x) => x.clave)) !== JSON.stringify(bo.iguales.map((x) => x.clave))) bo.mismo = null;
  bo.iguales = L;
}

// ---------- Dibujo de cada pantalla ----------
const bDib = (x) => /^[a-z_]+$/.test(x) ? renderIcon(x) : `<b class="b-emo" aria-hidden="true">${x}</b>`;
const bOp = (dib, txt, on, dato, clase) => `<button type="button" class="b-op ${clase || ""}" aria-pressed="${!!on}" ${dato}>${bDib(dib)}<span>${escX(txt)}</span></button>`;
const bGrilla = (L, on, dato, clase) => `<div class="b-gr">${L.map((o, i) => bOp(o[0], o[1], on(o[1]), `data-${dato}="${i}"`, clase)).join("")}</div>`;
const bCompanero = () => { const o = OPERARIOS.find((x) => currentOperario && x.id !== currentOperario.id); return o ? o.nombre : "el otro operario"; };
const bPreg = { "b-lugar": "¿Dónde estás?", "b-parte": "¿En qué parte?", "b-plaga": "¿Qué viste?", "b-hice": "¿Qué hiciste?", "b-producto": "¿Qué producto pusiste?", "b-epp": "¿Usaste el EPP que corresponde?",
  "b-quedo": "¿Terminaste?", "b-fotos": "Sacá fotos", "b-hora": "¿Cuándo trabajaste?", "b-fin": "¿Pasó algo más?" };
const bPregunta = (p) => p !== "b-mismo" ? bPreg[p] : bPlagas() ? `Acá ya hay un caso de ${bo.plaga} sin terminar. ¿Es el mismo?` : "Acá ya hay una limpieza sin terminar. ¿Es la misma?";
const bLugares = () => bPlagas() ? ESTABLECIMIENTOS.filter((e) => e.tipo === bo.grupo) : CAPS_SANEAMIENTO;
function bProductos() {   // primero los que van para esa plaga; no se listan «sin aplicación» ni «control físico»
  const L = PRODUCTOS.filter((p) => !(FAMILIA_PRODUCTO[p.id] || []).some((f) => f === "inspeccion" || f === "fisico"));
  const van = (p) => !!DOSIS_FRECUENCIA[bo.id_plaga + "|" + p.id];
  return [L.filter(van), L.filter((p) => !van(p))];
}
function bDosis() { return dosisPara(bPlagas() ? bo.id_plaga : null, bo.id_producto); }
function bCuidados() {
  const F = FAMILIA_PRODUCTO[bo.id_producto] || ["general"];
  return F.map((k) => (RECOMENDACIONES_SEGURIDAD[k] || { items: [] }).items).reduce((a, b) => a.concat(b), []);
}

function bPintar(arriba) {
  const p = stepList[stepIndex], el = document.getElementById("bPantalla"); if (!bo || !/^b-/.test(p || "")) return;
  let h = `<div class="b-cab"><h2>${escX(bPregunta(p))}</h2><button type="button" class="b-oir" data-oir="1">🔊<small>Escuchar</small></button></div>`;
  if (p === "b-lugar") {
    if (bPlagas()) h += `<div class="b-tres">${B_GRUPOS.map((g, i) => `<button type="button" data-grupo="${i}" aria-pressed="${bo.grupo === g[0]}">${g[1]}</button>`).join("")}</div>`;
    h += bGrilla(bLugares().map((e) => [{ Hospital: "hospital", CAP: "cap" }[e.tipo] || "building", e.nombre]), (t) => bo.lugar === t, "lugar");
  } else if (p === "b-parte") {
    if (bo.tipo === "Hospital") h += `<label class="b-lab">¿Qué servicio?<select data-campo="servicio"><option value="">Tocá y elegí</option>${SECTORES_HZT.map((s) => `<option${s === bo.servicio ? " selected" : ""}>${escX(s)}</option>`).join("")}</select></label>`;
    h += bGrilla(B_PARTES, (t) => bo.parte === t, "parte");
  } else if (p === "b-plaga") {
    h += bGrilla(PLAGAS.map((x) => [x.icono, x.nombre]).concat([["👍", B_SINPLAGA]]), (t) => bo.plaga === t, "plaga");
  } else if (p === "b-mismo") {
    h += `<div class="b-gr">${bo.iguales.map((x, i) => bOp("▶️", "Sí, sigo con " + (bPlagas() ? "ese" : "esa") + (x.que && !bPlagas() ? ": " + x.que : "") + (x.cuando ? " (última vez, " + bDia(x.cuando) + ")" : ""), bo.mismo === x.clave, `data-mismo="${i}"`, "lar")).join("")}
      ${bOp("🆕", "No, es otro trabajo", bo.mismo === "", 'data-mismo="no"', "lar")}</div>`;
  } else if (p === "b-hice") {
    h += `<p class="b-chico">Tocá todo lo que hiciste hoy.</p>` + bGrilla(B_HICE[currentModule], (t) => bo.hice.includes(t), "hice");
    if (!bNoEntre()) h += `<div class="b-sub">¿Cuántas bolsas?</div><div class="b-cuenta"><button type="button" data-bolsa="-1" aria-label="Una bolsa menos">−</button><span>${bo.bolsas}</span><button type="button" data-bolsa="1" aria-label="Una bolsa más">+</button><button type="button" data-bolsa="10" aria-label="Diez bolsas más">+10</button></div>`;
    if (!bPlagas()) h += `<p class="b-chico">💧 ¿Limpiaste un tanque de agua? No va acá: va en el inicio, «Tanques y cisternas».</p>`;
  } else if (p === "b-producto") {
    if (bo.id_producto) h += `<div class="b-cuid"><p class="b-dosis"><b>${escX(bo.producto)}</b><br>Dosis: ${escX(bDosis().dosis)}</p><p><b>⚠️ Cuidado</b></p><ul>${bCuidados().map((x) => `<li>${escX(x)}</li>`).join("")}</ul></div>`;
    const [van, otros] = bProductos(), gr = (L) => `<div class="b-gr">${L.map((x) => `<button type="button" class="b-op" aria-pressed="${bo.id_producto === x.id}" data-prod="${escX(x.id)}">${renderIcon(x.icono, null, x.color)}<span>${escX(x.nombre)}</span></button>`).join("")}</div>`;
    h += gr(van.length ? van : otros) + (van.length && otros.length ? `<div class="b-sub">Otros productos</div>` + gr(otros) : "");
  } else if (p === "b-epp") {
    h += bGrilla([["✅", "Sí"], ["❌", "No"]], (t) => bo.epp === t, "epp", "lar");
  } else if (p === "b-quedo") {
    h += bGrilla([["✅", B_TERMINE], ["⏸️", B_SIGUE]], (t) => bo.quedo === t, "quedo", "lar");
    if (bo.quedo === B_SIGUE) h += `<div class="b-sub" id="bPorQue">¿Por qué falta?</div>` + bGrilla(B_FALTA, (t) => bo.falta.includes(t), "falta");
  } else if (p === "b-fotos") {
    h += `<div class="b-fotos">${fotosDataUrls.map((u, i) => `<div class="b-foto"><img src="${u}" alt="Foto ${i + 1}"><button type="button" data-sacar="${i}" aria-label="Borrar la foto ${i + 1}">✕</button></div>`).join("")}
      ${fotosDataUrls.length < 5 ? '<button type="button" class="b-foto mas" data-foto="1" aria-label="Agregar una foto">📷</button>' : ""}</div><div class="b-sub">${fotosDataUrls.length} de 5 fotos</div>`;
  } else if (p === "b-hora") {
    const par = (i, quien) => hrHtml("b" + i, [`data-hora="${i}"`, `data-hora="${i + 1}"`], bo.h[i], bo.h[i + 1], quien, bo.ayer ? hrAyer() : jorHoyISO());   // horas.js
    h += `<div class="b-tres b-dos">${["Hoy", "Ayer"].map((t, i) => `<button type="button" data-ayer="${i}" aria-pressed="${bo.ayer === !!i}">${t}</button>`).join("")}</div>` + par(0, currentOperario ? currentOperario.nombre : "") + `<div class="b-sub">¿Con quién?</div>` + bGrilla([["🧍", "Solo"], ["👥", "Con " + bCompanero()]], (t) => bo.con !== null && (t === "Solo") === !bo.con, "con");
    if (bo.con) h += `<div class="b-sub">¿Tu compañero hizo la misma hora?</div>` + bGrilla([["✅", "Sí"], ["❌", "No"]], (t) => (t === "No") === bo.otraHora, "igual") + (bo.otraHora ? `<div style="height:14px"></div>` + par(2, bCompanero()) : "");
  } else if (p === "b-fin") {
    h += `<div class="b-gr">${bOp("⚠️", "Me lastimé o casi me lastimo", bo.accidente, 'data-accidente="1"', "lar")}</div>
      <label class="b-lab" style="margin-top:18px">${bo.accidente ? "¿Qué te pasó?" : "Observaciones"}<textarea rows="4" data-campo="obs" placeholder="Si querés, contá algo más">${escX(bo.obs)}</textarea></label>
      <div class="b-queda"><b>Se va a mandar esto:</b><p>${escX([bo.lugar, bSector()].filter(Boolean).join(" · "))}</p><p>${escX(bFrase())}</p><p>${escX(bCierre())}</p><p>${bo.ayer ? "Ayer, " : ""}${bo.h[0]} a ${bo.h[1]} · ${fotosDataUrls.length} ${fotosDataUrls.length === 1 ? "foto" : "fotos"}</p></div>`;
  }
  el.innerHTML = h; bControles(p);
  if (arriba) { screensEl.scrollTop = 0; try { speechSynthesis.cancel(); } catch (e) { /* sin voz */ } }
}
// Deja el botón «Siguiente» como corresponde
function bControles(p) {
  nextBtn.disabled = !bListo(p);
}

// ---------- Toques ----------
const bPone = (L, v) => { const i = L.indexOf(v); if (i < 0) L.push(v); else L.splice(i, 1); };
document.getElementById("bPantalla").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || !bo) return;
  if (b.closest(".hr")) return;   // horario: lo atiende horas.js
  const D = b.dataset, p = stepList[stepIndex]; let sigue = false;
  if (D.oir) { bEscuchar(p); return; }
  if (D.grupo) bo.grupo = B_GRUPOS[D.grupo][0];
  if (D.lugar) { const l = bLugares()[D.lugar]; if (bo.id !== l.id) { bo.servicio = ""; bo.mismo = null; } bo.id = l.id; bo.lugar = l.nombre; bo.tipo = l.tipo; sigue = true; }
  if (D.parte) { bo.parte = B_PARTES[D.parte][1]; sigue = bListo(p); }
  if (D.plaga) { const x = PLAGAS[D.plaga]; if (x) { bo.id_plaga = x.id; bo.plaga = x.nombre; } else { bo.id_plaga = null; bo.plaga = B_SINPLAGA; } bo.id_producto = bo.producto = null; sigue = true; }
  if (D.mismo) { bo.mismo = D.mismo === "no" ? "" : bo.iguales[D.mismo].clave; sigue = true; }
  if (D.hice) {
    const t = B_HICE[currentModule][D.hice][1];
    if (t === B_NOENTRE) { bo.hice = bNoEntre() ? [] : [t]; bo.bolsas = 0; } else { bo.hice = bo.hice.filter((x) => x !== B_NOENTRE); bPone(bo.hice, t); }
    if (!bConProducto()) bo.id_producto = bo.producto = null;
  }
  if (D.bolsa) bo.bolsas = Math.max(0, bo.bolsas + +D.bolsa);
  if (D.prod) { bo.id_producto = D.prod; bo.producto = PRODUCTOS.find((x) => x.id === D.prod).nombre; }
  if (D.epp) { bo.epp = ["Sí", "No"][D.epp]; sigue = true; }
  if (D.quedo) { bo.quedo = [B_TERMINE, B_SIGUE][D.quedo]; if (bo.quedo === B_TERMINE) { bo.falta = []; sigue = true; } }
  if (D.falta) bPone(bo.falta, B_FALTA[D.falta][1]);
  if (D.foto) { elegirOrigenFoto(document.getElementById("bFotoInput"), true, bAgregarFotos); return; }
  if (D.sacar) fotosDataUrls.splice(+D.sacar, 1);
  if (D.con) { bo.con = D.con === "1"; if (!bo.con) bo.otraHora = false; }
  if (D.ayer && bo.ayer !== (D.ayer === "1")) { bo.ayer = D.ayer === "1"; bo.h = ["", "", "", ""]; hrEditando.clear(); }
  if (D.igual) { bo.otraHora = D.igual === "1"; if (bo.otraHora && !bo.h[2]) { bo.h[2] = bo.h[0]; bo.h[3] = bo.h[1]; hrEditando.add("b2"); } }
  if (D.accidente) bo.accidente = !bo.accidente;
  bPintar();
  if (D.prod) screensEl.scrollTop = 0;   // que vean la dosis y los cuidados
  if (D.igual && bo.otraHora) { hrRefrescar(); document.querySelectorAll("#bPantalla .hr")[1].scrollIntoView({ block: "start" }); }
  if (D.quedo && !sigue) document.getElementById("bPorQue").scrollIntoView({ block: "start" });
  if (sigue) setTimeout(() => { if (stepList[stepIndex] === p) goNext(); }, 220);
});
document.getElementById("bPantalla").addEventListener("input", (e) => {
  const D = e.target.dataset, p = stepList[stepIndex]; if (!bo) return;
  if (D.hora) bo.h[+D.hora] = e.target.value;
  if (D.campo) bo[D.campo] = D.campo === "obs" ? e.target.value : e.target.value.trim();
  bControles(p);
});
const bAgregarFotos = (fs) => agregarFotos(fotosDataUrls, fs, () => bPintar());
document.getElementById("bFotoInput").addEventListener("change", (e) => { const fs = Array.from(e.target.files || []); e.target.value = ""; if (fs.length) bAgregarFotos(fs); });
// Lee la pregunta y los botones, para quien le cuesta leer
function bEscuchar(p) {
  try {
    const t = [bPregunta(p)]; document.querySelectorAll("#bPantalla .b-cuid, #bPantalla .b-op span, #bPantalla .b-queda, #bPantalla .hr-cartel").forEach((x) => t.push(x.innerText));
    const u = new SpeechSynthesisUtterance(t.join(". ")); u.lang = "es-AR"; u.rate = .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { alert("Este celular no puede leer en voz alta."); }
}

// ---------- Lo que queda escrito ----------
const bMin = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const bJunta = (L) => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " y " + L[L.length - 1];
const bSector = () => bPlagas() ? [bo.servicio, bo.parte].filter((x, i, L) => x && L.indexOf(x) === i).join(" · ") : "";
const bBolsas = () => bo.bolsas ? bo.bolsas + (bo.bolsas === 1 ? " bolsa" : " bolsas") : "";
const bFalta = () => bNoEntre() ? B_NOENTRE : bo.falta.join(", ");
function bFrase() { return bJunta(bo.hice.map((x, i) => i ? bMin(x) : x)) + (bBolsas() ? ". " + bBolsas() : "") + (bConProducto() && bo.producto ? ". Producto: " + bo.producto : "") + "."; }
function bCierre() { return bNoEntre() ? "" : bo.quedo === B_TERMINE ? "Terminado." : "Quedó sin terminar: " + bJunta(bo.falta.map(bMin)) + "."; }

async function bEnviar() {
  if (nextBtn.dataset.mandando) return;
  const ahora = (bo.ayer ? new Date(hrAyer() + "T" + bo.h[1] + ":00") : new Date()).toISOString(), n = Date.now(), acomp = bo.con ? bCompanero() : null, H = bo.h, obs = bo.obs.trim();
  const accidente = bo.accidente ? "⚠️ Se lastimó o casi se lastima" : "", mismo = bo.iguales.find((x) => x.clave === bo.mismo);
  const comun = { fecha: ahora, id_operario: currentOperario.id, operario: currentOperario.nombre, operario_acompanante: acomp, id_establecimiento: bo.id, establecimiento: bo.lugar,
    epp_utilizado: bo.epp ? "EPP correspondiente: " + bo.epp : "", hora_inicio: H[0], hora_fin: H[1],
    hora_inicio_acompanante: acomp ? (bo.otraHora ? H[2] : H[0]) : null, hora_fin_acompanante: acomp ? (bo.otraHora ? H[3] : H[1]) : null,
    que_hizo: bo.hice.join(", "), bolsas: bo.bolsas || "", que_falto: bFalta(), aviso_accidente: bo.accidente ? "Sí" : "", fotos_base64: fotosDataUrls };
  const q = [];
  if (bPlagas()) {
    const id = "V-" + n, porNombre = (re) => PRODUCTOS.find((x) => re.test(x.nombre)), sin = bConProducto() ? null
      : bo.falta.includes("Falta producto") && porNombre(/^no había producto/i) || bo.hice.includes("Tapé agujeros") && porNombre(/exclusión física/i) || porNombre(/^sin aplicación/i) || { id: "", nombre: "Sin aplicación" };
    const d = bConProducto() ? bDosis() : DOSIS_SIN_APLICACION;
    q.push({ tipo: "visita", data: Object.assign({ id_visita: id }, comun, { tipo_establecimiento: bo.tipo, sector: bSector(), id_plaga: bo.id_plaga || "", tipo_plaga: bo.plaga,
      id_producto: sin ? sin.id : bo.id_producto, producto: sin ? sin.nombre : bo.producto, dosis_aplicada: d.dosis, frecuencia_recomendada: d.frecuencia, puntos_criticos: d.puntos,
      resultado: bNoEntre() && !mismo ? "No se pudo acceder al sector" : bo.quedo === B_TERMINE ? "Resuelto" : "Requiere otra visita",   // si no pudo entrar a un caso ya empezado, el caso sigue abierto
      observaciones: [accidente, bFrase() + (bFalta() && !bNoEntre() ? " " + bCierre() : ""), obs].filter(Boolean).join(" · "), protocolo_existente: mismo ? mismo.clave : null }) });
  } else {
    const idT = mismo ? mismo.clave : "T-" + n, fin = !bNoEntre() && bo.quedo === B_TERMINE, d = bConProducto() ? bDosis() : { dosis: "", frecuencia: "" };
    if (!mismo) q.push({ tipo: "trabajo_nuevo", data: { id_trabajo: idT, id_establecimiento: bo.id, establecimiento: bo.lugar, fecha_inicio: ahora, estado: "Abierto", operario_inicio: currentOperario.nombre } });
    q.push({ tipo: "avance", data: Object.assign({ id_avance: "A-" + n, id_trabajo: idT }, comun, { tareas: bo.hice.slice(), detalle: [accidente, bBolsas(), bNoEntre() || fin ? "" : bCierre()].filter(Boolean).join(" · "), notas: obs,
      producto_biocida: bo.producto || "", dosis_biocida: d.dosis, frecuencia_biocida: d.frecuencia, cierre: fin ? "terminado" : "continua" }) });
    if (fin) [idT].concat(mismo ? mismo.juntos || [] : []).forEach((id) => q.push({ tipo: "cierre_trabajo", data: { id_trabajo: id, fecha_fin: ahora } }));
  }
  // «Me lastimé o casi me lastimo»: además le llega a Belén como novedad (Portal HyS › Plagas › Solicitudes)
  if (bo.accidente) q.push({ tipo: "solicitud", data: { id_solicitud: "S-" + n, fecha: ahora, operario: currentOperario.nombre, tipo: "Novedad", id_establecimiento: bo.id, establecimiento: bo.lugar,
    que: "Se lastimó o casi se lastima", cantidad: "", detalle: [obs || "No escribió qué pasó: preguntarle.", bFrase()].join(" · "), justificacion: "", fotos_base64: [] } });

  nextBtn.dataset.mandando = "1"; nextBtn.disabled = true;
  const guardado = await guardarEnCola(q);
  delete nextBtn.dataset.mandando; nextBtn.disabled = false;
  if (!guardado) return;
  bRecordarAbiertos(q);
  document.getElementById(bPlagas() ? "sentSub" : "sSentSub").textContent = navigator.onLine ? "Guardado. Mandando…" : "Guardado en el celular. Se manda solo cuando haya señal.";
  stepList = bPasos(); stepIndex = stepList.length - 1;
  showStep(stepList[stepIndex]);
  trySync();
}
// Anota enseguida lo que quedó sin terminar (o lo saca si terminó) en las listas del celular, para que la próxima carga ya pregunte
// «¿Es la misma?» aunque la lista de la planilla todavía no se haya vuelto a bajar.
function bRecordarAbiertos(q) {
  const cambiar = (campo, cierra, nuevo, propia, guardarPropia, copia) => {
    const f = (L) => { const viejo = L.find((x) => x[campo] === cierra[0]), R = L.filter((x) => !cierra.includes(x[campo])); if (nuevo) R.push(Object.assign({}, viejo, nuevo)); return R; };
    guardarPropia(f(propia())); const c = leerCopia(copia); if (c) guardarCopia(copia, f(c));
  };
  const v = q.find((x) => x.tipo === "visita"), a = q.find((x) => x.tipo === "avance");
  if (v) {
    const d = v.data, clave = d.protocolo_existente || "PENDIENTE-" + d.id_visita;
    cambiar("protocolo", [clave], d.resultado === "Requiere otra visita" ? { protocolo: clave, id_establecimiento: d.id_establecimiento, establecimiento: d.establecimiento, tipo_establecimiento: d.tipo_establecimiento, id_plaga: d.id_plaga, tipo_plaga: d.tipo_plaga, sector: d.sector, fecha_ultima: d.fecha } : null,
      getIntervencionesAbiertas, setIntervencionesAbiertas, INTERV_PLANILLA_KEY);
  }
  if (a) {
    const d = a.data, fin = q.filter((x) => x.tipo === "cierre_trabajo").map((x) => x.data.id_trabajo);
    cambiar("id_trabajo", fin.length ? fin : [d.id_trabajo], fin.length ? null : Object.assign({ id_trabajo: d.id_trabajo, id_establecimiento: d.id_establecimiento, establecimiento: d.establecimiento, estado: "Abierto", ultima_fecha: d.fecha, ultimas_tareas: d.que_hizo },
      q[0].tipo === "trabajo_nuevo" ? { fecha_inicio: d.fecha } : {}), getTrabajosAbiertos, setTrabajosAbiertos, TRABAJOS_PLANILLA_KEY);
  }
}

// ---------- Estilos ----------
document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
#bPantalla button,#bPantalla input,#bPantalla textarea,#bPantalla select{font-family:inherit;color:#12252d}
.b-cab{display:flex;gap:12px;align-items:flex-start;margin-bottom:14px}.b-cab h2{flex:1;margin:0;font-size:1.65rem;line-height:1.15;font-weight:800;color:var(--mod-primary)}
#bPantalla .b-oir{border:0;border-radius:14px;background:var(--mod-primary);color:#fff;min-width:78px;min-height:56px;font-size:1.3rem;line-height:1.1}.b-oir small{display:block;font-size:.78rem;font-weight:700}
.b-gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.b-op{border:3px solid #c9d7db;border-radius:18px;background:#fff;padding:12px 8px;font-weight:700;font-size:1.05rem;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:112px;overflow-wrap:anywhere}
.b-op .b-emo{font-size:2.4rem;line-height:1;font-weight:400}.b-op svg{width:52px;height:52px}
#bPantalla .b-op[aria-pressed=true],#bPantalla .b-tres [aria-pressed=true]{background:var(--mod-primary);color:#fff;border-color:var(--mod-primary)}
.b-op.lar{grid-column:1/-1;flex-direction:row;justify-content:flex-start;text-align:left;gap:14px;padding:12px 18px;min-height:84px;font-size:1.25rem}
.b-tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:14px}.b-tres button{border:3px solid #c9d7db;border-radius:14px;background:#fff;font-weight:800;font-size:1rem;min-height:56px;padding:6px 4px}
.b-sub{font-weight:800;font-size:1.2rem;margin:20px 0 10px}.b-chico{font-size:1rem;margin:0 0 12px}.b-gr+.b-chico,.b-cuenta+.b-chico{margin-top:18px}
.b-cuenta{display:flex;align-items:center;gap:12px;font-size:1.7rem;font-weight:800}.b-cuenta span{min-width:44px;text-align:center}.b-cuenta button{width:64px;height:60px;border-radius:16px;border:0;background:var(--mod-claro);font-size:1.7rem;font-weight:800}.b-cuenta button:last-child{font-size:1.2rem}
.b-cuid{background:#ffefb8;color:#241c00;border-radius:16px;padding:14px 16px;margin-bottom:16px;font-size:1.05rem;line-height:1.35}.b-cuid p{margin:0 0 8px}.b-cuid ul{margin:0;padding-left:20px}.b-cuid li{margin-bottom:6px}.b-dosis{font-size:1.2rem}
.b-lab{display:block;font-weight:800;font-size:1.15rem;margin-bottom:14px}.b-lab input,.b-lab textarea,.b-lab select{display:block;width:100%;margin-top:6px;font-size:1.25rem;padding:13px;border:3px solid #c9d7db;border-radius:16px;background:#fff}
.b-dos{grid-template-columns:repeat(2,minmax(0,1fr))}
.b-fotos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.b-foto{position:relative;aspect-ratio:1;border-radius:16px;overflow:hidden}.b-foto img{width:100%;height:100%;object-fit:cover}
.b-foto>button{position:absolute;top:6px;right:6px;width:46px;height:46px;border-radius:50%;border:0;background:#fff;font-size:1.3rem;font-weight:800}.b-foto.mas{border:3px dashed #7d9aa3;background:var(--mod-claro);font-size:3.2rem}
.b-queda{background:var(--mod-claro);border-radius:16px;padding:14px 16px;margin-top:8px;font-size:1.05rem;line-height:1.35}.b-queda p{margin:6px 0 0}` }));
