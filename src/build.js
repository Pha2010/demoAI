const fs=require('fs'),path=require('path');
const d=__dirname;
const src=fs.readFileSync(path.join(d,'kenh-ban-hang.html'),'utf8');
let style=src.match(/<style>([\s\S]*?)<\/style>/)[1];
let script=src.match(/<script>([\s\S]*)<\/script>/)[1];
const shell=fs.readFileSync(path.join(d,'shell.js'),'utf8')+'\n'+fs.readFileSync(path.join(d,'van-hanh.js'),'utf8');
function rep(a,b){if(typeof a==='string'){if(!script.includes(a))throw new Error('Missing: '+a.slice(0,80));script=script.replace(a,b);}else{if(!a.test(script))throw new Error('Missing regex: '+a);script=script.replace(a,b);}}
rep("let cur='fb',sel=null,view='ch',bumped={};","let cur='fb',sel=null,view='dash',bumped={},pgId='';");
rep(/function renderNav\(\)\{[\s\S]*?\n(?=function statusPill)/,()=>shell+'\n');
rep("  if(view==='ship')return renderShip();","  if(view==='dash')return renderDash();\n  if(view==='pg')return renderPg();\n  if(view==='san')return renderSan();\n  if(view.startsWith('vh-'))return renderVh();\n  if(view==='ship')return renderShip();");
rep("const a=b.dataset.act,i=items.find(x=>x.id===sel);","const a=b.dataset.act,i=items.find(x=>x.id===sel);\n  if(a==='nav'){goNav(b.dataset.v);return;}\n  if(a==='menu'){openM[b.dataset.v]=!openM[b.dataset.v];return renderNav();}\n  if(a==='side'){sideOpen=!sideOpen;return renderNav();}");
rep("$('#btn-ship').addEventListener('click',()=>{view='ship';render();});","");
rep("{const keep=sel;renderMain();sel=keep;}else renderNav();","{const keep=sel;renderMain();sel=keep;}else if(view==='dash')renderMain();else renderNav();");
const tpl=fs.readFileSync(path.join(d,'shell.tpl.html'),'utf8');
const out=tpl.replace('/*STYLE*/',()=>style).replace('/*SCRIPT*/',()=>script);
fs.writeFileSync(path.join(d,'he-thong.html'),out);
fs.writeFileSync(path.join(d,'check2.js'),script);
console.log('built',out.length);
