"use strict";
/* ================= combat end ================= */
function winCombat(res){const C=S.C,r=S.run;if(C.over)return;try{sfx('foeDown')}catch(e){}
  const back=ULT_ON?ultBack():Promise.resolve();
  if(foes().some(f=>f.tier==='boss')&&!REDUCED){C.over=true;C.phase='over';S.busy=true;back.then(bossFinish).then(()=>{S.busy=false;r.train?trEnd():winCombatGo(res)});return}
  if(r.train){C.over=true;C.phase='over';back.then(()=>setTimeout(trEnd,REDUCED?100:700));$('#enemy').classList.add('dead');return}
  winCombatGo(res)}
function winCombatGo(res){
  const C=S.C,r=S.run;C.over=true;C.phase='over';
  if(C.fb&&fbWin(C))return;
  S.busy=false;a2CombatEnd(C);
  const lines=[];r.next=null;
  $('#enemy').classList.add('dead');$('#foebar').hidden=true;
  if(C.select){C.select=null;$('#prompt').hidden=true}
  const all=foes(),killed=all.filter(f=>(f.dead||f.hp<=0)&&!f.fled),fled=all.filter(f=>f.fled&&!f.spared),spared=all.filter(f=>f.spared);
  const top=all.find(f=>f.tier==='boss')||all.find(f=>f.tier==='elite')||all[0];
  if((r.act||1)===1&&killed.some(f=>(f.key==='priest'||f.key==='burner'))&&!r.flags.heresy){r.flags.heresy=1;lines.push(['이단 표식','노른교 신자를 무력화했다'])}
  const curseBy=(r.act||1)===1&&!r.flags.curseSeen?killed.find(f=>f.key==='priest'):null;if(curseBy)r.flags.curseSeen=1;
  for(const E of killed){
    r.kills++;if(E.key==='cadet')r.flags.cadetGone=1;
    /* 제압: 처치 시 갱신도(상대 Lv × 20 + 30)의 1/20 · 도망간 적은 없음 · 킬 카운트(kl)는 오르지 않음 */
    if(typeof glGain==='function'&&r.mode==='human'&&!r.train){const g=Math.max(1,Math.round(((E.lv||1)*20+30)/20));glGain(g);lines.push(['제압',`갱신도 +${g}`])}
    /* 잡았죠?: 처치·제압 시 갱신도 (상대 Lv × 2 + 3 = 살해 갱신도의 10%) */
    if(pt('killHeal')&&typeof glGain==='function'&&r.mode==='human'&&!r.train){const g=(E.lv||1)*2+3;glGain(g);lines.push([PTRAIT.killHeal.n,`갱신도 +${g}`])}
  }
  if(killed.length&&top.tier==='elite'&&!top.rwNormal&&eq('u_basket')){const h=Math.min(r.maxHp-r.hp,Math.round(r.maxHp*.2));if(h>0){r.hp+=h;lines.push(['야식 바구니',`체력 +${h}`])}}
  /* 전투 보상: 1장 일반 100~300 · 정예 500~1500 · 보스 3000 */
  let gold=0;
  if(spared.length)lines.push(['견해',`${spared.map(f=>f.name).join(', ')} — 처치하지 않고 끝남 · 실링만 받음 (경험치 없음)`]);
  if(killed.length||spared.length){const T=TUNE.gold,tr=top.tier==='boss'?'boss':top.tier==='elite'&&!top.rwNormal?'elite':'normal';
    gold=Array.isArray(T[tr])?ri(...T[tr]):T[tr];
    const gk=killed.length?killed:spared;
    if(gk.every(f=>has(f,'빈털터리')))gold=0;
    if(gk.some(f=>has(f,'부유함')))gold=Math.round(gold*1.5);
    const gp=gs('goldPct');if(gp)gold=Math.round(gold*(1+gp/100));
    if(tr!=='normal'&&eq('u_bounty'))gold=Math.round(gold*1.5);
    gold=Math.round(gold*diffGm())}
  if(fled.length&&!killed.length)lines.unshift(['도망','도망쳤다 — 보상 실링 없음']);
  else if(fled.length)lines.push(['도망',`${fled.map(f=>f.name).join(', ')} — 도망친 몫은 보상 없음`]);
  const evb=C.atInfo&&C.atInfo.evb;if(evb){gold=0;lines.push(['이벤트 전투','적대로 이어지지 않는다'])}
  r.gold+=gold;
  const loot=[];
  const info=C.atInfo||{};let then=null;
  if(top.key==='bishop')then='fall';else if(info.rush!=null)then='rush';else if(info.ev1)then='ev1';
  const chase=fled.length?JSON.parse(JSON.stringify(fled)):null;
  setTimeout(()=>{
    hideCombatUI();
    if(evb)runFx(evb,()=>{});r.at={kind:'reward',gold,lines,loot,then,fledAll:!killed.length&&fled.length>0,rush:info.rush,chase,node:info.node,ev1:info.ev1||null,cards:(evb||(!killed.length&&fled.length>0))?[]:rewardCards(info.rw||null,top)};save();
    {const ck=curseBy?'win':typeof cutAfterWin==='function'?cutAfterWin(r,top):null;if(ck&&typeof CH0!=='undefined'){save();return CH0.talk(ck,()=>showReward(gold,lines,loot))}}
    showReward(gold,lines,loot);
  },REDUCED?100:900);
}
/* 보상 3장: 지도 칸에 적혀 있던 카드 1장 + 나머지. 적어도 2장은 지금 무기로 쓸 수 있는 카드 · 정예는 희귀 1장 */
const rwPool=()=>Object.keys(CARDS).filter(id=>{const g=cardGrade(id);return g&&cardPrice(id)!=null&&GRADE_RANK[g]<=GRADE_RANK.rare});
function rewardCards(first,top){const pool=shuffle(rwPool()),out=[],add=id=>{if(id&&!out.includes(id))out.push(id)};
  if(first&&CARDS[first]&&!(CARDS[first].ch>1))add(first);else if(top&&top.tier==='elite'&&!top.rwNormal)add(pool.find(id=>cardGrade(id)==='rare'&&wpnOk(id)));
  for(const id of pool){if(out.length>=2)break;if(wpnOk(id))add(id)}
  for(const id of pool){if(out.length>=3)break;add(id)}
  return shuffle(out)}
function showReward(gold,lines,loot){
  S.screen='reward';renderTop();viewFor('map');
  const loots=(Array.isArray(loot)?loot:[loot]).filter(k=>typeof k==='string'&&GEAR[k]);/* V15 저장(카드 보상)은 무시 */
  const lt=loots.length>0,at=S.run.at||{};
  /* 고른 카드: 보관함으로 간 뒤 그 자리에서 덱에 넣을 수 있음 */
  const inSt=(S.run.store||[]).find(c=>c.uid===at.got),got=at.picked&&at.got!=null?inSt||S.run.deck.find(c=>c.uid===at.got):null;
  const gotHTML=got?`<div class="psub">${inSt?'카드 보관함으로':'덱에 넣음'}</div><div class="cardrow shoprow"><div class="cardpick">${staticCard(got.id,false)}${!inSt?'':wpnOk(got.id)?'<button class="plate-btn" id="rwDeck">덱에 넣기</button>':'<span class="hint">지금 무기로 쓸 수 없음</span>'}</div></div>`:'';
  const sc=openScreen('',{dim:true});
  sc.innerHTML=`<div class="panel" style="align-items:center">
    <div class="ptitle">승리</div>
    <div class="lines" style="min-width:min(520px,100%)">${gold?`<div><span>실링</span><b>+${gold.toLocaleString()}</b></div>`:at.fledAll?'<div class="nogold"><span>실링</span><b></b></div>':''}${lines.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    ${at.cards&&at.cards.length&&!at.picked?`<div class="psub">카드 보상 — 하나를 골라 카드 보관함으로</div><div class="cardrow shoprow">${at.cards.map((id,i)=>`<div class="cardpick${wpnOk(id)?'':' off'}">${staticCard(id,false)}${wpnOk(id)?'':'<span class="hint">지금 무기로 쓸 수 없음</span>'}<button class="plate-btn" data-rw="${i}">고른다</button></div>`).join('')}</div>`:''}
    ${gotHTML}
    <div class="choices" style="flex-direction:row;justify-content:center"><button class="${at.cards&&at.cards.length&&!at.picked&&!lt?'btn-ghost':'btn-main'}" id="goR">${lt?'가져간다':at.then==='fall'?'세계수 아래로':at.then==='rush'?'다음 상대':at.cards&&at.cards.length&&!at.picked?'받지 않고 계속':'계속'}</button>${at.chase?`<button class="plate-btn" id="goChase">따라잡기 — 도망친 ${at.chase.map(f=>f.name).join(', ')}</button>`:''}</div>
    ${at.chase?'<div class="psub">따라잡아도 다시 도망칠 수 있습니다</div>':''}</div>`;
  sc.querySelectorAll('[data-rw]').forEach(b=>b.onclick=()=>{const id=at.cards[+b.dataset.rw];S.run.store=S.run.store||[];at.got=UID++;S.run.store.push({uid:at.got,id});at.picked=true;toast('카드',`「${CARDS[id].name}」 — 카드 보관함으로`);save();showReward(gold,lines,loot)});bindStatic(sc);
  if($('#rwDeck'))$('#rwDeck').onclick=()=>{const r=S.run,i=r.store.indexOf(inSt);if(i<0)return;r.store.splice(i,1);r.deck.push(inSt);toast('덱',`「${CARDS[inSt.id].name}」 — 덱으로`);save();showReward(gold,lines,loot)};
  const chain=(ks,fin)=>ks.length?gainGear(ks[0],()=>chain(ks.slice(1),fin)):fin();
  $('#goR').onclick=()=>chain(loots,afterReward);
  if($('#goChase'))$('#goChase').onclick=()=>chain(loots,startChase);
}

