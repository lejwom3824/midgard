"use strict";
/* ================= 개발자 모드 (설정 → 개발자 모드) =================
   체력/돈 · 전투 중 불씨/적 체력 */
/* 개발자 도구를 쓴 등반은 flags.dev로 표시 (일반 기록과 구분) */
function devRunOk(){const r=S.run;if(!r||!r.deck){toast('개발자 모드','진행 중인 등반이 없다');return null}
  r.flags=r.flags||{};r.flags.dev=1;return r}
function openDevMenu(){
  const m=$('#modal');m.hidden=false;const r=S.run,C=S.C,inC=!!(C&&!C.over);
  const btn=(id,b,s)=>`<button class="choice" id="${id}"><b>${b}</b>${s?`<span>${s}</span>`:''}</button>`;
  m.innerHTML=`<div class="spanel"><div class="shead"><button class="ibtn" id="mClose" aria-label="뒤로">${I_BACK}</button><h2>개발자 모드</h2></div>
    <div class="psub" style="margin:4px 0 8px">${r&&r.deck?`지금: ${r.act}장 · 체력 ${Math.round(r.hp)}/${Math.round(r.maxHp)} · 덱 ${r.deck.length}장`:'진행 중인 등반 없음'}</div>
    <div class="choices" style="display:flex;flex-direction:column;gap:6px;max-height:70vh;overflow:auto">
      ${btn('dvHeal','체력 가득','현재 체력을 최대 체력까지')}
      ${btn('dvGold','돈 +100000','상점 시험용')}
      ${inC?btn('dvEnergy','불씨 99','이번 전투, 지금 턴만'):''}
      ${inC?btn('dvFoe1','적 체력 1','지금 전투의 모든 적'):''}
    </div></div>`;
  $('#mClose').onclick=()=>{const b=S.devBack;S.devBack=null;if(b)b();else closeModal()};
  $('#dvHeal').onclick=()=>{const r=devRunOk();if(!r)return;r.hp=r.maxHp;save();try{renderTop()}catch(e){}toast('개발자 모드','체력 가득');openDevMenu()};
  $('#dvGold').onclick=()=>{const r=devRunOk();if(!r)return;r.gold=(r.gold||0)+100000;save();try{renderTop()}catch(e){}toast('개발자 모드','돈 +100000');openDevMenu()};
  if(inC){$('#dvEnergy').onclick=()=>{S.C.energy=99;try{renderCombat()}catch(e){}toast('개발자 모드','불씨 99')};
    $('#dvFoe1').onclick=()=>{for(const f of liveFoes())f.hp=1;try{renderCombat()}catch(e){}toast('개발자 모드','적 체력 1')}}
}
