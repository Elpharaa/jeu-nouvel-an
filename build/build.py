import base64,glob
r=lambda p:open(p,encoding='utf8').read()
b=lambda p:base64.b64encode(open(glob.glob(p)[0],'rb').read()).decode()
ff=lambda n,w,p:f"@font-face{{font-family:{n};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b(p)}) format('woff2')}}\n"
css=ff('Bungee',400,'build/lib/bungee-latin-400-normal.woff2')+''.join(ff('Outfit',w,f'build/lib/outfit-latin-{w}-normal.woff2') for w in(500,700,800))+r('src/style.css')
safe=lambda s:s.replace('</script','<\\/script')
sb=safe(r(glob.glob('build/lib/supabase.js')[0]))
qr=safe(r(sorted(glob.glob('build/lib/qrcode.js'))[0]))
js=''.join(r(f'src/{f}.js')+'\n' for f in('app','plateau','photos','host','robots','coulisses','player'))
open('index.html','w',encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#0c2f3a"><title>Le Grand Jeu du Nouvel An</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='15' fill='%23ffb81c'/%3E%3Ccircle cx='16' cy='16' r='10' fill='%23e5352b'/%3E%3C/svg%3E">
<style>{css}</style></head><body><div id="app"></div>
<script>
{r('src/questions.js')}{r('src/presentateur.js')}{r('src/japonais.js')}</script>
<script>{sb}</script><script>{qr}</script>
<script>
{js}</script></body></html>''')
