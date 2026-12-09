/* ---- Vận hành › Đơn hàng: Gói thường và Gói cao ----
   Cả hai gói: Đơn hàng (bảng danh sách, in bill, đếm số lần in). Gói thường xuất đi ngay tại đây.
   Gói cao thêm: Xử lí hàng xuất (in bill, quay video, dán bill, xuất) + Xử lí đơn hàng giao (CSKH) + Xử lí hàng hoàn (khui, quay video, khiếu nại). */
let plan='cao';
const VH_MENU={
  thuong:[['vh-don','Đơn hàng']],
  cao:[['vh-don','Đơn hàng'],['vh-xuat','Xử lí hàng xuất'],['vh-giao','Xử lí đơn hàng giao'],['vh-hoan','Xử lí hàng hoàn'],['vh-video','Quản lí video đóng gói']]
};
const VH_ST={xuat:['Ở kho','doing'],dang_giao:['Đang giao',''],that_bai:['Giao thất bại','new'],giao_lai:['Chờ giao lại','doing'],da_giao:['Giao thành công','ok'],giao_1p:['Giao 1 phần','ok'],dang_hoan:['Đang hoàn về','doing'],ve_kho:['Chờ khui','new'],kn:['Đang khiếu nại','doing'],xong:['Đã xong','ok']};
const VH_WHY=['Khách không nghe máy','Sai số điện thoại','Sai địa chỉ','Khách hẹn giao lại','Khách chỉ lấy 1 phần','Khách từ chối nhận'];
const VH_COND=[['ok','Nguyên vẹn'],['hu','Hư hỏng'],['thieu','Thiếu hàng'],['trao','Bị tráo hàng']];
/* Tin mẫu cho khách và câu trả lời giả lập, theo lý do thất bại */
const VH_ASK={
  'Khách không nghe máy':['Chào {ten}, shipper {hang} đã gọi giao đơn {don} nhưng chưa gặp được mình. Mình nhận hàng lúc nào tiện ạ?','Mai mình ở nhà cả ngày, shipper gọi trước giúp mình nhé.'],
  'Sai số điện thoại':['Chào {ten}, shipper {hang} không gọi được số của mình. Mình gửi lại số điện thoại đúng giúp shop nhé.','Mình ghi nhầm, số đúng là 0900 000 188 nha shop.'],
  'Sai địa chỉ':['Chào {ten}, shipper {hang} chưa tìm thấy địa chỉ của đơn {don}. Mình gửi lại địa chỉ đầy đủ giúp shop nhé.','Địa chỉ đúng: 27 Lê Đình Dương, P. Phước Ninh, Quận Hải Châu, TP. Đà Nẵng'],
  'Khách hẹn giao lại':['Chào {ten}, shop báo shipper {hang} giao lại đơn {don}. Ngày mai mình nhận được không ạ?','Ngày mai được shop ơi, giao buổi chiều giúp mình.'],
  'Khách chỉ lấy 1 phần':['Chào {ten}, đơn {don} có nhiều sản phẩm. Mình muốn nhận món nào để shop báo shipper {hang} ạ?','Mình chỉ lấy món đầu tiên thôi nha.'],
  'Khách từ chối nhận':['Chào {ten}, shipper {hang} báo mình chưa nhận đơn {don}. Hàng có vấn đề gì để shop hỗ trợ ạ?','Mình mua chỗ khác rồi, không lấy nữa shop nhé.']
};
const VH_SHIPTPL=['Anh giao lại đơn {ma} giúp shop, khách đã xác nhận nhận hàng.','Anh gọi khách trước khi giao giúp shop nhé.','Anh cho khách xem hàng giúp shop.'];
const vhD=(d,hm)=>{const x=new Date(),p=hm.split(':');x.setDate(x.getDate()-d);x.setHours(+p[0],+p[1],0,0);return x.getTime();};
const vhM=m=>Date.now()-m*6e4;
const D1=(s,c,q)=>({n:`Dép H002 · size ${s} · ${c}`,q:q||1,p:289000});
const SP=(id,q,size,color)=>{const l=mkLine(id,q||1,size,color);return {n:lineName(l),q:l.qty,p:l.price};};
const D2=v=>({n:`Combo 2 đôi H002 (${v})`,q:1,p:499000});
let vhVids=[],vhVidSeq=1;
function vhAddVid(s,kind,ts,dur,by){const v={id:'V'+(vhVidSeq++),code:s.code,ref:s.ref,kind,ts,dur,by};vhVids.unshift(v);if(kind==='dong')s.vid=v;else s.vid2=v;return v;}
function vhS(o){return Object.assign({name:'',phone:'',addr:'',lines:[],cod:0,note:'',w:450,fails:0,why:'',wait:'',printed:0,prints:0,vid:null,vid2:null,chk:[],log:[]},o);}
const K0='Quốc Huy (Kho)';
let vhShips=[
  vhS({code:'GHNK7X2M4QA',ref:'DH0998',ch:'fb',car:'GHN',name:'Lê Thu Hương',phone:'0900 000 101',addr:'45 Nguyễn Trãi, P. Bến Thành, Quận 1, TP. Hồ Chí Minh',lines:[D1(38,'Nâu')],cod:314000,st:'xuat',log:[[vhM(14),'Đơn được đẩy sang GHN, vận đơn xuất hiện']]}),
  vhS({code:'S2093381745',ref:'DH0997',ch:'lp',car:'GHTK',name:'Phan Văn Đạt',phone:'0900 000 102',addr:'18 Giang Văn Minh, P. Kim Mã, Quận Ba Đình, TP. Hà Nội',lines:[D2('size 40 + 42')],cod:524000,w:900,st:'xuat',log:[[vhM(32),'Đơn được đẩy sang GHTK, vận đơn xuất hiện']]}),
  vhS({code:'JT5520918836',ref:'DH0996',ch:'web',car:'J&T Express',name:'Cao Bích Thủy',phone:'0900 000 103',addr:'9 Trần Phú, P. Thạch Thang, Quận Hải Châu, TP. Đà Nẵng',lines:[D1(38,'Đen'),SP('p7',1,'','Đen')],w:850,note:'Gọi trước khi giao',st:'xuat',log:[[vhM(47),'Đơn được đẩy sang J&T Express, vận đơn xuất hiện']]}),
  vhS({code:'GHNP3T8V6RC',ref:'DH0994',ch:'zl',car:'GHN',name:'Đỗ Thị Hạnh',phone:'0900 000 104',addr:'31 Nguyễn An Ninh, P. Bến Thành, Quận 1, TP. Hồ Chí Minh',lines:[SP('p1')],cod:1315000,w:5200,printed:vhM(52),st:'xuat',log:[[vhM(80),'Đơn được đẩy sang GHN, vận đơn xuất hiện'],[vhM(52),'Đã in bill']]}),
  vhS({code:'VTP4471902653',ref:'DH0993',ch:'tt',car:'Viettel Post',name:'Mạc Anh Thư',phone:'0900 000 105',addr:'64 Hùng Vương, P. Phú Nhuận, TP. Huế, Tỉnh Thừa Thiên Huế',lines:[SP('p6',2,'M','Trắng')],cod:343000,w:440,printed:vhM(96),st:'xuat',log:[[vhM(130),'Đơn được đẩy sang Viettel Post, vận đơn xuất hiện'],[vhM(96),'Đã in bill'],[vhM(70),'Đã quay video đóng gói và dán bill']]}),
  vhS({code:'S2093380012',ref:'DH0992',ch:'web',car:'GHTK',name:'Trịnh Công Lý',phone:'0900 000 106',addr:'5 Xuân Thủy, P. Dịch Vọng, Quận Cầu Giấy, TP. Hà Nội',lines:[D1(42,'Đen',2)],cod:608000,w:900,printed:vhM(98),st:'xuat',log:[[vhM(140),'Đơn được đẩy sang GHTK, vận đơn xuất hiện'],[vhM(98),'Đã in bill'],[vhM(64),'Đã quay video đóng gói và dán bill']]}),

  vhS({code:'GHNQ4J7F2XB',ref:'DH0995',ch:'fb',car:'GHN',name:'Từ Ngọc Hân',phone:'0900 000 107',addr:'31 Nguyễn An Ninh, P. Bến Thành, Quận 1, TP. Hồ Chí Minh',lines:[SP('p6',1,'M','Trắng'),SP('p8')],cod:373000,w:340,st:'xuat',log:[[vhM(60),'Đơn được đẩy sang GHN, vận đơn xuất hiện']]}),
  vhS({code:'S2093379541',ref:'DH0991',ch:'lp',car:'GHTK',name:'Khúc Văn Thành',phone:'0900 000 108',addr:'12 Hàng Bạc, P. Hàng Bạc, Quận Hoàn Kiếm, TP. Hà Nội',lines:[SP('p1')],cod:1315000,w:5200,st:'xuat',log:[[vhM(150),'Đơn được đẩy sang GHTK, vận đơn xuất hiện']]}),
  vhS({code:'VTP4471901277',ref:'DH0990',ch:'web',car:'Viettel Post',name:'Ngụy Thanh Bình',phone:'0900 000 109',addr:'9 Trần Phú, P. Thạch Thang, Quận Hải Châu, TP. Đà Nẵng',lines:[SP('p9',2)],cod:375000,w:840,st:'xuat',log:[[vhM(165),'Đơn được đẩy sang Viettel Post, vận đơn xuất hiện']]}),
  vhS({code:'JT5520917402',ref:'DH0989',ch:'zl',car:'J&T Express',name:'Lục Bảo Châu',phone:'0900 000 121',addr:'73 Pasteur, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',lines:[SP('p8',2)],cod:403000,w:240,st:'xuat',log:[[vhM(180),'Đơn được đẩy sang J&T Express, vận đơn xuất hiện']]}),
  vhS({code:'S2093344120',ref:'DH0970',ch:'fb',car:'GHTK',name:'Lương Đức Anh',phone:'0900 000 110',addr:'12 Hàng Bạc, P. Hàng Bạc, Quận Hoàn Kiếm, TP. Hà Nội',lines:[D1(43,'Nâu')],cod:314000,st:'that_bai',fails:3,why:'Khách từ chối nhận',sh:['Vũ Đình Nam','0900 000 301'],log:[[vhD(5,'16:20'),'Đã xuất cho GHTK'],[vhD(3,'10:05'),'Giao thất bại lần 1: khách không nghe máy'],[vhD(2,'15:40'),'Giao thất bại lần 2: khách hẹn giao lại'],[vhD(1,'17:10'),'Giao thất bại lần 3: khách từ chối nhận']]}),
  vhS({code:'S2093351877',ref:'DH0979',ch:'lp',car:'GHTK',name:'Bùi Thị Lựu',phone:'0900 000 111',addr:'88 Lạch Tray, P. Lạch Tray, Quận Ngô Quyền, TP. Hải Phòng',lines:[SP('p2')],cod:475000,w:1500,st:'that_bai',fails:2,why:'Sai số điện thoại',sh:['Phạm Quang Hà','0900 000 302'],log:[[vhD(4,'16:30'),'Đã xuất cho GHTK'],[vhD(2,'09:15'),'Giao thất bại lần 1: không liên lạc được'],[vhD(1,'11:25'),'Giao thất bại lần 2: sai số điện thoại']]}),
  vhS({code:'JT5520877301',ref:'DH0976',ch:'web',car:'J&T Express',name:'Huỳnh Gia Bảo',phone:'0900 000 112',addr:'20 Nguyễn Văn Linh, P. Tân Phong, Quận 7, TP. Hồ Chí Minh',lines:[D2('size 41 + 41')],cod:529000,w:900,st:'that_bai',fails:2,why:'Khách hẹn giao lại',sh:['Lý Hoàng Phi','0900 000 303'],log:[[vhD(4,'17:00'),'Đã xuất cho J&T Express'],[vhD(2,'14:00'),'Giao thất bại lần 1: khách không nghe máy'],[vhD(2,'15:10'),'Khách chịu nhận, yêu cầu J&T Express: giao lại ngày mai','req','Minh Anh (CSKH)'],[vhD(1,'15:30'),'Giao thất bại lần 2: shipper báo khách hẹn giao lại']]}),
  vhS({code:'GHNB5W9Y2TD',ref:'DH0981',ch:'fb',car:'GHN',name:'Võ Minh Khang',phone:'0900 000 113',addr:'73 Pasteur, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',lines:[SP('p6',1,'L','Đen')],cod:184000,w:220,st:'that_bai',fails:1,why:'Khách không nghe máy',sh:['Trần Văn Tài','0900 000 304'],log:[[vhD(2,'16:45'),'Đã xuất cho GHN'],[vhD(1,'18:20'),'Giao thất bại lần 1: khách không nghe máy']]}),
  vhS({code:'VTP4471877040',ref:'DH0974',ch:'tt',car:'Viettel Post',name:'Đinh Hồng Phúc',phone:'0900 000 114',addr:'72 Lê Đình Dương, P. Thạch Thang, Quận Hải Châu, TP. Đà Nẵng',lines:[D1(42,'Đen')],cod:314000,st:'that_bai',fails:1,why:'Sai địa chỉ',sh:['Ngô Tấn Lộc','0900 000 305'],log:[[vhD(4,'16:50'),'Đã xuất cho Viettel Post'],[vhD(1,'10:40'),'Giao thất bại lần 1: không tìm thấy số nhà']]}),
  vhS({code:'GHNC8R1Z7UE',ref:'DH0972',ch:'zl',car:'GHN',name:'Tạ Quỳnh Như',phone:'0900 000 115',addr:'15 Lê Thánh Tôn, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',lines:[D1(39,'Nâu'),SP('p7',1,'','Kem')],cod:559000,w:850,st:'that_bai',fails:1,why:'Khách chỉ lấy 1 phần',sh:['Trần Văn Tài','0900 000 304'],log:[[vhD(2,'16:45'),'Đã xuất cho GHN'],[vhD(1,'19:05'),'Giao thất bại lần 1: khách chỉ muốn lấy 1 món']]}),
  vhS({code:'S2093349658',ref:'DH0977',ch:'lp',car:'GHTK',name:'Kiều Văn Sang',phone:'0900 000 116',addr:'40 Trần Văn Khéo, P. An Hòa, Quận Ninh Kiều, TP. Cần Thơ',lines:[D1(44,'Đen')],cod:314000,st:'giao_lai',fails:1,why:'Khách hẹn giao lại',again:'hôm nay',sh:['Dương Nhật Trường','0900 000 306'],log:[[vhD(3,'16:10'),'Đã xuất cho GHTK'],[vhD(1,'13:30'),'Giao thất bại lần 1: khách hẹn giao lại'],[vhD(1,'14:05'),'Yêu cầu GHTK: giao lại hôm nay','req','Minh Anh (CSKH)']]}),
  vhS({code:'GHNF2L6N9WG',ref:'DH0983',ch:'zl',car:'GHN',name:'Nghiêm Thu Hà',phone:'0900 000 117',addr:'26 Thảo Điền, P. Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh',lines:[SP('p3')],cod:415000,w:1800,st:'dang_giao',sh:['Trần Văn Tài','0900 000 304'],log:[[vhD(1,'16:30'),'Đã xuất cho GHN'],[vhD(0,'00:40'),'Hàng tới bưu cục giao']]}),
  vhS({code:'JT5520890154',ref:'DH0984',ch:'web',car:'J&T Express',name:'Tôn Nữ Diệu Linh',phone:'0900 000 118',addr:'11 Nguyễn Tri Phương, P. Phú Hội, TP. Huế, Tỉnh Thừa Thiên Huế',lines:[D1(38,'Nâu',2)],w:900,st:'dang_giao',sh:['Hồ Viết Trung','0900 000 307'],log:[[vhD(1,'16:40'),'Đã xuất cho J&T Express'],[vhD(0,'00:55'),'Hàng đang trung chuyển']]}),
  vhS({code:'S2093338804',ref:'DH0968',ch:'fb',car:'GHTK',name:'Châu Ngọc Diễm',phone:'0900 000 119',addr:'7 Quán Thánh, P. Quán Thánh, Quận Ba Đình, TP. Hà Nội',lines:[SP('p9')],cod:200000,w:420,st:'da_giao',sh:['Vũ Đình Nam','0900 000 301'],log:[[vhD(4,'16:20'),'Đã xuất cho GHTK'],[vhD(1,'09:50'),'Giao thành công, đã thu 200.000đ']]}),
  vhS({code:'GHNA4H7S3XJ',ref:'DH0965',ch:'lp',car:'GHN',name:'Quách Tuấn Kiệt',phone:'0900 000 120',addr:'102 Tân Mỹ, P. Tân Phú, Quận 7, TP. Hồ Chí Minh',lines:[D2('size 42 + 43')],cod:524000,w:900,st:'da_giao',sh:['Lý Hoàng Phi','0900 000 303'],log:[[vhD(3,'16:30'),'Đã xuất cho GHN'],[vhD(2,'10:15'),'Giao thành công, đã thu 524.000đ']]}),

  vhS({code:'GHNT9D5K1ZL',ref:'DH0958',ch:'tt',car:'GHN',name:'Lâm Chí Vỹ',phone:'0900 000 130',addr:'3 Đề Thám, P. Phạm Ngũ Lão, Quận 1, TP. Hồ Chí Minh',lines:[SP('p8')],cod:214000,w:120,st:'dang_hoan',fails:3,why:'Khách không nghe máy',log:[[vhD(7,'16:30'),'Đã xuất cho GHN'],[vhD(4,'10:20'),'Khách chịu nhận, yêu cầu GHN: giao lại ngày mai','req','Minh Anh (CSKH)'],[vhD(3,'18:00'),'Giao thất bại lần 3: khách không nghe máy'],[vhD(2,'09:00'),'GHN tự chuyển hoàn']]}),
  vhS({code:'S2093310077',ref:'DH0955',ch:'fb',car:'GHTK',name:'Doãn Khánh Ly',phone:'0900 000 131',addr:'19 Nhân Hòa, P. Nhân Chính, Quận Thanh Xuân, TP. Hà Nội',lines:[D1(38,'Đen'),SP('p2')],cod:764000,w:1950,st:'ve_kho',fails:2,why:'Khách từ chối nhận',log:[[vhD(9,'16:20'),'Đã xuất cho GHTK'],[vhD(5,'15:10'),'Giao thất bại lần 2: khách từ chối nhận'],[vhD(5,'16:00'),'Đồng ý chuyển hoàn','req','Minh Anh (CSKH)'],[vhD(0,'00:30'),'Hàng hoàn đã về kho']]}),
  vhS({code:'JT5520833929',ref:'DH0953',ch:'web',car:'J&T Express',name:'Thái Bảo Trân',phone:'0900 000 132',addr:'50 Cầu Đất, P. Cầu Đất, Quận Ngô Quyền, TP. Hải Phòng',lines:[D2('size 39 + 40, Đen')],cod:529000,w:900,st:'ve_kho',fails:3,why:'Khách không nghe máy',log:[[vhD(10,'16:40'),'Đã xuất cho J&T Express'],[vhD(5,'17:20'),'Giao thất bại lần 3, J&T Express chuyển hoàn'],[vhD(0,'00:35'),'Hàng hoàn đã về kho']]}),
  vhS({code:'VTP4471820466',ref:'DH0949',ch:'zl',car:'Viettel Post',name:'Mai Xuân Trường',phone:'0900 000 133',addr:'33 Chính Hữu, P. An Hải Bắc, Quận Sơn Trà, TP. Đà Nẵng',lines:[D1(42,'Xám')],cod:314000,st:'kn',fails:2,why:'Khách từ chối nhận',chk:['hu'],claim:{to:'Viettel Post',amt:289000,err:'Dép H002 · size 42 · Xám: hư hỏng',note:'Hộp móp, quai dép bị đứt',ts:vhD(2,'10:20')},log:[[vhD(11,'16:30'),'Đã xuất cho Viettel Post'],[vhD(6,'14:00'),'Khách từ chối nhận, Viettel Post chuyển hoàn'],[vhD(2,'10:05'),'Đã quay video khui hàng'],[vhD(2,'10:20'),'Lên khiếu nại gửi Viettel Post, yêu cầu đền 289.000đ','req','Quốc Huy (Kho)']]}),
  vhS({code:'GHNM6P8C4YN',ref:'DH0946',ch:'lp',car:'GHN',name:'Ông Hữu Phước',phone:'0900 000 134',addr:'8 Phú Mỹ Hưng, P. Phú Mỹ, Quận 7, TP. Hồ Chí Minh',lines:[D1(43,'Đen')],cod:314000,st:'xong',fails:3,why:'Khách không nghe máy',chk:['ok'],kq:'Đã nhập lại kho 1 món',log:[[vhD(12,'16:30'),'Đã xuất cho GHN'],[vhD(7,'18:00'),'Giao thất bại lần 3, GHN chuyển hoàn'],[vhD(3,'09:40'),'Đã quay video khui hàng'],[vhD(3,'09:42'),'Hàng nguyên vẹn, đã nhập lại kho 1 món']]}),
  vhS({code:'GHNR4K7D2XE',ref:'DH0944',ch:'fb',car:'GHN',name:'Tạ Quang Vinh',phone:'0900 000 135',addr:'27 Lê Lợi, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',lines:[D1(40,'Đen',3),SP('p9',1)],cod:1067000,st:'kn',fails:2,why:'Khách từ chối nhận',chk:['hu','ok'],claim:{to:'GHN',amt:289000,err:'Dép H002 · size 40 · Đen: hư hỏng',note:'1 đôi bị ướt, 2 đôi còn bán được',ts:vhD(1,'15:20')},log:[[vhD(9,'16:30'),'Đã xuất cho GHN'],[vhD(5,'11:10'),'Giao thất bại lần 2: khách từ chối nhận'],[vhD(1,'15:05'),'Đã quay video khui hàng'],[vhD(1,'15:20'),'Lên khiếu nại gửi GHN, yêu cầu đền 289.000đ','req',K0]]})
];
{const g=r=>vhShips.find(s=>s.ref===r),K='Quốc Huy (Kho)';
 for(const r of ['DH0976','DH0977','DH0958'])Object.assign(g(r),{kqx:'giao',lyd:r==='DH0977'?'Khách hẹn giao lại':'Shipper fake fail, không gọi khách'});g('DH0955').kqx='hoan';
 for(const r of ['DH0968','DH0965']){const s=g(r),t=s.log[s.log.length-1][0];if(r==='DH0965')s.log[0][0]-=864e5;Object.assign(s,{kqx:'giao',lyd:'Shipper fake fail, không gọi khách',fails:1,why:'Khách không nghe máy'});s.log.splice(-1,0,[t-72e6,'Giao thất bại lần 1: khách không nghe máy'],...(r==='DH0968'?[[t-714e5,'Khiếu nại GHTK: shipper không gọi khách','req']]:[]),[t-708e5,'Khách chịu nhận, yêu cầu giao tiếp. Lí do: Shipper fake fail, không gọi khách','req']);}
 g('DH0946').kqx='hoan';g('DH0968').kn='cho';
 {const s=g('DH0953'),k=s.log[1][0];Object.assign(s,{kqx:'giao',lyd:'Shipper fake fail, không gọi khách',kn:'bad',clm:k+36e5});s.log.splice(1,0,[k-864e5,'Khách chịu nhận, yêu cầu giao tiếp. Lí do: Shipper fake fail, không gọi khách','req']);s.log.splice(3,0,[k+36e5,'Khiếu nại J&T Express: khách chịu nhận nhưng đơn bị hoàn','req'],[k+72e5,'Kết quả khiếu nại J&T Express: Thất bại','req']);}
 for(const r of ['DH0976','DH0977','DH0958','DH0968','DH0965','DH0953'])g(r).gtn=1;
 for(const r of ['DH0976','DH0968'])g(r).xl='Đức Anh (CSKH)';for(const r of ['DH0977','DH0958','DH0965','DH0946','DH0955','DH0953'])g(r).xl='Ngọc Mai (CSKH)';
 for(const s of vhShips)for(const x of s.log){if(/CSKH/.test(x[3]||''))x[3]=s.xl=s.xl||'Ngọc Mai (CSKH)';else if(s.xl&&x[2]==='req'&&!x[3])x[3]=s.xl;}
 vhAddVid(g('DH0946'),'dong',vhD(12,'15:10'),41,K);vhAddVid(g('DH0949'),'dong',vhD(11,'14:52'),38,K);vhAddVid(g('DH0953'),'dong',vhD(10,'15:30'),55,K);vhAddVid(g('DH0955'),'dong',vhD(9,'15:05'),47,K);
 vhAddVid(g('DH0946'),'khui',vhD(3,'09:40'),62,K);vhAddVid(g('DH0949'),'khui',vhD(2,'10:05'),74,K);vhAddVid(g('DH0944'),'khui',vhD(1,'15:05'),83,K);vhAddVid(g('DH0993'),'dong',vhM(70),44,K);vhAddVid(g('DH0992'),'dong',vhM(64),52,K);}
for(const s of vhShips)if(!s.printed&&s.st!=='xuat')s.printed=s.log[0][0];
vhShips.forEach((s,i)=>{if(s.st!=='xuat'&&!s.vid)vhAddVid(s,'dong',s.log[0][0]-(50+i)*6e4,36+i*7%29,'Quốc Huy (Kho)');});

const VH_DEF={'vh-don':'all','vh-xuat':'all','vh-giao':'all','vh-hoan':'khui','vh-video':'all'};
const vhs={v:'',f:Object.assign({},VH_DEF),q:'',car:'',why:'',sel:{},pick:new Set(),src:'',sku:'',st:'',time:0,page:1,size:20,to:'khach',txt:'',kx:''};
let vhRec=null,vhTick=null;
const vhGet=c=>vhShips.find(s=>s.code===c);
const vhSan=s=>!!MK[s.ch];
const vhChN=s=>dhSrc(s.ch);
const vhNum=x=>String(x==null?'':x).replace(/\D/g,'');
const vhDur=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const vhLast=s=>s.log.length?s.log[s.log.length-1][0]:0;
const vhStep=s=>!s.printed?0:!s.vid?1:3;
const dhNt=l=>[l.cond&&l.cond!==DH_TT[0]?'Hàng '+l.cond.toLowerCase():'',l.note].filter(Boolean).join(' · ');
const vhGoods=s=>s.lines.map(l=>esc(l.n)+' × '+l.q+(l.nt?` (${esc(l.nt)})`:'')).join('<br>');
const vhPre=s=>!s.cod&&(s.pre==null||s.pre>0); /* COD 0 vì khách đã trả trước, không phải vì shop tự sửa COD về 0 */
const vhVal=(s,f)=>s.lines.reduce((t,l,i)=>t+l.p*(f?f(l,i):l.q),0);
/* s.xl: nhân viên xử lí đơn giao thất bại, không nhất thiết là sales tạo đơn (s.by). Ai xử lí trước thì tự ghi tên, đổi được trong khung xử lí. */
function vhLog(s,t,k){if(view==='vh-giao'&&k&&k!=='rep'&&!s.xl)s.xl=ME;s.log.push([Date.now(),t,k||'',k?ME:'']);}
/* Vận đơn xuất hiện: lấy từ đơn đã đẩy sang hãng (5 kênh) và đơn sàn đã có mã vận đơn */
function vhSync(){
  const first=!vhSync.done;vhSync.done=true;
  for(const o of orders){if(!o.ts)o.ts=Date.now();if(!o.code)continue;let s=vhShips.find(x=>x.ref===o.id);
    if(!s){s=vhS({code:o.code,ref:o.id,ch:o.ch,by:o.by,ts:o.ts,tot:o.tot,ship:o.ship,disc:o.disc,coupon:o.coupon,car:o.carrier,via:o.via,name:o.name,phone:o.phone,addr:o.addr||'',adr:o.adr,lines:(o.lines||[]).map(l=>({n:lineName(l),q:l.qty,p:l.price,cond:l.cond,note:l.note,nt:dhNt(l)})),x:o.x,wh:o.wh,pre:o.x?o.pre:null,cod:o.cod,w:o.w||450,note:o.note||'',st:'xuat',log:[[Date.now(),`Đơn được đẩy sang ${o.carrier}${viaT(o)}, vận đơn xuất hiện`]]});vhShips.unshift(s);}
    while((s.seen||0)<(o.prints||0)){s.seen=(s.seen||0)+1;vhMark(s);}}
  const R={xuat:0,dang_giao:1,that_bai:1,giao_lai:1};
  for(const o of mkOrders){const want={cho_lay:'xuat',dang_giao:'dang_giao',da_giao:'da_giao',tra:'ve_kho'}[o.st];if(!o.track||!want)continue;
    let s=vhShips.find(x=>x.ref===o.id);
    if(!s){const fail=o.id==='1093847562013',h=n=>o.ts+n*36e5;
      s=vhS({code:o.track,ref:o.id,ch:o.mk,ts:o.ts,tot:mkPay(o),by:'Tự đồng bộ',car:o.carrier,name:o.buyer,phone:o.ph||'',addr:o.area,lines:o.lines.map(l=>({n:l.n,q:l.qty,p:l.price})),cod:o.pay==='COD'?mkPay(o):0,st:fail?'that_bai':want,log:[[first?h(.5):Date.now(),`${MK[o.mk].n} cấp mã vận đơn ${o.carrier}, vận đơn xuất hiện`]]});
      if(want!=='xuat'){s.printed=h(1);if(first)vhAddVid(s,'dong',h(1.5),43,'Quốc Huy (Kho)');s.log.push([h(2),'Đã xuất cho '+o.carrier]);}
      if(fail){s.fails=1;s.why='Khách không nghe máy';s.log.push([h(14),'Giao thất bại lần 1: khách không nghe máy']);}
      if(want==='da_giao')s.log.push([h(18),'Giao thành công']);
      if(want==='ve_kho'){s.why='Khách trả hàng: sai size';s.log.push([h(38),'Hàng trả đã về kho']);}
      vhShips.push(s);
    }else if(!(vhRec&&vhRec.code===s.code)&&(R[s.st]==null?2:R[s.st])<(R[want]==null?2:R[want])){s.st=want;vhLog(s,`${MK[o.mk].n} cập nhật: ${MK_ST[o.st][0]}`);}
  }
  for(const s of vhShips){if(s.printed&&!s.prints)s.prints=1;if(!s.ts)s.ts=s.log[0][0]-(s.st==='xuat'?6e4:108e5);if(s.tot==null)s.tot=s.cod||vhVal(s)+25000;if(s.ship==null)s.ship=Math.max(0,s.tot-vhVal(s));if(!s.by)s.by=DH_NV[s.ch]||ME;}
}
function vhMark(s){s.prints++;s.printed=s.printed||Date.now();vhLog(s,'In bill lần '+s.prints,'in');}
function vhSanSt(s,st,t){const o=vhSan(s)&&mkOrders.find(x=>x.id===s.ref);if(o&&o.st!==st){o.st=st;o.log.push([now(),t]);}}
function vhNeed(k){
  if((k==='vh-don'&&plan==='thuong')||k==='vh-xuat')return vhShips.filter(s=>s.st==='xuat').length;
  if(k==='vh-giao')return vhShips.filter(s=>vhTbIn(s,'all')).length;
  if(k==='vh-hoan')return vhShips.filter(s=>s.st==='ve_kho').length;
  return 0;
}
function vhPill(s){
  if(s.st==='xuat'){const k=vhStep(s);if(plan==='thuong')return s.printed?'<span class="pill ok">Đã in bill</span>':'<span class="pill new">Chưa in bill</span>';
    return k===0?'<span class="pill new">Chờ in bill</span>':k===1?'<span class="pill doing">Chờ quay video</span>':'<span class="pill ok">Chờ xuất</span>';}
  if(plan==='thuong'&&['ve_kho','kn','xong'].includes(s.st))return '<span class="pill">Đã hoàn về kho</span>';
  const p=VH_ST[s.st];return `<span class="pill ${p[1]}">${p[0]}${s.st==='that_bai'?' lần '+s.fails:''}</span>`;
}
function vhFind(s){const q=vhs.q.trim().toLowerCase(),d=vhNum(q);return (!vhs.car||s.car===vhs.car)&&(!q||s.code.toLowerCase().includes(q)||s.ref.toLowerCase().includes(q)||s.name.toLowerCase().includes(q)||(d.length>2&&vhNum(s.phone).includes(d)));}
const vhChips=F=>`<div class="fchips">${F.map(([k,n,c])=>`<button class="fchip${vhs.f[view]===k?' on':''}" data-vh="f" data-v="${k}" type="button" aria-pressed="${vhs.f[view]===k}">${n} (${c})</button>`).join('')}</div>`;
const vhCarSel=list=>`<select id="vh-car" aria-label="Lọc theo đơn vị vận chuyển"><option value="">Mọi đơn vị vận chuyển</option>${[...new Set(list.map(s=>s.car))].sort().map(c=>`<option${vhs.car===c?' selected':''}>${esc(c)}</option>`).join('')}</select>`;
const vhHist=s=>`<b>Lịch sử vận đơn</b>${s.log.map(([t,m,k,by])=>`<span class="${k==='msg'?'h-msg':k==='rep'?'ok':k==='req'?'h-req':/thất bại|từ chối nhận/.test(m)?'bad':''}"><span class="time">${mkFmt(t)}</span> ${esc(m)}${by?` · <i>${esc(by)}</i>`:''}</span>`).reverse().join('')}`;
/* Vẽ lại trang nhưng giữ chỗ đang cuộn và con trỏ bàn phím */
function vhDraw(h){
  const m=$('#main'),ae=document.activeElement,inM=ae&&m.contains(ae),keep=[...m.querySelectorAll('[data-keep]')].map(e=>[e.dataset.keep,e.scrollTop,e.scrollLeft]);
  const id=inM&&ae.id,ss=id&&ae.type==='text'?ae.selectionStart:null,key=inM&&!id&&ae.dataset.vh?[ae.dataset.vh,ae.dataset.v||'']:null;
  const kl=view+vhs.f[view],kd=view+vhs.sel[view];
  m.innerHTML=h;for(const [k,t,l] of keep){const e=m.querySelector(`[data-keep="${k}"]`);if(e&&(k==='l'||k==='t'?kl===vhs.kl:kd===vhs.kd)){e.scrollTop=t;e.scrollLeft=l;}}
  vhs.kl=kl;vhs.kd=kd;
  renderNav();
  const el=id?document.getElementById(id):key?[...m.querySelectorAll('[data-vh]')].find(x=>x.dataset.vh===key[0]&&(x.dataset.v||'')===key[1]):null;
  if(el&&!el.disabled){el.focus({preventScroll:true});if(ss!=null&&el.type==='text')el.setSelectionRange(ss,ss);}
}
function renderVh(){
  vhSync();
  if(vhs.v!==view){vhs.v=view;vhs.q='';vhs.car='';vhs.why='';vhs.txt='';vhs.to='khach';vhs.src='';vhs.sku='';vhs.st='';vhs.time=0;vhs.page=1;dhMan=null;vhs.pick.clear();vhs.f[view]=VH_DEF[view];if(!vhRec||vhRec.code!==vhs.sel[view])vhs.sel[view]=null;}
  ({'vh-don':vhDon,'vh-xuat':vhXuat,'vh-giao':vhGiao,'vh-hoan':vhHoan,'vh-video':vhVideo})[view]();
}
function vhPickSel(list){let s=vhGet(vhs.sel[view]);if(!s){s=list[0]||null;vhs.sel[view]=s?s.code:null;}return s;}

/* ===== Đơn hàng: danh sách mọi đơn đã chốt (cả hai gói) ===== */
const DH_TAB=[['all','Tất cả'],['nhap','Đơn nháp'],['xn','Đã xác nhận'],['in0','Chưa in'],['giao','Đang giao'],['tb','Giao thất bại'],['ok','Thành công'],['huy','Hủy'],['hoan','Hoàn']];
const DH_ST={nhap:['Đơn nháp',''],xn:['Đã xác nhận','doing'],giao:['Đang giao',''],tb:['Giao thất bại','new'],ok:['Thành công','ok'],huy:['Hủy',''],hoan:['Hoàn','new']};
const DH_OF={xuat:'xn',dang_giao:'giao',giao_lai:'giao',that_bai:'tb',da_giao:'ok',giao_1p:'ok',dang_hoan:'hoan',ve_kho:'hoan',kn:'hoan',xong:'hoan'};
const DH_NV={fb:'Thu Trang (Sales)',zl:'Thu Trang (Sales)',tt:'Minh Anh (Sales)',lp:'Hoàng Nam (Sales)',web:'Lan Chi (Sales)'};
let dhDrafts=[{id:'NHAP-01',ch:'tc',ts:vhM(25),by:'Minh Anh (Sales)',d:newDraft({name:'Phùng Khánh An',phone:'0900 000 140',ship:'',lines:[mkLine('p4',1,'40','Đen')]})}],dhSeq=2;
let dhMan=null; /* khung tạo đơn đang mở: {kind:'man',ch,d,nid,oid} */
const dhSrc=k=>(MK[k]||CH[k]||{n:'Đơn thủ công'}).n;
function dhRows(){
  const R=[];
  for(const x of dhDrafts)R.push({id:x.id,ts:x.ts,g:'nhap',ch:x.ch,by:x.by,name:x.d.name||'Chưa có tên',phone:x.d.phone,addr:addrText(x.d.adr),lines:x.d.lines.map(l=>({n:lineName(l),q:l.qty})),tot:Math.max(0,subOf(x.d)+(+x.d.ship||0)-(+x.d.disc||0)),x});
  for(const o of orders)if(!o.code)R.push({id:o.id,ts:o.ts,g:'xn',ch:o.ch,by:o.by,name:o.name,phone:o.phone,addr:o.addr,lines:o.lines.map(l=>({n:lineName(l),q:l.qty,p:l.price,nt:dhNt(l)})),tot:o.tot,o});
  for(const s of vhShips)if(!s.code.endsWith('-H'))R.push({id:s.ref,ts:s.ts,g:DH_OF[s.st],ch:s.ch,by:s.by,name:s.name,phone:s.phone,addr:s.addr,lines:s.lines,tot:s.tot,s});
  for(const m of mkOrders)if(m.st==='huy')R.push({id:m.id,ts:m.ts,g:'huy',ch:m.mk,by:'Tự đồng bộ',name:m.buyer,phone:m.ph,addr:m.area,lines:m.lines.map(l=>({n:l.n,q:l.qty,p:l.price})),tot:mkPay(m),m});
  return R.sort((a,b)=>b.ts-a.ts);
}
/* Mã SKU của từng dòng hàng, dùng chung cách đặt mã với sàn và web */
const DH_MAU={'Đen':'DEN','Nâu':'NAU','Xám':'XAM','Xanh Navy':'NAVY','Trắng':'TRANG','Kem':'KEM'};
const dhSp=l=>PRODUCTS.find(p=>l.n===p.n||l.n.startsWith((p.sn?p.sn+' · ':p.n+' (')));
const dhVar=l=>{const a=l.n.split(' · ').slice(1),s=a.find(x=>x.startsWith('size '));return {size:s?s.slice(5):'',color:a.find(x=>DH_MAU[x])||''};};
function dhSku(l){const p=dhSp(l);if(!p)return '';if(p.var!=='sc')return p.code;const v=dhVar(l);return !v.color||(p.sizes.length&&(!v.size||v.size==='?'))?'':[p.code,v.size,DH_MAU[v.color]].filter(Boolean).join('-');}
function dhSkuOpt(){
  const g={};for(const r of dhList(dhFil(true)))for(const k of new Set(r.lines.map(dhSku)))if(k)g[k]=(g[k]||0)+1;
  if(vhs.sku&&!g[vhs.sku])g[vhs.sku]=0;
  return '<option value="">Tất cả SKU</option>'+Object.keys(g).sort().map(k=>`<option value="${k}"${vhs.sku===k?' selected':''}>${k} (${g[k]} đơn)</option>`).join('');
}
function dhLay(L){
  L=L.filter(r=>r.g==='xn'); /* chỉ đơn còn ở kho mới phải lấy hàng */
  if(!vhs.sku||!L.length)return '';
  const q=L.reduce((t,r)=>t+r.lines.reduce((a,l)=>a+(dhSku(l)===vhs.sku?+l.q:0),0),0),mix=L.filter(r=>r.lines.some(l=>dhSku(l)!==vhs.sku)).length;
  return `<span class="pill doing dh-lay">Cần lấy ${q} × ${vhs.sku}</span>${mix?`<span class="note">${mix} đơn có thêm SKU khác</span>`:''}`;
}
function dhFil(noSku){ /* mọi bộ lọc trừ thẻ trạng thái */
  const q=vhs.q.trim().toLowerCase(),d=/^[\d\s.+]+$/.test(q)?vhNum(q):'',t0=new Date();t0.setHours(0,0,0,0);const from=vhs.time?t0.getTime()-(vhs.time-1)*864e5:0;
  return dhRows().filter(r=>(!vhs.src||r.ch===vhs.src)&&(noSku||!vhs.sku||r.lines.some(l=>dhSku(l)===vhs.sku))&&r.ts>=from&&(!q||r.id.toLowerCase().includes(q)||r.name.toLowerCase().includes(q)||r.lines.some(l=>dhSku(l).toLowerCase().includes(q))||(r.s&&r.s.code.toLowerCase().includes(q))||['ma','mtc'].some(k=>String(((r.s||r.o||{}).x||{})[k]||'').toLowerCase().includes(q))||(d.length>2&&vhNum(r.phone).includes(d))));
}
/* Chưa in: đơn đã xác nhận, có vận đơn, chưa in bill lần nào (nằm trong Đã xác nhận) */
const dhIn=(r,k)=>k==='all'||(k==='in0'?r.g==='xn'&&!!r.s&&!r.s.prints:r.g===k);
/* Điều kiện trạng thái chi tiết, kết hợp với SKU. Chọn ở đây thì thanh trạng thái về Tất cả, bấm thanh trạng thái thì bỏ điều kiện này. */
const dhX=(...a)=>r=>!!r.s&&a.includes(r.s.st);
const dhCond=()=>[['nhap','Đơn nháp',r=>r.g==='nhap'],['novd','Chưa tạo vận đơn',r=>r.g==='xn'&&!r.s],['in0','Chưa in bill',r=>dhIn(r,'in0')],
  ...(plan==='cao'?[['vid0','Đã in, chờ quay video',r=>dhX('xuat')(r)&&r.s.prints>0&&!r.s.vid],['vid1','Có video, chờ xuất',r=>dhX('xuat')(r)&&r.s.prints>0&&!!r.s.vid]]:[['in1','Đã in, chờ xuất',r=>dhX('xuat')(r)&&r.s.prints>0]]),
  ['dg','Đang giao',dhX('dang_giao')],['tb','Giao thất bại',dhX('that_bai')],['gl','Chờ giao lại',dhX('giao_lai')],['tc','Giao thành công',dhX('da_giao')],['p1','Giao 1 phần',dhX('giao_1p')],['dh','Đang hoàn về',dhX('dang_hoan')],['vk','Đã hoàn về kho',dhX('ve_kho','kn','xong')],['huy','Đã hủy',r=>r.g==='huy']];
const dhList=F=>{const c=vhs.st&&dhCond().find(x=>x[0]===vhs.st);return (F||dhFil()).filter(r=>dhIn(r,vhs.f['vh-don'])&&(!c||c[2](r)));};
const dhStOpt=F=>'<option value="">Mọi trạng thái</option>'+dhCond().map(([k,n,t])=>`<option value="${k}"${vhs.st===k?' selected':''}>${n} (${F.filter(t).length})</option>`).join('');
const dhTabs=F=>DH_TAB.map(([k,n])=>`<button class="${vhs.f['vh-don']===k?'on':''}" data-vh="f" data-v="${k}" type="button" aria-pressed="${vhs.f['vh-don']===k}">${n} <b>${F.filter(r=>dhIn(r,k)).length}</b></button>`).join('');
function dhPage(L){const n=Math.max(1,Math.ceil(L.length/vhs.size));vhs.page=Math.min(Math.max(1,vhs.page),n);return L.slice((vhs.page-1)*vhs.size,vhs.page*vhs.size);}
function dhBulk(L){
  const pk=L.filter(r=>vhs.pick.has(r.id)),a=pk.filter(r=>r.s),b=plan==='thuong'?a.filter(r=>r.s.st==='xuat'&&r.s.printed):[];
  if(!pk.length)return `<span>${L.length} đơn</span>${dhLay(L)}`;
  const no=pk.length-a.length,wait=plan==='thuong'?a.filter(r=>r.s.st==='xuat'&&!r.s.printed).length:0;
  return `<b>Đã chọn ${pk.length} đơn</b>${dhLay(pk)}<button class="btn primary" data-vh="printN" type="button"${a.length?'':' disabled'}>In bill ${a.length} đơn</button>${plan==='thuong'?`<button class="btn" data-vh="outN" type="button"${b.length?'':' disabled'}>Xuất đi ${b.length} đơn</button>`:''}<button class="btn ghost" data-vh="unpick" type="button">Bỏ chọn</button><span class="note">${[no?no+' đơn chưa có vận đơn để in':'',wait?wait+' đơn chưa in bill nên chưa xuất được':''].filter(Boolean).join('. ')}</span>`;
}
function dhRow(r){
  const s=r.s,n=s?s.prints:0,sub=s&&['that_bai','giao_lai','giao_1p'].includes(s.st)?(s.st==='that_bai'?'Lần '+s.fails+': '+esc(s.why):VH_ST[s.st][0]):'';
  return `<tr><td><input type="checkbox" class="vh-ck" data-vhc="${esc(r.id)}"${vhs.pick.has(r.id)?' checked':''} aria-label="Chọn đơn ${esc(r.id)}"></td><td><button class="linkbtn" data-vh="dhOpen" data-v="${esc(r.id)}" type="button">${esc(r.id)}</button><small>${mkFmt(r.ts)}</small><small class="dh-s2">${dhSrc(r.ch)}</small></td><td>${esc(r.name)}<small>${esc(r.phone)}</small></td><td class="dh-ad">${esc(r.addr)||'<span class="note">Chưa có địa chỉ</span>'}</td><td>${r.lines.map(l=>esc(l.n)+'&nbsp;×&nbsp;'+esc(l.q)).join('<br>')}</td><td class="num dh-r"><b>${money(r.tot)}</b></td><td class="dh-s1">${dhSrc(r.ch)}</td><td>${s?`<span class="code">${esc(s.code)}</span><small class="dh-car">${s.via==='as'?`<img src="${LG_AS}" alt="Allship" width="58" height="11"> - <b title="${esc(s.car)}">${esc((CLG[s.car]||[s.car])[0])}</b>`:(carL(s.car)||esc(s.car))+viaT(s)}</small>`:r.g==='xn'?'Chưa tạo vận đơn<br><button class="of-link" data-vh="goShip" data-v="'+esc(r.id)+'" type="button">Tạo vận đơn</button>':'<span class="note">Chưa tạo vận đơn</span>'}</td><td><span class="pill ${DH_ST[r.g][1]}">${DH_ST[r.g][0]}</span>${sub?`<small>${sub}</small>`:''}</td><td>${esc(r.by.split(' (')[0])}</td><td class="dh-act"><div><button class="btn" data-vh="print1" data-v="${s?esc(s.code):''}" type="button"${s?'':' disabled'}>In bill</button><button class="btn ghost" data-vh="dhCopy" data-v="${esc(r.id)}" type="button">Sao chép</button></div><small class="${n>1?'c-warn':''}">${n?`Đã in ${n} lần`:s?'Chưa in':''}</small></td></tr>`;
}
function dhFoot(L,P){const pages=Math.max(1,Math.ceil(L.length/vhs.size));return `<div class="dh-foot"><span>Hiển thị ${L.length?(vhs.page-1)*vhs.size+1:0}–${(vhs.page-1)*vhs.size+P.length} trong tổng số ${L.length} đơn hàng</span><span class="vh-acts"><label for="dh-size">Hiển thị</label><select id="dh-size">${[10,20,50].map(k=>`<option${vhs.size===k?' selected':''}>${k}</option>`).join('')}</select><button class="btn" data-vh="pgNo" data-v="-1" type="button" aria-label="Trang trước"${vhs.page>1?'':' disabled'}>‹</button><b>${vhs.page}/${pages}</b><button class="btn" data-vh="pgNo" data-v="1" type="button" aria-label="Trang sau"${vhs.page<pages?'':' disabled'}>›</button></span></div>`;}
function dhTabMid(){const t=$('#dh-tabs'),o=t.querySelector('.on');if(o)t.scrollLeft=o.offsetLeft-t.offsetLeft-(t.clientWidth-o.offsetWidth)/2;}
function dhBody(F){
  const L=dhList(F),P=dhPage(L),n=F.length,pc=k=>n?(Math.round(F.filter(r=>r.g===k).length/n*1000)/10).toLocaleString('vi-VN')+'%':'0%';
  return `<div class="dh-kpi"><span>Tổng số lượng đơn <b>${n}</b></span><span>Tổng giá trị đơn hàng <b>${money(F.reduce((t,r)=>t+r.tot,0))}</b></span><span>Tỷ lệ giao thành công <b>${pc('ok')}</b></span><span>Tỷ lệ hủy đơn <b>${pc('huy')}</b></span></div><div class="vh-acts dh-bulk" id="vh-btns">${dhBulk(L)}</div><div class="dh-tbl" data-keep="t" tabindex="0" aria-label="Danh sách đơn hàng"><table><thead><tr><th><input type="checkbox" class="vh-ck" data-vhc="*"${P.length&&P.every(r=>vhs.pick.has(r.id))?' checked':''} aria-label="Chọn cả trang"></th><th>Mã đơn hàng</th><th>Khách hàng</th><th>Địa chỉ</th><th>Sản phẩm</th><th class="dh-r">Tổng tiền</th><th class="dh-s1">Nguồn đơn</th><th>Vận đơn</th><th>Trạng thái</th><th>Nhân viên tạo đơn</th><th class="dh-act">Thao tác</th></tr></thead><tbody id="vh-rows">${P.map(dhRow).join('')||'<tr><td colspan="11"><div class="empty">Không có đơn nào khớp.</div></td></tr>'}</tbody></table></div>${dhFoot(L,P)}`;
}
/* ===== Trang Tạo đơn (theo mẫu Allship) ===== */
const DH_LK=['Cá nhân','Doanh nghiệp'];
const DH_TT=['Mới','Đã qua sử dụng','Lỗi'];
const dhVars=()=>PRODUCTS.flatMap(p=>p.var!=='sc'?[{p,s:'',c:'',k:p.code}]:(p.sizes.length?p.sizes:['']).flatMap(s=>p.colors.map(c=>({p,s,c,k:[p.code,s,DH_MAU[c]].filter(Boolean).join('-')}))));
const dhFind=q=>{const w=vnorm(q).split(' ').filter(Boolean);return dhVars().filter(x=>{const t=vnorm(x.k+' '+x.p.n.split('(')[0]+' '+x.c);return w.every(y=>t.includes(y));});};
const dhLk=l=>dhSku({n:lineName(l)}),dhLc=l=>l.cond||DH_TT[0];
/* Số lượng khả dụng: tồn mẫu theo kho + SKU + tình trạng, trừ các đơn đã tạo ở trang này. Bản thật lấy từ Quản lí kho. */
function dhAv(wh,k,cond){
  if(!k)return 0;const i=WHS.indexOf(whOf(wh)),h=[...k].reduce((t,c)=>(t*31+c.charCodeAt(0))%997,7+i*5),base=cond===DH_TT[0]?(i?h%21:6+h%55):h%4;
  return base-orders.reduce((t,o)=>t+(o.x&&whOf(o.wh)===whOf(wh)&&!vhShips.some(s=>s.ref===o.id&&s.rs&&!s.code.endsWith('-H'))?o.lines.reduce((a,l)=>a+(dhLk(l)===k&&dhLc(l)===cond?+l.qty:0),0):0),0);
}
const dhLav=(d,l)=>dhAv(d.wh,dhLk(l),dhLc(l));
const dhLq=(d,l)=>d.lines.reduce((t,x)=>t+(dhLk(x)===dhLk(l)&&dhLc(x)===dhLc(l)?+x.qty||0:0),0);
const dhOver=(d,l)=>!!dhLk(l)&&dhLq(d,l)>dhLav(d,l);
function dhIss(d){
  const m=[],seen=new Set();
  for(const l of d.lines){const k=dhLk(l),n=k+'|'+dhLc(l);if(!k||seen.has(n))continue;seen.add(n);if(dhOver(d,l))m.push(`hàng ${k} (kho chỉ còn ${Math.max(0,dhLav(d,l))})`);}
  if(d.lines.length){const k=pkOf(d);if(!(k.pw>0))m.push('khối lượng đóng gói');if(!(k.pd>0&&k.pr>0&&k.pc>0))m.push('kích thước đóng gói');}
  if(d.lines.some(l=>(+l.disc||0)>(+l.price||0)))m.push('giảm giá không quá đơn giá');
  if(d.b2b){if(!String(d.ivTen||'').trim())m.push('tên đơn vị (thẻ xuất hóa đơn)');if(!/^[0-9]{10}(-?[0-9]{3})?$/.test(String(d.ivMst||'').trim()))m.push('MST 10 hoặc 13 số (thẻ xuất hóa đơn)');}
  return m;
}
function dhRes(q){
  const d=dhMan.d,c=d.cond||DH_TT[0],L=dhFind(q);
  return L.map(x=>{const a=dhAv(d.wh,x.k,c);return `<button data-vh="dhAdd" data-v="${x.p.id}|${x.s}|${x.c}" type="button"><span>${esc(x.p.sn||x.p.n)}${x.s?' · size '+x.s:''}${x.c?' · '+x.c:''}<small>${x.k}</small></span><span class="dh-rr"><b>${money(x.p.p)}</b><small class="${a>0?'':'c-warn'}">${a>0?'Còn '+a:'Hết hàng'}</small></span></button>`;}).join('')||'<div class="note">Không có sản phẩm nào khớp.</div>';
}
function dhResShow(on){const b=$('#dh-res'),q=$('#dh-add');if(!b||!q)return;b.hidden=!on;b.innerHTML=on?dhRes(q.value):'';if(on)b.scrollTop=0;}
function dhAdd(pid,s,c){
  const d=dhMan.d,cond=d.cond||DH_TT[0],p=prod(pid),same=p.var!=='txt'&&d.lines.find(l=>l.pid===pid&&l.size===s&&l.color===c&&dhLc(l)===cond);
  if(same)same.qty=(+same.qty||0)+1;else d.lines.push(Object.assign(mkLine(pid,1,s,c),{cond}));
  ofFull('dh-add');
}
function dhEnter(q){
  if(!q.trim())return dhResShow(true);const L=dhFind(q),x=L.find(y=>y.k.toLowerCase()===q.trim().toLowerCase())||(L.length===1?L[0]:null);
  if(x)return dhAdd(x.p.id,x.s,x.c);
  dhResShow(true);toast(L.length?`Có ${L.length} mã khớp, chọn một dòng.`:'Không có SKU này.');
}
const dhOldL=d=>{const n=vhNum(d.phone);return n.length===10?dhRows().filter(r=>(r.s||r.o)&&!MK[r.ch]&&vhNum(r.phone)===n):[];};
function dhOld(d){
  const L=dhOldL(d);if(!L.length)return '';const h=L.filter(r=>r.s&&['dang_hoan','ve_kho','kn','xong'].includes(r.s.st)).length,r=L[0];
  return `<div class="dh-old"><span><b>Khách cũ: ${esc(r.name)}</b> · ${L.length} đơn${h?` · <b class="c-warn">${h} đơn hoàn</b>`:''}<small>${esc(r.addr)}</small></span><button class="btn" data-vh="dhUse" type="button">Dùng địa chỉ này</button></div>`;
}
/* Tiền: A tiền hàng, B1 giảm theo sản phẩm, B2 giảm theo đơn, C đã thanh toán, D ship thu khách */
function dhSum(d){
  const A=d.lines.reduce((t,l)=>t+(+l.price||0)*(+l.qty||0),0),B1=d.lines.reduce((t,l)=>t+(+l.disc||0)*(+l.qty||0),0),B2=+d.disc||0;
  return {A,B1,B:B1+B2,left:A-B1-B2-preOf(d)+(+d.ship||0),C:preOf(d),cod:codOf(d),decl:declOf(d)};
}
const dhMv=v=>(+v||0).toLocaleString('vi-VN');
const DH_PT=['Thanh toán khi nhận hàng (COD)','Chuyển khoản','Tiền mặt','Ví điện tử'];
const dhTtT=d=>[d.pt||DH_PT[0],d.full?'Đã thanh toán đủ':+d.pre>0?'Cọc '+money(+d.pre)+' ('+(d.coc||DH_PT[1]).toLowerCase()+')':''].filter(Boolean).join(' · ');
const DH_PB=[['','Người gửi (shop)'],['nhan','Người nhận (khách)']];
const dhTtN=d=>d.full?(d.ptp?'Khách đã trả đủ tiền hàng, không thu hộ.':'Khách đã trả đủ, không thu hộ.'):d.pt&&d.pt!==DH_PT[0]&&codOf(d)>0?`<span class="c-warn">Khách chưa trả đủ, vẫn thu hộ ${money(codOf(d))} khi giao.</span>`:'Tiền cọc sẽ được trừ vào tổng thanh toán.';
const DH_PK=['pw','pd','pr','pc'];
function dhPkN(d){
  if(!d.lines.length)return 'Chọn sản phẩm để lấy số liệu từ kho';
  const k=pkOf(d),a=pkAuto(d),v=pkVol(k),e=DH_PK.some(x=>k[x]!==a[x]);
  return `Quy đổi <b>${fmtW(v)}</b> · Tính cước <b>${fmtW(chgW(d))}</b><small>${e?`Đã chỉnh tay, theo kho: ${pkText(a)}. <button class="of-link" data-vh="dhPk0" type="button">Lấy lại từ kho</button>`:'Theo thông tin nhập kho, sửa được nếu cần'}</small>`;
}
const dhCodN=t=>t.cod!==Math.max(0,t.left)?'COD lệch so với Còn lại. <button class="of-link" data-vh="dhCod" type="button">Tính lại</button>':t.left<0?`Khách trả dư ${money(-t.left)}`:'';
const dhShP=d=>d.full||hasV(d.codM)?'0':'Chờ chọn hãng';
function dhTot(d){const sp=$('#of-ship');if(sp)sp.placeholder=dhShP(d);
  const t=dhSum(d),T=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;},ae=document.activeElement;
  T('dh-tA',dhMv(t.A));T('dh-tB1',dhMv(t.B1));T('dh-tB',dhMv(t.B));T('dh-tL',dhMv(t.left));T('dh-tC',dhMv(t.C));const tn=$('#dh-ttn');if(tn)tn.innerHTML=dhTtN(d);
  const pk=pkOf(d),pn=$('#dh-pkn');if(pn)pn.innerHTML=dhPkN(d);
  for(const [id,v] of [['of-codM',t.cod],['of-decl',t.decl],...DH_PK.map(k=>['of-'+k,pk[k]])]){const e=document.getElementById(id);if(e&&e!==ae)e.value=dhMv(v);}
  const n=$('#dh-codn');if(n)n.innerHTML=dhCodN(t);
  d.lines.forEach((l,i)=>{T('dh-n'+i,dhMv(netOf(l)));T('of-lt-'+i,dhMv(netOf(l)*(+l.qty||0)));const a=document.getElementById('dh-a'+i);if(a)a.className=dhOver(d,l)?'dh-no':'';});
}
/* Dán địa chỉ xong chỉ vẽ lại khối địa chỉ, để ô hoặc danh sách vừa mở không bị đóng */
function dhRaw(d){
  const b=$('#dh-adr'),f=document.activeElement;if(!b||!dhMan||dhMan.d!==d)return;
  if(b.contains(f)&&f.tagName==='SELECT')f.addEventListener('blur',()=>setTimeout(()=>dhRaw(d),180),{once:true});
  else{const id=b.contains(f)&&f.id;b.innerHTML=dhAdr(d);if(id)document.getElementById(id).focus();}
  ofPartial();
}
/* Ô tiền đang là 0: bấm vào thì để trống cho dễ gõ, rời ô thì hiện lại số đang tính */
document.addEventListener('focusin',e=>{const el=e.target;if(el.dataset&&el.dataset.m!=null&&el.value==='0'){if(el.id==='of-ship')setTimeout(()=>el.select(),0);else el.value='';}});
document.addEventListener('focusout',e=>{
  const el=e.target;if(!el.dataset||el.dataset.m==null||el.value!==''||!dhMan)return;
  if(el.id==='of-ship'&&!hasV(dhMan.d.ship))return; /* để trống = chờ chọn hãng */
  const d=dhMan.d,k=el.dataset.of,l=d.lines[+el.dataset.i],v=k==='codM'?codOf(d):k==='decl'?declOf(d):DH_PK.includes(k)?pkOf(d)[k]:k?d[k]:l?l[el.dataset.ofl]:0;
  if(el.dataset.ofl!=='price'||v!=='')el.value=dhMv(v);
});
/* Ô Giảm giá của từng món: gõ thẳng là số tiền. Bấm vào thì hiện khung đề xuất theo %, chỉ đổi số tiền khi bấm Áp dụng. */
let dhPc=null; /* ô giảm giá đang mở khung % */
const dhPcL=()=>dhMan&&dhPc&&dhPc.isConnected?dhMan.d.lines[+dhPc.dataset.i]:null;
const dhPcV=()=>{const t=$('#dh-pcv').value.trim().replace(',','.');return /^[0-9]+([.][0-9]*)?$/.test(t)&&+t<=100?+t:null;};
const dhPcA=l=>Math.round((+l.price||0)*dhPcV()/100);
function dhPcDraw(){
  const l=dhPcL();if(!l)return dhPcShut();const p=dhPcV(),ok=p!=null&&+l.price>0;
  $('#dh-pct small').innerHTML=ok?'Tương đương: <b>'+dhMv(dhPcA(l))+'</b>':!(+l.price>0)?'Chưa có đơn giá':$('#dh-pcv').value.trim()?'Nhập từ 0 đến 100':'Tương đương: 0';
  $('#dh-pct .btn').disabled=!ok;
}
function dhPcFill(){const l=dhPcL();if(l)$('#dh-pcv').value=+l.disc>0&&+l.price>0?String(Math.round(l.disc/l.price*1e4)/100).replace('.',','):'';dhPcDraw();}
function dhPcPos(){
  if(!dhPc)return;if(!dhPcL())return dhPcShut();const b=$('#dh-pct'),r=dhPc.getBoundingClientRect(),w=b.offsetWidth,side=r.right+8+w<=innerWidth-8;
  b.style.left=(side?r.right+8:Math.max(8,Math.min(r.left,innerWidth-w-8)))+'px';b.style.top=(side?r.top-30:r.bottom+6)+'px';
}
function dhPcOpen(el){
  let b=$('#dh-pct');if(!b){b=document.createElement('div');b.id='dh-pct';b.innerHTML='<label for="dh-pcv">Nhập % giảm giá</label><div><input id="dh-pcv" type="text" inputmode="decimal" autocomplete="off"><span>%</span></div><small></small><button class="btn primary" type="button">Áp dụng</button>';document.body.appendChild(b);
    b.querySelector('.btn').addEventListener('click',()=>dhPcOk());}
  if(dhPc===el&&!b.hidden)return;dhPc=el;b.hidden=false;dhPcFill();dhPcPos();
}
function dhPcShut(){const b=$('#dh-pct');if(b)b.hidden=true;dhPc=null;}
function dhPcOk(next){
  const l=dhPcL(),el=dhPc;if(!l||dhPcV()==null||!(+l.price>0))return;
  el.value=dhMv(dhPcA(l));dhPcShut();el.dispatchEvent(new Event('input',{bubbles:true}));
  if(next){const n=document.getElementById('of-l'+el.dataset.i+'-note');if(n)n.focus();}
}
const dhPcIs=el=>!!el.dataset&&el.dataset.ofl==='disc'&&el.dataset.m!=null;
for(const ev of ['focusin','click'])document.addEventListener(ev,e=>{const el=e.target;if(dhPcIs(el))dhPcOpen(el);else if(dhPc&&!(el.closest&&el.closest('#dh-pct')))dhPcShut();});
document.addEventListener('input',e=>{if(!dhPc)return;if(e.target.id==='dh-pcv')dhPcDraw();else if(e.target===dhPc)setTimeout(()=>{if(dhPc)dhPcFill();},0);});
document.addEventListener('keydown',e=>{if(!dhPc)return;if(e.key==='Escape')dhPcShut();else if(e.key==='Enter'&&e.target.id==='dh-pcv'&&!e.isComposing){e.preventDefault();dhPcOk(true);}});
addEventListener('scroll',dhPcPos,true);addEventListener('resize',dhPcPos);
const dhRq='<i class="dh-rq">*</i> ';
const dhF=(k,n,v,o)=>`<div class="of-fl"><label for="of-${k}">${n}</label><input id="of-${k}" data-of="${k}" type="text" value="${esc(v||'')}" autocomplete="off" ${o||''}></div>`;
const dhCk=(k,n,d)=>`<label class="dh-ck" for="of-${k}"><input class="vh-ck" type="checkbox" id="of-${k}" data-of="${k}"${d[k]?' checked':''}> ${n}</label>`;
function dhAdr(d){
  const a=d.adr,two=a.lv===2,P=ADMIN.find(x=>x.n===a.p),D=P&&P.d.find(x=>x.n===a.d),W=two?(ADM2[a.p]||[]):D?D.w:[];
  return `<div class="of-fl"><div class="dh-lv"><label for="of-raw">${dhRq}Địa chỉ thông minh</label>${[2,3].map(n=>`<button class="${two===(n===2)?'on':''}" data-vh="dhLv" data-v="${n}" type="button" aria-pressed="${two===(n===2)}">${n} cấp</button>`).join('')}</div><div class="of-paste"><input id="of-raw" data-of="raw" type="text" value="${esc(d.raw)}" placeholder="${two?'Số nhà, đường, phường/xã, tỉnh/thành':'Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành'}" autocomplete="off"><button class="btn primary" data-act="of-parse" type="button">Tách địa chỉ</button></div></div>${d.pnote?`<div class="hint">${esc(d.pnote)}</div>`:''}<div class="of-g2"><select id="of-p" data-of="p" aria-label="Tỉnh / Thành phố"><option value="">Tỉnh / Thành phố</option>${ADMIN.map(x=>`<option value="${esc(x.n)}"${x.n===a.p?' selected':''}>${esc(provN(x.n,a.lv))}</option>`).join('')}</select>${two?'':`<select id="of-d" data-of="d" aria-label="Quận / Huyện"${P?'':' disabled'}><option value="">Quận / Huyện</option>${P?P.d.map(x=>`<option${x.n===a.d?' selected':''}>${esc(x.n)}</option>`).join(''):''}</select>`}<select id="of-w" data-of="w" aria-label="Phường / Xã"${W.length?'':' disabled'}><option value="">Phường / Xã</option>${W.map(x=>`<option value="${esc(x)}"${x===a.w?' selected':''}>${esc(wardLabel(x))}</option>`).join('')}</select><input id="of-s" data-of="s" type="text"${two?' class="dh-full"':''} value="${esc(a.s)}" placeholder="Số nhà, tên đường" aria-label="Số nhà, tên đường" autocomplete="off"></div>`;
}
/* Chân trang: còn thiếu gì và nút Tạo đơn. Chọn hãng ở bước sau (đơn vào Chờ đẩy vận chuyển). */
function dhGo(ctx){const m=readyIssues(ctx.d,ctx);return `<span class="note">${m.length?'Còn thiếu: '+esc(m.join(', ')):shipA(ctx.d)?'Chọn hãng xong, cước tự điền vào Ship thu khách và COD.':''}</span><button class="btn primary" data-act="cs-new" type="button"${m.length?' disabled':''}>Chọn hãng và tạo đơn</button>`;}
function dhForm(ctx){
  const d=ctx.d,pk=pkOf(d),t=dhSum(d),hd=d.tab==='hd',mi=(id,at,v,n)=>`<input id="${id}" type="text" inputmode="numeric" data-m ${at} value="${dhMv(v)}" aria-label="${n}" autocomplete="off">`;
  const ln=(l,i)=>{const p=prod(l.pid),k=dhLk(l),S='sản phẩm '+(i+1);
    return `<tr><td>${i+1}</td><td class="dh-fn"><b>${esc(p.sn||p.n)}${p.var==='sc'&&k?`${l.size?' · size '+l.size:''} · ${l.color}`:''}</b><small>${esc(k||p.code)} · ${esc(dhLc(l))}</small>${p.var==='txt'||!k?varHtml(l,i):''}</td><td><input id="of-l${i}-qty" type="number" min="1" step="1" data-ofl="qty" data-i="${i}" value="${esc(l.qty)}" aria-label="Số lượng ${S}"></td><td class="num"><span id="dh-a${i}" class="${dhOver(d,l)?'dh-no':''}">${k?Math.max(0,dhLav(d,l)):'–'}</span></td><td>${mi(`of-l${i}-price`,`data-ofl="price" data-i="${i}"`,l.price,'Đơn giá '+S)}</td><td>${mi(`of-l${i}-disc`,`data-ofl="disc" data-i="${i}"`,l.disc,'Giảm giá '+S)}</td><td class="num" id="dh-n${i}">${dhMv(netOf(l))}</td><td class="num"><b id="of-lt-${i}">${dhMv(netOf(l)*(+l.qty||0))}</b></td><td><input id="of-l${i}-note" type="text" data-ofl="note" data-i="${i}" value="${esc(l.note||'')}" placeholder="Ghi chú" aria-label="Ghi chú ${S}" autocomplete="off"></td><td><button class="iconx" data-act="of-del" data-v="${i}" type="button" aria-label="Xóa ${S}">✕</button></td></tr>`;};
  const row=(n,k,v,c)=>`<div${c?` class="${c}"`:''}><span>${n}${k?` <em>${k}</em>`:''}</span>${v}</div>`;
  const giao=`<div class="dh-g"><div class="dh-gc">${dhF('name',dhRq+'Người mua',d.name)}<div class="of-g2">${dhF('phone',dhRq+'Số điện thoại',d.phone,'inputmode="tel"')}${dhF('email','Email',d.email,'inputmode="email"')}</div><div class="of-fl"><label for="of-note">Ghi chú</label><textarea id="of-note" data-of="note" rows="2">${esc(d.note)}</textarea></div></div><div class="dh-gc" id="dh-adr">${dhAdr(d)}</div></div><div id="of-old">${dhOld(d)}</div>`;
  const rq=d.b2b?dhRq:'',hoadon=`<div class="dh-iv"><div class="of-fl"><label for="of-ivLoai">Loại khách hàng</label><select id="of-ivLoai" data-of="ivLoai"><option value="">Loại khách hàng</option>${DH_LK.map(x=>`<option${d.ivLoai===x?' selected':''}>${x}</option>`).join('')}</select></div>${dhF('ivErp','Mã ERP',d.ivErp)}<i></i>${dhF('ivTen',rq+'Tên đơn vị',d.ivTen)}${dhF('ivNg','Họ tên người mua hàng',d.ivNg)}${dhF('ivMst',rq+'MST',d.ivMst,'inputmode="numeric"')}${dhF('ivCc','CCCD | Passport',d.ivCc)}${dhF('ivSdt','Số điện thoại',d.ivSdt,'inputmode="tel"')}${dhF('ivEm','Email',d.ivEm,'inputmode="email"')}</div>${dhF('ivDc','Địa chỉ',d.ivDc)}<div class="of-g2">${dhF('ivNh','Tên ngân hàng',d.ivNh)}${dhF('ivTk','Số tài khoản ngân hàng',d.ivTk,'inputmode="numeric"')}</div>`;
  return `<div class="dh-f2"><div class="dh-fcol">
<div class="dh-fc dh-g3"><div class="of-fl"><label for="of-wh">${dhRq}Kho xuất</label><select id="of-wh" data-of="wh">${WHS.map(w=>`<option value="${w.id}"${whOf(d.wh)===w?' selected':''}>${esc(w.name)}</option>`).join('')}</select></div>${dhF('ma','Mã xuất kho nội bộ',d.ma)}${dhF('mtc','Mã tham chiếu',d.mtc)}<div class="of-fl"><label for="of-ch">Kênh bán hàng</label><select id="of-ch" data-of="ch">${['tc','fb','tt','lp','web','zl'].map(k=>`<option value="${k}"${ctx.ch===k?' selected':''}>${dhSrc(k)}</option>`).join('')}</select></div></div>
<div class="dh-fc"><div class="dh-ftab"><button class="${hd?'':'on'}" data-vh="dhTab" data-v="gh" type="button" aria-pressed="${!hd}">Thông tin giao hàng</button><button class="${hd?'on':''}" data-vh="dhTab" data-v="hd" type="button" aria-pressed="${hd}">Thông tin xuất hóa đơn</button>${hd?'':dhCk('b2b','Đơn hàng B2B',d)}</div>${hd?hoadon:giao}</div>
<div class="dh-fc"><div class="dh-add"><div class="of-fl"><label for="of-cond">${dhRq}Tình trạng hàng hóa</label><select id="of-cond" data-of="cond">${DH_TT.map(x=>`<option${(d.cond||DH_TT[0])===x?' selected':''}>${x}</option>`).join('')}</select></div><div class="of-fl"><label for="dh-add">${dhRq}Sản phẩm</label><div class="dh-fs"><input id="dh-add" type="text" placeholder="Chọn, gõ tên, SKU hoặc quét mã rồi Enter" autocomplete="off"><button class="btn primary" data-vh="dhPlus" type="button" aria-label="Thêm sản phẩm">＋</button><div id="dh-res" hidden></div></div></div></div>
<div class="dh-fw"><table class="dh-ft"><thead><tr><th>#</th><th>Sản phẩm</th><th>SL<em>(1)</em></th><th>SL khả dụng</th><th>Đơn giá<em>(2)</em></th><th>Giảm giá<em>(3)</em></th><th>Giá sau giảm<em>(2)−(3)</em></th><th>Thành tiền<em>(1)×[(2)−(3)]</em></th><th>Ghi chú</th><th></th></tr></thead><tbody>${d.lines.map(ln).join('')||'<tr><td colspan="10"><div class="empty">Chưa có sản phẩm.</div></td></tr>'}</tbody></table></div>
<div class="dh-pk"><b>Đóng gói</b><span><label for="of-pw">Khối lượng</label>${mi('of-pw','data-of="pw"',pk.pw,'Khối lượng đóng gói, gam')}g</span><span><label for="of-pd">Dài × Rộng × Cao</label>${mi('of-pd','data-of="pd"',pk.pd,'Dài, cm')}×${mi('of-pr','data-of="pr"',pk.pr,'Rộng, cm')}×${mi('of-pc','data-of="pc"',pk.pc,'Cao, cm')}cm</span><div id="dh-pkn">${dhPkN(d)}</div></div>
<div class="dh-bot"><div class="dh-pay"><b class="dh-tth">Thanh toán</b><div class="dh-coc"><div class="of-fl"><label for="of-pt">Phương thức thanh toán</label><select id="of-pt" data-of="pt">${DH_PT.map(x=>`<option${(d.pt||DH_PT[0])===x?' selected':''}>${x}</option>`).join('')}</select></div><label class="dh-sw" for="of-full"><span>Đã thanh toán<small>Đánh dấu khi khách đã thanh toán đủ.</small></span><input class="tog" type="checkbox" id="of-full" data-of="full"${d.full?' checked':''}></label></div>${d.full?'':`<div class="dh-coc"><div class="of-fl"><label for="of-pre">Tiền cọc (đ)</label>${mi('of-pre','data-of="pre"',d.pre,'Tiền cọc')}</div><div class="of-fl"><label for="of-coc">Hình thức nhận cọc</label><select id="of-coc" data-of="coc">${DH_PT.slice(1).map(x=>`<option${(d.coc||DH_PT[1])===x?' selected':''}>${x}</option>`).join('')}</select></div></div>`}<div class="note" id="dh-ttn">${dhTtN(d)}</div><div class="dh-coc dh-ptp"><div class="of-fl"><label for="of-ptp">Bên trả phí</label><select id="of-ptp" data-of="ptp">${DH_PB.map(x=>`<option value="${x[0]}"${(d.ptp||'')===x[0]?' selected':''}>${x[1]}</option>`).join('')}</select></div><span class="note">${d.ptp?'Hãng thu phí ship của khách khi giao, ngoài COD.':'Shop trả phí ship cho hãng.'}</span></div></div><div class="dh-tot">${row('Tổng cộng','(A)',`<b id="dh-tA">${dhMv(t.A)}</b>`)}${row('Tổng giảm theo sản phẩm','(B1)',`<b id="dh-tB1">${dhMv(t.B1)}</b>`)}${row('Tổng giảm giá theo đơn','(B2)',mi('of-disc','data-of="disc"',d.disc,'Tổng giảm giá theo đơn'))}${row('Tổng giảm giá','= (B1) + (B2)',`<b id="dh-tB">${dhMv(t.B)}</b>`)}${row('Đã thanh toán','(C)',`<b id="dh-tC">${dhMv(t.C)}</b>`)}${row('Ship thu khách','(D)',mi('of-ship',`data-of="ship" placeholder="${dhShP(d)}"`+(d.ptp?' disabled':''),d.ship,'Ship thu khách').replace(hasV(d.ship)?'':'value="0"',''))}${row('Còn lại','= (A)−(B1)−(B2)−(C)+(D)',`<b id="dh-tL">${dhMv(t.left)}</b>`,'dh-tl')}${row('COD','',mi('of-codM','data-of="codM"',t.cod,'COD'))}<div id="dh-codn">${dhCodN(t)}</div>${row('Khai giá','',mi('of-decl','data-of="decl"',t.decl,'Khai giá'))}</div></div></div>
<div class="dh-go" id="of-ship-box">${dhGo(ctx)}</div></div></div>`;
}
/* Thông tin thêm của đơn tạo ở trang này: hiện trong chi tiết đơn và lúc đóng gói */
const DH_IV=[['ivLoai',''],['ivTen',''],['ivNg','Người mua: '],['ivMst','MST: '],['ivCc','CCCD/Passport: '],['ivSdt','SĐT: '],['ivEm','Email: '],['ivErp','Mã ERP: '],['ivDc','Địa chỉ: '],['ivNh','Ngân hàng: '],['ivTk','Số TK: ']];
const DH_XK=['ma','mtc','email','b2b','ptp',...DH_IV.map(x=>x[0])];
const dhXd=o=>{const x=o&&o.x;if(!x)return '';return [['Kho xuất',whOf(o.wh).name],['Mã xuất kho',x.ma],['Mã tham chiếu',x.mtc],['Email',x.email],['Thanh toán',x.tt],['Ship thu khách',!x.kt||x.ptp?'':o.shipA&&!o.cid&&o.shipT==null?'Chờ chọn hãng':money(o.ship||0)],['Bên trả phí',x.kt?DH_PB[x.ptp?1:0][1]:''],['Đóng gói',x.kt],['Khai giá',money(x.decl)],['Loại đơn',x.b2b?'B2B':''],['Hóa đơn',DH_IV.filter(k=>x[k[0]]).map(k=>k[1]+x[k[0]]).join(' · ')]].filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('');};
function dhSide(){
  const head=t=>`<div class="dh-sh"><b>${t}</b><button class="btn" data-vh="dhClose" type="button">Đóng</button></div>`;
  let h='';
  if(dhMan){const o=orders.find(x=>x.id===dhMan.oid);if(!o)return '';
    h=head('Đơn '+esc(o.id))+orderDoneHtml(o)+'<button class="btn" data-vh="dhNew" type="button">＋ Tạo đơn tiếp</button>';}
  else{const r=vhs.sel['vh-don']&&dhRows().find(x=>x.id===vhs.sel['vh-don']);if(!r)return '';
    const s=r.s;
    h=head('Đơn '+esc(r.id))+`<dl class="kv"><dt>Trạng thái</dt><dd>${s?vhPill(s):`<span class="pill ${DH_ST[r.g][1]}">${DH_ST[r.g][0]}</span>`}</dd><dt>Khách hàng</dt><dd>${esc(r.name)} · ${esc(r.phone)}</dd><dt>Địa chỉ</dt><dd>${esc(r.addr)}</dd><dt>Sản phẩm</dt><dd>${vhGoods(r)}</dd><dt>Tổng tiền</dt><dd>${money(r.tot)}</dd>${s?`<dt>Thu hộ</dt><dd>${money(s.cod)}</dd>`:''}<dt>Nguồn đơn</dt><dd>${dhSrc(r.ch)}</dd>${dhXd(s||r.o)}<dt>Nhân viên tạo</dt><dd>${esc(r.by)}</dd><dt>Vận đơn</dt><dd>${s?`${esc(s.code)} · ${esc(s.car)}${viaT(s)}`:'Chưa tạo vận đơn'}</dd>${s?`<dt>In bill</dt><dd>${s.prints?s.prints+' lần':'Chưa in'}</dd>`:''}${s&&plan==='cao'?`${vhKqD(s)}<dt>Video đóng gói</dt><dd>${vhVb(s.vid)||'Chưa có'}</dd>${s.vid2?`<dt>Video khui hàng</dt><dd>${vhVb(s.vid2)}</dd>`:''}`:''}</dl>${s?`<div class="hist">${vhHist(s)}</div>`:r.m?`<div class="flag">${esc(r.m.reason||'')}</div>`:''}`;}
  return `<div class="dh-back"></div><aside class="dh-side vh" data-keep="r" aria-label="Chi tiết đơn hàng">${h}</aside>`;
}
function vhDon(){
  if(dhMan&&!dhMan.oid){activeCtx=dhMan;const nw=!$('#of-box');
    vhDraw(`<div class="dh"><div class="dh-h"><h1>${dhMan.nid?'Đơn nháp '+esc(dhMan.nid):'Tạo đơn'}</h1><div class="vh-acts">${dhMan.nid?'<button class="btn ghost" data-vh="dhDel" type="button">Xóa nháp</button>':''}<button class="btn" data-vh="dhClose" type="button">${dhMan.nid?'Đóng':'Hủy'}</button><button class="btn" data-vh="dhSave" type="button">Lưu nháp</button></div></div><div class="of-box" id="of-box">${ofBoxHtml(dhMan)}</div></div>`);
    if(nw){$('#main').scrollIntoView({block:'nearest'});if(innerWidth>860)$('#dh-add').focus({preventScroll:true});}return;}
  const F=dhFil(),src=['fb','tt','lp','web','zl','tc',...Object.keys(MK)];
  vhDraw(`<div class="dh"><div class="dh-h"><div><h1>Quản lí đơn hàng</h1><p class="note">Xem, tra cứu trạng thái và xử lí toàn bộ đơn hàng chốt từ các kênh</p></div><div class="vh-acts"><button class="btn" data-vh="dhXls" type="button">Xuất Excel/PDF</button><button class="btn primary" data-vh="dhNew" type="button">＋ Tạo đơn</button><button class="btn ghost" data-vh="upd" type="button">⟳ Làm mới</button></div></div><div class="dh-tabs" id="dh-tabs">${dhTabs(F)}</div><div class="vh-frow"><input type="text" id="vh-q" value="${esc(vhs.q)}" placeholder="Tìm theo mã đơn, tên khách hàng, SĐT, mã vận đơn, SKU…" aria-label="Tìm đơn hàng" autocomplete="off"><select id="dh-sku" aria-label="Lọc theo SKU">${dhSkuOpt()}</select><select id="dh-st" aria-label="Lọc theo trạng thái">${dhStOpt(F)}</select><select id="dh-src" aria-label="Nguồn đơn"><option value="">Tất cả nguồn</option>${src.map(k=>`<option value="${k}"${vhs.src===k?' selected':''}>${dhSrc(k)}</option>`).join('')}</select><select id="dh-time" aria-label="Thời gian">${[[0,'Tất cả thời gian'],[1,'Hôm nay'],[7,'7 ngày qua'],[30,'30 ngày qua']].map(([k,n])=>`<option value="${k}"${vhs.time===k?' selected':''}>${n}</option>`).join('')}</select></div><div id="dh-body">${dhBody(F)}</div></div>${dhSide()}`);
  dhTabMid();
}
/* Sao chép đơn: điền sẵn khung tạo đơn. Đơn sàn bị che tên, SĐT nên phải nhập lại. */
function dhLine(l){
  const p=dhSp(l)||prod('p4'),v=dhVar(l),x=mkLine(p.id,+l.q,v.size,v.color);
  if(p.var==='txt')x.vt=(/\((.*)\)$/.exec(l.n)||['',''])[1];if(l.p!=null)x.price=l.p;if(l.cond)x.cond=l.cond;if(l.note)x.note=l.note;return x;
}
const dhClone=d=>Object.assign({},d,{adr:Object.assign({},d.adr),lines:d.lines.map(l=>Object.assign({},l)),ed:undefined});
function dhCopy(r){
  if(r.x)return {kind:'man',ch:r.x.ch,d:Object.assign(dhClone(r.x.d),{pre:0,full:false,codM:'',decl:'',ma:'',mtc:''})};
  const san=!!MK[r.ch],src=r.s||r.o||{},d=newDraft({name:san?'':r.name,phone:san?'':r.phone,note:src.note||'',ship:'',lines:(r.o?r.o.lines.map(l=>Object.assign({},l)):r.lines.map(dhLine))});
  if(!san)Object.assign(d,{disc:src.disc||0,coupon:src.coupon||''});
  if(!san)d.adr=Object.assign({p:'',d:'',w:'',s:''},src.adr||parseAddr(r.addr));
  if(src.x)DH_XK.filter(k=>k!=='ma'&&k!=='mtc').forEach(k=>{d[k]=src.x[k];});
  if(d.ptp)d.ship=0;
  if(src.wh)d.wh=src.wh;
  return {kind:'man',ch:'tc',d};
}

const vhKqD=s=>(s.kqx?`<dt>Kết quả xử lí</dt><dd>${vhKqN(s)} ${vhKqP(s)}${s.clm?'<br>Đã khiếu nại '+esc(vhTo(s)):''}</dd>`:'')+(view==='vh-giao'?`<dt>Sales tạo đơn</dt><dd>${esc(s.by)}</dd>`:s.xl?`<dt>Nhân viên xử lí</dt><dd>${esc(s.xl)}</dd>`:'');
function vhInfo(s){return `<dl class="kv"><dt>Đơn</dt><dd>${esc(s.ref)} · ${vhChN(s)}</dd><dt>Người nhận</dt><dd>${esc(s.name)} · ${esc(s.phone)}</dd><dt>Địa chỉ</dt><dd>${esc(s.addr)}</dd><dt>Hàng</dt><dd>${vhGoods(s)}</dd><dt>Thu hộ</dt><dd>${vhPre(s)?'0đ, khách đã thanh toán trước':money(s.cod)}</dd>${s.x&&s.x.kt?`<dt>Đóng gói</dt><dd>${s.x.kt}</dd>`:''}${vhKqD(s)}${s.note?`<dt>Ghi chú</dt><dd>${esc(s.note)}</dd>`:''}</dl>`;}

/* ===== Gói cao: Xử lí hàng xuất ===== */
function vhSteps(names,at,to){to=to||at;return `<ol class="vh-steps">${names.map((n,i)=>`<li class="${i<at?'done':i<=to?'now':''}"${i===at?' aria-current="step"':''}><i>${i<at?'✓':i+1}</i>${n}</li>`).join('')}</ol>`;}
function vhCam(s,kind){
  const on=vhRec&&vhRec.code===s.code&&vhRec.kind===kind,v=kind==='dong'?s.vid:s.vid2;
  return `<div class="cam${on?' on':''}"><span class="cam-t">${kind==='dong'?'Camera bàn đóng gói':'Camera bàn khui hàng'} (mô phỏng)</span>${on?`<span class="cam-r"><i></i>Đang quay <b id="vh-rec">${vhDur(Math.floor((Date.now()-vhRec.t)/1000))}</b></span>`:''}<span class="cam-c">${on?(kind==='dong'?'Đóng gói và dán bill trước camera':'Khui kiện hàng và xem từng món trước camera'):v?`Video đã lưu, dài ${vhDur(v.dur)}<br><button class="btn" data-vh="play" data-v="${v.id}" type="button">Xem video</button> <button class="btn" data-vh="dl" data-v="${v.id}" type="button">Tải về</button>`:'Chưa có video'}</span><span class="cam-s">${esc(s.code)} · ${mkFmt(on||!v?Date.now():v.ts)}</span></div>`;
}
const vhVb=v=>v?`<button class="of-link" data-vh="play" data-v="${v.id}" type="button">Xem</button> · <button class="of-link" data-vh="dl" data-v="${v.id}" type="button">Tải về</button>`:'';
const vhFile=v=>`${v.code}_${v.kind==='dong'?'dong-goi':'khui-hang'}.mp4`;
const vhBusyHtml=()=>`<div class="flag">Đang quay video cho ${esc(vhRec.code)}. Lưu hoặc bỏ video đó trước. <button class="of-link" data-vh="back" type="button">Quay lại đơn đang quay</button></div>`;
/* Dòng trong danh sách hàng xuất: vận đơn | khách và hàng | trạng thái */
const vhXLi=s=>`<button class="li vh-xli${s.code===vhs.sel[view]?' cur':''}" data-vh="sel" data-v="${esc(s.code)}" type="button"><span><span class="code">${esc(s.code)}</span><small>${esc(s.car)} · ${vhChN(s)}</small></span><span><b>${esc(s.name)}</b><small>${vhGoods(s)}</small>${view==='vh-hoan'&&s.why?`<small>Lý do: ${esc(s.why)}</small>`:''}${view==='vh-hoan'&&vhKnG(s)?`<small class="c-warn">Đang khiếu nại ${esc(vhTo(s))}</small>`:''}</span><span>${vhPill(s)}</span></button>`;
function vhXuatList(){const f=vhs.f['vh-xuat'];return vhShips.filter(s=>s.st==='xuat'&&(f==='all'||vhStep(s)===+f)&&vhFind(s)).sort((a,b)=>vhStep(a)-vhStep(b));}
function vhScanBar(kind){
  if(vhRec&&vhRec.kind!==(kind||'dong'))return vhBusyHtml();
  const on=!!vhRec;
  return `<div class="vh-scan${on?' on':''}"><input type="text" id="vh-q" value="${esc(vhs.q)}" placeholder="${on?'Quét lại để kết thúc':'Quét hoặc nhập mã vận đơn'}" aria-label="${on?'Quét lại mã đang quay để kết thúc':'Quét hoặc nhập mã vận đơn, nhấn Enter để quay'}" autocomplete="off">${on?'<button class="btn danger" data-vh="recSave" type="button">■ Kết thúc, lưu video</button><button class="btn ghost" data-vh="recDrop" type="button">Bỏ video</button>':'<button class="btn primary" data-vh="scan" type="button">● Xác nhận quay</button>'}</div>`;
}
function vhRecStart(code,kind){vhRec={code,kind,t:Date.now()};clearInterval(vhTick);vhTick=setInterval(()=>{const el=$('#vh-rec');if(el&&vhRec)el.textContent=vhDur(Math.floor((Date.now()-vhRec.t)/1000));},500);}
/* Kiện hoàn: đúng mã vận đơn, mã đơn, hoặc mã gốc của kiện giao 1 phần (…-H) */
const vhHoanFind=q=>{const p=vhShips.filter(x=>VH_BACK.includes(x.st));return p.find(x=>x.code.toLowerCase()===q)||p.find(x=>x.code.toLowerCase()===q+'-h')||p.find(x=>x.ref.toLowerCase()===q);};
/* Quét mã hoặc gõ đủ mã rồi Enter / Xác nhận quay. Chỉ nhận đúng mã, không đoán, để video không gắn nhầm đơn. */
function vhScan(){
  const el=$('#vh-q');if(!el)return;const t=el.value.trim(),q=t.toLowerCase(),clr=()=>{vhs.q='';el.value='';};
  if(!q)return toast(vhRec?'Quét lại mã đang quay, hoặc bấm Kết thúc.':'Quét hoặc nhập mã vận đơn trước.');
  const H=view==='vh-hoan',s=H?vhHoanFind(q):vhShips.find(x=>x.code.toLowerCase()===q||(x.ref.toLowerCase()===q&&!x.code.endsWith('-H')));
  if(vhRec){clr();
    if(!s||s.code!==vhRec.code){renderVh();return toast(`Đang quay ${vhRec.code}. Kết thúc video này rồi mới quét đơn khác.`);}
    if(Date.now()-vhRec.t<3000)return renderVh(); /* máy quét đọc lặp 2 lần */
    return document.querySelector('[data-vh="recSave"]').click();}
  if(!s){el.focus();el.select();return toast(`Không thấy mã ${t}${H?' trong hàng hoàn':''}. Kiểm tra lại, cần nhập đủ mã.`);} /* bôi đen để lần quét sau ghi đè */
  clr();
  if(H){ /* quét là kiện đã tới kho: tự nhận hàng rồi quay */
    if(s.st==='dang_hoan'){s.st='ve_kho';vhLog(s,'Hàng hoàn đã về kho');}
    vhs.sel[view]=s.code;vhs.f[view]=Object.keys(VH_HF).find(k=>VH_HF[k].includes(s.st));
    if(s.st==='ve_kho'&&!s.vid2){vhRecStart(s.code,'khui');toast(`Đang ghi hình khui hàng ${s.code}.`);}
    else toast(`Đơn ${s.code} đã có video khui hàng.`);
    return renderVh();}
  if(s.st!=='xuat'){renderVh();return toast(`Đơn ${s.code} đã xuất rồi. Video nằm trong đơn ${s.ref}.`);}
  vhs.f[view]='all';vhs.sel[view]=s.code;
  if(!s.printed)toast(`Đơn ${s.code} chưa in bill. In bill trước rồi quét để quay.`);
  else if(s.vid)toast(`Đơn ${s.code} đã có video, sẵn sàng xuất.`);
  else{vhRecStart(s.code,'dong');toast(`Đang ghi hình đơn ${s.code}.`);}
  renderVh();
}
function vhXuat(){
  if(vhRec&&vhRec.kind==='dong')vhs.sel[view]=vhRec.code;
  const all=vhShips.filter(s=>s.st==='xuat'),n=k=>all.filter(s=>vhStep(s)===k).length,list=vhXuatList(),s=vhPickSel(list);
  let h='<div class="work vh vh-x">';
  const ds=`<div class="col"><div class="col-h"><span>Danh sách đơn hàng</span>${n(0)?`<button class="btn" data-vh="printAll" type="button">In ${n(0)} bill chưa in</button>`:''}</div><div class="filters">${vhChips([['all','Tất cả',all.length],['0','Chờ in bill',n(0)],['1','Chờ quay video',n(1)],['3','Chờ xuất',n(3)]])}</div><div class="list" id="vh-list" data-keep="l">${list.map(vhXLi).join('')||'<div class="empty">Không có đơn nào ở mục này.</div>'}</div></div>`;
  if(!s)h+=`<div class="col vh-main"><div class="detail">${vhScanBar()}<div class="empty">Chưa có đơn cần xuất.</div></div></div>`;
  else{
    const out=s.st!=='xuat',k=out?4:vhStep(s),on=vhRec&&vhRec.code===s.code&&vhRec.kind==='dong';
    let act='';
    if(out)act=`<div class="flag ok">Đã xuất cho ${esc(s.car)}. Theo dõi tiếp ở Đơn hàng.</div><div class="vh-acts"><button class="btn primary" data-vh="next" type="button">Đơn tiếp theo</button></div>`;
    else if(k===0)act=`<div class="vh-acts"><button class="btn primary" data-vh="print1" data-v="${esc(s.code)}" type="button">In bill</button><span class="note">In bill xong mới quay video đóng gói.</span></div>`;
    else if(k===1)act=vhRec?'':`<div class="vh-acts"><button class="btn" data-vh="rec" data-v="dong" type="button">Quay đơn đang mở</button><button class="btn ghost" data-vh="print1" data-v="${esc(s.code)}" type="button">In lại bill</button></div>`;
    else act=`<div class="vh-acts"><button class="btn primary" data-vh="out1" data-v="${esc(s.code)}" type="button">Xuất cho ${esc(s.car)}</button><button class="btn ghost" data-vh="next" type="button">Đơn tiếp theo</button></div>`;
    h+=`<div class="col vh-main"><div class="col-h"><span>${esc(s.ref)} · ${vhChN(s)} · ${esc(s.name)}</span>${vhPill(s)}</div><div class="detail" data-keep="d">${vhScanBar()}${vhSteps(['In bill','Quay video đóng gói','Dán bill','Xuất cho ĐVVC'],k,on?2:0)}${act}${vhCam(s,'dong')}<div class="tbl-wrap"><table><thead><tr><th>Hàng cần đóng</th><th>SL</th></tr></thead><tbody>${s.lines.map(l=>`<tr><td>${esc(l.n)}${l.nt?`<small class="vh-nt">${esc(l.nt)}</small>`:''}</td><td class="num"><b>${l.q}</b></td></tr>`).join('')}</tbody></table></div></div></div>`;
  }
  h+=ds;
  const g={};for(const x of all)(g[x.car]=g[x.car]||[]).push(x);
  h+=`<div class="col form" data-keep="r"><div class="form-h"><b>Xuất cho đơn vị vận chuyển</b></div>${Object.keys(g).sort().map(c=>{const r=g[c].filter(x=>vhStep(x)===3).length;return `<div class="vh-car"><div><b>${esc(c)}</b><small>${r}/${g[c].length} đơn sẵn sàng</small></div><button class="btn${r?' primary':''}" data-vh="outCar" data-v="${esc(c)}" type="button"${r?'':' disabled'}>Xuất ${r} đơn</button></div>`;}).join('')||'<div class="hint">Không còn đơn nào chờ xuất.</div>'}${s?`<div class="of-sec"><div class="of-sec-h"><b>Thông tin bill</b></div>${vhInfo(s)}</div>`:''}</div></div>`;
  vhDraw(h);
  if(s&&vhs.xl!==s.code){vhs.xl=s.code;const l=$('#vh-list'),c=l.querySelector('.cur');if(c){const a=c.getBoundingClientRect(),b=l.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)l.scrollTop+=a.top-b.top-(b.height-a.height)/2;}}
}

/* ===== Gói cao: Xử lí đơn hàng giao (CSKH) ===== */
/* Chỉ đơn giao thất bại. tb1, tb2: đúng 1, 2 lần. tb3: từ 3 lần. Thất bại nhiều lần nhất xếp trước. */
/* Kết quả xử lí (s.kqx): 'hoan' = đồng ý chuyển hoàn, 'giao' = khách chịu nhận, yêu cầu giao tiếp.
   Đồng ý hoàn mà hoàn: hợp lí. Yêu cầu giao tiếp mà khách nhận được: hợp lí; lại thất bại hoặc bị hoàn: không hợp lí, hiện tick khiếu nại hãng. */
const VH_BACK=['dang_hoan','ve_kho','kn','xong'];
const vhSai=s=>s.kqx==='giao'&&(s.st==='that_bai'||VH_BACK.includes(s.st));
const vhDung=s=>s.kqx==='giao'?['da_giao','giao_1p'].includes(s.st):s.kqx==='hoan'&&VH_BACK.includes(s.st);
const vhTo=s=>vhSan(s)?MK[s.ch].n:s.car;
const vhKqN=s=>s.kqx==='hoan'?'Đồng ý chuyển hoàn':s.kqx==='giao'?'Yêu cầu giao tiếp'+(s.lyd?': '+esc(s.lyd[0].toLowerCase()+s.lyd.slice(1)):''):'';
/* Thanh hiệu quả. Đếm theo đơn, mỗi đơn một kết quả mới nhất.
   s.gtn: đơn đã từng yêu cầu giao tiếp. Khách nhận: ok. Lại thất bại hoặc bị hoàn: bad. Đã đồng ý chuyển hoàn (kqx 'hoan'): không đưa vào thanh.
   s.kn: đơn đã từng khiếu nại ('cho' | 'ok' | 'bad'). Đang 'cho' mà khách nhận được thì ok, giao tiếp lại hỏng thì bad. */
const vhGtR=s=>!s.gtn||s.kqx==='hoan'?'':vhSai(s)?'bad':vhDung(s)?'ok':'cho';
const vhKnR=s=>s.kqx==='hoan'?'':s.kn!=='cho'?s.kn||'':['da_giao','giao_1p'].includes(s.st)?'ok':s.clm||(s.kqx==='giao'&&!vhSai(s))?'cho':'bad';
function vhGtN(s){const k=vhKnR(s);if(k)s.kn=k==='bad'?'bad':'cho';s.gtn=1;}
const VH_NV=['Ngọc Mai (CSKH)','Đức Anh (CSKH)',...new Set(Object.values(DH_NV))];
const vhNvTd=s=>{const m=/^(.*) ((.*))$/.exec(s.xl||'');return m?`${esc(m[1])}<small>${esc(m[2])}</small>`:'<span class="note">Chưa có</span>';};
const vhNvSel=s=>`<div class="of-fl"><label for="vh-nv">Nhân viên xử lí</label><select id="vh-nv"><option value=""${s.xl?' disabled':''}>Chưa có</option>${VH_NV.map(n=>`<option${s.xl===n?' selected':''}>${esc(n)}</option>`).join('')}</select></div>`;
/* Kết quả khiếu nại chọn trong bảng. giao: hãng giao lại, đơn đang hoàn quay về Chờ giao lại, khách nhận được mới tính thành công.
   den, mien (s.knd): hãng đền bù hoặc miễn cước, hàng vẫn về kho, tính thành công. Hàng đã về kho thì không còn lựa chọn giao lại. */
const vhKnO=s=>[['cho','Chờ trả lời'],...(['that_bai','dang_hoan'].includes(s.st)?[['giao','Hãng giao lại']]:[]),['den','Hãng đền bù'],['mien','Hãng miễn cước'],['bad','Thất bại']];
const VH_KNR=[['cho','Chờ trả lời'],['ok','Thành công'],['bad','Thất bại']];
/* Mỗi số là một bộ lọc 'gt:…' hoặc 'kn:…' (all, ok, bad, cho, kq = đã có kết quả). Bấm lần nữa thì về Tất cả. */
const vhHqIn=(s,f)=>{const [g,k]=f.split(':'),r=(g==='gt'?vhGtR:vhKnR)(s);return !!r&&(k==='all'||(k==='kq'?r!=='cho':r===k));};
function vhHq(){
  const S=vhShips.filter(s=>!vhs.car||s.car===vhs.car);
  const g=(n,p)=>{const c=k=>S.filter(s=>vhHqIn(s,p+':'+k)).length,d=c('kq');
    const b=(k,t,v,cl)=>{const f=p+':'+k,on=vhs.f['vh-giao']===f;return `<button class="${cl||''}${on?' on':''}" data-vh="f" data-v="${on?'all':f}" type="button" aria-pressed="${on}">${t} <b>${v}</b></button>`;};
    return `<div role="group" aria-label="${n}">${b('all',n,c('all')+' đơn','vh-hn')}${b('ok','Thành công',c('ok'),'ok')}${b('bad','Thất bại',c('bad'),'bad')}${b('cho','Đang chờ',c('cho'))}${b('kq','Hiệu quả',d?Math.round(c('ok')/d*100)+'%':'–')}</div>`;};
  return `<div class="vh-hq">${g('Yêu cầu giao tiếp','gt')}${g('Đã khiếu nại','kn')}</div>`;
}
/* Dòng phụ ở cột Kết quả xử lí, khi đơn không còn tick khiếu nại */
const vhHqS=s=>(vhKnR(s)&&!(vhSai(s)&&s.clm)?`<small>Đã khiếu nại ${esc(vhTo(s))}: ${s.kng&&vhKnR(s)==='cho'?'hãng giao lại, chờ khách nhận':VH_KNR.find(x=>x[0]===vhKnR(s))[1].toLowerCase()}</small>`:'');
/* Lí do yêu cầu giao tiếp và nơi gửi. Yêu cầu gửi sang Allship qua tin nhắn liên kết hai hệ thống, hoặc Zalo. */
const VH_LY=[['fake','Shipper fake fail, không gọi khách'],['sdt','Sai số điện thoại, đã yêu cầu đổi'],['khac','Lí do khác']];
const vhNoi=s=>s.via==='tt'?s.car:'Allship'; /* đơn đi trực tiếp thì yêu cầu gửi thẳng hãng */
const VH_VIA=[['lk','Tin nhắn liên kết'],['zalo','Zalo']];
const vhLy=r=>r.ly==='khac'?r.lyt.trim():(VH_LY.find(x=>x[0]===r.ly)||['',''])[1];
function vhLyHtml(s){const r=vhRq(s);
  return `<div class="of-sec of-first"><div class="of-sec-h"><b>Lí do yêu cầu giao tiếp</b></div><div class="chips">${VH_LY.map(([k,n])=>`<button class="chip${r.ly===k?' on':''}" data-vh="ly" data-v="${k}" type="button" aria-pressed="${r.ly===k}">${n}</button>`).join('')}</div>${r.ly==='khac'?`<input type="text" id="vh-lyt" data-vhr="lyt" value="${esc(r.lyt)}" placeholder="VD: khách hẹn giao buổi tối" aria-label="Lí do khác" autocomplete="off">`:''}</div>`;}
function vhDvTxt(s){
  const r=vhRq(s),o=r.on,c=[`Đơn ${s.code} (${s.ref}), ${s.car}`,`Khách chịu nhận, yêu cầu giao tiếp ${VH_DAY[r.day]}`,'Lí do: '+(vhLy(r)||(s.st==='that_bai'?'':s.lyd)||'…')];
  if(o.recv)c.push(`Người nhận: ${r.name.trim()}, ${r.phone.trim()}`);else if(r.ly==='sdt')c.push('SĐT đúng: '+s.phone);
  if(o.addr)c.push('Địa chỉ mới: '+addrText(r.adr));
  if(o.part)c.push(`Giao 1 phần ${r.part.reduce((a,b)=>a+(+b||0),0)}/${vhMax(s)} món, thu ${money(r.pcod==null?vhPartCod(s,r):r.pcod)}`);else if(o.cod)c.push('COD mới: '+money(r.cod));
  if(o.note&&r.note.trim())c.push('Ghi chú: '+r.note.trim());
  return c.join('. ')+'.';
}
const vhKqP=s=>vhSai(s)?'<span class="pill new">Không hợp lí</span>':vhDung(s)?'<span class="pill ok">Hợp lí</span>':'<span class="pill">Chờ kết quả</span>';
const vhKnCk=s=>vhSai(s)?`<label class="vh-kn"><input type="checkbox" class="vh-ck" data-vhkn="${esc(s.code)}"${s.clm?' checked':''}>${s.clm?'Đã khiếu nại':'Khiếu nại'} ${esc(vhTo(s))}</label>${s.clm?`<select class="vh-knr" data-vhkq="${esc(s.code)}" aria-label="Kết quả khiếu nại đơn ${esc(s.ref)}">${vhKnO(s).map(([k,n])=>`<option value="${k}"${(s.kn==='ok'?s.knd||'den':s.kn)===k?' selected':''}>${n}</option>`).join('')}</select>`:''}`:'';
const vhTbIn=(s,f)=>f.includes(':')?vhHqIn(s,f):f==='kn'?vhSai(s):f==='all'?s.st==='that_bai'||(vhSai(s)&&!s.clm):s.st==='that_bai'&&Math.min(3,s.fails)===+f[2];
function vhGiaoList(f){f=f||vhs.f['vh-giao'];return vhShips.filter(s=>vhTbIn(s,f)&&(!vhs.why||s.why===vhs.why)&&vhFind(s)).sort((a,b)=>(f==='kn'?!!a.clm-!!b.clm:f.includes(':')?(b.st==='that_bai')-(a.st==='that_bai')||!!(vhSai(b)&&!b.clm)-!!(vhSai(a)&&!a.clm):0)||b.fails-a.fails||vhLast(a)-vhLast(b));}
const vhMsgPill=s=>s.st!=='that_bai'?'':s.wait==='rep'?'<span class="pill ok">Khách đã trả lời</span>':s.wait==='sent'?'<span class="pill">Đã nhắn, chờ trả lời</span>':'';
const vhVia=s=>vhSan(s)?'chat '+MK[s.ch].n:{fb:'Facebook',tt:'TikTok',zl:'Zalo OA'}[s.ch]||'SMS';
const vhFill=(t,s)=>t.replace(/\{ten\}/g,s.name).replace(/\{hang\}/g,s.car).replace(/\{don\}/g,s.ref).replace(/\{ma\}/g,s.code);
function vhBulk(L){
  const k=L.filter(s=>vhs.pick.has(s.code)).length,n=L.filter(s=>s.st==='that_bai'&&!s.wait).length;
  return k?`<b>Đã chọn ${k} đơn</b><button class="btn primary" data-vh="bulk" type="button">Nhắn ${k} khách đã chọn</button><button class="btn ghost" data-vh="unpick" type="button">Bỏ chọn</button>`:`<span>${L.length} đơn</span>${n?`<button class="btn" data-vh="bulk" type="button">Nhắn ${n} khách chưa nhắn</button>`:''}`;
}
function vhRq(s){
  if(!s.rq){s.rq={on:{},name:s.name,phone:s.phone,adr:Object.assign({p:'',d:'',w:'',s:''},s.adr||parseAddr(s.addr)),cod:String(s.cod),part:s.lines.map(l=>l.q),pcod:null,day:1,note:'',ly:s.st==='that_bai'&&s.why===VH_WHY[1]?'sdt':'',lyt:'',via:'lk'};
    if(s.st==='that_bai'){if(s.why===VH_WHY[1])s.rq.on.recv=1;if(s.why===VH_WHY[2])s.rq.on.addr=1;if(s.why===VH_WHY[4]&&vhMax(s)>1)s.rq.on.part=1;}}
  return s.rq;
}
const vhMax=s=>s.lines.reduce((t,l)=>t+l.q,0);
const vhPartCod=(s,r)=>Math.max(0,s.cod-s.lines.reduce((t,l,i)=>t+l.p*(l.q-(+r.part[i]||0)),0));
const VH_DAY=['hôm nay','ngày mai','ngày kia'];
function vhGiaoForm(s){
  if(['da_giao','giao_1p'].includes(s.st))return `<div class="flag ok">${VH_ST[s.st][0]}.</div>`;
  const sai=vhSai(s)?`<div class="flag"><b>Không hợp lí.</b> Khách chịu nhận, đã yêu cầu giao tiếp nhưng ${s.st==='that_bai'?'vẫn giao thất bại':'đơn bị hoàn'}.${vhKnCk(s)}</div>`:'';
  if(!['that_bai','giao_lai','dang_giao'].includes(s.st))return sai+`<div class="flag">${s.st==='xong'?'Đơn hoàn đã xử lí xong.':'Đơn chuyển hoàn. Nhận và khui hàng ở Xử lí hàng hoàn.'}</div>`;
  const fail=s.st==='that_bai';
  let k=sai;
  if(fail){
    k+=`<div class="vh-kq" role="group" aria-label="Kết quả xử lí">${[['hoan','Đồng ý chuyển hoàn','Khách không nhận nữa'],['giao','Yêu cầu giao tiếp','Khách chịu nhận hàng']].map(([v,n,t])=>`<button class="${vhs.kx===v?'on':''}" data-vh="kx" data-v="${v}" type="button" aria-pressed="${vhs.kx===v}"><b>${n}</b><small>${t}</small></button>`).join('')}</div>`;
    if(!vhs.kx)return k;
    if(vhs.kx==='hoan')return k+`<div class="hint">${vhSan(s)?'Xác nhận hoàn trên '+MK[s.ch].n+' trước, rồi lưu kết quả ở đây.':esc(s.car)+' dừng giao và trả hàng về kho.'} Đơn hoàn về là hợp lí, không khiếu nại.</div><button class="btn primary of-go" data-vh="backOk" type="button">Xác nhận chuyển hoàn</button>`;
    k+=vhLyHtml(s);
  }
  if(vhSan(s))return k+`<div class="flag">Đơn ${MK[s.ch].n}: đổi người nhận, địa chỉ, COD phải làm trên ${MK[s.ch].n}.</div>${fail?'<button class="btn primary of-go" data-vh="sanOk" type="button">Đã xử lí, chờ giao lại</button>':''}`;
  const r=vhRq(s),o=r.on,T=[['recv','Người nhận, SĐT'],['addr','Địa chỉ'],['cod','COD'],['part','Giao 1 phần (GH1P)'],['note','Ghi chú shipper']].filter(t=>t[0]!=='part'||vhMax(s)>1);
  let h=k+(s.st==='giao_lai'?`<div class="flag ok">Đã gửi yêu cầu, chờ ${esc(s.car)} giao lại ${esc(s.again||'')}. Cần đổi thêm thì gửi tiếp bên dưới.</div>`:'');
  if(s.st!=='dang_giao')h+=`<div class="of-sec"><div class="of-sec-h"><b>Giao tiếp</b></div><div class="chips">${VH_DAY.map((n,i)=>`<button class="chip${r.day===i?' on':''}" data-vh="day" data-v="${i}" type="button" aria-pressed="${r.day===i}">${n[0].toUpperCase()+n.slice(1)}</button>`).join('')}</div></div>`;
  h+=`<div class="of-sec${s.st==='dang_giao'?' of-first':''}"><div class="of-sec-h"><b>Đổi thông tin (nếu cần)</b></div><div class="chips">${T.map(([k,n])=>`<button class="chip${o[k]?' on':''}" data-vh="tog" data-v="${k}" type="button" aria-pressed="${!!o[k]}"${k==='cod'&&o.part?' disabled':''}>${n}</button>`).join('')}</div>`;
  if(o.recv)h+=`<div class="of-g2"><div class="of-fl"><label for="vh-name">Tên người nhận</label><input type="text" id="vh-name" data-vhr="name" value="${esc(r.name)}" autocomplete="off"></div><div class="of-fl"><label for="vh-phone">Số điện thoại</label><input type="text" id="vh-phone" data-vhr="phone" value="${esc(r.phone)}" inputmode="tel" autocomplete="off"></div></div>`;
  if(o.addr){const a=r.adr,P=ADMIN.find(x=>x.n===a.p),D=a.lv===2?{w:ADM2[a.p]||[]}:P&&P.d.find(x=>x.n===a.d);
    h+=`<div class="of-g2"><select id="vh-p" data-vha="p" aria-label="Tỉnh / Thành phố"><option value="">Tỉnh / Thành phố</option>${ADMIN.map(x=>`<option${x.n===a.p?' selected':''}>${esc(x.n)}</option>`).join('')}</select><select id="vh-d" data-vha="d"${a.lv===2?' hidden':''} aria-label="Quận / Huyện"${P?'':' disabled'}><option value="">Quận / Huyện</option>${P?P.d.map(x=>`<option${x.n===a.d?' selected':''}>${esc(x.n)}</option>`).join(''):''}</select><select id="vh-w" data-vha="w" aria-label="Phường / Xã"${D?'':' disabled'}><option value="">Phường / Xã</option>${D?D.w.map(x=>`<option value="${esc(x)}"${x===a.w?' selected':''}>${esc(wardLabel(x))}</option>`).join(''):''}</select><input type="text" id="vh-s" data-vhr="s" value="${esc(a.s)}" placeholder="Số nhà, tên đường" aria-label="Số nhà, tên đường" autocomplete="off"></div>`;}
  if(o.cod&&!o.part)h+=`<div class="of-fl"><label for="vh-cod">COD mới (hiện tại ${money(s.cod)})</label><input id="vh-cod" type="number" min="0" step="1000" data-vhr="cod" value="${esc(r.cod)}"></div>`;
  if(o.part)h+=`<div class="vh-part"><small>Số lượng khách nhận, phần còn lại hoàn về kho</small>${s.lines.map((l,i)=>`<div><label for="vh-p${i}">${esc(l.n)} (đặt ${l.q})</label><input id="vh-p${i}" type="number" min="0" max="${l.q}" step="1" data-vhp="${i}" value="${esc(r.part[i])}"></div>`).join('')}<div><label for="vh-pcod">COD thu của khách</label><input id="vh-pcod" type="number" min="0" step="1000" data-vhr="pcod" value="${r.pcod==null?vhPartCod(s,r):esc(r.pcod)}"></div>${!vhPre(s)?'':'<small>Khách đã thanh toán trước: hoàn tiền phần không nhận.</small>'}</div>`;
  if(o.note)h+=`<div class="of-fl"><label for="vh-note">Ghi chú cho shipper</label><input type="text" id="vh-note" data-vhr="note" value="${esc(r.note)}" placeholder="VD: gọi số phụ, gửi bảo vệ" autocomplete="off"></div>`;
  h+=`</div><div class="of-sec"><div class="of-sec-h"><b>Gửi sang ${esc(vhNoi(s))} qua</b></div><div class="chips">${VH_VIA.map(([v,n])=>`<button class="chip${r.via===v?' on':''}" data-vh="via" data-v="${v}" type="button" aria-pressed="${r.via===v}">${n}</button>`).join('')}</div><div class="vh-pv" id="vh-pv">${esc(vhDvTxt(s))}</div></div><button class="btn primary of-go" data-vh="send" type="button">Gửi ${esc(vhNoi(s))}: giao tiếp ${VH_DAY[r.day]}</button>`;
  return h;
}
/* Bảng giống màn hình Đơn hàng. Bấm Xử lí thì mở khung bên phải. */
const VH_GT=[['all','Tất cả'],['tb1','Giao thất bại lần 1'],['tb2','Giao thất bại lần 2'],['tb3','Giao thất bại từ 3 lần'],['kn','Khiếu nại ĐVVC']];
const vhGiaoTabs=()=>VH_GT.map(([k,n])=>`<button class="${vhs.f['vh-giao']===k?'on':''}" data-vh="f" data-v="${k}" type="button" aria-pressed="${vhs.f['vh-giao']===k}">${n} <b>${vhGiaoList(k).length}</b></button>`).join('');
function vhGiaoRow(s){
  const f=s.st==='that_bai',sub=f?'Lần '+s.fails+': '+esc(s.why):s.st==='giao_lai'&&s.again?'Giao lại '+esc(s.again):s.clm&&s.kn==='ok'&&VH_BACK.includes(s.st)?(s.knd==='mien'?'Hãng miễn cước':'Hãng đền bù')+', hàng vẫn về kho':'',live=['that_bai','giao_lai','dang_giao'].includes(s.st);
  return `<tr><td><input type="checkbox" class="vh-ck" data-vhc="${esc(s.code)}"${vhs.pick.has(s.code)?' checked':''}${f?'':' disabled'} aria-label="Chọn đơn ${esc(s.ref)}"></td><td><button class="linkbtn" data-vh="sel" data-v="${esc(s.code)}" type="button">${esc(s.ref)}</button><small>${s.ts?mkFmt(s.ts):''}</small><small>${vhChN(s)}</small></td><td>${esc(s.name)}<small>${esc(s.phone)}</small></td><td class="dh-ad">${esc(s.addr)}</td><td>${s.lines.map(l=>esc(l.n)+'&nbsp;×&nbsp;'+esc(l.q)).join('<br>')}</td><td class="num dh-r"><b>${money(s.cod)}</b></td><td class="vh-sh">${s.sh?`${esc(s.sh[0])}<small>${esc(s.sh[1])}</small>`:'<span class="note">Chưa có</span>'}</td><td><span class="code">${esc(s.code)}</span><small>${esc(s.car)}</small></td><td><span class="pill ${VH_ST[s.st][1]}">${VH_ST[s.st][0]}</span>${sub?`<small>${sub}</small>`:''}${vhMsgPill(s)}</td><td class="vh-kr">${s.kqx?`${vhKqP(s)}<small>${vhKqN(s)}</small>${vhHqS(s)}${vhKnCk(s)}`:'<span class="note">Chưa xử lí</span>'}${s.xl?`<small class="vh-nv2">NV: ${esc(s.xl)}</small>`:''}</td><td class="vh-nv">${vhNvTd(s)}</td><td class="dh-act"><button class="btn${f?' primary':''}" data-vh="sel" data-v="${esc(s.code)}" type="button">${live?'Xử lí':'Xem'}</button></td></tr>`;
}
function vhGiaoBody(){
  const L=vhGiaoList(),P=dhPage(L),T=P.filter(s=>s.st==='that_bai');
  return `<div class="vh-acts dh-bulk" id="vh-btns">${vhBulk(L)}</div><div class="dh-tbl" data-keep="t" tabindex="0" aria-label="Danh sách đơn hàng giao"><table><thead><tr><th><input type="checkbox" class="vh-ck" data-vhc="*"${T.length&&T.every(s=>vhs.pick.has(s.code))?' checked':''}${T.length?'':' disabled'} aria-label="Chọn cả trang"></th><th>Mã đơn hàng</th><th>Khách hàng</th><th>Địa chỉ</th><th>Sản phẩm</th><th class="dh-r">Thu hộ</th><th class="vh-sh">Shipper</th><th>Vận đơn</th><th>Trạng thái</th><th>Kết quả xử lí</th><th class="vh-nv">NV xử lí</th><th class="dh-act">Thao tác</th></tr></thead><tbody id="vh-rows">${P.map(vhGiaoRow).join('')||'<tr><td colspan="12"><div class="empty">Không có đơn nào.</div></td></tr>'}</tbody></table></div>${dhFoot(L,P)}`;
}
function vhGiaoSide(){
  const s=vhGet(vhs.sel['vh-giao']);if(!s)return '';
  const live=['that_bai','giao_lai','dang_giao'].includes(s.st),toS=vhs.to==='ship'&&s.sh;
  const tpl=toS?VH_SHIPTPL:s.st==='that_bai'&&VH_ASK[s.why]?[VH_ASK[s.why][0]]:['Chào {ten}, đơn {don} đang được {hang} giao, mình để ý điện thoại giúp shop nhé.'];
  let h=`<div class="dh-sh"><span class="vh-acts"><b>Đơn ${esc(s.ref)}</b>${vhPill(s)}</span><button class="btn" data-vh="dhClose" type="button">Đóng</button></div>${s.st==='that_bai'?`<div class="flag"><b>${esc(s.why)}</b>. Đã giao ${s.fails} lần${s.fails>=3?', hãng sắp chuyển hoàn':''}.</div>`:''}${s.wait==='rep'?`<div class="flag ok">${esc(s.log.filter(x=>x[2]==='rep').pop()[1])}</div>`:''}`;
  h+=`<div class="vh-gg"><div><div class="vh-two"><div><small>Khách</small><b>${esc(s.name)}</b><span>${esc(s.phone)}</span>${vhSan(s)?'<small>Sàn che số điện thoại</small>':'<button class="btn" data-vh="call" data-v="k" type="button">☎ Gọi khách</button>'}</div><div><small>Shipper ${esc(s.car)}</small>${s.sh?`<b>${esc(s.sh[0])}</b><span>${esc(s.sh[1])}</span><button class="btn" data-vh="call" data-v="s" type="button">☎ Gọi shipper</button>`:'<span>Hãng chưa gửi thông tin shipper</span>'}</div></div>`;
  if(live)h+=`<div class="vh-msg"><div class="chips" role="group" aria-label="Người nhận tin"><button class="chip${toS?'':' on'}" data-vh="to" data-v="khach" type="button" aria-pressed="${!toS}">Nhắn khách qua ${esc(vhVia(s))}</button>${s.sh?`<button class="chip${toS?' on':''}" data-vh="to" data-v="ship" type="button" aria-pressed="${!!toS}">Nhắn shipper</button>`:''}</div><div class="vh-tpl">${tpl.map(t=>`<button class="of-link" data-vh="tpl" data-v="${esc(vhFill(t,s))}" type="button">${esc(vhFill(t,s))}</button>`).join('')}</div><div class="reply-row"><input type="text" id="vh-txt" value="${esc(vhs.txt)}" placeholder="${toS?'Nhắn shipper '+esc(s.sh[0]):'Nhắn '+esc(s.name)}…" aria-label="Nội dung tin nhắn" autocomplete="off"><button class="btn" data-vh="msg" type="button">Gửi</button></div></div>`;
  h+=`<div class="hist" id="vh-hist">${vhHist(s)}</div></div><div class="form"><div class="form-h"><b>Kết quả xử lí</b></div>${vhNvSel(s)}${vhGiaoForm(s)}${vhInfo(s)}</div></div>`;
  return `<div class="dh-back"></div><aside class="dh-side vh vh-gs" data-keep="r" aria-label="Xử lí đơn ${esc(s.ref)}">${h}</aside>`;
}
function vhGiao(){
  const all=vhShips.filter(s=>s.st==='that_bai'||vhSai(s)||s.gtn||s.kn);
  vhDraw(`<div class="dh"><div class="dh-h"><div><h1>Xử lí đơn hàng giao</h1><p class="note">Các đơn giao thất bại cần xử lí với khách và hãng</p></div><div class="vh-acts"><button class="btn" data-vh="upd" type="button">⟳ Cập nhật từ hãng</button></div></div><div class="dh-tabs" id="dh-tabs">${vhGiaoTabs()}</div>${vhHq()}<div class="vh-frow"><input type="text" id="vh-q" value="${esc(vhs.q)}" placeholder="Tìm theo mã đơn, tên khách hàng, SĐT, mã vận đơn…" aria-label="Tìm đơn hàng giao" autocomplete="off"><select id="vh-why" aria-label="Lọc theo lý do thất bại"><option value="">Mọi lý do thất bại</option>${VH_WHY.map(w=>{const n=all.filter(x=>x.why===w&&vhTbIn(x,vhs.f[view])).length;return `<option value="${w}"${vhs.why===w?' selected':''}>${w} (${n})</option>`;}).join('')}</select>${vhCarSel(all)}</div><div id="dh-body">${vhGiaoBody()}</div></div>${vhGiaoSide()}`);
  dhTabMid();
}
function vhSendMsg(s,to,t){
  if(to==='ship'){vhLog(s,`Nhắn shipper ${s.sh[0]}: ${t}`,'msg');return;}
  vhLog(s,`Nhắn khách qua ${vhVia(s)}: ${t}`,'msg');
  if(s.st!=='that_bai'||s.wait==='rep'||!VH_ASK[s.why])return;
  const first=!s.wait;s.wait='sent';if(first)setTimeout(()=>vhReply(s),3000+Math.random()*2500);
}
function vhReply(s){
  if(s.st!=='that_bai')return;const t=VH_ASK[s.why][1];s.log.push([Date.now(),'Khách trả lời: '+t,'rep']);s.wait='rep';
  if(!vhSan(s)){const r=vhRq(s),ph=t.match(PHONE_RE),ad=/:\s*(\d.*)$/.exec(t);
    if(ph&&r.phone===s.phone){r.on.recv=1;r.phone=ph[0];}
    if(ad){const a=parseAddr(ad[1]);if(addrDone(a)&&addrText(r.adr)===addrText(s.adr||parseAddr(s.addr))){r.on.addr=1;r.adr=a;}}
    if(s.why===VH_WHY[4]&&vhMax(s)>1&&r.part.every((q,i)=>+q===s.lines[i].q)){r.on.part=1;r.part=s.lines.map((l,i)=>i?0:1);r.pcod=null;}}
  if(view==='vh-giao')renderVh();
}
function vhSend(s){
  const r=vhRq(s),o=r.on,er=[],ch=[];let cod=s.cod,part=null;
  if(s.st==='that_bai'&&!vhLy(r))return toast(r.ly==='khac'?'Nhập lí do yêu cầu giao tiếp.':'Chọn lí do yêu cầu giao tiếp.');
  if(o.recv){const nm=r.name.trim(),p=vhNum(r.phone);if(!nm||p.length!==10)er.push('tên và SĐT đủ 10 số');else if(nm===s.name&&p===vhNum(s.phone))er.push('tên hoặc SĐT mới');else ch.push(`người nhận ${nm}, ${r.phone.trim()}`);}
  if(o.addr){if(!addrDone(r.adr))er.push('địa chỉ đủ tỉnh, quận, phường, số nhà');else if(addrText(r.adr)===addrText(s.adr||parseAddr(s.addr)))er.push('địa chỉ mới');else ch.push('địa chỉ '+addrText(r.adr));}
  if(o.part){part=r.part.map(Number);const n=part.reduce((a,b)=>a+b,0),bad=part.some((x,i)=>!Number.isInteger(x)||x<0||x>s.lines[i].q);cod=r.pcod==null?vhPartCod(s,r):Number(r.pcod);
    if(bad)er.push('số lượng khách nhận hợp lệ');else if(n<1||n>=vhMax(s))er.push('số lượng khách nhận, ít hơn số đặt');else if(r.pcod===''||!Number.isInteger(cod)||cod<0)er.push('COD hợp lệ');else ch.push(`giao 1 phần ${n}/${vhMax(s)} món, COD ${money(cod)}`);}
  else if(o.cod){cod=Number(r.cod);if(r.cod===''||!Number.isInteger(cod)||cod<0)er.push('COD hợp lệ');else if(cod===s.cod)er.push('COD mới khác COD hiện tại');else ch.push(`COD ${money(s.cod)} thành ${money(cod)}`);}
  if(o.note){if(!r.note.trim())er.push('ghi chú cho shipper');else ch.push('ghi chú "'+r.note.trim()+'"');}
  if(er.length)return toast('Nhập '+er.join('; ')+'. Không cần đổi mục nào thì bấm tắt mục đó.');
  if(s.st==='dang_giao'&&!ch.length)return toast('Chọn ít nhất một mục cần đổi.');
  const dv=vhDvTxt(s),via=VH_VIA.find(x=>x[0]===r.via)[1].toLowerCase().replace('zalo','Zalo');
  if(o.recv){if(vhNum(r.phone)!==vhNum(s.phone))s.sdt=1;s.name=r.name.trim();s.phone=r.phone.trim();}
  if(o.addr){s.adr=Object.assign({},r.adr);s.addr=addrText(r.adr);}
  if(o.note)s.note=r.note.trim();
  s.tot=Math.max(0,s.tot+cod-s.cod);s.cod=cod;if(part)s.part=part;
  if(s.st==='that_bai'){vhGtN(s);s.kqx='giao';s.lyd=vhLy(r);s.clm=null;}
  vhLog(s,`Gửi ${vhNoi(s)} qua ${via}: ${dv}`,'req');
  /* Tin nhắn liên kết: Allship trả lời thẳng vào lịch sử đơn (giả lập) */
  if(r.via==='lk')setTimeout(()=>{s.log.push([Date.now(),`${vhNoi(s)} trả lời: đã nhận${s.via==='tt'?'':', đã báo '+s.car}`,'req',vhNoi(s)]);if(view.startsWith('vh-')&&vhGet(vhs.sel[view])===s)renderVh();},4000);
  if(s.st!=='dang_giao'){s.st='giao_lai';s.again=VH_DAY[r.day];s.wait='';}
  s.rq=null;vhs.txt='';vhs.sel[view]=null;toast(`Đã gửi ${vhNoi(s)} qua ${via}: ${s.code} giao tiếp ${s.again}.`);renderVh();
}

/* ===== Gói cao: Xử lí hàng hoàn ===== */
const VH_HF={khui:['ve_kho'],ve:['dang_hoan'],kn:['kn'],xong:['xong']};
function vhHoanList(){return vhShips.filter(s=>VH_HF[vhs.f['vh-hoan']].includes(s.st)&&vhFind(s)).sort((a,b)=>vhLast(b)-vhLast(a));}
/* Hàng hoàn tách combo thành từng món lẻ: kiểm tra, khiếu nại và nhập kho theo SKU lẻ. 1 combo 2 đôi = 2 đôi về kho. s.chk, s.nk đánh số theo danh sách này. */
function vhRL(s){return s.lines.flatMap(l=>{
  const p=dhSp(l);if(!p||p.id!=='p5')return [l];
  const v=l.n.split('(')[1]||'',z=v.match(/[0-9]{2}/g)||[],m=COLORS.map(x=>x.n||x).flatMap(x=>[...v.matchAll(new RegExp(x,'g'))].map(y=>[y.index,x])).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  return [0,1].map(i=>({n:['Dép H002',z.length?'size '+(z[i]||z[0]):'đôi '+(i+1),m[i]||m[0]].filter(Boolean).join(' · '),q:l.q,p:l.p/2,cb:p.n}));});}
const vhMaxR=s=>vhRL(s).reduce((t,l)=>t+l.q,0);
const vhBad=s=>vhRL(s).map((l,i)=>[l,s.chk[i]]).filter(x=>x[1]&&x[1]!=='ok');
const vhErr=s=>vhBad(s).map(([l,c])=>l.n+': '+VH_COND.find(x=>x[0]===c)[1].toLowerCase()).join('; ');
/* Hãng làm đơn bị hoàn dù khách chịu nhận, khiếu nại chưa có kết quả: khui xong cũng vào bảng Khiếu nại */
const vhKnG=s=>!!s.clm&&vhKnR(s)==='cho'&&VH_BACK.includes(s.st);
const vhErrA=s=>[vhKnG(s)?'Khách chịu nhận nhưng đơn bị hoàn':'',vhErr(s)].filter(Boolean).join('; ');
const vhAmt=s=>vhBad(s).reduce((t,[l])=>t+l.p*l.q,0)||s.ship||0;
/* Nhập kho trước khi có kết quả khiếu nại. s.nk[i]: đã nhập, s.nkv[i]: số đang gõ, s.nkd: đã bấm Nhập kho ít nhất một lần */
const vhNk=(s,i)=>(s.nk||[])[i]||0,vhNkS=s=>vhRL(s).reduce((t,l,i)=>t+vhNk(s,i),0);
const vhNkV=(s,i)=>s.nkv&&s.nkv[i]!=null?s.nkv[i]:!s.nkd&&s.chk[i]==='ok'?vhRL(s)[i].q:0;
function vhKnRow(s){
  const c=s.claim,left=vhRL(s).some((l,i)=>vhNk(s,i)<l.q);
  return `<tr class="${s.code===vhs.sel[view]?'cur':''}"><td><b>${esc(s.ref)}</b><small class="code">${esc(s.code)}</small><small>${esc(s.car)} · ${vhChN(s)}</small></td><td>${esc(s.name)}<small>${esc(s.phone)}</small></td><td>Gửi ${esc(c.to)}<small>${mkFmt(c.ts)}</small><small>${esc(c.err)}</small>${c.note?`<small>${esc(c.note)}</small>`:''}</td><td><small>Đóng gói: ${vhVb(s.vid)||'không có'}</small><small>Khui hàng: ${vhVb(s.vid2)||'không có'}</small></td><td><div class="vh-nk">${vhRL(s).map((l,i)=>{const d=vhNk(s,i),r=l.q-d,t=VH_COND.find(x=>x[0]===s.chk[i]);return `<div><span>${esc(l.n)}<small>${l.cb?'Tách từ '+esc(l.cb)+' · ':''}${t?t[1]:'Chưa kiểm tra'}${d?` · đã nhập kho ${d}`:''}</small></span>${r?`<input type="number" min="0" max="${r}" step="1" data-vhn="${esc(s.code)}|${i}" value="${esc(vhNkV(s,i))}" aria-label="Số lượng bán được: ${esc(l.n)}"><span class="num">/ ${r}</span>`:'<span class="pill ok">Đủ</span>'}</div>`;}).join('')}${left?`<button class="btn${s.nkd?'':' primary'}" data-vh="nk" data-v="${esc(s.code)}" type="button">${s.nkd?'Nhập thêm':'Nhập kho'}</button>`:''}</div></td><td class="dh-r"><b>${money(c.amt)}</b></td><td><div class="vh-kqk"><input type="number" min="0" step="1000" data-vhg="${esc(s.code)}" value="${esc(c.got==null?c.amt:c.got)}" aria-label="Số tiền được đền đơn ${esc(s.ref)}"><button class="btn" data-vh="kqOk" data-v="${esc(s.code)}" type="button">Được đền</button><button class="btn" data-vh="kqMc" data-v="${esc(s.code)}" type="button">Miễn cước</button><button class="btn ghost" data-vh="kqNo" data-v="${esc(s.code)}" type="button">Từ chối</button></div></td></tr>`;
}
const vhKnTbl=L=>`<div class="dh-tbl vh-knw" data-keep="t" tabindex="0" aria-label="Bảng khiếu nại hàng hoàn"><table class="vh-knt"><thead><tr><th>Đơn hàng</th><th>Khách hàng</th><th>Khiếu nại</th><th>Video</th><th>Số lượng bán được, nhập kho trước</th><th class="dh-r">Yêu cầu đền</th><th>Kết quả (tiền được đền)</th></tr></thead><tbody>${L.map(vhKnRow).join('')||'<tr><td colspan="7"><div class="empty">Không có đơn nào đang khiếu nại.</div></td></tr>'}</tbody></table></div>`;
function vhHoanSide(s){
  const pk=vhVb;
  if(s.st==='dang_hoan')return `<div class="vh-acts"><button class="btn" data-vh="recv" type="button">Đã nhận hàng về kho</button><span class="note">Kiện tới kho thì quét mã, tự nhận và quay.</span></div>`;
  if(s.st==='xong')return `<div class="flag ok">${esc(s.kq||'Đã xong.')}</div>`;
  if(s.st!=='ve_kho')return '';
  const on=vhRec&&vhRec.code===s.code,left=vhRL(s).filter((l,i)=>!s.chk[i]).length;
  if(!s.vid2&&!on)return vhRec?'':'<div class="vh-acts"><button class="btn" data-vh="rec" data-v="khui" type="button">Quay đơn đang mở</button><span class="note">Video là bằng chứng khi khiếu nại.</span></div>';
  if(left)return `<div class="of-wait">Còn ${left} món chưa kiểm tra.</div>`;
  if(!s.vid2)return '<div class="of-wait">Đã kiểm tra xong. Quét lại mã hoặc bấm Kết thúc để lưu video.</div>';
  const bad=vhBad(s);
  if(!bad.length&&!vhKnG(s))return `<div class="vh-acts"><button class="btn primary" data-vh="stock" type="button">Nhập lại kho ${vhMaxR(s)} món</button><span class="note">Tất cả nguyên vẹn.</span></div>`;
  const c=s.claim||(s.claim={to:vhSan(s)?MK[s.ch].n:s.car,amt:null,note:''}),sum=vhAmt(s);
  return `<div class="vh-knf"><small>Khiếu nại ${esc(c.to)}: ${esc(vhErrA(s))}. Kèm ${s.vid?'video đóng gói và video khui hàng':'video khui hàng'}.</small><div><input id="vh-amt" type="number" min="0" step="1000" data-vhk="amt" value="${esc(c.amt==null?sum:c.amt)}" aria-label="Yêu cầu đền (đ)" title="Yêu cầu đền (đ)"><input type="text" id="vh-cn" data-vhk="note" value="${esc(c.note)}" placeholder="Mô tả, VD: hộp móp, quai dép đứt" aria-label="Mô tả" autocomplete="off"><button class="btn primary" data-vh="claim" type="button">Gửi khiếu nại</button></div></div>`;
}
/* Bố cục giống Xử lí hàng xuất: trái quét mã và quay video, giữa danh sách, phải khiếu nại và thông tin đơn */
function vhHoan(){
  if(vhRec&&vhRec.kind==='khui')vhs.sel[view]=vhRec.code;
  const n=k=>vhShips.filter(s=>VH_HF[k].includes(s.st)).length,list=vhHoanList(),F=vhs.f[view];
  const tabs=`<div class="dh-tabs vh-ht0" id="dh-tabs">${[['khui','Chờ khui'],['ve','Đang hoàn về'],['kn','Khiếu nại'],['xong','Đã xong']].map(([k,t])=>`<button class="${F===k?'on':''}" data-vh="f" data-v="${k}" type="button" aria-pressed="${F===k}">${t} <b>${n(k)}</b></button>`).join('')}</div>`;
  if(F==='kn')return vhDraw(tabs+(vhRec?`<div class="vh-ht1">${vhBusyHtml()}</div>`:'')+vhKnTbl(list));
  if(!vhRec&&!vhs.q&&!list.some(x=>x.code===vhs.sel[view]))vhs.sel[view]=null;
  const s=vhPickSel(list);
  const ds=`<div class="col"><div class="col-h"><span>Danh sách hàng hoàn</span></div><div class="list" id="vh-list" data-keep="l">${list.map(vhXLi).join('')||'<div class="empty">Không có đơn nào ở mục này.</div>'}</div></div>`;
  if(!s)return vhDraw(tabs+`<div class="work vh vh-x vh-xt"><div class="col vh-main"><div class="detail">${vhScanBar('khui')}<div class="empty">Không có hàng hoàn.</div></div></div>${ds}<div class="col form"></div></div>`);
  const on=vhRec&&vhRec.code===s.code&&vhRec.kind==='khui',left=vhRL(s).some((l,i)=>!s.chk[i]),k=s.st==='dang_hoan'?0:s.st==='xong'||s.st==='kn'?4:!s.vid2&&!on?1:left||!s.vid2?2:3,can=s.st==='ve_kho'&&(on||s.vid2);
  /* Thao tác liền một mạch: quét, tình trạng từng món (cùng dòng tên hàng), nhập kho hoặc khiếu nại. Video ở dưới, không chen giữa */
  vhDraw(tabs+`<div class="work vh vh-x vh-xt"><div class="col vh-main"><div class="col-h"><span>${esc(s.ref)} · ${vhChN(s)} · ${esc(s.name)}</span>${vhPill(s)}</div><div class="detail" data-keep="d">${vhScanBar('khui')}${vhSteps(['Nhận hàng về','Quay video khui','Kiểm tra hàng','Nhập kho / Khiếu nại'],on?1:k,on?2:0)}<div class="vh-hk">${vhRL(s).map((l,i)=>`<div class="vh-hl"><span>${esc(l.n)} <b>× ${l.q}</b>${l.cb?`<small>Tách từ ${esc(l.cb)}</small>`:''}</span>${s.st==='ve_kho'?`<div class="chips">${VH_COND.map(([c,t])=>`<button class="chip${s.chk[i]===c?' on':''}${c==='ok'?'':' c-bad'}" data-vh="chk" data-v="${i}|${c}" type="button" aria-pressed="${s.chk[i]===c}"${can?'':' disabled'}>${t}</button>`).join('')}</div>`:`<span class="note">${s.chk[i]?VH_COND.find(x=>x[0]===s.chk[i])[1]:'Chưa kiểm tra'}</span>`}</div>`).join('')}<div class="vh-hz">${vhHoanSide(s)}</div></div>${vhCam(s,'khui')}</div></div>${ds}<div class="col form" data-keep="r"><div class="form-h"><b>Thông tin đơn</b></div>${vhInfo(s)}<div class="hist">${vhHist(s)}</div></div></div>`);
}

/* ===== Gói cao: Quản lí video đóng gói (nơi xem lại video đã quay) ===== */
function vhVidList(){const q=vhs.q.trim().toLowerCase(),f=vhs.f['vh-video'];return vhVids.filter(v=>(f==='all'||v.kind===f)&&(!q||v.code.toLowerCase().includes(q)||v.ref.toLowerCase().includes(q))).sort((a,b)=>b.ts-a.ts);}
const vhVidRows=list=>list.map(v=>`<tr><td class="num">${mkFmt(v.ts)}</td><td>${v.kind==='dong'?'Đóng gói':'Khui hàng hoàn'}</td><td><span class="code">${esc(v.code)}</span><br><span class="note">${esc(v.ref)}</span></td><td>${esc(v.by)}</td><td class="num">${vhDur(v.dur)}</td><td><div class="vh-acts"><button class="btn" data-vh="play" data-v="${v.id}" type="button">Xem</button><button class="btn" data-vh="dl" data-v="${v.id}" type="button">Tải về</button></div></td></tr>`).join('')||'<tr><td colspan="6"><div class="empty">Không có video nào.</div></td></tr>';
function vhVideo(){
  const n=k=>vhVids.filter(v=>v.kind===k).length;
  vhDraw(`<div class="filters">${vhChips([['all','Tất cả',vhVids.length],['dong','Đóng gói',n('dong')],['khui','Khui hàng hoàn',n('khui')]])}<input type="text" id="vh-q" value="${esc(vhs.q)}" placeholder="Tìm mã vận đơn, mã đơn…" aria-label="Tìm video" autocomplete="off"></div><div class="vh-tbl" data-keep="t"><table><thead><tr><th>Quay lúc</th><th>Loại</th><th>Mã vận đơn</th><th>Người quay</th><th>Dài</th><th></th></tr></thead><tbody id="vh-rows">${vhVidRows(vhVidList())}</tbody></table></div>`);
}

/* ===== Bill, video, xuất hàng, cập nhật từ hãng ===== */
function vhModal(html){
  let m=document.getElementById('lbl-modal');if(!m){m=document.createElement('div');m.id='lbl-modal';m.className='lbl-back';document.body.appendChild(m);}
  m.innerHTML=html;m.hidden=false;m.scrollTop=0;const c=m.querySelector('[data-vh],[data-lbl]');if(c)c.focus({preventScroll:true});
}
function vhBill(s){return `<div class="lbl"><div class="lbl-h"><b class="lbl-car">${esc(s.car)}</b><span>${vhSan(s)?MK[s.ch].n:esc(s.ref)}</span></div><div class="bc" role="img" aria-label="Mã vạch ${esc(s.code)}">${barsHtml(s.code)}</div><div class="lbl-code">${esc(s.code)}</div><div class="lbl-g"><div><small>Người gửi</small><b>${esc(whOf(s.wh).name)}</b><span>${esc(whOf(s.wh).phone)}</span><span>${esc(addrText(whOf(s.wh).adr))}</span></div><div><small>Người nhận</small><b>${esc(s.name)}</b><span>${esc(s.phone)}</span><span>${esc(s.addr)}</span></div></div><div class="lbl-items"><small>Nội dung hàng</small><span>${vhGoods(s)}</span></div><div class="lbl-f"><div><small>Tiền thu người nhận</small><b class="lbl-cod">${money(s.cod)}</b>${s.x&&s.x.ptp?'<div>Chưa gồm phí ship, người nhận trả</div>':''}</div><div><small>Mã đơn</small><b>${esc(s.ref)}</b></div></div>${s.note?`<div class="lbl-note">Ghi chú: ${esc(s.note)}</div>`:''}</div>`;}
let vhPrn=[];
function vhPrint(list){
  if(!list.length)return;vhPrn=list.map(s=>s.code);
  vhModal(`<div class="lbl-wrap" role="dialog" aria-modal="true" aria-label="In bill"><div class="lbl-acts vh-stick"><b>${list.length} bill</b><span class="vh-acts"><button class="btn primary" data-vh="printOk" type="button">In ${list.length} bill</button><button class="btn" data-lbl="close" type="button">Đóng</button></span></div>${list.map(vhBill).join('')}</div>`);
}
function vhPlay(id){const v=vhVids.find(x=>x.id===id);if(!v)return;
  vhModal(`<div class="lbl-wrap vh-wide" role="dialog" aria-modal="true" aria-label="Xem video"><div class="cam"><span class="cam-t">${v.kind==='dong'?'Video đóng gói':'Video khui hàng hoàn'} (mô phỏng)</span><span class="cam-c">▶ ${vhDur(v.dur)}</span><span class="cam-s">${esc(v.code)} · ${mkFmt(v.ts)}</span></div><div class="lbl-acts"><span class="note">${esc(v.ref)} · ${esc(v.by)} quay</span><span class="vh-acts"><button class="btn primary" data-vh="dl" data-v="${v.id}" type="button">Tải về</button><button class="btn" data-lbl="close" type="button">Đóng</button></span></div></div>`);}
function vhOut(list){
  const g={};for(const s of list){s.st='dang_giao';vhLog(s,'Đã xuất cho '+s.car);vhSanSt(s,'dang_giao',`Đã xuất cho ${s.car} từ Vận hành`);vhs.pick.delete(s.code);g[s.car]=(g[s.car]||0)+1;}
  toast('Đã xuất '+Object.keys(g).map(c=>`${g[c]} đơn cho ${c}`).join(', ')+'.');renderVh();
}
/* Giả lập hãng gửi trạng thái mới. Đơn yêu cầu giao tiếp lần lượt: giao được, lại thất bại, hãng tự hoàn */
let vhUpI=0;
function vhUpdate(){
  const by=st=>vhShips.filter(s=>s.st===st),r={ok:0,fail:0,back:0};
  const bad=f=>{f.st='that_bai';f.fails++;f.why=VH_WHY[0];f.wait='';f.rq=null;f.sh=f.sh||(vhSan(f)?null:['Trần Văn Tài','0900 000 304']);vhLog(f,`Giao thất bại lần ${f.fails}: khách không nghe máy`);r.fail++;};
  const done=s=>{r.ok++;
    if(s.part){const back=s.lines.map((l,i)=>Object.assign({},l,{q:l.q-s.part[i]})).filter(l=>l.q>0);
      vhShips.push(vhS({code:s.code+'-H',ref:s.ref,ch:s.ch,car:s.car,via:s.via,name:s.name,phone:s.phone,addr:s.addr,adr:s.adr,lines:back,st:'dang_hoan',why:'Giao 1 phần',printed:s.printed,vid:s.vid,log:[[Date.now(),`Khách nhận 1 phần, ${s.car} hoàn phần còn lại`]]}));
      s.lines=s.lines.map((l,i)=>Object.assign({},l,{q:s.part[i]})).filter(l=>l.q>0);s.part=null;s.st='giao_1p';vhLog(s,`Giao 1 phần thành công, đã thu ${money(s.cod)}`);}
    else{s.st='da_giao';vhLog(s,`Giao thành công${s.cod?', đã thu '+money(s.cod):''}`);vhSanSt(s,'da_giao','Trạng thái trên sàn: Đã giao');}};
  by('giao_lai').slice(0,3).forEach(s=>{const k=s.part?0:vhUpI++%3;if(!k)return done(s);if(k===1)return bad(s);s.st='dang_hoan';s.wait='';s.rq=null;vhLog(s,`${s.car} tự chuyển hoàn`);r.back++;});
  const d=by('dang_giao').reverse();if(d[0])done(d[0]);
  const f=d.slice(1).find(s=>!vhSan(s));
  if(f)bad(f);
  toast(r.ok+r.fail+r.back?`Hãng cập nhật: ${r.ok} đơn giao xong, ${r.fail} đơn thất bại${r.back?`, ${r.back} đơn bị hoàn`:''}.`:'Không có thay đổi mới từ hãng.');renderVh();
}
function vhRecStop(){clearInterval(vhTick);vhTick=null;vhRec=null;}
function vhSetPlan(p){
  if(p===plan)return;if(vhRec)return toast('Đang quay video. Lưu hoặc bỏ video trước khi đổi gói.');
  plan=p;vhs.st='';openM.ops=true;
  if(view.startsWith('vh-'))view='vh-don';
  render();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-vh]');if(!b||b.disabled)return;const a=b.dataset.vh,v=b.dataset.v;if(['nk','kqOk','kqMc','kqNo'].includes(a))vhs.sel[view]=v;const s=vhGet(vhs.sel[view]);
  if(a==='plan')return vhSetPlan(v);
  if(a==='printOk'){const l=vhPrn.map(vhGet).filter(Boolean);for(const x of l)vhMark(x);document.getElementById('lbl-modal').hidden=true;toast(`Đã in ${l.length} bill.`);return renderVh();}
  if(a==='play')return vhPlay(v);
  if(a==='dl'){const x=vhVids.find(y=>y.id===v);return x&&toast(`Bản thật: tải file ${vhFile(x)} về máy để gửi khiếu nại.`);}
  if(!view.startsWith('vh-'))return;
  if(a==='sel'){if(vhRec&&v!==vhRec.code&&vhs.sel[view]===vhRec.code)return toast('Đang quay video. Lưu hoặc bỏ video trước khi mở đơn khác.');vhs.sel[view]=v;vhs.txt='';vhs.to='khach';vhs.kx='';renderVh();if(innerWidth<=720){const c=document.querySelector('#main .vh-main')||document.querySelector('#main .col:nth-child(2),#main .mk-detail');if(c)c.scrollIntoView({block:'start'});}return;}
  if(a==='f'){if(v.includes(':')){vhs.q='';vhs.why='';}if(view==='vh-hoan')vhs.q='';vhs.f[view]=v;vhs.st='';vhs.page=1;vhs.pick.clear();const L={'vh-xuat':vhXuatList,'vh-hoan':vhHoanList}[view];
    if(L&&!(vhRec&&vhs.sel[view]===vhRec.code)){const l=L();if(l.length&&!l.some(x=>x.code===vhs.sel[view])){vhs.sel[view]=l[0].code;vhs.txt='';}}return renderVh();}
  if(a==='print1')return vhPrint([vhGet(v)]);
  if(a==='printAll')return vhPrint(vhShips.filter(x=>x.st==='xuat'&&!x.printed));
  if(a==='printN'||a==='outN'){const pk=dhList().filter(r=>vhs.pick.has(r.id)&&r.s).map(r=>r.s);if(a==='printN')return vhPrint(pk);const l=pk.filter(x=>x.st==='xuat'&&x.printed);vhs.pick.clear();return vhOut(l);}
  if(a==='unpick'){vhs.pick.clear();return renderVh();}
  if(a==='pgNo'){vhs.page+=+v;vhs.pick.clear();return renderVh();}
  if(a==='goShip')return csOpen(v);
  if(a==='dhXls')return toast('Bản thật: tải danh sách đang lọc ra file Excel hoặc PDF.');
  if(a==='dhNew'){dhMan={kind:'man',ch:'tc',d:newDraft({ship:''})};return renderVh();}
  if(a==='dhTab'){dhMan.d.tab=v;return ofFull();}
  if(a==='dhLv'){const D=dhMan.d,st=D.adr.s;if((D.adr.lv===2)===(v==='2'))return;D.adr=Object.assign({},D.adr,{d:'',w:'',lv:+v});D.pnote='';if(D.raw)applyParse(D);if(st)D.adr.s=st;return ofFull('of-raw');}
  if(a==='dhPk0'){DH_PK.forEach(k=>{dhMan.d[k]='';});return ofFull('of-pw');}
  if(a==='dhCod'){dhMan.d.codM='';return ofFull('of-codM');}
  if(a==='dhPlus'){const q=$('#dh-add');q.focus();return setTimeout(()=>{if($('#dh-add')===q)dhEnter(q.value);},0);}
  if(a==='dhAdd')return dhAdd(...v.split('|'));
  if(a==='dhUse'){const D=dhMan.d,r=dhOldL(D)[0];if(!r)return;const o=r.s||r.o;D.name=r.name;D.adr=Object.assign({p:'',d:'',w:'',s:''},o.adr||parseAddr(r.addr));D.raw='';D.pnote='';return ofFull('of-phone');}
  if(a==='dhClose'){dhMan=null;vhs.sel[view]=null;return renderVh();}
  if(a==='dhOpen'||a==='dhCopy'){const r=dhRows().find(x=>x.id===v);if(!r)return;
    if(a==='dhCopy')dhMan=dhCopy(r);else if(r.x)dhMan={kind:'man',ch:r.x.ch,d:dhClone(r.x.d),nid:r.id};else vhs.sel[view]=v;
    return renderVh();}
  if(a==='dhSave'){const x=dhDrafts.find(y=>y.id===dhMan.nid),id=x?x.id:'NHAP-'+mkP2(dhSeq++);if(x){x.d=dhMan.d;x.ch=dhMan.ch;}else dhDrafts.push({id,ch:dhMan.ch,ts:Date.now(),by:ME,d:dhMan.d});dhMan=null;toast('Đã lưu đơn nháp '+id+'.');return renderVh();}
  if(a==='dhDel'){const id=dhMan.nid;dhDrafts=dhDrafts.filter(y=>y.id!==id);dhMan=null;toast('Đã xóa đơn nháp '+id+'.');return renderVh();}
  if(a==='out1')return vhOut([vhGet(v)]);
  if(a==='outCar')return vhOut(vhShips.filter(x=>x.st==='xuat'&&x.car===v&&vhStep(x)===3));
  if(a==='scan')return vhScan();
  if(a==='upd')return vhUpdate();
  if(a==='back'){view=vhRec.kind==='dong'?'vh-xuat':'vh-hoan';vhs.sel[view]=vhRec.code;return render();}
  if(a==='bulk'){const L=vhGiaoList(),k=L.filter(x=>vhs.pick.has(x.code)),l=k.length?k:L.filter(x=>x.st==='that_bai'&&!x.wait);vhs.pick.clear();for(const x of l)vhSendMsg(x,'khach',vhFill((VH_ASK[x.why]||VH_ASK[VH_WHY[0]])[0],x));toast(`Đã nhắn ${l.length} khách, mỗi khách theo đúng lý do thất bại.`);return renderVh();}
  if(!s)return;
  if(a==='next'){const l=vhShips.filter(x=>x.st==='xuat'&&x!==s).sort((x,y)=>(vhStep(x)===3)-(vhStep(y)===3)||vhStep(y)-vhStep(x));if(!l.length)return toast('Không còn đơn nào chờ xuất.');vhs.f[view]='all';vhs.q='';vhs.car='';vhs.sel[view]=l[0].code;return renderVh();}
  if(a==='rec'){if(vhRec)return;vhRecStart(s.code,v);return renderVh();}
  if(a==='recDrop'){vhRecStop();if(view==='vh-hoan')s.chk=[];return renderVh();}
  if(a==='recSave'){if(!vhRec)return;const k=vhRec.kind,x=vhGet(vhRec.code),dur=Math.max(1,Math.round((Date.now()-vhRec.t)/1000));vhRecStop();vhAddVid(x,k,Date.now(),dur,ME);vhLog(x,k==='dong'?'Đã quay video đóng gói và dán bill':'Đã quay video khui hàng');toast(k==='dong'?`Đã lưu video vào đơn ${x.ref}. Đơn sẵn sàng xuất.`:`Đã lưu video khui hàng ${x.code}.`);return renderVh();}
  if(a==='call')return toast(v==='k'?`Bản thật: gọi khách ${s.name}, ${s.phone}.`:`Bản thật: gọi shipper ${s.sh[0]}, ${s.sh[1]}.`);
  if(a==='to'){vhs.to=v;vhs.txt='';return renderVh();}
  if(a==='tpl'){vhs.txt=v;const t=$('#vh-txt');t.value=v;return t.focus();}
  if(a==='msg'){const t=vhs.txt.trim();if(!t)return toast('Nhập nội dung tin nhắn.');vhSendMsg(s,vhs.to==='ship'&&s.sh?'ship':'khach',t);vhs.txt='';return renderVh();}
  if(a==='tog'){const r=vhRq(s);r.on[v]=r.on[v]?0:1;return renderVh();}
  if(a==='day'){vhRq(s).day=+v;return renderVh();}
  if(a==='send')return vhSend(s);
  if(a==='kx'){vhs.kx=v;return renderVh();}
  if(a==='ly'){const r=vhRq(s);r.ly=v;if(v==='sdt'&&!s.sdt&&!vhSan(s))r.on.recv=1;renderVh();if(v==='khac')$('#vh-lyt').focus();return;}
  if(a==='via'){vhRq(s).via=v;return renderVh();}
  if(a==='sanOk'){const ly=vhLy(vhRq(s));if(!ly)return toast('Chọn hoặc nhập lí do yêu cầu giao tiếp.');vhGtN(s);s.rq=null;s.lyd=ly;s.st='giao_lai';s.kqx='giao';s.clm=null;s.again='';s.wait='';vhLog(s,`Khách chịu nhận, đã yêu cầu giao tiếp trên ${MK[s.ch].n}. Lí do: ${ly}`,'req');vhs.sel[view]=null;toast('Đã chuyển sang Chờ giao lại.');return renderVh();}
  if(a==='backOk'){s.st='dang_hoan';s.kqx='hoan';s.lyd='';s.clm=null;s.wait='';s.part=null;s.rq=null;vhLog(s,'Đồng ý chuyển hoàn','req');vhs.sel[view]=null;toast(`Đã đồng ý chuyển hoàn ${s.code}.`);return renderVh();}
  if(a==='recv'){s.st='ve_kho';vhs.f[view]='khui';vhLog(s,'Hàng hoàn đã về kho');toast('Đã nhận. Quay video khui hàng để kiểm tra.');return renderVh();}
  if(a==='chk'){const p=v.split('|');s.chk[+p[0]]=p[1];if(s.claim&&s.st==='ve_kho')s.claim.amt=null;return renderVh();}
  if(a==='stock'){s.st='xong';s.rs=1;s.kq=`Hàng nguyên vẹn, đã nhập lại kho ${vhMaxR(s)} món`;vhLog(s,s.kq);toast(s.kq+'.');return renderVh();}
  if(a==='claim'){const c=s.claim,amt=c.amt==null?vhAmt(s):Number(c.amt);if(c.amt===''||!Number.isInteger(amt)||amt<=0)return toast('Nhập số tiền yêu cầu đền.');
    Object.assign(c,{amt,err:vhErrA(s),note:c.note.trim(),ts:Date.now()});s.st='kn';vhs.f[view]='kn';vhs.q='';
    vhLog(s,`Lên khiếu nại gửi ${c.to}, yêu cầu đền ${money(amt)}`,'req');toast(`Đã gửi khiếu nại tới ${c.to}, kèm ${s.vid?'2 video':'video khui hàng'}.`);return renderVh();}
  if(a==='nk'){const q=vhRL(s).map((l,i)=>vhNk(s,i)<l.q?vhNkV(s,i):0);
    if(q.some((x,i)=>x===''||!Number.isInteger(+x)||+x<0||+x>vhRL(s)[i].q-vhNk(s,i)))return toast('Số lượng nhập kho phải từ 0 đến số còn lại của từng món.');
    const n=q.reduce((t,x)=>t+ +x,0);if(!n&&s.nkd)return toast('Nhập số lượng bán được.');
    s.nk=vhRL(s).map((l,i)=>vhNk(s,i)+ +q[i]);s.nkv=null;s.nkd=1;vhLog(s,n?`Nhập kho trước ${n} món bán được: `+vhRL(s).map((l,i)=>+q[i]?l.n+' × '+q[i]:'').filter(Boolean).join('; '):'Kiểm tra: không có món nào bán được','req');toast(n?`${s.ref}: đã nhập kho ${n} món, khiếu nại vẫn tiếp tục.`:`${s.ref}: không có món nào bán được.`);return renderVh();}
  if((a==='kqOk'||a==='kqMc'||a==='kqNo')&&!s.nkd&&s.chk.includes('ok'))return toast('Nhập số lượng bán được và bấm Nhập kho trước.');
  if(a==='kqOk'||a==='kqMc'||a==='kqNo'){const c=s.claim,got=c.got==null?c.amt:Number(c.got);if(a==='kqOk'&&(c.got===''||!Number.isInteger(got)||got<=0))return toast('Nhập số tiền được đền.');
    s.st='xong';s.kq=a==='kqOk'?`${c.to} đền bù ${money(got)}`:a==='kqMc'?`${c.to} miễn cước`:`${c.to} từ chối khiếu nại`;if(vhNkS(s))s.kq+=`, đã nhập kho ${vhNkS(s)}/${vhMaxR(s)} món`;if(s.clm&&s.kn==='cho'){s.kn=a==='kqNo'?'bad':'ok';s.knd=a==='kqMc'?'mien':'den';}vhLog(s,s.kq,'req');toast(s.kq+'.');return renderVh();}
});
document.addEventListener('input',e=>{
  const el=e.target,d=el.dataset||{},s=view.startsWith('vh-')?vhGet(vhs.sel[view]):null;
  if(d.vhn){const [c,i]=d.vhn.split('|'),x=vhGet(c);x.nkv=vhRL(x).map((l,j)=>vhNkV(x,j));x.nkv[+i]=el.value;return;}
  if(d.vhg){vhGet(d.vhg).claim.got=el.value;return;}
  if(el.id==='dh-add')return dhResShow(true);
  if(el.id==='vh-q'){vhs.q=el.value;
    if(view==='vh-don'){vhs.page=1;vhs.pick.clear();const F=dhFil();$('#dh-tabs').innerHTML=dhTabs(F);$('#dh-body').innerHTML=dhBody(F);$('#dh-sku').innerHTML=dhSkuOpt();$('#dh-st').innerHTML=dhStOpt(F);}
    else if(view==='vh-giao'){vhs.page=1;vhs.pick.clear();$('#dh-tabs').innerHTML=vhGiaoTabs();$('#dh-body').innerHTML=vhGiaoBody();}
    else if(view==='vh-video')$('#vh-rows').innerHTML=vhVidRows(vhVidList());
    else{const L={'vh-xuat':()=>vhXuatList().map(vhXLi).join(''),'vh-hoan':()=>vhHoanList().map(vhXLi).join('')}[view];if(L)$('#vh-list').innerHTML=L()||'<div class="empty">Không có đơn nào khớp.</div>';}
    return;}
  if(el.id==='vh-txt'){vhs.txt=el.value;return;}
  if(!s)return;
  if(d.vhr){const r=vhRq(s);if(d.vhr==='s')r.adr.s=el.value;else r[d.vhr]=el.value;return;}
  if(d.vhp){const r=vhRq(s);r.part[+d.vhp]=el.value;r.pcod=null;const c=$('#vh-pcod');if(c)c.value=vhPartCod(s,r);return;}
  if(d.vhk&&s.claim){s.claim[d.vhk]=el.value;}
});
document.addEventListener('change',e=>{
  const el=e.target,d=el.dataset||{};if(!view.startsWith('vh-'))return;
  if(el.id==='vh-car'||el.id==='vh-why'){vhs[el.id.slice(3)]=el.value;vhs.page=1;vhs.pick.clear();return renderVh();}
  if(el.id==='dh-src'||el.id==='dh-sku'||el.id==='dh-st'||el.id==='dh-time'||el.id==='dh-size'){const k=el.id.slice(3);vhs[k]=k==='src'||k==='sku'||k==='st'?el.value:+el.value;if(k==='st')vhs.f[view]='all';vhs.page=1;vhs.pick.clear();return renderVh();}
  if(el.id==='vh-nv'){const s=vhGet(vhs.sel[view]);if(!s||!el.value)return;s.xl=el.value;vhLog(s,'Nhân viên xử lí: '+s.xl,'req');toast(`${s.ref}: ${s.xl} xử lí.`);return renderVh();}
  if(d.vhkq){const s=vhGet(d.vhkq);if(!s)return;const k=el.value,n=vhKnO(s).find(x=>x[0]===k)[1],bk=s.st==='dang_hoan';vhLog(s,`Kết quả khiếu nại ${vhTo(s)}: ${n}`,'req');
    if(k==='giao'){s.kn='cho';s.kng=1;s.clm=null;s.st='giao_lai';s.again='ngày mai';s.wait='';s.rq=null;if(bk)vhLog(s,`${vhTo(s)} dừng hoàn, giao lại cho khách`);toast(`${s.ref}: ${bk?'dừng hoàn, ':''}chuyển sang Chờ giao lại.`);}
    else{s.knd=k==='mien'?k:'den';s.kn=k==='den'||k==='mien'?'ok':k;toast(`Khiếu nại ${s.code}: ${n}.`);}
    return renderVh();}
  if(d.vhkn){const s=vhGet(d.vhkn);if(!s)return;if(el.checked){s.kn0=vhKnR(s);s.kn='cho';s.kng=0;}else s.kn=s.kn0||'';s.clm=el.checked?Date.now():null;vhLog(s,s.clm?`Khiếu nại ${vhTo(s)}: khách chịu nhận nhưng ${s.st==='that_bai'?'giao thất bại':'đơn bị hoàn'}`:`Bỏ khiếu nại ${vhTo(s)}`,'req');toast(s.clm?`Đã chuyển ${s.code} đi khiếu nại ${vhTo(s)}.`:`Đã bỏ khiếu nại ${s.code}.`);return renderVh();}
  if(d.vhc){const G=view==='vh-giao',L=G?vhGiaoList():dhList(),l=G?dhPage(L).filter(s=>s.st==='that_bai').map(s=>({id:s.code})):dhPage(L);if(d.vhc==='*')l.forEach(r=>el.checked?vhs.pick.add(r.id):vhs.pick.delete(r.id));else el.checked?vhs.pick.add(d.vhc):vhs.pick.delete(d.vhc);
    document.querySelectorAll('[data-vhc]').forEach(c=>{c.checked=c.dataset.vhc==='*'?l.length>0&&l.every(r=>vhs.pick.has(r.id)):vhs.pick.has(c.dataset.vhc);});$('#vh-btns').innerHTML=G?vhBulk(L):dhBulk(L);return;}
  if(d.vha){const s=vhGet(vhs.sel[view]);if(!s)return;const a=vhRq(s).adr;a[d.vha]=el.value;if(d.vha==='p'){a.d='';a.w='';}if(d.vha==='d')a.w='';return renderVh();}
});
document.addEventListener('click',e=>{if($('#dh-res'))dhResShow(e.target.id==='dh-add');});
document.addEventListener('keydown',e=>{
  if(e.target.id==='dh-add'){if(e.key==='Escape')dhResShow(false);else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();dhEnter(e.target.value);}return;}
  if(e.key==='Escape'&&(view==='vh-don'||view==='vh-giao')&&!dhMan&&vhs.sel[view]){vhs.sel[view]=null;return renderVh();}
  if(e.key!=='Enter'||e.isComposing)return;const el=e.target;
  if(el.id==='vh-txt'){const b=document.querySelector('[data-vh="msg"]');if(b)b.click();}
  else if(el.id==='vh-q'&&(view==='vh-xuat'||view==='vh-hoan')){e.preventDefault();if(!e.repeat)vhScan();}
});

/* Bấm chuột xong thì con trỏ về lại ô quét, để máy quét luôn gõ đúng chỗ */
document.addEventListener('click',e=>{
  if(!e.detail||innerWidth<=860||e.target.closest('input,select,textarea'))return;
  setTimeout(()=>{const q=$('#vh-q'),m=document.getElementById('lbl-modal');if((view==='vh-xuat'||view==='vh-hoan')&&q&&!(m&&!m.hidden))q.focus({preventScroll:true});},0);
});
document.addEventListener('input',()=>{const p=document.getElementById('vh-pv'),s=p&&vhGet(vhs.sel[view]);if(s)p.textContent=vhDvTxt(s);});

/* ===== Icon copy cạnh số điện thoại, mã đơn, mã vận đơn, SKU =====
   Tự gắn vào mọi màn hình khi vẽ xong, không phải sửa từng chỗ. Bỏ qua ô nhập, nút bấm, lịch sử, tin soạn sẵn, bill in. */
const CP_RE=/\b0[0-9]{3}[ .]?[0-9]{3}[ .]?[0-9]{3}\b|\bDH[0-9]{4,}\b|\bW[0-9]{4}\b|\bNHAP-[0-9]+\b|\b(?=[A-Z]*[0-9])[A-Z0-9]{9,}(?:-H)?\b/g;
const CP_NO='cp-w,input,textarea,select,script,style,svg,.btn,.toast,.cam,.hist,.vh-pv,.vh-tpl,.chip,.fchip,.lbl-wrap,.side,.topbar';
const CP_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
function cpText(n){
  const p=n.parentElement,t=n.data;if(!p||!/[0-9]/.test(t)||p.closest(CP_NO))return;
  const w=t.trim(),full=p.matches('.code,.linkbtn')&&/^[A-Z0-9][A-Z0-9-]{4,}$/i.test(w)&&/[0-9]/.test(w),M=full?[[w,t.indexOf(w)]]:[...t.matchAll(CP_RE)].map(m=>[m[0],m.index]);
  if(!M.length)return;
  const f=document.createDocumentFragment(),inBtn=p.closest('button,a');let k=0;
  for(const [v,i] of M){f.append(t.slice(k,i));
    const e=document.createElement('cp-w'),c=document.createElement('cp-i'),val=/^0[0-9 .]+$/.test(v)?v.replace(/[ .]/g,''):v;
    c.dataset.cp=val;c.title='Copy '+val;c.innerHTML=CP_SVG;if(inBtn)c.setAttribute('aria-hidden','true');else{c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Copy '+val);}
    e.append(v,c);f.append(e);k=i+v.length;}
  f.append(t.slice(k));
  /* Cha là flex/grid thì gói lại một khối để không vỡ bố cục */
  if(/flex|grid/.test(getComputedStyle(p).display)){const b=document.createElement('cp-b');b.append(f);n.replaceWith(b);}else n.replaceWith(f);
}
function cpScan(r){
  if(r.nodeType===3)return cpText(r);if(r.nodeType!==1||r.closest(CP_NO))return;
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(cpText);
}
async function cpDo(c){
  const v=c.dataset.cp;let ok=false;
  try{await navigator.clipboard.writeText(v);ok=true;}catch(e){const a=document.createElement('textarea');a.value=v;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy');}catch(x){}a.remove();}
  toast(ok?'Đã copy '+v:'Trình duyệt không cho copy. Mã: '+v);
  const q=$('#vh-q');if((view==='vh-xuat'||view==='vh-hoan')&&q&&innerWidth>860)q.focus({preventScroll:true});
}
window.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('cp-i');if(c){e.preventDefault();e.stopImmediatePropagation();cpDo(c);}},true);
window.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('cp-i')){e.preventDefault();e.stopImmediatePropagation();cpDo(e.target);}},true);
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.isConnected)cpScan(n);}).observe(document.body,{childList:true,subtree:true});
cpScan(document.body);
