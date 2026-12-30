/**
 * SISTEMA HyS · PERSONAS · Paso 2 (comparar antes de unificar) · versión 0
 * compararPersonasModulos(): compara la BASE DE TRABAJADORES con las listas de personas de
 *   Capacitaciones (libro CAPACITACIONES › PERSONAS), Cocina (BASE COMÚN › COCINA_PERSONAS),
 *   Radiaciones (libro RADIACIONES › PERSONAL_EXPUESTO) y Siniestros (libro de siniestros › SINIESTROS).
 * SOLO LEE. Escribe el resultado en BASE COMÚN › PERSONAS_COMPARACION (se rehace entera cada vez).
 * Resultados posibles por fila:
 *   Coincide · Rota entre HZT y HMH (no es error) · Nombre distinto · Otro establecimiento · Dado de baja en la base · No está en la base · Sin DNI
 * La hoja es para mirar y decidir; ningún dato se cambia acá. El paso 3 (conectar cada módulo a la base) se hace después, de a un módulo.
 */

const PCMP = {
  HOJA: 'PERSONAS_COMPARACION',
  H: ['MODULO', 'ESTABLECIMIENTO_MODULO', 'DNI', 'NOMBRE_EN_MODULO', 'RESULTADO', 'NOMBRE_EN_BASE', 'ESTABLECIMIENTO_BASE', 'ESTADO_BASE', 'FILA_MODULO', 'DETALLE'],
  ROTAN: ['HZT', 'HMH'],   // 01/12/2026 (Belén): el personal rota entre el HZT y el HMH (Rayos X, HyS y otros servicios); no se marca como «Otro establecimiento»
  NOMBRES: ['APELLIDO_Y_NOMBRE', 'APELLIDO Y NOMBRE', 'TRABAJADOR', 'PERSONA', 'NOMBRE_COMPLETO', 'ACCIDENTADO', 'NOMBRE']
};

function compararPersonasModulos() { soloInterno_(arguments);
  const props = PropertiesService.getScriptProperties(), bc = pBC_(), bt = SpreadsheetApp.openById(props.getProperty('BASE_TRABAJADORES_ID'));
  const dniN = x => String(x == null ? '' : x).replace(/\D/g, '').replace(/^0+/, '');
  const norm = s => sinTildes_(s).split(' ').filter(t => t.length > 1).sort().join(' ');

  // Equivalencias de nombres de establecimientos → código (HZT, HMH, HSST…)
  const eqv = {}, shQ = bc.getSheetByName('EQUIVALENCIAS');
  if (shQ && shQ.getLastRow() > 5) shQ.getRange(6, 1, shQ.getLastRow() - 5, 2).getValues().forEach(r => { if (r[0] && r[1]) eqv[sinTildes_(r[0])] = limpio_(r[1]); });
  const cod = s => { const t = limpio_(s); if (!t || /^s\/d$/i.test(t)) return ''; return eqv[sinTildes_(t)] || t; };

  // 1. Base de trabajadores: DNI → persona (prefiere la fila activa)
  const base = {};
  bt.getSheets().forEach(sh => {
    const h = sh.getName(); if (CRUCE.HOJAS_FUERA.indexOf(h) >= 0 || sh.getLastRow() < 6) return;
    const H = bjCabTrab_(sh), jD = H.indexOf('DNI'); if (jD < 0) return;
    const jA = H.indexOf('APELLIDOS'), jN = H.indexOf('NOMBRES'), jE = H.indexOf('ESTADO');
    sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().forEach(r => {
      const d = dniN(r[jD]); if (!d) return;
      const est = limpio_(jE >= 0 ? r[jE] : ''), baja = /^(Baja|Traslado)/i.test(est);
      const p = { hoja: h, nombre: [jA >= 0 ? limpio_(r[jA]) : '', jN >= 0 ? limpio_(r[jN]) : ''].filter(Boolean).join(', '), estado: est || 's/d', baja: baja };
      if (!base[d] || (base[d].baja && !baja)) base[d] = p;
    });
  });

  // 2. Listas de los módulos
  const fuentes = [
    ['Capacitaciones', () => SpreadsheetApp.openById(CG.LIBRO).getSheetByName('PERSONAS')],
    ['Cocina', () => bc.getSheetByName('COCINA_PERSONAS')],
    ['Radiaciones', () => pRad_().getSheetByName('PERSONAL_EXPUESTO')],
    ['Siniestros', () => { const ss = accLibro_(); return ss ? (ss.getSheetByName('SINIESTROS') || ss.getSheetByName('ACCIDENTES')) : null; }]
  ];
  const filas = [], resumen = {}, avisos = [];
  fuentes.forEach(([mod, abrir]) => {
    let sh = null; try { sh = abrir(); } catch (e) { avisos.push(mod + ': ' + e.message); return; }
    if (!sh || sh.getLastRow() < 6) { avisos.push(mod + ': sin datos'); return; }
    const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(x => limpio_(x).toUpperCase()), jD = H.indexOf('DNI');
    if (jD < 0) { avisos.push(mod + ': no encuentro la columna DNI'); return; }
    const jA = H.indexOf('APELLIDOS'), jN = H.indexOf('NOMBRES'), jNom = PCMP.NOMBRES.map(n => H.indexOf(n)).find(j => j >= 0), jE = H.indexOf('ESTABLECIMIENTO');
    const R = resumen[mod] = { total: 0 };
    const vistos = {};
    sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().forEach((r, i) => {
      const nombre = jA >= 0 ? [limpio_(r[jA]), jN >= 0 ? limpio_(r[jN]) : ''].filter(Boolean).join(', ') : (jNom != null && jNom >= 0 ? limpio_(r[jNom]) : '');
      const d = dniN(r[jD]); if (!d && !nombre) return;
      const estM = cod(jE >= 0 ? r[jE] : '');
      if (d) { if (vistos[d]) return; vistos[d] = true; }   // una fila por persona y módulo
      const p = d ? base[d] : null; let res, det = '';
      if (!d) res = 'Sin DNI';
      else if (!p) res = 'No está en la base';
      else if (p.baja) { res = 'Dado de baja en la base'; det = 'En la base figura ' + p.estado; }
      else if (estM && p.hoja !== estM && PCMP.ROTAN.indexOf(estM) >= 0 && PCMP.ROTAN.indexOf(p.hoja) >= 0) { res = 'Rota entre HZT y HMH'; det = 'El módulo dice ' + estM + ' y la base ' + p.hoja + ': no es error (el personal rota entre los dos hospitales)'; }
      else if (estM && p.hoja !== estM && p.hoja !== 'SIN_ASIGNAR') { res = 'Otro establecimiento'; det = 'El módulo dice ' + estM + ' y la base ' + p.hoja; }
      else if (nombre && p.nombre && norm(nombre) !== norm(p.nombre) && !norm(nombre).split(' ').every(t => norm(p.nombre).split(' ').indexOf(t) >= 0)) { res = 'Nombre distinto'; det = 'Revisar si es la misma persona o un error de DNI'; }
      else res = 'Coincide';
      R.total++; R[res] = (R[res] || 0) + 1;
      filas.push([mod, estM || 's/d', d || 's/d', nombre || 's/d', res, p ? p.nombre || 's/d' : 's/d', p ? p.hoja : 's/d', p ? p.estado : 's/d', i + 6, det]);
    });
  });

  // 3. Hoja de resultado (orden: primero lo que hay que mirar)
  const orden = ['No está en la base', 'Otro establecimiento', 'Nombre distinto', 'Dado de baja en la base', 'Sin DNI', 'Rota entre HZT y HMH', 'Coincide'];
  filas.sort((a, b) => orden.indexOf(a[4]) - orden.indexOf(b[4]) || String(a[0]).localeCompare(b[0]) || String(a[3]).localeCompare(b[3]));
  let sh = bc.getSheetByName(PCMP.HOJA); if (!sh) sh = bc.insertSheet(PCMP.HOJA); else sh.clear();
  const hoy = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
  const txtRes = Object.keys(resumen).map(m => m + ': ' + resumen[m].total + ' personas (' + orden.filter(k => resumen[m][k]).map(k => k + ' ' + resumen[m][k]).join(', ') + ')').join(' · ');
  sh.getRange(1, 1).setValue('Comparación de personas: BASE DE TRABAJADORES contra las listas de los módulos (versión 0)').setFontWeight('bold').setFontSize(13);
  sh.getRange(2, 1).setValue('Solo para mirar: no cambia ningún dato. Se rehace con el menú Sistema HyS › Bases y libros › «Comparar personas de los módulos con la base». Actualizada: ' + hoy).setFontStyle('italic').setFontColor('#4F616B');
  sh.getRange(3, 1).setValue(txtRes + (avisos.length ? ' · Avisos: ' + avisos.join(' · ') : ''));
  sh.getRange(5, 1, 1, PCMP.H.length).setValues([PCMP.H]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#1F4E79');
  if (filas.length) {
    sh.getRange(6, 1, filas.length, PCMP.H.length).setNumberFormat('@').setValues(filas.map(f => f.map(String)));
    const col = { 'No está en la base': '#FDE2E1', 'Otro establecimiento': '#FFF1CC', 'Nombre distinto': '#FFF1CC', 'Dado de baja en la base': '#EDE7F6', 'Sin DNI': '#FDE2E1', 'Rota entre HZT y HMH': '#E6F4EA', 'Coincide': '#E6F4EA' };
    sh.getRange(6, 5, filas.length, 1).setBackgrounds(filas.map(f => [col[f[4]] || '#FFFFFF']));
  }
  sh.setFrozenRows(5); sh.setTabColor('#F4B400');
  const fp = sh.getRange(Math.max(sh.getLastRow(), 5) + 2, 1); fp.setValue('HySL · Hospitales más seguros para las personas').setFontColor('#4F616B').setFontStyle('italic');
  Logger.log(txtRes + (avisos.length ? '\nAvisos: ' + avisos.join(' · ') : ''));
  return txtRes;
}
