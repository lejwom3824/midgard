"use strict";
/* ================= 인트로 — 최종장 미리 보기 =================
   0장 '배식시간이다!' 앞에 붙는 한 판. 실제 전투 화면 · 장비 보관함을 그대로 씀 (저장 없는 demo 판)
   손패 6장을 직접 쓰거나, 가만히 있으면 자동 전투 → 턴 종료 → 수르트의 ??? 3장 → 검이 찍히는 순간 멈춤 → 배식
   여기서만 쓰는 카드 · 장비 · 적은 들어올 때 넣고 나갈 때 지움 (보상 · 상점 · 도감에 나오지 않게) */
const INTRO=(()=>{
const CD={
  in_throw:{name:'던지기',art:'hm_throw',cost:1,a:400,b:600},
  in_bolt:{name:'전격',art:'h_sound',cost:1,a:350,b:700},
  in_spear:{name:'궁니르-파쇄',art:'sp_pierce',cost:2,a:700,b:900},
  in_mount:{name:'태산 찢기',art:'hf_big',cost:1,a:1500,b:2000,q:1},
  in_space:{name:'공간참-형식',art:'ms_split',cost:1,a:1800,b:2400,q:1}};
const ORDER=['in_throw','in_bolt','f_dae','in_spear','in_mount','in_space'];
const GR={in_gungnir:['rh','궁니르'],in_mjolnir:['lh','묠니르'],in_megin:['body','메긴기요르드']};
/* 수르트 — 몸과, 검과 하나 된 오른팔(화면 왼쪽)을 따로 둠: 팔만 들어 올림 */
const SURTR=`<svg viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMax meet"><image href="img/foe/surtr.webp" width="1024" height="1536"/><g id="sSword" style="transform-origin:327px 487px;transition:transform 1.1s cubic-bezier(.4,0,.2,1)"><clipPath id="sFore"><path d="M0 0H1024V800H0Z"/></clipPath><clipPath id="sEdge"><path d="M0 799H1024V1536H0Z"/></clipPath><image href="img/foe/surtr_arm.webp" width="1024" height="1536" clip-path="url(#sFore)"/><image id="sBlade" href="img/foe/surtr_arm.webp" width="1024" height="1536" clip-path="url(#sEdge)"/><g transform="translate(258 770) rotate(8.5)"><g id="sHam" style="opacity:0"><image href="img/foe/levatein_hammer.webp" x="-240" y="-760" width="480" height="760" transform="scale(1,-1)"/></g><g id="sSpin" style="opacity:0;transform-origin:0 630px"><image href="img/foe/levatein_spin.webp" x="-370" y="260" width="740" height="740"/></g></g></g></svg>`;
let I=null;
const SIMG=['surtr','surtr_arm'].map(n=>{const i=new Image();i.src=`img/foe/${n}.webp`;return i});

/* ---------- 넣고 빼기 ---------- */
function mount(){
  for(const f of['levatein','levatein_hammer','levatein_spin'])new Image().src=`img/foe/${f}.webp`;
  for(const[id,c]of Object.entries(CD)){CARDS[id]={name:c.name,cost:c.cost,type:'atk',rar:'mastery',d:[A(c.a,c.b)],text:c.q?'???':`공격 ${c.a}~${c.b}`,front:c.q?'???':'적을 타격합니다',flavor:''};CARD_ART[id]=`img/card/art/${c.art}.webp`}
  for(const[k,[s,n]]of Object.entries(GR))GEAR[k]={n,s,g:'unique',t:'???',p:0,fx:{}};
  ENEMY.surtr={name:'수르트',sub:'???',tier:'normal',lv:1,hp1:999999,acc:100,eva:0,ap:[20,20],art:'surtr',deck:{'막기':1},passives:[]};ENEMY_SVG.surtr=SURTR;
  if(!$('#intro-css'))document.head.insertAdjacentHTML('beforeend',`<style id="intro-css">#stage.introing #topbar,#stage.introing #gbWcur,#stage.introing #toast{visibility:hidden}#stage.introing #eart svg{transform:scale(1.5);transform-origin:50% 0;overflow:visible}#stage.introing .card.iq .inner{animation:iqs .16s linear infinite}#stage.introing .card.iq .front::after{content:'';position:absolute;inset:0;z-index:5;pointer-events:none;border-radius:inherit;background:var(--iq);animation:iqg 1.3s ease-in-out infinite;-webkit-mask:var(--iqm) center/100% 100% no-repeat;mask:var(--iqm) center/100% 100% no-repeat;--iqm:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 168 236' preserveAspectRatio='none'%3E%3Cpath fill='none' stroke='%23fff' stroke-width='2.4' d='M96 112L70 84L78 52L48 30L40 0M96 112L128 96L140 60L168 44M96 112L112 150L100 184L118 236M96 112L54 128L34 118L0 138M54 128L46 168L20 196M128 96L150 116L168 112M78 52L104 34'/%3E%3C/svg%3E")}@keyframes iqs{25%{translate:1.2px -.8px}50%{translate:-1px 1px}75%{translate:.8px .9px}}@keyframes iqg{0%,100%{opacity:.35}50%{opacity:1}}@media(orientation:portrait){#stage.introing #eart svg{transform:translateY(9%) scale(1.25);transform-origin:50% 100%}}</style>`);
}
function unmount(){
  for(const id in CD){delete CARDS[id];delete CARD_ART[id]}
  for(const k in GR)delete GEAR[k];delete ENEMY.surtr;delete ENEMY_SVG.surtr;
}
const wrap=(name,fn)=>{const o=window[name];window[name]=function(...a){return fn(o,...a)}};
/* ??? 카드는 수치를 가림 */
wrap('facesHTML',(o,id,...a)=>{const h=o(id,...a);const g=I&&(CD[id]||id==='f_dae')?h.replace(/<div class="ctype">[^<]*<\/div>/,'<div class="ctype">공격</div>'):h;return CD[id]&&CD[id].q?g.replace(/<em>[^<]*<\/em>/g,'<em>???</em>').replace(/<div class="cost[^"]*"><b>[^<]*<\/b>/,m=>m.replace(/<b>[^<]*<\/b>/,'<b>?</b>')):g});
/* 인트로 동안에는 수르트의 정보창을 열지 않음 (전부 ???) */
wrap('openFoePanel',(o,...a)=>I?undefined:o(...a));
wrap('openEnemyInfo',(o,...a)=>I?undefined:o(...a));
/* 인트로 동안: 날카로운 경고음 · 파열음은 빼고 전체 음량을 낮춤 */
const HARSH=new Set(['warn','shatter','rise','ult','ultHit','chord','slashEx','cleave']);
wrap('sfx',(o,k,...a)=>I&&HARSH.has(k)?undefined:o(k,...a));
wrap('sfxOut',(o,a)=>{const g=o(a);if(I)g.gain.value*=.35;return g});
/* 수르트의 체력 · 레벨은 ??? */
wrap('renderEnemy',(o,...a)=>{o(...a);if(!I)return;const ep=$('#eplate'),s=ep.querySelector('.ebar span'),l=ep.querySelectorAll('.ename small');if(s)s.textContent='???';if(l.length)l[l.length-1].textContent='Lv ???';const b=ep.querySelector('.ebar>i');if(b)b.style.width='100%'});
/* 나도 레벨 · 체력은 ??? */
wrap('renderPlayer',(o,...a)=>{o(...a);if(!I)return;const p=$('#ppanel'),l=p.querySelector('.pp-name small'),h=p.querySelector('.pp-hp span'),b=p.querySelector('.pp-hp .pbar');
  if(l)l.textContent='Lv ???';if(h)h.textContent='???';if(b){b.classList.remove('low');b.querySelector('i').style.width='100%'}});
wrap('drawBG',(o,...a)=>I&&I.still?undefined:o(...a));
/* 카드를 쓰면 — 주사위 창 대신, 카드가 가운데로 튀어나와 갈라지며 그 안에서 효과가 터짐 */
const TINT={in_throw:'#dfe6f2',in_bolt:'#7fb4ff',f_dae:'#ffd98f',in_spear:'#ffcf6a',in_mount:'#ff8a4a',in_space:'#7dffe6'};
wrap('playCard',(o,uid,...a)=>{if(I&&S.C&&!S.busy){const c=S.C.hand.find(x=>x.uid===uid),el=c&&stackOf(uid);if(el){const R=stage.getBoundingClientRect(),r=el.getBoundingClientRect(),z=R.height/L[S.orient].H;I.card={id:c.id,x:(r.left+r.width/2-R.left)/z,y:(r.top+r.height/2-R.top)/z}}}return o(uid,...a)});
wrap('fusionCut',async(o,...a)=>{if(I){await burst();if(!I)return}return o(...a)});/* 건너뛴 뒤에는 컷인을 띄우지 않음 */
wrap('diceFocus',(o,...a)=>I?burst():o(...a));
async function burst(){
  const c=I&&I.card;if(!c)return;I.card=null;if(REDUCED)return;const o=L[S.orient],W=o.W,H=o.H,port=S.orient==='port',col=TINT[c.id]||'#fff',q=c.id==='in_mount'||c.id==='in_space',fs=port?25:21,w=16.8*fs,h=23.6*fs,cx=W/2,cy=port?H*.3:H*.42;
  const face=`<div class="scard" style="font-size:${fs}px">${facesHTML(c.id,`<div class="cost"><b>${CARDS[c.id].cost}</b></div>`)}</div>`;
  const b=add('div','','',`position:absolute;left:${cx-w/2}px;top:${cy-h/2}px;width:${w}px;height:${h}px;z-index:23;pointer-events:none`),sd=add('div','','','position:absolute;inset:0;z-index:22;pointer-events:none;background:#000;opacity:0');
  b.innerHTML=face;hold(sd,[{opacity:0},{opacity:.5}],{duration:180});
  hold(b,[{transform:`translate(${c.x-cx}px,${c.y-cy}px) scale(.55) rotate(-8deg)`,filter:'brightness(1)'},{transform:'scale(1.14) rotate(3deg)',filter:'brightness(1.25)',offset:.72},{transform:'scale(1)',filter:'brightness(1.1)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
  await wait(260);if(!I)return;
  /* 금이 가며 빛이 새고 떨림 */
  const n=9,mx=w*(.42+rnd()*.16),my=h*(.44+rnd()*.12),P=[];for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.35,dx=Math.cos(a),dy=Math.sin(a),t=Math.min(dx>0?(w-mx)/dx:dx<0?-mx/dx:1e9,dy>0?(h-my)/dy:dy<0?-my/dy:1e9);P.push([mx+dx*t,my+dy*t,a])}
  const K=P.map(([x,y])=>{const jx=(mx+x)/2+(rnd()-.5)*w*.12,jy=(my+y)/2+(rnd()-.5)*h*.08;return[x,y,jx,jy]});
  const g=document.createElement('div');g.style.cssText=`position:absolute;inset:0;filter:drop-shadow(0 0 7px ${col})`;
  g.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" fill="none">${K.map(k=>`<path d="M${mx} ${my}L${k[2]} ${k[3]}L${k[0]} ${k[1]}" pathLength="1" stroke-dasharray="1" stroke="${col}" stroke-width="5"/><path d="M${mx} ${my}L${k[2]} ${k[3]}L${k[0]} ${k[1]}" pathLength="1" stroke-dasharray="1" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;b.appendChild(g);
  const ms=q?340:190;g.querySelectorAll('path').forEach(e=>hold(e,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:ms*.75,easing:'cubic-bezier(.3,0,.2,1)'}));
  const m=q?7:4;b.animate(Array.from({length:q?12:7},(_,i)=>({translate:`${(i%2?1:-1)*m*(i/6)}px ${(i%3-1)*m*(i/8)}px`})),{duration:ms});
  try{sfx('card')}catch(e){}await wait(ms);if(!I)return;
  /* 조각나 화면 앞으로 흩어짐 — 기다리지 않고 효과가 바로 이어짐 */
  const cn=(x,y)=>[[0,0],[w,0],[w,h],[0,h]].filter(v=>Math.hypot(v[0]-x,v[1]-y)<1e9);b.innerHTML='';
  P.forEach((A,i)=>{const B=P[(i+1)%n],a0=A[2],a1=B[2]<a0?B[2]+6.283:B[2],k0=K[i],k1=K[(i+1)%n],mid=(a0+a1)/2,cs=cn(0,0).map(v=>{let a=Math.atan2(v[1]-my,v[0]-mx);while(a<a0)a+=6.283;return[v,a]}).filter(v=>v[1]<a1).sort((u,v)=>u[1]-v[1]).map(v=>v[0]);
    const e=document.createElement('div');e.style.cssText=`position:absolute;inset:0;transform-origin:${(mx+(A[0]+B[0])/2)/2}px ${(my+(A[1]+B[1])/2)/2}px;clip-path:polygon(${[[mx,my],[k0[2],k0[3]],[A[0],A[1]],...cs,[B[0],B[1]],[k1[2],k1[3]]].map(v=>`${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(',')})`;e.innerHTML=face;b.appendChild(e);
    const D=Math.max(W,H)*(.32+rnd()*.3);hold(e,[{transform:'none',filter:'brightness(2.2)',opacity:1},{transform:`translate(${Math.cos(mid)*D*.55}px,${Math.sin(mid)*D*.55}px) rotate(${rnd()*160-80}deg) scale(1.25)`,filter:'brightness(1.1)',opacity:1,offset:.45},{transform:`translate(${Math.cos(mid)*D}px,${Math.sin(mid)*D}px) rotate(${rnd()*320-160}deg) scale(1.6)`,filter:'brightness(.6)',opacity:0}],{duration:620,easing:'cubic-bezier(.1,.7,.4,1)'})});
  uSparks(cx,cy,16,260,col);hold(sd,[{opacity:.5},{opacity:0}],{duration:300});shake(.7);setTimeout(()=>{b.remove();sd.remove()},660);
}
/* 손에 든 ??? 두 장 — 금이 가 있고 빛이 새며 떨림 */
wrap('renderHand',(o,...a)=>{const r=o(...a);if(I&&S.C)S.C.hand.forEach(c=>{const el=stackOf(c.uid);if(el)el.classList.toggle('iq',c.id==='in_mount'||c.id==='in_space'),el.style.setProperty('--iq',TINT[c.id])});return r});
wrap('endTurn',(o,...a)=>I&&S.C&&S.C.intro?surtrTurn():o(...a));

/* ---------- 시작 · 끝 ---------- */
function run(done){
  if(I)return;mount();
  const me=I={done,auto:true,idle:Date.now(),timer:0,els:[],setAuto:SET.auto,ph:'fight'};SET.auto=false;
  try{
    const r=S.run=newRun(fbHero());S.hero=null;r.demo=1;r.flags.cutOpen=1;r.keep=[];r.equip=[];r.bag=[];r.wbag=[];
    ensureGear(r);for(const[k,[s]]of Object.entries(GR))r.gear[s][0]=k;
    r.lvl=45;r.maxHp=r.hp=Math.max(r.hp,9999);r.deck=ORDER.map((id,i)=>({uid:90001+i,id}));r.at={kind:'combat',enemy:makeEnemy('surtr')};
    $('#screen').innerHTML='';startCombat(r.at.enemy);
    const C=S.C;C.intro=true;stage.classList.add('introing');C.noFlee=true;refill(C);C.energy=C.maxE=12;renderCombat();
  }catch(e){console.error(e);return finish()}
  me.timer=setInterval(tick,250);
  add('button','btn-ghost','건너뛰기','position:absolute;right:16px;top:70px;z-index:40').onclick=finish;
  me.touch=e=>{if(e.target.closest&&e.target.closest('#hand .card')){me.auto=false}me.idle=Date.now()};
  document.addEventListener('pointerdown',me.touch,true);
}
function refill(C){C.hand=ORDER.map((id,i)=>({uid:90001+i,id}));C.draw=[];C.disc=[];C.exh=[]}
function add(tag,cls,txt,css){const e=document.createElement(tag);e.className=cls;e.textContent=txt;e.style.cssText=css;stage.appendChild(e);I.els.push(e);return e}
function finish(){
  const me=I;if(!me)return;I=null;clearInterval(me.timer);document.removeEventListener('pointerdown',me.touch,true);
  (me.fz||[]).forEach(a=>{try{a.play()}catch(e){}});INTRO_FX.stop();(me.brk||[]).forEach(f=>f());me.els.forEach(e=>e.remove());for(const e of[$('#bg'),$('#enemy'),$('#usvg')])if(e){e.style.scale=e.style.translate=e.style.transformOrigin=e.style.zIndex=''}for(const a of document.getAnimations())if(a.id==='intro')a.cancel();
  for(const id of['ucdim','ucut','ucutE0','ucutE1'])$('#'+id)?.remove();S.prepTab=null;/* 인트로가 연 장비 탭이 본편 보관함에 남지 않게 */
  if(S.C)S.C.over=true;SET.auto=me.setAuto;closeModal();
  stage.classList.remove('introing');S.run=null;S.C=null;S.busy=false;try{hideCombatUI()}catch(e){}unmount();renderTop();viewFor('title');S.screen='ch0';
  $('#screen').innerHTML='';me.done();
}
/* 자동 전투 — 2.5초 동안 손대지 않으면 왼쪽부터 한 장씩 */
function tick(){
  const me=I,C=S.C;if(me&&(S.busy||INTRO_FX.on)&&me.auto)me.idle=Date.now()-2350;if(!me||!C||me.ph!=='fight'||S.busy||C.phase!=='player'||drag||!$('#modal').hidden)return;
  const next=ORDER.map(id=>C.hand.find(c=>c.id===id&&!canPlay(c))).find(Boolean),btn=$('#endTurn');
  if(!next){if(btn&&!btn.dataset.pulse){btn.dataset.pulse=1;btn.animate([{filter:'brightness(1)',transform:'scale(1)'},{filter:'brightness(1.8)',transform:'scale(1.07)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:900,iterations:Infinity}).id='intro'}return}
  if(me.auto&&Date.now()-me.idle>2500){me.idle=Date.now()-1600;playCard(next.uid)}
}

/* ---------- 카드 연출 ---------- */
const spot=()=>{const o=L[S.orient];return{o,x:o.ex,y:o.efeet-o.eh*.55,k:o.eh/400}};
function boom(x,y,col,n=18){uSparks(x,y,n,220,col);uFlash(.35,140);shake(.8)}
/* 공간참 — 청록 칼선 셋, 화면이 스물네 조각으로 어긋났다가 다시 맞물림 */
async function fxSpace(){const res=spRes('in_space');if(REDUCED)return res;const o=L[S.orient],W=o.W,H=o.H,u=W/1600,v=H/900;
  const sd=add('div','','','position:absolute;inset:0;z-index:2;pointer-events:none;background:#000;opacity:0');$('#enemy').after(sd);hold(sd,[{opacity:0},{opacity:.7}],{duration:120});await wait(120);
  for(const[a,b,c,d]of[[-50,180,1650,690],[-50,720,1650,140],[1100,-50,520,950]]){uSlash(a*u,b*v,c*u,d*v,26,70,'#ffffff','#7dffe6',1100);$('#usvg').style.zIndex=21;shake(.5);await wait(95)}
  await wait(280);if(!I)return res;
  /* 지금 화면(배경 + 수르트)을 한 장으로 떠서 조각냄 */
  const wd=snapshot();
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none';$('#enemy').after(cv);I.els.push(cv);sd.remove();uFlash(.25,140);shake(1.6);
  const g=cv.getContext('2d'),nx=W>H?6:4,ny=24/nx,tw=W/nx,th=H/ny,P=Array.from({length:24},(_,i)=>({x:i%nx*tw,y:(i/nx|0)*th,dx:(rnd()-.5)*68*Math.min(1,tw/260),dy:(rnd()-.5)*68,r:(rnd()-.5)*.13}));uSparks(W/2,H/2,20,300,'#7dffe6');
  const t0=performance.now();(function fr(){const t=(performance.now()-t0)/950;if(t>=1||!cv.isConnected){cv.remove();return}const q=Math.sin(Math.min(1,t)*Math.PI);g.fillStyle='#02100f';g.fillRect(0,0,W,H);
    for(const p of P){g.save();g.translate(p.x+tw/2+p.dx*q,p.y+th/2+p.dy*q);g.rotate(p.r*q);g.drawImage(wd,p.x,p.y,tw,th,-tw/2,-th/2,tw+.5,th+.5);g.strokeStyle='#bffff4';g.lineWidth=3*q;g.strokeRect(-tw/2,-th/2,tw,th);g.restore()}requestAnimationFrame(fr)})();
  await wait(650);return res}
/* 지금 화면(배경 + 수르트)을 한 장으로 뜸 — 가르고 쪼개는 데 씀 */
function snapshot(){const o=L[S.orient],W=o.W,H=o.H,R=stage.getBoundingClientRect(),z=R.height/H,wd=document.createElement('canvas');wd.width=W;wd.height=H;const wg=wd.getContext('2d');wg.drawImage($('#bg'),0,0,W,H);
  const r=$('#eart svg').getBoundingClientRect(),k=Math.min(r.width/1024,r.height/1536);for(const im of SIMG)if(im.complete&&im.naturalWidth)wg.drawImage(im,(r.left+(r.width-1024*k)/2-R.left)/z,(r.bottom-1536*k-R.top)/z,1024*k/z,1536*k/z);return wd}
/* 나머지 다섯 장 — js/55-intro-fx.js */
for(const[id,name]of Object.entries({in_throw:'throw',in_bolt:'bolt',f_dae:'cleave',in_spear:'spear',in_mount:'mount'})){const old=SPX[id];SPX[id]=async hit=>{if(!I)return old?old(hit):undefined;const res=spRes(id);if(!REDUCED)await INTRO_FX.play(name,L[S.orient],snapshot);return res}}
Object.assign(SPX,{in_space:fxSpace});

/* ---------- 수르트의 턴 ---------- */
/* ??? 카드 한 장을 화면 가운데에 */
async function show(){const o=L[S.orient],k=S.orient==='port'?26:21,h=facesHTML('in_space','<div class="cost"><b>?</b></div>').split('공간참-형식').join('???').replace(/<div class="art">.*?<\/div>/,'<div class="art"></div>'),
    d=add('div','','',`position:absolute;left:0;right:0;top:${o.H*.16}px;z-index:30;display:flex;justify-content:center;pointer-events:none`);d.innerHTML=`<div class="scard" style="font-size:${k}px">${h}</div>`;
  d.animate([{opacity:0,transform:'translateY(-40px)'},{opacity:1,transform:'none',offset:.25},{opacity:1,transform:'none',offset:.8},{opacity:0,transform:'translateY(20px)'}],{duration:1000,fill:'forwards'});await wait(1000);d.remove()}
const hold=(el,kf,o)=>{const a=el.animate(kf,{fill:'forwards',...o});a.id='intro';return a};
/* 첫 타격 — UI가 실제로 부서짐: 금이 가고, 모서리가 떨어지고, 기울어지고, 일부는 떨어져 나감 */
const BRK=[['#ppanel',-4,-10,14],['#endTurn',7,8,16],['.pilegrp',-6,14,4],['.pilex',0,0,0,'drop'],['#deckBtn',-9,-6,10],['#prepBtn',0,0,0,'hang'],['#autoBtn',0,0,0,'drop']];
function breakUI(me,H){
  me.brk=[];const z=stage.getBoundingClientRect().height/H,u=H/720;
  for(const[sel,rot,dx,dy,kind]of BRK){const e=$(sel);if(!e)continue;const r=e.getBoundingClientRect(),w=r.width/z,h=r.height/z;if(!w)continue;
    if(getComputedStyle(e).position==='static'){e.style.position='relative';me.brk.push(()=>e.style.position='')}
    /* 유리처럼 퍼지는 금 */
    let d='';const sx=w*(.3+rnd()*.4),sy=h*(.2+rnd()*.5);for(let i=0;i<8;i++){let a=i/8*6.283+rnd()*.5,X=sx,Y=sy;d+=`M${sx.toFixed(0)} ${sy.toFixed(0)}`;for(let k=0;k<4;k++){a+=(rnd()-.5)*.8;const t=Math.max(w,h)*(.12+rnd()*.14);X+=Math.cos(a)*t;Y+=Math.sin(a)*t;d+=`L${X.toFixed(0)} ${Y.toFixed(0)}`}}
    const c=document.createElement('i');c.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit;z-index:3';c.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" fill="none"><path d="${d}" stroke="#05060a" stroke-width="${4*u}"/><path d="${d}" stroke="#d5d9e2" stroke-width="${1.3*u}" opacity=".85"/></svg>`;e.appendChild(c);me.brk.push(()=>c.remove());
    uSparks((r.left-stage.getBoundingClientRect().left)/z+w/2,(r.top-stage.getBoundingClientRect().top)/z+h/2,7,170*u,'#cfd3dc');
    if(kind==='drop'){hold(e,[{translate:'0 0',rotate:'0deg'},{translate:`${(rnd()-.3)*50*u}px ${-46*u}px`,rotate:'-20deg',offset:.25,easing:'cubic-bezier(.5,0,1,.7)'},{translate:`${(rnd()-.3)*160*u}px ${H*.7}px`,rotate:`${150+rnd()*120}deg`}],{duration:900});continue}
    if(kind==='hang'){e.style.transformOrigin='6% 12%';me.brk.push(()=>e.style.transformOrigin='');hold(e,[{rotate:'0deg'},{rotate:'74deg',offset:.3},{rotate:'38deg',offset:.55},{rotate:'62deg',offset:.78},{rotate:'52deg'}],{duration:1100,easing:'ease-out'});continue}
    /* 모서리가 떨어져 나간 모양 */
    const b=rnd()<.5,q=`polygon(0 0,${b?'100% 0,100% 58%,91% 66%,94% 80%,84% 86%,80% 100%':'100% 0,100% 100%'},${b?'0 100%':'17% 100%,13% 84%,5% 78%,7% 62%,0 55%'})`;hold(e,[{clipPath:q},{clipPath:q}],{duration:1});
    hold(e,[{translate:'0 0',rotate:'0deg'},{translate:`${dx*3*u}px ${-18*u}px`,rotate:`${rot*2.4}deg`,offset:.18},{translate:`${dx*.4*u}px ${dy*1.5*u}px`,rotate:`${rot*.5}deg`,offset:.42},{translate:`${dx*u}px ${dy*u}px`,rotate:`${rot}deg`}],{duration:620,easing:'ease-out'})}
  /* 체력은 바닥, 불씨는 꺼짐 — 창이 지직거림 */
  const pp=$('#ppanel'),bar=pp&&pp.querySelector('.pbar'),n=pp&&pp.querySelector('.ecnt'),o=pp&&pp.querySelector('.eorbs i');
  if(bar){bar.classList.add('low');const i=bar.querySelector('i');i.style.transition='width .55s cubic-bezier(.2,.8,.2,1)';i.style.width='4%'}
  if(n)n.textContent='불씨 0 / 12';if(o)o.className='';
  if(pp)hold(pp,[1,1,.35,1,1,.6,1,1,1,.45,1,1].map(v=>({opacity:v})),{duration:1700,iterations:Infinity,easing:'steps(1,end)'});
}
/* 화면에서 사라질 UI 목록 */
function uiEls(me){
  const keep=new Set([$('#bg'),$('#enemy'),$('#fx'),$('#usvg'),$('#blk'),...me.els]);
  const gone=[...stage.children].filter(e=>!keep.has(e)&&!e.contains($('#enemy'))&&!e.contains($('#bg')));
  const cui=$('#cui');if(cui&&cui.contains($('#enemy')))gone.push(...[...cui.children].filter(e=>e!==$('#enemy')));
  return gone;
}
/* 내려찍힌 자리 — 금이 퍼지고, 파편과 불티가 튀고, 화면 전체가 아래로 눌렸다가 떨림 */
function slam(x,y,W,H){
  try{sfx('hurt',1.2);sfx('cut:low')}catch(e){}uFlash(.2,90);
  /* 가운데가 넓고 끝이 가는 금 */
  const M=Math.max(W,H),poly=(P,k)=>{const l=[],r=[];P.forEach(([px,py,a,w])=>{l.push([px-Math.sin(a)*w*k,py+Math.cos(a)*w*k*.7]);r.unshift([px+Math.sin(a)*w*k,py-Math.cos(a)*w*k*.7])});return'M'+[...l,...r].map(q=>q.map(v=>v.toFixed(0)).join(' ')).join('L')+'Z'};
  let dk='',em='';const crack=(sx,sy,a,len,w0,dep)=>{const P=[[sx,sy,a,w0]],n=5;let px=sx,py=sy;for(let k=1;k<=n;k++){a+=(rnd()-.5)*.95;const st=len/n*(.6+rnd()*.8);px+=Math.cos(a)*st;py+=Math.sin(a)*st*.6;P.push([px,py,a,w0*Math.pow(1-k/n,.8)]);if(dep&&k<4&&rnd()<.7)crack(px,py,a+(rnd()<.5?-1:1)*(.6+rnd()*.5),len*.35,w0*.45,0)}dk+=poly(P,1);if(dep)em+=poly(P.slice(0,4),.32)};
  for(let i=0;i<11;i++)crack(x,y,i/11*6.283+rnd()*.35,M*(.3+rnd()*.32),M*.017,1);
  const c=add('div','','','position:absolute;inset:0;z-index:27;pointer-events:none');c.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%"><path d="${dk}" fill="#0b0908"/><path d="${em}" fill="#d9682a"/></svg>`;
  hold(c,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:1300});
  uSparks(x,y,34,Math.max(W,H)*.45,'#f08a3c');if(typeof spShards==='function')spShards(x,y,22,Math.max(W,H)*.4,-Math.PI/2,2.6);
  for(let i=0;i<20&&!REDUCED;i++){const a=-Math.PI*(rnd()<.5?.05+rnd()*.3:.65+rnd()*.3),r=M*(.16+rnd()*.42),z=M*(.008+rnd()*.022),n=5,Q=[];for(let k=0;k<n;k++){const t=k/n*6.283+rnd()*.5;Q.push([Math.cos(t)*z,Math.sin(t)*z*.8])}
    const e=document.createElementNS('http://www.w3.org/2000/svg','g'),pt=Q.map(v=>v.map(t=>t.toFixed(1)).join(' ')).join('L');e.innerHTML=`<path d="M${pt}Z" fill="#6d625a" stroke="#171312" stroke-width="2"/><path d="M${Q.slice(0,3).map(v=>v.map(t=>t.toFixed(1)).join(' ')).join('L')}Z" fill="#423a36"/>`;c.firstChild.appendChild(e);
    const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;hold(e,[{transform:`translate(${x}px,${y}px) rotate(0deg)`,easing:'cubic-bezier(.05,.9,.2,1)'},{transform:`translate(${X}px,${Y}px) rotate(${rnd()*300-150}deg)`,offset:.6,easing:'cubic-bezier(.6,0,1,.8)'},{transform:`translate(${X}px,${H*1.1}px) rotate(${rnd()*500-250}deg)`}],{duration:1300})}
  if(!REDUCED){const q=[0,42,-22,17,-11,6,-3,0];stage.animate(q.map((v,i)=>({translate:`${i%2?v*.25:-v*.3}px ${v*H/720}px`,scale:String(1+Math.abs(v)*2.6/720)})),{duration:520,easing:'linear'})}
}
async function surtrTurn(){
  const me=I,C=S.C;if(!me||me.ph!=='fight'||S.busy||C.phase!=='player')return;me.ph='surtr';
  const ok=()=>I===me;S.busy=true;C.phase='enemy';fbTipHide();
  add('div','','','position:absolute;inset:0;z-index:25');/* 손대지 못하게 */
  refill(C);renderCombat();await wait(500);if(!ok())return;
  /* 1 — 보관함이 열리고 장비가 사라지고, 카드가 녹아내림 */
  await show();if(!ok())return;openGearBag();await wait(800);if(!ok())return;
  for(const s of['rh','lh','body']){const el=document.querySelector(`#modal [data-gs="${s}"]`);if(el){hold(el,[{opacity:1,filter:'none'},{opacity:1,filter:'brightness(1.8) sepia(1) hue-rotate(-28deg)',offset:.35},{opacity:0,filter:'blur(8px)',transform:getComputedStyle(el).transform+' translateY(40px)'}],{duration:600});try{sfx('shatter',.6)}catch(e){}}await wait(520);if(!ok())return}
  await wait(400);if(!ok())return;closeModal();
  document.querySelectorAll('#hand .card').forEach((el,i)=>{const t=el.style.transform;hold(el,[{transform:t,filter:'none',opacity:1},{transform:t+' translateY(30px) scale(1.04,.85)',filter:'brightness(1.1) sepia(1) hue-rotate(-28deg) saturate(3)',opacity:1,offset:.35},{transform:t+' translateY(330px) scale(.7,1.7) skewX(9deg)',filter:'brightness(.4) sepia(1) hue-rotate(-28deg) saturate(3) blur(7px)',opacity:0}],{duration:1500,delay:i*110,easing:'cubic-bezier(.5,0,.8,.6)'})});
  await wait(2300);if(!ok())return;
  /* 2 — 레바테인이 묠니르 모양이 되어 날아옴 */
  await show();if(!ok())return;const o=L[S.orient],W=o.W,H=o.H;
  /* 수르트에게 다가감 — 배경과 수르트를 같은 점을 중심으로 확대 */
  const px=()=>{const R=stage.getBoundingClientRect();return[R,R.height/H]};
  const loc=el=>{const[R,z]=px(),r=el.getBoundingClientRect();return{x:(r.left+r.width/2-R.left)/z,y:(r.top-R.top)/z,h:r.height/z,l:(r.left-R.left)/z,t:(r.top-R.top)/z}};
  const f=loc($('#eart svg')),cx=f.x,cy=f.y+f.h*.16,Z=clamp(H*.8/(f.h*1.4),1.7,S.orient==='port'?2.1:2.5),cam=[];
  for(const el of[$('#bg'),$('#enemy')]){const q=loc(el);el.style.transformOrigin=`${cx-q.l}px ${cy-q.t}px`;cam.push(el)}
  const shot=(z,dy,ms,ease)=>cam.forEach(el=>hold(el,[{scale:getComputedStyle(el).scale==='none'?'1':getComputedStyle(el).scale,translate:getComputedStyle(el).translate==='none'?'0px 0px':getComputedStyle(el).translate},{scale:String(z),translate:`${z>1?W/2-cx:0}px ${Math.min(dy,cy*(z-1))}px`}],{duration:ms,easing:ease}));
  const sh=add('div','','','position:absolute;inset:0;z-index:24;pointer-events:none;background:linear-gradient(#000 0 5%,transparent 5% 93%,#000 93%);opacity:0');hold(sh,[{opacity:0},{opacity:1}],{duration:400});
  const ui=uiEls(me).concat([$('#eplate'),$('#foebar')].filter(Boolean)).map(e=>[e,getComputedStyle(e).opacity]);ui.forEach(([e,v])=>hold(e,[{opacity:v},{opacity:0}],{duration:250}));
  const arm=$('#sSword'),bl0=$('#sBlade'),ham=$('#sHam'),spin=$('#sSpin');
  shot(Z,H*.56-cy,800,'cubic-bezier(.3,0,.1,1)');await wait(350);if(!ok())return;
  if(arm)arm.style.transform=S.orient==='port'?'rotate(161deg)':'rotate(143deg)';await wait(750);if(!ok())return;
  /* 치켜든 레바테인이 망치로 */
  hold(bl0,[{opacity:1},{opacity:0}],{duration:300});hold(ham,[{opacity:0},{opacity:1}],{duration:300});await wait(550);if(!ok())return;
  /* 머리가 돌기 시작해 원반이 됨 */
  hold(ham,[{opacity:1},{opacity:0}],{duration:420});hold(spin,[{opacity:0},{opacity:1}],{duration:420});
  hold(spin,[{transform:'rotate(0deg)'},{transform:'rotate(1900deg)'}],{duration:1300,easing:'cubic-bezier(.55,0,.9,.75)'});
  shot(Z*1.12,H*.6-cy,1100,'cubic-bezier(.4,0,.8,1)');
  await wait(1050);if(!ok())return;
  /* 놓는 순간 — 카메라가 물러나고 원반이 정면으로 돌진 */
  const sp=(()=>{const[R,z]=px(),r=spin.getBoundingClientRect();return{x:(r.left+r.width/2-R.left)/z,y:(r.top+r.height/2-R.top)/z,w:Math.min(r.width,r.height)/z}})();
  hold(spin,[{opacity:1},{opacity:0}],{duration:60});if(arm){arm.style.transition='transform .22s cubic-bezier(.6,0,1,.6)';arm.style.transform='rotate(20deg)'}
  shot(1.12,0,300,'cubic-bezier(.7,0,.6,1)');
  const D=Math.min(W*1.15,H*1.05),ty=H*.62,disc=[];
  for(let i=0;i<4;i++){const d=add('div','','',`position:absolute;left:${-D/2}px;top:${-D/2}px;width:${D}px;height:${D}px;z-index:${28-(i?1:0)};pointer-events:none;opacity:0`);d.innerHTML='<img src="img/foe/levatein_spin.webp" alt="" style="width:100%;height:100%;display:block">';disc.push(d);
    hold(d.firstChild,[{transform:'rotate(0deg)'},{transform:'rotate(1440deg)'}],{duration:480});
    const o0=[1,.4,.25,.14][i];hold(d,[{opacity:o0,transform:`translate(${sp.x}px,${sp.y}px) scale(${sp.w/D})`,easing:'cubic-bezier(.2,0,.7,.6)'},{opacity:o0,transform:`translate(${W/2}px,${H*.3}px) scale(${Math.max(.45,sp.w/D*1.2)})`,offset:.45,easing:'cubic-bezier(.6,0,1,.7)'},{opacity:o0,transform:`translate(${W/2}px,${ty}px) scale(1.12)`}],{duration:430,delay:i*28})}
  await wait(430);if(!ok())return;
  /* 닿는 순간 한 컷 — 카드 그림처럼 검은 바탕에 흰 실루엣 */
  disc.forEach(d=>d.remove());
  const hm=add('div','','',`position:absolute;left:${W/2-150}px;top:${H/2-220}px;width:300px;height:440px;z-index:28;pointer-events:none;transform-origin:50% 100%`);hm.innerHTML='<img src="img/foe/levatein_hammer.webp" alt="" style="width:100%;height:100%;object-fit:contain">';
  const hs=1.25*Math.min(H/720,W/520),fm=t=>`translateY(${t}px) perspective(${H*1.5}px) scale(${hs}) rotateX(-158deg)`;hm.style.transform=fm(0);
  {const[R,z]=px(),r=hm.getBoundingClientRect();hm.style.transform=fm(H*.88-(r.bottom-R.top)/z)}
  const ink=add('div','','','position:absolute;inset:0;z-index:27;pointer-events:none;background:#060607');let ry='';
  for(let i=0;i<26;i++){const a=i/26*6.283+rnd()*.15,r1=Math.max(W,H)*(.3+rnd()*.14),r2=Math.max(W,H),w=.006+rnd()*.016;ry+=`M${(W/2+Math.cos(a)*r1).toFixed(0)} ${(H*.72+Math.sin(a)*r1).toFixed(0)}L${(W/2+Math.cos(a-w)*r2).toFixed(0)} ${(H*.72+Math.sin(a-w)*r2).toFixed(0)}L${(W/2+Math.cos(a+w)*r2).toFixed(0)} ${(H*.72+Math.sin(a+w)*r2).toFixed(0)}Z`}
  ink.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%"><path d="${ry}" fill="#8d8f94"/></svg>`;hm.style.filter='brightness(0) invert(.92)';
  ui.forEach(([e,v])=>hold(e,[{opacity:v},{opacity:v}],{duration:1}));hold(sh,[{opacity:1},{opacity:0}],{duration:60});
  await wait(110);if(!ok())return;ink.remove();hm.style.filter='';
  slam(W/2,H*.8,W,H);breakUI(me,H);shot(1,0,700,'cubic-bezier(.1,.8,.2,1)');
  await wait(1000);if(!ok())return;hold(hm,[{opacity:1},{opacity:0}],{duration:350});
  hold(ham,[{opacity:0},{opacity:0}],{duration:1});hold(bl0,[{opacity:0},{opacity:1}],{duration:400});if(arm){arm.style.transition='transform .6s cubic-bezier(.4,0,.2,1)';arm.style.transform='none'}
  await wait(650);if(!ok())return;hm.remove();sh.remove();if(arm)arm.style.transition='transform 1.1s cubic-bezier(.4,0,.2,1)';
  /* 3 — 화면의 UI가 모두 사라지고, 검을 들어 올렸다가 내려침. 찍히는 순간 멈춤 */
  await show();if(!ok())return;
  const gone=uiEls(me);
  BRK.forEach(([sel,,,,kind],i)=>{const e=$(sel);if(!e||kind==='drop')return;const c=getComputedStyle(e),t=c.translate==='none'?'0px 0px':c.translate,q=c.rotate==='none'?'0deg':c.rotate,X=parseFloat(t)||0,Y=parseFloat(t.split(' ')[1])||0;
    hold(e,[{translate:t,rotate:q},{translate:`${X}px ${Y-10}px`,rotate:q,offset:.18,easing:'cubic-bezier(.5,0,1,.8)'},{translate:`${X+(i%2?40:-40)}px ${H*.75}px`,rotate:`${parseFloat(q)+(i%2?50:-40)}deg`}],{duration:720,delay:i*70})});
  gone.forEach(e=>hold(e,[{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:250,delay:950}));
  ['#eplate','#foebar','#foefigs .ufoe small'].forEach(q=>{const e=$(q);if(e)hold(e,[{opacity:1},{opacity:0}],{duration:400})});
  const dim=add('div','','','position:absolute;inset:0;z-index:2;pointer-events:none;background:#000;opacity:0');$('#enemy').before(dim);hold(dim,[{opacity:0},{opacity:.6}],{duration:1200});
  shot(1.25,H*.02,1000,'cubic-bezier(.3,0,.2,1)');
  await wait(900);if(!ok())return;if(arm)arm.style.transform=S.orient==='port'?'rotate(168deg)':'rotate(158deg)';
  await wait(700);if(!ok())return;shot(Z*1.12,H*.6-cy,900,'cubic-bezier(.5,0,.2,1)');await wait(1050);if(!ok())return;
  /* 팔이 앞으로 넘어오고, 검이 화면 앞으로 떨어짐 — 검의 뿌리는 끝까지 손에 붙어 있음 */
  const hand=()=>{const[R,z]=px(),r=$('#eart svg').getBoundingClientRect(),k=Math.min(r.width/1024,r.height/1536),ox=r.left+(r.width-1024*k)/2,oy=r.bottom-1536*k;return[(ox+184*k-R.left)/z,(oy+762*k-R.top)/z,k/z]};
  cam.forEach(el=>el.getAnimations().filter(a=>a.id==='intro').forEach(a=>a.cancel()));{const z=S.orient==='port'?2:1.9;cam.forEach(el=>{el.style.scale=z;el.style.translate=`${W/2-cx}px ${Math.min(H*.12,cy*(z-1))}px`})};hold(dim,[{opacity:.6},{opacity:.12}],{duration:90});await wait(30);
  if(arm){arm.style.transition='transform .13s cubic-bezier(.7,0,1,.8)';arm.style.transform='rotate(15deg)'}
  const[hx0,hy0,k0]=hand(),bw=112*k0,bh=bw/.153;hold(bl0,[{opacity:1},{opacity:0}],{duration:40});
  const bl=add('div','','',`position:absolute;left:${hx0-bw/2}px;top:${hy0-bh*.04}px;width:${bw}px;height:${bh}px;z-index:28;pointer-events:none;transform-origin:50% 0`);bl.innerHTML='<img src="img/foe/levatein.webp" alt="" style="width:100%;height:100%;display:block">';
  /* 화면 앞으로 뻗어 오는 원근 — 끝이 바닥(90%)에 닿는 세기를 찾음 */
  const tilt=-Math.atan2(W/2-hx0,H*.9-hy0)*57.3*.75,sw=(a,pp,k=1)=>`rotate(${tilt}deg) perspective(${pp}px) rotateX(${a}deg) scale(${k})`;let pp=bh*3;
  {const[R,z]=px();for(let m=3;m>.9;m-=.02){pp=bh*m;bl.style.transform=sw(58,pp);if((bl.getBoundingClientRect().bottom-R.top)/z>=H*.9)break}}
  const tr=bl.getBoundingClientRect(),[R0,z0]=px(),tx=((tilt<0?tr.right-tr.width*.18:tr.left+tr.width*.18)-R0.left)/z0;
  bl.style.transform='';hold(bl,[{transform:sw(170,bh*3),opacity:0},{transform:sw(130,bh*3),opacity:1,offset:.25},{transform:sw(58,pp),opacity:1}],{duration:150,easing:'cubic-bezier(.6,0,1,.8)'});
  await wait(140);if(!ok())return;
  slam(tx,H*.88,W,H);await wait(120);if(!ok())return;
  /* 찍힌 순간 — 파편까지 그대로 멈춤 */
  stage.getAnimations().forEach(a=>a.cancel());
  me.fz=document.getAnimations().filter(a=>a.playState==='running');me.fz.forEach(a=>a.pause());me.still=true;
  await wait(1150);if(!ok())return;finish();
}
return{run,finish,get on(){return!!I}};
})();
