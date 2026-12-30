// Controla que toda función que se pueda llamar desde una página de Google sea de la página o empiece con soloInterno_.
import fs from 'fs'; import vm from 'vm';
const PAGINA = 'agInicio agPersona agAnotarme agJefatura agSugerencias agReservar agCancelarInfo agCancelar regInicio regBuscar regGuardar inscInicio inscBuscar inscGuardar inscAnularPropia evalInicio evalEntregar encuestaPreguntas encuestaGuardar certDescargarAhora certMios certDescargarMio certVerificar videoEstado videoAvance cargarDesdeRespaldo listasDesdeRespaldo doGet doPost onOpen'.split(' ');
const gs = d => fs.readdirSync(d).filter(f => f.endsWith('.gs')).map(f => d + '/' + f);
const G = { 'Sistema HyS': gs('apps-script').filter(f => !/Modulo8/.test(f)), 'Capacitaciones': gs('apps-script/capacitaciones'), 'Desvíos HMH': ['desvios/apps-script/Codigo.gs'], 'Desvíos HSST': ['desvios/apps-script/Codigo_HSST.gs'] };
let mal = 0; const falla = t => { mal++; console.log('✗ ' + t); };
for (const [n, fs_] of Object.entries(G)) {
  let k = 0;
  for (const f of fs_) for (const m of fs.readFileSync(f, 'utf8').matchAll(/^(?:async )?function\s+(\w+)\s*\([^)]*\)\s*\{([^\n]*)/gm)) {
    if (m[1].endsWith('_') || PAGINA.includes(m[1])) continue;
    k++; if (!/^\s*soloInterno_\(arguments\);/.test(m[2])) falla(n + ' › ' + f + ' › ' + m[1] + ' se puede llamar sin clave');
  }
  const src = fs.readFileSync(fs_.find(f => /function soloInterno_/.test(fs.readFileSync(f, 'utf8'))), 'utf8'), i = src.indexOf('function soloInterno_'), fn = src.slice(i, src.indexOf('\n}', i) + 2);
  const prueba = (activa, menu, args) => { const c = { Session: { getActiveUser: () => ({ getEmail: () => activa }), getEffectiveUser: () => ({ getEmail: () => 'duena' }) },
    ScriptApp: { getProjectTriggers: () => [{ getUniqueId: () => '777' }] }, SpreadsheetApp: { getUi: () => { if (!menu) throw new Error('contexto'); } } };
    vm.createContext(c); vm.runInContext(fn, c); try { c.soloInterno_(args); return true; } catch (e) { return false; } };
  if (prueba('', false, [])) falla(n + ': deja pasar a un visitante');
  if (prueba('otra', false, [{ triggerUid: '1' }])) falla(n + ': deja pasar un activador inventado');
  if (!prueba('', true, [])) falla(n + ': frena el menú');
  if (/ScriptApp/.test(fn) && !prueba('', false, [{ triggerUid: '777' }])) falla(n + ': frena un activador real');
  if (/Session/.test(fn) && !prueba('duena', false, [])) falla(n + ': frena el editor');
  console.log(n + ': ' + k + ' funciones revisadas');
}
console.log(mal ? mal + ' problemas' : 'Funciones cerradas bien'); process.exit(mal ? 1 : 0);
