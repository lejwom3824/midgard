"use strict";
/* ===== V2.42.94.29 1장 사건 (웹게임 문서: 장별 내용 · 1장 사건) =====
   사건 화면: 문단은 누를 때마다 하나씩 아래에서 올라옴 · 화면 어디를 눌러도 넘어감 · SKIP은 장면 그림 오른쪽 아래
   선택지는 문단을 다 읽은 뒤 마지막 문단 바로 밑에 나옴 · 결과 표시(판정·전투·비용)는 선택지 옆 작은 표시
   줄 종류: p 서술 · s 대사 · i 속마음 · y 시스템 문구 */
/* 백색불의 기사 결말 — 가만히 있는다 · 도망 실패 둘 다 번제 구도자를 이기면 같은 글 */
const WF_END=[['p','말릴 새도 없이 두 명의 사람은 불 속으로 걸어 들어갔다.'],['p','그 둘의 표정은 어딘가 결연하고 안심되어 보인다.'],['p','그 표정이 무표정으로 바뀌기까지는 얼마 걸리지 않았다.'],['s','"..사...살려 주셔서 감사합니다.."','???'],['p','고맙다고 하면서 도망가는 한 사람을 나는 붙잡지 않았다.']];
const EV1={
  burnnight:{title:'불타오르는 한 밤',scene:'ember',nodes:{
    start:{L:[['p','저 멀리 마을 하나가 불타오른다. 마을 전체가 익어 녹아 버린 듯한 모습이다. 들어가 볼까?']],
      C:[{b:'들어가 본다',go:'in'},{b:'들어가지 않는다',go:'out'}]},
    in:{L:[['p','발만 남은 시체, 고개 숙여 절망하는 몇몇의 생존자들.'],['p','그런 자리에 세계수의 가지에서 붉은색 연기가 피어올랐고, 나는 그 연기를 삼켜 버렸다.'],['p','다시 앞을 보니 잘려 나간 단면이 살로 덮여 치료되어 있었다.'],['y','최대 체력 +30% · 현재 체력 -25%']],
      fx(r){/* 최대 체력의 30%를 성장 체력(체력 식 안)으로 더함 — 레벨과 함께 자람 */const add=Math.round(r.maxHp*.3);if(r.base1)r.base1+=add/(1+lvHpSum(r.lvl||1)/100);r.maxHp+=add;try{heavySync(r)}catch(e){}r.hp=Math.max(1,Math.round(r.hp*.75))},end:1},
    out:{L:[['y','아무 일도 일어나지 않았다']],end:1}}},
  extort:{title:'깽판치는 노르드교',scene:'ash',nodes:{
    start:{L:[['s','"어이 할배! 내가 이번 주까지 돈 모아 놓으라고 했잖아!"','노르드교 단원'],['s','"그게 벌이가..."','할아버지'],['p','조금 곤란한 상황 같다. 개입할까?']],
      C:[{b:'개입한다',go:'inter'},{b:'모른 척 지나간다',go:'pass'}]},
    inter:{L:[['s','"그만하세요"','주인공'],['s','"넌 뭐야! 빠져. 네가 이 할배의 아들이라도 되냐? 아니면 꺼져!"','노르드교 단원']],
      C:[{b:'돈을 건넨다',tags:[['-2단화','cost']],cost:2000,go:'pay'},{b:'먼저 공격한다',tags:[['전투 · 노르드교 단원','fight']],fight:()=>[makeEnemy('cultist')]}]},
    pay:{L:[['s','"그래.. 이러면 편하구만. 다음엔 진짜 죽을 줄 알아!"','노르드교 단원'],['y','-2단화']],fx(r){r.gold=Math.max(0,r.gold-2000)},end:1},
    pass:{L:[['i','양심이 조금 찔리지만.'],['i','안타까운 거다.'],['y','아무 일도 일어나지 않았다']],end:1}}},
  whitefire:{title:'백색불의 기사',scene:'white',nodes:{
    start:{L:[['p','나무 없이 불타는 하얀색 불.'],['p','오랫동안 바라보고 있었다.'],['p','누군가의 기척이 느껴진다.']],
      C:[{b:'숨는다',go:'hide'}]},
    hide:{L:[['s','"이번 번제는... 총 3분이시네요. 뭐, 간단합니다. 불에 들어가셨다 나오시면 됩니다. 네.. 동시에 들어가시죠"','???'],['s','"자..잠시만요.. 조..조금만 마음..마음의 준비를"','???'],['s','"에인헤랴르, 밀어."','???'],['s','"으악!"','???'],['p','...'],['i','보면 안 될 걸 본 것 같다'],['s','"거기 누굽니까!"','???']],
      C:[{b:'도망간다',tags:[['판정 · 회피','roll'],['실패 시 전투','fight']],eva:1,ok:'fled',ng:'caught'},
         {b:'가만히 있는다',tags:[['전투 · 번제 구도자','fight']],fight:()=>[makeEnemy('burner')],after:'stayWin'}]},
    fled:{L:[['y','회피 {need}% · 굴림 {roll} — 성공'],['y','도주']],end:1},
    caught:{L:[['y','회피 {need}% · 굴림 {roll} — 실패']],
      C:[{b:'전투',tags:[['전투 · 번제 구도자','fight']],fight:()=>[makeEnemy('burner')],after:'fleeWin'}]},
    stayWin:{L:WF_END,end:1},
    fleeWin:{L:WF_END,end:1}}},
};
/* 돌아간 고향 (웹게임new 1장 사건, 1~9막 중 무작위 한 막) — "5년"은 소유자 지시로 "2년" (12월 11일) */
EV1.home={title:'돌아간 고향',scene:'ash',nodes:{
  start:{L:[['p','오랜만에 고아원에 들렀다. 반가운 얼굴들 대신 새로운 아이들만 보인다. 리바스, 줄리, 마리에는 아마 독립한 것 같다. 핀터는 여전히 남아 있다. 말을 걸어 볼까?']],
    C:[{b:'말을 걸어 본다',go:'talk'},{b:'그냥 지나간다',go:'pass'}]},
  talk:{L:[['p','핀터는 주교가 되어 있었다. 이전에 우리를 돌봐 주신 주교님은 어떻게 되었냐고 물으니 그는 쓸쓸한 미소를 지었다. 핀터가 잠시 쉬고 가라고 한다. 어떻게 할까?']],
    C:[{b:'잠시 쉰다',go:'rest'},{b:'그냥 지나간다',go:'pass'}]},
  rest:{L:[['p','앉아서 핀터와 많은 이야기를 나누었다.'],['s','"네가 나간 지 2년 만에 많은 일이 있었어"','핀터'],['s','"수녀 주교님은 음... 은퇴하셨어"','핀터'],['s','"그렇구나 너는 주교님 따라서 수녀..? 주교가 된 거야?"','주인공'],['s','"응 내가 요즘엔 아이들을 관리하고 있.. 관리라기보단 보듬고 있지"','핀터'],['s','"요즘 피로 때문에 말이 헛나왔네. 미안, 편히 쉬다가 편할 때 가 너는 언제나 환영이니까"','핀터'],['p','찜찜하지만 푹 쉰 것 같다.'],['y','최대 체력의 35% 회복']],
    fx(r){r.hp=Math.min(r.maxHp,r.hp+Math.round(r.maxHp*.35))},end:1},
  pass:{L:[['y','아무 일도 일어나지 않았다']],end:1}}};
function ch1HomeRow(r){const M=r.map||{};if(M.evHome===5&&(M.row||0)<5&&rapRow(r,5))M.evHome=null;/* 5막은 라피에 */if(M.evHome==null){const sp=ch1SpRow(r),L=[];for(let i=2;i<=9;i++)if(!ELITE_ROWS.includes(i)&&i!==sp&&!rapRow(r,i)&&i>(M.row||0))L.push(i);M.evHome=L.length?pick(L):0}return M.evHome}
const homeLeft=r=>!(((r.flags&&r.flags.ev1Used)||[]).includes('home'));
/* 1~11막 사건 칸에서 나오는 사건 (한 판에 한 번씩) · 백색불의 기사는 12~14막 중 한 막에 한 번만 */
const EV1_POOL=['burnnight','extort'];
function ch1EvLeft(r){const u=(r.flags&&r.flags.ev1Used)||[];return EV1_POOL.filter(k=>!u.includes(k))}
function ch1TowerOpts(r,row){const M=r.map||{};if(M.ev12==null)M.ev12=ri(12,14);const out=['battle','battle','battle'];
  if(row===M.ev12&&!((r.flags&&r.flags.ev1Used)||[]).includes('whitefire'))out[ri(0,2)]='event';return out}
/* V2.43.97.32 창 사건: 1장 1~9막 중 무작위 한 막의 갈래 하나가 사건 */
function ch1SpRow(r){const M=r.map||{};if(M.evSp===5&&(M.row||0)<5&&rapRow(r,5))M.evSp=null;/* 5막은 라피에 */if(M.evSp==null){const L=[];for(let i=2;i<=9;i++)if(!ELITE_ROWS.includes(i)&&!rapRow(r,i)&&i>(M.row||0))L.push(i);M.evSp=L.length?pick(L):0}return M.evSp}
const spLeft=r=>!(((r.flags&&r.flags.ev1Used)||[]).includes('spear'));
function ch1EvAt(r,row){r.flags=r.flags||{};r.flags.ev1Used=r.flags.ev1Used||[];let k=null;
  /* 자리가 고정된 사건 */
  if(ch1Fixed(r)){const p=r.map.path[r.map.path.length-1],f=CH1_FIX[row]&&CH1_FIX[row][p?p.i:-1],id=f&&f[1];if(id&&EV1[id]){if(id==='campfire'||!r.flags.ev1Used.includes(id)){if(id!=='campfire')r.flags.ev1Used.push(id);return{kind:'ev1',ev:id,node:'start',shown:1,hist:[]}}return{kind:'ev1',ev:'campfire',node:'start',shown:1,hist:[]}}}
  if(row===ch1SpRow(r)&&spLeft(r))k='spear';else if(row===ch1HomeRow(r)&&homeLeft(r))k='home';else
  if(row>=12&&row<=14)k='whitefire';else{const L=ch1EvLeft(r).filter(x=>x!=='extort'||row>=5);/* 단원이 나오는 사건은 5막부터 */if(row>=4&&(!L.length||rnd()<12/27))k='campfire';/* 모닥불: 4막부터 사건으로, 여러 번 나올 수 있음 */else if(L.length)k=pick(L)}
  if(!k)return{kind:'combat',enemy:makeEnemy('priest')};
  if(k!=='campfire')r.flags.ev1Used.push(k);return{kind:'ev1',ev:k,node:'start',shown:1,hist:[]}}
const EV1_TAG={cost:'비용',fight:'전투',roll:'판정'};
/* 선택지 왼쪽 아이콘 — 종류 구분 */
const EV1_ICON={talk:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11h-9l-5 4v-4H4z" fill="currentColor"/></svg>',go:'<svg viewBox="0 0 24 24"><path d="M12 3l9 9-9 9-9-9z" fill="currentColor"/></svg>',fight:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 4l11 11M13 18l5-5M18 20l-2.5-2.5M19 4L8 15M11 18l-5-5M6 20l2.5-2.5"/></svg>'};
/* 사건 화면 (12월 19일, 소유자: 원래 형식 그대로 · 읽는 방식과 선택지만 바꿈)
   글 판(왼쪽) + 장면 칸(오른쪽). 스토리 대화 장면(52-ch0.js)과는 따로 — 사건은 그림 작업 없이 scene 값(ash · ember · white)만으로 나옴
   읽는 방식: 그 칸의 글이 차례로 저절로 나옴 (한 줄씩 누르지 않음). 누르거나 Enter · Space 면 한 번에 다 나옴. 지난 칸의 글은 치우고, 방금 고른 선택지만 맨 위에 남김
   줄 모양: [종류, 문장, 화자] — s 대사(화자가 바뀔 때만 이름) · p 서술 · i 속마음(기울임) · y 시스템 문구(금색)
   선택지: 장면 칸 위에 알약 모양으로 쌓임 (젠레스 존 제로식) — 아이콘 · 문장 · 꼬리표(판정 · 전투 · 비용). 숫자 키(위에서부터 1, 2, 3…)로도 고름. 글이 선택지에 밀리지 않음
   대화와 진행 (소유자 12월 20일 확정 — 사이버펑크 · 림버스 · 스타레일 · 젠레스를 참고해 잡은 우리 방식): 한 화면에 3개까지, 대화가 먼저 · 진행은 그다음
   대화(talk:1, 듣고 같은 선택지로 돌아옴) = 회청색 말풍선 · 진행 = 금색 마름모 · 전투 = 금색 칼. 들은 대화는 회색 (다시 들을 수 있음)
   합쳐서 3개 이하면 한 화면에 다 나옴. 넘으면 저절로 두 단계: 1단계 대화 + 넘어가기(칸의 gate 문구, 없으면 '용건을 꺼낸다') → 2단계 진행 + '다시 이야기를 나눈다'. 사건을 쓸 때는 talk:1 만 붙이면 됨
   한 단계에 3개를 넘으면 콘솔에 경고
   세로 화면에서는 선택지가 글 아래로 내려감 */
function showEv1(at){const r=S.run,ev=EV1[at.ev],N=ev&&ev.nodes[at.node];if(!N){r.at=null;save();return showMap()}
  at.hist=at.hist||[];at.fxd=at.fxd||[];
  /* 결과는 글을 다 읽은 뒤에 적용 (선택지가 뜨기 전) */
  const useFx=()=>{if(N.fx&&!at.fxd.includes(at.node)){at.fxd.push(at.node);N.fx(r);renderTop();save()}};
  S.screen='event';renderTop();viewFor('map');
  const sc=openScreen('',{dim:true}),total=N.L.length,STEP=.42;let tmr=0;
  const fill=t=>String(t).replace('{roll}',at.roll??'').replace('{need}',at.need??'').replace('{res}',['실패','성공','대성공'][at.res]||'');
  const draw=anim=>{clearTimeout(tmr);if(!anim)useFx();const from=anim?0:total;let prev=null;
    const lines=N.L.map((l,i)=>{const w=l[0]==='s'?(l[2]||''):'',name=w&&w!==prev?`<b class="ev1-who">${faceChip(w)}${w}</b>`:'';prev=l[0]==='s'?w:null;
      return`<p class="ev1-l l-${l[0]}${anim&&i===0?' new':''}"${anim&&i>0?' hidden':''}>${name}${fill(l[1])}</p>`}).join('');
    const wait=0;
    const opts=N.C?N.C.map((c,i)=>({c,i})).filter(x=>!(x.c.min&&at.res!=null&&at.res<x.c.min)):null;
    const talks=opts?opts.filter(x=>x.c.talk):[],acts=opts?opts.filter(x=>!x.c.talk):[];at.heard=at.heard||[];
    /* 한 화면에 3개까지: 합쳐서 3개 이하면 한꺼번에, 넘으면 두 단계 — 1단계 대화 + 넘어가기(gate), 2단계 진행 + 돌아가기 */
    const split=!!opts&&opts.length>3&&talks.length>0,phase=split?(at.phase==='act'?'act':'talk'):'',shown=!opts?null:!split?opts:phase==='act'?acts:talks;
    if(shown&&shown.length+(phase==='talk'?1:0)>3)console.warn('사건 선택지가 한 화면에 3개를 넘음:',at.ev,at.node,phase,shown.length);
    const gate=phase==='talk'?`<button class="ev1-c k-go" data-gate="1" style="animation-delay:${(wait+shown.length*.06).toFixed(2)}s"><i class="ev1-n" aria-hidden="true">${EV1_ICON.go}</i><b>${N.gate||ev.gate||'용건을 꺼낸다'}</b></button>`:'',
      back=phase==='act'?`<button class="ev1-back" data-back="1">‹ 다시 이야기를 나눈다</button>`:'';
    const ch=opts?shown.map((x,n)=>{const c=x.c,poor=c.cost&&r.gold<c.cost,tg=c.tags||[],heard=c.talk&&at.heard.includes(c.go),kind=c.talk?'talk':c.fight||c.icon==='fight'?'fight':'go';/* icon:'fight' — 다음 칸에서 전투가 되는 선택지에도 칼 아이콘 */
        return`<button class="ev1-c k-${kind}${heard?' heard':''}" data-c="${x.i}" style="animation-delay:${(wait+n*.06).toFixed(2)}s" ${poor?'disabled':''}${heard?' title="이미 들은 이야기"':''}><i class="ev1-n" aria-hidden="true">${EV1_ICON[kind]}</i><b>${c.b}</b>${tg.length||poor?`<span class="ev1-tags">${tg.map(t=>`<i class="ev1-tag t-${t[1]}" title="${EV1_TAG[t[1]]||''}">${t[0]}</i>`).join('')}${poor?'<i class="ev1-tag t-cost">실링이 모자라다</i>':''}</span>`:''}</button>`}).join('')+gate+back
      :`<button class="ev1-c ev1-end" data-end="1" style="animation-delay:${wait.toFixed(2)}s"><i class="ev1-n">›</i><b>계속</b></button>`;
    sc.innerHTML=`<div class="ev1${anim?' wait':''}" id="ev1" tabindex="0"><div class="ev1-body"><div class="ev1-head"><span>사건 · 미드가르드</span><em>1장</em>${anim&&total>1?`<button class="ev1-ff" id="ev1ff" type="button">빨리감기</button>`:''}</div><div class="ev1-title">${ev.title}</div>
      <div class="ev1-text"><div class="ev1-flow">${at.pick?`<p class="ev1-l l-pick">${at.pick}</p>`:''}${lines}</div>${anim&&total>1?'<i class="ev1-more" aria-hidden="true">▼</i>':''}</div></div>
      <div class="ev1-scene sc-${ev.scene}${at.ev==='campfire'?' camp':''}">${at.ev==='campfire'?restScene(at.fem=at.fem??rnd()<.5):'<i class="ev1-art" aria-hidden="true"></i>'}</div><div class="ev1-ch">${ch}</div></div>`;
    const box=$('#ev1'),tx=box.querySelector('.ev1-text');
    /* 줄이 나올 때마다 창 높이가 바뀌지 않게, 글이 다 나왔을 때의 높이를 먼저 잡음 */
    if(anim&&S.orient==='land'&&!L.low){const hs=[...tx.querySelectorAll('.ev1-l[hidden]')];hs.forEach(e=>e.hidden=false);const h=getComputedStyle(box).height;hs.forEach(e=>e.hidden=true);box.style.height=h}
    const all=()=>{at.read=at.node;save();draw(false)};
    /* 줄은 누를 때마다 하나씩 · 빨리감기는 전에 저절로 내려가던 속도 */
    let shownN=1,ff=0;const done=()=>{clearInterval(ff);ff=0;if(!box.isConnected)return;at.read=at.node;save();draw(false)},
      next=()=>{if(!box.isConnected){clearInterval(ff);return}const ls=tx.querySelectorAll('.ev1-flow .ev1-l:not(.l-pick)');if(shownN>=ls.length)return done();const e=ls[shownN++];e.hidden=false;e.classList.add('new');tx.scrollTo({top:tx.scrollHeight,behavior:'smooth'});if(shownN>=ls.length)tmr=setTimeout(done,ff?STEP*1000:250)};
    if(anim&&total<=1){tmr=setTimeout(done,250)}
    if(anim){const fb=box.querySelector('#ev1ff');if(fb)fb.onclick=e=>{e.stopPropagation();if(ff){clearInterval(ff);ff=0;fb.classList.remove('on');return}fb.classList.add('on');next();ff=setInterval(()=>{if(shownN>=total)return clearInterval(ff);next()},STEP*1000)}}
    else tx.scrollTop=tx.scrollHeight;
    const pick=i=>{clearTimeout(tmr);useFx();const c=N.C[i];at.pick=c.b;at.read=null;if(c.talk){if(!at.heard.includes(c.go))at.heard.push(c.go)}else at.phase=null;ev1Pick(at,c)},turn=ph=>{at.phase=ph;at.read=at.node;save();draw(false)},end=()=>{clearTimeout(tmr);useFx();r.at=null;save();showMap()};
    box.onclick=e=>{if(e.target.closest('button'))return;if(box.classList.contains('wait')&&!ff)next()};
    box.onkeydown=e=>{const waiting=box.classList.contains('wait');
      if(e.key==='Enter'||e.key===' '){if(e.target.closest('button')&&!waiting)return;e.preventDefault();if(waiting){if(!ff)next()}else if(!N.C)end();return}
      if(!waiting&&opts&&/^[1-9]$/.test(e.key)){const b=box.querySelectorAll('.ev1-ch .ev1-c')[+e.key-1];if(b&&!b.disabled){e.preventDefault();b.click()}}};
    box.querySelectorAll('[data-c]').forEach(b=>b.onclick=e=>{e.stopPropagation();pick(+b.dataset.c)});
    {const g=box.querySelector('[data-gate]'),bk=box.querySelector('[data-back]');if(g)g.onclick=e=>{e.stopPropagation();turn('act')};if(bk)bk.onclick=e=>{e.stopPropagation();turn('talk')}}
    const en=box.querySelector('[data-end]');if(en)en.onclick=e=>{e.stopPropagation();end()};
    try{box.focus({preventScroll:true})}catch(e){}
  };
  draw(at.read!==at.node&&!REDUCED);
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
    <div class="evchk-g sealed">${cards.map((x,i)=>{const v=ev1Val(x.id);return`<div class="evchk-c${v?'':' off'}" style="--i:${i}">${staticCard(x.id,false,x)}<div class="evchk-v">${v?`${v[2]==='def'?'방어':'위력'} <b>${v[0]}~${v[1]}</b>${v[3]===1?'':`<br>코스트 ${v[3]} · ${v[3]<=0?150:v[3]===1?100:v[3]===2?75:v[3]===3?50:25}%`}<br>성공 ${ev1Pct(v,K.T[v[2]])}%${c.great?`<i class="evdot"> · </i><span class="evgr">대성공 ${ev1Pct(v,c.greatAt||K.T[v[2]]*2)}%</span>`:''}`:'굴릴 값이 없습니다.'}</div><button class="plate-btn" data-k="${i}" ${v?'':'disabled'}>이 카드를 낸다</button></div>`}).join('')}</div>
    ${any?'':'<button class="btn-main" id="evchkNo">낼 카드가 없다</button>'}</div>`;
  {const pk=sc.querySelector('#evPack'),g=sc.querySelector('.evchk-g'),open=()=>{if(!pk||pk.classList.contains('open'))return;pk.classList.add('open');try{sfx('diceOk',.5)}catch(e){}
      setTimeout(()=>{g.classList.remove('sealed');g.classList.add('deal')},REDUCED?0:520);setTimeout(()=>{pk.remove()},REDUCED?0:900)};
    if(pk){if(REDUCED||K.opened){pk.remove();g.classList.remove('sealed')}else{pk.onclick=open;pk.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')open()}}K.opened=1}}
  sc.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(sc.querySelector('.evchk-g.sealed'))return;const x=cards[+b.dataset.k],v=ev1Val(x.id);if(!v)return;sc.querySelectorAll('button').forEach(q=>q.disabled=true);b.closest('.evchk-c').classList.add('on');
    const roll=ri(v[0],v[1]),T=K.T[v[2]],nm=v[2]==='def'?'방어':'위력',el=b.closest('.evchk-c').querySelector('.evchk-v');let n=0;
    const tick=()=>{if(!el.isConnected)return;if(REDUCED||n++>=10){el.innerHTML=`${nm} <b>${roll}</b> · 기준 ${T} · ${c.great&&roll>=(c.greatAt||T*2)?'대성공':roll>=T?'성공':'실패'}`;el.classList.add(roll>=T?'ok':'ng');return setTimeout(()=>done(roll,T),REDUCED?300:800)}el.innerHTML=`${nm} <b>${ri(v[0],v[1])}</b>`;try{sfx('diceTick',.3)}catch(e){}setTimeout(tick,50+n*8)};tick()});
  if($('#evchkNo'))$('#evchkNo').onclick=()=>done(0,K.T.atk)}

/* ===== 번제 구도자 (정예) · 불완전한 에인헤랴르 — 웹게임 문서: 장별 내용 1장 적, 특성과 패시브, 카드 ===== */
ENEMY.burner={name:'번제 구도자',sub:'주교',tier:'elite',lv:45,hp1:75,st:{hp:[75,75],atk:[25,25],def:[25,25]},acc:90,eva:10,ap:[6,8],art:'priest',
  deck:{'몰아세우기':2,'꿰기':1,'자루 치기':1,'백색불의 아름다움':1,'번제-밀어넣기':1},
  passives:[['정중한 예고','몰아세우기와 번제-밀어넣기는 예고 후 사용 — 예고하면 자신의 남은 거리가 1이 됨'],
    ['빠른 일처리를 위한 2보 후퇴','상대가 카드를 3번 사용할 때마다 자신의 최대 남은 거리 +1, 최대 +4'],
    ['백색 불의 창병','체력이 50% 이하가 되면 50%에서 멈추고 2페이즈 — 창을 불에 달궈 위력 ×1.5'],
    ['에인헤랴르 명령 입력기','불완전한 에인헤랴르와 함께일 때 — 예고 때 살아 있는 불완전한 에인헤랴르 1명이 보조, 보조가 붙은 몰아세우기는 소각 +10, 보조를 맡은 에인헤랴르가 피해를 받으면 보조 취소']]};
ENEMY.husk={name:'불완전한 에인헤랴르',sub:'',tier:'normal',lv:25,hp1:75,acc:100,eva:0,art:'inquisitor',deck:{},
  passives:[['명령 입력','행동 포인트와 카드 없음 · 스스로 공격하지 않음 · 번제 구도자의 에인헤랴르 명령 입력기로만 행동']]};
ENEMY_IMG.burner=ENEMY_IMG.priest;ENEMY_IMG.husk=ENEMY_IMG.einherjar;
function ch1Husk(){const k=makeEnemy('husk');k.traits=[];k.hp=k.maxHp;k.noAct=1;k.c=0;k.cMax=0;k.ap=0;k.apMax=0;k.hand=[];k.used=[];k.rwNormal=1;return k}
Object.assign(ACT,{
  '몰아세우기':{k:'atk',d:[A(90,120)],cost:1,desc:'적중 시 대상에게 소각 15',fx:async hit=>{if(!hit)return;const E=S.C.E,n=15+(E._assistOn?10:0);a2Give('burn',n);clog(`몰아세우기: 소각 ${n}${E._assistOn?' (보조 +10)':''}`,'e')}},
  '꿰기':{k:'atk',d:[A(130,180)],cost:2},
  '자루 치기':{k:'atk',d:[A(60,90)],cost:0,desc:'남은 거리 30% 이하일 때만 · 방어 위력 7~11',ready:E=>distOf(E)<=.3,fx:async()=>{const E=S.C.E,v=Math.floor(ri(3,5)*(E.atk||1));E.block+=v;fxAt('enemy',`+${v} 방어도`,'block')}},
  '백색불의 아름다움':{k:'sup',neg:1,cost:1,desc:'위력 없음 · 대상에게 소각 5 · 자신에게 힘 3',fx:async()=>{const E=S.C.E;a2Give('burn',5);E.strF=(E.strF||0)+3;fxAt('enemy','힘 3','info');clog(`${E.name}: 힘 3`,'e')}},
  '번제-밀어넣기':{k:'atk',d:[A(200,260)],cost:3,ult:1,desc:'궁극기 · 대상 소각 60 이상일 때 · 대상 소각만큼 위력 추가 · 적중 시 대상 소각 전부 없앰',
    pre(E){E.actFlat=(S.C.pBurn||0)},fx:async hit=>{const C=S.C;if(hit&&C.pBurn){C.pBurn=0;fxAt('player','소각 소멸','info');clog('번제-밀어넣기: 대상의 소각을 전부 없앰','e')}}},
});
/* 정중한 예고 — 몰아세우기를 고르면 바로 쓰지 않고 예고, 남은 거리 1 (다음 카드 한 장 뒤에 실행) */
function ch1Declare(E,name){const C=S.C;if(E.key!=='burner'||name!=='몰아세우기'||E._firing)return false;
  const c0=E.c;E.c=Math.max(0,E.c-actCost(name,E));E._spent={from:c0,to:E.c,n:name,t:Date.now()};E.fdisc.push(name);E.intent=name;E.used.push({t:C.turn,n:name});
  E.pendAct=name;E.ap=1;
  const hs=liveFoes().filter(f=>f.key==='husk');E.assistK=null;
  if(hs.length){const k=pick(hs);E.assistK=k;E.assistHp=k.hp;k.assisting=true;clog(`에인헤랴르 명령 입력기: ${k.name}이(가) 보조를 맡음 — 피해를 주면 보조 취소`,'e')}
  toast('정중한 예고',`몰아세우기${E.assistK?' · 에인헤랴르 보조':''}`);clog(`${E.name} · 정중한 예고: 몰아세우기 — 남은 거리 1`,'e');fxAt('enemy','예고','info');
  try{costSpendFx(E)}catch(e){}renderCombat();return true}
async function ch1Fire(E,name){const k=E.assistK;E._firing=1;
  E._assistOn=!!(k&&alive(k)&&k.hp>=E.assistHp);if(k&&!E._assistOn)clog('보조를 맡은 에인헤랴르가 피해를 받아 보조 취소','e');
  try{await execAct(name)}finally{E._firing=0;E._assistOn=0;if(k)k.assisting=false;E.assistK=null}}
function ch1Polite(E,u){E.ap=Math.min(E.ap,1);toast('정중한 예고',u);clog(`${E.name} · 정중한 예고: ${u} — 남은 거리 1`,'e')}
/* 빠른 일처리를 위한 2보 후퇴 — 상대(주인공)가 카드를 3번 쓸 때마다 최대 남은 거리 +1 (최대 +4), 뒤로 두 걸음 물러나는 모션 */
function ch1CardTick(){for(const E of liveFoes()){if(E.key!=='burner')continue;E.cardN=(E.cardN||0)+1;
  if(E.cardN%3===0&&(E.retreat||0)<4){E.retreat=(E.retreat||0)+1;E.apMax++;if(!E.pendAct&&!E.ultArmed)E.ap++;
    clog(`${E.name} · 빠른 일처리를 위한 2보 후퇴: 최대 남은 거리 +1 (${E.retreat}/4)`,'e');toast('2보 후퇴',`최대 남은 거리 +1 (${E.retreat}/4)`);ch1StepFx(E)}}}
function ch1StepFx(E){if(REDUCED)return;const C=S.C;let el=null;
  if(C.E===E)el=$('#enemy');else{const i=figFoes().indexOf(E);el=document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`)}
  if(!el)return;el.classList.remove('ch1step');void el.offsetWidth;el.classList.add('ch1step');setTimeout(()=>el.classList.remove('ch1step'),900)}
/* 백색 불의 창병 — 체력 50%에서 멈추고 2페이즈 (위력 ×1.5) */
function ch1Guard(f){if(f.key!=='burner'||f.phase>=2)return;let _hp=f.hp;
  Object.defineProperty(f,'hp',{enumerable:true,configurable:true,get(){return _hp},set(v){const lim=Math.ceil(f.maxHp*.5);
    if(!f.phase2&&v<lim&&_hp>=lim){_hp=lim;f.phase2=1;f.phase=2;f.atk=f.atk*1.5;
      setTimeout(()=>{if(!S.C||S.C.over)return;toast('백색 불의 창병','창을 불에 달궈 위력 ×1.5');clog(`${f.name} · 백색 불의 창병: 체력 50%에서 멈춤, 2페이즈 · 위력 ×1.5 (힘 ${f.atk.toFixed(2)})`,'e');try{sfx('ult')}catch(e){}renderCombat()},60);return}
    _hp=v}})}
