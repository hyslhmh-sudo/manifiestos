// Perfil: cuánto tarda cada función por dentro (tiempo propio), por pantalla. Solo lee.
function medirVelTemporal() {
  const G = globalThis, ST = [], sal = []; let A = {};
  const nombres = PERFIL_FUNCIONES_;
  nombres.forEach(n => { const f = G[n]; if (typeof f !== 'function') return; G[n] = function () { const m = { h: 0 }, t = Date.now(); ST.push(m); try { return f.apply(this, arguments); } finally { const d = Date.now() - t; ST.pop(); if (ST.length) ST[ST.length - 1].h += d; const a = A[n] = A[n] || [0, 0, 0]; a[0]++; a[1] += d - m.h; a[2] += d; } }; });
  const P = (n, f) => { A = {}; const t = Date.now(); let e = ''; try { f(); } catch (x) { e = ' ERR ' + x.message; } const tot = Date.now() - t;
    sal.push('## ' + n + ' ' + tot + e + ' :: ' + Object.keys(A).filter(k => A[k][1] > 120).sort((a, b) => A[b][1] - A[a][1]).slice(0, 16).map(k => k + ' x' + A[k][0] + ' ' + A[k][1] + (A[k][2] > A[k][1] * 1.3 ? '/' + A[k][2] : '')).join(' · ')); };
  const c = CacheService.getScriptCache(), olvida = L => { try { c.removeAll(L); } catch (e) {} };
  PERFIL_ESCENAS_(P, olvida);
  Logger.log(sal.join('\n'));
}
const PERFIL_FUNCIONES_ = 'M_ abrirUrl_ accActivo_ accAnularNov_ accAnular_ accArchivo_ accArchivos_ accBuscar_ accCelda_ accClaveDe_ accClaveGuardar_ accCorregir_ accDenuncia_ accEscribir_ accExposicion_ accFiltrarEst_ accGuardar_ accHabEst_ accHabilitacion_ accHabilitados_ accIncPermisos_ accIso_ accLeer_ accLibro_ accLista_ accModulosDe_ accModulosPersonales_ accNovedad_ accOrdenarArchivos accParam_ accPermite_ accPersonaDatos_ accPersona_ accPortalLista_ accPortalPersona_ accPortal_ accRecalcularTodo accRecalcular_ accResumen_ accSimular_ accUsaPersonales_ accValidarDen_ accVisibles_ acceso_ accesosLeer_ activarCap013011 activarCoc02Pla023011 activarReglas2911 actualizarAhoraDiagnostico actualizarAhoraPortalYTablero actualizarCatalogoDiagnostico actualizarIncendioEquipos24nov actualizarLibroSiniestros actualizarLibrosDesdeBaseComun actualizarListasCargaManualModulos actualizarModuloIncendio29oct actualizarPortal actualizarTableroControl actualizarTableroDiagnostico agregar_ agruparManifiestos_ aguaCarpetaEst_ aguaLabAcciones_ aguaLabAnular_ aguaLabAviso_ aguaLabCrudo_ aguaLabEstado_ aguaLabFila_ aguaLabIso_ aguaLabLugares_ aguaLabMuestras_ aguaLabOlvidar_ aguaLabPedidos_ aguaLabRegistros_ aguaLabRemitente_ aguaLabRes_ aguaLabSolCierre_ aguaLabSolHoja_ aguaLabSolicitar_ aguaLabSolicitudes_ aguaLabTanques_ aguaLab_ ajustarHojasSistema alerta_ aplicarDecisionesBandeja3011 armarEmpezaAca armarEmpezaAcaSigue armarInvestigacionSiniestros armarLibros armarModuloPersonal armarModuloPlagas asegurarFormulas_ aucAnotar_ aucCargas_ aucCopia_ aucErrores_ aucIncendio_ aucRecordar_ aucRepetidos_ aucResiduos_ aucRevisar_ aucVeces_ audAbrir_ audAlPlan_ audAplica_ audCacheRenovar_ audCache_ audCarpetaEst_ audCatDe_ audCerrar_ audCrear_ audFoto_ audHallazgoGuardar_ audHallazgos_ audHoja_ audInternaDesde_ audInternaMes_ audItems_ audLeer_ audListar_ audLugaresCalc_ audLugares_ audOpciones_ audPerfilesCalc_ audPerfiles_ audPuntos_ audRed_ audResponder_ audResultado_ audSet_ audTablaBC_ audVerificar_ autocontrolDiario autorizarInformes ayudaHtml_ bandejaAplicarAprobados bandejaRevisarCarpeta baseComun_ bibCambiar_ bibCarpeta_ bibEstado_ bibGuardar_ bibHoja_ bibLeer_ bibListar_ bibPara_ bibSugeridos_ bjAplicarTrab_ bjAplicar_ bjCabTrab_ bjCambios_ bjCarpeta_ bjCarpetas_ bjDescHoja_ bjDescartados_ bjDescartar_ bjGenerar_ bjGuardarPropuesta_ bjHojaTrab_ bjHoja_ bjLeerSheet_ bjListar_ bjProponer_ bjSubir_ cachePut_ calcularIndicadores capsAgregar_ capsGuardar_ capsLeer_ capsLibro_ capsListas_ capsPortalDatos_ capsPortal_ capsRelRed_ capsResumen_ capsRevisar_ capsUltimos_ capsVer_ cargarTareasMelani3nov carpetaLibros_ carpeta_ cartBase_ cartDatos_ cartEscribir_ cartFiltrar_ cartGuardar_ cartHoja_ cartLeerTexto_ cartLeer_ cartListas_ cartLunes_ cartPortal_ cartPreparar_ cartSincronizar_ cartTitulo_ catalogo_ certAncho_ certCab_ certCantCab_ certCantFila_ certCantLeer_ certGeneral_ cfgEst_ cgBorrador_ cgBuscar_ cgCaps_ cgCarpeta_ cgCicloIni_ cgContactos_ cgCorreoDescartar_ cgCorreoEnviar_ cgCorreoVer_ cgCorreos_ cgDatosInforme_ cgEsc_ cgFecha_ cgHistorial_ cgHoja_ cgHtmlJefatura_ cgInfJefatura_ cgInformeOpciones_ cgInforme_ cgListas_ cgMailsAplicar_ cgMailsPrevia_ cgMensajes_ cgMeta_ cgMsgBuscar_ cgParticipantes_ cgPersonaGuardar_ cgPersona_ cgPersonalJefatura_ cgPortal_ cgProximos_ cgRemitente_ cgSet_ cjGet_ cjPut_ claveOk_ clavesEstados_ clavesMapa_ cmFecha_ cmProcesarLibro_ cmmCapsGuardar_ cmmDosisGuardar_ cmmExtintores_ cmmFecha_ cmmFotoDrive_ cmmHijos_ cmmHoja_ cmmHora_ cmmListas_ cmmLlamar_ cmmMes_ cmmParse_ cmmPrepararTodo_ cmmPuntos_ cmmTanques_ cocAbrir_ cocArchivo_ cocBaseMapa_ cocCorreo_ cocDiagLeer_ cocDniBase_ cocEstadoDoc_ cocFoto_ cocGuardar_ cocHojaPersonas_ cocInfDatos_ cocInforme_ cocItems_ cocLista_ cocLugares_ cocPersonaGuardar_ cocPersonas_ cocPortal_ cocProbarInforme_ cocRed_ cocResumenPersonas_ cocSugerencias_ cocSugeridas_ cocTablero_ cocTipo_ compararPersonasModulos conLock_ configInformes_ config_ construirBaseComun construirBaseTrabajadores construirDiagnosticoResiduos construirModuloAgua construirModuloCocinas construirModuloIncendio construirModuloPlagas construirModuloRadiaciones corregirEncabezados corregirEnlacesGeneral corrigeMacarena3011 crearLibrosFaltantes crearPlantillaInforme cruceNocturnoPersonal cvAlta_ cvAvisos_ cvBaseMapa_ cvCambiosResolver_ cvCambios_ cvComparar_ cvCuenta_ cvDatos_ cvDecidir_ cvEditar_ cvHistHoja_ cvLock_ cvLote_ cvMarcarRev_ cvPortal_ cvPropHoja_ cvPropuesta_ cvResolverAvisos_ cvRevHoja_ dacAccion_ dacAvisos_ dacCarpeta_ dacClasificar_ dacConector_ dacConfigRep_ dacConfirmar_ dacCrearNota_ dacDatos_ dacDestinatario_ dacEnviarReporte_ dacListas_ dacMiRed_ dacPlazoNota_ dacPlazos_ dacPortal_ dacProximoId_ dacProximoNro_ dacQuitarAntecedentes_ dacReporteHtml_ dacSS_ dacSeguimiento_ dacSet_ dacSinCursiva_ dacSupConfig_ dacSupRed_ dacSupervision_ dacSuplente_ dacTabla_ dacTipos_ datAbrir_ datAgregar_ datEliminar_ datEncabezado_ datGuardar_ datH_ datHistorial_ datHoja_ datHojas_ datIdDe_ datLibros_ datLimpiarCaches_ datNorm_ datPapeleraHoja_ datPapelera_ datPoner_ datPortal_ datProp_ datProps_ datRestaurar_ datTxt_ datosM8_ dgmAbrir_ dgmConstruir_ dgmCorreo_ dgmDiagLeer_ dgmFoto_ dgmGuardar_ dgmHallazgos_ dgmInfDatos_ dgmInforme_ dgmItems_ dgmLista_ dgmLugares_ dgmPortal_ dgmProbarInforme_ dgmReservorios_ dgmTablero_ diagAplica_ diagFaltantes_ diagPerfilABase_ diagRed_ diagRelevamientoInicial_ diagRespuestas_ diagSugerencias_ doGet doPost doPost0_ docActualizar_ docCarpetaEst_ docCodEst_ docEspejo_ docEstAnular_ docEstEstado_ docEstGuardar_ docEstLista_ docEstPortal_ docEstResumen_ docHoja_ docNumeroMenu docNumero_ docRegistro_ docSoloPdf_ docsApi_ eaArmar_ eaLibro_ eaLibros_ eaTipos_ edifLista_ edifPortal_ edifRevisar_ encabezar_ enlazarEscaneos_ entAplicar_ entDatos_ entEnvio_ entFilas_ entGuardar_ entHoja_ entNovedad_ entPeriodo_ entPersonas_ entRed_ entServicio_ entSumar_ entUnidad_ enviarReporteSemanal envioAnotar_ envioClave_ envioLeer_ eqActividad_ eqDatos_ eqGuardar_ eqHoja_ eqLeer_ eqPortal_ equivalencias_ esMaestra_ escaneoDe_ est_ fechaPunto_ fecha_ filas_ fotoManFalta_ fotosBloqueo_ fotosDe_ fotosPendientes_ generarClavesAccesos generarHallazgos_ generarInforme_ generarLibro_ generarTableroDiagnostico gesAccionGuardar_ gesAccionNueva_ gesAgregar_ gesAlcanceGuardar_ gesAlcance_ gesAsignar_ gesBandeja_ gesDatos_ gesDevolver_ gesElevar_ gesEmpColumnas_ gesEscribir_ gesHallazgoGuardar_ gesHoja_ gesLeer_ gesMirar_ gesNivelDe_ gesPortal_ gesPrioridad_ gesSembrarAlcance_ gesSiguiente_ gesTraer_ gregAnotar_ gregDatos_ gregDetectar_ gregFeriados_ gregGuardar_ gregHoja_ gregLeer_ gregParams_ gregSemilla_ grisCols_ guardarCertificado_ guardarFoto_ guardarFotos_ guardarHallazgo_ guardarLote_ guardarManifiesto_ guardarRelevamiento_ guardarServicio_ hojaLotes_ hojaTrab_ hoja_ impAudBlanco_ impAudHecha_ impAudPuntos_ impCond_ impDiagBlanco_ impDiagFilas_ impDiagFuente_ impDiagHecho_ impDiagOps_ impDoc_ impExt_ impFila_ impFirmadaFila_ impFirmada_ impFirmadas_ impFirmas_ impHojaFir_ impHoja_ impImg_ impIncRec_ impInfra_ impLugarOk_ impM8_ impNombreEst_ impOpcTema_ impOpciones_ impPlgRecBlanco_ impPlgRec_ impPortal_ impRed_ impRgrl_ impSitiosRes_ importarExtintoresIncendio importarLibro_ incAnotarCambio_ incCarpetaEst_ incControlEstado_ incControlGuardar_ incCorreosFalla_ incDatos_ incDependencias_ incDetalle_ incEqColumna_ incEqListas_ incEq_ incEscribir_ incEstadoExt_ incExtGuardar_ incFallasInventario_ incFallas_ incFechaFuente_ incFechasFalla_ incFotoChica_ incFoto_ incFotos_ incHojaFallas_ incIntercambiar_ incLeer_ incMailResumen_ incPorVencer_ incPortal_ incRchHoja_ incRchResuelto_ incRechazoVisto_ incRechazo_ incRechazos_ incRed_ incRegistrarFalla_ incResolverFalla_ incResumen_ incSembrarSitios_ incSrvAvisos_ incSrvBuscar_ incSrvCorreosNov_ incSrvHoja_ incSrvIdentidad_ incSrvListar_ incSrvMail_ incSrvNovedad_ incSrvPortal_ incSrvRecorrida_ incSrvRed_ incSrvResolverNov_ incSumarDias_ incSumarMeses_ incTablero_ incValidar_ incVerificar_ incVtoControl_ incnAntecedentes_ incnCompraFilas_ incnEsc_ incnFundamento_ incnGrupos_ incnIncluidos_ incnIram_ incnListar_ incnNombre_ incnNotaMenu incnNota_ incnPedidosCompra_ incqDatosExt_ incqHojaHtml_ incqHojaMenu incqHoja_ incqListar_ incqLugar_ incqMarcarMenu incqMarcar_ incqQrSvg_ incuFila_ incuGuardar_ incuHoja_ incuListaHtml_ incuListar_ incuLote_ incuMovido_ incuRegistro_ indHoja_ indPortal_ indSemaforo_ infCelda_ infConfig_ infCorreo_ infDatos_ infEdifImg_ infEscenario_ infEst_ infFotos_ infNotas_ infRecomendaciones_ infTabla2_ infTabla_ informeCorreo_ informeDiag_ informeEdificios informeEdificiosFotos informeLB_ informeTrimOpciones_ informeTrim_ instalarActivadorSiniestros instalarActualizacionPortal instalarAuditoriaPorCategoria instalarAutocontrol instalarBandeja instalarCargaManual instalarCargaManualModulos instalarCruceNocturno instalarDiagnosticoBase instalarIndicadores instalarLibros instalarPortalPublico instalarPrecalentado instalarQuimicos instalarRegistroDocumentos instalarRelevCaps instalarReporteSemanal instalarRespaldo instalarSincronizacionDiaria invAbrir_ invArbol_ invColumnas_ invCompletarListas_ invCriterio_ invEstadisticas_ invFormas_ invGuardar_ invHoja_ invListas_ invNota_ invPoner_ invTrabajadores_ isoFecha_ itDatos_ itGrafico_ itRama_ itemsDeTipo_ itemsRelevamiento_ json_ lbCorreo_ lbIndicadores_ leerCertificados_ leerLotes_ leerManifiestos_ legajoAnexar_ legajoArchivo_ legajoBloques_ legajoCerrar_ legajoCrear_ legajoDir_ legajoDoc_ legajoGuardar_ legajoLeer_ legajoNte_ legajoTabla_ libBorrarSigue_ libEsSistema_ libHoja_ libLeer_ libMarcarHoja_ libMarcar_ libModulo_ libPortal_ libSeguir_ librosMapa_ limpiarAvisosAgua0811 listaActivosBC_ listaActivos_ lista_ manGeneral_ marcarLibros marcarLibrosSigue marcarPendientes3011 maudAguaAnalisis_ maudCocina_ maudDiag_ maudIncendio_ maudInformes_ maudInfra_ maudInvestigaciones_ maudModulo_ maudPct_ maudPlagasInsp_ maudRadiaciones_ maudResiduos_ maudRgrl_ medirResumenYResiduos0112 medirTablero0212 menuAbrirRegistro menuApp menuAppRespaldo menuAyuda menuAyudaAdmin menuBandeja menuClave menuEtiquetasQR menuGenerarHallazgos menuGenerarInforme menuGenerarLibro menuImportarLibro menuMipyvRespaldo menuModelos menuNTE menuNotasExtintores menuPedirNumero menuPlanes menuPortal menuPortalRespaldo menuProcesarCargaManual menuRecalcularSiniestros menuReferentes menuReferentesRespaldo menuSiniestros menuUbicAplicar menuUbicLista menuVersion mesLimiteFoto_ miAgregar_ miAnalisis_ miArchivo_ miAuditorias_ miCacheJson_ miCambiar_ miContratos0_ miContratos_ miDocumento_ miEncabezar_ miForm2_ miFormularios0_ miFormularios_ miFotosPend_ miGrupo_ miGuardarInv_ miHoja_ miId_ miInspeccion_ miLeerHoja_ miLeer_ miLimpieza_ miPlagaAviso_ miPlagaRegistro_ miRedCods_ miRed_ miRelevDep_ miSitios_ miSumarHabiles_ miTableroArmar_ miTablero_ moverAModuloAgua moverAModuloDocumentos moverAModuloResiduos notasAlPie_ notasPortal_ nro12_ nteActivos_ nteAgentes_ nteAntig_ nteCarpetaEst_ nteCatalogo_ nteFirma_ nteGenerar_ nteGrupo_ nteGuardarMatriz_ nteHojaMatriz_ nteLugarPersona_ nteLugares_ nteMatrizSinLock_ nteMatriz_ nteOrdenLugares_ nteRevisar_ nteSugerir_ ntpAnio_ ntpFecha_ ntpLeer_ nuevoLibro_ num_ onOpen pAConfirmar_ pBuscar_ pCapCorregirEst_ pCapsDe_ pCapsDnis_ pCapsLeer_ pComiteDesdePersona_ pComiteDueno_ pComiteGrupo_ pComitesCompartidos_ pCuilOk_ pDiagAbrir_ pDiagCalcular_ pDiagCapResiduos_ pDiagCapacitacionCalc_ pDiagCapacitacion_ pDiagCuadrante_ pDiagFoto_ pDiagGuardar_ pDiagItems_ pDiagLista_ pDiagPts_ pDiagTablero_ pDiagValor_ pEstablecimientos_ pExtrasGuardar_ pExtrasLeer_ pFechaISO_ pFichaCalc_ pFichaGuardar_ pFicha_ pFilasTrab_ pHistorial_ pImportar_ pInformesDiag_ pInvalidar_ pResumenTrab_ pResumen_ pTabla_ pTrabGuardar_ pTrabLugar_ pTrab_ pcBump_ pcClave_ pcGen_ pcLimpiarInternas_ pcPrecalentar_ pcProgramarRecalc_ pcRecalcularPesadas persBuscarBase_ persBuscar_ persDeBase_ persFecha_ persIndiceDe_ persIndice_ persTodos_ persTrasladar_ persVincular_ pinsHoja_ pinsItems_ plagCarpetaEst_ plagCerrarCaso_ plagHorario_ plagJornada_ plagMipyvApi_ plagMipyvHuella_ plagMipyvLibro_ plagMipyv_ plagProtocolo_ plagRevisar_ plagSolicitudResponder_ plagTabla_ planAbrir_ planDesdeInforme_ planEnviado_ planEstado_ planEvidencia_ planFilas_ planGuardar_ planHoja_ planListar_ planilla_ planosLeer_ plazoTramites3011 plgInspDatos_ plgInspGuardar_ plgInspRed_ portalAccion_ portal_ precalentarPortal precalentarPortalSigue prepararAvisosIncendio prepararAvisosMediciones prepararCantidadCertificados prepararDatosReglas2911 prepararHojaAccesos prepararNovedadesResiduos prepararServiciosIncendio primeraVacia_ probarAuditoriaInterna probarAutocontrol probarCapCarga probarCapGestion probarEquipo probarGestion probarHabilitacion probarHabilitacionEst probarImprimir probarIndPortal probarInforme probarInformeAgua probarInformeCapacitacion probarInformeCocinas probarInformePlagas probarInformeResiduos probarInspeccionPlagas probarListaActivos probarMiAuditorias probarParaValidar probarQuimicos probarReglas probarRespaldo probarSuplenteDesvios probarTableroPlagas probarTcHistorial procesarCargaManual procesarCargaManualModulos protegerClavesAccesos proteger_ pspAntecedentes_ pspIncluidas_ pspListar_ pspNota_ pspVisitas_ publicoActualizar qAlta_ qAviso_ qContacto_ qHojaCrear_ qJefaturaGuardar_ qJefaturas_ qOpciones_ qProponer_ qRed_ quien_ quimCarpeta_ quimDatos_ quimEstado_ quimGuardar_ quimHoja_ quimLugar_ quimPortal_ quimProductos_ quimRed_ quimServicio_ quimServicios_ quimValor_ radActualizar_ radAgregar_ radArchivo_ radBaseDe_ radBaseEscribir_ radBaseExp_ radBaseIndice_ radBaseOlvidar_ radBaseUno_ radBimDe_ radBims_ radCabeceras_ radCarpetaEst_ radConBase_ radControlGuardar_ radCruce_ radDatos_ radDetalle_ radDniBase_ radDocGuardar_ radDosisAnormal_ radDosisGuardar_ radDosisLeer_ radEstadoFecha_ radEventoGuardar_ radHojaDosis_ radHojaInv_ radInvAbrir_ radInvGuardar_ radInvLeer_ radInvMotivo_ radInvRevisar_ radLeer_ radMailMks_ radMesesCubiertos_ radMeses_ radMksAsunto_ radMksCorreo_ radMksTexto_ radMov_ radPersIx_ radPersonaGuardar_ radPortal_ radRed_ radResumenEst_ radSalaGuardar_ radSembrarSitios_ radSitioGuardar_ radSitiosEst_ radSugeridas_ radTablero_ radfAlta_ radfBaja_ radfDatos_ radfFirmas_ radfHoja_ radfNovedad_ radfOpciones_ radfTrabajador_ rctContratos_ rctEsperados_ rctHojas_ rctLeer_ rctRetiros_ rctUbicar_ recordarFallasIncendio recordarMediciones regAnularCert_ regAnularMan_ regAnularOtro_ regAnularSin_ regAnular_ regCargadoMan_ regCertificados_ regClaveMan_ regCorregir_ regEditar_ regFotoMan_ regGeneralSin_ regLibro_ regListarOtros_ regListar_ regManifiestos_ regMarcar_ regMio_ regMover_ regPuede_ regReabrir_ regRecalcCaso_ regRecalcEquipo_ regRecalcPunto_ regRecalcTanque_ registrarError_ reiniciarContadorM8 remEst_ remHoja_ remLunes_ remObsGuardar_ remObsLeer_ remPlazo_ remRed_ remSuma_ resCostos_ resFecha_ resFrecuencias_ resInfCalcular_ resInfCapac_ resInfDocumento_ resInfOpciones_ resInforme_ resLimiteDias_ resNovRed_ resProbarInforme_ resTablero_ respBorrarSigue_ respConservar_ respDia_ respFila_ respGuardar_ respLeer_ respLibros_ respLimpiar_ respNombre_ respRaiz_ respSub_ respTanda_ respXlsx_ respaldarAhora respaldarPlanillas respaldarSigue resumenFallasIncendio rgrlDetalle_ rgrlFilas_ rgrlGuardar_ rgrlLeer_ rgrlLibro_ rgrlLugares_ rgrlMedGuardar_ rgrlMedVigentes_ rgrlPoner_ rgrlPortal_ rgrlResumen_ rnovActualizarHoja_ rnovAvisos_ rnovCatalogo_ rnovGravedad_ rnovGuardar_ rnovHoja_ rnovLeer_ rnovLibro_ rnovListar_ rnovPortal_ rnovResolver_ servicios_ setF_ sincronizarDesdeCapacitaciones sincronizarDesdeNTEAR sincronizarEstablecimientos sincronizarSitiosLibros sitAplicarNombres sitFuentes_ sitIndice_ sitInstalarCodigos sitRelevarNombres sitResolver_ sitTabla_ sumarCartelesLibros3011 sysCarpeta_ sysGuardar_ sysLeer_ tbCalcular_ tbModulos_ tbTablero_ tcHistFecha_ tcHistGuardar_ tcHistHoja_ tcHistLeer_ tcHistPortal_ thApunta_ thCerrarPorRegistro_ thCerrar_ thHoja_ thMarcar_ thPendientes_ urlRespaldo_ vaciar_ vcModulo_ verCargaManualPendiente verificarCargasAccidentes verificarCargasAgua verificarCargasCocina verificarCargasMi verificarCargasPlagas versionSistema vincularComitesYContactos '.trim().split(' ');
// Compara las respuestas con Utilities.formatDate y con la cuenta directa, y mide por función
function PERFIL_ESCENAS_(P, olvida) {
  const U = Utilities, R = {}, notas = [], limpia = s => s.replace(/"(actualizado|calculado|segundos)":("[^"]*"|[\d.]+)/g, '');
  const rapido = new Proxy({}, { get: (o, k) => k === 'formatDate' ? (d, z, f) => z !== TZ ? U.formatDate(d, z, f) : f === 'yyyy-MM-dd' ? fISO_(d) : f === 'dd/MM/yyyy' ? fDMA_(d) : f === "yyyy-MM-dd'T'HH:mm" ? fISOh_(d) : U.formatDate(d, z, f) : typeof U[k] === 'function' ? U[k].bind(U) : U[k] });
  const E = { fotos: () => fotosPendientes_('HMH'), man: () => leerManifiestos_(SpreadsheetApp.openById(est_('HMH').libro)), rem: () => remRed_(true), restab: () => resTablero_(true), mi: () => miTablero_('HMH', { portal: true }), mimov: () => miTablero_('HMH', {}), reg: () => regListar_('HMH', true, 24), resumen: () => pResumen_(true), rad: () => { olvida(['rad_base_exp']); return radDetalle_N_('HMH'); }, tb: () => tbTablero_(true) };
  Object.keys(E).forEach(k => { globalThis.Utilities = U; if (k !== 'tb') P('viejo ' + k, () => R[k] = JSON.stringify(E[k]())); });
  globalThis.Utilities = rapido;
  Object.keys(E).forEach(k => { let y; P('NUEVO ' + k, () => y = JSON.stringify(E[k]())); if (k === 'tb') return; const a = limpia(R[k] || ''), b = limpia(y || ''); let i = 0; if (a !== b) while (a[i] === b[i]) i++; P(k + (a === b ? ' IGUAL ' + a.length : ' DISTINTO en ' + i + ' «' + a.slice(i - 40, i + 60) + '» «' + b.slice(i - 40, i + 60) + '»'), () => 0); });
  globalThis.Utilities = U;
}
const F_DESDE_ = Date.UTC(2010, 0, 2);
function fTxt_(d) { return d instanceof Date && d.getTime() >= F_DESDE_ && d.getTime() < 4e12 ? new Date(d.getTime() - 108e5).toISOString() : ''; }
function fISO_(d) { const t = fTxt_(d); return t ? t.slice(0, 10) : Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
function fISOh_(d) { const t = fTxt_(d); return t ? t.slice(0, 16) : Utilities.formatDate(d, TZ, "yyyy-MM-dd'T'HH:mm"); }
function fDMA_(d) { const t = fTxt_(d); return t ? t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) : Utilities.formatDate(d, TZ, 'dd/MM/yyyy'); }

// --- funciones nuevas para comparar ---
let PERS_TODOS_N_ = null;
function persIndice_N_(soloHojas) {   // soloHojas (30/12/2026): lista de hojas a leer; sin ella, todas
  const bt = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BASE_TRABAJADORES_ID')), L = [];
  bt.getSheets().forEach(sh => { const hoja = sh.getName(); if (PERS_NO_HOJAS.indexOf(hoja) >= 0 || (soloHojas && soloHojas.indexOf(hoja.trim()) < 0) || sh.getLastRow() < 6) return;
    const H = bjCabTrab_(sh); if (H.indexOf('DNI') < 0) return;
    sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().forEach((v, i) => { const dni = String(v[H.indexOf('DNI')]).replace(/\D/g, ''); if (!dni) return;
      L.push({ hoja: hoja, fila: 6 + i, H: H, v: v, dni: dni, tokens: persTokens_(v[H.indexOf('APELLIDOS')] + ' ' + v[H.indexOf('NOMBRES')]) }); }); });
  return L;
}
function persTodos_N_() {   // filas de TODOS (22 columnas; la última es el establecimiento), una sola lectura por pedido
  if (PERS_TODOS_N_) return PERS_TODOS_N_;
  const T = pBT_().getSheetByName('TODOS'), n = T ? T.getLastRow() - 5 : 0;
  return PERS_TODOS_N_ = n > 0 ? T.getRange(6, 1, n, 22).getValues() : [];
}
function persIndiceDe_N_(dnis) {
  const pido = {}, donde = {}, hojas = {}; dnis.forEach(d => { d = String(d || '').replace(/\D/g, ''); if (d) pido[d] = true; });
  if (!Object.keys(pido).length) return [];
  persTodos_N_().forEach(r => { const d = String(r[1]).replace(/\D/g, ''); if (pido[d]) { donde[d] = true; hojas[String(r[21]).trim()] = true; } });
  // Un DNI que no está en TODOS (recién cargado, o escrito como texto) se busca en todo el libro
  const faltan = Object.keys(pido).filter(d => !donde[d]);
  if (faltan.length > 5) return persIndice_N_().filter(x => pido[x.dni]);
  faltan.forEach(d => pBT_().createTextFinder('^\\D*' + d.split('').join('[. ]?') + '\\D*$').useRegularExpression(true).findAll().forEach(c => {
    const h = c.getSheet().getName(); if (PERS_NO_HOJAS.indexOf(h) < 0) hojas[h.trim()] = true; }));
  const L = persIndice_N_(Object.keys(hojas)).filter(x => pido[x.dni]), hay = {}; L.forEach(x => hay[x.dni] = true);
  return Object.keys(donde).some(d => !hay[d]) ? persIndice_N_().filter(x => pido[x.dni]) : L;   // si algo no coincide, se lee todo como antes
}
function persBuscarBase_N_(texto, dni, cod) {
  dni = String(dni || '').replace(/\D/g, '');
  if (dni) { const L = persIndiceDe_N_([dni]); if (L.length) return persBuscar_(L, '', dni, cod); }
  const T = persTodos_N_(); if (!T.length) return persBuscar_(persIndice_N_(), texto, '', cod);
  const r = persBuscar_(T.map(v => ({ hoja: String(v[21]).trim(), dni: String(v[1]).replace(/\D/g, ''), tokens: persTokens_(v[2] + ' ' + v[3]) })).filter(x => x.dni), texto, '', cod);
  if (!r.p) return r;
  const p = persIndiceDe_N_([r.p.dni]).find(x => x.hoja.trim() === r.p.hoja); return p ? { p: p } : persBuscar_(persIndice_N_(), texto, '', cod);
}
let RAD_PIX_N_ = {};
function radPersIx_N_(dnis) {   // DNI › ficha (null si no está)
  const faltan = dnis.filter(d => d && !(d in RAD_PIX_N_));
  if (faltan.length) { faltan.forEach(d => RAD_PIX_N_[d] = null);
    persIndiceDe_N_(faltan).forEach(x => { const y = RAD_PIX_N_[x.dni]; if (!y || (y.hoja === 'SIN_ASIGNAR' && x.hoja !== 'SIN_ASIGNAR')) RAD_PIX_N_[x.dni] = x; }); }
  return RAD_PIX_N_;
}
function radBaseUno_N_(dni) { const x = radPersIx_N_([dni])[dni]; if (!x) return null; const b = radBaseDe_(x); Object.keys(b).forEach(f => { if (!b[f]) delete b[f]; }); return b; }
function radBaseOlvidar_N_() { RAD_PIX_N_ = {}; PERS_TODOS_N_ = null; try { CacheService.getScriptCache().removeAll(['rad_base_ix', 'rad_base_exp']); } catch (e) {} }
function radBaseExp_N_(per) {
  const dnis = Array.from(new Set(per.map(p => String(p.DNI || '').replace(/\D/g, '')).filter(Boolean)));
  if (!dnis.length) return {};
  let sello = ''; try { sello = String(DriveApp.getFileById(PropertiesService.getScriptProperties().getProperty('BASE_TRABAJADORES_ID')).getLastUpdated().getTime()); } catch (e) {}
  const g = sello ? cacheGet_('rad_base_exp') : null, ix = g && g.sello === sello ? g.ix : {};
  if (dnis.every(d => d in ix)) return ix;
  const faltan = dnis.filter(d => !(d in ix)); radPersIx_N_(faltan); faltan.forEach(d => { ix[d] = radBaseUno_N_(d); });
  if (sello) cachePut_('rad_base_exp', { sello: sello, ix: ix }, 21600);
  return ix;
}
function radDniBase_N_(dni) {
  dni = String(dni || '').replace(/\D/g, ''); if (dni.length < 6) return null;
  const b = radBaseUno_N_(dni); return b ? Object.assign({ dni: dni, nombre: '', cuil: '', email: '', telefono: '', funcion: '', servicio: '', servicios: '', titulo: '', matricula: '', est: '', estado: '' }, b) : null;
}
function radConBase_N_(per) {
  let ix = {}; try { ix = radBaseExp_N_(per); } catch (e) { return per; }
  return per.map(p => { const b0 = ix[String(p.DNI || '').replace(/\D/g, '')]; if (!b0) return Object.assign({}, p, { EN_BASE: 'No' });
    const b = Object.assign({ nombre: '', cuil: '', email: '', telefono: '', funcion: '', servicio: '', servicios: '', titulo: '', matricula: '', est: '', estado: '' }, b0), o = Object.assign({}, p, { EN_BASE: 'Sí', BASE_ESTADO: b.estado, BASE_EST: b.est });
    [['APELLIDO_Y_NOMBRE', b.nombre], ['CUIL', b.cuil], ['EMAIL', b.email], ['TELEFONO', b.telefono], ['FUNCION', b.funcion], ['SERVICIO', b.servicio], ['SERVICIOS', b.servicios || b.servicio], ['TITULO', b.titulo], ['MATRICULA', b.matricula]]
      .forEach(c => { if (c[1]) o[c[0]] = c[1]; else if (bjVacio_(o[c[0]])) o[c[0]] = ''; });
    return o; });
}
function radCruce_N_(cod, per) {
  const ix = radBaseIndice_N_(), norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return per.filter(p => !/^Baja/.test(p.ESTADO_DOSIMETRO)).map(p => {
    const d = String(p.DNI || '').replace(/\D/g, ''), b = d ? ix[d] : null, dif = [];
    let estado = !d ? 'sin_dni' : !b ? 'no_base' : /baja|traslado|renuncia|jubil|fallec/i.test(b.estado) ? 'baja' : b.est && b.est !== cod ? 'otro_est' : 'ok';
    if (b) {
      if (b.nombre && norm(b.nombre) !== norm(p.APELLIDO_Y_NOMBRE)) dif.push(['APELLIDO_Y_NOMBRE', p.APELLIDO_Y_NOMBRE, b.nombre]);
      if (b.cuil && String(b.cuil).replace(/\D/g, '') !== String(p.CUIL || '').replace(/\D/g, '')) dif.push(['CUIL', p.CUIL, b.cuil]);
      if (b.servicio && norm(b.servicio) !== norm(p.SERVICIO)) dif.push(['SERVICIO', p.SERVICIO, b.servicio]);
      if (b.funcion && norm(b.funcion) !== norm(p.FUNCION)) dif.push(['FUNCION', p.FUNCION, b.funcion]);
      if (estado === 'ok' && dif.length) estado = 'difiere';
    }
    return { id: p.ID, nombre: p.APELLIDO_Y_NOMBRE, dni: d, estado: estado, base: b, dif: dif };
  });
}
function radSugeridas_N_(cod) {
  const ya = {}; radLeer_('PERSONAL_EXPUESTO', RAD.H_PER).forEach(p => ya[String(p.DNI).replace(/\D/g, '')] = true);
  return persTodos_N_().filter(r => limpio_(r[21]) === cod && !/baja|traslado/i.test(r[19]) && r[1] !== '' && !ya[String(r[1]).replace(/\D/g, '')] &&
    /radiol|rayos|imagen|bioim|tomogr|mamogr|hemodin|odont|radiof/i.test([r[5], r[6], r[7]].join(' ')))
    .slice(0, 80).map(r => ({ dni: String(r[1]).replace(/\D/g, ''), cuil: limpio_(r[0]), nombre: [r[2], r[3]].filter(Boolean).join(', '), funcion: limpio_(r[5] || r[6]), servicio: limpio_(r[7]) }));
}
function radBaseIndice_N_() {
  const ix = {};
  persTodos_N_().forEach(r => { const d = String(r[1]).replace(/\D/g, ''); if (d) ix[d] = { dni: d, cuil: limpio_(r[0]), nombre: [r[2], r[3]].filter(Boolean).join(', '),
    funcion: limpio_(r[5] || r[6]), servicio: limpio_(r[7]), est: limpio_(r[21]), estado: limpio_(r[19]) }; });
  return ix;
}
function radDetalle_N_(cod) {
  cod = limpio_(cod); const D = radDatos_(), hoy = fISO_(new Date());
  const de = l => l.filter(x => x.ESTABLECIMIENTO === cod);
  const docs = de(D.doc).filter(d => d.ESTADO !== 'Anulado');
  const req = D.req.filter(r => r.ACTIVO !== 'No').map(r => ({ id: r.ID, alcance: r.ALCANCE, requisito: r.REQUISITO, norma: r.NORMA, como: r.COMO_SE_CUMPLE, docTipo: r.DOC_TIPO,
    docs: r.DOC_TIPO ? docs.filter(d => d.TIPO === r.DOC_TIPO && d.ESTADO === 'Vigente').map(d => ({ titulo: d.TITULO, archivo: d.ARCHIVO, vence: d.VENCE })) : null }));
  const mov = radLeer_('MOVIMIENTOS', RAD.H_MOV).filter(m => limpio_(m.ESTABLECIMIENTO) === cod).slice(-200).reverse();
  return { ok: true, cod: cod, hoy: hoy, resumen: radResumenEst_(cod, D, hoy), personal: radConBase_N_(de(D.per)), movimientos: mov,
    controles: de(D.con).sort((a, b) => String(b.PERIODO).localeCompare(String(a.PERIODO))), meses: radBims_(6, 1),   // últimos 6 bimestres (un año)
    eventos: de(D.eve).reverse(), salas: de(D.sal).map(s => Object.assign(s, { hab: radEstadoFecha_(s.HABILITACION_VENCE, hoy), lev: radEstadoFecha_(s.LEVANTAMIENTO_PROXIMO, hoy), cc: radEstadoFecha_(s.CONTROL_CALIDAD_PROXIMO, hoy) })),
    documentos: docs.reverse(), requisitos: req, sugeridas: radSugeridas_N_(cod), cruce: radCruce_N_(cod, de(D.per)), sitios: radSitiosEst_(cod, D.sit),
    listas: { rxSitio: RAD.RX_SITIO, sectores: RAD.SECTORES, tiposDosi: RAD.TIPOS_DOSI, estadosDosi: RAD.ESTADOS_DOSI, tiposEve: RAD.TIPOS_EVE, equipos: RAD.EQUIPOS, tiposDoc: RAD.TIPOS_DOC, estadosInv: RAD.ESTADOS_INV, causasInv: RAD.CAUSAS_INV },
    investigaciones: de(D.inv).reverse(),
    dosis: de(D.dos).filter(d => d.ESTADO !== 'Anulado').sort((a, b) => String(b.PERIODO_HASTA).localeCompare(String(a.PERIODO_HASTA)) || String(a.APELLIDO_Y_NOMBRE).localeCompare(String(b.APELLIDO_Y_NOMBRE))),
    cubiertos: radMesesCubiertos_(D.dos, cod), limites: { anual: RAD.LIM_ANUAL, periodo: RAD.LIM_PERIODO },
    mksCorreo: typeof radMksCorreo_ === 'function' ? radMksCorreo_() : '', carpeta: radCarpetaEst_(cod).getUrl(), carpetaDosimetria: radCarpetaEst_(cod, ['Dosimetría']).getUrl(), libro: pRad_().getUrl() };
}
function pDiagCapacitacion_N_(cod, bt, filas) {
  if (bt) return pDiagCapacitacionCalc_N_(cod, bt, filas);
  const c = CacheService.getScriptCache(), k = 'diag_cap_' + limpio_(cod); try { const v = c.get(k); if (v) return JSON.parse(v); } catch (e) {}
  const o = pDiagCapacitacionCalc_N_(cod); try { c.put(k, JSON.stringify(o), 10800); } catch (e) {} return o;
}
function pDiagCapacitacionCalc_N_(cod, bt, filas) {
  const sh = filas ? null : (bt || pBT_()).getSheetByName(limpio_(cod)); if (!sh && !filas) return null;
  const cap = pDiagCapResiduos_(), desde = fISO_(new Date(Date.now() - 365 * 864e5));
  const act = (filas || pFilasTrab_(sh).map(f => f.v)).filter(v => v[19] === 'Activo' || v[19] === '');
  const ok = v => { const f = cap[pDni_(v[1])]; return !!f && f >= desde; };
  const lim = act.filter(v => DIAG_LIMPIEZA.test([v[5], v[6], v[7]].join(' ')));
  const pct = (a, b) => b ? Math.round(1000 * a / b) / 10 : '';
  const res = { activos: act.length, capacitados: act.filter(ok).length, limpieza: lim.length, limpiezaCap: lim.filter(ok).length, alguna: act.filter(v => cap[pDni_(v[1])]).length };
  res.pct = pct(res.capacitados, res.activos); res.pctLimpieza = pct(res.limpiezaCap, res.limpieza);
  // Sugerencia para el punto PER06 (personal de residuos capacitado en el último año)
  const base = res.limpieza ? res.pctLimpieza : res.pct;
  res.sugerencia = base === '' ? '' : base >= 70 ? 'Cumple' : base > 0 ? 'Parcial' : 'No cumple';
  return res;
}
function pDiagTablero_N_() {
  const c = CacheService.getScriptCache(), k = cacheGet_('diag_tablero'); if (k) return k;   // 30/11/2026: memoria comprimida en partes
  const dg = pDG_(), items = pDiagItems_(true), porId = {}; items.forEach(i => porId[i.ID] = i);
  const ult = pDiagLista_(), ids = {}; Object.keys(ult).forEach(cod => ids[ult[cod].ID_DIAG] = cod);
  const E = pEstablecimientos_(), nombres = {}, areas = {}; E.filas.forEach(f => { nombres[limpio_(f.v[0])] = f.v[1]; areas[limpio_(f.v[0])] = f.v[4]; });
  const hall = [], porEst = {}, l8 = { poe: {}, vacuna: {}, capac: {}, formacion: {} }, cierre = {};
  pTabla_(dg.getSheetByName('RESPUESTAS'), DIAG_H_RESP.length).forEach(r => {
    const cod = ids[r.v[0]]; if (!cod) return;
    const it = porId[r.v[3]]; if (!it) return;
    const resp = { resp: r.v[4], valor: r.v[5] };
    // Línea 8
    if (it.ID === 'PER05') l8.poe[cod] = r.v[5];
    if (it.ID === 'PER02') l8.vacuna[cod] = r.v[5];
    if (it.ID === 'PER06') l8.capac[cod] = r.v[4];
    if (it.ID === 'PER07') String(r.v[5] || '').split('|').filter(Boolean).forEach(x => l8.formacion[x] = (l8.formacion[x] || 0) + 1);
    if (/^CIE0[123]$/.test(it.ID)) { const m = cierre[it.ID] = cierre[it.ID] || {}; String(r.v[5] || '').split('|').filter(Boolean).forEach(x => m[x] = (m[x] || 0) + 1); }
    const v = pDiagValor_(it, resp); if (v == null) return;
    const grav = it.TIPO === 'CPN' ? (resp.resp === 'No cumple' ? 1 : resp.resp === 'Parcial' ? 0.5 : 0) : it.TIPO === 'ESCALA' ? (pNivel_(resp.valor) <= 3 ? 1 - v : 0) : 1 - v;
    if (!grav) return;
    const q = pDiagCuadrante_(it, grav >= 1 || (it.TIPO === 'ESCALA' && pNivel_(resp.valor) <= 2) ? 1 : grav);
    hall.push({ cod: cod, sitio: r.v[2], id: it.ID, item: it.ITEM, seccion: it.SECCION, resp: it.TIPO === 'CPN' ? r.v[4] : r.v[5], obs: r.v[6], fotos: String(r.v[7] || '').split(' | ').filter(Boolean), q: q, grav: grav, critico: it.CRITICO === 'Sí', meta: it.META_L8 });
    const p = porEst[cod] = porEst[cod] || { Q1: 0, Q2: 0, Q3: 0, Q4: 0 }; p[q]++;
  });
  const est = Object.keys(ult).map(cod => ({ cod: cod, nombre: nombres[cod] || cod, area: areas[cod] || '', fecha: ult[cod].FECHA, estado: ult[cod].ESTADO, pct: ult[cod].PORCENTAJE, msn: ult[cod].MATRIZ_MSN, criticos: ult[cod].CRITICOS_NO_CUMPLE, q: porEst[cod] || { Q1: 0, Q2: 0, Q3: 0, Q4: 0 } }));
  const n = est.length, cuenta = (m, f) => Object.keys(m).filter(k => f(m[k])).length;
  // Meta 6 con el registro de capacitaciones (todos los establecimientos, no solo los diagnosticados)
  let regAct = 0, regCap = 0, regLim = 0, regLimCap = 0;
  try { const bt = pBT_(), por = {}; persTodos_N_().forEach(v => { if (v[1] !== '') (por[limpio_(v[21])] = por[limpio_(v[21])] || []).push(v); });
    E.filas.forEach(f => { const r = pDiagCapacitacion_N_(limpio_(f.v[0]), bt, por[limpio_(f.v[0])]); if (!r) return; regAct += r.activos; regCap += r.capacitados; regLim += r.limpieza; regLimCap += r.limpiezaCap; const e = est.find(x => x.cod === limpio_(f.v[0])); if (e) e.cap = r; }); } catch (e) {}
  const out = { ok: true, establecimientos: est, hallazgos: hall, totalEstablecimientos: E.filas.length, cierre: cierre,
    l8: { evaluados: n, poeTodos: cuenta(l8.poe, v => v === 'Todos'), poeResp: Object.keys(l8.poe).length, vacunaCompleta: cuenta(l8.vacuna, v => v === 'Cobertura completa'), vacunaResp: Object.keys(l8.vacuna).length,
      capacitados: cuenta(l8.capac, v => v === 'Cumple'), capacResp: Object.keys(l8.capac).length, formacion: l8.formacion,
      registro: { activos: regAct, capacitados: regCap, limpieza: regLim, limpiezaCap: regLimCap } },
    actualizado: new Date().toISOString() };
  cachePut_('diag_tablero', out, 1800);
  return out;
}
