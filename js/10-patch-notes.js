"use strict";
/* ================= 패치 내역 (v1부터 통산 번호) ================= */
/* 번호 규칙: V(장).(새 콘텐츠).(보강).(버그 수정). 재의 미드가르드 새 기획서판은 V1.0.0.0부터 */
const PATCH=[
  ['V1.2.8.3','12/13','새 기획서 적용 3차: 합성 카드 갱신도는 최대 5회 · 1회 80 · 완성 보너스 480, 얻은 궁극기는 1회 25 / 합성 카드와 궁극기 테두리를 주황색으로 / 모닥불을 사건으로: 덱에서 뽑힌 3장 중 1장을 내는 카드 판정, 100 미만 성공 · 100 이상 대성공 / 사건 카드 판정 보정: 불씨 0 +50% · 1 그대로 · 2 −25% · 3 −50% · 4 이상 −75%, 위력 없는 카드는 나오지 않음 / 백색불의 기사 도망간다: 회피 판정 (회피 값이 성공 확률) / 적의 파문 선고: 가장 가격이 낮은 카드 1장에 낙인, 중첩 불가 / 상태 표시에 필중 · 거리 유지 · 따뜻한 온기 추가 / 2턴마다 불씨 · 드로우가 늘 때 알림'],
  ['V1.2.7.3','12/13','새 기획서 적용 2차: 노여움 (최대 3, 1당 약화 10, 카드 사용 후 사라짐) — 말뿐인 저주 1 · 뜯어지는 강타 2 / 거리 유지: 끌어당기기 · 발도술은 쓸 때 남은 거리가 줄지 않음 / 성벽 부수기: 상대가 골절이면 위력 +30 · 분쇄: 골절이면 불씨 +1 · 뼈 노리기: 골절이면 골절 +2턴 · 망치 돌리기: 위력 20~30, 거리 30% 초과면 불씨 +1, 이하면 드로우 +1 / 표식 강제 부여: 표식 +1, 이미 있으면 +2 · 발도술: 같은 카드를 소모해 재사용 · 신검합일: 소모 2당 명중률 +1%, 크리티컬 피해량 +25% · 연속절단: 위력 35, 3장 이상 버리면 +20 · 파문 선고: 가장 가격이 낮은 카드에 낙인, 중첩 불가 · 처형 집행: 표식당 +20% / 순수유물주의자: 체력을 60% 깎으면 2페이즈, 디펜더 받는 피해 −5%, 덱 9장 (뼈 노리기 · 끌어당기기 추가) / 지도: 5막 정예 삭제, 휴식 보장 삭제 / 휴식은 모닥불 사건: 앉아서 쉬면 체력 25% 회복과 카드 판정, 100 이상이면 대성공으로 따뜻한 온기 (턴당 체력 2% 회복)'],
  ['V1.1.6.3','12/13','새 기획서 전투 수치 적용 1차: 힘 = Lv^0.25, 위력 = (카드 위력 + (Lv − 1)) × 힘 (레벨당 +1은 카드당 한 번, 방어 위력 포함) / 체력 = 기본 체력 × (1 + 누적 LvHP%) + 10 × (Lv − 1), 적과 주인공 같은 식 / 레벨 차이는 명중과 회피 양쪽에 적용 / 거리 명중 보정 +10 / 필중: 남은 거리가 가장 가까울 때 낸 공격은 나와 적 모두 반드시 적중, 창은 가장 멀 때도 / 카드 값을 카드마다 따로 정한 값으로 바꿈 (불씨당 위력 공식 삭제) / 말뿐인 저주 · 무리한 돌격 불씨 2 / 새 카드: 숨 몰아쉬기 · 강타 · 돌격 · 검 들어 막기, 훈계 삭제, 빈틈 노리기는 기습으로 / 시작 덱: 어설픈 베기 3 · 막기 3 · 숨 고르기 1 · 숨 몰아쉬기 1 / 견적 내기 · 자세잡기는 위력 +20, 단련 +25(중첩 불가), 딱딱한 건빵 13, 어딘가의 무구 방어 위력 100 / 적 기본 체력: 성직자 100 · 단원 125 · 이단심문관 220 · 이행자 250 · 순수유물주의자 325 + 갑주 450 / 적 덱을 새로 짬 (성직자 · 단원 · 이단심문관 · 이행자), 적 카드 강타 · 기습 · 몸 낮추기 · 검 들어 막기 · 약점 확인 · 양손베기 / 적은 패의 가장 오른쪽 카드부터 냄 / 이행자 번진 재: 회피 −25 / 처단: 노르드교 · 이단 표식에 위력 × 10, 방어도가 있으면 −90% / 처형 집행: 표식 Ⅰ 이상이면 사용, 표식당 +20%'],
  ['V1.0.5.3','12/12','적 카드 위력을 같은 이름의 내 카드와 같게 맞춤 (무리한 돌격 · 약점 노리기 · 명령 이행-베기 · 명령 이행-처단 · 명령 이행-빈틈 노리기 · 행동-약점 찢기 · 행동-표식 강제 부여 · 행동-파쇄 · 행동-처형 집행 · 꿰기 · 자루 치기) / 적에게만 있는 몰아세우기 · 번제-밀어넣기도 같은 기준 / 말뿐인 저주는 위력 5~8 그대로 / 단련 설명이 실제와 다르게 +25로 보이던 문제 고침 (실제 +20) / 카드 설명의 데미지를 위력으로, 코스트를 불씨로 표기 / 엮기 체력 회복 84 / 성벽 부수기는 깨뜨린 방어도 60마다 골절'],
  ['V1.0.4.3','12/12','2장 니다벨리르를 지움: 2장 카드 · 적 · 지도 · 상점 · 장비 · 사건과 증기 · 냉매 · 전격 같은 2장 키워드가 빠짐 / 2장에 있던 저장은 1장 끝 화면으로 이어짐 / 개발자 모드의 2장 메뉴 · 게임 외 메뉴의 보관함 · 환경 설정의 시각적 정보 최소화를 뺌'],
  ['V1.0.3.3','12/12','카드 위력을 기준에 맞춤: 공격이나 방어만 하는 카드는 기준 그대로, 효과가 붙은 카드는 기준 × 0.8, 명중 감소 같은 손해가 붙은 카드는 기준 × 1.2, 여러 번 치는 카드는 합이 기준 / 카드 설명의 위력은 지금 힘을 곱한 값으로 표시 / 체력 = 기본 체력 × 힘², 1장 적은 기본 체력을 낮춰 지금 체력은 그대로 / 적에게 특성이 붙지 않음 / 미완성의 집착 · 초읽기 설명의 방어 2배 · 1.5배가 잘못 바뀌어 보이던 문제 고침'],
  ['V1.0.2.2','12/12','명중률: 레벨 차이 2당 1은 명중률에 한 번만 더하거나 뺌, 회피에는 넣지 않음 / 거리 명중 보정 +20 × (1 − 거리), 창은 +20 × 거리 / 같은 레벨에서 멀 때 50% · 가까울 때 70%'],
  ['V1.0.1.2','12/12','둔기 카드 위력 = 카드 위력 기준 × 1.3, 둔기 카드 전부 같은 비율로 맞춤 / 레벨 45 뒤에도 숙련도 카드로 갱신도가 계속 오름'],
  ['V1.0.0.1','12/12','둔기 카드를 멀 때 쓰거나 내 체력 바에 놓으면 공격 위력의 절반만큼 방어도를 얻음 / 레벨 45부터는 숙련도 카드로 갱신도를 얻지 않음, 나머지 카드로만 오름'],
  ['V1.0.0.0','12/12','새 기획서 기준으로 1장까지 새로 만듦 — 지도 · 카드 · 적 · 사건은 이전 게임에서 가져옴 / 1장 적은 모두 제압 / 레벨은 갱신도로 오름: 레벨업에 필요한 갱신도는 레벨 × 20 + 30, 숙련도 카드는 쓸 때마다 갱신도 40 (10번째에 480 더), 그 밖의 카드는 등급별로 1 · 2.5 · 5 · 10 · 25 (카드마다 10번까지) / 힘 = 3^((레벨 − 1) ÷ 34), 카드 위력과 체력에 곱함 / 피해 = (위력 × 곱하는 보정) + (위력 × 더하는 보정), 치명타 ×1.5 / 명중 · 회피 기본 50, 레벨 2 차이마다 1 / 공격 카드 위력 = 40 × (불씨 + 0.5), 방어 카드는 그 절반, 방어도는 다음 턴에 절반 남음 / 불씨 3 · 뽑기 5로 시작, 2턴마다 +1 / 난이도별 기본 체력 · 재능 새로 정함, 난이도는 적을 바꾸지 않음 / 특성 목록 새로 (37개) / 적 레벨 · 체력 · 명중 · 회피 새로 정함, 에인헤랴르 명중 100 · 회피 0 / 번제 구도자 2페이즈 위력 ×1.5 / 카드 설명은 위력으로 표기'],
];
function openPatch(back){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(720px,100%)"><div class="maphead"><div><div class="psub">지금 버전 ${PATCH[0][0]} · V(장).(새 콘텐츠).(보강).(버그 수정) — 모든 자리는 누적 · 버전을 누르면 바뀐 점이 펼쳐짐</div><div class="ptitle">패치 내역</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="patchlist">${PATCH.map(([v,d,t],i)=>`<details${i===0?' open':''}><summary><b>${v}</b><i>${d}</i></summary><span>${t}</span></details>`).join('')}</div></div>`;
  $('#mClose').onclick=back||closeModal;
}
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
