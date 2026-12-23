
"use strict";
/* ================= 저장 — 세계선 하나, 시간별 기록 =================
   세계선(한 판의 저장 묶음)은 하나만 둠 · 그 안에서 저장한 시간별로 기록이 나뉨 (맨 위 자동 저장 + 직접 저장 최대 10개, 최근 것부터)
   새로 시작하려면 지금 세계선을 삭제해야 함 · 예전에 만든 세계선이 여럿이면 지우지 않고 남겨 두고, 모두 삭제해야 새로 시작할 수 있음
   자동 저장은 진행할 때마다 덮어쓰고, 지도에 설 때마다(막에 들어가기 전) 되돌아갈 지점도 함께 남김
   사망하면 그 막에 들어가기 전으로 돌아감 · 중단하기로는 지우지 않음 · 세계선 삭제는 두 번 눌러야 함 */
const WL_MAX=1,WL_MAN=10,WL_MAN0=5;
const WL_IDX='midgard-n1-wl-v1',WL_A=id=>'midgard-n1-wl-'+id+'-a',WL_P=id=>'midgard-n1-wl-'+id+'-p',WL_M=(id,k)=>'midgard-n1-wl-'+id+'-m'+k;
const OLD_SLOT=i=>'midgard-n1-slot-'+i,OLD_SLOT_N=20;
const newRid=()=>Date.now().toString(36)+Math.floor(rnd()*1e6).toString(36);
function wlGet(k){try{const s=localStorage.getItem(k);return s?JSON.parse(s):null}catch(e){return null}}
function wlPut(k,o,quiet){try{localStorage.setItem(k,JSON.stringify(o));return true}catch(e){if(!quiet)toast('저장','저장 공간이 부족하다 — 저장하지 못했다');return false}}
function wlIds(){const a=wlGet(WL_IDX);return Array.isArray(a)?a:[]}
function wlSetIds(a){wlPut(WL_IDX,a,true)}
function wlCount(){return wlIds().length}
const slotCount=wlCount;
function wlAdd(id){const a=wlIds();if(!a.includes(id)){a.push(id);wlSetIds(a)}}
function wlDel(id){try{localStorage.removeItem(WL_A(id));localStorage.removeItem(WL_P(id));for(let k=1;k<=WL_MAN;k++)localStorage.removeItem(WL_M(id,k))}catch(e){}wlSetIds(wlIds().filter(x=>x!==id))}
const runCopy=r=>{const d=JSON.parse(JSON.stringify(r));delete d.slot;delete d.autoSlot;return d};
const atMap=r=>S.screen==='map'&&!r.at;
/* 이전 저장(저장 기록 20칸)을 세계선으로 옮김 — 같은 이야기(rid)끼리 묶고, 지우는 것 없이 전부 옮김 */
(function wlMigrate(){try{
  {const c=localStorage.getItem(SAVE_KEY);if(c){const d=JSON.parse(c);if(!d.rid)d.rid=newRid();if(wlPut(WL_A(d.rid),{t:Date.now(),data:runCopy(d)},true)){wlAdd(d.rid);localStorage.removeItem(SAVE_KEY)}}}
  const old=[];for(let i=0;i<OLD_SLOT_N;i++){const x=wlGet(OLD_SLOT(i));if(x)old.push([i,x])}
  if(!old.length)return;
  const grp={};for(const[i,x]of old){if(x.kind!=='climb'||!x.data){try{localStorage.removeItem(OLD_SLOT(i))}catch(e){}continue}if(!x.data.rid)x.data.rid=newRid();(grp[x.data.rid]=grp[x.data.rid]||[]).push([i,x])}
  for(const rid in grp){const g=grp[rid].sort((p,q)=>(q[1].t||0)-(p[1].t||0));
    let rest=g.slice();const au=g.find(([,x])=>!x.manual)||g[0];rest=rest.filter(e=>e!==au);
    const lines=[[rid,au,rest.slice(0,WL_MAN0)]];for(let j=WL_MAN0;j<rest.length;j+=WL_MAN0+1){const ch=rest.slice(j,j+WL_MAN0+1);lines.push([newRid(),ch[0],ch.slice(1)])}
    for(const[id,a,ms]of lines){const d=runCopy(a[1].data);d.rid=id;let ok=wlPut(WL_A(id),{t:a[1].t||Date.now(),data:d},true);
      ms.forEach(([,x],k)=>{const md=runCopy(x.data);md.rid=id;ok=wlPut(WL_M(id,k+1),{t:x.t||Date.now(),data:md},true)&&ok});
      if(!ok)return;wlAdd(id)}
    for(const[i]of g){try{localStorage.removeItem(OLD_SLOT(i))}catch(e){}}}
}catch(e){}})();
/* 자동 저장 — 세계선의 맨 위 칸. 지도에 서 있으면(막에 들어가기 전) 되돌아갈 지점도 덮어씀 */
/* 플레이 시간(초) — 판을 하는 동안 5초마다, 그리고 저장할 때 더함. 다른 탭에 가 있는 동안은 세지 않음 */
const PT={r:null,t:0};
function ptTick(r){const n=Date.now();if(PT.r===r)r.sec=(r.sec||0)+Math.min(15,Math.max(0,(n-PT.t)/1000));PT.r=r;PT.t=n}
setInterval(()=>{const r=S.run;if(r&&inGame()&&!document.hidden&&!r.tutB&&!r.train&&!r.demo)ptTick(r);else PT.r=null},5000);
save=function(){const r=S.run;if(!r||r.tutB||r.train||r.demo||S.runDead===r)return false;ptTick(r);if(!r.rid)r.rid=newRid();delete r.slot;
  const d=runCopy(r),t=Date.now();if(!wlPut(WL_A(r.rid),{t,data:d}))return false;wlAdd(r.rid);
  if(atMap(r))wlPut(WL_P(r.rid),{t,data:d},true);return true};
loadSave=function(){const r=S.run;if(!r||!r.rid)return null;const x=wlGet(WL_A(r.rid));return x?x.data:null};
clearSave=function(){};
/* 사망 — 자동 저장을 그 막에 들어가기 전으로 되돌림 (지운 것 없음) */
function deathSave(){const r=S.run;if(!r||r.tutB||r.train)return false;S.runDead=r;if(!r.rid)return false;const p=wlGet(WL_P(r.rid));
  if(!p)return false;wlPut(WL_A(r.rid),{t:Date.now(),data:p.data},true);return true}
function deathBack(){const r=S.runDead||S.run,id=r&&r.rid,p=id?wlGet(WL_P(id)):null;if(!p)return showTitle({menu:true});
  closeModal();S.runDead=null;S.C=null;S.busy=false;S.run=migrateRun(JSON.parse(JSON.stringify(p.data)));syncUID();transition(resumeAt)}
function deathBtns(){const r=S.run,ok=!!(r&&r.rid&&wlGet(WL_P(r.rid)));
  return `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${ok?'<button class="btn-main" id="goBack">막에 들어가기 전으로</button>':''}<button class="${ok?'btn-ghost':'btn-main'}" id="goT">처음으로</button></div>`}
function deathBind(){if($('#goBack'))$('#goBack').onclick=deathBack;$('#goT').onclick=()=>showTitle({menu:true})}
/* 직접 저장 — 지금 세계선의 칸을 골라 저장. 전투 중이면 그 전투를 시작한 시점, 함께 되돌아갈 지점도 담음 */
function manualSave(k){const r=S.run;if(!r)return false;ptTick(r);if(!r.rid)r.rid=newRid();const d=runCopy(r);
  const p=atMap(r)?null:wlGet(WL_P(r.rid));return wlPut(WL_M(r.rid,k),{t:Date.now(),data:d,pre:p?p.data:null})}
function wlLoad(id,k){const x=k?wlGet(WL_M(id,k)):wlGet(WL_A(id));if(!x)return;closeModal();
  if(k){if(x.pre)wlPut(WL_P(id),{t:x.t,data:x.pre},true);else if(!x.data.at)wlPut(WL_P(id),{t:x.t,data:x.data},true)}
  const d=JSON.parse(JSON.stringify(x.data));d.rid=id;S.runDead=null;S.run=migrateRun(d);syncUID();transition(resumeAt)}
function slotDesc(x){const d=x.data||{};
  return{n:'세계수 등반',s:`${(CDIFF[d.diff]||CDIFF.easy).n} · 1장 · ${d.floor||0} / ${ROWS}막 · Lv ${d.lvl||1}`}}
function slotTime(t){if(!t)return'';const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getMonth()+1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())}`}
/* 시작 화면 · 게임 외에 쓰는 한 줄 */
function wlSub(){const ids=wlIds();if(ids.length>1)return`세계선 ${ids.length}개`;const a=ids.length?wlGet(WL_A(ids[0])):null;return a?slotDesc(a).s:'세계선'}
/* 직접 저장 기록 — 최근 것부터 */
const wlRecs=id=>Array.from({length:WL_MAN},(_,j)=>[j+1,wlGet(WL_M(id,j+1))]).filter(([,x])=>x).sort((p,q)=>(q[1].t||0)-(p[1].t||0));
/* 새로 시작 — 세계선이 없으면 바로, 있으면 삭제한 뒤 시작 */
function slotStart(go){if(wlCount()<WL_MAX)return go();openSlots('over',null,go)}
/* 저장 화면 — 왼쪽은 번호 붙은 파일 목록(쯔꾸르), 오른쪽은 고른 기록의 장면 그림과 상세(사이버펑크) */
const svTime=t=>t==null?'기록 없음':`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}`;
const svPic=d=>{const f=d.floor||0;return SCENE_IMG[f>=15?'inside':f===14?'terrace':f>=12?'plaza':'road']};
const svFoe=d=>{const a=d.at;if(!a||a.kind!=='combat')return null;return(Array.isArray(a.enemies)&&a.enemies[0])||a.enemy||null};
function svWhere(d){const a=d.at,e=svFoe(d);if(e){const k=typeof e==='string'?e:e.key;return`전투 · ${e.name||(ENEMY[k]&&ENEMY[k].name)||'적'}`}
  if(!a)return'다음 막을 고르는 중';
  if(a.kind==='ev1'){const v=EV1[a.ev]||EV1[a.key]||EV1[a.id];return v&&v.title?`사건 · ${v.title}`:'사건'}
  return{shop:'상점',shopAsk:'상점 앞',reward:'전투 보상',event:'사건',rapie:'사건',rest:'모닥불',a1end:'1장의 끝'}[a.kind]||'세계수를 오르는 중'}
function openSlots(mode,back,go,want){
  const m=$('#modal');m.hidden=false;$('#tut').hidden=true;const ids=wlIds(),over=mode==='over',sv=mode==='save',many=!sv&&ids.length>1;
  const wl=sv?[S.run.rid]:ids.slice().sort((p,q)=>((wlGet(WL_A(q))||{}).t||0)-((wlGet(WL_A(p))||{}).t||0));
  const E=[];wl.forEach((id,w)=>{const a=wlGet(WL_A(id));if(sv&&wlRecs(id).length<WL_MAN)E.push({id,w,add:1});if(a)E.push({id,w,k:0,x:a});for(const[k,x]of wlRecs(id))E.push({id,w,k,x})});
  let cur=want?E.findIndex(e=>e.k===want):0;if(cur<0)cur=0;
  const no=e=>e.add?'＋':e.k?String(e.k).padStart(2,'0'):'자동';
  const item=(e,i)=>`${many&&(!i||E[i-1].w!==e.w)?`<div class="svw">세계선 ${e.w+1}</div>`:''}<button class="svi${e.add?' add':''}" data-i="${i}"><i class="svno">${no(e)}</i><span class="svt">${e.add?'<b>새 파일</b><em>지금 시점을 저장한다</em>':`<b>${e.x.data.floor||0}막 · Lv ${e.x.data.lvl||1}</b><em>${slotTime(e.x.t)}</em>`}</span></button>`;
  m.innerHTML=`<div class="panel svp"><div class="maphead"><div><div class="psub">${sv?`직접 저장 ${wlRecs(S.run.rid).length} / ${WL_MAN}`:'세계선'}</div><div class="ptitle">${over?'이미 세계선이 있다':sv?'저장하기':'저장 기록'}</div></div><button class="btn-ghost" id="slBack">${over?'취소':'닫기'}</button></div>
    ${over||many?`<div class="hint">${over?'세계선은 하나만 남는다. 새로 시작하려면 지금 세계선을 삭제한다. ':''}${many?'예전에 만든 세계선이 여럿 남아 있다. 모두 삭제해야 새로 시작할 수 있다.':''}</div>`:''}
    ${E.length?`<div class="svg"><div class="svl">${E.map(item).join('')}</div><div class="svd" id="svD"></div></div>`:'<div class="hint">저장 기록이 없다</div>'}</div>`;
  $('#slBack').onclick=()=>{closeModal();if(back)back()};if(!E.length)return;
  /* 두 번 눌러야 하는 버튼 */
  const twice=(b,t,f)=>{if(!b)return;let on=false;b.onclick=()=>{if(!on){on=true;b.textContent=t;return}f()}};
  const doSave=k=>{if(manualSave(k)){toast('저장',`파일 ${k}에 저장했다`);openSlots(mode,back,go,k)}};
  const act=e=>{if(e.add){let k=1;while(k<=WL_MAN&&wlGet(WL_M(e.id,k)))k++;if(k<=WL_MAN)doSave(k)}else if(!sv&&!over){endTitleSceneSafe();wlLoad(e.id,e.k)}};
  const show=i=>{cur=i;const e=E[i],d=e.add?S.run:e.x.data,foe=svFoe(d),fk=foe&&(typeof foe==='string'?foe:foe.key),img=fk&&ENEMY_IMG[fk];
    m.querySelectorAll('.svi').forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    const st=(n,v)=>`<div><span>${n}</span><b>${v}</b></div>`;
    $('#svD').innerHTML=`<div class="svpic" style="background-image:url(${svPic(d)})">${img?`<img src="${img}" alt="">`:''}<div class="svcap"><em>${e.add?'지금 시점':e.k?`파일 ${e.k} · 직접 저장`:'자동 저장'}${e.add?'':` · ${slotTime(e.x.t)}`}</em><b>1장 미드가르드 ${d.floor||0} / ${ROWS}막</b><span>${svWhere(d)}</span></div></div>
      <div class="svst">${st('레벨',d.lvl||1)}${st('체력',`${Math.max(0,Math.round(d.hp||0))} / ${Math.round(d.maxHp||0)}`)}${st('플레이 시간',svTime(d.sec))}${st('난이도',(CDIFF[d.diff]||CDIFF.easy).n)}${st('보유',money(d.gold||0))}${st('덱',`${(d.deck||[]).length}장`)}</div>
      <div class="svb">${sv?(e.add?'<button class="btn-main" id="svGo">여기에 저장</button>':e.k?'<button class="btn-main" id="svOw">덮어써서 저장</button>':'<div class="hint">자동 저장은 진행할 때마다 덮어쓴다</div>'):over?'':`<button class="btn-main" id="svGo">${e.k?'불러오기':'이어하기'}</button>`}
        ${e.k&&!over?'<button class="plate-btn danger" id="svRm">파일 삭제</button>':''}${sv?'':`<button class="plate-btn danger" id="svWd">세계선 삭제</button>`}</div>`;
    if($('#svGo'))$('#svGo').onclick=()=>act(e);
    twice($('#svOw'),'한 번 더 누르면 덮어씀',()=>doSave(e.k));
    twice($('#svRm'),'한 번 더 누르면 삭제',()=>{try{localStorage.removeItem(WL_M(e.id,e.k))}catch(x){}openSlots(mode,back,go)});
    twice($('#svWd'),'진짜로 누르시겠습니까?',()=>{const id=e.id,fin=()=>{wlDel(id);if(over&&wlCount()<WL_MAX){closeModal();go&&go();return}openSlots(mode,back,go);if(S.screen==='title'&&S.titleMenu)refreshTitleCont()};
      /* 세계선을 지울 때만: 그 세계선의 카드 5장을 골라 영구히 남김 (js/38-keep-cards.js) */
      if(typeof keepPick==='function')keepPick(id,fin,()=>openSlots(mode,back,go));else fin()})};
  const its=[...m.querySelectorAll('.svi')];its.forEach((b,i)=>b.onclick=()=>show(i));
  /* 위아래 방향키로 파일을 옮김 */
  m.querySelector('.svl').onkeydown=ev=>{const n=ev.key==='ArrowDown'?1:ev.key==='ArrowUp'?-1:0;if(!n)return;ev.preventDefault();const j=clamp(cur+n,0,E.length-1);show(j);its[j].focus()};
  show(cur);its[cur].focus({preventScroll:true});its[cur].scrollIntoView({block:'nearest'})}
function endTitleSceneSafe(){try{if(S.screen==='title')endTitleScene()}catch(e){}}
function refreshTitleCont(){const b=$('#mCont'),n=wlCount();if(!b)return;if(!n){b.remove();return}b.querySelector('small').textContent=wlSub()}
/* ================= 상점 — 보관함 장비 판매 ================= */
function shopSell(back){const r=S.run;ensureGear(r);const m=$('#modal');m.hidden=false;
  const pct=Math.round(sellPrice(r.bag[0]||GEAR_KEYS[0])/Math.max(1,GEAR[r.bag[0]||GEAR_KEYS[0]].p)*100);
  m.innerHTML=`<div class="panel" style="width:min(1180px,100%);max-height:100%;overflow:auto"><div class="maphead"><div><div class="psub">보관함 ${r.bag.length}개 · 본래 가격의 ${pct}% · 보유 ${money(r.gold)}</div><div class="ptitle">보관함 장비 판매</div></div><button class="btn-ghost" id="mClose">돌아가기</button></div>
    <div class="eqgrid">${r.bag.length?r.bag.map((k,j)=>gearCardHTML(k,`<div class="eqact"><button class="plate-btn" data-sell="${j}">판매 <span class="price">+${money(sellPrice(k))}</span></button></div>`)).join(''):'<div class="hint">보관함에 장비가 없다 — 착용 중인 장비는 장비 화면에서 벗어 보관함에 넣은 뒤 팔 수 있다</div>'}</div></div>`;
  $('#mClose').onclick=()=>{closeModal();back()};
  m.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{const j=+b.dataset.sell,k=r.bag[j];if(!k)return;const p=sellPrice(k);r.bag.splice(j,1);r.gold+=p;toast('판매',`「${GEAR[k].n}」 +${money(p)}`);save();renderTop();shopSell(back)});
}
/* ================= 게임 중 메뉴 — 계속하기 · 설정 · 중단하기 · 저장하고 나가기 ================= */
function inGame(){return(!!S.run&&!['title','over','victory'].includes(S.screen))}
function leaveToTitle(){S.setBack=null;closeModal();
  transition(()=>{S.busy=false;if(S.C){S.C.over=true}S.C=null;showTitle({menu:true})})}
function openGameMenu(){if(!inGame())return;
  if(S.busy||(S.screen==='combat'&&S.C?.over)){toast('메뉴','행동이 끝난 뒤에 열 수 있다');return}
  if(S.run&&S.run.train){const m=$('#modal');m.hidden=false;S.setBack=null;
    m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div><div class="psub">훈련장</div><div class="ptitle">메뉴</div></div></div>
      <div class="choices"><button class="choice" id="gmCont"><b>계속하기</b><span>훈련으로 돌아간다</span></button>
      <button class="choice" id="gmAgain"><b>다시 시작</b><span>같은 덱과 상대로 처음부터</span></button>
      <button class="choice" id="gmPick"><b>카드 고르기</b><span>훈련장으로</span></button>
      ${S.C&&S.C.E&&S.C.E.key==='trbot'?'<button class="choice" id="gmBot"><b>봇 상태</b><span>방어 · 공격 · 행동 포인트 · 회피를 바꾼다</span></button>':''}
      <button class="choice" id="gmFx"><b>연출 보기</b><span>궁극기 · 카드 · 타격 연출 확인</span></button>
      <button class="choice" id="gmSet"><b>설정</b><span>UI 크기 · 음량 · 효과음 · 화면 흔들림</span></button>
      <button class="choice" id="gmQuit"><b>처음으로</b><span>시작 화면으로</span></button></div></div>`;
    const stop=()=>{closeModal();if(S.C)S.C.over=true;hideCombatUI()};
    $('#gmCont').onclick=closeModal;if($('#gmBot'))$('#gmBot').onclick=()=>{closeModal();trBotPanel()};$('#gmFx').onclick=()=>{closeModal();trFxPanel()};$('#gmAgain').onclick=()=>{stop();trStart()};$('#gmPick').onclick=()=>{stop();trLeave(openTrain)};
    $('#gmSet').onclick=()=>{S.setBack=openGameMenu;openSettings()};$('#gmQuit').onclick=()=>{stop();trLeave()};return}
  if(S.run&&S.run.tutB){const m=$('#modal');m.hidden=false;S.setBack=null;if(S.tb){S.tb.paused=true;tbDraw()}
    m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div><div class="psub">튜토리얼</div><div class="ptitle">메뉴</div></div></div>
      <div class="choices"><button class="choice" id="gmCont"><b>계속하기</b><span>튜토리얼로 돌아간다</span></button>
      <button class="choice" id="gmSet"><b>설정</b><span>UI 크기 · 음량 · 효과음 · 화면 흔들림 · 전환 팁 · 튜토리얼</span></button>
      <button class="choice" id="gmQuit"><b>처음으로</b><span>시작 화면으로</span></button></div></div>`;
    $('#gmCont').onclick=()=>{closeModal();if(S.tb){S.tb.paused=false;tbDraw()}};
    $('#gmSet').onclick=()=>{S.setBack=openGameMenu;openSettings()};
    $('#gmQuit').onclick=()=>{S.tb=null;S.tbHands=null;tbDraw();closeModal();S.run=null;S.C=null;S.hero=S.hero0||null;transition(()=>showTitle({menu:true}))};return}
  const m=$('#modal');m.hidden=false;S.setBack=null;
  const fight=S.screen==='combat';
  m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div><div class="psub">세계수 등반</div><div class="ptitle">메뉴</div></div></div>
    <div class="choices">
      <button class="choice" id="gmCont"><b>돌아가기</b><span>게임으로 돌아간다</span></button>
      <button class="choice" id="gmSet"><b>설정</b><span>UI 크기 · 음량 · 효과음 · 화면 흔들림 · 전환 팁 · 튜토리얼</span></button>
      <button class="choice" id="gmSv"><b>저장하기</b><span>지금 시점을 시간별 기록으로 저장</span></button>
      <button class="choice" id="gmSave"><b>저장하고 나가기</b><span>${fight?'지금 전투는 시작한 시점부터 다시 한다':'지금 막에서 이어 할 수 있다'} · 시작 화면으로</span></button>
      <button class="choice" id="gmDev" style="margin-top:22px"><b>개발자 모드</b><span>카드 넣기 · 적 고르기 · 체력 · 돈</span></button>
    </div></div>`;
  $('#gmCont').onclick=closeModal;
  $('#gmSet').onclick=()=>{S.setBack=openGameMenu;openSettings()};
  $('#gmSv').onclick=()=>{save();openSlots('save',openGameMenu)};$('#gmDev').onclick=()=>{S.devBack=openGameMenu;openDevMenu()};
  $('#gmSave').onclick=()=>{if(save()){toast('저장','저장 기록에 저장했다');leaveToTitle()}else toast('저장 실패','저장할 수 없다')};
}
addEventListener('keydown',e=>{if(e.key!=='Escape'||!inGame())return;const m=$('#modal');if(m.hidden&&S.screen==='combat'&&S.C&&cancelToss()){e.preventDefault();return}if(m.hidden){e.preventDefault();openGameMenu()}});

