/**
 * 30/11/2026 · Una sola vez desde el editor (pedido de Belén: «son todos pendientes»).
 * En BASE COMÚN › ESTABLECIMIENTOS, para los establecimientos activos (HZT, HMH y HSST):
 *   RES_INSCRIPCION_GENERADOR = «No (pendiente)», RES_INSCRIPCION_VENCE = «No corresponde (sin inscripción)»,
 *   RES_DDJJ_ULTIMA = «No (pendiente)» y SIMULACRO_ULTIMO = «No (pendiente)».
 * Con «No» las reglas RES-04, RES-05 e INC-04 generan su hallazgo (antes, con «s/d (revisar)», no avisaban).
 * Deja el cambio en HISTORIAL y después trae los hallazgos al Plan de acción (lo mismo que «Traer de los módulos»).
 * No envía correos. Cuando haya una fecha real, se carga encima en la planilla o en el portal.
 */
function marcarPendientes3011() {
  const VAL = { RES_INSCRIPCION_GENERADOR: 'No (pendiente)', RES_INSCRIPCION_VENCE: 'No corresponde (sin inscripción)',
    RES_DDJJ_ULTIMA: 'No (pendiente)', SIMULACRO_ULTIMO: 'No (pendiente)' };
  const t1 = conLock_(() => {
    const sh = pBC_().getSheetByName('ESTABLECIMIENTOS'), EH = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String), cam = [];
    const jE = EH.indexOf('ESTADO_EN_SISTEMA');
    pTabla_(sh, EH.length).forEach(r => {
      const cod = limpio_(r.v[0]); if (!cod || !/^activa/i.test(limpio_(r.v[jE]))) return;
      Object.keys(VAL).forEach(h => {
        const j = EH.indexOf(h); if (j < 0) return;
        const antes = limpio_(r.v[j]); if (antes && !/^s\/d/i.test(antes)) return;   // si ya hay un dato real, no se pisa
        sh.getRange(r.fila, j + 1).setValue(VAL[h]);
        cam.push([new Date(), 'ESTABLECIMIENTOS', cod, h, antes, VAL[h], 'Claude · pedido de Belén 30/11/2026 (son todos pendientes)']);
      });
    });
    if (cam.length) pHistorial_(pBC_(), cam);
    return 'Marcados como pendientes: ' + cam.length + ' dato(s).';
  });
  Logger.log(t1);
  const r = gesTraer_({});
  const t2 = 'Traer de los módulos: ' + JSON.stringify(r).slice(0, 1500);
  Logger.log(t2);
  return t1 + ' · ' + t2;
}
