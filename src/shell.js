/* ---- Khung hệ thống: menu trái, đường dẫn, bảng điều khiển ---- */
const ICON={
  dash:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  sales:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  ops:'<path d="M3 6h11v10H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  wh:'<path d="M3 10l9-6 9 6v10H3z"/><path d="M7 20v-6h10v6"/>',
  prod:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  cfg:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  fin:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
  rep:'<path d="M4 20V11M10 20V5M16 20v-7M2 20h20"/>',
  staff:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>',
  exp:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'
};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const MENUS=[
  {id:'dash',n:'Bảng điều khiển'},
  {id:'sales',n:'Bán hàng',sub:[['ch:fb','Facebook'],['ch:tt','TikTok'],['ch:lp','Landing page'],['ch:web','Web'],['ch:zl','Zalo OA'],['san','Sàn thương mại'],['ship','Chờ đẩy vận chuyển'],['pg:orders','Tất cả đơn hàng'],['pg:customers','Khách hàng']]},
  {id:'ops',n:'Vận hành',get sub(){return VH_MENU[plan];}},
  {id:'wh',n:'Quản lí kho',sub:[['pg:stock','Tồn kho'],['pg:inbound','Nhập kho'],['pg:outbound','Xuất kho'],['pg:count','Kiểm kê'],['pg:transfer','Chuyển kho']]},
  {id:'prod',n:'Quản lí sản phẩm',sub:[['pg:products','Danh sách sản phẩm'],['pg:variants','Phân loại size, màu'],['pg:combo','Combo'],['pg:sku','Ghép mã SKU các kênh']]},
  {id:'cfg',n:'Cấu hình',sub:[['pg:channels','Kết nối kênh bán hàng'],['pg:carriers','Đơn vị vận chuyển'],['pg:staff','Nhân viên và phân quyền'],['pg:lists','Lý do hủy, thẻ, mẫu tin'],['pg:notify','Thông báo']]},
  {id:'fin',n:'Tài chính',sub:[['pg:codcheck','Đối soát COD'],['pg:codrecv','Công nợ COD'],['pg:cashbook','Thu chi'],['pg:shipfee','Phí vận chuyển'],['pg:einvoice','Xuất hóa đơn điện tử']]},
  {id:'staff',n:'Quản lí và phân quyền nhân viên',single:'pg:nhanvien'},
  {id:'rep',n:'Báo cáo',sub:[['pg:rep-channel','Doanh số theo kênh'],['pg:rep-staff','Theo nhân viên'],['pg:rep-conv','Tỉ lệ chốt và hủy'],['pg:rep-return','Hoàn hàng']]},
  {id:'exp',n:'Phiên xuất dữ liệu',single:'pg:exp'}
];
const DESC={
  orders:'Mọi đơn đã chốt từ 5 kênh trong một danh sách. Lọc theo kênh, trạng thái, nhân viên, ngày. Xem lịch sử từng đơn.',
  customers:'Hồ sơ khách gộp theo SĐT: tài khoản Facebook, TikTok, Zalo đã liên kết, địa chỉ, đơn đã mua, số lần hoàn hàng.',
  codcheck:'Đối chiếu tiền thu hộ đơn vị vận chuyển chuyển về với đơn đã giao, báo lệch.',
  stock:'Tồn kho theo sản phẩm, size, màu. Hàng đang giữ cho đơn chờ, hàng có thể bán.',
  inbound:'Phiếu nhập hàng từ nhà cung cấp, nhận hàng hoàn.',outbound:'Phiếu xuất cho đơn đã đẩy vận chuyển.',
  count:'Kiểm kê định kỳ, điều chỉnh chênh lệch.',transfer:'Chuyển hàng giữa các kho.',
  products:'Danh sách sản phẩm, giá bán, ảnh, trạng thái kinh doanh.',variants:'Size, màu và mã SKU của từng phân loại.',
  combo:'Combo nhiều sản phẩm, giá combo, tự trừ tồn từng sản phẩm.',sku:'Ghép mã sản phẩm trên web và các kênh với sản phẩm trong hệ thống.',
  channels:'Kết nối Fanpage, tài khoản TikTok, Zalo OA, website, link nhận lead landing page ở một chỗ.',
  carriers:'Kết nối GHN, GHTK, Viettel Post, J&T: mã kết nối, kho lấy hàng, đơn vị mặc định.',
  staff:'Nhân viên, vai trò (quản lý, sales, kho, kế toán), kênh được giao, quyền hủy và khôi phục.',
  lists:'Danh sách dùng chung: lý do hủy, thẻ hội thoại, tin nhắn mẫu, kết quả cuộc gọi.',
  notify:'Số đỏ, âm báo, nhắc hẹn gọi lại, thông báo ZNS cho khách.',
  codrecv:'Tiền thu hộ đang ở đơn vị vận chuyển, đã chuyển về, còn nợ.',cashbook:'Thu chi ngoài đơn hàng.',shipfee:'Phí vận chuyển theo đơn, theo đơn vị.',
  'rep-channel':'Doanh số, số đơn, giá trị đơn trung bình theo từng kênh.','rep-staff':'Số việc xử lý, số đơn chốt, tỉ lệ chốt theo nhân viên.',
  'rep-conv':'Tỉ lệ chốt, tỉ lệ hủy và lý do hủy theo kênh, landing page, video live.','rep-return':'Tỉ lệ hoàn theo kênh, sản phẩm, khu vực.',
  exp:'Lịch sử các lần xuất file Excel: ai xuất, lúc nào, dữ liệu gì, tải lại file.'
};
let openM={sales:true,ops:true},sideOpen=false;
function isCur(k){
  if(k.startsWith('ch:'))return view==='ch'&&cur===k.slice(3);
  if(k==='ship')return view==='ship';
  if(k.startsWith('pg:'))return view==='pg'&&pgId===k.slice(3);
  return view===k;
}
function crumbHtml(){
  if(view==='dash')return '<b>Bảng điều khiển</b>';
  for(const m of MENUS){
    if(m.single&&isCur(m.single))return `<b>${m.n}</b>`;
    const s=(m.sub||[]).find(x=>isCur(x[0]));if(s)return `<span>${m.n}</span> › ${s[2]?`<span>${s[2]}</span> › `:''}<b>${s[1]}</b>`;
  }
  return '';
}
function renderNav(){
  const tot=items.filter(open).length+mkNeed(),wait=orders.filter(o=>!o.code).length;
  vhSync();
  const need=VH_MENU[plan].reduce((t,x)=>t+vhNeed(x[0]),0);
  let h=`<div class="plan" role="group" aria-label="Xem menu theo gói">${[['thuong','Gói thường'],['cao','Gói cao']].map(([k,n])=>`<button class="${plan===k?'on':''}" data-vh="plan" data-v="${k}" type="button" aria-pressed="${plan===k}">${n}</button>`).join('')}</div>`;
  for(const m of MENUS){
    if(!m.sub){const k=m.single||m.id;h+=`<button class="mi${isCur(k)?' cur':''}" data-act="nav" data-v="${k}" type="button">${svg(m.id)}<span>${m.n}</span></button>`;continue;}
    const isOpen=!!openM[m.id],has=m.sub.some(s=>isCur(s[0]));
    const bn=m.id==='sales'?tot:m.id==='ops'?need:0,bd=bn?`<span class="badge inline">${badgeTxt(bn)}</span>`:'';
    h+=`<button class="mi${has&&!isOpen?' cur':has?' on':''}" data-act="menu" data-v="${m.id}" type="button" aria-expanded="${isOpen}">${svg(m.id)}<span>${m.n}</span>${bd}<span class="chev">${isOpen?'▾':'▸'}</span></button>`;
    if(isOpen)h+='<div class="sub">'+m.sub.map(([k,n])=>{let b='';
      if(k.startsWith('vh-')){const c=vhNeed(k);if(c)b=`<span class="badge inline">${badgeTxt(c)}</span>`;}
      if(k.startsWith('ch:')){const c=count(k.slice(3));if(c)b=`<span class="badge inline${bumped[k.slice(3)]?' bump':''}">${badgeTxt(c)}</span>`;}
      if(k==='san'){const c=mkNeed();if(c)b=`<span class="badge inline${bumped.san?' bump':''}">${badgeTxt(c)}</span>`;}
      if(k==='ship'&&wait)b=`<span class="pill doing">${wait}</span>`;
      return `<button class="si${isCur(k)?' cur':''}" data-act="nav" data-v="${k}" type="button"><span>${n}</span>${b}</button>`;}).join('')+'</div>';
  }
  $('#side-nav').innerHTML=h;
  const tb=$('#total-badge');tb.textContent=badgeTxt(tot);tb.hidden=!tot;
  if(Object.keys(bumped).length){tb.classList.remove('bump');void tb.offsetWidth;tb.classList.add('bump');}
  bumped={};
  $('#crumb').innerHTML=crumbHtml();
  $('#main').className=(view==='dash'||view==='pg'&&pgId!=='customers')?'plain':'card';
  $('#app').classList.toggle('side-open',sideOpen);
}
function goNav(v){
  sideOpen=false;
  if(v.startsWith('ch:')){view='ch';cur=v.slice(3);sel=null;}
  else if(v==='ship')view='ship';
  else if(v.startsWith('pg:')){view='pg';pgId=v.slice(3);}
  else view=v;
  const m=MENUS.find(m=>m.sub&&m.sub.some(s=>s[0]===v));if(m)openM[m.id]=true;
  if(v==='vh-don'||v==='vh-giao'){dhMan=null;vhs.sel[v]=null;vhs.v='';}
  const c=document.querySelector('.content');if(c)c.scrollTop=0;
  render();
}
const pct=(a,b)=>b?(Math.round(a/b*1000)/10)+'%':'0%';
function renderDash(){
  const tot=items.length,moi=items.filter(i=>i.status==='moi').length,dang=items.filter(i=>i.status==='dang'||i.status==='cho').length,
    chot=items.filter(i=>i.status==='chot').length,huy=items.filter(i=>i.status==='bo').length,
    wait=orders.filter(o=>!o.code).length,pushed=orders.filter(o=>o.code).length,rev=orders.reduce((s,o)=>s+(o.cod||0),0);
  let h=`<div class="page"><div class="page-h"><div><h1>Bảng điều khiển</h1><p class="note">Số liệu hôm nay, tính từ dữ liệu mẫu trong mô phỏng. Bấm "Giả lập tin/đơn mới" hoặc chốt đơn để thấy số thay đổi.</p></div><div class="page-f"><select aria-label="Lọc theo kênh"><option>Tất cả kênh</option>${Object.values(CH).map(c=>`<option>${c.n}</option>`).join('')}</select><select aria-label="Khoảng ngày"><option>Hôm nay · ${mkFmt(Date.now()).slice(0,5)}/${new Date().getFullYear()}</option><option>7 ngày qua</option><option>Tháng này</option></select></div></div>`;
  h+=`<div class="kpis">
    <button class="kpi" data-act="nav" data-v="ch:fb" type="button"><span>Việc chưa xử lý</span><b class="c-red">${items.filter(open).length+mkNeed()}</b><small>Tin nhắn, lead, đơn web, đơn sàn đang chờ</small></button>
    <div class="kpi"><span>Đơn đã chốt hôm nay</span><b class="c-ok">${orders.length}</b><small>Từ ${new Set(orders.map(o=>o.ch)).size} kênh</small></div>
    <div class="kpi"><span>Tiền thu hộ (COD)</span><b class="c-acc">${money(rev)}</b><small>Của các đơn đã chốt</small></div>
    <button class="kpi" data-act="nav" data-v="ship" type="button"><span>Chờ đẩy vận chuyển</span><b class="c-warn">${wait}</b><small>Đã đẩy: ${pushed} đơn</small></button>
  </div>`;
  h+=`<section class="panel"><div class="panel-h"><h2>Việc bán hàng</h2><span class="note">Tổng ${tot} việc từ 5 kênh</span></div><div class="stat6">
    <div class="stat"><span>Tổng</span><b class="c-acc">${tot}</b><small>100%</small></div>
    <div class="stat"><span>Mới, chưa ai nhận</span><b class="c-red">${moi}</b><small>${pct(moi,tot)}</small></div>
    <div class="stat"><span>Đang xử lý</span><b class="c-warn">${dang}</b><small>${pct(dang,tot)}</small></div>
    <div class="stat"><span>Đã chốt</span><b class="c-ok">${chot}</b><small>${pct(chot,tot)}</small></div>
    <div class="stat"><span>Đã đẩy vận chuyển</span><b class="c-ok">${pushed}</b><small>${pct(pushed,Math.max(orders.length,1))} đơn đã chốt</small></div>
    <div class="stat"><span>Đã hủy</span><b class="c-mute">${huy}</b><small>${pct(huy,tot)}</small></div>
  </div></section>`;
  h+=`<section class="panel"><div class="panel-h"><h2>Theo kênh bán hàng</h2><span class="note">Bấm tên kênh để mở</span></div><div class="tbl-wrap"><table><thead><tr><th>Kênh</th><th>Tổng việc</th><th>Mới</th><th>Đang xử lý</th><th>Đã chốt</th><th>Đã hủy</th><th>Đơn đã chốt</th></tr></thead><tbody>`;
  for(const k of Object.keys(CH)){const its=items.filter(i=>i.ch===k),t=its.length,c=n=>`<b>${n}</b> <span class="note">(${pct(n,t)})</span>`;
    h+=`<tr><td><button class="linkbtn" data-act="nav" data-v="ch:${k}" type="button">${CH[k].n}</button></td><td class="num"><b>${t}</b></td><td class="num">${c(its.filter(i=>i.status==='moi').length)}</td><td class="num">${c(its.filter(i=>i.status==='dang'||i.status==='cho').length)}</td><td class="num">${c(its.filter(i=>i.status==='chot').length)}</td><td class="num">${c(its.filter(i=>i.status==='bo').length)}</td><td class="num"><b>${orders.filter(o=>o.ch===k).length}</b></td></tr>`;}
  h+='</tbody></table></div></section></div>';
  $('#main').innerHTML=h;renderNav();
}
function renderPg(){
  if(pgId==='customers')return renderKh();
  const m=MENUS.find(m=>(m.sub||[]).some(s=>s[0]==='pg:'+pgId)||m.single==='pg:'+pgId)||{n:'',sub:[]};
  const s=(m.sub||[]).find(s=>s[0]==='pg:'+pgId)||['pg:'+pgId,m.n];
  if(!DESC[pgId]){$('#main').innerHTML=`<div class="page"><div class="page-h"><div><h1>${esc(s[1])}</h1></div></div><section class="panel"><div class="empty">Menu này đang để trống.</div></section></div>`;return renderNav();}
  let h=`<div class="page"><div class="page-h"><div><h1>${esc(s[1])}</h1><p class="note">Thuộc menu ${esc(m.n)}.</p></div><span class="pill doing">Chưa thiết kế chi tiết</span></div>`;
  h+=`<section class="panel"><h2>Phần này sẽ làm gì</h2><p>${esc(DESC[pgId]||'Sẽ mô tả ở bước sau.')}</p><p class="note">Đây là chỗ giữ trong khung hệ thống. Nội dung chi tiết sẽ thiết kế khi bạn gửi yêu cầu cho menu này.</p></section>`;
  if(m.sub&&m.sub.length){
    h+=`<section class="panel"><h2>Các mục trong menu ${esc(m.n)}</h2><div class="subgrid">${m.sub.map(([k,n])=>{const ready=k.startsWith('ch:')||k==='ship'||k==='san'||k==='pg:customers';const id=k.slice(3);
      return `<button class="subcard${k===s[0]?' cur':''}" data-act="nav" data-v="${k}" type="button"><b>${n}</b><span>${esc(ready?'Đã có thiết kế và mô phỏng':(DESC[id]||''))}</span><span class="pill${ready?' ok':''}">${ready?'Đã thiết kế':'Chờ thiết kế'}</span></button>`;}).join('')}</div></section>`;
  }
  $('#main').innerHTML=h+'</div>';renderNav();
}

/* ---- Sàn thương mại: đơn được kéo và đồng bộ từ sàn về ---- */
const MK={shopee:{n:'Shopee',m:'SP',c:'--t6'},lazada:{n:'Lazada',m:'LZ',c:'--t1'},tts:{n:'TikTok Shop',m:'TS',c:'--t2'},tiki:{n:'Tiki',m:'TK',c:'--t4'}};
const MK_ST={cho_xn:['Chờ xác nhận','new'],cho_lay:['Chờ lấy hàng','doing'],dang_giao:['Đang giao',''],da_giao:['Đã giao','ok'],huy:['Đã hủy',''],tra:['Trả hàng/Hoàn tiền','doing']};
const mkP2=n=>String(n).padStart(2,'0');
/* Ngày mẫu viết theo mốc 05/11/2026 11:30, tự dời về hôm nay (hoặc hôm qua nếu đang trước 11:30) */
const MK_SH=Math.floor((Date.now()-new Date('2026-11-05T11:30:00+07:00').getTime())/864e5)*864e5;
const mkT=s=>new Date(s.replace(' ','T')+':00+07:00').getTime()+MK_SH;
const mkFmt=ts=>{const d=new Date(ts);return mkP2(d.getDate())+'/'+mkP2(d.getMonth()+1)+' '+mkP2(d.getHours())+':'+mkP2(d.getMinutes());};
const mkDay=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+mkP2(d.getMonth()+1)+'-'+mkP2(d.getDate());};
const dlTxt=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'';
const mkShort=ts=>mkDay(ts)===mkDay(Date.now())?mkFmt(ts).slice(6):mkFmt(ts);
function mko(o){if(o.at)o=Object.assign({},o,{dl:o.dl&&mkDay(mkT(o.dl+' 12:00')),log:(o.log||[]).map(([t,m])=>[t.replace(/^([0-9]{2})[/]([0-9]{2}) (.*)$/,(x,d,mo,hm)=>mkFmt(mkT(`2026-${mo}-${d} ${hm}`))),m])});const sub=o.lines.reduce((s,l)=>s+l.price*l.qty,0);return Object.assign({vShop:0,vSan:0,ship:0,fee:0,track:'',log:[]},o,{sub,ts:o.at?mkT(o.at):Date.now()});}
let MK_SHOPS=[
  {mk:'shopee',shop:'Dép H002 Official',ok:true,last:mkT('2026-11-05 11:20')},
  {mk:'lazada',shop:'Dép H002 Store',ok:true,last:mkT('2026-11-05 11:18')},
  {mk:'tts',shop:'dep.h002.official',ok:true,last:mkT('2026-11-05 11:21')},
  {mk:'tiki',shop:'Dép H002',ok:false,last:mkT('2026-11-03 17:02')}
];
let mkOrders=[
  mko({id:'251105KX7Q2A',mk:'shopee',buyer:'ng****nh',ph:'*******789',area:'P. Hải Châu, TP. Đà Nẵng',lines:[{sku:'H002-41-DEN',n:'Dép H002 · size 41 · Đen',qty:1,price:289000}],vSan:15000,fee:28900,pay:'COD',st:'cho_xn',at:'2026-11-05 10:52',dl:'2026-11-07',carrier:'SPX Express',log:[['10:52','Kéo đơn mới từ Shopee'],['10:52','Giữ tồn kho: H002-41-DEN −1']]}),
  mko({id:'578122349901',mk:'tts',buyer:'ha****vy',ph:'*******123',area:'P. Bến Thành, TP. Hồ Chí Minh',lines:[{sku:'A015-L-DEN',n:'Áo thun A015 · size L · Đen',qty:2,price:159000}],vShop:10000,fee:30800,pay:'COD',st:'cho_xn',at:'2026-11-05 11:08',dl:'2026-11-07',carrier:'J&T Express',log:[['11:08','Kéo đơn mới từ TikTok Shop'],['11:08','Giữ tồn kho: A015-L-DEN −2']]}),
  mko({id:'251105KV8T5N',mk:'shopee',buyer:'vy****02',ph:'*******240',area:'P. Hải Châu, TP. Đà Nẵng',lines:[{sku:'A015-M-TRANG',n:'Áo thun A015 · size M · Trắng',qty:1,price:159000},{sku:'KCN-50ML',n:'Kem chống nắng 50ml',qty:1,price:189000}],fee:34800,pay:'COD',st:'cho_lay',at:'2026-11-05 09:12',dl:'2026-11-06',carrier:'SPX Express',track:'SPXVN05812340912',log:[['09:12','Kéo đơn mới từ Shopee'],['09:12','Giữ tồn kho: A015-M-TRANG −1, KCN-50ML −1'],['09:50','Trạng thái trên sàn: Chờ lấy hàng, đã có mã vận đơn']]}),
  mko({id:'251105KW3M9P',mk:'shopee',buyer:'tr****ng',ph:'*******456',area:'P. Long Biên, TP. Hà Nội',lines:[{sku:'H002-38-NAU',n:'Dép H002 · size 38 · Nâu',qty:2,price:289000}],vShop:20000,fee:55800,pay:'Đã thanh toán online',st:'cho_lay',at:'2026-11-05 09:31',dl:'2026-11-06',carrier:'SPX Express',track:'SPXVN05812345678',log:[['09:31','Kéo đơn mới từ Shopee'],['09:31','Giữ tồn kho: H002-38-NAU −2'],['10:05','Trạng thái trên sàn: Chờ lấy hàng, đã có mã vận đơn']]}),
  mko({id:'578122349957',mk:'tts',buyer:'mi****ng',ph:'*******654',area:'P. Ninh Kiều, TP. Cần Thơ',lines:[{sku:'H002-45-DEN',n:'Dép H002 · size 45 · Đen',qty:1,price:289000}],fee:28900,pay:'Đã thanh toán online',st:'cho_lay',at:'2026-11-05 08:12',dl:'2026-11-06',carrier:'J&T Express',track:'852301477720',err:'SKU H002-45-DEN chưa ghép với sản phẩm trong hệ thống, nên chưa trừ tồn kho.',log:[['08:12','Kéo đơn mới từ TikTok Shop'],['08:12','Lỗi: không tìm thấy SKU H002-45-DEN trong hệ thống'],['09:40','Trạng thái trên sàn: Chờ lấy hàng, đã có mã vận đơn']]}),
  mko({id:'1093847562013',mk:'lazada',buyer:'Lê ***',ph:'*******210',area:'P. Phú Nhuận, TP. Huế',lines:[{sku:'COMBO2-H002',n:'Combo 2 đôi H002',qty:1,price:499000}],vSan:30000,fee:49900,pay:'COD',st:'dang_giao',at:'2026-11-04 20:14',carrier:'Lazada Express',track:'LEX0098231774',log:[['04/11 20:14','Kéo đơn mới từ Lazada'],['04/11 20:14','Giữ tồn kho: COMBO2-H002 −1'],['05/11 08:40','Trạng thái trên sàn: Đang giao']]}),
  mko({id:'251104JH2K1D',mk:'shopee',buyer:'ph****ao',ph:'*******902',area:'P. Ba Đình, TP. Hà Nội',lines:[{sku:'BINH-500ML',n:'Bình giữ nhiệt 500ml',qty:1,price:175000}],fee:17500,pay:'COD',st:'da_giao',at:'2026-11-04 15:40',carrier:'SPX Express',track:'SPXVN05799887766',log:[['04/11 15:40','Kéo đơn mới từ Shopee'],['04/11 15:40','Giữ tồn kho: BINH-500ML −1'],['05/11 10:12','Trạng thái trên sàn: Đã giao']]}),
  mko({id:'1093847560001',mk:'lazada',buyer:'Tr****',ph:'*******337',area:'P. Thanh Khê, TP. Đà Nẵng',lines:[{sku:'H002-42-XAM',n:'Dép H002 · size 42 · Xám',qty:1,price:289000}],pay:'COD',st:'huy',at:'2026-11-04 12:02',carrier:'Lazada Express',reason:'Sàn báo: người mua hủy đơn (đổi ý). Tồn kho đã được trả lại.',log:[['04/11 12:02','Kéo đơn mới từ Lazada'],['04/11 12:02','Giữ tồn kho: H002-42-XAM −1'],['04/11 13:30','Trạng thái trên sàn: Đã hủy (người mua đổi ý)'],['04/11 13:30','Trả lại tồn kho: H002-42-XAM +1']]}),
  mko({id:'251103HG8B4C',mk:'shopee',buyer:'lo****an',ph:'*******561',area:'P. Hòa Cường, TP. Đà Nẵng',lines:[{sku:'H002-43-NAU',n:'Dép H002 · size 43 · Nâu',qty:1,price:289000}],fee:28900,pay:'Đã thanh toán online',st:'tra',at:'2026-11-03 19:25',carrier:'SPX Express',track:'SPXVN05711223344',reason:'Sàn báo: người mua yêu cầu trả hàng (sai size).',log:[['03/11 19:25','Kéo đơn mới từ Shopee'],['04/11 09:00','Trạng thái trên sàn: Đang giao'],['05/11 09:45','Trạng thái trên sàn: Trả hàng/Hoàn tiền (sai size)']]}),
  mko({id:'81234567',mk:'tiki',buyer:'Nguyễn T***',ph:'*******418',area:'P. Cầu Giấy, TP. Hà Nội',lines:[{sku:'NOICHIEN-6L',n:'Nồi chiên không dầu 6L',qty:1,price:1290000}],fee:129000,pay:'COD',st:'da_giao',at:'2026-11-02 14:10',carrier:'Đơn vị của Tiki',track:'TK3345120',log:[['02/11 14:10','Kéo đơn mới từ Tiki'],['03/11 17:02','Trạng thái trên sàn: Đã giao'],['03/11 17:02','Mất kết nối Tiki, ngừng đồng bộ']]})
];
const MK_POOL=[
  {mk:'shopee',buyer:'th****ao',ph:'*******318',area:'P. Hòa Minh, TP. Đà Nẵng',lines:[{sku:'H002-40-DEN',n:'Dép H002 · size 40 · Đen',qty:1,price:289000}],fee:28900,pay:'COD',carrier:'SPX Express'},
  {mk:'tts',buyer:'qu****ng',ph:'*******775',area:'P. Tân Định, TP. Hồ Chí Minh',lines:[{sku:'COMBO2-H002',n:'Combo 2 đôi H002',qty:1,price:499000}],vShop:20000,fee:47900,pay:'Đã thanh toán online',carrier:'J&T Express'},
  {mk:'lazada',buyer:'Vũ ***',ph:'*******006',area:'P. Hồng Bàng, TP. Hải Phòng',lines:[{sku:'KCN-50ML',n:'Kem chống nắng 50ml',qty:2,price:189000}],fee:37800,pay:'COD',carrier:'Lazada Express'}
];
let mkPoolI=0,mkF='all',mkSan='',mkQ='',mkSort='new',mkSel=null;
const isNeed=o=>o.st==='cho_xn'||o.st==='cho_lay';
const urgent=o=>!!o.dl&&o.dl<=mkDay(Date.now()+864e5);
function mkNeed(){return mkOrders.filter(isNeed).length;}
const mkPay=o=>o.sub-o.vShop-o.vSan+o.ship;
const mkChip=k=>`<span class="mk-chip" style="--tc:var(${MK[k].c})" title="${MK[k].n}">${MK[k].m}</span>`;
const mkStPill=o=>`<span class="pill ${MK_ST[o.st][1]}">${MK_ST[o.st][0]}</span>`;
function mkList(){
  const q=mkQ.trim().toLowerCase();
  const arr=mkOrders.filter(o=>{
    if(mkF==='err'){if(!o.err)return false;}else if(mkF!=='all'&&o.st!==mkF)return false;
    if(mkSan&&o.mk!==mkSan)return false;
    if(q&&!(o.id.toLowerCase().includes(q)||o.buyer.toLowerCase().includes(q)||o.lines.some(l=>l.sku.toLowerCase().includes(q)||l.n.toLowerCase().includes(q))))return false;
    return true;});
  const S={new:(a,b)=>b.ts-a.ts,old:(a,b)=>a.ts-b.ts,value:(a,b)=>mkPay(b)-mkPay(a),
    dl:(a,b)=>((isNeed(b)&&!!b.dl)-(isNeed(a)&&!!a.dl))||String(a.dl||'9').localeCompare(String(b.dl||'9'))||b.ts-a.ts};
  return arr.sort(S[mkSort]||S.new);
}
function mkRows(arr){
  if(!arr.length)return '<tr><td colspan="4"><div class="empty">Không có đơn khớp bộ lọc.</div></td></tr>';
  return arr.map(o=>{const l=o.lines[0];return `<tr class="mk-row${o.id===mkSel?' cur':''}" data-mk="sel" data-v="${esc(o.id)}" tabindex="0"><td><span class="mk-id">${mkChip(o.mk)}<span><span class="code">${esc(o.id)}</span><br><span class="note">Đặt ${mkFmt(o.ts)}</span></span></span></td><td>${esc(l.n)}${l.qty>1?` <span class="note">× ${l.qty}</span>`:''}${o.lines.length>1?` <span class="note">+${o.lines.length-1} SP</span>`:''}</td><td class="num">${money(mkPay(o))}<br><span class="note">${esc(o.pay)}</span></td><td><span class="li-tags">${mkStPill(o)}${o.err?'<span class="pill new">Lỗi đồng bộ</span>':''}${isNeed(o)&&urgent(o)?`<span class="pill doing">Hạn giao ${dlTxt(o.dl)}</span>`:''}</span><span class="note">${esc(o.carrier||'')}</span></td></tr>`;}).join('');
}
function mkDetail(o){
  const pay=mkPay(o),get=o.sub-o.vShop-o.fee,sh=MK_SHOPS.find(s=>s.mk===o.mk)||{};
  let h=`<aside class="mk-detail" aria-label="Chi tiết đơn sàn"><div class="li-r"><span class="mk-id">${mkChip(o.mk)}<b class="code">${esc(o.id)}</b></span>${mkStPill(o)}</div><div class="note">${MK[o.mk].n} · ${esc(sh.shop||'')} · đặt lúc ${mkFmt(o.ts)}</div>`;
  if(o.err)h+=`<div class="flag">⚠ ${esc(o.err)}<div class="acts" style="margin-top:8px"><button class="btn" data-mk="goto" data-v="pg:sku" type="button">Đi tới Ghép mã SKU</button></div></div>`;
  if(o.reason)h+=`<div class="flag">${esc(o.reason)}</div>`;
  if(isNeed(o)&&o.dl)h+=`<div class="flag${urgent(o)?'':' ok'}">Hạn giao hàng cho đơn vị vận chuyển: <b>${dlTxt(o.dl)}</b>${urgent(o)?' (gấp)':''}</div>`;
  h+=`<div class="tbl-wrap"><table><thead><tr><th>SKU</th><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th></tr></thead><tbody>${o.lines.map(l=>`<tr><td class="code">${esc(l.sku)}</td><td>${esc(l.n)}</td><td class="num">${l.qty}</td><td class="num">${money(l.price)}</td></tr>`).join('')}</tbody></table></div>`;
  h+=`<dl class="kv"><dt>Tiền hàng</dt><dd>${money(o.sub)}</dd>${o.vShop?`<dt>Giảm giá của shop</dt><dd>−${money(o.vShop)}</dd>`:''}${o.vSan?`<dt>Voucher sàn</dt><dd>−${money(o.vSan)} (sàn chịu)</dd>`:''}<dt>Phí ship khách trả</dt><dd>${o.ship?money(o.ship):'Miễn phí'}</dd><dt>Khách thanh toán</dt><dd><b>${money(pay)}</b> · ${esc(o.pay)}</dd><dt>Phí sàn (ước tính)</dt><dd>−${money(o.fee)}</dd><dt>Shop nhận dự kiến</dt><dd><b>${money(o.st==='huy'?0:get)}</b></dd></dl>`;
  h+=`<dl class="kv"><dt>Người mua</dt><dd>${esc(o.buyer)}</dd><dt>SĐT</dt><dd>${esc(o.ph||'')}</dd><dt>Khu vực</dt><dd>${esc(o.area)}</dd><dt>Vận chuyển</dt><dd>${esc(o.carrier||'')} (sàn chỉ định)</dd><dt>Mã vận đơn</dt><dd class="code">${esc(o.track||'Chưa có')}</dd></dl><div class="hint">Sàn che bớt thông tin người mua. Thông tin đầy đủ nằm trên phiếu giao hàng in từ sàn.</div>`;
  h+=`<div class="hist"><b>Lịch sử đồng bộ</b>${o.log.map(([t,m])=>`<span class="${/^Lỗi/.test(m)?'bad':''}"><span class="time">${esc(t)}</span> ${esc(m)}</span>`).join('')}</div>`;
  return h+`<div class="acts"><button class="btn" data-mk="resync" data-v="${esc(o.id)}" type="button">⟳ Đồng bộ lại đơn này</button></div></aside>`;
}
function renderSan(){
  const arr=mkList();
  if(!mkSel||!arr.find(o=>o.id===mkSel))mkSel=(arr[0]||{}).id||null;
  const cnt=k=>mkOrders.filter(o=>o.st===k).length;
  const F=[['all','Tất cả',mkOrders.length],['cho_xn','Chờ xác nhận',cnt('cho_xn')],['cho_lay','Chờ lấy hàng',cnt('cho_lay')],['dang_giao','Đang giao',cnt('dang_giao')],['da_giao','Đã giao',cnt('da_giao')],['huy','Đã hủy',cnt('huy')],['tra','Trả hàng/Hoàn tiền',cnt('tra')],['err','Lỗi đồng bộ',mkOrders.filter(o=>o.err).length]];
  let h=`<div class="mk-top"><div class="mk-shops">${MK_SHOPS.map(s=>`<div class="mk-shop${s.ok?'':' off'}">${mkChip(s.mk)}<div><b>${MK[s.mk].n}</b><small>${esc(s.shop)}</small>${s.ok?`<small>Đồng bộ ${mkShort(s.last)}</small>`:`<small class="c-red">Mất kết nối từ ${mkShort(s.last)}</small><button class="btn" data-mk="reconnect" data-v="${s.mk}" type="button">Kết nối lại</button>`}</div></div>`).join('')}</div><div class="mk-sync"><button class="btn primary" data-mk="sync" type="button">⟳ Đồng bộ ngay</button><span class="note">Tự đồng bộ 5 phút một lần</span></div></div>`;
  h+=`<div class="filters"><div class="fchips">${F.map(([k,n,c])=>`<button class="fchip${mkF===k?' on':''}" data-mk="f" data-v="${k}" type="button">${n} (${c})</button>`).join('')}</div><div class="mk-frow"><input id="mk-q" placeholder="Tìm mã đơn, SKU, tên sản phẩm, người mua…" value="${esc(mkQ)}" autocomplete="off" aria-label="Tìm đơn sàn"><select id="mk-san" aria-label="Lọc theo sàn"><option value="">Tất cả sàn</option>${Object.entries(MK).map(([k,v])=>`<option value="${k}"${mkSan===k?' selected':''}>${v.n}</option>`).join('')}</select><select id="mk-sort" aria-label="Sắp xếp">${[['new','Mới nhất trước'],['old','Cũ nhất trước'],['dl','Hạn giao gần nhất'],['value','Giá trị cao nhất']].map(([k,n])=>`<option value="${k}"${mkSort===k?' selected':''}>Sắp xếp: ${n}</option>`).join('')}</select></div></div>`;
  const o=mkOrders.find(x=>x.id===mkSel);
  h+=`<div class="mk-grid"><div class="tbl-wrap mk-tbl"><table><thead><tr><th>Mã đơn sàn</th><th>Sản phẩm</th><th>Khách trả</th><th>Trạng thái trên sàn</th></tr></thead><tbody id="mk-rows">${mkRows(arr)}</tbody></table></div>${o?mkDetail(o):''}</div>`;
  $('#main').innerHTML=h;renderNav();
}
function mkNewId(k){const r=n=>Array.from({length:n},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');const d=()=>String(Math.floor(Math.random()*1e5)).padStart(5,'0');
  return k==='shopee'?'251105'+r(6):k==='lazada'?'10938475'+d():'5781223'+d();}
function mkSync(){
  const t=Date.now(),hm=now();let added=0,changed=0,newId='';
  for(const s of MK_SHOPS)if(s.ok)s.last=t;
  const src=MK_POOL[mkPoolI++%MK_POOL.length];
  if(MK_SHOPS.some(s=>s.mk===src.mk&&s.ok)){
    newId=mkNewId(src.mk);
    mkOrders.unshift(mko(Object.assign({},src,{id:newId,st:'cho_xn',dl:mkDay(t+2*864e5),log:[[hm,'Kéo đơn mới từ '+MK[src.mk].n],[hm,'Giữ tồn kho: '+src.lines.map(l=>l.sku+' −'+l.qty).join(', ')]]})));
    added=1;bumped.san=1;}
  const live=o=>MK_SHOPS.some(s=>s.mk===o.mk&&s.ok);
  const c=mkOrders.find(o=>o.st==='cho_lay'&&!o.err&&live(o));
  if(c){c.st='dang_giao';c.log.push([hm,'Trạng thái trên sàn: Đang giao']);changed++;}
  else{const c2=mkOrders.find(o=>o.st==='cho_xn'&&o.id!==newId&&live(o));
    if(c2){c2.st='cho_lay';c2.track=(c2.mk==='shopee'?'SPXVN0':c2.mk==='lazada'?'LEX00':'85230')+Math.floor(1e9+Math.random()*9e9);c2.log.push([hm,'Trạng thái trên sàn: Chờ lấy hàng, đã có mã vận đơn']);changed++;}}
  const off=MK_SHOPS.filter(s=>!s.ok).map(s=>MK[s.mk].n);
  toast(`Đã đồng bộ: ${added} đơn mới, ${changed} đơn đổi trạng thái.`+(off.length?` ${off.join(', ')} mất kết nối nên chưa kéo được đơn.`:''));
  render();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-mk]');if(!b)return;const a=b.dataset.mk,v=b.dataset.v;
  if(a==='sel'){mkSel=v;return render();}
  if(a==='f'){mkF=v;return render();}
  if(a==='sync')return mkSync();
  if(a==='reconnect'){const s=MK_SHOPS.find(x=>x.mk===v);s.ok=true;s.last=Date.now();toast(`Đã kết nối lại ${MK[v].n}. Đơn trong thời gian mất kết nối sẽ được kéo bù.`);return render();}
  if(a==='resync'){const o=mkOrders.find(x=>x.id===v);if(o)o.log.push([now(),'Đồng bộ lại thủ công: không có thay đổi']);toast(`Đã đồng bộ lại đơn ${v}: không có thay đổi.`);return render();}
  if(a==='goto')return goNav(v);
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('mk-row'))e.target.click();});
document.addEventListener('input',e=>{if(e.target.id==='mk-q'){mkQ=e.target.value;const t=$('#mk-rows');if(t)t.innerHTML=mkRows(mkList());}});
document.addEventListener('change',e=>{const el=e.target;if(el.id==='mk-san'){mkSan=el.value;render();}else if(el.id==='mk-sort'){mkSort=el.value;render();}});
