"use strict";
/* ================= 세로 화면 배치 (12/24) =================
   글자는 휴대폰에서 12px 이상, 누르는 곳은 44px 이상. 크기는 css/20-port-fight.css, 여기는 자리를 옮기는 것만
   전투: 턴 종료 · 뽑을 카드 · 버린 카드 · AUTO만 아래에 두고 나머지는 ☰ 메뉴로
   보스전: 보스 이름과 체력은 위쪽 긴 막대, 에인헤랴르는 체력 막대와 지금 체력만 */
/* 휴대폰 세로만 — 태블릿 세로와 가로는 원래 배치 */
const portPhone=()=>S.orient==='port'&&!!L.phone,portFight=()=>portPhone()&&S.screen==='combat';
{const c0=CFS0.port;Object.defineProperty(CFS0,'port',{get:()=>L.phone?18.5:c0})}
{const _hp=handPortY;handPortY=function(){return portFight()?L.port.H-192*UIZ-23.6*L.port.cfs:_hp()}}
/* 내 상태 칸은 패 바로 위에 붙임 — 길어지면 위로 자라고 카드에 가리지 않음 */
const ppFix=()=>{if(portFight())stage.style.setProperty('--ppb',(L.port.H-handPortY()+30-23.6*L.port.cfs*(1-Math.min(1,311/(16.8*L.port.cfs))))/(S.C&&S.C.foes&&S.C.foes.some(f=>f.boss)?Math.min(UIZ,1.05):UIZ)+'px')};
{const _ps=positionScene;positionScene=function(){_ps();ppFix()}}
/* AUTO는 아래 줄로 내려 고정, 체력창 밑으로 따라다니지 않음 */
{const _df=dockFit;dockFit=function(){_df();ppFix();requestAnimationFrame(()=>{if(portFight())for(const k of['#dockL','#dockR']){const e=$(k);if(e){e.style.top='';e.style.bottom=''}}})}}

/* 적이 서는 높이: 발밑 이름표가 내 상태 칸 바로 위에 오게 — UI를 키우거나 화면이 짧아도 위쪽 줄에 가리지 않음 */
{const _ps=positionScene;positionScene=function(){_ps();const C=S.C;if(!portFight()||!C||C.over||!C.foes)return;const o=L.port,h=clamp((o.H-1600)/348,0,1),boss=C.foes.some(f=>f.boss),kn=C.foes.some(f=>f.knight),z=boss?Math.min(UIZ,1.05):UIZ;
  const top=o.H-(parseFloat(stage.style.getPropertyValue('--ppb'))||0)*z-(UIZ>1.3?260:130*z);/* 상태 칸 위쪽 끝 (UI 매우 크게는 석 줄) */
  o.efeet=Math.round(top-(kn?165+40*h:boss?185:(120+55*h)*UIZ));$('#enemy').style.top=(o.efeet-o.eh)+'px'}}
/* 손패: 카드 종류가 늘면 조금 줄여 덜 겹치게, 겹친 카드의 글은 보이는 폭 안에서 줄을 바꿈 */
{const _hp=handPos;handPos=function(i,n){if(!portPhone())return _hp(i,n);
  const full=16.8*L.port.cfs,cw=Math.min(full,n>=6?240:n===5?258:n===4?272:311),hs=cw/full,off=i-(n-1)/2,sp=n>1?Math.min(cw*.96,(872-cw)/(n-1)):0,rr=Math.min(n>3?2.5:4,30/Math.max(1,n));
  handPos.hs=hs;handPos.vis=i<n-1&&sp<cw*.94?sp/cw:1;return{x:L.port.W/2-cw/2+off*sp,y:handPortY()+23.6*L.port.cfs*(1-hs)+Math.min(30,off*off*3),r:off*rr}}}
{const _lh=layoutHand;layoutHand=function(){_lh.apply(this,arguments);if(!portPhone()||!S.C)return;const st=handStacks();
  st.forEach(({key},i)=>{const el=handEls.get(key);if(!el)return;handPos(i,st.length);el.style.setProperty('--vis',handPos.vis)});stage.style.setProperty('--hs',handPos.hs||1);const hd=$('#hand');hd.classList.toggle('h4',st.length===4);hd.classList.toggle('h5',st.length>4);hd.classList.toggle('h6',st.length>5)}}

/* ---------- 보스 막대 ---------- */
function bossBar(){const C=S.C,ep=$('#eplate'),en=$('#enemy');if(!ep||!en)return;
  const B=portFight()&&C&&!C.over?figFoes().find(f=>f.boss&&alive(f)):null,on=!!B,self=on&&C.E===B;let bb=$('#bossbar');
  if(on&&!bb){bb=document.createElement('div');bb.id='bossbar';$('#cui').appendChild(bb);bb.onclick=()=>{const b=S.C&&S.C.foes.find(f=>f.boss);if(b)openFoePanel(b)}}
  stage.classList.toggle('bossf',on);
  if(self){if(ep.parentNode!==bb)bb.appendChild(ep);ep.style.transform=''}else if(ep.parentNode!==en)en.appendChild(ep);
  if(bb)bb.querySelectorAll('.bbx').forEach(x=>x.remove());if(!on)return;
  /* 에인헤랴르가 대상이면 #eplate는 그 에인헤랴르의 것 — 보스 것은 따로 그림 */
  if(!self){const x=document.createElement('div');x.className='bbx';x.innerHTML=`<div class="ename">${B.name}<small>Lv ${B.lv}</small></div><div class="ebar"><i style="width:${clamp(B.hp/B.maxHp*100,0,100)}%"></i>${costIn(B)}<span>${Math.max(0,B.hp)} / ${B.maxHp}</span></div><div class="chips bbc">${foeChipsOf(B).join('')}</div>`;bb.appendChild(x);
    const sp=ep.querySelector('.ebar span');if(sp)sp.textContent=sp.textContent.split('/')[0].trim()}
  /* 알림은 내 상태 칸 바로 위 — 얼굴을 가리지 않게 */
  const pp=$('#ppanel');if(pp)stage.style.setProperty('--tob',(L.port.H-handPortY()+42-23.6*L.port.cfs*(1-Math.min(1,311/(16.8*L.port.cfs)))+pp.offsetHeight*Math.min(UIZ,1.05))+'px');
  const bar=bb.querySelector('.ebar'),v=B.phase===1?BP2:B.phase===2?BWIN:0;
  if(bar&&v&&!bar.querySelector('u.bmk')){const u=document.createElement('u');u.className='bmk';u.style.left=v*100+'%';bar.appendChild(u)}
  document.querySelectorAll('#foefigs .ufoe:not(.dead) .fhp em').forEach(e=>{e.textContent=e.textContent.split('/')[0].trim()})}
/* 막대에 카드를 놓으면 가로 위치와 상관없이 보스, 불씨 표시도 막대에 */
{const _fb=foeBarAt;foeBarAt=function(x,y){const e=stage.classList.contains('bossf')&&$('#bossbar .ebar'),B=e&&S.C&&S.C.foes.find(f=>f.boss&&alive(f));if(B){const r=e.getBoundingClientRect(),m=30*(S.scale||1);if(y>=r.top-m*2&&y<=r.bottom+m&&x>=r.left&&x<=r.right)return{f:B,el:e,body:e}}return _fb.apply(this,arguments)};
 const _cb=costBarOf;costBarOf=function(f){return f&&f.boss&&stage.classList.contains('bossf')?$('#bossbar .ebar'):_cb.apply(this,arguments)}}
{const _rf=renderFoeFigs;renderFoeFigs=function(){const o=_rf.apply(this,arguments);try{bossBar()}catch(e){console.error(e)}return o};
 const _hc=hideCombatUI;hideCombatUI=function(){const o=_hc.apply(this,arguments);stage.classList.remove('bossf');const ep=$('#eplate'),en=$('#enemy');if(ep&&en&&ep.parentNode!==en)en.appendChild(ep);return o}}

/* ---------- 전투 위쪽 버튼: 도망치기 · 덱 · 보관함은 ☰ 메뉴 밖에 따로 ---------- */
function fightBtns(){const old=$('#fbtns');if(!portFight()||!S.C||S.C.over||!S.run){if(old)old.remove();return}
  const m=$('#topbar #menuBtn');if(!m)return;let d=old;if(!d){d=document.createElement('div');d.id='fbtns'}if(d.nextSibling!==m)m.before(d);
  const C=S.C,r=S.run,mine=C.phase==='player'&&!C.select,h=`<button class="plate-btn" id="cbFlee"${mine&&canFlee()?'':' disabled'}>도망<br>치기</button><button class="plate-btn" id="cbDeck">덱<b>${r.deck.length}</b></button><button class="plate-btn" id="cbPrep"${mine?'':' disabled'}>보관함<b>${(r.store||[]).length}</b></button>`;
  if(d._h===h)return;d._h=h;d.innerHTML=h;$('#cbFlee').onclick=fleeTry;$('#cbDeck').onclick=()=>$('#deckBtn').click();$('#cbPrep').onclick=()=>openPrep()}
{const _rt=renderTop;renderTop=function(){const o=_rt.apply(this,arguments);fightBtns();return o};
 const _rc=renderCombat;renderCombat=function(){const o=_rc.apply(this,arguments);fightBtns();return o};
 const _hc=hideCombatUI;hideCombatUI=function(){const o=_hc.apply(this,arguments);const b=$('#fbtns');if(b)b.remove();return o}}
/* ☰ 메뉴에는 가끔 보는 것만: 계산 로그 · 특성 · 장비 */
{const _gm=openGameMenu;openGameMenu=function(){const o=_gm.apply(this,arguments),box=$('#modal .choices');if(!portFight()||$('#modal').hidden||!box||!$('#gmCont'))return o;
  const C=S.C,r=S.run,d=document.createElement('div');d.className='gmf';
  const B=(id,n,sub)=>`<button class="choice" id="${id}"><b>${n}</b><span>${sub}</span></button>`;
  d.innerHTML=(C.log?B('gmCalc','계산 로그','주사위와 피해 계산'):'')+($('#trBtn')?B('gmTr',`특성 ${r.traits.length}`,'지금 특성을 본다'):'')+((r.equip||[]).length||C.tempEq?B('gmEq','장비','가진 장비를 본다'):'');
  if(!d.children.length)return o;box.before(d);const go=(id,f)=>{const b=$('#'+id);if(b)b.onclick=()=>{closeModal();f()}};
  go('gmCalc',openLog);go('gmTr',()=>$('#trBtn').click());go('gmEq',openEquip);return o}}
/* 보관함 안내는 버튼이 보일 때만 */
ONCE.store[1]=()=>['#prepBtn','#cbPrep'].map(k=>$(k)).find(b=>b&&b.offsetWidth)||null;
applyUI();
