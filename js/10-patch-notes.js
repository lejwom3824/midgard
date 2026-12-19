"use strict";
/* ================= 패치 내역 (v1부터 통산 번호) ================= */
/* 번호 규칙: V(장).(새 콘텐츠).(보강).(버그 수정). 재의 미드가르드 새 기획서판은 V1.0.0.0부터 */
/* 설정 */
/* 설정 (V2.39.83.23 시안) — 깎은 모서리 판, 목록 줄 · 아이콘 닫기 · 뒤로 */
const I_X='<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3 3 13"/></svg>',I_BACK='<svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg>',I_GO='<svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>';
/* 설정 = 환경 설정만 (소유자 12월 11일: 설정에는 설정과 관련된 항목만). 패치 내역 · 저장 기록 · 개발자 모드는 「게임 외」와 게임 중 메뉴로 옮김 */
function openSettings(){openEnvSettings()}
/* 환경 설정 — UI 크기는 세 칸 중 고르기, 나머지는 켬/끔 스위치 */
function openEnvSettings(){
  const m=$('#modal');m.hidden=false;
  const sw=(id,n,on,sub)=>`<div class="sopt"><span>${n}${sub?`<small>${sub}</small>`:''}</span><button class="sw" role="switch" id="${id}" aria-checked="${on}" aria-label="${n}"></button><i>${on?'켬':'끔'}</i></div>`;
  m.innerHTML=`<div class="spanel"><div class="shead"><h2>설정</h2><button class="ibtn" id="mClose" aria-label="${S.setBack?'메뉴로':'닫기'}">${S.setBack?I_BACK:I_X}</button></div>
    <div class="sopt"><span>UI 크기</span><div class="seg" role="radiogroup" aria-label="UI 크기">${Object.keys(UI_SIZE).map(k=>`<button role="radio" data-ui="${k}" aria-checked="${(SET.ui||'s')===k}">${UI_SIZE[k].n}</button>`).join('')}</div></div>
    <div class="sopt"><span>음량</span><div class="svol"><input type="range" id="sVol" min="0" max="100" step="5" value="${SET.vol==null?100:SET.vol}" aria-label="음량"${SET.sound?'':' disabled'}><b id="sVolN">${SET.vol==null?100:SET.vol}</b></div></div>
    ${sw('sSound','효과음',!!SET.sound)}${sw('sShake','화면 흔들림',!!SET.shake)}${sw('sFlash','번쩍임 연출',!!SET.flash,'눈 조심 · 큰 공격 때 화면이 순간 반전됨 · 치명타 때 적이 번쩍임')}${sw('sDfocus','주사위 연출',SET.dfocus!==false)}${sw('sSit','상황 튜토리얼',SET.sitTut!==false,'처음 겪는 상황마다 짧은 설명')}${sw('sTips','전환 팁',!!SET.tips)}</div>`;
  $('#mClose').onclick=()=>{const b=S.setBack;S.setBack=null;if(b)b();else closeModal()};
  m.querySelectorAll('[data-ui]').forEach(b=>b.onclick=()=>{SET.ui=b.dataset.ui;saveSet();applyUI();openEnvSettings()});
  $('#sDfocus').onclick=()=>{SET.dfocus=SET.dfocus===false;saveSet();openEnvSettings()};
  {const v=$('#sVol');v.oninput=()=>{SET.vol=+v.value;$('#sVolN').textContent=v.value;if(sfxOut.g)sfxOut.g.gain.value=sfxVol()};v.onchange=()=>{saveSet();sfx('test')}}
  $('#sSound').onclick=()=>{SET.sound=!SET.sound;saveSet();if(SET.sound)sfx('test');openEnvSettings()};
  $('#sShake').onclick=()=>{SET.shake=!SET.shake;saveSet();openEnvSettings()};
  $('#sFlash').onclick=()=>{SET.flash=!SET.flash;saveSet();openEnvSettings()};
  $('#sTips').onclick=()=>{SET.tips=!SET.tips;saveSet();openEnvSettings()};
  $('#sSit').onclick=()=>{SET.sitTut=SET.sitTut===false;saveSet();openEnvSettings()};
}
