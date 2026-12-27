"use strict";
/* ================= layout ================= */
const L={
  land:{W:1600,H:900,cfs:11.5,dropY:600,ex:800,efeet:560,ew:290,eh:380,horizon:470},
  port:{W:900,H:1600,cfs:15,dropY:1040,ex:450,efeet:700,ew:330,eh:440,horizon:560},
};
const S={orient:'land',scale:1,screen:'title',run:null,C:null,H:null,busy:false,bg:'black',titleMenu:false,ap:null};
const stage=$('#stage'),box=$('#box');

/* 화면 배치 — 기기 이름이 아니라 모양과 크기로 셋: 세로 · 넓은 가로 · 낮은 가로(높이 500px 미만).
   무대의 비율을 화면에 맞춰 늘려 빈 곳 없이 채움. 화면이 아주 길거나 넓을 때만 한계에서 멈춤 */
const LOW_H=500,LOWZ=640;
function stageDims(aw,ah){
  if(aw>=ah){const a=aw/ah;
    if(ah<LOW_H){/* 주소창이 떠서 더 낮아지면 무대도 낮춰 글자 크기를 지킴 */const H=Math.round(Math.min(LOWZ,Math.max(540,ah/.585)));return{o:'land',low:true,H,W:Math.round(Math.min(1700,Math.max(1000,H*a)))}}
    return a>=16/9?{o:'land',H:900,W:Math.round(Math.min(2420,900*a))}:{o:'land',W:1600,H:Math.round(Math.min(1400,1600/a))}}
  const r=ah/aw;return r>=16/9?{o:'port',W:900,H:Math.round(Math.min(2360,900*r))}:{o:'port',H:1600,W:Math.round(Math.min(1400,1600/r))}}
/* 무대 크기에 딸린 값 — 적 자리 · 카드를 내는 선 */
function applyDims(d){const o=L[d.o];o.W=d.W;o.H=d.H;o.ex=d.W/2;if(o.ex0!=null)o.ex0=o.ex;L.low=!!d.low;
  if(d.o==='land'){const k=(d.H-60)/580;o.ew=d.low?Math.round(LOW.ew*k):290;o.eh=d.low?Math.round(LOW.eh*k):380;if(o.ew0!=null){o.ew0=o.ew;o.eh0=o.eh}}
  else if(o.eh0!=null){o.eh0=440+Math.min(400,o.H-1600)*.4;o.ew0=Math.round(330*o.eh0/440)}}
const LOW={ew:225,eh:295,cfs:13},LOW_PEEK=196,PUP=50;/* 휴대폰 가로: 적 크기 · 패 카드 크기 · 패가 화면 아래로 보이는 높이 */
let fitT=0;
function fit(){
  const w=$('#wrap');
  /* 글을 쓰는 중에 자판이 올라와 높이만 줄면 화면을 바꾸지 않음 (쓰던 글이 사라짐) */
  const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=='range'&&ae.type!=='checkbox'&&fit.w===w.clientWidth){if(!ae._fit){ae._fit=1;ae.addEventListener('blur',()=>{ae._fit=0;setTimeout(fit,250)},{once:true})}return}
  fit.w=w.clientWidth;const ph0=!!L.phone;L.phone=Math.min(w.clientWidth,w.clientHeight)<600;L.touch=L.phone||matchMedia('(pointer:coarse)').matches;/* 휴대폰 크기 — 글자와 버튼의 최소 크기를 지킴 (js/50-screen-fit.js) */
  const low0=w.clientWidth>=w.clientHeight&&w.clientHeight<LOW_H;w.classList.toggle('low',low0);
  const cs=getComputedStyle(w),pad=['Left','Right','Top','Bottom'].map(k=>parseFloat(cs['padding'+k])||0);
  const aw=w.clientWidth-pad[0]-pad[1],ah=w.clientHeight-pad[2]-pad[3];if(!(aw>0&&ah>0))return;
  const d=stageDims(aw,ah),o=d.o,W0=L[o].W,H0=L[o].H,l0=!!L.low;applyDims(d);
  const {W,H}=L[o],s=Math.min(aw/W,ah/H);
  stage.style.width=W+'px';stage.style.height=H+'px';stage.style.setProperty('--ph',(o==='port'?H-1600:0)+'px');
  /* 화면이 아주 넓으면 배경만 끝까지 채우고 버튼은 가운데로 모음 (--ix) · 휴대폰 가로는 카메라 구멍만큼 들여놓음 (--sl · --sr) */
  stage.style.setProperty('--ix',Math.max(0,Math.round((W-(o==='port'?1100:2000))/2))+'px');
  const sa=getComputedStyle(document.documentElement);for(const[k,v,m,q]of[['--sl','--sal',12,1],['--sr','--sar',12,1],['--sb','--sab',7,.6]])stage.style.setProperty(k,Math.round(Math.max(m,(parseFloat(sa.getPropertyValue(v))||0)*q)/s)+'px');
  stage.style.setProperty('--tap',Math.ceil(40/s)+'px');stage.style.setProperty('--f11',(11/s).toFixed(1)+'px');/* 손가락 40px · 글자 11px 을 무대 크기로 옮긴 값 */
  box.style.width=Math.min(Math.ceil(aw),Math.ceil(W*s))+'px';box.style.height=Math.min(Math.ceil(ah),Math.ceil(H*s))+'px';
  stage.style.transform=`scale(${s})`;S.scale=s;
  if(o==='port'&&typeof VIEW!=='undefined'&&VIEW.opt&&VIEW.opt.Hs)VIEW.opt.Hs=H-740;
  stage.classList.toggle('phone',L.phone);stage.classList.toggle('pad',L.touch&&!L.phone);if(typeof minFit==='function')minFit(true);
  if(o!==S.orient||l0!==L.low||ph0!==L.phone){S.orient=o;stage.classList.remove('land','port','low');stage.classList.add(o);if(L.low)stage.classList.add('low');clearTimeout(fitT);if(typeof applyUI==='function'&&S.ready)applyUI();paintBG();rerender()}
  else if(W0!==W||H0!==H){if(typeof uiDrop==='function'&&S.ready)uiDrop();paintBG();clearTimeout(fitT);fitT=setTimeout(rerender,90)}
}
addEventListener('load',()=>{try{fit()}catch(e){}});
function stageXY(e){const r=box.getBoundingClientRect();return{x:(e.clientX-r.left)/S.scale,y:(e.clientY-r.top)/S.scale}}

/* ================= background (미드가르드) ================= */
let staticBG=null,ash=[];
function paintBG(){
  const o=S.orient,{W,H,horizon:hz}=L[o];
  const cv=$('#bg');cv.width=W;cv.height=H;
  const off=document.createElement('canvas');off.width=W;off.height=H;const g=off.getContext('2d');
  const r=mulberry(11);
  let sky=g.createLinearGradient(0,0,0,hz);
  sky.addColorStop(0,'#1f252c');sky.addColorStop(.5,'#3c434b');sky.addColorStop(.85,'#6c6962');sky.addColorStop(1,'#8b8072');
  g.fillStyle=sky;g.fillRect(0,0,W,hz+2);
  const sx=W*.64,sy=hz-H*.16;
  let sun=g.createRadialGradient(sx,sy,0,sx,sy,W*.28);sun.addColorStop(0,'rgba(236,214,180,.55)');sun.addColorStop(.15,'rgba(220,196,160,.25)');sun.addColorStop(1,'rgba(220,196,160,0)');
  g.fillStyle=sun;g.fillRect(0,0,W,hz);
  g.fillStyle='rgba(240,226,200,.7)';g.beginPath();g.arc(sx,sy,W*.022,0,7);g.fill();
  // ash clouds
  for(let i=0;i<14;i++){const cx=r()*W,cy=r()*hz*.6,rw=W*(.15+r()*.25);let cg=g.createRadialGradient(cx,cy,0,cx,cy,rw);cg.addColorStop(0,'rgba(20,22,26,.35)');cg.addColorStop(1,'rgba(20,22,26,0)');g.fillStyle=cg;g.fillRect(0,0,W,hz)}
  // far range
  g.fillStyle='#4d4f53';g.beginPath();g.moveTo(0,hz);let y=hz-H*.08;
  for(let x=0;x<=W;x+=W/40){y=clamp(y+(r()-.5)*H*.03,hz-H*.12,hz-H*.03);g.lineTo(x,y)}g.lineTo(W,hz);g.fill();
  // ruined city + cathedral of the Norns
  g.fillStyle='#34373c';
  for(let x=0;x<W;){const bw=W*(.012+r()*.03),bh=H*(.02+r()*.07);if(r()>.25){g.fillRect(x,hz-bh,bw,bh);if(r()>.6){g.beginPath();g.moveTo(x,hz-bh);g.lineTo(x+bw/2,hz-bh-H*.04*r());g.lineTo(x+bw,hz-bh);g.fill()}}x+=bw+W*.004}
  const cx0=W*(o==='land'?.36:.6);g.fillStyle='#2a2c31';
  [[-.035,.17],[0,.24],[.035,.17]].forEach(([dx,hh])=>{const bx=cx0+dx*W,bw=W*.018;g.fillRect(bx-bw/2,hz-H*hh*.7,bw,H*hh*.7);g.beginPath();g.moveTo(bx-bw/2-4,hz-H*hh*.7);g.lineTo(bx,hz-H*hh);g.lineTo(bx+bw/2+4,hz-H*hh*.7);g.fill()});
  g.fillRect(cx0-W*.05,hz-H*.09,W*.1,H*.09);
  // haze over horizon
  let hzg=g.createLinearGradient(0,hz-H*.12,0,hz+H*.06);hzg.addColorStop(0,'rgba(140,130,118,0)');hzg.addColorStop(.6,'rgba(140,130,118,.45)');hzg.addColorStop(1,'rgba(60,56,50,0)');
  g.fillStyle=hzg;g.fillRect(0,hz-H*.12,W,H*.18);
  // ground
  let gr=g.createLinearGradient(0,hz,0,H);gr.addColorStop(0,'#4a453e');gr.addColorStop(.35,'#2b2823');gr.addColorStop(1,'#110f0c');
  g.fillStyle=gr;g.fillRect(0,hz,W,H-hz);
  // ash-covered road toward the vanishing point
  const vx=W/2;g.fillStyle='rgba(150,142,128,.16)';g.beginPath();g.moveTo(vx-W*.01,hz);g.lineTo(vx+W*.01,hz);g.lineTo(vx+W*.42,H);g.lineTo(vx-W*.42,H);g.fill();
  g.strokeStyle='rgba(20,18,14,.35)';g.lineWidth=3;
  for(const k of[-.18,.18]){g.beginPath();g.moveTo(vx+k*W*.02,hz);g.lineTo(vx+k*W*1.6,H);g.stroke()}
  for(let i=0;i<260;i++){const t=r(),yy=hz+(H-hz)*t*t,xx=r()*W;g.fillStyle=`rgba(${r()>.5?210:30},${r()>.5?200:28},190,${.05+r()*.08})`;g.fillRect(xx,yy,2+t*8,1+t*3)}
  // world tree trunk (Yggdrasil) at the edge
  const tx=o==='land'?W*.03:-W*.06,tw=o==='land'?W*.17:W*.3;
  let tg=g.createLinearGradient(tx,0,tx+tw,0);tg.addColorStop(0,'#0f0d0b');tg.addColorStop(.55,'#2a231d');tg.addColorStop(.8,'#3a3027');tg.addColorStop(1,'#1a1612');
  g.fillStyle=tg;g.beginPath();g.moveTo(tx-20,H);g.bezierCurveTo(tx+tw*.1,hz,tx+tw*.05,hz*.4,tx+tw*.15,-10);g.lineTo(tx+tw*.95,-10);g.bezierCurveTo(tx+tw*.85,hz*.4,tx+tw*.9,hz,tx+tw*1.5,H);g.fill();
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;
  for(let i=0;i<34;i++){const bx=tx+tw*(.2+r()*.7);g.beginPath();g.moveTo(bx,-10);g.bezierCurveTo(bx+(r()-.5)*30,hz*.5,bx+(r()-.5)*40,hz,bx+(bx-tx-tw*.5)*.8,H);g.stroke()}
  g.strokeStyle='rgba(120,100,80,.18)';g.lineWidth=1.5;
  for(let i=0;i<20;i++){const bx=tx+tw*(.3+r()*.6);g.beginPath();g.moveTo(bx,-10);g.bezierCurveTo(bx+(r()-.5)*20,hz*.5,bx,hz,bx+30,H);g.stroke()}
  // roots: tapered strokes spreading from the trunk
  g.lineCap='round';
  for(let i=0;i<6;i++){const sy2=hz+(H-hz)*(.18+i*.15),len=W*(.12+r()*.22),x0=tx+tw*(.75+r()*.2);
    const pts=[[x0,sy2-30],[x0+len*.35,sy2-24+r()*20],[x0+len*.7,sy2+r()*24],[x0+len,sy2+10+r()*20]];
    for(let k=0;k<3;k++){const w=(1-k/3)*(10+i*3);g.strokeStyle=k?'#15120f':'#1d1915';g.lineWidth=w;
      g.beginPath();g.moveTo(pts[k][0],pts[k][1]);g.quadraticCurveTo((pts[k][0]+pts[k+1][0])/2,pts[k][1]-6,pts[k+1][0],pts[k+1][1]);g.stroke()}}
  // vignette
  let vg=g.createRadialGradient(W/2,H*.45,Math.min(W,H)*.3,W/2,H*.5,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');
  g.fillStyle=vg;g.fillRect(0,0,W,H);
  staticBG=off;
  const n=o==='land'?90:110;ash=[];
  for(let i=0;i<n;i++)ash.push({x:rnd()*W,y:rnd()*H,v:.25+rnd()*.7,d:(rnd()-.5)*.4,s:1+rnd()*2.6,a:.25+rnd()*.5,ph:rnd()*6,em:rnd()<.06});
  drawBG(performance.now());
}
function drawBG(t){
  const cv=$('#bg'),g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);
  if(S.bg==='view')return drawView(g,t);
  if(S.bg==='black'){g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);return}
  if(S.bg==='scene'&&drawScene(g,t))return;
  if(!staticBG)return;
  g.drawImage(staticBG,0,0);drawAsh(g,t);
}
function drawAsh(g,t){
  const cv=g.canvas;
  for(const p of ash){
    if(!REDUCED){p.y+=p.v;p.x+=p.d+Math.sin(t/1400+p.ph)*.35;if(p.y>cv.height+5){p.y=-5;p.x=rnd()*cv.width}}
    g.fillStyle=p.em?`rgba(228,138,70,${p.a})`:`rgba(205,198,186,${p.a})`;
    g.fillRect(p.x,p.y,p.s,p.s*.8);
  }
}

function setBG(m){S.bg=m;if(REDUCED)drawBG(performance.now())}
/* 1장 막별 배경 — 1~11막 마을 길 · 12~13막 탑 입구 앞 광장 · 14막 탑 꼭대기 테라스 · 15막 탑 안 회랑 */
const SCENE_IMG={road:'img/bg/road.webp',plaza:'img/bg/plaza.webp',terrace:'img/bg/terrace.webp',inside:'img/bg/inside.webp?v=1227',asgard:'img/bg/asgard.webp'};
const SCENE_ASH={asgard:1,road:1,plaza:1,terrace:1,inside:0};
const SCI={};for(const k in SCENE_IMG){const im=new Image();im.onload=()=>{if(S.bg==='scene')drawBG(performance.now())};im.src=SCENE_IMG[k];SCI[k]=im}
const sceneKey=()=>{if(S.C&&S.C.intro)return'asgard';const f=(S.run&&S.run.floor)||0;return f>=15?'inside':f===14?'terrace':f>=12?'plaza':'road'};
/* 그림마다 바닥이 끝나는 높이(그림 높이에 대한 비율) — 멀리 선 적의 발이 이보다 위로 올라가지 않음 */
const SCENE_FAR={road:.36,plaza:.44,terrace:.44,inside:.515,asgard:.51};
/* 배경 그림이 놓이는 자리 — 그리기와 적이 서는 높이가 같은 값을 씀 (그림은 모두 16:9) */
function sceneBox(){const im=SCI[sceneKey()],{W,H,efeet}=L[S.orient],port=S.orient==='port',iw=(im&&im.naturalWidth)||1600,ih=(im&&im.naturalHeight)||900;
  const Hs=port?Math.round(efeet/.62):H,sc=Math.max(W/iw,Hs/ih),dw=iw*sc,dh=ih*sc;return{W,H,port,Hs,dw,dh}}
/* 전투 배경 그림의 바닥: y62 = 적이 서는 줄(그림 높이의 62%), far = 바닥이 끝나는 줄 */
function sceneFloor(){if(S.bg!=='scene')return null;const b=sceneBox(),f=SCENE_FAR[sceneKey()]||.5;return{y62:Math.round(b.Hs-b.dh*.38),far:Math.round(b.Hs-b.dh*(1-f))}}
function drawScene(g,t){const im=SCI[sceneKey()];if(!im||!im.complete||!im.naturalWidth)return false;
  /* 적 발끝이 그림 높이의 62% 바닥에 오도록 — 세로 모드는 위쪽만 채움 */
  const{W,H,port,Hs,dw,dh}=sceneBox();
  g.fillStyle='#0b0a09';g.fillRect(0,0,W,H);g.drawImage(im,(W-dw)/2,Hs-dh,dw,dh);
  if(port){const fg=g.createLinearGradient(0,Hs-H*.12,0,Hs);fg.addColorStop(0,'rgba(11,10,9,0)');fg.addColorStop(1,'rgba(11,10,9,1)');g.fillStyle=fg;g.fillRect(0,Hs-H*.12,W,H*.12)}
  else{const fg=g.createLinearGradient(0,H*.62,0,H);fg.addColorStop(0,'rgba(8,7,6,0)');fg.addColorStop(1,'rgba(8,7,6,.78)');g.fillStyle=fg;g.fillRect(0,H*.62,W,H*.38)}
  const vg=g.createRadialGradient(W/2,Hs*.45,Math.min(W,Hs)*.35,W/2,Hs*.5,Math.max(W,Hs)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,W,Hs);
  if(SCENE_ASH[sceneKey()])drawAsh(g,t);return true}
/* ================= 그림 배경 — 다가갈수록 안쪽이 보임 (막이 오를수록 확대) ================= */
const BGI={};for(const k in BGIMG){const im=new Image();im.onload=()=>{if(S.bg==='view')drawBG(performance.now())};im.src=BGIMG[k];BGI[k]=im}
/* fx, fy: 다가가는 곳(소실점) · ash: 재 · glow: 세계수 꼭대기 불빛 위치 */
const VKEY={road1:{fx:.5,fy:.66,ash:1,glow:[.5,.12]},road2:{fx:.5,fy:.68,ash:1,glow:[.5,.14]},road3:{fx:.5,fy:.66,ash:1,glow:[.5,.12]},road4:{fx:.5,fy:.69,ash:1,glow:[.5,.14]},
  front:{fx:.5,fy:.66,ash:1,glow:[.5,.12],dim:.28,gy:.765},inside:{fx:.5,fy:.66,ash:0,flame:[.5,.63],dim:.12,gy:.765},rest:{fx:.55,fy:.78,ash:.6,fire:[.55,.8]},shop:{fx:.45,fy:.62,ash:.4}};
const VIEW={key:null,z:1,from:1,to:1,t0:0,dur:0,prev:null,pz:1,f0:0,fdur:0,loop:false,intro:null};
function setView(key,zoom=1,o={}){
  const now=performance.now();
  if(S.bg!=='view'||VIEW.key!==key){VIEW.prev=S.bg==='view'?VIEW.key:null;VIEW.pz=VIEW.z;VIEW.popt=VIEW.opt;VIEW.f0=now;VIEW.fdur=o.fade??(VIEW.prev?700:0);VIEW.key=key;VIEW.z=o.from??zoom;}
  VIEW.from=VIEW.z;VIEW.to=zoom;VIEW.t0=now;VIEW.dur=o.dur??1100;VIEW.loop=!!o.loop;VIEW.opt=o.region?{Hs:o.region,lift:o.lift||0}:{lift:o.lift||0};
  S.bg='view';if(REDUCED){VIEW.z=zoom;VIEW.dur=0;VIEW.fdur=0;drawBG(now)}
}
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
/* 그림 배치 — Hs: 그림이 차지하는 위쪽 높이(세로 모드 전투는 위쪽만), lift: 바닥선을 위로 올리는 양 */
function coverXf(key,z,W,H,o={}){
  const im=BGI[key],v=VKEY[key];if(!im||!im.naturalWidth)return null;
  const Hs=o.Hs||H,iw=im.naturalWidth,ih=im.naturalHeight,s0=Math.max(W/iw,Hs/ih),s=s0*z;
  const px=(W-iw*s0)/2+v.fx*iw*s0,py=(Hs-ih*s0)/2+v.fy*ih*s0;
  let x=px-v.fx*iw*s,y=py-v.fy*ih*s-(o.lift||0);x=clamp(x,W-iw*s,0);y=clamp(y,Hs-ih*s,0);
  return{x,y,s,iw,ih,Hs};
}
function coverDraw(g,key,z,W,H,alpha,o={}){
  const im=BGI[key];if(!im||!im.complete||!im.naturalWidth)return false;
  const m=coverXf(key,z,W,H,o);if(!m)return false;
  g.save();if(m.Hs<H){g.beginPath();g.rect(0,0,W,m.Hs);g.clip()}
  g.globalAlpha=alpha;g.drawImage(im,m.x,m.y,m.iw*m.s,m.ih*m.s);g.globalAlpha=1;g.restore();
  return m;
}
/* 전투 배경의 바닥선 — 적의 발이 놓이는 높이 */
function sceneGround(){
  const{W,H}=L[S.orient],v=VKEY[VIEW.key];if(!v||!v.gy)return null;
  const m=coverXf(VIEW.key,VIEW.to,W,H,VIEW.opt||{});if(!m)return null;
  return Math.round(m.y+v.gy*m.ih*m.s);
}
function drawView(g,t){
  const{W,H}=L[S.orient];g.fillStyle='#08090a';g.fillRect(0,0,W,H);
  if(VIEW.intro)return drawIntro(g,t,W,H);
  if(VIEW.dur){const k=clamp((t-VIEW.t0)/VIEW.dur,0,1);VIEW.z=VIEW.from+(VIEW.to-VIEW.from)*ease(k);if(k>=1)VIEW.dur=0}
  let z=VIEW.z;if(VIEW.loop&&!REDUCED)z*=1+.012*Math.sin(t/4200);
  const fa=VIEW.fdur?clamp((t-VIEW.f0)/VIEW.fdur,0,1):1;
  const op=VIEW.opt||{};
  if(VIEW.prev&&fa<1)coverDraw(g,VIEW.prev,VIEW.pz,W,H,1,VIEW.popt||{});
  const m=coverDraw(g,VIEW.key,z,W,H,fa,op);if(fa>=1){VIEW.prev=null;VIEW.popt=op}
  viewFx(g,t,VIEW.key,m,W,H,VIEW.loop);
  if(op.Hs&&op.Hs<H){/* 세로 모드: 그림 아래는 어둡게 이어 붙임 */const gg=g.createLinearGradient(0,op.Hs-140,0,op.Hs+40);gg.addColorStop(0,'rgba(9,10,12,0)');gg.addColorStop(1,'rgba(9,10,12,1)');g.fillStyle=gg;g.fillRect(0,op.Hs-140,W,180);g.fillStyle='#090a0c';g.fillRect(0,op.Hs+40,W,H)}
}
/* 반복 애니메이션: 세계수 불빛이 일렁이고, 안개가 흐르고, 불티가 오르고, 재가 내림 */
function viewFx(g,t,key,m,W,H,loop){
  const v=VKEY[key];if(!m)return;
  const at=(fx,fy)=>[m.x+fx*m.iw*m.s,m.y+fy*m.ih*m.s];
  if(v.glow&&!REDUCED){const[gx,gy]=at(...v.glow),f=.55+.25*Math.sin(t/700)+.12*Math.sin(t/233+1.7);
    g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(gx,gy,0,gx,gy,W*.32);rg.addColorStop(0,`rgba(230,110,40,${.16*f})`);rg.addColorStop(1,'rgba(230,110,40,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
    if(loop)emberFx(g,t,gx,gy,W,H)}
  if(v.flame&&!REDUCED){const[gx,gy]=at(...v.flame),f=.6+.3*Math.sin(t/380)+.1*Math.sin(t/97);
    g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(gx,gy,0,gx,gy,W*.18);rg.addColorStop(0,`rgba(255,255,255,${.22*f})`);rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  if(v.fire&&!REDUCED){const[gx,gy]=at(...v.fire),f=.6+.3*Math.sin(t/160)+.15*Math.sin(t/61);
    g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(gx,gy,0,gx,gy,W*.22);rg.addColorStop(0,`rgba(255,150,60,${.2*f})`);rg.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';emberFx(g,t,gx,gy-H*.04,W,H,.5)}
  if(loop&&!REDUCED){/* 흐르는 안개 */
    for(let i=0;i<2;i++){const ox=((t*(.012+i*.007))%(W*2))-W*.5,yy=H*(.5+i*.08);const fg=g.createRadialGradient(ox,yy,0,ox,yy,W*.5);fg.addColorStop(0,'rgba(170,165,158,.09)');fg.addColorStop(1,'rgba(170,165,158,0)');g.fillStyle=fg;g.fillRect(0,0,W,H)}}
  if(v.dim){g.fillStyle=`rgba(6,7,9,${v.dim})`;g.fillRect(0,0,W,H)}
  if(v.ash){g.globalAlpha=v.ash;drawAsh(g,t);g.globalAlpha=1}
  const vb=m.Hs||H,vg=g.createLinearGradient(0,vb*.62,0,vb);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,vb*.62,W,vb*.38);
}
const EMB=[...Array(40)].map(()=>({u:rnd(),p:rnd(),v:.5+rnd(),s:1+rnd()*2.2,ph:rnd()*6}));
function emberFx(g,t,cx,cy,W,H,k=1){
  for(const e of EMB){const life=((t/1000*e.v*.18)+e.p)%1,x=cx+(e.u-.5)*W*.42*k+Math.sin(t/600+e.ph)*14,y=cy+H*.22*k-life*H*.5*k;
    const a=Math.sin(life*Math.PI)*.75;g.fillStyle=`rgba(255,${150+((e.ph*40)|0)%70},70,${a})`;g.fillRect(x,y,e.s,e.s)}
}
/* 인트로: 마을 길 4장을 차례로 다가가며 보여 주고, 마지막 장이 타이틀 반복 화면이 됨 */
const INTRO_SEQ=['road1','road2','road4','road3'],INTRO_SEG=3200,INTRO_FADE=1100;
function drawIntro(g,t,W,H){
  const I=VIEW.intro,el=t-I.t0,n=INTRO_SEQ.length,total=n*INTRO_SEG;
  if(el>=total){endIntro();return drawView(g,t)}
  const i=Math.floor(el/INTRO_SEG),k=(el-i*INTRO_SEG)/INTRO_SEG;
  const zOf=(j,kk)=>j===n-1?1+.05*kk:1+.14*kk;
  if(i>0&&el-i*INTRO_SEG<INTRO_FADE)coverDraw(g,INTRO_SEQ[i-1],zOf(i-1,1+(el-i*INTRO_SEG)/INTRO_SEG),W,H,1);
  const fa=i===0?clamp(el/1400,0,1):clamp((el-i*INTRO_SEG)/INTRO_FADE,0,1);
  const m=coverDraw(g,INTRO_SEQ[i],zOf(i,k),W,H,fa);
  if(m)viewFx(g,t,INTRO_SEQ[i],m,W,H,false);
  if(i===0&&el<1400){g.fillStyle=`rgba(8,9,10,${1-el/1400})`;g.fillRect(0,0,W,H)}
}
function endIntro(){const I=VIEW.intro;if(!I)return;VIEW.intro=null;VIEW.key='road3';VIEW.prev=null;VIEW.z=1.05;VIEW.dur=0;VIEW.fdur=0;VIEW.loop=true;S.bg='view';I.done()}
/* 등반 중 배경 — 1~19막 동안 점점 다가감 */
const climbZ=(lo,hi)=>{const f=S.run?clamp((S.run.floor||0)/29,0,1):0;return lo+(hi-lo)*f};
function viewFor(kind){
  if(kind==='title'){setBG('black');return}
  setBG(S.run?'scene':'midgard');return;
  if(kind==='combat'){const E=S.C&&S.C.E,port=S.orient==='port',o=port?{region:L.port.H-740}:{lift:999};/* 가로: 그림 아랫단을 화면 아랫단에 맞춰 바닥선을 패 위로 올림 */
    if(E&&E.boss)return setView('inside',port?1.06:1.26,{from:port?1.14:1.34,dur:1600,...o});return setView('front',port?climbZ(1.02,1.24):climbZ(1.25,1.42),o)}
  if(kind==='rest')return setView('rest',1.04,{from:1,dur:2400});
  if(kind==='shop')return setView('shop',1.03,{from:1,dur:2400});
}

function loop(t){drawBG(t);if(!REDUCED)requestAnimationFrame(loop)}

/* 등반 주인공 특성 (웹게임 문서: 등반 주인공 · 특성) — c = 재능 */
/* 문서에 없는 특성(전격·소각 부여, 공격 약화, 피해 감소, 낙인, 가중치 감소, 방어도 감소, 패널티 드로우)은 숨김 */
const PTRAIT={
  atkUp:{n:'폭력',t:'공격 주사위 피해량 +20%',c:3},
  smite:{n:'파괴력',t:'최종 피해량 +25%',c:4},
  accUp:{n:'명중',t:'명중률 +10%p',c:2},
  evaUp:{n:'왜 못 맞추겠어?',t:'회피 +10%p',c:3},
  defUp:{n:'방패기사',t:'방어도 획득량 +25%',c:2},
  pierceDef:{n:'심장 노리기',t:'상대 방어레벨에 의한 피해 감소 무시',c:4},
  leech:{n:'광전사',t:'체력 50% 이하일 때 최종 피해량 +10%, 추가 피해 중 체력에 들어간 만큼 회복',c:2},
  vulnOn:{n:'취약 부여 효과',t:'공격 적중 시 대상에게 취약 1 부여',c:2},
  burnOn:{n:'소각 부여',t:'공격 적중 시 대상에게 소각 5 부여',c:3,hide:1},
  killHeal:{n:'섭취',t:'적 처치 시 체력 5% 회복',c:1},
  fresh:{n:'새로운 카드는 언제나 환영이야',t:'직전 카드와 다른 카드를 낼 때마다 공격 위력 +2, 최대 10중첩, 같은 카드를 내면 0',c:2},
  same:{n:'똑같은 카드는 언제나 환영이야',t:'직전 카드와 같은 카드를 낼 때마다 공격 위력 +2, 최대 10중첩, 다른 카드를 내면 0',c:3},
  noHurt:{n:'아픈건 싫어서',t:'체력이 줄지 않은 턴마다 공격 위력 +2, 최대 10중첩, 체력이 줄면 0',c:1},
  offbeat:{n:'엇박타기',t:'턴의 첫 카드는 적 남은 거리를 줄이지 않음',c:2},
  dbl:{n:'묻고 더블로',t:'적 남은 거리가 1일 때 낸 방어 카드의 방어도 2배',c:2},
  bash:{n:'실드로 패기',t:'턴 시작 시 남은 방어도의 50%만큼 이번 턴 첫 공격 카드의 공격 위력 증가',c:2},
  dodgeE:{n:'피했죠?',t:'회피 성공 시 다음 턴 불씨 +1, 최대 +1',c:3},
  light:{n:'라이트급',t:'덱이 10장 이하면 턴 시작 드로우 +1',c:2},
  heavy:{n:'헤비급',t:'카드 보관함 10장당 최대 체력 +5%, 최대 +25%',c:1},
  empty:{n:'아무것도',t:'턴 종료 시 패가 0장이면 다음 턴 불씨 +1',c:1},
  focus:{n:'선택과 집중',t:'카드를 버릴 때마다 이번 턴 공격 위력 +5',c:1},
  /* V2.39.86.27 새 특성 */
  proud:{n:'당당',t:'기본 불씨 +1',c:4},
  keepUp:{n:'따라올수있겠나',t:'기본 드로우 +1',c:3},
  stopHere:{n:'여기까지만',t:'불씨를 1 이상 남기고 턴을 종료하면 다음 턴 첫 공격 카드의 공격 위력 +20, 남긴 불씨가 많아도 동일',c:1},
  climax:{n:'점층법',t:'직전에 사용한 카드보다 불씨가 높은 카드를 사용하면 그 카드의 공격 위력 +15',c:2},
  gapSpot:{n:'빈틈 포착',t:'적의 공격을 회피하면 다음 공격 카드의 명중률 +15%p, 발동하면 소모, 중첩되지 않음',c:2},
  impro:{n:'임기응변',t:'한 턴에 공격 카드와 방어 카드를 모두 사용하면 드로우 1, 턴당 1회',c:2},
  myTurn:{n:'아직 내 차례야',t:'적 남은 거리를 1에서 0으로 만든 공격이 적중하면 불씨 1 회복, 턴당 1회',c:3},
  learned:{n:'몸으로 배웠다',t:'적의 공격으로 체력이 줄면 다음에 사용하는 방어 카드의 방어도 획득량 +50%, 중첩되지 않음',c:1},
  stillGood:{n:'아직 쓸 만해',t:'전투당 처음으로 체력이 25% 이하가 되면 즉시 불씨 +1, 드로우 1',c:1},
  atkDown:{n:'공격 약화',t:'공격 주사위 피해량 -20%',c:-3,hide:1},
  dmgDown:{n:'피해 감소',t:'최종 피해량 -20%',c:-3,hide:1},
  accDown:{n:'못 맞추겠어.',t:'명중률 -10%p',c:-2},
  evaDown:{n:'이게 왜맞아',t:'회피 -10%p',c:-3},
  defDown:{n:'병약',t:'방어도 획득량 -25%',c:-1},
  brand:{n:'낙인',t:'카드를 사용할 때마다 체력 3 감소',c:-3,hide:1},
  blockDebt:{n:'방어도 감소',t:'전투 시작 시 방어도 -5',c:-2,hide:1},
  hpDown:{n:'낙상 사고',t:'최대 체력 -10%',c:-2},
  healDown:{n:'혈우병',t:'회복 효과 -25%',c:-1},
  penDraw:{n:'패널티 드로우',t:'턴 종료 시 패에서 카드 1장 추가로 버림',c:-3,hide:1},
  dull:{n:'허당',t:'기본 불씨 -1',c:-4},
  lagBehind:{n:'못따라가겠다',t:'기본 드로우 -1',c:-3},
  greed:{n:'과욕',t:'자신의 턴에 네 번째로 사용하는 카드부터 사용할 때마다 최대 체력의 2% 소모',c:-2},
  unready:{n:'준비 부족',t:'전투 첫 턴의 드로우 -2',c:-1},
  hurry:{n:'빨리빨리',t:'자신의 턴에 처음 사용하는 공격 카드의 명중률 -15%p',c:-1},
  picky:{n:'편식',t:'한 턴에 서로 다른 카드를 네 종류 이상 사용하면 다음 턴 드로우 -1, 턴당 1회',c:-2},
  glass:{n:'유리 방패',t:'방어도가 남은 상태로 적에게 공격받으면 그 공격 처리 후 남은 방어도가 절반으로 감소',c:-2},
  emptyFear:{n:'빈손 공포증',t:'턴 종료 시 손에 카드가 없으면 다음 턴 드로우 -1',c:-1},
  pacifist:{n:'평화주의자',t:'최종 피해량 -50%',c:-10},
};
/* V2.37.78.22: 특성끼리 함께 고르는 제한 없음 */
const PT_CONFLICT=[];
/* 1레벨 기준: 체력 50~100, 공격·방어레벨 25~50, 명중 80, 회피 70, 재능 10~20 */
/* 난이도 (세계수 등반만) — 기본 재능: 쉬움 10~20, 보통 5~10, 어려움 0, 매우 어려움 0. 어려움부터 특성이 무작위로 고정됨(고를 수 없음) */
const CDIFF={veasy:{n:'매우 쉬움',tal:[30,30],em:.75,gm:1.15},easy:{n:'쉬움',tal:[10,20],em:1,gm:1},normal:{n:'보통',tal:[5,10],em:1.1,gm:.85},hard:{n:'어려움',tal:[0,0],em:1.15,gm:.7},vhard:{n:'매우 어려움',tal:[0,0],em:1.3,gm:.55}};
/* 특성은 난이도와 따로 고름 — 직접 정하는 운명(재능을 소모해 직접 고름) · 운명 개척(완전 무작위, 아예 없을 수도 있음) */
const FATE_KEY='midgard-n1-fate';
function lastFate(){try{return localStorage.getItem(FATE_KEY)==='random'?'random':'pick'}catch(e){return'pick'}}
const DIFF_KEY='midgard-n1-diff';
function lastDiff(){try{const v=localStorage.getItem(DIFF_KEY);return CDIFF[v]?v:'easy'}catch(e){return'easy'}}
function forcedTraits(h){
  /* 운에 맡김: 특성 2~4개를 무작위로 붙이고, 재능이 0 아래면 부정적인 특성을 더 붙여 맞춤 */
  const keys=Object.keys(PTRAIT).filter(k=>!PTRAIT[k].hide),ok=k=>!h.traits.includes(k)&&!PT_CONFLICT.some(p=>p.includes(k)&&p.some(q=>q!==k&&h.traits.includes(q)));
  /* 문서: 특성이 존재하지 않을 수 있고, 부정적인 특성만 지닐 수도, 반대일 수도 있음 — 재능이 모자라도 시작 */
  h.traits=[];const roll=rnd(),kind=roll<.2?'none':roll<.45?'neg':roll<.65?'pos':'mix';if(kind==='none')return;
  const pool=keys.filter(x=>kind==='neg'?PTRAIT[x].c<0:kind==='pos'?PTRAIT[x].c>0:true),n=ri(1,4);let g=0;
  while(h.traits.length<n&&g++<200){const k=pick(pool);if(ok(k))h.traits.push(k)}
}
/* 시작 덱 고르기 — 일반 카드를 지정해 10장, 덱을 여러 개 저장해 둠 */
const DECK_SIZE=10,DECK_MIN=5,DECKS_MAX=10,DECKS_KEY='midgard-n1-decks-v1',DECK_PICK_KEY='midgard-n1-deck-pick';
const DECK_POOL=['slash','guard','breath',...POOL.common];
const DEFAULT_DECK={id:'base',name:'기본 덱',cards:START_DECK.map(x=>x.slice()),fixed:true};
function loadDecks(){try{const a=JSON.parse(localStorage.getItem(DECKS_KEY)||'[]');return Array.isArray(a)?a.map(d=>{if(d&&Array.isArray(d.cards))d.cards=d.cards.filter(x=>x&&CARDS[x[0]]);return d}).filter(d=>d&&d.cards&&deckCount(d.cards)>=DECK_MIN&&deckCount(d.cards)<=DECK_SIZE).slice(0,DECKS_MAX):[]}catch(e){return[]}}
function saveDecks(a){try{localStorage.setItem(DECKS_KEY,JSON.stringify(a))}catch(e){toast('저장 실패','이 브라우저에서는 덱을 저장할 수 없습니다')}}
const deckCount=cards=>cards.reduce((t,[,n])=>t+n,0);
const allDecks=()=>[DEFAULT_DECK,...loadDecks()];
function pickedDeck(){let id='base';try{id=localStorage.getItem(DECK_PICK_KEY)||'base'}catch(e){}return allDecks().find(d=>d.id===id)||DEFAULT_DECK}
function setPickedDeck(id){try{localStorage.setItem(DECK_PICK_KEY,id)}catch(e){}}
function openDeckEditor(deck,onDone){
  const ed={id:deck&&!deck.fixed?deck.id:'d'+Date.now().toString(36),name:deck&&!deck.fixed?deck.name:`내 덱 ${loadDecks().length+1}`,cnt:{}};
  (deck?deck.cards:[]).forEach(([id,n])=>{if(DECK_POOL.includes(id))ed.cnt[id]=n});
  const m=$('#modal');
  const draw=()=>{const tot=Object.values(ed.cnt).reduce((a,b)=>a+b,0);
    m.hidden=false;m.innerHTML=`<div class="panel deckpanel" style="width:min(1100px,100%)"><div class="maphead"><div><div class="psub">시작 덱 만들기 · 일반 카드 최대 ${DECK_SIZE}장</div><div class="ptitle">덱 고르기</div></div><button class="btn-ghost" id="dkClose">닫기</button></div>
      <label class="dkname"><span>덱 이름</span><input id="dkName" maxlength="16" value="${ed.name.replace(/"/g,'&quot;')}"></label>
      <div class="dkgrid">${DECK_POOL.map(id=>{const n=ed.cnt[id]||0;return`<div class="dkrow${n?' on':''}"><button class="dkcard" data-see="${id}"><b>${CARDS[id].name}</b><span>${CARDS[id].cost??''}불씨 · ${CARDS[id].text.split('\n')[0]}</span></button>
        <div class="dkn"><button class="plate-btn" data-dec="${id}" ${n?'':'disabled'} aria-label="${CARDS[id].name} 한 장 빼기">−</button><b>${n}</b><button class="plate-btn" data-inc="${id}" ${tot>=DECK_SIZE?'disabled':''} aria-label="${CARDS[id].name} 한 장 넣기">+</button></div></div>`}).join('')}</div>
      <div class="ap-bottom"><div class="psub">${tot} / ${DECK_SIZE}장${tot<DECK_MIN?` — 최소 ${DECK_MIN}장`:''}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">${deck&&!deck.fixed?'<button class="btn-ghost" id="dkDel">이 덱 지우기</button>':''}<button class="btn-main" id="dkSave" ${tot>=DECK_MIN&&tot<=DECK_SIZE?'':'disabled'}>저장하고 고르기</button></div></div></div>`;
    const nm=$('#dkName');nm.oninput=()=>{ed.name=nm.value};
    m.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>{ed.cnt[b.dataset.inc]=(ed.cnt[b.dataset.inc]||0)+1;draw()});
    m.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{const k=b.dataset.dec;ed.cnt[k]=Math.max(0,(ed.cnt[k]||0)-1);if(!ed.cnt[k])delete ed.cnt[k];draw()});
    m.querySelectorAll('[data-see]').forEach(b=>b.onclick=()=>{const keep=m.innerHTML;openCard(b.dataset.see);$('#mClose').onclick=draw});
    $('#dkClose').onclick=()=>{closeModal();onDone&&onDone()};
    if($('#dkDel'))$('#dkDel').onclick=()=>{const b=$('#dkDel');if(!b.dataset.arm){b.dataset.arm=1;b.textContent='한 번 더 누르면 지웁니다';return}saveDecks(loadDecks().filter(d=>d.id!==ed.id));setPickedDeck('base');closeModal();onDone&&onDone()};
    $('#dkSave').onclick=()=>{const cards=DECK_POOL.filter(id=>ed.cnt[id]).map(id=>[id,ed.cnt[id]]);const dc=deckCount(cards);if(dc<DECK_MIN||dc>DECK_SIZE)return;
      const name=(ed.name||'').trim()||'이름 없는 덱',list=loadDecks(),i=list.findIndex(d=>d.id===ed.id),rec={id:ed.id,name,cards};
      if(i>=0)list[i]=rec;else{if(list.length>=DECKS_MAX){toast('덱 목록이 가득 찼다',`덱은 최대 ${DECKS_MAX}개까지 저장할 수 있습니다`);return}list.push(rec)}saveDecks(list);setPickedDeck(ed.id);closeModal();onDone&&onDone()};
  };
  draw();
}
function rollHero(diff){diff=CDIFF[diff]?diff:'easy';const D=CDIFF[diff];
  const h={diff,fate:lastFate(),base1:ri(50,100),atk:ri(25,50),def:ri(25,50),acc:80,eva:70,talent:ri(D.tal[0],D.tal[1]),traits:[]};
  if(h.fate==='random')forcedTraits(h);return h}
const heroTalentLeft=h=>h.talent-h.traits.reduce((s,k)=>s+PTRAIT[k].c,0);
const hpMulOf=tr=>tr.includes('hpDown')?.9:1;

