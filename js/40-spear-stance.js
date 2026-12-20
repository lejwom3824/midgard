"use strict";
/* ================= 창 자세 카드 연출 =================
   소유자가 고른 예시안 「창 자세 카드 연출 예시안」을 옮김. 밀어내기 · 선제격 · 일점집중 · 휘감기.
   좌표는 hx()의 시안 무대(1600×900, 적 발 790)를 그대로 씀. 창 = 세로로 세운 얇은 카드(wcPose).
   타격음 · 피해 숫자 · 명중률/회피 글은 게임이 내므로 여기서는 그림만. 반전 프레임(spImpact)은 번쩍임 설정을 따름 */
const SPS_HALF=140;
const spsDir=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return{ux:dx/L,uy:dy/L,L,rz:Math.atan2(dx,-dy)*180/Math.PI}};
const spsCtr=(tip,ux,uy,d=0)=>[tip[0]-ux*(SPS_HALF+d),tip[1]-uy*(SPS_HALF+d)];
const spsPose=(p,rz,s=1.9,o=1,thin=WC_THIN)=>wcPose(p[0],p[1],rz,s,o,thin);
/* 시안 좌표 → 무대 좌표 */
const spsStage=(X,p)=>[X.o.ex+(p[0]-800)*X.k,X.o.efeet+(p[1]-790)*X.k];
function spsRing(X,x,y,R,w,du=320,col='#fff3dc'){const c=X.el('circle',{cx:x,cy:y,r:4,fill:'none',stroke:col,'stroke-width':w});X.an(c,[{r:4,opacity:1},{r:R,opacity:0}],{duration:du,easing:'cubic-bezier(.1,.8,.3,1)'})}
function spsShards(X,x,y,n,sp,ang,spread){for(let i=0;i<n;i++){const a=ang+(rnd()-.5)*spread,d=sp*(.45+rnd()*.9),s=5+rnd()*10,p=X.el('path',{d:`M0 ${-s} L${s*.55} ${s*.35} L${-s*.6} ${s*.5}Z`,fill:rnd()<.25?'#d8c3a0':'#fff6e6'});
  X.an(p,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+30}px) rotate(${(rnd()-.5)*540}deg) scale(.4)`,opacity:0}],{duration:420+rnd()*280,easing:'cubic-bezier(.15,.8,.4,1)'})}}
function spsDot(X,x,y,ms=1000,glow){const d=X.el('circle',{cx:x,cy:y,r:8,fill:'#e2392a'});if(glow)d.setAttribute('filter','url(#ugl)');X.an(d,[{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:ms});return d}
/* 떨린 뒤 뽑아서 사라짐 */
function spsPull(X,h,stop,ux,uy,rz,s=1.9,thin=WC_THIN,back=260){const v=[];for(let i=0;i<5;i++)v.push(spsPose([stop[0]+ux*(i%2?4:-4),stop[1]+uy*(i%2?4:-4)],rz,s,1,thin));v.push(spsPose(stop,rz,s,1,thin));X.an(h,v,{duration:110});
  setTimeout(()=>X.an(h,[spsPose(stop,rz,s,1,thin),spsPose([stop[0]-ux*back,stop[1]-uy*back],rz,s,0,thin)],{duration:200,easing:'cubic-bezier(.4,0,.6,1)'}),130)}

/* ---------- 밀어내기 — 창을 가로로 눕혀 자루로 밀어 넣고, 적과 함께 뒤로 밀어 젖힘 ---------- */
async function spsPush(hit){const res=spRes('sp_push');if(REDUCED)return res;const X=hx('sp_push'),first=res.n===0&&!SET.auto,h=X.ham(true),Y0=960,Y1=585,thin=.075;
  if(first){X.an(h,[spsPose([800,1110],90,3,0,thin),spsPose([800,Y0],90,3,1,thin)],{duration:110,easing:'cubic-bezier(.3,.7,.3,1)'});await wait(110)}
  X.an(h,[spsPose([800,Y0],90,3,1,thin),spsPose([800,Y0+40],90,3.2,1,thin)],{duration:80,easing:'ease-out'});await wait(80);
  sfx('swing',1,'sp_push');
  X.an(h,[spsPose([800,Y0+40],90,3.2,1,thin),spsPose([800,Y1],90,1.9,1,thin)],{duration:110,easing:'cubic-bezier(.7,0,1,.6)'});
  for(let i=0;i<4;i++){X.trail(`M${560+i*10} ${Y0+30-i*4} L${640+i*30} ${Y1+8+i*6}`,1.2,110,'#fffaf0',false);X.trail(`M${1040-i*10} ${Y0+30-i*4} L${960-i*30} ${Y1+8+i*6}`,1.2,110,'#fffaf0',false)}
  await wait(110);
  if(!hit){dodgeAnim();X.an(h,[spsPose([800,Y1],90,1.9,1,thin),spsPose([800,Y1-80],90,1.4,0,thin)],{duration:220});X.done(800);return res}
  /* 자루가 닿은 자리: 가로 충격선 + 붉은 가로 자국 */
  const sl=X.el('line',{x1:690,y1:Y1,x2:910,y2:Y1,stroke:'#e2392a','stroke-width':4,'stroke-linecap':'round'});
  for(const[w,o]of[[14,.5],[4,1]]){const l=X.el('line',{x1:280,y1:Y1,x2:1320,y2:Y1,stroke:'#fff6e4','stroke-width':w,'stroke-linecap':'round',opacity:o});if(w>5)l.setAttribute('filter','url(#ugl)');
    l.style.transformBox='fill-box';l.style.transformOrigin='center';X.an(l,[{transform:'scaleX(0)',opacity:o},{transform:'scaleX(1)',opacity:o*.7,offset:.4},{transform:'scaleX(1)',opacity:0}],{duration:420,easing:'cubic-bezier(.1,.8,.3,1)'})}
  spsShards(X,800,Y1,16,240,-Math.PI/2,2.4);const sp=spsStage(X,[800,Y1]);spPunch(sp[0],sp[1],1.04,240);shake(.7);
  await wait(70);
  /* 함께 밀려남 — 바닥이 앞으로 흘러와 거리가 벌어짐 */
  const PD=320;
  X.an(h,[spsPose([800,Y1],90,1.9,1,thin),spsPose([800,Y1-40],90,1.55,1,thin)],{duration:PD,easing:'cubic-bezier(.2,.7,.3,1)'});
  X.an(sl,[{transform:'translate(0,0)',opacity:1},{transform:'translate(0,-40px)',opacity:1,offset:.6},{transform:'translate(0,-40px)',opacity:0}],{duration:PD+300});
  X.react([{transform:'none'},{transform:'translate(0px,-48px) scale(.82)',offset:.25},{transform:'translate(0px,-48px) scale(.82)',offset:.7},{transform:'none'}],PD*4);
  for(let i=0;i<5;i++){const y=690+i*48,l=X.el('line',{x1:300-i*90,y1:y,x2:1300+i*90,y2:y,stroke:'#cfc4b2','stroke-width':1.5,opacity:0},X.ground);
    X.an(l,[{transform:'translate(0,0)',opacity:0},{opacity:.35,offset:.2},{transform:`translate(0,${70+i*30}px)`,opacity:0}],{duration:PD+160,delay:i*25})}
  X.dust(800,790,220,700);
  await wait(PD+60);
  X.an(h,[spsPose([800,Y1-40],90,1.55,1,thin),spsPose([800,Y1+260],100,2.4,0,thin)],{duration:260,easing:'cubic-bezier(.5,0,.8,.4)'});
  X.done(1600);return res}

/* ---------- 선제격 — 적이 내려는 공격의 선을 거슬러 올라가 먼저 꽂음. 이번 턴 첫 카드면 붉은 줄과 긴 멈춤 ---------- */
async function spsFirst(hit){const res=spRes('sp_first');if(REDUCED)return res;const C=S.C,X=hx('sp_first'),crit=hit&&!!C.firstNow;
  const E=[808,500],Pp=[930,1040],{ux,uy,L}=spsDir(E,Pp),cut=.46;
  const dm=X.dim(.4,200);
  X.react([{transform:'none'},{transform:'translate(0px,-6px) rotate(-4deg) scale(1.02)'}],280);
  /* 적의 공격 선이 내 쪽으로 뻗어 옴 */
  const ln=X.el('line',{x1:E[0],y1:E[1],x2:E[0]+ux*L*cut,y2:E[1]+uy*L*cut,stroke:'#a9a094','stroke-width':3,'stroke-dasharray':'14 10','stroke-linecap':'round'}),LL=L*cut;
  ln.setAttribute('x2',E[0]);ln.setAttribute('y2',E[1]);
  {const t0=performance.now();await new Promise(r=>{(function g(){const q=Math.min(1,(performance.now()-t0)/300);ln.setAttribute('x2',E[0]+ux*LL*q);ln.setAttribute('y2',E[1]+uy*LL*q);if(q<1)requestAnimationFrame(g);else r()})()})}
  /* 그 선을 거슬러 창이 올라감 — 선은 조각나 흩어짐 */
  const tip=hit?E:[E[0]+90,E[1]-40],D=spsDir(Pp,tip),h=X.ham(true),stop=spsCtr(tip,D.ux,D.uy,hit?-20:-200),st=spsCtr(Pp,D.ux,D.uy,-SPS_HALF*2);
  sfx('swing',1,'sp_first');X.an(h,[spsPose(st,D.rz,1.6),spsPose(stop,D.rz,1.6)],{duration:70,easing:'cubic-bezier(.8,0,1,.4)'});
  X.trail(`M${Pp[0]} ${Pp[1]} L${tip[0]} ${tip[1]}`,crit?7:5,70);
  setTimeout(()=>{ln.remove();for(let i=0;i<9;i++){const t0=i/9,t1=(i+.6)/9,s=X.el('line',{x1:E[0]+ux*LL*t0,y1:E[1]+uy*LL*t0,x2:E[0]+ux*LL*t1,y2:E[1]+uy*LL*t1,stroke:'#a9a094','stroke-width':3,'stroke-linecap':'round'}),side=(i%2?1:-1)*(30+rnd()*50);
    s.style.transformBox='fill-box';s.style.transformOrigin='center';X.an(s,[{transform:'none',opacity:1},{transform:`translate(${-uy*side}px,${ux*side}px) rotate(${(rnd()-.5)*90}deg)`,opacity:0}],{duration:420,easing:'cubic-bezier(.1,.8,.3,1)'})}},70*(1-cut));
  await wait(70);
  if(!hit){dm.off(140);dodgeAnim();X.an(h,[spsPose(stop,D.rz,1.6),spsPose([stop[0]+D.ux*80,stop[1]+D.uy*80],D.rz,1.6,0)],{duration:200,delay:80});X.done(1000);return res}
  /* 꽂힘 — 숙이던 몸이 되밀림 */
  X.react([{transform:'translate(0px,-6px) rotate(-4deg) scale(1.02)'},{transform:'translate(16px,-16px) rotate(4deg) scale(.96)',offset:.2},{transform:'none'}],560);
  spsRing(X,E[0],E[1],90,5,300);spsShards(X,E[0],E[1],crit?20:10,280,Math.atan2(D.uy,D.ux),.6);const sp=spsStage(X,E);
  if(crit){spImpact(80);X.trail(`M${Pp[0]+12} ${Pp[1]+2} L${E[0]+3} ${E[1]+1}`,2.2,90,'#e2392a','#c2271c');spsDot(X,E[0],E[1],1000,true);
    await wait(170);spPunch(sp[0],sp[1],1.07,320);uFlash(.22,110);shake(1.1);X.sparks(E[0],E[1],14,170)}
  else{await wait(50);spPunch(sp[0],sp[1],1.03,220);shake(.5);X.sparks(E[0],E[1],6,110)}
  dm.off(160);
  setTimeout(()=>{sfx('quiver',crit?1:.6);spsPull(X,h,stop,D.ux,D.uy,D.rz,1.6)},200);
  X.done(1800);return res}

/* ---------- 일점집중 — 창을 깊이 당긴 채 시야가 한 점으로 좁혀지며 다가가고, 놓는 순간 길게 꿰뚫음. 멀수록 더 깊이 · 오래 ---------- */
async function spsFocus(hit){const res=spRes('sp_focus');if(REDUCED)return res;const C=S.C,X=hx('sp_focus'),d=distOf(C.E),P=[800,492],first=res.n===0&&!SET.auto;
  const h=X.ham(true),back=[800,1040],thin=.12;
  if(first){X.an(h,[spsPose([800,1150],0,2.2,0,thin),spsPose(back,0,2.3,1,thin)],{duration:110,easing:'cubic-bezier(.3,.7,.3,1)'});await wait(110)}
  X.an(h,[spsPose(back,0,2.3,1,thin),spsPose([back[0],back[1]+70],0,2.5,1,thin)],{duration:260,easing:'ease-out'});
  /* 시야가 좁혀지며 그 점으로 다가감 */
  const Z=1.35+.75*d,TT=SET.auto?260:420+420*d,sp=spsStage(X,P),o=X.o,zs=[];
  for(const e of[$('#scene'),$('#fx')]){if(!e)continue;e.style.transformOrigin=`${sp[0]}px ${sp[1]}px`;zs.push(e.animate([{scale:'1'},{scale:String(Z)}],{duration:TT,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'}))}
  const lay=uLayer('spscope','position:absolute;inset:0;z-index:7;pointer-events:none');lay.innerHTML='';
  const sv=document.createElementNS(UNS,'svg');sv.setAttribute('viewBox',`0 0 ${o.W} ${o.H}`);sv.style.cssText='position:absolute;inset:0;width:100%;height:100%';lay.appendChild(sv);
  const mk=(t,a)=>{const e=document.createElementNS(UNS,t);for(const k in a)e.setAttribute(k,a[k]);sv.appendChild(e);return e};
  const R0=Math.hypot(o.W,o.H),R1=(230-60*d)*X.k,mask=mk('path',{fill:'#000','fill-rule':'evenodd',opacity:.88}),hr=X.k*200,hg=X.k*26,hair=[];
  for(const[a,b,c,e]of[[-hr,0,-hg,0],[hg,0,hr,0],[0,-hr,0,-hg],[0,hg,0,hr]])hair.push(mk('line',{x1:sp[0]+a,y1:sp[1]+b,x2:sp[0]+c,y2:sp[1]+e,stroke:'#fff2da','stroke-width':1.4,opacity:0}));
  hair.forEach(l=>l.animate([{opacity:0},{opacity:.7}],{duration:TT,fill:'forwards'}));
  const t0=performance.now();await new Promise(r=>{(function g(){const q=Math.min(1,(performance.now()-t0)/TT),e=1-Math.pow(1-q,2),R=R0+(R1-R0)*e;
    mask.setAttribute('d',`M-10 -10 H${o.W+10} V${o.H+10} H-10Z M${sp[0]-R} ${sp[1]} a${R} ${R} 0 1 0 ${2*R} 0 a${R} ${R} 0 1 0 ${-2*R} 0Z`);if(q<1)requestAnimationFrame(g);else r()})()});
  try{sfx('aim',.8)}catch(e){}
  await wait(SET.auto?60:160);
  /* 놓음 — 시야가 풀리는 순간 길게 꿰뚫음 */
  const tip=hit?P:[P[0]+60,P[1]-50],D=spsDir([800,1110],tip),stop=spsCtr(tip,D.ux,D.uy,hit?-10:-220);
  zs.forEach(a=>a.cancel());for(const e of[$('#scene'),$('#fx')])if(e)e.animate([{scale:String(Z)},{scale:'1'}],{duration:110,easing:'cubic-bezier(.2,.9,.3,1)'});
  lay.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});setTimeout(()=>{lay.innerHTML='';lay.getAnimations().forEach(a=>a.cancel())},180);
  sfx('swing',1,'sp_focus');X.an(h,[spsPose([back[0],back[1]+70],0,2.5,1,thin),spsPose(stop,D.rz,1.4,1,thin)],{duration:90,easing:'cubic-bezier(.8,0,1,.4)'});
  X.trail(`M800 1110 L${tip[0]+(hit?0:D.ux*220)} ${tip[1]+(hit?0:D.uy*220)}`,3,90);
  await wait(90);
  if(!hit){dodgeAnim();X.an(h,[spsPose(stop,D.rz,1.4,1,thin),spsPose([stop[0],stop[1]-120],D.rz,1.2,0,thin)],{duration:220,delay:80});X.done(900);return res}
  spsDot(X,P[0],P[1],1000);spImpact(70);spsRing(X,P[0],P[1],40,3,240);spsRing(X,P[0],P[1],140,1.5,420);
  spsShards(X,P[0],P[1],16,340,Math.atan2(D.uy,D.ux),.3);
  await wait(60);spPunch(sp[0],sp[1],1.05,260);shake(.6);
  X.react([{transform:'none'},{transform:'translate(0px,-10px) scale(.98)',offset:.25},{transform:'none'}],320);
  setTimeout(()=>{sfx('quiver',.8);spsPull(X,h,stop,D.ux,D.uy,D.rz,1.4,thin,320)},180);
  X.done(1800);return res}

/* ---------- 휘감기 — 내 앞으로 크게 반원을 그린 흐름 그대로 적의 둘레를 감아 들어가 찌름. 내 앞에 회피 고리가 남음 ---------- */
async function spsSwirl(hit){const res=spRes('sp_swirl');if(REDUCED)return res;const X=hx('sp_swirl'),first=res.n===0&&!SET.auto,h=X.ham(true),S1=1.9;
  const PV=[800,1210],R=440,a0=-66,a1=40,cAt=a=>{const r=a*Math.PI/180;return[PV[0]+(R-SPS_HALF)*Math.sin(r),PV[1]-(R-SPS_HALF)*Math.cos(r)]},tAt=a=>{const r=a*Math.PI/180;return[PV[0]+R*Math.sin(r),PV[1]-R*Math.cos(r)]};
  if(first){X.an(h,[spsPose([800,1110],0,S1,0),spsPose(cAt(a0),a0,S1)],{duration:110,easing:'cubic-bezier(.3,.7,.3,1)'});await wait(110)}
  /* 내 앞으로 크게 반원 */
  sfx('swing',1,'sp_swirl');const K=[];for(let i=0;i<=12;i++){const a=a0+(a1-a0)*i/12;K.push(spsPose(cAt(a),a,S1))}X.an(h,K,{duration:230,easing:'cubic-bezier(.4,0,.3,1)'});
  const t0=tAt(a0),t1=tAt(a1);X.trail(`M${t0[0]} ${t0[1]} A${R} ${R} 0 0 1 ${t1[0]} ${t1[1]}`,8,230);
  for(let i=0;i<3;i++){const p=tAt(a0+6),q=tAt(a1-6);X.trail(`M${p[0]} ${p[1]+i*14} A${R-20-i*18} ${R-20-i*18} 0 0 1 ${q[0]} ${q[1]+i*14}`,1.2,260,'#fffaf0',false)}
  await wait(230);
  /* 내 앞에 옅은 고리 — 이번 턴 회피 */
  spsGuard();
  /* 그 흐름 그대로 위로 감아 올라가 나선으로 적을 감아 들어감 */
  const tgt=hit?[800,508]:[1030,448],sp=[];for(let q=0;q<=40;q++){const u=q/40,r=330*(1-u)+(hit?0:40),a=.55+u*Math.PI*2.15;sp.push([tgt[0]+Math.cos(a)*r,tgt[1]+Math.sin(a)*r*.62])}
  const ta=a1*Math.PI/180,T1=[Math.cos(ta),Math.sin(ta)],s0=sp[0],T2=spsDir(sp[0],sp[1]),B1=[t1[0]+T1[0]*160,t1[1]+T1[1]*160],B2=[s0[0]-T2.ux*220,s0[1]-T2.uy*220],pts=[];
  for(let q=0;q<16;q++){const u=q/16,v=1-u;pts.push([v*v*v*t1[0]+3*v*v*u*B1[0]+3*v*u*u*B2[0]+u*u*u*s0[0],v*v*v*t1[1]+3*v*v*u*B1[1]+3*v*u*u*B2[1]+u*u*u*s0[1]])}pts.push(...sp);
  const path='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
  const KS=[];for(let i=1;i<pts.length;i++){const D=spsDir(pts[i-1],pts[i]);KS.push(spsPose(spsCtr(pts[i],D.ux,D.uy),D.rz,S1*.82))}
  const SW=360;X.an(h,KS,{duration:SW,easing:'cubic-bezier(.45,0,.7,1)'});X.trail(path,6,SW);X.trail(path,1.4,SW+40,'#fffaf0',false);
  await wait(SW);
  const last=pts[pts.length-1],D=spsDir(pts[pts.length-2],last);
  if(!hit){dodgeAnim();X.an(h,[KS[KS.length-1],Object.assign({},KS[KS.length-1],{opacity:0})],{duration:200});X.done(900);return res}
  spsRing(X,last[0],last[1],100,5,320);X.sparks(last[0],last[1],10,150);spsShards(X,last[0],last[1],10,220,Math.atan2(D.uy,D.ux),.9);
  const st=spsStage(X,last);spPunch(st[0],st[1],1.035,240);shake(.6);
  X.react([{transform:'none'},{transform:'rotate(-6deg) translate(-10px,0px)',offset:.3},{transform:'none'}],380);
  setTimeout(()=>X.an(h,[KS[KS.length-1],spsPose(cAt(34),34,S1,0)],{duration:300,easing:'cubic-bezier(.4,0,.3,1)'}),160);
  X.done(1700);return res}
/* 휘감기 회피 고리 — 이번 턴 동안 내 앞에 옅게 남음 */
let SPS_GUARD=null;
function spsGuard(){if(REDUCED)return;const C=S.C;if(SPS_GUARD)SPS_GUARD.remove();const X=hx('sp_swirl'),g=X.el('ellipse',{cx:800,cy:900,rx:500,ry:66,fill:'none',stroke:'#e9e0cf','stroke-width':2,opacity:0},X.ground);
  X.an(g,[{opacity:0,rx:420},{opacity:.32,rx:500}],{duration:300});SPS_GUARD=g;g.X=X;g.turn=C&&C.turn;
  (function chk(){if(SPS_GUARD!==g)return;const C2=S.C;if(!C2||C2.over||S.screen!=='combat'||C2.turn!==g.turn){g.animate([{opacity:.32},{opacity:0}],{duration:300,fill:'forwards'});setTimeout(()=>{g.X.done(0);if(SPS_GUARD===g)SPS_GUARD=null},320);return}setTimeout(chk,300)})()}
/* 휘감기 뒤 회피 성공 — 적의 공격이 고리를 따라 비껴가고, 창끝 자리에 붉은 불씨가 남음 */
function spsSwirlEvade(){if(REDUCED||S.screen!=='combat')return;const X=hx('sp_swirl'),st=[770,520],mid=[790,876],out=[1520,850];
  X.trail(`M${st[0]} ${st[1]} L${mid[0]} ${mid[1]}`,7,110);
  setTimeout(()=>{if(SPS_GUARD)SPS_GUARD.animate([{opacity:.32,strokeWidth:2},{opacity:.9,strokeWidth:6},{opacity:.32,strokeWidth:2}],{duration:300});
    X.trail(`M${mid[0]} ${mid[1]} Q 1150 930 ${out[0]} ${out[1]}`,4,220);
    const ex=1090,ey=760,e1=X.el('circle',{cx:ex,cy:ey,r:14,fill:'#c2271c',opacity:.5,filter:'url(#ugl)'}),e2=X.el('circle',{cx:ex,cy:ey,r:6,fill:'#e2392a'});
    X.an(e2,[{r:0,opacity:1},{r:8,opacity:1,offset:.2},{r:6,opacity:1,offset:.8},{r:6,opacity:0}],{duration:1600});X.an(e1,[{opacity:.2},{opacity:.6,offset:.3},{opacity:.4,offset:.8},{opacity:0}],{duration:1600});
    for(let i=0;i<6;i++){const a=rnd()*Math.PI*2,l=X.el('line',{x1:ex,y1:ey,x2:ex+Math.cos(a)*10,y2:ey+Math.sin(a)*10,stroke:'#e2392a','stroke-width':3,'stroke-linecap':'round'});X.an(l,[{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*60}px,${Math.sin(a)*60}px)`,opacity:0}],{duration:400})}},110);
  X.done(1900)}
Object.assign(SPX,{sp_push:spsPush,sp_first:spsFirst,sp_focus:spsFocus,sp_swirl:spsSwirl});
