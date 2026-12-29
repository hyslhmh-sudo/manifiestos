// Pruebas de las cargas con un simulador (sin tocar datos reales): carga normal, reenvío, corte a mitad de camino, corrección y datos faltantes.
// Uso: node herramientas/pruebas/cargas.js [carpeta del repositorio]
const fs = require('fs'), path = require('path'), { crear } = require('./simulador');
const raiz = path.resolve(process.argv[2] || path.join(__dirname, '..', '..')), dir = path.join(raiz, 'apps-script');
const archivos = fs.readdirSync(dir).filter(f => f.endsWith('.gs') && f !== 'Modulo8.gs').sort((a, b) => /^CargaManual/.test(a) - /^CargaManual/.test(b)).map(f => 'apps-script/' + f);   // en el editor, CargaManual va al final
const G = '1ydG2somMrg5T2iv8G6DVH9HJawl32VVeMJz_eURrQJ4', CL = '10XGA0pgXzCrqTcRRvXYUS_UeKVjs1LY8Tj0JTwcnnvM', HMH = '17bbgCmj7blDOKfD-eGmAiFnIYYphbF_U7BDNyuUV6sY', BC = 'BASE';
const v5 = (...h) => [[], [], [], [], h];
const hM = ['Establecimiento', 'Sitio', 'Fecha', 'Año', 'Mes', 'N.º', 'Corriente', 'Recipientes', 'Tamaño', 'Cantidad', 'Unidad', 'Origen', 'Obs'], hG = ['Establecimiento', 'Sitio', 'Área', 'Fecha', 'Año', 'Mes', 'N.º', 'Corriente', 'Recipientes', 'Cantidad', 'Unidad', 'Origen', 'Tamaño', 'Obs'];
let mal = 0; const ver = (n, ok, d) => { if (!ok) mal++; console.log((ok ? '✓ ' : '✗ ') + n + (ok || d == null ? '' : ' → ' + JSON.stringify(d))); };
function nuevo() {
  const C = crear(raiz, archivos, {
    [G]: { MANIFIESTOS: v5(...hG), CERTIFICADOS: v5('Est', 'Empresa', 'Año', 'Mes', 'N.º', 'Fecha', 'Origen', 'Foto'), LIBROS: [['Código']], ERRORES_SISTEMA: [] }, [CL]: { Claves: [['', 'Código', 'Clave'], ['', 'HMH', 'uno'], ['', 'MAESTRA', 'prueba']] },
    [HMH]: { MANIFIESTOS: v5(...hM), CERTIFICADOS: v5('Empresa', 'Año', 'Mes', 'N.º', 'Fecha', 'Retiros', 'Origen', 'Foto'), SITIOS: v5('Sitio', 'Oficial', 'SISA') }, [BC]: {}
  }, { despues: `pBC_ = () => SpreadsheetApp.openById('BASE'); pcBump_ = () => {}; miArchivo_ = (c, t, s, a) => a && a.base64 ? 'https://drive/x' : ''; guardarFoto_ = () => 'https://drive/f'; pHistorial_ = () => {}; escaneoDe_ = () => '';
    listaActivos_ = () => [{ id: 'HMH' }]; globalThis.T = { pisos: typeof incPlantas_ === 'function' && INC.PLANTAS_SITIO ? incPlantas_ : null, MI_H, MI_INSP, autocontrol: () => typeof autocontrolDiario === 'function' ? autocontrolDiario() : [], pedir: (accion, datos) => JSON.parse(doPost0_({ postData: { contents: JSON.stringify({ accion, est: 'HMH', clave: 'prueba', datos }) } }).t) };` });
  const b = C.libro(BC); Object.keys(C.T.MI_H).forEach(k => { const h = b.insertSheet(k); C.T.MI_H[k].forEach((x, j) => h.set(5, j + 1, x)); });
  const r = b.getSheetByName('RESERVORIOS'), fila = { CODIGO_TANQUE: 'HMH-T01', ESTABLECIMIENTO: 'HMH', SITIO: 'HMH', UBICACION: 'Techo', ESTADO: 'Activo', FRECUENCIA_LIMPIEZA_MESES: 12 }; C.T.MI_H.RESERVORIOS.forEach((x, j) => r.set(6, j + 1, fila[x] || ''));
  C.filas = (id, h) => Math.max(0, C.libro(id).getSheetByName(h).getLastRow() - 5); return C;
}
const man = (id, nro, mas) => Object.assign({ idLocal: id, sitio: 'HMH', nro, fecha: '2026-12-29', foto: 'data:image/jpeg;base64,AA', persona: { nombre: 'Prueba' }, res: [{ corriente: 'Y1', cant: 1, tam: 60, vol: 60, uni: 'dm³' }, { corriente: 'Y3', cant: 1, tam: 60, vol: 60, uni: 'dm³' }] }, mas);
const hoy = '2026-12-29', foto = { base64: 'AA', tipo: 'image/jpeg' };
{ const C = nuevo(), a = C.T.pedir('manifiesto', man('m1abcdef1', '100')), b = C.T.pedir('manifiesto', man('m1abcdef1', '100'));
  ver('Manifiesto: entra una vez en los dos libros', a.ok && b.ok && C.filas(HMH, 'MANIFIESTOS') === 2 && C.filas(G, 'MANIFIESTOS') === 2, [a, b, C.filas(HMH, 'MANIFIESTOS'), C.filas(G, 'MANIFIESTOS')]);
  const d = C.T.pedir('manifiesto', man('m1abcdef2', '100')); ver('Manifiesto: el mismo número en otra carga se rechaza', !d.ok && d.error === 'duplicado', d); }
{ const C = nuevo(), g = C.libro(G).getSheetByName('MANIFIESTOS'); g.falla = true; const a = C.T.pedir('manifiesto', man('m2abcdef1', '101')); g.falla = false; const b = C.T.pedir('manifiesto', man('m2abcdef1', '101'));
  ver('Manifiesto: si se corta entre los dos libros, el reintento completa el general', !a.ok && b.ok && C.filas(HMH, 'MANIFIESTOS') === 2 && C.filas(G, 'MANIFIESTOS') === 2, [a.error, b, C.filas(G, 'MANIFIESTOS')]); }
{ const C = nuevo(), g = C.libro(G).getSheetByName('CERTIFICADOS'), x = { idLocal: 'c1abcdef1', ncert: '9', mes: '2026-12', empresa: 'X', persona: {}, res: [] }; g.falla = true; C.T.pedir('certificado', x); g.falla = false; const b = C.T.pedir('certificado', x);
  ver('Certificado: si se corta entre los dos libros, el reintento completa el general', b.ok && C.filas(G, 'CERTIFICADOS') === 1 && C.filas(HMH, 'CERTIFICADOS') === 1, [b, C.filas(G, 'CERTIFICADOS')]); }
const dos = (n, accion, datos, hoja, esperado = 1) => { const C = nuevo(), a = C.T.pedir(accion, datos), b = C.T.pedir(accion, datos); ver(n, a.ok && b.ok && C.filas(BC, hoja) === esperado, [a, b, C.filas(BC, hoja)]); };
dos('Limpieza de tanque: el reenvío no la repite', 'm_limpieza', { idLocal: 'l1', CODIGO_TANQUE: 'HMH-T01', FECHA: hoy, archivo: foto, quien: 'Prueba' }, 'AGUA_LIMPIEZAS');
dos('Aviso de plagas: el reenvío no lo repite', 'm_plaga_aviso', { idLocal: 'p1', SECTOR: 'Cocina', PLAGA: 'Cucaracha', quien: 'Prueba' }, 'PLAGAS_CASOS');
dos('Registro de plagas: el reenvío no lo repite', 'm_plaga_registro', { idLocal: 'p2', TIPO: 'Intervención', CASO: 'NUEVO', SECTOR: 'Cocina', PLAGA: 'Cucaracha', archivo: foto, quien: 'Prueba' }, 'PLAGAS_REGISTROS');
dos('Documento propio: el reenvío no lo repite', 'm_documento', { idLocal: 'd1', TITULO: 'POE de prueba', url: 'https://drive/x', archivo: { base64: 'data:application/pdf;base64,JVBERi0=', tipo: 'application/pdf', nombre: 'x.pdf' }, quien: 'Prueba' }, 'DOCUMENTOS_EST');
{ const C = nuevo(); C.T.pedir('m_plaga_aviso', { idLocal: 'a1', SECTOR: 'Cocina', PLAGA: 'Cucaracha' }); C.T.pedir('m_plaga_aviso', { idLocal: 'a2', SECTOR: 'Cocina', PLAGA: 'Cucaracha' }); ver('Dos avisos distintos entran los dos', C.filas(BC, 'PLAGAS_CASOS') === 2);
  const h = C.libro(BC).getSheetByName('PLAGAS_CASOS'); h.deleteRow(6); C.T.pedir('m_plaga_aviso', { idLocal: 'a3', SECTOR: 'Lavadero', PLAGA: 'Cucaracha' }); const ids = [h.get(6, 1), h.get(7, 1)]; ver('Los códigos no se repiten aunque se borre una fila a mano', ids[0] !== ids[1], ids); }
{ const C = nuevo(), base = { CODIGO_TANQUE: 'HMH-T01', FECHA: hoy, TAPA: 'Sí, en condiciones', quien: 'Prueba' }, r = C.T.pedir('m_inspeccion', Object.assign({ idLocal: 'i1' }, base)); ver('Relevamiento de tanque: con respuestas faltantes avisa y no guarda', !r.ok && C.filas(BC, 'AGUA_INSPECCIONES') === 0, r);
  const c = Object.assign({ idLocal: 'i2' }, base); C.T.MI_INSP.forEach(q => c[q[0]] = q[1]); const s = C.T.pedir('m_inspeccion', c); ver('Relevamiento de tanque: completo se guarda', s.ok && s.resultado === 'Conforme', s); }
{ const C = nuevo(); C.T.pedir('manifiesto', man('m3abcdef1', '200')); const x = man('m3abcdef2', '200', { reemplaza: 'app:m3abcdef1', obs: 'corregido' }); let a, paso = 'ok'; 
  const h = C.libro(HMH).getSheetByName('MANIFIESTOS'), real = h.deleteRow; h.deleteRow = () => { throw new Error('corte simulado'); }; h.deleteRows = h.deleteRow; a = C.T.pedir('manifiesto', x); h.deleteRow = real; delete h.deleteRows; const b = C.T.pedir('manifiesto', x);
  const obs = h.d.slice(5).map(r => String(r[12] || '')); ver('Corregir un manifiesto: si se corta, el reintento saca la versión anterior', b.ok && obs.some(o => /m3abcdef2/.test(o)) && !obs.some(o => /m3abcdef1/.test(o)), [a, b, obs.map(o => o.slice(-14))]); }

{ const C = nuevo(); C.T.pedir('manifiesto', man('m4abcdef1', '201')); const x = man('m4abcdef2', '201', { reemplaza: 'app:m4abcdef1', obs: 'corregido' }), h = C.libro(G).getSheetByName('MANIFIESTOS'), real = h.deleteRow; h.deleteRow = () => { throw new Error('corte simulado'); };
  C.T.pedir('manifiesto', x); h.deleteRow = real; const b = C.T.pedir('manifiesto', x), obs = h.d.slice(5).map(r => String(r[13] || '')); ver('Corregir un manifiesto: si se corta en el libro general, el reintento lo termina', b.ok && obs.length === 2 && obs.every(o => /m4abcdef2/.test(o)), [b, obs.map(o => o.slice(-14))]); }
{ const C = nuevo(); C.T.pedir('manifiesto', man('m5abcdef1', '202')); const b = C.T.pedir('manifiesto', man('m5abcdef2', '202', { reemplaza: 'app:m5abcdef1' })); ver('Corregir un manifiesto: queda solo la versión nueva', b.ok && C.filas(HMH, 'MANIFIESTOS') === 2 && C.filas(G, 'MANIFIESTOS') === 2, [b, C.filas(HMH, 'MANIFIESTOS'), C.filas(G, 'MANIFIESTOS')]); }
if (fs.existsSync(path.join(dir, 'Autocontrol.gs'))) {   // autocontrol diario: ve lo que falta, anota una sola fila en Recordatorios y la cierra sola
  const C = nuevo(), b = C.libro(BC), rec = b.insertSheet('RECORDATORIOS'); ['ID', 'FECHA', 'TIPO', 'TEMA', 'DETALLE', 'PLAZO', 'LINK', 'ESTADO', 'HECHO_EL', 'OBSERVACIONES'].forEach((x, j) => rec.set(5, j + 1, x)); rec.set(6, 1, 'RC-001'); rec.set(6, 4, 'de Belén');
  const correr = () => C.T.autocontrol(); C.T.pedir('manifiesto', man('m6abcdef1', '300')); let r = correr(); ver('Autocontrol: todo en orden no molesta', r.length === 0 && rec.getLastRow() === 6, r);
  const g = C.libro(G).getSheetByName('MANIFIESTOS'), fila = g.d.pop(); r = correr(); ver('Autocontrol: avisa si falta algo en el libro general', r.length === 1 && rec.get(7, 1) === 'RC-AUTO' && rec.get(7, 8) === 'Pendiente', [r, rec.d]);
  correr(); ver('Autocontrol: no repite la fila ni toca las demás', rec.getLastRow() === 7 && rec.get(6, 4) === 'de Belén'); g.d.push(fila); correr(); ver('Autocontrol: se cierra solo cuando se arregla', rec.get(7, 8) === 'Hecho');
}
{ const C = nuevo(), I = C.libro(BC) && C.T.pisos; if (I) {   // pisos reales de cada edificio (Belén, 29/12/2026)
  const p = (cod, SITIO, TIPO_SITIO) => I(cod, { SITIO, TIPO_SITIO }).join('|');
  ver('Pisos: CAPS solo planta baja', p('HZT', 'Amaya', 'CAPS') === 'Planta baja' && p('HSST', 'CAPS Playa Unión', 'CAPS') === 'Planta baja');
  ver('Pisos: HZT Central, Sede ex ADOS y HMH', p('HZT', 'HZT Central', 'Edificio') === 'Subsuelo|Planta baja|1er piso|2do piso' && p('HZT', 'Sede ex ADOS', 'Dispositivo') === 'Planta baja|1er piso|2do piso|3er piso' && p('HMH', 'HMH', 'Edificio') === 'Planta baja|Planta alta|Terraza'); } }
console.log(mal ? mal + ' prueba(s) con falla' : 'Todas las pruebas bien'); process.exit(mal ? 1 : 0);
