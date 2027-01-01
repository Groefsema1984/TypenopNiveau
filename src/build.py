"""Bouwt index.html + app.<bouw>.js uit src/. Gebruik: python3 src/build.py"""
import os, glob, hashlib, re, base64
d = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(d, '..')
r = lambda f: open(os.path.join(d, f), encoding='utf-8').read()
delen = ['master.js', 'opnapp.js', 'sociaal.js', 'uitspraak.js','aoede.js', 'woorden.js', 'teksten.js', 'vakteksten.js', 'examen.js', 'motor.js', 'reis.js', 'extra.js', 'films.js', 'zelfcheck.js', 'luister.js', 'typ.js', 'schermen.js', 'kopbalk.js', 'installeren.js', 'gezin.js', 'school.js', 'hulpstand.js', 'oudergrafiek.js', 'voorpagina.js', 'opnvak.js', 'maker.js']
js = "const BOUW = '/*BOUW*/';\n" + '\n'.join(r(f) for f in delen)
shell = r('shell.html').replace('/*CSS*/', r('app.css') + '\n' + r('zelfcheck.css'))
data = ''.join(open(f, encoding='utf-8').read()[:200] + str(os.path.getsize(f)) for f in sorted([]))
bouw = hashlib.sha1((shell + js + data).encode('utf-8')).hexdigest()[:10]
js = js.replace("const BOUW = '/*BOUW*/';", "const BOUW = '%s';" % bouw)
naam = 'app.%s.js' % bouw
out = shell.replace('<script>\n/*JS*/\n', '<script src="%s"></script>\n<script>\n' % naam, 1)
assert naam in out
# Beveiligingsregel (CSP): alleen eigen scripts plus het ene opstartscript (via zijn hash), verbinding alleen met de eigen server
m = re.search(r'<script>(.*?)</script>', out, re.S)
h = base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode()
csp = ("default-src 'self'; script-src 'self' 'sha256-%s'; connect-src 'self' https://pgdnappzbdlukhtjpkhk.supabase.co https://op-niveau.nl https://media.op-niveau.nl; "
       "img-src 'self' data: blob: https://op-niveau.nl https://media.op-niveau.nl; style-src 'self' 'unsafe-inline'; font-src 'self' data:; media-src 'self' blob: data: https://pgdnappzbdlukhtjpkhk.supabase.co https://op-niveau.nl https://media.op-niveau.nl https://stem.op-niveau.nl https://stem2.op-niveau.nl; "
       "manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'") % h
out = out.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="%s">' % csp, 1)
assert 'Content-Security-Policy' in out
for oud in glob.glob(os.path.join(root, 'app.*.js')):
    if re.fullmatch(r'app\.[0-9a-f]{10}\.js', os.path.basename(oud)) and os.path.basename(oud) != naam:
        os.remove(oud)
open(os.path.join(root, naam), 'w', encoding='utf-8').write(js)
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(out)
sw = r('sw.js').replace('/*BOUW*/', bouw).replace('/*APP*/', naam)
open(os.path.join(root, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('index.html', len(out), naam, len(js))
