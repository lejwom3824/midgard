"use strict";
/* ================= 인트로 카드 효과 — 예시안의 연출 그대로 =================
   화면을 가르는 것(배경 · 수르트 · 산)은 UI 아래 캔버스, 빛나는 것(망치 · 번개 · 창 · 칼선 · 불티)은 UI 위 캔버스. 소리는 내지 않음 */
const INTRO_FX=(()=>{
const TAU=Math.PI*2,W=1600,H=900;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const ease=t=>1-Math.pow(1-clamp(t),3),easeIn=t=>Math.pow(clamp(t),3),back=t=>{t=clamp(t)-1;return 1+t*t*(2.7*t+1.7)};
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let cv=null,g=null,cu=null,snap=null,snapF=null,now=0,last=0,raf=0,timers=[],tweens=[],shakeA=0,flashA=0,flashC='#fff',busy=0,o=null,k=1,hit=null;
const S={bolts:[],slashes:[],spears:[],hammerFx:null,mount:null,dim:0,split:null};
const wait=s=>new Promise(r=>timers.push({at:now+s,r}));
const tween=(d,fn)=>new Promise(r=>tweens.push({t0:now,d,fn,r}));
const shake=v=>{shakeA=Math.max(shakeA,v*.35);if(v>24&&window.shake)window.shake(v/28)},flash=(a=1,c='#fff')=>{flashA=a*.3;flashC=c};
const boom=()=>{},shing=()=>{},riser=()=>{},noise=()=>{},tone=()=>{},hurt=()=>{};
/* 맞는 순간 — 여기서 게임의 피해가 들어감 */
const damage=()=>{if(hit){hit();hit=null}};
const glowC={};
function glow(color){if(glowC[color])return glowC[color];const c=mk(128,128),x=c.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'#fff');r.addColorStop(.18,color);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,128,128);return glowC[color]=c}
function dot(x,y,r,color,a=1,ctx=g){ctx.globalAlpha=a;ctx.drawImage(glow(color),x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
let parts=[];
function burst(x,y,n,color,sp=900,size=14,grav=600,life=.8){for(let i=0;i<Math.ceil(n*.25);i++){const a=rnd(TAU),v=rnd(sp,sp*.15);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:grav,t:0,l:rnd(life,life*.4),c:color,s:rnd(size,size*.3)})}}
function ember(x,y,color='#ff7a22',s=8){parts.push({x,y,vx:rnd(60,-60),vy:rnd(-60,-260),g:-40,t:0,l:rnd(1.4,.6),c:color,s:rnd(s,s*.4)})}

function zig(x,x1,y1,x2,y2,amp,n,r){x.beginPath();x.moveTo(x1,y1);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;for(let i=1;i<n;i++){const t=i/n,o=(r()-.5)*amp;x.lineTo(x1+dx*t-dy/L*o,y1+dy*t+dx/L*o)}x.lineTo(x2,y2)}
function stroke2(x,color,w){x.lineCap='round';x.lineJoin='round';x.strokeStyle=color;x.globalAlpha=.35;x.lineWidth=w*4;x.stroke();x.globalAlpha=1;x.lineWidth=w;x.stroke();x.strokeStyle='#fff';x.lineWidth=w*.4;x.stroke()}
function hammer(x,cx,cy,s,ang,c){x.save();x.translate(cx,cy);x.rotate(ang);x.scale(s,s);
  let gr=x.createLinearGradient(-10,0,10,0);gr.addColorStop(0,'#2a1a10');gr.addColorStop(.5,'#8a6238');gr.addColorStop(1,'#2a1a10');x.fillStyle=gr;x.fillRect(-9,20,18,92);
  x.fillStyle='#d9b56a';for(let i=0;i<4;i++)x.fillRect(-11,58+i*13,22,4);x.beginPath();x.arc(0,118,11,0,TAU);x.fill();
  gr=x.createLinearGradient(0,-50,0,30);gr.addColorStop(0,'#f4fbff');gr.addColorStop(.35,'#8d9bab');gr.addColorStop(1,'#1c2430');x.fillStyle=gr;x.beginPath();
  x.moveTo(-72,-36);x.lineTo(-58,-50);x.lineTo(58,-50);x.lineTo(72,-36);x.lineTo(72,14);x.lineTo(58,28);x.lineTo(-58,28);x.lineTo(-72,14);x.closePath();x.fill();
  x.strokeStyle='#e9f6ff';x.lineWidth=2;x.stroke();x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.moveTo(-40,-24);x.lineTo(-22,-36);x.lineTo(-22,12);x.lineTo(-6,-4);x.moveTo(8,-34);x.lineTo(8,14);x.moveTo(8,-34);x.lineTo(32,-18);x.lineTo(8,-4);x.stroke();
  x.strokeStyle='#05080d';x.lineWidth=2.5;x.beginPath();x.moveTo(40,-50);x.lineTo(30,-18);x.lineTo(46,0);x.lineTo(38,28);x.stroke();x.restore()}
function spear(x,x1,y1,x2,y2,w,c){const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);x.save();x.translate(x1,y1);x.rotate(a);
  const gr=x.createLinearGradient(0,0,L,0);gr.addColorStop(0,'rgba(120,80,20,0)');gr.addColorStop(.6,'#8b6424');gr.addColorStop(1,c);x.fillStyle=gr;x.fillRect(0,-w*.35,L-w*5,w*.7);
  x.fillStyle='#fff8dc';x.beginPath();x.moveTo(L,0);x.lineTo(L-w*4,-w*1.3);x.lineTo(L-w*7,0);x.lineTo(L-w*4,w*1.3);x.fill();x.fillStyle=c;x.beginPath();x.moveTo(L,0);x.lineTo(L-w*4,w*1.3);x.lineTo(L-w*7,0);x.fill();x.restore()}
function ridge(x,pts,fill){x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(const p of pts)x.lineTo(p[0],p[1]);x.closePath();x.fillStyle=fill;x.fill()}
const FX={
 async throw(){await tween(.34,q=>{S.hammerFx={x:lerp(200,800,easeIn(q)),y:lerp(820,340,q)-Math.sin(q*Math.PI)*160,s:lerp(1,2.6,q),r:q*14}});boom(1.2);flash(.9,'#cdefff');shake(44);hurt(.17);damage(1,'#8fe0ff');burst(800,340,130,'#6fd4ff',1500,20);
   for(let i=0;i<3;i++)S.bolts.push({x1:800,y1:340,x2:800+rnd(700,-700),y2:340+rnd(500,-500),t:rnd(.6,.3),c:'#6fd4ff',w:5});S.hammerFx=null;await wait(.6)},
 async bolt(){S.dim=.6;riser(.35);await wait(.3);for(let k=0;k<3;k++){const x=800+rnd(200,-200);S.bolts.push({x1:x+rnd(300,-300),y1:-40,x2:x,y2:rnd(620,240),t:.4,c:'#b9a6ff',w:k===2?15:7});flash(.55,'#e4dcff');shake(20+k*5);noise(.3,5000,200,.5);tone(90,35,.3,.5,'square');burst(x,420,34,'#b9a6ff',900);await wait(.11)}
   boom(1.3);flash(1);hurt(.2);damage(1,'#cbbcff');S.dim=0;await wait(.6)},
 async cleave(){S.dim=.75;riser(.55);await wait(.55);S.slashes.push({x1:-700,y1:481,x2:2300,y2:429,t:0,l:.9,c:'#ffd27a',w:28});shing();flash(1);await wait(.12);boom(1.4);shake(50);S.dim=0;
   S.split={type:'h',y:455,t:0};hurt(.22);damage(1,'#ffd27a');burst(800,455,160,'#ffd27a',1700,18,100);await wait(.95);S.split=null},
 async spear(){S.dim=.65;S.spears.push({x1:-200,y1:880,x2:720,y2:380,t:0,d:.32,w:22,hold:.1});await wait(.34);flash(.9,'#fff2b0');shake(30);
   for(let i=0;i<5;i++){const a=-2.9+i*.66;S.spears.push({x1:800+Math.cos(a)*950,y1:380+Math.sin(a)*950,x2:800+[-46,-24,6,30,50][i],y2:380+[20,-44,-60,-36,24][i],t:-.22,d:.17,w:17,hold:.6})}
   await wait(.39);damage();flash(1);shake(60);for(let i=0;i<5;i++)burst(800+rnd(120,-120),380+rnd(150,-150),45,'#ffd45e',1200);burst(800,380,220,'#ffe9a0',2000,22,200,1.2);S.dim=0;await wait(.65)},
 async mount(){S.dim=.2;riser(.9);const m={t:0,open:0,rise:0};S.mount=m;await tween(.55,q=>{m.rise=back(q);shake(8)});await wait(.2);boom(1.5);noise(1.1,3000,80,.7);flash(.9,'#ffc0a0');
   S.split={type:'v',t:0};await tween(.7,q=>{m.open=ease(q)*.7;shake(36*(1-q)+8);if(Math.random()<.9)burst(800+rnd(240,-240)*q,rnd(800,100),6,'#ff6b52',700,16)});hurt(.3);damage(1,'#ff8a70');S.dim=0;await wait(.5);await tween(.25,q=>{m.open=.7*(1-easeIn(q));m.rise=1-q});S.mount=null;S.split=null;boom(.8);shake(30);await wait(.2)}
};
/* 연출 좌표(1600×900)의 (800,400)이 수르트의 몸통에 오도록 */
const map=c=>c.setTransform(k,0,0,k,o.ex-800*k,o.efeet-o.eh*.55-400*k);
function world(){const w=o.W,h=o.H;cu.setTransform(1,0,0,1,0,0);cu.clearRect(0,0,w,h);
  if(S.split||S.mount){if(!snap)snap=snapF()}else snap=null;
  const j=shakeA>.5?[rnd(shakeA,-shakeA),rnd(shakeA,-shakeA)]:[0,0];
  if(S.split&&snap){const y0=o.efeet-o.eh*.55+55*k,sp=S.split;cu.save();cu.translate(j[0],j[1]);cu.fillStyle='#140602';cu.fillRect(-60,-60,w+120,h+120);
    if(sp.type==='h'){const q=Math.sin(clamp((now-sp.at)/.95)*Math.PI)*34*k;cu.fillStyle='#1a0802';cu.fillRect(-60,y0-q,w+120,q*2);cu.drawImage(snap,0,0,w,y0,-q*.6,-q,w,y0);cu.drawImage(snap,0,y0,w,h-y0,q*.6,y0+q,w,h-y0)}
    else{const q=(S.mount?S.mount.open:0)*240*Math.min(k,w/900),r=seeded(9),L=[];for(let y=-20;y<=h+20;y+=h/12)L.push([o.ex+(r()-.5)*170*k,y]);cu.fillStyle='#070102';cu.fillRect(-60,-60,w+120,h+120);
      cu.globalCompositeOperation='lighter';dot(o.ex,h/2,q*2.2,'#ff4a20',.9,cu);cu.globalCompositeOperation='source-over';
      for(const s of[-1,1]){cu.save();cu.translate(s*q,-s*q*.12);cu.beginPath();cu.moveTo(s<0?-60:w+60,-20);for(const p of L)cu.lineTo(p[0],p[1]);cu.lineTo(s<0?-60:w+60,h+20);cu.closePath();cu.save();cu.clip();cu.drawImage(snap,0,0);cu.restore();cu.beginPath();L.forEach((p,i)=>cu[i?'lineTo':'moveTo'](p[0],p[1]));stroke2(cu,'#ff6b52',6);cu.restore()}}
    cu.restore()}
  if(S.dim){cu.fillStyle=`rgba(0,0,0,${S.dim})`;cu.fillRect(0,0,w,h)}
  if(S.mount){const G=g;g=cu;map(g);g.save();g.translate(j[0],j[1]);
  if(S.mount){const m=S.mount,off=m.open*330,y=900-m.rise*640;g.save();for(const s of[-1,1]){g.save();g.translate(s*off,-m.open*40);g.rotate(s*m.open*.16);const j=[[800,y],[775,y+100],[825,y+200],[770,y+320],[830,y+450],[785,y+580],[800,960]];
        ridge(g,[...j,[800+s*720,960],[800+s*430,y+330],[800+s*300,y+390],[800+s*130,y+120]],'#3a1410');ridge(g,[[800+s*40,y+40],[800+s*130,y+120],[800+s*300,y+390],[800+s*430,y+330],[800+s*720,960],[800+s*260,960],[800+s*220,y+470],[800+s*120,y+300]],'#1c0806');g.strokeStyle='#ff8a60';g.lineWidth=4;g.beginPath();[[800,y],[800+s*130,y+120],[800+s*300,y+390],[800+s*430,y+330],[800+s*720,960]].forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.stroke();g.beginPath();j.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.globalCompositeOperation='lighter';stroke2(g,'#ff6b52',9);g.restore()}g.restore()}
  g.restore();g=G}}
function frame(ts){const d=Math.min(.05,(ts-last)/1000);last=ts;now+=d;
  for(const tw of tweens.slice()){const q=clamp((now-tw.t0)/tw.d);tw.fn(q);if(q>=1){tweens.splice(tweens.indexOf(tw),1);tw.r()}}
  for(const tm of timers.slice())if(now>=tm.at){timers.splice(timers.indexOf(tm),1);tm.r()}
  if(!cv)return;if(S.split&&S.split.at==null)S.split.at=now;const at=now;world();
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,o.W,o.H);map(g);if(shakeA>.5)g.translate(rnd(shakeA,-shakeA),rnd(shakeA,-shakeA));shakeA*=Math.pow(.004,d);
  g.globalCompositeOperation='lighter';
  for(const b of S.bolts){b.t-=d;if(b.t<=0)continue;const r=seeded(Math.floor(at*30)+Math.floor(b.x2*7)+999999);zig(g,b.x1,b.y1,b.x2,b.y2,130,14,r);g.globalAlpha=clamp(b.t*4);stroke2(g,b.c,b.w);g.globalAlpha=1;dot(b.x2,b.y2,b.w*14,b.c,clamp(b.t*3))}S.bolts=S.bolts.filter(b=>b.t>0);
  for(const s of S.slashes){s.t+=d;const q=ease(s.t/.1),f=1-easeIn(s.t/s.l);if(f<=0)continue;const x2=lerp(s.x1,s.x2,q),y2=lerp(s.y1,s.y2,q),a=Math.atan2(s.y2-s.y1,s.x2-s.x1),nx=-Math.sin(a)*s.w*f,ny=Math.cos(a)*s.w*f,mx=(s.x1+x2)/2,my=(s.y1+y2)/2;
    for(const[m,c]of[[2.4,s.c],[.8,'#fff']]){g.fillStyle=c;g.globalAlpha=m>1?.45*f:f;g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(mx+nx*m,my+ny*m);g.lineTo(x2,y2);g.lineTo(mx-nx*m,my-ny*m);g.fill()}g.globalAlpha=1}S.slashes=S.slashes.filter(s=>s.t<s.l);
  for(const s of S.spears){s.t+=d;if(s.t<0)continue;const q=easeIn(s.t/s.d),f=1-clamp((s.t-s.d-s.hold)/.25);if(s.snd){s.snd=0;shing()}g.globalAlpha=f;const hx=lerp(s.x1,s.x2,q),hy=lerp(s.y1,s.y2,q),L=Math.hypot(s.x2-s.x1,s.y2-s.y1),ux=(s.x2-s.x1)/L,uy=(s.y2-s.y1)/L;spear(g,hx-ux*620,hy-uy*620,hx,hy,s.w,'#ffd45e');dot(hx,hy,s.w*7,'#ffd45e',f*.9);g.globalAlpha=1}S.spears=S.spears.filter(s=>s.t<s.d+s.hold+.25);
  g.globalCompositeOperation='source-over';
  if(S.hammerFx){const h=S.hammerFx;g.globalCompositeOperation='lighter';dot(h.x,h.y,140*h.s,h.fire?'#ff4a08':'#4ab8ff',.8);g.globalCompositeOperation='source-over';hammer(g,h.x,h.y,h.s,h.r,h.fire?'#ff8a20':'#6fd4ff');if(h.fire){g.globalCompositeOperation='lighter';dot(h.x,h.y-10*h.s,90*h.s,'#ff6a10',.55);g.globalCompositeOperation='source-over';for(let i=0;i<4;i++)ember(h.x+rnd(80,-80)*h.s,h.y+rnd(50,-50)*h.s,'#ff7a22',20)}}
  g.globalCompositeOperation='lighter';for(const p of parts){p.t+=d;p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=p.g*d;p.vx*=Math.pow(.25,d);dot(p.x,p.y,p.s,p.c,clamp(1-p.t/p.l))}g.globalCompositeOperation='source-over';parts=parts.filter(p=>p.t<p.l);
  if(flashA>.01){g.setTransform(1,0,0,1,0,0);g.globalAlpha=Math.min(1,flashA);g.fillStyle=flashC;g.fillRect(0,0,o.W,o.H);g.globalAlpha=1;flashA*=Math.pow(.001,d)}
  if(busy||tweens.length||timers.length||parts.length||S.bolts.length||S.slashes.length||S.spears.length||flashA>.01)raf=requestAnimationFrame(frame);else off()}
function off(){cancelAnimationFrame(raf);raf=0;if(cv){cv.remove();cu.canvas.remove();cv=null;snap=null}}
function on(){if(cv)return;const css='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';cv=mk(o.W,o.H);cv.style.cssText=css+'z-index:21';g=cv.getContext('2d');stage.appendChild(cv);
  const c=mk(o.W,o.H);c.style.cssText=css+'z-index:3';cu=c.getContext('2d');$('#enemy').after(c);last=performance.now();raf=requestAnimationFrame(frame)}
return{get on(){return busy>0},
  stop(){timers=[];tweens=[];parts=[];S.bolts=[];S.slashes=[];S.spears=[];S.hammerFx=S.mount=S.split=null;S.dim=0;flashA=0;busy=0;off();if(hit){hit();hit=null}},
  /* 맞는 순간에 끝남 — 남은 연출은 이어서 돎 */
  play(name,layout,snapshot){o=layout;snapF=snapshot;k=Math.max(o.eh/560,o.H/900*.8);if(o.H>o.W)k=o.eh/480;busy++;on();return new Promise(r=>{hit=r;FX[name]().then(()=>{busy--;damage()})})}};
})();
