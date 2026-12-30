#!/bin/sh
# Arma en herramientas/pruebas/salida/ los archivos de comparación (viejo contra nuevo) para el editor
cd "$(dirname "$0")/../.." || exit 1
P=herramientas/pruebas; mkdir -p $P/salida
python3 $P/armar-comparacion.py $P/comparar-1-personal.gs $P/salida/1.gs apps-script/Personas.gs:PERS_TODOS_,persIndice_,persTodos_,persIndiceDe_,persBuscarBase_ apps-script/Radiaciones.gs:RAD_PIX_,radPersIx_,radBaseUno_,radBaseOlvidar_,radBaseExp_,radDniBase_,radConBase_,radCruce_,radSugeridas_,radBaseIndice_,radDetalle_ apps-script/Diag.gs:pDiagCapacitacion_,pDiagCapacitacionCalc_,pDiagTablero_
