// Tạo bản trang đầy đủ để đăng lên GitHub Pages (thư mục github/)
// Chạy: node build.js  rồi  node build-site.js
const fs=require('fs'),path=require('path');
const d=__dirname,out=path.join(d,'github'),src=path.join(out,'src');
fs.mkdirSync(src,{recursive:true});
const RESET='<style>html{-webkit-text-size-adjust:100%}body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style>';
function page(file){
  const raw=fs.readFileSync(path.join(d,file),'utf8');
  const cut=raw.indexOf('</style>')+'</style>'.length; // phần đầu: title, meta, font, CSS
  if(cut<8)throw new Error('Không tìm thấy </style> trong '+file);
  const head=raw.slice(0,cut),body=raw.slice(cut);
  return '<!doctype html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+RESET+'\n'+head+'\n</head>\n<body>\n'+body+'\n</body>\n</html>\n';
}
fs.writeFileSync(path.join(out,'index.html'),page('he-thong.html'));
fs.writeFileSync(path.join(out,'tai-lieu.html'),page('kenh-ban-hang.html'));
fs.writeFileSync(path.join(out,'.nojekyll'),'');
for(const f of ['kenh-ban-hang.html','shell.js','van-hanh.js','shell.tpl.html','build.js','build-site.js','serve.js','contrast.js','chay-xem-thu.bat','TINH-TRANG.md'])
  fs.copyFileSync(path.join(d,f),path.join(src,f));
console.log('Đã tạo:',fs.readdirSync(out).join(', '),'| src:',fs.readdirSync(src).length,'file');
