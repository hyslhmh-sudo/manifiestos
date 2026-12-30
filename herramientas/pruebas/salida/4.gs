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
const PERFIL_FUNCIONES_ = 'M_ abrirUrl_ accActivo_ accAnularNov_ accAnular_ accArchivo_ accArchivos_ accBuscar_ accCelda_ accClaveDe_ accClaveGuardar_ accCorregir_ accDenuncia_ accEscribir_ accExposicion_ accFiltrarEst_ accGuardar_ accHabEst_ accHabilitacion_ accHabilitados_ accIncPermisos_ accIso_ accLeer_ accLibro_ accLista_ accModulosDe_ accModulosPersonales_ accNovedad_ accOrdenarArchivos accParam_ accPermite_ accPersonaDatos_ accPersona_ accPortalLista_ accPortalPersona_ accPortal_ accRecalcularTodo accRecalcular_ accResumen_ accSimular_ accUsaPersonales_ accValidarDen_ accVisibles_ acceso_ accesosLeer_ activarCap013011 activarCoc02Pla023011 activarReglas2911 actualizarAhoraDiagnostico actualizarAhoraPortalYTablero actualizarCatalogoDiagnostico actualizarIncendioEquipos24nov actualizarLibroSiniestros actualizarLibrosDesdeBaseComun actualizarListasCargaManualModulos actualizarModuloIncendio29oct actualizarPortal actualizarTableroControl actualizarTableroDiagnostico agregar_ agruparManifiestos_ aguaCarpetaEst_ aguaLabAcciones_ aguaLabAnular_ aguaLabAviso_ aguaLabCrudo_ aguaLabEstado_ aguaLabFila_ aguaLabIso_ aguaLabLugares_ aguaLabMuestras_ aguaLabOlvidar_ aguaLabPedidos_ aguaLabRegistros_ aguaLabRemitente_ aguaLabRes_ aguaLabSolCierre_ aguaLabSolHoja_ aguaLabSolicitar_ aguaLabSolicitudes_ aguaLabTanques_ aguaLab_ ajustarHojasSistema alerta_ aplicarDecisionesBandeja3011 armarEmpezaAca armarEmpezaAcaSigue armarInvestigacionSiniestros armarLibros armarModuloPersonal armarModuloPlagas asegurarFormulas_ aucAnotar_ aucCargas_ aucCopia_ aucErrores_ aucIncendio_ aucRecordar_ aucRepetidos_ aucResiduos_ aucRevisar_ aucVeces_ audAbrir_ audAlPlan_ audAplica_ audCacheRenovar_ audCache_ audCarpetaEst_ audCatDe_ audCerrar_ audCrear_ audFoto_ audHallazgoGuardar_ audHallazgos_ audHoja_ audInternaDesde_ audInternaMes_ audItems_ audLeer_ audListar_ audLugaresCalc_ audLugares_ audOpciones_ audPerfilesCalc_ audPerfiles_ audPuntos_ audRed_ audResponder_ audResultado_ audSet_ audTablaBC_ audVerificar_ autocontrolDiario autorizarInformes ayudaHtml_ bandejaAplicarAprobados bandejaRevisarCarpeta baseComun_ bibCambiar_ bibCarpeta_ bibEstado_ bibGuardar_ bibHoja_ bibLeer_ bibListar_ bibPara_ bibSugeridos_ bjAplicarTrab_ bjAplicar_ bjCabTrab_ bjCambios_ bjCarpeta_ bjCarpetas_ bjDescHoja_ bjDescartados_ bjDescartar_ bjGenerar_ bjGuardarPropuesta_ bjHojaTrab_ bjHoja_ bjLeerSheet_ bjListar_ bjProponer_ bjSubir_ cachePut_ calcularIndicadores capsAgregar_ capsGet_ capsGuardar_ capsLeer_ capsLibro_ capsListas_ capsPortalDatos_ capsPortal_ capsPut_ capsRelRed_ capsResumen_ capsRevisar_ capsSello_ capsUltimos_ capsVer_ cargarTareasMelani3nov carpetaLibros_ carpeta_ cartBase_ cartDatos_ cartEscribir_ cartFiltrar_ cartGuardar_ cartHoja_ cartLeerTexto_ cartLeer_ cartListas_ cartLunes_ cartPortal_ cartPreparar_ cartSincronizar_ cartTitulo_ catalogo_ certAncho_ certCab_ certCantCab_ certCantFila_ certCantLeer_ certGeneral_ cfgEst_ cgBorrador_ cgBuscar_ cgCaps_ cgCarpeta_ cgCicloIni_ cgContactos_ cgCorreoDescartar_ cgCorreoEnviar_ cgCorreoVer_ cgCorreos_ cgDatosInforme_ cgEsc_ cgFecha_ cgHistorial_ cgHoja_ cgHtmlJefatura_ cgInfJefatura_ cgInformeOpciones_ cgInforme_ cgListas_ cgMailsAplicar_ cgMailsPrevia_ cgMensajes_ cgMeta_ cgMsgBuscar_ cgParticipantes_ cgPersonaGuardar_ cgPersona_ cgPersonalJefatura_ cgPortal_ cgProximos_ cgRemitente_ cgSet_ cjGet_ cjPut_ claveOk_ clavesEstados_ clavesMapa_ cmFecha_ cmProcesarLibro_ cmmCapsGuardar_ cmmDosisGuardar_ cmmExtintores_ cmmFecha_ cmmFotoDrive_ cmmHijos_ cmmHoja_ cmmHora_ cmmListas_ cmmLlamar_ cmmMes_ cmmParse_ cmmPrepararTodo_ cmmPuntos_ cmmTanques_ cocAbrir_ cocArchivo_ cocBaseMapa_ cocCorreo_ cocDiagLeer_ cocDniBase_ cocEstadoDoc_ cocFoto_ cocGuardar_ cocHojaPersonas_ cocInfDatos_ cocInforme_ cocItems_ cocLista_ cocLugares_ cocPersonaGuardar_ cocPersonas_ cocPortal_ cocProbarInforme_ cocRed_ cocResumenPersonas_ cocSugerencias_ cocSugeridas_ cocTablero_ cocTipo_ compararPersonasModulos conLock_ configInformes_ config_ construirBaseComun construirBaseTrabajadores construirDiagnosticoResiduos construirModuloAgua construirModuloCocinas construirModuloIncendio construirModuloPlagas construirModuloRadiaciones corregirEncabezados corregirEnlacesGeneral corrigeMacarena3011 crearLibrosFaltantes crearPlantillaInforme cruceNocturnoPersonal cvAlta_ cvAvisos_ cvBaseMapa_ cvCambiosResolver_ cvCambios_ cvComparar_ cvCuenta_ cvDatos_ cvDecidir_ cvEditar_ cvHistHoja_ cvLock_ cvLote_ cvMarcarRev_ cvPortal_ cvPropHoja_ cvPropuesta_ cvResolverAvisos_ cvRevHoja_ dacAccion_ dacAvisos_ dacCarpeta_ dacClasificar_ dacConector_ dacConfigRep_ dacConfirmar_ dacCrearNota_ dacDatos_ dacDestinatario_ dacEnviarReporte_ dacListas_ dacMiRed_ dacPlazoNota_ dacPlazos_ dacPortal_ dacProximoId_ dacProximoNro_ dacQuitarAntecedentes_ dacReporteHtml_ dacSS_ dacSeguimiento_ dacSet_ dacSinCursiva_ dacSupConfig_ dacSupRed_ dacSupervision_ dacSuplente_ dacTabla_ dacTipos_ datAbrir_ datAgregar_ datEliminar_ datEncabezado_ datGuardar_ datH_ datHistorial_ datHoja_ datHojas_ datIdDe_ datLibros_ datLimpiarCaches_ datNorm_ datPapeleraHoja_ datPapelera_ datPoner_ datPortal_ datProp_ datProps_ datRestaurar_ datTxt_ datosM8_ dgmAbrir_ dgmConstruir_ dgmCorreo_ dgmDiagLeer_ dgmFoto_ dgmGuardar_ dgmHallazgos_ dgmInfDatos_ dgmInforme_ dgmItems_ dgmLista_ dgmLugares_ dgmPortal_ dgmProbarInforme_ dgmReservorios_ dgmTablero_ diagAplica_ diagFaltantes_ diagPerfilABase_ diagRed_ diagRelevamientoInicial_ diagRespuestas_ diagSugerencias_ doGet doPost doPost0_ docActualizar_ docCarpetaEst_ docCodEst_ docEspejo_ docEstAnular_ docEstEstado_ docEstGuardar_ docEstLista_ docEstPortal_ docEstResumen_ docHoja_ docNumeroMenu docNumero_ docRegistro_ docSoloPdf_ docsApi_ eaArmar_ eaLibro_ eaLibros_ eaTipos_ edifLista_ edifPortal_ edifRevisar_ encabezar_ enlazarEscaneos_ entAplicar_ entDatos_ entEnvio_ entFilas_ entGuardar_ entHoja_ entNovedad_ entPeriodo_ entPersonas_ entRed_ entServicio_ entSumar_ entUnidad_ enviarReporteSemanal envioAnotar_ envioClave_ envioLeer_ eqActividad_ eqDatos_ eqGuardar_ eqHoja_ eqLeer_ eqPortal_ equivalencias_ esMaestra_ escaneoDe_ est_ fechaPunto_ fecha_ filas_ fotoManFalta_ fotosBloqueo_ fotosDe_ fotosPendientes_ generarClavesAccesos generarHallazgos_ generarInforme_ generarLibro_ generarTableroDiagnostico gesAccionGuardar_ gesAccionNueva_ gesAgregar_ gesAlcanceGuardar_ gesAlcance_ gesAsignar_ gesBandeja_ gesDatos_ gesDevolver_ gesElevar_ gesEmpColumnas_ gesEscribir_ gesHallazgoGuardar_ gesHoja_ gesLeer_ gesMirar_ gesNivelDe_ gesPortal_ gesPrioridad_ gesSembrarAlcance_ gesSiguiente_ gesTraer_ gregAnotar_ gregDatos_ gregDetectar_ gregFeriados_ gregGuardar_ gregHoja_ gregLeer_ gregParams_ gregSemilla_ grisCols_ guardarCertificado_ guardarFoto_ guardarFotos_ guardarHallazgo_ guardarLote_ guardarManifiesto_ guardarRelevamiento_ guardarServicio_ hojaLotes_ hojaTrab_ hoja_ impAudBlanco_ impAudHecha_ impAudPuntos_ impCond_ impDiagBlanco_ impDiagFilas_ impDiagFuente_ impDiagHecho_ impDiagOps_ impDoc_ impExt_ impFila_ impFirmadaFila_ impFirmada_ impFirmadas_ impFirmas_ impHojaFir_ impHoja_ impImg_ impIncRec_ impInfra_ impLugarOk_ impM8_ impNombreEst_ impOpcTema_ impOpciones_ impPlgRecBlanco_ impPlgRec_ impPortal_ impRed_ impRgrl_ impSitiosRes_ importarExtintoresIncendio importarLibro_ incAnotarCambio_ incCarpetaEst_ incControlEstado_ incControlGuardar_ incCorreosFalla_ incDatos_ incDependencias_ incDetalle_ incEqColumna_ incEqListas_ incEq_ incEscribir_ incEstadoExt_ incExtGuardar_ incFallasInventario_ incFallas_ incFechaFuente_ incFechasFalla_ incFotoChica_ incFoto_ incFotos_ incHojaFallas_ incIntercambiar_ incLeer_ incMailResumen_ incPorVencer_ incPortal_ incRchHoja_ incRchResuelto_ incRechazoVisto_ incRechazo_ incRechazos_ incRed_ incRegistrarFalla_ incResolverFalla_ incResumen_ incSembrarSitios_ incSrvAvisos_ incSrvBuscar_ incSrvCorreosNov_ incSrvHoja_ incSrvIdentidad_ incSrvListar_ incSrvMail_ incSrvNovedad_ incSrvPortal_ incSrvRecorrida_ incSrvRed_ incSrvResolverNov_ incSumarDias_ incSumarMeses_ incTablero_ incValidar_ incVerificar_ incVtoControl_ incnAntecedentes_ incnCompraFilas_ incnEsc_ incnFundamento_ incnGrupos_ incnIncluidos_ incnIram_ incnListar_ incnNombre_ incnNotaMenu incnNota_ incnPedidosCompra_ incqDatosExt_ incqHojaHtml_ incqHojaMenu incqHoja_ incqListar_ incqLugar_ incqMarcarMenu incqMarcar_ incqQrSvg_ incuFila_ incuGuardar_ incuHoja_ incuListaHtml_ incuListar_ incuLote_ incuMovido_ incuRegistro_ indHoja_ indPortal_ indSemaforo_ infCelda_ infConfig_ infCorreo_ infDatos_ infEdifImg_ infEscenario_ infEst_ infFotos_ infNotas_ infRecomendaciones_ infTabla2_ infTabla_ informeCorreo_ informeDiag_ informeEdificios informeEdificiosFotos informeLB_ informeTrimOpciones_ informeTrim_ instalarActivadorSiniestros instalarActualizacionPortal instalarAuditoriaPorCategoria instalarAutocontrol instalarBandeja instalarCargaManual instalarCargaManualModulos instalarCruceNocturno instalarDiagnosticoBase instalarIndicadores instalarLibros instalarPortalPublico instalarPrecalentado instalarQuimicos instalarRegistroDocumentos instalarRelevCaps instalarReporteSemanal instalarRespaldo instalarSincronizacionDiaria invAbrir_ invArbol_ invColumnas_ invCompletarListas_ invCriterio_ invEstadisticas_ invFormas_ invGuardar_ invHoja_ invListas_ invNota_ invPoner_ invTrabajadores_ isoFecha_ itDatos_ itGrafico_ itRama_ itemsDeTipo_ itemsRelevamiento_ json_ lbCorreo_ lbIndicadores_ leerCertificados_ leerLotes_ leerManifiestos_ legajoAnexar_ legajoArchivo_ legajoBloques_ legajoCerrar_ legajoCrear_ legajoDir_ legajoDoc_ legajoGuardar_ legajoLeer_ legajoNte_ legajoTabla_ libBorrarSigue_ libEsSistema_ libHoja_ libLeer_ libMarcarHoja_ libMarcar_ libModulo_ libPortal_ libSeguir_ librosMapa_ limpiarAvisosAgua0811 listaActivosBC_ listaActivos_ lista_ manGeneral_ marcarLibros marcarLibrosSigue marcarPendientes3011 maudAguaAnalisis_ maudCocina_ maudDiag_ maudIncendio_ maudInformes_ maudInfra_ maudInvestigaciones_ maudModulo_ maudPct_ maudPlagasInsp_ maudRadiaciones_ maudResiduos_ maudRgrl_ medirResumenYResiduos0112 medirTablero0212 menuAbrirRegistro menuApp menuAppRespaldo menuAyuda menuAyudaAdmin menuBandeja menuClave menuEtiquetasQR menuGenerarHallazgos menuGenerarInforme menuGenerarLibro menuImportarLibro menuMipyvRespaldo menuModelos menuNTE menuNotasExtintores menuPedirNumero menuPlanes menuPortal menuPortalRespaldo menuProcesarCargaManual menuRecalcularSiniestros menuReferentes menuReferentesRespaldo menuSiniestros menuUbicAplicar menuUbicLista menuVersion mesLimiteFoto_ miAgregar_ miAnalisis_ miArchivo_ miAuditorias_ miCacheJson_ miCambiar_ miContratos0_ miContratos_ miDocumento_ miEncabezar_ miForm2_ miFormularios0_ miFormularios_ miFotosPend_ miGrupo_ miGuardarInv_ miHoja_ miId_ miInspeccion_ miLeerHoja_ miLeer_ miLimpieza_ miPlagaAviso_ miPlagaRegistro_ miRedCods_ miRed_ miRelevDep_ miSitios_ miSumarHabiles_ miTableroArmar_ miTablero_ moverAModuloAgua moverAModuloDocumentos moverAModuloResiduos notasAlPie_ notasPortal_ nro12_ nteActivos_ nteAgentes_ nteAntig_ nteCarpetaEst_ nteCatalogo_ nteFirma_ nteGenerar_ nteGrupo_ nteGuardarMatriz_ nteHojaMatriz_ nteLugarPersona_ nteLugares_ nteMatrizSinLock_ nteMatriz_ nteOrdenLugares_ nteRevisar_ nteSugerir_ ntpAnio_ ntpFecha_ ntpLeer_ nuevoLibro_ num_ onOpen pAConfirmar_ pBuscar_ pCapCorregirEst_ pCapsDe_ pCapsDnis_ pCapsLeer_ pComiteDesdePersona_ pComiteDueno_ pComiteGrupo_ pComitesCompartidos_ pCuilOk_ pDiagAbrir_ pDiagCalcular_ pDiagCapResiduos_ pDiagCapacitacionCalc_ pDiagCapacitacion_ pDiagCuadrante_ pDiagFoto_ pDiagGuardar_ pDiagItems_ pDiagLista_ pDiagPts_ pDiagTablero_ pDiagValor_ pEstablecimientos_ pExtrasGuardar_ pExtrasLeer_ pFechaISO_ pFichaCalc_ pFichaGuardar_ pFicha_ pFilasTrab_ pHistorial_ pImportar_ pInformesDiag_ pInvalidar_ pResumenTrab_ pResumen_ pTabla_ pTrabGuardar_ pTrabLugar_ pTrab_ pcBump_ pcClave_ pcGenLeer_ pcGen_ pcLimpiarInternas_ pcPrecalentar_ pcRecalcularPesadas persBuscarBase_ persBuscar_ persDeBase_ persFecha_ persIndiceDe_ persIndice_ persTodos_ persTrasladar_ persVincular_ pgGet_ pgPut_ pinsHoja_ pinsItems_ plagCarpetaEst_ plagCerrarCaso_ plagHorario_ plagJornada_ plagMipyvApi_ plagMipyvHuella_ plagMipyvLibro_ plagMipyv_ plagProtocolo_ plagRevisar_ plagSolicitudResponder_ plagTabla_ planAbrir_ planDesdeInforme_ planEnviado_ planEstado_ planEvidencia_ planFilas_ planGuardar_ planHoja_ planListar_ planilla_ planosLeer_ plazoTramites3011 plgInspDatos_ plgInspGuardar_ plgInspRed_ portalAccion_ portal_ precalentarPortal precalentarPortalSigue prepararAvisosIncendio prepararAvisosMediciones prepararCantidadCertificados prepararDatosReglas2911 prepararHojaAccesos prepararNovedadesResiduos prepararServiciosIncendio primeraVacia_ probarAuditoriaInterna probarAutocontrol probarCapCarga probarCapGestion probarEquipo probarGestion probarHabilitacion probarHabilitacionEst probarImprimir probarIndPortal probarInforme probarInformeAgua probarInformeCapacitacion probarInformeCocinas probarInformePlagas probarInformeResiduos probarInspeccionPlagas probarListaActivos probarMiAuditorias probarParaValidar probarQuimicos probarReglas probarRespaldo probarSuplenteDesvios probarTableroPlagas probarTcHistorial procesarCargaManual procesarCargaManualModulos protegerClavesAccesos proteger_ pspAntecedentes_ pspIncluidas_ pspListar_ pspNota_ pspVisitas_ publicoActualizar qAlta_ qAviso_ qContacto_ qHojaCrear_ qJefaturaGuardar_ qJefaturas_ qOpciones_ qProponer_ qRed_ quien_ quimCarpeta_ quimDatos_ quimEstado_ quimGuardar_ quimHoja_ quimLugar_ quimPortal_ quimProductos_ quimRed_ quimServicio_ quimServicios_ quimValor_ radActualizar_ radAgregar_ radArchivo_ radBaseDe_ radBaseEscribir_ radBaseExp_ radBaseIndice_ radBaseOlvidar_ radBaseUno_ radBimDe_ radBims_ radCabeceras_ radCarpetaEst_ radConBase_ radControlGuardar_ radCruce_ radDatos_ radDetalle_ radDniBase_ radDocGuardar_ radDosisAnormal_ radDosisGuardar_ radDosisLeer_ radEstadoFecha_ radEventoGuardar_ radHojaDosis_ radHojaInv_ radInvAbrir_ radInvGuardar_ radInvLeer_ radInvMotivo_ radInvRevisar_ radLeer_ radMailMks_ radMesesCubiertos_ radMeses_ radMksAsunto_ radMksCorreo_ radMksTexto_ radMov_ radPersIx_ radPersonaGuardar_ radPortal_ radRed_ radResumenEst_ radSalaGuardar_ radSembrarSitios_ radSitioGuardar_ radSitiosEst_ radSugeridas_ radTablero_ radfAlta_ radfBaja_ radfDatos_ radfFirmas_ radfHoja_ radfNovedad_ radfOpciones_ radfTrabajador_ rctContratos_ rctEsperados_ rctHojas_ rctLeer_ rctRetiros_ rctUbicar_ recordarFallasIncendio recordarMediciones regAnularCert_ regAnularMan_ regAnularOtro_ regAnularSin_ regAnular_ regCargadoMan_ regCertificados_ regClaveMan_ regCorregir_ regEditar_ regFotoMan_ regGeneralSin_ regLibro_ regListarOtros_ regListar_ regManifiestos_ regMarcar_ regMio_ regMover_ regPuede_ regReabrir_ regRecalcCaso_ regRecalcEquipo_ regRecalcPunto_ regRecalcTanque_ registrarError_ reiniciarContadorM8 remEst_ remHoja_ remLunes_ remObsGuardar_ remObsLeer_ remPlazo_ remRed_ remSuma_ resCostos_ resFecha_ resFrecuencias_ resInfCalcular_ resInfCapac_ resInfDocumento_ resInfOpciones_ resInforme_ resLimiteDias_ resNovRed_ resProbarInforme_ resTablero_ respBorrarSigue_ respConservar_ respDia_ respFila_ respGuardar_ respLeer_ respLibros_ respLimpiar_ respNombre_ respRaiz_ respSub_ respTanda_ respXlsx_ respaldarAhora respaldarPlanillas respaldarSigue resumenFallasIncendio rgrlDetalle_ rgrlFilas_ rgrlGuardar_ rgrlLeer_ rgrlLibro_ rgrlLugares_ rgrlMedGuardar_ rgrlMedVigentes_ rgrlPoner_ rgrlPortal_ rgrlResumen_ rnovActualizarHoja_ rnovAvisos_ rnovCatalogo_ rnovGravedad_ rnovGuardar_ rnovHoja_ rnovLeer_ rnovLibro_ rnovListar_ rnovPortal_ rnovResolver_ servicios_ setF_ sincronizarDesdeCapacitaciones sincronizarDesdeNTEAR sincronizarEstablecimientos sincronizarSitiosLibros sitAplicarNombres sitFuentes_ sitIndice_ sitInstalarCodigos sitRelevarNombres sitResolver_ sitTabla_ sumarCartelesLibros3011 sysCarpeta_ sysGuardar_ sysLeer_ tbCalcular_ tbModulos_ tbTablero_ tcHistFecha_ tcHistGuardar_ tcHistHoja_ tcHistLeer_ tcHistPortal_ thApunta_ thCerrarPorRegistro_ thCerrar_ thHoja_ thMarcar_ thPendientes_ urlRespaldo_ vaciar_ vcModulo_ verCargaManualPendiente verificarCargasAccidentes verificarCargasAgua verificarCargasCocina verificarCargasMi verificarCargasPlagas versionSistema vincularComitesYContactos '.trim().split(' ');
const F_DESDE_ = Date.UTC(2010, 0, 2);
function fTxt_(d) { return d instanceof Date && d.getTime() >= F_DESDE_ && d.getTime() < 4e12 ? new Date(d.getTime() - 108e5).toISOString() : ''; }
function fISO_(d) { const t = fTxt_(d); return t ? t.slice(0, 10) : U_REAL_.formatDate(d, TZ, 'yyyy-MM-dd'); }
function fISOh_(d) { const t = fTxt_(d); return t ? t.slice(0, 16) : U_REAL_.formatDate(d, TZ, "yyyy-MM-dd'T'HH:mm"); }
function fDMA_(d) { const t = fTxt_(d); return t ? t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) : U_REAL_.formatDate(d, TZ, 'dd/MM/yyyy'); }

// --- funciones nuevas para comparar ---
const PC_INTERNASN_ = ['p_tablero', 'p_resumen', 'inc_tablero', 'rad_tablero', 'coc_tablero', 'diag_tablero', 'mipyv', 'rem_red', 'dac_avisos', 'rnov_avisos', 'res_tablero', 'res_tablero3'];
const PG_S_N_ = {};
const pgSello_N_ = () => pcGen_N_() + '|' + fISO_(new Date());
function pgGet_N_(k) { const s = PG_S_N_[k] = pgSello_N_(), v = cjGet_(k); if (!v || v._g !== s) return null; delete v._g; return v; }
function pgPut_N_(k, v, seg) { cjPut_(k, Object.assign({}, v, { _g: PG_S_N_[k] || pgSello_N_() }), seg || 21600); }
function pcLimpiarInternas_N_(c) { try { (c || CacheService.getScriptCache()).removeAll(PC_INTERNASN_); } catch (e) {} }
let PCG_N_ = '';   // la generación se consulta una vez por pedido (pcBump_N_ la vuelve a pedir)
function pcGen_N_() { return PCG_N_ || (PCG_N_ = pcGenLeer_N_()); }
function pcGenLeer_N_() {
  const c = CacheService.getScriptCache(); let g = c.get('pc_gen');
  if (!g) { g = String(Date.now()); c.put('pc_gen', g, 21600); }
  try { if (!c.get('pc_fuentes_ok')) { c.put('pc_fuentes_ok', '1', 60);
    const f = PC_FUENTES.map(id => { try { return DriveApp.getFileById(id).getLastUpdated().getTime(); } catch (e) { return 0; } }).join('.'), ant = c.get('pc_fuentes');
    if (ant !== f) { c.put('pc_fuentes', f, 21600); if (ant) { pcLimpiarInternas_N_(c); g = String(Date.now()); c.put('pc_gen', g, 21600); } } } } catch (e) {}
  return g;
}
function pcBump_N_() { PCG_N_ = ''; try { const c = CacheService.getScriptCache(); c.put('pc_gen', String(Date.now()), 21600); pcLimpiarInternas_N_(c); } catch (e) {} }
function pResumen_N_(fresco) {
  const cache = CacheService.getScriptCache();
  { const c = pgGet_N_('p_resumen'); if (c && !fresco) return c; }
  const E = pEstablecimientos_(), claves = clavesEstados_();
  const T = pResumenTrab_N_(fresco === 'todo'), trab = T.trab;
  let diag = {}; try { if (PropertiesService.getScriptProperties().getProperty('DIAG_RES_ID')) diag = pDiagLista_(); } catch (e) {}
  // Residuos: último retiro y retiros (Y1) del mes, desde el libro general
  const g = SpreadsheetApp.openById(CFG.GENERAL), gm = g.getSheetByName('MANIFIESTOS'), n = gm.getLastRow() - 5;
  const porNombre = {}; E.filas.forEach(f => porNombre[limpio_(f.v[1])] = limpio_(f.v[0]));
  const res = {}, hoy = new Date(), mes = Utilities.formatDate(hoy, TZ, 'yyyy-MM');
  if (n > 0) gm.getRange(6, 1, n, 8).getValues().forEach(r => {
    const cod = porNombre[limpio_(r[0])]; const f = isoFecha_(r[3]); if (!cod || !f) return;
    const x = res[cod] = res[cod] || { ultimo: '', mes: 0 };
    if (f > x.ultimo) x.ultimo = f;
    if (f.slice(0, 7) === mes && r[7] === 'Y1') x.mes++;
  });
  const filas = E.filas.map(f => {
    const v = f.v, cod = limpio_(v[0]), r = res[cod] || { ultimo: '', mes: 0 }, t = trab[cod] || { total: 0, activos: 0 };
    const dias = r.ultimo ? Math.floor((hoy - new Date(r.ultimo + 'T12:00:00')) / 86400000) : null;
    return { cod: cod, nombre: v[1], tipo: v[3], area: v[4], cabecera: v[5] === 'Sí', servicio: v[13], estado: claves[cod] || v[14], libro: v[15],
      diag: diag[cod] ? { pct: diag[cod].PORCENTAJE, fecha: diag[cod].FECHA, estado: diag[cod].ESTADO, criticos: diag[cod].CRITICOS_NO_CUMPLE } : null,
      trabajadores: t.total, activos: t.activos, capacitados: t.capacitados || 0, ultimoRetiro: r.ultimo, retirosMes: r.mes, diasSinRetiro: dias };
  });
  const out = { ok: true, filas: filas, nc: trab['NC'] || { total: 0 }, sinAsignar: (trab['SIN_ASIGNAR'] || { total: 0 }).total, actualizado: new Date().toISOString(),
    personalAl: T.calculado, enlaces: { baseComun: pBC_().getUrl(), baseTrabajadores: T.url, general: g.getUrl() } };
  pgPut_N_('p_resumen', out);
  if (fresco === 'todo') sysGuardar_('resumen', out);   // 02/12/2026: siempre (antes solo con fresco = 'todo'), para tener la copia del día
  return out;
}
function pResumenTrab_N_(forzar) {
  const cache = CacheService.getScriptCache();
  if (!forzar) {
    const o = pgGet_N_('p_resumen_trab'); if (o && o.trab) return o;
  }
  const capDni = pCapsDnis_N_(), bt = pBT_(), trab = {};
  persTodos_N_().forEach(r => { const cod = String(r[21]).trim(); if (r[1] === '' || !cod) return;   // 30/12/2026: de la hoja TODOS (1 s); antes, las 54 hojas (45 s)
    const x = trab[cod] = trab[cod] || { total: 0, activos: 0, capacitados: 0 }; x.total++;
    if (r[19] === 'Activo' || r[19] === '') { x.activos++; if (capDni[pDni_(r[1])]) x.capacitados++; } });
  const o = { trab: trab, calculado: new Date().toISOString(), url: bt.getUrl() };
  pgPut_N_('p_resumen_trab', o); if (forzar) sysGuardar_('resumen_trab', o);
  return o;
}
function pFicha_N_(cod, fresco) {
  cod = limpio_(cod);
  const ck = pgGet_N_('p_ficha_' + cod); if (ck && !fresco) return ck;   // 29/12/2026: «Actualizar» vuelve a leer
  const out = pFichaCalc_N_(cod);
  if (out.ok) pgPut_N_('p_ficha_' + cod, out, 1800);   // 30/12/2026: cualquier carga la renueva (antes podía quedar media hora con lo anterior)
  return out;
}
function pFichaCalc_N_(cod) {
  const bc = pBC_(), E = pEstablecimientos_(), e = E.filas.find(f => limpio_(f.v[0]) === cod);
  if (!e) return { ok: false, error: 'datos', mensaje: 'Establecimiento no encontrado.' };
  const datos = {}; E.H.forEach((h, i) => datos[h] = e.v[i] instanceof Date ? pFecha_(e.v[i]) : e.v[i]);
  const de = (hoja, n) => pTabla_(bc.getSheetByName(hoja), n).filter(x => limpio_(x.v[0]) === cod).map(x => ({ fila: x.fila, v: x.v.map(c => c instanceof Date ? pFecha_(c) : c) }));
  const comDueno = pComiteDueno_(cod), deCom = (hoja, n) => pTabla_(bc.getSheetByName(hoja), n).filter(x => limpio_(x.v[0]) === comDueno).map(x => ({ fila: x.fila, v: x.v.map(c => c instanceof Date ? pFecha_(c) : c) }));
  const sitios = de('SITIOS', 7), red = de('RED_HYS', 14), comites = deCom('COMITES', 8), integrantes = deCom('INTEGRANTES', 9), contactos = bc.getSheetByName('CONTACTOS') ? de('CONTACTOS', 15) : [];
  // 26/12/2026: ya no lee manifiestos, certificados ni la planilla de claves: ninguna pantalla los mostraba y abrían dos libros más
  // Trabajadores
  const sh = pBT_().getSheetByName(cod);
  let tot = 0, act = 0;
  const capDni = pCapsDnis_N_(); let cap = 0;
  if (sh && sh.getLastRow() >= 6) sh.getRange(6, 2, sh.getLastRow() - 5, 19).getValues().forEach(r => { if (r[0] !== '') { tot++; if (r[18] === 'Activo' || r[18] === '') { act++; if (capDni[pDni_(r[0])]) cap++; } } });
  return { ok: true, cod: cod, datos: datos, sitios: sitios, red: red, comites: comites, comitesDe: comDueno !== cod ? comDueno : '', integrantes: integrantes, contactos: contactos,
    trabajadores: { total: tot, activos: act, capacitados: cap, url: sh ? pBT_().getUrl() + '#gid=' + sh.getSheetId() : '' } };
}
let CAPS_SELLO_N_ = null;
function capsSello_N_() { if (CAPS_SELLO_N_ == null) { try { CAPS_SELLO_N_ = String(DriveApp.getFileById(CG.LIBRO).getLastUpdated().getTime()); } catch (e) { CAPS_SELLO_N_ = 's/d'; } } return CAPS_SELLO_N_; }
function capsGet_N_(k) { const c = cjGet_(k); return c && c.s === capsSello_N_() && c.v ? c.v : null; }
function capsPut_N_(k, v, seg) { cjPut_(k, { s: capsSello_N_(), v: v }, seg); }
function pCapsDnis_N_() {
  const k = capsGet_N_('caps_dnis'); if (k) return k;
  const m = {}; pCapsLeer_().forEach(x => { if (x.dni) m[x.dni] = (m[x.dni] || 0) + 1; });
  capsPut_N_('caps_dnis', m, 21600);
  return m;
}
let PERS_TODOS_N_ = null;
function persTodos_N_() {   // filas de TODOS (22 columnas; la última es el establecimiento), una sola lectura por pedido
  if (PERS_TODOS_N_) return PERS_TODOS_N_;
  const T = pBT_().getSheetByName('TODOS'), n = T ? T.getLastRow() - 5 : 0;
  return PERS_TODOS_N_ = n > 0 ? T.getRange(6, 1, n, 22).getValues() : [];
}
function tbTablero_N_(fresco, parte) {   // parte (30/12/2026): 1 plan, retiros, tanques y agua · 2 plagas de la app MIP · 3 auditorías, documentos, cocinas y módulos · sin parte, todo
  const k = 'p_tablero' + (parte ? '_' + parte : ''), c = pgGet_N_(k); if (c && !fresco) return c;
  if (fresco && (!parte || parte === 2)) CacheService.getScriptCache().remove('mipyv');
  try { const out = tbCalcular_N_(parte); pgPut_N_(k, out); if (fresco && !parte) sysGuardar_('tablero', out); return out; }
  catch (e) { const g = parte ? null : sysLeer_('tablero'); if (g) return g; throw e; }
}
function tbCalcular_N_(parte) {
  const si = n => !parte || parte === n;
  const hoy = tbHoy_(), E = pEstablecimientos_().filas, areaDe = {}, porNombre = {};
  E.forEach(f => { areaDe[limpio_(f.v[0])] = limpio_(f.v[4]); porNombre[limpio_(f.v[1])] = limpio_(f.v[0]); });
  // Retiros por mes (manifiestos del libro general: una fila por corriente), últimos 12 meses, por área
  const meses = []; for (let i = 11; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); meses.push(Utilities.formatDate(d, TZ, 'yyyy-MM')); }
  const retiros = {};   // área → mes → {Y1, Y3}
  const gm = si(1) ? SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('MANIFIESTOS') : null, n = gm ? gm.getLastRow() - 5 : 0, vistos = {};
  if (n > 0) gm.getRange(6, 1, n, 8).getValues().forEach(r => {
    const cod = porNombre[limpio_(r[0])]; const f = isoFecha_(r[3]); if (!cod || !f) return;
    const m = f.slice(0, 7); if (meses.indexOf(m) < 0) return;
    const c = /Y3/.test(r[7]) ? 'Y3' : /Y1/.test(r[7]) ? 'Y1' : ''; if (!c) return;
    const k = [cod, r[1], r[6], f, c].join('|');   /* 29/12/2026: por sitio y número (antes usaba la columna del mes: dos retiros del mismo día contaban uno) */ if (vistos[k]) return; vistos[k] = 1;   // un manifiesto por corriente
    const a = areaDe[cod] || 's/d', x = ((retiros[a] = retiros[a] || {})[m] = retiros[a][m] || { Y1: 0, Y3: 0 }); x[c]++;
  });
  // Acciones abiertas: plan de acción (diagnóstico y auditorías), agua NO APTA y casos de plagas
  const acciones = [];   // {cod, origen, vencida, estado, que, donde, prioridad, aCargo, limite, ref, ir}
  if (si(1)) try { planFilas_().forEach(o => { const e = planEstado_(o, hoy, 30); if (e === 'Cumplida' || e === 'Descartada') return; acciones.push({ cod: o.ESTABLECIMIENTO, origen: /^AUD-/.test(o.CODIGO_INFORME) ? 'Auditorías' : /^DA-/.test(o.ID_DIAG) ? 'Agua (diagnóstico)' : /^DP-/.test(o.ID_DIAG) ? 'Plagas (diagnóstico)' : /^DC-/.test(o.ID_DIAG) ? 'Cocinas (relevamiento)' : 'Diagnóstico', vencida: e === 'Vencida', estado: e, que: o.RECOMENDACION || '', donde: o.LUGAR || '', prioridad: o.PRIORIDAD || '', aCargo: o.RESPONSABLE_DIRECCION || o.A_CARGO || '', limite: o.FECHA_PREVISTA || o.FECHA_LIMITE || '', ref: o.CODIGO_INFORME, ir: '#plan/' + o.CODIGO_INFORME }); }); } catch (e) {}
  const leer = nombre => { try { return miLeer_(nombre).filter(regVivo_); } catch (e) { return []; } };   // lo anulado no cuenta
  const RV = si(1) ? leer('RESERVORIOS') : [], CS = si(1) ? leer('PLAGAS_CASOS') : [], noApta = [], accAgua = [];
  const plagas = []; CS.filter(c => c.ESTADO !== 'Cerrado').forEach(c => { const atr = c.PROXIMA_REVISION && c.PROXIMA_REVISION < hoy; acciones.push({ cod: c.ESTABLECIMIENTO, origen: 'Plagas', vencida: !!atr, estado: atr ? 'Revisión atrasada' : (c.ESTADO || 'Abierto'), que: 'Caso de plagas: ' + (c.PLAGA || 's/d'), donde: [c.SITIO, c.SECTOR].filter(Boolean).join(' · '), prioridad: '', aCargo: '', limite: c.PROXIMA_REVISION || '', ref: c.CASO || '', ir: '#plagas' }); plagas.push({ cod: c.ESTABLECIMIENTO, sitio: c.SITIO || '', caso: c.CASO, plaga: c.PLAGA, revision: c.PROXIMA_REVISION }); });
  // Plagas · registro MIPyV de los operarios (12/10/2026): intervenciones y saneamientos abiertos, y visitas que pidieron otra visita sin una posterior
  if (si(2)) try { if (typeof plagMipyv_N_ === 'function') { const MP = plagMipyv_N_(), mas = (f, d) => { const x = new Date(String(f).slice(0, 10) + 'T12:00:00'); x.setDate(x.getDate() + d); return fISO_(x); };
    const add = (cod, que, donde, lim, ref, est) => { const atr = !!lim && lim < hoy; acciones.push({ cod: cod, origen: 'Plagas (MIPyV)', vencida: atr, estado: atr ? 'Revisión atrasada' : est, que: que, donde: donde || '', prioridad: '', aCargo: '', limite: lim || '', ref: ref || '', ir: '#plagas' }); plagas.push({ cod: cod, caso: ref, plaga: que, revision: lim }); };
    if (Array.isArray(MP.casos)) {   // 26/10/2026: los mismos casos que muestra 3 · Plagas › Tablero (los calcula el Apps Script de MIPyV, con la regla de la app de los operarios)
      MP.casos.forEach(c => add(c.cod || '', 'Caso abierto: ' + (c.tipo_plaga || 's/d'), c.establecimiento, mas(hoy, Number(c.dias) || 0), c.protocolo, 'Abierto'));
      (MP.saneamiento || []).forEach(s => acciones.push({ cod: s.cod, origen: 'Plagas (MIPyV)', vencida: false, estado: s.estado || 'Abierto', que: 'Trabajo de saneamiento abierto', donde: s.lugar || '', prioridad: '', aCargo: '', limite: '', ref: s.id || '', ir: '#plagas' }));
    } else {   // sin respuesta del Apps Script de MIPyV: cálculo anterior
    const conProt = {}; (MP.abiertas || []).forEach(i => { conProt[i.protocolo] = true; add(i.cod, 'Intervención abierta: ' + (i.plaga || 's/d'), i.lugar, '', i.protocolo, i.estado || 'Abierta'); });
    (MP.saneamiento || []).forEach(s => add(s.cod, 'Trabajo de saneamiento abierto', s.lugar, '', s.id, s.estado || 'Abierto'));
    const ult = {}; (MP.visitas || []).slice().reverse().forEach(x => { if (/no corresponde/i.test(x.plaga || '')) return; ult[x.lugar + '|' + x.plaga] = x; });
    Object.keys(ult).forEach(k => { const x = ult[k]; if (!/otra visita/i.test(x.resultado || '') || (x.protocolo && conProt[x.protocolo])) return;
      add(x.cod, 'Otra visita pendiente: ' + (x.plaga || 's/d'), x.lugar, x.segunda || mas(x.fecha, 15), x.protocolo || x.id, 'Pendiente'); }); } } } catch (e) {}
  // Agua: tanques con limpieza al día (08/11/2026: con el SITIO, para separar los CAPS en el tablero de control)
  const tanques = RV.filter(t => !/fuera/i.test(t.ESTADO)).map(t => { const p = t.PROXIMA_LIMPIEZA || (t.ULTIMA_LIMPIEZA ? miSumarMeses_(t.ULTIMA_LIMPIEZA, t.FRECUENCIA_LIMPIEZA_MESES || 12) : ''), d = tbDias_(p);
    return { cod: t.ESTABLECIMIENTO, sitio: t.SITIO || '', aldia: !!p && p >= hoy, estado: /riego/i.test(t.USO) ? 'riego' : !t.ULTIMA_LIMPIEZA ? 'sin' : d < 0 ? 'vencida' : d <= 30 ? 'porvencer' : 'aldia' }; });
  // Agua: los análisis salen solo del libro de agua (AguaLab.gs, 24/12/2026). lab: qué pedir y cuándo; puntos: un renglón por lugar con la situación
  // del bacteriológico; noApta: lugares con el último muestreo no apto. Si el libro no se puede leer queda labError (no se muestra «al día»).
  let lab = [], labError = '', puntos = []; if (si(1)) try { lab = aguaLab_(); AGUA_LAB_MEMO = lab.length ? lab : null; aguaLabAcciones_(lab).forEach(a => (parte ? accAgua : acciones).push(a));
    aguaLabLugares_().forEach(x => { const e = aguaLabEstado_(x, hoy); puntos.push({ cod: x.cod, sitio: x.lugar, estado: e });
      if (e === 'noapta') noApta.push({ cod: x.cod, punto: x.lugar + (aguaLabNoAptas_(x) ? ' (' + aguaLabNoAptas_(x) + ')' : ''), sitio: x.lugar, limite: aguaLabIso_(x.limite) }); });
  } catch (e) { labError = e.message; }
  // Auditorías: último cumplimiento de campo o verificación y las que esperan verificación
  let aud = { ultima: '', paraVerificar: [] };
  if (si(3)) try { const A = audLeer_(audHojaA_(), AUD_H); const u = A.filter(a => /campo|verificaci/i.test(a.TIPO) && a.CUMPLIMIENTO).sort((a, b) => (b.FECHA || '').localeCompare(a.FECHA || ''))[0];
    aud = { ultima: u ? u.CUMPLIMIENTO + ' · ' + u.ESTABLECIMIENTO : '', paraVerificar: A.filter(a => a.ESTADO === 'Para verificar').map(a => ({ cod: a.ESTABLECIMIENTO, id: a.ID_AUD })) }; } catch (e) {}
  // Biblioteca: documentos a revisar
  const docs = (si(3) ? bibLeer_() : []).filter(d => d.ESTADO === 'Vigente').map(d => ({ codigo: d.CODIGO, titulo: d.TITULO, revision: d.PROXIMA_REVISION, dias: tbDias_(d.PROXIMA_REVISION) })).filter(d => d.dias != null && d.dias <= 60);
  let cocina = []; if (si(3)) try { const pc_ = {}; cocPersonas_('*').filter(p => p.ACTIVO !== 'No').forEach(p => { const c = pc_[p.ESTABLECIMIENTO] = pc_[p.ESTABLECIMIENTO] || { cod: p.ESTABLECIMIENTO, vencidos: 0, porVencer: 0 }; if (p.estado === 'vencido' || p.estado === 'no') c.vencidos++; else if (p.estado === 'porvencer') c.porVencer++; }); cocina = Object.keys(pc_).map(k => pc_[k]).filter(c => c.vencidos || c.porVencer); } catch (e) {}   // 6 · Cocinas: carnets y libretas
  let docsEst = { total: 0, establecimientos: 0, avisos: [] }; if (si(3)) try { docsEst = docEstResumen_(); } catch (e) {}   // 2 · Documentos de los establecimientos (Modulo2.gs)
  let modulos = {}; if (si(3)) try { modulos = tbModulos_(); } catch (e) { modulos = { error: e.message }; }
  const out = { ok: true, mediciones: si(3) && typeof rgrlMedVigentes_ === 'function' ? rgrlMedVigentes_() : [], rgrl: si(3) && typeof rgrlResumen_ === 'function' ? rgrlResumen_() : [], meses: meses, retiros: retiros, acciones: acciones, noApta: noApta, plagas: plagas, tanques: tanques, puntos: puntos, lab: lab, labError: labError, auditorias: aud, docsRevisar: docs, cocina: cocina, docsEst: docsEst, areaDe: areaDe, modulos: modulos, actualizado: new Date().toISOString() };
  out.calculado = new Date().toISOString();
  if (parte) {   // solo lo de esa parte, para juntarlo después
    const K = { 1: ['meses', 'retiros', 'acciones', 'noApta', 'plagas', 'tanques', 'puntos', 'lab', 'labError', 'areaDe'], 2: ['acciones', 'plagas'], 3: ['mediciones', 'rgrl', 'auditorias', 'docsRevisar', 'cocina', 'docsEst', 'modulos'] }[parte], o = { ok: true, calculado: out.calculado };
    K.forEach(k => o[k] = out[k]); if (parte === 1) o.accAgua = accAgua; return o;
  }
  return out;
}
function resTablero_N_(fresco) {
  const g = SpreadsheetApp.openById(CFG.GENERAL);
  const gm = g.getSheetByName('MANIFIESTOS'), gc = g.getSheetByName('CERTIFICADOS'), huella = gm.getLastRow() + '|' + (gc ? gc.getLastRow() : 0) + '|' + fISO_(new Date());   // 01/12/2026: con la fecha, para que «días sin retiro» cambie cada día
  { const c = pgGet_N_('res_tablero3'); if (c && !fresco) return c; }   // 30/12/2026: si hubo una carga, se calcula en el momento (Portal.gs › pgGet_N_)
  const hoy = new Date(), hoyISO = fISO_(hoy), mesAct = hoyISO.slice(0, 7);
  const meses = []; for (let i = 11; i >= 0; i--) meses.push(Utilities.formatDate(new Date(hoy.getFullYear(), hoy.getMonth() - i, 1), TZ, 'yyyy-MM'));
  const desde = meses[0], dias = f => Math.floor((hoy - new Date(f + 'T12:00:00')) / 86400000);
  const E = pEstablecimientos_().filas, porNombre = {}, info = {};
  E.forEach(f => { const cod = limpio_(f.v[0]); if (!cod) return; porNombre[sinTildes_(f.v[1])] = cod; info[cod] = { cod: cod, nombre: limpio_(f.v[1]), tipo: limpio_(f.v[3]), area: limpio_(f.v[4]) }; });
  const codDe = nom => porNombre[sinTildes_(nom)] || '';
  const est = {}, nuevo = cod => est[cod] = est[cod] || Object.assign({ ultimo: '', retiros: {}, y1: {}, y3: {}, unidadY1: '', unidadY3: '', certs: {}, sitios: {}, anual: {}, origenApp: false }, info[cod]);
  // Manifiestos: Establecimiento · Sitio · Área · Fecha · Año · Mes · N.º · Corriente · Recipientes · Cantidad · Unidad · Origen
  const n = gm.getLastRow() - 5, vistos = {}, vistosA = {};
  if (n > 0) gm.getRange(6, 1, n, 12).getValues().forEach(r => {
    const cod = codDe(r[0]); if (!cod || !r[3]) return;
    const f = resFecha_(r[3]); if (!f) return;
    const e = nuevo(cod), sitio = limpio_(r[1]) || e.nombre, mes = f.slice(0, 7), cor = limpio_(r[7]);
    if (f > e.ultimo) e.ultimo = f;
    const s = e.sitios[sitio] = e.sitios[sitio] || { sitio: sitio, ultimo: '' }; if (f > s.ultimo) s.ultimo = f;
    // 14.28 · Total anual (año calendario, todos los años): establecimiento y sitio
    const anio = f.slice(0, 4), A = e.anual[anio] = e.anual[anio] || { y1: 0, y3: 0, ret: 0, sitios: {} }, AS = A.sitios[sitio] = A.sitios[sitio] || { y1: 0, y3: 0, ret: 0 };
    const kA = cod + '|' + sitio + '|' + limpio_(r[6]) + '|' + f; if (!vistosA[kA]) { vistosA[kA] = 1; A.ret++; AS.ret++; }
    const cantA = Number(String(r[9]).replace(',', '.')) || 0;
    if (cor === 'Y1') { A.y1 += cantA; AS.y1 += cantA; } else if (/Y3/.test(cor)) { A.y3 += cantA; AS.y3 += cantA; }
    if (mes < desde) return;
    if (/^app$/i.test(limpio_(r[11]))) e.origenApp = true;
    const k = cod + '|' + sitio + '|' + limpio_(r[6]) + '|' + f; if (!vistos[k]) { vistos[k] = 1; e.retiros[mes] = (e.retiros[mes] || 0) + 1; }
    const cant = Number(String(r[9]).replace(',', '.')) || 0, uni = limpio_(r[10]);
    if (cor === 'Y1') { e.y1[mes] = (e.y1[mes] || 0) + cant; if (uni) e.unidadY1 = uni; }
    if (cor === 'Y3') { e.y3[mes] = (e.y3[mes] || 0) + cant; if (uni) e.unidadY3 = uni; }
  });
  // Certificados: Establecimiento · Empresa · Año · Mes · N.º · Fecha de tratamiento
  const nc = gc ? gc.getLastRow() - 5 : 0;
  if (nc > 0) gc.getRange(6, 1, nc, 6).getValues().forEach(r => {
    const cod = codDe(r[0]), y = Number(r[2]), m = Number(r[3]); if (!cod || !y || !m) return;
    const mes = y + '-' + ('0' + m).slice(-2); if (mes < desde) return;
    nuevo(cod).certs[mes] = limpio_(r[4]) || 's/d';
  });
  // Certificados que cubren a otro establecimiento de la misma red (RES_CERT_DE): el mes queda con el certificado del otro, aclarado
  Object.keys(RES_CERT_DE).forEach(hijo => { const padre = est[RES_CERT_DE[hijo]]; if (!padre || !est[hijo]) return;
    Object.keys(padre.certs).forEach(m => { if (!est[hijo].certs[m]) est[hijo].certs[m] = padre.certs[m] + ' (' + RES_CERT_DE[hijo] + ')'; }); });
  // Frecuencia pactada por sitio (BASE COMÚN › SITIOS: CODIGO · SITIO · NOMBRE_OFICIAL · SISA · TIPO · EMPRESA · FRECUENCIA)
  // 08/11/2026 (Belén): los sitios con ESTADO «Baja» o «Inactivo» en BASE COMÚN › SITIOS (columna K) no se siguen (p. ej. HZT › Internación Salud Mental, sin manifiestos hace más de 3 años)
  const frec = {}, baja = {}, tipoS = {}; try { pTabla_(pBC_().getSheetByName('SITIOS'), 11).forEach(r => { const k = limpio_(r.v[0]) + '|' + sinTildes_(r.v[1]); frec[k] = limpio_(r.v[6]); tipoS[k] = limpio_(r.v[4]); if (/baja|inactiv/i.test(limpio_(r.v[10]))) baja[k] = true; }); } catch (e) {}
  let diag = {}; try { if (PropertiesService.getScriptProperties().getProperty('DIAG_RES_ID')) diag = pDiagLista_(); } catch (e) {}
  const L = Object.keys(est).map(cod => {
    const e = est[cod], ret = meses.filter(m => e.retiros[m]);
    e.dias = e.ultimo ? dias(e.ultimo) : null;
    e.sinCert = ret.filter(m => m < mesAct && !e.certs[m]).map(m => ({ mes: m, nivel: m === meses[10] ? 'wa' : 'er' }));
    e.sitios = Object.keys(e.sitios).filter(k => !baja[cod + '|' + sinTildes_(e.sitios[k].sitio)]).map(k => { const s = e.sitios[k], fr = frec[cod + '|' + sinTildes_(s.sitio)] || '', lim = resLimiteDias_(fr), d = dias(s.ultimo);
      return { sitio: s.sitio, ultimo: s.ultimo, dias: d, frecuencia: fr || 's/d (revisar)', limite: lim, atrasado: d > lim }; }).sort((a, b) => b.dias - a.dias);
    e.activo = ret.length > 0;
    e.fotos = [];
    if (e.origenApp && typeof fotosPendientes_ === 'function') { try { e.fotos = fotosPendientes_(cod).filter(p => p.mes >= desde).map(p => ({ mes: p.mes, n: p.n, limite: p.limite, vencida: hoyISO > p.limite })); } catch (x) {} }
    const d = diag[cod]; e.diag = d ? { pct: d.PORCENTAJE, fecha: d.FECHA, estado: d.ESTADO, criticos: d.CRITICOS_NO_CUMPLE } : null;
    // 14.28 · Total anual: tipo de cada sitio (BASE COMÚN › SITIOS › TIPO) y cantidades redondeadas
    Object.keys(e.anual).forEach(a => { const A = e.anual[a]; A.y1 = Math.round(A.y1 * 10) / 10; A.y3 = Math.round(A.y3 * 10) / 10;
      A.sitios = Object.keys(A.sitios).map(k => ({ sitio: k, tipo: tipoS[cod + '|' + sinTildes_(k)] || '', y1: Math.round(A.sitios[k].y1 * 10) / 10, y3: Math.round(A.sitios[k].y3 * 10) / 10, ret: A.sitios[k].ret })); });
    delete e.origenApp; return e;
  });
  // Establecimientos sin ninguna carga (para la lista completa)
  const sinCarga = Object.keys(info).filter(c => !est[c]).map(c => Object.assign({ diag: diag[c] ? { pct: diag[c].PORCENTAJE, fecha: diag[c].FECHA, estado: diag[c].ESTADO, criticos: diag[c].CRITICOS_NO_CUMPLE } : null }, info[c]));
  const act = L.filter(e => e.activo);
  const out = { ok: true, huella: huella, hoy: hoyISO, meses: meses, establecimientos: L.sort((a, b) => String(a.nombre).localeCompare(String(b.nombre))), sinCarga: sinCarga, libro: g.getUrl(),
    totales: { conCarga: act.length, total: Object.keys(info).length,
      retirosMes: act.reduce((a, e) => a + (e.retiros[mesAct] || 0), 0), retirosMesAnt: act.reduce((a, e) => a + (e.retiros[meses[10]] || 0), 0),
      mas10: act.filter(e => e.dias > 10).length, mas30: act.filter(e => e.dias > 30).length,
      sinCert: act.reduce((a, e) => a + e.sinCert.filter(s => s.nivel === 'er').length, 0), certPend: act.filter(e => e.sinCert.some(s => s.nivel === 'wa')).length,
      fotos: act.reduce((a, e) => a + e.fotos.reduce((b, f) => b + f.n, 0), 0), sitiosAtrasados: act.reduce((a, e) => a + e.sitios.filter(s => s.atrasado).length, 0),
      conDiag: Object.keys(diag).length },
    actualizado: new Date().toISOString() };
  pgPut_N_('res_tablero3', out);
  return out;
}
function remRed_N_(fresco) {
  const g = SpreadsheetApp.openById(CFG.GENERAL), gm = g.getSheetByName('MANIFIESTOS'), so = g.getSheetByName(REM.HOJA);
  const hoy = remHoy_(), huella = hoy + '|' + gm.getLastRow() + '|' + (so ? so.getLastRow() : 0);
  { const c = pgGet_N_('rem_red'); if (c && !fresco) return c; }   // 30/12/2026: si hubo una carga, se calcula en el momento (Portal.gs › pgGet_N_)
  const porNombre = {}, nombreDe = {};
  pEstablecimientos_().filas.forEach(f => { const cod = limpio_(f.v[0]); if (!cod) return; porNombre[sinTildes_(f.v[1])] = cod; nombreDe[cod] = limpio_(f.v[1]); });
  const frec = {}; try { pTabla_(pBC_().getSheetByName('SITIOS'), 7).forEach(r => frec[limpio_(r.v[0]) + '|' + sinTildes_(r.v[1])] = limpio_(r.v[6])); } catch (e) {}
  // Último manifiesto de cada sitio (fecha y N.º)
  const sit = {}, n = gm.getLastRow() - 5;
  if (n > 0) gm.getRange(6, 1, n, 7).getValues().forEach(r => {
    const cod = porNombre[sinTildes_(r[0])]; if (!cod || !r[3]) return;
    const f = resFecha_(r[3]); if (!f || f > hoy) return;
    const sitio = limpio_(r[1]) || nombreDe[cod], k = cod + '|' + sinTildes_(sitio), s = sit[k] = sit[k] || { cod: cod, sitio: sitio, ultimo: '', nro: '' };
    if (f > s.ultimo || (f === s.ultimo && !s.nro)) { s.ultimo = f; s.nro = limpio_(r[6]); }
  });
  const obs = remObsLeer_(), mes = remSuma_(hoy, -30), silencio = remSuma_(hoy, -(REM.SILENCIO - 1));
  const avisos = [];
  Object.keys(sit).forEach(k => {
    const s = sit[k], fr = frec[k] || '', plazo = remPlazo_(fr);
    if (plazo == null || remDias_(s.ultimo, hoy) > REM.ACTIVO_DIAS) return;
    const dias = remDias_(s.ultimo, hoy); if (dias <= plazo) return;
    const o = obs.filter(x => x.cod === s.cod && sinTildes_(x.sitio) === sinTildes_(s.sitio));
    const calla = o.filter(x => x.fecha >= silencio).pop();
    avisos.push({ cod: s.cod, nombre: nombreDe[s.cod] || s.cod, sitio: s.sitio, ultimo: s.ultimo, nro: s.nro, dias: dias, plazo: plazo, frecuencia: fr || 's/d',
      silenciado: !!calla, obsFecha: calla ? calla.fecha : '' });
  });
  avisos.sort((a, b) => b.dias - a.dias);
  // Observaciones del último mes, con la cantidad de veces por sitio
  const ult = obs.filter(x => x.fecha >= mes).map(x => Object.assign({}, x, {
    veces: obs.filter(y => y.cod === x.cod && sinTildes_(y.sitio) === sinTildes_(x.sitio) && y.fecha >= mes && y.fecha <= x.fecha).length }));
  const out = { ok: true, huella: huella, hoy: hoy, inicio: REM.INICIO, activa: hoy >= REM.INICIO, plazo: REM.PLAZO, recordar: REM.RECORDAR,
    avisos: avisos, observaciones: ult.reverse() };
  pgPut_N_('rem_red', out);
  return out;
}
function incTablero_N_(fresco) {
  { const k = pgGet_N_('inc_tablero'); if (k && !fresco) return k; }   // 30/11/2026: memoria comprimida en partes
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
  pgPut_N_('inc_tablero', out, 600);
  return out;
}
function rnovAvisos_N_() {
  const c = pgGet_N_('rnov_avisos'); if (c) return c.L;
  const out = [];
  (listaActivos_() || []).forEach(e => {
    try {
      const ab = rnovLeer_(e.id).filter(n => !/^resuel/i.test(n.ESTADO)); if (!ab.length) return;
      const pel = ab.filter(n => n.PELIGROSA === 'Sí');
      out.push({ nivel: pel.length ? 'er' : 'wa', cod: e.id, sitio: 'Novedades de residuos', h: '#resnov',
        texto: ab.length + (ab.length > 1 ? ' novedades de residuos abiertas' : ' novedad de residuos abierta') + (pel.length ? ' (' + pel.length + ' de residuos peligrosos)' : '') + ': ' +
          ab.slice(0, 3).map(n => n.TIPO + ' · ' + n.SECTOR).join('; ') + (ab.length > 3 ? '…' : '') });
    } catch (err) { /* establecimiento sin libro: se saltea */ }
  });
  pgPut_N_('rnov_avisos', { L: out }, 3600);   // 26/12/2026: 1 h, por si se corrige a mano en la planilla (antes 6 h); cada carga la borra igual (pcBump_N_)
  return out;
}
function dacAvisos_N_() {
  const c = pgGet_N_('dac_avisos'); if (c) return c.L;
  const out = [];
  try {
    const L = dacDatos_().L, venc = L.filter(d => d.vencido), conf = L.filter(d => d.ESTADO === DAC.ESTADOS.OPER), esc = L.filter(d => d.escalar);
    const sinAcc = venc.filter(d => d.ESTADO === DAC.ESTADOS.SIN).length, segV = venc.length - sinAcc;
    if (venc.length) out.push({ nivel: 'er', cod: DAC.EST, h: '#desvacc', texto: venc.length + ' desvío(s) del recorrido con plazo vencido' + (sinAcc ? ' · ' + sinAcc + ' sin acción' : '') + (segV ? ' · ' + segV + ' sin verificar' : '') });
    if (conf.length) out.push({ nivel: 'wa', cod: DAC.EST, h: '#desvacc', texto: conf.length + ' desvío(s) que los operarios informan corregidos: confirmar' });
    if (esc.length) out.push({ nivel: 'wa', cod: DAC.EST, h: '#desvacc', texto: esc.length + ' desvío(s) para evaluar escalar a la jefatura (se repiten o persisten)' });
  } catch (e) {}
  pgPut_N_('dac_avisos', { L: out }, 600);
  return out;
}
function pDiagTablero_N_() {
  const k = pgGet_N_('diag_tablero'); if (k) return k;   // 30/11/2026: memoria comprimida en partes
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
  pgPut_N_('diag_tablero', out, 1800);
  return out;
}
function pDiagCapacitacion_N_(cod, bt, filas) {
  if (bt) return pDiagCapacitacionCalc_N_(cod, bt, filas);
  const k = 'diag_cap_' + limpio_(cod), v = pgGet_N_(k); if (v) return v;
  const o = pDiagCapacitacionCalc_N_(cod); if (o) pgPut_N_(k, o, 10800); return o;
}
function pDiagCapacitacionCalc_N_(cod, bt, filas) {
  const sh = filas ? null : (bt || pBT_()).getSheetByName(limpio_(cod)); if (!sh && !filas) return null;
  const cap = pDiagCapResiduos_N_(), desde = fISO_(new Date(Date.now() - 365 * 864e5));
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
function pDiagCapResiduos_N_() {   // DNI → fecha de la última capacitación de residuos (en caché 6 h)
  const k = capsGet_N_('caps_res'); if (k) return k;
  const m = {};
  pCapsLeer_().forEach(x => {
    if (!x.dni || !DIAG_TEMA_RES.test(x.tema)) return;
    if (/^no$/i.test(x.aprobo)) return;   // evaluaciones desaprobadas no cuentan
    const f = pFechaISO_(x.fecha); if (!m[x.dni] || f > m[x.dni]) m[x.dni] = f || '0000-00-00';
  });
  capsPut_N_('caps_res', m, 21600);
  return m;
}
function eqActividad_N_(fresco) {
  { const c = pgGet_N_('eq_act'); if (c && !fresco) return c; }   // 30/12/2026: cualquier carga la renueva (antes quedaba la primera del día)
  const t0 = Date.now(), per = eqLeer_('EQUIPO').filter(p => p.ESTADO !== 'Inactivo');
  const alias = per.map(p => ({ id: p.ID, a: String(p.NOMBRES_EN_REGISTROS || p.NOMBRE).split(/\s*;\s*/).map(eqNorm_).filter(String) }));
  const quien = txt => { const n = ' ' + eqNorm_(txt) + ' '; return alias.filter(x => x.a.some(a => n.indexOf(' ' + a + ' ') >= 0)).map(x => x.id); };
  const corto = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 180 ? s.slice(0, 177) + '…' : s; };
  const out = [], vistos = {}, errores = [];
  // Mi establecimiento (HZT y HMH): lo que dice quién cargó
  EQ.ESTS.forEach(cod => {
    try {
      const r = regListar_(cod, true, 7);
      (r.registros || []).forEach(g => {
        const f = String(g.cargado || g.fecha || '').slice(0, 10); if (f < EQ.DESDE || g.anulado) return;
        const ps = quien(g.cargo); if (!ps.length) return;
        const k = cod + '|' + g.tipo + '|' + g.id; if (vistos[k]) return; vistos[k] = 1;
        out.push({ f: f, p: ps, o: 'Mi establecimiento', t: g.tema, q: corto(g.titulo), l: cod + (g.lugar ? ' · ' + g.lugar : ''), d: corto(g.detalle) });
      });
    } catch (e) { errores.push('Mi establecimiento ' + cod + ': ' + e.message); }
  });
  // App MIP: hoja «TODO LO CARGADO» (titular y acompañante)
  try {
    const ss = plagMipyvLibro_();
    plagTabla_(ss, 'TODO LO CARGADO').forEach(t => {
      const f = String(t.dia || t.fecha || ''); const iso = /^\d{4}-\d{2}-\d{2}/.test(f) ? f.slice(0, 10) : (m => m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : '')(/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(f));
      if (!iso || iso < EQ.DESDE) return;
      const ps = quien(t.operario).concat(quien(t.operario_acompanante)).filter((v, i, a) => a.indexOf(v) === i); if (!ps.length) return;
      const k = 'mip|' + (t.id || iso + t.que + t.lugar); if (vistos[k]) return; vistos[k] = 1;
      out.push({ f: iso, p: ps, o: 'App MIP', t: String(t.que || '').split(' · ')[0] || 'MIP', q: corto(t.que), l: corto(t.lugar), d: corto(t.resumen), h: String(t.horario || '') });
    });
  } catch (e) { errores.push('App MIP: ' + e.message); }
  out.sort((a, b) => b.f.localeCompare(a.f));
  const res = { ok: true, dia: eqHoy_(), desde: EQ.DESDE, registros: out, errores: errores, calculado: Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'), segundos: Math.round((Date.now() - t0) / 100) / 10 };
  pgPut_N_('eq_act', res);
  return res;
}
function plagMipyv_N_(dias) {
  // 30/11/2026: memoria comprimida y en partes (cacheGet_/cachePut_): la respuesta pasaba los 100 KB que admite Google por dato, no se guardaba y cada apertura tardaba 15 a 25 s.
  const k = 'mipyv', ya = !dias && pgGet_N_(k); if (ya) return ya;
  const ss = plagMipyvLibro_(), lugares = {}, leidas = {}, tabla_ = h => leidas[h] || (leidas[h] = plagTabla_(ss, h));   // cada hoja se lee una sola vez (30/12/2026)
  tabla_('establecimientos').forEach(e => lugares[String(e.id_establecimiento).trim()] = { cod: /s\/d/i.test(e.codigo_sistema) ? '' : String(e.codigo_sistema || '').trim(), sitio: /s\/d/i.test(e.sitio_sistema) ? '' : String(e.sitio_sistema || '').trim(), nombre: e.nombre });
  const lug = id => lugares[String(id || '').trim()] || { cod: '', sitio: '', nombre: '' };
  const desde = fISO_(new Date(Date.now() - (dias || 90) * 864e5));
  const visitas = tabla_('visitas').map(v => { const l = lug(v.id_establecimiento);
    return { id: v.id_visita, fila: v._fila, fecha: plagFecha_(v.fecha), cod: l.cod, sitio: l.sitio, lugar: v.establecimiento, sector: v.sector, operario: v.operario, acompanante: v.operario_acompanante,
      horario: [v.hora_inicio, v.hora_fin].filter(Boolean).join(' a '), motivo: v.motivo, plaga: v.tipo_plaga, producto: v.producto, dosis: v.dosis_aplicada, epp: v.epp_utilizado, resultado: v.resultado,
      segunda: plagFecha_(v.fecha_2da_intervencion), fotos: String(v.foto_url || '').split(/[\s,|]+/).filter(u => /^https?:/.test(u)), obs: v.observaciones, revisado: v.revisado_hys, protocolo: v.protocolo }; })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));   // 27/10/2026: todo el historial (el portal recorta 90 días donde corresponde)
  const abiertas = tabla_('intervenciones_mipyv').filter(i => !/cerrad/i.test(i.estado)).map(i => { const l = lug(i.id_establecimiento);
    return { protocolo: i.protocolo, cod: l.cod, sitio: l.sitio, lugar: i.establecimiento, plaga: i.tipo_plaga, desde: plagFecha_(i.fecha_apertura), estado: i.estado, operario: i.operario_apertura }; });
  const saneamiento = tabla_('trabajos_saneamiento').filter(t => !/cerrad/i.test(t.estado)).map(t => { const l = lug(t.id_establecimiento);
    return { id: t.id_trabajo, cod: l.cod, sitio: l.sitio, lugar: t.establecimiento, desde: plagFecha_(t.fecha_inicio), estado: t.estado, operario: t.operario_inicio }; });
  const vencidos = tabla_('seguimientos_vencidos').filter(s => s.establecimiento).map(s => ({ fecha: plagFecha_(s.fecha_ultima_visita), lugar: s.establecimiento, sector: s.sector, plaga: s.tipo_plaga, operario: s.operario, protocolo: s.protocolo, vencia: plagFecha_(s.vencia), dias: s.dias_vencido }));
  const sinLugar = Object.keys(lugares).filter(id => !lugares[id].cod).map(id => lugares[id].nombre);
  // Casos, solicitudes y cierres: los calcula el Apps Script del libro MIPyV, con la misma regla que ve la app de los operarios
  let casos = null, solicitudes = null, cierres = null; const api = plagMipyvApi_();
  if (api && Array.isArray(api.casos)) {
    casos = api.casos.map(c => { const l = lug(c.id_establecimiento); return Object.assign({}, c, { cod: l.cod, sitio: l.sitio }); });
  }
  // Solicitudes y cierres: se leen directo del libro (no los publica el Apps Script de MIPyV; los operarios no ven la evaluación)
  const fotos_ = u => String(u || '').split(/[\s,|]+/).filter(x => /^https?:/.test(x));
  const hace = d => fISO_(new Date(Date.now() - d * 864e5));
  solicitudes = tabla_('solicitudes').filter(x => x.id_solicitud && (String(x.fecha).slice(0, 10) >= hace(120) || x.estado === 'Pendiente' || x.estado === 'En gestión'))
    .map(x => ({ id: x.id_solicitud, fecha: x.fecha, operario: x.operario, tipo: x.tipo, establecimiento: x.establecimiento, que: x.que, cantidad: x.cantidad, detalle: x.detalle, justificacion: x.justificacion,
      fotos: fotos_(x.foto_url), estado: x.estado || 'Pendiente', respuesta: x.respuesta_hys, fecha_respuesta: x.fecha_respuesta }))
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  cierres = tabla_('cierres_casos').filter(x => x.id_cierre && String(x.fecha).slice(0, 10) >= hace(60))
    .map(x => ({ id: x.id_cierre, fecha: x.fecha, operario: x.operario, protocolo: x.protocolo, establecimiento: x.establecimiento, tipo_plaga: x.tipo_plaga, resultado: x.resultado_cierre, motivo: x.motivo,
      detalle: x.detalle, fotos: fotos_(x.foto_url), origen: x.origen, revisado: x.revisado_hys }))
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  // Avances de saneamiento (26/10/2026): lo que hicieron cada día en los trabajos de limpieza y saneamiento, para «Qué hicieron» del portal
  const avances = tabla_('avances_saneamiento').filter(a => a.id_avance).map(a => { const l = lug(a.id_establecimiento);
    return { id: a.id_avance, trabajo: a.id_trabajo, fecha: plagFecha_(a.fecha), cod: l.cod, sitio: l.sitio, lugar: a.establecimiento, operario: a.operario, acompanante: a.operario_acompanante,
      horario: [a.hora_inicio, a.hora_fin].filter(Boolean).join(' a '), tareas: a.tareas, detalle: a.detalle, notas: a.notas, producto: a.producto_biocida, fotos: fotos_(a.foto_url), cierre: a.cierre }; })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  // Otros trabajos de HyS cargados en la app (hoja tareas_hys, 26/10/2026)
  const tareas = tabla_('tareas_hys').filter(t => t.id_tarea).map(t => { const l = lug(t.id_establecimiento);
    return { id: t.id_tarea, fila: t._fila, fecha: plagFecha_(t.fecha), cod: l.cod, sitio: l.sitio, lugar: t.establecimiento, operario: t.operario, acompanante: t.operario_acompanante,
      horario: [t.hora_inicio, t.hora_fin].filter(Boolean).join(' a '), tipo: t.tipo_tarea, detalle: t.detalle, hallazgos: t.hallazgos, obs: t.observaciones, fotos: fotos_(t.foto_url), revisado: t.revisado_hys }; })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  // Lo demás que cargan en la app (07/11/2026): relevamiento de edificios, tanques, casos cerrados, solicitudes, hallazgos e inicio/cierre de
  // saneamiento. Sale de la hoja «TODO LO CARGADO» del libro MIPyV (Registro_MIPyV.gs); lo que ya tiene su lista (visitas, avances, tareas) no se repite.
  const OTROS_T = /^(relev_edificio|alta_tanque|inspeccion_tanque|limpieza_tanque|editar_tanque|cierre_caso|solicitud|hallazgo|trabajo_nuevo|cierre_trabajo)$/;
  const otros = tabla_('TODO LO CARGADO').filter(t => OTROS_T.test(String(t.tipo_registro || '').trim())).map(t => { const que = String(t.que || ''), i = que.indexOf(' · ');
    return { id: t.id, fecha: plagFecha_(t.fecha), cod: '', sitio: '', lugar: t.lugar, operario: t.operario, acompanante: t.operario_acompanante, horario: t.horario,
      cat: i > 0 ? que.slice(0, i) : que, tipo: i > 0 ? que.slice(i + 3) : '', detalle: t.resumen, fotos: fotos_(t.fotos), otro: true }; })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  // Control de horas (27/10/2026): una fila por persona y registro, con su propio horario (el acompañante tiene el suyo; si no lo cargó, toma el del titular)
  const hh_ = v => { const m = String(v == null ? '' : v).match(/(\d{1,2})[:.](\d{2})(?!.*\d{1,2}[:.]\d{2})/); return m ? String(+m[1]).padStart(2, '0') + ':' + m[2] : ''; };
  const horas = [];
  const hAdd = (r, tipo, cargo) => { const f = plagFecha_(r.fecha), lugar = r.establecimiento || '', ini = hh_(r.hora_inicio), fin = hh_(r.hora_fin);
    if (r.operario) horas.push({ fecha: f, persona: String(r.operario).trim(), rol: cargo, tipo: tipo, lugar: lugar, ini: ini, fin: fin, id: r.id_visita || r.id_avance || r.id_tarea });
    if (r.operario_acompanante) String(r.operario_acompanante).split(/\s*[,|]\s*/).filter(Boolean).forEach(pa => { const i2 = hh_(r.hora_inicio_acompanante), f2 = hh_(r.hora_fin_acompanante);
      horas.push({ fecha: f, persona: pa.trim(), rol: 'Acompañante', tipo: tipo, lugar: lugar, ini: i2 || ini, fin: f2 || fin, delTitular: !(i2 && f2), id: r.id_visita || r.id_avance || r.id_tarea }); }); };
  tabla_('visitas').forEach(r => hAdd(r, 'Plagas', 'Cargó la visita'));
  tabla_('avances_saneamiento').forEach(r => hAdd(r, 'Saneamiento', 'Cargó el avance'));
  tabla_('tareas_hys').forEach(r => hAdd(r, 'Otros trabajos HyS' + (r.tipo_tarea ? ' · ' + r.tipo_tarea : ''), 'Cargó la tarea'));
  // Relevamientos de edificios y tanques (08/11/2026): el horario sale de la hoja TODO LO CARGADO («08:00 a 12:00»); sin horario quedan en «sin horario»
  tabla_('TODO LO CARGADO').filter(t => /^(relev_edificio|alta_tanque|inspeccion_tanque|limpieza_tanque)$/.test(String(t.tipo_registro || '').trim())).forEach(t => {
    const m = String(t.horario || '').match(/(\d{1,2}[:.]\d{2})\D+(\d{1,2}[:.]\d{2})/);
    hAdd({ fecha: t.fecha, operario: t.operario, operario_acompanante: t.operario_acompanante, establecimiento: t.lugar, hora_inicio: m ? m[1] : '', hora_fin: m ? m[2] : '', id_tarea: t.id }, String(t.que || 'Relevamiento'), 'Cargó el relevamiento'); });
  horas.sort((a, b) => b.fecha.localeCompare(a.fecha) || a.persona.localeCompare(b.persona));
  // Jornada diaria de cada operario (hoja JORNADAS del libro MIPyV, 08/11/2026): manda sobre los horarios de los registros de ese día
  const jornadas = tabla_('JORNADAS').filter(j => j.fecha && j.persona).map(j => ({ fecha: plagFecha_(j.fecha), persona: String(j.persona).trim(),
    e1: hh_(j.entrada1), s1: hh_(j.salida1), e2: hh_(j.entrada2), s2: hh_(j.salida2), no: /^s[ií]/i.test(String(j.no_trabajo || '')), por: String(j.cargado_por || '').trim() }));
  const out = { ok: true, visitas: visitas, avances: avances, tareas: tareas, otros: otros, jornadas: jornadas, horas: horas, abiertas: abiertas, saneamiento: saneamiento, vencidos: vencidos, casos: casos, solicitudes: solicitudes, cierres: cierres, apiError: api && api.error || '', sinRevisar: visitas.filter(v => v.fecha >= desde && !/^revisad/i.test(String(v.revisado))).length,
    sinLugar: sinLugar, libro: ss.getUrl(), actualizado: Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm') };
  if (!dias) pgPut_N_(k, out, 1800);
  return out;
}
// Tableros: lo que da la versión publicada (nombre original) contra lo nuevo (nombre terminado en N_), y cada parte por separado
const U_REAL_ = Utilities;
function PERFIL_ESCENAS_(P, olvida) {
  globalThis.Utilities = new Proxy({}, { get: (o, k) => k === 'formatDate' ? (d, z, f) => z !== TZ ? U_REAL_.formatDate(d, z, f) : f === 'yyyy-MM-dd' ? fISO_(d) : f === 'dd/MM/yyyy' ? fDMA_(d) : f === "yyyy-MM-dd'T'HH:mm" ? fISOh_(d) : U_REAL_.formatDate(d, z, f) : typeof U_REAL_[k] === 'function' ? U_REAL_[k].bind(U_REAL_) : U_REAL_[k] });
  const limpia = s => String(s).replace(/"(actualizado|calculado|segundos|personalAl|huella)":("[^"]*"|[\d.]+)/g, ''), ig = (n, a, b) => { a = limpia(a); b = limpia(b); let i = 0; if (a !== b) while (a[i] === b[i]) i++; P(n + (a === b ? ' IGUAL ' + a.length : ' DISTINTO en ' + i + ' «' + a.slice(Math.max(0, i - 60), i + 80) + '» «' + b.slice(Math.max(0, i - 60), i + 80) + '»'), () => 0); };
  const J = JSON.stringify, N = {}, sinCache = () => { pcBump_N_(); PCG_N_ = ''; CAPS_SELLO_N_ = null; };
  sinCache(); olvida(['caps_dnis', 'caps_res']);
  P('NUEVO resumen', () => N.resumen = J(pResumen_N_(false))); P('NUEVO ficha', () => N.ficha = J(pFicha_N_('HMH', false)));
  P('NUEVO parte 1', () => N.p1 = tbTablero_N_(false, 1)); P('NUEVO parte 2', () => N.p2 = tbTablero_N_(false, 2)); P('NUEVO parte 3', () => N.p3 = tbTablero_N_(false, 3));
  P('NUEVO rem', () => N.rem = J(remRed_N_(false))); P('NUEVO inc', () => N.inc = J(incTablero_N_(false))); P('NUEVO rnov', () => N.rnov = J(rnovAvisos_N_())); P('NUEVO dac', () => N.dac = J(dacAvisos_N_()));
  P('NUEVO restab', () => N.res = J(resTablero_N_(false))); P('NUEVO diag', () => N.diag = J(pDiagTablero_N_())); P('NUEVO equipo', () => N.eq = J(eqActividad_N_(false))); P('NUEVO mipyv', () => { olvida(['mipyv']); N.mip = J(plagMipyv_N_()); });
  P('con memoria: 1', () => tbTablero_N_(false, 1)); P('con memoria: restab', () => resTablero_N_(false));
  PCG_N_ = ''; olvida(['p_tablero', 'p_resumen', 'res_tablero3', 'rem_red', 'inc_tablero', 'rnov_avisos', 'dac_avisos', 'mipyv', 'eq_act', 'diag_tablero', 'p_ficha_HMH', 'p_resumen_trab', 'caps_dnis', 'caps_res']);
  let T; P('viejo tablero', () => T = tbTablero_(true)); const X = Object.assign({}, N.p1, N.p3, { acciones: N.p1.acciones.concat(N.p2.acciones, N.p1.accAgua), plagas: N.p1.plagas.concat(N.p2.plagas) });
  Object.keys(T).filter(k => !/^(actualizado|calculado)$/.test(k)).forEach(k => ig('tablero.' + k, J(T[k]), J(X[k])));
  ig('rem', J(remRed_(true)), N.rem); ig('inc', J(incTablero_(true)), N.inc); ig('rnov', J(rnovAvisos_()), N.rnov); ig('dac', J(dacAvisos_()), N.dac); ig('restab', J(resTablero_(true)), N.res); ig('mipyv', J(plagMipyv_()), N.mip);
  ig('resumen', J(pResumen_('todo')), N.resumen); ig('ficha', J(pFicha_('HMH', true)), N.ficha); ig('diag', J(pDiagTablero_()), N.diag); ig('equipo', J(eqActividad_(true)), N.eq);
  olvida(['p_tablero', 'p_resumen', 'res_tablero3', 'rem_red', 'inc_tablero', 'rnov_avisos', 'dac_avisos', 'mipyv', 'eq_act', 'diag_tablero', 'p_ficha_HMH', 'p_resumen_trab', 'caps_dnis', 'caps_res']);
}
