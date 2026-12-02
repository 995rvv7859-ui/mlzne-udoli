/* Šatník: hrdinka složená z vrstev dily/hra (manifest.json z dily.py), přebarvení dílů, WebGL dýchání a pózy.
   Přeneseno z hra_sablona.html; navíc export pro mapu a hádanky (sprite hrdinky). */
const ZDROJ = '../dily/hra/';
let DATA = null;
let poZmene = () => {};
const zmena = () => poZmene();
const $=id=>document.getElementById(id);
const W=672,H=900;
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
const KAT=[['vlasy','Vlasy'],['nahore','Nahoře'],['dole','Dole'],['boty','Boty'],['doplnky','Doplňky']];
const ZAKL={nahore:'Tílko',dole:'Kraťasy',boty:'Bosky'};
const PAL={
 vlasy:['#2b1d16','#5a3522','#8b5530','#e6b65c','#d9663a','#f27fb2','#5b8be8'],
 nahore:['#f4b63f','#e2553f','#ff8fab','#3fae5a','#38b2c9','#4d6fe0','#8a5bd6','#f4f4f4'],
 dole:['#7d9a4a','#3a5fa8','#e2553f','#ff8fab','#8a5bd6','#3a3550'],
 boty:['#e2553f','#f4b63f','#3fae5a','#4d6fe0','#8a5a35','#3a3550'],
 doplnky:['#3fae5a','#e2553f','#ff8fab','#f4b63f','#4d6fe0','#8a5bd6']};
const KEY='zverolekarka.postava.v3';
const img={},D={};let POZY={};let R=null,P=null,st=null,SKIN=[230,160,130];
const pick=a=>a[Math.random()*a.length|0];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
/* ---------- přebarvení se zachováním stínů; přechody ke kůži jen částečně ---------- */
const hue=(r,g,b)=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(!d)return[0,0];let h=M==r?((g-b)/d)%6:M==g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,d/M]};
const TC={};
function tint(key,hex,kat){
 const ck=key+(hex||'');if(TC[ck])return TC[ck];
 if(!hex)return TC[ck]=img[key];
 const c=mk(),g=c.getContext('2d');g.drawImage(img[key],0,0);
 const o=g.getImageData(0,0,W,H),p=o.data,lum=i=>.3*p[i]+.59*p[i+1]+.11*p[i+2];
 const S=[];for(let i=0;i<p.length;i+=40)if(p[i+3]>200)S.push(i);
 S.sort((a,b)=>lum(a)-lum(b));const mi=S[S.length>>1]||0,med=lum(mi)||128,[mh]=hue(p[mi],p[mi+1],p[mi+2]);
 const t=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)),HC=[p[mi],p[mi+1],p[mi+2]],SK=SKIN;
 const v=[HC[0]-SK[0],HC[1]-SK[1],HC[2]-SK[2]],vv=v[0]*v[0]+v[1]*v[1]+v[2]*v[2]||1,N=W*H;
 /* 1. průchod: podíl barvy dílu v každém pixelu (f) a co se má barvit */
 const F=new Float32Array(N),A=new Float32Array(N),Wt=new Float32Array(N);
 for(let j=0;j<N;j++){const i=j*4;F[j]=-1;if(!p[i+3])continue;const l=lum(i),[h,s]=hue(p[i],p[i+1],p[i+2]);
  if(kat=='vlasy'&&s<.14&&l>140){p[i+3]=0;continue}
  const dh=Math.min(Math.abs(h-mh),360-Math.abs(h-mh));
  let f=((p[i]-SK[0])*v[0]+(p[i+1]-SK[1])*v[1]+(p[i+2]-SK[2])*v[2])/vv;f=Math.max(0,Math.min(1,f/.85));
  if(s>.15&&dh>40&&f<.9)continue;
  if(l>med*1.55&&f<.6)continue;
  F[j]=f;if(f>.9&&p[i+3]>200){A[j]=l;Wt[j]=1}}
 /* 2. stínování z rozmazaného jasu jen čistých pixelů dílu (zrno nezesílí, okraje u kůže nezesvětlí) */
 const blur=(X,r)=>{const T=new Float32Array(N);
  for(let y=0;y<H;y++){let s=0;for(let x=-r;x<=r;x++)s+=X[y*W+Math.min(W-1,Math.max(0,x))];
   for(let x=0;x<W;x++){T[y*W+x]=s;s+=X[y*W+Math.min(W-1,x+r+1)]-X[y*W+Math.max(0,x-r)]}}
  for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=T[Math.min(H-1,Math.max(0,y))*W+x];
   for(let y=0;y<H;y++){X[y*W+x]=s;s+=T[Math.min(H-1,y+r+1)*W+x]-T[Math.max(0,y-r)*W+x]}}};
 blur(A,4);blur(Wt,4);
 /* 3. jeden spojitý vzorec: posun barvy úměrný podílu dílu v pixelu */
 for(let j=0;j<N;j++){const f=F[j];if(f<0)continue;const i=j*4,k=Wt[j]>.5?A[j]/Wt[j]/med:1;
  for(let q=0;q<3;q++)p[i+q]=Math.max(0,Math.min(255,p[i+q]+f*k*(t[q]-HC[q])))}
 g.putImageData(o,0,0);return TC[ck]=c}

/* ---------- skládání: jedna plochá postava v klidové póze ---------- */
function vybrane(s){                       /* pořadí kreslení */
 const L=[],add=id=>{if(id&&D[id])L.push(id)};
 add(s.boty);if(s.dole&&!D[s.dole]?.nad)add(s.dole);add(s.nahore);if(s.dole&&D[s.dole]?.nad)add(s.dole);
 s.dop.filter(id=>D[id]?.skupina=='trup').forEach(add);s.dop.filter(id=>D[id]?.skupina=='pred').forEach(add);
 add(s.vlasy);s.dop.filter(id=>D[id]?.skupina=='hlava').forEach(add);return L}
const col=(s,id)=>D[id].barva?s.col[D[id].kat]:null;
/* poza: '' = klid, jinak id pózy; díly pózy jsou v img pod klíčem id+'@'+poza */
const pozaOK=(s,pz)=>!pz||(img['telo@'+pz]&&vybrane(s).every(id=>img[id+'@'+pz]));
function flat(s,c,mrk,pz){const g=c.getContext('2d'),ids=vybrane(s),suf=pz?'@'+pz:'';g.clearRect(0,0,W,H);if(pz)mrk=false;
 const t=mk(),tg=t.getContext('2d');tg.drawImage(img['telo'+suf],0,0);tg.globalCompositeOperation='destination-out';
 ids.forEach(id=>{if(img[id+suf+'_skryt'])tg.drawImage(img[id+suf+'_skryt'],0,0)});g.drawImage(t,0,0);
 for(const id of ids){if(D[id].kat=='vlasy'&&mrk&&img.oci_zavrene)g.drawImage(img.oci_zavrene,0,0);g.drawImage(tint(id+suf,col(s,id),D[id].kat),0,0)}
 if(mrk&&img.oci_zavrene&&!ids.some(id=>D[id].kat=='vlasy'))g.drawImage(img.oci_zavrene,0,0);
 return c}
function sestav(s){const P={f:flat(s,mk(),false),m:flat(s,mk(),true),pozy:{}};
 for(const pz in POZY)if(pozaOK(s,pz))P.pozy[pz]=flat(s,mk(),false,pz);return P}

/* ---------- animace bez kloubů ----------
   Postava je jedna textura na jemné síti. Pohyb je hladké pole posunů po celé postavě
   (dýchání, pohupování, hlava, poskok) – nikde žádný řez, žádný kloub. */
const cv=$('cv'),sh2=cv.getContext('2d'),gc=$('gl'),gl=gc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});
let DPR=1,SC=1,OX=0,OY=0;
function size(){DPR=Math.min(2,devicePixelRatio||1);const r=cv.getBoundingClientRect();for(const c of[cv,gc]){c.width=r.width*DPR;c.height=r.height*DPR}
 if(!R)return;SC=Math.min(r.height*.86/(R.bot-R.top),r.width*.92/(R.x1-R.x0+40))*DPR;OX=r.width*DPR/2-R.cx*SC;OY=r.height*DPR*.94-R.bot*SC}
new ResizeObserver(size).observe(cv);
const prog=(()=>{const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o};
 const p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;attribute vec2 u;uniform vec2 s;uniform vec2 o;uniform vec2 v;varying vec2 t;void main(){vec2 q=a*s+o;gl_Position=vec4(q.x/v.x*2.-1.,1.-q.y/v.y*2.,0,1);t=u;}'));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D x;varying vec2 t;void main(){gl_FragColor=texture2D(x,t);}'));
 gl.linkProgram(p);gl.useProgram(p);return p})();
const CELL=12,NX=Math.ceil(W/CELL)+1,NY=Math.ceil(H/CELL)+1,NV=NX*NY;
const BASE=new Float32Array(NV*2),UV=new Float32Array(NV*2),POS=new Float32Array(NV*2);
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*2,x=Math.min(W,i*CELL),y=Math.min(H,j*CELL);BASE[k]=x;BASE[k+1]=y;UV[k]=x/W;UV[k+1]=y/H}
const IDX=new Uint16Array((NX-1)*(NY-1)*6);{let n=0;for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i,b=a+1,c=a+NX,d=c+1;IDX.set([a,b,c,b,d,c],n);n+=6}}
const bufP=gl.createBuffer(),bufU=gl.createBuffer(),bufI=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,bufU);gl.bufferData(gl.ARRAY_BUFFER,UV,gl.STATIC_DRAW);
const locA=gl.getAttribLocation(prog,'a'),locU=gl.getAttribLocation(prog,'u');
gl.enableVertexAttribArray(locU);gl.vertexAttribPointer(locU,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IDX,gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferData(gl.ARRAY_BUFFER,POS.byteLength,gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(locA);gl.vertexAttribPointer(locA,2,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const TEX={};
function upload(k,c){if(!TEX[k])TEX[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TEX[k]);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
function nahraj(P){upload('f',P.f);upload('m',P.m);for(const pz in P.pozy)upload('p_'+pz,P.pozy[pz])}
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* pole posunů: všechny složky jsou hladké přes celou postavu (přechody přes 60–120 px), amplitudy pár pixelů */
function deform(br,hx,hy,sway,sq,lift){
 const H0=R.bot-R.top,chest=R.neck+.22*H0,hipY=R.neck+.5*H0;
 for(let k=0;k<NV;k++){let x=BASE[2*k],y=BASE[2*k+1];
  const up=1-ss(R.top,R.bot,y);                              /* 1 nahoře, 0 u nohou */
  const hw=ss(R.neck+60,R.neck-60,y);                         /* hlava a horní část krku */
  const cz=(y-chest)/(.16*H0),cw=Math.exp(-(cz*cz));                 /* hrudník */
  x+=hx*hw+(x-R.cx)*.012*br*cw;                              /* hlava do stran, hrudník se nadechne do šířky */
  y+=hy*hw-.006*br*(R.bot-y);                                 /* hlava kývne, celá postava se nadechne nahoru */
  x+=sway*up*(R.bot-R.top)*.012;                              /* lehké pohupování z boků (pivot u chodidel) */
  y=R.bot+(y-R.bot)*(1+sq);x=R.cx+(x-R.cx)*(1-sq*.6);         /* squash & stretch */
  POS[2*k]=x;POS[2*k+1]=y-lift}}
let cheerT=-9,hopT=-9,blinkT=-9,nextBlink=2,pozaId=null,pozaT=-9,pozaDelka=0,zakladPoza=null;
function gesto(pz,delka,skok){if(!P||!P.pozy[pz]){infoPozy();return false}pozaId=pz;pozaT=now();pozaDelka=delka;if(skok=='velky')cheerT=now();else if(skok)hopT=now();return true}
const ease=x=>x<0||x>1?0:Math.sin(x*Math.PI),now=()=>performance.now()/1000;
function frame(ms){
 requestAnimationFrame(frame);if(!P||!cv.width||cv.offsetParent===null)return;const t=ms/1000;
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,A=rm?0:1;
 let br=A*Math.sin(t*2*Math.PI/3.4),hx=A*2.2*Math.sin(t*2*Math.PI/5.3),hy=A*1.2*Math.sin(t*2*Math.PI/3.4+.6),sway=A*Math.sin(t*2*Math.PI/6.1);
 const ch=(t-cheerT)/1.2,hp=(t-hopT)/.6;
 /* poskok: přikrčení -> výskok s protažením -> dopad s rozpláclím */
 const jump=x=>x<0||x>1?[0,0]:x<.2?[-.05*Math.sin(x/.2*Math.PI),0]:x<.75?[.05*Math.sin((x-.2)/.55*Math.PI),Math.sin((x-.2)/.55*Math.PI)]:[-.04*Math.sin((x-.75)/.25*Math.PI),0];
 const[j1,l1]=jump(hp),[j2,l2]=jump(ch),[j3,l3]=jump(ch-1);
 let sq=j1+j2+j3,lift=l1*50+(l2+l3)*70;
 const PO=window.__poza;if(PO){[br,hx,hy,sway,sq,lift]=PO}            /* jen pro kontrolu pózy */
 const g=sh2;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(SC,0,0,SC,OX,OY);
 const sk=1-Math.min(lift,70)/70*.3;g.fillStyle='rgba(0,0,0,.13)';g.beginPath();g.ellipse(R.cx,R.bot-4,(R.x1-R.x0)*.42*sk,16*sk,0,0,7);g.fill();
 gl.viewport(0,0,gc.width,gc.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform2f(gl.getUniformLocation(prog,'s'),SC,SC);gl.uniform2f(gl.getUniformLocation(prog,'o'),OX,OY);gl.uniform2f(gl.getUniformLocation(prog,'v'),gc.width,gc.height);
 if(!rm&&t>nextBlink){blinkT=t;nextBlink=t+2.4+Math.random()*3;if(Math.random()<.2)nextBlink=t+.3}
 const zaklad=zakladPoza&&P.pozy[zakladPoza]?'p_'+zakladPoza:null;
 if(pozaId&&t-pozaT<pozaDelka||zaklad){hx=0;hy=0}
 deform(br,hx,hy,sway,sq,lift);gl.bufferSubData(gl.ARRAY_BUFFER,0,POS);
 /* gesto: výměna pózy v okamžiku přikrčení, po čase zpět do klidu */
 const tp=t-pozaT,aktivni=pozaId&&P.pozy[pozaId]&&tp>.1&&tp<pozaDelka;
 gl.bindTexture(gl.TEXTURE_2D,TEX[aktivni?'p_'+pozaId:zaklad?zaklad:t-blinkT<.13&&img.oci_zavrene?'m':'f']);gl.drawElements(gl.TRIANGLES,IDX.length,gl.UNSIGNED_SHORT,0)}

/* ---------- šatník ---------- */
let tab='vlasy';const thumbC=mk();
function crop(kat){const nh=R.neck-R.top,w=R.x1-R.x0,pL=R.cx-w*.3,pP=R.cx+w*.3;
 const b={vlasy:[R.cx-nh*1.2,R.top-14,R.cx+nh*1.2,R.neck+nh*.7],nahore:[R.x0+w*.1,R.neck-20,R.x1-w*.1,R.neck+nh*2.4],
  dole:[R.x0+w*.15,R.neck+nh*1.6,R.x1-w*.15,R.bot-(R.bot-R.neck)*.12],boty:[pL,R.bot-(R.bot-R.top)*.2,pP,R.bot+6],
  doplnky:[R.x0,R.top-14,R.x1,R.neck+nh*2.6]}[kat];
 const s=Math.max(b[2]-b[0],b[3]-b[1]),x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;return[x-s/2,y-s/2,s]}
function thumb(btn,s,kat){const c=btn.querySelector('canvas');c.width=c.height=168;const[x,y,z]=crop(kat);flat(s,thumbC);c.getContext('2d').drawImage(thumbC,x,y,z,z,0,0,168,168)}
const clone=()=>JSON.parse(JSON.stringify(st));
const tabs=()=>$('tabs').innerHTML=KAT.filter(([k])=>ZAKL[k]||Object.values(D).some(d=>d.kat==k)).map(([k,n])=>`<button class="tab" data-t="${k}">${n}</button>`).join('');
function opts(){
 document.querySelectorAll('.tab[data-t]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t==tab));
 const list=Object.values(D).filter(d=>d.kat==tab),multi=tab=='doplnky';
 const items=(ZAKL[tab]?[{id:'',nazev:ZAKL[tab]}]:[]).concat(list);
 let h=`<h3>${KAT.find(k=>k[0]==tab)[1]}</h3><div class="row" id="thr">${items.map(d=>{
  const on=multi?st.dop.includes(d.id):(st[tab]||'')==d.id;
  return`<button class="th" data-id="${d.id}" aria-pressed="${on}"><canvas></canvas>${d.nazev}</button>`}).join('')}</div>`;
 if(list.some(d=>d.barva)&&(multi||st[tab]))h+=`<h3>Barva</h3><div class="row" id="swr"><button class="sw orig" data-c="" style="--c:#bbb" aria-label="původní" aria-pressed="${!st.col[tab]}"></button>${PAL[tab].map(c=>`<button class="sw" data-c="${c}" style="--c:${c}" aria-label="barva" aria-pressed="${st.col[tab]==c}"></button>`).join('')}</div>`;
 $('opts').innerHTML=h;
 document.querySelectorAll('#thr .th').forEach(b=>{const s=clone(),id=b.dataset.id;if(multi){if(!s.dop.includes(id))s.dop.push(id)}else s[tab]=id||null;thumb(b,s,tab)})}
$('tabs').onclick=e=>{const b=e.target.closest('.tab');if(b){tab=b.dataset.t;opts();$('opts').scrollTop=0}};
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('th')){const id=b.dataset.id;if(tab=='doplnky')st.dop=st.dop.includes(id)?st.dop.filter(x=>x!=id):[...st.dop,id];else st[tab]=id||null}
 else st.col[tab]=b.dataset.c||null;update()};
const SAY=['To se mi líbí!','Super!','Jé, krása!','Paráda!'];let bubT;
function say(t,ms=1500){const b=$('bub');b.textContent=t;b.hidden=false;b.style.animation='none';b.offsetWidth;b.style.animation='';clearTimeout(bubT);bubT=setTimeout(()=>b.hidden=true,ms)}
function infoPozy(){const m=[];for(const pz in POZY){const chybi=vybrane(st).filter(id=>!img[id+'@'+pz]).map(id=>D[id].nazev);
  if(!img['telo@'+pz])m.push(`Póza ${POZY[pz].nazev}: chybí šablona pózy.`);else if(chybi.length)m.push(`Póza ${POZY[pz].nazev} se nezobrazí, v póze chybí: ${chybi.join(', ')}.`)}
 $('pinfo').textContent=m.join(' ');$('pinfo').hidden=!m.length}
function tlPozy(){$('pozy').innerHTML=Object.keys(POZY).length?'<span class="note" style="color:var(--soft)">Vyzkoušet:</span>'+Object.entries(POZY).map(([k,v])=>`<button class="tab" data-p="${k}"${P&&P.pozy[k]?'':' disabled style="opacity:.4"'}>${v.nazev}</button>`).join(''):''}
$('pozy').onclick=e=>{const b=e.target.closest('[data-p]');if(b)gesto(b.dataset.p,2.6,b.dataset.p=='radost'?'velky':false)};
function update(){infoPozy();save();P=sestav(st);nahraj(P);tlPozy();opts();zmena();hopT=now();if(Math.random()<.3)say(pick(SAY),1200)}
$('nm').oninput=e=>{st.name=e.target.value;$('plate').textContent=st.name;save()};
$('rnd').onclick=()=>{for(const[k]of KAT){if(k=='doplnky'){st.dop=Object.values(D).filter(d=>d.kat=='doplnky'&&Math.random()<.45).map(d=>d.id);continue}
 const l=Object.values(D).filter(d=>d.kat==k).map(d=>d.id);if(l.length)st[k]=k=='vlasy'?pick(l):pick([...l,null]);st.col[k]=Math.random()<.25?null:pick(PAL[k])}
 st.col.doplnky=pick(PAL.doplnky);update()};
$('stage').onclick=e=>{if(e.target.closest('.bubble'))return;if(!gesto('mavani',1.8,false))hopT=now();say(pick(['Ahoj!','Kam půjdeme?','Jsem připravená!']),1300)};

/* ---------- napojení na hru ---------- */
let pripraveno = null;
export function nacti() {
  if (pripraveno) return pripraveno;
  pripraveno = fetch(ZDROJ + 'manifest.json').then(r => r.json()).then(d => {
    DATA = d; R = DATA.rig;
    const src = s => ZDROJ + s;
    const jobs = [load(src(DATA.telo)).then(i => img.telo = i)]; POZY = DATA.pozy || {};
    for (const pz in POZY) jobs.push(load(src(POZY[pz].telo)).then(i => img['telo@' + pz] = i));
    for (const d of DATA.dily) {
      D[d.id] = d; jobs.push(load(src(d.src)).then(i => img[d.id] = i));
      if (d.skryt) jobs.push(load(src(d.skryt)).then(i => img[d.id + '_skryt'] = i));
      for (const [pz, v] of Object.entries(d.pozy || {})) {
        jobs.push(load(src(v.src)).then(i => img[d.id + '@' + pz] = i));
        if (v.skryt) jobs.push(load(src(v.skryt)).then(i => img[d.id + '@' + pz + '_skryt'] = i));
      }
    }
    return Promise.all(jobs);
  }).then(() => {
    const c = mk(), g = c.getContext('2d'); g.drawImage(img.telo, 0, 0);
    const p = g.getImageData(Math.round(R.cx), Math.round(R.top + .45 * (R.neck - R.top)), 1, 1).data; SKIN = [p[0], p[1], p[2]];
    const first = k => Object.values(D).find(x => x.kat == k)?.id || null;
    st = { name: '', vlasy: first('vlasy'), nahore: first('nahore'), dole: null, boty: first('boty'), dop: Object.values(D).filter(x => x.kat == 'doplnky' && x.skupina != 'hlava').map(x => x.id), col: {} };
    let ulozena = false;
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) { st = { ...st, ...v, col: { ...v.col } }; ulozena = !!v.name; } } catch (e) {}
    for (const k of ['vlasy', 'nahore', 'dole', 'boty']) if (st[k] && !D[st[k]]) st[k] = first(k);
    if (!st.vlasy) st.vlasy = first('vlasy'); st.dop = st.dop.filter(id => D[id]);
    $('nm').value = st.name; $('plate').textContent = st.name;
    tabs(); P = sestav(st); nahraj(P); tlPozy(); opts(); infoPozy(); $('load').hidden = true; requestAnimationFrame(frame);
    return { ulozena };
  });
  return pripraveno;
}
export const jmeno = () => (st && st.name.trim()) || 'Zvěrolékařka';
export const pozy = () => Object.keys((P && P.pozy) || {});

/* sprite pro mapu / hádanky: {c, w, h, ax, ay} – výška postavy `vyska` px, (ax, ay) = chodidla */
export function sprite(vyska, poza = '', rozliseni = 2) {
  if (!P) return null;
  const zdroj = poza && P.pozy[poza] ? P.pozy[poza] : P.f;
  const s = vyska / (R.bot - R.top);
  let x0 = R.x0 - 30, x1 = R.x1 + 30, y0 = R.top - 20, y1 = R.bot + 10, cx = R.cx;
  if (zdroj !== P.f) {   // póza (bok, 3/4…): vlastní obrys, kotva = střed chodidel (postava stojí mimo střed)
    const o = obrys(zdroj); x0 = o.x0 - 30; x1 = o.x1 + 30; y0 = Math.min(y0, o.y0 - 20); cx = o.cx;
  }
  const w = (x1 - x0) * s, h = (y1 - y0) * s, c = document.createElement('canvas');
  c.width = Math.ceil(w * rozliseni); c.height = Math.ceil(h * rozliseni);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(zdroj, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
  return { c, w, h, ax: (cx - x0) * s, ay: (R.bot - y0) * s };
}
function obrys(cv) {
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, W2 = cv.width, H2 = cv.height;
  let x0 = W2, x1 = 0, y0 = H2, y1 = 0;
  for (let y = 0; y < H2; y += 2) for (let x = 0; x < W2; x += 2) if (d[(y * W2 + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  let sx = 0, n = 0;   // chodidla: spodních 6 % postavy
  for (let y = Math.round(y1 - (y1 - y0) * 0.06); y <= y1; y++) for (let x = x0; x <= x1; x++) if (d[(y * W2 + x) * 4 + 3] > 100) { sx += x; n++; }
  return { x0, x1, y0, cx: n ? sx / n : (x0 + x1) / 2 };
}

/* otevře šatník; po „Hotovo!“ zavolá hotovo() */
export function otevri(hotovo) {
  $('satnik').hidden = false; size(); opts();
  if (!st.name) setTimeout(() => say('Ahoj! Nejdřív si vyber, jak budeš vypadat, a napiš své jméno.', 4200), 500);
  $('done').onclick = () => {
    if (!gesto('radost', 2.2, 'velky')) cheerT = now();
    say(`Ahoj, já jsem ${jmeno()}! Jdeme pomáhat zvířátkům?`, 2200);
    setTimeout(() => { $('satnik').hidden = true; hotovo?.(); }, 2300);
  };
}
export function priZmene(f) { poZmene = f; }
