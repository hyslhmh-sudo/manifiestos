/**
 * SISTEMA HyS · CARGA MANUAL de respaldo en cada libro (30/11/2026)
 * Pedido de Belén: «esto necesito en cada parte del sistema, siempre fue la idea original» (la hoja CARGA MANUAL de MIP).
 * Si el portal, «Mi establecimiento» o GitHub fallan, se carga una fila simple en la hoja verde «CARGA MANUAL · …» del libro
 * del módulo (listas para elegir, fechas como 30/11/2026) y el sistema la registra con LA MISMA función que usa la pantalla:
 * mismas validaciones, mismos avisos, mismo resultado. En ESTADO queda «Registrado» o lo que falta.
 *
 * Un solo motor para todos los módulos. Cada formulario se describe en CMM_FORMS (libro, hoja, acción y columnas).
 * Corre solo cada 6 horas (activador) y desde el menú Sistema HyS › «Registrar ahora las CARGA MANUAL de los módulos».
 * No envía correos (rige PAUSA_CORREOS). Las fotos y PDF van como enlace de Drive.
 *
 * Primera vez: ejecutar instalarCargaManualModulos() (primera función de este archivo).
 */
function instalarCargaManualModulos() {
  const r = cmmPrepararTodo_();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'procesarCargaManualModulos').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('procesarCargaManualModulos').timeBased().everyHours(6).create();
  const t = 'CARGA MANUAL de los módulos lista: ' + r.join(' · ') + '. Se registra sola cada 6 horas.'; Logger.log(t); return t;
}

const CMM_FILA = 5;           // datos desde la fila 5 (encabezados en la 4)
const CMM_FILAS = 300;
const CMM_VERDE = '#C8E6C9';
const CMM_QUIEN = 'Belén Pellegrini · carga manual';

// ------------------------------------------------------------------ Listas
const cmmEst_ = () => { try { return listaActivos_().map(x => x.id); } catch (e) { return ['HZT', 'HMH', 'HSST']; } };
const cmmSiNo = ['Sí', 'No'];
function cmmPuntos_() { try { return miLeer_('PUNTOS_MUESTREO').filter(p => !/baja/i.test(p.ESTADO)).map(p => p.CODIGO_PUNTO + ' · ' + p.ESTABLECIMIENTO + ' · ' + [p.SITIO, p.UBICACION].filter(Boolean).join(', ')); } catch (e) { return []; } }
function cmmTanques_() { try { return miLeer_('RESERVORIOS').filter(p => !/baja/i.test(p.ESTADO)).map(p => p.CODIGO_TANQUE + ' · ' + p.ESTABLECIMIENTO + ' · ' + [p.SITIO, p.UBICACION].filter(Boolean).join(', ')); } catch (e) { return []; } }
function cmmExtintores_() { try { return incLeer_('EXTINTORES', INC.H_EXT).filter(e => e.ID && !/baja/i.test(e.ESTADO || '')).map(e => e.ID + ' · ' + e.ESTABLECIMIENTO + ' · ' + [e.SITIO, e.SECTOR, e.UBICACION].filter(Boolean).join(', ')); } catch (e) { return []; } }
const cmmCodigo_ = v => String(v || '').split(' · ')[0].trim();   // «EXT-001 · HZT · …» → «EXT-001»

// ------------------------------------------------------------------ Formularios (uno por hoja)
// Columna: { h: encabezado, k: campo que espera la pantalla, tipo: 'fecha'|'hora'|'lista'|'texto'|'numero'|'enlace'|'foto', lista: [] o función, req: obligatoria }
const CMM_FORMS = [
  { id: 'agua_analisis', modulo: '2 · Agua', libro: () => SpreadsheetApp.openById('1OtBttsF4hxIRSRdDTV0oOydo4z9cipt2WKBXVi1JQTI'), hoja: 'CARGA MANUAL · Análisis de agua', accion: 'm_analisis',
    ayuda: 'NO USAR (24/12/2026): los análisis de agua se cargan solo en el libro «Agua · Tablero de análisis de laboratorio», pestañas Registro Trelew y Registro Rawson.',
    est: x => cmmCodigo_(x.CODIGO_PUNTO) && (miLeer_('PUNTOS_MUESTREO').find(p => p.CODIGO_PUNTO === cmmCodigo_(x.CODIGO_PUNTO)) || {}).ESTABLECIMIENTO,
    campos: [{ h: 'CANILLA (punto de muestreo)', k: 'CODIGO_PUNTO', tipo: 'lista', lista: cmmPuntos_, req: 1, codigo: 1 },
      { h: 'FECHA DE LA TOMA', k: 'FECHA_TOMA', tipo: 'fecha', req: 1 },
      { h: 'TIPO DE ANÁLISIS', k: 'TIPO', tipo: 'lista', lista: ['Bacteriológico', 'Fisicoquímico', 'Ambos'] },
      { h: 'MOTIVO', k: 'MOTIVO', tipo: 'lista', lista: ['Programado', 'Después de una limpieza', 'Control de un NO APTA', 'Reclamo', 'Otro'] },
      { h: 'LABORATORIO', k: 'LABORATORIO', tipo: 'texto' },
      { h: 'RESULTADO', k: 'RESULTADO', tipo: 'lista', lista: ['Pendiente', 'APTA', 'NO APTA'] },
      { h: 'FECHA DEL RESULTADO', k: 'FECHA_RESULTADO', tipo: 'fecha' },
      { h: 'ENLACE AL INFORME (Drive)', k: 'fotoUrl', tipo: 'enlace' },
      { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  { id: 'agua_limpieza', modulo: '2 · Agua', libro: () => SpreadsheetApp.openById('1OtBttsF4hxIRSRdDTV0oOydo4z9cipt2WKBXVi1JQTI'), hoja: 'CARGA MANUAL · Limpieza de tanques', accion: 'm_limpieza',
    ayuda: 'Una limpieza por fila. Va el enlace al formulario de limpieza firmado (foto o PDF en Drive). Agua cargada = 20 % del tanque; lavandina 2 mL por litro.',
    est: x => (miLeer_('RESERVORIOS').find(p => p.CODIGO_TANQUE === cmmCodigo_(x.CODIGO_TANQUE)) || {}).ESTABLECIMIENTO,
    campos: [{ h: 'TANQUE O CISTERNA', k: 'CODIGO_TANQUE', tipo: 'lista', lista: cmmTanques_, req: 1, codigo: 1 },
      { h: 'FECHA', k: 'FECHA', tipo: 'fecha', req: 1 },
      { h: 'HORA DE CORTE', k: 'HORA_CORTE', tipo: 'hora' }, { h: 'HORA DE REHABILITACIÓN', k: 'HORA_REHABILITACION', tipo: 'hora' },
      { h: 'AGUA CARGADA (litros)', k: 'AGUA_L', tipo: 'numero' }, { h: 'LAVANDINA (mL)', k: 'LAVANDINA_ML', tipo: 'numero' },
      { h: 'TAPA', k: 'TAPA', tipo: 'lista', lista: ['Con tapa en buen estado', 'Con tapa dañada', 'Sin tapa'] },
      { h: '¿SE TOMÓ MUESTRA?', k: 'MUESTRA_TOMADA', tipo: 'lista', lista: cmmSiNo },
      { h: 'ENLACE AL FORMULARIO FIRMADO (Drive)', k: 'fotoUrl', tipo: 'enlace', req: 1 },
      { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  { id: 'inc_control', modulo: '7 · Incendio', libro: () => pInc_(), hoja: 'CARGA MANUAL · Control de extintores', accion: 'i_control',
    ayuda: 'Un equipo por fila. «Todo OK» = las 5 verificaciones bien y carga vigente: no lleva fotos. Las 3 fotos se piden solo si tiene una falla (un «No» o un problema; la carga vencida no las pide): ahí respondé las 5 verificaciones, el vencimiento y las 3 fotos (enlace de Drive a cada una).',
    est: x => (incLeer_('EXTINTORES', INC.H_EXT).find(e => e.ID === cmmCodigo_(x.ID_EXTINTOR)) || {}).ESTABLECIMIENTO,
    campos: [{ h: 'EQUIPO', k: 'ID_EXTINTOR', tipo: 'lista', lista: cmmExtintores_, req: 1, codigo: 1 },
      { h: 'FECHA DEL CONTROL', k: 'FECHA', tipo: 'fecha', req: 1 },
      { h: '¿TODO OK?', k: 'todoOk', tipo: 'lista', lista: cmmSiNo, req: 1 }]
      .concat(INC.CHEQUEOS.map(c => ({ h: c[1].toUpperCase(), k: c[0], tipo: 'lista', lista: cmmSiNo })))
      .concat([{ h: 'VENCE LA CARGA', k: 'VTO_CARGA', tipo: 'fecha' }, { h: 'VENCE LA PRUEBA HIDRÁULICA', k: 'PRUEBA_HIDRAULICA_VENCE', tipo: 'fecha' },
        { h: 'PROBLEMA (si hay)', k: 'PROBLEMAS', tipo: 'lista', lista: INC.PROBLEMAS }])
      .concat(INC.FOTOS.map(f => ({ h: 'FOTO ' + f[1].toUpperCase() + ' (enlace de Drive)', k: 'fotos.' + f[0], tipo: 'foto' })))
      .concat([{ h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }]) },
  { id: 'inc_novedad', modulo: '7 · Incendio', libro: () => pInc_(), hoja: 'CARGA MANUAL · Novedades de incendio', accion: 'i_novedad',
    ayuda: 'Una novedad por fila: qué pasó, dónde y un detalle. Si se usó un extintor, elegilo.',
    est: x => String(x._est || '').trim(),
    campos: [{ h: 'ESTABLECIMIENTO', k: '_est', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'QUÉ PASÓ', k: 'TIPO', tipo: 'lista', lista: INC_SRV.TIPOS_NOV, req: 1 },
      { h: 'SECTOR (dónde)', k: 'SECTOR', tipo: 'texto', req: 1 },
      { h: 'DETALLE', k: 'DETALLE', tipo: 'texto', req: 1 },
      { h: 'EXTINTOR USADO (si se usó)', k: 'extintores', tipo: 'lista', lista: cmmExtintores_, codigo: 1, arreglo: 1 },
      { h: 'FOTO (enlace de Drive)', k: 'foto', tipo: 'foto' }] },
  { id: 'ges_accion', modulo: '11 · Plan de acción', libro: () => pBC_(), hoja: 'CARGA MANUAL · Plan de acción', accion: 'p_ges_accion',
    ayuda: 'Una acción por fila: qué se encontró, qué hay que hacer y quién lo hace. Entra al Plan de acción confirmada, con su hallazgo.',
    campos: [{ h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'MÓDULO', k: 'MODULO', tipo: 'lista', lista: () => GES.MODULOS, req: 1 },
      { h: 'QUÉ SE ENCONTRÓ', k: 'HALLAZGO_DESC', tipo: 'texto', req: 1 },
      { h: 'ACCIÓN (qué hay que hacer)', k: 'ACCION', tipo: 'texto', req: 1 },
      { h: 'RESPONSABLE', k: 'RESPONSABLE', tipo: 'texto', req: 1 },
      { h: 'PRIORIDAD', k: 'PRIORIDAD', tipo: 'lista', lista: () => GES.PRIORIDADES },
      { h: 'PLAZO (días)', k: 'PLAZO_DIAS', tipo: 'numero' },
      { h: '¿REQUIERE DIRECCIÓN?', k: 'REQUIERE_DIRECCION', tipo: 'lista', lista: cmmSiNo },
      { h: 'SITIO (si aplica)', k: 'SITIO', tipo: 'texto' },
      { h: 'FUENTE (norma)', k: 'FUENTE', tipo: 'texto' }],
    fijo: { ORIGEN: 'Carga manual' }, envolver: 1 },
  { id: 'res_novedad', modulo: '1 · Residuos', libro: () => SpreadsheetApp.openById(CFG.GENERAL), hoja: 'CARGA MANUAL · Novedades de residuos', accion: 'm_res_novedad',
    ayuda: 'Una novedad por fila: qué se vio, qué residuo, dónde y un detalle. Es lo mismo que «Novedades de residuos» de «Mi establecimiento».',
    est: x => String(x._est || '').trim(),
    fn: (est, x) => { if (!est_(est)) return { ok: false, mensaje: 'Establecimiento desconocido.' }; x.TIPOS = [x.TIPO]; return conLock_(() => rnovGuardar_(est, x, CMM_QUIEN)); },
    campos: [{ h: 'ESTABLECIMIENTO', k: '_est', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'QUÉ SE VIO', k: 'TIPO', tipo: 'lista', lista: () => { try { return rnovCatalogo_().map(c => c.tipo); } catch (e) { return RNOV.TIPOS; } }, req: 1 },
      { h: 'QUÉ RESIDUO', k: 'CORRIENTE', tipo: 'lista', lista: () => RNOV.CORRIENTES.map(c => c[0]), req: 1 },
      { h: 'SITIO (si no es el hospital)', k: 'SITIO', tipo: 'texto' },
      { h: 'SECTOR (dónde)', k: 'SECTOR', tipo: 'texto', req: 1 },
      { h: 'DETALLE', k: 'DETALLE', tipo: 'texto', req: 1 },
      { h: 'FOTO (enlace de Drive)', k: 'foto', tipo: 'foto' }] },
  { id: 'plaga_aviso', modulo: '3 · Plagas', libro: () => SpreadsheetApp.openById('1athawKVeS0ADX4NiAtUNRqHL1Dcm5GerPhAl6oSqUj0'), hoja: 'CARGA MANUAL · Aviso de plagas', accion: 'm_plaga_aviso',
    ayuda: 'Un aviso por fila: dónde se vio la plaga. Abre un caso de plagas.',
    est: x => String(x.ESTABLECIMIENTO || '').trim(),
    campos: [{ h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'FECHA', k: 'FECHA', tipo: 'fecha', req: 1 },
      { h: 'SITIO (si no es el hospital)', k: 'SITIO', tipo: 'texto' },
      { h: 'SECTOR', k: 'SECTOR', tipo: 'texto', req: 1 },
      { h: 'PLAGA', k: 'PLAGA', tipo: 'texto' },
      { h: 'QUÉ SE VIO (evidencia)', k: 'EVIDENCIA', tipo: 'texto' },
      { h: 'CANTIDAD', k: 'CANTIDAD', tipo: 'texto' },
      { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  { id: 'plaga_registro', modulo: '3 · Plagas', libro: () => SpreadsheetApp.openById('1athawKVeS0ADX4NiAtUNRqHL1Dcm5GerPhAl6oSqUj0'), hoja: 'CARGA MANUAL · Intervenciones de plagas', accion: 'm_plaga_registro',
    ayuda: 'Una intervención, seguimiento o recorrida por fila. Para un caso nuevo elegí «NUEVO» y completá sector y plaga. Va el enlace a la foto del formulario firmado.',
    est: x => { const c = cmmCodigo_(x.CASO); if (c && c !== 'NUEVO') { const k = miLeer_('PLAGAS_CASOS').find(z => z.CASO === c); if (k) return k.ESTABLECIMIENTO; } return String(x.ESTABLECIMIENTO || '').trim(); },
    campos: [{ h: 'TIPO', k: 'TIPO', tipo: 'lista', lista: ['Intervención', 'Seguimiento', 'Recorrida'], req: 1 },
      { h: 'CASO (o NUEVO)', k: 'CASO', tipo: 'lista', lista: () => ['NUEVO'].concat(miLeer_('PLAGAS_CASOS').filter(c => !/cerrad/i.test(c.ESTADO)).map(c => c.CASO + ' · ' + c.ESTABLECIMIENTO + ' · ' + [c.PLAGA, c.SECTOR].filter(Boolean).join(', '))), codigo: 1 },
      { h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'FECHA', k: 'FECHA', tipo: 'fecha', req: 1 },
      { h: 'SITIO (si no es el hospital)', k: 'SITIO', tipo: 'texto' }, { h: 'SECTOR', k: 'SECTOR', tipo: 'texto' }, { h: 'PLAGA (caso nuevo)', k: 'PLAGA', tipo: 'texto' },
      { h: 'QUÉ SE HIZO', k: 'ACCIONES', tipo: 'texto' },
      { h: '¿SE USÓ QUÍMICO?', k: 'QUIMICO', tipo: 'lista', lista: cmmSiNo }, { h: 'PRODUCTO', k: 'PRODUCTO', tipo: 'texto' },
      { h: 'RESULTADO', k: 'RESULTADO', tipo: 'texto' },
      { h: 'DECISIÓN', k: 'DECISION', tipo: 'lista', lista: ['Cerrar el caso', 'Continuar el seguimiento', 'Nueva intervención'] },
      { h: 'PRÓXIMA REVISIÓN', k: 'PROXIMA_REVISION', tipo: 'fecha' },
      { h: 'ENLACE A LA FOTO DEL FORMULARIO (Drive)', k: 'fotoUrl', tipo: 'enlace', req: 1 },
      { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  { id: 'siniestro', modulo: '8 · Personal y RAR', libro: () => accLibro_(), hoja: 'CARGA MANUAL · Denuncia de siniestro', accion: 'm_accidente',
    ayuda: 'Una denuncia por fila, con los datos de la denuncia al Autoseguro. El N.º de siniestro empieza con CH. Va el enlace al PDF o la foto de la denuncia.',
    est: x => String(x.ESTABLECIMIENTO || '').trim(),
    campos: [{ h: 'N.º DE SINIESTRO (CH…)', k: 'NRO_SINIESTRO', tipo: 'texto', req: 1 },
      { h: 'VIENE DE (si es reingreso)', k: 'VIENE_DE', tipo: 'texto' },
      { h: 'TIPO', k: 'TIPO', tipo: 'lista', lista: () => ACC_TIPOS, req: 1 },
      { h: 'FECHA DEL ACCIDENTE', k: 'FECHA_ACCIDENTE', tipo: 'fecha', req: 1 }, { h: 'HORA', k: 'HORA', tipo: 'hora' },
      { h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 }, { h: 'SITIO (si no es el hospital)', k: 'SITIO', tipo: 'texto' },
      { h: 'DNI DEL TRABAJADOR', k: 'DNI', tipo: 'texto', req: 1 }, { h: 'APELLIDO Y NOMBRE (si no está en la base)', k: 'APELLIDO_Y_NOMBRE', tipo: 'texto' },
      { h: 'FECHA EN QUE EL HOSPITAL SE ENTERÓ', k: 'FECHA_CONOCIMIENTO', tipo: 'fecha', req: 1 },
      { h: 'FECHA DE LA DENUNCIA', k: 'FECHA_DENUNCIA', tipo: 'fecha', req: 1 },
      { h: '¿SE ENTREGÓ COPIA AL TRABAJADOR?', k: 'COPIA_ENTREGADA', tipo: 'lista', lista: cmmSiNo, req: 1 },
      { h: 'ENLACE A LA DENUNCIA (Drive)', k: 'fotoUrl', tipo: 'enlace', req: 1 }] },
  { id: 'coc_persona', modulo: '4 · Cocinas', libro: () => SpreadsheetApp.openById('1BoKWv31ek_BHmuhygOIV3g8Y2fL_Bo074LABnoz5JsQ'), hoja: 'CARGA MANUAL · Personal de cocina', accion: 'p_coc_persona_guardar',
    ayuda: 'Una persona por fila, con su carnet de manipulador y su libreta sanitaria. Si ya está cargada en ese establecimiento, el sistema avisa.',
    est: x => String(x.ESTABLECIMIENTO || '').trim(), fn: (est, x) => conLock_(() => cocPersonaGuardar_(x, CMM_QUIEN)),
    campos: [{ h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'APELLIDO Y NOMBRE', k: 'APELLIDO_Y_NOMBRE', tipo: 'texto', req: 1 }, { h: 'DNI', k: 'DNI', tipo: 'texto' },
      { h: 'DE PLANTA O DE EMPRESA', k: 'ORIGEN', tipo: 'lista', lista: ['Planta', 'Empresa'] }, { h: 'EMPRESA (si es de empresa)', k: 'EMPRESA', tipo: 'texto' },
      { h: 'FUNCIÓN EN LA COCINA', k: 'FUNCION_COCINA', tipo: 'texto' },
      { h: '¿TIENE CARNET DE MANIPULADOR?', k: 'CARNET_TIENE', tipo: 'lista', lista: cmmSiNo }, { h: 'CARNET: QUIÉN LO EMITIÓ', k: 'CARNET_EMISOR', tipo: 'texto' },
      { h: 'CARNET: EMISIÓN', k: 'CARNET_EMISION', tipo: 'fecha' }, { h: 'CARNET: VENCE', k: 'CARNET_VENCE', tipo: 'fecha' },
      { h: '¿TIENE LIBRETA SANITARIA?', k: 'LIBRETA_TIENE', tipo: 'lista', lista: cmmSiNo }, { h: 'LIBRETA: QUIÉN LA EMITIÓ', k: 'LIBRETA_EMISOR', tipo: 'texto' },
      { h: 'LIBRETA: EMISIÓN', k: 'LIBRETA_EMISION', tipo: 'fecha' }, { h: 'LIBRETA: VENCE', k: 'LIBRETA_VENCE', tipo: 'fecha' },
      { h: 'CAPACITACIÓN EN BPM (fecha)', k: 'CAPACITACION_BPM', tipo: 'fecha' }, { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  { id: 'rad_evento', modulo: '5 · Radiaciones', libro: () => SpreadsheetApp.openById('1OL9AVKCxzmvWzNeFHbYajf4oxZHbHh-BUL1C8Sotvg8'), hoja: 'CARGA MANUAL · Eventos de dosimetría', accion: 'r_evento_guardar',
    ayuda: 'Un evento por fila: dosis anormal, extravío, dosímetro dañado o no devuelto, exposición accidental u otro.',
    est: x => String(x.ESTABLECIMIENTO || '').trim(), fn: (est, x) => conLock_(() => radEventoGuardar_(x, CMM_QUIEN)),
    campos: [{ h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'FECHA', k: 'FECHA', tipo: 'fecha', req: 1 },
      { h: 'TIPO DE EVENTO', k: 'TIPO', tipo: 'lista', lista: () => RAD.TIPOS_EVE, req: 1 },
      { h: 'APELLIDO Y NOMBRE', k: 'APELLIDO_Y_NOMBRE', tipo: 'texto' }, { h: 'DNI', k: 'DNI', tipo: 'texto' },
      { h: 'PERÍODO (aaaa-mm)', k: 'PERIODO', tipo: 'texto' }, { h: 'DOSIS (mSv)', k: 'DOSIS_MSV', tipo: 'numero' },
      { h: 'QUÉ PASÓ', k: 'DESCRIPCION', tipo: 'texto' }, { h: 'QUÉ SE HIZO', k: 'ACCIONES', tipo: 'texto' }, { h: 'A QUIÉN SE COMUNICÓ', k: 'COMUNICADO_A', tipo: 'texto' }] },
  { id: 'rgrl_medicion', modulo: '6 · Infraestructura', libro: () => SpreadsheetApp.openById('1L98RQ6eM5AjHPe8xP6taWgIoKNtDjOfedb4c_0e3gRk'), hoja: 'CARGA MANUAL · Mediciones', accion: 'p_rgrl_med_guardar',
    ayuda: 'Una medición por fila (puesta a tierra, iluminación, ruido, etc.). Si no ponés el vencimiento, se calcula desde la fecha de la medición. Va el enlace al protocolo (Drive).',
    est: x => String(x.ESTABLECIMIENTO || '').trim(), fn: (est, x) => conLock_(() => rgrlMedGuardar_(x, CMM_QUIEN)),
    campos: [{ h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'LUGAR (si no es el hospital)', k: 'LUGAR', tipo: 'texto' },
      { h: 'TIPO DE MEDICIÓN', k: 'TIPO', tipo: 'lista', lista: () => RGRL.TIPOS_MED.map(t => t[0]), req: 1 },
      { h: 'FECHA DE LA MEDICIÓN', k: 'FECHA_MEDICION', tipo: 'fecha', req: 1 }, { h: 'VENCE', k: 'VENCE', tipo: 'fecha' },
      { h: 'PROFESIONAL', k: 'PROFESIONAL', tipo: 'texto' }, { h: 'RESULTADO', k: 'RESULTADO', tipo: 'texto' },
      { h: 'ENLACE AL PROTOCOLO (Drive)', k: 'ARCHIVO', tipo: 'enlace' }, { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  { id: 'documento', modulo: '10 · Documentos', libro: () => SpreadsheetApp.openById('1OZmvW2-FypFH78tUMrxT_xSGGBtpCckGPAw8MkHyRuw'), hoja: 'CARGA MANUAL · Documentos del establecimiento', accion: 'm_documento',
    ayuda: 'Un documento propio del establecimiento por fila (manual, guía, POE, protocolo, PTS). Si ya hay uno vigente con el mismo código o título, queda reemplazado. Va el enlace al PDF (Drive).',
    est: x => String(x._est || '').trim(), fn: (est, x) => { if (!est_(est)) return { ok: false, mensaje: 'Establecimiento desconocido.' }; return conLock_(() => miDocumento_(est, x, CMM_QUIEN)); },
    campos: [{ h: 'ESTABLECIMIENTO', k: '_est', tipo: 'lista', lista: cmmEst_, req: 1 },
      { h: 'TEMA', k: 'TEMA', tipo: 'lista', lista: ['Residuos', 'Agua', 'Plagas', 'Incendio', 'Cocinas', 'Radiaciones', 'Infraestructura', 'Personal', 'Otro'] },
      { h: 'TIPO', k: 'TIPO', tipo: 'lista', lista: ['Manual', 'Guía', 'POE', 'Protocolo', 'PTS', 'Plan', 'Formulario', 'Otro'] },
      { h: 'CÓDIGO', k: 'CODIGO', tipo: 'texto' }, { h: 'TÍTULO', k: 'TITULO', tipo: 'texto', req: 1 }, { h: 'VERSIÓN', k: 'VERSION', tipo: 'texto' },
      { h: 'VIGENTE DESDE', k: 'FECHA_VIGENCIA', tipo: 'fecha' }, { h: 'VENCE (si vence)', k: 'FECHA_VENCIMIENTO', tipo: 'fecha' },
      { h: 'ENLACE AL PDF (Drive)', k: 'url', tipo: 'enlace', req: 1 }, { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }] },
  // 5 · Informes de dosis (Radiaciones.gs › radDosisGuardar_): dos hojas unidas por el N.º DE CARGA. Primero las personas, después el informe.
  { id: 'dos_per', modulo: '5 · Radiaciones', libro: () => pRad_(), hoja: 'CARGA MANUAL · Dosis por persona', soloDatos: 1,
    ayuda: 'Una persona por fila, copiando el informe del servicio de dosimetría. El N.º DE CARGA es el mismo que ponés en la hoja «CARGA MANUAL · Informes de dosis». Períodos como 2026-08 (año-mes). Si no hay dosis informada, dejá DOSIS vacío y poné la observación (<LIM, <NR, 2…). Estas filas se registran junto con el informe.',
    campos: [{ h: 'N.º DE CARGA', k: 'CARGA', tipo: 'texto', req: 1 },
      { h: 'DNI', k: 'DNI', tipo: 'texto' }, { h: 'APELLIDO Y NOMBRE', k: 'APELLIDO_Y_NOMBRE', tipo: 'texto', req: 1 },
      { h: 'N.º DE DOSÍMETRO', k: 'DOSIMETRO', tipo: 'texto' }, { h: 'TIPO (CE = cuerpo entero)', k: 'TIPO', tipo: 'texto' },
      { h: 'PERÍODO DESDE (aaaa-mm)', k: 'PERIODO_DESDE', tipo: 'mes', req: 1 }, { h: 'PERÍODO HASTA (aaaa-mm)', k: 'PERIODO_HASTA', tipo: 'mes', req: 1 },
      { h: 'DOSIS (mSv)', k: 'DOSIS_MSV', tipo: 'numero' }, { h: 'OBSERVACIÓN DEL INFORME', k: 'OBSERVACION', tipo: 'texto' },
      { h: 'ANUAL CALENDARIO (mSv)', k: 'ANUAL_C', tipo: 'numero' }, { h: 'ÚLTIMOS 12 MESES (mSv)', k: 'ANUAL_12', tipo: 'numero' }] },
  { id: 'dos_inf', modulo: '5 · Radiaciones', libro: () => pRad_(), hoja: 'CARGA MANUAL · Informes de dosis', accion: 'p_rad_dosis_guardar',
    ayuda: 'Un informe del servicio de dosimetría por fila. Primero cargá las personas en «CARGA MANUAL · Dosis por persona» con el mismo N.º DE CARGA. Va el enlace al PDF del informe (Drive). Si una dosis supera los límites, el sistema carga el evento «Registro anormal», igual que el portal.',
    est: x => String(x.ESTABLECIMIENTO || '').trim(), fn: (est, x) => cmmDosisGuardar_(x),
    campos: [{ h: 'N.º DE CARGA', k: 'CARGA', tipo: 'texto', req: 1 },
      { h: 'ESTABLECIMIENTO', k: 'ESTABLECIMIENTO', tipo: 'lista', lista: cmmEst_, req: 1 }, { h: 'SITIO (si no es el hospital)', k: 'SITIO', tipo: 'texto' },
      { h: 'PROVEEDOR', k: 'PROVEEDOR', tipo: 'texto', req: 1 }, { h: 'N.º DE REPORTE', k: 'REPORTE_NRO', tipo: 'texto', req: 1 },
      { h: 'ID DE ENVÍO', k: 'ID_ENVIO', tipo: 'texto' }, { h: 'SERVICIO (como figura en el informe)', k: 'SERVICIO_PROVEEDOR', tipo: 'texto' },
      { h: 'FECHA DE EMISIÓN', k: 'FECHA_EMISION', tipo: 'fecha', req: 1 },
      { h: 'ENLACE AL PDF DEL INFORME (Drive)', k: 'ARCHIVO', tipo: 'enlace', req: 1 },
      { h: '¿SUMAR AL PERSONAL EXPUESTO A QUIEN NO ESTÉ?', k: 'sumarPersonal', tipo: 'lista', lista: cmmSiNo }] },
  // 6 · Relevamiento de CAPS (RelevCaps.gs): dos hojas que se unen por el N.º DE CARGA. Primero los locales, después el relevamiento.
  { id: 'caps_loc', modulo: '6 · Relevamiento de CAPS', libro: () => capsLibro_(), hoja: 'CARGA MANUAL · Locales de CAPS', soloDatos: 1,
    ayuda: 'Un local por fila (consultorio, baño, depósito…). El N.º DE CARGA es el mismo que ponés en la hoja «CARGA MANUAL · Relevamiento de CAPS» (1, 2, 3…). Los tachos se anotan por color de bolsa; los que no digas «sin tapa» o «sin pedal» quedan «con tapa a pedal». Las preguntas de baño solo van si el local es un baño. Estas filas se registran junto con el relevamiento.',
    campos: [{ h: 'N.º DE CARGA', k: 'CARGA', tipo: 'texto', req: 1 },
      { h: 'QUÉ ES EL LOCAL', k: 'FUNCION', tipo: 'lista', lista: () => capsListas_().funciones, req: 1 }, { h: 'SI ES «OTRO», CUÁL', k: 'FUNCION_OTRA', tipo: 'texto' },
      { h: 'NOMBRE O NÚMERO (opcional)', k: 'NOMBRE', tipo: 'texto' },
      { h: 'TACHOS CON BOLSA NEGRA', k: 'T_NEGRA', tipo: 'numero' }, { h: 'TACHOS CON BOLSA ROJA', k: 'T_ROJA', tipo: 'numero' }, { h: 'TACHOS CON BOLSA AMARILLA', k: 'T_AMARILLA', tipo: 'numero' },
      { h: 'TACHOS CON OTRA BOLSA', k: 'T_OTRA', tipo: 'numero' }, { h: 'TACHOS SIN BOLSA', k: 'T_SIN', tipo: 'numero' },
      { h: 'DE ESOS, ¿CUÁNTOS SIN TAPA?', k: 'T_SIN_TAPA', tipo: 'numero' }, { h: 'DE ESOS, ¿CUÁNTOS CON TAPA SIN PEDAL?', k: 'T_SIN_PEDAL', tipo: 'numero' },
      { h: '¿CERRADURA ROTA?', k: 'CERRADURA_ROTA', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'], req: 1 }, { h: 'CUÁL CERRADURA', k: 'CERRADURA_CUAL', tipo: 'texto' },
      { h: '¿VIDRIO ROTO O RAJADO?', k: 'VIDRIO_ROTO', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'], req: 1 }, { h: 'CUÁL VIDRIO', k: 'VIDRIO_CUAL', tipo: 'texto' },
      { h: 'BAÑO: PARA QUIÉN', k: 'BANO_PARA', tipo: 'lista', lista: ['Público', 'Personal', 'Adaptado (silla de ruedas)'] },
      { h: 'BAÑO: ¿FUNCIONA EL INODORO?', k: 'BANO_INODORO', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'] }, { h: 'BAÑO: ¿FUNCIONA EL LAVATORIO?', k: 'BANO_LAVATORIO', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'] },
      { h: 'BAÑO: ¿HAY JABÓN?', k: 'BANO_JABON', tipo: 'lista', lista: cmmSiNo }, { h: 'BAÑO: ¿TOALLAS O SECADOR?', k: 'BANO_TOALLAS', tipo: 'lista', lista: cmmSiNo },
      { h: 'BAÑO ADAPTADO: ¿BARRAS DE APOYO?', k: 'BANO_BARRAS', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'] },
      { h: 'ESTADO GENERAL', k: 'ESTADO_GENERAL', tipo: 'lista', lista: ['Bueno', 'Regular', 'Malo'], req: 1 },
      { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' }, { h: 'ENLACE A LA FOTO (Drive)', k: 'foto', tipo: 'foto' }] },
  { id: 'caps_rel', modulo: '6 · Relevamiento de CAPS', libro: () => capsLibro_(), hoja: 'CARGA MANUAL · Relevamiento de CAPS', accion: 'm_caps_guardar',
    ayuda: 'Un relevamiento por fila. Primero cargá los locales en la hoja «CARGA MANUAL · Locales de CAPS» con el mismo N.º DE CARGA. Un relevamiento nuevo del mismo CAPS deja al anterior «Reemplazado».',
    est: () => 'HZT', fn: (est, x) => cmmCapsGuardar_(x),
    campos: [{ h: 'N.º DE CARGA', k: 'CARGA', tipo: 'texto', req: 1 },
      { h: 'CAPS', k: 'CAPS', tipo: 'lista', lista: () => capsListas_().caps.map(capsNombre_), req: 1 }, { h: 'FECHA', k: 'FECHA', tipo: 'fecha', req: 1 },
      { h: 'QUIÉN RELEVÓ', k: 'quien', tipo: 'texto' }, { h: 'QUIÉN ACOMPAÑÓ', k: 'ACOMPANO', tipo: 'texto' },
      { h: 'COORDINADOR', k: 'COORDINADOR', tipo: 'texto' }, { h: 'TELÉFONO DEL COORDINADOR', k: 'COORD_TEL', tipo: 'texto' }, { h: 'HORARIO DEL CAPS', k: 'HORARIO', tipo: 'texto' },
      { h: '¿ESCALONES EN LA ENTRADA?', k: 'ESCALONES', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'], req: 1 }, { h: '¿RAMPA?', k: 'RAMPA', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'], req: 1 },
      { h: 'SI HAY RAMPA: ¿BARANDA?', k: 'RAMPA_BARANDA', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'] },
      { h: '¿USAN BOLSA ROJA?', k: 'BOLSA_ROJA', tipo: 'lista', lista: ['Sí', 'No', 'No sabe'], req: 1 }, { h: '¿USAN BOLSA AMARILLA?', k: 'BOLSA_AMARILLA', tipo: 'lista', lista: ['Sí', 'No', 'No sabe'], req: 1 },
      { h: '¿LIBRO DE ACTAS DE MANIFIESTOS?', k: 'LIBRO_ACTAS', tipo: 'lista', lista: ['Sí', 'No', 'No sabe'], req: 1 },
      { h: '¿HAY DEPÓSITO DE RESIDUOS?', k: 'DEPOSITO', tipo: 'lista', lista: cmmSiNo, req: 1 },
      { h: 'DEPÓSITO: ¿ES SOLO PARA RESIDUOS?', k: 'DEPOSITO_COMPARTE', tipo: 'lista', lista: ['Es exclusivo', 'Se comparte con un baño', 'Se comparte con la sala de máquinas', 'Se comparte con otro lugar'] },
      { h: 'SI SE COMPARTE CON OTRO LUGAR, CUÁL', k: 'DEPOSITO_COMPARTE_CUAL', tipo: 'texto' }, { h: 'DEPÓSITO: ¿TIENE LLAVE?', k: 'DEPOSITO_LLAVE', tipo: 'lista', lista: ['Sí', 'No', 'No pude ver'] },
      { h: 'SI NO HAY DEPÓSITO: DÓNDE LOS GUARDAN', k: 'DEPOSITO_DONDE', tipo: 'texto' },
      { h: '¿LA MUCAMA TIENE CARRO?', k: 'CARRO', tipo: 'lista', lista: cmmSiNo, req: 1 }, { h: 'ESTADO DEL CARRO', k: 'CARRO_ESTADO', tipo: 'lista', lista: ['Bueno', 'Regular', 'Malo'] },
      { h: '¿CÓMO RETIRA IMPEESA LOS RESIDUOS?', k: 'RETIRO', tipo: 'lista', lista: ['La empresa entra al CAPS a buscarlos', 'La mucama se los lleva afuera', 'No sabe'], req: 1 },
      { h: '¿POR QUÉ PUERTA SALEN?', k: 'RETIRO_PUERTA', tipo: 'lista', lista: ['Puerta principal', 'Puerta trasera', 'Puerta lateral', 'Otra', 'No sabe'], req: 1 },
      { h: 'SI ES «OTRA», CUÁL', k: 'RETIRO_PUERTA_CUAL', tipo: 'texto' },
      { h: '¿SE HABLÓ CON EL COORDINADOR?', k: 'COORD_HABLO', tipo: 'lista', lista: cmmSiNo, req: 1 }, { h: 'SI NO, ¿POR QUÉ?', k: 'COORD_MOTIVO', tipo: 'texto' },
      { h: '¿HAY CALORAMAS?', k: 'CALORAMAS', tipo: 'lista', lista: ['Sí', 'No', 'No sabe'] }, { h: 'CALORAMAS: QUIÉN LOS LIMPIA', k: 'CALORAMAS_QUIEN', tipo: 'texto' }, { h: 'CALORAMAS: ÚLTIMA LIMPIEZA', k: 'CALORAMAS_ULTIMA', tipo: 'texto' },
      { h: '¿HAY CALDERA?', k: 'CALDERA', tipo: 'lista', lista: ['Sí', 'No', 'No sabe'] }, { h: 'CALDERA: QUIÉN LE HACE EL MANTENIMIENTO', k: 'CALDERA_QUIEN', tipo: 'texto' },
      { h: 'CALDERA: ÚLTIMO MANTENIMIENTO', k: 'CALDERA_ULTIMA', tipo: 'texto' }, { h: 'CALDERA: ¿CONSTANCIA?', k: 'CALDERA_CONSTANCIA', tipo: 'lista', lista: ['Sí', 'No', 'No sabe'] },
      { h: 'OTROS PROBLEMAS (coordinador)', k: 'COORD_OTROS', tipo: 'texto' }, { h: 'OBSERVACIONES', k: 'OBSERVACIONES', tipo: 'texto' },
      { h: 'FOTO DE LA ENTRADA (Drive)', k: 'fotoEntrada', tipo: 'foto' }, { h: 'FOTO DEL LIBRO DE ACTAS (Drive)', k: 'fotoLibro', tipo: 'foto' },
      { h: 'FOTO DEL DEPÓSITO (Drive)', k: 'fotoDeposito', tipo: 'foto' }, { h: 'FOTO DE LA PUERTA DE RESIDUOS (Drive)', k: 'fotoPuerta', tipo: 'foto' },
      { h: 'FOTO DE LA CONSTANCIA DE CALDERA (Drive)', k: 'fotoConstancia', tipo: 'foto' }] }
];

// Relevamiento de CAPS: junta los locales con el mismo N.º DE CARGA, arma los tachos y guarda con capsGuardar_ (lo mismo que «Mi establecimiento»)
// Hoja «hija» (personas de un informe, locales de un relevamiento): filas con el mismo N.º DE CARGA que todavía no se registraron
function cmmHijos_(idForm, carga) {
  const FL = CMM_FORMS.find(f => f.id === idForm), sh = FL.libro().getSheetByName(FL.hoja), n = FL.campos.length, out = { FL: FL, sh: sh, n: n, filas: [], V: [] };
  if (!sh || sh.getLastRow() < CMM_FILA) return out;
  sh.getRange(CMM_FILA, 1, sh.getLastRow() - CMM_FILA + 1, n + 2).getValues().forEach((r, i) => {
    if (String(r[0]).trim() !== String(carga).trim() || /^registrad/i.test(String(r[n]))) return;
    out.filas.push(CMM_FILA + i); out.V.push(r);
  });
  return out;
}
const cmmHijosMarcar_ = (H, texto, id) => H.filas.forEach(f => H.sh.getRange(f, H.n + 1, 1, 2).setValues([[texto, String(id || '')]]));

// Informe de dosis: junta las personas con el mismo N.º DE CARGA y guarda con radDosisGuardar_ (lo mismo que el portal)
function cmmDosisGuardar_(x) {
  const H = cmmHijos_('dos_per', x.CARGA), filas = [], errores = [];
  H.V.forEach((r, i) => { const p = cmmParse_(H.FL, r); if (p.falta.length) errores.push('persona de la fila ' + H.filas[i] + ': falta ' + p.falta.join(', ')); else { delete p.x.CARGA; delete p.x.quien; filas.push(p.x); } });
  if (errores.length) return { ok: false, mensaje: errores.join(' · ') };
  if (!filas.length) return { ok: false, mensaje: 'No hay personas con el N.º DE CARGA ' + x.CARGA + ' en la hoja «' + H.FL.hoja + '».' };
  const quien = CMM_QUIEN, d = Object.assign({}, x, { filas: filas, sumarPersonal: x.sumarPersonal === 'Sí' }); delete d.CARGA; delete d.quien;
  const res = conLock_(() => radDosisGuardar_(d, quien));
  if (res && res.ok !== false) { cmmHijosMarcar_(H, 'Registrado con el informe ' + (x.REPORTE_NRO || ''), res.control); res.id = res.control; res.aviso = [res.filas + ' persona(s)', res.aviso].filter(Boolean).join(' · '); }
  return res;
}

function cmmCapsGuardar_(x) {
  const H = cmmHijos_('caps_loc', x.CARGA), FL = H.FL, carga = String(x.CARGA).trim();
  const filas = [], locales = [], errores = [];
  H.V.forEach((r, k) => {
    const i = H.filas[k] - CMM_FILA;
    const p = cmmParse_(FL, r); filas.push(CMM_FILA + i);
    if (p.falta.length) { errores.push('local de la fila ' + (CMM_FILA + i) + ': falta ' + p.falta.join(', ')); return; }
    const l = p.x, num = k => Math.max(0, Math.round(Number(l[k]) || 0)), tachos = [];
    [['T_NEGRA', 'Negra'], ['T_ROJA', 'Roja'], ['T_AMARILLA', 'Amarilla'], ['T_OTRA', 'Otra'], ['T_SIN', 'Sin bolsa']].forEach(b => { for (let j = 0; j < num(b[0]); j++) tachos.push({ BOLSA: b[1] }); });
    let st = num('T_SIN_TAPA'), sp = num('T_SIN_PEDAL');
    if (st + sp > tachos.length) { errores.push('local de la fila ' + (CMM_FILA + i) + ': hay más tachos sin tapa o sin pedal que tachos'); return; }
    tachos.forEach(t => { t.TAPA = st > 0 ? (st--, 'Sin tapa') : sp > 0 ? (sp--, 'Con tapa sin pedal') : 'Con tapa a pedal'; });
    if (l.FUNCION === 'Otro' && !l.FUNCION_OTRA) { errores.push('local de la fila ' + (CMM_FILA + i) + ': escribí qué es («Otro»)'); return; }
    if (l.FUNCION === 'Baño' && !(l.BANO_PARA && l.BANO_JABON && l.BANO_TOALLAS)) { errores.push('baño de la fila ' + (CMM_FILA + i) + ': falta para quién es, jabón o toallas'); return; }
    const nv = [['CERRADURA_ROTA', 'Cerradura'], ['VIDRIO_ROTO', 'Vidrio'], ['BANO_INODORO', 'Inodoro'], ['BANO_LAVATORIO', 'Lavatorio'], ['BANO_BARRAS', 'Barras de apoyo']].filter(q => l[q[0]] === 'No pude ver').map(q => q[1] + ': no se pudo ver');
    const loc = { tachos: tachos, NO_PUDO_VER: nv.join(' | '), foto: l.foto ? { dataUrl: l.foto } : '' };
    ['FUNCION', 'FUNCION_OTRA', 'NOMBRE', 'CERRADURA_ROTA', 'CERRADURA_CUAL', 'VIDRIO_ROTO', 'VIDRIO_CUAL', 'BANO_PARA', 'BANO_INODORO', 'BANO_LAVATORIO', 'BANO_JABON', 'BANO_TOALLAS', 'BANO_BARRAS', 'ESTADO_GENERAL', 'OBSERVACIONES']
      .forEach(k => { loc[k] = l.FUNCION === 'Baño' || k.indexOf('BANO_') ? String(l[k] || '') : ''; });
    locales.push(loc);
  });
  if (errores.length) return { ok: false, mensaje: errores.join(' · ') };
  if (!locales.length) return { ok: false, mensaje: 'No hay locales con el N.º DE CARGA ' + carga + ' en la hoja «' + FL.hoja + '».' };
  const quien = String(x.quien || '').trim() || CMM_QUIEN;
  const d = Object.assign({}, x, { locales: locales }); delete d.CARGA; delete d.quien;
  ['fotoEntrada', 'fotoLibro', 'fotoDeposito', 'fotoPuerta', 'fotoConstancia'].forEach(k => { if (d[k]) d[k] = { dataUrl: d[k] }; });
  const res = conLock_(() => capsGuardar_(d, quien));
  if (res && res.ok !== false) cmmHijosMarcar_(H, 'Registrado con el relevamiento ' + (res.id || ''), res.id);
  return res;
}

// ------------------------------------------------------------------ Hojas
function cmmHoja_(F, ss) {
  ss = ss || F.libro(); let sh = ss.getSheetByName(F.hoja);
  const H = F.campos.map(c => c.h + (c.req ? ' *' : '')).concat(['ESTADO (lo escribe el sistema)', 'REGISTRO (sistema)']);
  if (!sh) sh = ss.insertSheet(F.hoja);
  if (!String(sh.getRange(4, 1).getValue()) || !sh.getFrozenRows()) {
    sh.getRange(1, 1).setValue('CARGA MANUAL · ' + F.hoja.replace(/^CARGA MANUAL · /, '') + ' (' + F.modulo + ')').setFontSize(14).setFontWeight('bold').setFontColor('#254F6B');
    sh.getRange(2, 1).setValue('Respaldo si el portal o «Mi establecimiento» no andan. ' + F.ayuda + ' Completá lo amarillo (* = obligatorio), eligiendo de las listas; fechas como 30/11/2026 y horas como 9:30. ' +
      'Se registra sola cada 6 horas o desde el menú Sistema HyS › «Registrar ahora las CARGA MANUAL de los módulos», con las mismas reglas que el portal. En ESTADO queda «Registrado» o lo que falta. Lo registrado no se vuelve a cargar.');
    sh.getRange(2, 1, 1, Math.min(H.length, 10)).merge().setWrap(true).setVerticalAlignment('top'); sh.setRowHeight(2, 70);
    sh.getRange(4, 1, 1, H.length).setValues([H]).setFontWeight('bold').setBackground('#F3F3F3').setWrap(true).setVerticalAlignment('top');
    sh.setFrozenRows(4);
    F.campos.forEach((c, i) => sh.setColumnWidth(i + 1, c.tipo === 'texto' ? 260 : c.tipo === 'lista' && typeof c.lista === 'function' ? 260 : c.tipo === 'enlace' || c.tipo === 'foto' ? 220 : 130));
    sh.setColumnWidth(H.length - 1, 300); sh.setColumnWidth(H.length, 140);
    sh.getRange(CMM_FILA, 1, CMM_FILAS, F.campos.length).setBackground('#FFF8D6');
    sh.getRange(CMM_FILA, H.length - 1, CMM_FILAS, 2).setBackground('#EEEEEE').setFontColor('#555555').setWrap(true);
    F.campos.forEach((c, i) => { const r = sh.getRange(CMM_FILA, i + 1, CMM_FILAS, 1);
      if (c.tipo === 'fecha') r.setNumberFormat('dd/mm/yyyy'); else if (c.tipo === 'hora' || c.tipo === 'mes') r.setNumberFormat('@'); else if (c.tipo === 'texto') r.setWrap(true); });
    try { sh.getRange(CMM_FILA, H.length - 1, CMM_FILAS, 2).protect().setDescription('ESTADO y REGISTRO: los escribe el sistema').setWarningOnly(true); } catch (e) {}
    sh.setTabColor(CMM_VERDE);
  }
  cmmListas_(F, sh);
  return sh;
}
function cmmListas_(F, sh) {
  F.campos.forEach((c, i) => {
    const r = sh.getRange(CMM_FILA, i + 1, CMM_FILAS, 1);
    if (c.tipo === 'fecha') r.setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).setHelpText('Fecha como 30/11/2026').build());
    else if (c.tipo === 'lista') { const v = (typeof c.lista === 'function' ? c.lista() : c.lista).map(String).filter(Boolean).slice(0, 500);
      if (v.length) r.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(v, true).setAllowInvalid(false).build()); }
  });
}
function cmmPrepararTodo_() {
  const out = [], libros = {};
  CMM_FORMS.forEach(F => { try { const ss = F.libro(), k = ss.getId(); libros[k] = libros[k] || ss; cmmHoja_(F, libros[k]); out.push(F.hoja.replace('CARGA MANUAL · ', '')); }
    catch (e) { out.push(F.id + ': ' + e.message); } });
  return out;
}
/** Menú Sistema HyS › «Actualizar las listas de las CARGA MANUAL» (después de sumar un equipo, un tanque o una canilla). */
function actualizarListasCargaManualModulos() { const r = cmmPrepararTodo_(); try { SpreadsheetApp.getActiveSpreadsheet().toast('Listas actualizadas: ' + r.length + ' hojas.', 'Sistema HyS', 6); } catch (e) {} return r; }

// ------------------------------------------------------------------ Registro
function cmmFecha_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : (String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/) ? String(v).replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, (m, d, mm, y) => y + '-' + ('0' + mm).slice(-2) + '-' + ('0' + d).slice(-2)) : ''); }
function cmmMes_(v) { if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM'); const t = String(v || '').trim(); let m = t.match(/^(\d{4})[-\/](\d{1,2})$/); if (m) return m[1] + '-' + ('0' + m[2]).slice(-2); m = t.match(/^(\d{1,2})[-\/](\d{4})$/); return m ? m[2] + '-' + ('0' + m[1]).slice(-2) : ''; }
function cmmHora_(v) { if (v instanceof Date) return Utilities.formatDate(v, TZ, 'HH:mm'); const m = String(v || '').trim().match(/^(\d{1,2})(?:[:.](\d{2}))?$/); return m && +m[1] < 24 ? ('0' + m[1]).slice(-2) + ':' + (m[2] || '00') : ''; }
// Foto de un enlace de Drive → «data:…;base64,…» (lo que espera la pantalla)
function cmmFotoDrive_(url) {
  const id = (String(url || '').match(/[-\w]{25,}/) || [])[0]; if (!id) throw new Error('El enlace de la foto no es de Drive: ' + url);
  const b = DriveApp.getFileById(id).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
function cmmLlamar_(accion, est, x) {
  const d = { accion: accion, est: est || '', datos: x, _yo: { nombre: '', maestra: true, servicio: '', todo: true } };
  const acc = { ok: true, maestra: true, modulos: typeof ACC_MODULOS !== 'undefined' ? ACC_MODULOS.slice() : [], nombre: '', inc: { alta: true, control: true, novedades: true } };
  try { DP_ = { accion: accion, est: est || '' }; } catch (e) {}
  if (accion.indexOf('p_') === 0) return portalAccion_(d);
  if (!est_(est)) return { ok: false, mensaje: 'Establecimiento desconocido: ' + (est || 's/d') + '.' };
  if (accion.indexOf('i_') === 0) return incRed_(d, acc);
  if (accion.indexOf('r_') === 0) return radRed_(d);
  if (accion.indexOf('k_') === 0) return cocRed_(d);
  if (accion.indexOf('q_') === 0) return qRed_(d, acc);
  if (/^m_caps_/.test(accion)) return capsRelRed_(d, acc);
  if (/^m_plg_insp_/.test(accion)) return plgInspRed_(d, acc);
  if (accion.indexOf('m_') === 0) return miRed_(d);
  return { ok: false, mensaje: 'Acción desconocida: ' + accion };
}

// Una fila de la hoja → { x: datos como los manda la pantalla, falta: [obligatorios vacíos] }
function cmmParse_(F, r) {
  const x = Object.assign({ quien: CMM_QUIEN }, F.fijo || {}), falta = [];
  F.campos.forEach((c, j) => {
    let v = r[j]; const vacio = v === '' || v == null;
    if (vacio) { if (c.req) falta.push(c.h.toLowerCase()); return; }
    if (c.tipo === 'fecha') { v = cmmFecha_(v); if (!v) { falta.push(c.h.toLowerCase() + ' (fecha como 30/11/2026)'); return; } }
    else if (c.tipo === 'hora') v = cmmHora_(v);
    else if (c.tipo === 'mes') { v = cmmMes_(v); if (!v) { falta.push(c.h.toLowerCase() + ' (como 2026-08)'); return; } }
    else if (c.tipo === 'numero') v = String(v).replace(',', '.');
    else if (c.tipo === 'foto') v = cmmFotoDrive_(v);
    else v = String(v).trim();
    if (c.codigo) v = cmmCodigo_(v);
    if (c.arreglo) v = [v];
    if (c.k === 'todoOk') v = v === 'Sí';
    if (c.k === 'PROBLEMAS') v = [v];
    if (c.k.indexOf('.') > 0) { const p = c.k.split('.'); x[p[0]] = x[p[0]] || {}; x[p[0]][p[1]] = v; } else x[c.k] = v;
  });
  return { x: x, falta: falta };
}

/** Registra lo cargado en todas las hojas CARGA MANUAL de los módulos. Cada 6 horas y desde el menú. */
function procesarCargaManualModulos() {
  const out = [], libros = {};
  CMM_FORMS.filter(F => !F.soloDatos).forEach(F => {
    let ok = 0, mal = 0;
    try {
      const ss = F.libro(), k = ss.getId(); libros[k] = libros[k] || ss;
      const sh = libros[k].getSheetByName(F.hoja); if (!sh || sh.getLastRow() < CMM_FILA) return;
      const n = F.campos.length, V = sh.getRange(CMM_FILA, 1, sh.getLastRow() - CMM_FILA + 1, n + 2).getValues();
      V.forEach((r, i) => {
        if (!r.slice(0, n).some(v => String(v).trim()) || /^registrad/i.test(String(r[n]))) return;
        const set = (estado, reg) => sh.getRange(CMM_FILA + i, n + 1, 1, 2).setValues([[estado, reg || '']]);
        try {
          const p = cmmParse_(F, r), x = p.x, falta = p.falta;
          if (falta.length) { set('Falta: ' + falta.join(', ')); mal++; return; }
          const est = F.est ? F.est(x) : x.ESTABLECIMIENTO; delete x._est;
          const res = (F.fn ? F.fn(est, x) : cmmLlamar_(F.accion, est, F.envolver ? { datos: x, quien: CMM_QUIEN } : x)) || {};
          if (res.ok === false) { set('No se registró: ' + (res.mensaje || res.error || 'error')); mal++; return; }
          set('Registrado ' + Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm') + (res.aviso ? ' · ' + res.aviso : ''), String(res.id || res.ID || res.caso || (res.accion && res.accion.ID) || ''));
          ok++;
        } catch (e) { set('No se pudo registrar: ' + e.message); mal++; }
      });
    } catch (e) { out.push(F.hoja + ': ' + e.message); return; }
    if (ok || mal) out.push(F.hoja.replace('CARGA MANUAL · ', '') + ': ' + ok + ' registrada(s)' + (mal ? ', ' + mal + ' para corregir' : ''));
  });
  if (out.length && typeof pcBump_ === 'function') try { pcBump_(); } catch (e) {}
  const t = out.length ? out.join(' · ') : 'Nada nuevo en las CARGA MANUAL de los módulos.';
  try { SpreadsheetApp.getActiveSpreadsheet().toast(t, 'Sistema HyS', 10); } catch (e) {}
  Logger.log(t); return t;
}
