"use strict";
/* ===== V2.43.97.32 무기 · 둔기 · 창 사건 (웹게임 문서: 다음에 적용할 변경안 → 확정)
   무기 9종(검·창·망치 × 조잡한·가공된·멋들어진) + 노르드교 무기, 무기 보관함과 바꿔 들기, 1장 상점 무기 칸
   둔기 거리 규칙: 가까움 = 남은 거리 50% 이하 · 가까울 때만 공격 · 멀 때 쓰거나 가까울 때 내 체력바에 놓으면 공격 위력의 절반만큼 방어도
   둔기 카드, 둔기 숙련도(자세 4 · 합성 4 · 패시브 4), 창 사건 */

/* 둔기 카드 정의는 02-cards.js (카드 목록 순서대로) */
/* 망치 돌리기 · 뼈와 살의 해체학도 둔기 카드 */
CARDS.e_spin.hammer=1;CARDS.e_anat.hammer=1;
/* V2.43.98.33 임시 등급 확정 — 일반 70 · 고급 160 */
Object.assign(CARD_PRICE,{c_est:160,c_stance:160,n_weak:70,n_tear:70,n_force:160,e_curse:70,e_admon:70,e_excom:160,e_charge:160,e_shatter:160,e_crush:160,e_bash:160,e_rend:70,e_spin:70,tidy:70,sp_butt:70,sp_counter:160,h_hit:45,h_break:70,h_bone:55,h_shield:65,h_strike:170,h_double:180,h_pierce:190,h_sweep:190,h_pull:150,h_crush:320,h_wall:340,h_sound:300});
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
/* 무기를 바꿔 들면 그 무기로 쓸 수 없는 덱 카드는 카드 보관함으로 */
function wpnEquip(i){const r=S.run,b=wbagOf(r),k=b[i];if(!k||!WEAPON[k])return;b.splice(i,1);if(r.weapon)b.push(r.weapon);r.weapon=k;
  const out=r.deck.filter(c=>!wpnOk(c.id));r.store=r.store||[];for(const c of out){r.deck.splice(r.deck.indexOf(c),1);r.store.push(c)}
  toast('무기',`「${WEAPON[k].n}」 장착${out.length?` · 쓸 수 없는 카드 ${out.length}장은 카드 보관함으로`:''}`);save()}
/* 1장 상점 무기 칸: 아직 없는 무기 중 무작위 (조잡한 50% · 가공된 35% · 멋들어진 15%) */
function shopWeapon(r){const left=WPN_SHOP.filter(k=>!ownWpn(r,k));if(!left.length)return null;
  let t=wpick({1:50,2:35,3:15});for(let i=0;i<3;i++){const L=left.filter(k=>WEAPON[k].tier==+t);if(L.length){const k=pick(L);return{k,price:Math.round(WPN_PRICE[t]*shopMul())}}t=t==1?2:t==2?3:1}return null}

/* ---------- 둔기 거리 규칙 ---------- */
const hamClose=E=>!!(E&&E.key==='connector')||distOf(E)<=.5;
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
/* 관성의 법칙: 턴 종료 시 그 턴 적중한 공격 주사위 수 × 25 */
function inertiaEnd(){const C=S.C;if(!pasOn('inertia'))return;const n=C.hdT&&C.hdT.t===C.turn?C.hdT.n:0;if(!n||!C.E||!alive(C.E))return;fixedDmg(n*25,`관성의 법칙 ${n}회`)}
const HM_PAS={hf_spin:['rot','회전률'],hf_big:['chainF','연쇄골절'],hf_inert:['inertia','관성의 법칙'],hf_heavy:['heavy','천근']};
STATUS_INFO.push([/^회전률/,'둔기 공격 적중마다 회전 1 · 회전 1당 공격 +10% · 회피 -5 · 최대 5 · 전투 동안 유지'],[/^회전 /,'회전 1당 공격 +10% · 회피 -5 · 최대 5'],[/^연쇄골절/,'둔기 공격 적중 시 골절 · 전투 동안 유지'],[/^관성의 법칙/,'턴 종료 시 그 턴 적중한 공격 주사위 수 × 25 피해 · 전투 동안 유지'],[/^천근/,'둔기 공격 적중 시 깨짐 1단계 · 전투 동안 유지']);

/* ---------- 창 사건 (1장 1~9막 중 무작위 한 막) — 새 기획서 장별 내용 ----------
   말을 걸어 본다(판정): 제자로 받아 달라고 한다(성공 이상) → 창무의 비급서
     창을 쥐어 보고 싶다고 한다(성공 이상) → 멋지다고 하고 자신도 가지고 싶다고 한다(대성공) → 창무의 비급서 · 노르드교 가공된 창
     대련 신청을 한다 → 노르드교 창비무파 전투
       궁극기를 맞음: 체력 1 이하 후 회복, 살아남음 → 노르드교 가공된 창 · 창무의 비급서 · 일창필살
       궁극기 전 승리 → 노르드교 가공된 창 · 창무의 비급서 · 궁극기 전 패배 → 없음 */
EV1.spear={title:'창 사건',scene:'ash',nodes:{
  start:{L:[['p','창의 깃대에 붉은 천을 감은 3명이 있다.']],C:[{b:'말을 걸어 본다',tags:[['판정 · 카드 3장 중 1장','roll']],roll:50,ok:'talk',ng:'talk',great:'talk'},{b:'그냥 지나간다',go:'pass'}]},
  pass:{L:[['y','아무 일도 일어나지 않았다']],end:1},
  /* min:1 은 성공부터, min:2 는 대성공에서만 뜨는 선택지. 대련 신청은 언제나 */
  talk:{L:[['y','판정 {roll} / 기준 {need} — {res}'],['s','"대련 신청인가? 아니면 우리 분파에도 드디어 관심이? 뭐 어찌 됐든 무슨 용건이지?"']],
    C:[{b:'제자로 받아 달라고 한다',go:'pupil',min:1},{b:'창을 쥐어 보고 싶다고 한다',go:'hold',min:1},{b:'대련 신청을 한다',go:'duel'}]},
  pupil:{L:[['s','"스승님의 허락은 없지만 그럼 막내 제ㅈ"'],['s','"아 아픕니다 사형!!"'],['s','"아야.. 아무래도 안 될 것 같구나 내 이 비공식으로라도 제자로 삼게 비급서라도 주마"'],['y','창무의 비급서를 받았다']],fx(r){spBookGive(r)},end:1},
  hold:{L:[['s','"어때? 가볍지? 특제로 가공한 창이다 생각보다 다루기 힘들지만 잘 쓰면 나처럼 강하지"']],
    C:[{b:'멋지다고 하고 자신도 가지고 싶다고 한다',go:'praise',min:2},{b:'하나 달라고 한다',go:'ask'}]},
  ask:{L:[['s','"응? 으음.."'],['s','"대련해서 이기면 내 권한으로 하나 주지"']],
    C:[{b:'대련한다',tags:[['전투 · 노르드교 창비무파','fight']],fight:()=>[spSparFoe()],after:'win',spar1:1}]},
  praise:{L:[['s','"크으으 드디어 알아보는 자가 나타났군 자 가지세나 자네도 연습하면 우리의 동포가 될 수 있다네!"'],['y','창무의 비급서와 노르드교 가공된 창을 얻었다']],fx(r){spBookGive(r);spSpearGive(r)},end:1},
  duel:{L:[['s','"어디 한번 싸워 보세나 자네의 검과 우리의 창은 어디까지 닮아 있을지!"']],
    C:[{b:'대련한다',tags:[['전투 · 노르드교 창비무파','fight']],fight:()=>[spSparFoe()],after:'win',spar1:1}]},
  win:{L:[['y','창무의 비급서와 노르드교 가공된 창을 얻었다'],['y','노르드교 창비무파를 알게 되었다']],fx(r){spBookGive(r);spSpearGive(r);r.flags.spSect=1},end:1},
  ultWin:{L:[['p','창끝이 멈춘 자리에서 겨우 숨을 몰아쉰다.'],['s','"그걸 맞고도 서 있다니! 자네, 그 창을 기억해 두게나"'],['y','체력 1까지 버틴 뒤 회복했다'],['y','노르드교 가공된 창 · 창무의 비급서 · 일창필살을 얻었다']],
    fx(r){spBookGive(r);spSpearGive(r);r.flags.spSect=1;r.ults=r.ults||[];if(!r.ults.includes('u_ilchang')){r.ults.push('u_ilchang');addToDeck('u_ilchang')}},end:1},
  lose:{L:[['s','"자네는 강하다네 정진하게나"'],['y','아무것도 얻지 못했다']],end:1}}};
/* 창무의 비급서: 사용 = 읽기, 1회 · 6장 중 1장을 골라 얻음 · 읽은 뒤에도 보관함에 남음 (장비 보관함에서 읽음) */
const SP_BOOK_IDS=['sp_butt','sp_counter','sp_push','sp_first','sp_focus','sp_swirl'];
function spBookGive(r){r.flags=r.flags||{};r.flags.spBook=1;r.keep=r.keep||[];if(!r.keep.includes('spbook'))r.keep.push('spbook')}
const spBookRead=r=>!!(r&&r.flags&&r.flags.spRead);
async function spBookUse(){const r=S.run;if(!r||spBookRead(r)||!(r.keep||[]).includes('spbook'))return false;
  const pick0=await pickCardModal('창무의 비급서','읽는다 · 아래 6장 중 1장을 골라 카드 보관함에 넣습니다 (한 번만)',SP_BOOK_IDS.filter(id=>CARDS[id]).map(id=>({uid:UID++,id})),'나중에 읽는다');
  if(!pick0)return false;r.flags.spRead=1;addToDeck(pick0.id);toast('창무의 비급서',`「${CARDS[pick0.id].name}」 — 카드 보관함으로`);save();return true}
function spSpearGive(r){if(!ownWpn(r,'n_spear'))wbagOf(r).push('n_spear')}
function spSparFoe(){const e=makeEnemy('sect');e.rwNormal=1;e.spar1=1;return e}
const KEEP_ITEM={warm:{n:'따뜻한 온기',t:'보유 시 턴당 체력 2% 회복'},spbook:{n:'창무의 비급서',get t(){return spBookRead(S.run)?'읽었다 · 창 숙련도 카드를 얻는 조건 · 일창필살 위력 50%':'사용 = 읽기, 1회 · 자루 치기 · 맞찌르기 · 밀어내기 · 선제격 · 일점집중 · 휘감기 중 1장을 골라 얻음 · 읽은 뒤에도 보관함에 남음'}},acadbook:{n:'아카데미 교재',t:'보유 시 패시브 예술적 감각 해금'}};
/* ---------- 노르드교 창비무파 (새 기획서 캐릭터 탭) — Lv65, 해금되지 않아 Lv25 기준 · 체력만 Lv65 기준 (36-midgard.js MID1) ---------- */
ENEMY.sect={name:'노르드교 창비무파',sub:'',tier:'normal',lv:25,hp1:75,acc:55,eva:55,ap:[3,5],art:'cultist',nord:1,
  deck:{'무영창':2,'관천창':2,'파진격':1,'백화난창':1,'회룡퇴':1,'일창필살':1},
  passives:[['제한','해금되지 않아 Lv25 기준으로 싸움 · 체력만 Lv65 기준 · 창 기술 위력 제한됨'],['대련','궁극기 일창필살에 맞으면 체력 1까지 버틴 뒤 회복하고 대련이 끝남']]};
ENEMY_IMG.sect=ENEMY_IMG.cultist;
Object.assign(ACT,{
  '무영창':{k:'atk',d:[A(80,110)],cost:1,sure:1,desc:'회피 불가 · 위력 400~550 (제한됨)'},
  '회룡퇴':{k:'atk',d:[A(60,80)],cost:1,desc:'적중 시 자신의 남은 거리 +2 · 위력 300~400 (제한됨)',fx:async hit=>{const E=S.C.E;if(hit&&E.apMax>0){E.ap=Math.min(E.apMax,E.ap+2);clog(`${E.name}: 회룡퇴 — 남은 거리 +2`,'e')}}},
  '파진격':{k:'atk',d:[A(130,170)],cost:2,shatter:1,desc:'파쇄 · 위력 650~850 (제한됨)'},
  '관천창':{k:'atk',d:[A(180,240)],cost:2,desc:'위력 900~1200 (제한됨)'},
  '백화난창':{k:'atk',d:[A(45,60),A(45,60),A(45,60),A(45,60),A(45,60)],cost:3,desc:'5번 공격 · 위력 225~300 (제한됨)'},
  '일창필살':{k:'atk',d:[A(1200,2000)],cost:4,ult:1,spare:1,desc:'궁극기 · 맞으면 체력 1까지 버틴 뒤 회복 (대련)',ultIf:E=>(E.cMax||0)>=4,
    pre(E){E._hp0=S.run.hp},fx:async hit=>{const C=S.C,E=C.E;if(hit&&C.atInfo&&C.atInfo.ev1&&C.atInfo.ev1.spar1)await spUltEnd(E)}},
});
/* 일창필살에 맞음 → 체력 1까지 버틴 뒤 회복, 대련 끝 (사건의 궁극기를 맞음 결과로) */
async function spUltEnd(E){const C=S.C,r=S.run;if(!C||C.over)return;await wait(500);C.over=true;C.phase='over';S.busy=false;
  r.hp=Math.max(1,Math.min(r.maxHp,E&&E._hp0!=null?E._hp0:r.maxHp));toast('살아남았다','체력 1까지 버틴 뒤 회복');clog('일창필살을 맞고 살아남음 — 대련 끝','h');
  a2CombatEnd(C);hideCombatUI();r.at={kind:'ev1',ev:C.atInfo.ev1.ev,node:'ultWin',shown:1,hist:[]};r.next=null;save();transition(resumeAt)}
/* 일창필살 (주인공): 비급서를 읽으면 위력 50% (3장 재회 후 지도를 받으면 100% — 3장은 아직 없음) */
CARDS.u_ilchang={name:'일창필살',cost:4,type:'atk',rar:'ult',ult:1,d:[A(1200,2000)],xFn:()=>spBookRead(S.run)?.5:0,canFn:()=>spBookRead(S.run)?null:'창무의 비급서를 읽어야 쓸 수 있습니다',text:'공격 1200~2000\n창무의 비급서를 읽으면 위력 50%',flavor:''};
