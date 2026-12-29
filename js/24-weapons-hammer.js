"use strict";
/* ===== V2.43.97.32 무기 · 둔기 · 창 사건 (웹게임 문서: 다음에 적용할 변경안 → 확정)
   무기 9종(검·창·망치 × 조잡한·가공된·멋들어진) + 노르드교 무기, 무기 보관함과 바꿔 들기, 1장 상점 무기 칸
   둔기 거리 규칙: 가까움 = 남은 거리 50% 이하 · 가까울 때만 공격 · 멀 때 쓰거나 가까울 때 내 체력바에 놓으면 공격 위력의 절반만큼 방어도
   둔기 카드, 둔기 숙련도(자세 4 · 합성 4 · 패시브 4), 창 사건 */

/* 둔기 카드 정의는 02-cards.js (카드 목록 순서대로) */
/* 망치 돌리기 · 뼈와 살의 해체학도 둔기 카드 */
CARDS.e_spin.hammer=1;CARDS.e_anat.hammer=1;
/* V2.43.98.33 임시 등급 확정 — 일반 70 · 고급 160 */
Object.assign(CARD_PRICE,{c_est:160,c_stance:160,n_weak:70,n_tear:70,n_force:160,e_curse:70,e_excom:160,e_charge:160,e_shatter:160,e_crush:160,e_bash:160,e_rend:70,e_spin:70,tidy:70,sp_butt:70,sp_counter:160,h_hit:45,h_break:70,h_bone:55,h_shield:65,h_strike:170,h_double:180,h_pierce:190,h_sweep:190,h_pull:150,h_crush:320,h_wall:340,h_sound:300});
/* 카드 등급 고급 (일반과 희귀 사이) */
GRADE.adv='고급';GRADE_RANK.adv=1.5;
const HM_FUSE=new Set(['hf_spin','hf_big','hf_inert','hf_heavy']);

/* ---------- 무기 ---------- */
const WPN_SHOP=['w_s1','w_s2','w_s3','w_p1','w_p2','w_p3','w_h1','w_h2','w_h3'];
const WPN_PRICE={1:150,2:600,3:1500};
const wbagOf=r=>r.wbag||(r.wbag=[]);
const ownWpn=(r,k)=>r.weapon===k||wbagOf(r).includes(k);
const hammerN=()=>{const r=S.run;if(!r)return 0;if(r.train)return 1;return(WCLS[r.weapon]==='둔기'?1:0)+wbagOf(r).filter(k=>WCLS[k]==='둔기').length};
function wpnGive(k,msg){const r=S.run;if(!WEAPON[k])return;wbagOf(r).push(k);toast('무기',`「${WEAPON[k].n}」 — ${msg||'장비 보관함으로'}`);save()}
/* 무기를 바꿔 들면 그 무기로 쓸 수 없는 덱 카드는 카드 보관함으로 · 그 계열을 처음 장착하면 첫 자세를 바로 고름 */
function wpnEquip(i){const r=S.run,b=wbagOf(r),k=b[i];if(!k||!WEAPON[k])return;b.splice(i,1);if(r.weapon)b.push(r.weapon);r.weapon=k;
  const out=r.deck.filter(c=>!wpnOk(c.id));r.store=r.store||[];for(const c of out){r.deck.splice(r.deck.indexOf(c),1);r.store.push(c)}
  toast('무기',`「${WEAPON[k].n}」 장착${out.length?` · 쓸 수 없는 카드 ${out.length}장은 카드 보관함으로`:''}`);save();
  const cls=WCLS[k];if(r.mode==='human'&&!r.train&&MS_CLS[cls]){const m=msOf(r,cls);if(m.step===0){m.step=1;m.uses=Math.max(m.uses,MS_STEP[0]);save();return stanceWindow(1,cls).then(()=>{try{if(S.C&&!S.C.over&&S.screen==='combat')renderCombat();else renderTop()}catch(e){}})}}}
/* 1장 상점 무기 칸: 아직 없는 무기 중 무작위 (조잡한 50% · 가공된 35% · 멋들어진 15%) */
function shopWeapon(r){const left=WPN_SHOP.filter(k=>!ownWpn(r,k));if(!left.length)return null;
  let t=wpick({1:50,2:35,3:15});for(let i=0;i<3;i++){const L=left.filter(k=>WEAPON[k].tier==+t);if(L.length){const k=pick(L);return{k,price:Math.round(WPN_PRICE[t]*shopMul())}}t=t==1?2:t==2?3:1}return null}

/* ---------- 둔기 거리 규칙 ---------- */
const hamClose=E=>pDist(E)<=.5;/* 거리가 없는 적은 pDist가 가까움으로 봄 */
const hamDual=id=>{const d=id&&CARDS[id];return!!(d&&d.hammer&&d.type==='atk')};
/* 망치 카드가 이번에 공격인지 방어도인지 */
function hamMode(c){const d=CARDS[c.id],C=S.C;if(!d||!d.hammer||d.type!=='atk')return null;if(C.hamSelf)return'block';if(d.throwAny)return'atk';return hamClose(C.E)?'atk':'block'}
function hamDeny(c){const C=S.C;if(c.id==='hm_throw'){const u=C.throwT&&C.throwT.t===C.turn?C.throwT.n:0;if(u>=hammerN())return`이번 턴에 던질 망치가 없습니다 · ${u}/${hammerN()}`}return null}
function hamFrac(E,n,why){const C=S.C;if(!E||!alive(E))return;E.fracEnd=Math.max(E.fracEnd!=null&&E.fracEnd>=C.turn?E.fracEnd:C.turn,C.turn+(n||2));C.fracN=(C.fracN||0)+1;fxAt('enemy','골절','info');clog(`${why?why+': ':''}${E.name}에게 골절 (턴 시작 불씨 -1, ${E.fracEnd-C.turn+1}턴)`)}
function crackOn(E,n,why){const C=S.C;if(!E||!alive(E))return;E.crack=Math.min(3,(E.crack||0)+(n||1));E.crackT=C.turn;fxAt('enemy',`깨짐 ${E.crack}단계`,'info');clog(`${why?why+': ':''}${E.name} 깨짐 ${E.crack}단계`)}
/* 카드를 내기 직전: 방어도 쓰기인지 정하고 대상 상태를 기억 */
function hamBefore(c,U){const C=S.C,d=CARDS[c.id];C.curHam=!!(d&&d.hammer&&d.type==='atk');C.hamBlk=C.curHam&&hamMode(c)==='block';C.hamSelf=false;C.hamBlk0=!!(C.E&&C.E.block>0);C.hamFr0=!!(C.E&&eFracOn(C.E));C.shBroke=0;
  if(U&&c.id==='hm_throw'){C.throwT=C.throwT&&C.throwT.t===C.turn?{t:C.turn,n:C.throwT.n+1}:{t:C.turn,n:1}}
  if(C.hamBlk)clog(`${d.name}: ${C.E&&!hamClose(C.E)?'멀어서':'내 체력바에 놓아'} 공격 위력의 절반만큼 방어도`)}
/* 공격 주사위가 적중할 때마다 (카드 공격) */
function hamHit(E){const C=S.C;C.hdT=C.hdT&&C.hdT.t===C.turn?{t:C.turn,n:C.hdT.n+1}:{t:C.turn,n:1};if(!C.curHam||C.hamBlk)return;
  if(pasOn('rot')&&(C.rot||0)<5){C.rot=(C.rot||0)+1;clog(`회전률: 회전 ${C.rot}`)}
  if(pasOn('chainF'))hamFrac(E,2,'연쇄골절');
  if(pasOn('heavy'))crackOn(E,1,'천근');
  if(C.boneArm){C.boneArm=false;hamFrac(E,2,'뼈 노리기')}}
/* 카드를 다 낸 뒤 */
function hamAfter(c,hitAny,hadAtk){const C=S.C,E=C.E,id=c.id;
  if(id==='h_bone'){if(E&&alive(E)&&eFracOn(E)){E.fracEnd+=2;fxAt('enemy','골절 +2턴','info');clog(`뼈 노리기: ${E.name} 골절 +2턴`)}else clog('뼈 노리기: 상대가 골절 상태가 아니다');return}
  if(id==='h_pull'){if(E&&alive(E)&&!E.noAct&&E.apMax>0){const a0=E.ap;E.ap=Math.max(1,E.ap-2);if(E.ap<a0)clog(`끌어당기기: ${E.name} 남은 거리 -${a0-E.ap}`)}C.keepAp=(C.keepAp||0)+1;return}
  if(!C.curHam||C.hamBlk)return;
  const w=wNow();if(w&&w.hb&&hadAtk&&hamClose(E))gainBlock(w.hb,0,WEAPON[S.run.weapon].n);
  if(id==='hm_spin'&&hadAtk&&!hitAny&&E&&alive(E)&&!E.noAct&&E.apMax>0){const a0=E.ap;E.ap=Math.max(1,E.ap-1);if(E.ap<a0)clog(`회전 견제: 빗나감 → ${E.name} 남은 거리 -1`)}
  if(!hitAny||!E||!alive(E))return;
  if(id==='h_shield'&&C.hamBlk0)hamFrac(E,2,'방패째 치기');
  if(id==='h_double'&&C.hamFr0){E.fracEnd+=1;clog(`덧치기: ${E.name} 골절 1턴 연장`)}
  if(id==='h_crush'&&C.hamFr0){C.energy+=1;fxAt('player','불씨 +1','info');clog('분쇄: 상대가 골절 상태 — 불씨 +1')}
  }
/* 관성의 법칙: 턴 종료 시 그 턴 적중한 공격 주사위 수 × 60 */
function inertiaEnd(){const C=S.C;if(!pasOn('inertia'))return;const n=C.hdT&&C.hdT.t===C.turn?C.hdT.n:0;if(!n||!C.E||!alive(C.E))return;fixedDmg(n*60,`관성의 법칙 ${n}회`)}
const HM_PAS={hf_spin:['rot','회전률'],hf_big:['chainF','연쇄골절'],hf_inert:['inertia','관성의 법칙'],hf_heavy:['heavy','천근']};
STATUS_INFO.push([/^회전률/,'둔기 공격 적중마다 회전 1 · 회전 1당 공격 +10% · 회피 -5 · 최대 5 · 전투 동안 유지'],[/^회전 /,'회전 1당 공격 +10% · 회피 -5 · 최대 5'],[/^연쇄골절/,'둔기 공격 적중 시 골절 · 전투 동안 유지'],[/^관성의 법칙/,'턴 종료 시 그 턴 적중한 공격 주사위 수 × 60 피해 · 전투 동안 유지'],[/^천근/,'둔기 공격 적중 시 깨짐 1단계 · 전투 동안 유지']);

/* ---------- 창 사건 (1장 1~9막 중 무작위 한 막) ---------- */
EV1.spear={title:'창 사건',scene:'ash',nodes:{
  start:{L:[['p','창의 깃대에 붉은 천을 감은 3명이 건물에 기대어 도란도란 이야기하는 모습이다.'],['i','말을 걸어 볼까?']],C:[{b:'말을 걸어 본다',tags:[['판정 · 카드 3장 중 1장','roll']],roll:50,ok:'talk',ng:'talk',great:'talk'},{b:'지나간다',go:'pass'}]},
  pass:{L:[['y','아무 일도 일어나지 않았다']],end:1},
  /* 새 기획서 장별 내용 · 창 사건 (12월 19일): 소개 · 창 질문은 선택지로 돌아감, 제자 · 창 쥐기는 판정 성공 이상(min:1), 대련은 언제나. 대사는 시나리오 작성안 1장 창 사건 */
  talk:{L:[['y','판정 {roll} / 기준 {need} — {res}'],['s','"반갑네 무슨 용건이라도?"','창비무파'],['s','"아니면 우리 창비무파에 관심이 있어서?"','창비무파']],C:null},
  intro:{L:[['s','"우리들은 창비무파라네 노르드교의 단원 중 하나지"','창비무파'],['s','"총 인원은 넷, 스승님은 여기 안 계신다네."','창비무파'],['s','"혹시 자네도 입단하지 않겠나?"','창비무파']],C:null},
  what:{L:[['s','"아아 이거 말인가?"','창비무파'],['s','"창일세, 당연히 창처럼 보이니 창 아니겠나?"','창비무파'],['s','"상대를 찌르고 밀어내는 무기이지"','창비무파'],['s','"득도만 하면, 스승님처럼 창질 한 번으로 거대한 바위도 조각낼 수 있다네"','창비무파'],['s','"지금의 본인 정도라면, 그 창의 끝을 조금이라도 따라 할 수 있지 않을까..."','창비무파'],['s','"미안하네 쓸모없는 말이 많았군"','창비무파']],C:null},
  pupil:{L:[['s','"그럼 스승님의 허락은 없었지만 한번..."','창비무파'],['s','"...알겠으니 그런 무서운 눈으로 노려보지 마십시오 사형."','창비무파'],['s','"안타깝게도 불가능할 것 같네, 대신 마음이라도 받았으니 비급서라도 줌세."','창비무파'],['y','비급서를 받았다.']],fx(r){spBookGive(r)},end:1},
  hold:{L:[['s','"어떤가?"','창비무파'],['s','"가볍지 않은가."','창비무파'],['s','"본인이 특제로 가공한 창이라네.. 조금은 낡았지만"','창비무파'],['s','"너무 가벼워 오히려 다루기는 힘들지만 적응한다면"','창비무파'],['s','"창과 내가 하나가 된 기분을 누릴 수 있고"','창비무파'],['s','"원한다면 그 창은 줄 수 있다네"','창비무파'],['y','노르드교 가공된 창을 받았다']],fx(r){spSpearGive(r)},end:1},
  duel:{L:[['s','"자 대련인가! 대련 신청을 받아들이지!"','창비무파']],
    C:[{b:'대련한다',tags:[['전투 · 노르드교 창비무파','fight']],fight:()=>[spSparFoe()],after:'win',spar1:1}]},
  win:{L:[['s','"역시 수배된 이유가 있군! 마음에 들었어. 가져가세나. 자네 정도의 실력자라면 익히는 덴 오래 걸리지 않을 거라네. 우리의 창술을 사용하면서 널리 퍼트려 주시게"','창비무파'],['y','노르드교 가공된 창을 받았다']],fx(r){spSpearGive(r);r.flags.spSect=1},end:1},
  lose:{L:[['s','"...수배가 되어 있길래 기대했건만, 그다지 강력하진 않구만.."','창비무파'],['y','아무것도 얻지 못했다']],end:1}}};
/* 말을 걸었을 때의 선택지 — 소개 · 창 질문을 들은 뒤에도 같은 선택지로 돌아감 */
/* 대화 선택지(talk:1 — 듣고 같은 선택지로 돌아옴)와 진행 선택지는 아이콘으로 구분 (소유자 12월 19일). 진행은 한 화면에 3개까지: 제자 · 창 쥐기(판정 성공 이상) · 대련 */
{const SP_ASK=[{b:'소개를 부탁한다',go:'intro',talk:1},{b:'창이 어떤 무기인지 궁금하다고 한다',go:'what',talk:1},{b:'제자로 받아 달라고 한다',go:'pupil',min:1},{b:'창을 쥐어 보고 싶다고 한다',go:'hold',min:1},{b:'대련 신청을 한다',go:'duel',icon:'fight'}];
  for(const k of['talk','intro','what'])EV1.spear.nodes[k].C=SP_ASK}
/* 창무의 비급서: 얻는 즉시 창 카드를 15회 쓴 만큼 창 숙련도가 오름 (한 번만) */
function spBookGive(r){r.flags=r.flags||{};r.flags.spBook=1;r.keep=r.keep||[];if(!r.keep.includes('spbook'))r.keep.push('spbook')}
function spSpearGive(r){if(!ownWpn(r,'n_spear'))wbagOf(r).push('n_spear')}
function spSparFoe(){const e=makeEnemy(ENEMY.spearSect?'spearSect':'cultist');e.name='노르드교 창비무파';e.rwNormal=1;e.spar1=1;return e}
const KEEP_ITEM={warm:{n:'따뜻한 온기',t:'보유 시 턴당 체력 2% 회복'},spbook:{n:'창무의 비급서',t:'읽으면 창 카드 1장을 받고 창 자세를 고름 · 읽은 뒤에도 남음'},acadbook:{n:'아카데미 교재',t:'보유 시 패시브 예술적 감각 해금'}};
