// ============================================================
// HORAS ESCRITAS (26/12/2026, pedido de Belén: «es requisito obligatorio completar; facilitar que la completen, agilizar»)
// En vez del reloj del celular: cuatro casilleros a la vista, hora y minutos de «Empecé» y de «Terminé», que se escriben con el teclado de
// números y pasan solos al siguiente («que completen directamente horas y minutos en una sola pantalla»). Vale en todas las tareas: Plagas,
// Limpieza, otra tarea de HyS, tanques y edificios. Sin las dos horas no se puede enviar.
// Belén, mismo día: «la app no debe proponer la hora» (los casilleros empiezan vacíos), «licencias no cargan ellos», «preguntar solo del
// día anterior»: si el último día de semana no cargó nada, al abrir la app pregunta si trabajó y no deja seguir. Se guarda como jornada.
// ============================================================
const HR_DESDE = "2026-12-28";        // desde este día se pregunta por el día anterior sin carga (lo de antes no se reclama)
const hrISO = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hrAyer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hrISO(d); };

// Lo escrito en cada horario de la pantalla, [hora, minutos, hora, minutos]: si la pantalla se vuelve a dibujar, no se pierde lo que está a medias
const hrEstado = {};
const hrLimpiar = () => Object.keys(hrEstado).forEach((k) => delete hrEstado[k]);
const hrArmar = (h, m) => /^\d{1,2}$/.test(h) && /^\d{1,2}$/.test(m) && +h < 24 && +m < 60 ? h.padStart(2, "0") + ":" + m.padStart(2, "0") : "";   // «5» minutos es «05»

// attr: los atributos de cada campo, para que el módulo que lo usa los lea como siempre. de: de quién es («Horario de Javier»)
function hrHtml(clave, attr, ini, fin, de) {
  const E = hrEstado[clave] || [], v = [ini, fin].flatMap((x, i) => hrArmar(E[2 * i] || "", E[2 * i + 1] || "") === (x || "") && E.length ? [E[2 * i], E[2 * i + 1]] : x ? x.split(":") : ["", ""]);
  hrEstado[clave] = v; setTimeout(hrRefrescar, 0);
  const cas = (i) => `<label><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-hr="${i}" value="${escX(v[i] || "")}" aria-label="${["Hora", "Minutos"][i % 2]} en que ${i < 2 ? "empezó" : "terminó"}"><small>${["hora", "minutos"][i % 2]}</small></label>`;
  return `<div class="hr" data-clave="${clave}">${de ? `<div class="hr-de">Horario de ${escX(de.split(" ")[0])}</div>` : ""}
    ${(de ? ["Empezó", "Terminó"] : ["Empecé", "Terminé"]).map((t, i) => `<div class="hr-fila"><b>${t}</b>${cas(2 * i)}<i>:</i>${cas(2 * i + 1)}</div>`).join("")}
    <input type="time" hidden ${attr[0]} value="${ini || ""}"><input type="time" hidden ${attr[1]} value="${fin || ""}">
    <p class="hr-pie"></p></div>`;
}
const hrCampos = (el) => el.querySelectorAll('input[type="time"]');
function hrAviso(v, foco) {   // [texto, está mal]; foco: casillero en el que está escribiendo, del que todavía no se reclama nada
  for (const i of [0, 2]) {
    if (v[i] !== "" && +v[i] > 23) return ["La hora va de 0 a 23.", true];
    if (v[i + 1] !== "" && +v[i + 1] > 59) return ["Los minutos van de 00 a 59.", true];
    if (v[i] !== "" && v[i + 1] === "" && foco !== i && foco !== i + 1) return ["Faltan los minutos. Si fue en punto, poné 00.", true];
  }
  const a = jorMin(hrArmar(v[0], v[1])), b = jorMin(hrArmar(v[2], v[3])); if (a == null || b == null) return ["", false];
  if (b <= a) return [b + 720 > a && b < 720 ? `Si terminaste a la tarde, poné ${+v[2] + 12} en vez de ${+v[2]}.` : "La hora de terminar tiene que ser después de la de empezar.", true];
  return b - a > 600 ? ["Son " + jorHs(b - a) + ". Son muchas horas: fijate si está bien.", true] : ["Son " + jorHs(b - a), false];
}
function hrRefrescar() {
  document.querySelectorAll(".hr").forEach((el) => {
    const N = [...el.querySelectorAll("[data-hr]")], [t, mal] = hrAviso(N.map((x) => x.value), N.indexOf(document.activeElement)), pie = el.querySelector(".hr-pie");
    pie.className = "hr-pie" + (mal ? " mal" : ""); pie.textContent = t;
  });
}
function hrPasar(el) {   // lleva lo escrito a los dos campos que lee cada módulo
  const v = [...el.querySelectorAll("[data-hr]")].map((x) => x.value); hrEstado[el.dataset.clave] = v;
  hrCampos(el).forEach((I, i) => {
    const x = hrArmar(v[2 * i], v[2 * i + 1]); if (I.value === x) return;
    I.value = x; ["input", "change"].forEach((t) => I.dispatchEvent(new Event(t, { bubbles: true })));
  });
  hrRefrescar();
}
document.addEventListener("input", (e) => {
  const c = e.target; if (!c.dataset || c.dataset.hr == null) return;
  c.value = c.value.replace(/\D/g, ""); if (c.value.length > 2) c.value = /^\d$/.test(e.data || "") ? e.data : c.value.slice(0, 2);   // con el casillero lleno, lo nuevo reemplaza
  const el = c.closest(".hr"), i = +c.dataset.hr;
  // Pasa solo al siguiente: con dos números, o con uno si ya no puede haber otro (de 3 a 9 en la hora)
  if (i < 3 && !/^delete/.test(e.inputType || "") && (c.value.length === 2 || (i % 2 === 0 && +c.value > 2))) { const s = el.querySelector(`[data-hr="${i + 1}"]`); s.focus(); }
  hrPasar(el);
});
document.addEventListener("focusin", (e) => { if (e.target.dataset && e.target.dataset.hr != null) { e.target.select(); hrRefrescar(); } });   // al volver a un casillero, lo nuevo reemplaza a lo escrito
document.addEventListener("click", (e) => { if (e.target.dataset && e.target.dataset.hr != null) setTimeout(() => e.target.select(), 0); });   // también si ya estaba en ese casillero
document.addEventListener("focusout", (e) => {
  const c = e.target; if (!c.dataset || c.dataset.hr == null) return;
  if (+c.dataset.hr % 2 && c.value.length === 1) { c.value = "0" + c.value; hrPasar(c.closest(".hr")); }   // «5» es «05»
  setTimeout(hrRefrescar, 0);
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
.hr-fila{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) 12px minmax(0,1fr);gap:8px;align-items:start;margin-bottom:10px}.hr-fila b{font-size:1.3rem;line-height:68px}.hr-fila i{font-style:normal;font-weight:800;font-size:2rem;line-height:64px;text-align:center}
.hr-fila label{display:block;margin:0;text-align:center}.hr-fila small{display:block;font-size:.95rem;font-weight:600;color:#41565E;margin-top:2px}
.hr .hr-fila input{box-sizing:border-box;width:100%;height:68px;margin:0;padding:0;border:3px solid #c9d7db;border-radius:16px;background:#fff;text-align:center;font-family:inherit;font-size:2rem;font-weight:800;color:#12252d}
.hr .hr-fila input:focus{outline:0;border-color:var(--mod-primary,#0D313F);background:var(--mod-claro,#EAF1F2)}
.hr-pie{font-weight:800;font-size:1.15rem;text-align:center;margin:12px 0 0}.hr-pie:empty{display:none}.hr-pie.mal{color:#B4261E}
.hr-dia{max-width:560px;margin:0 auto;padding:26px 18px 60px}.hr-dia h2{font-size:1.8rem;line-height:1.15;margin:6px 0}.hr-dia p{font-size:1.1rem;margin:0 0 18px}.hr-dia .hr-pie{margin:12px 0 0}
.hr-dia .hr-si{width:100%;min-height:68px;border:0;border-radius:18px;background:#1F7A3D;color:#fff;font-size:1.35rem;font-weight:800;margin-bottom:12px}.hr-dia .hr-si:disabled{opacity:.4}
.hr-dia .hr-op{display:block;width:100%;min-height:76px;margin-bottom:12px;border:3px solid #c9d7db;border-radius:18px;background:#fff;font-size:1.3rem;font-weight:800;text-align:left;padding:12px 18px}` }));
