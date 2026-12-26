// ============================================================
// HORAS CON BOTONES (26/12/2026, pedido de Belén: «es requisito obligatorio completar; facilitar que la completen, agilizar»)
// En vez del reloj del celular: dos casilleros (Empecé y Terminé) y botones con la hora y los minutos. Vale en todas las tareas: Plagas,
// Limpieza, otra tarea de HyS, tanques y edificios. Sin las dos horas no se puede enviar.
// Belén, mismo día: «la app no debe proponer la hora» (los casilleros empiezan vacíos), «licencias no cargan ellos», «preguntar solo del
// día anterior»: si el último día de semana no cargó nada, al abrir la app pregunta si trabajó y no deja seguir. Se guarda como jornada.
// ============================================================
const HR_DESDE = "2026-12-28";        // desde este día se pregunta por el día anterior sin carga (lo de antes no se reclama)
const HR_HORAS = [5, 22], HR_MINUTOS = 5;   // botones: de las 5 a las 22, de a 5 minutos
const hrISO = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hrAyer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hrISO(d); };
const hrTxt = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");

// Lo que va tocando en cada horario de la pantalla: cuál casillero está eligiendo y la hora tocada que todavía no tiene minutos
const hrEstado = {};
const hrE = (k) => hrEstado[k] = hrEstado[k] || { cual: 0, hora: [null, null] };
const hrLimpiar = () => Object.keys(hrEstado).forEach((k) => delete hrEstado[k]);

// attr: los atributos de cada campo, para que el módulo que lo usa los lea como siempre. de: de quién es («Horario de Javier»)
function hrHtml(clave, attr, ini, fin, de) {
  setTimeout(hrRefrescar, 0);
  return `<div class="hr" data-clave="${clave}">${de ? `<div class="hr-de">Horario de ${escX(de.split(" ")[0])}</div>` : ""}
    <div class="hr-dos">${["Empecé", "Terminé"].map((t, i) => `<button type="button" data-hrcual="${i}"><small>${de ? ["Empezó", "Terminó"][i] : t}</small><b></b></button>`).join("")}</div>
    <input type="time" hidden ${attr[0]} value="${ini || ""}"><input type="time" hidden ${attr[1]} value="${fin || ""}">
    <div class="hr-pad"></div><p class="hr-pie"></p></div>`;
}
const hrCampos = (el) => el.querySelectorAll('input[type="time"]');
function hrRefrescar() {
  document.querySelectorAll(".hr").forEach((el) => {
    const I = hrCampos(el), E = hrE(el.dataset.clave), v = [jorMin(I[0].value), jorMin(I[1].value)], c = E.cual;
    el.querySelectorAll("[data-hrcual]").forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === c));
      b.querySelector("b").textContent = E.hora[i] != null ? E.hora[i] + ":__" : v[i] != null ? hrTxt(v[i]) : "__:__";
    });
    const pad = el.querySelector(".hr-pad"), h = c == null ? null : E.hora[c] != null ? E.hora[c] : v[c] != null ? Math.floor(v[c] / 60) : null, piso = c === 1 && v[0] != null ? v[0] : -1;
    if (c == null) pad.innerHTML = "";
    else {
      // Primero las horas; al tocar una, en el mismo lugar aparecen los minutos de esa hora (sin bajar la pantalla)
      const eligeMin = E.hora[c] != null, pre = v[c], fila = (n, dato, si, no, txt) => `<button type="button" ${dato}="${n}" aria-pressed="${si}"${no ? " disabled" : ""}>${txt}</button>`;
      let s = `<div class="hr-t">${eligeMin ? "¿Y cuántos minutos?" : `¿A qué hora ${el.querySelector(".hr-de") ? ["empezó", "terminó"][c] : ["empezaste", "terminaste"][c]}?`}</div><div class="hr-bot${eligeMin ? " min" : ""}">`;
      if (eligeMin) for (let m = 0; m < 60; m += HR_MINUTOS) s += fila(m, "data-hrm", false, h * 60 + m <= piso, hrTxt(h * 60 + m));
      else for (let x = HR_HORAS[0]; x <= HR_HORAS[1]; x++) s += fila(x, "data-hrh", pre != null && x === h, x * 60 + 55 <= piso, x);
      s += `</div>`;
      pad.innerHTML = s;
    }
    const bien = v[0] != null && v[1] != null && v[1] > v[0], total = v[1] - v[0], pie = el.querySelector(".hr-pie");
    pie.className = "hr-pie" + (bien && total > 600 || (v[0] != null && v[1] != null && !bien) ? " mal" : "");
    pie.textContent = bien ? "Son " + jorHs(total) + (total > 600 ? ". Son muchas horas: fijate si está bien." : "") : v[0] != null && v[1] != null ? "La hora de terminar tiene que ser después de la de empezar." : "";
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".hr button"); if (!b) return;
  const el = b.closest(".hr"), E = hrE(el.dataset.clave), I = hrCampos(el), D = b.dataset;
  const poner = (i, val) => { I[i].value = val; I[i].dispatchEvent(new Event("input", { bubbles: true })); I[i].dispatchEvent(new Event("change", { bubbles: true })); };
  if (D.hrcual) { E.cual = +D.hrcual; E.hora[E.cual] = null; }   // tocar el casillero vuelve a mostrar las horas
  else if (D.hrh) { E.hora[E.cual] = +D.hrh; if (I[E.cual].value) poner(E.cual, ""); }   // falta tocar los minutos: hasta entonces no vale
  else if (D.hrm) {
    const c = E.cual, h = E.hora[c];
    E.hora[c] = null; poner(c, jorHHMM(h * 60 + +D.hrm));
    E.cual = c === 0 && !I[1].value ? 1 : null;   // pasa solo a «Terminé»; con las dos, se cierran los botones
  }
  hrRefrescar();
});

// ---------- El día anterior sin ninguna carga ----------
function hrDiaAnterior() { const d = new Date(); do d.setDate(d.getDate() - 1); while (d.getDay() % 6 === 0); return hrISO(d); }   // el lunes pregunta por el viernes
function hrPreguntarDia(yo) {   // la llama jorRevisar (jornada.js) cuando no hay otro horario pendiente
  const f = hrDiaAnterior(), srv = jorLeer(JOR_SRV_KEY, {});
  if (f < HR_DESDE || srv.hoy !== jorHoyISO()) return;   // sin los datos de hoy no se pregunta: el compañero pudo haber cargado por los dos
  if (jorDiasDe(yo)[f] || jorEsHecha(f, yo) || document.getElementById("jorOverlay")) return;
  const ov = document.createElement("div"), h = ["", ""]; ov.id = "jorOverlay"; let si = false;
  ov.style.cssText = "position:fixed;inset:0;z-index:9998;background:#fff;overflow:auto;-webkit-overflow-scrolling:touch;font-family:inherit";
  const guardar = async (d) => {
    const it = { tipo: "jornada", data: Object.assign({ id_jornada: "J-" + f + "-" + jorNorm(yo).replace(/[^a-z]+/g, ""), fecha: f, persona: yo, entrada1: "", salida1: "", entrada2: "", salida2: "", no_trabajo: "", cargado_por: yo, nota: "Ese día no cargó ninguna tarea" }, d) };
    ov.querySelectorAll("button").forEach((b) => (b.disabled = true));
    if (!(await guardarEnCola([it]))) { ov.querySelectorAll("button").forEach((b) => (b.disabled = false)); return; }
    jorMarcar(f, yo); jorGuardarPropia(it.data); delete hrEstado.dia; ov.remove(); jorPintarHome();
    try { await updateQueueBadge(); } catch (e) { /* sin aviso */ } if (typeof trySync === "function") trySync();
  };
  const listo = () => { const b = ov.querySelector('[data-d="ok"]'); if (b) b.disabled = !(jorMin(h[0]) != null && jorMin(h[1]) > jorMin(h[0])); };
  const pintar = () => {
    ov.innerHTML = `<div class="hr-dia"><h2>¿Trabajaste el ${jorFechaTxt(f)}?</h2><p>Ese día no cargaste nada.</p>` +
      (si ? hrHtml("dia", ['data-dia="0"', 'data-dia="1"'], h[0], h[1]) + `<button type="button" class="hr-si" data-d="ok">Guardar</button><button type="button" class="hr-op" data-d="dos">🕐 Trabajé en dos partes</button><button type="button" class="hr-op" data-d="volver">← Volver</button>`
        : `<button type="button" class="hr-op" data-d="si">✅ Sí, trabajé</button><button type="button" class="hr-op" data-d="no">🚫 No trabajé</button>`) + `</div>`;
    listo();
  };
  ov.addEventListener("input", (e) => { if (e.target.dataset.dia) { h[+e.target.dataset.dia] = e.target.value; listo(); } });
  ov.addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]"); if (!b) return; const q = b.dataset.d;
    if (q === "si") { si = true; pintar(); }
    if (q === "volver") { si = false; pintar(); }
    if (q === "no") guardar({ no_trabajo: "Sí" });
    if (q === "ok") guardar({ entrada1: h[0], salida1: h[1] });
    if (q === "dos") { ov.remove(); jorAbrir({ fecha: f, persona: yo, lugares: [], con: [], obligatorio: true, faltan: 1 }); }
  });
  pintar(); document.body.appendChild(ov);
}

document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
.hr{margin:6px 0 14px}.hr button,.hr-dia button{font-family:inherit;color:#12252d}.hr-de{font-weight:800;font-size:1.15rem;margin-bottom:8px}
.hr-dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.hr-dos button{border:3px solid #c9d7db;border-radius:18px;background:#fff;padding:10px 6px}.hr-dos small{display:block;font-size:1.05rem;font-weight:700}.hr-dos b{font-size:1.8rem;line-height:1.2}
.hr-dos button[aria-pressed=true]{border-color:var(--mod-primary,#0D313F);background:var(--mod-claro,#EAF1F2)}
.hr-t{font-weight:800;font-size:1.1rem;margin:14px 0 8px}.hr-bot{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.hr-bot button{min-height:48px;border:2px solid #c9d7db;border-radius:12px;background:#fff;font-size:1.2rem;font-weight:800;padding:0}
.hr-bot.min{grid-template-columns:repeat(4,minmax(0,1fr))}.hr-bot.min button{min-height:56px}
.hr .hr-bot button[aria-pressed=true]{background:var(--mod-primary,#0D313F);border-color:var(--mod-primary,#0D313F);color:#fff!important}.hr-bot button:disabled{opacity:.28}
.hr-pie{font-weight:800;font-size:1.15rem;text-align:center;margin:12px 0 0}.hr-pie:empty{display:none}.hr-pie.mal{color:#B4261E}
.hr-dia{max-width:560px;margin:0 auto;padding:26px 18px 60px}.hr-dia h2{font-size:1.8rem;line-height:1.15;margin:6px 0}.hr-dia p{font-size:1.1rem;margin:0 0 18px}.hr-dia .hr-pie{margin:12px 0 0}
.hr-dia .hr-si{width:100%;min-height:68px;border:0;border-radius:18px;background:#1F7A3D;color:#fff;font-size:1.35rem;font-weight:800;margin-bottom:12px}.hr-dia .hr-si:disabled{opacity:.4}
.hr-dia .hr-op{display:block;width:100%;min-height:76px;margin-bottom:12px;border:3px solid #c9d7db;border-radius:18px;background:#fff;font-size:1.3rem;font-weight:800;text-align:left;padding:12px 18px}` }));
