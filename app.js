let SRCNAME='archivo CSV cargado',RANGO='';
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const rangoTxt=(a,b)=>a?', del '+a.getDate()+' '+MES[a.getMonth()]+(a.getFullYear()==b.getFullYear()?'':' '+a.getFullYear())+' al '+b.getDate()+' '+MES[b.getMonth()]+' '+b.getFullYear():'';
const ES={"Driver Inattention/Distraction": "Distracción del conductor", "Failure to Yield Right-of-Way": "No ceder el paso", "Other Vehicular": "Otro factor vehicular", "Following Too Closely": "Seguir muy de cerca", "Driver Inexperience": "Inexperiencia del conductor", "Passing or Lane Usage Improper": "Adelantar o usar el carril mal", "Unsafe Speed": "Velocidad insegura", "Alcohol Involvement": "Alcohol", "Pedestrian/Bicyclist/Other Pedestrian Error/Confusion": "Error o confusión de peatón o ciclista", "Backing Unsafely": "Retroceder sin precaución", "Passing Too Closely": "Adelantar muy cerca", "Traffic Control Disregarded": "Ignorar la señal de tránsito", "Turning Improperly": "Giro indebido", "View Obstructed/Limited": "Visibilidad obstruida o limitada", "Unsafe Lane Changing": "Cambio de carril inseguro", "Reaction to Uninvolved Vehicle": "Reacción a otro vehículo", "Aggressive Driving/Road Rage": "Conducción agresiva", "Fell Asleep": "Se durmió al volante", "Pavement Slippery": "Pavimento resbaloso", "Failure to maintain lane": "No mantener el carril", "Passenger Distraction": "Distracción por pasajero", "Steering Failure": "Falla de dirección", "Brakes Defective": "Frenos defectuosos", "Oversized Vehicle": "Vehículo sobredimensionado", "Illnes": "Malestar o enfermedad", "Illness": "Malestar o enfermedad", "Obstruction/Debris": "Obstrucción o escombros", "Glare": "Deslumbramiento", "Tire/Wheel failure/inadequate": "Falla de llanta o rueda", "Outside Car Distraction": "Distracción externa"};
const $=s=>document.querySelector(s), DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const SEV=['Sin lesionados','Con lesionados','Fatal'], COL=['var(--s0)','var(--s1)','var(--s2)'];
const fmt=n=>Math.round(n).toLocaleString('es'), hh=h=>String(h).padStart(2,'0')+':00';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let rows=[],active=new Set([0,1,2]),sel=0,real=false;

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pick(r,w){let x=r()*w.reduce((a,b)=>a+b);for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return w.length-1}
const mk=(h,d,b,f,i,k,p,c,m,la,lo)=>({h,d,b,f,i,k,p,c,m,la:la??null,lo:lo??null,s:k>0?2:i>0?1:0});
function sample(){const r=rng(7),hw=[30,22,18,15,14,17,30,48,62,58,55,58,62,66,74,80,82,78,66,54,46,42,38,34],
dw=[96,98,100,102,114,98,84],B=['Brooklyn','Queens','Manhattan','Bronx','Staten Island'],bw=[31,26,19,17,4],
F=['Driver Inattention/Distraction','Failure to Yield Right-of-Way','Following Too Closely','Unsafe Speed','Backing Unsafely','Passing Too Closely','Traffic Control Disregarded','Unsafe Lane Changing','Alcohol Involvement','Turning Improperly'],
fw=[34,15,12,8,7,6,5,5,4,4],out=[];
for(let n=0;n<12000;n++){const h=pick(r,hw),night=h<6||h>=21;let i=r()<(night?.42:.3)?1+(r()<.25)+(r()<.08)+(r()<.03):0,k=r()<(night?.006:.002)?1:0,p=0,c=0,m=0;
for(let j=0;j<i;j++){const x=r();x<.2?p++:x<.32?c++:m++}
out.push(mk(h,pick(r,dw),B[pick(r,bw)],r()<.3?'Unspecified':F[pick(r,fw)],i,k,p,c,m))}
return out}

function parseCSV(t){t=t.replace(/^\uFEFF/,'');const L=t.split('\n',1)[0],nc=c=>(L.match(new RegExp(c,'g'))||[]).length,D=nc(';')>nc(',')?';':nc('\t')>nc(',')?'\t':',';const R=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];
if(q){if(ch=='"'&&t[i+1]=='"'){f+='"';i++}else if(ch=='"')q=false;else f+=ch}
else if(ch=='"')q=true;else if(ch==D){row.push(f);f=''}else if(ch=='\n'){row.push(f);R.push(row);row=[];f=''}else if(ch!='\r')f+=ch}
if(f||row.length){row.push(f);R.push(row)}return R}
function fromCSV(t){DROP={d:0,b:0};let mn=null,mx=null;const R=parseCSV(t).filter(r=>r.length>1);R.forEach(r=>r.forEach((v,i)=>{if(v==='NULL'||v==='\\N')r[i]=''}));const H=R[0].map(s=>s.trim().toLowerCase().replace(/ +/g,'_').replace('accident_','crash_')),ix=n=>H.indexOf(n),seen=new Set(),out=[],num=(r,n)=>+r[ix(n)]||0;
const co=(r,n)=>{const v=parseFloat(r[ix(n)]);return isFinite(v)&&v!==0?v:null};
const title=s=>s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
for(const r of R.slice(1)){const h=parseInt(r[ix('crash_time')]),id=r[ix('collision_id')];if(id!==undefined&&seen.has(id)){DROP.d++;continue}if(!(h>=0&&h<24)){DROP.b++;continue}seen.add(id);
const ds=r[ix('crash_date')]||'',mm=ds.match(/^(\d{4})-(\d{2})-(\d{2})/),dt=mm?new Date(+mm[1],mm[2]-1,+mm[3]):new Date(ds.replace(' ','T'));if(isNaN(dt)){DROP.b++;continue}if(!mn||dt<mn)mn=dt;if(!mx||dt>mx)mx=dt;
out.push(mk(h,(dt.getDay()+6)%7,r[ix('borough')]?title(r[ix('borough')]):'Desconocido',r[ix('contributing_factor_vehicle_1')]||'Unspecified',
num(r,'number_of_persons_injured'),num(r,'number_of_persons_killed'),num(r,'number_of_pedestrians_injured'),num(r,'number_of_cyclist_injured'),num(r,'number_of_motorist_injured'),co(r,'latitude'),co(r,'longitude')))}
RANGO=rangoTxt(mn,mx);return out}

function kmeans(R,k=4){const n=R.length,D=7,F=R.map(r=>[r.h,r.d,r.i,r.k,r.p,r.c,r.m]),mu=Array(D).fill(0),sd=Array(D).fill(0);
F.forEach(v=>v.forEach((x,j)=>mu[j]+=x/n));F.forEach(v=>v.forEach((x,j)=>sd[j]+=(x-mu[j])**2/n));
const Z=F.map(v=>v.map((x,j)=>(x-mu[j])/(Math.sqrt(sd[j])||1))),dist=(a,b)=>{let s=0;for(let j=0;j<D;j++)s+=(a[j]-b[j])**2;return s},r=rng(42);
let C=[Z[Math.floor(r()*n)]];
while(C.length<k){let best=Z[0],bd=-1;for(let t=0;t<500;t++){const z=Z[Math.floor(r()*n)],d=Math.min(...C.map(c=>dist(c,z)));if(d>bd){bd=d;best=z}}C.push(best)}
const a=new Int8Array(n);
for(let it=0;it<25;it++){const S=C.map(()=>Array(D).fill(0)),N=Array(k).fill(0);
for(let i=0;i<n;i++){let m=0,md=1e9;for(let c=0;c<k;c++){const d=dist(C[c],Z[i]);if(d<md){md=d;m=c}}a[i]=m;N[m]++;for(let j=0;j<D;j++)S[m][j]+=Z[i][j]}
C=C.map((c,m)=>N[m]?S[m].map(x=>x/N[m]):c)}
LAST={Z,a,in:Z.reduce((s,z,i)=>s+dist(C[a[i]],z),0)};return Array.from({length:k},(_,m)=>{const g=R.filter((_,i)=>a[i]==m),L=g.length||1,sum=f=>g.reduce((s,r)=>s+f(r),0),inj=sum(r=>r.i);
return{n:g.length,h:sum(r=>r.h)/L,i:inj/L,k:sum(r=>r.k)/L,vul:inj?sum(r=>r.p+r.c)/inj:0,sev:[0,1,2].map(s=>sum(r=>r.s==s?1:0)/L)}}).sort((x,y)=>y.n-x.n)}
function nombre(p){if(p.k>.02)return'Con fallecidos';if(p.i>=2)return'Varios lesionados';if(p.vul>.45&&p.i>.3)return'Usuarios vulnerables';
if(p.i<.15)return p.h>=21||p.h<6?'Sin heridos, de noche':'Sin heridos, de día';return'Un lesionado, hora media '+hh(Math.round(p.h))}

let CL=[];
function wedge(h,r1,r2,cx=230,cy=230){const a0=(h*15+1)*Math.PI/180,a1=((h+1)*15-1)*Math.PI/180,P=(a,r)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)].map(v=>v.toFixed(1)).join(' ');
return`M${P(a0,r1)}A${r1} ${r1} 0 0 1 ${P(a1,r1)}L${P(a1,r2)}A${r2} ${r2} 0 0 0 ${P(a0,r2)}Z`}
function vis(){return rows.filter(r=>active.has(r.s))}
function hourData(){const c=Array.from({length:24},()=>[0,0,0,0]);vis().forEach(r=>{c[r.h][r.s]++;c[r.h][3]+=r.i});return c}

function drawDial(){const c=hourData(),tot=c.map(x=>x[0]+x[1]+x[2]),mx=Math.max(...tot,1),R0=70,R1=205;let b='',hit='';
for(let h=0;h<24;h++){let r=R0,p='';for(let s=0;s<3;s++){const len=c[h][s]/mx*(R1-R0);if(!len)continue;p+=`<path d="${wedge(h,r,r+len)}" fill="${COL[s]}"/>`;r+=len}
b+=`<g class="hr" data-h="${h}">${p}</g>`;
hit+=`<path class="hit" tabindex="0" data-h="${h}" aria-label="${hh(h)}: ${tot[h]} choques" d="${wedge(h,R0,R1+8)}"/>`}
let lab='';[0,6,12,18].forEach(h=>{const a=h*15*Math.PI/180;lab+=`<text class="lab" text-anchor="middle" x="${230+(R1+24)*Math.sin(a)}" y="${230-(R1+24)*Math.cos(a)+4}">${h} h</text>`});
$('#dial').innerHTML=`<circle cx="230" cy="230" r="${R0-6}" fill="var(--panel)"/><circle cx="230" cy="230" r="${R1}" fill="none" stroke="var(--rule)" stroke-dasharray="3 5"/><g class="bars">${b}</g>${hit}${lab}
<text id="dh" class="big" x="230" y="238" text-anchor="middle"></text><text id="dn" class="lab" x="230" y="262" text-anchor="middle"></text>`;
const A=Array.from({length:24},()=>[0,0,0]);rows.forEach(r=>A[r.h][r.s]++);const readout=h=>{const a=A[h],N=(a[0]+a[1]+a[2])||1;$('#hrt').textContent='Choques entre '+hh(h)+' y '+String(h).padStart(2,'0')+':59';$('#hrd').innerHTML=SEV.map((n,s)=>`<div class="s${active.has(s)?'':' off'}" style="--c:${COL[s]}"><b>${fmt(a[s])}</b><span>${n}, ${(a[s]/N*100).toFixed(1)}%</span></div>`).join('')};const set=h=>{sel=h;document.querySelectorAll('#dial g.hr').forEach(g=>g.classList.toggle('dim',+g.dataset.h!==h));
$('#dh').textContent=hh(h);$('#dn').textContent=fmt(tot[h])+' choques';readout(h)};
document.querySelectorAll('#dial .hit').forEach(e=>{const f=()=>set(+e.dataset.h);e.addEventListener('mouseenter',f);e.addEventListener('focus',f);e.addEventListener('click',f)});
set(sel)}

function drawHeat(){const g=Array.from({length:7},()=>Array(24).fill(0));vis().forEach(r=>g[r.d][r.h]++);const fl=g.flat(),mx=Math.max(...fl,1),mn=Math.min(...fl),T=v=>(v-mn)/((mx-mn)||1);
let t='<span></span>'+[...Array(24).keys()].map(h=>`<span class="h">${h%3?'':h}</span>`).join('');
g.forEach((row,d)=>{t+=`<span class="d">${DIAS[d][0].toUpperCase()+DIAS[d].slice(1)}</span>`+row.map((v,h)=>`<span class="c" style="--a:${Math.min(2*T(v),1).toFixed(3)};--b:${Math.max(2*T(v)-1,0).toFixed(3)}" title="${DIAS[d]} ${hh(h)}: ${v}"></span>`).join('')});
$('#heat').innerHTML=t}

function count(key,skip){const m={};vis().forEach(r=>{const k=r[key];if(!skip.includes(k))m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function drawLists(){const B=count('b',['Desconocido']).slice(0,6),bm=B[0]?B[0][1]:1;
$('#bor').innerHTML=B.map(([k,v])=>`<div class="road"><span>${esc(k)}</span><div class="t"><div class="f" style="--w:${v/bm*100}%"></div></div><span class="n">${fmt(v)}</span></div>`).join('');
const F=count('f',['Unspecified','Does Not Apply']).slice(0,8),fm=F[0]?F[0][1]:1;
$('#fac').innerHTML=F.map(([k,v])=>`<div class="fac"><span>${esc(ES[k]||k)}</span><span class="n">${fmt(v)}</span><div class="bar"><i style="--w:${v/fm*100}%"></i></div></div>`).join('')}

function drawLead(){const V=vis(),inj=V.reduce((s,r)=>s+r.i,0),kil=V.reduce((s,r)=>s+r.k,0),c=hourData().map(x=>x[0]+x[1]+x[2]),ph=c.indexOf(Math.max(...c)),dc=Array(7).fill(0);V.forEach(r=>dc[r.d]++);
$('#lead').innerHTML=`<b>${fmt(V.length)}</b> choques dejaron <b>${fmt(inj)}</b> lesionados y <b>${fmt(kil)}</b> fallecidos. La hora más repetida es <b>${hh(ph)}</b> y el día, el <b>${DIAS[dc.indexOf(Math.max(...dc))]}</b>.`}

function drawClusters(){$('#cl').innerHTML=CL.map(p=>`<div class="cl"><div><h3>${esc(nombre(p))}</h3><p>${fmt(p.n)} choques, ${(p.n/rows.length*100).toFixed(1)}% del total</p></div>
<div><div class="stack" role="img" aria-label="Gravedad del grupo">${p.sev.map((v,s)=>`<i style="width:${v*100}%;min-width:${v>0?3:0}px;background:${COL[s]}" title="${SEV[s]}: ${(v*100).toFixed(1)}%"></i>`).join('')}</div></div>
<div class="facts"><span><b>${hh(Math.round(p.h))}</b>hora media</span><span><b>${p.i.toFixed(2)}</b>lesionados</span><span><b>${(p.vul*100).toFixed(0)}%</b>peatón o ciclista</span></div></div>`).join('')}

function drawChips(){$('#chips').innerHTML=SEV.map((n,s)=>`<button class="chip" style="--c:${COL[s]}" data-s="${s}" aria-pressed="${active.has(s)}"><i></i>${n}</button>`).join('');
document.querySelectorAll('.chip').forEach(b=>b.onclick=e=>{const s=+b.dataset.s;
if(e.shiftKey){active.has(s)?(active.size>1&&active.delete(s)):active.add(s)}else if(active.size==1&&active.has(s)){active=new Set([0,1,2])}else{active=new Set([s])}
document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',active.has(+c.dataset.s)));drawAll(false)})}

let ELB=[],SIL=0,DROP={d:0,b:0},LAST=null;
const road=(k,v,m,bg)=>`<div class="road"><span>${esc(k)}</span><div class="t"><div class="f" style="--w:${v/m*100}%${bg?';background:'+bg:''}"></div></div><span class="n">${fmt(v)}</span></div>`;
function silh(){const{Z,a}=LAST,r=rng(42),n=Z.length,m=Math.min(1500,n),ix=Array.from({length:m},()=>Math.floor(r()*n));let tot=0,cnt=0;
for(const i of ix){const sum=[0,0,0,0],num=[0,0,0,0];for(const j of ix){if(i==j)continue;let d=0;for(let t=0;t<7;t++)d+=(Z[i][t]-Z[j][t])**2;sum[a[j]]+=Math.sqrt(d);num[a[j]]++}
if(!num[a[i]])continue;const A=sum[a[i]]/num[a[i]];let B=1e9;for(let c=0;c<4;c++)if(c!=a[i]&&num[c])B=Math.min(B,sum[c]/num[c]);if(B<1e9){tot+=(B-A)/Math.max(A,B);cnt++}}
return cnt?tot/cnt:0}
function drawExtra(){const V=vis(),c=hourData(),tot=c.map(x=>x[0]+x[1]+x[2]),mx=Math.max(...tot,1);
$('#sh').innerHTML=c.map((x,h)=>`<div class="col" title="${hh(h)}: ${tot[h]} choques"><div class="st" style="height:${tot[h]/mx*180}px">${[0,1,2].map(s=>x[s]?`<i style="height:${Math.max(2,x[s]/mx*180)}px;background:${COL[s]}"></i>`:'').join('')}</div><span>${h%3?'':h}</span></div>`).join('');
const dc=Array(7).fill(0);V.forEach(r=>dc[r.d]++);const dm=Math.max(...dc,1);
$('#dias').innerHTML=dc.map((v,d)=>road(DIAS[d][0].toUpperCase()+DIAS[d].slice(1),v,dm)).join('');
const gc=[0,0,0];rows.forEach(r=>gc[r.s]++);$('#grav').innerHTML=gc.map((v,s)=>road(SEV[s],v,Math.max(...gc,1),COL[s])).join('');
const D=[['Hora del choque',r=>r.h],['Lesionados',r=>r.i],['Fallecidos',r=>r.k],['Peatones lesionados',r=>r.p],['Ciclistas lesionados',r=>r.c],['Motoristas lesionados',r=>r.m]];
$('#stats').innerHTML='<tr><th></th><th>Media</th><th>Desv.</th><th>Máx.</th></tr>'+D.map(([n,f])=>{const v=V.map(f),L=v.length||1,m=v.reduce((a,b)=>a+b,0)/L,s=Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/L);return`<tr><td>${n}</td><td>${m.toFixed(2)}</td><td>${s.toFixed(2)}</td><td>${Math.max(0,...v)}</td></tr>`}).join('')}
function drawAll(full){drawLead();drawDial();drawHeat();drawLists();drawExtra();if(full){drawMap();drawClusters();$('#src').textContent=real?'Datos: '+SRCNAME+' ('+fmt(rows.length)+' registros únicos).':'Muestra ilustrativa generada en el navegador: no son cifras reales. Carga el CSV de Motor Vehicle Collisions para ver los datos de verdad.'}}
function load(R,isReal){rows=R;real=isReal;active=new Set([0,1,2]);const c=Array(24).fill(0);R.forEach(r=>c[r.h]++);sel=c.indexOf(Math.max(...c));CL=kmeans(R,4);drawChips();drawAll(true)}

/* ===== Mapa (Leaflet) + mini reloj ===== */
let MAP=null,MAPR=null,LG=[],MSEV=new Set([0,1,2]),MAPDIRTY=true,MC0='#5A7497',MHR=null,MK=[[],[],[]],MPTS=[];
const enNYC=r=>r.la!=null&&r.lo!=null&&r.la>40.45&&r.la<40.95&&r.lo>-74.3&&r.lo<-73.65;
const mhTxt=h=>'entre '+hh(h)+' y '+String(h).padStart(2,'0')+':59';
function drawMap(){MAPDIRTY=true;MHR=null;if(location.hash=='#perfiles')mapShow()}
function mapCounts(){const c=[0,0,0];MPTS.forEach(r=>{if(MHR==null||r.h==MHR)c[r.s]++});return c}
function mapLegend(){const c=mapCounts();$('#mlg').innerHTML=[0,1,2].map(s=>`<button class="chip" type="button" data-s="${s}" style="--c:${s?COL[s]:MC0}" aria-pressed="${MSEV.has(s)}"><i></i>${SEV[s]} (${fmt(c[s])})</button>`).join('')}
function mapLayers(){if(!MAP)return;LG.forEach(g=>{MAP.removeLayer(g);g.clearLayers()});
[0,1,2].forEach(s=>{if(!MSEV.has(s))return;MK[s].forEach(o=>{if(MHR==null||o.h==MHR)LG[s].addLayer(o.m)});LG[s].addTo(MAP)})}
function drawMini(){const A=Array.from({length:24},()=>[0,0,0]);MPTS.forEach(r=>{if(MSEV.has(r.s))A[r.h][r.s]++});
const tot=A.map(x=>x[0]+x[1]+x[2]),mx=Math.max(...tot,1),R0=70,R1=205;let b='',hit='';
for(let h=0;h<24;h++){let r=R0,p='';for(let s=0;s<3;s++){const len=A[h][s]/mx*(R1-R0);if(!len)continue;p+=`<path d="${wedge(h,r,r+len)}" fill="${COL[s]}"/>`;r+=len}
b+=`<g class="hr${MHR!=null&&MHR!=h?' dim':''}" data-h="${h}">${p}</g>`;
hit+=`<path class="hit" tabindex="0" role="button" data-h="${h}" aria-pressed="${MHR==h}" aria-label="${hh(h)}: ${tot[h]} choques. Tocar para filtrar el mapa" d="${wedge(h,R0,R1+8)}"/>`}
let lab='';[0,6,12,18].forEach(h=>{const a=h*15*Math.PI/180;lab+=`<text class="lab" text-anchor="middle" x="${230+(R1+24)*Math.sin(a)}" y="${230-(R1+24)*Math.cos(a)+4}">${h} h</text>`});
const vis=mapCounts().reduce((x,y,s)=>x+(MSEV.has(s)?y:0),0);
$('#mdial').innerHTML=`<circle cx="230" cy="230" r="${R0-6}" fill="var(--panel)"/><circle cx="230" cy="230" r="${R1}" fill="none" stroke="var(--rule)" stroke-dasharray="3 5"/><g class="bars">${b}</g>${hit}${lab}<text class="big" x="230" y="240" text-anchor="middle" style="font-size:${MHR==null?40:52}px">${MHR==null?'Todas':hh(MHR)}</text><text class="lab" x="230" y="264" text-anchor="middle">${fmt(vis)} choques</text>`;
$('#mtxt').textContent=MHR==null?'Toca una hora del reloj para ver solo esos choques en el mapa.':'Mostrando los choques '+mhTxt(MHR)+'.';
$('#mall').disabled=MHR==null}
function mapRefresh(){mapLayers();mapLegend();drawMini();const n=$('#mapnote');
n.textContent=MPTS.length?fmt(MPTS.length)+' de '+fmt(rows.length)+' choques tienen coordenadas válidas.':'Este conjunto no trae coordenadas. Si es una tabla subida antes, vuelve a subir el CSV (con latitude y longitude) para verlas en el mapa.'}
function mapShow(){const note=$('#mapnote');if(!rows.length)return;
if(!window.L){note.textContent='No se pudo cargar el mapa: hace falta conexión a internet para cargar Leaflet y el fondo.';return}
if(!MAP){MAP=L.map('map',{preferCanvas:true}).setView([40.72,-73.95],10);const dark=matchMedia('(prefers-color-scheme: dark)').matches;
if(dark){$('#map').classList.add('mapdark');MC0='#9DB2D3'}
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(MAP);
MAPR=L.canvas({padding:.5});LG=[L.layerGroup(),L.layerGroup(),L.layerGroup()]}
MAP.invalidateSize();
if(!MAPDIRTY)return;MAPDIRTY=false;
const cs=getComputedStyle(document.documentElement),col=[MC0,cs.getPropertyValue('--s1').trim(),cs.getPropertyValue('--s2').trim()];
MPTS=rows.filter(enNYC);MK=[[],[],[]];
MPTS.forEach(r=>{const s=r.s,m=L.circleMarker([r.la,r.lo],{renderer:MAPR,radius:[2,2.5,6][s],stroke:s==2,color:'#fff',weight:1.5,fillColor:col[s],fillOpacity:[.85,.75,.95][s]});
if(s==2)m.bindTooltip(`${hh(r.h)} · ${DIAS[r.d]} · ${esc(r.b)} · ${r.k} fallecido${r.k>1?'s':''}`);MK[s].push({m,h:r.h})});
if(MPTS.length)MAP.fitBounds(L.latLngBounds(MPTS.map(r=>[r.la,r.lo])),{padding:[20,20]});
mapRefresh()}
$('#mlg').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=+b.dataset.s;MSEV.has(s)?MSEV.delete(s):MSEV.add(s);mapRefresh()});
const pickHr=h=>{MHR=MHR===h?null:h;mapRefresh()};
$('#mdial').addEventListener('click',e=>{const t=e.target.closest('.hit');if(t)pickHr(+t.dataset.h)});
$('#mdial').addEventListener('keydown',e=>{const t=e.target.closest('.hit');if(t&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pickHr(+t.dataset.h)}});
$('#mall').addEventListener('click',()=>{MHR=null;mapRefresh()});

/* ===== Conjuntos de datos (MySQL) ===== */
let SETS=[],SERVER=false,CUR=null,CACHE={},CMP=null,ASK=null;
const toRows=C=>C.rows.map(r=>mk(r[0],r[1],C.boroughs[r[2]],C.factors[r[3]],r[4],r[5],r[6],r[7],r[8],r[9],r[10]));
const start=C=>{CUR=C.tabla||'inicial';const s=CACHE[CUR]={rows:toRows(C),label:C.label,drop:{d:C.dups,b:C.bad}};SRCNAME=s.label;DROP=s.drop;load(s.rows,true)};
async function listSets(){try{const r=await fetch('/api/conjuntos');if(!r.ok)throw 0;const j=await r.json();SETS=SETS.filter(s=>s.local).concat(j.conjuntos);SERVER=true}catch(e){SERVER=false}}
async function fetchSet(id){if(CACHE[id])return CACHE[id];const r=await fetch('/api/choques?tabla='+encodeURIComponent(id));if(!r.ok)throw new Error('No pude leer ese conjunto');const C=await r.json();return CACHE[id]={rows:toRows(C),label:C.label,drop:{d:C.dups,b:C.bad}}}
async function show(id){const s=await fetchSet(id);CUR=id;SRCNAME=s.label;DROP=s.drop;load(s.rows,true)}
function stats(R){const c=Array(24).fill(0),d=Array(7).fill(0),b={},f={};let fat=0,vic=0,inj=0;
R.forEach(r=>{c[r.h]++;d[r.d]++;if(r.b!=='Desconocido')b[r.b]=(b[r.b]||0)+1;if(r.f!=='Unspecified'&&r.f!=='Does Not Apply')f[r.f]=(f[r.f]||0)+1;fat+=r.k;inj+=r.i;if(r.s>0)vic++});
const top=o=>Object.entries(o).sort((x,y)=>y[1]-x[1])[0]||['—'],n=R.length||1;
return{n:R.length,vic:vic/n*100,fat,inj,hp:c.indexOf(Math.max(...c)),dp:d.indexOf(Math.max(...d)),bo:top(b)[0],fa:top(f)[0]}}
async function compare(ids){const st=$('#dst');st.textContent='Calculando comparación…';
try{const data=await Promise.all(ids.map(async id=>({s:SETS.find(x=>x.id==id),t:stats((await fetchSet(id)).rows)})));
const M=[['Registros únicos',t=>fmt(t.n)],['Con víctimas (lesionados o fatales)',t=>t.vic.toFixed(1)+' %'],['Lesionados en total',t=>fmt(t.inj)],['Fallecidos en total',t=>fmt(t.fat)],['Hora con más choques',t=>hh(t.hp)],['Día con más choques',t=>DIAS[t.dp]],['Distrito con más choques',t=>esc(t.bo)],['Factor más citado',t=>esc(ES[t.fa]||t.fa)]];
CMP='<div class="cmp"><table class="tbl"><tr><th></th>'+data.map(x=>'<th>'+esc(x.s.nombre)+'</th>').join('')+'</tr>'+M.map(([n,fn])=>'<tr><td>'+n+'</td>'+data.map(x=>'<td>'+fn(x.t)+'</td>').join('')+'</tr>').join('')+'</table></div>';
st.textContent='';drawDlg()}catch(e){st.textContent=e.message||'No pude comparar'}}
function drawDlg(msg){const D=$('#dlg'),keep=[...D.querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);
D.innerHTML='<div class="dh"><div><h2 id="dlgt">Conjuntos de datos</h2><p class="sub">'+(SERVER?'Guardados en MySQL: puedes volver a cualquiera sin subirlo otra vez.':'Sin conexión con MySQL: estos conjuntos solo viven en esta pestaña.')+'</p></div><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div>'
+SETS.map(s=>'<div class="ds"><input type="checkbox" value="'+esc(s.id)+'" aria-label="Comparar '+esc(s.nombre)+'"'+(keep.includes(String(s.id))?' checked':'')+'><div><b>'+esc(s.nombre)+'</b>'+(s.id==CUR?'<span class="on">En pantalla</span>':'')+'<small>'+fmt(s.filas)+' registros'+(s.subido?' · subido desde la web':s.local?' · solo en esta pestaña':'')+'</small></div><div class="bt"><button class="btn" data-a="ver" data-id="'+esc(s.id)+'"'+(s.id==CUR?' disabled':'')+'>Ver</button>'+(s.subido||(s.local&&s.id!='inicial')?(ASK==s.id?'<span class="q">¿Borrar?</span><button class="btn bad" data-a="si" data-id="'+esc(s.id)+'">Sí</button><button class="btn" data-a="no">No</button>':'<button class="btn" data-a="borrar" data-id="'+esc(s.id)+'" aria-label="Borrar '+esc(s.nombre)+'">Borrar</button>'):'')+'</div></div>').join('')
+'<div class="da"><button class="btn pri" data-a="nuevo">Cargar otro nuevo</button><button class="btn" data-a="cmp" id="bcmp" disabled>Comparar marcados</button></div><p class="dst" id="dst" role="status">'+(msg||'')+'</p>'+(CMP||'');
upd()}
const upd=()=>{const b=$('#bcmp');if(b)b.disabled=document.querySelectorAll('#dlg input[type=checkbox]:checked').length<2};
async function borrarSet(id){ASK=null;const s=SETS.find(x=>x.id==id);
try{if(!s.local){const r=await fetch('/api/conjuntos/'+encodeURIComponent(id),{method:'DELETE'});if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'No se pudo borrar')}
SETS=SETS.filter(x=>x.id!=id);delete CACHE[id];CMP=null;
if(CUR==id){const base=SETS.find(x=>!x.subido&&!x.local)||SETS[0];if(base)await show(base.id)}
drawDlg('Se borró «'+s.nombre+'».')}catch(e){drawDlg(e.message)}}
async function subir(f){const st=$('#dst');st.textContent='Subiendo «'+f.name+'»…';
try{if(SERVER){const fd=new FormData();fd.append('archivo',f);const r=await fetch('/api/importar',{method:'POST',body:fd}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'No se pudo subir el archivo');
await listSets();CMP=null;await show(j.id);drawDlg('Listo: '+fmt(j.filas)+' registros guardados en MySQL como '+j.id+'.')}
else{const R=fromCSV(await f.text());if(R.length<50)throw new Error('No pude leer ese archivo. Revisa que tenga las columnas crash_date, crash_time, borough y number_of_persons_injured.');
const id='local-'+Date.now();CACHE[id]={rows:R,label:'archivo CSV cargado'+RANGO,drop:{...DROP}};SETS.push({id,nombre:f.name,filas:R.length,local:true});CMP=null;await show(id);drawDlg('Listo: '+fmt(R.length)+' registros cargados.')}}
catch(e){drawDlg(e.message||'No se pudo cargar el archivo')}}
$('#open').addEventListener('click',async()=>{CMP=null;if(!SETS.length||SERVER)await listSets();drawDlg();$('#dlg').showModal()});
$('#dlg').addEventListener('click',e=>{if(e.target===e.currentTarget)return e.currentTarget.close();const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a=='cerrar')$('#dlg').close();else if(a=='nuevo')$('#file').click();
else if(a=='ver'){$('#dst').textContent='Cargando…';show(b.dataset.id).then(()=>{$('#dlg').close()}).catch(err=>drawDlg(err.message))}
else if(a=='borrar'){ASK=b.dataset.id;drawDlg()}
else if(a=='no'){ASK=null;drawDlg()}
else if(a=='si')borrarSet(b.dataset.id);
else if(a=='cmp')compare([...document.querySelectorAll('#dlg input[type=checkbox]:checked')].map(x=>x.value))});
$('#dlg').addEventListener('change',upd);
$('#file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)subir(f)});

const TABS=[['inicio','Inicio'],['hora','Hora y gravedad'],['dias','Días y cifras'],['donde','Distritos y factores'],['perfiles','Perfiles']];
$('#nav').innerHTML=TABS.map(([k,n])=>`<button data-t="${k}">${n}</button>`).join('');
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b)location.hash=b.dataset.t});
$('#subbar').append($('#chips'));
function go(){let h=location.hash.slice(1);if(!TABS.some(t=>t[0]==h))h='inicio';document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!='v-'+h);
$('#subbar').hidden=h!='inicio';if(h!='inicio'&&active.size<3){active=new Set([0,1,2]);drawChips();drawAll(false)}
document.querySelectorAll('#nav button[data-t]').forEach(b=>b.setAttribute('aria-current',b.dataset.t==h?'page':'false'));if(h=='perfiles')mapShow();window.scrollTo(0,0)}
addEventListener('hashchange',go);go();
const boot=()=>listSets().then(()=>{if(!SETS.length&&window.CRASHES)SETS=[{id:'inicial',nombre:'Datos incluidos (data.js)',filas:window.CRASHES.rows.length,local:true}]});
fetch('/api/choques').then(r=>r.ok?r.json():Promise.reject()).then(start).catch(()=>window.CRASHES?start(window.CRASHES):load(sample(),false)).then(boot);