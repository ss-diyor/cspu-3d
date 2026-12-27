"""Puts the game together.
   python3 build.py [folder] [--offline]
     index.html, app.js      the site, next to data/*.bin (default folder: this one)
     CSPU-3D.html            with --offline: everything in one file that opens with a double click
   src/NN_*.js are joined in the order of their numbers into one module. With esbuild (npm i -g esbuild) three.js from lib/ goes into app.js, too, and all of it gets smaller;
   without it the build works, too: the site then takes three.js from lib/ and the single file takes it from a CDN."""
import glob,hashlib,base64,json,os,subprocess,sys,shutil
D=os.path.dirname(os.path.abspath(__file__)); a=[x for x in sys.argv[1:] if not x.startswith('-')]; out=os.path.abspath(a[0]) if a else D; os.makedirs(out+'/data',exist_ok=True)
def src(f):
    n=os.path.basename(f)[:-3]; t=open(f,encoding='utf-8').read(); return (f"await breath('{n[3:]}');\n" if n[:2]>'21' else '')+t      # after the first picture the page keeps moving between the modules
js=''.join(src(f) for f in sorted(glob.glob(D+'/src/[0-9]*.js'))); page=open(D+'/src/page.html',encoding='utf-8').read().replace('{{unbounded}}',base64.b64encode(open(D+'/src/unbounded.woff2','rb').read()).decode())
raw=os.environ.get('RAW')
bundled=False
def small(t):
    global bundled
    for e in ([os.environ.get('ESBUILD','')] if os.environ.get('ESBUILD') else [])+['esbuild']:
        try: s=subprocess.run([e,'--bundle','--alias:three=./lib/three.module.js','--alias:three/addons=./lib/addons','--minify','--format=esm','--target=es2022','--charset=utf8','--legal-comments=none','--loader=js'],input=t.encode(),capture_output=True,check=True,cwd=D).stdout.decode(); bundled=True; return '/* with three.js r160, (c) three.js authors, MIT: lib/LICENSE */\n'+s
        except (OSError,subprocess.CalledProcessError) as x: print('esbuild:',getattr(x,'stderr',b'')[-600:] or x)
    return t
app=js if raw else small(js); im=page[page.index('<script type="importmap">'):]; im=im[:im.index('</script>')+9]+'\n'; assert im in page; own=im.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/','./lib/').replace('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/','./lib/addons/')
page1=page.replace(im,'') if bundled else page; page=page.replace(im,'' if bundled else im if raw else own); files={}
for f in sorted(glob.glob(D+'/data/*.bin')):
    b=open(f,'rb').read(); files[os.path.basename(f)[:-4]]=[hashlib.sha1(b).hexdigest()[:8],len(b)]; out==D or shutil.copy(f,out+'/data/')
lst='<script>window.ASSETS_LIST='+json.dumps(files,separators=(',',':'))+'</script>\n'; h=hashlib.sha1(app.encode()).hexdigest()[:8]
first=''.join(f'<link rel="preload" href="data/{n}.bin?v={files[n][0]}" as="fetch" crossorigin>\n' for n in ('city','trees0'))+f'<link rel="modulepreload" href="app.js?v={h}">\n'
assert page.count('</head>')==1
site=page.replace('</head>',first+'</head>')+lst+f'<script type="module" src="app.js?v={h}"></script>\n</body>\n</html>\n'
one=page1+lst+''.join(f'<script type="application/octet-stream" id="d-{n}">{base64.b64encode(open(D+"/data/"+n+".bin","rb").read()).decode()}</script>\n' for n in files)+'<script type="module">\n'+app.replace('</script','<\\/script')+'</script>\n</body>\n</html>\n'
open(out+'/index.html','w',encoding='utf-8').write(site); open(out+'/app.js','w',encoding='utf-8').write(app); '--offline' in sys.argv and open(out+'/CSPU-3D.html','w',encoding='utf-8').write(one)
print({'app':len(app),'src':len(js),'index':len(site),'offline':len(one),**{k:v[1] for k,v in files.items()}})
