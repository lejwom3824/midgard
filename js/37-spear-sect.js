"use strict";
/* ================= 노르드교 창비무파 · 흐름 · 일창필살 · 적 패 표시 (새 기획서 12월 20일) =================
   창비무파: Lv65, 해금되지 않아 Lv25 기준, 체력만 Lv65 기준 · 기본 체력 1000 · 덱 무영창 2 관천창 2 파진격 1 백화난창 1 회룡퇴 1
   흐름: 공격 적중 시 +1, 턴당 최대 2회 · 흐름 6이 되면 일창필살이 패에 생김(흐름 6 소모, 쓸 때까지 패에 남음) — 나와 적 같은 규칙
   대련에서 일창필살을 맞음: 체력 1에서 멈춘 뒤 회복, 살아남은 것으로 치고 창 사건 ult 칸으로
   적 패 표시: 적 머리 위에 다음에 낼 카드 한 장만 앞면, 나머지는 겹친 뒷면 · 뽑을 때 날아와 겹침 · 낼 때 가운데에서 앞면을 크게 보여 줌 */
ENEMY.spearSect={name:'노르드교 창비무파',tier:'normal',lv:65,hp1:75,acc:70,eva:30,ap:[4,6],art:'cultist',nord:1,flowUlt:'일창필살',
  deck:{'무영창':2,'관천창':2,'파진격':1,'백화난창':1,'회룡퇴':1},
  passives:[['제한','해금되지 않아 Lv25 기준 · 체력만 Lv65 기준 · 카드 위력 제한됨'],['흐름','공격 적중 시 +1 (턴당 최대 2회) · 흐름 6이 되면 일창필살이 패에 생김']]};
MID1.spearSect={lv:25,hpLv:65,hp:1000,acc:70,eva:30};
ENEMY_IMG.spearSect=ENEMY_IMG.cultist;if(typeof IMG_EYES!=='undefined'&&IMG_EYES.cultist)IMG_EYES.spearSect=IMG_EYES.cultist;
Object.assign(ACT,{
  '무영창':{k:'atk',d:[A(80,110)],cost:1,sure:1,lim:'400~550',desc:'회피 불가 · 제한됨 (원래 위력 400~550)'},
  '회룡퇴':{k:'atk',d:[A(60,80)],cost:1,lim:'300~400',desc:'적중 시 대상 남은 거리 +2 · 제한됨 (원래 위력 300~400)',
    fx:async hit=>{if(!hit)return;const E=S.C.E;if(E&&E.apMax>0){E.ap+=2;clog(`${E.name}: 회룡퇴 — 남은 거리 +2`,'e')}}},
  '파진격':{k:'atk',d:[A(130,170)],cost:2,shatter:1,lim:'650~850',desc:'파쇄 · 제한됨 (원래 위력 650~850)'},
  '관천창':{k:'atk',d:[A(180,240)],cost:2,lim:'900~1200',desc:'제한됨 (원래 위력 900~1200)'},
  '백화난창':{k:'atk',d:[A(45,60),A(45,60),A(45,60),A(45,60),A(45,60)],cost:3,lim:'225~300',desc:'5번 공격 · 제한됨 (원래 위력 225~300)'},
  '일창필살':{k:'atk',d:[A(1200,2000)],cost:4,ult:1,gen:1,spare:1,ultIf:()=>true,desc:'흐름 6이 되면 패에 생김',
    pre(){const C=S.C;C.spHp0=S.run.hp;C.spSpared=0},
    fx:async()=>{const C=S.C,r=S.run,i=C.atInfo;if(!(i&&i.ev1&&i.ev1.spar1))return;
      if(C.spSpared){await wait(700);r.hp=Math.max(1,Math.min(r.maxHp,C.spHp0||r.hp));fxAt('player','회복','heal');clog('일창필살을 맞고 살아남았다 · 체력 회복','h');renderCombat();await wait(500)}
      C.spEnd=1}},
});
/* 플레이어의 일창필살 — 덱에 넣는 카드가 아니라 흐름 6에서 패에 생김. 비급서를 읽어 위력 50% (1200~2000 → 600~1000) */
CARDS.u_spear={name:'일창필살',cost:4,type:'atk',rar:'ult',ult:1,keep:true,d:[A(600,1000)],text:'유일\n위력 600~1000\n흐름 6이 되면 패에 생김\n사용 후 소멸',flavor:''};

/* ---------- 흐름 ---------- */
function flowHit(E){const C=S.C,u=E&&ENEMY[E.key]&&ENEMY[E.key].flowUlt;if(!u||!C||C.over||!E.hand)return;
  if(E.flowT!==C.turn){E.flowT=C.turn;E.flowN=0}
  if(E.flowN>=2||E.hand.includes(u))return;
  E.flowN++;E.flow=(E.flow||0)+1;clog(`${E.name}: 흐름 ${E.flow}/6 (이번 턴 ${E.flowN}/2)`,'e');
  if(E.flow>=6){E.flow-=6;E.hand.push(u);E._genAt=Date.now();clog(`${E.name}: 흐름 6 — 「${u}」이(가) 패에 생김`,'e');toast('흐름',`「${u}」이(가) 패에 생겼다`);try{sfx('ult')}catch(e){}
    setTimeout(()=>{try{renderCombat();flowDropFx()}catch(e){}},30)}}
function pFlowHit(){const C=S.C,r=S.run;if(!C||C.over||!r||!r.ults||!r.ults.includes('u_spear'))return;
  if(C.pFlowT!==C.turn){C.pFlowT=C.turn;C.pFlowN=0}
  if(C.pFlowN>=2||C.hand.some(c=>c.id==='u_spear'))return;
  C.pFlowN++;C.pFlow=(C.pFlow||0)+1;clog(`흐름 ${C.pFlow}/6 (이번 턴 ${C.pFlowN}/2)`);
  if(C.pFlow>=6){C.pFlow-=6;C.hand.push({uid:UID++,id:'u_spear',temp:1});fxAt('player','일창필살','info');toast('흐름','「일창필살」이 패에 생겼다');clog('흐름 6 — 「일창필살」이 패에 생김','h');try{sfx('ult')}catch(e){}}}
if(typeof ST_SVG!=='undefined')ST_SVG.flow='<path d="M2 9c3-3 5-3 8 0s5 3 8 0 3-2 4-2"/><path d="M2 15c3-3 5-3 8 0s5 3 8 0 3-2 4-2"/>';
if(typeof STATUS_INFO!=='undefined')STATUS_INFO.push([/^흐름/,'공격 적중 시 +1 · 턴당 최대 2회 · 6이 되면 일창필살이 패에 생김']);

/* ---------- 일창필살 획득 · 대련 끝 ---------- */
{const _ug=ultGain;ultGain=function(name){if(name!=='일창필살')return _ug(name);const r=S.run;if(!r||r.mode!=='human')return;r.ults=r.ults||[];
    if(!r.ults.includes('u_spear')){r.ults.push('u_spear');clog('궁극기 「일창필살」을 버텼다 → 「일창필살」 획득','h')}}}
function spUltEnd(){const C=S.C,r=S.run,i=C&&C.atInfo;if(C)C.spEnd=0;if(!C||C.over||!(i&&i.ev1&&i.ev1.spar1))return;
  C.over=true;C.phase='over';S.busy=false;try{a2CombatEnd(C)}catch(e){}hideCombatUI();
  r.at={kind:'ev1',ev:i.ev1.ev,node:'ult',shown:1,hist:[]};r.next=null;save();transition(resumeAt)}
if(typeof EV1!=='undefined'&&EV1.spear)EV1.spear.nodes.ult={L:[['s','"...내 궁극을 사용하게 하다니 자네도 어지간히 강하구만... 내 비전을 가져가시게나"','창비무파'],['s','"뭘 그리 멀뚱히 서 있는 건가"','창비무파'],['s','"자네는 강해질 자격이 있다 이 말일세"','창비무파'],['y','창무의 비급서를 받았다'],['y','노르드교 가공된 창과 일창필살을 얻었다']],
  fx(r){spBookGive(r);spSpearGive(r);r.ults=r.ults||[];if(!r.ults.includes('u_spear'))r.ults.push('u_spear');r.flags.spSect=1},end:1};

/* ---------- 적 패 표시: 다음에 낼 카드 한 장만 앞면, 나머지는 겹친 뒷면 ---------- */
/* 적 카드 앞면 — 카드 틀은 하나(.scard), 크기만 다름: 적의 패 = 작게 · 낼 때 = 내 패와 같은 크기 · 눌러서 볼 때 = 크게 */
function foeFace(n,E){const a=ACT[n]||{},t=actType(n),ty=t==='sup'?'skill':t,ult=!!a.ult,nm=n.includes('-')?n.split('-').slice(1).join('-'):n;
  const pw=(a.d||[]).map(x=>`<div>${DIE_NAME[x.t]} 위력 <span class="rng${a.lim?' lim':''}">${eShown(n,E||S.C&&S.C.E,x)}</span></div>`).join('');
  return`<div class="scard fcz${ult?' fult':''}" style="--fk:${FK_COL[t]}"><div class="lift"><div class="inner"><div class="face front r-${ult?'ult':'none'} t-${ty} k-${edgeOf(a.d,t)}"><div class="cost"><b>${actCost(n,E)}</b></div><div class="cname"><span>${nm}</span></div><div class="art">${actArt(n)}</div><div class="ctext hasv"><div><div class="cvals">${pw||'—'}</div></div></div><div class="ctype">${(ult?'궁극기 · ':'')+edgeLabel(edgeOf(a.d,t),ty)}</div></div></div></div></div>`}
const FOE_HAND_SHOW=false;/* 적 패를 화면에 늘 띄우는 것은 보류 (소유자 12월 20일) — 적을 누르면 상태창에서 봄 */
function foeHandDraw(){const C=S.C,E=C&&C.E,box=$('#intent');if(!box)return;if(!FOE_HAND_SHOW){if(box.innerHTML)box.innerHTML='';return}if(!E||!alive(E)||!E.hand||E.noAct||E.key==='connector'){box.innerHTML='';return}
  const h=E.hand,now=Date.now();let k=-1;try{k=foePick(E)}catch(e){}let off=k<0;if(k<0)k=h.length-1;
  {const ui=h.findIndex(n=>ACT[n]&&ACT[n].ult&&(E.ultArmed===n||ACT[n].gen));if(ui>=0){k=ui;off=false}}/* 예고한 궁극기 · 생긴 카드가 다음에 나옴 */
  const el=E._drawAt?now-E._drawAt:9e9,dr=el<900&&!REDUCED,gen=E._genAt&&now-E._genAt<900&&!REDUCED;let html='';
  if(h.length){const n=h[k],a=ACT[n]||{},nm=n.includes('-')?n.split('-').slice(1).join('-'):n,backs=Math.min(h.length-1,7);
    html+=`<div class="fhw${dr?' drawin':''}" style="--el:${-Math.min(el,900)}ms">${Array.from({length:backs},(_,i)=>`<i class="fhb" style="--i:${i}"></i>`).join('')}<div class="fhn${off?' off':''}${gen&&a.gen?' genin':''}" data-n="${n}" style="--i:${backs};--gl:${gen?-(now-E._genAt):0}ms" role="button" aria-label="다음에 낼 카드 ${nm}">${foeFace(n,E)}</div></div>`}
  const fu=ENEMY[E.key]&&ENEMY[E.key].flowUlt;
  if(fu){const f=h.includes(fu)?0:Math.min(6,E.flow||0);html+=`<div class="fhfl" title="흐름 ${f}/6"><em>흐름</em>${Array.from({length:6},(_,i)=>`<i class="${i<f?'on':''}"></i>`).join('')}</div>`}
  box.innerHTML=html;
  const fn=box.querySelector('.fhn');if(fn)fn.onclick=e=>{e.stopPropagation();if(typeof drag!=='undefined'&&drag)return;try{foeCardZoom(fn.dataset.n)}catch(x){}}}
{const _re=renderEnemy;renderEnemy=function(){_re.apply(this,arguments);try{foeHandDraw()}catch(e){console.error(e)}}}
/* 명령: 총공세 — 처단을 준비한 에인헤랴르 앞에 처단 카드를 세워 둠 (처단을 쓸 때까지 남음, 누르면 크게 봄) */
function armCards(){const C=S.C;document.querySelectorAll('.kncard').forEach(x=>x.remove());if(!C||C.over||S.screen!=='combat')return;const n='명령 이행-처단',now=Date.now();
  figFoes().forEach((f,i)=>{if(!f.knight||!f.purgeArm||!alive(f))return;const box=f===C.E?$('#enemy'):document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`);if(!box)return;
    if(!f.purgeAt)f.purgeAt=now;const d=document.createElement('div'),el=now-f.purgeAt;d.className='kncard'+(el<500&&!REDUCED?' in':'');d.style.setProperty('--el',-el+'ms');d.setAttribute('role','button');d.setAttribute('aria-label','다음 공격 명령에 처단');d.innerHTML=foeFace(n,f);box.appendChild(d);
    d.onclick=e=>{e.stopPropagation();if(typeof drag!=='undefined'&&drag)return;try{foeCardZoom(n)}catch(x){}}})}
{const _rf=renderFoeFigs;renderFoeFigs=function(){const o=_rf.apply(this,arguments);try{armCards()}catch(e){console.error(e)}return o}}
/* 흐름 6: 물방울이 다음에 낼 카드 자리로 모임 */
function flowDropFx(){if(REDUCED)return;const box=$('#intent'),to=box&&box.querySelector('.fhn'),ps=box?[...box.querySelectorAll('.fhfl i')]:[];if(!to||!ps.length)return;
  const t=to.getBoundingClientRect(),tx=t.left+t.width/2,ty=t.top+t.height/2;
  ps.forEach((p,i)=>{const r=p.getBoundingClientRect(),d=document.createElement('i');d.className='ffdrop';d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';document.body.appendChild(d);
    d.animate([{transform:'none',opacity:1},{transform:`translate(${tx-r.left-r.width/2}px,${ty-r.top-r.height/2}px) scale(.5)`,opacity:.9}],{duration:480,delay:i*60,easing:'cubic-bezier(.5,0,.3,1)',fill:'both'}).finished.then(()=>d.remove(),()=>d.remove())})}
/* 낼 때: 카드가 적 앞에서 앞면을 크게 보여 준 뒤 사라짐 (궁극기는 궁극기 연출이 따로 있음) */
async function foePlayFx(n){const a=ACT[n];if(!a)return;const t=actType(n),ty=t==='sup'?'skill':t,o=L[S.orient];let z=$('#fcplay');if(z)z.remove();
  z=document.createElement('div');z.id='fcplay';z.style.left=o.ex+'px';z.style.top=(o.efeet-o.eh*.55)+'px';
  z.style.fontSize=o.cfs+'px';z.innerHTML=foeFace(n,S.C.E);/* 내 패의 카드와 같은 크기 */
  stage.appendChild(z);await wait(520);z.classList.add('out');setTimeout(()=>z.remove(),260)}
{const _ex=execAct;execAct=async function(name){const C=S.C,a=ACT[name];
    if(a&&!a.ult&&!REDUCED&&C&&!C.over&&C.E&&C.E.hand!==undefined){try{await foePlayFx(name)}catch(e){console.error(e)}}
    return _ex.apply(this,arguments)}}
/* 적의 흐름은 상태 칸에 표시 */
{const _fc=foeChipsOf;foeChipsOf=function(E){const out=_fc.apply(this,arguments);try{const fu=E&&ENEMY[E.key]&&ENEMY[E.key].flowUlt;if(fu&&Array.isArray(out)){const f=E.hand&&E.hand.includes(fu)?6:Math.min(6,E.flow||0);out.push(stChip('flow',`${f}/6`,`흐름 ${f}/6 · 공격 적중 시 +1 (턴당 최대 2회) · 6이 되면 일창필살이 패에 생김`,'steel'))}}catch(e){}return out}}
