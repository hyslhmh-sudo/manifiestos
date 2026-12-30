/**
 * SISTEMA HyS · MENÚ «Sistema HyS» del libro general (funciona sin GitHub)
 * Todo lo que hace el portal se puede abrir desde acá. El «portal de respaldo» es el mismo portal servido por Google.
 */

const URL_GITHUB = { portal: 'https://hyslhmh-sudo.github.io/manifiestos/portal.html', app: 'https://hyslhmh-sudo.github.io/manifiestos/', diagnostico: 'https://hyslhmh-sudo.github.io/manifiestos/diagnostico.html' };
// Dirección de la implementación en uso (la misma que usan el portal y la aplicación). Si algún día cambia, se corrige acá.
const URL_SISTEMA = 'https://script.google.com/macros/s/AKfycbwEf6wxSyzMPh0vu2qoeMJnBwZHNu6IRJgCnAG1sykyuu5N4N4JEFUd_Ve_0Zlu5nME/exec';
function urlRespaldo_(p) { return URL_SISTEMA + '?p=' + p; }

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Sistema HyS')
    .addItem('Abrir el portal', 'menuPortal')
    .addItem('Abrir el portal de respaldo (sin GitHub)', 'menuPortalRespaldo')
    .addSubMenu(ui.createMenu('Otras páginas sin GitHub (respaldo)')
      .addItem('Mi establecimiento', 'menuAppRespaldo')
      .addItem('Página para referentes', 'menuReferentesRespaldo')
      .addItem('MIPyV · registro de visita', 'menuMipyvRespaldo'))
    .addSeparator()
    .addSubMenu(ui.createMenu('Documentos')
      .addItem('Pedir número de documento', 'menuPedirNumero')
      .addItem('Abrir el registro de documentos', 'menuAbrirRegistro'))
    .addSubMenu(ui.createMenu('Diagnóstico y plan de acción')
      .addItem('Generar informe de diagnóstico', 'menuGenerarInforme')
      .addItem('Abrir los planes de acción', 'menuPlanes')
      .addItem('Abrir la página para referentes', 'menuReferentes'))
    .addSubMenu(ui.createMenu('Incendio')
      .addItem('Notas de extintores vencidos (una por lugar)', 'menuNotasExtintores')
      .addItem('Etiquetas QR para imprimir (extintor + chapa baliza)', 'menuEtiquetasQR')
      .addItem('HMH · Lista de extintores para mover (para SOMI)', 'menuUbicLista')
      .addItem('HMH · Aplicar los marcados como «Movido» en REVISION_UBIC', 'menuUbicAplicar'))
    .addSubMenu(ui.createMenu('Riesgos')
      .addItem('NTE · Nómina de trabajadores expuestos (en el portal)', 'menuNTE'))
    .addSubMenu(ui.createMenu('Siniestros')
      .addItem('Abrir el libro de siniestros', 'menuSiniestros')
      .addItem('Recalcular siniestros (estados y días de baja)', 'menuRecalcularSiniestros'))
    .addSubMenu(ui.createMenu('Bandeja de entrada')
      .addItem('Revisar la carpeta 07 BANDEJA DE ENTRADA', 'bandejaRevisarCarpeta')
      .addItem('Aplicar lo aprobado en la hoja BANDEJA', 'bandejaAplicarAprobados')
      .addItem('Abrir la bandeja en el portal', 'menuBandeja')
      .addItem('Generar modelos para completar (en el portal)', 'menuModelos'))
    .addSubMenu(ui.createMenu('Bases y libros')
      .addItem('Pasar a los libros los datos de la BASE COMÚN', 'actualizarLibrosDesdeBaseComun')
      .addItem('Agregar a los libros los sitios nuevos', 'sincronizarSitiosLibros')
      .addItem('Armar las hojas EMPEZÁ ACÁ de los libros', 'armarEmpezaAca')   // 30/11/2026 · EmpezaAca.gs
      .addItem('Sitios: revisar nombres en los libros', 'sitRelevarNombres')   // 30/11/2026 · Sitios.gs (código único de sitios)
      .addItem('Sitios: corregir los nombres marcados', 'sitAplicarNombres')
      .addItem('Actualizar ahora el portal y el tablero de control', 'actualizarAhoraPortalYTablero')
      .addItem('Actualizar ahora el tablero del diagnóstico', 'actualizarAhoraDiagnostico')
      .addItem('Vincular comités y contactos con la base de personal', 'vincularComitesYContactos')
      .addItem('Traer CUIL, fechas y exposición desde el NTEAR 2026 (a la Bandeja)', 'sincronizarDesdeNTEAR')
      .addItem('Comparar personas de los módulos con la base (solo mirar)', 'compararPersonasModulos'))   // 01/12/2026 · PersonasComparar.gs
    .addSubMenu(ui.createMenu('Aplicación de manifiestos')
      .addItem('Abrir la aplicación', 'menuApp')
      .addItem('Abrir la aplicación de respaldo (sin GitHub)', 'menuAppRespaldo')
      .addItem('Registrar ahora la hoja CARGA MANUAL de los libros', 'menuProcesarCargaManual'))
    .addSubMenu(ui.createMenu('CARGA MANUAL de los módulos (respaldo)')   // 30/11/2026 · CargaManualModulos.gs
      .addItem('Registrar ahora las CARGA MANUAL de los módulos', 'procesarCargaManualModulos')
      .addItem('Actualizar las listas de las CARGA MANUAL', 'actualizarListasCargaManualModulos'))
    .addSeparator()
    .addItem('Ayuda: cómo se usa', 'menuAyuda')
    .addItem('Ayuda: dónde está cada cosa (administración)', 'menuAyudaAdmin')
    .addToUi();
}

function abrirUrl_(url, titulo) {
  const h = HtmlService.createHtmlOutput('<div style="font-family:Arial,sans-serif;font-size:14px">Abriendo… Si no se abre solo, <a href="' + url + '" target="_blank">tocá acá</a>.</div>' +
    '<script>window.open(' + JSON.stringify(url) + ', "_blank"); setTimeout(function(){ google.script.host.close(); }, 1500);</script>').setWidth(360).setHeight(90);
  SpreadsheetApp.getUi().showModalDialog(h, titulo || 'Abrir');
}
function menuPortal() { soloInterno_(arguments); abrirUrl_(URL_GITHUB.portal, 'Portal HyS'); }
function menuPortalRespaldo() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('portal'), 'Portal de respaldo'); }
function menuAppRespaldo() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('app'), 'Mi establecimiento (respaldo)'); }
function menuReferentesRespaldo() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('diagnostico'), 'Página para referentes (respaldo)'); }
function menuMipyvRespaldo() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('mipyv'), 'MIPyV (respaldo)'); }
function menuPlanes() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('portal') + '#plan', 'Planes de acción'); }
function menuReferentes() { soloInterno_(arguments); abrirUrl_(URL_GITHUB.diagnostico, 'Página para referentes'); }
function menuBandeja() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('portal') + '#bandeja', 'Bandeja de entrada'); }
function menuModelos() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('portal') + '#modelos', 'Modelos para completar'); }
function menuNTE() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('portal') + '#nte', 'NTE'); }
function menuApp() { soloInterno_(arguments); abrirUrl_(URL_GITHUB.app, 'Aplicación de manifiestos'); }
function menuAppRespaldo() { soloInterno_(arguments); abrirUrl_(urlRespaldo_('app'), 'Aplicación de respaldo'); }
function menuSiniestros() { soloInterno_(arguments); const ss = typeof accLibro_ === 'function' ? accLibro_() : null; if (!ss) return SpreadsheetApp.getUi().alert('El libro de siniestros no está armado.'); abrirUrl_(ss.getUrl(), 'Libro de siniestros'); }
function menuRecalcularSiniestros() { soloInterno_(arguments); SpreadsheetApp.getUi().alert(typeof accRecalcularTodo_ === 'function' ? accRecalcularTodo_() : 'Falta Modulo4.gs.'); }

// ------------------------------------------------------------------ Ayuda (panel lateral). Se amplía en la etapa de Ayuda.
const AYUDA_USO = [
  ['Para empezar', 'Todo se maneja desde el <b>portal</b>. Si GitHub no funciona, usá <b>Sistema HyS › Abrir el portal de respaldo</b>: es el mismo portal, con otro enlace.'],
  ['Diagnóstico de un establecimiento', 'Portal › Diagnóstico de residuos › elegí el establecimiento. Primero la pestaña <b>Establecimiento</b> (los puntos marcados «Primero»), después cada lugar. Guardá de a partes. Al terminar, <b>Cerrar diagnóstico</b>.'],
  ['Informe', 'Con el diagnóstico cerrado: <b>Generar informe</b>. Se crea el documento, el PDF, el número HYSL y el plan de acción. Para corregir algo, <b>Generar nueva revisión</b> (no empieces un diagnóstico nuevo).'],
  ['Envío', '<b>Copiar correo</b> y pegarlo en tu correo con el PDF adjunto. El sistema nunca envía correos solo. Después, en Plan de acción, <b>Marcar como enviado</b> con la fecha.'],
  ['Respuesta de la Dirección', 'Plan de acción › el informe › cargá responsable y fecha prevista de cada recomendación › <b>Guardar cambios</b>. «Cumplida» necesita evidencia; «Descartada», el motivo.'],
  ['Modelos y bandeja', 'Documental › <b>Modelos para completar</b>: generás la planilla prellenada y la mandás. Cuando vuelve: Documental › <b>Bandeja de entrada</b> › subir el archivo (o dejarlo en Drive › 07 BANDEJA DE ENTRADA). El sistema muestra qué cambiaría y vos aprobás. Modelos disponibles: respuesta a un informe, contactos, red de HyS, nómina de personal, datos del establecimiento e <b>inventario de agua</b> (tanques, cisternas y canillas de cualquier establecimiento, incluidos los que se sumen).'],
  ['NTE (nómina de expuestos)', 'Riesgos › <b>NTE</b> › elegí el establecimiento. 1) Revisá los datos que faltan (CUIL, ingreso, puesto). 2) Completá la matriz de exposición: códigos ESOP por servicio y función, o NO EXPUESTO (la sugerencia es orientativa). 3) Generar la NTE: planilla con el formato del Autoseguro, para firmar y enviar a dgautoseguro@gmail.com. Se renueva cada 12 meses y ante altas, bajas o cambios de puesto.'],
  ['Números de documento', 'Para notas o actas hechas fuera del sistema: Documental › Registro de documentos HYSL › <b>Pedir número</b>. Un número mal pedido no se borra: se anula con motivo.']
];
const AYUDA_ADMIN = [
  ['Personas: comparar y conectar con la base (01/12/2026)', '<b>Sistema HyS › Bases y libros › «Comparar personas de los módulos con la base»</b> arma BASE COMÚN › PERSONAS_COMPARACION: cada persona de Capacitaciones, Cocina, Radiaciones y Siniestros y si coincide con la BASE DE TRABAJADORES, no está, figura de baja, tiene otro nombre o es de otro establecimiento. «Rota entre HZT y HMH» no es error (el personal rota entre los dos hospitales). Solo para mirar: no cambia datos. Módulos ya conectados a la base (el nombre sale de la base por DNI): <b>Cocina</b>.'],
  ['Código único de sitios (30/11/2026)', 'Cada sitio de BASE COMÚN › SITIOS tiene un <b>ID_SITIO</b> que no cambia (por ejemplo HZT-AMAYA) y <b>OTROS_NOMBRES</b> con las otras formas en que aparece en los libros. <b>Sistema HyS › Bases y libros › «Sitios: revisar nombres en los libros»</b> arma la hoja SITIOS_NOMBRES (cada nombre usado, dónde, cuántas veces y a qué sitio corresponde). En la columna DECISION elegís «Cambiar al nombre del sistema», «Dejar así» o «Es un sitio nuevo». Con «Sitios: corregir los nombres marcados» se cambian en extintores, tanques, canillas, radiaciones y MIP; los manifiestos se corrigen a mano. Todo queda en HISTORIAL.'],
  ['EMPEZÁ ACÁ (30/11/2026)', 'Cada libro tiene como primera hoja «EMPEZÁ ACÁ»: todas sus hojas con qué es cada una y un enlace. Verde = CARGA MANUAL; amarillo = para completar; gris = lo escribe el sistema. Se rearma con <b>Sistema HyS › Bases y libros › Armar las hojas EMPEZÁ ACÁ de los libros</b> (por ejemplo, después de sumar hojas).'],
  ['CARGA MANUAL de respaldo (30/11/2026)', 'Si el portal, «Mi establecimiento» o GitHub no andan: en el libro de cada módulo hay hojas verdes «CARGA MANUAL · …» (análisis de agua y limpieza de tanques en DIAGNÓSTICO DE AGUA; control de extintores y novedades en PROTECCIÓN CONTRA INCENDIOS; Plan de acción en BASE COMÚN; residuos en cada libro; MIP en su libro). Una fila por cosa, eligiendo de las listas. Se registra sola cada 6 horas o con <b>Sistema HyS › CARGA MANUAL de los módulos › Registrar ahora</b>, con las mismas reglas que el portal. En ESTADO queda «Registrado» o lo que falta. Fotos y PDF: enlace de Drive.'],
  ['Datos de establecimientos y sitios', 'BASE COMÚN › ESTABLECIMIENTOS y SITIOS (con el código REFES). Después de cambiar algo: <b>Sistema HyS › Bases y libros › Pasar a los libros los datos de la BASE COMÚN</b>.'],
  ['Contactos y correos', 'BASE COMÚN › CONTACTOS.'],
  ['Trabajadores', 'BASE DE TRABAJADORES (una hoja por establecimiento). Es la única fuente de personas: direcciones, jefaturas (CARGO_CONDUCCION) y comités (COMITES) son datos de cada persona. Al cargar un responsable en la ficha del establecimiento se vincula solo; para lo ya cargado: Sistema HyS › Bases y libros › Vincular comités y contactos. CUIL, fechas y exposición del NTEAR 2026: Bases y libros › Traer desde el NTEAR (queda en la Bandeja para aprobar).'],
  ['Puntos del diagnóstico', 'DIAGNÓSTICO › ITEMS: texto, peso, crítico, referencia normativa, recomendación (ACCION), tipo, costo, CONDICION (cuándo se pregunta), PREVIO (va primero) y MEJORA_SI (qué respuestas generan mejora). Para no usar un punto: ACTIVO = No.'],
  ['Textos y datos de los informes', 'BASE COMÚN › CONFIG_INFORMES (firma, cargo, contacto, plazos, plantilla), NORMATIVA, TIPOS_ACCION, TEXTOS_SITUACION y REGLAS_REDACCION.'],
  ['Plantilla del informe', 'Documento «PLANTILLA · Informe HYSL (no borrar)» en la carpeta SISTEMA HyS. Solo se edita el pie.'],
  ['Registro de documentos y plan de acción', 'Libro general › REGISTRO_DOCUMENTOS · DIAGNÓSTICO › PLAN_ACCION.'],
  ['Modelos y bandeja', 'Drive › SISTEMA HyS › 06 MODELOS PARA COMPLETAR (lo generado, por establecimiento) y 07 BANDEJA DE ENTRADA (lo recibido; después pasa a Procesados o Con errores). Registro: libro general › BANDEJA.'],
  ['NTE y códigos ESOP', 'BASE COMÚN › ESOP (listado oficial, Res. SRT 81/2019 Anexo III; editable) · BASE DE TRABAJADORES › MATRIZ_EXPOSICION (códigos por servicio y función; si una persona tiene AGENTES_ESOP propio, manda lo de la persona) · NTE generadas: carpeta del establecimiento › NTE. Datos del encabezado opcionales en CONFIG_INFORMES: NTE_ORGANISMO, NTE_CUIT, NTE_CIIU, NTE_ACTIVIDAD, NTE_CORREO_APPC.'],
  ['Errores del sistema', 'Libro general › ERRORES_SISTEMA (qué falló y cuándo).'],
  ['Código', 'Extensiones › Apps Script (proyecto «Sistema HyS»). Después de cambiar código: Implementar › Administrar implementaciones › ✏️ › Nueva versión.']
];
function ayudaHtml_(titulo, items) {
  return HtmlService.createHtmlOutput('<div style="font-family:Arial,sans-serif;font-size:13px;color:#1D2B31;line-height:1.45"><h3 style="color:#0D313F;margin:4px 0 10px">' + titulo + '</h3>' +
    items.map(i => '<div style="margin:0 0 12px"><b style="color:#0D313F">' + i[0] + '</b><div>' + i[1] + '</div></div>').join('') + '</div>').setTitle(titulo);
}
function menuAyuda() { soloInterno_(arguments); SpreadsheetApp.getUi().showSidebar(ayudaHtml_('Ayuda · cómo se usa', AYUDA_USO)); }
function menuAyudaAdmin() { soloInterno_(arguments); SpreadsheetApp.getUi().showSidebar(ayudaHtml_('Ayuda · dónde está cada cosa', AYUDA_ADMIN)); }