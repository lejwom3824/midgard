"use strict";
/* ================= fx ================= */
/* 내 체력창 둘레의 자리 — 가로는 왼쪽 아래, 세로는 가운데 */
const plX=()=>S.orient==='land'?250+(parseFloat(stage.style.getPropertyValue('--ix'))||0):L.port.W/2,plY=()=>S.orient==='land'?L.land.H-300:L.port.H-820;
function fxAt(who,txt,cls){
  if(who==='player'&&cls==='info'&&typeof txt==='string'){try{if(SFX_BUFF_RE.test(txt))sfx('buff');else if(SFX_BAD_RE.test(txt))sfx('bad')}catch(e){}}
  const o=L[S.orient];let x,y;
  if(who==='enemy'){x=o.ex+(rnd()-.5)*90;y=o.efeet-o.eh*.55+(rnd()-.5)*50}
  else{if(S.orient==='land'){x=plX()-80+(rnd()-.5)*60;y=o.H-270+(rnd()-.5)*20}else{x=o.W/2+(rnd()-.5)*160;y=o.H-810}}
  /* 내 쪽 글자는 덱 · 보관함 단추에 가려지지 않게 그 위에 */
  if(who==='player'&&S.screen==='combat'){const tops=[$('#dockL'),$('#ppanel')].filter(d=>d&&!d.hidden&&d.offsetHeight).map(d=>d.getBoundingClientRect().top);if(tops.length){const top=(Math.min(...tops)-stage.getBoundingClientRect().top)/(S.scale||1);if(y>top-50)y=top-50}}
  const el=document.createElement('div');el.className='fnum '+(cls||'');el.textContent=txt;el.style.left=x+'px';el.style.top=y+'px';
  $('#fx').appendChild(el);setTimeout(()=>el.remove(),1150);
}
/* ================= 카드에서 숫자가 뜸 · 박자 · 강약 (V1.18.104.35) =================
   숫자: 낸 카드가 올라온 자리에서 위력 숫자가 돌다가(numSpin), 터지는 순간 맞은 자리에 멈춤(numLock) — 색은 그 카드 범위 안 높낮이, 크기는 강약
   박자: 즉발(기본) · 후 발동(CUT의 late — 지나간 뒤 틈, 그 뒤 벤 자리와 숫자) · 극 후 발동(정적 뒤 한 번에, 정적 동안 숫자 없음) · 쫘라락(판정은 한 번, 작은 숫자가 이어 뜨고 합계는 마지막)
   강약: 적 최대 체력 대비 피해 — 약 5% 미만 · 중 5~15% · 강 15% 이상 (impactEnemy) */
const BEAT_RAK=new Set(['e_anat','h_crush','e_crush']),BEAT_GEUK=new Set(['hf_heavy']),BEAT_AFTER=[100,50,100,180];
const BEAT_RAK_FOE=new Set([...BEAT_RAK].map(id=>CARDS[id]&&CARDS[id].name).filter(Boolean));
const rakCount=n=>clamp(Math.round(n/28),3,10);
let NUM_SP=null;
function numSpinStop(){if(NUM_SP){clearInterval(NUM_SP.t);NUM_SP.el.remove();NUM_SP=null}}
function numSpin(o){numSpinStop();if(REDUCED||S.screen!=='combat'||!o||o.foe||o.still||!(o.b>=o.a))return;
  const P=L[S.orient],x=P.ex,y=P.efeet+P.eh*.21,el=document.createElement('div');el.className='fnum bnum bn-spin';el.style.left=x+'px';el.style.top=y+'px';
  const f=()=>{el.textContent=ri(o.a,o.b)};f();$('#fx').appendChild(el);const me=NUM_SP={el,x,y,t:setInterval(f,45)};
  setTimeout(()=>{if(NUM_SP===me)numSpinStop()},6000)}
function numLock(who,txt,o={}){
  const P=L[S.orient],port=S.orient==='port',sp=NUM_SP,x=P.ex+(rnd()-.5)*70,y=P.efeet-P.eh*.55+(rnd()-.5)*40,plain=!o.miss&&!o.blk;
  const el=document.createElement('div');el.className='fnum bnum bn-set'+(o.miss?' miss':o.blk?' block':'')+(o.crit?' crit':'')+(plain?(o.q>=.8?' bn-hi':o.q<=.2?' bn-lo':''):'');
  if(plain)el.style.fontSize=Math.round([58,44,62,88][o.tier||0]*(port?1.2:1))+'px';
  el.textContent=txt;el.style.left=x+'px';el.style.top=y+'px';$('#fx').appendChild(el);setTimeout(()=>el.remove(),1150);
  if(sp&&!REDUCED){const dx=x-sp.x,dy=y-sp.y;fxEl('bnlink',sp.x,sp.y,{'--w':Math.hypot(dx,dy).toFixed(0)+'px','--a':(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)+'deg'},200)}
  numSpinStop()}
/* 쫘라락 — 한 번의 피해를 작은 숫자로 쪼개 이어서 띄움. 방어도에 막힌 몫은 막힘 색으로 먼저, 합계는 이 뒤에 평소 숫자로 */
async function rakPieces(who,loss,bl){numSpinStop();if(REDUCED||S.screen!=='combat'||!(loss>0))return;
  const P=L[S.orient],me=who==='player',port=S.orient==='port',cx=me?(port?P.W/2:plX()-80):P.ex,R=me?150:P.eh*.42;let cy=me?(port?P.H-810:P.H-270):P.efeet-P.eh*.55;
  /* 내 쪽 숫자는 덱 · 보관함 단추와 체력창에 가려지지 않게 그 위에 */
  if(me){const tops=[$('#dockL'),$('#ppanel')].filter(d=>d&&!d.hidden&&d.offsetHeight).map(d=>d.getBoundingClientRect().top);if(tops.length){const top=(Math.min(...tops)-stage.getBoundingClientRect().top)/(S.scale||1);cy=Math.min(cy,top-50-R*.6)}}
  const tot=loss+(bl||0),n=rakCount(tot),w=[];let s=0;for(let i=0;i<n;i++){w.push(.55+rnd()*.9);s+=w[i]}
  const v=w.map(k=>Math.max(1,Math.round(tot*k/s)));v[n-1]+=tot-v.reduce((a,b)=>a+b,0);if(v[n-1]<1){v[0]=Math.max(1,v[0]+v[n-1]-1);v[n-1]=1}
  let b=bl||0;
  for(let i=0;i<n;i++){const t=(i+.5)/n,sd=(i%2?1:-1)*R*(.2+rnd()*.12),x=cx+R*(.5-t)+.69*sd,y=cy+R*(t-.5)+.72*sd,k=Math.min(b,v[i]);b-=k;
    const el=document.createElement('div');el.className='fnum bnum bn-pc'+(k===v[i]?' block':me?' self':'');el.textContent=k===v[i]?v[i]:v[i]-k;el.style.left=x+'px';el.style.top=y+'px';$('#fx').appendChild(el);setTimeout(()=>el.remove(),620);
    try{combatSound.play(k===v[i]?'chipGuard':'chip',.8+.2*i/n,null,{piece:i,incoming:me})}catch(e){}shake(.16);await wait(SET.auto?28:46)}
  await wait(SET.auto?40:90)}
function hitEnemyAnim(big){const en=$('#enemy');en.classList.remove('hit');void en.offsetWidth;en.classList.add('hit');if(big)shake()}
function flashHurt(big,opts){const v=$('#vignette');v.classList.add('on');setTimeout(()=>v.classList.remove('on'),big?140:70);
  const pp=$('#ppanel');if(pp){pp.classList.remove('jolt');void pp.offsetWidth;pp.classList.add('jolt')}
  sfx('hurt',big?1.3:.8,null,opts);if(big)shake(.9)}
/* 넉백 (V3.0) — 적의 남은 거리(행동 포인트)를 늘리는 카드에만: 밀려났다가 돌아옴, 늘어난 양만큼 멀리 */
function knockFx(E,n){const C=S.C;if(!C||!E||n<=0||E!==C.E)return;const en=$('#enemy');if(!en)return;en.style.setProperty('--kb',Math.min(3,n));en.classList.remove('knock');void en.offsetWidth;en.classList.add('knock');setTimeout(()=>en.classList.remove('knock'),560)}
/* 치명타 (V3.0) — 적이 하얗게 크게 번쩍이고 금빛 테가 번짐 · 설정 '번쩍임 연출'을 켰을 때만 */
function critFx(){const en=$('#enemy');if(!en||REDUCED||!SET.flash)return;en.classList.remove('critfl');void en.offsetWidth;en.classList.add('critfl');setTimeout(()=>en.classList.remove('critfl'),520)}
function shake(k=1){if(REDUCED||!SET.shake)return;stage.style.setProperty('--sh',k);stage.classList.remove('shake');void stage.offsetWidth;stage.classList.add('shake')}
/* ================= 타격감 ================= */
function fxEl(cls,x,y,vars,life){const el=document.createElement('div');el.className=cls;el.style.left=x+'px';el.style.top=y+'px';
  for(const k in vars)el.style.setProperty(k,vars[k]);$('#fx').appendChild(el);setTimeout(()=>el.remove(),life||600);return el}
function slashFx(x,y,tier,sc=1){if(REDUCED)return;const n=1;
  for(let i=0;i<n;i++){const a=(i?135:-25)+(rnd()-.5)*30;fxEl('slash',x+(rnd()-.5)*30,y+(rnd()-.5)*30,{'--a':a+'deg','--w':(260+tier*90)*sc+'px','--h':(4+tier*2.5)*sc+'px'},400)}}
function sparks(x,y,n,col,tier=1,sc=1){if(REDUCED)return;for(let i=0;i<n;i++){const r=rnd()*360;
  fxEl('spark',x,y,{'--r':r+'deg','--d':(60+rnd()*90*(1+tier*.35))*sc+'px','--l':(8+rnd()*12)*sc+'px','--t':(.32+rnd()*.25)+'s',...(col?{'--c':col}:{})},650)}}
function ringFx(x,y,tier){if(REDUCED)return;fxEl('shock',x,y,{'--rs':tier>=3?5:3.5},450)}
/* 효과음 (V3.6.13.5) — 소유자가 고르거나 만든 녹음 소리 9개만 재료로 쓰고, 나머지 소리는 전부 그 재료를 변형해서 만듦
   (소유자 지시: "내가 보낸 느낌으로 나머지 사운드도 일관성 있게"). 합성 소리 파일은 전부 뺌.
   변형: r 재생 속도(낮추면 낮고 길게, 높이면 높고 짧게) · o 재료의 이 지점부터(초) · c 그 길이에서 끊음(초) · v 음량 · d 늦춰서(ms) · rev 거꾸로 · comp 압축
   sfx(이름): SFX_MIX 에 있는 이름만 소리가 남. 없는 이름은 조용함 */
let AC=null;
/* 음량 (환경설정) — 모든 효과음이 지나는 출구. SET.vol 0~100. 귀는 음량을 비율로 듣기 때문에 제곱으로 줄임(50 이면 4분의 1), 100 일 때도 원음의 45% */
const sfxVol=()=>{const v=Math.max(0,Math.min(100,SET.vol==null?100:SET.vol))/100;return v*v*.45};
function sfxOut(a){if(!sfxOut.g||sfxOut.a!==a){sfxOut.g=a.createGain();sfxOut.g.connect(a.destination);sfxOut.a=a}sfxOut.g.gain.value=sfxVol();return sfxOut.g}
/* 재료 */
const SFX_FILE={click:'sfx/n_card.mp3',snapA:'sfx/n_snap_a.wav',snapB:'sfx/n_snap_b.wav',puff:'sfx/n_puff.wav',step:'sfx/n_step.wav',step2:'sfx/n_step2.wav',glitch2:'sfx/n_glitch2.wav',fall:'sfx/fall.wav',glitch:'sfx/n_glitch.wav',warn:'sfx/u_warning.wav',draw:'sfx/u_card_draw.wav'};

const SFX_CREDIT=[['카드 · 판정 · 딸깍','Puzzle piece picked up from table','el_boss','CC0','https://freesound.org/s/560699/'],['타격 · 부러짐','branch break snap crunch nice','kyles','CC0','https://freesound.org/s/452109/'],['휘두름 · 연기','Puff of Smoke','qubodup','CC0','https://freesound.org/s/714257/'],['발소리 · 묵직한 소리','Footsteps - Stone, Rock, Concrete, Cement','SecureSubset','CC0','https://freesound.org/s/813622/'],['전투 · 카드 · 쓰러짐','금속 공명 · 타격 · 바람 · 섬유 마찰 합성','Embalmed End','—','—'],['전기','Glitch Transmission','original_sound','CC BY 3.0','https://freesound.org/s/364656/'],['카드 뽑기 · 궁극기 경고','직접 만듦','—','—','—']];
const L1=(k,r,c,v,d,x)=>Object.assign({k,r:r||1,c:c||0,v:v==null?1:v,d:d||0},x||{});
const SFX_MIX={
  /* 카드 */
  card:[L1('click')],test:[L1('click')],pose:[L1('click',1.5,0,.5)],
  /* 무기 효과음은 combatSound에서 재생. 떨림과 잔해는 타격 원음에 포함. */
  fixed:[L1('snapB',.79,.12,.44),L1('step2',.68,.14,.24)],aim:[L1('draw',.6,0,.18)],reach:[L1('step2',.85,0,.7)],
  foeDown:[L1('puff')],dead:[L1('fall',.81,0,1.35)],
  /* 버프 · 디버프 · 경고 (소유자 지시) — 디버프: 낮춰 늘린 뒤 짧게 끊음 · 버프: 빠르게 줄인 뒤 압축 · 경고: 한 번만 짧게 */
  bad:[L1('fall',.6,.45,1.8,0,{o:.2})],buff:[L1('fall',1.8,.22,2,0,{o:.2,comp:1})],warn:[L1('warn',1,.3,.8)],
  /* 합성 카드 · 궁극기 */
  rise:[L1('fall',1.35,.39,.92),L1('puff',.7,0,.5,0,{rev:1})],cleave:[L1('draw',.35,0,.5),L1('puff',1.1,0,.8,30)],slashEx:[L1('draw',.6,.1,.4),L1('click',1.4,0,.3)],
  shatter:[L1('glitch2',1,0,.7),L1('snapA',1.2,0,.5,60),L1('click',1.8,0,.4,120),L1('click',2.2,0,.3,190)],
  ult:[L1('warn',.5,.5,.8),L1('fall',1.35,.74,1.05,0,{rev:1,o:.13})],ultHit:[L1('step',.4),L1('puff',.6,0,.8),L1('glitch',.6,0,.5)],
  chime:[L1('click',1,0,.7)],chord:[L1('click',.75,0,.7),L1('click',1.12,0,.5,70)],lock:[L1('click',2,.05,.5)],
  gore:[L1('puff',.6,.3,.9),L1('step',.9,0,.6,0,{rev:1,o:.4}),L1('snapB',.7,.2,.35)],
  /* 화면 · 사건 · 장면 */
  diceTick:[L1('click',1.9,.04,.35)],diceOk:[L1('click',1,0,.7),L1('click',1.5,0,.7,90)],diceNg:[L1('click',.5,0,.8),L1('step',.5,.25,.6)],
  door:[L1('step',.55,0,.9),L1('step2',.4,0,.6,80)],link:[L1('click',1.3,0,.6),L1('draw',1,0,.5,50)],
  'cut:knock':[L1('step2',.75,.2),L1('step2',.75,.2,1,220)],'cut:step':[L1('step')],'cut:low':[L1('step',.25),L1('fall',.63,0,1.1)],'cut:flesh':[L1('puff',.6,.3,.9),L1('step',.9,0,.6,0,{rev:1,o:.4})],
  /* 공방 카드가 맞을 때 덧붙는 소리 — 증기(연기의 바람 부분) · 얼음(높은 딸깍 + 슥) · 전기(글리치) */
  ws_stein:[L1('puff',.8,0,.8,0,{o:.08})],ws_kriv:[L1('click',2.4,0,.5),L1('draw',1,0,.4,30)],ws_krim:[L1('glitch',1,0,.5)]};
/* 숫자가 단계인 소리(1~5, 한 단계에 온음 하나) · 한 번 난 뒤 이만큼은 다시 안 나는 소리(초) */
const SFX_STEP={slashEx:1,chime:1},SFX_GAP={foeDown:1.5,bad:.3,buff:.3,warn:2};let SFX_DRAWQ=0;
const SFX_BUFF_RE=/^(회피 \+|힘 \+|명중률 \+|받는 피해 -|위력 \+|전설|불씨 \+|치명타|단조 활성화|감동)/,SFX_BAD_RE=/^(약화|취약|허약|왜곡|묶임|다음 턴 드로우 -|깨짐|출혈|풍화|전격|소각 \+|골절|드러남|자물쇠|표식)/;
const SFX_BUF={},SFX_LAST={},SFX_OFF={};
function sfxCtx(){if(!SET.sound)return null;try{const a=AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(a.state==='suspended')a.resume();return a}catch(e){return null}}
/* 재료를 읽음 — 앞의 무음은 건너뛰고, 거꾸로 쓸 재료는 뒤집은 것도 만들어 둠 */
function sfxLoad(a){if(sfxLoad.on)return;sfxLoad.on=true;
  for(const k in SFX_FILE)fetch(MIDGARD_LOCAL[SFX_FILE[k]] || SFX_FILE[k]).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,ng)=>a.decodeAudioData(b,ok,ng))).then(b=>{SFX_BUF[k]=b;const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.02)i++;SFX_OFF[k]=Math.max(0,i/b.sampleRate-.003);
    {const rb=a.createBuffer(1,b.length,b.sampleRate),o=rb.getChannelData(0);for(let j=0;j<d.length;j++)o[j]=d[d.length-1-j];SFX_BUF[k+'~']=rb}}).catch(()=>{})}
/* 한 겹을 재생. 같은 소리(lk)가 겹치면: 0.05초 안은 건너뛰고, 0.22초 안은 작게 */
function sfxPlay(k,vol=1,rate=1,lk,cut,comp,off){const a=sfxCtx();if(!a)return;sfxLoad(a);const b=SFX_BUF[k];if(!b)return;lk=lk||k;
  const now=a.currentTime,gap=now-(SFX_LAST[lk]==null?-9:SFX_LAST[lk]);if(gap<.05)return;if(gap<.22)vol*=.6;SFX_LAST[lk]=now;
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=Math.max(0,Math.min(3,vol));const out=sfxOut(a);let to=out;
  if(comp){if(!sfxOut.c||sfxOut.ca!==a){const c=a.createDynamicsCompressor();c.threshold.value=-30;c.ratio.value=12;c.attack.value=.002;c.release.value=.08;const m=a.createGain();m.gain.value=2;c.connect(m).connect(out);sfxOut.c=c;sfxOut.ca=a}to=sfxOut.c}
  s.connect(g).connect(to);s.start(0,off!=null?off:(SFX_OFF[k]||0));
  if(cut){const v=g.gain.value;g.gain.setValueAtTime(v,now+cut*.7);g.gain.linearRampToValueAtTime(0,now+cut);s.stop(now+cut+.02)}}
/* 여러 겹으로 된 소리 하나를 재생. vol: 전체 음량 · pr: 음높이 배수 · lk: 겹침을 따질 이름 */
function sfxMix(name,vol=1,pr=1,lk){const M=SFX_MIX[name];if(!M)return;M.forEach((l,i)=>{const go=()=>sfxPlay(l.rev?l.k+'~':l.k,l.v*vol,l.r*pr,(lk||name)+'#'+i,l.c,l.comp,l.o!=null?l.o+(l.rev?0:(SFX_OFF[l.k]||0)):(l.rev?0:null));l.d?setTimeout(go,l.d):go()})}
function sfxWpn(id){const C=S.C,key=id||(C&&C.fxCard),d=CARDS[key]||{},w=(typeof CARD_WPN!=='undefined'&&CARD_WPN[key])||[],rw=S.run&&WCLS[S.run.weapon];
  const cls=d.hammer?'둔기':d.sword?'검':(d.spear||(w.length===1&&w[0]==='창'))?'창':rw;return cls==='둔기'?'hammer':cls==='창'?'spear':'sword'}
function sfx(kind,amt=1,id,opts){
  if(SFX_GAP[kind]){const t=performance.now()/1000;if(t-(SFX_GAP['_'+kind]||-9)<SFX_GAP[kind])return;SFX_GAP['_'+kind]=t}
  /* 카드 뽑기 — 한꺼번에 여러 장을 뽑아도 한 장씩 차례로 들리게 (소유자가 만든 소리) */
  if(kind==='draw'){if(SFX_DRAWQ>=6)return;const owner=S.C,d=SFX_DRAWQ++*70;setTimeout(()=>{SFX_DRAWQ=Math.max(0,SFX_DRAWQ-1);if(owner!==S.C||owner?.over)return;sfxPlay('draw',.8,1,'draw'+d)},d);return}
  /* 타격 — 지금 낸 카드의 무기에 맞춰, 공방 카드면 그 공방 소리를 덧붙임 */
  if(kind==='hit'){const key=typeof id==='string'?id:(S.C&&S.C.fxCard),ws=CARDS[key]&&CARDS[key].ws2;
    combatSound.play(kind,amt,id,opts);if(ws&&!opts?.blocked&&SFX_MIX['ws_'+ws])sfxMix('ws_'+ws);return}
  if(['swing','hurt','block','miss'].includes(kind)){combatSound.play(kind,amt,id,opts);return}
  
  if(!SFX_MIX[kind])return;
  if(SFX_STEP[kind]){const st=Math.max(1,Math.min(6,Math.round(amt)||1));sfxMix(kind,1,Math.pow(2,(st-1)*2/12),kind+st);return}
  sfxMix(kind,typeof amt==='number'?Math.max(.2,Math.min(1.3,amt)):1)}
addEventListener('pointerdown',()=>{const a=sfxCtx();if(a){sfxLoad(a);combatSound.load(a)}},{once:true});
/* ================= 카드로 베기 · 카드별 모션과 소리 (V2.30.52.14) =================
   공격 카드는 눕혀져 칼날처럼 적을 베고 지나감. 검 카드는 한 장씩, 공방 카드는 공방별 움직임 × 타격 순서·위력.
   소리는 맞는 순간 무기 타격음 하나 (sfx/ 파일). 한 타격의 연출은 0.4초 안, AUTO 중에는 눕는 동작 생략. */
const CUT_SWORD={slash:'clumsy',ms_slash:'cut',f_pi:'pi',ms_split:'split',f_ryeo:'ryeo',ms_flash:'flash',f_dae:'dae',ms_kendo:'kendo',ms_kendo2:'kendo2',f_shin:'kendo',f_yeon:'kendo2'};
const CUT={
  clumsy:{p:[[-150,90],[130,-60]],dur:150,w:.7,col:'#f1e6d0',wob:1},
  cut:{p:[[-190,140],[190,-140]],dur:110,w:.8,col:'#fff3d6'},
  pi:{p:[[30,-300],[-10,170]],dur:150,w:1.9,col:'#ffe2a8',stop:50,pre:120,fix:1},
  split:{p:[[0,-270],[0,190]],dur:130,w:1.1,col:'#fff3d6',open:1,fix:1,late:150},
  ryeo:{p:[[-170,-40],[-60,130],[110,110],[170,-50]],dur:230,w:1,col:'#ffe9c4'},
  flash:{p:[[-620,10],[620,-10]],dur:60,w:.6,col:'#ffffff',late:90,noflat:1},
  dae:{p:[[-560,210],[560,-210]],dur:150,w:2.6,col:'#ffd98f',stop:80,pre:200,shake:1,fix:1},
  kendo:{p:[[0,-280],[0,150]],dur:110,w:.9,col:'#fff3d6',fix:1,ret:1},
  kendo2:{p:[[-160,-110],[160,110]],dur:90,w:.7,col:'#fff3d6',late:200}
};
const cutKind=id=>CUT_SWORD[id]||'cut';
const CUT_OWN=new Set(['ms_split','ms_flash','ms_kendo','ms_kendo2','f_pi']);
/* 카드가 눕혀져 적을 베고 지나감 — 적을 지나는 순간에 돌아와 타격이 들어감 */
async function cardCut(hit){
  const C=S.C;if(!C||!C.fxCard||S.screen!=='combat')return null;
  /* 궁극기는 궁극기 연출(ultDash)이 곧 공격 모션 — 무기 모션을 또 붙이지 않고 바로 타격 (소유자 12월 11일) */
  if(C.ultCut){const res=spRes(C.fxCard);if(!hit)dodgeAnim();return res}
  if(SPX[C.fxCard])return SPX[C.fxCard](hit);/* 고유 카드 연출 (21-ult.js) */
  /* 카드 고유의 베기 모션(일섬 · 갈라내기 · 검도 · 발도술 · 피륙)은 그대로 보여 줌 — 나머지는 무기별 기본 연출 (33-hammer.js) */
  if(typeof wpnCut==='function'&&!CUT_OWN.has(C.fxCard))return wpnCut(hit);
  const id=C.fxCard,kind=cutKind(id),K=CUT[kind],n=C.fxN||0;C.fxN=n+1;
  const o=L[S.orient],cx=o.ex,cy=o.efeet-o.eh*.55,sc=S.orient==='port'?.82:1;
  let P=K.p.map(q=>[q[0]*sc,q[1]*sc]);
  if(!K.fix){if(n%2===1)P=P.map(q=>[-q[0],q[1]]);if(n%3===2)P=P.map(q=>[q[0],q[1]*.25])}
  if(K.jit){const j=(rnd()-.5)*120;P=P.map(q=>[q[0]+j,q[1]])}
  const dirx=Math.sign(P[P.length-1][0]-P[0][0])||1,res={kind,K,n,id,dirx};
  if(REDUCED)return res;
  const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  const el=document.createElement('div');el.className='cblade';el.style.left=cx+'px';el.style.top=cy+'px';el.style.setProperty('--bc',K.col);$('#fx').appendChild(el);
  const a0=ang(P[0],P[1]),flat=K.noflat?.16:.22,T0=(x,y,r,sx,o2=1)=>({transform:`translate(${x}px,${y}px) rotate(${r+90}deg) scaleX(${sx})`,opacity:o2});
  const lay=n===0&&!K.noflat&&!SET.auto?100:0,pre=n===0&&!SET.auto?(K.pre||0):0;
  if(lay||pre){const bx=-Math.cos(a0*Math.PI/180)*(pre?46:0),by=-Math.sin(a0*Math.PI/180)*(pre?46:0);
    el.animate([T0(P[0][0],P[0][1],-90+(K.wob?8:0),1,0),T0(P[0][0],P[0][1],-90,1,1),T0(P[0][0]+bx,P[0][1]+by,a0,flat)],{duration:lay+pre,easing:'ease-out',fill:'forwards'});await wait(lay+pre)}
  const kf=P.map((q,i)=>T0(q[0],q[1],(K.spin?i*720:0)+ang(P[Math.max(0,i-1)],P[Math.min(P.length-1,i===0?1:i)])+(K.wob?(i%2?7:-7):0),flat));
  const last=P[P.length-1],ex=K.end?last:[last[0]+(last[0]-P[P.length-2][0])*.5,last[1]+(last[1]-P[P.length-2][1])*.5];
  if(!K.end)kf.push(T0(ex[0],ex[1],ang(P[P.length-2],last),flat,0));
  el.animate(kf,{duration:K.dur+(K.end?0:70),easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});
  const trail=()=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const mk=(ox,cls)=>fxEl('cuttrail'+(cls||''),cx+(a[0]+b[0])/2+ox,cy+(a[1]+b[1])/2,{'--a':ang(a,b)+'deg','--w':len*1.08+'px','--h':(5+4*K.w)+'px','--bc':K.paint?pick(['#e8a0c8','#8fd0e8','#f0d070']):K.col,'--dl':(i*K.dur/(P.length-1))+'ms'},520);
      if(K.open){mk(-6,' openL');mk(6,' openR')}else mk(0)}};
  if(K.late){await wait(K.dur);setTimeout(()=>el.remove(),120);await wait(K.late);trail()}
  else{trail();await wait(K.end?K.dur:K.dur*.5);setTimeout(()=>el.remove(),K.end?260:K.dur*.5+90)}
  if(hit){if(K.steam)sparks(cx,cy+40*sc,5,'#e8eef2',1);if(K.frost)sparks(cx,cy,5,'#bfe9ff',1);if(K.shake)shake(1.2);
    if(K.ret)setTimeout(()=>castFx('def'),120)}
  else{const en=$('#enemy');en.style.setProperty('--kx',-dirx);en.classList.remove('dodge');void en.offsetWidth;en.classList.add('dodge');setTimeout(()=>en.classList.remove('dodge'),260)}
  return res}
/* 방어 카드는 내 앞에 세워졌다가 방패 고리로, 기술 카드는 떠올라 빛으로 흩어짐 */
function castFx(type){if(REDUCED||S.screen!=='combat')return;const x=plX(),y=plY();
  const el=document.createElement('div');el.className='cblade cast';el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--bc',type==='def'?'#74c2d8':'#dba054');$('#fx').appendChild(el);
  if(type==='def'){blueWash();el.animate([{transform:'translate(0,30px) scale(.6)',opacity:0},{transform:'translate(0,0) scale(1)',opacity:1,offset:.5},{transform:'translate(0,0) scale(1.15)',opacity:0}],{duration:260,fill:'forwards'});
    setTimeout(()=>fxEl('shock guard',x,y,{'--rs':3.2},450),120)}
  else{el.animate([{transform:'translate(0,20px) scale(.7)',opacity:0},{transform:'translate(0,-20px) scale(.9)',opacity:1,offset:.4},{transform:'translate(0,-90px) scale(.5)',opacity:0}],{duration:300,fill:'forwards'});
    setTimeout(()=>sparks(x,y-60,5,'#f3d9a0',1,.8),150)}
  setTimeout(()=>el.remove(),340)}
function guardFx(){if(REDUCED)return;fxEl('shock guard',plX(),plY(),{'--rs':3.6},450)}
function swayFx(){if(REDUCED)return;const sc=$('#scene');sc.classList.remove('sway');void sc.offsetWidth;sc.classList.add('sway');setTimeout(()=>sc.classList.remove('sway'),260)}
/* 체력 막대: 깎인 양을 밝게 먼저 보여 주고 뒤따라 줄어듦 */
function hpLag(prev,now){if(REDUCED||!(prev>now))return;setTimeout(()=>{const b=document.querySelector('#eplate .ebar');if(!b)return;const u=document.createElement('u');u.className='hplag';u.style.left=Math.max(0,now*100)+'%';u.style.width=(prev-Math.max(0,now))*100+'%';b.appendChild(u);
  u.animate([{transform:'scaleX(1)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.35},{transform:'scaleX(0)',opacity:.6}],{duration:520,fill:'forwards'});setTimeout(()=>u.remove(),540)},20)}
/* 적에게 준 피해 연출 — 피해량에 따라 3단계 */
function impactEnemy(loss,bl,CK,crit=false){
  const C=S.C,E=C&&C.E;if(!E)return 0;const o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55;
  if(loss<=0){if(bl){sparks(x,y,7,'#cfe6ff');sfx('block',1,CK&&CK.id)}return 0}
  const fr=loss/Math.max(1,E.maxHp),tier=fr>=.15?3:fr>=.05?2:1;/* 강약: 적 최대 체력 대비 */
  if(!CK)slashFx(x,y,tier);sparks(x,y,3+tier*2,CK?CK.K.col:null,tier);if(tier>=3)ringFx(x,y,tier);
  sfx('hit',tier,CK&&CK.id,{crit,blocked:bl,loss});if(CK)$('#enemy').style.setProperty('--kx',CK.dirx);if(tier>=3)shake(.9);else if(tier===2)shake(.35);
  return tier;
}
/* ===== 결정적인 순간 연출 (V2.35.71.19) — 표식 종소리 · 내 궁극기 1인칭 돌진 · 보스 제압 ===== */
/* 표식이 오를 때마다 종소리가 한 음씩 높아지고, Ⅴ에서 화음이 완성되며 표식이 금빛으로 잠김 */
function markChime(lv){try{sfx('chime',lv)}catch(e){}if(lv<5||REDUCED)return;
  setTimeout(()=>{try{sfx('lock');sfx('chord')}catch(e){}const en=$('#enemy');if(en){en.classList.remove('mk5');void en.offsetWidth;en.classList.add('mk5');setTimeout(()=>en.classList.remove('mk5'),1500)}
    const o=L[S.orient];fxEl('mk5ring',o.ex,o.efeet-o.eh*.55,{},1300);fxAt('enemy','표식Ⅴ','info')},260)}
/* 패의 궁극기 카드가 쓸 수 있게 되면 금빛으로 숨 쉼 */
function ultReadyMark(){const C=S.C;if(!C)return;for(const el of handEls.values()){const c=el._uids&&C.hand.find(x=>x.uid===el._uids[0]);el.classList.toggle('ultok',!!(c&&CARDS[c.id]&&CARDS[c.id].rar==='ult'&&!canPlay(c)))}}
/* 내 궁극기 — 흑백으로 멈추고 카드 이름, 표식(처단은 칼날 셋)이 빨려 든 뒤 적에게 돌진 */
let ULT_ON=false,ULT_Z=false,ULT_BACK=null;
async function ultDash(id){if(REDUCED)return;const C=S.C,E=C.E,o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55,W=o.W,H=o.H;ULT_ON=true;
  stage.classList.add('ultme');const nm=document.createElement('div');nm.className='ultname';nm.textContent=CARDS[id].name;$('#fx').appendChild(nm);
  const cx=W/2,cy=H*.42;
  if(id==='u_exec'){const n=Math.max(1,Math.min(5,(E&&E.pmk&&E.pmk.lv)||5));for(let i=1;i<=n;i++){setTimeout(()=>{const g=fxEl('ultmk',x+(i-3)*34,y-40,{'--tx':(cx-x-(i-3)*34)+'px','--ty':(cy-y+40)+'px'},900);g.textContent=ROMAN[i];try{sfx('chime',i)}catch(e){}},120+i*110)}await wait(260+n*110+420);
    /* V2.39.85.24 내 처형 집행 — 이행자의 교차 베기를 표식 단계만큼, 내 색(옅은 하늘빛)으로: 칼선이 적을 가로질러 금이 가고, 마지막엔 아래에서 위로 올려 베어 금이 간 하늘을 깨뜨림 */
    if(typeof uSlash==='function'){const k=o.eh/400,lines=[],cr=[];stage.classList.remove('ultme');
      for(let i=0;i<n;i++){const a=(i%2?-1:1)*(.42+.16*(i>>1))+(rnd()-.5)*.12,ux=Math.cos(a),uy=Math.sin(a),X1=x-ux*W,Y1=y-uy*W,X2=x+ux*W,Y2=y+uy*W;
        uSlash(X1,Y1,X2,Y2,22+i*3,70,'#3f9bff','#58b4ff',300);uSlash(X1,Y1,X2,Y2,9+i*2,70,'#eef9ff','#8fd3ff',260);lines.push([X1,Y1,X2,Y2]);setTimeout(()=>{const g=uCrack(X1,Y1,X2,Y2);if(g)cr.push(g)},70);
        uSparks(x,y,6+i*2,180,'#cdeeff');try{sfx('slashEx',i)}catch(e){}shake(.5+i*.14);
        const mk=fxEl('mkbreak',x+(i-(n-1)/2)*30,y-70*k,{},900);mk.textContent=ROMAN[i+1];await wait(Math.max(160,300-i*35))}
      await wait(260);const yb=o.efeet+20,yt=-80;uSlash(x,yb,x+6,yt,40,90,'#3f9bff','#58b4ff',700);uSlash(x,yb,x+6,yt,18,90,'#eef9ff','#8fd3ff',700);lines.push([x,yb+200,x+6,yt]);try{sfx('cleave')}catch(e){}
      await wait(90);uFlash(.85,140);{const fl=$('#uflash');if(fl)fl.style.background='#e3f4ff'}await wait(60);cr.forEach(g=>g.remove());try{sfx('shatter')}catch(e){}
      const sh=shatterBG(lines,x,y,24,380);await wait(150);nm.classList.add('out');setTimeout(()=>nm.remove(),600);ULT_ON=false;await sh;return}}
  else{for(let i=0;i<3;i++)setTimeout(()=>{const g=fxEl('ultblade',cx+(i-1)*90,cy+160,{'--r':((i-1)*18)+'deg'},900);try{sfx('chime',3+i)}catch(e){}},150+i*140);await wait(900)}
  /* 기다리는 사이 연출이 걷혔으면(전투가 끝남 등) 확대하지 않음 */
  if(!ULT_ON){nm.remove();return}
  try{sfx('rise')}catch(e){}
  /* 확대한 모습은 인라인 스타일이 잡고 움직임만 애니메이션으로 — 끝난 애니메이션에 기대면 일부 휴대폰에서 확대가 남음 */
  ULT_Z=true;for(const el of[$('#scene'),$('#bg')]){el.style.transformOrigin=`${x/W*100}% ${y/H*100}%`;el.style.transform='scale(1.5)';el.animate([{transform:'scale(1)'},{transform:'scale(1.5)'}],{duration:230,easing:'cubic-bezier(.65,0,.95,.45)'})}
  await wait(220);fxEl('ultline',W/2,y,{},700);try{sfx('ultHit')}catch(e){}shake(1.5);nm.classList.add('out');setTimeout(()=>nm.remove(),600)}
function ultBack(){if(ULT_BACK)return ULT_BACK;if(!ULT_ON){ultSettle();return Promise.resolve()}ULT_ON=false;
  const mine=ULT_BACK=(async()=>{try{if(ULT_Z)for(const el of[$('#scene'),$('#bg')]){el.style.transform='';el.animate([{transform:'scale(1.5)'},{transform:'scale(.95)',offset:.65},{transform:'scale(1)'}],{duration:440,easing:'ease-out'})}
    await wait(450)}finally{if(ULT_BACK===mine){ULT_BACK=null;ultReset()}}})();return mine}
/* 연출이 끝났는데 확대가 남아 있으면 걷어 냄 — 카드를 다 쓴 뒤, 화면을 다시 그릴 때마다 확인 */
function ultSettle(){if(ULT_Z&&!ULT_ON&&!ULT_BACK)ultReset()}
/* 궁극기 돌진의 확대를 완전히 걷어 냄 — 앞으로 당긴 확대(fill forwards)까지 지워야 화면이 원래대로 돌아옴 */
function ultReset(){ULT_ON=false;ULT_Z=false;ULT_BACK=null;for(const el of[$('#scene'),$('#bg')]){if(!el)continue;el.getAnimations().forEach(a=>{if(!(window.CSSAnimation&&a instanceof CSSAnimation)&&!(window.CSSTransition&&a instanceof CSSTransition))a.cancel()});el.style.transform='';el.style.transformOrigin='';void el.offsetWidth}stage.classList.remove('ultme');document.querySelectorAll('#fx .ultname').forEach(x=>x.remove())}
/* 보스 제압 — 마지막 일격 뒤 멈춤, 하얗게 번쩍, 무릎 꿇음, 화면 틀이 깨졌다가 맞춰지고 글자 */
async function bossFinish(){if(REDUCED)return;const o=L[S.orient],x=o.ex,y=o.efeet-o.eh*.55,W=o.W,H=o.H;let skip=false;const sk=()=>{skip=true};
  const w2=ms=>skip?Promise.resolve():wait(ms);setTimeout(()=>stage.addEventListener('pointerdown',sk,{once:true}),300);
  const en=$('#enemy');stage.classList.add('finning');en.classList.remove('dead');en.classList.add('hstop');const fl=document.createElement('div');fl.className='finflash';stage.appendChild(fl);try{sfx('ultHit')}catch(e){}
  await w2(650);en.classList.remove('hstop');en.classList.add('kneel');await w2(500);
  const sh=document.createElement('div');sh.className='finshatter';const R=Math.hypot(W,H);let p='';
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2+rnd()*.35;let px=x,py=y,d='M'+x+' '+y;for(let k=1;k<=5;k++){const rr=R*k/5,aa=a+(rnd()-.5)*.28;px=x+Math.cos(aa)*rr;py=y+Math.sin(aa)*rr;d+=' L'+px.toFixed(0)+' '+py.toFixed(0)}p+=`<path d="${d}"/>`}
  for(let k=1;k<=3;k++){const rr=60*k+rnd()*30;let d='';for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,q=rr*(.8+rnd()*.4);d+=(i?' L':'M')+(x+Math.cos(a)*q).toFixed(0)+' '+(y+Math.sin(a)*q).toFixed(0)}p+=`<path d="${d}Z" class="ring"/>`}
  sh.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${p}</svg>`;stage.appendChild(sh);try{sfx('shatter')}catch(e){}shake(1.8);stage.classList.add('fincrack');
  await w2(900);sh.classList.add('mend');stage.classList.remove('fincrack');
  const t=document.createElement('div');t.className='finword';t.textContent=((S.run&&S.run.act)||1)===1?'제압':'처치';stage.appendChild(t);try{sfx('chord')}catch(e){}
  await w2(1500);[fl,sh,t].forEach(e=>e.remove());en.classList.add('dead');en.classList.remove('kneel');stage.classList.remove('fincrack','finning');stage.removeEventListener('pointerdown',sk)}
/* ===== 적 궁극기 연출 도구 — 칼날 궤적 · 불꽃 (연출 본체는 21-ult.js) ===== */
function stXY(el){const o=stage.getBoundingClientRect(),a=el.getBoundingClientRect(),sc=S.scale||1;return{x:(a.left-o.left+a.width/2)/sc,y:(a.top-o.top+a.height/2)/sc}}
/* 칼날 궤적 — 가운데가 두껍고 양 끝이 가는 초승달, 휘두르는 방향으로 훑고 지나간 뒤 상처로 남음 */
function bladeArc(x,y,len,th,ang,bend,dur,kind=''){const d=document.createElement('div');d.className='fublade '+kind;const L=len,k=th*2.4*bend,h=Math.abs(k)+th*2;
  d.style.cssText=`left:${x}px;top:${y}px;width:${L}px;height:${h}px;margin:${-h/2}px 0 0 ${-L/2}px;transform:rotate(${ang}deg);--dur:${dur}ms`;
  const m=h/2+k/2,id='fb'+(UID++);
  d.innerHTML=`<svg viewBox="0 0 ${L} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-opacity="0"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><path class="glow" d="M0 ${m} Q${L/2} ${m-k} ${L} ${m} Q${L/2} ${m-k+th*bend*2} 0 ${m}Z"/><path class="core" fill="url(#${id})" d="M0 ${m} Q${L/2} ${m-k} ${L} ${m} Q${L/2} ${m-k+th*bend*.9} 0 ${m}Z"/><path class="scar" d="M${L*.06} ${m} Q${L/2} ${m-k+th*bend*.35} ${L*.94} ${m}"/></svg>`;
  $('#fx').appendChild(d);requestAnimationFrame(()=>d.classList.add('go'));setTimeout(()=>d.classList.add('rest'),dur+60);setTimeout(()=>d.remove(),6000);return d}
function lineSparks(x,y,ang,n,spread=0,kind=''){const a0=ang*Math.PI/180;for(let i=0;i<n;i++){const t=(rnd()-.5)*2,px=x+Math.cos(a0)*t*(spread||120),py=y+Math.sin(a0)*t*(spread||120),side=rnd()<.5?1:-1,dir=a0+side*(Math.PI/2)+(rnd()-.5)*.9,dist=40+rnd()*120;
  fxEl('fuspark '+kind,px,py,{'--x':(Math.cos(dir)*dist).toFixed(0)+'px','--y':(Math.sin(dir)*dist).toFixed(0)+'px','--r':(dir*180/Math.PI).toFixed(0)+'deg','--t':(260+rnd()*260|0)+'ms'},700)}}
async function hitStop(tier,ex=0){if((tier<2&&!ex)||REDUCED)return;const en=$('#enemy');en.classList.add('hstop');await wait((tier>=3?70:tier>=2?30:0)+ex);en.classList.remove('hstop')}
function toast(title,msg){
  const t=$('#toast');const el=document.createElement('div');el.className='tmsg';el.innerHTML=(title?`<b>${title}</b>`:'')+(msg||'');
  t.appendChild(el);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>el.remove(),2300);
}
let speechT=0;
function say(line){
  if(!line)return;{const fk=LINE_FACE.get(line);if(fk)setFace(fk,Math.max(2800,line.length*85))}const sp=$('#speech');sp.hidden=false;sp.style.opacity=1;sp.textContent=line;
  clearTimeout(speechT);speechT=setTimeout(hideSpeech,Math.max(2800,line.length*85));
}
function hideSpeech(){$('#speech').hidden=true;clearTimeout(speechT)}

/* ================= 화면 전환 팁 (웹게임 문서: 게임 팁 · 세계관 한 줄) ================= */
const TIPS=['카드를 한 번 누르면 뒤집혀서 자세한 설명을 볼 수 있습니다.',
  '같은 카드는 겹쳐서 보입니다. 낼 때는 한 장씩 나갑니다.','카드를 길게 누르면 크게 볼 수 있습니다.','적을 누르면 적이 낼 카드를 볼 수 있습니다. 적의 카드를 누르면 크게 보입니다.',
  '남은 거리가 1 이상일 때 턴을 종료하는 것을 추천합니다.','적을 누르면 상태창 아래쪽에서 패시브를 볼 수 있습니다.','다 쓴 카드는 보관함의 다른 카드로 바꾸어 다른 카드로 레벨 올리는 걸 추천합니다.',
  '적중률은 내 명중에서 상대 회피를 뺀 만큼 정해집니다. 회피가 높은 적에게는 공격이 자주 빗나갑니다.',
  '노르드교 단원은 체력이 절반 아래로 떨어지면 도망칩니다. 도망치면 보상을 얻을 수 없습니다.',
  '순수유물주의자 앞에서 특수무기를 휘두르면, 그녀는 그것을 용서하지 않습니다.',
  /* 소유자 글 (12월 11일) — 공방 카드 섞기 */
  '카드는 섞어서도 쓸 수 있습니다. 키워드를 유지하기에는 섞어 쓰지 않는 편이 좋습니다.'];
const WORLD=['세계수는 꼭대기부터 촛불처럼 타들어 가고 있다.','미드가르드에는 이제 막이 없다. 이곳에서 결핍은 자연스러운 것이다.',
  '니다벨리르는 스스로 세계수와의 연결을 도려냈다.','은빛 기사들은 미드가르드 식량의 7할을 만든다. 그들에게는 자아가 없다.',
  '노르드교에는 고정된 위계가 없다. 뜻이 같다면 적도 형제다.','미미르의 샘은 대가를 후불로 받는다.','1단화는 미드가르드에서 석 달을 살 수 있는 돈이다.',
  '신들은 모두 이름에 마침표를 찍었다.','레바테인은 마침표가 찍힌 자들의 무기를 흉내 낸다.','다인슬레이프는 주인의 신념에 영향 받는다.','막은 세계수에서 열린 과피다','지역은 세계수에 매달린 열매다.',
  '멸망과 리셋. 어울리지 않는 두 단어가 붙어 있었다.','모든 존재는 자신이 무엇을 박탈당했는지도 모른 채, 결핍에 조종당했다.','신들의 이름에, 하나둘 마침표가 찍혔다.','수르트의 검은 신들의 무기 모습을 흉내 냈다.','라그나로크는 끝나야 했다. 세계수가 불타는 것 말고는, 아무것도 끝나지 않았다.','— 드워프님들은 언제 돌아오시냐고.',
  '헬헤임은 유일하게 세계수에서 떨어져 나온 열매다.','하늘에서 떨어지는 마실 수 있는 액체는 \'비\'다.','니다벨리르에서 돈이 없다며 약한 소리를 하면, 아랫지형으로 보내 버리라는 농담이 있다.'];
/* 다인을 골랐을 때만 로딩 화면에 확률적으로 (V31.17.5) */
let veilT=0;
let veilTok=0;
function transition(fn){
  if(!SET.tips||REDUCED){fn();return}
  const isW=rnd()<.3;
  const v=$('#veil'),line=isW?pick(WORLD):pick(TIPS),tok=++veilTok;
  v.querySelector('.vlbl').textContent=isW?'':'팁';v.querySelector('.vtip').textContent=line;v.classList.toggle('world',isW);
  v.hidden=false;v.classList.remove('in');void v.offsetWidth;v.classList.add('in');
  let ran=false,done=false;clearTimeout(veilT);
  const finish=()=>{if(done||!ran||tok!==veilTok)return;done=true;clearTimeout(veilT);v.classList.remove('in');setTimeout(()=>{if(tok===veilTok)v.hidden=true},320)};
  setTimeout(()=>{if(tok!==veilTok){fn();return}ran=true;fn();veilT=setTimeout(finish,Math.min(2400,Math.max(1100,line.length*30)))},280);
  v.onclick=finish;
}
function confirmBox(title,text,okLabel,onOk){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="panel" style="width:min(560px,100%);text-align:center;align-items:center"><div class="ptitle">${title}</div><div class="ptext" style="text-align:center">${text}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn-ghost" id="cfNo">취소</button><button class="btn-main" id="cfOk">${okLabel}</button></div></div>`;
  $('#cfNo').onclick=closeModal;$('#cfOk').onclick=()=>{closeModal();onOk()};
}

function cardName(id,inst){const rd=inst&&S.C&&S.screen==='combat'&&S.C.redef&&S.C.redef[inst.uid];return (rd&&rd.name||(inst&&inst.nick)||CARDS[id].name)}

