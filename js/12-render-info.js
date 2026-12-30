"use strict";
/* ================= modal lists & enemy info ================= */
function openList(title,cards,note,f='전체'){
  const m=$('#modal');m.hidden=false;const L2=cards.filter(c=>cfPass(c,f));
  m.innerHTML=`<div class="panel" style="width:min(1300px,100%);height:100%"><div class="maphead"><div><div class="ptitle">${title}</div><div class="psub">${cards.length}장${note?` · ${note}`:''} · 카드를 누르면 뒤집힌다</div></div>${cfBar(f)}<button class="btn-ghost" id="mClose">닫기</button></div>
    <div class="cardgrid">${L2.length?L2.map(c=>staticCard(c.id,false,c)).join(''):'<div class="hint">비어 있습니다</div>'}</div></div>`;
  bindStatic(m);$('#mClose').onclick=closeModal;$('#mClose').focus();
  m.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>openList(title,cards,note,b.dataset.cf));
}
function closeModal(){if(typeof combatSound!=='undefined')combatSound.stop();const m=$('#modal'),fz=$('#fczoom');if(fz){fz.hidden=true;fz.innerHTML=''}m.hidden=true;m.innerHTML='';m.classList.remove('scn','scn-sky','scn-dark','scn-lite','side','fleft');document.querySelectorAll('.aside').forEach(x=>x.classList.remove('aside'));S.modalLock=false}

/* 적 상태창 (V2.31.55.14) — 적을 누르면 림버스처럼 적이 옆으로 비켜서고 상태창이 열림 */
/* V2.39.86.27 적 행동 포인트·코스트를 크게 — 행동 포인트는 남은 수를 큰 숫자와 둥근 게이지로, 코스트는 큰 불씨 구슬과 숫자로 */
function foeOrbs(f){if(f.noAct)return'';const ap=Math.max(0,f.ap||0),c=Math.max(0,f.c||0),cm=f.cMax||0,w=ap===1&&S.C&&S.C.phase==='player';
  /* 행동 포인트는 바닥 블록과 간격 막대로 보임 — 여기는 코스트만 */
  return`<div class="forbs2${w?' warn':''}"><div class="or c"><span class="pips">${[...Array(Math.max(cm,c))].map((_,i)=>`<i class="${i<c?'on':''}"></i>`).join('')}</span><span class="lb">불씨<small>${c} / ${cm}</small></span></div>${w?'<em class="apwarn">곧 행동</em>':''}</div>`}
const FK_COL={atk:'#a8473b',def:'#3c6a96',sup:'#4c8442'};
/* 적 상태창 (V2.39.84.23) — [카드] [패시브] 탭, 패의 카드를 누르면 가운데에 크게 */
/* 적 카드 크게 보기 — 내 카드와 같은 틀, 앞면 = 짧은 효과와 기본 위력 범위, 뒷면 = 기믹과 조건, 궁극기는 금빛 테두리 */
function foeCardZoom(n,E){E=E||S.C&&S.C.E;const a=ACT[n];if(!a)return;const t=actType(n),ty=t==='sup'?'skill':t,ult=!!a.ult,o=L[S.orient],g=a.gim&&GIM[a.gim];
  const pw=(a.d||[]).map(x=>`<div>${DIE_NAME[x.t]} 위력 <span class="rng${a.lim?' lim':''}">${eShown(n,E,x)}</span></div>`).join('');
  const sh=[];if(g)sh.push(g.n);if(a.vuln)sh.push(`적중 시 취약 ${a.vuln}`);if(a.strip)sh.push('방어도 제거');if(a.mercy)sh.push('남은 체력만큼');
  const det=[];if(g)det.push(`<b>${g.n}</b><br>${g.t}`);if(a.vuln)det.push(`적중 시 취약 ${a.vuln}`);if(a.strip)det.push('방어도와 지속 효과 제거');if(a.tag)det.push(a.tag);if(a.desc&&a.desc!=='궁극기')det.push(a.desc);if(a.mercy)det.push('남은 체력만큼 공격');
  const tl=(ult?'궁극기 · ':'')+edgeLabel(edgeOf(a.d,t),ty),fs=(typeof ZOOM_FS!=='undefined'?ZOOM_FS[S.orient]:0)||(S.orient==='land'?26:28);/* 내 카드 확대와 같은 크기 */
  let z=$('#fczoom');if(!z){z=document.createElement('div');z.id='fczoom';stage.appendChild(z)}
  z.innerHTML=`<div class="scard fcz${ult?' fult':''}" style="font-size:${fs}px;--fk:${FK_COL[t]}"><div class="lift"><div class="inner">
    <div class="face front r-${ult?'ult':'none'} t-${ty} k-${edgeOf(a.d,t)}"><div class="cost"><b>${actCost(n)}</b></div><div class="cname"><span>${n}</span></div><div class="art">${actArt(n)}</div><div class="ctext hasv"><div>${sh.length?`<div class="cfx">${sh.join(' · ')}</div>`:''}<div class="cvals">${pw||'—'}</div></div></div><div class="ctype">${tl}</div></div>
    <div class="face back r-${ult?'ult':'none'} t-${ty} k-${edgeOf(a.d,t)}"><div class="bname">${n}</div><div class="btext"><div>${det.length?det.join('<br><br>'):'추가 효과 없음'}</div></div>${typeof FOE_FLAV!=='undefined'&&FOE_FLAV[n]?flavLine(FOE_FLAV[n]):''}</div>
  </div></div></div>`;z.hidden=false;
  const cd=z.firstChild;cd.onclick=e=>{e.stopPropagation();cd.classList.toggle('flipped')};z.onclick=e=>{e.stopPropagation();z.hidden=true;z.innerHTML=''};
  cd.animate([{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:180,easing:'cubic-bezier(.2,.9,.3,1)'})}
/* 상태 목록 — 캐릭터 창 안에서 봄: 상태 칩을 눌러도 캐릭터를 눌러도 같은 창이 열림 (작은 칩을 정확히 누를 필요 없음) */
function stRows(box,first){const all=box?[...box.querySelectorAll('.chip')]:[];if(!all.length)return'';const hit=first!=null&&all.find(x=>chipText(x)===first),sorted=hit?[hit,...all.filter(x=>x!==hit)]:all;
  return`<div class="st-list">${sorted.map(x=>{const t=chipText(x),sv=x.classList.contains('kw')&&x.querySelector('svg');return`<div${x===hit?' class="on"':''}><b>${sv?sv.outerHTML:''}${t}</b><span>${statusRule(t)||'설명이 아직 없습니다.'}</span></div>`}).join('')}</div>`}
/* 적 상태창 (12/13) — 왼쪽 큰 창: 머리(소속 · 등급 · 이름 · Lv · 체력 · 불씨) · 탭(요약 · 패 · 패시브) · 아래 수치
   요약 = 다음에 낼 카드 한 장을 크게, 덱 전체는 이름과 위력만 한 줄씩 · 지금 패에 있는 카드는 밝게 */
/* 상태창 카드 (12/24): 다음에 낼 카드 한 장을 크게, 나머지는 한 줄에 이름 · 장수 · 위력. 누르면 크게 봄 */
const actName=n=>n.includes('-')?n.split('-').slice(1).join('-'):n,actPow=(n,f)=>((ACT[n]||{}).d||[]).map(x=>`${DIE_NAME[x.t]} <b class="${ACT[n].lim?'lim':''}">${eShown(n,f,x)}</b>`).join(' · ');
function foeNext(n,f){if(!n)return'<div class="fpnext none">지금 낼 수 있는 카드가 없습니다</div>';const a=ACT[n]||{},g=a.gim&&GIM[a.gim],t=[];
  if(g)t.push(`${g.n}: ${g.t}`);if(a.vuln)t.push(`적중 시 취약 ${a.vuln}`);if(a.strip)t.push('방어도와 지속 효과 제거');if(a.tag)t.push(a.tag);if(a.desc&&a.desc!=='궁극기')t.push(a.desc);if(a.mercy)t.push('남은 체력만큼 공격');
  return`<button class="fpnext${a.ult?' ul':''}" data-n="${n}">${foeFace(n,f)}<span class="fpn-t"><em>다음에 낼 카드${a.ult?' · 궁극기':''}</em><strong>${actName(n)}</strong>${actPow(n,f)?`<span class="fpn-p">${actPow(n,f)}</span>`:''}${t.length?`<small>${t.join('<br>')}</small>`:''}</span></button>`}
/* 적이 아직 쓴 적 없는 카드는 ? — 종류 · 불씨 · 위력도 가림, 궁극기는 금빛 테두리만 */
function foeRow(n,f,k,mark,dim){const a=ACT[n]||{},t=actType(n);
  if(!foeKnown(f,n))return`<div class="fpl unk${dim?' dim':''}${a.ult?' ul':''}"><i>?</i><span>${k>1?`<b>×${k}</b>`:''}${mark==='ul'?'<small>궁극기 준비</small>':''}</span></div>`;
  return`<button class="fpl${dim?' dim':''}${mark?' '+mark:''}" data-n="${n}" style="--fk:${FK_COL[t]}"><i>${actCost(n,f)}</i><span><b>${actName(n)}${k>1?` ×${k}`:''}</b><small>${actPow(n,f)||TYPE_LABEL[t==='sup'?'skill':t]}${mark==='ul'?' · 궁극기 준비':''}</small></span></button>`}
function openFoePanel(f,tab,first){const C=S.C;if(!C||drag||!f||!alive(f))return;const d=ENEMY[f.key]||{};if(C.refFoe!==f){C.refFoe=f;if(C.hand)renderHand()}
  document.querySelectorAll('.aside').forEach(x=>x.classList.remove('aside'));
  const all=figFoes(),i=all.indexOf(f),fig=f===C.E?$('#enemy'):document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`);if(fig)fig.classList.add('aside');
  tab=tab||(C.fb?'hand':C.foeTab||'sum');if(f.noAct&&tab!=='pas')tab='pas';C.foeTab=tab;const stBox=f===C.E?$('#echips'):fig&&fig.querySelector('.chips');
  const m=$('#modal');m.hidden=false;m.classList.add('side','fleft');
  const hid=f.key==='connector',Q=v=>hid?'???':v;
  const fac=f.nord||d.nord?'노르드교':['priest','inquisitor','einherjar','bishop','burner','husk'].includes(f.key)?'노른교':'';
  const tier=({normal:'일반',elite:'정예',boss:'보스'})[f.tier]||'';
  const pct=Math.max(0,Math.min(100,f.hp/Math.max(1,f.maxHp)*100));
  const ticks=[];if((d.passives||[]).some(p=>p[0]==='점조직'))ticks.push([50,'도망']);if(f.boss)ticks.push((f.phase||1)===1?[BP2*100,'2페이즈']:[BWIN*100,'승리']);
  /* 패시브: 비스듬한 이름표 + 그 아래 설명, 설명 속 키워드는 색으로 */
  const KWR=/(표식(?: [ⅠⅡⅢⅣⅤ]+)?|취약|약화|골절|노여움|드러남|파쇄|소각|허약|깨짐|방어도|도망|궁극기|필중|회피 불가)/g,kw=t=>String(t).replace(KWR,'<em>$1</em>');
  const pas=[...(d.passives||[]).map(([n,t])=>`<div class="fpp" data-pas="${n}"><b>${n}</b><p>${kw(t)}</p></div>`),...(f.traits||[]).map(t=>`<div class="fpp"><b>${t}</b><p>${kw(TRAITS[t]?TRAITS[t].text:'')}</p></div>`)];
  let nx=null;try{if(!f.noAct&&f.hand&&f.hand.length){const k=foePick(f);if(k>=0)nx=f.hand[k]}}catch(e){}
  let body='';
  if(hid)body='<div class="hint">???</div>';
  else if(tab==='sum'){const cnt={},src=[...(f.hand||[]),...(f.fdeck||[]),...(f.fdisc||[])];for(const n of src)cnt[n]=(cnt[n]||0)+1;if(!src.length&&d.deck)Object.assign(cnt,d.deck);
    const L=Object.keys(cnt).filter(n=>ACT[n]).sort((a,b)=>(foeKnown(f,b)?1:0)-(foeKnown(f,a)?1:0)||(ACT[b].ult?1:0)-(ACT[a].ult?1:0)||actCost(a,f)-actCost(b,f));
    body=`${foeNext(nx,f)}<div class="fplist">${L.map(n=>foeRow(n,f,cnt[n],f.ultArmed===n?'ul':'',!(f.hand||[]).includes(n))).join('')||'<div class="hint">카드가 없다</div>'}</div><div class="fpnote">밝은 카드는 지금 패에 있는 카드</div>`}
  else if(tab==='hand')body=`${foeNext(nx,f)}<div class="fplist" data-st="hand">${(f.hand||[]).map(n=>foeRow(n,f,1,f.ultArmed===n?'ul':'')).join('')||'<div class="hint">패가 없다</div>'}</div><div class="fpnote">적은 패의 뒤쪽 카드부터 냅니다</div>`;
  else body=`<div class="fppas">${pas.join('')||'<div class="hint">패시브가 없다</div>'}</div>${stBox&&stBox.querySelector('.chip')?`<div class="fpst"><div class="fpsth">걸린 상태</div>${stRows(stBox,first)}</div>`:''}`;
  const gap=lvGap(f),hit=pHit(f),db=Math.round(distB(f));
  const tabs=f.noAct?'':`<div class="fp-tabs"><button class="${tab==='sum'?'on':''}" data-tab="sum">요약</button><button class="${tab==='hand'?'on':''}" data-tab="hand">패</button><button class="${tab==='pas'?'on':''}" data-tab="pas">패시브</button></div>`;
  const chips=stBox?[...stBox.querySelectorAll('.chip')].map(x=>`<span class="fpc">${chipText(x)}</span>`).join(''):'';
  m.innerHTML=`<div class="panel fpanel foep"><button class="btn-ghost fpx" id="mClose">닫기</button>
    <div class="fphd"><div class="psub">${[fac,tier].filter(Boolean).join(' · ')}</div><div class="fpnm">${f.name}<small>Lv ${Q(f.lv)}</small></div>
      <div class="fphp" data-st="hp"><div class="bar"><i style="width:${hid?100:pct}%"></i>${ticks.map(([v,l])=>`<u style="left:${v}%"><em>${l}</em></u>`).join('')}</div><span>${Q(`${Math.max(0,f.hp)} / ${f.maxHp}`)}</span>${f.noAct?'':`<span class="fpemb" data-st="c">${Array.from({length:f.cMax||0},(_,k)=>`<i class="${k<(f.c||0)?'on':''}"></i>`).join('')}</span>`}</div></div>
    ${tabs}<div class="fpbody">${body}</div>
    ${chips?`<div class="fpchips">${chips}</div>`:''}
    <div class="fpfoot">
      <div data-st="acc"><span>명중률</span><b>${Q(f.acc+'%')}</b></div><div data-st="eva"><span>회피</span><b>${Q(f.eva+(f.evaB||0)+'%')}</b></div><div data-st="block"><span>방어도</span><b>${f.block||0}</b></div><div data-st="def"><span>힘</span><b>${Q((+f.atk||1).toFixed(2))}</b></div>
      <div data-st="hit"><span>내 적중률</span><b class="${hid?'':hit<50?'bad':'good'}">${Q(hit+'%')}</b></div>${f.noAct?'':`<div data-st="dist"><span>거리 보정</span><b>${Q('+'+db)}</b></div><div data-st="ap"><span>남은 거리</span><b>${Q(`${f.ap??0} / ${f.apMax??0}`)}</b></div>`}<div data-st="atk"><span>레벨 차이</span><b class="${hid||!gap?'':gap<0?'bad':'good'}">${Q((gap>0?'+':gap<0?'−':'')+Math.abs(gap))}</b></div></div></div>`;
  m.querySelectorAll('[data-tab]').forEach(b=>b.onclick=e=>{e.stopPropagation();openFoePanel(f,b.dataset.tab)});
  /* 카드를 누르면 가운데에 크게 — 한 번 더 누르면 뒷면, 바깥을 누르면 닫힘 */
  m.querySelectorAll('.fpl[data-n],.fpnext[data-n]').forEach(b=>b.onclick=e=>{e.stopPropagation();foeCardZoom(b.dataset.n,f)});
  m.querySelectorAll('.fpp em').forEach(el=>el.onclick=e=>{e.stopPropagation();const pn=m.querySelector('.foep');pn.querySelectorAll('.kwtip').forEach(x=>x.remove());
    const tip=statusRule(el.textContent);if(!tip)return;const r=el.getBoundingClientRect(),pr=pn.getBoundingClientRect(),sc=pr.width/pn.offsetWidth||1,d=document.createElement('div');d.className='kwtip';
    d.innerHTML=`<b>${el.textContent}</b>${tip}`;pn.appendChild(d);d.style.left=Math.max(8,Math.min(pn.offsetWidth-d.offsetWidth-8,(r.left-pr.left)/sc))+'px';d.style.top=((r.bottom-pr.top)/sc+6)+'px'});
  m.querySelector('.foep').addEventListener('click',()=>m.querySelectorAll('.kwtip').forEach(x=>x.remove()));
  $('#mClose').onclick=closeModal;fbEv('foe')}
/* 내 상태창 — 내 캐릭터(왼쪽 아래)를 누르면 열림, 공격레벨·방어레벨·명중률·회피는 여기서 봄 */
function openMePanel(first){const C=S.C,r=S.run;if(!C||drag)return;if(typeof first!=='string')first=null;
  const m=$('#modal');m.hidden=false;m.classList.add('side');m.classList.remove('fleft');document.querySelectorAll('.aside').forEach(x=>x.classList.remove('aside'));
  m.innerHTML=`<div class="panel fpanel mepanel"><div class="maphead"><div><div class="psub">Lv ${r.lvl}</div><div class="ptitle">일반인</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    ${stRows($('#ppanel'),first)}<div class="fp-grid"><div data-st="hp"><span>체력</span><b>${Math.max(0,r.hp)} / ${r.maxHp}</b></div><div data-st="block"><span>방어도</span><b>${C.block||0}</b></div>
      <div data-st="atk"><span>레벨</span><b>${(S.run&&S.run.lvl)||1}</b></div><div data-st="def"><span>힘</span><b>${pAtk().toFixed(2)}</b></div>
      <div data-st="acc"><span>명중률</span><b>${pAcc()}%</b></div><div data-st="eva"><span>회피</span><b>${pEva()+(C.evaB||0)}%</b></div></div>
    </div>`;
  $('#mClose').onclick=closeModal}

function openEnemyInfo(){
  const C=S.C;if(!C||drag)return;const E=C.E,d=ENEMY[E.key],r=S.run;
  const m=$('#modal');m.hidden=false;
  const acts=d.order?[...d.order,...(d.order2||[])]:E.boss?['미스틸테인','백색의 불꽃','은빛 소환','공양의 칼','안 아프게 빨리','노동']:Object.keys(d.acts);
  m.innerHTML=`<div class="panel" style="width:min(820px,100%)"><div class="maphead"><div><div class="psub">${({normal:'일반',elite:'정예',boss:'보스'})[E.tier]}</div><div class="ptitle">${E.name}${E.sub?` <span class="psub">(${E.sub})</span>`:''}</div></div><button class="btn-ghost" id="mClose">닫기</button></div>
    <div style="display:flex;gap:34px;flex-wrap:wrap">
    <div class="stattable"><span>레벨</span><span>${E.lv}</span><span>체력</span><span>${Math.max(0,E.hp)} / ${E.maxHp}</span><span>힘</span><span>${(+E.atk||1).toFixed(2)}</span><span>명중률</span><span>${enemyAcc()}%</span><span>회피</span><span>${E.eva}%</span>
      <span>내 적중률</span><span>${E&&E.key==='connector'?'???':pHit(E)+'%'}</span><span>적의 적중률</span><span>${E&&E.key==='connector'?'???':eHit(E)+'%'}</span></div>
    <div class="plist" style="flex:1;min-width:0">
      ${(d.passives||[]).map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}
      ${E.traits.map(t=>`<div><b>특성 · ${t}</b>${TRAITS[t].text}</div>`).join('')}
      <div><b>행동</b>${acts.map(n=>{const a=ACT[n];return`${n}${a.d?` (${a.d.map(x=>`${DIE_NAME[x.t]} ${x.a===x.b?x.a:`${x.a}~${x.b}`}`).join(', ')})`:''}`}).join(' · ')}</div></div></div></div>`;
  $('#mClose').onclick=closeModal;
}
$('#enemy').addEventListener('click',()=>{if(S.C)openFoePanel(S.C.E)});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&!S.modalLock)closeModal()});
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('#modal').hidden){if(!S.modalLock)closeModal();return}
  if((e.key==='e'||e.key==='E')&&$('#modal').hidden){if(S.screen==='combat')endTurn()}
});


/* V2.39.85.24 상태창은 다른 조작을 하면 자동으로 닫힘 */
document.addEventListener('pointerdown',e=>{const m=$('#modal');if(!m||m.hidden||!m.classList.contains('side')||S.modalLock)return;
  const t=e.target;if(t&&t.closest&&(t.closest('.fpanel')||t.closest('#fczoom')))return;closeModal()},true);

function foeChipsOf(E){const C=S.C;
  const chips=[];
  if(E.block)chips.push(kwChip('block',E.block,`방어도 ${E.block}`));
  if(E.evaB)chips.push(`<span class="chip">회피 +${E.evaB}</span>`);
  if(E.weak)chips.push(kwChip('frail',E.weak,`허약 ${E.weak}`));
  if(E.vuln)chips.push(kwChip('vuln',E.vuln,`취약 ${E.vuln}`));
  if(E.wkF)chips.push(kwChip('weak',E.wkF,`약화 ${E.wkF} · 위력 -${E.wkF}`));
  if(eFracOn(E))chips.push(kwChip('fracture',E.fracEnd-C.turn+1,`골절 · 턴 시작 불씨 -1`));
  if(E.brandN&&E.brandN.length)chips.push(`<span class="chip bad" data-full="낙인 · ${E.brandN.map(n=>foeKnown(E,n)?n:'?').join(', ')}">낙인</span>`);
  if(E.pmk&&E.pmk.lv)chips.push(kwMark('foe:'+foes().indexOf(E),E.pmk.lv,`표식${ROMAN[E.pmk.lv]} · 받는 피해 +${E.pmk.lv*10}%${E.pmk.lock>=S.C.turn?' · 유지':''}`));if(pExpo(E))chips.push(kwChip('expose','','드러남'));
  if(E.delay||(E.delayQ||[]).some(x=>x>0)){const q=(E.delayQ||[]).reduce((a,b)=>a+b,0);chips.push(`<span class="chip" title="유예 ${E.delay||0} · 예약 ${q} · 시한 기폭으로 터뜨림">유예 ${E.delay||0}${q?'+'+q:''}</span>`)}
  if(E.burn)chips.push(kwChip('burn',E.burn,`소각 ${E.burn}`));
  if(E.revenge)chips.push(`<span class="chip">복수심 +${E.revenge}</span>`);
  if(E.gearHp)chips.push(`<span class="chip" title="${(ENEMY[E.key].gear||[]).map(g=>g.n).join(' · ')}">장비 체력 +${E.gearHp}</span>`);
  if(E.crack)chips.push(kwChip('crack',E.crack,`깨짐 ${E.crack}단계`));
  if(E.mark)chips.push(`<span class="chip bad">궁니르-명중 ${E.mark}</span>`);
  if(E.knight&&E.hurtT===C.turn)chips.push(`<span class="chip bad">원호 방어만</span>`);
  if(!E.boss&&!E.knight&&(E.kinds||[]).includes('명령 이행-처단'))chips.push(`<span class="chip" data-full="처단 이행 ${C.ps||0}/3 · 공격이 적중하면 +1, 턴당 1회 · 3이면 처단 사용">처단 이행 ${C.ps||0}/3</span>`);
  if(E.boss){chips.push(`<span class="chip brass bph">페이즈 ${E.phase} · ${['','정화','단죄','번제화'][E.phase]}</span>`);
    if(knAlive(E).length)chips.push(`<span class="chip good bph">에인헤랴르 ${knAlive(E).length} · 새겨진 본능-보호</span>`);if(E.phase===2)chips.push(`<span class="chip"><i class="wl">승리: </i>퇴각 ${C.knOut||0}/${KN_OUT} · 체력 ${BWIN*100}% 이하</span>`,`<span class="chip" data-full="처단 이행 ${C.ps||0}/3 · 에인헤랴르의 공격이 적중하면 +1, 턴당 1회 · 3이면 턴 종료 시 명령: 총공세">처단 이행 ${C.ps||0}/3</span>`);
    if(E.pendPhase)chips.push(`<span class="chip bad">페이즈 ${E.pendPhase} 준비</span>`);
    if(E.human)chips.push(`<span class="chip" data-full="인간의 몸 명중 -${E.human*5}">인간의 몸</span>`);
}
  E.traits.forEach(t=>chips.push(`<span class="chip trait">${t}</span>`));
  return chips}
