"use strict";
/* ================= 첫 전투 =================
   0장(js/52-ch0.js) 안에서 라피에와 대련 → 시작 화면 → 첫 판(쉬움 · 특성 없음): 떨어짐 → 오프닝 → 1막 성직자
   라피에 대련: 공격 · 막기 · 숨 고르기 · 숨 몰아쉬기 · 거리 · 적 카드 보기 · 턴 종료. 승패 · 보상 · 저장 없음
   1막 성직자: 안내 없는 첫 실전. 노여움 · 낙인은 걸리는 순간 한 줄 (ONCE)
   조작을 잠그지 않음: 전투 상태를 보고 지금 할 만한 행동 하나를 띄우고, 그 행동을 하면 사라짐 */
const FB_KEY='midgard-n1-first-v1',ONCE_KEY='midgard-n1-once-v1';/* FB_KEY: 없음 = 처음, on = 첫 판 진행 중, 1 = 끝남 */
let FB_MEM=null;/* 저장이 막힌 브라우저에서는 켜 둔 동안만 기억 */
const fbGet=()=>{try{return localStorage.getItem(FB_KEY)}catch(e){return FB_MEM}},fbSet=v=>{FB_MEM=v;try{localStorage.setItem(FB_KEY,v)}catch(e){}};
const onceSeen=()=>{try{return JSON.parse(localStorage.getItem(ONCE_KEY)||'{}')||{}}catch(e){return{}}};
const onceMark=k=>{try{const o=onceSeen();o[k]=1;localStorage.setItem(ONCE_KEY,JSON.stringify(o))}catch(e){}};
/* 예전 튜토리얼 기록 옮기기 — 이미 해 본 사람에게는 첫 판이 다시 나오지 않음 */
function fbMigrate(){try{const g=k=>localStorage.getItem(k);
  if(fbGet()==null&&(g('midgard-n1-basic-v1')==='1'||g('midgard-n1-tbask-v1')==='no'||slotCount()>0||keepCards().length))fbSet('1');
  const s=JSON.parse(g('midgard-n1-sit-v1')||'{}')||{};for(const[a,b]of[['1-3','store'],['1-4','multi'],['1-6','ult']])if(s[a])onceMark(b);
  for(const k of['midgard-n1-basic-v1','midgard-n1-sit-v1','midgard-n1-tutdone-v2','midgard-n1-tbask-v1','midgard-n1-guide-talent-v1'])localStorage.removeItem(k)}catch(e){}}

/* 세계수 등반 — 처음이면 난이도 · 특성 화면 없이 바로 도입 장면으로 */
function climbStart(){fbMigrate();if(CH0.first())return CH0.begin();/* 0장을 중간에 나갔으면 0장부터 */if(fbGet()==='1')endTitleScene();if(fbGet()==='1')return transition(showClimbPrep);slotStart(fbFirstRun)}
function fbHero(){const h=rollHero('easy');h.fate='pick';h.traits=[];h.deck=START_DECK.map(x=>x.slice());return h}
let fbGone=false;
function fbFirstRun(){if(fbGone)return;fbGone=true;closeModal();lightRise(()=>{fbGone=false;fbSet('on');CH0.fall(fbRealRun)})}
/* 떨어진 뒤 — 오프닝부터 진짜 판 */
function fbRealRun(){S.C=null;S.busy=false;hideCombatUI();S.carry=null;S.run=newRun(fbHero());S.run.flags.fb=1;S.hero=null;showMap()}
/* 튜토리얼 → 라피에와 대련 — 저장하지 않는 연습 판(demo) */
function fbReplay(){closeModal();endTitleScene();transition(()=>sparStart(true))}
/* from: true = 튜토리얼에서 대련만, 'ch0' = 0장 */
function sparStart(from){const r=S.run=newRun(fbHero());S.hero=null;r.demo=1;Object.assign(r.flags,{fb:1,cutOpen:1,sparFrom:from==='ch0'?'ch0':'tut'});r.at={kind:'combat',enemy:makeEnemy('rapie')};resumeAt()}
function fbLeave(){if(S.C)S.C.over=true;S.run=null;S.C=null;S.busy=false;hideCombatUI();transition(()=>showTitle({menu:true}))}

/* 정해 둔 패 — 적은 오른쪽부터 냄 */
const FB_HANDS={1:['slash','slash','slash','guard','breath'],2:['slash','slash','guard','guard','gasp'],3:['slash','slash','slash','guard','guard','breath']};
/* 첫 턴: 말뿐인 저주 → 강타, 둘째 턴: 파문 선고 → 강타 */
const FB_FOE=['막기','강타','강타','강타','말뿐인 저주', '막기','강타','말뿐인 저주','강타','파문 선고'],FB_HP=300;
/* 라피에 — 첫 공격은 반드시 회피, 그다음부터 반드시 적중 */
ENEMY.rapie={name:'라피에',sub:'노르드교',tier:'normal',lv:1,hp1:FB_HP,acc:55,eva:55,ap:[6,6],art:'cultist',deck:{'어설픈 베기':1,'막기':1},passives:[]};ENEMY_IMG.rapie=ENEMY_IMG.cultist;
const SPAR_HANDS={1:['slash','slash','slash','guard','guard'],n:['slash','guard','guard','breath','gasp']},SPAR_FOE={1:['어설픈 베기'],n:['막기','어설픈 베기']};
const SPAR_SAY={start:'칼 쥐는 법은 기억하지?',atk:'좋아 아직 안 까먹었네',idle:'그렇게 숨만 고르고 있으면 언제 공격당할지 모른다?',miss:'아직 피하는 건 잘하네',warn:'공격할게 막아봐',guard:'방어도 무난하게 잘하고',end:'오늘은 여기까지 할까?'};
function fbSetup(C){const E=C.E,r=S.run;C.fb={n:0,done:{},shown:{}};C.noFlee=true;
  Object.assign(E,{lv:1,atk:STR(1),def:STR(1),mid:true,maxHp:FB_HP,hp:FB_HP,block:0,fixDeck:FB_FOE,fixAp:6,fdeck:null,fdisc:[],hand:[]});
  if(E.key==='rapie'){Object.assign(C.fb,{spar:true,foe:true,said:{},q:[],qAt:0,atkT:0});E.fixDeck=null;E.fixHands=SPAR_FOE;E.trAtk='miss';let eh=FB_HP;Object.defineProperty(E,'hp',{enumerable:true,configurable:true,get(){return eh},set(v){eh=Math.max(1,v)}})}
  let hp=r.hp;Object.defineProperty(r,'hp',{enumerable:true,configurable:true,get(){return hp},set(v){hp=S.C===C&&!C.over?Math.max(1,v):v}})}
/* 턴 시작 드로우 전에 뽑을 순서를 맞춤 */
function fbTurn(C){const F=C.fb,h=F&&(F.spar?SPAR_HANDS[C.turn]||SPAR_HANDS.n:FB_HANDS[C.turn]);if(!h)return;const got=[];
  /* 첫 실전 셋째 턴: 낙인이 찍힌 카드가 반드시 손에 옴 */
  if(!F.spar&&C.brand.length)for(const P of[C.draw,C.disc]){const i=P.findIndex(c=>C.brand.includes(c.uid));if(i>=0){got.push(P.splice(i,1)[0]);break}}
  for(const id of h)for(const P of[C.draw,C.disc]){const i=P.findIndex(c=>c.id===id);if(i>=0){got.push(P.splice(i,1)[0]);break}}
  C.draw.push(...got.reverse())}
/* 첫 공격은 반드시 적중 — side: me 내 공격, foe 적의 공격 */
function fbSure(side){const F=S.C&&S.C.fb;if(!F||F[side])return false;return F[side]=true}
/* 이김: 첫 판의 첫 실전이 끝남. 보상은 그대로 */
function fbWin(C){const r=S.run;fbTipHide();delete r.flags.fb;fbSet('1');return false}

/* ---- 라피에 대련 ---- */
function sparSay(F,k){if(F.said[k])return;F.said[k]=1;F.q.push(SPAR_SAY[k])}
function sparTalk(F){if(!F.q.length||Date.now()<F.qAt)return;F.qAt=Date.now()+2700;battleSay(F.q.shift(),'spar')}
/* 배울 것을 다 했거나 6턴이 지나면 라피에가 멈춤 */
function sparTick(C){const F=C.fb,D=F.done;if(C.over)return;
  if(C.phase==='player'&&!S.busy&&!C.select){if(C.turn===1)sparSay(F,'start');else if(!D.guard)sparSay(F,'warn');
    if(D.atk&&D.guard&&D.breath&&D.gasp||C.turn>6)return sparEnd(C)}
  sparTalk(F)}
async function sparEnd(C){C.over=true;C.phase='over';fbTipHide();renderCombat();const F=C.fb;while(S.C===C&&(F.q.length||Date.now()<F.qAt)){sparTalk(F);await wait(200)}
  if(S.C!==C)return;battleSay(SPAR_SAY.end,'spar');await wait(2700);if(S.C!==C)return;if(S.run.flags.sparFrom==='ch0')return CH0.after();fbLeave()}

/* ---- 대련 안내 — 라피에의 말이 있는 것(공격 · 막기)은 짚어 주기만 함 ---- */
const fbBar=()=>$('#ppanel .gapbar')||$('#gapLane');
const fbEl=id=>{if(!S.C)return null;for(const el of handEls.values()){const c=el._uids&&S.C.hand.find(x=>x.uid===el._uids[0]);if(c&&c.id===id&&!canPlay(c))return el}return null};
const FB_STEPS=[
  {k:'atk',t:'',el:()=>fbEl('slash'),to:()=>$('#eplate')},
  {k:'gap',t:'카드를 낼 때마다 적이 다가옵니다',el:()=>S.C.fb.n>0&&S.C.energy>0?fbBar():null},
  {k:'look',t:'적을 눌러 다음 카드를 보세요',el:()=>S.C.fb.n>0?$('#eplate'):null,tap:1},
  {k:'def',t:'',el:()=>S.C.turn>1&&(S.C.E.hand||[]).some(n=>actType(n)==='atk')?fbEl('guard'):null,to:()=>$('#ppanel .pp-hp')||$('#ppanel')},
  {k:'breath',t:'숨 고르기: 카드를 1장 뽑습니다',el:()=>fbEl('breath'),to:()=>$('#ppanel')},
  {k:'gasp',t:'숨 몰아쉬기: 1장을 버리고 불씨를 1 얻습니다',el:()=>fbEl('gasp'),to:()=>$('#ppanel')},
  {k:'end',t:'불씨를 다 썼다면 턴 종료',el:()=>S.C.energy<=0?$('#endTurn'):null,tap:1}];
const fbNow=F=>FB_STEPS.find(s=>!F.done[s.k]&&s.el());
/* 전투에서 일어난 일 — atk 공격 카드, def 방어 카드, play 카드 한 장, foe 적 상태창, miss 적의 공격이 빗나감, guard 적의 공격을 막음, end 턴 종료 */
function fbEv(ev,id){const F=S.C&&S.C.fb;if(!F||!F.spar)return;const D=F.done,C=S.C;
  if(ev==='play'){F.n++;if(F.shown.gap)D.gap=1;if(id==='breath'||id==='gasp')D[id]=1;if(id==='breath')sparSay(F,'idle')}
  else if(ev==='atk'){D.atk=1;F.atkT=C.turn;sparSay(F,'atk')}
  else if(ev==='def'){if(C.turn>1)D.def=1}
  else if(ev==='miss'){C.E.trAtk='sure';sparSay(F,'miss')}
  else if(ev==='guard'){D.guard=1;sparSay(F,'guard')}
  else if(ev==='foe'){D.look=1;if(F.shown.gap)D.gap=1}
  else if(ev==='end'){if(F.atkT!==C.turn)sparSay(F,'idle');if(F.shown.end||F.shown.look)D.look=1;if(F.n)D.gap=1;if(F.shown.end)D.end=1}
  else D[ev]=1}

/* ---- 처음 마주칠 때 한 번 ---- */
const ONCE={store:['보관함에서 덱에 넣어야 쓸 수 있습니다',()=>$('#prepBtn')],multi:['카드를 놓은 적이 맞습니다',()=>$('#foefigs .ufoe')||$('#eplate')],ult:['눈이 빛나면 궁극기가 옵니다',()=>$('#eplate')],hammer:['둔기는 가까울 때만 공격할 수 있습니다',()=>fbBar()],
  rage:[()=>`노여움: 다음 카드 위력 −${(S.C.rage||0)*10}`,()=>chipEl('#ppanel',/^노여움/)],
  brand:['낙인: 이번 전투 동안 이 카드의 불씨 +1',()=>{const B=S.C&&S.C.brand||[];for(const el of handEls.values())if(el._uids&&el._uids.some(u=>B.includes(u)))return el;return null}],
  buff:['버프가 생겼습니다. 누르면 효과를 볼 수 있습니다',()=>buffEl()]};
const chipEl=(box,re)=>[...document.querySelectorAll(box+' .chip')].find(x=>re.test(chipText(x)))||null;
/* 버프: 회피 · 위력 · 명중이 오르거나, 다음 턴 불씨 · 드로우가 늘거나, 거리 유지 — 나와 적 모두 */
const BUFF_RE=/회피 \+|위력 \+|명중률 \+|방어도 \+|^다음 턴 (불씨|드로우) \+|^거리 유지|^버팀/,buffEl=()=>chipEl('#ppanel',BUFF_RE)||chipEl('#echips',BUFF_RE);
/* 상태가 걸린 것을 보고 알림 (내 차례일 때) */
function onceState(C){if(C.rage)onceTip('rage');if(C.brand&&C.brand.length)onceTip('brand');if(!onceSeen().buff&&buffEl())onceTip('buff')}
let ONCE_Q=[],ONCE_AT=0;
function onceTip(k){const r=S.run;if(!r||r.train||r.demo||(S.C&&S.C.fb&&S.C.fb.spar)||SET.sitTut===false||onceSeen()[k]||ONCE_Q.some(x=>x.k===k))return;ONCE_Q.push({k,scr:S.screen,C:S.C})}
function onceCombat(C){if(C.fb||S.run.train)return;if(liveFoes().length>1)onceTip('multi');if(WCLS[S.run.weapon]==='둔기')onceTip('hammer')}
/* 읽을 틈(1.2초) 뒤 아무 행동이나 하면 사라짐 — 누른 것은 그대로 통함 */
document.addEventListener('pointerdown',()=>{if(ONCE_AT&&Date.now()-ONCE_AT>1200){ONCE_Q.shift();ONCE_AT=0;fbTipHide()}},true);

/* ---- 그리기 ---- */
const FB_FINGER='<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M14 4c0-2 1.5-3.5 3.5-3.5S21 2 21 4v18l2-1.5c1.6-1 3.6-.6 4.6 1l.4.6 1.6-1c1.6-.9 3.6-.4 4.5 1.2l.4.7 1-.4c1.8-.6 3.6.4 4.1 2.2.2.6.2 1.2.2 1.8v9c0 8-6 14-14 14h-2c-5 0-9-2.6-11.6-6.6L4 33c-1-1.6-.6-3.7 1-4.8 1.5-1 3.5-.7 4.6.7L14 34z" fill="#fff6e4" stroke="#3a2a18" stroke-width="2" stroke-linejoin="round"/></svg>';
function fbTipHide(){const b=$('#fbtip');if(b){b.hidden=true;b._k=''}}
const fbRect=el=>{const o=stage.getBoundingClientRect(),a=el.getBoundingClientRect(),sc=S.scale||1;return{x:(a.left-o.left)/sc,y:(a.top-o.top)/sc,w:a.width/sc,h:a.height/sc}};
function fbTip(t,el,o={}){const r=el&&fbRect(el);if(!r||r.w<2||r.h<2)return fbTipHide();
  let b=$('#fbtip');if(!b){b=document.createElement('div');b.id='fbtip';b.setAttribute('role','status');stage.appendChild(b)}
  const W=L[S.orient].W,H=L[S.orient].H,q=o.to&&fbRect(o.to),R=v=>Math.round(v/4)*4,key=[t,R(r.x),R(r.y),R(r.w),R(r.h),q?R(q.x)+','+R(q.y):'',W].join('|');b.hidden=false;if(b._k===key)return;b._k=key;
  const p=6,cx=r.x+r.w/2,cy=r.y+r.h/2;
  b.innerHTML=`<i class="ft-r" style="left:${r.x-p}px;top:${r.y-p}px;width:${r.w+p*2}px;height:${r.h+p*2}px"></i>${q?`<i class="ft-f drag" style="left:${cx}px;top:${cy}px;--dx:${q.x+q.w/2-cx}px;--dy:${q.y+q.h/2-cy}px">${FB_FINGER}</i>`:o.tap?`<i class="ft-f tap" style="left:${cx}px;top:${cy}px">${FB_FINGER}</i>`:''}${t?`<div class="ft-t" style="font-size:${Math.max(21,16/(S.scale||1))}px">${t}</div>`:''}`;/* 작은 화면에서도 실제 16px 이상 */
  if(!t)return;
  const m=b.lastChild,mw=m.offsetWidth,mh=m.offsetHeight,top=S.orient==='port'&&S.screen==='combat'&&cy>H*.5&&el.id!=='endTurn'?Math.min(r.y,fbRect($('#ppanel')).y):r.y/* 세로: 내 체력을 가리지 않게 */,up=top-p-mh-10,dn=r.y+r.h+p+10;
  m.style.left=clamp(cx-mw/2,16,W-mw-16)+'px';m.style.top=clamp(cy>H*.5&&up>64||dn+mh>H-12?up:dn,64,H-mh-12)+'px'}
/* 창이 떠 있거나 카드를 끄는 중이거나 연출 중이면 숨김 */
setInterval(()=>{const C=S.C,fight=S.screen==='combat';if(fight&&C&&C.fb&&C.fb.spar)sparTick(C);
  if(!$('#modal').hidden||!$('#veil').hidden||$('#cutlayer')||drag||S.modalLock||(fight&&(!C||C.over||S.busy||C.phase!=='player'||C.select||SET.auto)))return fbTipHide();
  if(fight&&C.fb&&C.fb.spar){const s=fbNow(C.fb);if(!s)return fbTipHide();C.fb.shown[s.k]=1;return fbTip(s.t,s.el(),{to:s.to&&s.to(),tap:s.tap})}
  if(fight)onceState(C);
  while(ONCE_Q.length&&(ONCE_Q[0].scr!==S.screen||ONCE_Q[0].C!==C)){ONCE_Q.shift();ONCE_AT=0}
  if(ONCE_AT&&ONCE_Q[0]&&!ONCE[ONCE_Q[0].k][1]()){ONCE_Q.shift();ONCE_AT=0}/* 짚던 것이 사라짐 */
  if(!ONCE_AT){const i=ONCE_Q.findIndex(x=>x.scr===S.screen&&x.C===C&&ONCE[x.k][1]());if(i>0)ONCE_Q.unshift(ONCE_Q.splice(i,1)[0])}/* 지금 짚을 수 있는 것부터 */
  const q=ONCE_Q[0];if(!q)return fbTipHide();const el=ONCE[q.k][1]();if(!el)return fbTipHide();const t=ONCE[q.k][0];
  if(!ONCE_AT){ONCE_AT=Date.now();onceMark(q.k)}fbTip(typeof t==='function'?t():t,el)},150);

/* 튜토리얼 — 0장 다시 플레이 · 라피에와 대련. 끝나면 시작 화면 */
function openTutMenu(){const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div class="ptitle">튜토리얼</div><button class="btn-ghost" id="tuX">닫기</button></div><div class="choices">
    <button class="choice" id="tuCh0"><b>0장 다시 플레이</b><span>배식부터 잠들 때까지</span></button>
    <button class="choice" id="tuSpar"><b>라피에와 대련</b><span>공격 · 막기 · 숨 고르기 · 거리</span></button></div></div>`;
  $('#tuX').onclick=closeModal;$('#tuCh0').onclick=()=>CH0.begin(true);$('#tuSpar').onclick=fbReplay}
/* 게임 외 — 연계 · 저장 기록 · 플레이 기록 · 패치 내역 (훈련장 · 보관함 없음, 새 기획서) */
function openOutMenu(){const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div class="ptitle">게임 외</div><button class="btn-ghost" id="ogX">닫기</button></div><div class="choices">
    <button class="choice" id="mLinks"><b>연계</b><span>${Object.keys(linkSeen()).length?`${Object.keys(linkSeen()).length}개 발견`:'아직 발견한 연계가 없다'}</span></button>
    <button class="choice" id="mSlots"><b>저장 기록</b><span>${slotCount()?wlSub():'저장 기록이 없다'}</span></button>
    <button class="choice" id="mLog"><b>플레이 기록</b><span>덱과 낸 카드를 코드로 복사하거나 붙여 넣어 봄</span></button>
    <button class="choice" id="mPatch"><b>패치 내역</b><span>${PATCH[0][0]}</span></button>
    <button class="choice" id="mCred"><b>소리 출처</b><span>효과음을 만든 사람들</span></button>
    <button class="choice" id="mDev"><b>개발자 모드</b><span>체력 · 돈 · 불씨 · 적 체력</span></button></div></div>`;
  $('#mSlots').onclick=()=>openSlots('manage',openOutMenu);$('#mPatch').onclick=()=>openPatch(openOutMenu);$('#mLog').onclick=()=>openPlayLog(openOutMenu);$('#mDev').onclick=()=>{S.devBack=openOutMenu;openDevMenu()};
  $('#mCred').onclick=openCredits;$('#ogX').onclick=closeModal;$('#mLinks').onclick=()=>{closeModal();openLinks(openOutMenu)}}
/* 소리 출처 — 받아 쓴 효과음의 제목 · 만든 사람 · 라이선스 (CC BY 는 표기가 조건) */
function openCredits(){const m=$('#modal');m.hidden=false;const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  m.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="maphead"><div class="ptitle">소리 출처</div><button class="btn-ghost" id="crX">돌아가기</button></div><div class="choices">${SFX_CREDIT.map(c=>`<div class="choice" style="cursor:default"><b>${esc(c[0])}</b><span>“${esc(c[1])}” — ${esc(c[2])} · ${esc(c[3])} · ${esc(c[4])}</span></div>`).join('')}</div></div>`;$('#crX').onclick=openOutMenu}
