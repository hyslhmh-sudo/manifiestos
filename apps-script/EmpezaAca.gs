/**
 * SISTEMA HyS · Hoja «EMPEZÁ ACÁ» en cada libro (30/11/2026)
 * Pedido de Belén (libro de MIP: «es un lío; si tengo que completarlo manual no entiendo nada») extendido a todo el sistema.
 * En cada libro de BASE COMÚN › LIBROS queda una primera hoja «EMPEZÁ ACÁ» con todas sus hojas, agrupadas y con enlace:
 *   · CARGA MANUAL (verde): respaldo si el portal no anda (CargaManualModulos.gs / CargaManual.gs).
 *   · Para completar (amarillo): hojas «Carga» de BASE COMÚN › LIBROS_HOJAS.
 *   · Lo escribe el sistema (gris): hojas «Sistema». No se tocan.
 * La explicación de cada hoja sale de su renglón 2 (formato de la casa). No se cambia ningún nombre de hoja ni se ocultan hojas;
 * solo se mueve «EMPEZÁ ACÁ» al principio y las CARGA MANUAL detrás, y se colorean las pestañas.
 * No se toca: BASE DE TRABAJADORES (el sistema usa cada hoja como un establecimiento), Claves, los libros «Solo color» (MIP ya tiene
 * la suya, Desvíos HMH y Capacitaciones tienen su propio programa) ni los libros de establecimientos que no están activos.
 * Primera vez y después de sumar hojas: ejecutar armarEmpezaAca() (primera función). Si se corta por tiempo, sigue sola.
 */
function armarEmpezaAca() { soloInterno_(arguments); return eaArmar_(0); }
function armarEmpezaAcaSigue() { soloInterno_(arguments);
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'armarEmpezaAcaSigue').forEach(t => ScriptApp.deleteTrigger(t));
  return eaArmar_(Number(PropertiesService.getScriptProperties().getProperty('EA_SIGUE') || 0));
}

const EA_HOJA = 'EMPEZÁ ACÁ';
const EA_COLOR = { manual: '#C8E6C9', carga: '#FFF2B3', sistema: '#D9D9D9', otra: '#FFFFFF', inicio: '#254F6B' };

function eaLibros_() {
  const bc = pBC_(), sh = bc.getSheetByName('LIBROS'); if (!sh) return [];
  const v = sh.getRange(5, 1, sh.getLastRow() - 4, 8).getValues(), H = v[0].map(String), c = k => H.indexOf(k);
  let act = []; try { act = listaActivos_().map(x => String(x.id)); } catch (e) { act = ['HZT', 'HMH', 'HSST']; }
  return v.slice(1).filter(r => String(r[c('TIPO')]) === 'Libro' && String(r[c('ID')]).trim()).map(r => ({ id: String(r[c('ID')]).trim(), nombre: String(r[c('NOMBRE')]), modulo: String(r[c('MODULO')]), marcar: String(r[c('MARCAR')]) }))
    .filter(b => b.marcar === 'Sí' && !/BASE DE TRABAJADORES|Claves/i.test(b.nombre))
    .filter(b => { const m = b.nombre.match(/^([^·]+) · (Hospital|Puesto)/); return !m || act.indexOf(m[1].trim()) >= 0; });
}
function eaTipos_() {
  const sh = pBC_().getSheetByName('LIBROS_HOJAS'), T = {}; if (!sh || sh.getLastRow() < 6) return T;
  sh.getRange(6, 1, sh.getLastRow() - 5, 4).getValues().forEach(r => { T[String(r[0]).trim() + '|' + String(r[2])] = String(r[3]); });
  return T;
}

function eaArmar_(desde) {
  const t0 = Date.now(), L = eaLibros_(), T = eaTipos_(), out = [];
  for (let i = desde; i < L.length; i++) {
    if (Date.now() - t0 > 270000) {   // cerca de los 6 minutos: sigue sola en un minuto
      PropertiesService.getScriptProperties().setProperty('EA_SIGUE', String(i));
      ScriptApp.newTrigger('armarEmpezaAcaSigue').timeBased().after(60000).create();
      const t = 'EMPEZÁ ACÁ: ' + out.length + ' libro(s); sigue sola desde el ' + (i + 1) + ' de ' + L.length + '.'; Logger.log(t); return t;
    }
    try { eaLibro_(L[i], T); out.push(L[i].nombre); } catch (e) { out.push(L[i].nombre + ' (error: ' + e.message + ')'); }
  }
  PropertiesService.getScriptProperties().deleteProperty('EA_SIGUE');
  const t = 'EMPEZÁ ACÁ listo en ' + out.length + ' libro(s): ' + out.join(' · '); Logger.log(t); return t;
}

function eaLibro_(b, T) {
  const ss = SpreadsheetApp.openById(b.id); let ini = ss.getSheetByName(EA_HOJA);
  if (!ini) ini = ss.insertSheet(EA_HOJA, 0);
  const hojas = ss.getSheets().filter(s => s.getName() !== EA_HOJA), grupos = { manual: [], carga: [], sistema: [], otra: [] };
  hojas.forEach(s => {
    const n = s.getName(), tipo = /^CARGA MANUAL/i.test(n) ? 'manual' : /^Carga$/i.test(T[b.id + '|' + n] || '') ? 'carga' : /^Sistema$/i.test(T[b.id + '|' + n] || '') ? 'sistema' : 'otra';
    let desc = ''; try { desc = String(s.getRange(2, 1).getValue() || s.getRange(1, 1).getValue() || '').replace(/\s+/g, ' ').trim(); } catch (e) {}
    if (desc.length > 220) desc = desc.slice(0, 217) + '…';
    grupos[tipo].push({ n: n, id: s.getSheetId(), desc: desc || 's/d' });
    try { s.setTabColor(EA_COLOR[tipo] === '#FFFFFF' ? null : EA_COLOR[tipo]); } catch (e) {}
  });
  // Orden: EMPEZÁ ACÁ primero y las CARGA MANUAL detrás (el resto queda como estaba)
  ss.setActiveSheet(ini); ss.moveActiveSheet(1);
  grupos.manual.forEach((h, k) => { ss.setActiveSheet(ss.getSheetByName(h.n)); ss.moveActiveSheet(2 + k); });
  ss.setActiveSheet(ini);
  const titulos = { manual: 'CARGA MANUAL · si el portal o «Mi establecimiento» no andan', carga: 'Para completar (amarillo)', sistema: 'Lo escribe el sistema: no se toca (gris)', otra: 'Otras hojas' };
  const filas = [[b.nombre + ' · Cómo está ordenado este libro', '', ''],
    ['Módulo: ' + b.modulo + '. Lo de todos los días se carga en el portal o en «Mi establecimiento». Acá completás lo amarillo y, si el portal no anda, usás las hojas verdes CARGA MANUAL (se registran solas cada 6 horas o con el menú Sistema HyS › CARGA MANUAL de los módulos). Lo gris lo escribe el sistema.', '', ''],
    ['', '', '']], formato = [], links = [], url = ss.getUrl();
  ['manual', 'carga', 'sistema', 'otra'].forEach(g => {
    if (!grupos[g].length) return;
    filas.push([titulos[g], '', '']); formato.push([filas.length, EA_COLOR[g] === '#FFFFFF' ? '#EEEEEE' : EA_COLOR[g], 12]);
    filas.push(['Hoja', 'Qué es', 'Ir']); formato.push([filas.length, '#F3F3F3', 10]);
    grupos[g].forEach(h => { filas.push([h.n, h.desc, 'Abrir']); links.push([filas.length, url + '#gid=' + h.id]); });
    filas.push(['', '', '']);
  });
  filas.push(['Se rearma con Sistema HyS › Bases y libros › «Armar las hojas EMPEZÁ ACÁ». Actualizado: ' + Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm') + '.', '', '']);
  filas.push(['Hospitales más seguros para las personas · Servicio de Higiene y Seguridad Laboral', '', '']);
  ini.clear(); try { ini.getImages().forEach(im => im.remove()); } catch (e) {}
  if (ini.getMaxRows() < filas.length + 8) ini.insertRowsAfter(ini.getMaxRows(), filas.length + 8 - ini.getMaxRows());
  ini.getRange(1, 1, filas.length, 3).setValues(filas);
  links.forEach(l => ini.getRange(l[0], 3).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('Abrir').setLinkUrl(l[1]).build()));
  ini.getRange(1, 1).setFontSize(16).setFontWeight('bold').setFontColor('#254F6B');
  try { ini.getRange(2, 1, 1, 3).merge(); } catch (e) {}
  ini.getRange(2, 1).setWrap(true).setVerticalAlignment('top'); ini.setRowHeight(2, 64);
  formato.forEach(f => ini.getRange(f[0], 1, 1, 3).setBackground(f[1]).setFontWeight('bold').setFontSize(f[2]));
  ini.getRange(4, 2, Math.max(filas.length - 3, 1), 1).setWrap(true).setVerticalAlignment('top');
  ini.setColumnWidth(1, 260); ini.setColumnWidth(2, 560); ini.setColumnWidth(3, 80); ini.setHiddenGridlines(true);
  ini.getRange(filas.length, 1).setFontColor('#6C9A96').setFontStyle('italic');
  try { ini.insertImage('https://hyslhmh-sudo.github.io/manifiestos/desvios/logo-hysl.png', 1, filas.length + 2).setWidth(180).setHeight(60); } catch (e) {}
  ini.setTabColor(EA_COLOR.inicio);
}
