"use strict";
/* ================= title / end screens ================= */
const SET=(()=>{try{return Object.assign({shake:true,tips:true,sound:true,music:true,musicVol:40},JSON.parse(localStorage.getItem('midgard-n1-settings')||'{}'))}catch(e){return{shake:true,tips:true,sound:true}}})();
/* 음악 음량 기본값 65 → 40: 예전 기본값 그대로 저장돼 있던 것만 한 번 옮김 */
if(SET.musicDef!==40){if(SET.musicVol===65)SET.musicVol=40;SET.musicDef=40}
function saveSet(){try{localStorage.setItem('midgard-n1-settings',JSON.stringify(SET))}catch(e){}}
/* UI 크기 — 작게(기본) · 크게 · 매우 크게. 패널 · 버튼 · 패 카드가 함께 커짐 */
const UI_SIZE={s:{n:'작게',z:1,cl:1,cp:1,m:1},l:{n:'크게',z:1.2,cl:1.15,cp:1.1,m:1.2},x:{n:'매우 크게',z:1.4,cl:1.3,cp:1.2,m:1.3}},UI_NEXT={s:'l',l:'x',x:'s'};
const CFS0={land:L.land.cfs,port:L.port.cfs};let UIZ=1;
/* 휴대폰 가로는 이미 가장 크게 그리므로 UI 크기를 따르지 않음 */
function uiDrop(){const u=(!L.low&&UI_SIZE[SET.ui])||UI_SIZE.s;L.land.dropY=L.low?L.land.H-LOW_PEEK-24:L.land.H-300-23.6*CFS0.land*(u.cl-1)*.92;L.port.dropY=handPortY()-32;
  /* 세로에서 UI를 키우면 카드가 커지는 만큼 내 체력 · 버튼 · 적을 위로 올려 카드에 가리지 않게 */
  S.pux=Math.round(366*(u.z-1)+23.6*CFS0.port*(u.cp-1));stage.style.setProperty('--pux',S.pux+'px');stage.style.setProperty('--puh',Math.round(156*(u.z-1)+23.6*CFS0.port*(u.cp-1))+'px')}
function applyUI(){S.ready=1;const u=(!L.low&&UI_SIZE[SET.ui])||UI_SIZE.s;UIZ=u.z;stage.style.setProperty('--uiz',u.z);stage.style.setProperty('--uic',u.cl);stage.style.setProperty('--uip',u.cp);stage.style.setProperty('--uim',u.m);if(u.z>1)stage.dataset.ui=SET.ui;else delete stage.dataset.ui;
  L.land.cfs=L.low?LOW.cfs:CFS0.land*u.cl;L.port.cfs=CFS0.port*u.cp;
  uiDrop();
  if(S.C&&S.screen==='combat'){positionScene();renderCombat();layoutHand()}}
function handPortY(){/* 전투 중에는 내 체력 패널 위에 간격 막대가 붙어 패를 그만큼 내림 */return L.port.H-127-156*UIZ-23.6*L.port.cfs+(S.screen==='combat'&&S.C&&!S.C.over?36:0)}
function openScreen(html,o={}){const sc=$('#screen');sc.hidden=false;sc.className=o.dim?'dim':'';sc.style.top=o.full?'0':'';sc.innerHTML=html;return sc}

/* 1. 타이틀 */
/* 타이틀은 '게임 시작'만. 메뉴는 메인 화면(js/56-lobby.js) — menu:true 로 부르면 메인 화면. first: 0장을 막 끝낸 첫 타이틀 */
function showTitle(o={}){
  if(o.menu&&!o.first)return showLobby();
  S.screen='title';S.run=null;S.C=null;hideCombatUI();renderTop();closeModal();
  $('#redout').className='';S.titleMenu=false;
  SKY_DAY=!!o.first;viewFor('title');startTitleScene();
  openScreen(`<div class="ttl${o.first?' first':''}" id="ttl" tabindex="0" role="button" aria-label="시작">
    <h1 class="tname">Embalmed End.<small>박제된 마침표</small></h1><div class="ttl-tap" id="ttlTap"><i></i><em></em><b>게임 시작</b><em></em><i></i></div></div>`,{full:true});
  const el=$('#ttl');el.focus({preventScroll:true});
  const go=()=>{if(S.screen!=='title')return;showLobby()};
  el.addEventListener('click',go);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
}
