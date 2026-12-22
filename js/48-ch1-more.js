"use strict";
/* ================= 1장 추가 (12/22) — 주교 후보자 · 정예전 사이의 배급 식량 ================= */

/* ---------- 주교 후보자: 5~9막 일반 적 ---------- */
ENEMY.candidate={name:'주교 후보자',tier:'normal',lv:[8,12],hp1:75,st:{hp:[50,100],atk:[25,50],def:[25,50]},acc:60,eva:45,ap:[5,7],art:'priest',
  deck:{'막기':2,'강타':2,'내려찍기':2,'으스러트리기':1},
  passives:[['이건 내 꺼다!','공격으로 체력 피해를 줄 때마다 공적 +1, 최대 5 · 공적 1당 공격 위력 +10%'],['어리숙함','공격으로 체력 피해를 주지 못할 시 자신에게 취약 3 부여']]};
MID1.candidate={lv:[8,12],hp:500,acc:60,eva:45};
ENEMY_IMG.candidate=ENEMY_IMG.priest;if(typeof IMG_EYES!=='undefined'&&IMG_EYES.priest)IMG_EYES.candidate=IMG_EYES.priest;/* 그림이 오면 바꿈 */
{const _et=eTraits;eTraits=function(){const t=_et.apply(this,arguments),E=S.C&&S.C.E;if(E&&E.key==='candidate'&&E.merit>0)t.push({n:`공적 ${E.merit}`,v:+(.1*E.merit).toFixed(2)});return t}}
{const _ex=execAct;execAct=async function(name){const C=S.C,E=C&&C.E,a=ACT[name],r=S.run,on=E&&E.key==='candidate'&&a&&a.k==='atk',h0=r?r.hp:0;
  const out=await _ex.apply(this,arguments);
  if(on&&S.C===C&&!C.over&&r.hp>0&&alive(E)){if(r.hp<h0){if((E.merit||0)<5){E.merit=(E.merit||0)+1;fxAt('enemy',`공적 ${E.merit}`,'info');clog(`${E.name} · 이건 내 꺼다!: 공적 ${E.merit} (공격 위력 +${E.merit*10}%)`,'e')}}
    else{E.vuln=Math.min(10,(E.vuln||0)+3);fxAt('enemy','취약 3','info');clog(`${E.name} · 어리숙함: 자신에게 취약 3`,'e')}renderCombat()}
  return out}}
{const _fc=foeChipsOf;foeChipsOf=function(E){const o=_fc.apply(this,arguments);try{if(E&&E.key==='candidate'&&E.merit>0&&Array.isArray(o))o.push(stChip('str',`${E.merit}`,`공적 ${E.merit}`,'brass'))}catch(e){}return o}}
if(typeof STATUS_INFO!=='undefined')STATUS_INFO.push([/^공적/,'1당 공격 위력 +10% · 최대 5']);

/* ---------- 정예전 사이의 배급 식량: 10막 이단심문관을 제압한 뒤, 막 소모 없음 · 판정 없음 ---------- */
EV1.ration={title:'배급 식량',scene:'ash',nodes:{
  start:{L:[['p','허기가 밀려온다.'],['p','주변을 뒤져 배급 식량을 찾아냈다.']],C:[{b:'먹는다',go:'eat'},{b:'그냥 둔다',go:'leave'}]},
  eat:{L:[['p','평범한 한 끼였다.'],['y','최대 체력의 25% 회복']],fx:r=>{const m=(pt('healDown')?.75:1);r.hp=Math.min(r.maxHp,r.hp+Math.round(r.maxHp*.25*m))},end:1},
  leave:{L:[['p','식량을 두고 자리를 떴다.']],end:1}}};
{const _ar=afterReward;afterReward=function(){const r=S.run,M=r&&r.map;if(r&&M&&ch1Fixed(r)&&M.row===10&&r.at&&r.at.kind==='reward'&&!r.at.then&&!(r.flags&&r.flags.ration)){r.flags=r.flags||{};r.flags.ration=1;r.at={kind:'ev1',ev:'ration',node:'start',shown:1,hist:[]};save();return transition(resumeAt)}
  return _ar.apply(this,arguments)}}
