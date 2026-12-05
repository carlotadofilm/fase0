import sys, re, os, base64
src, out = sys.argv[1], sys.argv[2]
html = open(os.path.join(src, 'index.html')).read()
js_path = re.search(r'src="(/_expo/[^"]+)"', html).group(1)
js = open(src + js_path).read()
USED = ('SpaceGrotesk_500Medium', 'SpaceGrotesk_600SemiBold', 'Inter_400Regular.', 'Inter_500Medium')
def repl(m):
    p = m.group(0)
    f = src + p
    if not os.path.exists(f): return p
    if p.endswith('.ttf') and not any(u in p for u in USED): return p
    mime = 'font/ttf' if p.endswith('.ttf') else 'image/png'
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(f, 'rb').read()).decode())
js, n = re.subn(r'/assets/[A-Za-z0-9_@./\-]+\.(?:ttf|png)', repl, js)
js = js.replace('</script', '<\\/script')
boot = "<script>try{if(location.pathname!=='/')history.replaceState(null,'','/'+location.hash)}catch(e){}</script>"
head_extra = '<meta name="theme-color" content="#101110"><style>html,body{background:#101110}</style>'
html = html.replace('<link rel="icon" href="/favicon.ico"/>', head_extra)
html = re.sub(r'<script src="/_expo/[^"]+" defer></script>', lambda _: boot + '<script>' + js + '</script>', html)
html = html.replace('<html lang="en">', '<html lang="es">').replace('<!doctype html>', '<!DOCTYPE html>')
open(out, 'w').write(html)
print('replaced', n, 'size', len(html))
