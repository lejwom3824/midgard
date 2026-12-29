"use strict";
/* ================= 1장 장면 연결 =================
   대화 장면: 0장과 같은 대화 화면 (CH0.talk — js/52-ch0.js). 움직이는 장면은 사히테 2페이즈 (cutScene) 와 1장 끝 추락 (js/58-ch1-fall.js)
   들려오는 이야기: 누르지 않음, 막을 지나 지도에 서면 뿌옇게 떴다 사라짐 (mapHear)
   전투 중 한마디: 말한 쪽 근처에 2.5초, 조작을 막지 않음 (battleSay) */
/* 들려오는 이야기 (시나리오 적용안 1~5노드 · 6~10노드): 막을 지나 지도에 설 때마다 뿌옇게 떴다 사라짐, 갈수록 또렷해짐. 누르지 않고 조작도 막지 않음
   [문구, 왼쪽 %, 위 %, 흐림 px, 늦게 뜨는 ms] · 문구는 시나리오 작성안 1장 수군거림 · 교단 사람들의 소리 */
const SC_HEAR={
  1:[['이단..',20,34,2.4,0]],
  2:[['저 검..',74,46,1.9,0]],
  3:[['맞지?',26,28,1.4,0],['이단이다...',80,64,1.2,1300]],
  4:[['교단에 연락해',40,38,.6,0]],
  6:[['이 에인헤랴르는 여기에 배치되면 안 된다',27,24,.7,0]],
  7:[['지금 누군가 침입했다',62,40,.6,0]],
  9:[['이전에 사라진 에인헤랴르가 괴상한 몰골로 복귀했다',27,24,.4,0]]};
/* 전투 중 지문 · 외침 */
const SC_SAY={purge:'몸에 새겨진 표식은 쉽사리 사라지지 않았다',shout:'"다치지 말랬잖아! 뒤로 빠져!"'};
/* 장면 소리 — 합성음은 지움. 13-fx.js 의 SFX_MIX 에 'cut:knock' 같은 이름으로 연결됨 */
function cutBeep(kind){try{sfx('cut:'+kind)}catch(e){}}
/* 움직이는 장면은 사히테 2페이즈(phase) 하나 — js/47-film-cut.js. 대화 장면은 CH0.talk (js/52-ch0.js) */
function cutScene(key,done){if(typeof filmHas==='function'&&filmHas(key))return filmScene(key,done);if(done)done()}
/* 지도 위에 들려오는 말 — 지도를 떠나면 사라진다 */
function mapHear(L){document.querySelectorAll('.cuthear').forEach(e=>e.remove());for(const [t,x,y,b,d] of L){setTimeout(()=>{if(S.screen!=='map')return;const m=document.createElement('div');m.className='cuthear';m.textContent=t;m.style.cssText=`left:${x}%;top:${y}%;--b:${b}px`;stage.appendChild(m);
  const iv=setInterval(()=>{if(!m.isConnected||S.screen!=='map'){clearInterval(iv);m.remove()}},200);setTimeout(()=>m.remove(),5200)},900+d)}}
/* 전투 중 한마디 — side 'me' = 내 체력 칸 위, 그 밖 = 적 머리 위. 2.5초 뒤 사라지고 조작을 막지 않는다 */
function battleSay(text,side){const m=document.createElement('div');m.className='cutsay '+(side==='me'?'me':side==='spar'?'foe spar':'foe');m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),300)},2500)}
/* 전투 로그 띠 — 위 가운데 모서리 깎인 반투명 판, 3초. 조작을 막지 않는다 */
function logStrip(text){const m=document.createElement('div');m.className='cutstrip';m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),400)},3000)}
/* 전투 외침 — 위 가운데 큰 글씨 + 흔들림 + 낮은 소리, 2.5초 */
function bigSay(text){const m=document.createElement('div');m.className='cutbig';m.textContent=text;stage.appendChild(m);cutBeep('low');requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),400)},2500)}
/* ---- 1장 연결 ---- */
const cutCh1=r=>!!(r&&(!r.act||r.act===1)&&r.mode==='human'&&!r.tut&&!r.train&&r.map);
{const _sm=showMap;showMap=function(){const r=S.run;
  /* 오프닝이 끝나면 지도를 거치지 않고 바로 1막 전투(성직자) */
  if(cutCh1(r)&&r.map.row===0&&!(r.flags=r.flags||{}).cutOpen){r.flags.cutOpen=1;save();return CH0.opening(()=>{_sm();const M=r.map;if(S.screen==='map'&&M.row===0&&M.opts&&M.opts[0]==='battle')enterNode(0)})}
  if(cutCh1(r)&&r.map.row===11&&!(r.flags=r.flags||{}).cutCouncil){r.flags.cutCouncil=1;save();return CH0.talk('council',()=>showMap())}
  _sm();
  if(cutCh1(r)&&S.screen==='map'){r.flags=r.flags||{};const n=r.map.row;if(SC_HEAR[n]&&(r.flags.cutHear||0)<n){r.flags.cutHear=n;save();mapHear(SC_HEAR[n])}}}}
/* 첫 성직자 제압 뒤 장면은 js/06-combat-end.js 가 부른다 (r.flags.curseSeen) */

/* 장면이 떠 있는 동안 Enter · Space 는 장면만 넘김 — 아래 화면의 칸·단추에 닿지 않음 */
document.addEventListener('keydown',e=>{const L=document.getElementById('cutlayer')||document.getElementById('vn');if(!L||(e.key!=='Enter'&&e.key!==' '))return;
  if(L.contains(e.target)&&e.target.closest('button'))return;e.preventDefault();e.stopPropagation();if(!e.repeat&&!L.querySelector('.cut-over,.vpop'))L.click()},true);
/* 전투 앞 대화 — 칸을 눌러 전투가 정해진 뒤, 전투 화면보다 먼저 (한 번) */
function cutBefore(r){const at=r.at;if(!cutCh1(r)||!at||at.kind!=='combat'||!at.enemy)return null;const f=r.flags=r.flags||{},k=at.enemy.key;
  if(k==='bishop'&&!f.cutSortie){f.cutSortie=1;return'sortie'}
  return null}
{const _ra=resumeAt;resumeAt=function(){const r=S.run,k=r&&cutBefore(r);if(k){save();return CH0.talk(k,()=>_ra())}return _ra()}}
/* 5막 라피에 — 사건 칸 하나. 대화만 하고 지도로 돌아간다 (전투 없음) */
function showRapie(){const r=S.run;try{hideCombatUI()}catch(e){}
  CH0.talk('rapie',k=>CH0.talk(k?'blade':'explain',()=>{r.flags=r.flags||{};r.flags.cutRapie=1;r.at=null;save();showMap()}))}
/* 이긴 뒤 보상 전 대화 — 노르드교 이행자 → 회상. js/06-combat-end.js 가 부름 */
function cutAfterWin(r,top){if(!cutCh1(r)||!top)return null;const f=r.flags=r.flags||{};
  if(top.key==='nordJudge'&&!f.cutFlash){f.cutFlash=1;return'flash'}
  return null}
/* 처단에 맞았을 때 지문 (한 번) — js/06-combat-enemy.js 가 부름 */
function cutPurge(){const r=S.run;if(!cutCh1(r)||r.flags.cutPurge)return;r.flags.cutPurge=1;logStrip(SC_SAY.purge)}
/* 사히테가 부른 은빛기사 체력이 절반 이하가 될 때 (한 번) — js/03-enemies.js addKnight 가 부름 */
function cutKnightHurt(){const r=S.run;if(!cutCh1(r)||r.flags.cutShout)return;r.flags.cutShout=1;bigSay(SC_SAY.shout)}
