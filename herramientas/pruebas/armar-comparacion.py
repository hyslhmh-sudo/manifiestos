#!/usr/bin/env python3
"""Arma un archivo .gs que compara funciones viejas y nuevas en el editor, sin publicar nada.
Uso: armar-comparacion.py prueba.gs salida.gs Archivo.gs:func1,func2,VAR3 ...
Las funciones nuevas (las de esta carpeta de trabajo) salen con el nombre terminado en N_, así conviven con las que ya están en el editor."""
import re, sys, os
R = os.path.join(os.path.dirname(__file__), '..', '..')
prueba, salida, partes = sys.argv[1], sys.argv[2], sys.argv[3:]
nombres, trozos = [], []
for p in partes:
    f, l = p.split(':'); s = open(os.path.join(R, f), encoding='utf-8').read()
    for n in l.split(','):
        nombres.append(n)
        m = re.search(r'^function ' + n + r'\b.*?(?:^\}|\}$(?=\n\S))', s, re.S | re.M)
        ln = re.search(r'^function ' + n + r'\b.*\}[ \t]*(//.*)?$', s, re.M)
        v = re.search(r'^(?:let|const) ' + n + r'\b.*$', s, re.M)
        t = v.group(0) if v else ln.group(0) if ln and ln.group(0).count('{') == ln.group(0).count('}') else m.group(0)
        trozos.append(t)
cod = '\n'.join(trozos)
for n in nombres: cod = re.sub(r'(?<![\w$])' + n + r'(?![\w$])', n + 'N_', cod)
open(salida, 'w', encoding='utf-8').write('\n// --- funciones nuevas para comparar ---\n' + cod + '\n' + open(prueba, encoding='utf-8').read())
