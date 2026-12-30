#!/bin/sh
# Arma en herramientas/pruebas/salida/ los archivos de comparación (viejo contra nuevo) para el editor
cd "$(dirname "$0")/../.." || exit 1
P=herramientas/pruebas; mkdir -p $P/salida
python3 $P/armar-comparacion.py $P/comparar-1-personal.gs $P/salida/1.gs apps-script/Personas.gs:PERS_TODOS_,persIndice_,persTodos_,persIndiceDe_,persBuscarBase_ apps-script/Radiaciones.gs:RAD_PIX_,radPersIx_,radBaseUno_,radBaseOlvidar_,radBaseExp_,radDniBase_,radConBase_,radCruce_,radSugeridas_,radBaseIndice_,radDetalle_ apps-script/Diag.gs:pDiagCapacitacion_,pDiagCapacitacionCalc_,pDiagTablero_
# perfil + comparación de fechas
F=$(grep -ho '^function [A-Za-z0-9_]*(' apps-script/*.gs | sed 's/function //; s/(//' | grep -v -x 'limpio_\|sinTildes_\|cacheGet_\|persTokens_\|fTxt_\|fISO_\|fDMA_\|fISOh_' | sort -u | tr '\n' ' ')
{ cat $P/perfil.gs; echo "const PERFIL_FUNCIONES_ = '$F'.trim().split(' ');"; cat $P/comparar-3-fechas.gs; sed -n '/^const F_DESDE_/p; /^function fTxt_/p; /^function fISO_/p; /^function fISOh_/p; /^function fDMA_/p' apps-script/Codigo.gs; sed '/^function medirVelTemporal/,$d' $P/salida/1.gs; } > $P/salida/3.gs
