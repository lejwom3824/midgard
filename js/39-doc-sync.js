"use strict";
/* ================= 새 기획서 맞춤 (12/20) =================
   카드 가격 · 회복 아이템 · 출혈 · 새 카드 · 번제 구도자 · 창비무파 카드 · 창무의 비급서 */


/* ---------- 출혈: 카드를 쓸 때마다 출혈 수치만큼 고정 피해, 그 뒤 +1 · 턴이 지나도 줄지 않음 · 회복 카드를 쓰면 그 피해 뒤 소멸 ---------- */
const HEAL_CARDS=new Set(['hardtack','weave']);
for(const k in CARDS)if(/회복/.test(CARDS[k].text||''))HEAL_CARDS.add(k);
function bleedGiveP(n){const C=S.C;if(!C||n<=0)return;C.pBleed=(C.pBleed||0)+n;fxAt('player',`출혈 +${n}`,'info');clog(`출혈 ${C.pBleed}`,'e')}
function bleedGiveE(E,n){if(!E||n<=0)return;E.bleed=(E.bleed||0)+n;fxAt('enemy',`출혈 +${n}`,'info');clog(`${E.name}: 출혈 ${E.bleed}`)}
function bleedTickP(){const C=S.C;if(!C||!(C.pBleed>0))return;pIndirect(C.pBleed,'출혈');
  if(HEAL_CARDS.has(C._lastUse)){C.pBleed=0;clog('출혈 소멸')}else C.pBleed++}
function bleedTickE(E){if(!E||!(E.bleed>0)||!alive(E))return;const n=Math.min(E.bleed,Math.max(0,E.hp-1));if(n>0){E.hp-=n;fxAt('enemy',`-${n}`,'dmg');clog(`${E.name}: 출혈 ${n}`)}E.bleed++}
if(typeof ST_SVG!=='undefined')ST_SVG.bleed='<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>';
if(typeof STATUS_INFO!=='undefined')STATUS_INFO.push([/^출혈/,'카드를 쓸 때마다 출혈 수치만큼 고정 피해 · 그 뒤 +1 · 턴이 지나도 줄지 않음 · 회복 카드를 쓰면 소멸']);
{const _fc=foeChipsOf;foeChipsOf=function(E){const out=_fc.apply(this,arguments);try{if(E&&E.bleed>0&&Array.isArray(out))out.push(stChip('bleed',`${E.bleed}`,`출혈 ${E.bleed}`,'steel'))}catch(e){}return out}}

/* 드러남 걸기 (내가 적에게 / 적이 나에게) */
function exposeE(E){const C=S.C;if(!E||!alive(E))return;const m=pmkOf(E);if(m.lv<=0){m.lv=1;m.setT=C.turn}m.expT=C.turn;m.hitT=C.turn;fxAt('enemy','드러남','info');clog(`${E.name} 드러남`)}
function exposeP(){const C=S.C,m=C.mk;if(m.lv<=0){m.lv=1;m.setT=C.turn}m.expT=C.turn;m.hitT=C.turn;fxAt('player','드러남','info');clog('드러남','e')}

/* ---------- 새 카드 ---------- */
Object.assign(CARDS,{
  e_drive:{name:'몰아세우기',cost:1,type:'atk',rar:'common',d:[A(45,60)],text:'위력 45~60\n적중 시 드러남, 출혈 3',flavor:'',onUse(hit){if(hit&&S.C.E&&alive(S.C.E)){exposeE(S.C.E);bleedGiveE(S.C.E,3)}}},
  e_push:{name:'밀어 넣기',cost:1,type:'atk',rar:'common',d:[A(50,70)],text:'위력 50~70',flavor:''},
  e_deep:{name:'깊게 찌르기',cost:2,type:'atk',rar:'adv',wpn:['검','창'],d:[A(120,160)],text:'위력 120~160\n적중 시 드러남',flavor:'',onUse(hit){if(hit)exposeE(S.C.E)}},
  u_ichthys:{name:'익투스',cost:5,type:'atk',rar:'ult',ult:1,d:[A(220,300)],get sure(){const C=S.C;return!!(C&&C.E&&pExpo(C.E))},text:'위력 220~300\n드러남 대상에게 필중',flavor:''},
  /* 노르드교 창비무파 — 제한된 값 */
  sp_mu:{name:'무영창',cost:1,type:'atk',rar:'hero',wpn:['창'],sure:true,d:[A(80,110)],text:'위력 80~110\n제한됨\n회피 불가',flavor:''},
  sp_hoe:{name:'회룡퇴',cost:1,type:'atk',rar:'hero',wpn:['창'],apPush:2,d:[A(60,80)],text:'위력 60~80\n제한됨\n적중 시 대상 남은 거리 +2',flavor:''},
  sp_pa:{name:'파진격',cost:2,type:'atk',rar:'hero',wpn:['창'],shatter:1,d:[A(130,170)],text:'위력 130~170\n제한됨\n파쇄',flavor:''},
  sp_gwan:{name:'관천창',cost:2,type:'atk',rar:'hero',wpn:['창'],d:[A(180,240)],text:'위력 180~240\n제한됨',flavor:''},
  sp_baek:{name:'백화난창',cost:3,type:'atk',rar:'hero',wpn:['창'],d:[A(45,60),A(45,60),A(45,60),A(45,60),A(45,60)],text:'위력 45~60\n제한됨\n5번 공격',flavor:''},
});
if(typeof ULT_GET!=='undefined')ULT_GET['익투스']='u_ichthys';

/* ---------- 카드 가격: 일반 500~700 · 고급 1000~1500 · 희귀 2000~3000 (기준점 + 특수능력 가산) ---------- */
{const BASE={common:[500,200],adv:[1000,500],rare:[2000,1000]},by={};
  for(const id of Object.keys(CARD_PRICE)){if(!CARDS[id]){delete CARD_PRICE[id];continue}const g=cardGrade(id);if(!BASE[g]){delete CARD_PRICE[id];continue}(by[g]=by[g]||[]).push(id)}
  for(const g in by){const a=by[g].sort((x,y)=>CARD_PRICE[x]-CARD_PRICE[y]||(x<y?-1:1)),[b,m]=BASE[g];a.forEach((id,i)=>{CARD_PRICE[id]=b+Math.round((a.length>1?i/(a.length-1):0)*m/50)*50})}
  Object.assign(CARD_PRICE,{n_check:1100,e_drive:650,e_push:500,e_deep:1250,sp_mu:4000,sp_hoe:4000,sp_pa:4500,sp_gwan:5000,sw_flurry:2600,sw_aim:1200,sp_gauge:1200,sp_long:1300,sp_baek:5000})}

/* ---------- 회복 아이템: 상점 판매 · 전투 안팎에서 사용 ---------- */
const ITEM={stew1:{n:'비트 스튜',heal:150,p:250,t:'체력 150 회복'},stew2:{n:'비프 스튜',heal:300,p:500,t:'체력 300 회복'},stew3:{n:'비비 스튜',heal:500,p:1000,t:'체력 500 회복 · 비트를 넣은 미트 스튜다'}};
function itemUse(i){const r=S.run,k=(r.items||[])[i],e=ITEM[k];if(!e)return;if(r.hp>=r.maxHp)return toast(e.n,'체력이 가득하다');
  r.items.splice(i,1);const fight=S.screen==='combat'&&S.C&&!S.C.over;
  if(fight)heal(e.heal);else{const a=Math.min(r.maxHp-r.hp,e.heal);r.hp+=a;toast(e.n,`체력 +${a}`)}
  try{save()}catch(x){}try{renderTop()}catch(x){}if(fight)try{renderCombat()}catch(x){}}
{const _ss=showShop;showShop=function(){_ss.apply(this,arguments);try{const r=S.run,box=document.querySelector('.shopmain');if(!box||!r||r.shop&&r.shop.free)return;
  const d=document.createElement('div');d.innerHTML=`<div class="ap-h">음식</div><div class="shopfood">${Object.keys(ITEM).map(k=>`<div class="sw-i"><b>${ITEM[k].n}</b><p>${ITEM[k].t}</p><button class="plate-btn" data-bi="${k}" ${r.gold<ITEM[k].p?'disabled':''}>구매 <span class="price">${money(ITEM[k].p)}</span></button></div>`).join('')}</div>`;
  box.appendChild(d);d.querySelectorAll('[data-bi]').forEach(b=>b.onclick=()=>{const e=ITEM[b.dataset.bi];if(r.gold<e.p)return;r.gold-=e.p;(r.items=r.items||[]).push(b.dataset.bi);toast(e.n,'장비 보관함으로');save();showShop()})}catch(e){}}}
/* 장비 보관함: 음식 칸 · 창무의 비급서 읽기 */
{const _og=openGearBag;openGearBag=function(){_og.apply(this,arguments);try{const r=S.run,m=$('#modal'),g=m.querySelector('.gb-g'),R=m.querySelector('.gb-r');if(!g||!R)return;
  (r.items||[]).forEach((k,i)=>{if(!ITEM[k])return;const b=document.createElement('button');b.className='gb-c'+(S.itemSel===i?' sel':'');b.innerHTML=`<b>음식</b><span>${ITEM[k].n}</span>`;b.onclick=()=>{S.itemSel=S.itemSel===i?null:i;S.gearSel=null;openGearBag()};const emp=[...g.children].find(x=>!x.textContent.trim());if(emp)g.insertBefore(b,emp);else g.appendChild(b)});
  if(S.itemSel!=null&&ITEM[(r.items||[])[S.itemSel]]&&!S.gearSel){const e=ITEM[r.items[S.itemSel]],t=document.createElement('div');t.className='gb-tip';t.innerHTML=`<h4>${e.n}</h4><p>${e.t}</p><button class="plate-btn" id="itUse">먹는다</button>`;R.appendChild(t);
    t.querySelector('#itUse').onclick=()=>{const i=S.itemSel;S.itemSel=null;itemUse(i);openGearBag()}}
  const sel=S.gearSel,tip=m.querySelector('.gb-tip');
  if(sel&&sel.k==='spbook'&&tip&&!(r.flags&&r.flags.spRead)&&!(S.screen==='combat'&&S.C&&!S.C.over)){const b=document.createElement('button');b.className='plate-btn';b.textContent='읽는다';tip.appendChild(b);
    b.onclick=async()=>{const pool=['sp_butt','sp_counter'].filter(id=>CARDS[id]),id=pool[Math.floor(Math.random()*pool.length)];r.flags=r.flags||{};r.flags.spRead=1;
      if(id){addToDeck(id);toast('창무의 비급서',`「${CARDS[id].name}」 — 카드 보관함으로`)}
      const ms=msOf(r,'창');if(ms.step<4){ms.step++;ms.uses=Math.max(ms.uses,MS_STEP[ms.step-1]);save();closeModal();await stanceWindow(ms.step,'창')}else save();
      openGearBag()}}
  }catch(e){}}}

/* ---------- 번제 구도자: Lv40 · 기본 체력 1400 · 1대 1 · 정중한 예고 ---------- */
if(ENEMY.burner){Object.assign(ENEMY.burner,{lv:40,deck:{'몰아세우기':2,'자루 치기':2,'밀어 넣기':2,'깊게 찌르기':1,'익투스':1},
  passives:[['정중한 예고','몰아세우기를 내면 이어서 밀어 넣기 · 이전 턴에 밀어 넣기나 자루 치기를 냈으면 깊게 찌르기 · 깊게 찌르기를 내면 다음 턴 익투스의 불씨 −2 후 익투스 · 그 밖에는 패의 오른쪽부터']]});
  if(typeof MID1!=='undefined')MID1.burner={lv:40,hp:650,acc:60,eva:-10}}
Object.assign(ACT,{
  '몰아세우기':{k:'atk',d:[A(45,60)],cost:1,neg:1,desc:'적중 시 드러남, 출혈 3',fx:async hit=>{if(!hit)return;exposeP();bleedGiveP(3)}},
  '밀어 넣기':{k:'atk',d:[A(50,70)],cost:1},
  '깊게 찌르기':{k:'atk',d:[A(120,160)],cost:2,neg:1,desc:'적중 시 드러남',fx:async hit=>{if(hit)exposeP()}},
  '자루 치기':{k:'atk',d:[A(30,45)],cost:0,desc:'남은 거리 30% 이하일 때만 · 방어 위력 15~25',ready:E=>distOf(E)<=.3,fx:async()=>{const E=S.C.E,v=Math.floor(ri(15,25)*(E.atk||1));E.block+=v;fxAt('enemy',`+${v} 방어도`,'block')}},
  '익투스':{k:'atk',d:[A(220,300)],ult:1,get cost(){const C=S.C,E=C&&C.E;return E&&E._ichT===C.turn?3:5},get sure(){return typeof expoOn==='function'&&expoOn()},desc:'궁극기 · 드러남 대상에게 필중',ultIf:E=>E._ichT===S.C.turn},
});
/* 예전 패시브(예고 후 사용 · 2보 후퇴 · 2페이즈)는 없음 */
ch1Declare=function(){return false};ch1Guard=function(){};ch1Polite=function(){};
ch1CardTick=function(){bleedTickP()};
{const _fp=foePick;foePick=function(E){if(E&&E.key==='burner'&&S.C){const C=S.C,h=E.hand,can=n=>{const i=h.lastIndexOf(n);return i>=0&&actCost(n,E)<=E.c&&actReady(E,n)?i:-1},was=(n,t)=>(E.used||[]).some(u=>u.n===n&&u.t===t);
    let i=-1;if(E._ichT===C.turn)i=can('익투스');
    if(i<0&&E._lastAct==='몰아세우기'&&E._lastT===C.turn)i=can('밀어 넣기');
    if(i<0&&(was('밀어 넣기',C.turn-1)||was('자루 치기',C.turn-1)))i=can('깊게 찌르기');
    if(i>=0)return i}
  return _fp.apply(this,arguments)}}
{const _ex=execAct;execAct=async function(name){const C=S.C,E=C&&C.E;if(E){bleedTickE(E);if(E._lastAct==='몸 낮추기'&&E._lastT===C.turn&&name==='기습'){fxAt('enemy','연계','info');clog(`${E.name} · 연계: 몸 낮추기 → 기습`,'e')}E._lastAct=name;E._lastT=C.turn;if(name==='깊게 찌르기')E._ichT=C.turn+1}return _ex.apply(this,arguments)}}

/* ---------- 궁극기 모방: 얻은 궁극기는 위력 70% · 지정 무기를 장착하면 100% ---------- */
const ULT_WPN={u_purge:['양손검',1],u_exec:['단검',2],u_ichthys:['장창',1]};
function ultFull(id){const r=S.run,w=ULT_WPN[id];if(!w||!r||r.mode!=='human')return true;const nm=k=>(typeof WEAPON!=='undefined'&&WEAPON[k]&&WEAPON[k].n)||'';
  if(!nm(r.weapon).includes(w[0]))return false;if(w[1]<2)return true;return(typeof wbagOf==='function'?wbagOf(r):[]).some(k=>nm(k).includes(w[0]))}
for(const id of Object.keys(ULT_WPN)){const c=CARDS[id];if(!c)continue;const base=c.d,td=Object.getOwnPropertyDescriptor(c,'text'),t0=()=>td?(td.get?td.get.call(c):td.value):'';
  Object.defineProperty(c,'d',{configurable:true,enumerable:true,get(){return ultFull(id)?base:base.map(x=>x.t==='atk'?{...x,a:Math.round(x.a*.7),b:Math.round(x.b*.7)}:x)},set(){}});
  Object.defineProperty(c,'text',{configurable:true,enumerable:true,get(){const t=t0();if(ultFull(id))return t;const w=ULT_WPN[id];
    return t.replace(/(\d+)~(\d+)/,(m,a,b)=>`${Math.round(a*.7)}~${Math.round(b*.7)}`)+`\n모방: 위력 70% · ${w[0]}${w[1]>1?' '+w[1]+'개':''} 장착 시 100%`},set(){}})}

/* 연계 (참고서 2 카드구상): 숨 고르기 → 숨 몰아쉬기, 몸 낮추기 → 기습 */
try{if(CARDS.breath&&CARDS.gasp)LINK2.push(['숨 고르기 → 숨 몰아쉬기','breath','gasp',{free:1,nodisc:1},'버리지 않음 · 적 남은 거리가 줄지 않음']);if(CARDS.sw_aim&&CARDS.e_deep)LINK2.push(['급소','sw_aim','e_deep',{bleed:5},'적중 시 출혈 5']);if(CARDS.sp_gauge&&CARDS.sp_long)LINK2.push(['거리 재기 → 긴 찌르기','sp_gauge','sp_long',{free:1},'적 남은 거리가 줄지 않음']);if(CARDS.duck&&CARDS.gap)LINK2.push(['몸 낮추기 → 기습','duck','gap',{},'연계'])}catch(e){}

/* 카드 설명의 위력에 지금 힘을 곱해 보여 줌 (36-midgard.js) — 모든 카드가 정해진 뒤 */
cardShowStr();
