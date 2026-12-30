// Simulador en memoria de los servicios de Google que usa el Sistema HyS. No se conecta a nada: sirve para probar sin tocar datos reales.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
class Hoja {
  constructor(nombre, filas) { this.n = nombre; this.d = filas.map(r => r.slice()); this.escrituras = 0; }
  getName() { return this.n; } getLastRow() { let i = this.d.length; while (i > 0 && !(this.d[i - 1] || []).some(v => v !== '' && v != null)) i--; return i; }
  getLastColumn() { return Math.max(1, ...this.d.map(r => (r || []).length)); } getMaxColumns() { return 60; } getMaxRows() { return 5000; }
  get(r, c) { const v = (this.d[r - 1] || [])[c - 1]; return v == null ? '' : v; }
  set(r, c, v) { if (this.falla) throw new Error('corte simulado en ' + this.n); this.escrituras++; while (this.d.length < r) this.d.push([]); this.d[r - 1][c - 1] = v; }
  getRange(r, c, nr = 1, nc = 1) {
    if (typeof r === 'string') return this.getRange(1, 1);
    const h = this, celdas = fn => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => fn(h.get(r + i, c + j))));
    const R = { getValues: () => celdas(v => v), getDisplayValues: () => celdas(v => v instanceof Date ? v.toLocaleDateString('es-AR') : String(v)), getValue: () => h.get(r, c), getDisplayValue: () => String(h.get(r, c)), getRow: () => r, getColumn: () => c,
      setValues: L => { L.forEach((f, i) => f.forEach((v, j) => h.set(r + i, c + j, v))); return P; }, setValue: v => { h.set(r, c, v); return P; }, setFormulaR1C1: () => P, clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) h.set(r + i, c + j, ''); return P; }, getCell: (a, b) => h.getRange(r + a - 1, c + b - 1) };
    const P = new Proxy(R, { get: (o, k) => k in o ? o[k] : () => P }); return P;   // formatos y demás: no hacen nada
  }
  getDataRange() { return this.getRange(1, 1, Math.max(1, this.getLastRow()), this.getLastColumn()); }
  appendRow(f) { const r = this.getLastRow() + 1; f.forEach((v, j) => this.set(r, j + 1, v)); }
  deleteRow(r) { if (this.fallaBorrar) throw new Error('corte simulado al borrar'); this.d.splice(r - 1, 1); } deleteRows(r, n) { if (this.fallaBorrar) throw new Error('corte simulado al borrar'); this.d.splice(r - 1, n); } insertColumnsAfter() {} setFrozenRows() {}
  createTextFinder(t) { const h = this; return { findNext: () => { for (let i = 0; i < h.d.length; i++) for (let j = 0; j < (h.d[i] || []).length; j++) if (String(h.d[i][j]).includes(t)) return h.getRange(i + 1, j + 1); return null; }, matchEntireCell() { return this; } }; }
}
function crear(raiz, archivos, libros, extra = {}) {
  const cache = new Map(), props = new Map(), L = {};
  Object.keys(libros).forEach(id => { const hs = Object.entries(libros[id]).map(([n, f]) => new Hoja(n, f)); L[id] = { getId: () => id, getSheetByName: n => hs.find(h => h.n === n) || null, getSheets: () => hs, insertSheet: n => { const h = new Hoja(n, []); hs.push(h); return h; } }; });
  let turno = 0;
  const C = { console, JSON, Math, Date, Object, Array, String, Number, RegExp, Error, Map, Set, Proxy, parseInt, parseFloat, isNaN,
    Logger: { log() {} }, SpreadsheetApp: { openById: id => { if (!L[id]) throw new Error('sin libro ' + id); return L[id]; }, flush() { C.SpreadsheetApp.n++; }, n: 0, CopyPasteType: {}, getActiveSpreadsheet: () => null },
    LockService: { getScriptLock: () => ({ waitLock() { turno++; }, tryLock() { turno++; return true; }, hasLock: () => turno > 0, releaseLock() { turno--; } }) },
    CacheService: { getScriptCache: () => ({ get: k => cache.has(k) ? cache.get(k) : null, put: (k, v) => { cache.set(k, String(v)); }, remove: k => cache.delete(k), removeAll: l => l.forEach(k => cache.delete(k)), getAll: l => Object.fromEntries(l.filter(k => cache.has(k)).map(k => [k, cache.get(k)])), putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.get(k) || null, setProperty: (k, v) => props.set(k, v), getProperties: () => Object.fromEntries(props), deleteProperty: k => props.delete(k) }) },
    Utilities: { DigestAlgorithm: { MD5: 'md5', SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' }, computeDigest: (a, t) => [...crypto.createHash(a).update(String(t)).digest()], base64EncodeWebSafe: b => Buffer.from(b).toString('base64url'), base64Encode: b => Buffer.from(b).toString('base64'), base64Decode: t => [...Buffer.from(t, 'base64')], getUuid: () => crypto.randomUUID(), newBlob: () => ({ setName() { return this; } }), sleep() {},
      formatDate: (d, z, f) => { const p = n => String(n).padStart(2, '0'); return f.replace('yyyy', d.getFullYear()).replace('MM', p(d.getMonth() + 1)).replace('dd', p(d.getDate())).replace('HH', p(d.getHours())).replace('mm', p(d.getMinutes())).replace('ss', p(d.getSeconds())); } },
    ContentService: { MimeType: {}, createTextOutput: t => ({ t, setMimeType() { return this; } }) }, DriveApp: {}, ScriptApp: { getProjectTriggers: () => [] }, HtmlService: {}, UrlFetchApp: {}, Session: { getScriptTimeZone: () => 'America/Argentina/Buenos_Aires', getEffectiveUser: () => ({ getEmail: () => '' }) }, GmailApp: {} };
  vm.createContext(C);
  const fuentes = archivos.map(a => fs.readFileSync(path.join(raiz, a), 'utf8').replace(/^const (?=[\w$]+ *=)/gm, 'var ').replace(/^let (?=[\w$]+ *[=;,])/gm, 'var ')).join('\n;\n');   // var: las pruebas pueden reemplazar funciones
  vm.runInContext(fuentes + '\n;' + (extra.despues || ''), C); C.libro = id => L[id]; C._cache = cache; return C;
}
module.exports = { crear, Hoja };
