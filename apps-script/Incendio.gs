/**
 * SISTEMA HyS · MÓDULO 10 · PROTECCIÓN CONTRA INCENDIOS · Inventario y control de extintores (versión 0, 14/10/2026)
 * Por ahora: red Trelew (HZT y sus sitios, HMH) y HSST con sus CAPS. Carga: Higiene y Seguridad desde el portal (acciones p_inc_…)
 * y, desde «Mi establecimiento», las personas con el módulo «Incendio» en BASE COMÚN › ACCESOS (acciones i_…: Melani, Javier
 * Tramaleo, SOMI y MAREM en el HMH). Belén puede cargar y corregir todo.
 *
 * Libro propio «PROTECCIÓN CONTRA INCENDIOS · Sistema HyS» (propiedad INC_ID), en Drive › SISTEMA HyS › MÓDULO 10 · PROTECCIÓN CONTRA
 * INCENDIOS (propiedad INC_CARPETA). Hojas (todo editable a mano; las filas empiezan en la 6; no se borran filas):
 *   SITIOS_INC   cada lugar con extintores (edificio, CAPS, dispositivo, ambulancias) y quiénes hacen el control mensual
 *   EXTINTORES   una fila por extintor: ubicación, tipo, agente, capacidad, N.º de inventario, vencimiento de la carga y de la prueba
 *                hidráulica, estado y último control con sus 3 fotos
 *   CONTROLES    un control mensual por extintor: 5 verificaciones, resultado y 3 fotos opcionales (panorámica con el entorno,
 *                marbete y N.º de inventario)
 *   LISTAS · AYUDA
 * Fotos: MÓDULO 10 › Establecimientos › establecimiento › Controles › año-mes (controles) y › Altas › año-mes (extintores agregados).
 * Aviso por correo (regla de Belén 14/10/2026): si un control marca algo que dificulta o impide usar un extintor (casillas de problemas,
 * una verificación en «No» o estado Sobrecarga, Recargar o Fuera de servicio), queda un problema abierto en la hoja FALLAS. TODOS van
 * juntos en un solo correo por establecimiento a SITIOS_INC › CORREOS_FALLA (HMH: Ing. Erick Velázquez, SOMI, e Ing. Ezequiel Nieto,
 * Mantenimiento HMH), a las 6 h del día siguiente a que aparecen problemas nuevos y, mientras queden abiertos, cada 3 días (activador diario
 * resumenFallasIncendio). El correo lista nuevos, los que siguen sin resolver (con los días) y los resueltos desde el anterior.
 * Instalación de los avisos: ejecutar una vez prepararAvisosIncendio() (permiso de Gmail, hoja FALLAS y activador). Única excepción a «no enviar correos automáticos».
 * Agregar extintores: HyS (portal), Melani, SOMI y MAREM («Mi establecimiento») y Javier Tramaleo (MIPyV); datos y 3 fotos obligatorios.
 * Corregir nombre y ubicación (lugar, planta, sector, ubicación): también desde la aplicación y MIPyV. Lo que viene de la aplicación o de MIPyV queda
 * «Pendiente» en VERIFICACION y el cambio se anota en CAMBIOS; HyS lo verifica desde el portal. HyS edita y carga todo desde el portal.
 * Avisos: carga o prueba hidráulica vencida, y 30 días antes de cada vencimiento (aparecen en los tableros); sin control en los últimos 3 meses (el control es mensual,
 * pero la alarma recién aparece a los 3 meses, pedido de Belén 14/10/2026).
 * Carga inicial: importarExtintoresIncendio() lee la planilla «Inventario de Extintores» de Belén (INC.FUENTE) y no pisa lo ya cargado.
 * Normativa: Ley 19.587; Dto. 351/79, cap. 18 (protección contra incendios) y Anexo VII; Res. SRT 463/09 (RGRL). Solo envía el aviso de extintores con problemas (ver arriba).
 * Instalación: ejecutar una vez construirModuloIncendio() (la primera vez también importa la planilla; importarExtintoresIncendio() se puede volver a ejecutar sin duplicar).
 *
 * Cambios del 29/10/2026 (revisión de la carga, pedido de Belén):
 *  - Una sola puerta: MIPyV ya no escribe en la planilla. Manda cada alta, corrección y control acá, como acceso de servicio «MIPyV»
 *    (BASE COMÚN › ACCESOS, ROL = Servicio, módulo Incendio, establecimiento HZT). Mismas reglas, mismo turno (bloqueo) y mismos mensajes
 *    que «Mi establecimiento». Cada envío trae su id_origen: si MIPyV reintenta, no se duplica.
 *  - N.º de puesto (el cartel, columna NRO_EXTINTOR): obligatorio en el alta, solo números (1 a 3 cifras) y único en cada edificio (SITIO).
 *    Desde el 05/11/2026 cada edificio numera sus carteles desde 1 (en la red Trelew no había nada numerado); el N.º de inventario sigue único en el establecimiento.
 *    El N.º de inventario (la chapita) no puede ser igual al de puesto (para que no se crucen) ni estar repetido.
 *  - Plantas por establecimiento (INC.PLANTAS_EST): HMH planta baja, planta alta y terraza; HZT subsuelo, planta baja, 1er a 3er piso, Única (CAPS) y Vehículo (ambulancias); HSST y sus CAPS planta baja y planta alta.
 *  - Fechas de vencimiento entre 2000 y 2040.
 *  - Lugares con dependencias (SITIOS_INC › DEPENDENCIAS, separadas por «·»; hoy Sede ex ADOS): el sector se elige de esa lista.
 *  - «Casa de convivencia» pasa a llamarse «Casa Tutelada»; se agrega «UGD - Ex APT». Ejecutar una vez actualizarModuloIncendio29oct().
 *  - Los errores llevan un código (no_existe, puesto, inventario, datos, fecha, lugar) para que la aplicación los explique.
 *
 * Cambios del 24/11/2026 (pedido de Belén): HIDRANTES y PULSADORES DE ALARMA en el mismo inventario (hoja EXTINTORES, columna EQUIPO =
 * Extintor · Hidrante · Pulsador; vacío = Extintor). Por ahora solo en el HMH (INC_EQ.EST). Cada tipo numera su cartel desde 1 en cada edificio
 * (se muestra H-1, P-1) y su ID es HID-HMH-001 / PUL-HMH-001. Agente, kilos, inventario, carga y prueba hidráulica = «No corresponde».
 * Alta: Melani y Macarena («Mi establecimiento») y HyS (portal), con hasta 5 fotos; SOMI hace el control mensual (5 verificaciones propias de
 * cada tipo, «Todo OK» sin fotos; si algo está mal, problemas y al menos una foto). Etiqueta QR propia (IncendioEtiquetas.gs). Versión 0.
 */
// 27/11/2026 (Belén): «detener todos los mails hasta nuevo aviso». Mientras PAUSA_CORREOS sea true no sale ningún correo
// de este proyecto (queda anotado como «pausado»). Para volver a enviar: poner false, guardar e implementar nueva versión.
var PAUSA_CORREOS = true;

const INC = {
  SIS: '16AIJZcmxG9EBM3-D-J4vRtvruHK9DVrA',   // SISTEMA HyS
  CARPETA: 'MÓDULO 10 · PROTECCIÓN CONTRA INCENDIOS',
  P_LIBRO: 'INC_ID', P_CARPETA: 'INC_CARPETA',
  // Vencimiento de la prueba hidráulica que toma un extintor NUEVO cuando no se carga (24/11/2026, pedido de Belén: en el HMH todos vencen en 2030).
  // Si el alta trae la fecha del marbete, queda esa. Para cambiarla o sumar otro establecimiento, editar acá (formato aaaa-mm-dd).
  PH_POR_DEFECTO: { HMH: '2030-01-01' },
  FUENTE: '1AD5M0mA3JrugyLwBkJj52127BGhKBDcIcO3NTK5EAaU',   // «Inventario de Extintores» (Belén, carga inicial)
  H_SIT: ['ESTABLECIMIENTO', 'SITIO', 'TIPO_SITIO', 'RESPONSABLES_CONTROL', 'ACTIVO', 'OBSERVACIONES', 'ACTUALIZADO', 'CORREOS_FALLA'],   // CORREOS_FALLA: a quién avisar por correo si un extintor queda con problemas
  H_EXT: ['ID', 'ESTABLECIMIENTO', 'SITIO', 'NRO_EXTINTOR', 'NRO_CHAPA', 'PLANTA', 'SECTOR', 'UBICACION', 'TIPO', 'AGENTE', 'CAPACIDAD_KG', 'NRO_INVENTARIO',
    'VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE', 'ESTADO', 'ULTIMO_CONTROL', 'RESULTADO_CONTROL', 'FOTO_PANORAMICA', 'FOTO_MARBETE', 'FOTO_INVENTARIO', 'OBSERVACIONES', 'ACTUALIZADO',
    'VERIFICACION', 'CAMBIOS', 'POTENCIAL', 'EQUIPO'],   // EQUIPO (24/11/2026): Extintor · Hidrante · Pulsador (vacío = Extintor) · VERIFICACION: «Pendiente» si lo agregó o cambió alguien desde la aplicación o MIPyV; «Verificado …» cuando HyS lo revisa
  H_CON: ['ID', 'FECHA', 'ESTABLECIMIENTO', 'SITIO', 'ID_EXTINTOR', 'EN_LUGAR', 'ACCESO_LIBRE', 'MANOMETRO', 'PRECINTO', 'SENALIZACION', 'RESULTADO',
    'FOTO_PANORAMICA', 'FOTO_MARBETE', 'FOTO_INVENTARIO', 'OBSERVACIONES', 'QUIEN', 'CARGADO', 'ESTADO', 'PROBLEMAS', 'AVISO_CORREO', 'VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE'],   // vencimientos que se leyeron en el control (marbete)
  CHEQUEOS: [['EN_LUGAR', 'En su lugar y a la vista'], ['ACCESO_LIBRE', 'Acceso libre (sin obstáculos)'], ['MANOMETRO', 'Manómetro en verde (o peso correcto si es CO2)'],
    ['PRECINTO', 'Precinto y seguro colocados'], ['SENALIZACION', 'Señalización completa']],
  FOTOS: [['FOTO_PANORAMICA', 'Panorámica', 'El extintor y su entorno: que se vea dónde está, la señal y el acceso.'],
    ['FOTO_MARBETE', 'Marbete', 'La tarjeta del extintor con la fecha de carga, legible.'],
    ['FOTO_INVENTARIO', 'N.º de inventario', 'La chapa o etiqueta con el número de inventario, legible.']],
  // Problemas que dificultan o impiden el uso del extintor (casillas del control). Si el lugar tiene CORREOS_FALLA, se avisa por correo.
  PROBLEMAS: ['No está (desapareció o lo sacaron)', 'Se usó (descargado total o parcialmente)', 'Poca presión (aguja en la zona roja de la izquierda)', 'Demasiada presión (aguja en la zona roja de la derecha)',
    'Precinto o seguro roto o faltante', 'Manguera, boquilla, válvula o manija dañada', 'Golpeado, oxidado o con pérdida', 'Tapado u obstruido (no se puede agarrar)',
    'Sin cartel o señalización', 'Sin tarjeta (marbete) o ilegible', 'Carga vencida', 'Otro (contalo en observaciones)'],
  REMITENTE: 'belenpellegrini.hys@gmail.com', DIAS_RECORDATORIO: 3, HORA_RESUMEN: 6,   // un solo correo por día con todos los extintores (6 h, pedido de Belén 14/10/2026)
  H_FAL: ['ID', 'FECHA', 'ESTABLECIMIENTO', 'SITIO', 'ID_EXTINTOR', 'PROBLEMAS', 'DETECTO', 'ID_CONTROL', 'ESTADO', 'ULTIMO_AVISO', 'AVISOS', 'RESUELTO', 'RESUELTO_POR', 'RESOLUCION', 'HISTORIAL', 'CIERRE_AVISADO'],
  TIPOS: ['ABC', 'BC', 'K', 'D', 'Otro'],
  AGENTES: ['PQS', 'CO2', 'HCFC 123', 'HCFC-236fa', 'Agua', 'AFFF (espuma)', 'Acetato de potasio', 's/d'],
  ESTADOS: ['Operativo', 'Sobrecarga', 'Recargar', 'Fuera de servicio', 'Baja', 's/d (revisar)'],
  PLANTAS: ['Subsuelo', 'Planta baja', 'Planta alta', '1er piso', '2do piso', '3er piso', 'Terraza', 'Única', 'Vehículo'],   // todas las plantas posibles (lista de la columna PLANTA)
  // Plantas de cada establecimiento (Belén, 29/10/2026): HMH planta baja, planta alta y terraza; red HZT hasta 3 plantas más subsuelo (HZT, sede ex ADOS),
  // Única en los CAPS de una planta y Vehículo en ambulancias. Un establecimiento que no está acá usa PLANTAS_OTROS.
  PLANTAS_EST: { HMH: ['Planta baja', 'Planta alta', 'Terraza'], HZT: ['Subsuelo', 'Planta baja', '1er piso', '2do piso', '3er piso', 'Única', 'Vehículo'], HSST: ['Planta baja', 'Planta alta'] },   // HSST y sus CAPS: planta baja y alta (Belén, 29/10/2026)
  // Pisos reales de cada edificio (Belén, 29/12/2026). Los CAPS tienen una sola planta: no se pregunta. Un lugar que no está acá ni es CAPS usa PLANTAS_EST.
  PLANTAS_SITIO: { 'hzt|hzt central': ['Subsuelo', 'Planta baja', '1er piso', '2do piso'], 'hzt|sede ex ados': ['Planta baja', '1er piso', '2do piso', '3er piso', 'Terraza'], 'hzt|ambulancias': ['Vehículo'] },
  PLANTAS_OTROS: ['Subsuelo', 'Planta baja', 'Planta alta', '1er piso', '2do piso', '3er piso', 'Terraza', 'Única', 'Vehículo'],
  FECHA_MIN: '2000-01-01', FECHA_MAX: '2040-12-31',   // rango aceptado para los vencimientos (evita años mal tipeados, como 0027; desde 2000 el 28/12/2026: hay extintores vencidos hace años, CAPS Don Bosco 2019)
  SERVICIO_MIPYV: 'MIPyV',   // nombre del acceso de servicio de MIPyV en BASE COMÚN › ACCESOS
  CONTROL_DIA: 5, CONTROL_PRIMER_VTO: '2027-01-05',   // control mensual: vence el día 5 de cada mes; arranque: todos al día hasta el 05/01/2027 (Belén, 26/11/2026)
  MESES_ALARMA: 3, DIAS_POR_VENCER: 30, INICIO: '2026-10-14',   // los extintores nunca controlados avisan recién a los 3 meses de empezar el módulo
  RESP_TRELEW: 'Belén Pellegrini · Melani · Javier Tramaleo',
  RESP_HMH: 'Belén Pellegrini · Melani · SOMI · MAREM',
  CORREOS_HMH: ''   // los correos de SOMI y Mantenimiento HMH se cargan solo en la hoja SITIOS › CORREOS_FALLA (no en el código, que es público) · 29/10/2026
};

// ------------------------------------------------------------------ HIDRANTES Y PULSADORES DE ALARMA (24/11/2026, pedido de Belén · versión 0)
// Van en la hoja EXTINTORES con la columna EQUIPO. Las 5 verificaciones del control usan las mismas columnas de CONTROLES, con su propio texto.
// Normativa: Dto. 351/79, cap. 18 (art. 160 y ss.) y Anexo VII (instalaciones fijas contra incendio y sistemas de alarma).
const INC_EQ = {
  LISTA: ['Extintor', 'Hidrante', 'Pulsador'],
  EST: { HMH: ['Extintor', 'Hidrante', 'Pulsador'] },   // dónde se cargan hidrantes y pulsadores (por ahora solo el HMH, Belén 24/11/2026)
  NC: 'No corresponde',
  RESP: ['Sí', 'No', 'No sé'],
  FOTO: [['FOTO_PANORAMICA', 'Fotos del equipo', 'El equipo y su entorno: que se vea dónde está, el cartel y el acceso. Hasta 5 fotos.']],
  Hidrante: { pref: 'HID', letra: 'H', nombre: 'Hidrante', plural: 'hidrantes', etiqueta: 'HIDRANTE',
    tipos: ['Interno (con gabinete)', 'Externo'],
    equipamiento: [['EQ_GABINETE', 'Gabinete completo y en condiciones'], ['EQ_MANGUERA', 'Manguera'], ['EQ_LANZA', 'Lanza (boquilla)'], ['EQ_LLAVE', 'Llave de ajuste']],
    chequeos: [['EN_LUGAR', 'Gabinete en su lugar y completo (manguera, lanza y llave)'], ['ACCESO_LIBRE', 'Acceso libre (sin obstáculos)'], ['MANOMETRO', 'Manguera sin daños, enrollada y conectada'],
      ['PRECINTO', 'Puerta o vidrio del gabinete en condiciones y válvula operable'], ['SENALIZACION', 'Señalización completa']],
    problemas: ['Falta la manguera, la lanza o la llave', 'Manguera dañada, con pérdida o desenrollada', 'Válvula dura, rota o con pérdida', 'Gabinete roto, sin vidrio o sin puerta',
      'Tapado u obstruido (no se puede usar)', 'Sin cartel o señalización', 'Otro (contalo en observaciones)'] },
  Pulsador: { pref: 'PUL', letra: 'P', nombre: 'Pulsador de alarma', plural: 'pulsadores de alarma', etiqueta: 'PULSADOR DE ALARMA',
    tipos: ['Pulsador manual de alarma'],
    equipamiento: [['EQ_TAPA', 'Tiene tapa o vidrio protector'], ['EQ_CENTRAL', 'Conectado a la central de alarma']],
    chequeos: [['EN_LUGAR', 'En su lugar y a la vista'], ['ACCESO_LIBRE', 'Acceso libre (sin obstáculos)'], ['MANOMETRO', 'Sin golpes ni daños'],
      ['PRECINTO', 'Tapa o vidrio protector en su lugar'], ['SENALIZACION', 'Señalización completa']],
    problemas: ['Roto o golpeado', 'Falta la tapa o el vidrio protector', 'Quedó accionado (activado)', 'Tapado u obstruido (no se llega)', 'Sin cartel o señalización', 'Otro (contalo en observaciones)'] }
};
// Qué equipo es una fila: columna EQUIPO o, si está vacía, el prefijo del ID (HID-, PUL-); lo demás es Extintor
function incEq_(e) {
  const v = sinTildes_(e && e.EQUIPO || ''), id = String(e && e.ID || '');
  if (/^hid/.test(v) || /^HID-/i.test(id)) return 'Hidrante';
  if (/^pul/.test(v) || /^PUL-/i.test(id)) return 'Pulsador';
  return 'Extintor';
}
const incEquiposEst_ = cod => INC_EQ.EST[limpio_(cod)] || ['Extintor'];
const incEqNro_ = e => { const q = incEq_(e), n = limpio_(e.NRO_EXTINTOR); return q === 'Extintor' ? n : (n ? INC_EQ[q].letra + '-' + n : ''); };   // H-1, P-1
const incEqNombre_ = e => { const q = incEq_(e); return q === 'Extintor' ? 'extintor' : INC_EQ[q].nombre.toLowerCase(); };
// Listas de cada equipo para las pantallas (Mi establecimiento y portal)
function incEqListas_(cod) {
  const o = { disponibles: incEquiposEst_(cod), nc: INC_EQ.NC, respuestas: INC_EQ.RESP, fotos: INC_EQ.FOTO };
  ['Hidrante', 'Pulsador'].forEach(q => { const C = INC_EQ[q]; o[q] = { letra: C.letra, nombre: C.nombre, plural: C.plural, tipos: C.tipos, equipamiento: C.equipamiento, chequeos: C.chequeos, problemas: C.problemas }; });
  return o;
}
// Encabezado EQUIPO en EXTINTORES (columna Z, después de POTENCIAL), con su lista. Se ejecuta solo la primera vez que se agrega un hidrante o
// un pulsador; también se puede ejecutar a mano desde el editor: actualizarIncendioEquipos24nov(). Las filas sin dato quedan como Extintor.
function actualizarIncendioEquipos24nov() { soloInterno_(arguments); return actualizarIncendioEquipos24nov_.apply(null, arguments); }
function actualizarIncendioEquipos24nov_() {
  const sh = pInc_().getSheetByName('EXTINTORES'), n = INC.H_EXT.length; if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
  const H = sh.getRange(5, 1, 1, n).getValues()[0];
  INC.H_EXT.forEach((h, i) => { if (!limpio_(H[i])) sh.getRange(5, i + 1).setValue(h).setFontWeight('bold'); });
  lista_(sh, INC.H_EXT.indexOf('EQUIPO'), 2000, INC_EQ.LISTA);
  try { const a = pInc_().getSheetByName('AYUDA'); if (a && !a.createTextFinder('Hidrantes y pulsadores (HMH').findNext()) a.appendRow(INC_AYUDA.find(r => /^Hidrantes y pulsadores/.test(r[0]))); } catch (e) {}
  CacheService.getScriptCache().remove('inc_tablero');
  return { ok: true, mensaje: 'Columna EQUIPO lista en EXTINTORES.' };
}
function incEqColumna_() { try { const sh = pInc_().getSheetByName('EXTINTORES'); if (limpio_(sh.getRange(5, INC.H_EXT.indexOf('EQUIPO') + 1).getValue()) !== 'EQUIPO') actualizarIncendioEquipos24nov_(); } catch (e) {} }
const INC_REQ_EQ = [['SITIO', 'el lugar'], ['NRO_EXTINTOR', 'el N.º (el del cartel)'], ['PLANTA', 'la planta'], ['SECTOR', 'el sector o servicio'], ['UBICACION', 'dónde está exactamente'], ['TIPO', 'el tipo']];

// ------------------------------------------------------------------ INSTALACIÓN (se puede volver a ejecutar sin pisar nada)
function construirModuloIncendio() { soloInterno_(arguments);
  const p = PropertiesService.getScriptProperties();
  const dir = carpeta_(DriveApp.getFolderById(INC.SIS), INC.CARPETA); p.setProperty(INC.P_CARPETA, dir.getId());
  carpeta_(dir, 'Establecimientos'); carpeta_(dir, 'Respaldo');
  let ss = null, id = p.getProperty(INC.P_LIBRO);
  if (id) { try { const f = DriveApp.getFileById(id); if (!f.isTrashed()) ss = SpreadsheetApp.openById(id); } catch (e) {} }
  if (!ss) { ss = SpreadsheetApp.create('PROTECCIÓN CONTRA INCENDIOS · Sistema HyS'); ss.setSpreadsheetTimeZone(TZ); ss.setSpreadsheetLocale('es_AR'); p.setProperty(INC.P_LIBRO, ss.getId()); DriveApp.getFileById(ss.getId()).moveTo(dir); }
  const hoja = (nombre, fn) => { if (ss.getSheetByName(nombre)) return; const sh = ss.insertSheet(nombre); fn(sh); };
  hoja('SITIOS_INC', sh => {
    encabezar_(sh, 'Lugares con extintores y responsables del control', 'Un renglón por lugar (edificio, CAPS, dispositivo, ambulancias). RESPONSABLES_CONTROL: quiénes hacen el control mensual. ACTIVO = No deja de mostrarlo (no borrar filas).', INC.H_SIT,
      ['Código del establecimiento (BASE COMÚN › ESTABLECIMIENTOS).', 'Nombre del lugar (como en BASE COMÚN › SITIOS).', 'Edificio · CAPS · Dispositivo · Ambulancias', 'Separados por «·».', 'Sí · No', '', 'Lo pone el sistema.']);
    lista_(sh, 2, 300, ['Edificio', 'CAPS', 'Dispositivo', 'Ambulancias']); lista_(sh, 4, 300, ['Sí', 'No']); sh.setColumnWidth(2, 200); sh.setColumnWidth(4, 300);
    incSembrarSitios_(sh);
  });
  hoja('EXTINTORES', sh => {
    encabezar_(sh, 'Inventario de extintores', 'Una fila por extintor. Fechas dd/mm/aaaa. VTO_CARGA: vencimiento de la carga (marbete). PRUEBA_HIDRAULICA_VENCE: si no se sabe, s/d (revisar). Para sacar uno: ESTADO = Baja (no borrar la fila). Las columnas del último control las completa el sistema.', INC.H_EXT,
      ['Lo pone el sistema.', 'Código del establecimiento.', 'Como en SITIOS_INC.', 'N.º de puesto (el cartel): solo números, único en cada edificio (sitio).', 'Número de chapa.', 'Subsuelo · Planta baja · 1er, 2do o 3er piso · Única · Vehículo', 'Servicio o sector.', 'Detalle de la ubicación.', 'ABC · BC · K…', 'PQS · CO2 · HCFC…', 'Kilos.', 'Número de inventario patrimonial.', 'dd/mm/aaaa', 'dd/mm/aaaa o s/d (revisar)', 'Operativo · Sobrecarga · Recargar · Fuera de servicio · Baja', 'Lo pone el sistema.', 'Lo pone el sistema.', 'Enlace a la foto.', 'Enlace a la foto.', 'Enlace a la foto.', '', 'Lo pone el sistema.'],
      [0, 15, 16, 17, 18, 19, 21]);
    lista_(sh, 5, 2000, INC.PLANTAS); lista_(sh, 8, 2000, INC.TIPOS); lista_(sh, 9, 2000, INC.AGENTES); lista_(sh, 14, 2000, INC.ESTADOS);
    sh.getRange(6, 13, 2000, 2).setNumberFormat('dd/mm/yyyy'); sh.getRange(6, 16, 2000, 1).setNumberFormat('dd/mm/yyyy'); sh.getRange(6, 12, 2000, 1).setNumberFormat('@');
    sh.setFrozenColumns(3); sh.setColumnWidth(8, 260); sh.setColumnWidth(21, 280);
  });
  hoja('CONTROLES', sh => {
    encabezar_(sh, 'Controles mensuales de extintores', 'Un control por extintor y por fecha, con 5 verificaciones (Sí · No) y 3 fotos opcionales: panorámica con el entorno, marbete y N.º de inventario. RESULTADO = Conforme si las 5 dan Sí. Para anular: ESTADO = Anulado (no borrar).', INC.H_CON);
    [5, 6, 7, 8, 9].forEach(c => lista_(sh, c, 5000, ['Sí', 'No'])); lista_(sh, 10, 5000, ['Conforme', 'Con observaciones']); lista_(sh, 17, 5000, ['Vigente', 'Anulado']);
    sh.getRange(6, 2, 5000, 1).setNumberFormat('dd/mm/yyyy'); sh.getRange(6, 17, 5000, 1).setNumberFormat('dd/mm/yyyy');
  });
  hoja('AYUDA', sh => { sh.getRange(1, 1, INC_AYUDA.length, 2).setValues(INC_AYUDA); sh.getRange(1, 1).setFontSize(16).setFontWeight('bold').setFontColor('#0D313F');
    sh.getRange(2, 1, INC_AYUDA.length - 1, 1).setFontWeight('bold').setFontColor('#0D313F'); sh.setColumnWidth(1, 220); sh.setColumnWidth(2, 760); sh.getRange(1, 2, INC_AYUDA.length, 1).setWrap(true); });
  const s1 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1'); if (s1 && ss.getSheets().length > 1) ss.deleteSheet(s1);
  try { ss.getSheets().forEach(sh => sh.getDataRange().setFontFamily('Plus Jakarta Sans')); } catch (e) {}
  if (ss.getSheetByName('EXTINTORES').getLastRow() < 6) { try { importarExtintoresIncendio_(); } catch (e) { Logger.log('No se pudo importar: ' + e.message); } }   // la primera vez trae la planilla de Belén
  Logger.log('Módulo 10 listo: ' + ss.getUrl() + ' · carpeta ' + dir.getUrl());
  return { ok: true, libro: ss.getUrl(), carpeta: dir.getUrl() };
}
// ------------------------------------------------------------------ ACTUALIZACIÓN DEL 29/10/2026 (ejecutar UNA vez desde el editor; se puede repetir sin duplicar)
// 1) SITIOS_INC: columna DEPENDENCIAS (Sede ex ADOS), «Casa de convivencia» → «Casa Tutelada» (también en EXTINTORES, CONTROLES y FALLAS) y lugar «UGD - Ex APT».
// 2) EXTINTORES: lista nueva de plantas (los valores viejos, como «Baja» o «Alta» del HMH, quedan y se marcan para revisar).
// 3) AYUDA: texto nuevo.
// 4) BASE COMÚN › ACCESOS: acceso de servicio «MIPyV» (módulo Incendio, HZT) con su clave. La clave aparece en el registro de ejecución:
//    copiarla en el proyecto de Apps Script de MIPyV › Configuración del proyecto › Propiedades del script › PORTAL_CLAVE.
const INC_DEP_EXADOS = ['Adolescencia', 'Vacunatorio', 'PROSATE', 'Consultorios Externos', 'Internación de Salud Mental', 'Áreas comunes'];
function actualizarModuloIncendio29oct() { soloInterno_(arguments);
  const ss = pInc_(), hechos = [];
  // 1) SITIOS_INC
  const shS = ss.getSheetByName('SITIOS_INC'), HS = shS.getRange(5, 1, 1, shS.getLastColumn()).getValues()[0].map(h => limpio_(h));
  let jDep = HS.indexOf('DEPENDENCIAS'); if (jDep < 0) { jDep = HS.length; shS.getRange(5, jDep + 1).setValue('DEPENDENCIAS').setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#0D313F'); hechos.push('Columna DEPENDENCIAS agregada en SITIOS_INC.'); }
  const S = pTabla_(shS, Math.max(HS.length, jDep + 1));
  S.forEach(r => {
    if (limpio_(r.v[0]) === 'HZT' && sinTildes_(r.v[1]) === sinTildes_('Sede ex ADOS')) {
      if (!limpio_(r.v[jDep])) { shS.getRange(r.fila, jDep + 1).setValue(INC_DEP_EXADOS.join(' · ')); hechos.push('Dependencias de Sede ex ADOS cargadas.'); }
      shS.getRange(r.fila, 6).setValue('Un solo edificio: el sector de cada extintor es una de las DEPENDENCIAS.');
    }
  });
  const renombrar = (hoja, col) => { const sh = ss.getSheetByName(hoja); if (!sh || sh.getLastRow() < 6) return 0; let n = 0;
    const R = sh.getRange(6, col, sh.getLastRow() - 5, 1), v = R.getValues(); v.forEach(r => { if (sinTildes_(r[0]) === sinTildes_('Casa de convivencia')) { r[0] = 'Casa Tutelada'; n++; } }); if (n) R.setValues(v); return n; };
  const nCasa = renombrar('SITIOS_INC', 2) + renombrar('EXTINTORES', 3) + renombrar('CONTROLES', 4) + renombrar('FALLAS', 4);
  if (nCasa) hechos.push('«Casa de convivencia» → «Casa Tutelada» en ' + nCasa + ' fila(s).');
  if (!pTabla_(shS, 2).some(r => limpio_(r.v[0]) === 'HZT' && sinTildes_(r.v[1]) === sinTildes_('UGD - Ex APT'))) {
    const f = ['HZT', 'UGD - Ex APT', 'Dispositivo', INC.RESP_TRELEW, 'Sí', '', new Date()]; while (f.length < HS.length) f.push('');
    shS.getRange(Math.max(shS.getLastRow(), 5) + 1, 1, 1, f.length).setValues([f]); hechos.push('Lugar «UGD - Ex APT» agregado.');
  }
  // 2) EXTINTORES › PLANTA
  lista_(ss.getSheetByName('EXTINTORES'), 5, 2000, INC.PLANTAS); hechos.push('Lista de plantas actualizada: ' + INC.PLANTAS.join(', ') + '.');
  // 3) AYUDA
  const shA = ss.getSheetByName('AYUDA'); if (shA) { shA.clear(); shA.getRange(1, 1, INC_AYUDA.length, 2).setValues(INC_AYUDA); shA.getRange(1, 1).setFontSize(16).setFontWeight('bold').setFontColor('#0D313F');
    shA.getRange(2, 1, INC_AYUDA.length - 1, 1).setFontWeight('bold').setFontColor('#0D313F'); shA.getRange(1, 2, INC_AYUDA.length, 1).setWrap(true); hechos.push('Hoja AYUDA actualizada.'); }
  // 4) Acceso de servicio «MIPyV»
  const shAc = pBC_().getSheetByName('ACCESOS'), HA = shAc.getRange(5, 1, 1, shAc.getLastColumn()).getValues()[0].map(h => limpio_(h)), jN = HA.indexOf('APELLIDO_Y_NOMBRE'), jC = HA.indexOf('CLAVE');
  const ya = pTabla_(shAc, HA.length).find(r => sinTildes_(r.v[jN]) === sinTildes_(INC.SERVICIO_MIPYV));
  if (ya) hechos.push('El acceso de servicio «MIPyV» ya existía (fila ' + ya.fila + '): no se tocó su clave.');
  else {
    const o = { APELLIDO_Y_NOMBRE: INC.SERVICIO_MIPYV, ROL: 'Servicio', ESTABLECIMIENTOS: 'HZT', MODULOS: 'Incendio', ESTADO: 'Activo', OBSERVACIONES: 'Puente de la aplicación MIPyV al módulo de incendio (29/10/2026). Solo controles y extintores de la red Trelew sin HMH.' };
    const fila = Math.max(shAc.getLastRow(), 5) + 1; shAc.getRange(fila, 1, 1, HA.length).setValues([HA.map(h => o[h] == null ? '' : o[h])]);
    const letras = 'abcdefghjkmnpqrstuvwxyz', clave = Array.from({ length: 4 }, () => letras[Math.floor(Math.random() * letras.length)]).join('') + '-' + String(100000 + Math.floor(Math.random() * 900000));
    accClaveGuardar_(shAc, fila, jC, '', INC.SERVICIO_MIPYV, clave); CacheService.getScriptCache().remove('accesos');
    hechos.push('Acceso de servicio «MIPyV» creado en ACCESOS (fila ' + fila + '). CLAVE PARA MIPyV › PORTAL_CLAVE: ' + clave);
  }
  CacheService.getScriptCache().remove('inc_tablero');
  hechos.forEach(h => Logger.log(h));
  return hechos;
}
const INC_AYUDA = [
  ['Ayuda · Módulo 10 · Protección contra incendios', ''],
  ['Qué es', 'El inventario de extintores de la red y su control mensual. Versión 0: red Trelew (HZT y sus sitios, HMH) y HSST con sus CAPS.'],
  ['Desde dónde se carga', 'Portal HyS › 7 · Protección contra incendios (Higiene y Seguridad: todo). Aplicación «Mi establecimiento» › Incendio (las personas con el módulo Incendio en BASE COMÚN › ACCESOS). Aplicación MIPyV (Javier Tramaleo, red Trelew sin HMH): pasa por las mismas reglas que «Mi establecimiento». También se puede cargar y corregir acá, en cada hoja.'],
  ['Números de cada extintor', 'ID: lo pone el sistema (EXT-HZT-001). N.º de puesto (columna NRO_EXTINTOR): el número del cartel donde va colgado; solo números, obligatorio y único en cada edificio (cada edificio numera desde 1). N.º de inventario: el de la chapita patrimonial; no puede repetirse ni ser igual al de puesto. Si no tiene chapita: s/d.'],
  ['Plantas', 'HMH: Planta baja, Planta alta y Terraza. HZT Central: Subsuelo, Planta baja, 1er piso y 2do piso. Sede ex ADOS: Planta baja, 1er, 2do y 3er piso y Terraza (la azotea). CAPS: Única (una sola planta, no se pregunta). HSST: Planta baja y Planta alta. Se cambian en Incendio.gs › INC.PLANTAS_SITIO y PLANTAS_EST.'],
  ['SITIOS_INC', 'Cada lugar con extintores y quiénes hacen el control: HMH (Belén, Melani, SOMI y MAREM); HZT, Sede ex ADOS, CAPS, dispositivos (Casa Tutelada, UGD - Ex APT…) y ambulancias de la red Trelew (Belén, Melani y Javier Tramaleo); HSST y sus CAPS (a definir). DEPENDENCIAS: si un edificio tiene varias (Sede ex ADOS: Adolescencia, Vacunatorio, PROSATE, Consultorios Externos, Internación de Salud Mental y Áreas comunes), van separadas por «·» y el sector de cada extintor se elige de esa lista. Se pueden agregar o cambiar acá.'],
  ['EXTINTORES', 'Una fila por extintor. La carga inicial salió de la planilla «Inventario de Extintores»; lo que había que revisar quedó escrito en OBSERVACIONES (números de inventario incompletos o repetidos, fechas corregidas, datos faltantes).'],
  ['CONTROLES', 'Control mensual de cada extintor: en su lugar, acceso libre, manómetro, precinto y señalización y 3 fotos opcionales (panorámica con el entorno, marbete y N.º de inventario). Cada control actualiza el último control del extintor.'],
  ['Avisos', 'Carga vencida o que vence en 30 días; prueba hidráulica vencida; sin control en los últimos 3 meses (el control es mensual, pero la alarma aparece recién a los 3 meses). Se ven en el portal (10 · Incendio y «Requiere atención»).'],
  ['Notas por extintores vencidos', 'Portal › 7 · Incendio: el cuadro «📄 Notas por extintores vencidos» (en el tablero y en cada lugar) lista cada CAPS, hospital, dispositivo, ambulancias y, en Sede ex ADOS, cada dependencia con extintores con la carga o la prueba hidráulica vencida. Dos botones: «Nota: recarga» y «Recarga + adquisición» (pide además la compra de extintores nuevos por agente, clase y kg, hasta 3 tipos; por cada extintor nuevo, su chapa baliza y su soporte; y chapas baliza de reposición). Todas piden los equipos de reserva mientras dura la recarga (IRAM 3517-2, 3.4.3). La nota va a la Dirección Asociada Administrativa con el modelo de notas internas (sin S/D, sin plazo y sin bloque de firma, como la corrigió Belén el 07/11/2026), el texto de fundamento (Ley 19.587 y Dto. 351/79, Cap. 18), la tabla (N.º, inventario, tipo, agente, peso y vencimiento) y, en Antecedentes, el relevamiento y los N.º de las notas internas anteriores sobre extintores (se agregan solas; también se pueden escribir). Queda como borrador sin número (s/n) en DOCUMENTOS › REGISTRO, con los ID de los extintores en Observaciones. Sin GitHub: menú Sistema HyS › Incendio › Notas de extintores vencidos.'],
  ['Etiquetas QR', 'Portal › 7 · Incendio › tablero › «🏷️ Etiquetas QR para imprimir» (o menú Sistema HyS › Incendio › Etiquetas QR para imprimir). Dos por extintor de 5 × 5 cm (cilindro y chapa baliza), 10 por hoja A4. HMH y CAPS de Trelew. Hoja ETIQUETAS_QR: lo que se imprimió; si cambia un dato impreso, la etiqueta queda pendiente (si cambia solo el texto de la ubicación, «Texto viejo»). El QR abre el control del extintor en «Mi establecimiento».'],
  ['Revisión de ubicaciones HMH', 'Portal › 7 · Incendio › Revisión de ubicaciones HMH: foto de cada extintor, «Queda acá» o «Mover a…», lista para SOMI y «Ya lo movieron» (actualiza el extintor). Hoja REVISION_UBIC; sin GitHub, ESTADO con la lista y menú Sistema HyS › Incendio › HMH · Aplicar los marcados como «Movido».'],
  ['Hidrantes y pulsadores (HMH, 24/11/2026, versión 0)', 'Van en EXTINTORES con la columna EQUIPO (Extintor · Hidrante · Pulsador; vacío = Extintor). ID HID-HMH-001 / PUL-HMH-001; N.º del cartel en NRO_EXTINTOR (cada tipo numera desde 1 en cada edificio; se muestra H-1, P-1). Agente, kilos, inventario, carga y prueba hidráulica: «No corresponde». Los agregan Melani, Macarena y HyS (hasta 5 fotos, al menos una); SOMI hace el control mensual con sus 5 verificaciones (mismas columnas de CONTROLES). Una etiqueta QR cada uno (?q=HMH-H001, ?q=HMH-P001). Para cargar uno a mano: una fila nueva con EQUIPO, ESTABLECIMIENTO, SITIO, NRO_EXTINTOR, PLANTA, SECTOR, UBICACION y TIPO (el ID lo podés poner siguiendo la serie).'],
  ['Fotos', 'Drive › SISTEMA HyS › MÓDULO 10 · PROTECCIÓN CONTRA INCENDIOS › Establecimientos › establecimiento › Controles › año-mes.'],
  ['Normativa', 'Ley 19.587; Dto. 351/79, capítulo 18 (protección contra incendios) y Anexo VII; Res. SRT 463/09 (RGRL).']
];
function incSembrarSitios_(sh) {
  const filas = [['HMH', 'HMH', 'Edificio', INC.RESP_HMH, 'Sí', '', new Date()]];
  const T = (s, t) => filas.push(['HZT', s, t, INC.RESP_TRELEW, 'Sí', '', new Date()]);
  T('HZT Central', 'Edificio'); T('Sede ex ADOS', 'Dispositivo'); T('Centro de Día', 'Dispositivo');
  ['CIT', 'Casa Tutelada', 'Hilando Caminos', 'Pichi Anai', 'UGD - Ex APT'].forEach(s => T(s, 'Dispositivo')); T('Ambulancias', 'Ambulancias');
  try { pTabla_(pBC_().getSheetByName('SITIOS'), 5).forEach(r => { const c = limpio_(r.v[0]), s = limpio_(r.v[1]), t = limpio_(r.v[4]);
    if (c === 'HZT' && t === 'CAPS') T(s, 'CAPS');
    if (c === 'HSST') filas.push(['HSST', s, t === 'CAPS' ? 'CAPS' : 'Edificio', 's/d (a definir)', 'Sí', '', new Date()]); }); } catch (e) {}
  const obs = { 'Sede ex ADOS': 'Incluye Adolescencia, PROSATE, Consultorios Externos e Internación de Salud Mental.' };
  filas.forEach(f => { if (obs[f[1]]) f[5] = obs[f[1]]; });
  filas.forEach(f => { while (f.length < INC.H_SIT.length) f.push(''); if (f[0] === 'HMH') f[7] = INC.CORREOS_HMH; });
  sh.getRange(6, 1, filas.length, INC.H_SIT.length).setValues(filas);
}

// ------------------------------------------------------------------ CARGA INICIAL desde «Inventario de Extintores»
// Cada pestaña de la planilla de Belén va a un lugar. Las filas vacías (solo número) se saltean. No pisa extintores ya importados
// (busca por establecimiento + N.º de inventario + ubicación).
const INC_PESTANAS = { 'HMH': ['HMH', 'HMH'], 'HZT': ['HZT', 'HZT Central'], 'AMBULANCIAS': ['HZT', 'Ambulancias'], 'EX ADOS': ['HZT', 'Sede ex ADOS'],
  'ADOLECENCIA': ['HZT', 'Sede ex ADOS', 'Adolescencia'], 'ADOLESCENCIA': ['HZT', 'Sede ex ADOS', 'Adolescencia'], 'PICHI ANAI': ['HZT', 'Pichi Anai'],
  'CASA DE CONVIVENCIA': ['HZT', 'Casa Tutelada'], 'CASA TUTELADA': ['HZT', 'Casa Tutelada'], 'CIT': ['HZT', 'CIT'], 'HILANDO CAMINOS': ['HZT', 'Hilando Caminos'], 'CENTRO DE DIA': ['HZT', 'Centro de Día'], 'CAPS': ['HZT', '*'] };
const INC_CAPS = { amaya: 'Amaya', corradi: 'Corradi', constitucion: 'Constitución', 'la loma': 'La Loma', sarmiento: 'Sarmiento', echepare: 'Etchepare', etchepare: 'Etchepare',
  'villa italia': 'Villa Italia', 'planta de gas': 'Planta de Gas', 'don bosco': 'Don Bosco', 'tiro federal': 'Tiro Federal', franzetti: 'San Martín', 'san martin': 'San Martín' };
function incFechaFuente_(v) {   // fecha de la planilla de origen → { iso, nota }
  if (v instanceof Date) return { iso: fISO_(v), nota: '' };
  const s = limpio_(v); if (!s) return { iso: '', nota: '' };
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if (m) return { iso: m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2), nota: '' };
  m = /^(\d{1,2})\/(\d{2})1(20\d\d)$/.exec(s); if (m) return { iso: m[3] + '-' + m[2] + '-' + ('0' + m[1]).slice(-2), nota: 'Vencimiento corregido (en la planilla decía «' + s + '»).' };
  return { iso: '', nota: 'Vencimiento ilegible en la planilla («' + s + '»): revisar.' };
}
const incCap_ = s => { const t = limpio_(s); return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : ''; };
function importarExtintoresIncendio() { soloInterno_(arguments); return importarExtintoresIncendio_.apply(null, arguments); }
function importarExtintoresIncendio_() {
  const ss = pInc_(), sh = ss.getSheetByName('EXTINTORES'), ya = incLeer_('EXTINTORES', INC.H_EXT), src = SpreadsheetApp.openById(INC.FUENTE);
  const cuenta = {}; ya.forEach(e => { const n = Number(String(e.ID).split('-').pop()); cuenta[e.ESTABLECIMIENTO] = Math.max(cuenta[e.ESTABLECIMIENTO] || 0, n || 0); });
  const clave = (cod, inv, ubi) => cod + '|' + limpio_(inv) + '|' + sinTildes_(ubi);
  const existe = {}; ya.forEach(e => existe[clave(e.ESTABLECIMIENTO, e.NRO_INVENTARIO, e.UBICACION)] = true);
  const nuevas = [], log = {};
  src.getSheets().forEach(hs => {
    const dest = INC_PESTANAS[limpio_(hs.getName()).toUpperCase()]; if (!dest) { log[hs.getName()] = 'sin destino'; return; }
    const v = hs.getDataRange().getValues(); let n = 0;
    v.slice(1).forEach(r => {
      const planta = limpio_(r[2]), sector = limpio_(r[3]), ubi = limpio_(r[4]), tipo = limpio_(r[5]), agente = limpio_(r[6]), cap = limpio_(r[7]), inv = limpio_(r[8]);
      if (!planta && !sector && !ubi && !tipo && !inv) return;   // renglones vacíos o solo con el número
      const cod = dest[0]; let sitio = dest[1], sec = sector, ub = ubi;
      if (sitio === '*') { sitio = INC_CAPS[sinTildes_(ubi)] || ubi; sec = 'CAPS'; ub = ''; }
      if (dest[2]) sec = dest[2] + (sector ? ' · ' + sector : '');
      const f = incFechaFuente_(r[9]), notas = [];
      if (f.nota) notas.push(f.nota);
      if (limpio_(r[11])) notas.push(/falta/i.test(r[11]) ? 'N.º de inventario incompleto («' + limpio_(r[11]).toLowerCase() + '»): revisar.' : limpio_(r[11]));
      if (!tipo) notas.push('Faltan datos en la planilla de origen: completar.');
      if (!f.iso && !f.nota) notas.push('Sin vencimiento de carga en la planilla de origen.');
      if (existe[clave(cod, inv, ub)]) return;
      cuenta[cod] = (cuenta[cod] || 0) + 1; n++;
      const estado = /operativ/i.test(r[10]) ? 'Operativo' : /sobrecarg/i.test(r[10]) ? 'Sobrecarga' : /recarg/i.test(r[10]) ? 'Recargar' : limpio_(r[10]) ? incCap_(r[10]) : 's/d (revisar)';
      nuevas.push({ ID: 'EXT-' + cod + '-' + ('00' + cuenta[cod]).slice(-3), ESTABLECIMIENTO: cod, SITIO: sitio, NRO_EXTINTOR: limpio_(r[0]), NRO_CHAPA: limpio_(r[1]), PLANTA: incCap_(planta),
        SECTOR: sec, UBICACION: ub, TIPO: tipo, AGENTE: agente || (tipo ? 's/d' : ''), CAPACIDAD_KG: Number(String(cap).replace(/kg/i, '').replace(',', '.').trim()) || cap, NRO_INVENTARIO: inv,
        VTO_CARGA: f.iso ? new Date(f.iso + 'T12:00:00') : '', PRUEBA_HIDRAULICA_VENCE: 's/d (revisar)', ESTADO: estado, OBSERVACIONES: notas.join(' '), ACTUALIZADO: new Date() });
    });
    log[hs.getName()] = n;
  });
  // Números de inventario repetidos dentro del mismo establecimiento
  const todos = ya.concat(nuevas), porInv = {};
  todos.forEach(e => { if (!e.NRO_INVENTARIO) return; const k = e.ESTABLECIMIENTO + '|' + e.NRO_INVENTARIO; (porInv[k] = porInv[k] || []).push(e); });
  Object.keys(porInv).forEach(k => { const l = porInv[k]; if (l.length < 2) return;
    l.forEach(e => { if (nuevas.indexOf(e) < 0) return; e.OBSERVACIONES = (e.OBSERVACIONES ? e.OBSERVACIONES + ' ' : '') + 'N.º de inventario repetido con ' + l.filter(o => o !== e).map(o => o.ID + (o.NRO_EXTINTOR ? ' (n.º ' + o.NRO_EXTINTOR + ')' : '')).join(', ') + ': revisar.'; }); });
  if (nuevas.length) sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, nuevas.length, INC.H_EXT.length).setValues(nuevas.map(o => INC.H_EXT.map(h => o[h] == null ? '' : o[h])));
  CacheService.getScriptCache().remove('inc_tablero');
  Logger.log('Importados: ' + nuevas.length + ' · ' + JSON.stringify(log));
  return { ok: true, importados: nuevas.length, porPestana: log };
}

// ------------------------------------------------------------------ ACCESO A DATOS
let P_INC_ = null;   // 26/12/2026: el libro se abre una sola vez por pedido
const pInc_ = () => { if (P_INC_) return P_INC_; const id = PropertiesService.getScriptProperties().getProperty(INC.P_LIBRO); if (!id) throw new Error('El módulo 10 todavía no está instalado (construirModuloIncendio).'); return P_INC_ = SpreadsheetApp.openById(id); };
const incISO_ = v => { if (v instanceof Date) return fISO_(v); const s = limpio_(v); let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return m[0];
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; };
const incFecha_ = v => { const s = incISO_(v); return s ? new Date(s + 'T12:00:00') : ''; };
function incLeer_(hoja, H) {
  const sh = pInc_().getSheetByName(hoja); if (!sh) return [];
  return pTabla_(sh, H.length).map(r => { const o = { fila: r.fila }; H.forEach((h, i) => o[h] = r.v[i] instanceof Date ? incISO_(r.v[i]) : (typeof r.v[i] === 'string' ? r.v[i].trim() : r.v[i])); return o; });
}
function incEscribir_(hoja, H, fila, obj) {
  const sh = pInc_().getSheetByName(hoja), v = H.map(h => obj[h] == null ? '' : obj[h]), f = fila || Math.max(sh.getLastRow(), 5) + 1, j = H.indexOf('HORA');
  if (j >= 0) sh.getRange(f, j + 1).setNumberFormat('@');   // la hora va como texto: si no, la planilla la convierte y al leerla aparece «1899-12-30» (29/12/2026)
  sh.getRange(f, 1, 1, v.length).setValues([v]);
}
function incCarpetaEst_(cod, sub) {
  const dir = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty(INC.P_CARPETA));
  const E = pEstablecimientos_().filas.find(f => limpio_(f.v[0]) === cod), nombre = cod + (E ? ' · ' + limpio_(E.v[1]) : '');
  let d = carpeta_(carpeta_(dir, 'Establecimientos'), nombre); (sub || []).forEach(s => d = carpeta_(d, s)); return d;
}
// Una foto o varias (hasta 5 por campo desde el 23/10/2026; con varias, una carpeta con todas: Codigo.gs › guardarFotos_). Solo imágenes.
function incFoto_(cod, a, sub, etiqueta) {
  const L = fotosDe_(a).filter(f => /^image\//.test(f.mime)); if (!L.length) return '';
  const nombre = (etiqueta + ' - ' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss')).replace(/[^\w\-.áéíóúñÁÉÍÓÚÑ ,·]/g, '_');
  return guardarFotos_(incCarpetaEst_(cod, sub), nombre, L.map(f => 'data:' + f.mime + ';base64,' + f.b64));
}
// Kilos del extintor como número (con coma o punto, con o sin «kg»); null si no es un número. Así la planilla guarda 2,5 y no el texto «2.5».
const incKg_ = v => { const m = String(v == null ? '' : v).replace(/kg/i, '').trim().replace(/\s*[,.]\s*/, '.').match(/^\d+(\.\d+)?$/); return m ? Number(m[0]) : null; };
const incHoy_ = () => fISO_(new Date());
const incTxt_ = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
function incSumarDias_(f, d) { const x = new Date(f + 'T12:00:00'); x.setDate(x.getDate() + d); return fISO_(x); }
function incSumarMeses_(f, m) { const x = new Date(f + 'T12:00:00'); x.setMonth(x.getMonth() + m); return fISO_(x); }

// Control mensual con vencimiento fijo (26/11/2026, pedido de Belén): el control vence siempre el día INC.CONTROL_DIA (5) de cada mes.
// Un control hecho entre el 6 de un mes y el 5 del siguiente cubre ese período, y el próximo vence el 5 del mes siguiente.
// Arranque: todos los equipos quedan al día hasta INC.CONTROL_PRIMER_VTO (05/01/2027). Se cambian arriba, en INC.
// control: 'aldia' o 'atrasado' (pasó el vencimiento sin control); toca: ya está en el período en que hay que controlarlo; vtoControl: hasta cuándo.
function incVtoControl_(uc) {
  let v = INC.CONTROL_PRIMER_VTO;
  if (uc) { const dia = ('0' + INC.CONTROL_DIA).slice(-2); let per = uc.slice(0, 8) + dia; if (Number(uc.slice(8, 10)) > INC.CONTROL_DIA) per = incSumarMeses_(per, 1);
    const sig = incSumarMeses_(per, 1); if (sig > v) v = sig; }
  return v;
}
function incControlEstado_(uc, hoy) { const vto = incVtoControl_(uc), desde = incSumarMeses_(vto, -1); return { control: hoy > vto ? 'atrasado' : 'aldia', vtoControl: vto, toca: hoy > desde && hoy <= vto }; }
// Estado de un extintor: carga y prueba hidráulica (vencida · porvencer: 30 días antes · aldia · sd) y control (aldia · atrasado, con vtoControl y toca)
function incEstadoExt_(e, hoy) {
  if (incEq_(e) !== 'Extintor') {   // hidrantes y pulsadores: sin carga ni prueba hidráulica (24/11/2026)
    const C0 = incControlEstado_(incISO_(e.ULTIMO_CONTROL), hoy);
    return { carga: 'nc', prueba: 'nc', control: C0.control, vtoControl: C0.vtoControl, toca: C0.toca, baja: /baja/i.test(e.ESTADO), conObs: /fuera/i.test(e.ESTADO), equipo: incEq_(e) };
  }
  const vto = incISO_(e.VTO_CARGA), ph = incISO_(e.PRUEBA_HIDRAULICA_VENCE), uc = incISO_(e.ULTIMO_CONTROL);
  const carga = !vto ? 'sd' : vto < hoy ? 'vencida' : vto <= incSumarDias_(hoy, INC.DIAS_POR_VENCER) ? 'porvencer' : 'aldia';
  const prueba = !ph ? 'sd' : ph < hoy ? 'vencida' : ph <= incSumarDias_(hoy, INC.DIAS_POR_VENCER) ? 'porvencer' : 'aldia';
  const C = incControlEstado_(uc, hoy), control = C.control;
  const fuera = /baja/i.test(e.ESTADO), obs = /sobrecarg|recarg|fuera/i.test(e.ESTADO);
  return { carga: carga, prueba: prueba, control: control, vtoControl: C.vtoControl, toca: C.toca, baja: fuera, conObs: obs, equipo: 'Extintor' };
}
function incDatos_() {
  const dep = incDependencias_();
  const sit = incLeer_('SITIOS_INC', INC.H_SIT).filter(s => s.ACTIVO !== 'No').map(s => Object.assign(s, { ESTABLECIMIENTO: limpio_(s.ESTABLECIMIENTO), SITIO: limpio_(s.SITIO) }))
    .map(s => Object.assign(s, { DEPENDENCIAS: dep[s.ESTABLECIMIENTO + '|' + sinTildes_(s.SITIO)] || [] }));
  const ext = incLeer_('EXTINTORES', INC.H_EXT).map(e => Object.assign(e, { ESTABLECIMIENTO: limpio_(e.ESTABLECIMIENTO), SITIO: limpio_(e.SITIO), EQUIPO: incEq_(e) }));
  return { sit: sit, ext: ext };
}
// SITIOS_INC › DEPENDENCIAS (se busca por el nombre de la columna; separadas por «·»): «HZT|sede ex ados» → ['Adolescencia', …]
function incDependencias_() {
  const sh = pInc_().getSheetByName('SITIOS_INC'), out = {}; if (!sh) return out;
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(h => limpio_(h)), j = H.indexOf('DEPENDENCIAS'); if (j < 0) return out;
  pTabla_(sh, H.length).forEach(r => { const l = String(r.v[j] || '').split(/\s*[·;]\s*/).map(limpio_).filter(Boolean); if (l.length) out[limpio_(r.v[0]) + '|' + sinTildes_(r.v[1])] = l; });
  return out;
}

// ------------------------------------------------------------------ REGLAS COMUNES (portal, «Mi establecimiento» y MIPyV · 29/10/2026)
const incPlantas_ = (cod, sit) => (sit && (INC.PLANTAS_SITIO[limpio_(cod).toLowerCase() + '|' + sinTildes_(sit.SITIO).trim()] || (/^caps\b/i.test(limpio_(sit.TIPO_SITIO)) || /^caps\b/i.test(limpio_(sit.SITIO)) ? ['Única'] : null))) || INC.PLANTAS_EST[limpio_(cod)] || INC.PLANTAS_OTROS;
const incFechaOk_ = iso => !!iso && iso >= INC.FECHA_MIN && iso <= INC.FECHA_MAX;
const incFotoNoVa_ = (campo, vto, inv) => (campo === 'FOTO_MARBETE' && /^s\/?d/i.test(limpio_(vto))) || (campo === 'FOTO_INVENTARIO' && /^s\/?d/i.test(limpio_(inv)));
const incSinNro_ = v => sinTildes_(v).replace(/[\s.\-]/g, '');
// Revisa un extintor nuevo (e = null) o corregido (e = como estaba) antes de guardarlo. o = cómo va a quedar. L = todos los extintores. sitDep = dependencias del lugar.
// Devuelve null si está bien, o { ok: false, codigo, mensaje } con lo que hay que corregir, en lenguaje claro.
function incValidar_(o, e, L, sitDep, sit) {
  const cambia = k => !e || limpio_(o[k]) !== limpio_(e[k]), cod = limpio_(o.ESTABLECIMIENTO);
  const eq = incEq_(o), esExt = eq === 'Extintor';   // hidrantes y pulsadores numeran aparte (24/11/2026)
  const otros = L.filter(z => z.ID !== (e && e.ID) && limpio_(z.ESTABLECIMIENTO) === cod && !/baja/i.test(z.ESTADO));
  const donde = z => z.ID + ' (' + [z.SITIO, z.PLANTA, z.SECTOR, z.UBICACION].filter(Boolean).join(' · ') + ')';
  // 10/12/2026 (Belén: «que cuando no permita cargar un extintor muestre por qué»): el aviso dice con qué equipo choca por su N.º de puesto
  // y dónde está, y devuelve ese equipo (choca) para que «Mi establecimiento» ofrezca ver sus fotos o corregirlo. Cada rechazo queda en RECHAZOS_INC.
  const no = e ? 'No se guardó' : 'No se agregó';
  const quienEs = z => { const q = incEq_(z); return (q === 'Extintor' ? 'el extintor del puesto ' + limpio_(z.NRO_EXTINTOR) : 'el ' + INC_EQ[q].nombre.toLowerCase() + ' ' + incEqNro_(z)) + ' (' + z.ID + ')'; };
  const lugar = z => [sinTildes_(z.SITIO) !== sinTildes_(cod) ? z.SITIO : '', z.PLANTA, z.SECTOR, z.UBICACION].filter(Boolean).join(' · ');
  const choca = z => ({ ID: z.ID, EQUIPO: incEq_(z), NRO: incEqNro_(z), SITIO: z.SITIO, PLANTA: z.PLANTA, SECTOR: z.SECTOR, UBICACION: z.UBICACION, NRO_INVENTARIO: incEq_(z) === 'Extintor' ? limpio_(z.NRO_INVENTARIO) : '', TIPO: limpio_(z.TIPO), AGENTE: limpio_(z.AGENTE), CAPACIDAD_KG: z.CAPACIDAD_KG });
  const nro = limpio_(o.NRO_EXTINTOR);
  if (cambia('NRO_EXTINTOR') || (cambia('SITIO') && nro)) {
    if (!nro) return { ok: false, codigo: 'puesto', mensaje: 'Falta el N.º de puesto: es el número del cartel donde está colgado el extintor.' };
    if (!/^\d{1,3}$/.test(nro)) return { ok: false, codigo: 'puesto', mensaje: 'El N.º de puesto lleva solo números (hasta 3 cifras): es el del cartel, no el de la chapita de inventario.' };
    // único en el mismo edificio (SITIO), no en todo el establecimiento: cada edificio numera sus carteles desde 1 (05/11/2026)
    const r = otros.find(z => incEq_(z) === eq && sinTildes_(z.SITIO) === sinTildes_(o.SITIO) && String(Number(limpio_(z.NRO_EXTINTOR))) === String(Number(nro)));
    if (r) return { ok: false, codigo: 'puesto', campo: 'NRO_EXTINTOR', escrito: nro, choca: choca(r), mensaje: no + ': ' + (esExt ? 'el N.º de puesto ' + nro : 'el N.º ' + INC_EQ[eq].letra + '-' + nro) + ' ya está cargado. Lo tiene ' + quienEs(r) + ', en ' + (lugar(r) || 's/d') + (esExt && limpio_(r.NRO_INVENTARIO) ? ' (inventario ' + limpio_(r.NRO_INVENTARIO) + ')' : '') + '. Mirá de nuevo el número del cartel. Si es el mismo equipo y lo cambiaron de lugar, no lo cargues otra vez: corregí ese equipo.' };
  }
  const inv = incSinNro_(o.NRO_INVENTARIO);
  if (esExt && cambia('NRO_INVENTARIO') && inv && !/^s\/?d/.test(inv)) {
    if (nro && inv === incSinNro_(nro)) return { ok: false, codigo: 'inventario', mensaje: 'El N.º de inventario quedó igual al de puesto. El de inventario es el de la chapita patrimonial; el de puesto, el del cartel. Si no tiene chapita, poné s/d.' };
    const r = otros.find(z => incSinNro_(z.NRO_INVENTARIO) === inv);
    if (r) return { ok: false, codigo: 'inventario', campo: 'NRO_INVENTARIO', escrito: limpio_(o.NRO_INVENTARIO), choca: choca(r), mensaje: no + ': el N.º de inventario ' + limpio_(o.NRO_INVENTARIO) + ' ya está cargado. Lo tiene ' + quienEs(r) + ', en ' + (lugar(r) || 's/d') + '. Mirá de nuevo la chapita. Si es el mismo extintor y lo cambiaron de lugar, no lo cargues otra vez: corregí ese extintor (puesto y ubicación).' };
  }
  const pl = incPlantas_(cod, sit);
  if ((cambia('PLANTA') || cambia('SITIO')) && limpio_(o.PLANTA) && pl.indexOf(limpio_(o.PLANTA)) < 0) return { ok: false, codigo: 'datos', mensaje: 'En ' + (limpio_(o.SITIO) || 'este lugar') + ' la planta tiene que ser una de estas: ' + pl.join(', ') + '.' };
  if (sitDep && sitDep.length && (cambia('SECTOR') || cambia('SITIO')) && !sitDep.some(d => sinTildes_(d) === sinTildes_(o.SECTOR)))
    return { ok: false, codigo: 'lugar', mensaje: 'En ' + o.SITIO + ' el sector es una de estas dependencias: ' + sitDep.join(', ') + '.' };
  if (esExt) for (const [k, nom] of [['VTO_CARGA', 'El vencimiento de la carga'], ['PRUEBA_HIDRAULICA_VENCE', 'El vencimiento de la prueba hidráulica']]) {
    const v = o[k]; if (!v || /^s\/d/i.test(String(v)) || !cambia(k)) continue;
    const iso = incISO_(v); if (!incFechaOk_(iso)) return { ok: false, codigo: 'fecha', mensaje: nom + ' tiene que ser una fecha entre 2000 y 2040. Revisá el año en la tarjeta.' };
  }
  return null;
}
// Marca de un envío de MIPyV ([id_origen]) en CAMBIOS u OBSERVACIONES: si la aplicación reintenta, no se duplica
const incMarca_ = x => x && x.id_origen ? '[' + String(x.id_origen).replace(/[\[\]]/g, '') + ']' : '';
function incResumen_(l, hoy) {
  const todos = l.filter(e => !/baja/i.test(e.ESTADO)), u = todos.filter(e => incEq_(e) === 'Extintor'), v = u.map(e => incEstadoExt_(e, hoy)), c = k => v.filter(x => x[k[0]] === k[1]).length;
  const fechas = (campo, k, est) => u.filter((e, i) => v[i][k] === est).map(e => incISO_(e[campo])).filter(Boolean).sort();
  const eqs = {}; ['Hidrante', 'Pulsador'].forEach(q => { const z = todos.filter(e => incEq_(e) === q), s = z.map(e => incEstadoExt_(e, hoy));
    eqs[q] = { total: z.length, controlAlDia: s.filter(x => x.control === 'aldia').length, sinControl: s.filter(x => x.control === 'sin').length, controlAtrasado: s.filter(x => x.control === 'atrasado').length, conObs: s.filter(x => x.conObs).length }; });
  return { total: v.length, equipos: eqs, paraVerificar: todos.filter(e => /^pendiente/i.test(e.VERIFICACION)).length, cargaVencida: c(['carga', 'vencida']), porVencer: c(['carga', 'porvencer']), cargaSd: c(['carga', 'sd']), pruebaVencida: c(['prueba', 'vencida']), pruebaPorVencer: c(['prueba', 'porvencer']), pruebaSd: c(['prueba', 'sd']),
    vencidaDesde: fechas('VTO_CARGA', 'carga', 'vencida')[0] || '', proximoVto: fechas('VTO_CARGA', 'carga', 'porvencer')[0] || '', proximaPrueba: fechas('PRUEBA_HIDRAULICA_VENCE', 'prueba', 'porvencer')[0] || '',
    sinControl: c(['control', 'sin']), controlAtrasado: c(['control', 'atrasado']), controlAlDia: c(['control', 'aldia']), conObs: v.filter(x => x.conObs).length };
}
function incTablero_(fresco) {
  { const k = pgGet_('inc_tablero'); if (k && !fresco) return k; }   // 30/11/2026: memoria comprimida en partes
  const D = incDatos_(), hoy = incHoy_(), nom = {}; pEstablecimientos_().filas.forEach(f => nom[limpio_(f.v[0])] = limpio_(f.v[1]));
  const lugares = D.sit.map(s => { const l = D.ext.filter(e => e.ESTABLECIMIENTO === s.ESTABLECIMIENTO && sinTildes_(e.SITIO) === sinTildes_(s.SITIO));
    const uc = l.map(e => incISO_(e.ULTIMO_CONTROL)).filter(Boolean).sort().pop() || '';
    return { cod: s.ESTABLECIMIENTO, nombreEst: nom[s.ESTABLECIMIENTO] || s.ESTABLECIMIENTO, sitio: s.SITIO, tipo: s.TIPO_SITIO, responsables: s.RESPONSABLES_CONTROL, obs: s.OBSERVACIONES, ultimoControl: uc, r: incResumen_(l, hoy) }; });
  // Avisos para el tablero de inicio: por lugar (carga vencida, prueba vencida, 3 meses sin control)
  const avisos = [], fa = incFallasAbiertas_();
  lugares.forEach(L => { const r = L.r; if (!r.total) return;
    const fl = fa.filter(f => limpio_(f.ESTABLECIMIENTO) === L.cod && sinTildes_(f.SITIO) === sinTildes_(L.sitio));
    if (fl.length) avisos.push({ nivel: 'er', cod: L.cod, sitio: L.sitio, texto: fl.length + (fl.length > 1 ? ' extintores con problemas sin resolver' : ' extintor con un problema sin resolver') + ' (desde el ' + incTxt_(fl.map(f => incISO_(f.FECHA)).sort()[0]) + '; van en el correo a SOMI y Mantenimiento: el día que aparecen y cada ' + INC.DIAS_RECORDATORIO + ' días)' });
    if (r.cargaVencida) avisos.push({ nivel: 'er', cod: L.cod, sitio: L.sitio, texto: r.cargaVencida + (r.cargaVencida > 1 ? ' extintores con la carga vencida' : ' extintor con la carga vencida') + (r.vencidaDesde ? ' (desde el ' + incTxt_(r.vencidaDesde) + ')' : '') });
    if (r.pruebaVencida) avisos.push({ nivel: 'er', cod: L.cod, sitio: L.sitio, texto: r.pruebaVencida + ' con la prueba hidráulica vencida' });
    const sinC = r.controlAtrasado + Object.keys(r.equipos || {}).reduce((a, q) => a + (r.equipos[q].controlAtrasado || 0), 0);   // control mensual vencido (vence el día 5 · 26/11/2026)
    if (sinC) avisos.push({ nivel: 'wa', cod: L.cod, sitio: L.sitio, texto: sinC + (sinC > 1 ? ' equipos' : ' equipo') + ' con el control mensual vencido (vence el ' + INC.CONTROL_DIA + ' de cada mes)' + (L.ultimoControl ? ' · último control: ' + incTxt_(L.ultimoControl) : '') });
    if (r.paraVerificar) avisos.push({ nivel: 'av', cod: L.cod, sitio: L.sitio, texto: r.paraVerificar + (r.paraVerificar > 1 ? ' extintores agregados o cambiados' : ' extintor agregado o cambiado') + ' desde la aplicación: falta verificar' });
    // 30 días antes del vencimiento (pedido de Belén 14/10/2026): carga y prueba hidráulica
    if (r.porVencer) avisos.push({ nivel: 'wa', cod: L.cod, sitio: L.sitio, texto: r.porVencer + (r.porVencer > 1 ? ' extintores con la carga por vencer' : ' extintor con la carga por vencer') + ': vence el ' + incTxt_(r.proximoVto) + ' (aviso 30 días antes)' });
    if (r.pruebaPorVencer) avisos.push({ nivel: 'wa', cod: L.cod, sitio: L.sitio, texto: r.pruebaPorVencer + ' con la prueba hidráulica por vencer: vence el ' + incTxt_(r.proximaPrueba) + ' (aviso 30 días antes)' }); });
  if (typeof incSrvAvisos_ === 'function') incSrvAvisos_().forEach(a => avisos.unshift(a));
  try {   // cargas que no entraron desde «Mi establecimiento» o MIPyV, sin revisar (10/12/2026)
    const rr = incRechazos_('', false), por = {}; rr.forEach(r => (por[r.ESTABLECIMIENTO] = por[r.ESTABLECIMIENTO] || []).push(r));
    Object.keys(por).forEach(c => { const l = por[c], u = l[0]; avisos.unshift({ nivel: 'av', cod: c, sitio: u.SITIO || c, rechazos: l.length,
      texto: l.length + (l.length > 1 ? ' cargas de equipos que no entraron' : ' carga de un equipo que no entró') + ' (la última: ' + u.QUIEN + ', ' + u.FECHA.slice(8, 10) + '/' + u.FECHA.slice(5, 7) + '). Se ven en la lista del establecimiento.' }); });
  } catch (e) {}   // novedades de la recorrida de seguridad (IncendioServicios.gs)
  const out = { ok: true, hoy: hoy, lugares: lugares, avisos: avisos, totales: incResumen_(D.ext, hoy), libro: pInc_().getUrl(),
    carpeta: DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty(INC.P_CARPETA)).getUrl() };
  pgPut_('inc_tablero', out, 600);
  return out;
}
// Inventario de un establecimiento (o de un lugar), con el estado de cada extintor y sus últimos controles
function incDetalle_(cod, sitio) {
  cod = limpio_(cod); const D = incDatos_(), hoy = incHoy_();
  const fa = incFallasAbiertas_();
  const ext = D.ext.filter(e => e.ESTABLECIMIENTO === cod && (!sitio || sinTildes_(e.SITIO) === sinTildes_(sitio))).map(e => { const f = fa.find(z => z.ID_EXTINTOR === e.ID);
    return Object.assign(e, { est: incEstadoExt_(e, hoy), falla: f ? { ID: f.ID, FECHA: incISO_(f.FECHA), PROBLEMAS: f.PROBLEMAS, AVISOS: f.AVISOS, ULTIMO_AVISO: incISO_(f.ULTIMO_AVISO), DETECTO: f.DETECTO } : null }); });
  const ids = {}; ext.forEach(e => ids[e.ID] = true);
  const con = incLeer_('CONTROLES', INC.H_CON).filter(c => ids[c.ID_EXTINTOR] && c.ESTADO !== 'Anulado').slice(-300).reverse();
  let rech = []; try { rech = incRechazos_(cod, false); } catch (e) {}   // cargas que no entraron, sin revisar (10/12/2026)
  return { ok: true, cod: cod, hoy: hoy, sitios: D.sit.filter(s => s.ESTABLECIMIENTO === cod), extintores: ext, controles: con, rechazos: rech,
    listas: { problemas: INC.PROBLEMAS, requeridos: INC_REQ_ALTA, tipos: INC.TIPOS, agentes: INC.AGENTES, estados: INC.ESTADOS, plantas: incPlantas_(cod), plantasSitio: D.sit.filter(s => s.ESTABLECIMIENTO === cod).reduce((m, s) => { m[s.SITIO] = incPlantas_(cod, s); return m; }, {}), chequeos: INC.CHEQUEOS, fotos: INC.FOTOS,
      equipos: incEqListas_(cod),
      puesto: 'N.º de puesto: el número del cartel donde va colgado el extintor (solo números, único en cada edificio; cada edificio numera desde 1).', inventario: 'N.º de inventario: el de la chapita patrimonial pegada en el extintor. Si no tiene, s/d.' } };
}
// Alta o corrección de un extintor. Alta: desde el portal (HyS), desde «Mi establecimiento» (i_ext_alta: Melani, SOMI, MAREM…) y desde
// MIPyV (Javier Tramaleo, acceso de servicio «MIPyV»). En el alta los datos y las 3 fotos son obligatorios (pedido de Belén 14/10/2026).
// Desde el 29/10/2026 el N.º de puesto también es obligatorio y todo pasa por incValidar_ (las mismas reglas para todos).
const INC_REQ_ALTA = [['SITIO', 'el lugar'], ['NRO_EXTINTOR', 'el N.º de puesto (el del cartel)'], ['PLANTA', 'la planta'], ['SECTOR', 'el sector o servicio'], ['UBICACION', 'dónde está exactamente'], ['TIPO', 'el tipo'],
  ['AGENTE', 'el agente extintor'], ['CAPACIDAD_KG', 'la capacidad (kg)'], ['NRO_INVENTARIO', 'el N.º de inventario de la chapita (si no tiene, «s/d»)'], ['VTO_CARGA', 'el vencimiento de la carga (está en la tarjeta)']];
// Desde la aplicación (codPermitido) se puede corregir el N.º de puesto y la ubicación (lugar, planta, sector, ubicación) y, desde el
// 05/11/2026 (pedido de Belén, para Melani), también tipo, agente, kilos, N.º de chapa baliza, inventario, vencimientos y las 3 fotos:
// queda «Pendiente» de verificar por HyS, con el cambio anotado en CAMBIOS. Lo que carga o corrige HyS desde el portal queda verificado.
const INC_EDIT_APP = [['NRO_EXTINTOR', 'N.º de puesto'], ['SITIO', 'Lugar'], ['PLANTA', 'Planta'], ['SECTOR', 'Sector'], ['UBICACION', 'Ubicación'],
  ['TIPO', 'Tipo'], ['AGENTE', 'Agente'], ['CAPACIDAD_KG', 'Capacidad'], ['NRO_CHAPA', 'N.º de chapa baliza'], ['NRO_INVENTARIO', 'N.º de inventario'],
  ['VTO_CARGA', 'Vencimiento de la carga'], ['PRUEBA_HIDRAULICA_VENCE', 'Prueba hidráulica']];
const INC_EDIT_NO_VACIO = ['TIPO', 'AGENTE', 'CAPACIDAD_KG', 'NRO_INVENTARIO', 'VTO_CARGA'];   // si se mandan, no pueden quedar vacíos
const INC_NOMBRES = { NRO_EXTINTOR: 'N.º de puesto', NRO_CHAPA: 'N.º de chapa baliza', SITIO: 'Lugar', PLANTA: 'Planta', SECTOR: 'Sector', UBICACION: 'Ubicación', TIPO: 'Tipo', AGENTE: 'Agente',
  CAPACIDAD_KG: 'Capacidad', NRO_INVENTARIO: 'N.º de inventario', VTO_CARGA: 'Vencimiento de la carga', PRUEBA_HIDRAULICA_VENCE: 'Prueba hidráulica', ESTADO: 'Estado', OBSERVACIONES: 'Observaciones' };
// Anota los cambios (lo más nuevo primero) en la columna CAMBIOS
function incAnotarCambio_(o, antes, quien, extra) {
  const dif = !antes ? [] : Object.keys(INC_NOMBRES).filter(k => k !== 'OBSERVACIONES' && String(incISO_(antes[k]) || limpio_(antes[k])) !== String(incISO_(o[k]) || limpio_(o[k])))
    .map(k => INC_NOMBRES[k] + ': «' + (incISO_(antes[k]) || limpio_(antes[k]) || '—') + '» → «' + (incISO_(o[k]) || limpio_(o[k]) || '—') + '»');
  const txt = [dif.join('; '), extra].filter(Boolean).join(' · '); if (!txt) return false;
  o.CAMBIOS = (fDMA_(new Date()) + ' · ' + quien + ': ' + txt + (o.CAMBIOS ? '\n' + o.CAMBIOS : '')).slice(0, 2000);
  return true;
}
function incExtGuardar_(x, quien, codPermitido) {
  const cod = limpio_(x.ESTABLECIMIENTO), L = incLeer_('EXTINTORES', INC.H_EXT), marca = incMarca_(x); let e = x.ID ? L.find(o => o.ID === x.ID) : null;
  if (marca) { const ya = L.find(z => String(z.CAMBIOS || '').indexOf(marca) >= 0); if (ya) return { ok: true, duplicado: true, id: ya.ID }; }   // MIPyV reintentó un envío que ya había llegado
  if (x.ID && !e) return { ok: false, codigo: 'no_existe', mensaje: 'Ese equipo (' + x.ID + ') ya no está en la lista: lo dieron de baja o lo borraron. Actualizá la lista y buscalo de nuevo.' };
  // Equipo (24/11/2026): Extintor, Hidrante o Pulsador. El de una fila que ya existe no cambia; en el alta viene en x.EQUIPO.
  const eq = e ? incEq_(e) : incEq_({ EQUIPO: x.EQUIPO }), esExt = eq === 'Extintor', C = INC_EQ[eq], FOT = esExt ? INC.FOTOS : INC_EQ.FOTO;
  if (!e && !esExt && incEquiposEst_(cod).indexOf(eq) < 0) return { ok: false, codigo: 'datos', mensaje: 'En este establecimiento todavía no se cargan ' + C.plural + '. Avisale a Higiene y Seguridad.' };
  if (codPermitido && e) {   // corrección desde la aplicación, de este establecimiento
    if (limpio_(e.ESTABLECIMIENTO) !== codPermitido) return { ok: false, codigo: 'lugar', mensaje: 'Ese equipo no es de este establecimiento.' };
    const y = { ID: e.ID, ESTABLECIMIENTO: codPermitido, fotos: x.fotos || {}, id_origen: x.id_origen }; INC_EDIT_APP.forEach(c => { if (c[0] in x && (esExt || /^(NRO_EXTINTOR|SITIO|PLANTA|SECTOR|UBICACION|TIPO)$/.test(c[0]))) y[c[0]] = x[c[0]]; });
    const vac = (esExt ? INC_EDIT_NO_VACIO : ['TIPO']).filter(k => k in y && !limpio_(y[k])).map(k => INC_NOMBRES[k].toLowerCase()); if (vac.length) return { ok: false, codigo: 'datos', mensaje: 'No pueden quedar vacíos: ' + vac.join(', ') + (esExt ? ' (si no se sabe, poné s/d).' : '.') };
    if (esExt && 'VTO_CARGA' in y && !/^s\/d/i.test(y.VTO_CARGA) && !incISO_(y.VTO_CARGA)) return { ok: false, codigo: 'fecha', mensaje: 'El vencimiento de la carga tiene que ser una fecha.' };
    if (!limpio_(y.SITIO || e.SITIO) || ('SECTOR' in y && !limpio_(y.SECTOR)) || ('UBICACION' in y && !limpio_(y.UBICACION))) return { ok: false, codigo: 'datos', mensaje: 'El lugar, el sector y la ubicación no pueden quedar vacíos.' };
    if (y.SITIO && !incDatos_().sit.some(s => s.ESTABLECIMIENTO === codPermitido && sinTildes_(s.SITIO) === sinTildes_(y.SITIO))) return { ok: false, codigo: 'lugar', mensaje: 'Ese lugar no está en la lista del establecimiento. Avisale a Higiene y Seguridad.' };
    x = y;
  }
  const sitio = limpio_(x.SITIO || (e && e.SITIO)); if (!cod || !sitio) return { ok: false, codigo: 'lugar', mensaje: 'Faltan el establecimiento y el lugar.' };
  if (codPermitido && cod !== codPermitido) return { ok: false, codigo: 'lugar', mensaje: 'Desde la aplicación solo se pueden agregar equipos de este establecimiento.' };
  const D = incDatos_(), sit = D.sit.find(s => s.ESTABLECIMIENTO === cod && sinTildes_(s.SITIO) === sinTildes_(sitio));
  const fotos = x.fotos || {};
  if (!e) {   // alta: todo obligatorio
    if (!sit) return { ok: false, codigo: 'lugar', mensaje: 'Ese lugar no está en la lista del establecimiento. Avisale a Higiene y Seguridad.' };
    const unaPl = incPlantas_(cod, sit); if (unaPl.length === 1) x.PLANTA = unaPl[0];   // CAPS: una sola planta, no se pregunta (29/12/2026)
    const req = esExt ? INC_REQ_ALTA : INC_REQ_EQ.concat(C.equipamiento.map(q => [q[0], '«' + q[1].toLowerCase() + '»']));
    const faltan = req.filter(r => !limpio_(x[r[0]])).map(r => r[1]); if (faltan.length) return { ok: false, codigo: 'datos', mensaje: 'Falta completar: ' + faltan.join(', ') + '.' };
    if (esExt && !/^s\/d/i.test(x.VTO_CARGA) && !incISO_(x.VTO_CARGA)) return { ok: false, codigo: 'fecha', mensaje: 'El vencimiento de la carga tiene que ser una fecha.' };
    // Sin tarjeta o sin chapita (dato «s/d») no se pide esa foto (28/12/2026: extintores reales de los CAPS)
    const sinFoto = FOT.filter(f => !incFotoNoVa_(f[0], x.VTO_CARGA, x.NRO_INVENTARIO)).filter(f => !/^data:image\//.test(String(fotos[f[0]] || ''))).map(f => f[1]);
    if (sinFoto.length) return { ok: false, codigo: 'datos', mensaje: esExt ? 'Faltan las fotos: ' + sinFoto.join(', ') + '. Son obligatorias las 3.' : 'Falta la foto del ' + C.nombre.toLowerCase() + ' (al menos una, hasta 5).' };
  }
  const pref = esExt ? 'EXT' : C.pref, ini = pref + '-' + cod + '-';   // cada equipo con su serie de ID: EXT-HMH-…, HID-HMH-…, PUL-HMH-…
  const o = e ? Object.assign({}, e) : { ID: ini + ('00' + (L.filter(z => String(z.ID).indexOf(ini) === 0).reduce((m, z) => Math.max(m, Number(String(z.ID).split('-').pop()) || 0), 0) + 1)).slice(-3), ESTADO: 'Operativo' };
  ['ESTABLECIMIENTO', 'SITIO', 'NRO_EXTINTOR', 'NRO_CHAPA', 'PLANTA', 'SECTOR', 'UBICACION', 'TIPO', 'AGENTE', 'CAPACIDAD_KG', 'NRO_INVENTARIO', 'ESTADO', 'OBSERVACIONES'].forEach(k => { if (k in x && (e || x[k] !== '')) o[k] = limpio_(x[k]); });
  if (esExt) {
    if ('CAPACIDAD_KG' in x && limpio_(x.CAPACIDAD_KG) && !/^s\/d/i.test(limpio_(x.CAPACIDAD_KG))) {   // kilos como número: «2,5», «2.5» o «2,5 kg» → 2.5 (27/11/2026: no hay extintores de 2 kg, son de 2,5)
      const kg = incKg_(x.CAPACIDAD_KG); if (kg === null) return { ok: false, codigo: 'datos', mensaje: 'La capacidad tiene que ser un número de kilos (ej.: 5 o 2,5).' }; o.CAPACIDAD_KG = kg;
    }
    ['VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE'].forEach(k => { if (k in x) o[k] = /^s\/d/i.test(x[k]) ? x[k] : incFecha_(x[k]); });
    if (!e && (!o.PRUEBA_HIDRAULICA_VENCE || /^s\/d/i.test(o.PRUEBA_HIDRAULICA_VENCE))) o.PRUEBA_HIDRAULICA_VENCE = INC.PH_POR_DEFECTO[cod] ? incFecha_(INC.PH_POR_DEFECTO[cod]) : 's/d (revisar)';   // HMH: 01/01/2030 (24/11/2026)
  } else ['AGENTE', 'CAPACIDAD_KG', 'NRO_INVENTARIO', 'VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE'].forEach(k => o[k] = INC_EQ.NC);   // hidrantes y pulsadores
  o.EQUIPO = eq; if (!esExt) incEqColumna_();
  ['VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE', 'ULTIMO_CONTROL'].forEach(k => { if (o[k] && !(o[k] instanceof Date) && /^\d{4}-/.test(o[k])) o[k] = incFecha_(o[k]); });
  // Mismas reglas para todos (29/10/2026): puesto, inventario, planta, sector de la dependencia y fechas
  const sitFinal = D.sit.find(s => s.ESTABLECIMIENTO === cod && sinTildes_(s.SITIO) === sinTildes_(o.SITIO));
  if (e && (limpio_(o.PLANTA) !== limpio_(e.PLANTA) || sinTildes_(o.SITIO) !== sinTildes_(e.SITIO))) { const unaPl = incPlantas_(cod, sitFinal); if (unaPl.length === 1) o.PLANTA = unaPl[0]; }
  const mal = incValidar_(o, e, L, sitFinal ? sitFinal.DEPENDENCIAS : [], sitFinal); if (mal) return mal;
  const et = o.ID + (o.NRO_EXTINTOR ? (esExt ? ' puesto ' + o.NRO_EXTINTOR : ' ' + incEqNro_(o)) : '') + ' · ' + o.SITIO, sub = ['Altas', incHoy_().slice(0, 7)];
  FOT.forEach(f => { if (/^data:image\//.test(String(fotos[f[0]] || ''))) o[f[0]] = incFoto_(cod, fotos[f[0]], sub, et + ' · ' + f[1]); });
  if (!e) o.OBSERVACIONES = 'Alta ' + incHoy_() + ' · ' + quien + '.' + (esExt ? '' : ' Equipamiento: ' + C.equipamiento.map(q => q[1] + ': ' + limpio_(x[q[0]])).join(' · ') + '.') + (o.OBSERVACIONES ? ' ' + o.OBSERVACIONES : '');
  const cambio = e ? incAnotarCambio_(o, e, quien, [FOT.some(f => fotos[f[0]]) ? 'fotos nuevas' : '', marca].filter(Boolean).join(' ')) : incAnotarCambio_(o, null, quien, 'Alta' + (esExt ? '' : ' de ' + C.nombre.toLowerCase()) + (marca ? ' ' + marca : ''));
  if (e && codPermitido && !cambio) return { ok: false, codigo: 'datos', mensaje: 'No cambiaste nada.' };
  o.VERIFICACION = codPermitido ? 'Pendiente' : 'Verificado ' + incTxt_(incHoy_()) + ' · ' + quien;   // lo que carga HyS desde el portal ya está verificado
  o.ACTUALIZADO = new Date(); delete o.fila; delete o.est;
  incEscribir_('EXTINTORES', INC.H_EXT, e ? e.fila : null, o);
  CacheService.getScriptCache().remove('inc_tablero');
  let aviso = '';   // si el estado pasó a uno que impide o dificulta el uso, se avisa por correo
  if (e && INC_ESTADO_FALLA.test(o.ESTADO) && !INC_ESTADO_FALLA.test(e.ESTADO || '')) aviso = incRegistrarFalla_(o, ['Estado: ' + o.ESTADO], { quien: quien, fecha: incHoy_(), obs: limpio_(x.OBSERVACIONES), fotos: {}, id: o.ID });
  return { ok: true, id: o.ID, nro: incEqNro_(o), equipo: eq, aviso: aviso };
}
// ------------------------------------------------------------------ INTERCAMBIO DE LUGAR ENTRE DOS EQUIPOS (10/12/2026, pedido de Belén)
// Caso: en el HMH se intercambiaron extintores entre puestos (propuesta de ubicación). Cada ficha es un equipo (inventario, tipo, kg, fotos):
// lo que se intercambia es el LUGAR (N.º de puesto, chapa baliza, lugar, planta, sector y ubicación). De a uno no se puede, porque el primer
// cambio choca con el puesto del otro; acá se hacen los dos juntos. Queda anotado en CAMBIOS de los dos, con «foto panorámica para rehacer».
const INC_LUGAR_K = ['SITIO', 'NRO_EXTINTOR', 'NRO_CHAPA', 'PLANTA', 'SECTOR', 'UBICACION'];
function incIntercambiar_(idA, idB, quien, codPermitido) {
  idA = limpio_(idA); idB = limpio_(idB); if (!idA || !idB || idA === idB) return { ok: false, mensaje: 'Elegí los dos equipos que se intercambiaron.' };
  const L = incLeer_('EXTINTORES', INC.H_EXT), a = L.find(o => o.ID === idA), b = L.find(o => o.ID === idB);
  if (!a || !b) return { ok: false, codigo: 'no_existe', mensaje: 'Uno de los dos equipos ya no está en la lista. Actualizá la lista.' };
  if (limpio_(a.ESTABLECIMIENTO) !== limpio_(b.ESTABLECIMIENTO)) return { ok: false, codigo: 'lugar', mensaje: 'Los dos equipos tienen que ser del mismo establecimiento.' };
  if (codPermitido && limpio_(a.ESTABLECIMIENTO) !== codPermitido) return { ok: false, codigo: 'lugar', mensaje: 'Esos equipos no son de este establecimiento.' };
  if (incEq_(a) !== incEq_(b)) return { ok: false, codigo: 'datos', mensaje: 'Solo se intercambian equipos del mismo tipo (extintor con extintor, hidrante con hidrante).' };
  if (/baja/i.test(a.ESTADO || '') || /baja/i.test(b.ESTADO || '')) return { ok: false, codigo: 'datos', mensaje: 'Uno de los dos está dado de baja.' };
  const nA = Object.assign({}, a), nB = Object.assign({}, b);
  INC_LUGAR_K.forEach(k => { nA[k] = b[k]; nB[k] = a[k]; });
  const nota = o => 'intercambio con ' + o.ID + ' · la foto panorámica es de la ubicación anterior: sacarla de nuevo, con el N.º en la chapa baliza';
  incAnotarCambio_(nA, a, quien, nota(b)); incAnotarCambio_(nB, b, quien, nota(a));
  [nA, nB].forEach(o => {
    ['VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE', 'ULTIMO_CONTROL'].forEach(k => { if (o[k] && !(o[k] instanceof Date) && /^\d{4}-/.test(o[k])) o[k] = incFecha_(o[k]); });
    o.VERIFICACION = codPermitido ? 'Pendiente' : 'Verificado ' + incTxt_(incHoy_()) + ' · ' + quien; o.ACTUALIZADO = new Date();
    const f = o.fila; delete o.fila; delete o.est; incEscribir_('EXTINTORES', INC.H_EXT, f, o);
  });
  CacheService.getScriptCache().remove('inc_tablero');
  const t = o => (incEq_(o) === 'Extintor' ? 'puesto ' + limpio_(o.NRO_EXTINTOR) : incEqNro_(o)) + ' (' + [o.PLANTA, o.SECTOR, o.UBICACION].filter(Boolean).join(' · ') + ')';
  return { ok: true, mensaje: 'Listo: ' + a.ID + ' quedó en el ' + t(nA) + ' y ' + b.ID + ' en el ' + t(nB) + '. Sacá de nuevo la foto panorámica de los dos y reimprimí la etiqueta QR de las chapas balizas.' };
}
// ------------------------------------------------------------------ CARGAS QUE NO ENTRARON (10/12/2026, pedido de Belén)
// Cada alta o corrección de un equipo que el sistema rechaza desde «Mi establecimiento» o MIPyV queda en RECHAZOS_INC
// (quién, cuándo, qué escribió, por qué no entró y con qué equipo chocó). HyS los ve en el portal (lista del establecimiento
// y «Requiere atención») y los marca «Visto». No guarda fotos. Si falla el registro, la carga igual responde.
const INC_H_RCH = ['ID', 'FECHA', 'ESTABLECIMIENTO', 'SITIO', 'QUIEN', 'ORIGEN', 'ACCION', 'EQUIPO', 'NRO', 'INVENTARIO', 'PLANTA', 'SECTOR', 'UBICACION', 'CODIGO', 'MOTIVO', 'CHOCA_CON', 'ESTADO', 'VISTO'];
function incRchHoja_() {
  const ss = pInc_(); let sh = ss.getSheetByName('RECHAZOS_INC'); if (sh) return sh;
  sh = ss.insertSheet('RECHAZOS_INC');
  encabezar_(sh, 'Cargas de equipos que no entraron', 'Lo escribe el sistema: cada alta o corrección rechazada desde «Mi establecimiento» o la app MIP, con el motivo que vio la persona. ESTADO: Pendiente · Visto (se marca desde el portal o a mano). Sin GitHub: se revisa acá.', INC_H_RCH);
  sh.setFrozenRows(5); sh.setColumnWidth(15, 420); sh.getRange(6, 2, 2000, 1).setNumberFormat('dd/mm/yyyy hh:mm'); lista_(sh, 16, 2000, ['Pendiente', 'Visto']);
  return sh;
}
function incRechazo_(res, x, quien, cod, accion, esMipyv) {
  try {
    if (!res || res.ok || res.duplicado || res.mensaje === 'No cambiaste nada.') return res;
    x = x || {}; const e = x.ID ? incLeer_('EXTINTORES', INC.H_EXT).find(o => o.ID === x.ID) : null, q = e ? incEq_(e) : incEq_({ EQUIPO: x.EQUIPO });
    const ch = res.choca ? res.choca.ID + ' · ' + (res.choca.EQUIPO === 'Extintor' ? 'puesto ' : '') + res.choca.NRO + ' · ' + [res.choca.PLANTA, res.choca.SECTOR, res.choca.UBICACION].filter(Boolean).join(' · ') : '';
    const sh = incRchHoja_(), id = 'RCH-' + cod + '-' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10);
    const o = { ID: id, FECHA: new Date(), ESTABLECIMIENTO: cod, SITIO: limpio_(x.SITIO || (e && e.SITIO)), QUIEN: quien, ORIGEN: esMipyv ? 'App MIP' : 'Mi establecimiento', ACCION: accion + (e ? ' de ' + e.ID : ''),
      EQUIPO: q, NRO: limpio_(x.NRO_EXTINTOR), INVENTARIO: limpio_(x.NRO_INVENTARIO), PLANTA: limpio_(x.PLANTA), SECTOR: limpio_(x.SECTOR), UBICACION: limpio_(x.UBICACION),
      CODIGO: res.codigo || '', MOTIVO: res.mensaje || res.error || 's/d', CHOCA_CON: ch, ESTADO: 'Pendiente', VISTO: '' };
    sh.getRange(Math.max(sh.getLastRow(), 5) + 1, 1, 1, INC_H_RCH.length).setValues([INC_H_RCH.map(h => o[h] == null ? '' : o[h])]);
    CacheService.getScriptCache().remove('inc_tablero');
    res.registrado = id;
  } catch (err) { try { console.error('incRechazo_: ' + err); } catch (e2) {} }
  return res;
}
// Sin revisar (o todos los de los últimos 60 días, si todos = true) de un establecimiento, o de todos (cod vacío); lo más nuevo primero
// 24/12/2026 (Belén): el aviso se va solo cuando el dato ya quedó cargado. Vale para los que chocaban por el N.º de puesto o de inventario:
// si hoy hay un equipo en uso con ese puesto, ese lugar y ese inventario, no queda nada por hacer (se marca «Visto» en la planilla).
function incRchResuelto_(r, E) {
  if (!/^(puesto|inventario)$/.test(r.CODIGO) || !r.NRO) return false;
  const ig = (a, b) => sinTildes_(limpio_(a)) === sinTildes_(limpio_(b)), num = v => String(Number(limpio_(v))), inv = incSinNro_(r.INVENTARIO), conInv = !!inv && !/^s\/?d/.test(inv), q = incEq_(r);
  return E.some(e => limpio_(e.ESTABLECIMIENTO) === r.ESTABLECIMIENTO && incEq_(e) === q && !/baja/i.test(e.ESTADO || '') && num(e.NRO_EXTINTOR) === num(r.NRO) && ig(e.SITIO, r.SITIO) &&
    (!r.SECTOR || ig(e.SECTOR, r.SECTOR)) && (q === 'Extintor' && conInv ? incSinNro_(e.NRO_INVENTARIO) === inv : q !== 'Extintor' && ig(e.UBICACION, r.UBICACION)));
}
function incRechazos_(cod, todos) {
  const sh = pInc_().getSheetByName('RECHAZOS_INC'); if (!sh) return [];
  const desde = fISO_(new Date(Date.now() - 60 * 864e5));
  const L = pTabla_(sh, INC_H_RCH.length).map(r => { const o = { fila: r.fila }; INC_H_RCH.forEach((h, i) => o[h] = r.v[i] instanceof Date ? Utilities.formatDate(r.v[i], TZ, 'yyyy-MM-dd HH:mm') : limpio_(r.v[i])); return o; })
    .filter(o => o.ID && (!cod || o.ESTABLECIMIENTO === limpio_(cod)) && (todos ? o.FECHA >= desde : o.ESTADO !== 'Visto')).reverse();
  if (todos || !L.length) return L;
  const E = incLeer_('EXTINTORES', INC.H_EXT), listos = L.filter(r => incRchResuelto_(r, E));
  listos.forEach(r => { try { sh.getRange(r.fila, 17, 1, 2).setValues([['Visto', fDMA_(new Date()) + ' · Sistema: el dato ya está cargado']]); } catch (e) {} });
  return L.filter(r => listos.indexOf(r) < 0);
}
function incRechazoVisto_(ids, quien) {
  const sh = pInc_().getSheetByName('RECHAZOS_INC'); if (!sh) return { ok: false, mensaje: 'Todavía no hay cargas rechazadas.' };
  const set = {}; (Array.isArray(ids) ? ids : [ids]).forEach(i => set[limpio_(i)] = true); let n = 0;
  pTabla_(sh, INC_H_RCH.length).forEach(r => { if (set[limpio_(r.v[0])] && limpio_(r.v[16]) !== 'Visto') { sh.getRange(r.fila, 17, 1, 2).setValues([['Visto', fDMA_(new Date()) + ' · ' + quien]]); n++; } });
  CacheService.getScriptCache().remove('inc_tablero');
  return { ok: true, marcados: n };
}
// ------------------------------------------------------------------ AVISO POR CORREO DE EXTINTORES CON PROBLEMAS (regla de Belén, 14/10/2026)
// Para los lugares con CORREOS_FALLA en SITIOS_INC (por ahora HMH: Ing. Erick Velázquez, SOMI, e Ing. Ezequiel Nieto, Mantenimiento).
// Se manda cuando un control marca algo que dificulta o impide usar el extintor (casillas de problemas, alguna verificación en «No»
// o estado Sobrecarga, Recargar o Fuera de servicio), o cuando HyS cambia el estado a uno de esos. Sale desde belenpellegrini.hys@gmail.com
// si está en Gmail › «Enviar correo como» de la cuenta dueña del sistema; si no, sale desde esa cuenta con respuesta a esa dirección.
const INC_ESTADO_FALLA = /sobrecarg|recarg|fuera de servicio/i;
const INC_NO_FALLA = { EN_LUGAR: 'No está en su lugar o no se ve', ACCESO_LIBRE: 'Acceso obstruido', MANOMETRO: 'Presión fuera de rango (manómetro fuera del verde)', PRECINTO: 'Sin precinto o seguro', SENALIZACION: 'Sin señalización' };
function incFallas_(x, probs, estado, CH) {   // CH: verificaciones de hidrantes y pulsadores (24/11/2026)
  const l = probs.slice(); if (CH) CH.forEach(c => { if (x[c[0]] === 'No') l.push('No cumple: ' + c[1]); }); else Object.keys(INC_NO_FALLA).forEach(k => { if (x[k] === 'No') l.push(INC_NO_FALLA[k]); });
  if (estado && INC_ESTADO_FALLA.test(estado)) l.push('Estado: ' + estado);
  return l.filter((v, i) => l.indexOf(v) === i);
}
function incCorreosFalla_(cod, sitio) {
  const S = incLeer_('SITIOS_INC', INC.H_SIT).filter(s => limpio_(s.ESTABLECIMIENTO) === cod && s.ACTIVO !== 'No');
  const s = S.find(z => sinTildes_(z.SITIO) === sinTildes_(sitio)) || S.find(z => limpio_(z.CORREOS_FALLA));
  return String((s && s.CORREOS_FALLA) || '').split(/[,;\s]+/).map(m => m.trim()).filter(m => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m));
}
// Problemas abiertos: hoja FALLAS (una fila por problema de un extintor). Los avisos van TODOS JUNTOS (pedido de Belén 14/10/2026):
// un solo correo por establecimiento, a las 6 h (activador diario resumenFallasIncendio), el día siguiente a que hay problemas nuevos o
// cerrados y, mientras queden abiertos, cada 3 días. Lista: nuevos, los que siguen sin resolver (con los días) y los resueltos.
function incHojaFallas_() {
  const ss = pInc_(); let sh = ss.getSheetByName('FALLAS'); if (sh) return sh;
  sh = ss.insertSheet('FALLAS');
  encabezar_(sh, 'Extintores con problemas (avisos por correo)', 'Una fila por problema detectado en un extintor. Todos los problemas van juntos en un solo correo a SITIOS_INC › CORREOS_FALLA: a las 6 h del día siguiente a que aparecen y, mientras ESTADO = Abierta, cada 3 días. Para cerrarla: «Marcar resuelto» en el portal o en la aplicación (o ESTADO = Resuelta acá, con la fecha en RESUELTO).', INC.H_FAL,
    ['Lo pone el sistema.', 'Día que se detectó.', 'Código del establecimiento.', 'Lugar.', 'Extintor (EXTINTORES › ID).', 'Lo que se marcó.', 'Quién lo detectó.', 'Control que lo detectó.', 'Abierta · Resuelta', 'Último correo en que fue.', 'Cantidad de correos.', 'Día que se resolvió.', 'Quién lo marcó resuelto.', 'Qué se hizo.', 'Lo pone el sistema.', 'Día en que se avisó el cierre.'], [0, 9, 10, 14, 15]);
  lista_(sh, 8, 2000, ['Abierta', 'Resuelta']); [2, 10, 12, 16].forEach(c => sh.getRange(6, c, 2000, 1).setNumberFormat('dd/mm/yyyy'));
  sh.setColumnWidth(6, 320); sh.setColumnWidth(15, 320);
  return sh;
}
const incFallasTodas_ = () => { try { return incLeer_('FALLAS', INC.H_FAL).filter(f => f.ID); } catch (x) { return []; } };
const incFallasAbiertas_ = () => incFallasTodas_().filter(f => !/^resuel/i.test(f.ESTADO || ''));
function incFechasFalla_(o) { ['FECHA', 'ULTIMO_AVISO', 'RESUELTO', 'CIERRE_AVISADO'].forEach(k => { if (o[k] && !(o[k] instanceof Date) && /^\d{4}-|\/\d{4}/.test(o[k])) o[k] = incFecha_(o[k]); }); return o; }
// Registra el problema (o lo suma al que ya está abierto). No manda correo: va en el resumen del día. Devuelve el texto para CONTROLES › AVISO_CORREO.
function incRegistrarFalla_(e, fallas, d) {
  const cod = limpio_(e.ESTABLECIMIENTO), para = incCorreosFalla_(cod, e.SITIO); if (!para.length) return '';
  const hoy = incHoy_(), ab = (incHojaFallas_(), incFallasAbiertas_()).find(f => f.ID_EXTINTOR === e.ID);
  const linea = incTxt_(incISO_(d.fecha) || hoy) + ' · ' + d.quien + ': ' + fallas.join('; ') + (d.obs ? ' (' + d.obs + ')' : '');
  const va = 'Va en el próximo correo (' + INC.HORA_RESUMEN + ' h) a ' + para.join(', ') + ', junto con los demás extintores con problemas.';
  if (ab) {
    const previos = String(ab.PROBLEMAS || '').split(' · '), nuevos = fallas.filter(f => previos.indexOf(f) < 0);
    const o = Object.assign({}, ab); delete o.fila; o.HISTORIAL = (linea + (o.HISTORIAL ? '\n' + o.HISTORIAL : '')).slice(0, 3000);
    if (nuevos.length) { o.PROBLEMAS = previos.concat(nuevos).filter(Boolean).join(' · '); o.ULTIMO_AVISO = ''; }   // problemas nuevos: vuelve a ir como novedad en el próximo correo
    incEscribir_('FALLAS', INC.H_FAL, ab.fila, incFechasFalla_(o));
    return nuevos.length ? va : 'Ya tenía un problema abierto desde el ' + incTxt_(incISO_(ab.FECHA)) + ': sigue en el correo cada ' + INC.DIAS_RECORDATORIO + ' días hasta que se marque resuelto.';
  }
  incEscribir_('FALLAS', INC.H_FAL, null, incFechasFalla_({ ID: 'FAL-' + cod + '-' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + '-' + e.ID.split('-').pop(), FECHA: incISO_(d.fecha) || hoy, ESTABLECIMIENTO: cod, SITIO: e.SITIO, ID_EXTINTOR: e.ID,
    PROBLEMAS: fallas.join(' · '), DETECTO: d.quien, ID_CONTROL: d.id, ESTADO: 'Abierta', AVISOS: 0, HISTORIAL: linea }));
  CacheService.getScriptCache().remove('inc_tablero');
  return va;
}
// Problemas que surgen del INVENTARIO (sin esperar el control): carga vencida, prueba hidráulica vencida y estado Sobrecarga, Recargar
// o Fuera de servicio. Solo en los establecimientos con CORREOS_FALLA (HMH). Abre o completa el problema del extintor en FALLAS. (14/10/2026)
function incFallasInventario_() {
  const hoy = incHoy_(), E = incLeer_('EXTINTORES', INC.H_EXT).filter(e => !/baja/i.test(e.ESTADO || '')), ab = incFallasAbiertas_(), con = {}; let n = 0;
  E.forEach(e => {
    const cod = limpio_(e.ESTABLECIMIENTO); if (!(cod in con)) con[cod] = incCorreosFalla_(cod, e.SITIO).length > 0; if (!con[cod]) return;
    const vto = incISO_(e.VTO_CARGA), ph = incISO_(e.PRUEBA_HIDRAULICA_VENCE), probs = [];
    if (vto && vto < hoy) probs.push('Carga vencida');
    if (!vto) probs.push('Sin dato del vencimiento de la carga (revisar la tarjeta)');
    if (ph && ph < hoy) probs.push('Prueba hidráulica vencida');
    if (INC_ESTADO_FALLA.test(e.ESTADO || '')) probs.push('Estado: ' + e.ESTADO);
    if (!probs.length) return;
    const f = ab.find(z => z.ID_EXTINTOR === e.ID), previos = f ? String(f.PROBLEMAS || '').split(' · ') : [];
    if (probs.every(p => previos.indexOf(p) >= 0)) return;
    incRegistrarFalla_(e, probs, { quien: 'Inventario (vencimiento o estado)', fecha: hoy, obs: '', fotos: {}, id: 'INVENTARIO' }); n++;
  });
  return n;
}
// Extintores que vencen en los próximos 30 días (carga o prueba hidráulica), para el correo
function incPorVencer_(cod, E) {
  const hoy = incHoy_(), lim = incSumarDias_(hoy, INC.DIAS_POR_VENCER);
  return E.filter(e => limpio_(e.ESTABLECIMIENTO) === cod && !/baja/i.test(e.ESTADO || '')).map(e => {
    const v = incISO_(e.VTO_CARGA), p = incISO_(e.PRUEBA_HIDRAULICA_VENCE), q = [];
    if (v && v >= hoy && v <= lim) q.push('Carga vence el ' + incTxt_(v)); if (p && p >= hoy && p <= lim) q.push('Prueba hidráulica vence el ' + incTxt_(p));
    return q.length ? { e: e, txt: q.join(' · '), fecha: [v, p].filter(x => x && x >= hoy && x <= lim).sort()[0] } : null; }).filter(Boolean).sort((a, b) => a.fecha.localeCompare(b.fecha));
}
// Correo único de un establecimiento con todos los extintores con problemas
function incMailResumen_(cod, para, nuevos, siguen, resueltos, E, porVencer) {
  porVencer = porVencer || [];
  const nom = (pEstablecimientos_().filas.find(r => limpio_(r.v[0]) === cod) || { v: [cod, cod] }).v[1], hoy = incHoy_();
  const esc_ = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ext = id => E.find(x => x.ID === id) || { ID: id }, dias = f => Math.round((new Date(hoy + 'T12:00:00') - new Date((incISO_(f.FECHA) || hoy) + 'T12:00:00')) / 864e5);
  const nombre = e => (e.NRO_EXTINTOR ? 'N.º ' + e.NRO_EXTINTOR + ' · ' : '') + e.ID, ubic = e => [/^(baja|alta)$/i.test(e.PLANTA || '') ? 'Planta ' + String(e.PLANTA).toLowerCase() : e.PLANTA, e.SECTOR, e.UBICACION].filter(Boolean).join(' · ') || 's/d';
  const venc = e => 'Carga: ' + (incISO_(e.VTO_CARGA) ? (incISO_(e.VTO_CARGA) < hoy ? 'vencida el ' : 'hasta ') + incTxt_(incISO_(e.VTO_CARGA)) : 'sin dato') + ' · Prueba hidráulica: ' + (incISO_(e.PRUEBA_HIDRAULICA_VENCE) ? (incISO_(e.PRUEBA_HIDRAULICA_VENCE) < hoy ? 'vencida el ' : 'hasta ') + incTxt_(incISO_(e.PRUEBA_HIDRAULICA_VENCE)) : 'sin dato');
  const fotos = e => INC.FOTOS.filter(f => /^http/.test(String(e[f[0]] || ''))).map(f => '<a href="' + e[f[0]] + '">' + f[1] + '</a>').join(' · ');
  const th = 'style="text-align:left;padding:6px 8px;background:#EEF4F6;color:#4F616B;font-size:12px"', td = 'style="padding:6px 8px;border-top:1px solid #E4EBEE;vertical-align:top;font-size:13px"';
  const tabla = (L, extra) => '<table style="border-collapse:collapse;width:100%;margin:4px 0 14px"><tr><th ' + th + '>Extintor</th><th ' + th + '>Ubicación</th><th ' + th + '>Problemas</th><th ' + th + '>' + extra[0] + '</th></tr>' +
    L.map(f => { const e = ext(f.ID_EXTINTOR); return '<tr><td ' + td + '><b>' + esc_(nombre(e)) + '</b><br><span style="color:#4F616B">' + esc_([e.TIPO, e.AGENTE, e.CAPACIDAD_KG ? e.CAPACIDAD_KG + ' kg' : ''].filter(Boolean).join(' · ')) + (e.NRO_INVENTARIO ? ' · inv. ' + esc_(e.NRO_INVENTARIO) : '') + '</span></td>' +
      '<td ' + td + '>' + esc_(ubic(e)) + '</td><td ' + td + '><b>' + esc_(String(f.PROBLEMAS || '').split(' · ').join(', ')) + '</b><br><span style="font-size:12px;color:#4F616B">' + esc_(venc(e)) + '</span>' + (fotos(e) ? '<br><span style="font-size:12px">' + fotos(e) + '</span>' : '') + '</td><td ' + td + '>' + extra[1](f) + '</td></tr>'; }).join('') + '</table>';
  const tot = nuevos.length + siguen.length;   // (porVencer va aparte: todavía no son problemas)
  const asunto = cod + ' · Extintores con problemas: ' + (tot ? tot + ' sin resolver' + (nuevos.length ? ' (' + nuevos.length + (nuevos.length > 1 ? ' nuevos)' : ' nuevo)') : '') : 'todos resueltos') + (resueltos.length ? ' · ' + resueltos.length + ' resuelto' + (resueltos.length > 1 ? 's' : '') : '');
  // Texto del correo (pedido de Belén 14/10/2026): saludo, motivo, detalle y cierre; tono cordial, sin la frase de cada cuántos días llega
  const saludo = 'Buenos días:';
  const motivo = nuevos.length ? 'Les escribo para informarles cuáles son los extintores del ' + nom + ' que presentan problemas que dificultan o impiden su uso.'
    : siguen.length ? 'Les escribo para recordarles cuáles son los extintores del ' + nom + ' que siguen con problemas que dificultan o impiden su uso.'
    : 'Les escribo para informarles que los siguientes extintores del ' + nom + ' quedaron resueltos.';
  const detalle = tot ? 'Abajo va el detalle de cada uno' + (nuevos.length && siguen.length ? ', separados entre los nuevos y los que siguen pendientes' : '') + (resueltos.length ? ', y también los que ya quedaron resueltos' : '') + '. La información surge de los vencimientos del inventario (carga y prueba hidráulica) y de lo registrado en los controles.'
    : 'Abajo va el detalle.';
  const pedido = tot ? 'Les pido, por favor, su revisión y la reposición, recarga o reparación que corresponda, y que me avisen cuando cada uno quede resuelto.' : 'Muchas gracias por la gestión.';
  const cierre = 'Quedo a disposición por cualquier consulta.', saludoFinal = 'Saludos cordiales,';
  const intro = [motivo, detalle, pedido].join(' ');
  const norma = 'Los extintores deben mantenerse en condiciones de uso, a la vista y con acceso libre (Ley 19.587; Dto. 351/79, cap. 18).';
  const html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#33434C;max-width:760px"><p>' + esc_(saludo) + '</p><p>' + esc_(motivo) + '</p><p>' + esc_(detalle) + '</p><p>' + esc_(pedido) + '</p>' +
    (nuevos.length ? '<p style="margin:14px 0 4px"><b>Nuevos (' + nuevos.length + ')</b></p>' + tabla(nuevos, ['Detectado', f => esc_(incTxt_(incISO_(f.FECHA)))]) : '') +
    (siguen.length ? '<p style="margin:14px 0 4px"><b>Siguen sin resolver (' + siguen.length + ')</b></p>' + tabla(siguen.sort((a, b) => dias(b) - dias(a)), ['Hace', f => '<b>' + dias(f) + (dias(f) === 1 ? ' día' : ' días') + '</b><br><span style="color:#4F616B">desde el ' + esc_(incTxt_(incISO_(f.FECHA))) + '</span>']) : '') +
    (porVencer.length ? '<p style="margin:14px 0 4px"><b>Vencen en los próximos ' + INC.DIAS_POR_VENCER + ' días (' + porVencer.length + ')</b></p><table style="border-collapse:collapse;width:100%;margin:4px 0 14px"><tr><th ' + th + '>Extintor</th><th ' + th + '>Ubicación</th><th ' + th + '>Vencimiento</th></tr>' +
      porVencer.map(x => '<tr><td ' + td + '><b>' + esc_(nombre(x.e)) + '</b></td><td ' + td + '>' + esc_(ubic(x.e)) + '</td><td ' + td + '>' + esc_(x.txt) + '</td></tr>').join('') + '</table>' : '') +
    (resueltos.length ? '<p style="margin:14px 0 4px"><b>Resueltos (' + resueltos.length + ')</b></p>' + tabla(resueltos, ['Resuelto', f => esc_(incTxt_(incISO_(f.RESUELTO))) + (f.RESOLUCION ? '<br><span style="color:#4F616B">' + esc_(f.RESOLUCION) + '</span>' : '')]) : '') +
    '<p>' + esc_(cierre) + '</p><p>' + esc_(saludoFinal) + '<br>Servicio de Higiene y Seguridad Laboral · HZT / HMH</p><p style="color:#4F616B;font-size:12px">' + esc_(norma) + '</p>' +
    '<p><img src="cid:logo" alt="HySL · Hospitales más seguros para las personas" style="width:220px"></p></div>';
  const lin = f => { const e = ext(f.ID_EXTINTOR); return '- ' + nombre(e) + ' · ' + ubic(e) + ': ' + String(f.PROBLEMAS || '').split(' · ').join(', ') + ' (' + venc(e) + ')'; };
  const texto = saludo + '\n\n' + motivo + '\n\n' + detalle + '\n\n' + pedido + (nuevos.length ? '\n\nNuevos:\n' + nuevos.map(lin).join('\n') : '') + (siguen.length ? '\n\nSiguen sin resolver:\n' + siguen.map(f => lin(f) + ' (hace ' + dias(f) + ' días)').join('\n') : '') +
    (porVencer.length ? '\n\nVencen en los próximos ' + INC.DIAS_POR_VENCER + ' días:\n' + porVencer.map(x => '- ' + nombre(x.e) + ' · ' + ubic(x.e) + ': ' + x.txt).join('\n') : '') +
    (resueltos.length ? '\n\nResueltos:\n' + resueltos.map(lin).join('\n') : '') + '\n\n' + cierre + '\n\n' + saludoFinal + '\nServicio de Higiene y Seguridad Laboral · HZT / HMH\n\n' + norma;
  try {
    const op = { htmlBody: html, name: 'Higiene y Seguridad Laboral · HZT / HMH' };
    try { op.inlineImages = { logo: DriveApp.getFileById(DGM_LOGO_PIE).getBlob() }; } catch (x) { op.htmlBody = html.replace(/<p><img[^>]*><\/p>/, ''); }
    const propia = String(Session.getEffectiveUser().getEmail()).toLowerCase();
    if (INC.REMITENTE.toLowerCase() !== propia) { if (GmailApp.getAliases().map(a => a.toLowerCase()).indexOf(INC.REMITENTE.toLowerCase()) >= 0) op.from = INC.REMITENTE; else op.replyTo = INC.REMITENTE; }
    if (typeof PAUSA_CORREOS !== 'undefined' && PAUSA_CORREOS) return 'Correos pausados (no se envió)';
    GmailApp.sendEmail(para.join(','), asunto, texto, op);
    return 'Enviado ' + Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm') + ' a ' + para.join(', ');
  } catch (err) { return 'No se pudo enviar: ' + (err.message || err); }
}
// Activador diario (6 h): arma y manda el correo único de cada establecimiento. fuerza = true lo manda aunque no toque (botón del portal).
function resumenFallasIncendio() { soloInterno_(arguments); return resumenFallasIncendio_.apply(null, arguments); }
function resumenFallasIncendio_(fuerza) {
  if (!PropertiesService.getScriptProperties().getProperty(INC.P_LIBRO)) return { ok: false, mensaje: 'Módulo no instalado.' };
  incHojaFallas_(); try { incFallasInventario_(); } catch (e) { Logger.log('Inventario: ' + e.message); }   // vencidos y estados del inventario, sin esperar el control
  const hoy = incHoy_(), lim = incSumarDias_(hoy, -INC.DIAS_RECORDATORIO), E = incLeer_('EXTINTORES', INC.H_EXT), F = incFallasTodas_(), props = PropertiesService.getScriptProperties(), out = [];
  const cods = F.map(f => limpio_(f.ESTABLECIMIENTO)).concat(E.map(e => limpio_(e.ESTABLECIMIENTO))).filter((c, i, a) => c && a.indexOf(c) === i && incCorreosFalla_(c, '').length);
  cods.forEach(cod => {
    const mias = F.filter(f => limpio_(f.ESTABLECIMIENTO) === cod), abiertas = mias.filter(f => !/^resuel/i.test(f.ESTADO || ''));
    const nuevos = abiertas.filter(f => !incISO_(f.ULTIMO_AVISO)), siguen = abiertas.filter(f => incISO_(f.ULTIMO_AVISO)), resueltos = mias.filter(f => /^resuel/i.test(f.ESTADO || '') && !incISO_(f.CIERRE_AVISADO) && incISO_(f.ULTIMO_AVISO));
    const ult = props.getProperty('INC_RESUMEN_' + cod) || '', pv = incPorVencer_(cod, E), pvYa = JSON.parse(props.getProperty('INC_PV_' + cod) || '[]'), pvNuevos = pv.filter(x => pvYa.indexOf(x.e.ID + '|' + x.txt) < 0);
    const toca = nuevos.length || resueltos.length || pvNuevos.length || (abiertas.length && (!ult || ult <= lim)) || (fuerza === true && (abiertas.length || resueltos.length || pv.length));
    if (!toca) return;
    const para = incCorreosFalla_(cod, (abiertas[0] || resueltos[0] || {}).SITIO); if (!para.length) return;
    const r = incMailResumen_(cod, para, nuevos, siguen, resueltos, E, pv); out.push(cod + ': ' + r);
    if (!/^Enviado/.test(r)) return;
    props.setProperty('INC_RESUMEN_' + cod, hoy); props.setProperty('INC_PV_' + cod, JSON.stringify(pv.map(x => x.e.ID + '|' + x.txt)));
    abiertas.forEach(f => { const o = Object.assign({}, f); delete o.fila; o.ULTIMO_AVISO = hoy; o.AVISOS = (Number(o.AVISOS) || 0) + 1; incEscribir_('FALLAS', INC.H_FAL, f.fila, incFechasFalla_(o)); });
    resueltos.forEach(f => { const o = Object.assign({}, f); delete o.fila; o.CIERRE_AVISADO = hoy; incEscribir_('FALLAS', INC.H_FAL, f.fila, incFechasFalla_(o)); });
  });
  Logger.log(out.length ? out.join('\n') : 'Hoy no tocaba mandar el correo de extintores.');
  return { ok: true, enviados: out };
}
function recordarFallasIncendio() { soloInterno_(arguments); return resumenFallasIncendio_(); }   // nombre anterior del activador
// Marcar resuelto (portal: HyS; aplicación: SOMI, Melani). El cierre va en el próximo correo (sección «Resueltos»).
function incResolverFalla_(x, quien, codPermitido) {
  const f = incFallasAbiertas_().find(z => z.ID === x.ID || z.ID_EXTINTOR === x.ID_EXTINTOR); if (!f) {   // 29/12/2026: si ya se marcó como resuelto hoy (se cortó la señal y se reintenta), no se frena el «Todo OK»
    const ya = incLeer_('FALLAS', INC.H_FAL).find(z => (z.ID === x.ID || z.ID_EXTINTOR === x.ID_EXTINTOR) && z.ESTADO === 'Resuelta' && incISO_(z.RESUELTO) === incISO_(incHoy_()) && (!codPermitido || limpio_(z.ESTABLECIMIENTO) === codPermitido));
    return ya ? { ok: true, aviso: '', yaEstaba: true } : { ok: false, mensaje: 'Ese extintor no tiene problemas abiertos.' }; }
  if (codPermitido && limpio_(f.ESTABLECIMIENTO) !== codPermitido) return { ok: false, mensaje: 'Ese extintor no es de este establecimiento.' };
  const o = Object.assign({}, f); delete o.fila;
  Object.assign(o, { ESTADO: 'Resuelta', RESUELTO: incHoy_(), RESUELTO_POR: quien, RESOLUCION: limpio_(x.RESOLUCION) });
  if (!incISO_(f.ULTIMO_AVISO)) o.CIERRE_AVISADO = incHoy_();   // nunca se había avisado: no hace falta avisar el cierre
  o.HISTORIAL = (incTxt_(incHoy_()) + ' · Resuelto por ' + quien + (o.RESOLUCION ? ': ' + o.RESOLUCION : '') + (o.HISTORIAL ? '\n' + o.HISTORIAL : '')).slice(0, 3000);
  incEscribir_('FALLAS', INC.H_FAL, f.fila, incFechasFalla_(o)); CacheService.getScriptCache().remove('inc_tablero');
  return { ok: true, aviso: incISO_(f.ULTIMO_AVISO) ? 'El cierre va en el próximo correo (' + INC.HORA_RESUMEN + ' h).' : '' };
}
// Ejecutar una vez desde el editor: da el permiso de Gmail, crea la hoja FALLAS y el activador diario del correo (6 h). No envía nada.
function prepararAvisosIncendio() { soloInterno_(arguments);
  incHojaFallas_();
  ScriptApp.getProjectTriggers().filter(t => ['recordarFallasIncendio', 'resumenFallasIncendio'].indexOf(t.getHandlerFunction()) >= 0).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('resumenFallasIncendio').timeBased().everyDays(1).atHour(INC.HORA_RESUMEN).create();
  const propia = Session.getEffectiveUser().getEmail(), alias = GmailApp.getAliases();
  const ok = INC.REMITENTE.toLowerCase() === String(propia).toLowerCase() || alias.map(a => a.toLowerCase()).indexOf(INC.REMITENTE.toLowerCase()) >= 0;
  const t = 'Listo: hoja FALLAS y correo diario de extintores con problemas (' + INC.HORA_RESUMEN + ' h, todos juntos). ' + (ok ? 'Sale desde ' + INC.REMITENTE + '.' : 'Va a salir desde ' + propia + ' con respuesta a ' + INC.REMITENTE + ' (no está en Gmail › «Enviar correo como»). Habilitadas: ' + (alias.join(', ') || 'ninguna'));
  Logger.log(t); return t;
}

// HyS verifica lo que agregaron o cambiaron desde la aplicación o MIPyV (ids: lista de ID de extintores)
function incVerificar_(ids, quien) {
  const L = incLeer_('EXTINTORES', INC.H_EXT), sh = pInc_().getSheetByName('EXTINTORES'), col = INC.H_EXT.indexOf('VERIFICACION') + 1; let n = 0;
  (ids || []).forEach(id => { const e = L.find(o => o.ID === id); if (e && /^pendiente/i.test(e.VERIFICACION)) { sh.getRange(e.fila, col).setValue('Verificado ' + incTxt_(incHoy_()) + ' · ' + quien); n++; } });
  CacheService.getScriptCache().remove('inc_tablero');
  return { ok: true, verificados: n };
}
// Control mensual de un extintor: 5 verificaciones; las fotos son opcionales (29/12/2026, pedido de Belén). Actualiza el último control del extintor.
function incControlGuardar_(x, quien, codPermitido) {
  // Envío de MIPyV con id_origen: el control queda con ese ID; si la aplicación reintenta, no se duplica (29/10/2026)
  const idOrigen = String(x.id_origen || '').replace(/[^\w\-]/g, '');
  if (idOrigen && incLeer_('CONTROLES', INC.H_CON).some(c => c.ID === 'CTL-' + idOrigen)) return { ok: true, duplicado: true, id: 'CTL-' + idOrigen };
  const L = incLeer_('EXTINTORES', INC.H_EXT), e = L.find(o => o.ID === x.ID_EXTINTOR);
  if (!e) return { ok: false, codigo: 'no_existe', mensaje: x.ID_EXTINTOR ? 'Ese equipo (' + x.ID_EXTINTOR + ') ya no está en la lista: lo dieron de baja o lo borraron. Actualizá la lista.' : 'Elegí un equipo de la lista.' };
  if (/baja/i.test(e.ESTADO || '')) return { ok: false, codigo: 'no_existe', mensaje: 'Ese equipo (' + e.ID + ') está dado de baja: no se controla.' };
  if (codPermitido && limpio_(e.ESTABLECIMIENTO) !== codPermitido) return { ok: false, codigo: 'lugar', mensaje: 'Ese equipo no es de este establecimiento.' };
  // Hidrantes y pulsadores (24/11/2026): sus 5 verificaciones y problemas; sin vencimientos; si algo está mal, al menos una foto (hasta 5)
  const eq = incEq_(e), esExt = eq === 'Extintor', CH = esExt ? INC.CHEQUEOS : INC_EQ[eq].chequeos, FOT = esExt ? INC.FOTOS : INC_EQ.FOTO, PROBS = esExt ? INC.PROBLEMAS : INC_EQ[eq].problemas;
  // «Todo OK» (19/10/2026): control rápido de un solo toque, sin fotos. Las 5 verificaciones son «Sí», sin problemas, y se conservan los vencimientos cargados.
  // No se acepta si la carga está vencida: ese caso va por el control completo (vencimiento, problemas y fotos).
  const todoOk = x.todoOk === true || x.todoOk === 'true';
  if (todoOk) { CH.forEach(c => x[c[0]] = 'Sí'); x.PROBLEMAS = [];
    if (esExt) { x.VTO_CARGA = incISO_(e.VTO_CARGA) || ''; x.PRUEBA_HIDRAULICA_VENCE = incISO_(e.PRUEBA_HIDRAULICA_VENCE) || 's/d (revisar)';
      const f0 = incISO_(x.FECHA) || incHoy_(); if (!x.VTO_CARGA || x.VTO_CARGA < f0) return { ok: false, codigo: 'datos', mensaje: 'La carga está vencida o sin fecha: hacé el control completo de abajo, con la fecha de la tarjeta.' }; } }
  const faltan = CH.filter(c => !/^(Sí|No)$/.test(x[c[0]] || '')).map(c => c[1]); if (faltan.length) return { ok: false, codigo: 'datos', mensaje: 'Falta responder: ' + faltan.join(', ') + '.' };
  const cod = limpio_(e.ESTABLECIMIENTO), fecha = incISO_(x.FECHA) || incHoy_(), sub = ['Controles', fecha.slice(0, 7)], et = e.ID + (e.NRO_EXTINTOR ? (esExt ? ' puesto ' + e.NRO_EXTINTOR : ' ' + incEqNro_(e)) : '') + ' · ' + e.SITIO;
  // Vencimientos: fechas entre 2000 y 2040 (antes de guardar las fotos, para no dejar fotos sueltas si hay que corregir)
  if (esExt && !todoOk) for (const [k, nom] of [['VTO_CARGA', 'El vencimiento de la carga'], ['PRUEBA_HIDRAULICA_VENCE', 'El vencimiento de la prueba hidráulica']]) {
    const v = x[k]; if (!v || /^s\/d/i.test(String(v))) continue; if (!incFechaOk_(incISO_(v))) return { ok: false, codigo: 'fecha', mensaje: nom + ' tiene que ser una fecha entre 2000 y 2040. Revisá el año en la tarjeta.' };
  }
  // Vencimientos leídos en el control (pedido de Belén 14/10/2026): carga obligatoria (de la tarjeta), prueba hidráulica si figura
  const vto = !esExt ? '' : /^s\/d/i.test(x.VTO_CARGA || '') ? '' : incISO_(x.VTO_CARGA) || '', ph = !esExt ? '' : /^s\/d/i.test(x.PRUEBA_HIDRAULICA_VENCE || '') ? 's/d (revisar)' : incISO_(x.PRUEBA_HIDRAULICA_VENCE) || '';
  if (esExt && !vto && !/^s\/d/i.test(x.VTO_CARGA || '')) return { ok: false, codigo: 'fecha', mensaje: 'Falta el vencimiento de la carga (está en la tarjeta del extintor). Si no se lee, marcá «No se lee».' };
  const probs = (Array.isArray(x.PROBLEMAS) ? x.PROBLEMAS : String(x.PROBLEMAS || '').split(' · ')).map(limpio_).filter(p => PROBS.indexOf(p) >= 0);
  if (esExt && vto && vto < fecha && probs.indexOf('Carga vencida') < 0) probs.push('Carga vencida');
  if (esExt && !vto && probs.indexOf('Sin tarjeta (marbete) o ilegible') < 0) probs.push('Sin tarjeta (marbete) o ilegible');
  const res = CH.every(c => x[c[0]] === 'Sí') && !probs.length ? 'Conforme' : 'Con observaciones';
  // Fotos (28/12/2026, pedido de Belén: «si está ok, no debe volver a pedir las fotos»): si no se mandan, quedan las guardadas.
  // Regla de Belén (28 y 29/12/2026): las fotos del extintor se cargan una vez, en el alta; en el control son siempre opcionales, también con una falla. En hidrantes y pulsadores, con una falla sigue haciendo falta una.
  const mal = res !== 'Conforme' || (!!x.ESTADO && x.ESTADO !== 'Operativo'), sinFoto = mal && !esExt ? FOT.filter(f => !(x.fotos && x.fotos[f[0]])).map(f => f[1]) : [];
  if (sinFoto.length) return { ok: false, codigo: 'datos', mensaje: 'Hay algo mal en este equipo y falta la foto (al menos una, hasta 5).' };
  const fotos = {}; if (!todoOk) FOT.forEach(f => { if (x.fotos && x.fotos[f[0]]) fotos[f[0]] = incFoto_(cod, x.fotos[f[0]], sub, et + ' · ' + f[1]); });
  const c = { ID: idOrigen ? 'CTL-' + idOrigen : 'CTL-' + cod + '-' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + Math.random().toString(36).slice(2, 4).toUpperCase(), FECHA: incFecha_(fecha), ESTABLECIMIENTO: cod, SITIO: e.SITIO,
    ID_EXTINTOR: e.ID, RESULTADO: res, OBSERVACIONES: limpio_(x.OBSERVACIONES) || (todoOk ? 'Todo OK (control rápido, sin fotos)' : !mal && !Object.keys(fotos).length ? 'Todo OK (sin fotos)' : ''), QUIEN: quien, CARGADO: new Date(), ESTADO: 'Vigente', PROBLEMAS: probs.join(' · '),
    VTO_CARGA: !esExt ? INC_EQ.NC : vto ? incFecha_(vto) : 's/d (no se lee)', PRUEBA_HIDRAULICA_VENCE: !esExt ? INC_EQ.NC : ph && ph !== 's/d (revisar)' ? incFecha_(ph) : ph };
  CH.forEach(k => c[k[0]] = x[k[0]]); Object.assign(c, fotos);
  // Aviso por correo si el equipo quedó con algo que dificulta o impide su uso (por ahora, HMH: SOMI y Mantenimiento)
  const fallas = incFallas_(x, probs, x.ESTADO && INC.ESTADOS.indexOf(x.ESTADO) >= 0 ? x.ESTADO : '', esExt ? null : CH);
  if (fallas.length) c.AVISO_CORREO = incRegistrarFalla_(Object.assign({}, e, x.ESTADO ? { ESTADO: x.ESTADO } : {}), fallas, { quien: quien, fecha: fecha, obs: c.OBSERVACIONES, fotos: fotos, id: c.ID });
  incEscribir_('CONTROLES', INC.H_CON, null, c);
  const o = Object.assign({}, e); delete o.fila;
  const ultimo = !o.ULTIMO_CONTROL || incISO_(o.ULTIMO_CONTROL) <= fecha;   // un control atrasado que llega después no pisa los datos del más nuevo (29/12/2026)
  if (ultimo) Object.assign(o, { ULTIMO_CONTROL: incFecha_(fecha), RESULTADO_CONTROL: res + (c.OBSERVACIONES ? ': ' + c.OBSERVACIONES : '') }, fotos);
  if (ultimo && x.ESTADO && INC.ESTADOS.indexOf(x.ESTADO) >= 0) o.ESTADO = x.ESTADO;
  if (vto && (ultimo || !incISO_(e.VTO_CARGA))) o.VTO_CARGA = vto;
  if (ph && (incISO_(ph) ? ultimo || !incISO_(e.PRUEBA_HIDRAULICA_VENCE) : !incISO_(e.PRUEBA_HIDRAULICA_VENCE))) o.PRUEBA_HIDRAULICA_VENCE = ph;   // «no se lee» no borra una fecha ya cargada
  incAnotarCambio_(o, e, quien + ' (control)', '');   // si el control cambió el vencimiento, queda en CAMBIOS
  ['VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE'].forEach(k => { if (o[k] && /^\d{4}-/.test(o[k])) o[k] = incFecha_(o[k]); });
  o.ACTUALIZADO = new Date(); incEscribir_('EXTINTORES', INC.H_EXT, e.fila, o);
  CacheService.getScriptCache().remove('inc_tablero');
  return { ok: true, id: c.ID, resultado: res, aviso: c.AVISO_CORREO || '' };
}

// ------------------------------------------------------------------ ENTRADA DEL PORTAL (clave de Higiene y Seguridad): acciones «p_inc_…»
function incPortal_(accion, x) {
  if (!PropertiesService.getScriptProperties().getProperty(INC.P_LIBRO)) return { ok: false, instalado: false, mensaje: 'El módulo 10 todavía no está instalado: en el editor de Apps Script, ejecutá una vez construirModuloIncendio() y después importarExtintoresIncendio().' };
  const quien = x.quien || 'Belén Pellegrini (portal)';
  switch (accion) {
    case 'p_inc_tablero': return incTablero_(x.fresco);
    case 'p_inc_detalle': return incDetalle_(x.cod, x.sitio);
    case 'p_inc_ext_guardar': return conLock_(() => incExtGuardar_(x, quien));
    case 'p_inc_intercambiar': return conLock_(() => incIntercambiar_(x.A, x.B, quien));   // 10/12/2026
    case 'p_inc_control': return conLock_(() => incControlGuardar_(x, quien));
    case 'p_inc_verificar': return conLock_(() => incVerificar_(x.ids, quien));
    case 'p_inc_resolver': return conLock_(() => incResolverFalla_(x, quien));
    case 'p_inc_resumen': return conLock_(() => resumenFallasIncendio_(true));   // botón «Mandar el correo ahora»
    case 'p_inc_notas': return incnListar_();   // lugares con extintores vencidos y sus notas (IncendioNotas.gs, 07/11/2026)
    case 'p_inc_nota': return conLock_(() => incnNota_(x));   // genera el borrador de la nota interna de un lugar
    case 'p_inc_etiq': return incqListar_();   // etiquetas QR: estado por extintor (IncendioEtiquetas.gs, 07/11/2026)
    case 'p_inc_etiq_hoja': return incqHojaHtml_(x.ids);   // hoja A4 para imprimir (10 etiquetas)
    case 'p_inc_etiq_marcar': return conLock_(() => incqMarcar_(x.ids, x.accion, quien));   // «Ya las imprimí» · «No hace falta»
    case 'p_inc_ubic': return incuListar_();   // revisión de ubicaciones del HMH (IncendioUbicaciones.gs, 07/11/2026)
    case 'p_inc_ubic_guardar': return conLock_(() => incuGuardar_(x, quien));   // Queda acá · Mover a…
    case 'p_inc_ubic_movido': return conLock_(() => incuMovido_(x.id, quien));   // Ya lo movieron: actualiza el extintor
    case 'p_inc_ubic_lista': return incuListaHtml_();   // lista para SOMI o Mantenimiento
    case 'p_inc_rechazos': return { ok: true, rechazos: incRechazos_(x.cod, !!x.todos) };   // cargas que no entraron (10/12/2026)
    case 'p_inc_rechazo_visto': return conLock_(() => incRechazoVisto_(x.ids, quien));
  }
  const r = typeof incSrvPortal_ === 'function' ? incSrvPortal_(accion, x, quien) : null; if (r) return r;
  return { ok: false, error: 'Acción desconocida.' };
}

// ------------------------------------------------------------------ «MI ESTABLECIMIENTO» (DNI y clave personal, módulo «Incendio» en ACCESOS): acciones «i_…»
// Desde Código.gs › doPost, después de validar acceso y módulo: ver los extintores del establecimiento, cargar el control mensual
// y agregar un extintor que no está en la lista (con todos sus datos y las 3 fotos).
function incRed_(d, acc) {
  if (!PropertiesService.getScriptProperties().getProperty(INC.P_LIBRO)) return { ok: false, mensaje: 'El módulo de incendio todavía no está habilitado.' };
  const x = d.datos || {}, cod = limpio_(d.est);
  // MIPyV (29/10/2026): acceso de servicio «MIPyV». Lo carga el operario de MIPyV (Javier Tramaleo); su nombre viene en x.operario.
  // Solo puede ver la lista, cargar controles y agregar o corregir extintores (no marca resueltos ni carga novedades).
  const esMipyv = !!(acc && acc.servicio && sinTildes_(acc.servicio) === sinTildes_(INC.SERVICIO_MIPYV));
  if (esMipyv) {
    if (!/^i_(datos|fotos|control|ext_alta|ext_editar)$/.test(d.accion)) return { ok: false, codigo: 'permiso', mensaje: 'Desde MIPyV solo se cargan controles y extintores.' };
    x.quien = limpio_(x.operario || 'Operario MIPyV') + (limpio_(x.operario_acompanante) ? ' (con ' + limpio_(x.operario_acompanante) + ')' : '') + ' · MIPyV';
  }
  // Empresas de servicio (SOMI, MAREM): cada registro lleva quién lo hizo (DNI cruzado con la base de personal) · IncendioServicios.gs
  if (!esMipyv && acc && acc.servicio && /^i_(control|ext_alta|ext_editar|resolver|recorrida|novedad|nov_resolver)$/.test(d.accion)) {
    const idn = incSrvIdentidad_(x.identidad, acc, cod); if (!idn.ok) return idn; x.quien = idn.quien;
  }
  const quien = x.quien || 'Mi establecimiento';
  // Permisos de «7 · Incendio» (26/11/2026): cargar equipos, control mensual y novedades (Accesos.gs › accIncPermisos_). MIPyV conserva lo suyo.
  // MIPyV: desde el 27/11/2026 solo controlaba; el 26/12/2026 Belén pidió que Paulo cargue los que faltan. Se decide sin tocar el código, en BASE COMÚN › ACCESOS,
  // fila «MIPyV», columna INCENDIO: «Altas, Control, Novedades» = la app MIP puede cargar extintores nuevos; vacía = solo controla.
  const P = !acc || !acc.inc ? { alta: true, control: true, novedades: true } : acc.inc;
  const NO = q => ({ ok: false, codigo: 'permiso', mensaje: q });
  if (/^i_(control|ext_editar|resolver)$/.test(d.accion) && !P.control) return NO('Tu acceso no incluye el control mensual de los equipos. Consultá con Higiene y Seguridad.');
  if (/^i_(recorrida|novedad|nov_resolver)$/.test(d.accion) && !P.novedades) return NO('Tu acceso no incluye cargar novedades. Consultá con Higiene y Seguridad.');
  switch (d.accion) {
    case 'i_datos': { const r = incDetalle_(cod); r.controles = r.controles.slice(0, 40); r.puedeResolver = incSrvPuedeResolver_(acc); r.permisos = P; r.puedeAgregar = !!P.alta; return r; }
    case 'i_fotos': return typeof incFotos_ === 'function' ? incFotos_(x, cod) : { ok: false, mensaje: 'No se pudieron leer las fotos.' };   // fotos guardadas del equipo, para verlas al controlar (25/11/2026)
    case 'i_control': return conLock_(() => x.reemplaza ? regCorregir_(cod, 'control', limpio_(x.reemplaza), !!(acc && acc.maestra), quien, () => incControlGuardar_(x, quien, cod), '', d._yo) : incControlGuardar_(x, quien, cod));   // «Corregir» desde «Mis registros» (30/11/2026)
    case 'i_resolver': if (!incSrvPuedeResolver_(acc)) return { ok: false, mensaje: 'Marcar como resuelto lo hacen SOMI, Melani o Higiene y Seguridad.' };
      return conLock_(() => incResolverFalla_(x, quien, cod));
    case 'i_ext_intercambiar': if (!P.alta) return { ok: false, mensaje: 'Intercambiar equipos de lugar lo hacen Higiene y Seguridad y los referentes.' };   // 10/12/2026
      return conLock_(() => incIntercambiar_(x.A, x.B, quien, cod));
    case 'i_ext_editar': return incRechazo_(conLock_(() => incExtGuardar_(Object.assign({}, x, { ESTABLECIMIENTO: cod }), quien, cod)), x, quien, cod, 'Corrección', esMipyv);
    case 'i_ext_alta': if (!P.alta) return incRechazo_(NO(esMipyv ? 'La carga de extintores nuevos desde la app MIP no está habilitada. Avisale a Higiene y Seguridad cuál falta.' : 'Los equipos nuevos (extintores, hidrantes y pulsadores) los cargan Higiene y Seguridad y los referentes. Si falta uno, avisale a Higiene y Seguridad.'), x, quien, cod, 'Alta', esMipyv);   // ACCESOS › INCENDIO (26/11/2026)
      if (incEq_({ EQUIPO: x.EQUIPO }) !== 'Extintor' && acc && acc.servicio) return { ok: false, codigo: 'permiso', mensaje: 'Los hidrantes y los pulsadores los agrega Higiene y Seguridad (Melani o Macarena). Vos podés hacer el control.' };   // 24/11/2026
      return incRechazo_(conLock_(() => incExtGuardar_(Object.assign({}, x, { ID: '', ESTABLECIMIENTO: cod }), quien, cod)), x, quien, cod, 'Alta', esMipyv);
  }
  const r = typeof incSrvRed_ === 'function' ? incSrvRed_(d, acc, cod, x, quien) : null; if (r) return r;
  return { ok: false, error: 'Acción desconocida.' };
}

// ====================================================================================================
// Fotos guardadas de un equipo de incendio (extintor, hidrante, pulsador)
// 25/11/2026 · Pedido de Belén: «la foto se carga una vez (a menos que se cambie de ubicación), pero debería verse siempre para asegurarse».
// Al abrir el control de un equipo en «Mi establecimiento», la aplicación pide sus fotos con la acción i_fotos (incRed_, más arriba).
// Las fotos están en Drive y son privadas: el sistema las manda como imagen reducida (dataURL, 800 px), guardada 6 horas en la caché.
// Solo devuelve fotos de equipos del establecimiento con el que se ingresó. No cambia nada en la planilla.
// ====================================================================================================

const INC_FOTOS_CAMPOS = [['FOTO_PANORAMICA', 'Panorámica'], ['FOTO_MARBETE', 'Marbete'], ['FOTO_INVENTARIO', 'N.º de inventario']];
const INC_FOTOS_MAX = 5;   // por campo (hidrantes y pulsadores: hasta 5 fotos en FOTO_PANORAMICA)

function incFotos_(x, cod) {
  const id = limpio_(x && x.id); if (!id) return { ok: false, mensaje: 'Falta indicar el equipo.' };
  const e = incLeer_('EXTINTORES', INC.H_EXT).find(z => limpio_(z.ID) === id && limpio_(z.ESTABLECIMIENTO) === limpio_(cod));
  if (!e) return { ok: false, mensaje: 'No se encontró el equipo en este establecimiento.' };
  const esExt = incEq_(e) === 'Extintor', fotos = [];
  INC_FOTOS_CAMPOS.forEach(([k, nom]) => {
    const ids = (String(e[k] || '').match(/[-\w]{25,}/g) || []).filter((v, i, a) => a.indexOf(v) === i).slice(0, INC_FOTOS_MAX);
    ids.forEach((fid, i) => fotos.push({ campo: k, nombre: (esExt ? nom : 'Foto') + (ids.length > 1 ? ' ' + (i + 1) : ''), img: incFotoChica_(fid) }));
  });
  return { ok: true, id: id, fotos: fotos };
}

// Imagen reducida de Drive como dataURL. Primero la miniatura de Drive (800 px); si no se puede, la miniatura chica de DriveApp.
function incFotoChica_(fid) {
  const k = 'inc_foto_' + fid, c = typeof cacheGet_ === 'function' ? cacheGet_(k) : null; if (c) return c;
  let u = '';
  try {
    const r = UrlFetchApp.fetch('https://drive.google.com/thumbnail?id=' + fid + '&sz=w800', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true, followRedirects: true });
    const b = r.getBlob(), t = b.getContentType() || '';
    if (r.getResponseCode() === 200 && /^image\//.test(t)) u = 'data:' + t + ';base64,' + Utilities.base64Encode(b.getBytes());
  } catch (e) {}
  if (!u) { try { const b = DriveApp.getFileById(fid).getThumbnail(); if (b) u = 'data:' + (b.getContentType() || 'image/png') + ';base64,' + Utilities.base64Encode(b.getBytes()); } catch (e) {} }
  if (u && typeof cachePut_ === 'function') cachePut_(k, u, 21600);
  return u;
}
