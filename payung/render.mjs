import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,,outdir,spec]=process.argv; fs.mkdirSync(outdir,{recursive:true});
let frames=[]; for(const p of spec.split(',')){if(p.includes('-')){const[a,b]=p.split(':')[0].split('-').map(Number);const st=+(p.split(':')[1]||1);for(let f=a;f<=b;f+=st)frames.push(f);}else frames.push(+p);}
const root=path.resolve('web');
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(p).pipe(s);}).listen(0);
await new Promise(r=>srv.on('listening',r));
const chrome=process.env.CHROME||'/home/hatch/.cache/puppeteer/chrome-headless-shell/linux-157.0.8103.50/chrome-headless-shell-linux64/chrome-headless-shell';
const b=await chromium.launch({executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:+(process.env.VW||1080),height:+(process.env.VH||1920)}});
pg.on('console',m=>console.log('PAGE',m.text())); pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.SCALE?'?s='+process.env.SCALE:''}`);
await pg.waitForFunction(()=>window.ready||window.err,null,{timeout:120000});
if(await pg.evaluate(()=>window.err)){console.log('page error');process.exit(1);}
const t0=Date.now();
for(const f of frames){const out=path.join(outdir,`f${String(f).padStart(4,'0')}.jpg`);
 if(process.env.RESUME&&fs.existsSync(out)&&fs.statSync(out).size>0)continue;
 await pg.evaluate(f=>window.renderFrame(f),f);
 await pg.screenshot({path:out,type:'jpeg',quality:92,timeout:180000});}
console.log(`done ${frames.length} frames ${((Date.now()-t0)/frames.length/1000).toFixed(2)}s/frame`);
await b.close();srv.close();
