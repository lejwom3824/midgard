"use strict";
/* ================= V19 · 여러 적 전투 ================= */
const foes=()=>{const C=S.C;if(!C)return[];return C.foes||(C.E?[C.E]:[])};
const alive=f=>f&&f.hp>0&&!f.fled&&!f.dead;
const liveFoes=()=>foes().filter(alive);
/* V2.39.86.27 적이 행동할 때 눈에 띄게 — 행동하는 적을 붉게 비추고 위에 띠를 띄움, 내 패는 어둡게 */
function foeActOn(f){const C=S.C;stage.classList.add('foeact');let b=$('#actban');if(!b){b=document.createElement('div');b.id='actban';stage.appendChild(b)}
  b.innerHTML=`<b>${f.name}</b><small>${C.apBurst?'남은 거리 0 · 남은 불씨로 행동':'행동'}</small>`;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function foeActOff(){stage.classList.remove('foeact');const b=$('#actban');if(b)b.classList.remove('on')}
async function withFoe(f,fn){const C=S.C,prev=C.E;C.E=f;renderCombat();foeActOn(f);
  try{return await fn()}finally{foeActOff();if(S.C===C&&!C.over){C.E=alive(prev)?prev:(liveFoes()[0]||prev);renderCombat()}}}
function setTarget(f){const C=S.C;if(!C||C.over||!alive(f))return;C.E=f;renderCombat()}
/* 가중치 (V2.39.89.29): 고른 대상 외에 가장 가까운 인원부터 그 수만큼 함께 공격, 모자라면 남는 가중치 1당 +10%
   개별 가중치 = 한 명씩 차례로(주사위·연출 따로) / 광역 가중치 = 한 번의 공격으로 동시에(주사위 한 번, 연출 한 번, 적중·방어는 적마다)
   대절단 = 광역 가중치 5 */
const AREA_W=new Set(['f_dae','sp_zone','sp_wave','h_sweep','hf_spin']);
function cardWeight(c){const id=c.id;if(CARDS[id]&&CARDS[id].allFoes)return 1;if(CARDS[id]&&CARDS[id].wgt)return CARDS[id].wgt;let w=id==='f_dae'||id==='sp_zone'?5:id==='sp_wave'?3:id==='hf_spin'?3:id==='h_sweep'?2:0;return w}
function weightTargets(c){const C=S.C,w=cardWeight(c);if(CARDS[c.id]&&CARDS[c.id].allFoes){const tg=[C.E,...liveFoes().filter(f=>f!==C.E)];return{tg,wb:0,area:tg.length>1}}if(!w)return{tg:[C.E],wb:0,area:false};
  const others=liveFoes().filter(f=>f!==C.E),tg=[C.E,...others.slice(0,w)];return{tg,wb:Math.max(0,w-others.length),area:AREA_W.has(c.id)&&tg.length>1}}
/* ================= 소각 · 허약 · 취약 (1장에서 쓰는 키워드) ================= */
const BURN_CAP=300,BURN_DECAY=10;
/* 플레이어에게 부여 */
function a2Give(k,n){const C=S.C;if(!C||n<=0)return;
  if(k==='burn'){C.pBurn=Math.min(BURN_CAP,(C.pBurn||0)+n);fxAt('player',`소각 +${n}`,'info');return}
  if(k==='weak'){C.pWeak=Math.min(10,C.pWeak+n);fxAt('player',`허약 ${n}`,'info');badFx();return}
  if(k==='vuln'){C.pVuln=Math.min(10,C.pVuln+n);fxAt('player',`취약 ${n}`,'info');badFx();return}
  if(k==='bleed'){C.pBleed=(C.pBleed||0)+n;fxAt('player',`출혈 ${n}`,'info');badFx();return}
}
/* 출혈 (새 기획서): 대상이 카드를 쓸 때마다 출혈만큼 고정 피해(간접), 행동할 때마다 출혈 +1, 턴이 지나도 줄지 않음 · 회복 카드를 쓰면 그 사용의 출혈 피해를 받은 뒤 사라짐 */
function pBleedTick(healCard){const C=S.C;if(!C||!(C.pBleed>0))return;const n=C.pBleed;pIndirect(n,'출혈');if(healCard){C.pBleed=0;clog('회복 카드 — 출혈 소멸');fxAt('player','출혈 소멸','info')}else C.pBleed++}
/* ── 간접 피해 (소각) ── */
const phaseFoe=E=>!!(E.boss&&E.phase===1);
function withE(E,fn){const C=S.C,prev=C.E;C.E=E;try{return fn()}finally{if(alive(prev)||!alive(C.E))C.E=alive(prev)?prev:C.E}}
function pIndirect(n,lb){const C=S.C,r=S.run;if(n>0&&typeof diffTake==='function')n=Math.round(n*diffTake());if(n<=0)return 0;const b=Math.min(C.block,n);C.block-=b;const l=Math.min(n-b,Math.max(0,r.hp-1));r.hp-=l;
  fxAt('player',`${lb} -${l}`,'self');clog(`자신의 ${lb} ${n} (간접 · 체력 1 아래로 내려가지 않음)${b?` · 방어도 ${b} 흡수`:''} → 피해 ${l}`);return l}
/* 턴 종료 (플레이어 턴 끝) — 소각 고정 피해 */
function a2EndTick(){const C=S.C;
  for(const f of liveFoes()){if(C.over)break;
    if(f.burn>0&&alive(f)){const n=f.burn;withE(f,()=>fixedDmg(n,'소각',false,true));f.burn=Math.max(0,f.burn-BURN_DECAY)}}
  if(C.over)return;
  if(C.pBurn>0){pIndirect(C.pBurn,'소각');C.pBurn=Math.max(0,C.pBurn-BURN_DECAY)}}
const cardKind=d=>{const t=(d.d||[]).map(x=>x.t);return t.includes('atk')?'atk':t.includes('def')?'def':t.includes('eva')?'eva':null};
/* ================= 전투 시작·턴 훅 ================= */
function a2CombatStart(C){C.baseMax=S.run.maxHp}
/* 턴 종료 — 도망(적) */
async function a2EndTurn(){const C=S.C;
  for(const E of liveFoes()){if(E.key==='cultist'&&!E.noFlee&&E.hp<=E.maxHp*.5){
    if(S.run.sit&&!sitSeen('flee')){sitMark('flee');await sitFlee(E)}
    E.fled=true;C.fledAny=true;clog(`${E.name} 도망침`,'e');await fleeAnim(E);toast('점조직',`${E.name}이(가) 도망쳤다`)}}
  if(!liveFoes().length){winCombat({fled:true});return true}
  if(!alive(C.E))C.E=liveFoes()[0];
  return false;
}
/* 적의 턴 끝 (그 적이 C.E일 때) — 깨짐은 다음 턴까지 */
function a2EnemyTurnEnd(E){const C=S.C;if(E.crack&&C.turn>(E.crackT||0))E.crack=0}
/* 적이 쓰러질 때 — 남은 적이 있으면 대상만 바꿈 */

function foeDown(E){const C=S.C;if(E.dead)return false;if(E.dummy&&S.run&&S.run.train){E.hp=E.maxHp;E.block=0;fxAt('enemy','복구','heal');renderCombat();return false}E.dead=true;try{sfx('foeDown')}catch(e){}$('#enemy').classList.add('dead');
  if(E.boss&&C.foes&&C.foes.some(f=>f.knight)){C.foes=C.foes.filter(f=>!f.knight);clog('에인헤랴르가 물러난다','e')}
  const left=liveFoes();if(!left.length){winCombat({});return true}
  clog(`${E.name} 쓰러짐`,'h');toast('처치',`${E.name}`);
  setTimeout(()=>{if(S.C===C&&!C.over){$('#enemy').classList.remove('dead');C.E=alive(C.E)?C.E:liveFoes()[0];renderCombat()}},REDUCED?60:420);return true}
function a2CombatEnd(C){if(!C||C.endDone)return;C.endDone=true}

/* ================= 도망치기 (플레이어) — 1턴 소모 후 판정, 성공하면 보상 없이 도망 (노드는 미개척), 실패하면 그 턴만 상대 카드 값 2배 · 정예·보스는 불가 =================
   성공률 = 100 − ((상대 명중 − 20) − ((내 회피 + 20) − 50)) — 두 값을 합치는 식은 문서에 없어 적중률 공식을 뒤집어 씀 (임시), 5~95% */
function fleeChance(){const C=S.C;const acc=Math.max(...liveFoes().map(f=>{const pv=C.E;C.E=f;const a=enemyAcc();C.E=pv;return a}));
  return clamp(Math.round(100-((acc-20)-((pEva()+20)-50))),5,95)}
function canFlee(){const C=S.C;if(S.run&&S.run.train)return false;return!!(C&&!C.over&&!C.noFlee&&!(C.E&&C.E.rift)&&liveFoes().every(f=>f.tier==='normal')&&!C.rush&&!S.tb&&!S.run.tutB)}
function fleeTry(){const C=S.C;if(!canFlee()||C.phase!=='player'||S.busy||C.select)return;
  confirmBox('도망칠까요?',`이번 턴을 쓰고 주사위를 굴린다. 성공 ${fleeChance()}% — 성공하면 보상 없이 도망치고 이 막은 미개척으로 남는다. 실패하면 이번 턴 상대 카드 값이 2배가 된다.`,'도망친다',()=>{C.fleeTry=true;endTurn()})}
function fleeResolve(){const C=S.C;if(!C.fleeTry)return false;C.fleeTry=false;const ch=fleeChance(),roll=ri(1,100),ok=roll<=ch;
  clog(`도망치기 · 성공률 ${ch}% · 판정 ${roll} → ${ok?'성공':'실패'}`,'h');
  if(!ok){C.fleeX=2;toast('도망 실패','이번 턴 상대 카드 값 2배');return false}
  toast('도망쳤다','보상 없이 빠져나왔다');C.over=true;C.phase='over';S.busy=false;a2CombatEnd(C);const r=S.run;
  setTimeout(()=>{hideCombatUI();r.next=null;
    {const M=r.map,u=r.mapUndo;if(u){M.row=u.row;M.path.pop();M.opts=u.opts;M.shops=u.shops;r.floor=u.floor}r.at=null;save();showMap()}},REDUCED?60:500);return true}

/* ================= 난이도 (문서: 난이도) — 적 1레벨 기준 체력·공방렙 보정, 얻는 돈 ================= */
const diffEm=()=>{const D=CDIFF[(S.run&&S.run.diff)||'easy'];return D?D.em:1};
const diffGm=()=>{const D=CDIFF[(S.run&&S.run.diff)||'easy'];return D?D.gm:1};


/* V2.39.86.27 카드를 낼 때마다 적 행동 포인트 칸이 번쩍이며 -1 */
function apDropFx(){if(REDUCED)return;for(const g of document.querySelectorAll('#eplate .forbs2 .or.a,#foefigs .ufoe:not(.dead) .forbs2 .or.a')){g.classList.remove('drop');void g.offsetWidth;g.classList.add('drop');const m=document.createElement('span');m.className='apminus';m.textContent='-1';g.appendChild(m);setTimeout(()=>m.remove(),800)}}
