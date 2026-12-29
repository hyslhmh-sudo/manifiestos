// Controles automáticos del código (29/12/2026). Corren solos en GitHub con cada cambio y se pueden correr a mano:
//   npm install --no-save eslint@9 globals && node herramientas/pruebas/controles.mjs
// Revisa: errores de escritura, funciones que se usan y no existen, código que quedó dentro de un comentario, y copias de respaldo sin actualizar.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { Linter } from 'eslint'; import globals from 'globals';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), lee = f => fs.readFileSync(path.join(raiz, f), 'utf8'), existe = f => fs.existsSync(path.join(raiz, f));
const lista = (d, re, no = []) => fs.readdirSync(path.join(raiz, d)).filter(f => re.test(f) && !no.includes(f)).map(f => d + '/' + f);
const GAS = Object.fromEntries('SpreadsheetApp DriveApp Utilities LockService CacheService PropertiesService ScriptApp UrlFetchApp MailApp GmailApp HtmlService ContentService Logger Session DocumentApp FormApp SlidesApp Charts CalendarApp XmlService Drive Docs Sheets Browser console MimeType define module'.split(' ').map(x => [x, 'readonly']));
const WEB = { ...globals.browser, XLSX: 'readonly', jsQR: 'readonly', pdfjsLib: 'readonly' };
const enHtml = f => { const s = lee(f); let out = '', i = 0; for (const m of s.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) { const a = m.index + m[0].indexOf('>') + 1; out += s.slice(i, a).replace(/[^\n]/g, '') + m[1]; i = a + m[1].length; } return out; };
const grupos = [['Sistema HyS', lista('apps-script', /\.gs$/, ['Modulo8.gs']), GAS], ['Módulo 8', ['apps-script/Modulo8.gs'], GAS], ['App MIP (servidor)', lista('mipyv', /\.gs$/), GAS], ['Capacitaciones', lista('apps-script/capacitaciones', /\.gs$/), GAS],
  ['Portal', ['portal.html', ...lista('modulos', /\.js$/)], WEB], ['Mi establecimiento', ['index.html'], WEB], ['Referentes', ['diagnostico.html'], WEB], ['App MIP', ['mipyv/index.html', ...lista('mipyv', /\.js$/, ['sw.js', 'jsqr.js'])], WEB]];
if (existe('desvios')) lista('desvios', /\.html$/).forEach(f => grupos.push(['Desvíos ' + path.basename(f), [f], WEB]));
const reglas = Object.fromEntries('no-undef no-dupe-keys no-dupe-args no-unreachable no-const-assign no-self-assign valid-typeof use-isnan no-duplicate-case no-invalid-regexp'.split(' ').map(r => [r, 'error']));
let mal = 0; const falla = t => { mal++; console.log('✗ ' + t); };
for (const [nombre, archivos, g] of grupos) {
  const partes = []; let n = 0; const donde = []; for (const f of archivos) { const t = /\.html$/.test(f) ? enHtml(f) : lee(f); donde.push([n, f]); partes.push(t); n += t.split('\n').length; }
  const r = new Linter().verify(partes.join('\n'), [{ languageOptions: { sourceType: 'script', ecmaVersion: 2022, globals: g }, rules: reglas }]);
  r.filter(m => m.severity === 2).forEach(m => { const d = donde.filter(x => x[0] < m.line).pop() || [0, archivos[0]]; falla(`${nombre} · ${d[1]}:${m.line - d[0]} · ${m.message}`); });
}
// Código que quedó dentro de un comentario al final de una línea (así se dejó de controlar el relevamiento de tanques)
for (const f of [...lista('apps-script', /\.gs$/), ...lista('mipyv', /\.(gs|js)$/, ['jsqr.js']), ...lista('modulos', /\.js$/), 'index.html', 'portal.html']) lee(f).split('\n').forEach((l, i) => { if (/;\s*\/\/\s.*\bif \([^)]*\) return .*[;}]\s*$/.test(l)) falla(`${f}:${i + 1} · hay código dentro de un comentario`); });
// Copias de respaldo al día
const copias = lista('apps-script', /^web_.*\.html$/), antes = copias.map(lee); execFileSync('python3', [path.join(raiz, 'herramientas/armar_respaldo.py')], { stdio: 'ignore' });
copias.forEach((f, i) => { if (lee(f) !== antes[i]) { falla(f + ' · la copia de respaldo no está al día (correr herramientas/armar_respaldo.py)'); fs.writeFileSync(path.join(raiz, f), antes[i]); } });
console.log(mal ? mal + ' problema(s)' : 'Código sin problemas (' + grupos.length + ' programas)'); process.exit(mal ? 1 : 0);
