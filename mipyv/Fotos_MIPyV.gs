/**
 * MIPyV Red HZT — Fotos de a una (26/12/2026, pedido de Belén: «no llegan, se les cuelga»).
 * Va en el mismo proyecto de Apps Script del libro «MIP RED HZT - Base de Datos v2», como archivo aparte.
 * Antes el registro viajaba con todas sus fotos juntas (hasta 25 en un relevamiento): si se cortaba la señal, empezaba de cero.
 * Ahora la app manda cada foto sola (tipo «foto»): queda en Drive, en «En camino», y la app guarda su referencia («drive:<id>»).
 * Cuando llega el registro, la foto pasa a la carpeta del lugar y del día, con el nombre de siempre (fotoDeCamino_).
 * Si la app reintenta una foto que ya había llegado, se devuelve la misma: no se duplica.
 */
const FOTO_CAMINO = "En camino", FOTO_PRE = "camino_";

function guardarFotoSuelta_(data) {
  const id = String(data.id_foto || ""), m = String(data.foto || "").match(/^data:(image\/[a-z+.-]+);base64,(.+)$/);
  if (!/^[a-z0-9-]{8,60}$/.test(id) || !m) throw new Error("La foto llegó incompleta.");
  const dir = subcarpeta(carpetaRaizFotos(), FOTO_CAMINO), nombre = FOTO_PRE + id + ".jpg", previo = dir.getFilesByName(nombre);
  const f = previo.hasNext() ? previo.next() : dir.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nombre));
  return { ref: "drive:" + f.getId() };
}

// «drive:<id>» → el archivo, ya en su carpeta y con su nombre. null si no es una referencia.
// Solo acepta archivos que entraron por «En camino» o que ya se acomodaron con ese mismo nombre (reintento).
function fotoDeCamino_(ref, carpeta, nombre) {
  const m = String(ref || "").match(/^drive:([\w-]{20,})$/); if (!m) return null;
  const f = DriveApp.getFileById(m[1]);
  if (f.getName() === nombre) return f;
  if (f.getName().indexOf(FOTO_PRE) !== 0) throw new Error("La foto no corresponde a este registro.");
  f.setName(nombre); f.moveTo(carpeta);
  return f;
}
