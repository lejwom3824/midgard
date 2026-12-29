"use strict";
/* ================= 새 기획서 1장 =================
   - 힘 = Lv^0.25, 위력 = (카드 위력 + (Lv − 1)) × 힘 (레벨당 +1은 카드당 한 번, 타수에 고르게 나눔, 방어 위력 포함)
   - 체력 = 기본 체력 × (1 + 누적 LvHP% ÷ 100) + 50 × (Lv − 1), 적과 주인공 같은 식 · 추가 체력은 식 밖에서 더함
   - 카드 값은 카드마다 따로 (아래 MID_CARD)
   - 갱신도(GL): 카드 사용마다 쌓이고 Lv×20+30 마다 레벨업
   - 난이도: 기본 체력과 재능만 정함 */

/* ---------- 1장 적 ---------- */
/* 체력 5배 (12/13): 전투를 길게 — 적 기본 체력 · 주인공 기본 체력 · 레벨당 체력 · 남는 재능 체력 · 갑주 전부 5배, 카드 위력과 방어도는 그대로 */
const MID1={
  priest:{lv:[1,5],hp:500,acc:50,eva:50},
  cultist:{lv:[5,10],hp:[375,600],acc:55,eva:55},
  inquisitor:{lv:25,hp:750,acc:100,eva:0},
  /* 새 기획서에 없는 적: 체력은 이전 값 그대로 */
  einherjar:{lv:25,fix:[2950,3495],acc:100,eva:0},
  husk:{lv:25,fix:285,acc:100,eva:0},
  /* 번진 재: 회피 −25% */
  nordJudge:{lv:25,hp:750,acc:60,eva:25},
  burner:{lv:45,fix:[4550,5415],acc:60,eva:-10},
  /* 순수유물주의자: Lv85, 해금되지 않아 Lv45 기준, 체력만 Lv85 기준 · 갑주 추가 체력 2250(제한됨, 4000) · 슬레지해머 위력 +20(제한됨, +120) */
  bishop:{lv:45,hpLv:85,hp:1200,xhp:2250,pw:20,acc:50,eva:25},
};
if(ENEMY.einherjar)ENEMY.einherjar.fieldHold=1;
if(ENEMY.husk)ENEMY.husk.fieldHold=1;

/* ---------- 카드 글: 데미지 → 위력, 코스트 → 불씨 ---------- */
const midPW=c=>40*(Math.max(0,c)+.5);/* 무기 비율 계산에만 남김 */
(function wordAll(){
  const wordFix=t=>t.replace(/2배 데미지/g,'위력 2배').replace(/데미지 없음/g,'위력 없음').replace(/데미지/g,'위력').replace(/코스트 (\d)/g,'불씨 $1');
  const conv=t=>wordFix(t).replace(/(공격|방어) (\d+)(?:~(\d+))?(?![\d.]|배)/g,(m,kind,a,b)=>(kind==='공격'?'위력 ':'방어 위력 ')+a+(b!=null?'~'+b:''));
  for(const d of Object.values(CARDS)){const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){const g=ds.get;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return conv(g.call(this))}})}else if(typeof d.text==='string')d.text=conv(d.text)}
  for(const a of Object.values(ACT))if(a&&typeof a.desc==='string')a.desc=wordFix(a.desc);
})();

/* 무기: 공격레벨은 새 기획서에 없어 보류(0), 무기 피해·방어도는 카드와 같은 비율로 */
for(const w of Object.values(WEAPON)){if(!w)continue;const wd0=w.wd,hb0=w.hb;w.atk=0;if(wd0)w.wd=Math.round(wd0*.8);if(hb0)w.hb=Math.round(hb0*30/42.5);
  if(typeof w.t==='string')w.t=w.t.replace(/공격레벨 \+\d+ · /,'').replace(/ · 공격레벨 \+\d+/,'').replace(/^공격레벨 \+\d+$/,'').replace('무기 피해 +'+wd0,'무기 피해 +'+w.wd).replace('방어도 '+hb0,'방어도 '+w.hb)}

/* ---------- 난이도: 기본 체력과 재능 ---------- */
/* 난이도 배율: 받는 피해 dt (훈련장 제외) */
Object.assign(CDIFF.veasy,{hp:[2500,3000],tal:[10,20],em:1,dt:.2});
Object.assign(CDIFF.easy,{hp:[2000,2500],tal:[10,20],em:1,dt:.4});
Object.assign(CDIFF.normal,{hp:[1500,2000],tal:[10,20],em:1,dt:.6});
Object.assign(CDIFF.hard,{hp:[1000,1500],tal:[10,20],em:1,dt:.8});
Object.assign(CDIFF.vhard,{hp:[750,1000],tal:[10,20],em:1,dt:1});/* 매우 어려움 = 1배 기준 */
const diffOn=()=>{const r=S.run;return!!(r&&r.mode==='human'&&!r.train)};
const diffTake=()=>diffOn()?(CDIFF[S.run.diff||'easy']||CDIFF.easy).dt||1:1;
rollHero=function(diff){diff=CDIFF[diff]?diff:'easy';const D=CDIFF[diff];
  /* 매우 어려움은 운명 개척만 */
  const h={diff,fate:diff==='vhard'?'random':lastFate(),base1:ri(D.hp[0],D.hp[1]),atk:0,def:0,acc:50,eva:50,talent:ri(D.tal[0],D.tal[1]),traits:[]};
  if(h.fate==='random')forcedTraits(h);return h};

/* ---------- 특성 (사용자 목록) ---------- */
(function traits(){
  const L=[
    ['evaUp','왜 못 맞추겠어?','회피 +10%p',3],
    ['leech','앙냠냠','체력 50% 이하일 때 최종 위력 +10%, 추가 위력 중 체력에 들어간 만큼 체력 회복',2],
    ['vulnOn','좀 죽어라','공격 적중 시 대상에게 취약 1 부여',2],
    ['drain','섭취, 포식, 재생','가한 모든 피해의 10%만큼 체력 회복',3],
    ['killHeal','잡았죠?','적 처치·제압 시 갱신도 획득 (상대 Lv × 2 + 3)',1],
    ['noHurt','아픈건 딱 질색이라','체력이 줄지 않은 턴마다 공격 위력 +2, 최대 10중첩, 체력이 줄면 0',1],
    ['offbeat','엇박타기','턴의 첫 카드는 적 남은 거리를 깎지 않음',2],
    ['dbl','묻고 더블로','남은 불씨 절반 이월',5],
    ['bash','실드로 패기','턴 시작 시 사라지기 전 남은 방어도의 50%만큼 이번 턴 첫 공격 카드의 공격 위력 증가',2],
    ['dodgeE','피했죠?','회피 성공 시 다음 턴 불씨 +1, 최대 +1',3],
    ['light','라이트급','덱이 10장 이하면 턴 시작 드로우 +1',2],
    ['heavy','헤비급','카드 보관함의 카드 10장당 최대 체력 +5%, 최대 +25%',1],
    ['empty','빈털털이','턴 종료 시 패가 0장이면 다음 턴 불씨 +1',1],
    ['focus','선택과 집중','카드를 버릴 때마다 이번 턴 공격 위력 +5',1],
    ['proud','당당','기본 불씨 +1',4],
    ['keepUp','따라올수있겠나','기본 드로우 +1',3],
    ['stopHere','여기까지','적이 행동하지 않았고 적 남은 거리를 1 남기고 턴을 종료하면 다음턴 불씨 +1',2],
    ['climax','점층법','직전에 사용한 카드보다 불씨가 높은 카드를 사용하면 그 카드의 공격 위력 +15',2],
    ['gapSpot','빈틈 포착','적의 공격을 회피하면 다음 공격 카드의 명중률 +15%p, 발동하면 소모, 중첩되지 않음',2],
    ['impro','임기응변','한 턴에 공격 카드와 방어 카드를 모두 사용하면 드로우 1, 턴당 1회',2],
    ['myTurn','아직 내 차례야','적 남은 거리를 1에서 0으로 만든 공격이 적중하면 불씨 1 회복, 턴당 1회',3],
    ['learned','몸으로 배웠다','적의 공격으로 체력이 줄면 다음에 사용하는 방어 카드의 방어도 획득량 +50%, 중첩되지 않음',1],
    ['stillGood','아직 쓸 만해','전투당 처음으로 체력이 25% 이하가 되면 즉시 불씨 +1, 드로우 1',1],
    ['beast','야수의 심장','낮은 레벨로 인한 명중률, 회피율 차이 절반 감소, 소수점 버림',4],
    ['accDown','못 맞추겠어.','명중률 -10%p',-2],
    ['evaDown','이게 왜맞아','회피 -10%p',-3],
    ['defDown','좀 아플게요','방어도 획득량 -25%',-1],
    ['dull','나 멍청해','기본 불씨 -1',-4],
    ['lagBehind','못 따라가겠다','기본 드로우 -1',-3],
    ['hpDown','낙상 사고','최대 체력 감소 효과: 최대 체력 -10%',-2],
    ['healDown','치유 감소','회복 효과 -25%',-1],
    ['pacifist','평화주의자','최종 위력 -50%',-10],
    ['greed','과욕','자신의 턴에 네 번째로 사용하는 카드부터 사용할 때마다 최대 체력의 2% 소모',-2],
    ['unready','준비 부족','전투 첫 턴의 드로우 -2',-1],
    ['hurry','빨리빨리','자신의 턴에 처음 사용하는 공격 카드의 명중률 -15%p',-1],
    ['legend','레전드 편식','모든 획득 가능한 카드가 공격 카드로 변경',-10],
    ['emptyFear','손이 비었어','턴 종료 시 손에 카드가 없으면 다음 턴 드로우 -1',-1],
    ['puppy','하룻강아지','낮은 레벨로 인한 명중률, 회피율 차이 절반 증가, 소수점 버림',-4],
  ];
  for(const k of Object.keys(PTRAIT))delete PTRAIT[k];
  for(const[k,n,t,c] of L)PTRAIT[k]={n,t,c};
})();

/* 레전드 편식: 얻는 카드 중 공격 카드가 아닌 것은 같은 등급의 공격 카드로 */
function legendize(ids,okFn){if(!pt('legend'))return ids;const used=new Set(ids);
  return ids.map(id=>{const d=CARDS[id];if(!d||d.type==='atk')return id;const g=cardGrade(id);
    let alt=shuffle(Object.keys(CARDS).filter(x=>CARDS[x].type==='atk'&&cardGrade(x)===g&&!used.has(x)&&(!okFn||okFn(x))));if(wpnOk(id)&&alt.some(wpnOk))alt=alt.filter(wpnOk);/* 지금 무기로 쓸 수 있던 카드는 쓸 수 있는 카드로 */if(!alt.length)return id;used.add(alt[0]);return alt[0]})}
rewardCards=(f=>function(first,top){const ids=f(first,top);/* 지도에 적힌 카드 · 정예 희귀 보장을 그대로 넘김 */return legendize(ids,x=>cardPrice(x)!=null)})(rewardCards);
shopStock=(f=>function(type){const o=f(type);if(!pt('legend'))return o;const m=shopMul(),ids=legendize(o.cards.map(c=>c.id),x=>cardPrice(x)!=null);o.cards=ids.map(id=>({id,price:Math.round(cardPrice(id)*m)}));return o})(shopStock);

/* ---------- 갱신도(GL)와 레벨 ---------- */
/* 카드마다 최대 5회, 1회 갱신도: 일반 40 · 고급 80 · 희귀 120 · 영웅 160 · 고유와 얻은 궁극기 200 */
const GL_GRADE={start:40,common:40,adv:80,rare:120,hero:160,ult:200,legend:200};
/* 합성 카드: 최대 2회, 1회 200, 2회 완성 보너스 480 (합계 880) */
const FUSE_ALL=new Set(['f_ryeo','f_dae','f_shin','f_yeon','sp_zone','sp_tri','sp_pierce','sp_wave','hf_spin','hf_big','hf_inert','hf_heavy']);
function glUse(id){const r=S.run;if(!r||r.mode!=='human'||r.train)return;const d=CARDS[id];if(!d)return;
  r.glUse=r.glUse||{};const n=r.glUse[id]||0,fu=FUSE_ALL.has(id),cap=fu?2:5;if(n>=cap)return;r.glUse[id]=n+1;
  /* 숙련도 카드: 1회 80, 5회 완성 보너스 480 */
  let g=d.rar==='mastery'?(fu?200:80)/Math.max(1,r.kl||1):(GL_GRADE[d.rar]||40)/Math.max(1,r.kl||1);if(d.rar==='mastery'&&n+1===cap)g+=480/Math.max(1,r.kl||1);
  S.glFrom=d.type==='atk'?'foe':'me';glGain(g)}
function glGain(n){const r=S.run;if(S.C&&S.C.fb&&S.C.fb.spar)return;/* 라피에 대련: 갱신도 없음 */r.exp=(r.exp||0)+n;const l0=r.lvl||1,p0=(r.exp-n)/lvNeed(l0)*100,fx=typeof lvFxOn==='function'&&lvFxOn();r.lvl=l0;let up=0;
  while(r.exp>=lvNeed(r.lvl)){r.exp-=lvNeed(r.lvl);r.lvl++}
  if(r.lvl>l0){const add=hpAt(r.base1,r.lvl)-hpAt(r.base1,l0);/* 체력 식 */up=add;r.maxHp+=add;r.hp+=add;
    if(!fx)try{toast(`레벨 ${r.lvl}`,`힘 ${STR(r.lvl).toFixed(2)} · 최대 체력 +${add}`)}catch(e){}
    try{if(S.C)clog(`레벨 ${l0} → ${r.lvl} · 힘 ${STR(r.lvl).toFixed(2)} · 최대 체력 +${add}, 체력 +${add}`,'h')}catch(e){}}
  if(fx)lvFx(n,l0,p0,up);
  save()}
gainExp=function(){};

/* ---------- 1장까지만 ---------- */

/* ---------- 카드 값: 카드마다 따로 (새 기획서 카드 탭) — [불씨, 공격 위력, 방어 위력] ---------- */
const MID_CARD={
  e_rend:[2,[40,120]],e_curse:[2,[50,60],[5,5]],gap:[1,[20,70]],smash:[2,[110,160]],c_est:[1,[20,30]],hook:[1,[40,60]],e_charge:[2,[80,130]],e_rush:[3,[220,350]],e_strike:[1,[60,80]],
  e_bash:[2,[120,210]],mimic:[2,[130,190]],e_crush:[2,[70,120]],e_shatter:[1,[70,100]],
  guard:[1,null,[60,75]],prayer:[1,null,[40,55]],duck:[1,null,[25,40]],c_stance:[1,null,[55,55]],shield:[1,null,[100,130]],sw_guard:[2,null,[90,160]],
  slash:[1,[50,60]],ms_slash:[1,[60,70]],stab:[0,[25,35]],double:[1,[25,35]],parry:[1,[45,60]],skew:[2,[130,170]],f_pi:[3,[240,420]],
  sp_butt:[0,[30,45],[15,25]],sp_counter:[1,[130,180]],
  h_break:[1,[40,70]],h_hit:[1,[45,85]],h_shield:[1,[45,60]],h_pierce:[2,[165,235]],h_double:[2,[120,170]],h_strike:[2,[150,200]],h_sweep:[2,[80,130]],h_sound:[2,[100,140]],
  e_anat:[3,[200,360],[50,75]],h_wall:[3,[330,360]],h_crush:[3,[240,490]],
  n_weak:[1,[50,60]],n_tear:[1,[35,75]],n_force:[1,[10,20]],
  ms_split:[2,[120,170]],ms_flash:[0,[50,75]],ms_kendo:[1,[50,70],[5,40]],ms_kendo2:[1,[40,80]],f_ryeo:[3,[100,300]],f_dae:[5,[350,500]],f_shin:[3,[220,320]],
  sp_push:[0,[25,40]],sp_first:[1,[50,75]],sp_focus:[1,[50,70]],sp_swirl:[1,[40,60]],sp_zone:[5,[230,330]],sp_tri:[3,[90,120]],sp_pierce:[3,[230,310]],sp_wave:[3,[100,150]],
  hm_spin:[1,[55,85]],hm_lift:[1,[60,95]],hm_throw:[1,[50,80]],hm_drop:[2,[240,320]],hf_spin:[4,[270,380]],hf_big:[3,[290,410]],hf_inert:[3,[52,82]],hf_heavy:[4,[390,530]],
  u_purge:[4,[36,40]],u_exec:[3,[150,250]],
};
(function cardValues(){
  const rng=v=>v[0]===v[1]?''+v[0]:v[0]+'~'+v[1];
  for(const[id,[cost,atk,def]] of Object.entries(MID_CARD)){const d=CARDS[id];if(!d)continue;
    if(typeof d.cost==='number')d.cost=cost;d.d=d.d||[];
    for(const x of d.d){if(!x)continue;if(x.t==='atk'&&atk){x.a=atk[0];x.b=atk[1]}if(x.t==='def'&&def){x.a=def[0];x.b=def[1]}}
    const addDef=def&&!d.d.some(x=>x&&x.t==='def');if(addDef)d.d.push({t:'def',a:def[0],b:def[1]});
    const sub=t=>{let o=t;if(atk)o=o.replace(/(?<!방어 )위력 \d+(?:~\d+)?/,'위력 '+rng(atk));if(def){if(/방어 위력 \d+/.test(o))o=o.replace(/방어 위력 \d+(?:~\d+)?/,'방어 위력 '+rng(def));else o+='\n방어 위력 '+rng(def)}return o};
    const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){const g=ds.get;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return sub(g.call(this))}})}else d.text=sub(String(d.text||''))}
  /* 카드 글과 효과 수치 */
  const fix=(id,f)=>{const d=CARDS[id];if(!d)return;const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){const g=ds.get;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return f(g.call(this))}})}else d.text=f(String(d.text||''))};
  if(CARDS.gap)CARDS.gap.name='기습';
  fix('e_curse',t=>t+'\n적중 시 노여움 1');fix('e_rend',t=>t+'\n적중 시 노여움 2');
  if(CARDS.h_wall){CARDS.h_wall.shatter=0;CARDS.h_wall.flatFn=(C,E)=>eFracOn(E)?30:0;fix('h_wall',t=>t.split('\n')[0]+'\n골절 상태의 대상에게 공격 시 이 카드 위력 +30')}
  fix('h_crush',t=>t.replace('골절 대상이면 깨짐 1단계','골절 상태의 대상에게 공격 시 불씨 +1'));
  fix('h_bone',()=>'상대가 골절 상태라면 골절 +2턴');
  fix('h_pull',()=>'대상 남은 거리 -2\n거리 유지 1');
  if(CARDS.e_spin){const d=CARDS.e_spin;d.draw=0;d.type='atk';d.d=[A(20,30)];d.text='위력 20~30\n상대의 거리가 30% 초과일 시 불씨 +1\n30% 이하일 시 드로우 +1'}
  fix('n_force',t=>t.split('\n')[0]+'\n적중 시 표식 +1\n표식이 이미 있으면 +2');
  fix('ms_kendo2',t=>t.split('\n')[0]+'\n패에 같은 카드가 있으면 카드를 소모해 재사용\n사용 시 거리 유지 1');
  fix('f_shin',t=>t.split('\n')[0]+'\n방어도 전부 소모, 소모 2당 명중률 +1%\n크리티컬 피해량 +25%\n다음 턴부터 무아지경');
  if(CARDS.f_yeon)CARDS.f_yeon.d=[A(120,120)];/* 카드에 보이는 값도 실제 위력으로 */
  fix('f_yeon',()=>'불씨 1 + 패의 다른 카드 수\n패를 전부 버리고 위력 120\n버린 장수만큼 재사용\n패를 3장 이상 버렸을 시 위력 +40');
  fix('e_excom',()=>'대상 패에서 가장 가격이 낮은 카드에 낙인 ((중첩 불가))'.replace('((','(').replace('))',')'));
  if(CARDS.u_exec){CARDS.u_exec.xFn=(C,E)=>{const lv=E&&E.pmk?E.pmk.lv||0:0;return(1+.2*lv)/(1+.1*lv)};fix('u_exec',t=>t.replace(/표식을 전부 소모해 (위력 [\d~]+)/,'표식을 전부 소모해 $1\n표식당 위력 +20%'))}
  /* 처단: 노르드교·이단 표식에 위력 × 10, 방어도가 있으면 −90% (곱연산) */
  if(CARDS.u_purge){CARDS.u_purge.xFn=(C,E)=>(E&&E.nord?10:1)*(E&&E.block>0?.1:1);fix('u_purge',t=>t.replace('노르드교에게 위력 +400%','노르드교에게 위력 × 10'))}
  if(CARDS.duck){for(const x of CARDS.duck.d)if(x.t==='eva'){x.a=10;x.b=10}fix('duck',t=>t.replace(/회피 \d+~\d+/,'회피 10'))}
  fix('c_est',t=>t.replace('힘 +20','위력 +20'));fix('c_stance',t=>t.replace('힘 +20','위력 +20'));
  fix('mimic',t=>t.replace('방어도 100','방어 위력 100'));
  fix('temper',t=>t.replace(/공격 카드 (?:데미지|위력) \+25/,'공격 카드 위력 +25 (중첩 불가)'));
  fix('e_charge',t=>t.replace('명중률 -30%','명중률 -30%\n1턴간 회피 -20%'));
  /* 둔기: 크게 휘두르는 카드는 남은 거리를 2 줄임 */
  for(const id of['h_pierce','h_wall','h_crush','e_anat','hm_drop','hf_big','hf_inert','hf_spin','hf_heavy'])if(CARDS[id]){CARDS[id].ap=2;fix(id,t=>t+'\n남은 거리 2 감소')}
  if(CARDS.hardtack){CARDS.hardtack.heal=13;fix('hardtack',t=>t.replace('체력 14 회복','체력 13 회복'))}
})();
/* 새 카드 가격(임시) · 12~14막 성직자 덱도 새 덱으로 */
(function removed(){
  if(typeof CARD_PRICE!=='undefined'){Object.assign(CARD_PRICE,{e_strike:70,e_rush:300,sw_guard:80,duck:60,parry:85,gasp:30,n_check:70,n_twin:160})}
  /* 궁극기 말고는 전부 상점과 전투 보상에 나옴 · 약점 확인과 양손베기는 노르드교 무기 전용 */
  if(typeof NORD_IDS!=='undefined'){NORD_IDS.add('n_check');NORD_IDS.add('n_twin')}
  if(typeof PRIEST3_DECK!=='undefined'){for(const k of Object.keys(PRIEST3_DECK))delete PRIEST3_DECK[k];Object.assign(PRIEST3_DECK,{'막기':2,'강타':2,'말뿐인 저주':1,'파문 선고':1,'내려찍기':1})}
})();
/* ---------- 방어 숙련도 = 진화 ----------
   방어 카드는 전부, 카드마다 따로 5회 쓰면 진화 · 최대 2번. 진화마다 방어 위력이 EVO 만큼 오름. 같은 이름 카드는 함께 진화, 적은 진화하지 않음 */
const EVO={guard:50,prayer:40,duck:30,c_stance:40,shield:50,sw_guard:50,sp_gauge:40},EVO_N=5,EVO_MAX=2,EVO_NAME={guard:['막기','막아내기','텟카이'],prayer:['닿지 않는 기도','닿지 않는 기도','나를 위한 기도'],
  duck:['몸 낮추기','몸 낮추기','은신'],c_stance:['자세잡기','자세잡기','목석'],shield:['방패 세우기','방패 세우기','성벽 세우기'],sw_guard:['검 들어 막기','검 들어 막기','부서지지 않는 검']},
  EVO_EVA={duck:[0,0,10]};/* 단계별 회피 추가 */
const evoRun=()=>{try{const r=S&&S.run;return r&&r.mode==='human'&&!r.train?r:null}catch(e){return null}};
const evoStep=id=>{const r=evoRun();return r&&r.evo?Math.min(EVO_MAX,Math.floor((r.evo[id]||0)/EVO_N)):0};
const evoEva=id=>EVO_EVA[id]?EVO_EVA[id][evoStep(id)]:0;
(function evoCards(){for(const id of Object.keys(EVO)){const d=CARDS[id];if(!d)continue;const base=d.d,t0=String(d.text||'');
  Object.defineProperty(d,'d',{configurable:true,enumerable:true,get(){const k=evoStep(id)*EVO[id];const v=evoEva(id);return k?base.map(x=>x.t==='def'?{...x,a:x.a+k,b:x.b+k}:x.t==='eva'&&v?{...x,a:x.a+v,b:x.b+v}:x):base}});
  Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){const k=evoStep(id)*EVO[id],r=evoRun(),n=r?(r.evo&&r.evo[id])||0:0;
    return(k?t0.replace(/회피 (\d+)/,(m,a)=>'회피 '+(+a+evoEva(id))).replace(/방어 위력 (\d+)(?:~(\d+))?/,(m,a,b)=>'방어 위력 '+(+a+k)+(b?'~'+(+b+k):'')):t0)+(r&&evoStep(id)<EVO_MAX?`\n진화 ${n%EVO_N}/${EVO_N}`:'')}});
  if(EVO_NAME[id])Object.defineProperty(d,'name',{configurable:true,enumerable:true,get(){return EVO_NAME[id][evoStep(id)]}})}})();
function evoUse(id){const r=evoRun();if(!r||!EVO[id])return;const s0=evoStep(id),v0=evoEva(id);if(s0>=EVO_MAX)return;const n0=CARDS[id].name;r.evo=r.evo||{};r.evo[id]=(r.evo[id]||0)+1;
  if(evoStep(id)>s0){const x=CARDS[id].d.find(q=>q.t==='def'),n1=CARDS[id].name;toast('진화',`${n0}${n1!==n0?` → ${n1}`:''} · 방어 위력 +${EVO[id]}${evoEva(id)>v0?` · 회피 +${evoEva(id)-v0}`:''}`);clog(`진화: ${n0}${n1!==n0?` → ${n1}`:''} · 방어 위력 ${x.a}${x.b!==x.a?'~'+x.b:''}`,'h')}
  save()}

/* ---------- 카드 설명의 위력 = 카드 위력 × 지금 힘 — 나중 파일의 카드까지 들어가도록 39-doc-sync.js 끝에서 한 번 부름 ---------- */
function cardShowStr(){
  const k=()=>{try{return S&&S.run&&S.run.mode==='human'?STR(S.run.lvl||1):1}catch(e){return 1}};
  const lv=()=>{try{return S&&S.run&&S.run.mode==='human'?lvAddOf(S.run.lvl):0}catch(e){return 0}};
  /* 레벨당 +1은 카드당 한 번, 타수(n)에 고르게 나눔 — 글의 첫 위력에 나눈 몫을 더해 보여 줌 */
  const mul=(t,n)=>{const s=k(),L=lv();if(s===1&&!L)return t;let first=true;return t.replace(/(방어 )?위력 (\d+)(?:~(\d+))?(?![\d.%]|배)/g,(m,p,a,b)=>{const add=first?L/(n||1):0,rd=p?Math.floor:Math.round;/* 방어도는 내림 */first=false;return(p||'')+'위력 '+rd((+a+add)*s)+(b!=null?'~'+rd((+b+add)*s):'')})};
  for(const d of Object.values(CARDS)){if(!d||!Array.isArray(d.d)||!d.d.some(x=>x&&(x.t==='atk'||x.t==='def')))continue;
    /* 힘이 붙기 전 글은 get.raw로 남김 (카드 뒷면의 기본 위력) */
    const lead=d.d.find(x=>x&&(x.t==='atk'||x.t==='def')),lvN=d.d.filter(x=>x&&x.t===lead.t).length||1;
    const wrap=raw=>{const g=function(){return mul(raw.call(this),lvN)};g.raw=raw;return g};
    const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){Object.defineProperty(d,'text',{configurable:true,enumerable:true,get:wrap(ds.get)})}
    else{const base=String(d.text||'');Object.defineProperty(d,'text',{configurable:true,enumerable:true,get:wrap(()=>base),set(v){Object.defineProperty(d,'text',{configurable:true,enumerable:true,writable:true,value:v})}})}}
}

/* ---------- 적 카드 = 같은 카드인 내 카드와 같은 값, 적 덱 (새 기획서 캐릭터 탭) ---------- */
(function enemySame(){
  Object.assign(ACT,{
    '강타':{k:'atk',d:[A(60,80)],cost:1},
    '기습':{k:'atk',d:[A(20,70)],cost:1,vuln:1},
    '몸 낮추기':{k:'def',d:[D(25,40)],cost:1,desc:'회피 10',fx:async()=>{const E=S.C.E;E.evaB=(E.evaB||0)+10;clog(`${E.name}: 회피 +10`,'e')}},
    '검 들어 막기':{k:'def',d:[D(90,160)],cost:2},
    '약점 확인':{k:'atk',d:[A(25,45)],cost:1,neg:1,desc:'적중 시 드러남',fx:async hit=>{if(!hit)return;const C=S.C,m=C.mk;if(m.lv<=0){m.lv=1;m.setT=C.turn}m.expT=C.turn;m.hitT=C.turn;fxAt('player','드러남','info');clog('약점 확인: 드러남','e')}},
    '양손베기':{k:'atk',d:[A(40,60),A(40,60)],cost:2,neg:1,desc:'2번 공격, 둘 다 적중하면 표식 +1',fx:async()=>{const C=S.C,E=C.E,m=C.mk;if((E.hitN||0)<2)return;if(m.lv<=0){m.lv=1;m.setT=C.turn}else m.lv=Math.min(5,m.lv+1);fxAt('player',`표식${ROMAN[m.lv]}`,'info');clog(`양손베기: 표식 +1 → 표식${ROMAN[m.lv]}`,'e')}},
  });
  for(const k of ['말뿐인 저주','무리한 돌격','뜯어지는 강타'])if(ACT[k])ACT[k].cost=2;
  if(ACT['명령 이행-방패 세우기'])ACT['명령 이행-방패 세우기'].cost=1;
  const same={'막기':'guard','말뿐인 저주':'e_curse','어설픈 베기':'slash','무리한 돌격':'e_charge','약점 노리기':'n_weak','내려찍기':'smash',
    '명령 이행-베기':'ms_slash','명령 이행-내려찍기':'smash','명령 이행-처단':'u_purge','명령 이행-방패 세우기':'shield','명령 이행-빈틈 노리기':'gap',
    '행동-약점 찢기':'n_tear','행동-표식 강제 부여':'n_force','행동-으깨기':'e_shatter','행동-처형 집행':'u_exec','꿰기':'skew','자루 치기':'sp_butt',
    '뼈와 살의 해체학':'e_anat','으스러트리기':'e_crush','박 살':'e_bash','뜯어지는 강타':'e_rend'};
  for(const[k,id] of Object.entries(same)){const a=ACT[k],c=CARDS[id];if(!a||!c||!Array.isArray(c.d))continue;
    const t=a.k==='def'?'def':'atk';const d=c.d.filter(x=>x&&x.t===t).map(x=>({...x}));if(d.length)a.d=d}
  if(ACT['말뿐인 저주'])ACT['말뿐인 저주'].fx=async()=>{const E=S.C.E,v=Math.floor(5*(E.atk||1));E.block+=v;fxAt('enemy',`+${v} 방어도`,'block');clog(`말뿐인 저주: 방어 위력 5 × 힘 → 방어도 +${v}`,'e')};
  {const rg=n=>async hit=>{if(!hit)return;const C=S.C;C.rage=Math.min(3,(C.rage||0)+n);fxAt('player',`노여움 ${C.rage}`,'info');badFx();clog(`노여움 ${C.rage} (약화 ${C.rage*10}, 카드 사용 후 사라짐)`,'e')};
    const f0=ACT['말뿐인 저주']&&ACT['말뿐인 저주'].fx;if(ACT['말뿐인 저주']){ACT['말뿐인 저주'].fx=async hit=>{if(f0)await f0(hit);await rg(1)(hit)};ACT['말뿐인 저주'].desc='방어 위력 5 · 적중 시 노여움 1'}
    if(ACT['뜯어지는 강타']){ACT['뜯어지는 강타'].fx=rg(2);ACT['뜯어지는 강타'].desc='적중 시 노여움 2'}}
  ACT['뼈 노리기']={k:'sup',cost:0,desc:'상대가 골절 상태라면 골절 +2턴',fx:async()=>{const C=S.C;if(fracOn()){C.fracEnd+=2;fxAt('player','골절 +2턴','info');clog('뼈 노리기: 골절 +2턴','e')}}};
  ACT['끌어당기기']={k:'sup',cost:1,desc:'대상 남은 거리 -2, 거리 유지 1',fx:async()=>{const E=S.C.E;if(E.apMax>0){E.ap=Math.max(0,E.ap-2);clog(`${E.name}: 끌어당기기 — 남은 거리 -2`,'e')}}};
  if(ACT['망치 돌리기'])Object.assign(ACT['망치 돌리기'],{k:'atk',d:[A(20,30)],desc:'거리 30% 초과면 불씨 +1, 이하면 드로우 +1',fx:async()=>{const E=S.C.E;if(E.apMax>0&&E.ap/E.apMax>.3){E.c+=1;clog(`${E.name}: 망치 돌리기 — 불씨 +1`,'e')}else{foeDraw(E,1);clog(`${E.name}: 망치 돌리기 — 드로우 +1`,'e')}}});
  if(ENEMY.bishop){ENEMY.bishop.deck1={'망치 돌리기':2,'뼈 노리기':2,'끌어당기기':1,'뜯어지는 강타':1,'으스러트리기':1,'박 살':1,'뼈와 살의 해체학':1};
    ENEMY.bishop.passives=(ENEMY.bishop.passives||[]).filter(p=>p[0]!=='디펜더'&&p[0]!=='장비');ENEMY.bishop.passives.push(['디펜더','받는 피해 -20% (제한됨) → -5%'],['장비','몸통 갑주: 추가 체력 4000 (제한됨) → 2250 · 무기 슬레지해머: 위력 +120 (제한됨) → +20']);}
  /* 적의 파문 선고: 대상 패에서 가장 가격이 낮은 카드 1장 낙인, 중첩 불가 */
  excommunicate=function(){const C=S.C;if(C.brand.length){clog('파문 선고: 이미 낙인이 있다 (중첩 불가)','e');return}
    const src=(C.hand.length?C.hand:C.draw.length?C.draw:C.disc).filter(c=>CARDS[c.id]);if(!src.length){clog('파문 선고: 낙인을 찍을 카드가 없다','e');return}
    const c=shuffle(src.slice()).sort((a,b)=>(CARDS[a.id].cost||0)-(CARDS[b.id].cost||0))[0];C.brand.push(c.uid);toast('파문 선고',`「${CARDS[c.id].name}」 1장에 낙인`);clog(`파문 선고: 「${CARDS[c.id].name}」 1장에 낙인`,'e');try{renderCombat()}catch(e){}};
  if(ACT['파문 선고'])ACT['파문 선고'].ready=()=>!(S.C&&S.C.brand&&S.C.brand.length);/* 낙인이 이미 있으면 내지 않음 */
  if(ACT['파문 선고'])ACT['파문 선고'].desc='대상 패에서 가장 가격이 낮은 카드 1장에 낙인 (중첩 불가)';
  if(ACT['몰아세우기'])ACT['몰아세우기'].d=[A(45,60)];
  if(ACT['번제-밀어넣기'])ACT['번제-밀어넣기'].d=[A(150,200)];
  if(ACT['자루 치기'])ACT['자루 치기'].desc='남은 거리 30% 이하일 때만 · 방어 위력 15~25';
  const deck=(k,o)=>{if(ENEMY[k])ENEMY[k].deck=o};
  deck('priest',{'막기':2,'강타':2,'말뿐인 저주':1,'파문 선고':1,'내려찍기':1});
  deck('cultist',{'어설픈 베기':2,'무리한 돌격':1,'약점 노리기':2,'숨 고르기':1,'기습':1,'몸 낮추기':2});
  deck('inquisitor',{'명령 이행-베기':2,'명령 이행-내려찍기':2,'명령 이행-처단':1,'검 들어 막기':2});
  deck('nordJudge',{'행동-약점 찢기':2,'행동-표식 강제 부여':2,'행동-으깨기':1,'행동-처형 집행':1,'양손베기':1,'약점 확인':2});
  if(ENEMY.nordJudge){ENEMY.nordJudge.passives=(ENEMY.nordJudge.passives||[]).filter(p=>p[0]!=='번진 재');ENEMY.nordJudge.passives.push(['번진 재','회피 -25%'])}
})();

/* ---------- 모닥불 사건: 휴식 = 모닥불 사건 (카드 판정 100 미만 성공, 100 이상 대성공) ---------- */
(function campfire(){if(typeof EV1==='undefined')return;
  const rest=r=>{const mul=(pt('healDown')?.75:1)*(1+gs('restPct')/100);r.hp=Math.min(r.maxHp,r.hp+Math.round(r.maxHp*.25*mul))};
  EV1.campfire={title:'모닥불',scene:'ash',nodes:{
    start:{L:[['p','재가 덜 날리는 뿌리 아래, 모닥불가에 앉는다']],C:[{b:'앉아서 쉰다',tags:[['판정 · 카드 3장 중 1장','roll']],roll:0,greatAt:100,ok:'rest',ng:'rest',great:'warm'}]},
    rest:{L:[['y','판정 {roll} — 성공'],['y','최대 체력의 25% 회복']],fx:rest,end:1},
    warm:{L:[['y','판정 {roll} — 대성공'],['y','최대 체력의 25% 회복']],fx:rest,C:[{b:'모닥불 사람에게 말을 걸어본다',go:'talk'}]},
    talk:{L:[['s','"왜 모닥불에 몸을 쬐고 계신가요?"','주인공'],['s','"추워서."','사람'],['s','"이렇게나 더운데도요?"','주인공'],['s','"그래도 마음속 어딘가가 시리고 굳어 가서."','사람'],['s','"그렇다면 꼭 모닥불일 필요는 없지 않나요?"','주인공'],['s','"그런가?"','사람'],
      ['s','"꺼지지 않는 불이 아닌 이상, 모닥불이 늘 따뜻하지는 않으니까요. 꺼지면 따뜻했을 때보다 더 차갑게 느껴지고요."','주인공'],['s','"모닥불 말고, 따뜻한 걸 받는 건 어때요? 예를 들어, 사람의 따뜻한 마음 같은 거요."','주인공'],['s','"친절이라…"','사람'],
      ['p','그 사람이 일어나 모닥불을 끈다'],['y','따뜻한 온기 획득 · 턴당 체력 2% 회복']],fx:r=>{r.flags=r.flags||{};r.flags.warm=true;r.keep=r.keep||[];if(!r.keep.includes('warm'))r.keep.push('warm')},end:1}}};
})();
