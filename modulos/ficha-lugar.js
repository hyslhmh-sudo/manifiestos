// Portal HyS · Ficha de cada hospital (24/12/2026; Belén: «el tablero de control de cada módulo está mal diseñado y no muestra lo útil»).
// Reemplaza a la matriz urgencia × gravedad. Contesta dos preguntas: qué hay que hacer en este hospital (las mismas tareas de Hoy) y qué documentos y controles
// están al día, vencidos o sin cargar. No guarda nada ni necesita planillas nuevas: junta lo que ya leen los módulos.
// 24/12/2026: el legajo técnico (modulos/legajo.js) reemplaza a «Documentos y controles»; en #ficha/COD/l/CAPS se ve solo el legajo de ese CAPS.
let FL = { cod: '', t: 0, lugar: '', rc: null };
function fichaLugar(cod) {
  const h = location.hash.split('/'); FL.lugar = h[2] === 'l' ? decodeURIComponent(h[3] || '') : ''; if (!TCI.d) TCI.d = LS.get('tcInd', null);
  FL.cod = cod; if (!REST) REST = LS.get('resTab', null); tcEstilos(); flPintar(cod); flPedir(cod);
}
const flVigente = cod => FL.cod === cod && !!$('fHacer');
// Lo que falta leer se pide sin frenar la pantalla; al llegar cada dato se redibujan las dos partes de arriba
function flPedir(cod) {
  const una = (falta, accion, poner) => { if (!falta) return; api(accion, {}, 180000).then(r => { if (r && r.ok !== false) { poner(r); if (flVigente(cod)) flPintar(cod); } }).catch(() => { FL.falla = true; if (flVigente(cod)) flPintar(cod); }); };
  FL.falla = false;
  una(!INCT, 'p_inc_tablero', r => { if (r.lugares) INCT = r; });
  if (cod === 'HZT' && FL.lugar && lugClaves(cod)(FL.lugar).kk === LUG_EXADOS.k) incServPedir(cod, () => { if (flVigente(cod)) flPintar(cod); });   // de qué servicio es cada extintor
  una(!RADT, 'p_rad_tablero', r => { RADT = r; });
  una(!REST, 'p_res_tablero', r => { REST = r; LS.set('resTab', r); });
  una(!RG, 'p_rgrl_datos', r => { RG = r; });
  una(!MIPYV, 'p_mipyv', r => { MIPYV = r; });
  una(!TCI.d, 'p_ind_tabla', r => { TCI.d = r; LS.set('tcInd', r); });
  una(!DE.L, 'p_docest_lista', r => { DE.L = r; });
  fePedir(cod);   // relevamiento de edificios y personal (modulos/ficha-estado.js)
}
// Renglones: [nombre, estado, detalle, dirección]. Estados: ok, wa (vence pronto), er (vencido o falta), gr (sin cargar), null (leyendo)
function flFilas(cod) {
  const F = [], ce = encodeURIComponent(cod), add = (g, n, e, d, h) => F.push({ g: g, n: n, e: e, d: d, h: h });
  const de = l => (l || []).filter(x => x.cod === cod), listo = !!TB && !TB.vacio, ley = 'Leyendo…';
  // Lo que se controla en el hospital y no es uno de los 13 puntos del legajo
  if (listo) {
    const K = de(TB.cocina)[0];
    if (K) add('Cocina', 'Carnets y libretas de cocina', K.vencidos ? 'er' : K.porVencer ? 'wa' : 'ok', [K.vencidos ? hoyPl(K.vencidos, 'persona', 'personas') + ' sin carnet o libreta vigente' : '', K.porVencer ? hoyPl(K.porVencer, 'vence', 'vencen') + ' en 60 días' : ''].filter(Boolean).join('. ') || 'Al día', '#cocper/' + ce);
  } else add('Cocina', 'Carnets y libretas de cocina', null, ley, '#cocper/' + ce);
  // Residuos
  const E = REST && REST.ok ? (REST.establecimientos || []).find(e => e.cod === cod) : null;
  if (!REST) add('Residuos', 'Certificados de disposición final', null, ley, '#res/' + ce);
  else if (!E) add('Residuos', 'Certificados de disposición final', 'gr', 'Sin manifiestos cargados', '#res/' + ce);
  else { const g = resCertDe(REST, cod), c = g.sinCert, f = c.filter(x => x.nivel === 'er'); add('Residuos', 'Certificados de disposición final' + (g.varios ? ' (toda la ' + g.red + ')' : ''), f.length ? 'er' : c.length ? 'wa' : 'ok', c.length ? 'Faltan: ' + hoyMeses(c.map(x => tcMesTxt(x.mes))) : 'Al día', '#res/' + ce); }
  // Lo que se escribe en BASE COMÚN › ESTABLECIMIENTOS y controla una regla: si no hay hallazgo abierto, solo se dice que no figura pendiente
  const regla = (id, g, n, d) => { if (!tcGesListo()) return add(g, n, null, ley, '#ges'); const h = (GESD.hallazgos || []).find(x => x.ESTABLECIMIENTO === cod && String(x.REFERENCIA_ORIGEN || '').indexOf(id) === 0 && !/cerr|descart|resuel/i.test(x.ESTADO || ''));
    add(g, n, h ? 'er' : 'gr', h ? (/vencid|más de/i.test(h.DESCRIPCION) ? String(h.DESCRIPCION).replace(/^[^:]*: /, '') : d) : 's/d', h ? '#ges/hallazgos' : '#ges'); };
  regla('RES-04', 'Residuos', 'Inscripción como generador', 'Pendiente'); regla('RES-05', 'Residuos', 'Declaración jurada de residuos', 'No presentada');
  const MR = 'Rayos X';
  const R = RADT && RADT.ok ? (RADT.establecimientos || []).find(e => e.cod === cod) : null, rr = R && R.r;
  if (rr && (rr.personas || rr.equipos)) { const p = [rr.anormalesAbiertos ? hoyPl(rr.anormalesAbiertos, 'dosis anormal sin cerrar', 'dosis anormales sin cerrar') : '', rr.extraviados ? hoyPl(rr.extraviados, 'dosímetro extraviado', 'dosímetros extraviados') : '', rr.habVencidas ? hoyPl(rr.habVencidas, 'habilitación vencida', 'habilitaciones vencidas') : ''].filter(Boolean), m = (rr.faltanMeses || []).map(x => typeof radBim === 'function' ? radBim(x) : x);
    add(MR, 'Dosimetría y rayos X', p.length ? 'er' : m.length ? 'wa' : 'ok', p.concat(m.length ? ['Falta el informe de ' + m.join(', ')] : []).join('. ') || 'Al día', '#radest/' + ce); }
  return F;
}
function flPintar(cod) {
  const a = $('fHacer'), b = $('fDocs'); if (!a || !b) return;
  const L = legLugar(cod, FL.lugar), abiertos = Array.from(b.querySelectorAll('.lgP details')).map(d => d.open);
  if (L.k) flSoloLugar(cod, L);
  else { const X = hoyDelModulo(x => hoyEs(x, cod), location.hash, () => { if (flVigente(cod)) flPintar(cod); }); a.innerHTML = X.html; X.enlazar(); }
  fePintar(cod, L);   // «Cómo está»: agua, edificio, plagas, seguridad, personal, residuos (27/12/2026)
  b.hidden = !!L.otro; if (L.otro) return;   // las otras sedes (Pichi Anai, CIT, Sede ex ADOS…) no tienen legajo técnico propio
  const F = L.k ? [] : flFilas(cod), EST = { ok: 'Al día', wa: 'Pronto', er: 'Pendiente', gr: 'Sin cargar' };
  b.innerHTML = legHtml(cod, L) + (F.length ? '<h3 class="flG">También se controla en este hospital</h3>' + F.map(x => '<a class="flR" href="' + esc(x.h) + '"><b>' + esc(x.n) + '</b><span>' + esc(x.d) + '</span>' + (x.e ? '<i class="chip ' + x.e + '">' + EST[x.e] + '</i>' : '<i></i>') + '</a>').join('') : '');
  b.querySelectorAll('.lgP details').forEach((d, i) => { if (abiertos[i]) d.open = true; });
  legEnlazar(cod, L);
}
// La ficha de un CAPS: su legajo. Las tareas, los datos y los registros son del hospital y quedan en la ficha del hospital
function flSoloLugar(cod, L) {
  const cab = document.querySelector('#main .cab'); if (!cab || cab.dataset.lug) return; cab.dataset.lug = L.s;
  cab.innerHTML = '<div><a href="#est" class="peq" style="font-weight:700;text-decoration:none">‹ Volver a Lugares</a><h1>' + esc((L.otro || tcEsCaps(L.s) ? '' : 'CAPS ') + L.s) + '</h1><span class="mu">Depende del ' + esc(cod) + ' · <a href="#ficha/' + encodeURIComponent(cod) + '">Abrir la ficha del hospital</a></span></div>';
  ['fHacer', 'fReg', 'fMi'].forEach(i => { if ($(i)) $(i).hidden = true; }); const d = document.querySelector('.flD'); if (d) d.hidden = true;
}
(function () { const s = document.createElement('style'); s.id = 'flCss';
  s.textContent = '.flG{margin:0;padding:14px 18px 6px;font-size:15px;color:var(--az);border-top:1px solid var(--ln)}.flR{display:grid;grid-template-columns:240px minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:10px 18px;border-top:1px solid #EEF2F4;text-decoration:none;color:inherit;font-size:14px}.flR:hover b{text-decoration:underline}.flR b{color:var(--az)}.flR i{font-style:normal}.flD>summary{cursor:pointer;font-weight:700;color:var(--az)}.flD>.flI{display:flex;flex-direction:column;gap:14px;margin-top:14px}' +
    '@media(max-width:640px){.flR{grid-template-columns:minmax(0,1fr) auto;padding:10px 14px}.flR span{grid-column:1/-1;grid-row:2}.flG{padding:12px 14px 4px}}';
  document.head.appendChild(s); })();
