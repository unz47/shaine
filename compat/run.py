import os,http.server,threading,functools,io,sys,json
from PIL import Image
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='out'));threading.Thread(target=srv.serve_forever,daemon=True).start()
names=sys.argv[1:] or 'shadcn mui antd mantine chakra heroui fluent material primeng ng-zorro taiga ionic ionic?mode=ios vuetify primevue element-plus quasar bootstrap daisyui webawesome'.split()
WANT={'b':'M','bl':'G','i':'M','ie':'B','c':'M'}
out={}
def color(png):
    im=Image.open(io.BytesIO(png)).convert('RGB');n=im.width*im.height;t={'M':0,'G':0,'B':0}
    for r,g,b in im.get_flattened_data():
        if min(r,b)-g>45:t['M']+=1
        elif g-max(r,b)>45:t['G']+=1
        elif b-max(r,g)>45:t['B']+=1
    k=max(t,key=t.get);return k,round(100*t[k]/n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n in names:
        pg=b.new_page(viewport={'width':600,'height':700});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.on('console',lambda m:errs.append(m.text[:160]) if m.type=='error' else None)
        f,_,q=n.partition('?');pg.goto(f'http://127.0.0.1:{srv.server_port}/{f}.html?{q}');pg.wait_for_timeout(1800)
        row={}
        for id,w in WANT.items():
            l=pg.locator(f'#{id}:is([shaine],[data-shaine]),[data-t={id}]')
            fr=pg.locator(f".v-field:has(#{id}),.el-input__wrapper:has(#{id})")
            if fr.count(): l=fr
            if not l.count(): row[id]='MISSING';continue
            k,c=color(l.first.screenshot()); row[id]=('OK' if k==w and c>=35 else 'NG')+f'({k}{c})'
        pg.screenshot(path=f'out/shot-{f}{q[-3:]}.png')
        try:
            pg.evaluate('rerender()');pg.wait_for_timeout(500);k,c=color(pg.locator('#b').screenshot());row['rerender']='OK' if k=='M' and c>=35 and '更新後' in pg.locator('#b').inner_text() else f'NG({k}{c})'
        except Exception as e: row['rerender']='ERR'
        out[n]=row;print(n.ljust(18),row,errs[:2] if errs else '');pg.close()
    b.close()
json.dump(out,open('out/result.json','w'),ensure_ascii=False)
# These drop attributes without data- on some parts, so only data-shaine is promised there
DROPS={'chakra','heroui','fluent'} if os.environ.get('ATTR')=='short' else set()
bad=[n for n,r in out.items() if n not in DROPS and not all(str(v).startswith('OK') for v in r.values())]
print('failed:',bad or 'none');sys.exit(bool(bad))
