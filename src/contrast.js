// Đo tỉ lệ tương phản WCAG cho bảng màu cũ và mới
const hex=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));};
const lin=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);};
const L=h=>{const [r,g,b]=hex(h).map(lin);return 0.2126*r+0.7152*g+0.0722*b;};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v*t+B[i]*(1-t)).toString(16).padStart(2,'0')).join('');};
const pairs=[
  ['fg','bg',12],['fg','surface',12],['fg','surface-2',11],['fg','field',12],
  ['fg-2','surface',7],['fg-2','surface-2',6.5],
  ['muted','surface',4.8],['muted','surface-2',4.5],['muted','field',4.8],
  ['accent','surface',4.5],['accent','accent-soft',4.5],['fg','accent-soft',9],
  ['on-accent','accent',4.5],['on-badge','badge',4.5],['danger','surface',4.5],['danger','surface-2',4.5],
  ['warn','warn-soft',4.5],['warn','surface',4.5],['ok','ok-soft',4.5],['ok','surface',4.5],
  ['fg','warn-soft',9],['fg','ok-soft',9],['fg','bubble-in',10],['fg','bubble-out',10],
  ['field-line','field',2.2],['field-line','surface',2.2],['line','surface',1.35],
  ['surface','bg',1.06],['surface-2','surface',1.1],['accent-soft','surface',1.25]
];
function check(name,P){
  const fails=[];const rows=[];
  for(const [a,b,min] of pairs){if(!P[a]||!P[b])continue;const r=cr(P[a],P[b]);rows.push(`${a} / ${b}: ${r.toFixed(2)} (>=${min})`);if(r<min)fails.push(`${a}/${b}=${r.toFixed(2)}<${min}`);}
  for(const t of ['t1','t2','t3','t4','t5','t6']){if(!P[t])continue;const bgc=mix(P[t],P.surface,0.15),r=cr(P[t],bgc);if(r<4.5)fails.push(`${t} on its tint=${r.toFixed(2)}<4.5`);}
  console.log(`\n== ${name}: ${fails.length?'FAIL '+fails.join(', '):'ALL PASS'}`);
  if(process.argv.includes('-v'))console.log(rows.join('\n'));
}
const OLD_LIGHT={bg:'#F4F6F6',surface:'#FFFFFF','surface-2':'#EDF1F1',field:'#FFFFFF','field-line':'#D6DEDC',fg:'#18211F','fg-2':'#5A6866',muted:'#5A6866',line:'#D6DEDC',accent:'#0A6B5F','accent-soft':'#DDEFEA','on-accent':'#FFFFFF',badge:'#E0302A','on-badge':'#FFFFFF',danger:'#E0302A',warn:'#9A5B00','warn-soft':'#FBEFD9',ok:'#1E7A3C','ok-soft':'#DFF2E5','bubble-in':'#EDF1F1','bubble-out':'#DDEFEA',t1:'#3B6FD8',t2:'#9B4DCA',t3:'#1F8A4C',t4:'#0E7C9A',t5:'#B7791F',t6:'#C8423B'};
const OLD_DARK={bg:'#101615',surface:'#171F1E','surface-2':'#1E2826',field:'#171F1E','field-line':'#2B3735',fg:'#E3EBE9','fg-2':'#93A4A0',muted:'#93A4A0',line:'#2B3735',accent:'#43B8A5','accent-soft':'#16352F','on-accent':'#0B1513',badge:'#FF4D45','on-badge':'#FFFFFF',danger:'#FF4D45',warn:'#E6A645','warn-soft':'#3A2B12',ok:'#57C77E','ok-soft':'#173222','bubble-in':'#22302D','bubble-out':'#16352F',t1:'#7EA6FF',t2:'#C894F0',t3:'#5BD08A',t4:'#4FC3E0',t5:'#E7B04F',t6:'#FF7B72'};
const NEW_LIGHT={bg:'#EEF2F1',surface:'#FFFFFF','surface-2':'#EDF2F1',field:'#FFFFFF','field-line':'#97A7A3',fg:'#0F1917','fg-2':'#2E3D3A',muted:'#4D5D59',line:'#CDD7D5',accent:'#07685B','accent-soft':'#CDEBE4','on-accent':'#FFFFFF',badge:'#D12A22','on-badge':'#FFFFFF',danger:'#B8241D',warn:'#7F4A00','warn-soft':'#FCEBCB',ok:'#126B34','ok-soft':'#D6F0DF','bubble-in':'#EDF2F1','bubble-out':'#D7EFE9',t1:'#2A5BC0',t2:'#7E37B3',t3:'#12703A',t4:'#0A6680',t5:'#8A5A0C',t6:'#B0332C'};
const NEW_DARK={bg:'#0A1110',surface:'#141D1C','surface-2':'#1E2A28',field:'#0E1615','field-line':'#4F6460',fg:'#F0F6F4','fg-2':'#CBD8D5',muted:'#A6B6B2',line:'#2F403D',accent:'#52D4BF','accent-soft':'#1C4D45','on-accent':'#04201B',badge:'#D63A2F','on-badge':'#FFFFFF',danger:'#FF8B82',warn:'#F4BB5A','warn-soft':'#3D2E10',ok:'#68DB95','ok-soft':'#153A25','bubble-in':'#22302E','bubble-out':'#1A4039',t1:'#93B6FF',t2:'#D6A9F6',t3:'#72E2A0',t4:'#68D3EC',t5:'#F4C163',t6:'#FF948C'};
check('OLD LIGHT',OLD_LIGHT);check('OLD DARK',OLD_DARK);check('NEW LIGHT',NEW_LIGHT);check('NEW DARK',NEW_DARK);
