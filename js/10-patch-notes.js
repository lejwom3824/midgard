"use strict";
/* ================= 패치 내역 (v1부터 통산 번호) ================= */
/* 번호 규칙: V(장).(새 콘텐츠).(보강).(버그 수정). 재의 미드가르드 새 기획서판은 V1.0.0.0부터 */
const PATCH=[
  ['V1.7.51.12','12/20','새 적 노르드교 창비무파 (창 사건 대련) · 제한된 위력은 빨간색 / 흐름: 공격 적중 시 +1, 턴당 최대 2회 · 6이 되면 일창필살이 패에 생김 / 대련에서 일창필살을 맞고 살아남으면 비급서 · 창 · 일창필살 / 남긴 카드: 세계선을 삭제할 때 보관함에서 5장을 골라 남김 · 그 카드를 얻을 수 있는 막부터 덱에 넣을 수 있음 / 난이도 배율: 보통 = 1배, 매우 어려움 = 받는 피해 2배 / 카드 모양 · 확대 크기 통일 / 적이 카드를 낼 때 앞면이 잠깐 보임'],
  ['V1.5.48.12','12/19','방어도는 수치만큼만 막음 / 게임 외에서 훈련장 · 보관함 뺌 / 1장 대사 교체 (오프닝 · 첫 성직자 · 이행자 · 보스 직전), 지도 독백 삭제 / 창 사건: 새 선택지 · 보상 · 대사 / 사건 화면: 글이 저절로 나옴 · 화자 이름 · 선택지는 한 화면에 3개까지 (대화 먼저, 진행은 그다음) / 스토리 컷신 그림은 임시 도형'],
  ['V1.5.39.12','12/14','새 특성 섭취, 포식, 재생 / 적은 궁극기를 먼저 냄 · 처형 집행 150~250, 표식 3 이상 / 궁극기를 쓸 턴에 눈 반짝임만 / 연속절단 150, 3장 이상 버리면 +100 / 가중치는 정다각형 / 적 상태창 새로 만듦 (요약 · 패 · 패시브, 키워드 설명) / 드러남: 받는 피해 +25% / 고유 베기 모션 · 방어 카드 앞면 값 · 옛 파일이 남던 문제 · 자막 밀림 수정'],
  ['V1.4.27.8','12/13','체력 5배, 레벨당 체력 1.5% / 재능 10~20, 남는 재능 1당 최대 체력 +50 / 매우 어려움은 운명 개척만 / 노르드교 단원 Lv 5~10 / 필중 삭제 / 합성은 무기 카드 25회에 열림 / 지도의 모닥불 칸 삭제 / 레벨 창: 갱신도 · 경험도 · 숙련도 / 적이 도망치면 카드 보상 없음 / 특성 잡았죠?: 처치 · 제압 시 갱신도'],
  ['V1.4.15.5','12/13','기초 튜토리얼 둘째 전투(지금 규칙) · 셋째 전투(보관함) / 안내 일부를 화면 전환 팁으로 / 1~4막은 노른교 성직자, 5막부터 노르드교 단원 / 자세는 5회마다 고름 · 갱신도는 카드마다 최대 5회 · 합성 카드는 2회에 완성 / 창무의 비급서: 얻는 즉시 창 숙련도 15회분 / 모닥불 대성공 대화와 따뜻한 온기 / 튜토리얼을 끝낼 수 없던 문제 수정'],
  ['V1.3.8.3','12/13','새 기획서 전투 수치: 힘 = Lv^0.25, 위력 = (카드 위력 + (Lv − 1)) × 힘, 체력 식은 나와 적이 같음 / 레벨 차이는 명중과 회피 양쪽에 · 거리 명중 보정 +10 / 카드 값은 카드마다 따로 / 노여움 · 거리 유지 / 새 카드 숨 몰아쉬기 · 강타 · 돌격 · 검 들어 막기 · 약점 확인 · 양손베기, 훈계 삭제 / 궁극기 말고는 전부 상점과 보상에 / 순수유물주의자: 체력 60%를 깎으면 2페이즈 / 휴식 = 모닥불 사건, 카드 판정'],
  ['V1.0.5.3','12/12','새 기획서 기준으로 1장까지 새로 만듦 (지도 · 카드 · 적 · 사건은 이전 게임에서) / 2장 니다벨리르 지움 / 레벨은 갱신도로 오름 / 적 카드 위력은 같은 이름의 내 카드와 같음 / 카드 글: 데미지 → 위력, 코스트 → 불씨 / 둔기 카드를 멀 때 쓰거나 내 체력 바에 놓으면 방어도'],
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
