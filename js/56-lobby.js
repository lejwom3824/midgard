"use strict";
/* ================= 메인 화면 = 지금 있는 거점 =================
   타이틀 → 메인 화면 → 지도. 거점마다 같은 물건을 같은 자리에 둠: 지도 · 보관함 · 훈련장 (배경만 거점마다 다름)
   지금 게임에 있는 거점은 집 하나. 화면 이름은 'title' 그대로 (저장 · 메뉴 판정을 타이틀과 같이 씀) */
const SPOTS={home:{n:'집',sub:'미드가르드 3구역',bg:'lobby',man:{name:'주인공',x:540,y:815,k:.72}}};
/* [이름, x, y, w, h, 이름표 x, y] — 1600×900 그림 위의 누르는 자리 */
const LOBBY_OBJ=[['map','지도',640,550,370,270,825,800],['keep','보관함',1045,630,210,150,1150,800],['train','훈련장',1295,380,200,390,1390,800]];
function lobbyMap(){
  if(!slotCount())return climbStart();
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%)"><div class="maphead"><div class="ptitle">지도</div><button class="btn-ghost" id="lmX">닫기</button></div><div class="choices">
    <button class="choice" id="lmCont"><b>이어하기</b><span>${wlSub()}</span></button>
    <button class="choice" id="lmNew"><b>세계수 등반</b><span>새로 오른다</span></button></div></div>`;
  $('#lmX').onclick=closeModal;$('#lmCont').onclick=()=>openSlots('load');$('#lmNew').onclick=()=>{closeModal();climbStart()}}
function showLobby(){
  S.screen='title';S.titleMenu=true;S.run=null;S.C=null;hideCombatUI();renderTop();closeModal();endTitleScene();
  $('#redout').className='';viewFor('title');
  const P0=SPOTS.home,keep=keepCards().length,sub={map:slotCount()?'이어하기':'',keep:`남긴 카드 ${keep}장`,train:''};
  /* 가장자리 어둠(falloff)은 그림 칸에만 덮여 넓은 화면에서 경계가 보이므로 뺌. 세로는 물건이 있는 곳만 크게 */
  let art=MidgardBoard.still(P0.bg,0,[P0.man]).replace('xMidYMid slice','xMidYMid meet').replace(/<rect[^>]*url\(#falloff\)[^>]*>(<\/rect>)?/,'');
  if(S.orient==='port')art=art.replace('viewBox="0 0 1600 900"','viewBox="250 40 1250 860"');
  const tags=LOBBY_OBJ.map(([k,n,x,y,w,h,tx,ty])=>{const s=sub[k],bw=Math.max(150,s.length*22+40),bh=s?84:60,top=Math.min(ty,896-bh);
    return`<g class="lb-obj" data-k="${k}" tabindex="0" role="button" aria-label="${n}"><rect class="lb-hit" x="${x}" y="${y}" width="${w}" height="${h}"/><rect class="lb-tag" x="${tx-bw/2}" y="${top}" width="${bw}" height="${bh}" rx="8"/><text x="${tx}" y="${top+41}">${n}</text>${s?`<text class="lb-sub" x="${tx}" y="${top+72}">${s}</text>`:''}</g>`}).join('');
  openScreen(`<div class="lobby"><div class="lb-pic">${art}<svg class="lb-ov" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">${tags}</svg></div>
    <div class="lb-name"><b>${P0.n}</b><span>${P0.sub}</span></div>
    <div class="lb-top"><button class="plate-btn" id="lbTuto">튜토리얼</button><button class="plate-btn" id="lbOut">게임 외</button><button class="plate-btn" id="lbSet">설정</button><button class="plate-btn" id="lbTitle">타이틀</button></div>
    <div class="lb-list">${LOBBY_OBJ.map(([k,n])=>`<button class="choice" data-k="${k}"><b>${n}</b>${sub[k]?`<span>${sub[k]}</span>`:''}</button>`).join('')}</div></div>`,{full:true});
  const act={map:lobbyMap,keep:openKeepVault,train:openTrain};
  $('#screen').querySelectorAll('[data-k]').forEach(e=>{e.onclick=()=>act[e.dataset.k]();
    e.onkeydown=v=>{if(e.tagName!=='BUTTON'&&(v.key==='Enter'||v.key===' ')){v.preventDefault();act[e.dataset.k]()}}});
  $('#lbTuto').onclick=openTutMenu;$('#lbOut').onclick=openOutMenu;$('#lbSet').onclick=openSettings;$('#lbTitle').onclick=()=>showTitle();
}
