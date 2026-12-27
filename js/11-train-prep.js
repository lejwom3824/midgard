"use strict";
/* 훈련장 전용 주인공 */
function trHero(){const r={mode:'human',act:1,fate:'pick',diff:'easy',lvl:1,exp:0,base1:400,hp:400,maxHp:400,atk:10,def:10,talentBonus:0,acc:70,eva:50,traits:[],talent:0,
  gold:0,deck:[],store:[],map:null,pos:null,floor:0,flags:{kicked:false,events:[]},equip:[],kills:0,turns:0,at:null,weapon:'none',ults:[]};
  for(const[id,n]of[['slash',4],['gap',2],['guard',2],['breath',1],['c_stance',1]])for(let i=0;i<n;i++)r.deck.push({uid:UID++,id});ensureGear(r);return r}
/* ================= 훈련장 (V3.0 다시 만듦) — 본 게임과 별개, 모든 카드를 골라 쓰고 쓰러지지 않음 =================
   상대는 둘 중 하나: 훈련 봇(상태를 골라 맞춤, 전투 중에도 바꿈, 쓰러지지 않고 복구됨) 또는 정예 · 보스(골라서 실제로 처치).
   봇 상태 (소유자 지시 2026-12-10): 방어 켬/끔 · 공격 없음/무조건 맞춤/못 맞춤 · 행동 포인트 9/7/5/3/1/없음(행동하지 않음) · 회피 켬/끔 */
const TR_KEY='midgard-n1-train-v1';
const TR_AP=[9,7,5,3,1,0],TR_ATK=[['none','없음'],['sure','무조건 맞춤'],['miss','못 맞춤']];
const TR_BOT0={def:false,atk:'none',ap:5,eva:false};
ACT['봇 타격']={k:'atk',d:[A(20,30)],cost:1};
ENEMY.trbot={...ENEMY.priest,name:'허수아비',sub:'',deck:{'막기':1},passives:[]};
/* 정예 · 보스 목록 — 적 정의에서 자동으로 모음 */
const trElites=()=>Object.keys(ENEMY).filter(k=>k!=='trbot'&&(ENEMY[k].tier==='elite'||ENEMY[k].tier==='boss')).map(k=>[k,ENEMY[k].name,ENEMY[k].act2||k==='clerk'?2:1,ENEMY[k].tier]);
function trState(){if(!S.trS){let o=null;try{o=JSON.parse(localStorage.getItem(TR_KEY)||'null')}catch(e){}S.trS=Object.assign({deck:{},foe:'bot',inf:true,free:true,f:'전체',wpn:'n_dagger'},o||{});const T=S.trS;if(!WEAPON[T.wpn])T.wpn='n_dagger';
  T.bot=Object.assign({},TR_BOT0,T.bot||{});if(!TR_AP.includes(T.bot.ap))T.bot.ap=5;if(!TR_ATK.some(x=>x[0]===T.bot.atk))T.bot.atk='none';
  if(T.foe!=='bot'&&!(ENEMY[T.foe]&&T.foe!=='trbot'))T.foe='bot';for(const k in T.deck)if(!CARDS[k])delete T.deck[k]}return S.trS}
const trSave=()=>{try{const T=trState();localStorage.setItem(TR_KEY,JSON.stringify({deck:T.deck,foe:T.foe,inf:T.inf,free:T.free,wpn:T.wpn,bot:T.bot}))}catch(e){}};
const trIds=()=>Object.keys(CARDS).filter(id=>{const d=CARDS[id];return d&&d.name&&!d.unplayable});
const trN=()=>Object.values(trState().deck).reduce((a,b)=>a+b,0);
/* 봇 상태 줄 — 훈련장 화면과 전투 중 창이 같이 씀 */
function trBotRow(B){const on=v=>v?' on':'';return`<div class="trrow"><span class="trlb">방어</span><button class="cfb${on(B.def)}" data-tb="def">${B.def?'막는다':'막지 않는다'}</button>
    <span class="trlb">공격</span>${TR_ATK.map(([k,v])=>`<button class="cfb${on(B.atk===k)}" data-tb="atk:${k}">${v}</button>`).join('')}</div>
    <div class="trrow"><span class="trlb">행동 포인트</span>${TR_AP.map(n=>`<button class="cfb${on(B.ap===n)}" data-tb="ap:${n}">${n||'없음'}</button>`).join('')}
    <span class="trlb">회피</span><button class="cfb${on(B.eva)}" data-tb="eva">${B.eva?'피한다':'피하지 않는다'}</button></div>`}
function trBotBind(root,B,re){root.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.tb.split(':');if(k==='def')B.def=!B.def;else if(k==='eva')B.eva=!B.eva;else if(k==='atk')B.atk=v;else if(k==='ap')B.ap=+v;re()})}
/* 봇에 상태를 입힘 — 행동 포인트 없음이거나 방어도 공격도 안 하면 가만히 서 있음 */
function trBotApply(E,B,live){const dk=[];if(B.def)dk.push('막기','막기','막기','막기');if(B.atk!=='none')dk.push('봇 타격','봇 타격','봇 타격','봇 타격');
  E.trDeck=dk;E.trAtk=B.atk;E.trAp=B.ap;E.eva=B.eva?100:50;E.trNoEva=!B.eva;E.noAct=!B.ap||!dk.length;
  if(live&&S.C){E.fdeck=null;E.hand=[];E.fdisc=[];E.pendAct=false;foeRefill(E);renderCombat()}}
function openTrain(){const T=trState(),m=$('#modal');m.hidden=false;m.classList.add('scn','scn-dark');
  const ids=trIds().filter(id=>cfPass({id},T.f)),n=trN(),on=v=>v?' on':'';
  const dk=Object.entries(T.deck).filter(([,v])=>v>0);
  const foeB=(k,v)=>`<button class="trf${on(T.foe===k)}" data-trf="${k}">${v}</button>`;
  const foes=foeB('bot','허수아비')+[1,2].filter(a=>trElites().some(x=>x[2]===a)).map(a=>`<div class="trgrp">${a}장</div>`+trElites().filter(x=>x[2]===a).map(([k,v,,t])=>foeB(k,v+(t==='boss'?' · 보스':''))).join('')).join('');
  const WP=[['n_dagger','단검'],['t_spear','창'],['t_hammer','망치']];
  const tg=(id,lb,v)=>`<label class="trtg"><span>${lb}</span><button id="${id}" class="tgl${on(v)}" role="switch" aria-checked="${!!v}"><i></i></button></label>`;
  m.innerHTML=`<div class="panel trn" style="width:100%;height:100%"><div class="maphead"><div class="trhd"><div class="ptitle">훈련장</div><div class="psub">모든 카드를 쓸 수 있고 쓰러지지 않는다</div></div><button class="btn-ghost" id="trBack">처음으로</button></div>
   <div class="trbody"><aside class="trside">
    <div class="trsec">상대</div><div class="trfoes">${foes}</div>
    <div class="trsec">무기</div><div class="trseg">${WP.map(([k,v])=>`<button class="trf${on(T.wpn===k)}" data-trw="${k}">${v}</button>`).join('')}</div>
    <div class="trsec">규칙</div>${tg('trInf','불씨 무한',T.inf)}${tg('trFree','사용 조건 무시',T.free)}
    <div class="trdeckh"><b>덱 ${n}장</b><span><button class="trmini" id="trStart8">시작 덱</button><button class="trmini" id="trClear">비우기</button></span></div>
    <div class="trdeck">${dk.length?dk.map(([id,v])=>`<div class="trdrow"><span>${CARDS[id].name}</span><em>×${v}</em><button data-trm="${id}" aria-label="빼기">−</button></div>`).join(''):'<div class="hint">카드의 + 를 눌러 넣는다</div>'}</div>
    <button class="trgo" id="trGo">훈련 시작</button><button class="trfx" id="trFxGo">연출 보기</button>
   </aside><section class="trmain"><div class="trtop">${cfBar(T.f)}<span class="hint">카드를 누르면 뒤집힌다 · ${ids.length}장</span></div>
    <div class="trgrid">${ids.map(id=>`<div class="trcell${T.deck[id]?' in':''}">${staticCard(id,false)}<div class="trctl"><button data-trm="${id}">−</button><b>${T.deck[id]||0}</b><button data-trp="${id}">+</button></div></div>`).join('')}</div></section></div></div>`;
  bindStatic(m);const keep=()=>{const g=m.querySelector('.trgrid'),d=m.querySelector('.trdeck'),f=m.querySelector('.trfoes');return[g&&g.scrollTop,d&&d.scrollTop,f&&f.scrollTop]};
  const re=()=>{trSave();const k=keep();openTrain();const g=m.querySelector('.trgrid'),d=m.querySelector('.trdeck'),f=m.querySelector('.trfoes');if(g)g.scrollTop=k[0];if(d)d.scrollTop=k[1];if(f)f.scrollTop=k[2]};
  $('#trBack').onclick=()=>{closeModal();showTitle({menu:true})};
  m.querySelectorAll('[data-trf]').forEach(b=>b.onclick=()=>{T.foe=b.dataset.trf;re()});
  m.querySelectorAll('[data-trw]').forEach(b=>b.onclick=()=>{T.wpn=b.dataset.trw;re()});
  $('#trInf').onclick=()=>{T.inf=!T.inf;re()};$('#trFree').onclick=()=>{T.free=!T.free;re()};
  m.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{T.f=b.dataset.cf;re()});
  m.querySelectorAll('[data-trp]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.trp;T.deck[k]=(T.deck[k]||0)+1;re()});
  m.querySelectorAll('[data-trm]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.trm;T.deck[k]=Math.max(0,(T.deck[k]||0)-1);if(!T.deck[k])delete T.deck[k];re()});
  $('#trStart8').onclick=()=>{T.deck={};for(const[k,v]of START_DECK)T.deck[k]=v;re()};$('#trClear').onclick=()=>{T.deck={};re()};
  $('#trFxGo').onclick=()=>{closeModal();trStart('inquisitor',trFxPanel)};
  $('#trGo').onclick=()=>{if(!trN())return toast('훈련장','카드를 한 장 이상 넣어야 한다');closeModal();trStart()}}
function trFoe(k){if(k==='bot'||k==='dummy'||!ENEMY[k]){const E=makeEnemy('trbot');Object.assign(E,{name:'허수아비',sub:'',traits:[],dummy:true,maxHp:5000,hp:5000,block:0});trBotApply(E,trState().bot);return E}const E=makeEnemy(k);E.hp=E.maxHp;return E}
function trStart(fk,then){const T=trState(),r=trHero();r.train=true;r.tInf=T.inf;r.tFree=T.free;r.weapon=T.wpn||'n_dagger';r.deck=[];
  for(const[id,v]of Object.entries(T.deck))if(CARDS[id])for(let i=0;i<v;i++)r.deck.push({uid:UID++,id});
  let hp=r.hp;Object.defineProperty(r,'hp',{enumerable:true,configurable:true,get(){return hp},set(v){if(v<1){v=r.maxHp;setTimeout(()=>{if(S.C&&!S.C.over){fxAt('player','회복','heal');toast('훈련장','쓰러지지 않는다 · 체력 회복')}},0)}hp=v}});
  if(!r.deck.length)for(const[id,v]of START_DECK)for(let i=0;i<v;i++)r.deck.push({uid:UID++,id});
  S.run=r;const E=trFoe(fk||T.foe);r.at={kind:'combat',enemy:E};transition(()=>{startCombat(E);trFxBtn();trBotBtn();if(then)trWhenReady(then)})}
function trEnd(){const C=S.C;if(C)C.over=true;S.busy=false;hideCombatUI();const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(480px,100%)"><div class="ptitle" style="text-align:center">훈련 끝</div><div class="choices"><button class="choice" id="trAgain"><b>다시</b><span>같은 덱과 상대로 한 번 더</span></button><button class="choice" id="trPick"><b>카드 고르기</b><span>훈련장으로</span></button><button class="choice" id="trOut"><b>처음으로</b><span>시작 화면으로</span></button></div></div>`;
  $('#trAgain').onclick=()=>{closeModal();trStart()};$('#trPick').onclick=()=>{closeModal();trLeave(openTrain)};$('#trOut').onclick=()=>{closeModal();trLeave()}}
function trLeave(then){S.run=null;S.C=null;S.busy=false;transition(()=>{showTitle({menu:true});if(then){endTitleScene();then()}})}
/* 훈련장 연출 보기 (V2.35.74.20) — 피해 없이 연출만 다시 본다 */
function trWhenReady(fn,k=0){const C=S.C;if(C&&C.phase==='player'&&!S.busy&&C.E&&C.E.hand&&document.querySelector('#enemy'))return setTimeout(fn,500);if(k<60)setTimeout(()=>trWhenReady(fn,k+1),200)}
/* 전투 중 봇 상태 바꾸기 — 내 차례에만 */
function trBotBtn(){let b=$('#trBotBtn');const ok=S.run&&S.run.train&&S.C&&S.C.E&&S.C.E.key==='trbot';if(!ok){if(b)b.remove();return}if(!b){b=document.createElement('button');b.id='trBotBtn';b.textContent='봇 상태';stage.appendChild(b);b.onclick=e=>{e.stopPropagation();trBotPanel()}}}
function trBotPanel(){const C=S.C;if(!C||!C.E||C.E.key!=='trbot')return;if(S.busy||C.phase!=='player')return toast('봇 상태','내 차례에만 바꿀 수 있다');const T=trState(),m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel trn" style="width:min(760px,100%)"><div class="maphead"><div><div class="psub">훈련장</div><div class="ptitle">봇 상태</div></div><button class="btn-ghost" id="trBX">닫기</button></div>${trBotRow(T.bot)}<div class="hint">바꾸면 바로 적용된다 · 봇의 패와 행동 포인트가 새로 채워진다</div></div>`;
  $('#trBX').onclick=closeModal;trBotBind(m,T.bot,()=>{trSave();trBotApply(C.E,T.bot,true);trBotPanel()})}
function trFxBtn(){let b=$('#trFxBtn');if(!(S.run&&S.run.train)){if(b)b.remove();return}if(!b){b=document.createElement('button');b.id='trFxBtn';b.textContent='연출';stage.appendChild(b);b.onclick=e=>{e.stopPropagation();trFxPanel()}}b.hidden=false}
/* 연출 보기 목록 — 전투 연출만 (소유자 12월 11일: 장면 연출은 넣지 않음). [묶음, [[키, 글]...]]. 카드 · 적 이름은 정의에서 읽고, 지금 상대가 가진 궁극기는 적 궁극기 묶음 끝에 붙음
   키: c:카드 = 카드 연출 · w:무기 = 무기별 기본 공격 · u:이름 = 적 궁극기 */
const TR_FX_CARD={f_shin:{pre:()=>shinSuck(120)},f_yeon:{n:6,pre:()=>{S.C.yeonFast={n:5,i:0,dt:100}}},sp_tri:{n:3},sp_first:{pre:()=>{S.C.firstNow=.25}},hf_inert:{n:4}};
const TR_FX_WPN={sword:['slash','n_dagger',2],spear:['sp_butt','t_spear',3],hammer:['h_hit','t_hammer',2]};
const TR_FX_OLD=['명령 이행-처단','행동-처형 집행'];
function trFxList(){const C=S.C,E=C&&C.E,en=k=>ENEMY[k]?ENEMY[k].name:k,cd=(p,ids)=>ids.filter(id=>CARDS[id]).map(id=>['c:'+id,`${p} · ${cardName(id)}`]);
  const own=E?[...new Set([...(E.fdeck||[]),...(E.hand||[]),...(E.fdisc||[])])].filter(n=>ACT[n]&&ACT[n].ult&&!TR_FX_OLD.includes(n)):[];
  return[['표식 · 제압',[['chime','표식 종소리 Ⅰ→Ⅴ'],['fin','보스 제압']]],
    ['내 궁극기',[['p_exec',cardName('u_exec')],['p_purge',cardName('u_purge')],['p_purgeB',cardName('u_purge')+' · 방어도'],['p_ich',cardName('u_ichthys')+' · 드러남'],['p_ichM',cardName('u_ichthys')+' · 빗나감'],['p_spear',cardName('u_spear')],['p_spearM',cardName('u_spear')+' · 빗나감']]],
    ['적 궁극기',[...[1,2,3,4,5].map(i=>['e_exec'+i,`처형 집행 · 표식${ROMAN[i]}`]),['e_purge','처단'],...own.map(n=>['u:'+n,`${E.name} · ${n.includes('-')?n.split('-').slice(1).join('-'):n}`])]],
    ['검',[['w:sword','기본 공격'],...cd('카드',['ms_split','ms_flash','ms_kendo','ms_kendo2','f_pi']),...cd('합성',['f_ryeo','f_dae','f_shin','f_yeon']),['storm','몰아치는 격류']]],
    ['창',[['w:spear','기본 공격'],...cd('자세',['sp_push','sp_first','sp_focus','sp_swirl']),['spEvade','휘감기 · 회피 성공'],...cd('합성',['sp_zone','sp_tri','sp_pierce','sp_wave'])]],
    ['둔기',[['w:hammer','기본 공격'],...cd('자세',['hm_spin','hm_lift','hm_throw','hm_drop']),...cd('합성',['hf_spin','hf_big','hf_inert','hf_heavy'])]],
    ['타격',[['crit','치명타'],['miss','빗나감'],['knock','넉백'],['flee','도망']]]].filter(g=>g[1].length)}
function trFxPanel(){if(!(S.run&&S.run.train&&S.C))return;const m=$('#modal');m.hidden=false;const G=trFxList(),flat=G.flatMap(g=>g[1]);let i=0;
  m.innerHTML=`<div class="panel trfxp" style="width:min(900px,100%)"><div class="maphead"><div><div class="psub">훈련장</div><div class="ptitle">연출 보기</div></div><button class="btn-ghost" id="trFxX">닫기</button></div>${G.map(([g,xs])=>`<div class="trfxh">${g}</div><div class="trfxg">${xs.map(x=>`<button class="cfb" data-fx="${i++}">${x[1]}</button>`).join('')}</div>`).join('')}</div>`;
  const p=m.querySelector('.trfxp');p.scrollTop=trFxPanel.top||0;
  $('#trFxX').onclick=closeModal;m.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{trFxPanel.top=p.scrollTop;closeModal();trFxPlay(flat[+b.dataset.fx][0])})}
/* 피해 없이 맞는 모습만 — 불꽃 · 타격음 · 멈칫 · 밀림 */
async function trFxHit(CK,tier){const C=S.C,o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55,K=CK&&CK.K;sparks(x,y,3+tier*2,K?K.col:null,tier);if(tier>=3)ringFx(x,y,tier);sfx('hit',tier,CK&&CK.id);
  if(CK)$('#enemy').style.setProperty('--kx',CK.dirx);if(!C.yeonFast)await hitStop(tier,K?(K.stop||0):0);hitEnemyAnim(false)}
/* 카드 한 장의 연출 — 합성 컷인 → 타마다 카드 연출. wpn: 이 무기를 든 것으로 보고 재생 */
async function trFxCard(id,o={}){const C=S.C,r=S.run,w0=r.weapon,n=o.n||1;if(!CARDS[id])return;if(o.wpn)r.weapon=o.wpn;
  try{C.fxCard=id;C.fxN=0;C.fxRe=0;C.fxTot=n;if(CUT_ART[id])await fusionCut(id);if(o.pre)await o.pre();
    for(let i=0;i<n;i++){const CK=await cardCut(!o.miss);if(o.storm&&!i)stormWhirl();
      if(o.miss){fxAt('enemy','빗나감','miss');sfx('miss')}else await trFxHit(CK,o.tier||2);await wait(C.yeonFast?0:150)}
    await wait(o.tail||500)}
  finally{r.weapon=w0;C.fxCard=null;C.yeonFast=null;if(C.shinBlade){C.shinBlade.remove();C.shinBlade=null}}}
async function trFxPlay(k){const C=S.C;if(!C||S.busy||C.phase!=='player')return toast('연출','지금은 볼 수 없다');
  const need=k==='e_purge'?'inquisitor':k.startsWith('e_exec')?'nordJudge':null;
  if(need&&C.E.key!==need){C.over=true;hideCombatUI();return trStart(need,()=>trFxPlay(k))}
  S.busy=true;const E=C.E,hold=ms=>wait(REDUCED?Math.min(ms,400):ms);
  try{
    if(k==='chime'){for(let i=1;i<=5;i++){markChime(i);await wait(i<5?520:1600)}}
    else if(k==='p_spear'||k==='p_spearM'){await myUltShow('u_spear',{miss:k==='p_spearM'})}
    else if(k==='p_purge'||k==='p_purgeB'||k==='p_ich'||k==='p_ichM'){C.purgeShow=null;if(k[2]==='p'){C.pPurge=3;renderPlayer()}await myUltShow(k[2]==='p'?'u_purge':'u_ichthys',{blocked:k==='p_purgeB',expo:k==='p_ich',miss:k==='p_ichM'});C.purgeShow=null;C.pPurge=0;renderPlayer()}
    else if(k==='p_exec'){const id='u_exec';if(id==='u_exec'){E.pmk=pmkOf(E);E.pmk.lv=5}await ultDash(id);await wait(500);await ultBack();if(E.pmk)E.pmk.lv=0}
    else if(k.startsWith('e_')||k.startsWith('u:')){const name=k.startsWith('u:')?k.slice(2):k==='e_purge'?'명령 이행-처단':'행동-처형 집행',n=k.startsWith('e_exec')?+k.slice(-1):0,keep=C.mk.lv;if(k.startsWith('e_')){C.mk.lv=n;renderCombat()}
      E.ulting=true;ultCheck();await foeUltFx(E,name);if(C.ultFx)await C.ultFx.impact();await wait(450);await foeUltEnd(E,name);C.mk.lv=keep;renderCombat()}
    else if(k==='fin'){await bossFinish();$('#enemy').classList.remove('dead','kneel')}
    else if(k.startsWith('c:')){const id=k.slice(2),d=CARDS[id]||{};await trFxCard(id,Object.assign({tier:d.rar==='mastery'||CUT_ART[id]?3:2,n:d.ws2?2:1},TR_FX_CARD[id]))}
    else if(k.startsWith('w:')){const[id,wpn,n]=TR_FX_WPN[k.slice(2)];await trFxCard(id,{wpn,n})}
    else if(k==='spEvade'){spsGuard();await wait(300);spsSwirlEvade();await wait(1900)}
    else if(k==='storm')await trFxCard('slash',{wpn:'n_dagger',storm:1,tail:900});
    else if(k==='miss')await trFxCard('slash',{wpn:'n_dagger',miss:1});
    else if(k==='crit'){await trFxCard('slash',{wpn:'n_dagger',tail:1});fxAt('enemy','치명타','info');critFx();if(!SET.flash)toast('연출','번쩍임 연출 설정 꺼짐');await hold(700)}
    else if(k==='knock'){knockFx(E,2);await hold(800)}
    else if(k==='flee'){await fleeAnim(E);await hold(300);const f=$('#enemy');if(f)f.classList.remove('flee')}
  }catch(e){console.error(e)}finally{S.busy=false;renderCombat()}}
/* 도망 — 적이 뒤돌아 화면 밖으로 */
async function fleeAnim(E){const C=S.C,fig=E===C.E?$('#enemy'):document.querySelector(`#foefigs .ufoe[data-foe="${foes().indexOf(E)}"]`);if(!fig||REDUCED)return;fig.classList.add('flee');await wait(900)}

/* 4-1. 세계수 등반 준비 */
function showClimbPrep(){
  S.screen='climbPrep';S.run=null;S.C=null;hideCombatUI();closeModal();renderTop();viewFor('title');
  const h=S.hero=S.hero||rollHero(lastDiff());h.traits=(h.traits||[]).filter(k=>PTRAIT[k]);const D=CDIFF[h.diff||'easy'],dk=pickedDeck(),FR=h.fate==='random';
  const left=heroTalentLeft(h),tb=Math.max(0,left),hp1=Math.round(h.base1*hpMulOf(h.traits))+50*tb;
  const acc=h.acc+(h.traits.includes('accUp')?10:0)-(h.traits.includes('accDown')?10:0),eva=h.eva+(h.traits.includes('evaUp')?10:0)-(h.traits.includes('evaDown')?10:0);
  const blocked=k=>PT_CONFLICT.some(p=>p.includes(k)&&p.some(q=>q!==k&&h.traits.includes(q)));
  const chip=k=>{const t=PTRAIT[k],sel=h.traits.includes(k),dis=!sel&&blocked(k);if(FR&&!sel)return'';
    return`<button class="tchip${sel?' sel':''}${t.c<0?' neg':''}${FR?' fixed':''}" data-t="${k}" aria-pressed="${sel}" ${dis||FR?'disabled':''}><b>${t.n}</b><i>${t.c>0?'-':'+'}${Math.abs(t.c)}</i><span>${t.t}</span></button>`};
  const pos=Object.keys(PTRAIT).filter(k=>PTRAIT[k].c>0&&!PTRAIT[k].hide),neg=Object.keys(PTRAIT).filter(k=>PTRAIT[k].c<0&&!PTRAIT[k].hide);
  const sc=openScreen(`<div class="aprep cprep" id="cprep">
    <div class="ap-top"><button class="btn-ghost back" id="pBack">처음으로</button><div><div class="ptitle">세계수 등반</div><div class="psub">1장 미드가르드 · 일반인으로 시작한다</div></div></div>
    <div class="cp-opts"><div class="diffbar" role="group" aria-label="난이도">${Object.entries(CDIFF).map(([k,v])=>`<button class="dbtn${k===(h.diff||'easy')?' on':''}" data-diff="${k}" aria-pressed="${k===(h.diff||'easy')}"><b>${v.n}</b><i>재능 ${v.tal[0]===v.tal[1]?v.tal[0]:`${v.tal[0]}~${v.tal[1]}`}<br>받는 피해 ×${v.dt}</i></button>`).join('')}</div><div class="diffbar fatebar" role="group" aria-label="운명">${[['pick','직접 정하는 운명','재능을 소모해 특성을 직접 고름'],['random','운명 개척','특성이 완전 무작위로 정해짐']].map(([k,n,t])=>`<button class="dbtn${h.fate===k?' on':''}" data-fate="${k}" aria-pressed="${h.fate===k}" ${h.diff==='vhard'&&k==='pick'?'disabled':''}><b>${n}</b><i>${h.diff==='vhard'&&k==='pick'?'매우 어려움에서는 고를 수 없음':t}</i></button>`).join('')}</div></div>
    <div class="cp-cols">
      <div class="cp-stat">
        <div class="ap-h">1레벨 기준 스탯</div>
        <div class="stattable"><span>체력</span><span>${hp1}${hp1!==h.base1?` <em>(${h.base1})</em>`:''}</span><span>레벨</span><span>1</span><span>힘</span><span>1.00</span>
          <span>명중률</span><span>${acc}%</span><span>회피</span><span>${eva}%</span></div>
        <button class="plate-btn" id="pRoll">다시 굴리기</button>${FR?'<div class="hint" style="text-align:left">운명 개척은 스탯과 특성이 운에 맡겨진다. 다시 굴리면 전부 새로 뽑는다.</div>':''}
        <div class="talent${left<0&&!FR?' bad':''}"><span>재능</span><b>${left}</b><em>/ ${h.talent}</em></div>
        ${FR?'':'<div class="hint" style="text-align:left">긍정적인 특성은 재능을 쓰고, 부정적인 특성은 재능을 돌려준다. 재능이 0 이상이어야 오를 수 있다.</div>'}
        <div class="hint" style="text-align:left">남는 재능 1당 최대 체력 +50${tb?` (지금 +${tb*50})`:''}</div>
        <div class="ap-h" style="margin-top:6px">시작 덱 8장 · 무기 노르드교 조잡한 단검</div>
        <div class="clist">${START_DECK.map(([id,n])=>`<button class="cchip" data-card="${id}">${CARDS[id].name}<i>×${n}</i></button>`).join('')}</div>
      </div>
      <div class="cp-list"><div class="ap-h">긍정적인 특성${FR?' · 고정됨':''}</div><div class="tlist">${pos.map(chip).join('')||'<div class="hint" style="text-align:left">없음</div>'}</div></div>
      <div class="cp-list"><div class="ap-h">부정적인 특성${FR?' · 고정됨':''}</div><div class="tlist">${neg.map(chip).join('')||'<div class="hint" style="text-align:left">없음</div>'}</div></div>
    </div>
    <div class="ap-bottom"><div class="psub">${h.traits.length?`고른 특성 · ${h.traits.map(k=>PTRAIT[k].n).join(', ')}`:'고른 특성 없음'}</div>
      <button class="btn-main" id="pClimb" ${left<0&&!FR?'disabled':''}>${left<0&&!FR?'재능이 부족하다':'오른다'}</button></div></div>`,{full:true});
  const keepScroll=fn=>{const el=$('#cprep'),st=el?[...el.querySelectorAll('.tlist')].map(x=>x.scrollTop):[],top=el?el.scrollTop:0;fn();const n=$('#cprep');if(n){n.scrollTop=top;n.querySelectorAll('.tlist').forEach((x,i)=>x.scrollTop=st[i]||0)}};
  if(!FR)sc.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>keepScroll(()=>{const k=b.dataset.t;h.traits=h.traits.includes(k)?h.traits.filter(x=>x!==k):[...h.traits,k];showClimbPrep()}));
  sc.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>openCard(b.dataset.card));
  if($('#pRoll'))$('#pRoll').onclick=()=>keepScroll(()=>{const t=h.traits;S.hero=rollHero(h.diff);if(!FR)S.hero.traits=t;showClimbPrep()});
  sc.querySelectorAll('[data-fate]').forEach(b=>b.onclick=()=>{const k=b.dataset.fate;if(k===h.fate||(h.diff==='vhard'&&k==='pick'))return;try{localStorage.setItem(FATE_KEY,k)}catch(e){}S.hero=rollHero(h.diff);showClimbPrep()});
  sc.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{const k=b.dataset.diff;if(k===h.diff)return;try{localStorage.setItem(DIFF_KEY,k)}catch(e){}S.hero=rollHero(k);showClimbPrep()});
  $('#pBack').onclick=()=>{S.hero=null;transition(()=>showTitle({menu:true}))};
  /* 첫 판(첫 전투를 아직 이기지 못함): 빛이 차오른 뒤 꼭대기에서 떨어지고, 첫 전투에 안내가 붙음 */
  let gone=false;const go=()=>{if(gone)return;gone=true;lightRise(()=>{sc.style.top='';h.deck=START_DECK.map(x=>x.slice());if(fbGet()!=='1'){fbSet('on');return CH0.fall(()=>fbRealRun(h))}S.run=newRun(h);S.hero=null;showMap()})};
  $('#pClimb').onclick=()=>{if(heroTalentLeft(h)<0&&!FR)return;slotStart(()=>carryPick(()=>go()))};
}
function openCard(id){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="align-items:center"><div class="cardrow">${staticCard(id,false).replace('class="scard','class="scard big')}</div><div class="hint">카드를 누르면 뒤집힌다</div><button class="btn-ghost" id="mClose">닫기</button></div>`;
  bindStatic(m);$('#mClose').onclick=closeModal;
}
/* 패배 이벤트 (웹게임 문서: 패배 이벤트)
   일반인(플레이어): 성직자에게 죽으면 '정화되었다', '제물로 바쳐졌다' 중 하나가 무작위로 뜸, 그 외의 적에게 죽으면 기본 게임 오버 화면 */
const CLERIC_DEATH=['정화되었다','제물로 바쳐졌다'];
function redout(){const el=$('#redout');el.className='';void el.offsetWidth;el.className=REDUCED?'stay':'on';sfx('gore',1,true)}
function gameOver(){
  const C=S.C;if(C&&C.dead)return;try{sfx('dead')}catch(e){}
  if(C&&C.atInfo&&C.atInfo.shopFight&&!C.over){C.over=true;C.phase='over';S.busy=false;const r=S.run;r.hp=1;const lost=Math.min(r.gold,5000);r.gold-=lost;a2CombatEnd(C);hideCombatUI();toast('패배',lost>=5000?'체력 1 · 5000실링을 잃고 상점에서 쫓겨났다':'체력 1 · 가진 돈을 전부 잃고 상점에서 쫓겨났다');r.at=null;r.next=null;save();showMap();0;return}
  if(C&&C.atInfo&&C.atInfo.ev1&&C.atInfo.ev1.spar1&&!C.over){C.over=true;C.phase='over';S.busy=false;const r=S.run;r.hp=Math.min(r.maxHp,10);a2CombatEnd(C);hideCombatUI();r.at={kind:'ev1',ev:C.atInfo.ev1.ev,node:'lose',shown:1,hist:[]};r.next=null;save();return transition(resumeAt)}
  if(C&&C.atInfo&&C.atInfo.bfight&&!C.over){C.over=true;C.phase='over';S.busy=false;const r=S.run;r.hp=1;a2CombatEnd(C);hideCombatUI();const M=r.m2;if(M){M.layer='ring';M.B=null}toast('패배','체력 1로 공방 건물 밖으로 쫓겨났다');r.at=null;r.next=null;save();return showMap()}
  if(C&&C.atInfo&&C.atInfo.evb){C.over=true;C.phase='over';S.busy=false;const r=S.run;r.hp=1;a2CombatEnd(C);hideCombatUI();toast('패배','체력 1로 쫓겨났다');r.at=null;r.next=null;save();return showMap()}
 if(C){C.dead=true;C.over=true}S.busy=false;deathSave();
  const r=S.run,killer=C&&C.E?C.E.key:null;
  const title=killer==='priest'?pick(CLERIC_DEATH):'쓰러졌다';
  if(r.next)r.next=null;
  setTimeout(()=>{hideCombatUI();S.screen='over';renderTop();
    const sc=openScreen('',{dim:true});
    sc.innerHTML=`<div class="panel" style="align-items:center;text-align:center"><div class="psub">세계수 등반</div><div class="ptitle">${title}</div>
      <div class="lines" style="min-width:min(420px,100%)"><div><span>도달한 막</span><b>${r.floor} / ${ROWS}</b></div><div><span>제압</span><b>${r.kills}</b></div><div><span>레벨</span><b>${r.lvl}</b></div></div>
      ${deathBtns()}</div>`;
    deathBind();},REDUCED?100:700);
}
function showVictory(gold,lines,loot){
  S.screen='victory';viewFor('map');renderTop();
  const r=S.run,sc=openScreen('',{dim:true});lines=lines||[];
  sc.innerHTML=`<div class="panel" style="align-items:center;text-align:center;max-width:720px"><div class="psub">1장 · 미드가르드</div><div class="ptitle">순수유물주의자를 쓰러뜨렸다</div>
    <div class="lines" style="min-width:min(420px,100%)">${gold?`<div><span>실링</span><b>+${gold.toLocaleString()} · 보유 ${money(r.gold)}</b></div>`:''}${lines.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}<div><span>제압</span><b>${r.kills}</b></div><div><span>남은 체력</span><b>${r.hp} / ${r.maxHp}</b></div><div><span>덱</span><b>${r.deck.length}장</b></div></div>
    <button class="btn-main" id="goT">처음으로</button></div>`;
  $('#goT').onclick=()=>showTitle({menu:true});
}

