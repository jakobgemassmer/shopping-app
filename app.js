/* QR-Code-Erzeugung (Byte-Modus, Fehlerkorrektur M, Version 1-10), ohne fremde Bibliothek */
function qrMatrix(text){
  const data=Array.from(new TextEncoder().encode(text));
  const CAP=[14,26,42,62,84,106,122,152,180,213];
  const BL=[[10,[[1,16]]],[16,[[1,28]]],[26,[[1,44]]],[18,[[2,32]]],[24,[[2,43]]],[16,[[4,27]]],[18,[[4,31]]],[22,[[2,38],[2,39]]],[22,[[3,36],[2,37]]],[26,[[4,43],[1,44]]]];
  const AL=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
  const v=CAP.findIndex(c=>c>=data.length);
  if(v<0)throw new Error("Text zu lang für den QR-Code");
  const ver=v+1,N=17+4*ver,[ecn,groups]=BL[v],nd=groups.reduce((a,[c,d])=>a+c*d,0);
  const bits=[],put=(x,l)=>{for(let i=l-1;i>=0;i--)bits.push((x>>i)&1)};
  put(4,4);put(data.length,ver<10?8:16);data.forEach(b=>put(b,8));
  put(0,Math.min(4,nd*8-bits.length));while(bits.length%8)bits.push(0);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(""),2));
  for(let p=0;cw.length<nd;p++)cw.push(p%2?17:236);
  const EX=[],LG=[];for(let i=0,x=1;i<255;i++){EX[i]=x;LG[x]=i;x<<=1;if(x&256)x^=0x11d}
  const mul=(a,b)=>a&&b?EX[(LG[a]+LG[b])%255]:0;
  let g=[1];for(let i=0;i<ecn;i++){const h=[];g.forEach((c,j)=>{h[j]=(h[j]||0)^c;h[j+1]=(h[j+1]||0)^mul(c,EX[i])});g=h}
  const rs=d=>{const r=new Array(ecn).fill(0);d.forEach(b=>{const f=b^r[0];r.shift();r.push(0);if(f)g.slice(1).forEach((c,i)=>{r[i]^=mul(c,f)})});return r};
  const blocks=[];let pos=0;groups.forEach(([c,d])=>{for(let i=0;i<c;i++){blocks.push(cw.slice(pos,pos+d));pos+=d}});
  const ecs=blocks.map(rs),out=[],maxd=Math.max(...blocks.map(b=>b.length));
  for(let i=0;i<maxd;i++)blocks.forEach(b=>{if(i<b.length)out.push(b[i])});
  for(let i=0;i<ecn;i++)ecs.forEach(e=>out.push(e[i]));
  const fin=[];out.forEach(b=>{for(let i=7;i>=0;i--)fin.push((b>>i)&1)});
  const M=Array.from({length:N},()=>new Array(N).fill(0)),F=Array.from({length:N},()=>new Array(N).fill(false));
  const set=(r,c,x)=>{if(r>=0&&r<N&&c>=0&&c<N){M[r][c]=x;F[r][c]=true}};
  const finder=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++)set(r+i,c+j,(i>=0&&i<=6&&j>=0&&j<=6&&(i==0||i==6||j==0||j==6||(i>=2&&i<=4&&j>=2&&j<=4)))?1:0)};
  finder(0,0);finder(0,N-7);finder(N-7,0);
  for(let i=8;i<N-8;i++){set(6,i,i%2?0:1);set(i,6,i%2?0:1)}
  const ap=AL[v],la=ap[ap.length-1];
  ap.forEach(r=>ap.forEach(c=>{if((r==6&&c==6)||(r==6&&c==la)||(r==la&&c==6))return;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!=1?1:0)}));
  for(let i=0;i<9;i++){if(i!=6){set(8,i,0);set(i,8,0)}}for(let i=0;i<8;i++){set(8,N-1-i,0);set(N-1-i,8,0)}
  if(ver>=7){let rem=ver;for(let i=0;i<12;i++)rem=(rem<<1)^((rem>>11)*0x1F25);const vb=(ver<<12)|rem;
    for(let i=0;i<18;i++){const x=(vb>>i)&1,a=N-11+i%3,b=Math.floor(i/3);set(b,a,x);set(a,b,x)}}
  let k=0;
  for(let right=N-1;right>=1;right-=2){if(right==6)right=5;
    for(let vert=0;vert<N;vert++)for(let j=0;j<2;j++){const x=right-j,y=((right+1)&2)==0?N-1-vert:vert;
      if(!F[y][x]){M[y][x]=fin[k]||0;k++}}}
  const MK=[(r,c)=>(r+c)%2==0,(r,c)=>r%2==0,(r,c)=>c%3==0,(r,c)=>(r+c)%3==0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2==0,(r,c)=>(r*c)%2+(r*c)%3==0,(r,c)=>((r*c)%2+(r*c)%3)%2==0,(r,c)=>(((r+c)%2)+(r*c)%3)%2==0];
  const build=m=>{
    const A=M.map((row,r)=>row.map((x,c)=>F[r][c]?x:(MK[m](r,c)?x^1:x)));
    const d=m;let rem=d;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>9)*0x537);const fb=((d<<10)|rem)^0x5412,bt=i=>(fb>>i)&1;
    for(let i=0;i<=5;i++)A[i][8]=bt(i);A[7][8]=bt(6);A[8][8]=bt(7);A[8][7]=bt(8);for(let i=9;i<15;i++)A[8][14-i]=bt(i);
    for(let i=0;i<8;i++)A[8][N-1-i]=bt(i);for(let i=8;i<15;i++)A[N-15+i][8]=bt(i);
    A[N-8][8]=1;return A};
  const pen=A=>{let p=0;const R=A.map(r=>r.join("")),C=A[0].map((_,c)=>A.map(r=>r[c]).join(""));
    [R,C].forEach(L=>L.forEach(s=>{(s.match(/0{5,}|1{5,}/g)||[]).forEach(x=>p+=x.length-2);(s.match(/(?=10111010000|00001011101)/g)||[]).forEach(()=>p+=40)}));
    for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const a=A[r][c];if(a===A[r][c+1]&&a===A[r+1][c]&&a===A[r+1][c+1])p+=3}
    const dk=A.flat().filter(x=>x).length,t=N*N;return p+(Math.ceil(Math.abs(dk*20-t*10)/t)-1)*10};
  let best=null,bp=1e9;for(let m=0;m<8;m++){const A=build(m),p=pen(A);if(p<bp){bp=p;best=A}}
  return best;
}
function qrSvg(text){
  const g=qrMatrix(text),N=g.length,q=4;let d="";
  g.forEach((row,r)=>{let c=0;while(c<N){if(row[c]){let e=c;while(e<N&&row[e])e++;d+=`M${c+q} ${r+q}h${e-c}v1h-${e-c}z`;c=e}else c++}});
  return `<svg class="qr" viewBox="0 0 ${N+2*q} ${N+2*q}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const UA=navigator.userAgent||"";
const IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const ANDROID=/Android/.test(UA);
const STANDALONE=!!((window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone);
document.body.classList.toggle("ios",IOS);document.body.classList.toggle("android",ANDROID);document.body.classList.toggle("app",STANDALONE);
/* Prüfung aller Daten, die von außen kommen (Speicher, Datenbank) */
const ID=/^[A-Za-z0-9_-]{1,23}$/,LIM={items:2000,stores:30,aisles:40,name:100,sname:40,aname:60,learn:3000,hist:1500};
const cid=x=>{x=String(x);return ID.test(x)?x:""};
const cstr=(x,n)=>typeof x==="string"?x.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,n):"";
const cts=x=>{x=Number(x);return Number.isFinite(x)&&x>=0?Math.min(Math.floor(x),Date.now()+864e5):0};
const isObj=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
/* ---- Katalog aus Supabase (nur mit Listen-Kennung lesbar) ---- */
const CATK="tc-cat";
let CAT={p:[],s:[],a:[],e:[],at:0},CX={ex:new Map(),kw:[],sug:[],st:new Map(),dkw:{},emo:[]},catBusy=false;
const nst=s=>String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]/g,"");
const stem=t=>t.length>4?t.replace(/(en|er|n|e|s)$/,""):t;
function catSet(c){
  if(!isObj(c)||!Array.isArray(c.p)||!Array.isArray(c.s)||c.p.length>3000||c.s.length>200)return false;
  const p=[],s=[];
  c.p.forEach(x=>{if(Array.isArray(x)&&typeof x[0]==="string"&&x[0].length&&x[0].length<=60&&/^[a-z]{2}$/.test(x[1])&&Number.isFinite(x[3]))p.push([cstr(x[0],60),x[1],!!x[2],x[3]])});
  c.s.forEach(x=>{if(Array.isArray(x)&&typeof x[0]==="string"&&x[0].length&&x[0].length<=60&&typeof x[3]==="string"&&x[3].length&&x[3].length<=40)
    s.push([cstr(x[0],60),(Array.isArray(x[1])?x[1]:[]).filter(a=>typeof a==="string"&&a.length<=60).slice(0,10),Number(x[2])||0,cstr(x[3],40)])});
  const IDR=/^[A-Za-z0-9_-]{1,23}$/,str=(x,n)=>typeof x==="string"&&x.length<=n,A=x=>Array.isArray(x)?x:[];
  const ga=A(c.a).filter(x=>Array.isArray(x)&&IDR.test(x[0])&&str(x[1],16)&&str(x[2],50)&&x[2]&&str(x[3],300)).slice(0,LIM.aisles).map(x=>[x[0],cstr(x[1],16),cstr(x[2],50),x[3].toLowerCase()]);
  const ge=A(c.e).filter(x=>Array.isArray(x)&&str(x[0],16)&&x[0]&&!/[<>&"'\s]/.test(x[0])&&str(x[1],300)).slice(0,200).map(x=>[x[0],x[1].toLowerCase()]);
  CAT={p,s,a:ga,e:ge,at:Number(c.at)||0};
  const ex=new Map(),kw=[],st=new Map();
  p.forEach(([t,a])=>{const k=t.toLowerCase();if(!ex.has(k))ex.set(k,a);if(k.length>=3&&/^[a-zäöüß]+$/.test(k))kw.push([k,stem(k),a])});
  s.forEach(e=>{[e[0],...e[1]].forEach(n=>{const k=nst(n);if(k&&!st.has(k))st.set(k,e)})});
  const dkw={};ga.forEach(x=>{dkw[x[0]]=x[3].split(/\s+/).filter(Boolean)});
  CX={ex,kw,st,dkw,emo:ge,sug:p.filter(x=>x[2]).sort((a,b)=>a[3]-b[3]).map(x=>x[0])};
  return true;
}
try{catSet(JSON.parse(localStorage.getItem(CATK)))}catch(e){}
async function catLoad(force){
  if(!L||catBusy||(!force&&CAT.p.length&&CAT.a.length&&Date.now()-CAT.at<12*36e5))return;
  catBusy=true;
  try{
    const h={headers:H(),cache:"no-store"};
    const T=["product_catalog?select=term,aisle,suggest,rank&order=rank.asc,term.asc&limit=3000","store_catalog?select=name,aliases,rank,category&order=rank.asc&limit=200",
      "default_aisles?select=id,emoji,name,keywords&order=position.asc,id.asc&limit=100",
      "emoji_choices?select=emoji,keywords&order=position.asc&limit=300"];
    const rr=await Promise.all(T.map(t=>fetch(SB+"/rest/v1/"+t,h)));
    if(rr.every(r=>r.ok)){
      const [jp,js,ja,je]=(await Promise.all(rr.map(r=>r.json()))).map(x=>Array.isArray(x)?x.filter(isObj):[]);
      if(jp.length&&ja.length){
        const c={at:Date.now(),p:jp.map(x=>[x.term,x.aisle,x.suggest,x.rank]),s:js.map(x=>[x.name,x.aliases,x.rank,x.category]),
          a:ja.map(x=>[x.id,x.emoji,x.name,x.keywords]),e:je.map(x=>[x.emoji,x.keywords])};
        if(catSet(c)){
          try{localStorage.setItem(CATK,JSON.stringify(c))}catch(e){}
          if(L){render();obShow()}
        }
      }
    }
  }catch(e){}
  catBusy=false;
}
/* Standard-Gang laut Katalog (Gang-Kennung wie in default_aisles) oder "" */
function catAisle(n){
  const k=n.toLowerCase().trim();if(CX.ex.has(k))return CX.ex.get(k);
  const toks=k.replace(/\([^)]*\)/g," ").split(/[^a-zäöüß]+/).filter(Boolean);
  if(toks.some(t=>t==="tk"||t.startsWith("tiefkühl")||t==="gefroren"))return "tk";
  let best="",bs=0;
  toks.forEach(t=>{
    const b=stem(t);
    if(CX.ex.has(t)&&3*t.length+1>bs){bs=3*t.length+1;best=CX.ex.get(t)}
    CX.kw.forEach(([w,wb,a])=>{
      const sc=(t===w||b===wb)?3*w.length:(t.endsWith(w)||(wb.length>=3&&b.endsWith(wb)))?2*w.length:t.startsWith(w)?0.9*w.length:0;
      if(sc>bs){bs=sc;best=a}
    });
  });
  return best;
}
/* Standard-Gang auf die Gänge eines Geschäfts abbilden: gleiche Kennung, sonst passender Name */
function mapAisle(s,a){
  if(!a)return "";if(has(s,a))return a;
  const w=CX.dkw[a]||[],nm=x=>splitName(x.name)[1].toLowerCase();
  const f=s.aisles.find(x=>w.some(k=>nm(x).startsWith(k)))||s.aisles.find(x=>w.some(k=>nm(x).includes(k)));
  return f?f.id:"";
}
/* Standards aus Supabase */
const defA=()=>CAT.a.map(([id,e,n])=>({id,name:(e?e+" ":"")+n}));
/* Ersatz, solange noch keine Geschäfte gewählt sind (z. B. ohne Internet beim ersten Start) */
const mkSt=()=>[{id:"sm",name:"Supermarkt",s:0,aisles:[],t:0}];
const storeCat=n=>CX.st.get(nst(n))||null;
/* Emoji für Gänge */
const EMRE=/^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*/u;
function splitName(n){const m=EMRE.exec(n||"");return m?[m[1],n.slice(m[0].length)]:["",n||""]}
function emoSug(text){const t=text.toLowerCase(),pos=k=>Math.min(...k.split(" ").filter(Boolean).map(w=>{const i=t.indexOf(w);return i<0?1e9:i}));return CX.emo.map(([e,k],x)=>[pos(k),x,e]).filter(x=>x[0]<1e9).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
const K="tc-v1";
function hbump(h,n){const k=n.toLowerCase();if(k==="__proto__")return;h[k]=[n,(h[k]?h[k][1]:0)+1];const ks=Object.keys(h).filter(x=>x!==k);if(ks.length>400){ks.sort((a,b)=>h[a][1]-h[b][1]);ks.slice(0,50).forEach(x=>delete h[x])}}
let S=load(),cur=null,ce=null,qrOn=false,qt=null;
function load(){
  let j=null;try{j=JSON.parse(localStorage.getItem(K))}catch(e){}
  if(!isObj(j))j={};
  try{return fin(migrate(j))}catch(e){return fin({})}
}
function migrate(j){
  if(!Array.isArray(j.items))j.items=[];
  if(!Array.isArray(j.stores))j.stores=mkSt();
  if(!j.v||j.v<4){
    const ga=Array.isArray(j.aisles)?j.aisles:defA();
    j.stores.forEach(s=>{s.aisles=s.s?ga.map(a=>({...a})):[]});
    const L=isObj(j.learn)?j.learn:{};j.learn={};
    Object.keys(L).forEach(k=>j.stores.forEach(s=>{if(s.s)j.learn[s.id+"|"+k]=L[k]}));
    delete j.aisles;j.v=4;
  }
  return j;
}
function fin(j){
  const R={v:4,items:[],stores:[],learn:{},hist:{},gone:{},ob:j.ob?1:0},seenS=new Set();
  if(isObj(j.gone))Object.keys(j.gone).slice(0,200).forEach(k=>{const id=cid(k),t=cts(j.gone[k]);if(id&&id!=="__proto__")R.gone[id]=t});
  (Array.isArray(j.stores)?j.stores:[]).slice(0,LIM.stores).forEach(s=>{
    if(!isObj(s))return;const id=cid(s.id),name=cstr(s.name,LIM.sname);
    if(!id||!name||seenS.has(id))return;seenS.add(id);
    const seenA=new Set(),aisles=[];
    (Array.isArray(s.aisles)?s.aisles:[]).slice(0,LIM.aisles).forEach(a=>{
      if(!isObj(a))return;const aid=cid(a.id),an=cstr(a.name,LIM.aname);
      if(aid&&an&&!seenA.has(aid)){seenA.add(aid);aisles.push({id:aid,name:an})}});
    R.stores.push({id,name,s:s.s?1:0,aisles,t:cts(s.t)});
  });
  if(!R.stores.length)R.stores=mkSt();
  (Array.isArray(j.items)?j.items:[]).slice(0,LIM.items).forEach(i=>{
    if(!isObj(i))return;const id=cid(i.id),n=cstr(i.n,LIM.name);if(!id||!n)return;
    const it={id,n,a:i.a?cid(i.a):"",s:i.s?cid(i.s):"",d:i.d?true:false,t:cts(i.t)};
    if(i.x)it.x=1;R.items.push(it);
  });
  if(isObj(j.learn))Object.keys(j.learn).slice(0,LIM.learn).forEach(k=>{
    if(k==="__proto__"||k.length>200||k.indexOf("|")<1)return;const v=cid(j.learn[k]);if(v)R.learn[k]=v});
  if(isObj(j.hist))Object.keys(j.hist).slice(0,LIM.hist).forEach(k=>{
    const e=j.hist[k];if(k==="__proto__"||!Array.isArray(e))return;
    const n=cstr(e[0],LIM.name),c=Math.min(Math.max(Math.floor(Number(e[1]))||1,1),1e6);if(n)R.hist[k.slice(0,LIM.name)]=[n,c]});
  else R.items.forEach(i=>hbump(R.hist,i.n));
  const sd=R.stores.some(s=>s.id===j.sel);R.sel=sd?j.sel:(R.stores[0]?R.stores[0].id:"");
  R.view=(j.view==="all"||R.stores.some(s=>s.id===j.view))?j.view:"all";
  return R;
}
const now=()=>Date.now();
/* ---- Supabase: Ende-zu-Ende-verschlüsselte Synchronisation ---- */
const SB="https://imveeijdkunumxcuqlfj.supabase.co",WSB="wss://imveeijdkunumxcuqlfj.supabase.co";
const KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImltdmVlaWpka3VudW14Y3VxbGZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMzg0NjIsImV4cCI6MjExMTgxNDQ2Mn0.ANSVbFLaPQYpoujASgIO4-kgBSR-UwE6FqGEl0uNImw";
const SEC=/^[A-Za-z0-9_-]{43,128}$/;
let L=null,SY={cur:"",k:{}},gtxt="",busy=false,again=false,kt,purged=false,PJ=null;
try{const y=JSON.parse(localStorage.getItem("tc-sy"));if(isObj(y)&&typeof y.cur==="string"&&y.cur.length<=40&&isObj(y.k)){SY.cur=y.cur;Object.keys(y.k).slice(0,6000).forEach(k=>{if(k!=="__proto__"&&/^[ism][A-Za-z0-9_-]{1,23}$/.test(k)&&Number.isFinite(y.k[k]))SY.k[k]=y.k[k]})}}catch(e){}
const saveSY=()=>{try{localStorage.setItem("tc-sy",JSON.stringify(SY))}catch(e){}};
function save(clean){
  const lim=now()-30*864e5;
  S.items=S.items.filter(i=>!i.x||i.t>lim);
  try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast("Speichern nicht möglich")}
  if(!clean){again=true;if(L){clearTimeout(kt);kt=setTimeout(sync,800)}}
}
function stat(){const v=vis(),d=v.filter(i=>i.d).length;$("sub").textContent=(v.length?d+" von "+v.length+" im Wagen":"Bereit zum Planen")+(gtxt?" · "+gtxt:"")}
const u8=s=>new TextEncoder().encode(s);
const b64u=a=>{let t="";a.forEach(c=>t+=String.fromCharCode(c));return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unb64u=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");
/* Aus dem Geheimnis (#secret) werden zwei getrennte Werte abgeleitet (HKDF-SHA-256):
   list_id = öffentlich, ordnet die Zeilen in Supabase zu. Schlüssel = AES-GCM, verlässt den Browser nie (nicht auslesbar). */
async function derive(sec){
  const raw=unb64u(sec);if(raw.length<32)throw new Error("kurz");
  const base=await crypto.subtle.importKey("raw",raw,"HKDF",false,["deriveBits","deriveKey"]);
  const salt=u8("trolley-captain/v1");
  const idb=await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info:u8("list-id")},base,256);
  const key=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt,info:u8("encryption-key")},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  return{id:hex(new Uint8Array(idb)),key};
}
async function seal(rid,obj){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:u8(L.id+":"+rid)},L.key,u8(JSON.stringify(obj))));
  const o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return b64u(o);
}
async function unseal(rid,data){
  const a=unb64u(data);if(a.length<29)throw new Error("kurz");
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(0,12),additionalData:u8(L.id+":"+rid)},L.key,a.slice(12));
  return JSON.parse(new TextDecoder().decode(pt));
}
const H=j=>({apikey:KEY,Authorization:"Bearer "+KEY,"x-list-id":L.id,...(j?{"Content-Type":"application/json"}:{})});
async function pull(){
  let q="";if(SY.cur){const ms=Date.parse(SY.cur);if(ms)q="&updated_at=gt."+encodeURIComponent(new Date(ms-5000).toISOString())}
  const all=[];let off=0,n;
  do{
    const r=await fetch(SB+"/rest/v1/items?select=id,data,deleted,t,updated_at"+q+"&order=updated_at.asc,id.asc&limit=1000&offset="+off,{headers:H(),cache:"no-store"});
    if(!r.ok)throw{status:r.status};
    const j=await r.json();if(!Array.isArray(j)||j.length>1000)throw{status:-1};
    all.push(...j);n=j.length;off+=n;
  }while(n===1000&&off<6000);
  const p={s:[],i:[]},seen=[];let mx=Date.parse(SY.cur)||0;
  for(const r of all){
    if(!isObj(r)||typeof r.id!=="string"||typeof r.data!=="string"||r.data.length>16384)continue;
    const k=r.id[0],id=r.id.slice(1);if(!ID.test(id)||(k!=="i"&&k!=="s"))continue;
    let o;try{o=await unseal(r.id,r.data)}catch(e){continue}
    if(!isObj(o))continue;
    const t=cts(o.t);if(t!==Number(r.t))continue;
    if(k==="i")p.i.push([id,o.n,o.a,o.d?1:0,t,o.x?1:0,o.s]);
    else p.s.push([id,o.name,o.f?1:0,o.al,t,o.x?1:0]);
    seen.push([r.id,t]);
    const ms=Date.parse(r.updated_at);if(ms>mx)mx=ms;
  }
  if(p.i.length||p.s.length){
    try{merge(p)}catch(e){throw{status:-1}}
    save(true);render();
  }
  seen.forEach(([rid,t])=>{SY.k[rid]=Math.max(SY.k[rid]||0,t)});
  if(mx)SY.cur=new Date(mx).toISOString();
  saveSY();
}
async function push(){
  const w=[];
  S.items.forEach(i=>{const rid="i"+i.id;if(!(rid in SY.k)||i.t>SY.k[rid])w.push([rid,{n:i.n,a:i.a,s:i.s||"",d:i.d?1:0,x:i.x?1:0,t:i.t},i.t,!!i.x])});
  if(!("mlist" in SY.k))w.push(["mlist",{v:1,t:0},0,false]);
  Object.keys(S.gone).forEach(id=>{const rid="s"+id,t=S.gone[id];if(!(rid in SY.k)||t>SY.k[rid])w.push([rid,{name:"x",f:0,al:[],x:1,t},t,false])});
  S.stores.forEach(s=>{const rid="s"+s.id,t=s.t||0;if(!(rid in SY.k)||t>SY.k[rid])w.push([rid,{name:s.name,f:s.s?1:0,al:s.aisles.map(a=>[a.id,a.name]),t},t,false])});
  for(let x=0;x<w.length;x+=100){
    const ch=w.slice(x,x+100),body=[];
    for(const [rid,o,t,del] of ch)body.push({list_id:L.id,id:rid,data:await seal(rid,o),deleted:del,t});
    const r=await fetch(SB+"/rest/v1/items?on_conflict=list_id,id",{method:"POST",headers:{...H(true),Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(body)});
    if(!r.ok)throw{status:r.status};
    ch.forEach(([rid,,t])=>{SY.k[rid]=Math.max(SY.k[rid]||0,t)});
  }
  saveSY();return w.length;
}
async function sync(){
  if(!L){return}
  if(busy){again=true;return}
  busy=true;again=false;let ok=false;const me=L;gtxt="synchronisiere…";stat();
  try{
    await pull();
    const n=await push();
    if(L!==me)throw{status:0};
    ok=true;gtxt="☁️ synchron";catLoad();
    if(n)RT.ping();
    if(!purged){purged=true;
      fetch(SB+"/rest/v1/items?deleted=eq.true&updated_at=lt."+encodeURIComponent(new Date(now()-30*864e5).toISOString()),{method:"DELETE",headers:H()}).catch(()=>{})}
  }catch(e){const c=e&&e.status;gtxt=c===-1?"Daten ungültig":(c===401||c===403)?"Zugriff verweigert":"offline"}
  busy=false;stat();
  if(again&&L)setTimeout(sync,300);
}
/* Echtzeit: Supabase Realtime Broadcast (Kanal = list_id). Es wird nur "es gab eine Änderung" gemeldet, keine Daten. */
const RT={ws:null,hb:0,tm:0,rc:0,seq:0,
  topic(){return"realtime:tc-"+L.id},
  send(o){try{if(RT.ws&&RT.ws.readyState===1)RT.ws.send(JSON.stringify(o))}catch(e){}},
  open(){
    if(RT.ws||!L||document.hidden||typeof WebSocket==="undefined")return;
    let ws;try{ws=new WebSocket(WSB+"/realtime/v1/websocket?apikey="+KEY+"&vsn=1.0.0")}catch(e){return}
    RT.ws=ws;const tp=RT.topic();
    ws.onopen=()=>{
      RT.rc=0;
      RT.send({topic:tp,event:"phx_join",payload:{config:{broadcast:{self:false,ack:false},presence:{key:""},postgres_changes:[],private:false},access_token:KEY},ref:String(++RT.seq),join_ref:"1"});
      clearInterval(RT.hb);RT.hb=setInterval(()=>RT.send({topic:"phoenix",event:"heartbeat",payload:{},ref:String(++RT.seq)}),25000);
    };
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
      if(isObj(m)&&m.event==="broadcast"&&m.topic===tp){clearTimeout(RT.dt);RT.dt=setTimeout(sync,150)}};
    ws.onclose=()=>{clearInterval(RT.hb);if(RT.ws===ws)RT.ws=null;
      if(L&&!document.hidden){RT.rc=Math.min(RT.rc+1,6);clearTimeout(RT.tm);RT.tm=setTimeout(RT.open,1000*Math.pow(2,RT.rc))}};
    ws.onerror=()=>{try{ws.close()}catch(e){}};
  },
  close(){clearTimeout(RT.tm);clearInterval(RT.hb);const w=RT.ws;RT.ws=null;if(w){w.onclose=null;try{w.close()}catch(e){}}},
  ping(){if(L)RT.send({topic:RT.topic(),event:"broadcast",payload:{type:"broadcast",event:"ch",payload:{}},ref:String(++RT.seq),join_ref:"1"})}
};
function parseSecret(t){
  t=String(t||"").trim();const m=/secret=([A-Za-z0-9_-]+)/.exec(t);
  const s=m?m[1]:(/^[A-Za-z0-9_-]+$/.test(t)?t:"");return SEC.test(s)?s:"";
}
async function useList(sec,fresh,isNew){
  let d;try{d=await derive(sec)}catch(e){toast("Link ungültig");return false}
  RT.close();clearTimeout(kt);
  L={sec,id:d.id,key:d.key};busy=false;purged=false;gtxt="";
  try{localStorage.setItem("tc-secret",sec)}catch(e){}
  if(fresh){S=fin({ob:isNew?1:0});SY={cur:"",k:{}};save(true);saveSY();cur=null;ce=null}
  try{history.replaceState(null,"",location.pathname+location.search+"#secret="+sec)}catch(e){}
  document.body.classList.remove("st");
  render();sync();RT.open();ibShow();obShow();return true;
}
function leaveList(){
  RT.close();clearTimeout(kt);L=null;
  ["tc-secret",K,"tc-sy"].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  S=fin({});SY={cur:"",k:{}};gtxt="";
  try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  closeSheet();render();document.body.classList.add("st");ibShow();
}
function toast(m,ms){const t=$("ts");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),ms||2600)}
const has=(s,id)=>s.aisles.some(a=>a.id===id);
function guess(n,sd){
  const s=st(sd);if(!s||!s.s)return "";
  const k=n.toLowerCase().trim(),L=S.learn[sd+"|"+k];
  if(L&&has(s,L))return L;
  return mapAisle(s,catAisle(n));
}
function sugg(q){
  const f=q.split(/[,;\n]/).pop().trim().toLowerCase();
  if(!f)return[];
  const out=[],seen=new Set();
  const push=(n,sc)=>{const k=n.toLowerCase();if(seen.has(k)||k===f)return;seen.add(k);out.push([sc,n])};
  Object.values(S.hist).concat(S.items.map(i=>[i.n,1])).forEach(([n,c])=>{const k=n.toLowerCase();if(k.startsWith(f))push(n,1000+c);else if(f.length>1&&k.includes(" "+f))push(n,500+c)});
  CX.sug.forEach((n,x)=>{const k=n.toLowerCase();if(k.startsWith(f))push(n,100-x/100);else if(f.length>1&&k.includes(" "+f))push(n,50-x/100)});
  return out.sort((a,b)=>b[0]-a[0]||a[1].localeCompare(b[1],"de")).slice(0,6).map(x=>x[1]);
}
function showSg(){const l=sugg($("in").value),g=$("sg");g.classList.toggle("on",l.length>0);g.innerHTML=l.map(n=>`<button data-n="${esc(n)}">${esc(n)}</button>`).join("")}
const st=id=>S.stores.find(s=>s.id===id);
const sid=i=>st(i.s)?i.s:(S.stores[0]?S.stores[0].id:"");
const vis=()=>S.items.filter(i=>!i.x&&(S.view==="all"||sid(i)===S.view));
const IC={more:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>`, up:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>`, dn:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`, x:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`, cmp:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>`};
const row=i=>`<div class="it${i.d?" d":""}" data-id="${esc(i.id)}"><button class="ck" aria-label="Abhaken"></button><span class="nm">${esc(i.n)}${i.d&&S.view==="all"?`<small> · ${esc(st(sid(i)).name)}</small>`:""}</span><button class="mo" aria-label="Mehr">${IC.more}</button></div>`;
function grp(s,l){
  if(!s.s)return l.map(row).join("");
  let h="";
  s.aisles.forEach(a=>{const x=l.filter(i=>i.a===a.id);if(x.length)h+=`<h3>${esc(a.name)}<span>${x.length}</span></h3>`+x.map(row).join("")});
  const r=l.filter(i=>!has(s,i.a));
  if(r.length)h+=`<h3>🛒 Sonstiges<span>${r.length}</span></h3>`+r.map(row).join("");
  return h;
}
function render(){
  const v=vis(),open=v.filter(i=>!i.d),done=v.filter(i=>i.d);
  stat();
  $("prog").style.width=(v.length?done.length/v.length*100:0)+"%";
  const cnt=id=>S.items.filter(i=>!i.x&&!i.d&&(id==="all"||sid(i)===id)).length;
  $("tabs").innerHTML=[["all","Alle"],...S.stores.map(s=>[s.id,s.name])].map(([id,n])=>`<button class="tab${S.view===id?" on":""}" data-v="${esc(id)}">${esc(n)}<i>${cnt(id)||""}</i></button>`).join("");
  $("tg").innerHTML="<em>Für</em>"+S.stores.map(s=>`<button data-t="${esc(s.id)}" class="${S.sel===s.id?"on":""}">${esc(s.name)}</button>`).join("");
  let h="";
  S.stores.forEach(s=>{const l=open.filter(i=>sid(i)===s.id);if(l.length)h+=`<section>${S.view==="all"?`<h4>${esc(s.name)}<span>${l.length}</span></h4>`:""}${grp(s,l)}</section>`});
  if(done.length)h+=`<section><h3>✓ Im Wagen<span>${done.length}</span><button id="clr">Leeren</button></h3>${done.map(row).join("")}</section>`;
  if(!v.length)h=`<div class="empty"><b>🛒</b>Noch nichts auf der Liste.<br>Wähle unten das Geschäft und tippe ein Produkt ein – mehrere gehen auch mit Komma getrennt.</div>`;
  $("list").innerHTML=h;
}
let AQ=[];
function add(txt){
  const unk=[],s=st(S.sel);
  txt.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean).forEach(n=>{
    n=cstr(n[0].toUpperCase()+n.slice(1),LIM.name);if(!n)return;
    const it={id:uid()+uid(),n,a:guess(n,S.sel),s:S.sel,d:false,t:now()};
    S.items.push(it);hbump(S.hist,n);
    if(s&&s.s&&s.aisles.length&&!it.a)unk.push(it.id);
  });
  save();render();
  if(unk.length){AQ=AQ.concat(unk);if(!document.body.classList.contains("so"))askNext()}
}
/* Unbekanntes Produkt: nach dem Gang fragen */
function askNext(){
  while(AQ.length){const i=S.items.find(x=>x.id===AQ[0]),s=i&&st(sid(i));if(i&&!i.x&&s&&s.s&&!has(s,i.a))break;AQ.shift()}
  if(!AQ.length){if(document.body.classList.contains("so")&&/data-q=/.test($("sh").innerHTML))closeSheet();return}
  const i=S.items.find(x=>x.id===AQ[0]),s=st(sid(i));
  sheet(`<h2>Wo findest du „${esc(i.n)}“?</h2><p class="hint">${esc(s.name)}: In welchem Gang liegt das Produkt? Die App merkt sich deine Wahl.</p><div class="chips">${s.aisles.map(a=>`<button class="chip" data-q="${esc(a.id)}">${esc(a.name)}</button>`).join("")}</div><button class="skip" id="qskip">Überspringen${AQ.length>1?` (noch ${AQ.length-1})`:""}</button>`);
}
const kill=i=>{i.x=1;i.t=now()};
function sheet(h){qrOn=false;clearTimeout(qt);$("sh").innerHTML='<div class="grab"></div>'+h;document.body.classList.add("so")}
function closeSheet(){
  document.body.classList.remove("so");
  if(qrOn){qrOn=false;clearTimeout(qt);setTimeout(()=>{if(!qrOn&&!document.body.classList.contains("so"))$("sh").innerHTML=""},400)}
}
function itemSheet(i){
  const s=st(sid(i));
  sheet(`<h2>${esc(i.n)}</h2><p class="hint">Geschäft</p><div class="chips">${S.stores.map(x=>`<button class="chip${x.id===s.id?" on":""}" data-s="${esc(x.id)}">${esc(x.name)}</button>`).join("")}</div>${s.s?`<p class="hint">Gang in ${esc(s.name)} (die App merkt sich deine Wahl fürs nächste Mal)</p><div class="chips">${s.aisles.map(a=>`<button class="chip${a.id===i.a?" on":""}" data-a="${esc(a.id)}">${esc(a.name)}</button>`).join("")}</div>`:""}<button class="del" id="del">Von der Liste löschen</button>`);
}
let NSO=false,EMO_OPEN=null,OBSEL=[];
/* Erste Frage einer neuen Liste: Welche Geschäfte? (sobald der Katalog da ist) */
function obShow(){
  if(!L||!S.ob||!CAT.s.length||document.body.classList.contains("so"))return;
  obSheet();
}
function obSheet(){
  const gr=new Map();CAT.s.forEach(e=>{if(!gr.has(e[3]))gr.set(e[3],[]);gr.get(e[3]).push(e)});
  const own=OBSEL.filter(n=>!storeCat(n));
  const chip=n=>`<button class="chip${OBSEL.includes(n)?" on":""}" data-ob="${esc(n)}">${esc(n)}</button>`;
  sheet(`<h2>Welche Geschäfte besuchst du regelmäßig?</h2><p class="hint">Tippe alle an, die du nutzt. Weitere kannst du später jederzeit hinzufügen.</p>`
    +[...gr].map(([g,l])=>`<p class="obg">${esc(g)}</p><div class="chips">${l.map(e=>chip(e[0])).join("")}</div>`).join("")
    +(own.length?`<p class="obg">Eigene</p><div class="chips">${own.map(chip).join("")}</div>`:"")
    +`<div class="ar"><input id="obn" placeholder="Anderes Geschäft" autocomplete="off" aria-label="Anderes Geschäft"><button class="gb" id="oba">Hinzufügen</button></div>`
    +`<button class="fin" id="obk">${OBSEL.length?`Fertig (${OBSEL.length})`:"Fertig"}</button><button class="skip" id="obs">Später</button>`);
}
function obDone(){
  if(OBSEL.length){
    const old=S.stores.filter(s=>s.id==="sm"&&!S.items.some(i=>!i.x&&sid(i)==="sm"));
    OBSEL.slice(0,LIM.stores).forEach(n=>{if(!S.stores.some(s=>nst(s.name)===nst(n))&&S.stores.length<LIM.stores)S.stores.push({id:uid(),name:n,s:0,aisles:[],t:now()})});
    old.forEach(s=>{if(S.stores.length>1){S.gone[s.id]=now();dropStore(s.id)}});
    S.sel=S.stores[0].id;
  }
  S.ob=0;OBSEL=[];save();render();closeSheet();
}
function storeSug(q){
  const k=nst(q),have=new Set(S.stores.map(s=>nst(s.name)));
  const ok=e=>![e[0],...e[1]].some(n=>have.has(nst(n)));
  let l=CAT.s.filter(ok);
  if(k)l=l.filter(e=>[e[0],...e[1]].some(n=>nst(n).startsWith(k))).concat(l.filter(e=>![e[0],...e[1]].some(n=>nst(n).startsWith(k))&&[e[0],...e[1]].some(n=>nst(n).includes(k))));
  return l.slice(0,8).map(e=>`<button class="chip sc" data-ns="${esc(e[0])}">${esc(e[0])}</button>`).join("");
}
function newStore(n){
  n=cstr(n,LIM.sname);if(!n)return toast("Bitte einen Namen eingeben");
  const e=storeCat(n);if(e)n=e[0];
  if(S.stores.some(s=>nst(s.name)===nst(n)))return toast(n+" gibt es schon");
  if(S.stores.length>=LIM.stores)return toast("Höchstens "+LIM.stores+" Geschäfte");
  S.stores.push({id:uid(),name:n,s:0,aisles:[],t:now()});NSO=false;save();render();setSheet();
}
function setSheet(){
  const m=S.stores.length;
  sheet(`<h2>Geschäfte</h2><p class="hint">Mit dem Kompass-Schalter werden die Produkte eines Geschäfts nach Gängen sortiert. Die Reihenfolge der Gänge stellst du für jedes Geschäft einzeln ein.</p>${S.stores.map(s=>`<div class="ar sr" data-s="${esc(s.id)}"><input value="${esc(s.name)}" aria-label="Name des Geschäfts"><button data-g="1"${s.s?"":' class="off"'} aria-pressed="${s.s?"true":"false"}" aria-label="Nach Gängen sortieren">${IC.cmp}</button>${s.s?`<button data-e="1" class="gb">Gänge ›</button>`:""}<button data-m="x" aria-label="Geschäft löschen"${m>1?"":" disabled"}>${IC.x}</button></div>`).join("")}${NSO?`<div class="nsb"><input class="fi" id="nsn" placeholder="Name, z. B. REWE" autocomplete="off" aria-label="Name des neuen Geschäfts"><div class="chips" id="nss">${storeSug("")}</div><button class="add2" id="nsa">Hinzufügen</button></div>`:`<button class="add2" id="ns">+ Neues Geschäft</button>`}<button class="fin" id="ok">Fertig</button>`);
  if(NSO){const x=$("nsn");if(x&&x.focus)x.focus()}
}
function aisleSheet(id){
  ce=id;const s=st(id),n=s.aisles.length;
  sheet(`<h2>Gänge: ${esc(s.name)}</h2><p class="hint">So läufst du durch ${esc(s.name)}. Die Liste wird in dieser Reihenfolge sortiert.</p>${s.aisles.map((a,x)=>{const [em,tx]=splitName(a.name);return `<div class="ar" data-a="${esc(a.id)}"><button class="em${EMO_OPEN===a.id?" on":""}" data-em="1" aria-label="Emoji wählen" aria-expanded="${EMO_OPEN===a.id}">${esc(em||"＋")}</button><input value="${esc(tx)}" aria-label="Name des Gangs"><button data-m="-1" aria-label="Nach oben"${x?"":" disabled"}>${IC.up}</button><button data-m="1" aria-label="Nach unten"${x<n-1?"":" disabled"}>${IC.dn}</button><button data-m="x" aria-label="Gang löschen">${IC.x}</button></div>`+(EMO_OPEN===a.id?emoGrid(tx):"")}).join("")}<button class="add2" id="na">+ Neuen Gang hinzufügen</button><button class="add2" id="nd">Standard-Gänge ergänzen</button><button class="fin" id="back">Fertig</button>`);
}
function emoGrid(tx){
  if(!CX.emo.length)return `<div class="emg"><p>Emojis werden geladen, sobald die App online ist.</p></div>`;
  const sg=emoSug(tx),rest=CX.emo.map(x=>x[0]).filter(e=>!sg.includes(e));
  const b=e=>`<button data-pe="${esc(e)}">${esc(e)}</button>`;
  return `<div class="emg">${sg.length?`<p>Passend</p><div>${sg.map(b).join("")}</div><p>Alle</p>`:""}<div>${rest.map(b).join("")}</div></div>`;
}
/* Kopplung: Der Code liegt nur im Adress-Fragment (wird nie an einen Server gesendet) */
/* Geschäft entfernen: Produkte wandern ins erste verbleibende Geschäft */
function dropStore(id){
  const x=S.stores.findIndex(s=>s.id===id);if(x<0||S.stores.length<2)return;
  const f=S.stores[x===0?1:0].id;
  S.items.forEach(i=>{if(i.s===id){i.s=f;i.a=guess(i.n,f);i.t=now()}});
  S.stores.splice(x,1);
  if(!st(S.sel))S.sel=S.stores[0].id;
  if(S.view!=="all"&&!st(S.view))S.view="all";
}
function merge(p){
  if(!isObj(p)||!Array.isArray(p.i)||p.i.length>LIM.items*2||(p.s!=null&&(!Array.isArray(p.s)||p.s.length>LIM.stores*2)))throw new Error("Ungültige Daten");
  let na=0,nu=0;
  const rowAis=(arr,max)=>{const out=[],seen=new Set();(Array.isArray(arr)?arr:[]).slice(0,max).forEach(x=>{
    if(!Array.isArray(x))return;const aid=cid(x[0]),an=cstr(x[1],LIM.aname);if(aid&&an&&!seen.has(aid)){seen.add(aid);out.push({id:aid,name:an})}});return out};
  const legacy=rowAis(p.a,LIM.aisles);
  const ps=new Map();
  (Array.isArray(p.s)?p.s:[]).slice(0,LIM.stores).forEach(r=>{
    if(!Array.isArray(r))return;const id=cid(r[0]),name=cstr(r[1],LIM.sname);if(!id||!name)return;
    ps.set(id,{id,name,s:r[2]?1:0,aisles:Array.isArray(r[3])?rowAis(r[3],LIM.aisles):null,t:cts(r[4]),x:r[5]?1:0});
  });
  const rows=[];
  p.i.slice(0,LIM.items*2).forEach(r=>{
    if(!Array.isArray(r))return;const id=cid(r[0]),n=cstr(r[1],LIM.name);if(!id||!n)return;
    rows.push({id,n,a:r[2]?cid(r[2]):"",d:r[3]?1:0,t:cts(r[4]),x:r[5]?1:0,s:r[6]?cid(r[6]):""});
  });
  const alOf=id=>{const x=ps.get(id);return x&&x.aisles?x.aisles:legacy};
  /* erst neue Geschäfte übernehmen, dann gelöschte entfernen */
  ps.forEach(x=>{if(!x.x&&!st(x.id)&&!(S.gone[x.id]>=x.t)&&S.stores.length<LIM.stores)S.stores.push({id:x.id,name:x.name,s:x.s,aisles:x.s?alOf(x.id).map(a=>({...a})):[],t:x.t})});
  ps.forEach(x=>{if(!x.x)return;if(!(S.gone[x.id]>=x.t))S.gone[x.id]=x.t;const s=st(x.id);if(s&&x.t>=(s.t||0))dropStore(x.id)});
  S.stores.forEach(s=>{const x=ps.get(s.id);if(x&&x.aisles&&x.t>(s.t||0)){
    s.name=x.name;s.s=x.s;s.aisles=x.aisles.map(a=>({...a}));s.t=x.t;
    S.items.forEach(i=>{if(!i.x&&sid(i)===s.id&&!has(s,i.a))i.a=guess(i.n,s.id)})}});
  rows.forEach(r=>{if(r.x)return;const s=st(r.s);if(s&&s.s&&r.a&&!has(s,r.a)&&s.aisles.length<LIM.aisles){const f=alOf(s.id).find(a=>a.id===r.a);if(f)s.aisles.push({...f})}});
  const by=new Map(S.items.map(i=>[i.id,i]));
  rows.forEach(r=>{
    const o=by.get(r.id);
    if(o){if(r.t>o.t){o.n=r.n;o.a=r.a;if(r.s)o.s=r.s;o.d=!!r.d;o.t=r.t;if(r.x)o.x=1;else delete o.x;nu++}return}
    if(S.items.length>=LIM.items)return;
    if(!r.x&&!r.d&&S.items.some(i=>!i.x&&!i.d&&i.n.toLowerCase()===r.n.toLowerCase()&&sid(i)===sid({s:r.s})))return;
    const it={id:r.id,n:r.n,a:r.a,s:r.s,d:!!r.d,t:r.t};if(r.x)it.x=1;
    S.items.push(it);by.set(r.id,it);if(!r.x){na++;hbump(S.hist,r.n)}
  });
  return[na,nu];
}
function syncSheet(){
  if(!L)return;
  sheet(`<h2>Liste teilen</h2><p class="hint">Alle Geräte mit diesem Link teilen dieselbe Liste. Die Einträge werden im Browser verschlüsselt, die Datenbank kann sie nicht lesen.</p>`
    +`<button class="fin m0" id="gqr">QR-Code zum Koppeln anzeigen</button><button class="del" id="gx">Liste auf diesem Gerät verlassen</button>`);
}
function qrSheet(){
  if(!L)return;
  const url=location.origin+location.pathname+"#secret="+L.sec;
  let svg="";try{svg=qrSvg(url)}catch(e){}
  sheet(`<h2>Geräte koppeln</h2>`+(svg
    ?`<div class="qrbox">${svg}</div>`
    :`<p class="hint warn">Der Code ist zu lang für einen QR-Code.</p>`)
    +`<p class="hint warn">Der Code enthält den geheimen Schlüssel deiner Liste. Nicht fotografieren und nicht weiterschicken. Er wird nach 60 Sekunden ausgeblendet.</p><button class="fin" id="qok">Fertig</button>`);
  if(svg){qrOn=true;qt=setTimeout(closeSheet,60000)}
}
function joinSheet(sec){
  PJ=sec;
  sheet(`<h2>Andere Liste öffnen?</h2><p class="hint warn">Die Liste auf diesem Gerät wird durch die neue Liste ersetzt. Die bisherige bleibt verschlüsselt in der Datenbank. Du brauchst ihren Link, um sie wieder zu öffnen.</p>`
    +`<button class="fin m0" id="jk">Liste wechseln</button><button class="del" id="pn">Abbrechen</button>`);
}
function leaveSheet(){
  sheet(`<h2>Liste verlassen?</h2><p class="hint warn">Ohne den Link kommst du nicht mehr an diese Liste. Die Daten bleiben verschlüsselt in der Datenbank.</p>`
    +`<button class="fin m0" id="qok">Abbrechen</button><button class="del" id="lvk">Ja, Liste verlassen</button>`);
}
$("list").onclick=e=>{
  if(e.target.id==="clr"){vis().forEach(i=>{if(i.d)kill(i)});save();render();return}
  const r=e.target.closest(".it");if(!r)return;
  const i=S.items.find(x=>x.id===r.dataset.id);if(!i)return;
  if(e.target.closest(".mo")){cur=i.id;itemSheet(i);return}
  i.d=!i.d;i.t=now();try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}
  save();render();
};
$("sh").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.q!==undefined){
    const i=S.items.find(x=>x.id===AQ[0]),s=i&&st(sid(i));
    if(i&&s&&has(s,b.dataset.q)){i.a=b.dataset.q;i.t=now();const k=sid(i)+"|"+i.n.toLowerCase();if(k.indexOf("__proto__")<0)S.learn[k]=b.dataset.q;save();render()}
    AQ.shift();askNext();return;
  }
  if(b.id==="qskip"){AQ.shift();askNext();return}
  if(b.dataset.ob){const n=b.dataset.ob,x=OBSEL.indexOf(n);if(x<0)OBSEL.push(n);else OBSEL.splice(x,1);obSheet();return}
  if(b.id==="oba"){const v=cstr($("obn").value,LIM.sname);if(v){const e=storeCat(v),n=e?e[0]:v;if(!OBSEL.includes(n))OBSEL.push(n)}obSheet();return}
  if(b.id==="obk"){obDone();return}
  if(b.id==="obs"){S.ob=0;OBSEL=[];save();closeSheet();return}
  if(b.dataset.ns){newStore(b.dataset.ns);return}
  if(b.id==="nsa"){newStore($("nsn").value);return}
  if(b.dataset.pe){
    const s1=st(ce),r=b.closest(".ar")||null,a=s1&&s1.aisles.find(x=>x.id===EMO_OPEN);
    if(a&&CX.emo.some(x=>x[0]===b.dataset.pe)){a.name=cstr(b.dataset.pe+" "+splitName(a.name)[1],LIM.aname);s1.t=now();save();render()}
    EMO_OPEN=null;aisleSheet(ce);return;
  }
  if(b.dataset.em){const r=b.closest(".ar");EMO_OPEN=EMO_OPEN===r.dataset.a?null:r.dataset.a;aisleSheet(ce);return}
  if(b.classList.contains("chip")){
    const i=S.items.find(x=>x.id===cur);
    if(i){if(b.dataset.s){i.s=b.dataset.s;i.a=guess(i.n,i.s)}else{i.a=b.dataset.a;S.learn[sid(i)+"|"+i.n.toLowerCase()]=b.dataset.a}i.t=now();save();render()}
    closeSheet();return;
  }
  if(b.id==="del"){const i=S.items.find(x=>x.id===cur);if(i)kill(i);save();render();closeSheet();return}
  if(b.id==="ok"){NSO=false;closeSheet();return}
  if(b.id==="gqr"){qrSheet();return}
  if(b.id==="qok"){closeSheet();return}
  if(b.id==="pn"){PJ=null;closeSheet();return}
  if(b.id==="jk"){const s=PJ;PJ=null;closeSheet();if(s)useList(s,true);return}
  if(b.id==="lvk"){leaveList();return}
  if(b.id==="gx"){leaveSheet();return}
  if(b.id==="back"){EMO_OPEN=null;setSheet();return}
  const sr=b.closest(".sr");
  if(sr){
    const x=S.stores.findIndex(a=>a.id===sr.dataset.s),s0=S.stores[x];
    if(b.dataset.e){aisleSheet(s0.id);return}
    if(b.dataset.g){
      s0.s=s0.s?0:1;s0.t=now();let first=false;
      if(s0.s){
        first=!s0.aisles.length;if(first)s0.aisles=defA();
        S.items.forEach(i=>{if(!i.x&&sid(i)===s0.id&&!has(s0,i.a)){i.a=guess(i.n,s0.id);i.t=now()}});
      }
      save();render();if(first)aisleSheet(s0.id);else setSheet();return;
    }
    S.gone[s0.id]=now();dropStore(s0.id);
    save();render();setSheet();return;
  }
  if(b.id==="ns"){NSO=true;setSheet();return}
  const s1=st(ce);
  if(b.id==="na"){
    if(s1.aisles.length>=LIM.aisles)return toast("Höchstens "+LIM.aisles+" Gänge");
    const na={id:uid(),name:"🛒 Neuer Gang"};s1.aisles.push(na);s1.t=now();EMO_OPEN=na.id;save();render();aisleSheet(ce);
    const l=$("sh").querySelectorAll(".ar input");l[l.length-1].select();return;
  }
  if(b.id==="nd"){
    defA().forEach(a=>{if(!has(s1,a.id)&&s1.aisles.length<LIM.aisles)s1.aisles.push(a)});s1.t=now();
    S.items.forEach(i=>{if(!i.x&&sid(i)===s1.id&&!has(s1,i.a)){i.a=guess(i.n,s1.id);i.t=now()}});
    save();render();aisleSheet(ce);return;
  }
  const r=b.closest(".ar");
  if(r&&s1){
    const x=s1.aisles.findIndex(a=>a.id===r.dataset.a),m=b.dataset.m;s1.t=now();
    if(m==="x")s1.aisles.splice(x,1);
    else{const y=x+Number(m);[s1.aisles[x],s1.aisles[y]]=[s1.aisles[y],s1.aisles[x]]}
    save();render();aisleSheet(ce);
  }
};
$("sh").onchange=e=>{
  const sr=e.target.closest(".sr");
  if(sr){const s=st(sr.dataset.s);if(s){const n=cstr(e.target.value,LIM.sname);if(n){const c=storeCat(n);s.name=c&&nst(c[0])===nst(n)?c[0]:n;s.t=now();save();render();setSheet()}}return}
  const r=e.target.closest(".ar"),s=st(ce);if(!r||!s)return;
  const a=s.aisles.find(x=>x.id===r.dataset.a);
  if(a){
    const [em]=splitName(a.name),tx=cstr(e.target.value,LIM.aname-4);if(!tx)return;
    let e2=em;if(!em||em==="🛒"){const g=emoSug(tx);if(g.length)e2=g[0]}
    a.name=(e2?e2+" ":"")+tx;s.t=now();save();render();
    if(EMO_OPEN===a.id||e2!==em)aisleSheet(ce);
  }
};
$("sh").oninput=e=>{if(e.target&&e.target.id==="nsn")$("nss").innerHTML=storeSug(e.target.value)};
$("sh").onkeydown=e=>{
  if(e.key!=="Enter"||!e.target)return;
  if(e.target.id==="nsn"){e.preventDefault&&e.preventDefault();newStore(e.target.value)}
  if(e.target.id==="obn"){e.preventDefault&&e.preventDefault();const v=cstr(e.target.value,LIM.sname);if(v){const c=storeCat(v),n=c?c[0]:v;if(!OBSEL.includes(n))OBSEL.push(n)}obSheet()}
};
$("tabs").onclick=e=>{const b=e.target.closest(".tab");if(!b)return;S.view=b.dataset.v;if(S.view!=="all")S.sel=S.view;save(true);render()};
$("tg").onclick=e=>{const b=e.target.closest("button");if(!b)return;S.sel=b.dataset.t;if(S.view!=="all")S.view=S.sel;save(true);render()};
$("in").oninput=showSg;
$("sg").onclick=e=>{const b=e.target.closest("button");if(!b)return;const v=$("in").value,i=Math.max(v.lastIndexOf(","),v.lastIndexOf(";"),v.lastIndexOf("\n"));$("in").value=(i>=0?v.slice(0,i+1)+" ":"")+b.dataset.n+", ";$("in").focus();showSg()};
$("ov").onclick=()=>{AQ=[];NSO=false;EMO_OPEN=null;closeSheet()};
$("gear").onclick=setSheet;
$("shr").onclick=syncSheet;
const go=()=>{const v=$("in").value;if(v.trim()){add(v);$("in").value="";$("in").focus();showSg()}};
$("add").onclick=go;
$("in").onkeydown=e=>{if(e.key==="Enter")go()};
/* Hinweis zum Installieren: Android bekommt einen Installations-Knopf, iPhone eine kurze Anleitung. Nie in der installierten App. */
let IP=null;
const IBKEY="tc-ib";
function ibShow(){
  const b=$("ib");let off=false;try{off=localStorage.getItem(IBKEY)==="1"}catch(e){}
  b.hidden=true;$("ibi").hidden=true;
  if(off||STANDALONE||!L)return;
  if(IOS){$("ibt").textContent="Tipp: Tippe in Safari auf „Teilen“ und wähle „Zum Home-Bildschirm“. Mach das in diesem Fenster, damit die Liste mitkommt.";b.hidden=false}
  else if(ANDROID&&IP){$("ibt").textContent="Installiere Trolley Captain als App, dann öffnet sich die Liste mit einem Tipp.";$("ibi").hidden=false;b.hidden=false}
}
const ibOff=()=>{try{localStorage.setItem(IBKEY,"1")}catch(e){}ibShow()};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();IP=e;ibShow()});
addEventListener("appinstalled",()=>{IP=null;ibOff()});
$("ib").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id==="ibx"){ibOff();return}
  if(b.id==="ibi"&&IP){const p=IP;IP=null;ibShow();try{p.prompt();Promise.resolve(p.userChoice).then(c=>{if(c&&c.outcome==="accepted")ibOff()},()=>{})}catch(err){}}
};
$("start").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id==="mk"){const r=new Uint8Array(32);crypto.getRandomValues(r);useList(b64u(r),true,true);return}
  if(b.id==="jn"){const s=parseSecret($("lk").value);if(!s)return toast("Das ist kein gültiger Listen-Link");useList(s,true).then(ok=>{if(ok)$("lk").value=""})}
};
addEventListener("hashchange",()=>{const s=parseSecret(location.hash);if(!s)return;if(!L)useList(s,true);else if(s!==L.sec)joinSheet(s)});
setInterval(()=>{if(L&&!document.hidden)sync()},15000);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){if(qrOn)closeSheet();RT.close()}else if(L){sync();RT.open()}});
addEventListener("online",()=>{if(L){sync();RT.open()}});
render();
(async()=>{
  try{localStorage.removeItem("einkauf-gh")}catch(e){}
  let s0="";try{s0=localStorage.getItem("tc-secret")||""}catch(e){}
  if(!SEC.test(s0))s0="";
  const hs=parseSecret(location.hash);
  if(!hs&&/secret=/.test(location.hash))toast("Der Link ist ungültig oder der Schlüssel zu kurz",5000);
  if(s0)await useList(s0,false);
  if(hs&&hs!==s0){if(s0)joinSheet(hs);else await useList(hs,true)}
  else if(!s0)document.body.classList.add("st");
  ibShow();
})();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
