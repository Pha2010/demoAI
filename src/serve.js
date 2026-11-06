const http=require('http'),fs=require('fs'),path=require('path');
const dir=__dirname;
http.createServer((req,res)=>{
  const url=decodeURIComponent(req.url.split('?')[0]||'/');
  if(url.startsWith('/github/')){ // xem đúng bản sẽ đăng lên GitHub Pages
    const g=path.join(dir,'github',path.basename(url)||'index.html'),gf=fs.existsSync(g)&&fs.statSync(g).isFile()?g:path.join(dir,'github','index.html');
    if(!gf.endsWith('.html')||!fs.existsSync(gf)){res.writeHead(404);return res.end('not found');}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(gf,'utf8'));
  }
  const name=url.replace(/^\/+/,'')||'he-thong.html';
  const f=path.join(dir,path.basename(name));
  if(!f.endsWith('.html')||!fs.existsSync(f)){res.writeHead(404);return res.end('not found');}
  const body='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style></head><body>'+fs.readFileSync(f,'utf8')+'</body></html>';
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(body);
}).listen(5077,'127.0.0.1',()=>console.log('preview on http://localhost:5077'));
