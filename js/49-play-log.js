"use strict";
/* ================= 플레이 기록 — 복사해서 붙여 넣는 기록 코드 =================
   한 판 동안 전투마다 덱 · 턴마다 낸 카드 · 걸린 시간 · 적 남은 체력, 보상 · 상점 · 사건 · 자세 선택을 남김
   저장 기록(세계선)과 따로 두어 쓰러져서 되돌아가도 그 전투가 남음 · 최근 3판까지 · 훈련장과 첫 전투 다시 하기는 남기지 않음
   코드: MG1Z.(압축) 또는 MG1.(압축 못 하는 브라우저) + base64url(JSON) */
const PL_KEY='midgard-n1-plog-v1',PL_RUNS=3,PL_MAX=160;
let PL_ALL=(()=>{try{const a=JSON.parse(localStorage.getItem(PL_KEY));return Array.isArray(a)?a:[]}catch(e){return[]}})();
const plSave=()=>{for(;;){try{localStorage.setItem(PL_KEY,JSON.stringify(PL_ALL));return}catch(e){if(PL_ALL.length<2)return;PL_ALL.shift()}}};
const plOn=()=>{const r=S.run;return!!(r&&!r.train&&!r.demo&&r.mode==='human')};
const plDeck=a=>{const o={};for(const c of a||[])o[c.id]=(o[c.id]||0)+1;return o};
const plSnap=r=>({fl:r.floor||0,lv:r.lvl||1,hp:[Math.round(r.hp||0),Math.round(r.maxHp||0)],g:r.gold||0,d:plDeck(r.deck),s:plDeck(r.store),w:r.weapon||'',u:(r.ults||[]).slice(),gear:Object.values(r.gear||{}).flat().filter(k=>typeof k==='string'),sec:Math.round(r.sec||0)});
/* 지금 판의 기록 — 없으면 새로 만듦 (도중에 시작한 기록이면 from에 그 막) */
function plRun(){if(!plOn())return null;const r=S.run;if(!r.rid)r.rid=newRid();
  let L=PL_ALL.find(x=>x.rid===r.rid);
  if(!L){L={v:1,rid:r.rid,t:Date.now(),df:r.diff,tr:(r.traits||[]).slice(),from:r.floor||0,f:[]};PL_ALL.push(L);while(PL_ALL.length>PL_RUNS)PL_ALL.shift()}
  return L}
function plAdd(o){const L=plRun();if(!L)return null;o.fl=S.run.floor||0;L.f.push(o);while(L.f.length>PL_MAX){L.f.shift();L.cut=1}L.now=plSnap(S.run);plSave();return o}
/* 기록하다 난 오류로 게임이 멈추지 않게 */
const plTry=f=>{try{return f()}catch(e){console.warn('플레이 기록',e)}};
let PB=null;/* 지금 전투 {C,e,t,ph,wait,cur} */
/* 시간: 다른 탭에 가 있는 동안은 세지 않음 */
const PLT={hid:0,at:0};document.addEventListener('visibilitychange',()=>{if(document.hidden)PLT.at=performance.now();else if(PLT.at){PLT.hid+=performance.now()-PLT.at;PLT.at=0}});
const plNow=()=>(performance.now()-PLT.hid)/1000,plR=n=>Math.round(n*10)/10;
const plB=()=>PB&&S.C&&PB.C===S.C?PB:null;
function plTurn(b){if(b.T&&b.T.n===b.C.turn)return b.T;const fs=foes().filter(f=>!f.dead&&f.hp>0);
  b.T={n:b.C.turn,h:Math.round(S.run.hp),e:Math.round(fs.reduce((a,f)=>a+f.hp,0)),k:fs.length,c:[],x:[]};b.e.T.push(b.T);return b.T}
function plEnd(res){const b=plB();if(!b||b.e.res)return;const e=b.e,r=S.run;e.res=res;e.hp1=Math.max(0,Math.round(r.hp));e.s=plR(plNow()-b.t);e.fs=plR(b.wait);const L=plRun();if(L)L.now=plSnap(r);plSave()}
{const _sc=startCombat;startCombat=function(){PB=null;const o=_sc.apply(this,arguments);plTry(()=>{if(!plOn()||!S.C)return;const r=S.run,C=S.C;
    const e=plAdd({k:'b',e:foes().map(f=>[f.name,f.lv,Math.round(f.maxHp)]),lv:r.lvl,hp:Math.round(r.hp),mx:Math.round(r.maxHp),d:plDeck(r.deck),w:r.weapon||'',hit:0,miss:0,T:[]});if(e){PB={C,e,t:plNow(),wait:0,in:0,cur:[]};if(C.turn)plTurn(PB)}});return o};
 const _cl=clog;clog=function(t,cls){const b=plB();if(b)plTry(()=>{const s=String(t),foe=/\be\b/.test(cls||'');
    if(s.startsWith('▸ ')&&b.cur.length){const c=b.cur[b.cur.length-1];if(!c.done){c.done=1;plTurn(b).c.push(c.id+(SET.auto?'*':''))}}
    else if(!foe&&/ → 적중/.test(s))b.e.hit++;else if(!foe&&/→ 빗나감/.test(s))b.e.miss++;
    if(C_PHASE.test(s)&&!b.e.p2)b.e.p2=b.C.turn});return _cl.apply(this,arguments)};
 const _pc=playCardRaw;playCardRaw=async function(uid){const b=plB(),c=b&&b.C.hand.find(x=>x.uid===uid),m=c?{id:c.id}:null;if(m)b.cur.push(m);
    try{return await _pc.apply(this,arguments)}finally{if(m)b.cur.splice(b.cur.indexOf(m),1)}};
 const _ex=execAct;execAct=function(name){const b=plB();if(b)plTry(()=>{plTurn(b).x.push(String(name))});return _ex.apply(this,arguments)};
 /* 적이 움직이는 것을 기다린 시간: 턴 종료부터 내 차례까지 + 내 차례 중간에 끼어든 적 행동 */
 const timed=async(f,me,a)=>{const b=plB();if(!b||b.in)return f.apply(me,a);const t=plNow();b.in=1;try{return await f.apply(me,a)}finally{b.in=0;b.wait+=plNow()-t}};
 const _et=endTurn;endTurn=function(){return timed(_et,this,arguments)};
 const _fb=foeBurst;foeBurst=function(){return timed(_fb,this,arguments)};
 const _sp=startPlayerTurn;startPlayerTurn=function(){const b=plB(),o=_sp.apply(this,arguments);if(plB())plTry(()=>{plTurn(plB());if(b)plSave()});return o};
 const _w=winCombatGo;winCombatGo=function(){plTry(()=>plEnd('w'));return _w.apply(this,arguments)};
 const _g=gameOver;gameOver=function(){plTry(()=>plEnd('l'));return _g.apply(this,arguments)};
 const _f=fleeResolve;fleeResolve=function(){const o=_f.apply(this,arguments);if(o)plTry(()=>plEnd('f'));return o};
 /* 창 사건 대련은 궁극기까지 버티면 끝남 */
 const _su=spUltEnd;spUltEnd=function(){const b=plB();plTry(()=>{if(b&&!b.C.over&&b.C.atInfo&&b.C.atInfo.ev1&&b.C.atInfo.ev1.spar1)plEnd('s')});return _su.apply(this,arguments)};
 const _sw=stanceWindow;stanceWindow=async function(step,cls='검'){const o=await _sw.apply(this,arguments);plTry(()=>{const m=msOf(S.run,cls);plAdd({k:'m',c:cls,n:step,id:m.stance})});return o};
 let rwId=null;
 document.addEventListener('click',ev=>plTry(()=>{const r=S.run,q=s=>ev.target.closest&&ev.target.closest(s);if(!plOn())return;const at=r.at||{};let b;
    if((b=q('[data-rw]'))&&at.cards)rwId=at.cards[+b.dataset.rw];
    else if((b=q('button'))&&/^구매/.test(b.textContent.trim())&&at.kind==='shop'){const g=r.gold,it=b.dataset.bc!=null&&r.shop&&r.shop.cards[+b.dataset.bc],box=b.closest('.cardpick')||b.parentElement,n=it?it.id:(box.textContent.replace(/\s+/g,' ').split('구매')[0].trim().slice(0,24)||'물건');setTimeout(()=>plTry(()=>{if(S.run===r&&r.gold<g)plAdd({k:'s',id:n,g:g-r.gold})}),0)}
    else if((b=q('#screen button'))&&(at.kind==='ev1'||at.kind==='event')){const n=(b.querySelector('b')||b).textContent.trim().slice(0,40),v=EV1[at.ev];if(n&&n!=='빨리감기')plAdd({k:'e',t:(v&&v.title)||String(at.ev||'사건'),c:n})}
  }),true);
 const _sr=showReward;showReward=function(){const o=_sr.apply(this,arguments);plTry(()=>{const L=plRun(),at=S.run&&S.run.at;if(!L||!at||!at.cards||!at.cards.length)return;const last=[...L.f].reverse().find(x=>x.k==='r'),same=last&&last.fl===(S.run.floor||0)&&last.o.join()===at.cards.join();
    if(!at.picked){if(!same||last.p)plAdd({k:'r',o:at.cards.slice(),p:''})}else if(same&&!last.p&&rwId){last.p=rwId;L.now=plSnap(S.run);plSave()}rwId=null});return o}}
const C_PHASE=/^페이즈 2/;
/* ---------- 코드 ---------- */
const plB64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const plUn=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function plPipe(u,st,lim){const rd=new Blob([u]).stream().pipeThrough(st).getReader(),out=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(lim&&n>lim){rd.cancel();throw new Error('너무 큰 기록')}out.push(value)}const a=new Uint8Array(n);let p=0;for(const x of out){a.set(x,p);p+=x.length}return a}
async function plEncode(L){const u=new TextEncoder().encode(JSON.stringify(L));if(typeof CompressionStream==='function')try{return'MG1Z.'+plB64(await plPipe(u,new CompressionStream('deflate')))}catch(e){}return'MG1.'+plB64(u)}
async function plDecode(s){const m=/MG1(Z?)\.([A-Za-z0-9_-]+)/.exec(String(s).replace(/\s+/g,''));if(!m)throw new Error('기록 코드가 아니다');let u=plUn(m[2]);if(m[1])u=await plPipe(u,new DecompressionStream('deflate'),4e6);const L=JSON.parse(new TextDecoder().decode(u));if(!L||!Array.isArray(L.f))throw new Error('기록이 비어 있다');return L}
/* 볼 기록: 지금 판 → 가장 최근 기록 → 기록 기능 전에 하던 판이면 저장에서 지금 상태만 */
function plPick(){const r=S.run&&plOn()?S.run:null;let d=r;if(!d){const id=wlIds()[0],x=id&&wlGet(WL_A(id));d=x&&x.data}
  let L=d&&d.rid?PL_ALL.find(x=>x.rid===d.rid):null;if(!L&&!d)L=PL_ALL[PL_ALL.length-1]||null;
  if(!L&&d)L={v:1,rid:d.rid,t:Date.now(),df:d.diff,tr:(d.traits||[]).slice(),from:d.floor||0,f:[]};if(!L)return null;
  L=JSON.parse(JSON.stringify(L));if(d)L.now=plSnap(d);delete L.rid;return L}
/* ---------- 보기 — 붙여 넣은 글은 남이 쓴 것일 수 있어 모두 글자로만 넣음 ---------- */
const plE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plN=id=>{const a=String(id).endsWith('*'),k=a?String(id).slice(0,-1):String(id),c=Object.prototype.hasOwnProperty.call(CARDS,k)?CARDS[k].name:k;return plE(c)+(a?'<i>A</i>':'')};
const plA=x=>Array.isArray(x)?x:[];
const plD=d=>Object.entries(d||{}).map(([k,n])=>`${plN(k)}${n>1?' ×'+plE(n):''}`).join(', ')||'없음';
const plS=s=>{s=Math.round(+s||0);return s>=60?`${Math.floor(s/60)}분 ${s%60}초`:`${s}초`};
const plW=k=>{const g=k&&typeof WEAPON!=='undefined'&&WEAPON[k]||GEAR[k];return plE(g&&(g.n||g.name)||k)};
function plHTML(L){const df=CDIFF[L.df],n=L.now||{},bs=L.f.filter(x=>x.k==='b'),sum=bs.reduce((a,b)=>a+(+b.s||0),0),fw=bs.reduce((a,b)=>a+(+b.fs||0),0);
  const row=x=>{const fl=`<em>${plE(x.fl)}막</em>`;
    if(x.k==='r')return`<div class="pl-r">${fl} 보상 <b>${x.p?plN(x.p):'고르지 않음'}</b> <small>후보: ${plA(x.o).map(plN).join(', ')}</small></div>`;
    if(x.k==='s')return`<div class="pl-r">${fl} 구매 <b>${plN(x.id)}</b> <small>${plE(x.g)}실링</small></div>`;
    if(x.k==='m')return`<div class="pl-r">${fl} ${plE(x.c)} 숙련도 ${plE(x.n)}단계 <b>${plN(x.id)}</b></div>`;
    if(x.k==='e')return`<div class="pl-r">${fl} ${plE(x.t)} <b>${plE(x.c)}</b></div>`;
    if(x.k!=='b')return'';
    const res={w:'승리',l:'패배',f:'도망',s:'대련 끝'}[x.res]||'끝까지 안 함',T=plA(x.T);
    return`<details class="pl-b"><summary>${fl} <b>${plA(x.e).map(f=>`${plE(f[0])} Lv${plE(f[1])}`).join(' + ')}</b><span>${res} · ${T.length}턴${x.s?` · ${plS(x.s)} (적 차례 ${plS(x.fs)})`:''} · 체력 ${plE(x.hp)}${x.hp1!=null?` → ${plE(x.hp1)}`:''}</span></summary>
      <p>Lv ${plE(x.lv)} · ${plW(x.w)} · 적중 ${plE(x.hit)} / 빗나감 ${plE(x.miss)}</p><p>덱: ${plD(x.d)}</p>
      ${T.map(t=>`<p${x.p2&&t.n>x.p2?' class="p2"':''}><b>${plE(t.n)}턴</b> 내 체력 ${plE(t.h)} · 적 ${plE(t.k)}명 ${plE(t.e)}<br>${plA(t.c).map(plN).join(' → ')||'카드를 내지 않음'}${plA(t.x).length?`<br><small>적: ${plA(t.x).map(plE).join(', ')}</small>`:''}</p>`).join('')}</details>`};
  return`<div class="pl-top"><b>${plE(df?df.n:L.df)}</b> · ${plE(n.fl||0)}막 · Lv ${plE(n.lv||1)}${bs.length?` · 전투 ${bs.length}번 ${plS(sum)} (적 차례 ${plS(fw)})`:''}</div>
    <p>특성: ${plA(L.tr).map(k=>plE(PTRAIT[k]?PTRAIT[k].n:k)).join(', ')||'없음'}</p><p>무기: ${plW(n.w)}${plA(n.u).length?` · 궁극기: ${plA(n.u).map(plN).join(', ')}`:''}</p><p>지금 덱: ${plD(n.d)}</p><p>보관함: ${plD(n.s)}</p>
    ${L.from>1||L.cut?`<p class="hint">${L.cut?'오래된 앞부분은 지워졌다':`${plE(L.from)}막부터 기록했다. 그 전의 전투는 남아 있지 않다`}</p>`:''}
    ${L.f.map(row).join('')||'<p class="hint">아직 기록한 전투가 없다. 다음 전투부터 남는다</p>'}`}
async function openPlayLog(back,other){const m=$('#modal'),L=other||plPick(),code=L&&!other?await plEncode(L):'';m.hidden=false;
  m.innerHTML=`<div class="panel plog"><div class="maphead"><div><div class="psub">${other?'붙여 넣은 기록':'덱 · 낸 카드 · 걸린 시간'}</div><div class="ptitle">플레이 기록</div></div><button class="btn-ghost" id="plX">닫기</button></div>
    ${code?`<div class="pl-code"><textarea id="plC" readonly rows="2" aria-label="기록 코드">${code}</textarea><button class="btn-main" id="plCopy">코드 복사</button></div>`:''}
    <div class="pl-view">${L?plHTML(L):'<div class="hint">아직 기록이 없다</div>'}</div>
    <div class="pl-code"><textarea id="plIn" rows="2" placeholder="기록 코드를 붙여 넣는다" aria-label="붙여 넣을 기록 코드"></textarea><button class="btn-ghost" id="plGo">기록 보기</button></div></div>`;
  $('#plX').onclick=()=>{if(other)return openPlayLog(back);closeModal();if(back)back()};
  if(code)$('#plCopy').onclick=async()=>{const t=$('#plC');let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){t.focus();t.select();t.setSelectionRange(0,code.length);try{ok=document.execCommand('copy')}catch(e2){}}toast('플레이 기록',ok?`코드를 복사했다 (${code.length.toLocaleString()}자)`:'복사가 막혀 있다. 선택된 코드를 직접 복사한다')};
  $('#plGo').onclick=async()=>{const v=$('#plIn').value;if(!v.trim())return toast('플레이 기록','붙여 넣은 코드가 없다');let o;try{o=await plDecode(v);plHTML(o)}catch(e){return toast('플레이 기록','읽을 수 없는 코드다. 앞의 MG1부터 끝까지 복사했는지 확인한다')}openPlayLog(back,o)}}
/* ---------- 여는 곳: 설정 · 게임 메뉴 · 쓰러진 화면 · 1장 끝 화면 ---------- */
{const _es=openEnvSettings;openEnvSettings=function(){const o=_es.apply(this,arguments),p=$('#modal .spanel');if(p){const d=document.createElement('div');d.className='sopt listenRow';d.innerHTML='<span>플레이 기록<small>덱과 낸 카드를 코드로 복사하거나 붙여 넣어 봄</small></span><button type="button" id="plOpen">열기</button>';p.append(d);$('#plOpen').onclick=()=>openPlayLog(openEnvSettings)}return o};
 const _gm=openGameMenu;openGameMenu=function(){const o=_gm.apply(this,arguments),s=$('#gmSv');if(s&&!$('#modal').hidden){const b=document.createElement('button');b.className='choice';b.id='gmLog';b.innerHTML='<b>플레이 기록</b><span>덱과 낸 카드를 코드로 복사</span>';s.before(b);b.onclick=()=>openPlayLog(openGameMenu)}return o};
 const _db=deathBtns;deathBtns=function(){return _db().replace(/<\/div>$/,'<button class="btn-ghost" id="goLog">플레이 기록</button></div>')};
 const _dd=deathBind;deathBind=function(){_dd();if($('#goLog'))$('#goLog').onclick=()=>openPlayLog()};
 const _a1=showA1End;showA1End=function(){const o=_a1.apply(this,arguments),t=$('#a1Title');if(t){const b=document.createElement('button');b.className='choice';b.innerHTML='<b>플레이 기록</b><span>이번 판의 덱과 낸 카드를 코드로 복사</span>';t.before(b);b.onclick=()=>openPlayLog()}return o}}
{const st=document.createElement('style');st.textContent=`#modal .plog{width:min(1100px,100%);max-height:100%;display:flex;flex-direction:column;gap:14px;overflow:hidden}.pl-code{display:flex;gap:12px;align-items:stretch}.pl-code textarea{flex:1;min-width:0;resize:none;background:#0b0f14;color:#d9d2c3;border:1px solid #3a424d;border-radius:8px;padding:10px;font:16px/1.4 monospace;word-break:break-all;user-select:text;-webkit-user-select:text}.pl-view{flex:1;min-height:0;overflow:auto;font-size:19px;line-height:1.55;overflow-wrap:anywhere;touch-action:pan-y;user-select:text;-webkit-user-select:text}.pl-view p{margin:6px 0}.pl-top{font-size:21px}.pl-view em{font-style:normal;color:#a9a194;margin-right:6px}.pl-view small{color:#a9a194;font-size:.88em}.pl-view i{font-style:normal;font-size:.7em;color:#e6c58a;margin-left:2px;vertical-align:super}.pl-r{padding:8px 4px;border-top:1px solid #2b323b}.pl-b{border-top:1px solid #2b323b;padding:4px}.pl-b summary{cursor:pointer;padding:10px 0;min-height:44px}.pl-b summary span{display:block;color:#a9a194;font-size:.9em}.pl-b .p2{border-left:3px solid #b5402f;padding-left:10px}.port .pl-view{font-size:27px}.port .pl-top{font-size:30px}.port .pl-code textarea{font-size:22px}.port .pl-code button{font-size:26px;min-height:92px}`;document.head.append(st)}
