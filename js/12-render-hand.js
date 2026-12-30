/* 가중치 표시: 정다각형 — 가중치가 늘수록 꼭짓점이 늘어남 (꼭짓점 = 가중치 + 1 · 2 세모, 3 네모, 5 육각) */
function wtPoly(w){const n=Math.max(3,w+1),R=46,pts=[];for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n;pts.push((50+R*Math.cos(a)).toFixed(1)+','+(50+R*Math.sin(a)+(n===3?6:0)).toFixed(1))}
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}"/></svg>`}
"use strict";
/* ================= hand ================= */
const handEls=new Map();
function costHTML(c){
  const k=costOf(c);
  if(k.none)return`<div class="cost none"></div>`;
  if(k.hp!=null)return`<div class="cost hp${k.down?' down':''}"><b>HP<br>${k.pct}%</b></div>`;
  return`<div class="cost${k.down?' down':''}"><b>${k.e}</b></div>`;
}
/* 카드 그림 (임시 · 교체 예정) — img/card/art/카드id.webp. 적 카드는 이름이 같은 카드의 그림을 씀 */
const CARD_ART=Object.fromEntries('e_drive e_push skew e_deep sp_counter sp_mu sp_hoe sp_pa sp_gwan sp_baek sp_push sp_first sp_focus sp_swirl sp_tri sp_wave sp_pierce sp_zone slash ms_slash double parry n_weak n_tear n_force n_check n_twin sw_flurry f_pi ms_flash ms_kendo ms_kendo2 f_yeon ms_split f_ryeo f_dae f_shin e_spin h_bone h_break h_hit h_shield e_rend e_shatter h_pull e_bash e_crush h_pierce h_double h_strike h_sweep h_sound h_crush e_anat h_wall hm_throw hm_lift hm_spin hm_drop hf_inert hf_big hf_spin hf_heavy stab sp_butt gap e_strike e_curse smash c_est hook e_charge mimic e_excom e_rush shpush breath gasp guard hardtack tidy prayer duck sw_guard ornament sw_aim c_stance temper steam shield weave2 u_exec u_purge u_spear u_ichthys'.split(' ').map(id=>[id,`img/card/art/${id}.webp?v=1224235900`]));
const artImg=id=>CARD_ART[id]?`<img src="${CARD_ART[id]}" alt="">`:'';
const actArt=n=>{const s=n.includes('-')?n.split('-').slice(1).join('-'):n;return artImg(Object.keys(CARD_ART).find(id=>CARDS[id]&&CARDS[id].name===s))};
const CARD_FRONT={"어설픈 베기":"어설프게 베어 피해를 입힙니다","막기":"공격을 막습니다","숨 고르기":"카드를 뽑습니다","찌르기":"가볍게 타격하고 불씨를 얻습니다","연속 베기":"적을 2회 타격합니다","내려찍기":"적을 강하게 타격합니다","방패 세우기":"공격을 단단히 막습니다","빈틈 노리기":"적을 타격하고 취약하게 만듭니다","몸 낮추기":"공격을 피할 준비를 하고 조금 막습니다","흘려 베기":"공격을 피할 준비를 하고 적을 타격합니다","정리":"카드를 버리고 그만큼 새로 뽑습니다","단련":"이번 전투 동안 공격 카드가 강해집니다","베기":"깔끔하게 베어 피해를 입힙니다","갈라내기":"세게 갈라 큰 피해를 입힙니다","일섬":"순식간에 베어 피해를 입힙니다","피륙":"살을 찢어 큰 피해를 입힙니다","대절단":"크게 베어 압도적인 피해를 입힙니다","수동 피스톤":"적을 3회 타격합니다","얼음 깨기":"적을 강하게 타격합니다","해설":"다음 카드 2장의 불씨를 줄이고 카드를 뽑습니다","작품-완성":"패에 있으면 공격이 크게 강해집니다","증기 갑주":"턴이 끝날 때 증기만큼 방어도를 얻습니다","따뜻한 한마디":"냉매를 줄이고 체력을 조금 회복합니다","화가 난 고참":"적을 강하게 타격합니다","특색 있는 의상":"공격을 피할 준비를 하고 조금 막습니다","치유의 실":"체력을 회복합니다","실 한 가닥":"카드를 뽑습니다","전시 개막":"작품이 있으면 적 전체를 타격합니다","선택받은 실":"매 턴 카드를 더 뽑습니다","식감 찍어내기":"공격을 막고 배를 조금 채웁니다","불량 식품":"배를 채우는 대신 다음 턴 불씨가 줄어듭니다","야간 교대":"체력을 써서 카드를 뽑습니다","파문 선고":"상대의 카드에 낙인을 찍습니다",
"뜯어지는 강타":"크게 내리치고 노여움을 키웁니다","말뿐인 저주":"적을 타격하고 노여움을 키웁니다","기습":"적을 타격하고 취약하게 만듭니다","견적 내기":"가볍게 타격해 다음 공격을 키웁니다","무리한 돌격":"명중과 회피를 버리고 강하게 타격합니다","박 살":"뼈가 부러진 적을 더 세게 타격합니다","어딘가의 무구":"크게 휘두르고, 빗나가면 몸을 막습니다","으스러트리기":"적의 뼈를 부러뜨립니다","으깨기":"적의 방어도를 부숩니다","닿지 않는 기도":"공격을 막고 카드를 뽑습니다","나를 위한 기도":"공격을 막고 카드를 뽑습니다","은신":"공격을 피할 준비를 하고 막습니다","목석":"공격을 막고 다음 공격을 키웁니다","성벽 세우기":"공격을 단단히 막습니다","부서지지 않는 검":"검을 들어 공격을 막습니다","자세잡기":"공격을 막고 다음 공격을 키웁니다","딱딱한 건빵":"체력과 불씨를 조금 회복합니다","파편 장식":"다음 카드의 불씨를 줄입니다","어딘가의 뜨거움":"다음 턴 불씨를 늘립니다","자루 치기":"가까운 적을 타격하고 조금 막습니다","칼끝 겨누기":"다음 공격의 급소를 노립니다","몰아 베기":"적을 3회 빠르게 벱니다","긴 찌르기":"멀리 있는 적을 길게 찌릅니다","거리 재기":"공격을 막고 적과 거리를 벌립니다","맞찌르기":"코앞까지 온 적을 세게 찌릅니다","깨뜨리기":"적의 방어도를 부숩니다","때리기":"적을 타격합니다","방패째 치기":"막고 있는 적의 뼈를 부러뜨립니다","꿰뚫어 부수기":"방어도를 부수고 남은 힘으로 타격합니다","덧치기":"골절을 더 오래 끌고 갑니다","치기":"적을 강하게 타격합니다","휩쓸어 부수기":"여러 적의 방어도를 부숩니다","부서지는 소리":"뼈를 많이 부러뜨릴수록 강해집니다","분쇄":"뼈가 부러진 적을 쳐 불씨를 얻습니다","뼈와 살의 해체학":"움직인 적을 크게 부수고 막습니다","성벽 부수기":"뼈가 부러진 적을 더 세게 타격합니다","망치 돌리기":"가볍게 타격하고 불씨나 카드를 얻습니다","뼈 노리기":"골절을 더 오래 끌고 갑니다","끌어당기기":"적을 가까이 끌어당깁니다","약점 노리기":"드러난 적을 이어서 타격합니다","약점 찢기":"드러난 적을 더 세게 타격합니다","표식 강제 부여":"적을 타격하고 표식을 새깁니다","검도":"베면서 공격을 막습니다","발도술":"같은 카드로 이어서 벱니다","연속절단":"패를 전부 버려 여러 번 벱니다","해체 검식":"베고 카드를 뽑으며 다가섭니다","신검합일":"방어도를 전부 걸고 벱니다","밀어내기":"적을 타격하고 멀리 밀어냅니다","선제격":"턴의 첫 카드로 내면 치명타를 노립니다","일점집중":"멀리 있는 적을 정확히 찌릅니다","휘감기":"공격을 피하고 치명타를 노립니다","삼격":"멀리 있는 적을 세 번 찌릅니다","사분활 파도":"여러 적을 타격하고 공격을 피합니다","필중의 집념":"반드시 적중합니다","권역 선포":"여러 적을 타격하고 멀리 밀어냅니다","던져 찍기":"멀리 있는 적도 타격합니다","들어 올리기":"적을 타격합니다","회전 견제":"적을 타격하며 거리를 좁힙니다","내려부수기":"적을 강하게 타격합니다","관성 연타":"적을 4회 타격합니다","대강타":"적을 크게 타격합니다","진회전":"여러 적을 크게 타격합니다","천근추":"압도적인 무게로 타격합니다","숨 몰아쉬기":"한 장 버리고 불씨를 얻습니다","강타":"적을 세게 타격합니다","돌격":"크게 타격하고 적의 회피를 낮춥니다","약점 확인":"적을 타격하고 드러나게 만듭니다","양손베기":"두 번 베어 표식을 새깁니다","검 들어 막기":"검을 들어 공격을 막습니다","처형 집행":"표식을 전부 써서 처형합니다","처단":"노르드교를 압도적으로 타격합니다","방패 밀기":"쌓은 방어도로 적을 밀쳐 냅니다","꿰기":"적을 꿰어 큰 피해를 입힙니다","엮기":"체력을 회복하고 카드를 뽑습니다","일창필살":"단 한 번의 창으로 끝냅니다","몰아세우기":"적을 드러나게 하고 피를 흘리게 합니다","밀어 넣기":"적을 타격합니다","깊게 찌르기":"깊게 찔러 드러나게 만듭니다","익투스":"드러난 적을 반드시 꿰뚫습니다","무영창":"피할 수 없는 창을 찌릅니다","회룡퇴":"적을 타격하고 멀리 밀어냅니다","파진격":"적의 방어도를 부숩니다","관천창":"적을 크게 꿰뚫습니다","백화난창":"적을 5회 찌릅니다","막아내기":"공격을 굳게 막아냅니다","텟카이":"온몸으로 공격을 막아냅니다","등반가의 갈고리":"막은 뒤에 더 세게 타격합니다"};
const frontOf=d=>CARD_FRONT[d.name]||d.front||(d.type==='atk'?'적을 타격합니다':d.type==='def'?'공격을 막습니다':'효과를 발휘합니다');
/* 카드 기준 적 — 마지막으로 상태창을 본 적, 본 적이 없거나 그 적이 쓰러졌으면 첫 번째 적 */
function refFoe(){const C=S.C;if(!C)return null;const r=C.refFoe;if(r&&alive(r)&&foes().includes(r))return r;return liveFoes()[0]||C.E}
function atRef(fn){const C=S.C,prev=C.E,f=refFoe();if(f)C.E=f;try{return fn()}finally{C.E=prev}}
const liveCard=inst=>!!(inst&&S.C&&!S.C.over&&S.screen==='combat'&&S.C.hand&&S.C.hand.includes(inst));
/* 위력 — 힘과 내 버프·디버프, 기준 적의 조건을 모두 적용한 값. 카드를 적에게 댔을 때의 예상 피해와 같은 계산 (formula) */
/* lv: 이 값에 붙는 레벨 보정의 몫 — true 전부 · false 없음 · 0~1 타수로 나눈 몫 */
function cardPower(c,x,lv=true){const o=cardStrikeOpts(c),[a,b]=pDieRange(x),sc=atkScale()*(o.scale||1),oo={...o,nul:false};
  const sh=lv===true?1:lv===false?0:+lv||0,L=pLvShow(),whole=sh===1||sh===0||!L;
  const pw=v=>{if(whole)return Math.round(pAdj(v-(sh?0:L),oo,b)*sc);const b0=pAdj(v-L,oo,b),b1=pAdj(v-L+L*sh,oo,b);return Math.round((Math.round(b0*sc)+(b1-b0)*sc)*100)/100};
  const f=v=>formula(pw(v),o.flat,o.atk,pTraits(o),0,{x:(o.x||1)*(pExpo(S.C.E)?1.25:1)/* 드러남 +25% */*trMul()}).fin;return[f(a),f(b)]}
/* 레벨 보정을 나눌 타수 — 첫 값과 같은 종류의 값 개수. 전투 중 패에 있으면 연속절단(버릴 패) · 삼격(추가 타)도 셈 */
function lvCount(id,inst,kind){const d=CARDS[id],B=d.d||[];let n=B.filter(x=>x.t===kind).length||1;
  if(kind==='atk'&&liveCard(inst)){const C=S.C;try{if(id==='f_yeon')n=1+C.hand.filter(x=>x!==inst).length;else if(d.moreHits)n+=atRef(()=>d.moreHits(C))||0}catch(e){}}
  return n}
/* 기본 위력 = 카드 값에 버프 · 약화 · 조건까지 — 레벨 보정과 힘은 뺌 (뒷면) */
function cardPower0(c,x){const o=cardStrikeOpts(c),[a,b]=pDieRange(x),sc=atkScale()*(o.scale||1),oo={...o,nul:false},lv=pLvShow();
  const f=v=>formula(Math.round(pAdj(v-lv,oo,b)*sc),o.flat,1,pTraits(o),0,{x:(o.x||1)*(pExpo(S.C.E)?1.25:1)*trMul()}).fin;return[f(a),f(b)]}
/* 낼 때 위력이 정해지는 카드는 지금 상황의 값 (방패 밀기: 방어도의 50% · 연속절단: 다른 카드 3장 이상이면 160) */
function liveDice(id,inst){const C=S.C,d=CARDS[id].d||[];if(!liveCard(inst))return d;
  if(id==='shpush'){const v=Math.round((C.block||0)*.5);return[{...A(v,v)}]}
  if(id==='f_yeon'){const v=C.hand.filter(x=>x!==inst).length>=3?160:120;return[{...A(v,v)}]}
  return d}
/* 카드 수치 — raw: 카드에 적힌 값 · b0: 기본 위력 (뒷면) · base: (카드 위력 + 레벨 보정) × 힘 · lo~hi: 전투 중 패에 있으면 지금 적용된 값. 레벨 보정은 카드 한 장에 한 번, 첫 값과 같은 종류의 타수에 고르게 나눔 */
function cardNums(id,inst){const live=liveCard(inst),g=[];
  const B=(CARDS[id].d)||[],V=liveDice(id,inst);
  B.forEach((x,i)=>{const l=g[g.length-1];if(l&&l.t===x.t&&l.a===x.a&&l.b===x.b)l.n++;else g.push({...x,n:1,v:V[i]||x})});
  const first=g.findIndex(x=>x.t==='atk'||x.t==='def');
  const r=S.run,h=!!(r&&r.mode==='human'),k=h?STR(r.lvl||1):1;
  const lk=first<0?'':g[first].t,lvN=lk?lvCount(id,inst,lk):1;
  return g.map((x,i)=>{const sh=lk&&x.t===lk?1/lvN:0,ad=pLvShow()*sh,p=x.t==='atk'||x.t==='def',f=v=>!p?v:(x.t==='def'?Math.floor:Math.round)((v+ad)*k),base=[f(x.a),f(x.b)];let v=base;
    if(live){if(x.t==='atk')v=atRef(()=>cardPower(inst,x.v,sh));else if(x.t==='def'){const q=n=>Math.floor(Math.max(0,(n+ad)*pAtk()*(1+(pt('defDown')?-.25:0))));v=[q(x.v.a),q(x.v.b)]}}
    let b0=[x.a,x.b];if(live){if(x.t==='atk')b0=atRef(()=>cardPower0(inst,x.v));else if(x.t==='def'){const q0=n=>Math.floor(Math.max(0,n*(1+(pt('defDown')?-.25:0))));b0=[q0(x.v.a),q0(x.v.b)]}}
    return{t:x.t,n:x.n,raw:[x.a,x.b],b0,base,lo:v[0],hi:v[1],cls:v[0]+v[1]>base[0]+base[1]?' up':v[0]+v[1]<base[0]+base[1]?' dn':''}})}
const numTxt=(a,b)=>a===b?''+a:`${a}~${b}`;
/* 카드 앞면 수치 */
function frontVals(id,inst){return cardNums(id,inst).filter(x=>x.t==='eva'||(CARDS[id].d||[]).some(y=>y.t===x.t&&y.b>0)||liveCard(inst)).map(x=>`<span class="cv ${x.t}${x.cls}">${x.t==='atk'?'위력':x.t==='def'?'방어':'회피'} <em>${numTxt(x.lo,x.hi)}</em>${x.n>1?` × ${x.n}`:''}</span>`).join('')}
/* 뒷면 글의 위력 = 기본 위력: 카드에 적힌 값에 버프 · 약화 · 조건을 넣은 값 (레벨 보정 · 힘은 앞면에만) */
function baseText(d,id,inst){const ds=Object.getOwnPropertyDescriptor(d,'text'),t=String(ds&&ds.get&&ds.get.raw?ds.get.raw.call(d):d.text);
  const L=liveCard(inst)?cardNums(id,inst).filter(x=>x.t==='atk'||x.t==='def'):[];
  return t.replace(/(방어 )?위력 (\d+(?:~\d+)?)(?![\d.%]|배)/g,(m,p,v)=>{const k=L.findIndex(x=>x.t===(p?'def':'atk')&&(numTxt(...x.raw)===v||x.raw.join('~')===v));if(k<0)return'기본 '+m;const x=L.splice(k,1)[0];return'기본 '+(p||'')+'위력 '+numTxt(...x.b0)})}
/* 카드 조건 — 지금 켜진 조건은 뒷면에서 빛남 (결과로 정해지는 조건은 미리 켜지지 않음) */
const otherSame=(c,C)=>C.hand.some(x=>x.id===c.id&&x.uid!==c.uid);
const CARD_COND=[
  [/방어 카드로 방어도를 얻었으면/,(c,C)=>!!C.blockGot],
  [/패에 (같은 카드|파편|다른 실 한 가닥)(이|가) 있으면/,otherSame],
  [/^없으면 모든 카드/,(c,C)=>!otherSame(c,C)],
  [/드러남 대상에게/,(c,C,E)=>pExpo(E)],
  [/골절 상태의 대상에게/,(c,C,E)=>typeof eFracOn==='function'&&eFracOn(E)],
  [/표식이 있으면/,(c,C,E)=>!!(E.pmk&&E.pmk.lv>0)],
  [/노르드교에게/,(c,C,E)=>!!E.nord],
  [/대상의 현재 체력이 더 높으면/,(c,C,E,r)=>E.hp>r.hp],
  [/체력 25% 이하일 때/,(c,C,E,r)=>r.hp<=r.maxHp*.25],
  [/(\d+)턴째부터/,(c,C,E,r,m)=>C.turn>=+m[1]],
  [/세 번째 사용시/,(c,C)=>((C.useN&&C.useN[c.id])||0)===2],
  [/작품-준비가 있으면/,(c,C)=>C.hand.some(x=>x.id==='art_wip')],
  [/^패에 있으면/,()=>true],
  [/적중 시|적중 실패 시|치명타 시|회피 성공 시|처치 시|이상이면/,()=>false]];
function condOn(p,inst){const k=CARD_COND.find(([re])=>re.test(p));if(!k)return null;if(!liveCard(inst))return false;const m=p.match(k[0]);try{return!!atRef(()=>k[1](inst,S.C,S.C.E,S.run,m))}catch(e){return false}}
/* 카드 뒷면 글 — 기본 수치와 조건 */
/* V3.7.22.12 (보관함 UI 구상 5-2 · 5-3) 뒷면: 위 = 효과 글, 아래 = 무기 줄(쓸 수 있으면 밝게) + 공방 · 갈래. 무기는 글로 적지 않음 */
const WPN3=['검','창','둔기'],WPN_SVG={검:'<path d="M19.5 4.5l-11 11M19.5 4.5l-3.2.6-9 9 2.6 2.6 9-9zM5.2 13.2l5.6 5.6M7 17l-3 3"/>',창:'<path d="M4 20L15.5 8.5M15.5 8.5l1-4.5 3.5 3.5-4.5 1z"/>',둔기:'<path d="M4.5 19.5l8-8M10.5 5.5l8 8-3 3-8-8z"/>'};
function cardWpns(id){const d=CARDS[id];if(d.hammer)return['둔기'];if(MS_IDS.has(id))return['검'];if(SP_IDS.has(id))return['창'];return CARD_WPN[id]||d.wpn||WPN3}
function wpnStrip(t){const L=t.split('\n'),f=L[0].split(/\s*·\s*/).filter(x=>!WPN3.includes(x));if(f.length===L[0].split(/\s*·\s*/).length)return t;if(f.length)L[0]=f.join(' · ');else L.shift();return L.join('\n')}
/* 카드별 숙련도 (사용 횟수 / 최대) — 카드 뒷면 */
function cardMsLine(id){const r=S.run;if(!r||r.mode!=='human'||r.train)return'';const cap=typeof FUSE_ALL!=='undefined'&&FUSE_ALL.has(id)?2:5,n=Math.min(cap,(r.glUse||{})[id]||0);
  return`<div class="bms" style="font-size:12px;color:${n>=cap?'#8a8272':'#e4c48e'};text-align:center;margin-bottom:3px">카드 숙련도 ${n} / ${cap}${n>=cap?' · 완성':''}</div>`}
/* 뒷면 맨 아래 한 줄 (js/63-flavor.js) */
function flavLine(id){const f=typeof CARDS!=='undefined'&&CARDS[id]&&CARDS[id].flavor;return f?`<div class="bflav">${f}</div>`:''}
function backFoot(id){const d=CARDS[id];if(d.unplayable||d.gen)return'';const ok=cardWpns(id);
  return`<div class="bfoot">${cardMsLine(id)}<div class="bwpn">${WPN3.map(w=>`<span class="${ok.includes(w)?'':'off'}"><svg viewBox="0 0 24 24" aria-hidden="true">${WPN_SVG[w]}</svg>${w}</span>`).join('')}</div></div>`}
function cardLines(d,inst,id){
  return wpnStrip(baseText(d,id,inst)).split('\n').map(l=>`<span class="ln">${l.split(', ').map(p=>{const on=condOn(p,inst);
    const t=p.replace(/공격 (\d+)~(\d+)/g,'위력 $1~$2').replace(/(\d+)~(\d+)/g,'<span class="rng">$1~$2</span>');
    return on==null?t:`<span class="cd${on?' on':''}">${t}</span>`}).join(', ')}</span>`).join('<br>')}
/* 테두리 종류 — 위력과 방어 위력이 둘 다 있으면 반반(mix) */
const edgeOf=(D,t)=>{const h=x=>(D||[]).some(y=>y.t===x&&y.b>0);return h('atk')&&h('def')?'mix':t==='atk'||t==='def'||t==='curse'?t:'sup'};
/* 드로우나 불씨를 늘 주는 공격 · 방어 카드는 아래쪽이 지원 색 (조건이 맞아야 주는 카드는 제외 · 망치 돌리기는 둘 중 하나를 반드시 줌) */
const edgeKind=id=>{const d=CARDS[id],k=edgeOf(d.d,d.type);return(k==='atk'||k==='def')&&(d.draw>0||d.gainE>0||id==='e_spin')?k==='atk'?'as':'ds':k};
const edgeLabel=(k,t)=>({mix:'공격 · 방어',as:'공격 · 지원',ds:'방어 · 지원'})[k]||TYPE_LABEL[t];
function facesHTML(id,costBlock,inst,n=1){
  const d=CARDS[id],nm=cardName(id,inst)+(n>1?` ×${n}`:'');const long=false;
  const txt=kwDeco(cardLines(d,inst,id),d.kw);const dense=false;
  const tl=(RAR_LABEL[d.rar]?`${RAR_LABEL[d.rar]} · ${edgeLabel(edgeKind(id),d.type)}`:edgeLabel(edgeKind(id),d.type));
  /* 연계로 사라지는 대가는 앞면 글에 줄을 그음 */
  const cut=id==='gasp'&&liveCard(inst)&&(link2Of(id)||[])[3]&&link2Of(id)[3].nodisc,fx=kwDeco(frontOf(d),d.kw);
  return`<div class="lift"><div class="inner">
    <div class="face front${typeof FUSE_ALL!=='undefined'&&FUSE_ALL.has(id)?' fuse':''} r-${d.rar} gr-${cardGrade(id)||(d.rar==='ult'?'unique':'none')} t-${d.type} k-${edgeKind(id)}">${costBlock}${(w=>w>1?`<div class="cwt" title="가중치 ${w}">${wtPoly(w)}<b>${w}</b></div>`:'')(typeof cardWeight==='function'?cardWeight({id}):0)}<div class="cname${long?' long':''}"><span>${nm}</span></div><div class="art">${artImg(id)}</div>${(fv=>`<div class="ctext${fv?' hasv':''}"><div><div class="cfx">${cut?fx.replace('한 장 버리고','<s>한 장 버리고</s>'):fx}</div>${fv?`<div class="cvals">${fv}</div>`:''}</div></div>`)(frontVals(id,inst))}<div class="ctype">${tl}</div><div class="marks"></div></div>
    <div class="face back${typeof FUSE_ALL!=='undefined'&&FUSE_ALL.has(id)?' fuse':''} r-${d.rar} gr-${cardGrade(id)||(d.rar==='ult'?'unique':'none')} t-${d.type} k-${edgeKind(id)}"><div class="bname">${nm}</div><div class="btext${dense?' dense':''}"><div>${txt}</div></div>${backFoot(id)}${flavLine(id)}</div>
  </div></div>`;
}
/* 카드 앞면 주사위 — 전투 중이면 예상 피해 범위와 적중률을 함께 표시 */
function diceRowHTML(id,inst){
  const d=CARDS[id];if(!d.d||!d.d.length)return'';
  const C=S.C,live=inst&&C&&!C.over&&C.hand&&C.hand.includes(inst)&&S.screen==='combat';
  const g=[];for(const x of d.d){const l=g[g.length-1];if(l&&l.t===x.t&&l.a===x.a&&l.b===x.b)l.n++;else g.push({...x,n:1})}
  const lead=d.d.find(x=>x.t==='atk'||x.t==='def'),lvSh=lead&&lead.t==='atk'?1/lvCount(id,inst,'atk'):0;
  return g.map(x=>{let p='';
    if(live&&S.screen==='combat'){
      if(x.t==='atk'){const v=pPreview(inst,x,lvSh);p=`<span><em>${v.lo}~${v.hi}</em> · 적중 ${v.ch}%</span>`}
      else if(x.t==='def'){const f=v=>Math.round(v*(pt('defUp')?1.25:1)*(pt('defDown')?.75:1));p=`<span><em>+${f(x.a)}~${f(x.b)}</em></span>`}
      else{const room=Math.max(0,EVA_DICE_CAP-C.evaB);p=`<span>적중 ${eHit(C.E)}→<em>${eHit(C.E,0,Math.min(x.b,room))}%</em></span>`}}
    if(!p)return'';
    return`<div class="dz ${x.t}"><b>${x.t==='atk'?'예상 피해':x.t==='def'?'방어도':'적 적중'}${x.n>1?` ×${x.n}`:''}</b>${p}</div>`}).join('');
}
function staticCard(id,showBack,inst){
  const d=CARDS[id],lt=0;
  let cb;
  if(d.unplayable)cb='<div class="cost none"></div>';
  else cb=`<div class="cost${lt?' down':''}"><b>${Math.max(0,(d.cost||0)-lt)}</b></div>`;
  return`<div class="scard${showBack?' flipped':''}" tabindex="0" role="button" aria-label="${cardName(id,inst)}: ${d.text.replace(/\n/g,' ')}">${facesHTML(id,cb,inst)}</div>`;
}
/* 휴대폰 가로: 패는 아래가 화면 밖이라, 누른 카드 한 장만 올림. 다시 누르면 내려감 */
function raiseCard(el){handEls.forEach(x=>{if(x!==el&&x._up){x._up=0;x.classList.remove('flipped')}});el._up=!el.classList.contains('flipped');layoutHand()}
function flipCard(el){if(REDUCED){el.classList.toggle('flipped');return}if(el.classList.contains('turning'))return;el.classList.add('turning');setTimeout(()=>el.classList.toggle('flipped'),150);setTimeout(()=>el.classList.remove('turning'),310)}
/* 앞면 글이 넘치면 효과 문장을 한 줄로 줄임 */
function fitFront(root){if(!root)return;root.querySelectorAll('.ctext.hasv').forEach(t=>{if(!t.clientHeight)return;t.classList.remove('fit','fit2');if(t.scrollHeight>t.clientHeight+1){t.classList.add('fit');if(t.scrollHeight>t.clientHeight+1)t.classList.add('fit2')}})}
function bindStatic(root){fitFront(root);root.querySelectorAll('.scard').forEach(el=>{const f=()=>flipCard(el);el.addEventListener('click',f);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})})}
/* 같은 카드는 한 뭉치로 묶음 (찌르기 ×2) — 뭉치는 한 번에 모두 사용, 행동 포인트도 장수만큼 줄어듦 */
function stackKey(c){const C=S.C;return[c.id,(c.mods||[]).join(','),c.temp?'t':'',C.seal&&C.seal[c.uid]?'s'+C.seal[c.uid]:'',C.brand&&C.brand.includes(c.uid)?'b':'',c.w||''].join('|')}
/* 뭉치 합성 (임시) — 같은 카드 3장이 패에 모이면 합성 카드로 바뀜 */
const FUSE={hm_spin:{n:3,into:'hf_spin'},hm_lift:{n:3,into:'hf_big'},hm_throw:{n:3,into:'hf_inert'},hm_drop:{n:3,into:'hf_heavy'},ms_split:{n:3,into:'f_ryeo'},ms_flash:{n:3,into:'f_dae'},ms_kendo:{n:3,into:'f_shin'},ms_kendo2:{n:3,into:'f_yeon'},sp_push:{n:3,into:'sp_zone'},sp_first:{n:3,into:'sp_tri'},sp_focus:{n:3,into:'sp_pierce'},sp_swirl:{n:3,into:'sp_wave'}};
/* 연속절단: 코스트 1 + 합성 뒤 패에 남는 다른 카드 수 */
const fuseCost=into=>into==='f_yeon'?1+Math.max(0,S.C.hand.length-3):(CARDS[into].cost||0);
const fusionOpen0=()=>!!(S.run&&(S.run.fuseOpen||['ms','msP','msH'].some(k=>S.run[k]&&S.run[k].step>=5)));
/* 합성: 무기 카드 25회(다섯째 단계)에 한꺼번에 열림 */
const fuseOk=id=>!!(S.run&&FUSE[id]&&(S.run.train||fusionOpen0()));
const fusionOpen=()=>!!(S.run&&Object.keys(FUSE).some(fuseOk));
function handStacks(){const C=S.C,m=new Map();for(const c of C.hand){const k=stackKey(c);if(!m.has(k))m.set(k,[]);m.get(k).push(c)}
  const out=[];for(const[key,cards]of m){const f=S.screen==='combat'&&fuseOk(cards[0].id)&&FUSE[cards[0].id];
    if(f&&cards.length>=f.n&&!(cards[0].mods||[]).length&&!cards[0].temp){out.push({key:key+'|F',cards:cards.slice(0,f.n),fuse:f.into});if(cards.length>f.n)out.push({key,cards:cards.slice(f.n)})}
    else out.push({key,cards})}
  return out}
const fuseCanPlay=into=>{const C=S.C;return C.phase==='player'&&!C.over&&C.energy>=fuseCost(into)};
const stackOf=uid=>{for(const[k,el]of handEls){if(el._uids&&el._uids.includes(uid))return el}return null};
function renderHand(){
  const C=S.C,hand=$('#hand'),st=handStacks(),keys=new Set(st.map(x=>x.key));
  for(const[k,el]of handEls)if(!keys.has(k)){el.remove();handEls.delete(k)}
  st.forEach(({key,cards,fuse})=>{
    const c=cards[0],n=cards.length,html=fuse?facesHTML(fuse,`<div class="cost"><b>${fuseCost(fuse)}</b></div>`,null,1):facesHTML(c.id,costHTML(c),c,n),sig=html;
    let el=handEls.get(key);
    if(!el){el=document.createElement('div');el.className='card';el.dataset.key=key;el._sig='';
      const o=L[S.orient];el.style.transform=`translate(${o.W-120}px,${o.H+40}px) rotate(10deg)`;
      hand.appendChild(el);handEls.set(key,el);bindCard(el,key);}
    el._uids=cards.map(x=>x.uid);el._fuse=fuse||null;
    if(el._sig!==sig){el._sig=sig;el.innerHTML=html}
    else if(!fuse){const cb=el.querySelector('.cost');const tmp=document.createElement('div');tmp.innerHTML=costHTML(c);cb.replaceWith(tmp.firstChild);
      const dr=el.querySelector('.dicerow');if(dr)dr.innerHTML=diceRowHTML(c.id,c)}
    el.classList.toggle('stack',n>1);el.classList.toggle('fused',!!fuse);el.dataset.n=n;el.classList.toggle('wk',!fuse&&CARDS[c.id].type==='atk'&&(C.pWkF||0)>(C.pStr||0));
    const why=C.phase==='player'&&!C.over?(fuse?(fuseCanPlay(fuse)?null:'x'):canPlay(c)):'x';
    el.classList.toggle('cant',!!why&&C.phase==='player');
    {const ty=(fuse?CARDS[fuse]:CARDS[c.id]).type,gt=why?'':({atk:'atk',def:'def'}[ty]||'sup');if(gt){if(el.dataset.gl!==gt)el.dataset.gl=gt}else if(el.dataset.gl)delete el.dataset.gl;}
    const marks=[];
    if(C.seal[c.uid])marks.push(`<span class="mark seal">봉인 ${C.seal[c.uid]}</span>`);
    if(C.brand.includes(c.uid))marks.push(`<span class="mark brand">낙인</span>`);
    if(c.temp)marks.push(`<span class="mark temp">복제</span>`);
    {const lg=fuse?'':linkGlow(c),kd=edgeKind(fuse||c.id);if(el.dataset.k!==kd)el.dataset.k=kd;if(lg&&!el.classList.contains(lg)){el.classList.add('lk-pop');setTimeout(()=>el.classList.remove('lk-pop'),1000)}el.classList.toggle('lk-on',lg==='lk-on');el.classList.toggle('lk-deep',lg==='lk-deep')}
    {const pk=C.select&&C.select.pick?cards.filter(x=>C.select.pick.includes(x.uid)).length:0;if(pk)marks.push(`<span class="mark temp">버림 ${pk}</span>`);el.classList.toggle('picked',pk>0);const src=!!C.select&&C.select.src!=null&&cards.some(x=>x.uid===C.select.src);if(src)marks.push('<span class="mark temp">사용 중</span>');el.classList.toggle('tosrc',src&&n===1);if(C.select)el.classList.remove('cant')}
    el.querySelector('.marks').innerHTML=marks.join('');
    el.classList.toggle('sealed',!!C.seal[c.uid]);
  });
  hand.classList.toggle('tossing',!!(C.select&&(C.select.pick||[]).length));
  fitFront(hand);requestAnimationFrame(layoutHand);
}
function handPos(i,n){
  const o=L[S.orient],cw=16.8*o.cfs,ch=23.6*o.cfs,mid=(n-1)/2,off=i-mid;
  /* 겹친 카드 뭉치 — 부채꼴로 겹쳐 펼치고, 마우스를 올린 카드만 앞으로 나옴 */
  if(S.orient==='land'){
    /* V3.7.15.10 오른쪽 아래가 턴 종료 너비로 줄어 — 패를 체력창과 그 사이 가운데로 옮겨 체력창을 덮지 않게 */if(L.low){/* 휴대폰 가로: 체력창과 턴 종료 사이. 아래쪽은 화면 밖으로 내려 두고 누르면 올라옴 */const v=k=>parseFloat(stage.style.getPropertyValue(k))||0,l=v('--sl')+LOW_L+14,r=o.W-v('--sr')-LOW_R-14,sp=n>1?Math.min(cw*.92,(r-l-cw)/(n-1)):0;return{x:(l+r)/2-cw/2+off*sp,y:o.H-LOW_PEEK+Math.min(26,off*off*2),r:off*Math.min(2.4,14/Math.max(1,n))}}
    const hw=760-(UIZ-1)*300+Math.min(400,o.W-1600)*.6,hc=o.W/2+70*UIZ,sp=n>1?Math.min(cw*.98,(hw-cw)/(n-1)):0,rr=Math.min(4,24/Math.max(1,n));
    return{x:hc-cw/2+off*sp,y:o.H-ch*1.12-12+off*off*2.2,r:off*rr};
  }
  const sp=n>1?Math.min(cw*.92,(Math.min(o.W,1160)-40-cw)/(n-1)):0,rr=Math.min(5,30/Math.max(1,n));
  return{x:o.W/2-cw/2+off*sp,y:handPortY()+Math.min(60,off*off*3),r:off*rr};
}
function layoutHand(){
  const C=S.C;if(!C)return;
  const st=handStacks(),n=st.length;
  st.forEach(({key},i)=>{const el=handEls.get(key);if(!el||el.classList.contains('dragging')||el.classList.contains('zoom'))return;
    const p=handPos(i,n);if(L.low&&el._up){/* 누른 카드는 올라와 전체가 보임 */const o=L.land;p.y=o.H-23.6*o.cfs-10;p.r=0;el.style.transform=`translate(${p.x}px,${p.y}px)`;el.style.zIndex=40;return}el.style.transform=`translate(${p.x}px,${p.y-(el.classList.contains('picked')?28:0)}px) rotate(${p.r}deg)`;el.style.zIndex=10+i;});
}
/* 뭉치는 묶음 표시 — 쓰면 1장만 나가고 나머지는 패에 남음 */
async function playStack(uids){return playCard(uids[0])}
async function playFused(uids,into){
  const C=S.C;if(!fuseCanPlay(into)||S.busy)return;
  const cards=uids.map(u=>C.hand.find(x=>x.uid===u)).filter(Boolean);if(cards.length<uids.length)return;
  /* 합성 고유 카드: 재료 3장은 2턴 동안 패에서 제외, 그 뒤 버린 패로 돌아옴 */
  for(const c of cards){C.hand.splice(C.hand.indexOf(c),1);(C.lockDisc=C.lockDisc||[]).push({c,t:C.turn+3})}
  const f={uid:UID++,id:into,mods:[],fusedTmp:true};C.hand.push(f);
  clog(`합성: ${CARDS[cards[0].id].name} ${cards.length}장 → 「${CARDS[into].name}」`,'h');toast('합성',`「${CARDS[into].name}」`);
  try{await playCardRaw(f.uid,{noTick:true})}catch(e){console.error(e);clog('오류: '+e.message,'e')}finally{S.busy=false}
  for(const a of[C.disc,C.exh,C.hand]){const i=a.indexOf(f);if(i>=0)a.splice(i,1)}
  
  if(S.C===C&&!C.over&&!C.dead&&S.run.hp>0)await apTick((CARDS[into].ap||1)*(C.lastStorm?2:1));
  if(S.C&&!S.C.over)renderCombat();
}
let drag=null;const SCROLL_PAST=40;/* 글 끝을 지나 이만큼(무대 px) 더 끌면 카드를 듦 */
function bindCard(el,key){
  const first=()=>{const C=S.C;return C&&el._uids?C.hand.find(x=>x.uid===el._uids[0]):null};
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag)el.classList.add('hover')});
  el.addEventListener('pointerleave',()=>el.classList.remove('hover'));
  el.addEventListener('pointerdown',e=>{
    if(drag&&(!document.contains(drag.el)||drag.el===el)){drag=null;gapLift(null)}
    if(e.button>0||drag)return;
    const C=S.C;if(!C||C.over)return;
    const c=first();if(!c)return;
    if(C.select&&!C.select.type){doSelect(c);return}
    const sel=!!C.select;
    drag={el,sel,sx:e.clientX,sy:e.clientY,moved:false,zoomed:el.classList.contains('zoom')};
    /* 길게 누르기: 끌지 않고 그 자리에서 길게 누르면 카드가 확대되어 화면 정중앙에 놓임 */
    if(!drag.zoomed)drag.lp=setTimeout(()=>{if(drag&&drag.el===el&&!drag.moved){drag.long=true;zoomCard(el,true)}},450);
    try{el.setPointerCapture(e.pointerId)}catch(err){}
  });
  el.addEventListener('pointermove',e=>{
    if(!drag||drag.el!==el)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(drag.sel){if(Math.hypot(dx,dy)>12)clearTimeout(drag.lp);return}
    /* 뒤집힌 카드의 긴 글: 카드 안에서는 글을 넘기고, 손가락이 카드 밖으로 나가거나 글 끝을 지나 더 끌면 카드를 듦 */
    if(el.classList.contains('flipped')&&!drag.moved){const bt=el.querySelector('.btext'),k=S.scale||1,max=bt?bt.scrollHeight-bt.clientHeight:0,to=(drag.st0==null?bt&&bt.scrollTop:drag.st0)-dy/k,q=el.getBoundingClientRect(),out=e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom||to<-SCROLL_PAST||to>max+SCROLL_PAST;
      if(max>2&&Math.abs(dy)>4&&!out){if(drag.st0==null)drag.st0=bt.scrollTop;bt.scrollTop=drag.st0-dy/(S.scale||1);drag.scrolled=true;clearTimeout(drag.lp);return}}
    if(!drag.moved&&Math.hypot(dx,dy)>5){drag.moved=true;combatSound.play('lift');clearTimeout(drag.lp);drag.single=!el._fuse&&(el._uids||[]).length>1;if(drag.long||drag.zoomed)showDragInfo(first());if(el.classList.contains('zoom'))zoomCard(el,false);el.classList.add('dragging');el.classList.toggle('single',drag.single);el.classList.remove('hover');{const c0=first();if(c0&&S.C.phase==='player'&&!S.busy)gapLift(el._fuse&&!drag.single?el._fuse:c0.id)}}
    if(!drag.moved)return;
    const o=L[S.orient],cw=16.8*o.cfs,ch=23.6*o.cfs;const pt=stageXY(e);
    el.style.transform=`translate(${pt.x-cw/2}px,${pt.y-ch*.55}px) rotate(0deg)`;
    const C=S.C,c=first(),fz=el._fuse&&!drag.single,dual=hamDual(fz?el._fuse:c&&c.id);let self=!fz&&selfCard(c);
    let tf=null,hot=null;drag.hs=false;if(dual&&myBarAt(e.clientX,e.clientY)){hot=myBar();self=true;drag.hs=true}else if(self&&myBarAt(e.clientX,e.clientY))hot=myBar();else{const h=foeBarAt(e.clientX,e.clientY);if(h){if(!self)tf=h.f;hot=h.el}}
    const can=c&&C.phase==='player'&&(fz?fuseCanPlay(el._fuse):!canPlay(c))&&!S.busy,ok=!!hot&&can;
    drag.tf=tf;drag.ok=ok;drag.hit=!!hot;
    el.classList.toggle('armed',ok);{$('#enemy').classList.toggle('target',ok&&!self);dropGlow(can?(self?'self':'foe'):null,ok?hot:null);
      const ff=!self&&!fz&&can?tf:null;
      const pk=ff?c.uid+'|'+(drag.single?1:(el._uids||[]).length)+'|'+foes().indexOf(ff):'';if(drag.pk!==pk){drag.pk=pk;hpPreview(ff?c:null,drag.single?1:(el._uids||[]).length,ff)}}
  });
  const up=e=>{
    if(!drag||drag.el!==el)return;
    const d=drag;drag=null;clearTimeout(d.lp);gapLift(null);showDragInfo(null);hpPreview(null);dropGlow(null);el.classList.remove('dragging','armed','single');$('#enemy').classList.remove('target');
    if(!d.moved){if(d.scrolled)return;if(d.long&&!d.zoomed)return;if(d.zoomed){zoomCard(el,false);return}if(d.sel){const c=first();if(c&&e.type==='pointerup')doSelect(c);return}if(L.low)raiseCard(el);flipCard(el);return}
    const C=S.C;
    if(e.type==='pointerup'&&d.ok&&C&&C.phase==='player'&&!S.busy&&!C.over){if(d.tf&&d.tf!==C.E)setTarget(d.tf);C.hamSelf=!!d.hs;if(el._fuse&&!d.single)playFused(el._uids.slice(),el._fuse);else playStack(d.single?el._uids.slice(0,1):el._uids.slice())}
    else{layoutHand();/* 내려고 놓은 것(대상 위 · 카드 반 장 넘게 위로)만 — 제자리에 도로 놓은 것은 조용히 */
      if(e.type==='pointerup'&&C&&C.phase==='player'&&!S.busy&&!C.over&&(d.hit||(d.sy-e.clientY)/(S.scale||1)>11.8*L[S.orient].cfs)){const c=first(),fz=el._fuse&&!d.single;if(c)denyTip(el,fz?(fuseCanPlay(el._fuse)?null:'불씨가 부족합니다'):canPlay(c))}}
  };
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
/* 못 내는 카드를 놓았을 때 이유 한 줄 — 불씨 부족은 불씨 칸이 흔들리며 체력창 위에, 나머지는 돌아온 카드 위에 */
let denyT=0;
function denyTip(el,why){if(!why)return;document.querySelectorAll('.denytip').forEach(x=>x.remove());clearTimeout(denyT);
  const o=L[S.orient],b=document.createElement('div');b.className='denytip';b.setAttribute('role','status');b.textContent=why;b.style.fontSize=Math.max(20,15/(S.scale||1))+'px';stage.appendChild(b);
  const w=b.offsetWidth,h=b.offsetHeight,orb=why==='불씨가 부족합니다'&&$('#ppanel .orb');let x,y;
  if(orb){/* 체력창 바로 위 오른쪽 — 체력 · 거리를 가리지 않게, 보관함 단추와 겹치면 그 위로 */const r=fbRect($('#ppanel')),q=$('#prepBtn'),k=q&&q.offsetWidth?fbRect(q):null;x=r.x+r.w-w;y=r.y-h-8;if(k&&x<k.x+k.w+6&&k.x<x+w&&y<k.y+k.h&&k.y<y+h)y=k.y-h-8;orb.classList.remove('nope');void orb.offsetWidth;orb.classList.add('nope')}
  else{const st=handStacks(),i=st.findIndex(s=>handEls.get(s.key)===el),p=handPos(Math.max(0,i),st.length);x=p.x+8.4*o.cfs-w/2;y=p.y-h-14}
  b.style.left=clamp(x,12,o.W-w-12)+'px';b.style.top=clamp(y,12,o.H-h-12)+'px';denyT=setTimeout(()=>b.remove(),1700)}
document.addEventListener('pointerdown',()=>document.querySelectorAll('.denytip').forEach(x=>x.remove()),true);
/* V30 드래그 중 예상 체력 — 상대 위에 올리면 공격 후 남을 체력 범위를 체력 막대에 보여 줌 */
function hpPreview(c,n,f){
  document.querySelectorAll('.hppv,.hppvt').forEach(x=>x.remove());
  const C=S.C;if(!c||!C||!f||!alive(f)||S.screen!=='combat')return;
  const d=CARDS[c.id],all=liveDice(c.id,c),lead=all.find(x=>x.t==='atk'||x.t==='def'),dice=all.filter(x=>x.t==='atk');if(!dice.length)return;
  const prev=C.E;C.E=f;let lo=0,hi=0,ch=100;
  const lvSh=lead&&lead.t==='atk'?1/Math.max(dice.length,lvCount(c.id,c,'atk')):0;/* 레벨 보정: 타수에 고르게 — 카드 숫자와 같은 타수로 */
  try{dice.forEach(x=>{const v=pPreview(c,x,lvSh);lo+=v.lo;hi+=v.hi;ch=v.ch})}catch(e){C.E=prev;return}
  const o=(()=>{try{return cardStrikeOpts(c)}catch(e){return{}}})();C.E=prev;
  lo*=n;hi*=n;const bl=o.pierce?0:(f.block||0);
  const aLo=Math.max(0,f.hp-Math.max(0,hi-bl)),aHi=Math.max(0,f.hp-Math.max(0,lo-bl));
  let bar=null;
  if(foes().length>1){const i=foes().indexOf(f);bar=document.querySelector(`#foefigs .ufoe[data-foe="${i}"] .fhp`)}
  if(!bar)bar=f===C.E?document.querySelector('#eplate .ebar'):null;if(!bar)return;
  const P=v=>clamp(v/f.maxHp*100,0,100);
  const seg=document.createElement('b');seg.className='hppv';seg.style.left=P(aLo)+'%';seg.style.width=(P(f.hp)-P(aLo))+'%';
  const sure=document.createElement('b');sure.className='hppv sure';sure.style.left=P(aHi)+'%';sure.style.width=(P(f.hp)-P(aHi))+'%';
  bar.append(seg,sure);
  const t=document.createElement('div');t.className='hppvt';
  t.innerHTML=`${f.hp} → <b>${aLo===aHi?aLo:`${aLo}~${aHi}`}</b>${aLo<=0?(aHi<=0?' <em>처치</em>':' <em>처치 가능</em>'):''} · 적중 ${ch}%${dice.length*n>1?` · ${dice.length*n}회`:''}`;
  bar.after(t);
}
function showDragInfo(c){let el=$('#dragInfo');if(!c){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='dragInfo';$('#stage').appendChild(el)}
  const d=CARDS[c.id];el.innerHTML=`<b>${cardName(c.id,c)}</b>${d.text.replace(/\n/g,' · ')}`}
const LOW_L=300,LOW_R=200;/* 휴대폰 가로: 왼쪽 체력창 · 오른쪽 버튼 너비 (css .low와 같은 값) */
const ZOOM_FS={get land(){return L.low?(L.land.H-34)/23.6:26.5},port:33};
function zoomCard(el,on){
  if(on)
  handEls.forEach(x=>{if(x!==el&&x.classList.contains('zoom')){x.classList.remove('zoom')}});
  if(on){/* 확대 크기는 한 가지 (ZOOM_FS) — 내 카드와 적 카드가 같음. 세로에서 패는 17 크기로 그려지므로 그 크기 기준으로 가운데를 잡음 */const o=L[S.orient],fs=parseFloat(getComputedStyle(el).fontSize)||o.cfs,cw=16.8*fs,ch=23.6*fs,k=ZOOM_FS[S.orient]/fs;
    el.classList.add('zoom');el.classList.remove('hover');el.style.zIndex=60;
    el.style.transform=`translate(${o.W/2-cw/2}px,${o.H/2-ch/2-(L.low?0:S.orient==='land'?20:120)}px) scale(${k})`}
  else{el.classList.remove('zoom');layoutHand()}
}
/* 버리기 — 카드 효과로 버린 장수는 이번 턴·이번 전투 동안 셈 */
function tossCards(list){const C=S.C;let played=false;for(const c of list){const i=C.hand.indexOf(c);if(i<0)continue;if(!played){combatSound.play('discard');played=true}C.hand.splice(i,1);C.disc.push(c);C.tossed=(C.tossed||0)+1;C.tossTurn=(C.tossTurn||0)+1;if(pt('focus')){if(C.focusT!==C.turn){C.focusT=C.turn;C.focusP=0}C.focusP=Math.min(50,C.focusP+5)}}renderCombat()}
/* 버릴 카드를 고르는 카드 — 내기 전에 먼저 고름 (취소 가능) */
const TOSS_ASK={gasp:{max:1,min:1},tidy:{max:3,min:1}};
async function tossAsk(c){const C=S.C,a=TOSS_ASK[c.id];C.tossPre=null;if(!a)return true;
  const lk=c.id==='gasp'&&link2Of(c.id);if(lk&&lk[3].nodisc)return true;
  if(C.hand.length<2)return true;
  const list=await tossSelect(a.max,CARDS[c.id].name,a.min,c.uid);
  if(!list||S.C!==C||C.over||!C.hand.includes(c)||canPlay(c))return false;C.tossPre=list.map(x=>x.uid);return true}
/* 고르기를 열고 고른 카드들을 돌려줌. src = 지금 내는 카드(못 고름, 있으면 취소 가능) */
function tossSelect(max,label,min,src){const C=S.C,n=C.hand.filter(x=>x.uid!==src).length;if(!n)return Promise.resolve([]);
  max=Math.min(max,n);min=Math.min(min||0,n);
  if(SET.auto)return Promise.resolve(tossAuto(max,min,src));
  return new Promise(res=>{C.select={type:'toss',max,min,label,src,pick:[],done:res};S.busy=false;renderCombat()})}
/* AUTO: 지금 못 내는 카드 가운데 약한 것부터. 궁극기 · 합성 카드 · 숙련도 카드는 다른 카드가 없을 때만 */
function tossAuto(max,min,src){const C=S.C,v=c=>{const d=CARDS[c.id],pw=(d.d||[]).reduce((n,x)=>n+(x.a+x.b)/2,0);return(/^u_/.test(c.id)||d.ult?1e6:0)+(FUSE[c.id]||d.rar==='mastery'?1e5:0)+(d.cost||0)*1000+pw};
  const all=C.hand.filter(x=>x.uid!==src).sort((a,b)=>v(a)-v(b)),out=all.filter(x=>v(x)<1e5&&canPlay(x)).slice(0,max);
  for(const x of all)if(out.length<min&&!out.includes(x))out.push(x);return out}
async function pickToss(max,label,min){const C=S.C;let list;
  if(C.tossPre){list=C.hand.filter(x=>C.tossPre.includes(x.uid));C.tossPre=null}else list=await tossSelect(max,label,min);
  S.busy=true;if(!list.length)return 0;tossCards(list);clog(`${label}: ${list.length}장 버림`);return list.length}
const tossNeed=()=>{const s=S.C.select;return s.type==='discard'?{n:overHand(),min:overHand()}:{n:s.max,min:s.min||0}};
function finishToss(){const C=S.C,s=C&&C.select;if(!s||s.type!=='toss')return;const list=C.hand.filter(x=>s.pick.includes(x.uid));if(list.length<(s.min||0))return;C.select=null;renderCombat();s.done(list)}
function cancelToss(){const C=S.C,s=C&&C.select;if(!s||s.src==null)return false;C.select=null;renderCombat();s.done(null);return true}
const finishPick=()=>S.C.select.type==='discard'?finishDiscard():finishToss();
/* 패 초과 버림도 고른 뒤 확인을 눌러야 버려짐 */
const overHand=()=>{const C=S.C,fz=fusionOpen()?handStacks().filter(x=>x.fuse).length*2:0;return Math.max(0,C.hand.length-fz-MAX_HAND)};
function finishDiscard(){const C=S.C,s=C&&C.select;if(!s||s.type!=='discard'||(s.pick||[]).length<overHand())return;for(const c of C.hand.filter(x=>s.pick.includes(x.uid))){C.hand.splice(C.hand.indexOf(c),1);C.disc.push(c);clog(`패 초과: 「${CARDS[c.id].name}」 버림`)}C.select=null;$('#prompt').hidden=true;renderCombat()}
/* 고르기: 한 번 누르면 고르고, 1장만 버릴 때는 다른 카드를 누르면 바뀌고 두 번 누르면 바로 버림. 같은 뭉치는 누를 때마다 1장씩 더 고름 */
function togglePick(c,max){const s=S.C.select,pk=s.pick=s.pick||[],same=S.C.hand.filter(x=>x.uid!==s.src&&stackKey(x)===stackKey(c));if(!same.length)return;
  const on=same.filter(x=>pk.includes(x.uid)),free=same.find(x=>!pk.includes(x.uid)),t=Date.now(),k=stackKey(c);
  if(max===1){if(on.length){if(s.tapK===k&&t-s.tapT<400)return finishPick();s.pick=[]}else s.pick=[free.uid];s.tapK=k;s.tapT=t;return}
  if(free&&pk.length<max)pk.push(free.uid);else if(on.length)pk.splice(pk.indexOf(on[on.length-1].uid),1);else toast('버림',`${max}장까지 고를 수 있습니다`)}
function doSelect(c){
  const C=S.C;if(!C.select)return;
  if(C.select.type==='toss'||C.select.type==='discard')togglePick(c,tossNeed().n);
  renderCombat();
}
function showSelectPrompt(){
  const C=S.C,p=$('#prompt');
  p.classList.remove('tossp');p.style.top='';
  if(C&&C.select&&(C.select.type==='toss'||C.select.type==='discard')){const s=C.select,q=tossNeed();p.hidden=false;p.classList.add('tossp');
    {const n=(s.pick||[]).length,can=s.src!=null;
     p.innerHTML=`<span>${s.type==='discard'?`패가 ${MAX_HAND}장을 넘었습니다 · ${q.n}장을 골라 버립니다`:`${s.label} · 버릴 카드를 ${q.n>1?`${q.n}장까지 `:''}고릅니다`}</span>${can?'<button class="plate-btn" id="tossCancel">취소</button>':''}<button class="plate-btn tossgo" id="tossGo"${n<q.min?' disabled':''}>버리기 ${n}/${q.n}</button>`;
     $('#tossGo').onclick=e=>{e.stopPropagation();finishPick()};if(can)$('#tossCancel').onclick=e=>{e.stopPropagation();cancelToss()}}
    /* 카드를 가리지 않게 패 바로 위(세로는 내 체력 칸 위)에 */
    const st=stage.getBoundingClientRect(),y=S.orient==='port'?($('#ppanel').getBoundingClientRect().top-st.top)/S.scale:L.low?L.land.H-LOW_PEEK-10:L.land.H-23.6*L.land.cfs*1.12-44;
    p.style.top=(y-14)/UIZ-p.offsetHeight+'px'}
  else if(C&&C.select){p.hidden=false;p.innerHTML=`복제할 카드를 패에서 고른다 <button class="plate-btn" id="selCancel">취소</button>`;$('#selCancel').onclick=()=>{C.select=null;p.hidden=true;renderCombat()}}
  else p.hidden=true;
}

