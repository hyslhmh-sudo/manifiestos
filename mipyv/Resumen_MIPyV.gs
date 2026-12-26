/**
 * MIPyV Red HZT — Hoja «RESUMEN»: la primera del libro, UN RENGLÓN POR TRABAJO (26/12/2026, pedido de Belén)
 * Va en el mismo proyecto de Apps Script del libro «MIP RED HZT - Base de Datos v2», como archivo aparte.
 *
 * Regla de Belén: varios días en un CAPS haciendo lo mismo es UN trabajo («la poda les puede haber llevado 4 días, pero es una poda, no cuatro»).
 *  - Lo cargado con la app de botones: vale lo que contestaron en «¿Es la misma?» (mismo id_trabajo, o mismo caso de plagas).
 *  - Lo cargado antes: se juntan las cargas del mismo lugar y del mismo tipo de tarea con hasta RES_DIAS_JUNTOS días entre una y otra.
 * Lo que hicieron y lo que los frenó sale de los botones; en lo anterior, de las tareas marcadas y de palabras del texto. Lo que no se entiende: «s/d».
 *
 * Se rehace sola con cada carga de plagas o de limpieza (doPost), al abrir el libro (onOpen) y desde el menú MIPyV › «Rearmar el RESUMEN».
 * Es para leer: lo que se escriba en la hoja se pierde. Para corregir, se corrige en «visitas» o «avances_saneamiento». No envía correos.
 */
const SHEET_RESUMEN = "RESUMEN";
const RES_DIAS_JUNTOS = 20;
const RES_H = ["Dónde", "Qué hicieron", "Quién", "Días y horas", "Cómo quedó", "Qué los frenó"];
const RES_COLUMNAS_NUEVAS = ["que_hizo", "bolsas", "que_falto", "aviso_accidente"];   // las manda la app de botones (botones.js)
// Botón de la app → cómo se lee en el resumen
const RES_NOMBRE = { "Revisé": "Revisión", "Puse producto": "Aplicación de producto", "Saqué nidos": "Retiro de nidos", "Saqué palomas muertas": "Retiro de palomas muertas", "Limpié suciedad de paloma": "Limpieza de suciedad de paloma",
  "Tapé agujeros": "Sellado de agujeros", "Limpié la cámara": "Limpieza de cámara", "Limpié el patio": "Limpieza del patio", "Corté yuyos": "Corte de yuyos", "Podé ramas": "Poda", "Junté y embolsé": "Embolsado", "Saqué basura": "Retiro de basura",
  "Destapé el caño": "Destape de caños", "Saqué raíces o tierra": "Retiro de raíces y tierra", "Cambié un caño": "Cambio de caño", "Probé con agua": "Prueba con agua", "Limpié canaletas": "Limpieza de canaletas", "No pude entrar": "No pudieron entrar" };
// Cargas anteriores a los botones: qué hicieron y qué los frenó, según lo que marcaron o escribieron
const RES_HIZO_VIEJO = [[/poda realizada|corto un [aá]rbol/i, "Poda"], [/desmale[sz]a|corte de yuyos|cort[eé].{0,12}yuyos|sacaron yuyos/i, "Corte de yuyos"], [/embols|bolsas de consorcio|sac(amos|o|ó) [bv]olsas|\d+ bolsas/i, "Embolsado"],
  [/(sac(amos|o|ó|aron)|retir\w+|juntamos|junt[oó]) (mucha )?basura|se retiraron residuos/i, "Retiro de basura"], [/ca[ñn]er[ií]as|pluvial/i, "Destape de caños"], [/ra[ií]ces/i, "Retiro de raíces y tierra"], [/cambi[oó] uno de los tramos|sacamos caños rotos|armado la cañer[ií]a/i, "Cambio de caño"],
  [/prob[oó] con agua/i, "Prueba con agua"], [/insecticida|se comenz[oó] a fumigar|se fumigo|tambien se fumig/i, "Aplicación de producto"], [/roedores/i, "Control de roedores"],
  [/sac(ar|amos|o|ó) (los )?nidos|sacamos y limpiamos techo|donde sacamos nidos/i, "Retiro de nidos"], [/limpi(eza|amos|ando)( de| las| la)? ?(las )?c[aá]maras?|limpio camara/i, "Limpieza de cámara"], [/limpiamos patio/i, "Limpieza del patio"],
  [/colocando|GELTEK hormiguisida/i, "Aplicación de producto"], [/recorrid[oa]|inspecci[oó]n|impaciente ocular|control(e|amos|ando)|controlo|buscar/i, "Revisión"]];
const RES_FRENO_VIEJO = [[/romp\w* (el |varias |la )?.{0,30}(cabezal|desmale|m[aá]quina)|(cabezal|desmale\w*).{0,25}romp|volvi[oó] a romper|problemas con la desmale/i, "Se rompió la máquina"], [/sin nafta|falt\w+ nafta/i, "Sin nafta, aceite o tanza"],
  [/clim[aá]tic|lluvia|corri[oó] viento/i, "Lluvia o viento"], [/estaba cerrado/i, "Estaba cerrado"], [/no tenemos veneno|esperar? (a|hasta).{0,12}(tener|que compren)|hasta tener|necesito\s+veneno|No había producto/i, "Falta producto"],
  [/necesitamos guantes/i, "Faltan guantes"], [/hay muchos yuyos para cortar|por la densidad/i, "Mucha maleza"]];

const resTxt_ = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const resMin_ = (v) => { const h = v instanceof Date ? v.getHours() + ":" + v.getMinutes() : String(v || ""), m = /(\d{1,2}):(\d{1,2})/.exec(h.replace(/^.*T/, "")); return m ? +m[1] * 60 + +m[2] : null; };
const resSuma_ = (L, x) => { if (x && L.indexOf(x) < 0) L.push(x); };
const resLista_ = (s) => resTxt_(s).split(/\s*,\s*(?=[A-ZÁÉÍÓÚ])/).filter(Boolean);   // «Sin nafta, aceite o tanza» tiene una coma adentro
const resDia_ = (d) => Utilities.formatDate(d, ZONA_HORARIA, "yyyy-MM-dd");
const resCorta_ = (dia) => dia.slice(8) + "/" + dia.slice(5, 7);

function resTipo_(r) {   // tipo de tarea de limpieza
  const t = r.que_hizo ? r.que_hizo : r.tareas === "Carga manual" ? r.detalle : r.tareas;
  if (/destap|ca[ñn]|pluvial|ra[ií]ces/i.test(t)) return "Cañerías y desagües";
  if (/roedor/i.test(t)) return "Control de roedores";
  if (/predio|yuyo|poda|podé|embols|basura|canaleta/i.test(t)) return "Limpieza del predio";
  return /insecticida|producto/i.test(t) ? "Aplicación de producto" : "Limpieza";
}

// Junta las cargas en trabajos. Recibe las hojas como listas de objetos; no toca la planilla (así se puede probar aparte).
function resumenTrabajos_(visitas, avances, trabajos, casos) {
  const J = [], fecha = (r) => new Date(r.fecha), porFecha = (a, b) => fecha(a) - fecha(b), dias = (a, b) => Math.abs(new Date(a) - new Date(b)) / 864e5;
  const nuevo = (r, clave, titulo) => { const j = { lugar: resTxt_(r.establecimiento) || "s/d", titulo: titulo, claves: [clave], cargas: [], limpieza: !!r.id_avance }; J.push(j); return j; };
  const ultimo = (j) => fecha(j.cargas[j.cargas.length - 1]);
  avances.filter((r) => r.id_avance && !isNaN(fecha(r))).sort(porFecha).forEach((r) => {
    const t = resTipo_(r), id = resTxt_(r.id_trabajo); let j;
    if (resTxt_(r.que_hizo)) j = J.filter((x) => x.limpieza && x.claves.indexOf(id) >= 0).sort((a, b) => ultimo(b) - ultimo(a))[0];
    else j = J.filter((x) => x.limpieza && x.lugar === resTxt_(r.establecimiento) && (x.titulo === t || (t === "Aplicación de producto" && x.titulo === "Limpieza del predio")) && dias(ultimo(x), fecha(r)) <= RES_DIAS_JUNTOS).pop();
    if (!j) j = nuevo(r, id, t);
    resSuma_(j.claves, id); j.cargas.push(r);
  });
  const casoDe = {}; (casos || []).forEach((c) => (c.visitas || []).forEach((id) => { casoDe[id] = c; }));
  visitas.filter((r) => r.id_visita && !isNaN(fecha(r))).sort(porFecha).forEach((r) => {
    const c = casoDe[r.id_visita], clave = c ? c.protocolo : r.id_visita, otra = /^no corresponde/i.test(resTxt_(r.tipo_plaga));
    const t = otra ? "Recorrido" : resTxt_(r.tipo_plaga) || "Plagas";
    let j = J.filter((x) => !x.limpieza && x.claves.indexOf(clave) >= 0).pop();
    if (!j && !resTxt_(r.que_hizo)) j = J.filter((x) => !x.limpieza && x.lugar === resTxt_(r.establecimiento) && x.titulo.split(" y ").indexOf(t) >= 0 && dias(ultimo(x), fecha(r)) <= RES_DIAS_JUNTOS).pop();
    if (!j) j = nuevo(r, clave, t);
    if (j.titulo.split(" y ").indexOf(t) < 0) j.titulo += " y " + t;
    resSuma_(j.claves, clave); j.cargas.push(r); if (c) j.caso = c;
  });
  const estadoT = {}; trabajos.forEach((t) => { estadoT[resTxt_(t.id_trabajo)] = resTxt_(t.estado); });

  return J.map((j) => {
    j.cargas.sort(porFecha);
    const u = j.cargas[j.cargas.length - 1], hizo = [], freno = [], quien = [], productos = [], tramos = {}; let bolsas = 0, sinHora = 0, accidente = "";
    j.cargas.forEach((r) => {
      const txt = [r.tareas, r.detalle, r.notas, r.id_visita ? r.sector : "", r.observaciones, r.motivo].map(resTxt_).join(" · ");
      if (resTxt_(r.que_hizo)) { resLista_(r.que_hizo).forEach((x) => resSuma_(hizo, RES_NOMBRE[x] || x)); resLista_(r.que_falto).filter((x) => x !== "No pude entrar").forEach((x) => resSuma_(freno, x)); }
      else { RES_HIZO_VIEJO.forEach((x) => { if (x[0].test(txt) && x[1] !== j.titulo && !(r.id_visita && x[1] === "Control de roedores")) resSuma_(hizo, x[1]); }); RES_FRENO_VIEJO.forEach((x) => { if (x[0].test(txt + " " + resTxt_(r.producto))) resSuma_(freno, x[1]); }); }
      bolsas += Number(r.bolsas) || 0;
      if (/^s[ií]/i.test(resTxt_(r.aviso_accidente)) || /perd[ií] estabilidad|casi accidente/i.test(txt)) accidente = resDia_(fecha(r));
      const prod = resTxt_(r.producto_biocida || r.producto); if (prod && !/^(sin aplicación|no había|no se usó|no corresponde|exclusión)/i.test(prod)) resSuma_(productos, prod);
      [r.operario].concat(resTxt_(r.operario_acompanante).split(/\s*[,|]\s*/)).forEach((x) => resSuma_(quien, resTxt_(x).split(" ")[0]));
      const d = resDia_(fecha(r)), a = resMin_(r.hora_inicio), b = resMin_(r.hora_fin); tramos[d] = tramos[d] || [];
      if (a != null && b > a) tramos[d].push([a, b]); else sinHora++;
    });
    // Horas: por día, sin contar dos veces lo que se superpone
    let min = 0; const D = Object.keys(tramos).sort();
    D.forEach((d) => { let fin = -1; tramos[d].sort((a, b) => a[0] - b[0]).forEach((t) => { const ini = Math.max(t[0], fin); if (t[1] > ini) { min += t[1] - ini; fin = t[1]; } }); });
    const horas = min ? Math.floor(min / 60) + " h" + (min % 60 ? " " + min % 60 + " min" : "") + (sinHora ? " (falta horario)" : "") : "horas s/d";
    let estado;
    if (j.limpieza) estado = /^terminado/i.test(resTxt_(u.cierre)) || !j.claves.some((k) => /^abiert/i.test(estadoT[k] || "")) ? "Terminado" : /No pude entrar/.test(resTxt_(u.que_hizo)) ? "No pudieron entrar" : "Falta terminar";
    else estado = /^requiere/i.test(resTxt_(u.resultado)) ? (j.caso && !j.caso.abierta ? "Cerrado" : "Falta terminar") : /acceder/i.test(resTxt_(u.resultado)) ? "No pudieron entrar" : "Terminado";
    return { lugar: j.lugar, titulo: j.titulo, limpieza: j.limpieza, hizo: hizo, bolsas: bolsas, productos: productos, quien: quien, dias: D, horas: horas, estado: estado, freno: freno, accidente: accidente, accidenteTxt: accidente ? j.lugar : "", ultima: D[D.length - 1] };
  }).sort((a, b) => b.ultima.localeCompare(a.ultima) || a.lugar.localeCompare(b.lugar));
}

// Las filas de la hoja: {avisos: [texto], meses: [{mes, filas}]}
function resumenFilas_(T, hoy) {
  const MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"], pasaron = (d) => Math.round((new Date(hoy + "T12:00:00Z") - new Date(d + "T12:00:00Z")) / 864e5);
  const avisos = T.filter((j) => j.accidente && pasaron(j.accidente) <= 60).map((j) => "⚠️ " + resCorta_(j.accidente) + " · " + j.lugar + ": se lastimaron o casi se lastiman.")
    .concat(T.filter((j) => j.estado !== "Terminado" && j.estado !== "Cerrado").map((j) => { const n = pasaron(j.ultima); return "⏳ " + j.lugar + ", " + j.titulo.toLowerCase() + ": falta terminar. Última vez, " + resCorta_(j.ultima) + (n > 0 ? " (hace " + n + (n === 1 ? " día)" : " días)") : " (hoy)"); }));
  const meses = [];
  T.forEach((j) => {
    const k = MES[+j.ultima.slice(5, 7) - 1] + " " + j.ultima.slice(0, 4); let m = meses[meses.length - 1];
    if (!m || m.mes !== k) meses.push(m = { mes: k, filas: [] });
    const n = j.dias.length, desde = resCorta_(j.dias[0]), hasta = resCorta_(j.ultima);
    m.filas.push([j.lugar, j.titulo + "\n" + ((j.hizo.length ? j.hizo.join(", ") : "Detalle s/d") + (j.bolsas ? ". " + j.bolsas + (j.bolsas === 1 ? " bolsa" : " bolsas") : "") + (j.productos.length ? ". Producto: " + j.productos.join(", ") : "")),
      j.quien.join(" y ") || "s/d", n + (n === 1 ? " día" : " días") + " · " + j.horas + "\n" + (n === 1 ? desde : desde + " al " + hasta), j.estado, j.freno.join(", ") || "—"]);
  });
  return { avisos: avisos, meses: meses };
}

function rearmarResumen_(ss) {
  const T = resumenTrabajos_(filasComoObjetos_(ss.getSheetByName(SHEET_VISITAS)), filasComoObjetos_(ss.getSheetByName(SHEET_AVANCES)), filasComoObjetos_(ss.getSheetByName(SHEET_TRABAJOS)), intervencionesMipyv(ss));
  const R = resumenFilas_(T, resDia_(new Date())), n = RES_H.length, V = [], est = [], fila = (a) => { V.push(a.concat(Array(n - a.length).fill(""))); return V.length; };
  fila(["RESUMEN · Qué hicieron Javier y Paulo"]);
  fila(["Un renglón por trabajo: si tardaron varios días, es uno solo. Se arma solo con lo que cargan en la app. No escribas acá, porque se rehace."]);
  est.push([fila(["Para que veas vos"]), "aviso"]);
  (R.avisos.length ? R.avisos : ["✅ Nada pendiente."]).forEach((x) => est.push([fila([x]), "avisoTxt"]));
  fila([]);
  est.push([fila(RES_H), "enc"]); const enc = V.length;
  R.meses.forEach((m) => { est.push([fila([m.mes + " · " + m.filas.length + (m.filas.length === 1 ? " trabajo" : " trabajos")]), "mes"]); m.filas.forEach((f) => est.push([fila(f), /^(Terminado|Cerrado)$/.test(f[4]) ? "bien" : "falta"])); });
  fila([]); est.push([fila(["Hospitales más seguros para las personas · Servicio de Higiene y Seguridad Laboral"]), "pie"]);

  let sh = ss.getSheetByName(SHEET_RESUMEN); const estrena = !sh; if (!sh) sh = ss.insertSheet(SHEET_RESUMEN, 0);
  if (sh.getMaxRows() < V.length) sh.insertRowsAfter(sh.getMaxRows(), V.length - sh.getMaxRows());
  sh.clear();
  const fondo = V.map(() => Array(n).fill("#FFFFFF")), color = V.map(() => Array(n).fill("#12252D")), peso = V.map(() => Array(n).fill("normal")), pinta = (M, i, v) => M[i - 1] = Array(n).fill(v);
  pinta(peso, 1, "bold"); pinta(color, 1, "#254F6B"); pinta(color, 2, "#3E5A64");
  est.forEach((e) => { const i = e[0];
    if (e[1] === "aviso" || e[1] === "avisoTxt") pinta(fondo, i, "#FFEFB8"); if (e[1] === "aviso") pinta(peso, i, "bold");
    if (e[1] === "enc") { pinta(fondo, i, "#0D313F"); pinta(color, i, "#FFFFFF"); pinta(peso, i, "bold"); }
    if (e[1] === "mes") { pinta(fondo, i, "#CFE8F3"); pinta(peso, i, "bold"); }
    if (e[1] === "bien" || e[1] === "falta") { peso[i - 1][0] = peso[i - 1][4] = "bold"; color[i - 1][4] = e[1] === "bien" ? "#1E6B3C" : "#B3261E"; }
    if (e[1] === "pie") pinta(color, i, "#3E5A64"); });
  sh.getRange(1, 1, V.length, n).setNumberFormat("@").setValues(V).setBackgrounds(fondo).setFontColors(color).setFontWeights(peso).setFontSize(11).setVerticalAlignment("top");
  sh.getRange(1, 1).setFontSize(16);
  sh.getRange(enc, 1, V.length - enc - 1, n).setWrap(true);
  if (estrena || sh.getColumnWidth(2) !== 380) { [170, 380, 130, 190, 130, 230].forEach((w, i) => sh.setColumnWidth(i + 1, w)); sh.setHiddenGridlines(true); sh.setTabColor("#254F6B"); }
  return T.length;
}
/** Menú MIPyV › «Rearmar el RESUMEN». */
function rearmarResumenMip() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), n = rearmarResumen_(ss);
  try { ss.toast("RESUMEN al día: " + n + " trabajos.", "MIPyV", 6); } catch (e) {}
  return n;
}

// Para la app: cuándo fue la última vez y qué hicieron en cada trabajo sin terminar (la pregunta «¿Es la misma?»)
function trabajosConUltima_(ss, abiertos) {
  const U = {}; filasComoObjetos_(ss.getSheetByName(SHEET_AVANCES)).forEach((a) => { const k = resTxt_(a.id_trabajo); if (!U[k] || String(a.fecha) > String(U[k].fecha)) U[k] = a; });
  return abiertos.map((t) => { const a = U[resTxt_(t.id_trabajo)]; return a ? Object.assign({}, t, { ultima_fecha: a.fecha, ultimas_tareas: resTxt_(a.que_hizo || a.tareas) }) : t; });
}
