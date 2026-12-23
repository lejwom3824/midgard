"use strict";
/* ================= 첫 전투 =================
   따로 떨어진 튜토리얼은 없음. 처음 오르는 판(쉬움 · 특성 없음)의 1막 전투가 튜토리얼을 겸함
   조작을 잠그지 않음: 전투 상태를 보고 지금 할 만한 행동 하나를 한 줄로 띄우고, 그 행동을 하면 사라짐
   이 전투에서만: 1~3턴 내 패와 적의 첫 두 패 고정, 내 첫 공격과 적의 첫 공격은 반드시 적중, 체력은 1 밑으로 내려가지 않음 */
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
function climbStart(){fbMigrate();endTitleScene();if(fbGet()==='1')return transition(showClimbPrep);slotStart(fbFirstRun)}
function fbHero(){const h=rollHero('easy');h.fate='pick';h.traits=[];h.deck=START_DECK.map(x=>x.slice());return h}
let fbGone=false;
function fbFirstRun(){if(fbGone)return;fbGone=true;closeModal();lightRise(()=>{fbGone=false;S.carry=null;S.run=newRun(fbHero());S.run.flags.fb=1;S.hero=null;fbSet('on');showMap()})}
/* 게임 외 → 첫 전투 다시 하기 — 저장하지 않는 연습 판(demo) */
function fbReplay(){closeModal();endTitleScene();const r=S.run=newRun(fbHero());S.hero=null;r.demo=1;Object.assign(r.flags,{fb:1,cutOpen:1});r.at={kind:'combat',enemy:makeEnemy('priest')};transition(resumeAt)}
function fbLeave(){if(S.C)S.C.over=true;S.run=null;S.C=null;S.busy=false;hideCombatUI();transition(()=>showTitle({menu:true}))}

/* 정해 둔 패 — 적은 오른쪽부터 냄 */
const FB_HANDS={1:['slash','slash','slash','guard','breath'],2:['slash','slash','guard','guard','gasp'],3:['slash','slash','slash','guard','guard','breath']};
const FB_FOE=['막기','강타','말뿐인 저주','강타','강타', '막기','말뿐인 저주','강타','막기','강타'],FB_HP=300;
function fbSetup(C){const E=C.E,r=S.run;C.fb={n:0,done:{},shown:{}};C.noFlee=true;
  Object.assign(E,{lv:1,atk:STR(1),def:STR(1),maxHp:FB_HP,hp:FB_HP,block:0,fixDeck:FB_FOE,fixAp:6,fdeck:null,fdisc:[],hand:[]});
  let hp=r.hp;Object.defineProperty(r,'hp',{enumerable:true,configurable:true,get(){return hp},set(v){hp=S.C===C&&!C.over?Math.max(1,v):v}})}
/* 턴 시작 드로우 전에 뽑을 순서를 맞춤 */
function fbTurn(C){const h=C.fb&&FB_HANDS[C.turn];if(!h)return;const got=[];
  for(const id of h)for(const P of[C.draw,C.disc]){const i=P.findIndex(c=>c.id===id);if(i>=0){got.push(P.splice(i,1)[0]);break}}
  C.draw.push(...got.reverse())}
/* 첫 공격은 반드시 적중 — side: me 내 공격, foe 적의 공격 */
function fbSure(side){const F=S.C&&S.C.fb;if(!F||F[side])return false;return F[side]=true}
/* 이김: 첫 판이면 그대로 보상으로, 다시 하기면 메뉴로. true면 보상 없이 끝 */
function fbWin(C){const r=S.run;fbTipHide();if(!r.demo){delete r.flags.fb;fbSet('1');return false}
  $('#enemy').classList.add('dead');setTimeout(()=>{if(S.C===C)fbLeave()},REDUCED?100:1100);return true}

/* ---- 안내 다섯 줄 ---- */
const fbBar=()=>$('#ppanel .gapbar')||$('#gapLane');
const fbEl=id=>{if(!S.C)return null;for(const el of handEls.values()){const c=el._uids&&S.C.hand.find(x=>x.uid===el._uids[0]);if(c&&c.id===id&&!canPlay(c))return el}return null};
const FB_STEPS=[
  {k:'atk',t:'카드를 적에게 끌어 놓으세요',el:()=>fbEl('slash'),to:()=>$('#eplate')},
  {k:'gap',t:'카드를 낼 때마다 적이 다가옵니다',el:()=>S.C.fb.n>0&&S.C.energy>0?fbBar():null},
  {k:'look',t:'적을 눌러 다음 카드를 보세요',el:()=>S.C.fb.n>0?$('#eplate'):null,tap:1},
  {k:'def',t:'공격이 옵니다. 막기를 내세요',el:()=>(S.C.E.hand||[]).some(n=>actType(n)==='atk')?fbEl('guard'):null,to:()=>$('#ppanel .pp-hp')||$('#ppanel')},
  {k:'end',t:'불씨를 다 썼다면 턴 종료',el:()=>S.C.energy<=0?$('#endTurn'):null,tap:1}];
const fbNow=F=>FB_STEPS.find(s=>!F.done[s.k]&&s.el());
/* 전투에서 일어난 일 — atk 공격 카드, def 방어 카드, play 카드 한 장, foe 적 상태창, end 턴 종료 */
function fbEv(ev){const F=S.C&&S.C.fb;if(!F)return;const D=F.done;
  if(ev==='play'){F.n++;if(F.shown.gap)D.gap=1}
  else if(ev==='foe'){D.look=1;if(F.shown.gap)D.gap=1}
  else if(ev==='end'){if(F.shown.end||F.shown.look)D.look=1;if(F.n)D.gap=1;if(F.shown.end)D.end=1}
  else D[ev]=1}

/* ---- 처음 마주칠 때 한 번 ---- */
const ONCE={store:['보관함에서 덱에 넣어야 쓸 수 있습니다',()=>$('#prepBtn')],multi:['카드를 놓은 적이 맞습니다',()=>$('#foefigs .ufoe')||$('#eplate')],ult:['눈이 빛나면 궁극기가 옵니다',()=>$('#eplate')],hammer:['둔기는 가까울 때만 공격할 수 있습니다',()=>fbBar()]};
let ONCE_Q=[],ONCE_AT=0;
function onceTip(k){const r=S.run;if(!r||r.train||r.demo||(S.C&&S.C.fb)||SET.sitTut===false||onceSeen()[k]||ONCE_Q.some(x=>x.k===k))return;ONCE_Q.push({k,scr:S.screen,C:S.C})}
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
  b.innerHTML=`<i class="ft-r" style="left:${r.x-p}px;top:${r.y-p}px;width:${r.w+p*2}px;height:${r.h+p*2}px"></i>${q?`<i class="ft-f drag" style="left:${cx}px;top:${cy}px;--dx:${q.x+q.w/2-cx}px;--dy:${q.y+q.h/2-cy}px">${FB_FINGER}</i>`:o.tap?`<i class="ft-f tap" style="left:${cx}px;top:${cy}px">${FB_FINGER}</i>`:''}<div class="ft-t" style="font-size:${Math.max(21,16/(S.scale||1))}px">${t}</div>`;/* 작은 화면에서도 실제 16px 이상 */
  const m=b.lastChild,mw=m.offsetWidth,mh=m.offsetHeight,top=S.orient==='port'&&S.screen==='combat'&&cy>H*.5&&el.id!=='endTurn'?Math.min(r.y,fbRect($('#ppanel')).y):r.y/* 세로: 내 체력을 가리지 않게 */,up=top-p-mh-10,dn=r.y+r.h+p+10;
  m.style.left=clamp(cx-mw/2,16,W-mw-16)+'px';m.style.top=clamp(cy>H*.5&&up>64||dn+mh>H-12?up:dn,64,H-mh-12)+'px'}
/* 창이 떠 있거나 카드를 끄는 중이거나 연출 중이면 숨김 */
setInterval(()=>{const C=S.C,fight=S.screen==='combat';
  if(!$('#modal').hidden||!$('#veil').hidden||$('#cutlayer')||drag||S.modalLock||(fight&&(!C||C.over||S.busy||C.phase!=='player'||C.select||SET.auto)))return fbTipHide();
  if(fight&&C.fb){const s=fbNow(C.fb);if(!s)return fbTipHide();C.fb.shown[s.k]=1;return fbTip(s.t,s.el(),{to:s.to&&s.to(),tap:s.tap})}
  while(ONCE_Q.length&&(ONCE_Q[0].scr!==S.screen||ONCE_Q[0].C!==C)){ONCE_Q.shift();ONCE_AT=0}
  const q=ONCE_Q[0];if(!q)return fbTipHide();const el=ONCE[q.k][1]();if(!el)return fbTipHide();
  if(!ONCE_AT){ONCE_AT=Date.now();onceMark(q.k)}fbTip(ONCE[q.k][0],el)},150);

/* 게임 외 — 첫 전투 다시 하기 · 연계 · 저장 기록 · 패치 내역 (훈련장 · 보관함 없음, 새 기획서) */
function openOutMenu(){const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div class="ptitle">게임 외</div><button class="btn-ghost" id="ogX">닫기</button></div><div class="choices">
    <button class="choice" id="mTut"><b>첫 전투 다시 하기</b><span>공격 · 거리 · 방어를 다시 익힌다</span></button>
    <button class="choice" id="mLinks"><b>연계</b><span>${Object.keys(linkSeen()).length?`${Object.keys(linkSeen()).length}개 발견`:'아직 발견한 연계가 없다'}</span></button>
    <button class="choice" id="mSlots"><b>저장 기록</b><span>${slotCount()?wlSub():'저장 기록이 없다'}</span></button>
    <button class="choice" id="mPatch"><b>패치 내역</b><span>${PATCH[0][0]}</span></button>
    <button class="choice" id="mCred"><b>소리 출처</b><span>효과음을 만든 사람들</span></button>
    <button class="choice" id="mDev"><b>개발자 모드</b><span>체력 · 돈 · 불씨 · 적 체력</span></button></div></div>`;
  $('#mSlots').onclick=()=>openSlots('manage',openOutMenu);$('#mPatch').onclick=()=>openPatch(openOutMenu);$('#mDev').onclick=()=>{S.devBack=openOutMenu;openDevMenu()};
  $('#mCred').onclick=openCredits;$('#ogX').onclick=closeModal;$('#mTut').onclick=fbReplay;$('#mLinks').onclick=()=>{closeModal();openLinks(openOutMenu)}}
/* 소리 출처 — 받아 쓴 효과음의 제목 · 만든 사람 · 라이선스 (CC BY 는 표기가 조건) */
function openCredits(){const m=$('#modal');m.hidden=false;const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  m.innerHTML=`<div class="panel" style="width:min(640px,100%)"><div class="maphead"><div class="ptitle">소리 출처</div><button class="btn-ghost" id="crX">돌아가기</button></div><div class="choices">${SFX_CREDIT.map(c=>`<div class="choice" style="cursor:default"><b>${esc(c[0])}</b><span>“${esc(c[1])}” — ${esc(c[2])} · ${esc(c[3])} · ${esc(c[4])}</span></div>`).join('')}</div></div>`;$('#crX').onclick=openOutMenu}
