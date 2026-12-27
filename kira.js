// Formula gaji Malaysia. Semua kadar ada di sini supaya senang dikemas kini.
const Gaji=(()=>{
const num=v=>{const n=parseFloat(String(v??'').replace(/[^\d.]/g,''));return isFinite(n)?n:0};
const r2=v=>Math.round((v+1e-9)*100)/100;
const DEF={basic:'',otr:'',dobi:'',syr:'',syrm:'',stat:'1',anak:'',epfr:'11',l24:true,uplb:'cal',jal:'',jmc:'',jpl:'7',elal:true,pcbt:''};
// Cuti: kod, nama, bergaji?
const CUTI=[['AL','Cuti tahunan',1],['EL','Kecemasan',1],['MC','Cuti sakit',1],['PH','Cuti umum',1],['HL','Masuk hospital',1],['PL','Paternity',1],['CL','Kematian keluarga',1],['KL','Cuti kahwin',1],['RL','Cuti ganti',1],['UPL','Tanpa gaji',0],['LL','Lain-lain',1]];
// OFF = tak kerja (offday atau rest day), bukan cuti.
const hari=(r,t)=>Object.values(r&&r.cuti||{}).reduce((s,x)=>s+((t?x.t===t:x.t!=='OFF')?x.h:0),0);

// KWSP: Jadual Ketiga. Selang RM20 hingga RM5,000, kemudian RM100; dikira pada had atas, genap ke ringgit atas.
const epf=(w,rate)=>{if(w<=10)return 0;const s=w<=5000?20:100;return Math.ceil(r2(Math.ceil(r2(w/s))*s*rate/100))};

// PERKESO, SIP dan Lindung 24 Jam: selang RM100, dikira pada nilai tengah, siling gaji RM6,000.
const mid=w=>w>6000?5950:Math.ceil(r2(w/100))*100-50;
const low=(w,t)=>t[[30,50,70,100,140,200].findIndex(x=>w<=x)];
const socso=w=>w<=0?0:w<=200?low(w,[.1,.2,.3,.4,.6,.85]):r2(mid(w)*.005);
const eis=w=>w<=0?0:w<=200?low(w,[.05,.1,.15,.2,.25,.35]):r2(mid(w)*.002);
// Kadar pekerja: 0.75% dari Jun 2026, 1% dari Jun 2028, 1.25% dari Jun 2031.
const sen5=(w,p)=>{const m=Math.round(mid(w)*p*10),e=m%50;return e?(m%500===125?m+25:m-25)/1000:m/1000}; // .125 jadi .15, .375 jadi .35
const skbbk=(w,k)=>{const p=k<'2026-06'?0:k<'2028-06'?.75:k<'2031-06'?1:1.25;return w<=0||!p?0:sen5(w,p)};
const majikan=(w,e)=>({epf:epf(e,e>5000?12:13),socso:w<=0?0:sen5(w,1.75),eis:eis(w)});

// PCB: ikut jumlah sepanjang tahun (kaedah berkomputer LHDN, dipermudah).
const T=[[5000,1,-400,-800],[20000,3,-250,-650],[35000,6,600,600],[50000,11,1500,1500],[70000,19,3700,3700],[100000,25,9400,9400],[400000,26,84400,84400],[600000,28,136400,136400],[2000000,30,528400,528400]];
// 2027 (Bajet 2027): pelepasan individu RM12,000, kadar 18% dan 24% bagi dua peringkat, 30% bermula RM1 juta.
const T27=[...T.slice(0,4),[70000,18,3700,3700],[100000,24,9100,9100],[150000,25,21100,21100],[400000,26,83600,83600],[600000,28,135600,135600],[1000000,30,247600,247600]];
const cukai=(P,c,m)=>{const t=[...(m>='2027-01'?T27:T)].reverse().find(x=>P>x[0]);return t?Math.max(0,(P-t[0])*t[1]/100+t[c.stat==='2'?3:2]):0};
// nr/ne: gaji basic dan KWSP bulan ini; ar/ae: OT, elaun, insentif dan KWSP-nya; y: jumlah bulan-bulan sebelum dalam tahun sama
const pcb=(nr,ne,ar,ae,c,m,y)=>{const n=12-+m.slice(5),L=(m>='2027-01'?12000:9000)+(c.stat==='2'?4000:0)+2000*Math.floor(num(c.anak));
 const P1=y.inc+nr*(n+1)-Math.min(4000,y.epf+ne*(n+1))-L,P2=y.inc+nr*(n+1)+ar-Math.min(4000,y.epf+ne*(n+1)+ae)-L;
 const a=Math.max(0,(cukai(P1,c,m)-y.pcb)/(n+1)),v=a+Math.max(0,cukai(P2,c,m)-y.pcb-a*(n+1));return v<10?0:Math.ceil(r2(v*20))/20};

// Jadual syif: mula 6, balik 2 (8 jam), 4 (10 jam), 6 (12 jam) atau masa tepat. Rehat fleksibel, tidak ditolak.
// h: B biasa, R rest day, P PH, O offday (semua jam ialah OT).
const jam=r=>{const o={ot15:0,rd15:0,rd25:0,ot20:0,ot30:0};
 for(const x of Object.values(r&&r.kerja||{})){const a=Math.min(8,x.j),l=Math.max(0,x.j-8);
  if(x.h==='R'){o.rd15+=a;o.rd25+=l}else if(x.h==='P'){o.ot20+=a;o.ot30+=l}else o.ot15+=x.h==='O'?x.j:l}
 for(const i in o)o[i]=Math.round(o[i]*60)/60; // syarikat bayar ikut minit
 return o};
const syif=(r,s)=>Object.values(r&&r.kerja||{}).filter(x=>!s||x.s===s).length;

// Insentif: senarai {n nama, v RM, k kali}; r.ins ialah jumlah tunggal dari versi lama.
const insentif=r=>r2((r.insl||[]).reduce((s,x)=>s+r2(num(x.v)*num(x.k)),num(r.ins)));

const ada=(r,i)=>r[i]!=null&&r[i]!=='';
const DED=['epf','socso','skbbk','eis'];
// Payslip 7hb. r, c: rekod dan tetapan bulan kerja; m: bulan bayaran. Semua elaun kena KWSP, PERKESO, Lindung dan SIP.
function tujuh(r,c,m){
 const pick=i=>num(ada(r,i)?r[i]:c[i]),nP=syif(r,'P'),nM=syif(r,'M'),nS=nP+nM;
 const ins=insentif(r),dobi=pick('dobi'),makan=num(r.makan); // elaun makan berubah setiap bulan, jadi ditaip
 const sP=pick('syr'),sM=ada(r,'syrm')?num(r.syrm):num(c.syrm)||sP,bP=ada(r,'syn')?num(r.syn):nP,bM=ada(r,'synm')?num(r.synm):nM,sy=r2(bP*sP+bM*sM),l7=num(r.l7);
 const g=r2(ins+dobi+makan+sy+l7),A={epf:epf(g,num(c.epfr)||11),socso:socso(g),skbbk:c.l24?skbbk(g,m):0,eis:eis(g)},v={};
 for(const i of DED)v[i]=ada(r,'d7'+i)?num(r['d7'+i]):A[i];
 const ded=r2(DED.reduce((x,i)=>x+v[i],0));
 return{...v,ins,dobi,makan,nS,bP,bM,sP,sM,sy,l7,g,ded,n:r2(g-ded),mj:majikan(g,g),auto:{syn:nP,synm:nM,syrm:num(c.syrm)||sP,...Object.fromEntries(DED.map(i=>['d7'+i,A[i]]))}}}
// Payslip 25hb. k: bulan bayaran; p: rekod bulan sebelum (OT); s: hasil tujuh() bulan sama; y: jumlah tahun setakat bulan sebelum.
// PERKESO dikira atas jumlah sebulan (7hb + 25hb), tolak yang sudah dipotong pada 7hb.
const KD={ot15:1.5,rd15:1.5,rd25:2.5,ot20:2,ot30:3};
function dualima(r,c,k,p,s,y={inc:0,epf:0,pcb:0}){
 const basic=num(ada(r,'basic')?r.basic:c.basic),h=num(c.otr)||basic/26/8,kj=jam(p),jm={},ro={};
 // Jumlah RM yang disalin dari payslip (NormalOT, HolidayOT) ganti jam untuk kumpulan itu sahaja.
 const tN=ada(r,'otrm'),tP=ada(r,'phrm');
 for(const i in KD)jm[i]=ada(r,i)?num(r[i]):(i==='ot20'||i==='ot30'?tP:tN)?0:kj[i];
 for(const[i,l]of[['rd15','rd25'],['ot20','ot30']]){ro[i]=r2(h*jm[i]*KD[i]);ro[l]=r2(r2(h*(jm[i]*KD[i]+jm[l]*KD[l]))-ro[i])}
 ro.ot15=r2(h*jm.ot15*1.5);
 const ot=r2(Object.values(ro).reduce((x,v)=>x+v,0)+num(r.otrm)+num(r.phrm));
 // Tanpa gaji: ikut hari kalendar bulan itu (Akta Kerja s.18A) atau 26 hari.
 const div=c.uplb==='26'?26:new Date(+k.slice(0,4),+k.slice(5),0).getDate(),actg=r2(basic/div*hari(r,'UPL')),ctg=ada(r,'ctg')?num(r.ctg):actg;
 const pay=Math.max(0,basic-ctg),g=r2(pay+ot),w=r2(s.g+g),B=(f,i)=>Math.max(0,r2(f(w)-s[i]));
 const A={epf:epf(pay,num(c.epfr)||11),socso:B(socso,'socso'),skbbk:c.l24?B(x=>skbbk(x,k),'skbbk'):0,eis:B(eis,'eis')},v={};
 for(const i of DED)v[i]=ada(r,i)?num(r[i]):A[i];
 A.pcb=ada(c,'pcbt')?num(c.pcbt):pcb(pay,v.epf,ot+s.g,s.epf,c,k,y);v.pcb=ada(r,'pcb')?num(r.pcb):A.pcb;v.lain=num(r.lain);
 const ded=r2(DED.reduce((x,i)=>x+v[i],0)+v.pcb+v.lain),mt=majikan(w,pay);
 return{...v,basic,h,jm,ro,ot,otrm:num(r.otrm),phrm:num(r.phrm),ctg,pay,g,w,ded,n:r2(g-ded),mj:{epf:mt.epf,socso:Math.max(0,r2(mt.socso-s.mj.socso)),eis:Math.max(0,r2(mt.eis-s.mj.eis))},auto:{...A,...kj,ctg:actg}}}
// Gaji sehari ikut bilangan jam. Pulang potongan jam: [dari, hingga, kadar, RM]
function sehari(basic,otr,j,t){const h=num(otr)||basic/26/8,K={B:[basic/26/8/h||1,1.5],O:[1.5,1.5],R:[1.5,2.5],P:[2,3]}[t],o=[];
 o.push([1,Math.min(8,j),K[0],r2(h*K[0]*Math.min(8,j))]);if(j>8)o.push([9,j,K[1],r2(h*K[1]*(j-8))]);return{h,o,rm:r2(h*(K[0]*Math.min(8,j)+K[1]*Math.max(0,j-8)))}}
return{num,r2,DEF,CUTI,hari,jam,syif,insentif,epf,socso,eis,skbbk,pcb,tujuh,dualima,sehari,DED}})();
if(typeof module!=='undefined')module.exports=Gaji;
