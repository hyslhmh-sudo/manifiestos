// Portal HyS · Infraestructura › Ascensores (27/12/2026; Belén: «el portal debería tener un sitio exclusivo para subir» y «pierdo autonomía»)
// Un casillero por mes con los informes de mantenimiento de la empresa (Panack). Se sacan las fotos de la hoja, se arma un PDF y se guarda: no hay que ordenar ni renombrar nada.
// No cambia el Apps Script: cada informe es una fila de BASE COMÚN › DOCUMENTOS_EST con PUNTO_LEGAJO 13 (punto 11 del legajo técnico) y este TITULO:
//   «Ascensores · Informe mensual · 11/2026» o, si es de un solo ascensor, «Ascensores · Informe mensual · 11/2026 · Ascensor 4».
// OBSERVACIONES guarda «Sin observaciones» o el texto de lo observado. Desde la planilla se puede agregar o corregir igual.
const ASC = { cod: 'HMH', anio: 0 };
const ASC_LUG = [['HMH', 'Trelew'], ['HZT', 'Trelew'], ['HSST', 'Rawson']];
const ASC_MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const ascNom = m => ASC_MES[+m.slice(5) - 1] + ' de ' + m.slice(0, 4);
const ascMas = (m, n) => { const t = +m.slice(0, 4) * 12 + (+m.slice(5) - 1) + n; return Math.floor(t / 12) + '-' + String(t % 12 + 1).padStart(2, '0'); };
const ascTit = (m, a) => 'Ascensores · Informe mensual · ' + m.slice(5) + '/' + m.slice(0, 4) + (a ? ' · ' + a : '');
// Informes mensuales vigentes de un hospital, por mes («2026-11»)
function ascInformes(cod) {
  return ((DE.L && DE.L.documentos) || []).filter(d => d.cod === cod && String(d.punto) === '13' && !d.lugar && deVivo(d)).map(d => {
    const x = /^Ascensores · Informe mensual · (\d{2})\/(\d{4})(?: · (.+))?$/.exec(d.titulo || ''); return x ? { id: d.id, mes: x[2] + '-' + x[1], asc: x[3] || '', u: d.url, obs: /^\s*$|^sin observaciones\.?$/i.test(d.obs || '') ? '' : d.obs } : null;
  }).filter(Boolean).sort((a, b) => a.mes.localeCompare(b.mes) || a.asc.localeCompare(b.asc, 'es'));
}
// Meses sin informe entre el primero cargado y el último mes terminado. El mes en curso no se reclama.
function ascFaltan(cod) { const l = ascInformes(cod), out = []; if (!l.length) return out; const fin = ascMas(legHoy().slice(0, 7), -1); for (let m = l[0].mes; m <= fin; m = ascMas(m, 1)) if (!l.some(x => x.mes === m)) out.push(m); return out; }

async function ascPantalla(a, fresco) {
  if (ASC_LUG.some(x => x[0] === a)) ASC.cod = a;
  if (!DE.L || fresco) { cargando('#asc', 'Leyendo los informes…'); try { DE.L = await api('p_docest_lista', fresco ? { fresco: true } : {}, 120000); } catch (e) { return; } }
  if (!DE.L.ok) return marco('#asc', '<div class="aviso error">' + esc(DE.L.mensaje || DE.L.error || 'No se pudo leer.') + '</div>');
  ascPintar();
}
function ascPintar() {
  const cod = ASC.cod, hoy = legHoy().slice(0, 7), L = ascInformes(cod), falta = ascFaltan(cod), an = Array.from(new Set(L.map(x => +x.mes.slice(0, 4)).concat(+hoy.slice(0, 4), +hoy.slice(0, 4) - 1))).sort((a, b) => b - a);
  if (!an.includes(ASC.anio)) ASC.anio = an[0];
  const obs = L.filter(x => x.obs).reverse(), ult = L[L.length - 1];
  const celda = m => { const l = L.filter(x => x.mes === m), fut = m > hoy, ab = l.length;
    const e = l.some(x => x.obs) ? ['wa', 'Observado'] : ab ? ['ok', 'Cargado'] : falta.includes(m) ? ['er', 'Falta'] : m === hoy ? ['gr', 'Mes en curso'] : ['gr', 'Sin cargar'];
    return '<div class="asC' + (fut ? ' fut' : '') + '"><div class="asM"><b>' + ASC_MES[+m.slice(5) - 1] + '</b>' + (fut ? '' : '<i class="chip mini ' + e[0] + '">' + e[1] + '</i>') + '</div>' +
      l.map(x => '<div class="asI"><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.asc || 'Ver el informe') + ' ↗</a><button type="button" class="link" data-asx="' + esc(x.id) + '" aria-label="Anular ' + esc(ascTit(x.mes, x.asc)) + '">Anular</button></div>').join('') +
      (fut ? '' : '<button type="button" class="btn sec" data-asu="' + m + '">' + (ab ? 'Agregar otro' : 'Subir') + '</button>') + '</div>'; };
  marco('#asc', '<div class="cab"><div><h1>Ascensores</h1><span class="mu">Informes mensuales de mantenimiento de la empresa</span></div><button type="button" class="btn pri" id="asSub">Subir informe</button></div>' +
    '<div class="filtros"><label class="f">Hospital<select class="c" id="asLug">' + ['Trelew', 'Rawson'].map(c => '<optgroup label="' + c + '">' + ASC_LUG.filter(x => x[1] === c).map(x => '<option' + (x[0] === cod ? ' selected' : '') + '>' + x[0] + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
    '<label class="f">Año<select class="c" id="asAn">' + an.map(x => '<option' + (x === ASC.anio ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label></div>' +
    '<p class="asR">' + (!L.length ? 'Todavía no hay informes cargados. Empezá por el más viejo o por el más nuevo, es lo mismo.' : '<b>' + hoyPl(L.length, 'informe cargado', 'informes cargados') + '.</b> El último es de ' + ascNom(ult.mes).toLowerCase() + '. ' + (falta.length ? (falta.length === 1 ? 'Falta ' : 'Faltan ') + hoyPl(falta.length, 'mes', 'meses') + ': ' + esc(hoyLista(falta.map(m => ascNom(m).toLowerCase()), 4)) + '.' : 'No falta ningún mes.')) + '</p>' +
    '<div class="asG">' + ASC_MES.map((x, i) => celda(ASC.anio + '-' + String(i + 1).padStart(2, '0'))).join('') + '</div>' +
    (obs.length ? '<div class="card"><h2>Observaciones de la empresa</h2>' + obs.map(x => '<div class="asO"><b>' + esc(ascNom(x.mes)) + (x.asc ? ' · ' + esc(x.asc) : '') + '</b><span>' + esc(x.obs) + '</span></div>').join('') + '</div>' : '') +
    '<p class="mu peq">Los informes quedan también en el <a href="#ficha/' + cod + '">legajo técnico</a>, punto 11, y en BASE COMÚN › DOCUMENTOS_EST.</p>');
  $('asLug').onchange = () => { location.hash = '#asc/' + $('asLug').value; };
  $('asAn').onchange = () => { ASC.anio = +$('asAn').value; ascPintar(); };
  $('asSub').onclick = () => ascSubir(falta.length ? falta[falta.length - 1] : L.some(x => x.mes === hoy) ? hoy : ascMas(hoy, L.some(x => x.mes === ascMas(hoy, -1)) ? 0 : -1));
  document.querySelectorAll('[data-asu]').forEach(b => b.onclick = () => ascSubir(b.dataset.asu));
  document.querySelectorAll('[data-asx]').forEach(b => b.onclick = () => ascAnular(L.find(x => x.id === b.dataset.asx)));
}
function ascAnular(x) {
  modal('Anular el informe de ' + ascNom(x.mes).toLowerCase(), [['MOTIVO', 'Motivo']], {}, async v => { if (!v.MOTIVO.trim()) return 'Escribí el motivo.';
    const r = await api('p_docest_anular', { cod: ASC.cod, id: x.id, motivo: v.MOTIVO }); if (!r.ok) return r.mensaje || 'No se pudo anular.'; toast('Informe anulado.'); TB = null; ascPantalla(ASC.cod, true); return ''; },
    '<p class="mu peq" style="margin:0">No se borra: queda anulado en la planilla y el archivo sigue en Drive.</p>');
}
// Subir: las fotos se suman de a una o todas juntas y se guardan como un solo PDF, una foto por hoja
function ascSubir(mes, asc) {
  const hojas = []; let pdf = null, leyendo = 0, seguir = false;
  const hoy = legHoy().slice(0, 7), ms = Array.from({ length: 48 }, (_, i) => ascMas(hoy, -i)); if (!ms.includes(mes)) ms.push(mes);
  const dis = Array.from(new Set(ascInformes(ASC.cod).map(x => x.asc).filter(Boolean)));
  const m = modal('Subir informe · ' + ASC.cod, [['MES', 'Mes del informe'], ['ASC', 'Ascensor (vacío si es de todos)', { lista: dis }], ['OBS', 'Observaciones de la empresa (vacío si no hay)', null, 1]], { ASC: asc || '' }, async v => {
    if (leyendo) return 'Esperá un momento: se están leyendo las fotos.'; if (!hojas.length && !pdf) return 'Falta el informe: sacá una foto o elegí el archivo.';
    const a = v.ASC.replace(/\s+/g, ' ').trim(), M = $('asMes').value, ya = ascInformes(ASC.cod).find(x => x.mes === M && x.asc === a);
    if (ya && !m.ok) { m.ok = true; return 'Ya hay un informe de ' + ascNom(M).toLowerCase() + (a ? ' · ' + a : '') + '. Si guardás de nuevo, este lo reemplaza. Si es de otro ascensor, escribí cuál.'; }
    const ud = new Date(Date.UTC(+M.slice(0, 4), +M.slice(5), 0)).toISOString().slice(0, 10), t = ascTit(M, a), b = pdf || ascPdf(hojas); if (b.length > 28e6) return 'Son demasiadas hojas juntas. Subilas en dos partes, escribiendo en Ascensor «parte 1» y «parte 2».';
    const r = await api('p_docest_guardar', { cod: ASC.cod, LUGAR: '', PUNTO_LEGAJO: '13', TEMA: 'Seguridad', TIPO: 'Registro', TITULO: t, FECHA_VIGENCIA: ud < legHoy() ? ud : legHoy(), OBSERVACIONES: v.OBS.trim() || 'Sin observaciones', archivo: { base64: b, tipo: 'application/pdf', nombre: t } }, 240000);
    if (!r.ok) return r.mensaje || r.error || 'No se pudo guardar.';
    toast('Guardado: ' + ascNom(M).toLowerCase() + '.'); TB = null; ASC.anio = +M.slice(0, 4);
    try { DE.L = await api('p_docest_lista', { fresco: true }, 120000); } catch (e) {} if (/^#asc/.test(location.hash)) ascPintar();
    if (seguir) { const f = ascFaltan(ASC.cod); setTimeout(() => ascSubir(f.length ? f[f.length - 1] : ascMas(M, -1), a), 0); } return '';
  }, '<div class="asF"><div class="asB"><label class="btn pri">Sacar foto<input type="file" id="asCam" accept="image/*" capture="environment" hidden></label><label class="btn sec">Elegir fotos o PDF<input type="file" id="asArch" accept="application/pdf,image/*" multiple hidden></label></div><div id="asH" class="asH" aria-live="polite"></div></div>');
  const inp = document.querySelector('#ov [data-k="MES"]'), sel = document.createElement('select'); sel.className = 'c'; sel.id = 'asMes'; sel.innerHTML = ms.map(x => '<option value="' + x + '"' + (x === mes ? ' selected' : '') + '>' + ascNom(x) + '</option>').join(''); inp.replaceWith(sel);
  sel.onchange = () => { m.ok = false; }; document.querySelector('#ov [data-k="ASC"]').oninput = () => { m.ok = false; };
  const bs = document.createElement('button'); bs.type = 'button'; bs.className = 'btn sec'; bs.textContent = 'Guardar y cargar otro mes'; bs.onclick = () => { seguir = true; $('mOk').click(); }; m.extra.appendChild(bs);
  $('mOk').addEventListener('click', e => { if (e.isTrusted) seguir = false; }, true);
  const ver = t => { $('asH').innerHTML = (hojas.length ? hojas.map((h, i) => '<figure><img src="' + h.base64 + '" alt="Hoja ' + (i + 1) + '"><button type="button" data-q="' + i + '" aria-label="Quitar la hoja ' + (i + 1) + '">✕</button><figcaption>Hoja ' + (i + 1) + '</figcaption></figure>').join('') : '') + '<span class="mu peq">' + esc(t || (pdf ? 'PDF listo para guardar.' : hojas.length ? 'Podés sumar más hojas.' : 'Todas las hojas del informe, sin límite de fotos.')) + '</span>';
    $('asH').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { hojas.splice(+b.dataset.q, 1); ver(); }); };
  const sumar = async e => { const fs = Array.from(e.target.files || []); e.target.value = ''; if (!fs.length) return; const p = fs.find(f => f.type === 'application/pdf');
    if (p) { if (fs.length > 1 || hojas.length) return ver('Un PDF va solo: elegí un PDF o fotos.'); if (p.size > 20 * 1024 * 1024) return ver('El PDF pesa más de 20 MB.'); pdf = await new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(p); }); return $('asH') && ver(); }
    pdf = null; leyendo++; ver('Leyendo las fotos…'); let mal = 0; for (const f of fs) { const y = await ascFoto(f); if (y) hojas.push(y); else mal++; } leyendo--; if ($('asH')) ver(mal ? hoyPl(mal, 'foto no se pudo leer', 'fotos no se pudieron leer') + '.' : ''); };
  $('asCam').onchange = sumar; $('asArch').onchange = sumar; ver();
}
// Achica la foto (hasta 1800 px, se lee bien) y guarda sus medidas para el PDF
function ascFoto(f) { return new Promise(ok => { const i = new Image(), u = URL.createObjectURL(f);
  i.onload = () => { const k = Math.min(1, 1800 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok({ base64: c.toDataURL('image/jpeg', .78), w: c.width, h: c.height }); };
  i.onerror = () => { URL.revokeObjectURL(u); ok(null); }; i.src = u; }); }
// PDF de fotos JPEG, una por hoja A4 (vertical u horizontal según la foto), sin bibliotecas
function ascPdf(hojas) {
  let s = '%PDF-1.4\n'; const pos = [], obj = t => { pos.push(s.length); s += pos.length + ' 0 obj\n' + t + '\nendobj\n'; };
  obj('<</Type/Catalog/Pages 2 0 R>>'); obj('<</Type/Pages/Count ' + hojas.length + '/Kids[' + hojas.map((h, i) => (3 + i * 3) + ' 0 R').join(' ') + ']>>');
  hojas.forEach((h, i) => { const n = 3 + i * 3, W = h.w > h.h ? 842 : 595, H = h.w > h.h ? 595 : 842, k = Math.min((W - 20) / h.w, (H - 20) / h.h), w = h.w * k, a = h.h * k, j = atob(h.base64.split(',')[1]), c = 'q ' + w.toFixed(2) + ' 0 0 ' + a.toFixed(2) + ' ' + ((W - w) / 2).toFixed(2) + ' ' + ((H - a) / 2).toFixed(2) + ' cm /F Do Q';
    obj('<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + W + ' ' + H + ']/Resources<</XObject<</F ' + (n + 2) + ' 0 R>>>>/Contents ' + (n + 1) + ' 0 R>>'); obj('<</Length ' + c.length + '>>\nstream\n' + c + '\nendstream');
    obj('<</Type/XObject/Subtype/Image/Width ' + h.w + '/Height ' + h.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + j.length + '>>\nstream\n' + j + '\nendstream'); });
  const x = s.length; s += 'xref\n0 ' + (pos.length + 1) + '\n0000000000 65535 f \n' + pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size ' + (pos.length + 1) + '/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF';
  return 'data:application/pdf;base64,' + btoa(s);
}
(function () { const s = document.createElement('style');
  s.textContent = '.asR{margin:0;font-size:15px}.asG{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.asC{background:#fff;border:1px solid var(--ln);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;align-items:stretch}.asC.fut{background:none;border-style:dashed;color:var(--mu)}.asM{display:flex;justify-content:space-between;align-items:center;gap:8px}.asM b{font-size:15.5px}.asM i{font-style:normal}.asI{display:flex;justify-content:space-between;gap:10px;font-size:14px;overflow-wrap:anywhere}.asC .btn{margin-top:auto}.asO{display:grid;grid-template-columns:200px minmax(0,1fr);gap:2px 16px;padding:10px 0;border-top:1px solid #EEF2F4;font-size:14.5px}.card>h2+.asO{border-top:0}' +
    '.asF{display:flex;flex-direction:column;gap:12px}.asB{display:flex;gap:10px;flex-wrap:wrap}.asB label{cursor:pointer}.asB label:focus-within{outline:3px solid var(--pa)}.asH{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.asH figure{margin:0;position:relative;width:84px;font-size:12px;text-align:center}.asH img{width:84px;height:112px;object-fit:cover;border:1px solid var(--ln);border-radius:8px;display:block}.asH figure button{position:absolute;top:4px;right:4px;width:28px;height:28px;border:0;border-radius:50%;background:#0D313F;color:#fff;cursor:pointer}' +
    '@media(max-width:640px){.asG{grid-template-columns:minmax(0,1fr)}.asC:not(.fut){display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center}.asC .asM{grid-column:1;grid-row:1}.asC.fut{display:none}.asM{justify-content:flex-start}.asC .asI{grid-column:1/-1}.asC .btn{margin:0;min-height:42px;grid-column:2;grid-row:1}.asO{grid-template-columns:minmax(0,1fr)}.asB .btn{flex:1}.asH figure button{width:32px;height:32px}}';
  document.head.appendChild(s); })();
