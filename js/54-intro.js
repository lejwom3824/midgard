"use strict";
/* ================= 인트로 — 최종장 미리 보기 =================
   0장 '배식시간이다!' 앞에 붙는 한 판. 실제 전투 화면 · 장비 보관함을 그대로 씀 (저장 없는 demo 판)
   손패 6장을 직접 쓰거나, 가만히 있으면 자동 전투 → 턴 종료 → 수르트의 ??? 3장 → 검이 닿기 직전에 멈춤 → 배식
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
/* 설정: 불이 갑옷으로 단조된 괴수, 레바테인과 하나가 되어 길어진 오른팔 (화면에서는 왼쪽) */
const SURTR=`<svg viewBox="0 0 240 360" preserveAspectRatio="xMidYMax meet">
<path d="M92 190L150 190L170 262L162 360L134 360L122 268L106 360L78 360L74 262Z" fill="#232024"/>
<path d="M80 96Q64 82 66 52Q82 72 90 66Q84 40 104 18Q104 44 118 48Q122 22 142 6Q134 40 148 54Q160 48 170 30Q180 66 160 96L172 190L150 180L142 214L120 190L98 214L92 180L70 190Z" fill="#3a2a28"/>
<path d="M84 100L116 118L120 180L96 158ZM156 100L124 118L120 180L146 158Z" fill="#8d3b22"/>
<path d="M96 62Q120 42 144 62L138 98L120 112L102 98Z" fill="#1c181a"/>
<path d="M105 76L117 82L106 85ZM135 76L123 82L134 85Z" fill="#fff"/>
<path d="M118 120L122 200M92 112L104 150M148 112L136 150M100 250L92 340M142 250L150 340" stroke="#ff7a45" stroke-width="3" fill="none"/>
<path d="M158 100L190 128L184 196L198 224L182 222L172 236L166 200L170 140L150 122Z" fill="#3a2a28"/>
<g id="sSword" style="transform-origin:86px 108px;transition:transform 1.1s cubic-bezier(.4,0,.2,1)">
<path d="M90 96L66 108L40 190L48 226L62 208L58 188L88 128Z" fill="#3a2a28"/>
<path d="M40 182L64 196L30 340L10 360L12 330Z" fill="#d9d4cc"/>
<path d="M62 120L48 196L18 342" stroke="#ff7a45" stroke-width="4" fill="none"/></g></svg>`;
let I=null;

/* ---------- 넣고 빼기 ---------- */
function mount(){
  for(const[id,c]of Object.entries(CD)){CARDS[id]={name:c.name,cost:c.cost,type:'atk',rar:'mastery',d:[A(c.a,c.b)],text:c.q?'???':`공격 ${c.a}~${c.b}`,front:c.q?'???':'적을 타격합니다',flavor:''};CARD_ART[id]=`img/card/art/${c.art}.webp`}
  for(const[k,[s,n]]of Object.entries(GR))GEAR[k]={n,s,g:'unique',t:'???',p:0,fx:{}};
  ENEMY.surtr={name:'수르트',sub:'???',tier:'normal',lv:1,hp1:999999,acc:100,eva:0,ap:[20,20],art:'surtr',deck:{'막기':1},passives:[]};ENEMY_SVG.surtr=SURTR;
  if(!$('#intro-css'))document.head.insertAdjacentHTML('beforeend','<style id="intro-css">#stage.introing #topbar,#stage.introing #gbWcur,#stage.introing #toast{visibility:hidden}#stage.introing #eart svg{transform:scale(1.3);transform-origin:50% 100%;overflow:visible}</style>');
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
  me.els.forEach(e=>e.remove());for(const a of document.getAnimations())if(a.id==='intro')a.cancel();
  if(S.C)S.C.over=true;SET.auto=me.setAuto;closeModal();
  stage.classList.remove('introing');S.run=null;S.C=null;S.busy=false;try{hideCombatUI()}catch(e){}unmount();renderTop();viewFor('title');S.screen='ch0';
  $('#screen').innerHTML='';me.done();
}
/* 자동 전투 — 2.5초 동안 손대지 않으면 왼쪽부터 한 장씩 */
function tick(){
  const me=I,C=S.C;if(!me||!C||me.ph!=='fight'||S.busy||C.phase!=='player'||drag||!$('#modal').hidden)return;
  const next=ORDER.map(id=>C.hand.find(c=>c.id===id&&!canPlay(c))).find(Boolean),btn=$('#endTurn');
  if(!next){if(btn&&!btn.dataset.pulse){btn.dataset.pulse=1;btn.animate([{filter:'brightness(1)',transform:'scale(1)'},{filter:'brightness(1.8)',transform:'scale(1.07)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:900,iterations:Infinity}).id='intro'}return}
  if(me.auto&&Date.now()-me.idle>2500){me.idle=Date.now()-1600;playCard(next.uid)}
}

/* ---------- 카드 연출 ---------- */
const spot=()=>{const o=L[S.orient];return{o,x:o.ex,y:o.efeet-o.eh*.55,k:o.eh/400}};
function fly(path,fill,from,to,ms,spin){const g=usv('g',{});usv('path',{d:path,fill,stroke:'#fff4da','stroke-width':3},g);
  g.animate([{transform:`translate(${from[0]}px,${from[1]}px) rotate(0deg)`},{transform:`translate(${to[0]}px,${to[1]}px) rotate(${spin}deg)`}],{duration:ms,easing:'cubic-bezier(.4,0,1,.8)',fill:'forwards'});setTimeout(()=>g.remove(),ms+30);return wait(ms)}
function boom(x,y,col,n=18){uSparks(x,y,n,220,col);uFlash(.35,140);shake(.8)}
async function fxThrow(hit){const res=spRes('in_throw');if(REDUCED)return res;const{o,x,y,k}=spot();
  await fly('M-60 -40h120v62h-120zM-11 22h22v80h-22z','#9a9ca2',[o.W*.18,o.H*.78],[x,y],300,720);boom(x,y,'#dfe8ff');uCrack(x-150*k,y+20,x+150*k,y-20)?.animate([{opacity:1},{opacity:0}],{duration:600,fill:'forwards'});return res}
async function fxBolt(){const res=spRes('in_bolt');if(REDUCED)return res;const{x,y,k}=spot();
  for(let n=0;n<3;n++){let px=x+(n-1)*130*k,py=-30,d=`M${px} ${py}`;for(let i=1;i<=7;i++){px+=(x-px)/(8-i)+(i<7?(rnd()-.5)*80:0);py=-30+(y+30)*i/7;d+=` L${px.toFixed(0)} ${py.toFixed(0)}`}
    const g=usv('g',{});usv('path',{d,fill:'none',stroke:'#7fb4ff','stroke-width':16,opacity:.5,filter:'url(#ugl)'},g);usv('path',{d,fill:'none',stroke:'#f4f9ff','stroke-width':4},g);
    g.animate([{opacity:1},{opacity:.2,offset:.3},{opacity:1,offset:.5},{opacity:0}],{duration:320,fill:'forwards'});setTimeout(()=>g.remove(),340);boom(x,y,'#bcd8ff',8);await wait(90)}
  return res}
async function fxSpear(){const res=spRes('in_spear');if(REDUCED)return res;const{o,x,y}=spot();
  await fly('M70 0L30 -16L34 -4L-150 -4L-150 4L34 4L30 16Z','#d9dbe0',[-160,y+40],[x,y],170,0);uSlash(-60,y+40,o.W+60,y-60,10,70,'#ffffff','#ffd98f',450);boom(x,y,'#ffe2a8',26);
  for(let i=0;i<6;i++){const a=i/6*6.28+rnd();uSlash(x,y,x+Math.cos(a)*230,y+Math.sin(a)*230,6,90,'#fff4da','#ffcf86',320)}return res}
async function fxMount(){const res=spRes('in_mount');if(REDUCED)return res;const{o,x,y}=spot();
  $('#ultShade').classList.add('on');await wait(260);$('#ultShade').classList.remove('on');
  uSlash(x-20,-60,x+10,o.H+60,34,120,'#ffffff','#ff9a5a',900);try{sfx('cleave')}catch(e){}await wait(120);shatterBG([[x-20,-60,x+10,o.H+60]],x,y,46,420);boom(x,y,'#ffc890',22);await wait(200);return res}
async function fxSpace(){const res=spRes('in_space');if(REDUCED)return res;const{o,x,y}=spot(),ln=[[x-700,y-260,x+700,y+200],[x-700,y+240,x+700,y-220],[x-800,y+20,x+800,y-40]];
  $('#ultShade').classList.add('on');await wait(260);$('#ultShade').classList.remove('on');
  for(const[a,b,c,d]of ln){uSlash(a,b,c,d,12,60,'#ffffff','#b9a0ff',600);try{sfx('slashEx',1)}catch(e){}await wait(110)}
  shatterBG(ln,x,y,30,460);boom(x,y,'#d8ccff',20);await wait(220);return res}
Object.assign(SPX,{in_throw:fxThrow,in_bolt:fxBolt,in_spear:fxSpear,in_mount:fxMount,in_space:fxSpace});

/* ---------- 수르트의 턴 ---------- */
/* ??? 카드 한 장을 화면 가운데에 */
async function show(){const o=L[S.orient],d=add('div','','???',`position:absolute;left:${o.W/2-130}px;top:${o.H*.2}px;width:260px;height:370px;z-index:30;display:flex;align-items:center;justify-content:center;font:900 76px var(--f-serif);letter-spacing:.08em;color:#ffd2a0;background:#121012;border:4px solid #b9512f;box-shadow:0 0 50px #ff5a2a99;pointer-events:none`);
  try{sfx('warn')}catch(e){}d.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:1,transform:'scale(1.04)',offset:.8},{opacity:0,transform:'scale(1.3)'}],{duration:900,fill:'forwards'});await wait(900);d.remove()}
const hold=(el,kf,o)=>{const a=el.animate(kf,{fill:'forwards',...o});a.id='intro';return a};
async function surtrTurn(){
  const me=I,C=S.C;if(!me||me.ph!=='fight'||S.busy||C.phase!=='player')return;me.ph='surtr';
  const ok=()=>I===me;S.busy=true;C.phase='enemy';fbTipHide();
  add('div','','','position:absolute;inset:0;z-index:25');/* 손대지 못하게 */
  refill(C);renderCombat();await wait(500);if(!ok())return;
  /* 1 — 보관함이 열리고 장비가 사라지고, 카드가 녹아내림 */
  await show();if(!ok())return;openGearBag();await wait(800);if(!ok())return;
  for(const s of['rh','lh','body']){const el=document.querySelector(`#modal [data-gs="${s}"]`);if(el){hold(el,[{opacity:1,filter:'none'},{opacity:1,filter:'brightness(3) sepia(1)',offset:.35},{opacity:0,filter:'blur(8px)',transform:getComputedStyle(el).transform+' translateY(40px)'}],{duration:600});try{sfx('shatter',.6)}catch(e){}}await wait(520);if(!ok())return}
  await wait(400);if(!ok())return;closeModal();
  document.querySelectorAll('#hand .card').forEach((el,i)=>{const t=el.style.transform;hold(el,[{transform:t,filter:'none',opacity:1},{transform:t+' translateY(30px) scale(1.04,.85)',filter:'brightness(1.6) sepia(1) saturate(4)',opacity:1,offset:.35},{transform:t+' translateY(330px) scale(.7,1.7) skewX(9deg)',filter:'brightness(.5) sepia(1) saturate(5) blur(7px)',opacity:0}],{duration:1500,delay:i*110,easing:'cubic-bezier(.5,0,.8,.6)'})});
  await wait(2300);if(!ok())return;
  /* 2 — 레바테인이 묠니르 모양이 되어 날아옴 */
  await show();if(!ok())return;const o=L[S.orient],W=o.W,H=o.H;
  const sv=(body,css)=>{const d=add('div','','',`position:absolute;left:${W/2-150}px;top:${H/2-200}px;width:300px;height:400px;z-index:28;pointer-events:none;filter:drop-shadow(0 0 22px #ff6a30);${css||''}`);d.innerHTML=`<svg viewBox="-150 -200 300 400" width="300" height="400">${body}</svg>`;return d};
  const sw=sv('<path d="M-16 -190L0 -200L16 -190L12 80H-12Z" fill="#e8e2da"/><path d="M0 -180V70" stroke="#ff6a30" stroke-width="7"/><path d="M-56 80h112v20H-56zM-10 100h20v80h-20z" fill="#8b8d93"/>'),
    hm=sv('<path d="M-105 -150H105V-30H-105Z" fill="#8b8d93"/><path d="M-80 -118H80M-80 -64H80" stroke="#ff6a30" stroke-width="7"/><path d="M-17 -30H17V170H-17Z" fill="#6b6d73"/>','opacity:0');
  hold(sw,[{opacity:0},{opacity:1}],{duration:300});await wait(800);if(!ok())return;
  hold(sw,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.3,.5)'}],{duration:450});hold(hm,[{opacity:0,transform:'scale(.6,1.4)'},{opacity:1,transform:'scale(1)'}],{duration:450});uFlash(.4,200);await wait(850);if(!ok())return;
  hold(hm,[{opacity:1,transform:'rotate(0) scale(1)'},{opacity:1,transform:'rotate(-35deg) scale(.8)',offset:.3},{opacity:1,transform:'rotate(330deg) scale(5)'}],{duration:620,easing:'cubic-bezier(.6,0,1,.6)'});
  await wait(620);if(!ok())return;sw.remove();hm.remove();uFlash(.8,260);shake(2);try{sfx('ultHit')}catch(e){}await wait(700);if(!ok())return;
  /* 3 — 화면의 UI가 모두 사라지고, 검을 들어 올렸다가 내려침. 닿기 직전에 멈춤 */
  await show();if(!ok())return;
  const keep=new Set([$('#bg'),$('#enemy'),$('#fx'),$('#usvg'),$('#blk'),...me.els]);
  const gone=[...stage.children].filter(e=>!keep.has(e)&&!e.contains($('#enemy'))&&!e.contains($('#bg')));
  const cui=$('#cui');if(cui&&cui.contains($('#enemy')))gone.push(...[...cui.children].filter(e=>e!==$('#enemy')));
  gone.forEach((e,i)=>hold(e,[{opacity:1},{opacity:0}],{duration:500,delay:i*40}));
  ['#eplate','#foebar','#foefigs .ufoe small'].forEach(q=>{const e=$(q);if(e)hold(e,[{opacity:1},{opacity:0}],{duration:400})});
  const dim=add('div','','','position:absolute;inset:0;z-index:2;pointer-events:none;background:#000;opacity:0');$('#enemy').before(dim);hold(dim,[{opacity:0},{opacity:.6}],{duration:1200});
  await wait(900);if(!ok())return;const sword=$('#sSword');try{sfx('rise')}catch(e){}if(sword)sword.style.transform='rotate(176deg)';
  await wait(1700);if(!ok())return;
  const bl=add('div','','',`position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:29;pointer-events:none;overflow:hidden`);
  bl.innerHTML=`<svg viewBox="-500 0 1000 900" preserveAspectRatio="xMidYMin slice" width="${W}" height="${H}"><g id="iBlade" style="transform-origin:0 0"><path d="M-22 -500L22 -500L150 520L0 800L-150 520Z" fill="#dfe0e4"/><path d="M22 -500L150 520L0 800V-500Z" fill="#a9abb2"/><path d="M0 -500V720" stroke="#ff7a45" stroke-width="14"/></g></svg>`;
  const bg=bl.querySelector('#iBlade');
  /* 끝까지 가지 않고 코앞에서 그대로 멈춤 */
  if(sword)sword.style.opacity=0;try{sfx('cleave')}catch(e){}hold(bg,[{transform:'translateY(-900px) scale(.2)'},{transform:'translateY(-40px) scale(1.05)'}],{duration:240,easing:'cubic-bezier(.7,0,1,1)'});
  await wait(2100);if(!ok())return;
  const bk=add('div','','','position:absolute;inset:0;z-index:35;background:#040508');await wait(700);if(!ok())return;bk.remove();finish();
}
return{run,finish,get on(){return!!I}};
})();
