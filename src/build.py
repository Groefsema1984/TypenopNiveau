"""Bouwt index.html + app.<bouw>.js uit src/. Gebruik: python3 src/build.py"""
import os, glob, hashlib, re
d = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(d, '..')
r = lambda f: open(os.path.join(d, f), encoding='utf-8').read()
delen = ['woorden.js', 'motor.js', 'typ.js', 'schermen.js', 'gezin.js']
js = "const BOUW = '/*BOUW*/';\n" + '\n'.join(r(f) for f in delen)
shell = r('shell.html').replace('/*CSS*/', r('app.css'))
data = ''.join(open(f, encoding='utf-8').read()[:200] + str(os.path.getsize(f)) for f in sorted([]))
bouw = hashlib.sha1((shell + js + data).encode('utf-8')).hexdigest()[:10]
js = js.replace("const BOUW = '/*BOUW*/';", "const BOUW = '%s';" % bouw)
naam = 'app.%s.js' % bouw
out = shell.replace('<script>\n/*JS*/\n', '<script src="%s"></script>\n<script>\n' % naam, 1)
assert naam in out
for oud in glob.glob(os.path.join(root, 'app.*.js')):
    if re.fullmatch(r'app\.[0-9a-f]{10}\.js', os.path.basename(oud)) and os.path.basename(oud) != naam:
        os.remove(oud)
open(os.path.join(root, naam), 'w', encoding='utf-8').write(js)
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(out)
sw = r('sw.js').replace('/*BOUW*/', bouw).replace('/*APP*/', naam)
open(os.path.join(root, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('index.html', len(out), naam, len(js))
