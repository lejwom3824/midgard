"use strict";
/* ================= 남긴 카드 (새 기획서 12월 20일) =================
   세계선을 삭제할 때만 고를 수 있는 보상: 그 세계선의 보관함에서 카드 5장을 골라 영구히 남김
   세계선을 지울 때마다 쌓임 · 새로 시작할 때 그중 5장까지 골라 들고 감 (튜토리얼 제외) — 들고 간 카드는 1막부터 바로 덱에 넣을 수 있음 (소유자 12월 23일) */
const KEEPC_KEY='midgard-n1-keepcards-v1',KEEPC_N=5;
function keepCards(){try{const a=JSON.parse(localStorage.getItem(KEEPC_KEY)||'[]');return Array.isArray(a)?a.filter(id=>CARDS[id]):[]}catch(e){return[]}}
function keepCardsAdd(ids){try{localStorage.setItem(KEEPC_KEY,JSON.stringify(keepCards().concat(ids)))}catch(e){}}
/* 새 등반: 골라 온 카드(S.carry)만 보관함에 넣음 */
{const _nr=newRun;newRun=function(hero){const r=_nr.apply(this,arguments),ids=S.carry||[];S.carry=null;try{if(r&&r.mode==='human'&&!S.tutRun&&!(hero&&hero.tut)){r.carry=1;r.store=r.store||[];for(const id of ids){if(!CARDS[id])continue;if(!CARDS[id].keep)r.store.push({uid:UID++,id,kept:1});if(CARDS[id].rar==='ult'){r.ults=r.ults||[];if(!r.ults.includes(id))r.ults.push(id)}}r.seenUid=UID-1}}catch(e){}return r}}/* kept: 이미 남긴 카드 — 다시 고를 수 없음 */
/* 들고 갈 카드 고르기 — 지난번에 고른 카드를 미리 골라 둠. 궁극기는 같은 카드를 한 장만. go = 오름, 취소하면 재능 화면으로 */
const CARRY_KEY='midgard-n1-carry-v1';
function carryPick(go){const all=keepCards();if(S.tutRun||!all.length){S.carry=null;return go()}
  const pool=all.slice().sort((p,q)=>{const u=x=>CARDS[x].rar==='ult'?0:CARDS[x].rar==='mastery'?1:2;return u(p)-u(q)||(CARDS[p].name>CARDS[q].name?1:-1)}),sel=new Set(),m=$('#modal');m.hidden=false;$('#tut').hidden=true;
  const ultDup=i=>CARDS[pool[i]].rar==='ult'&&[...sel].some(j=>j!==i&&pool[j]===pool[i]);
  try{for(const id of JSON.parse(localStorage.getItem(CARRY_KEY)||'[]')){const i=pool.findIndex((x,j)=>x===id&&!sel.has(j));if(i>=0&&sel.size<KEEPC_N&&!ultDup(i))sel.add(i)}}catch(e){}
  const need=id=>{const w=cardWpns(id);return w.includes('검')?'':`${w.join(' · ')} 필요`};/* 시작 무기는 단검(검 계열) */
  const draw=()=>{m.innerHTML=`<div class="panel" style="width:min(980px,100%);max-height:100%"><div class="maphead"><div><div class="psub">보관함 ${pool.length}장</div><div class="ptitle">들고 갈 카드 ${sel.size} / ${Math.min(KEEPC_N,pool.length)}</div></div><button class="btn-ghost" id="cyBack">취소</button></div>
    <div class="hint">남긴 카드 중 ${KEEPC_N}장까지 들고 간다 · 1막부터 바로 덱에 넣을 수 있다 · 고르지 않은 카드는 보관함에 그대로 남는다</div>
    <div class="keepgrid">${pool.map((id,i)=>`<div class="keepcell${sel.has(i)?' on':''}" data-i="${i}" role="button" tabindex="0" aria-pressed="${sel.has(i)}">${staticCard(id,false,{id})}${need(id)?`<span class="keepneed">${need(id)}</span>`:''}</div>`).join('')}</div>
    <div class="choices" style="flex-direction:row;justify-content:center;flex-wrap:wrap;gap:10px"><button class="btn-main" id="cyGo">${sel.size?`${sel.size}장 들고 오른다`:'빈손으로 오른다'}</button></div></div>`;
    $('#cyBack').onclick=closeModal;
    $('#cyGo').onclick=()=>{S.carry=[...sel].map(i=>pool[i]);try{localStorage.setItem(CARRY_KEY,JSON.stringify(S.carry))}catch(e){}closeModal();go()};
    m.querySelectorAll('.keepcell').forEach(el=>{const hit=e=>{e.stopPropagation();const i=+el.dataset.i;if(sel.has(i))sel.delete(i);else{if(sel.size>=KEEPC_N)return toast('들고 갈 카드',`${KEEPC_N}장까지 고를 수 있다`);if(ultDup(i))return toast('들고 갈 카드','같은 궁극기는 한 장만 들고 갈 수 있다');sel.add(i)}const sc=m.querySelector('.keepgrid').scrollTop;draw();m.querySelector('.keepgrid').scrollTop=sc;m.querySelector(`.keepcell[data-i="${i}"]`).focus({preventScroll:true})};
      el.onclick=hit;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit(e)}}})};
  draw()}
/* 세계선 삭제 → 카드 고르기. fin = 삭제 진행, back = 취소 */
function keepPick(id,fin,back){const x=wlGet(WL_A(id)),d=x&&x.data,pool=d?[...(d.store||[]),...(d.deck||[])].filter(c=>c&&CARDS[c.id]&&!c.kept):[];if(d)for(const u of d.ults||[])if(CARDS[u]&&!pool.some(c=>c.id===u)&&!keepCards().includes(u))pool.push({uid:-1,id:u});/* 궁극기도 고를 수 있음 (소유자 12월 20일) */
  if(!pool.length)return fin();
  pool.sort((p,q)=>(CARDS[p.id].name>CARDS[q.id].name?1:-1));const sel=new Set(),m=$('#modal');m.hidden=false;
  const draw=()=>{m.innerHTML=`<div class="panel" style="width:min(820px,100%);max-height:100%"><div class="maphead"><div><div class="psub">세계선 삭제</div><div class="ptitle">남길 카드 ${sel.size} / ${Math.min(KEEPC_N,pool.length)}</div></div><button class="btn-ghost" id="kpBack">취소</button></div>
    <div class="hint">이 세계선의 보관함과 덱에서 카드를 ${KEEPC_N}장까지 고른다 · 고른 카드는 보관함에 남고, 새로 시작할 때 ${KEEPC_N}장까지 들고 갈 수 있다</div>
    <div class="keepgrid">${pool.map((c,i)=>`<div class="keepcell${sel.has(i)?' on':''}" data-i="${i}" role="button" aria-pressed="${sel.has(i)}">${staticCard(c.id,false,c)}</div>`).join('')}</div>
    <div class="choices" style="flex-direction:row;justify-content:center;flex-wrap:wrap;gap:10px"><button class="btn-main" id="kpGo">${sel.size?`${sel.size}장 남기고 삭제`:'남기지 않고 삭제'}</button></div></div>`;
    $('#kpBack').onclick=()=>{if(back)back();else closeModal()};
    $('#kpGo').onclick=()=>{if(sel.size)keepCardsAdd([...sel].map(i=>pool[i].id));fin();if(sel.size)toast('남긴 카드',`${sel.size}장 — 새로 시작할 때 들고 갈 수 있다`)};
    m.querySelectorAll('.keepcell').forEach(el=>el.onclick=e=>{e.stopPropagation();const i=+el.dataset.i;if(sel.has(i))sel.delete(i);else{if(sel.size>=KEEPC_N)return toast('남길 카드',`${KEEPC_N}장까지 고를 수 있다`);sel.add(i)}const sc=m.querySelector('.keepgrid').scrollTop;draw();m.querySelector('.keepgrid').scrollTop=sc})};
  draw()}
/* 들고 갈 카드를 고르기 전(12월 23일 이전)에 시작한 등반에만 남은 규칙. 새 등반(r.carry)은 막 제한 없음
   남긴 카드를 덱에 넣을 수 있는 때 (소유자 12월 20일): 그 카드를 얻을 수 있는 지점까지 도달하면
   일반 카드(전투 보상 · 상점에 나오는 카드) = 1막 / 처단 = 10막(이단심문관) / 처형 집행 = 11막(노르드교 이행자)
   숙련도 자세 카드 = 이번 등반에서 그 무기 계열 카드를 5회 사용(첫 자세를 고르는 지점)
   keptNeed(c): 아직 못 넣으면 까닭(버튼 글), 넣을 수 있으면 null */
const KEEP_ROW={u_purge:10,u_exec:11};
const KEEP_MS=[[/^ms_/,'검'],[/^sp_(push|first|focus|swirl)$/,'창'],[/^hm_/,'둔기']];
function keptNeed(c){const r=S.run;if(!c||!c.kept||!r||r.carry||r.mode!=='human')return null;const d=CARDS[c.id];if(!d)return null;
  if(d.rar==='mastery'){const m=KEEP_MS.find(x=>x[0].test(c.id));if(m){let u=0;try{u=msOf(r,m[1]).uses||0}catch(e){}return u>=5?null:`${m[1]} 숙련도 ${Math.min(u,5)}/5`}}
  /* 그 막부터: 앞 막을 끝내고 지도에 서 있으면 다음 막에 쓸 수 있게 넣을 수 있음 (막 안에서는 그 막 번호 기준) */
  const need=KEEP_ROW[c.id]||1,row=((r.map&&r.map.row)||0)+(r.at?0:1);return row>=need?null:`${need}막부터`}

/* 시작 화면의 보관함 — 남긴 카드 */
function openKeepVault(){const m=$('#modal');m.hidden=false;const a=keepCards();
  m.innerHTML=`<div class="panel" style="width:min(820px,100%);max-height:100%"><div class="maphead"><div><div class="psub">세계선을 삭제할 때 남긴 카드</div><div class="ptitle">보관함 ${a.length}장</div></div><button class="btn-ghost" id="kvX">닫기</button></div>
    ${a.length?`<div class="keepgrid">${a.map(id=>`<div class="keepcell on" style="cursor:default;translate:none;box-shadow:none">${staticCard(id,false,{id})}</div>`).join('')}</div>`:'<p class="jm-none">아직 남긴 카드가 없다.</p>'}</div>`;
  $('#kvX').onclick=closeModal}
