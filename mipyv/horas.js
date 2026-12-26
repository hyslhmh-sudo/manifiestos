// ============================================================
// HORAS RÁPIDAS (26/12/2026, pedido de Belén: «es requisito obligatorio completar; facilitar que la completen, agilizar»)
// En vez de dos relojes vacíos, la app propone el horario y se confirma con un toque. Vale en todas las tareas: Plagas, Limpieza,
// otra tarea de HyS, tanques y edificios. Sin horario confirmado no se puede enviar.
// Cómo propone: empezó = cuando terminó su tarea anterior de ese día o, si es la primera, su hora de siempre (últimos 10 días);
// terminó = ahora, salvo que ya pasó más de una hora de su salida de siempre: ahí propone la de siempre.
// Días de semana sin ninguna carga: al abrir la app los pregunta uno por uno y no deja seguir. Se guardan como jornada (hoja JORNADAS).
// ============================================================
const HR_DESDE = "2026-12-28";        // desde este día se preguntan los días sin carga (lo anterior no se reclama)
const HR_MAX_DIAS = 20;               // no pregunta por días de semana más viejos que esto
const HR_PASO = 15;                   // minutos de cada toque en − y +
const hrAhora = () => { const d = new Date(); return Math.floor((d.getHours() * 60 + d.getMinutes()) / 5) * 5; };
const hrMedio = (L) => { const o = L.slice().sort((a, b) => a - b); return Math.round(o[Math.floor((o.length - 1) / 2)] / 5) * 5; };
const hrAyer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hrISO(d); };
const hrISO = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hrTxt = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");

// Tramos ya cargados de un día, en minutos
function hrDelDia(x) {
  const j = x && x.jornada; if (!j) return jorUnir((x && x.tramos) || []);
  return j.no_trabajo ? [] : jorUnir([{ ini: j.entrada1, fin: j.salida1 }, { ini: j.entrada2, fin: j.salida2 }]);
}
// Su horario de siempre: el del medio de los últimos 10 días con horas
function hrSiempre(persona) {
  const D = persona ? jorDiasDe(persona) : {}, L = Object.keys(D).sort().reverse().map((f) => hrDelDia(D[f])).filter((T) => T.length).slice(0, 10);
  return L.length ? { ini: hrMedio(L.map((T) => T[0][0])), fin: hrMedio(L.map((T) => T[T.length - 1][1])) } : { ini: 480, fin: 840 };
}
function hrProponer(persona, fecha) {
  const S = hrSiempre(persona), T = persona ? hrDelDia(jorDiasDe(persona)[fecha]) : [], ini = T.length ? T[T.length - 1][1] : S.ini, ahora = hrAhora();
  let fin = fecha !== jorHoyISO() || ahora > S.fin + 60 ? S.fin : ahora;
  if (fin <= ini && fecha === jorHoyISO()) fin = ahora;
  return { ini: ini, fin: fin - ini >= 5 ? fin : null };
}

// attr: los atributos de cada campo, para que el módulo que lo usa los lea como siempre
const hrEditando = new Set();
function hrHtml(clave, attr, ini, fin, persona, fecha) {
  const fila = (i, txt, v) => `<div class="hr-fila"><b>${txt}</b><button type="button" data-hrmas="${i},-1" aria-label="${txt}: 15 minutos antes">−</button><input type="time" ${attr[i]} value="${v || ""}" aria-label="${txt}"><button type="button" data-hrmas="${i},1" aria-label="${txt}: 15 minutos después">+</button></div>`;
  setTimeout(hrRefrescar, 0);
  return `<div class="hr" data-clave="${clave}" data-persona="${escX(persona || "")}" data-fecha="${fecha || jorHoyISO()}">
    <div class="hr-cartel"><small></small><b></b><span></span></div>
    <button type="button" class="hr-si" data-hrsi="1">✅ Sí, está bien</button>
    <div class="hr-edit">${fila(0, "Empecé", ini)}${fila(1, "Terminé", fin)}<button type="button" class="hr-ahora" data-hrahora="1">🕐 Terminé recién</button></div>
    <button type="button" class="hr-cambiar" data-hrcambiar="1">✏️ Cambiar la hora</button><p class="hr-mal"></p></div>`;
}
const hrCampos = (el) => el.querySelectorAll('input[type="time"]');
function hrPoner(el, vals) {
  const I = hrCampos(el);
  vals.forEach((m, i) => { if (m != null) I[i].value = jorHHMM(Math.max(0, Math.min(1439, m))); });
  I.forEach((x) => { x.dispatchEvent(new Event("input", { bubbles: true })); x.dispatchEvent(new Event("change", { bubbles: true })); });
  hrRefrescar();
}
function hrRefrescar() {
  document.querySelectorAll(".hr").forEach((el) => {
    const I = hrCampos(el), a = jorMin(I[0].value), b = jorMin(I[1].value), P = hrProponer(el.dataset.persona, el.dataset.fecha), hoy = el.dataset.fecha === jorHoyISO();
    const vacio = a == null && b == null, modo = hrEditando.has(el.dataset.clave) || (vacio ? P.fin == null : a == null || b == null || b <= a) ? "edit" : vacio ? "prop" : "ok";
    el.dataset.modo = modo;
    const x = modo === "prop" ? P.ini : a, y = modo === "prop" ? P.fin : b, bien = x != null && y != null && y > x, C = el.querySelector(".hr-cartel");
    const otro = typeof currentOperario !== "undefined" && currentOperario && el.dataset.persona && el.dataset.persona !== currentOperario.nombre ? el.dataset.persona.split(" ")[0] : "";
    C.children[0].textContent = modo === "prop" ? "¿Trabajaste a esta hora?" : otro ? (modo === "ok" ? "✅ " : "") + "Horario de " + otro : modo === "ok" ? "✅ Tu horario" : "Poné tu horario";
    C.children[1].textContent = bien ? hrTxt(x) + " a " + hrTxt(y) : (x != null ? hrTxt(x) : "¿?") + " a ¿?";
    C.children[2].textContent = bien ? "Son " + jorHs(y - x) : "";
    el.querySelector(".hr-ahora").style.display = hoy ? "" : "none";
    el.querySelector(".hr-cambiar").textContent = modo === "edit" ? "✅ Listo" : "✏️ Cambiar la hora";
    el.querySelector(".hr-cambiar").style.display = modo === "edit" && !bien ? "none" : "";
    el.querySelector(".hr-mal").textContent = a != null && b != null && b <= a ? "La hora de terminar tiene que ser después de la de empezar." : modo !== "prop" && bien && y - x > 600 ? "Son más de 10 horas. Fijate si está bien." : modo !== "prop" && bien && hoy && y > hrAhora() + 20 ? "Todavía no es esa hora. Fijate si está bien." : "";
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".hr button"); if (!b) return;
  const el = b.closest(".hr"), k = el.dataset.clave, I = hrCampos(el), P = hrProponer(el.dataset.persona, el.dataset.fecha), v = [jorMin(I[0].value), jorMin(I[1].value)];
  if (b.dataset.hrsi) hrPoner(el, [P.ini, P.fin]);
  else if (b.dataset.hrcambiar) {
    if (el.dataset.modo === "edit") { hrEditando.delete(k); hrRefrescar(); }
    else { hrEditando.add(k); hrPoner(el, v[0] == null && v[1] == null ? [P.ini, P.fin] : v); }
  } else if (b.dataset.hrahora) hrPoner(el, [v[0] == null ? P.ini : v[0], hrAhora()]);
  else if (b.dataset.hrmas) {
    hrEditando.add(k);
    const [i, s] = b.dataset.hrmas.split(",").map(Number), base = i ? (P.fin || (v[0] == null ? P.ini : v[0])) : P.ini;
    if (v[i] == null) v[i] = base; else v[i] = s > 0 ? Math.floor(v[i] / HR_PASO) * HR_PASO + HR_PASO : Math.ceil(v[i] / HR_PASO) * HR_PASO - HR_PASO;
    if (v[0] == null) v[0] = P.ini;
    hrPoner(el, v);
  }
});
document.addEventListener("input", (e) => { const el = e.isTrusted && e.target.closest && e.target.closest(".hr"); if (el) { hrEditando.add(el.dataset.clave); hrRefrescar(); } });

// ---------- Días de semana sin ninguna carga ----------
function hrDiasVacios(yo) {
  const srv = jorLeer(JOR_SRV_KEY, {}); if (srv.hoy !== jorHoyISO()) return [];   // sin los datos de hoy no se pregunta: el compañero pudo haber cargado por los dos
  const D = jorDiasDe(yo), out = [], d = new Date();
  for (let i = 0; i < 60 && out.length < HR_MAX_DIAS; i++) {
    d.setDate(d.getDate() - 1); const f = hrISO(d); if (f < HR_DESDE || i > HR_MAX_DIAS * 7 / 5) break;
    if (d.getDay() % 6 && !D[f] && !jorEsHecha(f, yo)) out.push(f);
  }
  return out.reverse();
}
function hrPreguntarDia(yo) {   // la llama jorRevisar (jornada.js) cuando no hay otro día pendiente
  const L = hrDiasVacios(yo), f = L[0]; if (!f || document.getElementById("jorOverlay")) return;
  const ov = document.createElement("div"), S = hrSiempre(yo), h = ["", ""]; ov.id = "jorOverlay"; let otro = false, licencia = false;
  ov.style.cssText = "position:fixed;inset:0;z-index:9998;background:#fff;overflow:auto;-webkit-overflow-scrolling:touch;font-family:inherit";
  const guardar = async (d, dias) => {   // dias: con licencia o baja, todos los que marcó de una vez
    const its = (dias || [f]).map((f) => ({ tipo: "jornada", data: Object.assign({ id_jornada: "J-" + f + "-" + jorNorm(yo).replace(/[^a-z]+/g, ""), fecha: f, persona: yo, entrada1: "", salida1: "", entrada2: "", salida2: "", no_trabajo: "", cargado_por: yo, nota: "Ese día no cargó ninguna tarea" }, d) }));
    ov.querySelectorAll("button").forEach((b) => (b.disabled = true));
    if (!(await guardarEnCola(its))) { ov.querySelectorAll("button").forEach((b) => (b.disabled = false)); return; }
    its.forEach((it) => { jorMarcar(it.data.fecha, yo); jorGuardarPropia(it.data); }); hrEditando.delete("dia"); ov.remove(); jorPintarHome();
    try { await updateQueueBadge(); } catch (e) { /* sin aviso */ } if (typeof trySync === "function") trySync();
    setTimeout(jorRevisar, 200);
  };
  const pintar = () => {
    if (licencia) {
      ov.innerHTML = `<div class="hr-dia"><h2>¿Hasta qué día estuviste de licencia o de baja?</h2><p>Empezando el ${jorFechaTxt(f)}. Tocá el último día.</p>` +
        L.slice().reverse().map((x) => `<button type="button" class="hr-op" data-hasta="${x}">${jorFechaTxt(x)}</button>`).join("") + `<button type="button" class="hr-op" data-d="volver">← Volver</button></div>`;
      ov.scrollTop = 0; return;
    }
    ov.innerHTML = `<div class="hr-dia"><small>${L.length > 1 ? "Faltan " + L.length + " días" : "Falta 1 día"}</small><h2>¿Trabajaste el ${jorFechaTxt(f)}?</h2><p>Ese día no cargaste nada.</p>` +
      (otro ? hrHtml("dia", ['data-dia="0"', 'data-dia="1"'], h[0], h[1], yo, f) + `<button type="button" class="hr-si" data-d="ok" style="display:block">Guardar</button><button type="button" class="hr-op" data-d="dos">🕐 Trabajé en dos partes</button><button type="button" class="hr-op" data-d="volver">← Volver</button>`
        : `<button type="button" class="hr-op" data-d="si">✅ Sí, de ${hrTxt(S.ini)} a ${hrTxt(S.fin)}</button><button type="button" class="hr-op" data-d="otro">🕐 Sí, a otra hora</button><button type="button" class="hr-op" data-d="no">🚫 No trabajé</button><button type="button" class="hr-op" data-d="lic">📄 Estaba de licencia o de baja</button>`) + `</div>`;
    if (otro && !h[0]) { hrEditando.add("dia"); h[0] = jorHHMM(S.ini); h[1] = jorHHMM(S.fin); hrCampos(ov)[0].value = h[0]; hrCampos(ov)[1].value = h[1]; }
  };
  ov.addEventListener("input", (e) => { if (e.target.dataset.dia) h[+e.target.dataset.dia] = e.target.value; });
  const deLicencia = (hasta) => guardar({ no_trabajo: "Sí", nota: "Licencia o baja (lo contestó en la app)" }, L.filter((x) => x <= hasta));
  ov.addEventListener("click", (e) => {
    const c = e.target.closest("[data-hasta]"); if (c) { deLicencia(c.dataset.hasta); return; }
    const b = e.target.closest("[data-d]"); if (!b) return; const q = b.dataset.d;
    if (q === "si") guardar({ entrada1: jorHHMM(S.ini), salida1: jorHHMM(S.fin) });
    if (q === "no") guardar({ no_trabajo: "Sí" });
    if (q === "otro") { otro = true; pintar(); }
    if (q === "lic") { if (L.length === 1) deLicencia(f); else { licencia = true; pintar(); } }
    if (q === "volver") { otro = licencia = false; pintar(); }
    if (q === "ok" && jorMin(h[1]) > jorMin(h[0])) guardar({ entrada1: h[0], salida1: h[1] });
    if (q === "dos") { ov.remove(); jorAbrir({ fecha: f, persona: yo, lugares: [], con: [], obligatorio: true, faltan: L.length }); }
  });
  pintar(); document.body.appendChild(ov);
}

document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
.hr{margin:6px 0 14px}.hr button,.hr input,.hr-dia button{font-family:inherit;color:#12252d}
.hr-cartel{background:var(--mod-claro,#EAF1F2);border-radius:18px;padding:16px;text-align:center;margin-bottom:12px}.hr-cartel small{display:block;font-size:1.05rem;font-weight:700}.hr-cartel b{display:block;font-size:2.1rem;line-height:1.2;font-weight:800}.hr-cartel span{font-size:1.05rem}
.hr .hr-si,.hr-dia .hr-si{display:none;width:100%;min-height:72px;border:0;border-radius:18px;background:#1F7A3D;color:#fff!important;font-size:1.35rem;font-weight:800;margin-bottom:10px}
.hr .hr-cambiar,.hr .hr-ahora{width:100%;min-height:56px;border:3px solid #c9d7db;border-radius:16px;background:#fff;font-size:1.1rem;font-weight:800}.hr .hr-ahora{margin-bottom:10px}
.hr-edit{display:none}.hr[data-modo=prop] .hr-si{display:block}.hr[data-modo=edit] .hr-edit{display:block}
.hr-fila{display:grid;grid-template-columns:60px minmax(0,1fr) 60px;gap:8px;align-items:center;margin-bottom:14px}.hr-fila b{grid-column:1/-1;font-size:1.15rem}
.hr-fila button{height:60px;border:0;border-radius:16px;background:var(--mod-claro,#EAF1F2);font-size:1.9rem;font-weight:800}.hr-fila input{width:100%;height:60px;text-align:center;font-size:1.4rem;font-weight:800;border:3px solid #c9d7db;border-radius:16px;background:#fff;padding:0 4px}
.hr-dia .hr-cambiar{display:none}.hr-mal{color:#B4261E;font-weight:700;margin:8px 0 0}
.hr-dia{max-width:560px;margin:0 auto;padding:26px 18px 60px}.hr-dia small{font-size:1rem;font-weight:700}.hr-dia h2{font-size:1.8rem;line-height:1.15;margin:6px 0}.hr-dia p{font-size:1.1rem;margin:0 0 18px}
.hr-dia .hr-op{display:block;width:100%;min-height:80px;margin-bottom:12px;border:3px solid #c9d7db;border-radius:18px;background:#fff;font-size:1.3rem;font-weight:800;text-align:left;padding:12px 18px}` }));
// Si cambian la fecha de la tarea (tanques, edificios), la propuesta de hora es la de ese día
document.addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.dato === "FECHA") { document.querySelectorAll(".hr").forEach((x) => (x.dataset.fecha = e.target.value || jorHoyISO())); hrRefrescar(); } });
