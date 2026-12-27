"use strict";
/* ================= 내 궁극기 연출 — 처단 · 익투스 (V1.18.101.34) =================
   주인의 동작을 내 색(옅은 하늘빛 — 내 처형 집행과 같음)의 궤적으로. 이름은 띄우지 않고, 배경만 어두워지며 적은 그대로
   흐름: 카드를 냄 → 멈춤(ultDash) → 동작(cardCut 자리, 적중 · 방어도 · 대상을 알고 그림) → 타격은 게임이 그대로 처리 → 걷힘(ultBack)
   처단: 듦(궤적이 위로, 적중 수 셋이 하나씩 꺼짐) → 정적 → 내려침(세로선 하나, 바닥에서 끊김)
     방어도가 있으면 머리 위에서 막힘 · 양손검(100%)이면 굵고 크게 내려앉음 · 대상이 누구든 같은 연출
   익투스: 겨눔(선이 적의 한 점까지) → 당김 → 찌름 → 꽂힌 채 잠깐 → 뽑음, 맞은 적은 남은 거리 한 칸만큼 밀렸다 돌아옴(연출만)
     드러남이면 선 끝이 한 점에 고정 · 아니면 흔들림 · 빗나가면 옆으로 지나감 · 장창(100%)이면 화면이 다가가지 않음
   일창필살: 흐름 여섯이 한 점으로 모임 → 정적 → 선 하나가 적을 지나감(찌르는 순간은 안 보임) → 한 박자 뒤에 피해 · 빗나가면 선이 옆으로 지나감
   적의 일창필살(창비무파): 이름 → 적의 흐름 여섯이 한 점으로 모임 → 정적 → 붉은 선 하나가 내 쪽으로 지나감 → 한 박자 뒤에 피해 (foeUltFx 뒤에 이어 붙임)
   처형 집행과 그 밖의 궁극기는 예전 연출(13-fx.js ultDash) 그대로 */
(()=>{
const MY=new Set(['u_purge','u_ichthys','u_spear']),HI='#eef9ff',GLOW='#3f9bff',GOLD='#ffe3a6',GOLDG='#f0b95a';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>cl((t-a)/(b-a));
const eo=t=>1-Math.pow(1-t,3),ei=t=>t*t*t,eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const hash=(i,s=0)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
/* ---------- 그리기 ---------- */
function wedge(c,x1,y1,x2,y2,w1,w2,a,col=HI,glow=GLOW){if(a<=0)return;const D=Math.hypot(x2-x1,y2-y1);if(D<1)return;const nx=-(y2-y1)/D,ny=(x2-x1)/D;
  c.save();c.globalAlpha=a;c.shadowColor=glow;c.shadowBlur=Math.max(w1,w2)*2.4+6;c.fillStyle=col;c.beginPath();
  c.moveTo(x1+nx*w1/2,y1+ny*w1/2);c.lineTo(x2+nx*w2/2,y2+ny*w2/2);c.lineTo(x2-nx*w2/2,y2-ny*w2/2);c.lineTo(x1-nx*w1/2,y1-ny*w1/2);c.closePath();c.fill();c.fill();c.restore()}
function ring(c,x,y,r,lw,a,col=HI,glow=GLOW){if(a<=0||r<=0)return;c.save();c.globalAlpha=a;c.shadowColor=glow;c.shadowBlur=10;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.restore()}
function dot(c,x,y,r,a,col=HI,glow=GLOW){if(a<=0)return;c.save();c.globalAlpha=a;c.shadowColor=glow;c.shadowBlur=8;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()}
function sparks(c,x,y,n,q,o){if(q<=0||q>=1)return;const{a0=-Math.PI,a1=0,sp=120,col=HI,seed=1,grav=60,len=10}=o||{};c.save();c.strokeStyle=col;c.lineCap='round';
  for(let i=0;i<n;i++){const an=lerp(a0,a1,hash(i,seed)),d=sp*(.35+.65*hash(i,seed+7))*eo(q),px=x+Math.cos(an)*d,py=y+Math.sin(an)*d+grav*q*q,l=len*(1-q);
    c.globalAlpha=(1-q)*(.5+.5*hash(i,seed+3));c.lineWidth=1.5+1.5*hash(i,seed+5);c.beginPath();c.moveTo(px,py);c.lineTo(px-Math.cos(an)*l,py-Math.sin(an)*l);c.stroke()}c.restore()}
/* ---------- 적 그림 자리 (무대 좌표) ---------- */
function artEl(){const a=document.querySelector('#eart');return a&&(a.querySelector('img')||a.firstElementChild)}
function geo(){const o=L[S.orient],st=stage.getBoundingClientRect(),sc=S.scale||1,el=artEl();let x=o.ex,top=o.efeet-o.eh,h=o.eh;
  if(el){const r=el.getBoundingClientRect();if(r.height>10){x=(r.left-st.left+r.width/2)/sc;top=(r.top-st.top)/sc;h=r.height/sc}}
  return{W:o.W,H:o.H,X:x,head:top+h*.04,chest:top+h*.31,feet:top+h*.977,k:cl(h/322,.75,1.7)}}
const camBase=()=>({s:1,ox:0,oy:0,ty:0});
/* ---------- 처단 ---------- */
function purge(G,o){const X=G.X,k=G.k,H=G.H,heavy=o.full,blocked=o.blocked,hitOk=o.hit,drop=typeof SET==='undefined'||SET.shake!==false;
  const T={a:0,b:heavy?.96:.86,st:.46,d:.07};T.c=T.b+T.st;const hit=T.c+T.d,pips=[.16,.36,.56].map(f=>lerp(T.a,T.b,f)),yTop=-150;
  return{hit,dur:hit+.9,pips,
    at(t){const s={cam:camBase(),scene:[],split:0},q=seg(t,T.a,T.b),K=t-hit,left=3-pips.filter(p=>t>=p).length,yEnd=blocked?G.head-34*k:G.feet+4;
      const head=lerp(H+60,yTop,eio(q)),tail=head+lerp(180,340,q);
      if(q>0&&q<1){s.scene.push(c=>wedge(c,X+12,tail,X+3,head,0,(heavy?11:7)*k,.92*(1-seg(q,.92,1))));
        s.scene.push(c=>{for(let i=0;i<3;i++){const on=i<left,py=head+34+i*30;c.save();c.translate(X+4,py);c.rotate(Math.PI/4);c.globalAlpha=on?1:.55;c.fillStyle=on?GOLD:'#2a2420';if(on){c.shadowColor=GOLDG;c.shadowBlur=10}c.fillRect(-5,-5,10,10);c.restore()}});
        pips.forEach((p,i)=>{const pq=seg(t,p,p+.28);if(pq>0&&pq<1)s.scene.push(c=>ring(c,X+4,head+34+(2-i)*30,lerp(8,30,eo(pq)),2,1-pq,GOLD,GOLDG))})}
      if(drop)s.cam.ty=20*eio(q)+3*seg(t,T.b,T.c);
      if(t>=T.c){const hd=lerp(-120,yEnd,seg(t,T.c,hit)),w=(heavy?27:15)*k*lerp(1,.4,eo(seg(K,0,.55))),a=1-eo(seg(K,blocked?.05:.16,blocked?.4:.72));
        s.scene.push(c=>wedge(c,X,-120,X,hd,1.5,w,a))}
      if(K>=0){const kick=blocked?8:heavy?42:24;if(drop)s.cam.ty=s.cam.ty*(1-seg(K,0,.06))+kick*Math.exp(-K*7.5);
        if(blocked){s.scene.push(c=>{const a=1-seg(K,.02,.5);if(a<=0)return;c.save();c.globalAlpha=a;c.shadowColor=GOLDG;c.shadowBlur=14;c.strokeStyle=GOLD;c.lineWidth=lerp(6,2,seg(K,0,.3));c.lineCap='round';c.beginPath();c.ellipse(X,G.head-10*k,lerp(70,96,eo(seg(K,0,.2)))*k,24*k,0,Math.PI*1.12,Math.PI*1.88);c.stroke();c.restore()});
          s.scene.push(c=>sparks(c,X,G.head-34*k,12,seg(K,0,.5),{a0:-Math.PI*1.05,a1:.05*Math.PI,sp:120*k,col:GOLD,seed:4}))}
        else{if(hitOk)s.split=(heavy?9:6)*k*(1-eo(seg(K,.16,.36)));
          const half=lerp(30,heavy?190:100,eo(seg(K,0,.12)))*k,ga=1-seg(K,.1,.62),gy=G.feet+5;
          s.scene.push(c=>{wedge(c,X,gy,X-half,gy,heavy?7:5,0,ga);wedge(c,X,gy,X+half,gy,heavy?7:5,0,ga)});
          s.scene.push(c=>sparks(c,X,gy,heavy?16:9,seg(K,0,.55),{a0:-Math.PI*.95,a1:-Math.PI*.05,sp:(heavy?150:90)*k,seed:2,grav:90}));
          if(heavy)s.scene.push(c=>{const a=.75*(1-seg(K,.5,.9));if(a<=0)return;c.save();c.globalAlpha=a;c.strokeStyle='#0b0a0a';c.lineWidth=3;c.lineCap='round';
            for(const d of[-1,1]){c.beginPath();c.moveTo(X,gy);const D=150*k*eo(seg(K,0,.14));c.lineTo(X+d*D*.4,gy+3);c.lineTo(X+d*D*.62,gy-2);c.lineTo(X+d*D,gy+5);c.stroke()}c.restore()})}}
      return s}}}
/* ---------- 익투스 ---------- */
function ichthys(G,o){const k=G.k,P={x:G.X,y:G.chest},O={x:G.X+250*k,y:G.H+110},full=o.full,miss=!o.hit,expo=o.expo;
  const a=0,b=.57,c0=.81,d=1.07,e=1.13,f=1.47,gE=1.67,far=miss?1.3:1.06;
  return{hit:e,dur:2.27,P,pullAt:f,
    at(t){const s={cam:camBase(),scene:[],split:0},K=t-e;
      const u=t<b?eo(seg(t,a,b)):t<d?lerp(1,.45,eio(seg(t,b,c0))):t<e?lerp(.45,far,seg(t,d,e)):t<f?far:lerp(far,0,ei(seg(t,f,gE)));
      const wob=expo?0:6*seg(t,a,a+.25)*(1-seg(t,d,e)),tx=O.x+(P.x-O.x)*u+Math.sin(t*21)*wob,ty=O.y+(P.y-O.y)*u+Math.cos(t*16)*wob*.7;
      if(t<gE)s.scene.push(c=>wedge(c,O.x,O.y,tx,ty,(full?17:12)*k,u>1.1?.6:1.4,.95));
      if(expo&&t>=b-.2&&t<e){const lq=seg(t,b-.2,b);s.scene.push(c=>{ring(c,P.x,P.y,lerp(38,9,eo(lq))*k,2,cl(lq*2.5));if(lq>=1)dot(c,P.x,P.y,2.2,1)})}
      s.cam.ox=P.x;s.cam.oy=P.y;const back=1-.028*eio(seg(t,b,c0));
      s.cam.s=t<d?back:full?lerp(.972,1,eo(seg(t,f,f+.35))):t<f?lerp(.972,1.13,ei(seg(t,d,e))):lerp(1.13,1,eo(seg(t,f,f+.35)));
      if(!miss&&K>=0){s.scene.push(c=>ring(c,P.x,P.y,lerp(9,full?92:64,eo(seg(K,0,.3)))*k,lerp(3,1,seg(K,0,.3)),1-seg(K,0,.3)));
        s.scene.push(c=>dot(c,P.x,P.y,4,(t<gE?seg(K,.02,.08):1)*(1-seg(t,gE,gE+.6))))}
      return s}}}
/* ---------- 일창필살 ---------- */
const SP_N=6;
function spear(G,o){const k=G.k,miss=!o.hit,P={x:G.X,y:G.chest},Q={x:G.X+70*k,y:Math.min(G.H-140,G.feet+300*k)};
  const D=Math.hypot(P.x-Q.x,P.y-Q.y)||1,ux=(P.x-Q.x)/D,uy=(P.y-Q.y)/D,sx=miss?-uy*78*k:0,sy=miss?ux*78*k:0;
  const N={x:Q.x-ux*520+sx,y:Q.y-uy*520+sy},F={x:P.x+ux*1100+sx,y:P.y+uy*1100+sy},arr=i=>.08*i+.4,b=arr(SP_N-1),c0=b+.42,e=c0+.38;
  return{hit:e,dur:e+.85,P,pullAt:e+.3,pass:c0,pips:Array.from({length:SP_N},(_,i)=>arr(i)),
    at(t){const s={cam:camBase(),scene:[],split:0},K=t-e;s.cam.ox=P.x;s.cam.oy=P.y;
      s.cam.s=t<c0?1-.022*eio(seg(t,b*.5,c0)):lerp(1.05,1,eo(seg(t,c0,c0+.5)));
      if(t<c0){let got=0;for(let i=0;i<SP_N;i++){const q=seg(t,.08*i,arr(i));if(q>=1){got++;continue}
          const an=-Math.PI*(.12+.76*i/(SP_N-1))+(1-q)*.9,r=170*k*(1-eio(q));s.scene.push(c=>{dot(c,Q.x+Math.cos(an)*r,Q.y+Math.sin(an)*r*.8,3.2*k,seg(t,.08*i-.05,.08*i+.06));
            wedge(c,Q.x+Math.cos(an)*r,Q.y+Math.sin(an)*r*.8,Q.x+Math.cos(an-.25)*r*1.18,Q.y+Math.sin(an-.25)*r*.8*1.18,2.4*k,.4,.5*q)})}
        for(let i=0;i<SP_N;i++){const K2=t-arr(i);if(K2>=0&&K2<.3)s.scene.push(c=>ring(c,Q.x,Q.y,lerp(5,26,eo(K2/.3))*k,1.6,1-K2/.3))}
        if(got)s.scene.push(c=>dot(c,Q.x,Q.y,(t<b?2+got*.8:lerp(2+SP_N*.8,2.6,eo(seg(t,b,b+.25))))*k,1))}
      else{const th=lerp(1,.3,seg(t,c0,e)),al=t<e?1:1-eo(seg(K,0,.4));
        s.scene.push(c=>wedge(c,N.x,N.y,F.x,F.y,13*k*th,2.2*k*th,al));
        const fq=seg(t,c0,c0+.28);if(fq<1)s.scene.push(c=>ring(c,Q.x,Q.y,lerp(10,150,eo(fq))*k,lerp(4,1,fq),1-fq));
        if(!miss&&K>=0){s.scene.push(c=>ring(c,P.x,P.y,lerp(8,96,eo(seg(K,0,.32)))*k,lerp(4,1,seg(K,0,.32)),1-seg(K,0,.32)));
          s.scene.push(c=>sparks(c,P.x,P.y,12,seg(K,0,.5),{a0:Math.atan2(uy,ux)-.5,a1:Math.atan2(uy,ux)+.5,sp:210*k,seed:4,grav:30,len:16}));
          s.scene.push(c=>dot(c,P.x,P.y,4.5*k,1-seg(K,.05,.5)))}}
      return s}}}
/* ---------- 적 그림: 세로선을 따라 어긋남 (필터) · 밀려남 ---------- */
function splitFilter(){let f=document.getElementById('mysplit');if(f)return f;const N='http://www.w3.org/2000/svg',sv=document.createElementNS(N,'svg');sv.setAttribute('width','0');sv.setAttribute('height','0');sv.setAttribute('aria-hidden','true');sv.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
  sv.innerHTML='<defs><filter id="mysplit" x="-10%" y="-10%" width="120%" height="120%" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feFlood x="-0.1" y="-0.1" width="0.6" height="1.2" flood-color="#000" result="L"/><feComposite in="SourceGraphic" in2="L" operator="in" result="SL"/><feOffset in="SL" dx="0" dy="0" result="OL"/><feFlood x="0.5" y="-0.1" width="0.6" height="1.2" flood-color="#000" result="R"/><feComposite in="SourceGraphic" in2="R" operator="in" result="SR"/><feOffset in="SR" dx="0" dy="0" result="OR"/><feMerge><feMergeNode in="OL"/><feMergeNode in="OR"/></feMerge></filter></defs>';
  document.body.appendChild(sv);return document.getElementById('mysplit')}
function setSplit(c,px){const el=c.art;if(!el)return;if(px<.4){if(c.splitOn){el.style.filter='';c.splitOn=false}return}
  const f=splitFilter(),os=f.querySelectorAll('feOffset'),h=el.offsetHeight||300,v=px/Math.max(.2,c.artScale)/h;os[0].setAttribute('dy',(-v).toFixed(4));os[1].setAttribute('dy',v.toFixed(4));
  if(!c.splitOn){el.style.filter='url(#mysplit)';c.splitOn=true}}
function pushBack(c,sc,full){const a=document.querySelector('#eart');if(!a||REDUCED)return;const k=c.G.k,dy=-38*k/Math.max(.2,c.artScale),T=(sc.dur-sc.hit)*1000,p0=(sc.pullAt-sc.hit)*1000/T,s1=full?.84:.86;
  c.push=a.animate([{transform:'none',offset:0,easing:'cubic-bezier(.1,.8,.2,1)'},{transform:`translateY(${dy.toFixed(1)}px) scale(${s1})`,offset:.09*1000/T},{transform:`translateY(${dy.toFixed(1)}px) scale(${s1})`,offset:p0,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:'translateY(1px) scale(1.03)',offset:Math.min(.96,p0+.2*1000/T)},{transform:'none',offset:Math.min(.99,p0+.34*1000/T)},{transform:'none',offset:1}],{duration:T})}
/* ---------- 진행 ---------- */
let cur=null;
function applyCam(c,cam){const G=c.G,ident=cam.s===1&&!cam.ty;if(ident&&!c.camOn)return;c.camOn=!ident;
  for(const el of[$('#scene'),$('#bg')]){if(!el)continue;if(ident){el.style.transform='';el.style.transformOrigin=''}else{el.style.transformOrigin=`${(cam.ox/G.W*100).toFixed(2)}% ${(cam.oy/G.H*100).toFixed(2)}%`;el.style.transform=`translate(0,${cam.ty.toFixed(1)}px) scale(${cam.s.toFixed(4)})`}}}
function frame(){const c=cur;if(!c)return;c.raf=requestAnimationFrame(frame);const g=c.g,G=c.G;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,G.W,G.H);if(!c.sc)return;
  const t=Math.min(c.sc.dur,(performance.now()-c.t0)/1000),s=c.sc.at(t),cam=s.cam;applyCam(c,cam);setSplit(c,s.split);
  g.translate(cam.ox,cam.oy+cam.ty);g.scale(cam.s,cam.s);g.translate(-cam.ox,-cam.oy);for(const fn of s.scene)fn(g)}
function clean(){const c=cur;cur=null;stage.classList.remove('ultmy');const sh=$('#myshade');if(sh)sh.classList.remove('on');document.querySelectorAll('#myult').forEach(x=>x.remove());
  if(!c)return;cancelAnimationFrame(c.raf);(c.timers||[]).forEach(clearTimeout);if(c.camOn)for(const el of[$('#scene'),$('#bg')]){if(el){el.style.transform='';el.style.transformOrigin=''}}
  if(c.art&&c.splitOn)c.art.style.filter='';if(c.push){try{c.push.cancel()}catch(e){}}}
/* 멈춤 — 배경이 어두워지고 UI가 흐려짐 */
async function begin(id,force){clean();const C=S.C,E=C&&C.E;if(REDUCED||!C||!E)return;const G=geo(),art=artEl(),a=document.querySelector('#eart');
  const cv=document.createElement('canvas');cv.id='myult';cv.width=G.W;cv.height=G.H;cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7';stage.appendChild(cv);
  cur={id,G,g:cv.getContext('2d'),art,artScale:parseFloat(a&&getComputedStyle(a).scale)||1,force,sc:null,timers:[],raf:0};
  let sh=$('#myshade');if(!sh){sh=document.createElement('div');sh.id='myshade';stage.insertBefore(sh,$('#scene'))}void sh.offsetWidth;sh.classList.add('on');stage.classList.add('ultmy');await wait(260);
  frame()}
/* 동작 — 타격이 들어가는 순간에 돌아옴. 남은 움직임은 이어서 흐름 */
async function strike(hit){const c=cur,C=S.C,E=C&&C.E;if(!c||!C||!E)return;const full=typeof ultFull!=='function'||ultFull(c.id),F=c.force||{};
  if(c.id==='u_purge'){c.sc=purge(c.G,{hit,blocked:hit&&(F.blocked||E.block>0),full});
    c.sc.pips.forEach((p,i)=>c.timers.push(setTimeout(()=>{try{sfx('chime',3+i)}catch(e){}const C2=S.C;if(C2&&cur===c){C2.purgeShow=2-i;try{renderPlayer()}catch(e){}}},p*1000)));
    c.timers.push(setTimeout(()=>{try{sfx('cleave')}catch(e){}},(c.sc.hit-.07)*1000));
    if(!hit)c.timers.push(setTimeout(()=>{try{dodgeAnim()}catch(e){}},(c.sc.hit-.08)*1000))}
  else if(c.id==='u_spear'){c.sc=spear(c.G,{hit});
    c.sc.pips.forEach((p,i)=>c.timers.push(setTimeout(()=>{try{sfx('chime',i+1)}catch(e){}},p*1000)));
    c.timers.push(setTimeout(()=>{try{sfx('cleave')}catch(e){}if(!hit){try{dodgeAnim()}catch(e){}}},(c.sc.pass-.02)*1000));
    c.timers.push(setTimeout(()=>{if(hit){try{sfx('ultHit')}catch(e){}pushBack(c,c.sc,false)}},(c.sc.hit-.04)*1000))}
  else{const expo=!!F.expo||(typeof pExpo==='function'&&pExpo(E));c.sc=ichthys(c.G,{hit,expo,full});
    c.timers.push(setTimeout(()=>{try{sfx('ultHit')}catch(e){}if(hit)pushBack(c,c.sc,full);else{try{dodgeAnim()}catch(e){}}},(c.sc.hit-.04)*1000))}
  c.t0=performance.now();c.end=c.t0+c.sc.dur*1000;await wait(c.sc.hit*1000)}
/* 걷힘 — 어둠을 먼저 걷고, 남은 궤적이 사라지면 치움 */
async function finish(){const c=cur;if(!c)return;stage.classList.add('ultmy-out');stage.classList.remove('ultmy');const sh=$('#myshade');if(sh)sh.classList.remove('on');
  const rest=c.sc?Math.max(0,c.end-performance.now()):0;await wait(Math.max(300,rest));if(cur===c)clean();stage.classList.remove('ultmy-out');const C=S.C;if(C&&C.over)C.purgeShow=null}
/* ---------- 게임에 연결 ---------- */
{const _ud=ultDash;ultDash=function(id,force){if(MY.has(id))return begin(id,force);return _ud.apply(this,arguments)}}
{const _ub=ultBack;ultBack=function(){if(cur)return finish();return _ub.apply(this,arguments)}}
{const _ur=ultReset;ultReset=function(){if(cur)clean();return _ur.apply(this,arguments)}}
{const _cc=cardCut;cardCut=async function(hit){const C=S.C;if(C&&C.ultCut&&cur&&!cur.sc&&MY.has(C.fxCard)){await strike(hit);return spRes(C.fxCard)}return _cc.apply(this,arguments)}}
/* ---------- 적의 일창필살 (창비무파) — 이름이 뜬 뒤에 이어짐 ---------- */
{const _ff=foeUltFx;foeUltFx=async function(E,name){await _ff.apply(this,arguments);const C=S.C,fx=C&&C.ultFx;if(name!=='일창필살'||REDUCED||!fx)return;
  const G=geo(),k=G.k,P={x:G.X,y:G.chest},M={x:G.W/2+(G.W/2-G.X)*.4,y:G.H+120},RH='#fff0ea',RG='#ff4a2e';
  const cv=document.createElement('canvas');cv.id='foeult59';cv.width=G.W;cv.height=G.H;cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7';stage.appendChild(cv);
  const g=cv.getContext('2d'),st={t0:performance.now(),sp:1,pass:0,raf:0,tm:[]};let fast=false;const sk=()=>{if(!fast){fast=true;st.sp=3.3}};stage.addEventListener('pointerdown',sk);
  const arr=i=>.09*i+.42,TG=arr(SP_N-1);
  const draw=()=>{st.raf=requestAnimationFrame(draw);g.clearRect(0,0,G.W,G.H);const now=performance.now(),t=(now-st.t0)/1000*st.sp;
    if(!st.pass){let got=0;for(let i=0;i<SP_N;i++){const q=seg(t,.09*i,arr(i));if(q>=1){got++;continue}const an=Math.PI*2*i/SP_N-Math.PI/2+(1-q)*1.1,r=150*k*(1-eio(q));dot(g,P.x+Math.cos(an)*r,P.y+Math.sin(an)*r,3.4*k,seg(t,.09*i-.05,.09*i+.06),RH,RG)}
      for(let i=0;i<SP_N;i++){const K2=t-arr(i);if(K2>=0&&K2<.3)ring(g,P.x,P.y,lerp(5,28,eo(K2/.3))*k,1.6,1-K2/.3,RH,RG)}
      if(got){g.save();g.shadowColor=RG;g.shadowBlur=14;g.fillStyle=RH;g.beginPath();g.arc(P.x,P.y,(t<TG?2+got*.8:lerp(2+SP_N*.8,2.8,eo(seg(t,TG,TG+.25))))*k,0,Math.PI*2);g.fill();g.restore()}}
    else{const K=(now-st.pass)/1000,th=lerp(1,.3,seg(K,0,.38)),al=K<.38?1:1-eo(seg(K,.38,.8));wedge(g,P.x,P.y,M.x,M.y,2.4*k*th,30*k*th,al,RH,RG);
      const fq=seg(K,0,.3);if(fq<1)ring(g,P.x,P.y,lerp(8,120,eo(fq))*k,lerp(4,1,fq),1-fq,RH,RG)}};
  draw();fx.clean=()=>{cancelAnimationFrame(st.raf);st.tm.forEach(clearTimeout);stage.removeEventListener('pointerdown',sk);cv.remove()};
  for(let i=0;i<SP_N;i++)st.tm.push(setTimeout(()=>{if(!fast)try{sfx('chime',i+1)}catch(e){}},arr(i)*1000));
  for(let w=0;w<(TG+.45)*1000;w+=50){await wait(50);if(fast&&w>=(TG+.45)*300)break}
  fx.impact=async()=>{st.pass=performance.now();try{sfx('cleave')}catch(e){}try{uFlash(.5,120)}catch(e){}fx.sh=wait(800);await wait(fast?120:380)}}}
/* 훈련장 연출 보기 */
window.myUltShow=async function(id,force){await ultDash(id,force);await strike(!(force&&force.miss));await wait(450);await ultBack()};
})();
