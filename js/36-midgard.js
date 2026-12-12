"use strict";
/* ================= 새 기획서 1장 (midgard V1.0.0.0) =================
   - 적: 레벨·기본 체력·명중·회피. 체력 = 기본 체력 × 힘², 위력 = 카드 위력 × 힘 (힘 = 3^((Lv−1)/34))
   - 카드: 공격 위력 = 40 × (코스트 + 0.5) × 0.8~1.2, 방어 위력 = 공격 ÷ 2. 공격·방어만 하는 카드는 기준, 효과가 붙으면 × 0.8, 손해가 붙으면 × 1.2, 여러 번 치면 합이 기준
   - 갱신도(GL): 카드 사용마다 쌓이고 Lv×20+30 마다 레벨업
   - 난이도: 기본 체력과 재능만 정함
   - 1장까지만: 1장 보스 뒤에는 1장 끝 화면 */

/* ---------- 1장 적 ---------- */
const MID1={
  priest:{lv:[1,5],hp:[300,375],acc:50,eva:50},
  cultist:{lv:[7,15],hp:[246,304],acc:55,eva:55},
  inquisitor:{lv:25,hp:[249,295],acc:100,eva:0},
  einherjar:{lv:25,hp:[125,148],acc:100,eva:0},
  husk:{lv:25,hp:12,acc:100,eva:0},
  nordJudge:{lv:35,hp:[213,250],acc:60,eva:40},
  burner:{lv:45,hp:[53,63],acc:60,eva:-10},
  bishop:{lv:45,hp:49,acc:50,eva:25},
};
if(ENEMY.einherjar)ENEMY.einherjar.fieldHold=1;
if(ENEMY.husk)ENEMY.husk.fieldHold=1;

/* ---------- 카드 위력 ---------- */
const MID_OLD_ATK=c=>c<=0?40:c===1?75:160+85*(c-2);
const MID_OLD_DEF=c=>c<=1?42.5:110+67.5*(c-2);
const midPW=c=>40*(Math.max(0,c)+.5);
const midK=(t,c)=>{c=typeof c==='number'?c:1;return t==='def'?midPW(c)/2/MID_OLD_DEF(c):midPW(c)/MID_OLD_ATK(c)};
const midRng=(t,c)=>{const p=t==='def'?midPW(c)/2:midPW(c);return[Math.round(p*.8),Math.round(p*1.2)]};
(function scaleAll(){
  const done=new WeakSet();
  const scaleDice=(d,c)=>{for(const x of d||[]){if(!x||done.has(x)||(x.t!=='atk'&&x.t!=='def'))continue;done.add(x);const k=midK(x.t,c);x.a=Math.round(x.a*k);x.b=Math.round(x.b*k)}};
  const wordFix=t=>t.replace(/2배 데미지/g,'위력 2배').replace(/데미지 없음/g,'위력 없음').replace(/데미지/g,'위력').replace(/코스트 (\d)/g,'불씨 $1');
  const scaleText=(t,c)=>wordFix(t).replace(/(공격|방어) (\d+)(?:~(\d+))?(?![\d.]|배)/g,(m,kind,a,b)=>{const k=midK(kind==='공격'?'atk':'def',c);return(kind==='공격'?'위력 ':'방어 위력 ')+Math.round(+a*k)+(b!=null?'~'+Math.round(+b*k):'')});
  for(const[id,d] of Object.entries(CARDS)){scaleDice(d.d,d.cost);const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){const g=ds.get,c=d.cost;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return scaleText(g.call(this),c)}})}else if(typeof d.text==='string')d.text=scaleText(d.text,d.cost)}
  for(const[k,a] of Object.entries(ACT)){if(typeof a.cost!=='number')continue;scaleDice(a.d,a.cost);if(typeof a.desc==='string')a.desc=scaleText(a.desc,a.cost)}
  /* 효과 없는 기본 카드는 공식 범위 그대로 */
  const plain={stab:['atk',0],slash:['atk',1],smash:['atk',2],guard:['def',1],shield:['def',2]};
  for(const[id,[t,c]] of Object.entries(plain)){const d=CARDS[id];if(!d)continue;const[a,b]=midRng(t,c);d.d=[{t,a,b}];d.text=(t==='atk'?'위력 ':'방어 위력 ')+a+'~'+b}
  const plainA={'어설픈 베기':['atk',1],'내려찍기':['atk',2],'막기':['def',1],'명령 이행-내려찍기':['atk',2],'명령 이행-방패 세우기':['def',2]};
  for(const[k,[t,c]] of Object.entries(plainA)){const a=ACT[k];if(!a)continue;const[lo,hi]=midRng(t,c);a.d=[{t,a:lo,b:hi}]}
  /* 카드 글 속 수치 */
  const fix=(id,f)=>{if(CARDS[id])CARDS[id].text=f(CARDS[id].text)};
  fix('c_est',t=>t.replace('힘 +20','힘 +16'));
  fix('c_stance',t=>t.replace('힘 +20','힘 +16'));
  fix('mimic',t=>t.replace('방어도 100','방어 위력 45'));
  fix('temper',t=>t.replace(/공격 카드 (?:데미지|위력) \+25/,'공격 카드 위력 +20'));
  fix('f_yeon',t=>t.replace('버린 장수×10','버린 장수×8'));
  fix('n_weak',t=>t.replace('추가타 15~25','추가타 12~20'));
  if(CARDS.hardtack){CARDS.hardtack.heal=47;fix('hardtack',t=>t.replace('체력 14 회복','체력 47 회복'))}
  if(CARDS.e_admon){CARDS.e_admon.admon=8;fix('e_admon',t=>t.replace('약화 10','약화 8'))}
  if(ACT['훈계']){ACT['훈계'].desc='약화 8';ACT['훈계'].fx=async()=>{pWkAdd(8)}}
  if(CARDS.weave2){CARDS.weave2.heal=84;fix('weave2',t=>t.replace('체력 25 회복','체력 84 회복'))}
  fix('h_wall',t=>t.replace('깨뜨린 방어도 100마다','깨뜨린 방어도 60마다'));
  for(const a of Object.values(ACT))if(a&&typeof a.desc==='string')a.desc=wordFix(a.desc);
  if(ACT['약점 노리기'])ACT['약점 노리기'].desc=ACT['약점 노리기'].desc.replace('추가타 15~25','추가타 12~20');
})();

/* 무기: 공격레벨은 새 기획서에 없어 보류(0), 무기 피해·방어도는 카드와 같은 비율로 */
for(const w of Object.values(WEAPON)){if(!w)continue;const wd0=w.wd,hb0=w.hb;w.atk=0;if(wd0)w.wd=Math.round(wd0*.8);if(hb0)w.hb=Math.round(hb0*30/42.5);
  if(typeof w.t==='string')w.t=w.t.replace(/공격레벨 \+\d+ · /,'').replace(/ · 공격레벨 \+\d+/,'').replace(/^공격레벨 \+\d+$/,'').replace('무기 피해 +'+wd0,'무기 피해 +'+w.wd).replace('방어도 '+hb0,'방어도 '+w.hb)}

/* ---------- 난이도: 기본 체력과 재능 ---------- */
Object.assign(CDIFF.veasy,{hp:[400,500],tal:[30,30],em:1});
Object.assign(CDIFF.easy,{hp:[300,400],tal:[10,20],em:1});
Object.assign(CDIFF.normal,{hp:[200,300],tal:[5,10],em:1});
Object.assign(CDIFF.hard,{hp:[100,200],tal:[0,0],em:1});
Object.assign(CDIFF.vhard,{hp:[50,100],tal:[0,0],em:1});
rollHero=function(diff){diff=CDIFF[diff]?diff:'easy';const D=CDIFF[diff];
  const h={diff,fate:lastFate(),base1:ri(D.hp[0],D.hp[1]),atk:0,def:0,acc:50,eva:50,talent:ri(D.tal[0],D.tal[1]),traits:[]};
  if(h.fate==='random')forcedTraits(h);return h};

/* ---------- 특성 (사용자 목록) ---------- */
(function traits(){
  const L=[
    ['evaUp','왜 못 맞추겠어?','회피 +10%p',3],
    ['leech','앙냠냠','체력 50% 이하일 때 최종 데미지 +10%, 추가 데미지 중 체력에 들어간 만큼 체력 회복',2],
    ['vulnOn','좀 죽어라','공격 적중 시 대상에게 취약 1 부여',2],
    ['killHeal','잡았죠?','적 처치 시 체력 5% 회복',1],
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
    ['pacifist','평화주의자','최종 데미지 -50%',-10],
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
    const alt=shuffle(Object.keys(CARDS).filter(x=>CARDS[x].type==='atk'&&cardGrade(x)===g&&!used.has(x)&&(!okFn||okFn(x))));if(!alt.length)return id;used.add(alt[0]);return alt[0]})}
rewardCards=(f=>function(){const ids=f();return legendize(ids,x=>cardPrice(x)!=null)})(rewardCards);
shopStock=(f=>function(type){const o=f(type);if(!pt('legend'))return o;const m=shopMul(),ids=legendize(o.cards.map(c=>c.id),x=>cardPrice(x)!=null);o.cards=ids.map(id=>({id,price:Math.round(cardPrice(id)*m)}));return o})(shopStock);

/* ---------- 갱신도(GL)와 레벨 ---------- */
const GL_GRADE={start:1,common:1,rare:2.5,adv:5,hero:10,ult:10,legend:25};
function glUse(id){const r=S.run;if(!r||r.mode!=='human'||r.tutB||r.train)return;const d=CARDS[id];if(!d)return;
  r.glUse=r.glUse||{};const n=r.glUse[id]||0;if(n>=10)return;r.glUse[id]=n+1;
  let g=d.rar==='mastery'?40/Math.max(1,r.kl||1):(GL_GRADE[d.rar]||1);if(d.rar==='mastery'&&n+1===10)g+=480/Math.max(1,r.kl||1);
  glGain(g)}
function glGain(n){const r=S.run;r.exp=(r.exp||0)+n;const l0=r.lvl||1;r.lvl=l0;
  while(r.exp>=lvNeed(r.lvl)){r.exp-=lvNeed(r.lvl);r.lvl++}
  if(r.lvl>l0){const add=Math.round(r.base1*(STR(r.lvl)**2-STR(l0)**2));/* 체력 = 기본 체력 × 힘² */r.maxHp+=add;r.hp+=add;
    try{toast(`레벨 ${r.lvl}`,`힘 ${STR(r.lvl).toFixed(2)} · 최대 체력 +${add}`)}catch(e){}
    try{if(S.C)clog(`레벨 ${l0} → ${r.lvl} · 힘 ${STR(r.lvl).toFixed(2)} · 최대 체력 +${add}, 체력 +${add}`,'h')}catch(e){}}
  save()}
gainExp=function(){};

/* ---------- 1장까지만 ---------- */

/* ---------- 둔기 카드 위력 = 카드 위력 기준 × 1.3 ----------
   이전 게임 둔기 기본 카드(때리기·치기) 위력이 새 기준 × 1.3이 되도록, 둔기 카드 전부 같은 비율로 맞춤 */
(function hammerPower(){
  const OLD_HAM=c=>c<=0?95:130+85*(c-1);
  const f=c=>{c=typeof c==='number'?c:1;return 1.3*MID_OLD_ATK(c)/OLD_HAM(c)};
  for(const[id,d] of Object.entries(CARDS)){if(!d||!d.hammer||!Array.isArray(d.d))continue;const k=f(d.cost);
    for(const x of d.d){if(!x||x.t!=='atk')continue;x.a=Math.round(x.a*k);x.b=Math.round(x.b*k)}
    const sc=t=>t.replace(/(^|\n)위력 (\d+)(?:~(\d+))?/g,(m,p,a,b)=>p+'위력 '+Math.round(+a*k)+(b!=null?'~'+Math.round(+b*k):''));
    const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){const g=ds.get;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return sc(g.call(this))}})}else if(typeof d.text==='string')d.text=sc(d.text)}
  const plain={h_hit:1,h_strike:2};
  for(const[id,c] of Object.entries(plain)){const d=CARDS[id];if(!d)continue;const p=midPW(c)*1.3,a=Math.round(p*.8),b=Math.round(p*1.2);d.d=[{t:'atk',a,b}];d.text=d.text.replace(/위력 \d+~\d+/,'위력 '+a+'~'+b)}
})();

/* ---------- 카드 위력 = 기준에 맞춤 ----------
   기준 = 40 × (불씨 + 0.5), 둔기 × 1.3, 범위 ×0.8~1.2, 방어 = 공격 ÷ 2
   공격·방어만 하는 카드 ×1, 효과가 붙으면 ×0.8, 손해(명중 감소 · 자신에게 취약·증기·냉매 · 사용 조건)가 붙으면 ×1.2, 둘 다면 ×1
   여러 번 치는 카드와 공격+방어 카드는 합이 기준, 카드 안의 비율은 그대로. 고정값 카드는 고정값 그대로 */
(function cardBase(){
  const NUM='(\\d+)(?:~(\\d+))?(?![\\d.]|배)';
  const PW=new RegExp('(방어 )?위력 '+NUM,'g');
  const LOSS=/^(?:명중(?:률)? -|사용 후 자신에게)|혼자 쓰면 명중 -|자신에게 (?:취약|증기|냉매)|때 사용|중일 때만|에게만|포만감 \d 이상/;
  const TAG=/^(?:둔기|검|창|검 ?· ?창|둔기 · 망치질|해석|방어)$/;
  for(const[id,d] of Object.entries(CARDS)){
    if(!d||!Array.isArray(d.d))continue;const dice=d.d.filter(x=>x&&(x.t==='atk'||x.t==='def')&&(x.a>0||x.b>0));if(!dice.length)continue;
    const c=typeof d.cost==='number'?Math.max(0,d.cost):1,pw=midPW(c)*(d.hammer?1.3:1);
    const ds=Object.getOwnPropertyDescriptor(d,'text'),raw=ds&&ds.get?ds.get.call(d):String(d.text||'');
    const body=raw.replace(/^(?:유일|궁극)[^\n]*\n?/,'');
    const segs=body.replace(new RegExp('(?:방어 )?위력 '+NUM+'(?: ?× ?\\d+)?','g'),'').split(/\n| \/ |, /).map(x=>x.replace(/^[ ·]+|[ ·,]+$/g,'').trim()).filter(x=>x&&!TAG.test(x));
    let loss=(d.acc<0)||!!d.selfVuln,eff=!!d.vuln||!!d.draw;
    for(const x of segs){if(LOSS.test(x))loss=true;else eff=true}
    const f=1+(loss?.2:0)-(eff?.2:0);
    const v=dice.reduce((s,x)=>s+(x.a+x.b)/2/(x.t==='def'?pw/2:pw),0);if(!(v>0))continue;const k=f/v;
    const map=new Map();
    for(const x of dice){const m=(x.a+x.b)/2*k;let a,b;if(x.a===x.b){a=b=Math.round(m)}else{a=Math.round(m*.8);b=Math.round(m*1.2)}
      map.set(x.t+':'+x.a+':'+x.b,[a,b]);x.a=a;x.b=b}
    const sub=t=>t.replace(PW,(m0,isDef,a0,b0)=>{const hit=map.get((isDef?'def':'atk')+':'+a0+':'+(b0!=null?b0:a0));if(!hit)return m0;return(isDef||'')+'위력 '+hit[0]+(b0!=null?'~'+hit[1]:'')});
    if(ds&&ds.get){const g=ds.get;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return sub(g.call(this))}})}else d.text=sub(String(d.text||''))}
})();
/* ---------- 말뿐인 저주: 이전 게임에서도 보통 1불씨 공격의 약 1/10, 그 비율 그대로 ---------- */
(function curseWeak(){const c=CARDS.e_curse;if(!c)return;c.d=[{t:'atk',a:5,b:8}];c.text='위력 5~8'})();
/* ---------- 카드 설명의 위력 = 카드 위력 × 지금 힘 ---------- */
(function cardShowStr(){
  const k=()=>{try{return S&&S.run&&S.run.mode==='human'?STR(S.run.lvl||1):1}catch(e){return 1}};
  const mul=t=>{const s=k();if(s===1)return t;return t.replace(/(방어 )?위력 (\d+)(?:~(\d+))?(?![\d.]|배)/g,(m,p,a,b)=>(p||'')+'위력 '+Math.round(+a*s)+(b!=null?'~'+Math.round(+b*s):''))};
  for(const d of Object.values(CARDS)){if(!d||!Array.isArray(d.d)||!d.d.some(x=>x&&(x.t==='atk'||x.t==='def')))continue;
    const ds=Object.getOwnPropertyDescriptor(d,'text');if(ds&&ds.get){const g=ds.get;Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return mul(g.call(this))}})}
    else{const base=String(d.text||'');Object.defineProperty(d,'text',{configurable:true,enumerable:true,get(){return mul(base)},set(v){Object.defineProperty(d,'text',{configurable:true,enumerable:true,writable:true,value:v})}})}}
})();

/* ---------- 적 카드 = 같은 카드인 내 카드와 같은 위력 ---------- */
(function enemySame(){
  const same={'막기':'guard','말뿐인 저주':'e_curse','어설픈 베기':'slash','무리한 돌격':'e_charge','약점 노리기':'n_weak',
    '명령 이행-베기':'ms_slash','명령 이행-내려찍기':'smash','명령 이행-처단':'u_purge','명령 이행-방패 세우기':'shield','명령 이행-빈틈 노리기':'gap',
    '행동-약점 찢기':'n_tear','행동-표식 강제 부여':'n_force','행동-파쇄':'e_shatter','행동-처형 집행':'u_exec','꿰기':'skew','자루 치기':'sp_butt'};
  for(const[k,id] of Object.entries(same)){const a=ACT[k],c=CARDS[id];if(!a||!c||!Array.isArray(c.d))continue;
    const t=a.k==='def'?'def':'atk';const d=c.d.filter(x=>x&&x.t===t).map(x=>({...x}));if(d.length)a.d=d}
  /* 적에게만 있는 카드도 같은 기준: 효과가 붙으면 × 0.8, 사용 조건까지 붙으면 × 1 */
  const own={'몰아세우기':[1,.8],'번제-밀어넣기':[3,1]};
  for(const[k,[c,f]] of Object.entries(own)){const a=ACT[k];if(!a)continue;const m=midPW(c)*f;a.d=[{t:'atk',a:Math.round(m*.8),b:Math.round(m*1.2)}]}
  if(ACT['자루 치기'])ACT['자루 치기'].desc='남은 거리 30% 이하일 때만 · 방어 위력 3~5';
})();
