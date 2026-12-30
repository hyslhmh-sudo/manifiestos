#!/usr/bin/env python3
"""Arma un archivo .gs que compara funciones viejas y nuevas en el editor, sin publicar nada.
Uso: armar-comparacion.py prueba.gs salida.gs Archivo.gs:func1,func2,VAR3 ...
Las funciones nuevas (las de esta carpeta de trabajo) salen con el nombre terminado en N_, así conviven con las que ya están en el editor."""
import re, sys, os, subprocess
R = os.path.join(os.path.dirname(__file__), '..', '..')
prueba, salida, partes = sys.argv[1], sys.argv[2], sys.argv[3:]
nombres, trozos = [], []
for p in partes:
    f, l = p.split(':'); s = open(os.path.join(R, f), encoding='utf-8').read()
    for n in l.split(','):
        nombres.append(n)
        # se toma desde la declaración hasta la primera línea en que el trozo compila (lo dice node)
        L = s.split('\n'); i = next(k for k, x in enumerate(L) if re.match(r'(?:async )?function ' + n + r'\b|(?:let|const) ' + n + r'\b', x)); t = None
        for j in range(i, min(i + 400, len(L))):
            if not re.search(r'[};](\s*//.*)?$', L[j]): continue
            c = '\n'.join(L[i:j + 1]); open('/tmp/_t.js', 'w').write(c)
            if subprocess.run(['node', '--check', '/tmp/_t.js'], capture_output=True).returncode == 0: t = c; break
        assert t, n
        trozos.append(t)
cod = '\n'.join(trozos)
for n in nombres: cod = re.sub(r'(?<![\w$])' + n + r'(?![\w$])', n + 'N_', cod)
open(salida, 'w', encoding='utf-8').write('\n// --- funciones nuevas para comparar ---\n' + cod + '\n' + open(prueba, encoding='utf-8').read())
