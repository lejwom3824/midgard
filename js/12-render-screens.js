"use strict";
/* ================= rendering ================= */
/* 화면 크기가 바뀌었을 때 다시 그림 — 열어 둔 창(보관함 · 메뉴 · 설정)은 닫지 않음 */
function rerender(){const open=!$('#modal').hidden;
  if(open&&(S.screen==='title'||S.screen==='climbPrep'))return;
  if(S.screen==='ch0')return typeof CH0!=='undefined'&&CH0.render();
  if(S.screen==='title')return showTitle({menu:S.titleMenu});
  if(S.screen==='climbPrep')return showClimbPrep();
  renderTop();
  if(S.screen==='combat'){const z=[...handEls.values()].find(e=>e.classList.contains('zoom'));positionScene();renderCombat();if(z&&z.isConnected)zoomCard(z,true);return}
  if(S.screen==='map'){if(!open)return showMap();viewFor('map');return discMap(openScreen('<div class="dmap"></div>'),S.run)}
  if(S.screen==='shop')return showShop();
}
const HIC={deck:'<svg class="hic" viewBox="0 0 18 18" aria-hidden="true"><rect x="5" y="1.5" width="11" height="14" rx="2"/><rect x="2" y="3.5" width="11" height="13" rx="2" fill="#12151a"/></svg>',store:'<svg class="hic" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 7h14v9H2zM2 7l2-4.5h10L16 7M7 10.5h4"/></svg>'};
function dockEl(id){let e=$('#'+id);if(!e){e=document.createElement('div');e.id=id;$('#stage').appendChild(e)}return e}
function renderTop(){
  if(!S.run)for(const id of['dockL','dockR']){const e=$('#'+id);if(e)e.hidden=true}
  const tb=$('#topbar');
  const r=S.run;if(!r){tb.hidden=true;return}tb.hidden=false;
  const need=lvNeed(r.lvl),pct=Math.min(100,Math.round((r.exp||0)/need*100));
  tb.innerHTML=`<div class="tb-l"><span class="tb-chip tb-ch"><b>1장 · 미드가르드</b><span class="tb-fl">${r.floor} / ${ROWS}막</span></span></div>
   <div class="tb-r">${S.screen==='combat'?'':`<span class="tb-chip tb-hp${r.hp<=r.maxHp*.3?' low':''}" title="체력" aria-label="체력 ${Math.max(0,r.hp)} / ${r.maxHp}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/></svg><i class="tb-hpbar"><i style="width:${Math.max(0,Math.min(100,Math.round(r.hp/r.maxHp*100)))}%"></i></i><b>${Math.max(0,r.hp)}</b>/${r.maxHp}</span>`}${r.traits&&r.traits.length?`<button class="tb-chip" id="trBtn" style="cursor:pointer;border:0;font:inherit">특성 <b>${r.traits.length}</b></button>`:''}<span class="tb-chip"><b>${money(r.gold)}</b></span>
   <button class="tb-chip" id="lvBtn" style="cursor:pointer;border:0;font:inherit" aria-label="레벨">Lv <b>${r.lvl}</b><i class="xp" title="갱신도 ${Math.floor(r.exp||0)} / ${need}"><i style="width:${pct}%"></i></i></button>
   ${['over','victory'].includes(S.screen)?'':'<button class="plate-btn" id="menuBtn" aria-label="메뉴" title="메뉴">☰</button>'}</div>${S.screen==='combat'&&S.C?`<span class="tb-mid">${S.C.turn||1}턴</span>`:''}`;
  {const fight=S.screen==='combat',dl=dockEl('dockL'),dr=dockEl('dockR'),show=!['over','victory'].includes(S.screen);
    dl.className=dr.className=fight?'dock fight':'dock';dl.hidden=false;
    dl.innerHTML=`<button class="plate-btn big" id="deckBtn">${fight?HIC.deck:''}덱 ${r.deck.length}</button>${S.screen==='map'||fight?`<button class="plate-btn big" id="prepBtn">${fight?HIC.store:''}보관함 ${(r.store||[]).length}</button>`:''}`;
    dr.hidden=!show;dr.innerHTML=`${show?`<button class="plate-btn auto${SET.auto?' on':''}" id="autoBtn" title="자동 전투 — 오른쪽 카드부터 쓸 수 있는 카드를 전부 쓰고 턴을 끝낸다" aria-pressed="${!!SET.auto}">AUTO${SET.auto?' · 켬':''}</button>`:''}`}
  $('#deckBtn').onclick=()=>openList('덱',[...r.deck].sort(deckSort));if($('#menuBtn'))$('#menuBtn').onclick=openGameMenu;if($('#autoBtn'))$('#autoBtn').onclick=autoToggle;if($('#prepBtn'))$('#prepBtn').onclick=openPrep;
  if($('#lvBtn'))$('#lvBtn').onclick=openLvPanel;
  if($('#trBtn'))$('#trBtn').onclick=()=>{const m=$('#modal');m.hidden=false;
    m.innerHTML=`<div class="panel" style="width:min(720px,100%)"><div class="maphead"><div class="ptitle">주인공 특성</div><button class="btn-ghost" id="mClose">닫기</button></div>
      <div class="plist">${r.traits.map(k=>`<div><b>${PTRAIT[k].n}</b>${PTRAIT[k].t}</div>`).join('')}</div></div>`;$('#mClose').onclick=closeModal};
}
/* 정비 시간 — 노드가 끝나고 지도 화면에서 카드 보관함과 덱을 오가며 편성, 덱 최소 5장 */
const PREP_MIN=5;
/* 전투 중에도 정비를 열어 카드를 빼고 넣을 수 있음 — 바꾸면 이번 턴을 소모함 */
function prepSync(c,out){const C=S.C;if(!C||C.over||C.cnDeck)return;if(out){for(const p of[C.draw,C.disc,C.hand,C.exh]){const i=(p||[]).findIndex(x=>x.uid===c.uid);if(i>=0)p.splice(i,1)}}else C.draw.push(c)}/* V2.42.95.31 전투 중 보관함에서 넣은 카드는 버린 카드 더미가 아니라 뽑을 카드 맨 위 — 다음 턴에 바로 패로 */
/* 카드를 옮겨 다시 그려도 스크롤 위치 유지 — 보관함→덱은 덱이 늘어난 만큼 보관함 제목 기준으로 맞춤 */
const prepView=()=>{const a=$('#prepScroll'),d=$('#prepDeck');return a?{top:a.scrollTop,dt:d?d.scrollTop:0}:null};
/* 장비 보관함 — 왼쪽 사람 그림 위 제 몸 자리에 6칸(V3.6.15.5: 머리는 머리에, 손은 손에), 오른쪽 빽빽한 칸. 전투 중에는 확인만, 소유 효과는 발동 중(황금빛) */
const prepTabs=(r,on)=>`<div class="gb-tabs"><button class="gb-tab${on==='card'?' on':''}" data-ptab="card">카드 보관함 ${(r.store||[]).length}</button><button class="gb-tab${on==='gear'?' on':''}" data-ptab="gear">장비 보관함 ${(r.bag||[]).length+(r.equip||[]).length+wornGear(r).length+(r.wbag||[]).length+(r.items||[]).length}</button></div>`;
const GB_FIG='<svg viewBox="0 0 150 430"><circle cx="75" cy="38" r="36"/><rect x="26" y="84" width="98" height="166" rx="26"/><rect x="0" y="92" width="24" height="154" rx="12"/><rect x="126" y="92" width="24" height="154" rx="12"/><rect x="34" y="230" width="38" height="196" rx="14"/><rect x="78" y="230" width="38" height="196" rx="14"/></svg>';
function openGearBag(){const r=ensureGear(S.run),m=$('#modal'),fight=S.screen==='combat'&&S.C&&!S.C.over;m.hidden=false;S.prepTab='gear';S.gearF=S.gearF||'all';
  const sel=S.gearSel,slot=(s,x)=>{const k=r.gear[s][0];return`<button class="gb-slot${k?' on':''}${sel&&sel.s===s?' sel':''}" data-gs="${s}" style="${x}"${k&&!fight?` data-duid="s:${s}" data-dsrc="wear" data-dname="${GEAR[k].n}"`:''}><i>${GSLOT[s].n}</i><em>${k?GEAR[k].n:'비어 있음'}</em></button>`};
  const F=S.gearF,bag=r.bag.map((k,i)=>({k,i})).filter(x=>GEAR[x.k]&&(F==='all'||(F==='wp'?['rh','lh'].includes(GEAR[x.k].s):F==='ar'?!['rh','lh'].includes(GEAR[x.k].s):false))),own=(F==='all'||F==='own')?(r.equip||[]).filter(k=>EQUIP[k]):[];
  const cells=bag.map(x=>`<button class="gb-c${sel&&sel.i===x.i?' sel':''}" data-gi="${x.i}"${fight?'':` data-duid="b:${x.i}" data-dsrc="bag" data-dname="${GEAR[x.k].n}"`}><b>${GSLOT[GEAR[x.k].s].n}</b><span>${GEAR[x.k].n}</span></button>`).join('')+own.map(k=>`<button class="gb-c own${fight?' live':''}${sel&&sel.o===k?' sel':''}" data-go="${k}"><b>${fight?'발동 중':'소유'}</b><span>${EQUIP[k].n}</span></button>`).join('')+(F==='all'||F==='wp'?wbagOf(r).map((k,i)=>WEAPON[k]?`<button class="gb-c gwp${sel&&sel.w===i?' sel':''}" data-gw="${i}"${fight||r.train?'':` data-duid="w:${i}" data-dsrc="bag" data-dname="${WEAPON[k].n}"`}><b>무기 · ${GRADE[WEAPON[k].g]||''}</b><span>${WEAPON[k].n}</span></button>`:'').join(''):'')+(r.keep||[]).filter(k=>KEEP_ITEM[k]).map(k=>`<button class="gb-c keep${sel&&sel.k===k?' sel':''}" data-gk="${k}"><b>귀속</b><span>${KEEP_ITEM[k].n}</span></button>`).join('')+'<div class="gb-c e"></div>'.repeat(Math.max(0,32-bag.length-own.length-wbagOf(r).length-(r.keep||[]).filter(k=>KEEP_ITEM[k]).length));
  let tip='';if(sel&&(sel.w!=null||sel.cw||sel.k)){const k=sel.k?null:sel.cw?r.weapon:wbagOf(r)[sel.w],e=sel.k?KEEP_ITEM[sel.k]:WEAPON[k];const out=sel.w!=null&&!fight?r.deck.filter(c=>{const w0=r.weapon;r.weapon=k;const ok=wpnOk(c.id);r.weapon=w0;return!ok}).map(c=>CARDS[c.id].name):[];
    if(e)tip=`<div class="gb-tip"><h4>${e.n}</h4><p>${e.t}</p>${out.length?`<small>장착하면 덱에서 빠지는 카드 ${out.length}장: ${[...new Set(out)].join(', ')}</small>`:''}${sel.k?'<small>귀속 · 버릴 수 없음</small>':sel.cw?'<small>장착 중인 무기</small>':fight?'<small>전투 중에는 확인만 할 수 있습니다.</small>':r.train?'<small>훈련장에서는 바꿀 수 없습니다.</small>':`<button class="plate-btn" id="gbWear">장착 · 쓰던 무기는 보관함으로</button>`}</div>`}else if(sel){const k=sel.s?r.gear[sel.s][0]:sel.o||r.bag[sel.i],e=sel.o?EQUIP[k]:GEAR[k];if(e)tip=`<div class="gb-tip"><h4>${e.n}</h4><p>${e.t}</p>${sel.o?`<small>소유 효과 · 착용하지 않아도 효과가 남</small>`:fight?'<small>전투 중에는 확인만 할 수 있습니다.</small>':`<button class="plate-btn" id="gbAct">${sel.s?'벗기':'착용'}</button>`}</div>`}
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead">${prepTabs(r,'gear')}<button class="btn-ghost" id="mClose">닫기</button></div>
   <div class="gb-m"><div class="gb-fig" data-dz="wear"><div class="gb-body">${GB_FIG}${slot('head','left:50%;top:9%')}${slot('body','left:50%;top:35%')}${slot('rh','left:3%;top:54.5%')}${slot('lh','left:97%;top:54.5%')}${slot('leg','left:50%;top:72%')}${slot('foot','left:50%;top:94%')}<button class="gb-wslot" id="gbWcur" data-gs2="wpn"><i>무기</i>${WEAPON[r.weapon]?WEAPON[r.weapon].n:'없음'}</button></div></div>
   <div class="gb-r"><div class="gb-fl">${[['all','전체'],['wp','무기'],['ar','방어구']].map(([k,n])=>`<button class="${F===k?'on':''}" data-gf="${k}">${n}</button>`).join('')}</div><div class="gb-g" data-dz="bag">${cells}${(r.keep||[]).includes('nred')?'<button class="gb-c keep" id="gbRed"><b>귀속</b><span>노르드교의 붉은 천</span></button>':''}</div>${tip}
   </div></div></div>`;if($('#gbRed'))$('#gbRed').onclick=e=>{const b=e.currentTarget;b.classList.toggle('open');b.innerHTML=b.classList.contains('open')?'<b>귀속 · 버릴 수 없음</b><span>노르드교의 붉은 천</span><em>동료를 아낀 자의 최후</em>':'<b>귀속</b><span>노르드교의 붉은 천</span>'};
  bindPrepTabs(m);$('#mClose').onclick=()=>{S.gearSel=null;prepClose(fight)};
  m.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{S.gearF=b.dataset.gf;S.gearSel=null;openGearBag()});
  m.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{S.gearSel=r.gear[b.dataset.gs][0]?{s:b.dataset.gs}:null;openGearBag()});
  m.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>{S.gearSel={i:+b.dataset.gi};openGearBag()});
  m.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S.gearSel={o:b.dataset.go};openGearBag()});
  m.querySelectorAll('[data-gw]').forEach(b=>b.onclick=()=>{S.gearSel={w:+b.dataset.gw};openGearBag()});m.querySelectorAll('[data-gk]').forEach(b=>b.onclick=()=>{S.gearSel={k:b.dataset.gk};openGearBag()});if($('#gbWcur'))$('#gbWcur').onclick=()=>{S.gearSel={cw:1};openGearBag()};if($('#gbWear'))$('#gbWear').onclick=()=>{const i=S.gearSel.w;S.gearSel=null;const p=wpnEquip(i);renderTop();if(p)p.then(openGearBag);else openGearBag()};
  if(!fight)bindDrag(m,(from,to,id)=>{const v=id.split(':')[1];
    const GL=()=>false;
    if(from==='bag'&&to==='wear'&&id[0]==='w'){const p=wpnEquip(+v);if(p){S.gearSel=null;save();renderTop();p.then(openGearBag);return}}
    else if(from==='bag'&&to==='wear'){const i=+v,k=r.bag[i];if(!k)return;if(GL(GEAR[k].s))return;r.bag.splice(i,1);const old=wearAt(r,k,GEAR[k].s,0);if(old)r.bag.push(old)}
    else if(from==='wear'&&to==='bag'){if(GL(v))return;const old=takeOff(r,v,0);if(old)r.bag.push(old)}
    else return;S.gearSel=null;save();renderTop();openGearBag()});
  /* 끌기 시작하면 그 장비가 들어갈 칸을 밝힘 (V3.6.15.5) */
  if(!fight)m.querySelectorAll('.gb-g [data-duid]').forEach(b=>b.addEventListener('pointerdown',()=>{const id=b.dataset.duid,k=id[0]==='w'?null:r.bag[+id.split(':')[1]],t=id[0]==='w'?$('#gbWcur'):k&&GEAR[k]&&m.querySelector(`[data-gs="${GEAR[k].s}"]`);if(!t)return;t.classList.add('want');addEventListener('pointerup',()=>t.classList.remove('want'),{once:true});addEventListener('pointercancel',()=>t.classList.remove('want'),{once:true})}));
  if($('#gbAct'))$('#gbAct').onclick=()=>{if(sel.s){const old=takeOff(r,sel.s,0);if(old)r.bag.push(old)}else{const k=r.bag[sel.i],s=GEAR[k].s;r.bag.splice(sel.i,1);const old=wearAt(r,k,s,0);if(old)r.bag.push(old)}S.gearSel=null;save();renderTop();openGearBag()};
}
function bindPrepTabs(m){m.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{S.gearSel=null;S.prepTab=b.dataset.ptab;openPrep()})}
function prepClose(fight){closeModal();renderTop();if(fight){if(S.C.prepEdit){S.C.prepEdit=false;clog('전투 중 정비 — 이번 턴을 소모했다','h');renderCombat();endTurn()}else renderCombat()}}
/* 카드 보관함: 공격 · 방어 · 유틸로 나누고 그 안에서 희귀도로 나눔, 같은 카드는 패처럼 ×N으로 겹침 */
/* 보관함 끌어서 편성 (V37.26) — 마우스는 바로, 손가락은 잠깐 누른 뒤 끌기 */
function bindDrag(root,onDrop){root.querySelectorAll('[data-duid]').forEach(el=>{el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{if(e.button>0)return;const btn=e.target.closest('button');if(btn&&btn!==el&&el.contains(btn))return;
    const touch=e.pointerType!=='mouse',sx=e.clientX,sy=e.clientY,noPan=getComputedStyle(el).touchAction==='none';let g=null,over=null,armed=!touch||noPan,dead=false,ly=sy,scT=0;/* 화면이 밀리지 않는 칸(장비)은 손가락도 누르자마자 끌림 */
    /* 끄는 중 위아래 끝에 가면 저절로 스크롤 — 포인터가 올라간 칸 */
    let lx=0;const auto=()=>{if(!g)return;const scr=[...root.querySelectorAll('.prep-scr,.gb-m,.gb-g')].find(x=>{const q=x.getBoundingClientRect();return x.scrollHeight>x.clientHeight+1&&lx>=q.left&&lx<=q.right});if(!scr)return;const rr=scr.getBoundingClientRect();if(ly>rr.bottom-70)scr.scrollTop+=16;else if(ly<rr.top+70)scr.scrollTop-=16};
    const holdT=touch&&!noPan?setTimeout(()=>{if(!dead){armed=true;el.classList.add('darm')}},220):0;
    const tm=ev=>{if(g&&ev.cancelable)ev.preventDefault()};el.addEventListener('touchmove',tm,{passive:false});
    const mv=ev=>{if(dead)return;const d=Math.hypot(ev.clientX-sx,ev.clientY-sy);
      if(!g){if(!armed){if(d>8){dead=true;clearTimeout(holdT)}return}if(d<10)return;g=document.createElement('div');g.className='dghost';g.textContent=el.dataset.dname||'';document.body.appendChild(g);el.classList.add('dsrc');el.classList.remove('darm');scT=setInterval(auto,30)}
      ly=ev.clientY;lx=ev.clientX;
      if(ev.cancelable)ev.preventDefault();g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';const tg=document.elementFromPoint(ev.clientX,ev.clientY),z=tg&&tg.closest('[data-dz]');if(over&&over!==z)over.classList.remove('dzon');over=z&&root.contains(z)?z:null;if(over)over.classList.add('dzon')};
    const up=()=>{clearTimeout(holdT);clearInterval(scT);el.classList.remove('darm');removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);el.removeEventListener('touchmove',tm);if(!g)return;g.remove();el.classList.remove('dsrc');if(over)over.classList.remove('dzon');
      const sw=e2=>{e2.stopPropagation();e2.preventDefault()};el.addEventListener('click',sw,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',sw,{capture:true}),80);
      if(over&&over.dataset.dz!==el.dataset.dsrc)onDrop(el.dataset.dsrc,over.dataset.dz,el.dataset.duid)};
    addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)})})}
const cardCat=id=>{const t=CARDS[id].type;return t==='atk'?'공격':t==='def'?'방어':'지원'};
const CF_LIST=['전체','공격','방어','지원'];
const cfBar=cur=>`<div class="cfilt" role="group" aria-label="분류">${CF_LIST.map(k=>`<button class="cfb${k===cur?' on':''}" data-cf="${k}" aria-pressed="${k===cur}">${k}</button>`).join('')}</div>`;
const cfPass=(c,f)=>!f||f==='전체'||cardCat(c.id)===f;
/* V2.42.96.31 카드 보관함 — 덱은 오른쪽 칸에 간략하게 */
const dkTxt=id=>String(CARDS[id].text||'').split('\n').join(' · ');
const dkGroups=list=>[...list.reduce((m,c)=>{const q=c.id+'|'+(c.mods||[]).join(',');if(!m.has(q))m.set(q,[]);m.get(q).push(c);return m},new Map()).values()];
const dkRow=(x,lock)=>{const c=x[0],C=CARDS[c.id];return`<div class="dkrow g-${cardGrade(c.id)||'unique'}" data-row="${c.uid}" data-key="${prepKey(c)}" tabindex="0" data-duid="${c.uid}" data-dsrc="deck" data-dname="${C.name}"><span class="dk-c">${C.cost??''}</span><span class="dk-n"><b>${C.name}${(c.mods||[]).length?' +':''}</b><i>${dkTxt(c.id)}</i></span>${x.length>1?`<span class="dk-k">×${x.length}</span>`:''}<button class="plate-btn" data-out="${c.uid}" ${lock?'disabled':''}>빼기</button></div>`};
/* 카드 보관함 (12월 23일) — 한 줄 목록. 한 번 누르면 효과, 두 번 누르면 반대쪽으로 이동.
   전부 덱에 넣은 카드도 목록에 남아 효과를 볼 수 있음 · 지금 무기로 못 쓰는 카드는 맨 아래에 접어 둠 */
const prepKey=c=>c.id+'|'+(c.mods||[]).join(',');
const PREP_SORT={kind:'종류순',grade:'등급순',cost:'불씨순',recent:'최근 얻은 순'};
const PREP_GR=['myth','legend','unique','hero','rare','adv','common'];
const prepWhy=c=>{const k=typeof keptNeed==='function'?keptNeed(c):null;if(k)return k;return wpnOk(c.id)?'':`${cardWpns(c.id).join(' · ')} 필요`};
function prepList(r,F){const M=new Map(),put=(c,side)=>{if(!cfPass(c,F))return;const k=prepKey(c);let g=M.get(k);if(!g)M.set(k,g={k,c,st:[],dk:[]});g[side].push(c)};
  r.store.forEach(c=>put(c,'st'));r.deck.forEach(c=>put(c,'dk'));
  const L=[...M.values()];for(const g of L){g.c=g.st[0]||g.dk[0];g.why=g.st.length?prepWhy(g.c):'';g.uid=Math.max(...g.st.concat(g.dk).map(c=>c.uid));g.nw=r.seenUid!=null&&g.st.some(c=>c.uid>r.seenUid)}
  const G=g=>PREP_GR.indexOf(cardGrade(g.c.id)||'unique'),C=g=>CARDS[g.c.id].cost||0,base=(p,q)=>deckSort(p.c,q.c),S0=S.prepS||'kind';
  return L.sort(S0==='grade'?(p,q)=>G(p)-G(q)||base(p,q):S0==='cost'?(p,q)=>C(p)-C(q)||base(p,q):S0==='recent'?(p,q)=>q.uid-p.uid:base)}
const prepRow=g=>{const c=g.c,D=CARDS[c.id],n=g.st.length,can=n&&!g.why;
  return`<div class="dkrow g-${cardGrade(c.id)||'unique'}${n?'':' gone'}${g.why?' off':''}" data-row="${c.uid}" data-key="${g.k}" tabindex="0"${can?` data-duid="${c.uid}" data-dsrc="store" data-dname="${D.name}"`:''}><span class="dk-c">${D.cost??''}</span><span class="dk-n"><b>${g.nw?'<em class="dk-new">새</em>':''}${D.name}${(c.mods||[]).length?' +':''}</b><i>${g.why||dkTxt(c.id)}</i></span>${n>1?`<span class="dk-k">×${n}</span>`:''}${g.dk.length?`<span class="dk-in">덱 ${g.dk.length}</span>`:''}${can?`<button class="plate-btn" data-in="${c.uid}">덱으로</button>`:''}</div>`};
function storeHTML(L){const ok=L.filter(g=>!g.why),off=L.filter(g=>g.why),kind=(S.prepS||'kind')==='kind';
  const cnt=a=>a.reduce((n,g)=>n+g.st.length,0),grid=a=>`<div class="pl-grid">${a.map(prepRow).join('')}</div>`;
  return(kind?['공격','방어','지원'].map(k=>{const a=ok.filter(g=>cardCat(g.c.id)===k);return a.length?`<div class="prep-c">${k} ${cnt(a)}장</div>${grid(a)}`:''}).join(''):ok.length?grid(ok):'')
    +(off.length?`<button class="pl-off" id="prepOff" aria-expanded="${!!S.prepOff}">${S.prepOff?'▾':'▸'} 지금은 못 쓰는 카드 ${cnt(off)}장</button>${S.prepOff?grid(off):''}`:'')}
/* 고른 카드의 효과 */
function prepInfo(r,key){const el=$('#prepInfo');if(!el)return;const eq=c=>prepKey(c)===key,st=r.store.filter(eq),dk=r.deck.filter(eq),c=st[0]||dk[0];
  if(!c){el.innerHTML='<div class="hint">카드를 누르면 효과가 나온다</div>';return}
  const g=cardGrade(c.id),w=cardWpns(c.id),why=st.length?prepWhy(c):'';
  el.innerHTML=`${staticCard(c.id,false,c)}<div class="pi-t"><b>${CARDS[c.id].name}</b><span>${g?`${GRADE[g]||''} · `:''}${cardCat(c.id)} · ${w.length>=3?'모든 무기':w.join(' · ')}</span><span>보관함 ${st.length}장 · 덱 ${dk.length}장</span>${why?`<span class="pi-w">${why}</span>`:''}${cardMsLine(c.id)}</div>`;bindStatic(el)}
function openPrep(v){if(S.prepTab==='pal')S.prepTab='card';const r=S.run,m=$('#modal'),fight=S.screen==='combat'&&S.C&&!S.C.over;if(fight&&(S.busy||S.C.phase!=='player'||S.C.select))return;r.store=r.store||[];m.hidden=false;
  if(S.prepTab==='gear')return openGearBag();
  const PF=S.prepF||'전체',L=prepList(r,PF),dk=[...r.deck].filter(c=>cfPass(c,PF)).sort(deckSort),N=k=>r.deck.filter(c=>cardCat(c.id)===k).length,avg=r.deck.length?(r.deck.reduce((n,c)=>n+(CARDS[c.id].cost||0),0)/r.deck.length).toFixed(1):'0';
  if(!r.store.concat(r.deck).some(c=>prepKey(c)===S.prepSel))S.prepSel=L.length?L[0].k:null;
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div>${prepTabs(r,'card')}<div class="psub">${fight?'전투 중 정비 · 카드를 바꾸면 이번 턴이 끝난다':'한 번 누르면 효과, 두 번 누르면 이동'} · 덱은 최소 ${PREP_MIN}장</div></div>${cfBar(PF)}<button class="cfb" id="prepSort" aria-label="정렬 바꾸기">${PREP_SORT[S.prepS||'kind']}</button><button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="prep-cols three"><div id="prepScroll" class="prep-scr prep-l" data-dz="store">${storeHTML(L)||'<div class="hint">비어 있음</div>'}</div>
    <div id="prepInfo" class="prep-i"></div>
    <div id="prepDeck" class="prep-scr prep-r" data-dz="deck"><div class="dk-zone"><div class="ap-h">덱 ${r.deck.length}장<span class="dksum">공격 ${N('공격')} · 방어 ${N('방어')} · 지원 ${N('지원')} · 평균 불씨 ${avg}</span></div><div class="dk-list">${dkGroups(dk).map(x=>dkRow(x,r.deck.length<=PREP_MIN)).join('')||'<div class="hint">비어 있음</div>'}</div></div>
    </div></div></div>`;
  bindPrepTabs(m);$('#mClose').onclick=()=>{r.seenUid=Math.max(0,...r.store.concat(r.deck).map(c=>c.uid));prepClose(fight)};
  const again=()=>openPrep(prepView());
  m.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{S.prepF=b.dataset.cf;openPrep()});
  $('#prepSort').onclick=()=>{const k=Object.keys(PREP_SORT);S.prepS=k[(k.indexOf(S.prepS||'kind')+1)%k.length];openPrep()};
  if($('#prepOff'))$('#prepOff').onclick=()=>{S.prepOff=!S.prepOff;again()};
  /* 옮기기 — 버튼 · 두 번 누르기 · 끌기 모두 여기로 */
  const move=(uid,to)=>{const A=to==='deck'?r.store:r.deck,B=to==='deck'?r.deck:r.store,c=A.find(x=>x.uid===uid);if(!c)return false;
    if(to==='deck'){const w=prepWhy(c);if(w){toast('덱',`「${CARDS[c.id].name}」 ${w}`);return false}}else if(r.deck.length<=PREP_MIN){toast('덱',`덱은 최소 ${PREP_MIN}장이어야 한다`);return false}
    A.splice(A.indexOf(c),1);B.push(c);S.prepSel=prepKey(c);if(fight){prepSync(c,to==='store');S.C.prepEdit=true;if(to==='deck')toast('덱',`「${CARDS[c.id].name}」 뽑을 카드 맨 위로 · 다음 턴에 패로`)}
    save();again();return true};
  m.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>move(+b.dataset.out,'store'));
  m.querySelectorAll('[data-in]').forEach(b=>b.onclick=()=>move(+b.dataset.in,'deck'));
  const mark=()=>m.querySelectorAll('[data-row]').forEach(e=>e.classList.toggle('sel',e.dataset.key===S.prepSel));
  m.querySelectorAll('[data-row]').forEach(el=>{const deck=!!el.closest('#prepDeck'),go=()=>{if(!deck&&el.classList.contains('gone')){toast('덱','이미 전부 덱에 있다');return}move(+el.dataset.row,deck?'store':'deck')};
    el.addEventListener('click',e=>{if(e.target.closest('button'))return;const id=(deck?'d':'s')+el.dataset.key,t=Date.now(),two=S.prepTap&&S.prepTap.id===id&&t-S.prepTap.t<400;S.prepTap=two?null:{id,t};if(two)return go();S.prepSel=el.dataset.key;mark();prepInfo(r,S.prepSel)});
    el.addEventListener('keydown',e=>{if(e.target!==el)return;if(e.key==='Enter'){e.preventDefault();go()}else if(e.key===' '){e.preventDefault();S.prepSel=el.dataset.key;mark();prepInfo(r,S.prepSel)}})});
  mark();prepInfo(r,S.prepSel);
  bindDrag(m,(from,to,uid)=>{if(from!==to)move(+uid,to)});
  if(v&&typeof v.top==='number'){const a=$('#prepScroll'),d=$('#prepDeck');if(a)a.scrollTop=v.top;if(d)d.scrollTop=v.dt}}
function showCombatUI(){$('#cui').hidden=false;$('#enemy').hidden=false;$('#enemy').className='';positionScene()}
function hideCombatUI(){try{ultReset()}catch(e){}try{volleyClear()}catch(e){}S.ppx=0;stage.style.removeProperty('--ppx');{const b=document.getElementById('trFxBtn');if(b)b.remove()}{const b=document.getElementById('trBotBtn');if(b)b.remove()}stSheet(null);for(const k of['#dockL','#dockR']){const e=$(k);if(e){e.style.top='';e.style.bottom=''}}if(S.screen!=='title')endTitleScene();{document.querySelectorAll('.knfig').forEach(k=>k.hidden=true)}$('#foebar').hidden=true;{const bx=$('#foefigs');if(bx){bx.hidden=true;bx.innerHTML=''}const o=L[S.orient];if(o.ex0!=null){o.ex=o.ex0;o.ew=o.ew0;o.eh=o.eh0}}try{numSpinStop()}catch(e){}$('#cui').hidden=true;$('#enemy').hidden=true;$('#hand').innerHTML='';handEls.clear();hideSpeech();$('#prompt').hidden=true}
const EFEET0={land:L.land.efeet,port:L.port.efeet};
/* 가로 화면이 16:9보다 높으면 배경 그림이 커지며 바닥도 내려감 — 적도 그 바닥(그림 높이의 62%)을 따라 내려섬 */
function sceneFeet(){const e=EFEET0[S.orient];if(S.orient!=='land'||S.screen!=='combat')return e;const fl=sceneFloor();return fl?Math.max(e,fl.y62):e}
function positionScene(){
  const o=L[S.orient],en=$('#enemy');
  /* 적은 그림의 바닥선에 발을 딛음 */
  const gnd=S.screen==='combat'&&S.bg==='view'?sceneGround():null;
  const ef0=o.efeet;o.efeet=Math.max(S.pux&&S.orient==='port'?425:0,(gnd?S.orient==='land'?(L.low?clamp(gnd,o.H-215,o.H-200):clamp(gnd,560+(o.H-900)*.7,700+(o.H-900)*.7)):clamp(gnd-o.H+1600,560,800):L.low&&S.orient==='land'?o.H-205:sceneFeet())-(S.orient==='port'?(UIZ-1)*180-(L.port.H-1600)+(S.ppx||0)+(S.pux||0)+(L.phone?PUP:0):0));
  if(S.orient==='port'){/* 길쭉한 폰은 적을 조금 키움. 여럿이면 화면 밖으로 나가지 않게 그대로 */const ex=figFoes().length>1?0:Math.min(400,L.port.H-1600);o.eh=o.efeet<540?340:440+ex*.4;o.ew=Math.round(330*o.eh/440)}
  en.style.width=o.ew+'px';en.style.height=o.eh+'px';en.style.left=(o.ex-o.ew/2)+'px';en.style.top=(o.efeet-o.eh)+'px';if(REDUCED&&ef0!==o.efeet&&S.bg==='scene')drawBG(performance.now());/* 움직임 줄이기에서는 배경을 한 번만 그리므로 적 자리가 바뀌면 다시 */
  const sp=$('#speech');
  if(S.orient==='land'){sp.style.left=(o.ex+o.ew/2+10)+'px';sp.style.top=Math.max(230,o.efeet-o.eh+60)+'px';sp.style.right='';sp.style.bottom=''}
  else{sp.style.left='24px';sp.style.top='250px';}
}
const ICON={
  atk:'<svg viewBox="0 0 24 24"><path d="M4 20 15 9M14 4l6 6-3 1-4-4zM3 17l4 4" stroke="#f0b8ae" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  def:'<svg viewBox="0 0 24 24"><path d="M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" fill="#a6bfd1"/></svg>',
  debuff:'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="#b9a7d6" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#b9a7d6"/></svg>',
  curse:'<svg viewBox="0 0 24 24"><path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="#7d6a98"/></svg>',
  mercy:'<svg viewBox="0 0 24 24"><path d="M12 2c3 5 6 7 6 12a6 6 0 0 1-12 0c0-5 3-7 6-12z" fill="#fff"/></svg>',
};
/* V32.20.2.6 은빛 기사 그림 — 보스 옆에 서서 보스 대신 피해를 받음 */
function renderKnight(){[0,1].forEach(i=>{const kf=$('#knightFig'+(i?'2':''));if(kf){kf.hidden=true;kf.className='knfig'}});return;const C=S.C,E=C&&C.E;[0,1].forEach(i=>{const kf=$('#knightFig'+(i?'2':''));if(!kf)return;
  const k=E&&E.boss&&S.screen==='combat'&&!C.over&&E.kns?E.kns[i]:null;if(!k){kf.hidden=true;kf.className='knfig';return}
  const o=L[S.orient],w=o.ew*.62,h=o.eh*.72,land=S.orient==='land',off=o.ew*(land?.78:.62);kf.style.width=w+'px';kf.style.height=h+'px';kf.style.left=(o.ex+(i?off:-off)-w/2)+'px';kf.style.top=(o.efeet+16-h)+'px';
  const art=kf.querySelector('.kn-art');if(!art.dataset.k){art.dataset.k=1;art.innerHTML=ENEMY_SVG.inquisitor||''}
  kf.querySelector('.kn-bar i').style.width=clamp(k.hp/k.max*100,0,100)+'%';kf.querySelector('.kn-bar em').textContent=`${k.hp} / ${k.max}`;kf.querySelector('.kn-st').textContent=k.hp>0&&k.stun>=C.turn?'다음 턴 행동 불가':'';
  if(kf.hidden){kf.hidden=false;kf.className='knfig in'}kf.classList.toggle('dead',k.hp<=0)})}
function knightHitAnim(i){const a=$(`#knightFig${i?'2':''} .kn-art`);if(!a||REDUCED)return;a.classList.remove('hit');void a.offsetWidth;a.classList.add('hit')}
function renderEnemy(){
  const C=S.C,E=C.E;renderKnight();
  const art=$('#eart');
  if(art.dataset.k!==E.key){art.dataset.k=E.key;art.classList.toggle('still',false);art.innerHTML=false?`<div class="bwrap"><img class="bbody" alt="${E.name}" src="${BISHOP_BODY}"><img class="bface" alt="" src="${BISHOP_FACE.neutral}" data-f="neutral"></div>`:ENEMY_IMG[E.key]?imgArt(E.key,E.name):(ENEMY_SVG[ENEMY[E.key].art]||'')}
  bishopFace();
  $('#intent').innerHTML='';
  const chips=foeChipsOf(E);
  const hid=E.key==='connector',pct=hid?100:clamp(E.hp/E.maxHp*100,0,100);
  const ep=$('#eplate');ep.innerHTML=`<div class="ename">${E.name}${E.sub?`<small>${E.sub}</small>`:''}<small>Lv ${hid?'???':E.lv}</small></div>
    <div class="ebar${pct<=25?' low':''}"><i style="width:${pct}%"></i>${costIn(E)}<span>${hid?'???':`${Math.max(0,E.hp)} / ${E.maxHp}`}</span>${E.block?`<b class="blk">${E.block}</b>`:''}</div><div id="echips" class="chips uchips">${chips.join('')}</div>`;
  requestAnimationFrame(()=>{const en=$('#enemy');if(en)en.style.setProperty('--ph',(ep.offsetHeight+14)+'px')});
  renderFoeBar();
}
function renderPlayer(){
  const C=S.C,r=S.run;
  const chips=[];
  if(C.evaB)chips.push(stChip('eva',`+${C.evaB}`,`회피 +${C.evaB}`));
  if(C.pWeak)chips.push(kwChip('frail',C.pWeak,`허약 ${C.pWeak}`));
  if(C.pWkF)chips.push(kwChip('weak',C.pWkF,`약화 ${C.pWkF} · 위력 -${C.pWkF}`));
  if(C.pStr)chips.push(kwChip('str',C.pStr,`위력 +${C.pStr}`));
  if(C.freshN)chips.push(stChip('fresh',C.freshN,`${PTRAIT.fresh.n} ${C.freshN} · 위력 +${C.freshN*2}`));
  if(C.sameN)chips.push(stChip('same',C.sameN,`${PTRAIT.same.n} ${C.sameN} · 위력 +${C.sameN*2}`));
  if(C.noHurtN)chips.push(stChip('noHurt',C.noHurtN,`${PTRAIT.noHurt.n} ${C.noHurtN} · 위력 +${C.noHurtN*2}`));
  if(C.focusT===C.turn&&C.focusP)chips.push(stChip('focus',`+${C.focusP}`,`${PTRAIT.focus.n} · 위력 +${C.focusP}`));
  if(C.stopArm)chips.push(stChip('stopHere','+20',`${PTRAIT.stopHere.n} · 이번 턴 첫 공격 카드 위력 +20`));
  if(C.gapArm)chips.push(stChip('gapSpot','+15',`${PTRAIT.gapSpot.n} · 다음 공격 카드 명중률 +15%p`));
  if(C.learnArm)chips.push(stChip('learned','+50%',`${PTRAIT.learned.n} · 다음 방어 카드 방어도 +50%`));
  if(C.bashPend)chips.push(stChip('bash',`+${C.bashPend}`,`${PTRAIT.bash.n} · 첫 공격 위력 +${C.bashPend}`));
  if(leechOn())chips.push(stChip('leech','',PTRAIT.leech.n,'bad'));
  if(C.parryN)chips.push(stChip('parry',C.parryN,`흘려 베기 · 반격 ${C.parryN}`));
  {const pp=C.purgeShow!=null?C.purgeShow:C.pPurge;/* 처단을 드는 동안은 하나씩 꺼지는 수 (js/59-my-ult.js) */if(r.ults&&r.ults.includes('u_purge')&&pp)chips.push(stChip('purge',`${Math.min(3,pp)}/3`,`처단 ${Math.min(3,pp)}/3`,'brass'))}
  if(C.pBleed>0)chips.push(stChip('bleed',`${C.pBleed}`,`출혈 ${C.pBleed} · 카드를 쓸 때마다 고정 피해, 그 뒤 +1`,'steel'));
  if(r.ults&&r.ults.includes('u_spear'))chips.push(stChip('flow',`${C.pFlow||0}/6`,`흐름 ${C.pFlow||0}/6 · 공격 적중 시 +1 (턴당 최대 2회) · 6이 되면 일창필살이 패에 생김`,'steel'));
  if(C.mk&&C.mk.lv)chips.push(kwMark('me',C.mk.lv,`표식${ROMAN[C.mk.lv]} · 받는 피해 +${C.mk.lv*10}%${C.mk.lock>=C.turn?' · 유지':''}`));
  if(expoOn())chips.push(kwChip('expose','','드러남'));
  if(fracOn())chips.push(kwChip('fracture',C.fracEnd-C.turn+(C.turn>C.fracS?1:0),`골절 · 턴 시작 불씨 -1 (${C.fracEnd-C.turn+(C.turn>C.fracS?1:0)}턴)`));
  if(S.run.flags&&S.run.flags.heresy&&(S.run.act||1)===1)chips.push(stChip('heresy','','이단 표식','bad'));
  if(C.pVuln)chips.push(kwChip('vuln',C.pVuln,`취약 ${C.pVuln}`));
  if(C.pBurn)chips.push(kwChip('burn',C.pBurn,`소각 ${C.pBurn}`));
  if(C.temper)chips.push(stChip('temper',C.temper*20,`단련 +${C.temper*20}`,'steel'));
  if(C.recoil)chips.push(stChip('recoil',C.recoil,`반동 ${C.recoil}`));
  if(C.critNext>0)chips.push(stChip('focus',`+${C.critNext}`,`다음 공격 카드 치명타 확률 +${C.critNext}%p`));
  if(C.hold)chips.push(stChip('hold','','버팀'));
  if(C.ashBonus)chips.push(stChip('ash',`+${C.ashBonus}`,`재의 흔적 · 다음 카드 +${C.ashBonus}`));
  if(C.nextEnergy)chips.push(stChip('nextE',`+${C.nextEnergy}`,`다음 턴 불씨 +${C.nextEnergy}`));if(C.nextDraw)chips.push(stChip('nextD',`+${C.nextDraw}`,`다음 턴 드로우 +${C.nextDraw}`));if(C.lockDisc&&C.lockDisc.length){for(const[u,nm]of[[false,'합성 재료'],[true,'궁극기']]){const L=C.lockDisc.filter(x=>!!x.u===u);if(L.length){const t=Math.min(...L.map(x=>x.t))-C.turn;chips.push(stChip('fuse',t,`${nm} ${t}턴 뒤 복귀`,'steel'))}}}
  if(C.pas){if(C.pas.storm!=null)chips.push(stChip('storm','',`몰아치는 격류${pasOn('storm')?'':' · 다음 턴부터'}`,'#9fdcff',!pasOn('storm')));if(C.pas.legend)chips.push(stChip('legend',legendLv(),`전설 ${legendLv()}단계${pasOn('legend')?` · ${C.pas.legend.dmg}/${Math.min(2000,(legendLv()+1)*1000)}`:' · 다음 턴부터'}`,'brass',!pasOn('legend')));if(C.pas.trance!=null)chips.push(stChip('trance','',`무아지경${pasOn('trance')?'':' · 다음 턴부터'}`,'#cfe0f0',!pasOn('trance')));for(const[k,n,col]of[['zone','권역','#f1e2c4'],['ilgyeok','일격필살','#ffd27a'],['fixate','필살의 집념','#f6efe2'],['sea','해수면','#9fdcff'],['rot','회전률','#e8d6b0'],['chainF','연쇄골절','#d9c3a5'],['inertia','관성의 법칙','#cfd8e2'],['heavy','천근','#b9a48a']])if(C.pas[k]!=null)chips.push(stChip(k,'',`${n}${pasOn(k)?'':' · 다음 턴부터'}`,col,!pasOn(k)));if(C.rot)chips.push(stChip('rot',C.rot,`회전 ${C.rot} · 공격 +${C.rot*10}% · 회피 -${C.rot*5}`,'#e8d6b0'))}
  if(noBlk())chips.push(stChip('noBlk',C.noBlkT-C.turn+1,`방어도 획득 불가 ${C.noBlkT-C.turn+1}턴`,'bad'));
  if(C.discount)chips.push(stChip('discount','','파편 장식 · 다음 카드 -1'));
  if(r.flags&&r.flags.warm)chips.push('<span class="chip good">따뜻한 온기 · 턴당 체력 2%</span>');
  if(C.E&&alive(C.E)&&typeof sureP==='function'&&sureP(C.E))chips.push('<span class="chip good">필중</span>');
  if(C.keepAp>0)chips.push('<span class="chip good">거리 유지</span>');
  if(C.rage)chips.push(`<span class="chip bad" data-full="노여움 ${C.rage} · 위력 −${C.rage*10}">노여움 ${C.rage}</span>`);
  if(C.brand&&C.brand.length)chips.push('<span class="chip bad" data-full="낙인">낙인</span>');
  if(C.blockDebt)chips.push(stChip('blockDebt',`-${C.blockDebt}`,`방어도 감소 -${C.blockDebt}`,'bad'));
  if(C.pViewT>=C.turn)chips.push(`<span class="chip bad" data-full="감상 강요 · ${C.pViewT===C.turn?'이번':'다음'} 턴 행동 불가">감상 강요</span>`);
  const pct=clamp(r.hp/r.maxHp*100,0,100);
  $('#ppanel').innerHTML=`${gapBarHTML()}<div class="pp-name">일반인<small>Lv ${r.lvl}</small></div>
    <div class="pp-hp"><div class="pbar${pct<=25?' low':''}"><i style="width:${pct}%"></i><span>${Math.max(0,r.hp)} / ${r.maxHp}</span></div></div>
    <div class="pp-row">${(C.maxE<=8?`<div class="orb eorbs" title="불씨 ${C.energy} / ${C.maxE}">${Array.from({length:Math.max(C.maxE,C.energy)},(_,k)=>`<i class="${k<C.energy?(k>=C.maxE?'on ex':'on'):''}"></i>`).join('')}<b class="ecnt">불씨 ${C.energy} / ${C.maxE}</b></div>`:`<div class="orb eorbs" title="불씨 ${C.energy} / ${C.maxE}"><i class="${C.energy>0?'on':''}"></i><b class="ecnt">불씨 ${C.energy} / ${C.maxE}</b></div>`)}
      <div class="shield${C.block?'':' zero'}${C.block>=100?' d3':''}"><b>${C.block}</b>방어도</div></div>
    ${chips.length?`<div class="chips">${chips.join('')}</div>`:''}`;
  {const pp=$('#ppanel');pp.onclick=e=>{if(e.target.closest('.chip'))return;openMePanel()}}
  pilesHTML(C,C.phase==='enemy'?'적의 차례':'턴 종료',C.phase!=='player'||C.over||!!C.select,endTurn);
  dockFit();
}
/* 오른쪽 아래: 뽑을 카드 · 버린 카드 · 소멸 · 계산 로그 · 턴 종료 */
/* 자동 전투 (V31.16.5) — 켜 두면 패의 오른쪽 카드부터, 지금 쓸 수 있는 카드를 전부 쓰고 턴을 끝냄 (설정에 남음) */
let AUTO_RUN=null;/* 자동 전투가 도는 전투(C) — 전투 도중 나가서 앞의 것이 멈춰 있어도 새 전투에서는 다시 돎 */
async function autoLoop(){const C0=S.C;if(!C0||AUTO_RUN===C0)return;AUTO_RUN=C0;const skip=new Set();let lt=-1;
  try{while(SET.auto){
    if(S.screen!=='combat')break;const C=S.C;if(C!==C0||!C||C.over||C.dead)break;
    await wait(240);if(S.C!==C||C.over||!SET.auto)break;
    if(C.phase!=='player'||S.busy||(!$('#modal').hidden&&!$('#modal').classList.contains('side'))||!$('#veil').hidden||$('#cutlayer'))continue;
    if(C.turn!==lt){lt=C.turn;skip.clear()}
    if(C.select){const s=C.select;if(s.type==='toss'||s.type==='discard'){const q=tossNeed();if((s.pick||[]).length<q.min||!s.pick.length)s.pick=tossAuto(q.n,q.min,s.src).map(x=>x.uid);finishPick();continue}if(C.hand.length)doSelect(C.hand[0]);else C.select=null;continue}
    const st=handStacks();let did=false;
    for(let i=st.length-1;i>=0;i--){const c=st[i].cards[st[i].cards.length-1];if(skip.has(c.uid))continue;if(canPlay(c))continue;
      {if(C.E&&!alive(C.E)){const f=liveFoes()[0];if(f)C.E=f}await playStack([c.uid])}
      if(C.hand.includes(c))skip.add(c.uid);did=true;break}
    if(!did&&SET.auto&&S.C===C&&C.phase==='player'&&!S.busy&&!C.over&&!C.select)await endTurn()
  }}finally{if(AUTO_RUN===C0)AUTO_RUN=null}}
function autoToggle(){SET.auto=!SET.auto;saveSet();toast('자동 전투',SET.auto?'켬 — 전투에서 오른쪽 카드부터 쓸 수 있는 카드를 전부 쓴다':'끔');renderTop();if(S.screen==='combat')renderCombat();if(SET.auto)autoLoop()}
function pilesHTML(C,label,dis,onEnd){
  const ts=S.screen==='combat'&&C.select&&(C.select.type==='toss'||C.select.type==='discard')?C.select:null;
  /* 버릴 카드를 고르는 동안: 턴 종료 자리가 버리기, 도망치기 자리가 취소 */
  if(ts){const q=tossNeed(),n=(ts.pick||[]).length;label=`버리기 ${n}/${q.n}`;dis=n<q.min;onEnd=finishPick}
  /* 턴 종료 위에 뽑을 카드 · 버린 카드 · 도망치기 · 계산 로그 — 패가 덮지 않는 자리 (소멸 더미 버튼은 없앰) */
  $('#piles').innerHTML=`<div class="pcol"><div class="pilegrp"><button class="pile" id="pDraw">뽑을 카드<b>${C.draw.length}</b></button><button class="pile" id="pDisc">버린 카드<b>${C.disc.length}</b></button></div>
    <div class="pilex">${ts?(ts.src!=null?'<button class="plate-btn" id="tossCancel">취소</button>':''):S.screen==='combat'?`<button class="plate-btn" id="pFlee" ${dis||!canFlee()?'disabled':''} title="${canFlee()?'1턴을 쓰고 주사위로 도망친다':'정예·보스 전투에서는 도망칠 수 없다'}">도망치기</button>`:''}${C.log?'<button class="plate-btn" id="pLog">계산 로그</button>':''}${S.screen==='combat'&&S.run&&((S.run.equip||[]).length||C.tempEq)?`<button class="plate-btn" id="pEq">장비</button>`:''}</div></div>
    <button id="endTurn" ${dis?'disabled':''}>${label}</button>`;
  $('#pDraw').onclick=()=>openList('뽑을 카드 더미',[...C.draw].sort(deckSort),'순서는 섞여 있습니다');
  $('#pDisc').onclick=()=>openList('버린 카드 더미',[...C.disc]);
  if(C.log)$('#pLog').onclick=openLog;
  if($('#pEq'))$('#pEq').onclick=openEquip;
  $('#endTurn').onclick=onEnd;if($('#pFlee'))$('#pFlee').onclick=fleeTry;if($('#tossCancel'))$('#tossCancel').onclick=cancelToss;$('#endTurn').classList.toggle('tossb',!!ts);
  if(SET.auto&&AUTO_RUN!==C)setTimeout(autoLoop,60);
}
function openLog(){
  const C=S.C;if(!C||!C.log)return;const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div><div class="ptitle">계산 로그</div><div class="psub">주사위 · 최종 위력 공식 · 적중률 · 판정 · 방어도 흡수 · 최종 피해</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="logl" id="logl">${C.log.map(([c,t])=>`<div class="${c}">${t}</div>`).join('')}</div></div>`;
  $('#mClose').onclick=closeModal;const l=$('#logl');l.scrollTop=l.scrollHeight;
}
/* 아픈건 싫어서: 어떤 방식이든 체력이 줄면 0 */
function hurtWatch(){const C=S.C,r=S.run;if(!C||!r)return;if(C.hpSeen!=null&&r.hp<C.hpSeen){C.hurtR=true;if(C.noHurtN){C.noHurtN=0;clog(`${PTRAIT.noHurt.n}: 체력이 줄어 0`)}}C.hpSeen=r.hp}
function renderCombat(){if(!S.C||S.screen!=='combat')return;if(typeof ultSettle==='function')ultSettle();hurtWatch();setTimeout(ultReadyMark,0);settleHand();renderEnemy();ultCheck();renderPlayer();renderHand();renderTop();showSelectPrompt();try{gapRender()}catch(e){}}


/* 레벨 창 — 갱신도 · 경험도(킬) · 숙련도만, 서로 나눠서 (상단 Lv를 누르면 열림) · 카드별 숙련도는 카드 뒷면에 */
function glRawOf(id,n){const d=CARDS[id];if(!d||!n)return 0;const fu=typeof FUSE_ALL!=='undefined'&&FUSE_ALL.has(id),cap=fu?2:5;n=Math.min(n,cap);
  return d.rar==='mastery'?(fu?200:80)*n+(n>=cap?480:0):((typeof GL_GRADE!=='undefined'&&GL_GRADE[d.rar])||40)*n}
function openLvPanel(){const r=S.run;if(!r)return;if(S.screen==='combat'&&(S.busy||(S.C&&S.C.select)))return;const m=$('#modal');m.hidden=false;
  const need=lvNeed(r.lvl),exp=Math.floor(r.exp||0),pct=Math.min(100,Math.round(exp/need*100)),U=r.glUse||{};
  const gl=Math.round(Object.keys(U).reduce((s,id)=>s+glRawOf(id,U[id]),0));
  const box=(t,v,sub)=>`<div style="flex:1 1 0;min-width:0;border:1px solid #6a5a4466;border-radius:8px;padding:14px 12px;text-align:center"><div class="psub">${t}</div><div class="ptitle" style="margin:6px 0 4px">${v}</div><div style="color:var(--bone-dim);font-size:13px">${sub}</div></div>`;
  m.innerHTML=`<div class="panel" style="width:min(720px,100%)"><div class="maphead"><div><div class="psub">갱신</div><div class="ptitle">Lv ${r.lvl}</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div style="border:1px solid #6a5a4466;border-radius:8px;padding:14px 12px;margin-bottom:10px"><div class="psub">갱신도</div><div style="display:flex;align-items:center;gap:12px;margin-top:8px"><i style="flex:1;height:8px;border-radius:4px;background:#2a2f37;overflow:hidden;display:block"><i style="display:block;height:100%;width:${pct}%;background:#e4c48e"></i></i><b>${exp} / ${need}</b></div></div>
    <div style="display:flex;gap:10px">${box('경험도',r.kl||1,'킬')}${box('숙련도',gl,'카드 사용')}</div></div>`;
  $('#mClose').onclick=closeModal}
