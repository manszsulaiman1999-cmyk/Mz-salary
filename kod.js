// Kod telefon dan kod pengaktifan. Dikongsi oleh app dan halaman penjual.
// Kod pengaktifan ditandatangani (Ed25519) untuk satu kod telefon sahaja. App hanya ada kunci awam, jadi tak boleh buat kod.
const Kod=(()=>{
const AWAM='P6AspGoTAD3Ts3zma72fKQX7Qj4SVID73RBTSTIAcC8=',H='0123456789ABCDEFGHJKMNPQRSTVWXYZ',SELAMA=65535;
const b2=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const s2=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const cek=x=>H[[...x].reduce((a,c,i)=>a+H.indexOf(c)*(2*i+3),0)%32]; // huruf terakhir: kesan salah taip
const baru=()=>{const x=[...crypto.getRandomValues(new Uint8Array(7))].map(v=>H[v%32]).join('');return x+cek(x)};
const papar=id=>'MZ-'+id.slice(0,4)+'-'+id.slice(4);
const baca=t=>{let x=String(t).toUpperCase().replace(/[^0-9A-Z]/g,'');if(x.length===10&&x.startsWith('MZ'))x=x.slice(2);x=x.replace(/O/g,'0').replace(/[IL]/g,'1');return x.length===8&&[...x].every(c=>H.includes(c))&&cek(x.slice(0,7))===x[7]?x:null};
const hari=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const tarikh=n=>{const d=new Date(n*864e5);return d.getUTCDate()+' '+['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'][d.getUTCMonth()]+' '+d.getUTCFullYear()};
const mesej=(id,exp)=>new TextEncoder().encode('mzgaji1|'+id+'|'+exp);
const buat=(id,exp,seed)=>{const g=nacl.sign.detached(mesej(id,exp),nacl.sign.keyPair.fromSeed(b2(seed)).secretKey),u=new Uint8Array(66);u[0]=exp>>8;u[1]=exp&255;u.set(g,2);return'MZK.'+s2(u)};
// Pulang hari tamat, atau null kalau kod bukan untuk telefon ini
const semak=(t,id)=>{const m=/MZK\.([\w-]{88})/.exec(t||'');if(!m)return null;const u=b2(m[1]),exp=u[0]*256+u[1];return nacl.sign.detached.verify(mesej(id,exp),u.slice(2),b2(AWAM))?{exp,kod:m[0]}:null};
const awam=seed=>btoa(String.fromCharCode(...nacl.sign.keyPair.fromSeed(b2(seed)).publicKey))===AWAM;
return{SELAMA,baru,papar,baca,hari,tarikh,buat,semak,awam}})();
