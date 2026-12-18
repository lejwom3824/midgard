"use strict";
/* ===== V2.42.94.29 1장 사건 (웹게임 문서: 장별 내용 · 1장 사건) =====
   사건 화면: 문단은 누를 때마다 하나씩 아래에서 올라옴 · 화면 어디를 눌러도 넘어감 · SKIP은 장면 그림 오른쪽 아래
   선택지는 문단을 다 읽은 뒤 마지막 문단 바로 밑에 나옴 · 결과 표시(판정·전투·비용)는 선택지 옆 작은 표시
   줄 종류: p 서술 · s 대사 · i 속마음 · y 시스템 문구 */
/* 백색불의 기사 — 번제 구도자를 이긴 뒤 결말 (가만히 있는다 · 도망 실패 공통) */
const WF_END=[['p','말릴 새도 없이 두 명의 사람은 불 속으로 걸어 들어갔다.'],['p','그 둘의 표정은 어딘가 결연하고 안심되어 보인다.'],['p','그 표정이 무표정으로 바뀌기에는 얼마 걸리지 않았다.'],['s','"..사...살려 주셔서 감사합니다.."'],['p','고맙다고 하면서 도망가는 한 사람을 나는 붙잡지 않았다.']];
const EV1={
  burnnight:{title:'불타오르는 한 밤',scene:'ember',nodes:{
    start:{L:[['p','저 멀리 마을 하나가 불타오른다. 마을 전체가 익어 녹아버린 듯한 모습이다. 들어가볼까?']],
      C:[{b:'들어가본다',go:'in'},{b:'들어가지 않는다',go:'out'}]},
    in:{L:[['p','끔찍했다.'],['p','발만 남은 시체, 고개 숙여 절망하는 몇몇의 생존자들.'],['p','그런 자리에서 세계수의 가지에서 붉은색 연기가 피어오르고 잘린 다리 단면이 깔끔하게 나아 덮였다.'],['y','최대 체력 +100 · 현재 체력 -25%']],
      fx(r){r.maxHp+=100;r.hp=Math.max(1,Math.round(r.hp*.75))},end:1},
    out:{L:[['y','아무 일도 일어나지 않았다']],end:1}}},
  extort:{title:'깽판치는 노르드교',scene:'ash',nodes:{
    start:{L:[['s','"어이 할배! 내가 이번주까지 돈 모아놓으라고 했잖아!"'],['s','"그게@%#₩..."'],['p','조금 곤란한 상황 같다. 개입할까?']],
      C:[{b:'개입한다',go:'inter'},{b:'모른척 지나간다',go:'pass'}]},
    inter:{L:[['s','"그만하세요"'],['s','"넌뭐야! 빠져 아니면 너가 이 할배의 아들이라도 되냐? 대신 돈줄거 아니면 꺼져!"']],
      C:[{b:'돈을 건넨다',tags:[['-2단화','cost']],cost:2000,go:'pay'},{b:'먼저 공격한다',tags:[['전투 · 노르드교 단원','fight']],fight:()=>[makeEnemy('cultist')]}]},
    pay:{L:[['s','"그래.. 이러면 편하구만 다음엔 진짜 죽을줄알아!"'],['y','-2단화']],fx(r){r.gold=Math.max(0,r.gold-2000)},end:1},
    pass:{L:[['y','아무 일도 일어나지 않았다']],end:1}}},
  whitefire:{title:'백색불의 기사',scene:'white',nodes:{
    start:{L:[['p','나무 없이 불타는 하얀색 불.'],['p','오랫동안 바라보고 있었다.'],['p','누군가의 기척이 느껴진다.']],
      C:[{b:'숨는다',go:'hide'}]},
    hide:{L:[['s','"이번 번제는... 총 3분 이시네요 뭐 간단합니다 불에 들어가셨다 나오시면 됩니다. 네.. 동시에 들어가시죠"'],['s','"자..잠시만요.. 조..조금만 마음..마음의 준비를"'],['s','"에인헤랴르- 밀어."'],['s','"꺄악!"'],['p','...'],['i','보면 안될걸 본거같다'],['s','"거기 누굽니까!"']],
      C:[{b:'도망간다',tags:[['판정 · 회피','roll'],['실패 시 전투','fight']],eva:1,ok:'fled',ng:'caught'},
         {b:'가만히 있는다',tags:[['전투 · 번제 구도자 1대 1','fight']],fight:()=>[makeEnemy('burner')],after:'stayWin'}]},
    fled:{L:[['y','회피 {need}% · 굴림 {roll} — 성공'],['y','도주']],end:1},
    caught:{L:[['y','회피 {need}% · 굴림 {roll} — 실패']],
      C:[{b:'전투',tags:[['전투 · 번제 구도자 1대 1','fight']],fight:()=>[makeEnemy('burner')],after:'fleeWin'}]},/* 새 기획서: 도망 실패 → 번제 구도자 1대 1 */
    /* 가만히 있는다 · 도망 실패 — 이긴 뒤 결말은 같음 */
    stayWin:{L:WF_END,end:1},
    fleeWin:{L:WF_END,end:1}}},
};
/* 돌아간 고향 (웹게임new 1장 사건, 1~9막 중 무작위 한 막) — "5년"은 소유자 지시로 "2년" (12월 11일) */
EV1.home={title:'돌아간 고향',scene:'ash',nodes:{
  start:{L:[['p','오랜만에 고아원에 들렀다. 반가운 얼굴들 대신 새로운 아이들만 보인다. 리바스, 줄리, 마리에는 아마 독립한것 같다. 핀터는 여전히 남아있다. 말을 걸어볼까?']],
    C:[{b:'말을 걸어본다',go:'talk'},{b:'그냥 지나간다',go:'pass'}]},
  talk:{L:[['p','핀터는 주교가 되어있었다, 이전 우리를 돌봐주신 주교님은 어떻게 되었냐고 물으니 그는 쓸쓸한 미소를 지었다. 핀터가 잠시 쉬고 가라고 한다 어떻게 할까?']],
    C:[{b:'잠시 쉰다',go:'rest'},{b:'그냥 지나간다',go:'pass'}]},
  rest:{L:[['p','앉아서 핀터와 많은 이야기를 나누었다.'],['s','"네가 나간지 2년 만에 많은 일이 있었어"'],['s','"수녀주교님은 음... 은퇴하셨어"'],['s','"그렇구나 너는 주교님 따라서 수녀..? 주교가 된거야?"'],['s','"응 내가 요즘엔 아이들을 관리하고있.. 관리라기보단 보듬고 있지"'],['s','"요즘 피로 때문에 말이 헛 나왔네 미안 편히 쉬다가 편할 때 가 너는 언제나 환영이니깐"'],['p','찜찜하지만 푹 쉰거 같다.'],['y','최대 체력의 35% 회복']],
    fx(r){r.hp=Math.min(r.maxHp,r.hp+Math.round(r.maxHp*.35))},end:1},
  pass:{L:[['y','아무 일도 일어나지 않았다']],end:1}}};
function ch1HomeRow(r){const M=r.map||{};if(M.evHome==null){const sp=ch1SpRow(r),L=[];for(let i=2;i<=9;i++)if(!ELITE_ROWS.includes(i)&&i!==sp&&i>(M.row||0))L.push(i);M.evHome=L.length?pick(L):0}return M.evHome}
const homeLeft=r=>!(((r.flags&&r.flags.ev1Used)||[]).includes('home'));
/* 1~11막 사건 칸에서 나오는 사건 (한 판에 한 번씩) · 백색불의 기사는 12~14막 중 한 막에 한 번만 */
const EV1_POOL=['burnnight','extort'];
function ch1EvLeft(r){const u=(r.flags&&r.flags.ev1Used)||[];return EV1_POOL.filter(k=>!u.includes(k))}
function ch1TowerOpts(r,row){const M=r.map||{};if(M.ev12==null)M.ev12=ri(12,14);const out=['battle','battle','battle'];
  if(row===M.ev12&&!((r.flags&&r.flags.ev1Used)||[]).includes('whitefire'))out[ri(0,2)]='event';return out}
/* V2.43.97.32 창 사건: 1장 1~9막 중 무작위 한 막의 갈래 하나가 사건 */
function ch1SpRow(r){const M=r.map||{};if(M.evSp==null){const L=[];for(let i=2;i<=9;i++)if(!ELITE_ROWS.includes(i)&&i>(M.row||0))L.push(i);M.evSp=L.length?pick(L):0}return M.evSp}
const spLeft=r=>!(((r.flags&&r.flags.ev1Used)||[]).includes('spear'));
function ch1EvAt(r,row){r.flags=r.flags||{};r.flags.ev1Used=r.flags.ev1Used||[];let k=null;
  if(row===ch1SpRow(r)&&spLeft(r))k='spear';else if(row===ch1HomeRow(r)&&homeLeft(r))k='home';else
  if(row>=12&&row<=14)k='whitefire';else{const L=ch1EvLeft(r).filter(x=>x!=='extort'||row>=5);/* 단원이 나오는 사건은 5막부터 */if(row>=4&&(!L.length||rnd()<12/27))k='campfire';/* 모닥불: 4막부터 사건으로, 여러 번 나올 수 있음 */else if(L.length)k=pick(L)}
  if(!k)return{kind:'combat',enemy:makeEnemy('priest')};
  if(k!=='campfire')r.flags.ev1Used.push(k);return{kind:'ev1',ev:k,node:'start',shown:1,hist:[]}}
const EV1_TAG={cost:'비용',fight:'전투',roll:'판정'};
function ev1Line(l,at,isNew){const t=l[1].replace('{roll}',at.roll??'').replace('{need}',at.need??'').replace('{res}',['실패','성공','대성공'][at.res]||'');return`<p class="ev1-l l-${l[0]}${isNew?' new':''}">${t}</p>`}
function showEv1(at){const r=S.run,ev=EV1[at.ev],N=ev&&ev.nodes[at.node];if(!N){r.at=null;save();return showMap()}
  at.hist=at.hist||[];at.shown=Math.max(1,at.shown||1);at.fxd=at.fxd||[];
  if(N.fx&&!at.fxd.includes(at.node)){at.fxd.push(at.node);N.fx(r);renderTop();save()}
  S.screen='event';renderTop();viewFor('map');
  const sc=openScreen('',{dim:true});
  const draw=(fresh)=>{
    const total=N.L.length,shown=Math.min(at.shown,total),done=shown>=total;
    const old=at.hist.flatMap(h=>ev.nodes[h].L).map(l=>ev1Line(l,at,false)).join('');
    const cur=N.L.slice(0,shown).map((l,i)=>ev1Line(l,at,fresh&&i===shown-1)).join('');
    let ch='';
    if(done&&N.C)ch=N.C.map((c,i)=>{if(c.min&&at.res!=null&&at.res<c.min)return'';const poor=c.cost&&r.gold<c.cost;return`<button class="ev1-c" data-c="${i}" ${poor?'disabled':''}><b>${c.b}</b>${(c.tags||[]).length||poor?`<span class="ev1-tags">${(c.tags||[]).map(t=>`<i class="ev1-tag t-${t[1]}" title="${EV1_TAG[t[1]]||''}">${t[0]}</i>`).join('')}${poor?'<i class="ev1-tag t-cost">실링이 모자라다</i>':''}</span>`:''}</button>`}).join('');
    else if(done)ch=`<button class="ev1-c ev1-end" data-end="1"><b>계속</b></button>`;
    sc.innerHTML=`<div class="ev1" id="ev1" tabindex="0"><div class="ev1-scene sc-${ev.scene}" aria-hidden="false"><i class="ev1-art" aria-hidden="true"></i>${done?'':'<button class="ev1-skip" id="ev1Skip">SKIP ▸▸</button>'}</div>
      <div class="ev1-body"><div class="ev1-head"><span>사건 · 미드가르드</span><em>1장</em></div><div class="ev1-title">${ev.title}</div>
      <div class="ev1-text"><div class="ev1-flow">${old}${cur}</div></div>${done?'':'<div class="ev1-more">▾ 눌러서 계속</div>'}<div class="ev1-ch">${ch}</div></div></div>`;
    const box=$('#ev1');
    box.onclick=e=>{if(e.target.closest('button'))return;if(!done){at.shown=shown+1;save();draw(true)}};
    box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){e.preventDefault();if(!done){at.shown=shown+1;save();draw(true)}}};
    const sk=$('#ev1Skip');if(sk)sk.onclick=e=>{e.stopPropagation();at.shown=total;save();draw(false)};
    box.querySelectorAll('[data-c]').forEach(b=>b.onclick=e=>{e.stopPropagation();ev1Pick(at,N.C[+b.dataset.c])});
    const en=box.querySelector('[data-end]');if(en)en.onclick=e=>{e.stopPropagation();r.at=null;save();showMap()};
    try{box.focus({preventScroll:true})}catch(e){}
  };
  draw(true);
}
function ev1Pick(at,c){const r=S.run;
  if(c.fight){const list=c.fight();r.at={kind:'combat',enemies:list,noFlee:!!c.spar1,ev1:c.after?{ev:at.ev,node:c.after,spar1:!!c.spar1}:null};save();return transition(resumeAt)}
  if(c.eva){/* 회피 판정: 회피 값 = 성공 확률 */const need=Math.max(0,Math.min(100,Math.round(pEva()))),roll=ri(1,100),ok=roll<=need;at.roll=roll;at.need=need;at.res=ok?1:0;at.hist.push(at.node);at.node=ok?c.ok:c.ng;at.shown=1;try{sfx(ok?'diceOk':'diceNg',.6)}catch(e){}save();return showEv1(at)}
  if(c.roll!=null)return ev1Check(at,c);
  at.hist.push(at.node);at.node=c.go;at.shown=1;save();showEv1(at)}
/* V3.7.17.11 (소유자 12월 11일) 기준은 고정: 50 미만 실패 · 50 이상 성공 · 100 이상 대성공. roll 이 성공 기준, 그 2배가 대성공 기준. 아래 옛 설명의 평균·1.1배는 쓰지 않음 */
/* ===== 사건 판정 (V3.7.15.8, 소유자 12월 11일) — 덱에서 3장을 뽑아 1장을 내고 그 카드의 위력을 굴림 =====
   기준값: 공격 카드는 덱의 공격 카드들, 방어 카드는 덱의 방어 카드들의 가운데값 평균 × (roll / 50) — 종류가 달라도 불리하지 않게.
   roll 50 이면 그 종류의 평균적인 카드로 절반쯤 성공
   굴린 값이 기준값 이상이면 성공. 선택지에 great 가 있으면 기준값의 1.1배 이상일 때 대성공 (1.25배는 시작 카드로 닿지 않아 낮춤)(세 번째 선택지가 있는 칸으로)
   뽑힌 3장과 기준값은 저장해 둠 — 다시 불러와도 같은 3장 */
const ev1Val=id=>{const d=CARDS[id]&&CARDS[id].d&&CARDS[id].d.find(x=>x.t==='atk'||x.t==='def');if(!d)return null;const c=CARDS[id].cost||0,k=c<=0?1.5:c===1?1:c===2?.75:c===3?.5:.25;/* 새 기획서: 불씨 0 +50% · 1 그대로 · 2 −25% · 3 −50% · 4 이상 −75% */return[Math.round(d.a*k),Math.round(d.b*k),d.t,c]};
/* V3.7.18.12 (소유자 12월 11일) 판정에서는 코스트에 따라 수치를 다르게 침: 0코스트 150% · 1코스트 100% · 2코스트 50% · 3코스트 33% · 4코스트 25% (1 ÷ 코스트) */
const ev1Pct=(v,T)=>v?Math.max(0,Math.min(100,Math.round((v[1]-Math.max(v[0],T)+1)/(v[1]-v[0]+1)*100))):0;
function ev1Check(at,c){const r=S.run,ci=EV1[at.ev].nodes[at.node].C.indexOf(c);
  if(!at.chk||at.chk.node!==at.node||at.chk.ci!==ci){const vals=r.deck.map(x=>ev1Val(x.id)).filter(Boolean),avg=t=>c.roll;
    const pool=r.deck.filter(x=>ev1Val(x.id));/* 위력 없는 카드는 나오지 않음 */for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    at.chk={node:at.node,ci,T:{atk:avg('atk'),def:avg('def')},uids:pool.slice(0,3).map(x=>x.uid)};save()}
  const K=at.chk,cards=K.uids.map(u=>r.deck.find(x=>x.uid===u)).filter(Boolean),sc=openScreen('',{dim:true});
  const done=(roll,T)=>{at.roll=roll;at.need=T;at.chk=null;const ok=roll>=T,great=ok&&c.great&&roll>=(c.greatAt||T*2);
    try{sfx(ok?'diceOk':'diceNg',.6)}catch(e){}at.hist.push(at.node);at.res=great?2:ok?1:0;at.node=great?c.great:ok?c.ok:c.ng;at.shown=1;save();showEv1(at)};
  const any=cards.some(x=>ev1Val(x.id));
  sc.innerHTML=`<div class="panel evchk"><div><div class="psub">${EV1[at.ev].title} · ${c.b}</div><div class="ptitle">판정</div></div>
    <div class="evchk-t">굴린 값이 기준 이상이면 성공합니다.</div>
    <div class="evpack" id="evPack" role="button" tabindex="0" aria-label="카드 묶음을 뜯는다"><i class="pk-glow"></i><i class="pk-h pk-top"></i><i class="pk-h pk-bot"></i><b>뜯는다</b></div>
    <div class="evchk-g sealed">${cards.map((x,i)=>{const v=ev1Val(x.id);return`<div class="evchk-c${v?'':' off'}" style="--i:${i}">${staticCard(x.id,false,x)}<div class="evchk-v">${v?`${v[2]==='def'?'방어':'위력'} <b>${v[0]}~${v[1]}</b>${v[3]===1?'':`<br>코스트 ${v[3]} · ${v[3]<=0?150:v[3]===1?100:v[3]===2?75:v[3]===3?50:25}%`}<br>성공 ${ev1Pct(v,K.T[v[2]])}%${c.great?` · 대성공 ${ev1Pct(v,c.greatAt||K.T[v[2]]*2)}%`:''}`:'굴릴 값이 없습니다.'}</div><button class="plate-btn" data-k="${i}" ${v?'':'disabled'}>이 카드를 낸다</button></div>`}).join('')}</div>
    ${any?'':'<button class="btn-main" id="evchkNo">낼 카드가 없다</button>'}</div>`;
  {const pk=sc.querySelector('#evPack'),g=sc.querySelector('.evchk-g'),open=()=>{if(!pk||pk.classList.contains('open'))return;pk.classList.add('open');try{sfx('diceOk',.5)}catch(e){}
      setTimeout(()=>{g.classList.remove('sealed');g.classList.add('deal')},REDUCED?0:520);setTimeout(()=>{pk.remove()},REDUCED?0:900)};
    if(pk){if(REDUCED||K.opened){pk.remove();g.classList.remove('sealed')}else{pk.onclick=open;pk.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')open()}}K.opened=1}}
  sc.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(sc.querySelector('.evchk-g.sealed'))return;const x=cards[+b.dataset.k],v=ev1Val(x.id);if(!v)return;sc.querySelectorAll('button').forEach(q=>q.disabled=true);b.closest('.evchk-c').classList.add('on');
    const roll=ri(v[0],v[1]),T=K.T[v[2]],nm=v[2]==='def'?'방어':'위력',el=b.closest('.evchk-c').querySelector('.evchk-v');let n=0;
    const tick=()=>{if(!el.isConnected)return;if(REDUCED||n++>=10){el.innerHTML=`${nm} <b>${roll}</b> · 기준 ${T} · ${c.great&&roll>=(c.greatAt||T*2)?'대성공':roll>=T?'성공':'실패'}`;el.classList.add(roll>=T?'ok':'ng');return setTimeout(()=>done(roll,T),REDUCED?300:800)}el.innerHTML=`${nm} <b>${ri(v[0],v[1])}</b>`;try{sfx('diceTick',.3)}catch(e){}setTimeout(tick,50+n*8)};tick()});
  if($('#evchkNo'))$('#evchkNo').onclick=()=>done(0,K.T.atk)}

/* ===== 번제 구도자 (정예) — 새 기획서: 장별 내용 1장 적 · 특성과 패시브 · 캐릭터 =====
   Lv40 · 기본 체력 1400 (36-midgard.js MID1) · 덱: 몰아세우기 2 · 자루 치기 2 · 밀어 넣기 2 · 깊게 찌르기 1 · 익투스 1
   정중한 예고: 낼 카드와 가진 카드를 나눠 보여 줌 (적 상태창의 다음 카드)
     몰아세우기를 쓰면 → 밀어 넣기 · 이전 턴에 밀어 넣기·자루 치기를 썼으면 → 깊게 찌르기
     깊게 찌르기를 쓰면 → 다음 턴 익투스 코스트 −2 후 익투스 · 조건 밖이면 → 패 오른쪽부터 */
ENEMY.burner={name:'번제 구도자',sub:'주교',tier:'elite',lv:40,hp1:75,st:{hp:[75,75],atk:[25,25],def:[25,25]},acc:60,eva:-10,ap:[6,8],art:'priest',
  deck:{'몰아세우기':2,'자루 치기':2,'밀어 넣기':2,'깊게 찌르기':1,'익투스':1},
  passives:[['정중한 예고','낼 카드와 가진 카드를 나눠 보여 줌 · 몰아세우기를 쓰면 다음은 밀어 넣기 · 이전 턴에 밀어 넣기나 자루 치기를 썼으면 깊게 찌르기 · 깊게 찌르기를 쓰면 다음 턴 익투스 코스트 −2 후 익투스 · 조건 밖이면 패 오른쪽부터']]};
/* 불완전한 에인헤랴르: 새 기획서에는 없는 적 — 예전 저장과 정의만 남김 (전투에는 나오지 않음) */
ENEMY.husk={name:'불완전한 에인헤랴르',sub:'',tier:'normal',lv:25,hp1:75,acc:100,eva:0,art:'inquisitor',deck:{},
  passives:[['명령 입력','행동 포인트와 카드 없음 · 스스로 공격하지 않음']]};
ENEMY_IMG.burner=ENEMY_IMG.priest;ENEMY_IMG.husk=ENEMY_IMG.einherjar;
function ch1Husk(){const k=makeEnemy('husk');k.traits=[];k.hp=k.maxHp;k.noAct=1;k.c=0;k.cMax=0;k.ap=0;k.apMax=0;k.hand=[];k.used=[];k.rwNormal=1;return k}
/* 주인공에게 드러남 (약점 확인과 같은 방식: 이번 턴 받는 피해 +25%) */
function pExposeBy(lb){const C=S.C,m=C.mk;if(m.lv<=0){m.lv=1;m.setT=C.turn}m.expT=C.turn;m.hitT=C.turn;fxAt('player','드러남','info');clog(`${lb}: 드러남`,'e')}
Object.assign(ACT,{
  '몰아세우기':{k:'atk',d:[A(45,60)],cost:1,neg:1,desc:'적중 시 드러남 · 출혈 3',fx:async hit=>{if(!hit)return;pExposeBy('몰아세우기');a2Give('bleed',3);clog('몰아세우기: 출혈 3','e')}},
  '밀어 넣기':{k:'atk',d:[A(50,70)],cost:1},
  '깊게 찌르기':{k:'atk',d:[A(120,160)],cost:2,desc:'적중 시 드러남',fx:async hit=>{const C=S.C,E=C.E;if(E.key==='burner'){E.ixT=C.turn+1;clog(`${E.name} · 정중한 예고: 다음 턴 익투스 코스트 −2`,'e')}if(hit)pExposeBy('깊게 찌르기')}},
  '자루 치기':{k:'atk',d:[A(30,45)],cost:0,desc:'남은 거리 30% 이하일 때만 · 방어 위력 15~25',ready:E=>distOf(E)<=.3,
    fx:async()=>{const E=S.C.E,v=Math.floor((ri(15,25)+eLvAdd(E))*(E.atk||1));E.block+=v;fxAt('enemy',`+${v} 방어도`,'block');clog(`자루 치기: 방어 위력 × 힘 → 방어도 +${v}`,'e')}},
  /* 익투스 (궁극기): 드러남 대상에게 필중 · 깊게 찌르기 다음 턴에만, 그 턴 코스트 −2 */
  '익투스':{k:'atk',d:[A(220,300)],cost:5,ult:1,desc:'궁극기 · 드러남 대상에게 필중 · 깊게 찌르기를 쓴 다음 턴에 코스트 −2로 사용',
    costAdj:E=>E&&S.C&&E.ixT===S.C.turn?-2:0,ultIf:E=>!!(S.C&&E.ixT===S.C.turn),sureIf:()=>expoOn()},
});
/* 정중한 예고 — 번제 구도자의 카드 고르기 (적 상태창의 '다음 카드'도 이 순서로 보임) */
function burnerPick(E,idx){const C=S.C,h=E.hand,used=E.used||[],now=used.filter(u=>u.t===C.turn),prev=used.filter(u=>u.t===C.turn-1),find=n=>{const i=idx.find(j=>h[j]===n);return i==null?-1:i};
  {const u=idx.find(i=>ACT[h[i]]&&ACT[h[i]].ult);if(u!=null)return u}
  if(now.length&&now[now.length-1].n==='몰아세우기'){const i=find('밀어 넣기');if(i>=0)return i}
  if(prev.some(u=>u.n==='밀어 넣기'||u.n==='자루 치기')&&!now.some(u=>u.n==='깊게 찌르기')){const i=find('깊게 찌르기');if(i>=0)return i}
  return idx[idx.length-1]}
/* 예전 정중한 예고(예고 후 실행)는 없어짐 — 다른 파일에서 부르는 이름만 남김 */
function ch1Declare(){return false}
async function ch1Fire(E,name){await execAct(name)}
function ch1Polite(E,u){toast('정중한 예고',`「${u}」 준비`);clog(`${E.name} · 정중한 예고: 「${u}」`,'e')}
function ch1CardTick(){}
function ch1Guard(){}
/* 새 기획서 카드 탭: 범용 공격 몰아세우기 · 밀어 넣기, 검·창 깊게 찌르기, 궁극기 익투스 (번제 구도자에게 맞고 살아남으면 획득) */
Object.assign(CARDS,{
  p_drive:{name:'몰아세우기',cost:1,type:'atk',rar:'common',d:[A(45,60)],text:'공격 45~60\n적중 시 드러남, 출혈 3',flavor:''},
  p_push:{name:'밀어 넣기',cost:1,type:'atk',rar:'common',d:[A(50,70)],text:'공격 50~70',flavor:''},
  p_deep:{name:'깊게 찌르기',cost:2,type:'atk',rar:'adv',d:[A(120,160)],text:'공격 120~160\n적중 시 드러남',flavor:''},
  u_ichthys:{name:'익투스',cost:5,type:'atk',rar:'ult',ult:1,d:[A(220,300)],sureFn:(C,E)=>pExpo(E),text:'공격 220~300\n드러남 대상에게 필중',flavor:''},
});
CARD_WPN.p_deep=['검','창'];
Object.assign(CARD_PRICE,{p_drive:1,p_push:1,p_deep:1});
