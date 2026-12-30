"use strict";
/* ================= 0장 — 게임을 처음 켰을 때 한 번, 시작 화면보다 먼저 =================
   제목 → 배식 시간이다! → 배식 → 웃는 단원들 (지도 없이 이어짐) → 천막 지도: 종소리와 밥 · 라피에와 대련(게임 전투) → 집 → 꿈 → 시작 화면이 처음 나타남 (낮 하늘)
   그 뒤로는 시작 화면 메뉴 튜토리얼에서 다시 플레이. 1장의 대화 장면(오프닝 · 첫 성직자 제압 뒤 · 라피에 · 회상 · 회의 · 해금 요청)도 같은 대화 화면 — 맨 아래 SC 의 1장 묶음
   그림은 js/65-talk-art.js (단순한 그림 + 동그라미 얼굴), 꿈의 하늘만 js/47-film-motion.js */
const CH0=(()=>{
const KEY='midgard-n1-ch0-v1',HERO='주인공',RA='라피에',PR='성직자',SA='사히테';let MEM=null,R={at:-1,again:false};
const seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch(e){return MEM==='1'}},mark=()=>{MEM='1';try{localStorage.setItem(KEY,'1')}catch(e){}};
/* 아직 아무것도 안 해 본 사람에게만 */
const first=()=>{try{fbMigrate();return!seen()&&fbGet()!=='1'&&!slotCount()&&!keepCards().length}catch(e){return false}};

/* 소리: 종은 합성 */
let AC=null;const vol=()=>{const v=Math.max(0,Math.min(100,SET.vol==null?100:SET.vol))/100;return SET.sound?v*v:0};
/* 문 여는 소리 · 천 찢는 소리 · 문 두드리는 소리: [때, 길이, 음높이, 세기] */
const HIT={door:[[.3,.9,140,1.1],[1.2,.25,90,1.6]],rip:[[.35,.3,2600,.5],[.95,.24,3200,.55],[1.4,.36,2200,.6]],knock:[[.5,.12,190,1.5],[.76,.12,180,1.5],[1.02,.14,170,1.7]]};
function hitSnd(k,v){v*=vol();if(!v)return;try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume();const t=AC.currentTime,n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(k==='rip'?.4+.6*(Math.random()<.3):1);
  for(const[a,l,f,g]of HIT[k]){const s=AC.createBufferSource(),q=AC.createBiquadFilter(),e=AC.createGain();s.buffer=n;q.type=k==='rip'?'bandpass':'lowpass';q.frequency.setValueAtTime(f,t+a);if(k==='rip')q.frequency.linearRampToValueAtTime(f*1.7,t+a+l);q.Q.value=k==='rip'?.8:3;e.gain.setValueAtTime(0,t);e.gain.setValueAtTime(g*v*.5,t+a);e.gain.exponentialRampToValueAtTime(.001,t+a+l);s.connect(q);q.connect(e);e.connect(AC.destination);s.start(t+a);s.stop(t+a+l)}}catch(e){}}
function snd(k,v){if(HIT[k])return hitSnd(k,v);if(k!=='bell')return cutBeep(k);v*=vol();if(!v)return;score.duck(.35,1.35);try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume();const t=AC.currentTime,o=AC.createGain();o.gain.value=v*.22;o.connect(AC.destination);
  for(const[f,g,d]of[[392,1,3.6],[784,.5,2.4],[1050,.4,1.8],[1568,.25,1.1],[2350,.12,.6]]){const s=AC.createOscillator(),e=AC.createGain();s.frequency.value=f;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(e);e.connect(o);s.start(t);s.stop(t+d)}}catch(e){}}

/* 줄: [말하는 자리, 이름, 글, {bg,snd,shake,pre,sp}] · pre = 글이 나오기 전 침묵(ms), sp = 한 글자 속도(ms) · 자리 = cast 의 번호, 이름이 비면 이름표 없음 · cry = 화면 가운데 외침 */
const LAUGH=[[9,'','늦게 일어나 천막 안으로 들어오니',{nar:1,sp:38}],[9,'','다들 한 손에 미트스튜를 든 모습이다.',{nar:1,sp:38}],[-1,'','늦게 받은 스튜가 여전히 뜨거워 나는 호호 불며 먹는다.',{nar:1,bg:'stew',live:1,pre:500,sp:42}],[9,'','내 앞에 앉은 세 명의 대화가 유독 잘 들린다.',{nar:1,pre:900,sp:38}],
  [0,'???1','아무리 생각해도 이상해'],[0,'???1','무슨 근거로 그 마을에 레바테인이 있을 거라 짐작한 거야?'],[1,'???2','그러게 말이다.'],[0,'???1','10년도 더 된 이야기지만 선배들한테 들을 때마다 궁금하단 말이지'],[2,'???3','일반적인 열돔보다 몇 배 크다고 했었지?'],[1,'???2','다섯 배',{pre:500}],[2,'???3','그 정도면 마을 하나로 끝난 게 기적이네.'],[2,'???3','잘못했으면 세상이 멸망했을 수도 있겠어.'],
  [0,'???1','아, 그러면 이해된다.',{pre:600}],[0,'???1','있든 없든 다 죽는 건 기정사실이라고 생각한 거였구나'],[0,'???1','그 마을 이름이 시즈 맞지?',{pre:700,sp:44}],[-1,'','',{hold:2800}]];
const DUO=[[HERO,500],[RA,1100]],SEAT=[['빌헬름',250,390,115],['???',500,360,115,'#3f7078'],[SA,1100,360,115],['???',1350,390,115,'#74528a']],POPE=['교황',800,320,125],SC={
  feed:{bg:'feed',cast:[['배식',800,330]],lines:[[-1,'','배식 시간이다!',{bg:'dark',cry:1,sp:1}],[0,'','오늘은 배식이 넉넉하니 마음껏 퍼 가도 된다!'],[0,'','특히 노제스! 매일 몰래 두 그릇씩 가져가느라 힘들었지?',{add:['노제스',1190,400,120]}],[0,'','오늘은 몰래 가져갈 필요 없다.']]},
  laugh:{bg:'laugh',cast:[['???1',430,380],['???2',800,350],['???3',1170,380]],lines:LAUGH},
  meal:{bg:'meal',cast:DUO,lines:[[-1,'','',{bg:'bell',snd:'bell',hold:2600,live:1}],[-1,'','며칠째 들리지 않던 소리가 들린 걸 보니 새 식구인가?',{bg:'bell',live:1,nar:1,sp:42}],[0,HERO,'라피에, 왔어요?'],[0,HERO,'방금 종 울린 거 맞죠?'],[1,RA,'응, 나도 들었어',{pre:400}],[1,RA,'근데 누군지는 잘 모르겠어. 방금 외곽에 갔다 왔거든'],[0,HERO,'와서 스튜 떠요. 아직 안 식었으니까 맛있을 거예요.'],[1,RA,'좋네. 먹고 나서 대련이나 할까?']]},
  eat:{bg:'eat',cast:DUO,lines:[[-1,'','',{hold:1400}],[0,HERO,'외곽에는 왜 갔어요?'],[1,RA,'뭐.. 외곽의 게스트가 내 도움이 필요하다고 했어.',{pre:500}],[1,RA,'자세히는 못 알려 주고, 항상 하는 기사 처치지.'],[1,RA,'다 먹었다. 갈까?',{pre:900}]]},
  /* 대련 뒤 — 대련 자체는 게임 전투 (js/20-first-battle.js), 마지막 대사 '오늘은 여기까지 할까?'도 전투에서 */
  bye:{bg:'spar',cast:DUO,lines:[[0,HERO,'그럼 저 오늘은 이만 돌아가 볼게요.'],[0,HERO,'내일이면 번제비가 나와서 집으로 가야 해요.'],[1,RA,'...네가 원한다면 내가 그거 끝내 줄 수 있는데.',{pre:900,sp:46}],[1,RA,'어쨌든, 내일도 돌아올 거지?',{pre:700}],{choice:['네, 돌아올게요.','글쎄요, 달라질 수도요.']},[1,RA,['그래, 기다리고 있을게','그럼 기대할게'],{pre:[500,1600],sp:48}]]},
  /* 집 → 꿈 → 시작 화면. 꿈의 하늘은 시작 화면의 낮 하늘과 같은 빛깔이고, keep = 시작 화면 위에서 서서히 걷힘 */
  home:{bg:'out',keep:1,cast:[[HERO,980,600,70]],lines:[[-1,'','',{hold:2200}],[-1,'','',{bg:'shut',live:1,hold:2000}],[-1,'','오랜만에 돌아온 집은 먼지투성이였다.',{bg:'dust',live:1,nar:1,sp:42}],[-1,'','붉은 천으로 가족에게 받은 검을 감싼다.',{bg:'wrap',live:1,nar:1,sp:42}],[-1,'','',{bg:'sleep',hold:2400}],
    [-1,'','',{bg:'dream',live:1,hold:1800}],[-1,'','자유로운 푸른 곳이다.',{bg:'dream',live:1,nar:1,sp:52}],[-1,'','보육원을 떠난 뒤로 2년 만이다.',{bg:'dream',live:1,nar:1,sp:46}],[-1,'','저곳이 어떤 곳인지는 모르지만, 다시 그곳에 가고 싶다는 욕심이 생긴다.',{bg:'dream',live:1,nar:1,sp:46}],[-1,'','',{bg:'dream',live:1,hold:2600}]]},
  /* ---- 1장: 대사는 새 기획서 「시나리오 작성안」 문장 그대로. 배경은 js/65-talk-art.js ---- */
  open:{bg:'door',cast:[[PR,800]],lines:[[-1,'','',{bg:'bed',hold:1200}],[-1,'','그러려면 먼저 노르드교를 탈퇴해야 한다.',{bg:'bed',nar:1,sp:46}],[-1,'','',{bg:'tear',live:1,snd:'rip',hold:3000}],[-1,'','',{bg:'knock',live:1,snd:'knock',hold:2600}],
    [0,PR,'전달드릴 게 있어 왔습니다'],[0,PR,'안타까운 소식이지만 이번 접전으로 인해'],[0,PR,'부모님께서 돌아가셨습니다.'],[0,PR,'기사로서 마지막까지 수고 많으셨기에 기도를...',{pre:900}],[0,PR,'이번이 마지막 번제비입니다.',{pre:700}],
    [0,PR,'그런데 저 칼은....',{bg:'blade',pre:500,sp:75}],[0,PR,'당신, 이단이군요?',{pre:1500,sp:55}],[0,PR,'..이단은 처형입니다',{pre:2300,sp:18,shake:1}]]},
  win:{bg:'door',cast:[[PR,1000],[HERO,600]],lines:[[0,PR,'저를 살려 놓으셔도'],[0,PR,'이미 낙인이 찍히셨답니다...?'],[1,HERO,'아쉬운 거지.',{pre:600}],[0,PR,'돌이킬 수 없으세요 이제..',{pre:500}],[-1,'','',{bg:'brand',live:1,snd:'low',hold:2400}]]},
  rapie:{bg:'road',cast:DUO,lines:[[1,RA,'...안녕 한참 찾았어'],[1,RA,'일단 먼저 물어볼게.'],[1,RA,'왜 그런 짓을 한 거야?'],[1,RA,'아니, 신도들 건드린 건 잘했어'],[1,RA,'집에 갔다 왔어, 갈기갈기 찢겨 있더라.',{pre:600}],[1,RA,'지금이라도 돌아오면 없던 일로 할 수 있어. 항상 있는 노르드교와 노른교의 분쟁이야.'],[1,RA,'그러니까 돌아와'],{choice:['말로 설명한다','무기를 겨눈다']}]},
  explain:{bg:'road',cast:DUO,lines:[[0,HERO,'이제 더 이상 그곳에 머물지 않을 거예요.'],[0,HERO,'남아야 할 이유가 사라졌거든요'],[1,RA,'그게 무슨...'],[1,RA,'...그래 떠나기로 했다면 이해해 줄게'],[1,RA,'...다른 단원들이 널 노리고 있어 형제들끼리 싸우는 건 안 되지만.. 넌 이제 형제가 아니니까'],[1,RA,'몸조심해']]},
  blade:{bg:'road',cast:DUO,lines:[[1,RA,'...그것이 너의 선택이구나'],[1,RA,'그래 더 이상 할 말은 없어'],[1,RA,'가. 네가 뭘 바라는지는 모르겠네.'],[1,RA,'앞으로 단원들이 너를 노릴 거야 조심해']]},
  /* all = 배경이 바뀌어도 얼굴을 그림, x.cast = 얼굴을 통째로 바꿈 */
  flash:{bg:'flesh',all:1,cast:[['이행자',800,360,160]],lines:[[-1,'','저 모습, 어딘가에서 본 적 있다',{bg:'past',nar:1}],[-1,'','',{cast:[['이행자',560,370]],snd:'flesh',hold:1600}],[0,'이행자','도축 완료. 분배 시작',{snd:'flesh'}],[1,'???','항상 수고가 많아.',{add:['???',1160,370]}],[1,'???','아 게스트가 굳이 감사 인사 전하지 말라고 했는데'],[1,'???','뭐 상관없겠지 받아 갈게.'],[-1,'','',{cast:[['이행자',560,370]],snd:'low',hold:2200}]]},
  council:{bg:'hall',all:1,cast:[['???',250,390,115,'#4f7360'],...SEAT.slice(1)],lines:[[0,'???','이대로는 안 됩니다. 이단이 교단 안으로 들어왔다니까요?'],[0,'???','무슨 짓을 할지도 모르는데 심지어 에인헤랴르 한 명은 완전히 부서져서-'],[1,'???','빌헬름 씨 진정하세요. 아직까지 피해자는 없으니 섣불리 판단하는 건...',{cast:SEAT}],[2,SA,'막아야 합니다. 처형까지 생각하고 있습니다.'],[0,'빌헬름','사히테! 조금만 진정하고'],[2,SA,'저는 지금 진정되어 있으니까 빨리 결정해야 합니다. 제발'],[3,'???','일단 망치부터 놓고...',{pre:500}],
    [-1,'','',{bg:'open',live:1,snd:'door',hold:1900}],[4,'교황 ???','정숙',{bg:'opened',add:POPE,sp:90,shake:1}]]},
  sortie:{bg:'hall',all:1,cast:[...SEAT,POPE],lines:[[-1,'','',{bg:'gate',cast:[],hold:1500}],[1,'???','이젠 정말로...',{cast:[...SEAT,POPE]}],[0,'빌헬름','누군가가 나서야겠군'],[2,SA,'제가 하죠, 망치의 해금을 요청합니다'],[4,'레겔','안 돼, 그러면 죽여 버릴 거잖니'],[4,'레겔','망치는 써도 돼, 하지만 해금은 안 돼'],[2,SA,'... 네',{pre:900,sp:70}],[-1,'','',{bg:'march',live:1,cast:[[SA,800,340,150]],snd:'step',hold:2200}]]}
};

/* ---- 대화 화면 ---- */
function talkScene(key,done){score.camp(['feed','laugh','meal','eat'].includes(key));const D=SC[key],L=document.createElement('div');$('#vn')?.remove();L.id='vn';
  L.innerHTML=`<div class="vpic"></div><div class="vbar"></div><div class="vbx" hidden><b class="vwho"></b><p class="vtx"></p><i class="vnx"></i></div><div class="vtool"><button class="btn-ghost" data-k="music" aria-pressed="${SET.music!==false}">음악 ${SET.music===false?"끔":"켬"}</button><button class="btn-ghost" data-k="log">기록</button><button class="btn-ghost" data-k="auto">자동</button><button class="btn-ghost" data-k="skip">건너뛰기</button></div>`;stage.appendChild(L);
  const pic=L.firstChild,bx=L.querySelector('.vbx'),who=L.querySelector('.vwho'),tx=L.querySelector('.vtx'),cast=D.cast.slice(),LN=D.lines,hist=[];let i=-1,tm=0,at=0,live=0,full='',auto=false,busy=false,over=false,last='',wait=0,wt=0,pk=0,pend=0;
  /* 저절로 넘어가는 예약(자동 · 대사 없는 장면 · 뜸 들이기): 기록 창이 떠 있는 동안에는 멈춰 있다가 닫으면 다시 잡힘 */
  const clear=()=>{clearInterval(tm);clearTimeout(at);clearInterval(live);tm=at=live=pend=0},arm=(f,ms)=>{clearTimeout(at);pend=[f,ms];at=setTimeout(()=>{if(busy)return;pend=0;f()},ms)},end=()=>{if(over)return;over=true;clear();if(D.keep){L.style.pointerEvents='none';done(pk);setTimeout(()=>{L.style.transition='opacity 1.5s';L.classList.add('off');setTimeout(()=>L.remove(),1550)},250);return}L.classList.add('off');setTimeout(()=>{L.remove();done(pk)},330)};
  const put=n=>{const a=document.createElement('span'),b=document.createElement('span');a.textContent=full.slice(0,n);b.textContent=full.slice(n);b.style.visibility='hidden';tx.replaceChildren(a,b)};
  const draw=(bg,on)=>{const t0=performance.now(),p=(t=1.3)=>{pic.innerHTML=TALK_ART.still(bg,t,bg===D.bg||D.all?cast.map((c,k)=>({name:c[0],x:c[1],y:c[2],k:c[3],c:c[4],lit:on<0||k===on,hop:k===on})):[])};if(last.split('|')[0]!==bg){pic.classList.remove('in');void pic.offsetWidth;pic.classList.add('in')}p();last=bg+'|'+on;return()=>{live=setInterval(()=>p((performance.now()-t0)/1000),50)}};
  const next=()=>{if(over||busy)return;if(wait){if(performance.now()-wt<450)return;const w=wait;wait=0;clearTimeout(at);at=pend=0;return w()}if(tm){clearInterval(tm);tm=0;put(full.length);bx.classList.add('ok');if(auto)arm(next,1500);return}clear();if(++i>=LN.length)return end();const l=LN[i];
    if(l.choice){busy=true;pop(l.choice.map((c,k)=>`<button class="vch" data-c="${k}"><i aria-hidden="true"></i>${c}</button>`).join(''),k=>{pk=k;hist.push(['','▸ '+l.choice[k]])},'ch');return}
    const[on,nm,t0,x={}]=l,t=Array.isArray(t0)?t0[pk]:t0;const show=()=>{wait=0;if(x.cast)cast.splice(0,cast.length,...x.cast);if(x.add)cast.push(x.add);const go=draw(x.bg||D.bg,on);if(x.live)go();if(x.snd)snd(x.snd,.8);if(x.shake){L.classList.remove('sh');void L.offsetWidth;L.classList.add('sh')}
    if(!t){bx.hidden=true;arm(next,x.hold);return}
    bx.hidden=false;bx.classList.toggle('nar',!!x.nar);L.classList.toggle('cry',!!x.cry);bx.classList.remove('ok');who.textContent=nm;who.hidden=!nm;hist.push([nm,t]);full=t;put(0);let n=0;const sp=x.sp||28,step=()=>{put(++n);if(n>=full.length){tm=0;bx.classList.add('ok');if(auto)arm(next,1500);return}
      /* 문장 안의 숨: 말줄임은 한 점씩, 쉼표 · 마침표 뒤는 잠깐 멈춤 */
      const c=full[n-1],q=full[n];tm=setTimeout(step,c==='\n'?900:c==='.'&&(q==='.'||full[n-2]==='.')?170:q===' '&&/[.?!]/.test(c)?420:q===' '&&c===','?240:sp)};tm=setTimeout(step,sp)};
    const pre=Array.isArray(x.pre)?x.pre[pk]:x.pre;if(pre){bx.hidden=true;wait=show;wt=performance.now();arm(show,pre)}else show()};
  const pop=(h,cb,cls='')=>{const o=document.createElement('div');o.className='vpop '+cls;o.innerHTML=`<div class="${cls==='ch'?'vchs':'panel'}">${h}</div>`;o.onclick=e=>e.stopPropagation();L.appendChild(o);o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{o.remove();busy=false;cb&&cb(+b.dataset.c);next()})};
  L.onclick=next;L.querySelectorAll('[data-k]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(busy)return;const k=b.dataset.k;
    if(k==='music'){SET.music=SET.music===false;saveSet();score.unlock();score.sync();b.setAttribute('aria-pressed',String(SET.music));b.textContent=SET.music?'음악 켬':'음악 끔';return}
    if(k==='auto'){auto=!auto;b.classList.toggle('on',auto);if(auto&&!tm)arm(next,700)}
    else if(k==='skip'){clear();wait=0;const j=LN.findIndex((l,n)=>n>i&&l.choice);if(j<0)return end();i=j-1;const l=LN[i];draw(D.bg,l[0]);bx.hidden=false;who.textContent=l[1];full=l[2];put(full.length);next()}
    else{busy=true;clearTimeout(at);const o=document.createElement('div');o.className='vpop';o.innerHTML=`<div class="panel cut-logbox"><div class="ptitle">기록</div><div class="cut-loglist">${hist.map(h=>`<p>${h[0]?`<b>${h[0]}</b>`:''}${h[1]}</p>`).join('')||'<p>아직 지나간 대사가 없다.</p>'}</div><button class="btn-ghost">닫기</button></div>`;o.onclick=e=>e.stopPropagation();L.appendChild(o);o.querySelector('button').onclick=()=>{o.remove();busy=false;if(pend)arm(pend[0],pend[1])}}});
  next()}

/* ---- 진행 ---- */
const NODES=[['feed','배식',800,196],['laugh','웃는 단원들',508,352],['meal','종소리와 밥',612,640],['spar','라피에와 대련',988,640]];
const black=(fn,ms=420)=>{let v=$('#blk');if(!v){v=document.createElement('div');v.id='blk';document.body.appendChild(v);void v.offsetWidth}v.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>v.classList.remove('on'),60)},ms)};
const screen=h=>{openScreen(h,{full:true}).classList.add('ch0')};
function begin(again){endTitleScene();closeModal();S.run=null;S.C=null;S.busy=false;hideCombatUI();renderTop();viewFor('title');S.screen='ch0';R={at:-1,again:!!again};screen('');
  /* 인트로(js/54-intro.js) → '배식 시간이다!' */
  const feed=()=>talkScene('feed',()=>talkScene('laugh',()=>{R.at=1;tentMap()})),go=()=>INTRO.run(feed);again?go():titleCard(go)}
/* 처음 켰을 때: 첫 대사 앞에 게임 제목을 2초 남짓. 누르면 바로 넘어감 */
function titleCard(done){const d=document.createElement('div');let over=false;d.id='tcard';d.innerHTML='<h1>Embalmed End.<small>박제된 마침표</small></h1>';stage.appendChild(d);
  const end=()=>{if(over)return;over=true;d.classList.add('off');done();setTimeout(()=>d.remove(),420)};d.onclick=end;setTimeout(end,2800)}
function enter(i){R.at=i;if(i===2)return talkScene('meal',()=>talkScene('eat',tentMap));if(i<3)return talkScene(NODES[i][0],tentMap);
  score.camp(false);black(()=>{$('#screen').innerHTML='';sparStart('ch0')})}
/* 대련이 끝난 뒤 (js/20-first-battle.js) → 작별 → 집 → 꿈 → 시작 화면 */
function after(){black(()=>{S.run=null;S.C=null;S.busy=false;hideCombatUI();renderTop();S.screen='ch0';screen('');
  talkScene('bye',()=>black(()=>talkScene('home',()=>{const n=!seen();mark();showTitle({menu:true,first:n&&!R.again})})))})}
/* 화면을 돌렸을 때: 지도만 다시 그림 (대화 화면은 그대로) */
const render=()=>{if(!$('#vn')&&R.at>=0)tentMap()};
/* 첫 판의 등반: 빛이 차오른 뒤 꼭대기에서 떨어짐 → then */
function fall(then){let done=false;S.screen='ch0';screen('');const cv=document.createElement('canvas');cv.id='fallc';cv.setAttribute('aria-hidden','true');$('#wrap').appendChild(cv);
  const go=()=>{if(done)return;done=true;black(()=>{cv.remove();then()},320)};cv.onclick=go;
  const g=cv.getContext('2d'),s0=performance.now(),F=CH0_FALL,fr=()=>{if(!cv.isConnected)return;const q=Math.min(devicePixelRatio||1,1.25),W=Math.round(innerWidth*q),H=Math.round(innerHeight*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const t=(performance.now()-s0)/1000;F.fall(g,W,H,REDUCED?1.2:Math.min(t,F.LEN));if(!done&&t>F.LEN-.32)go();if(!REDUCED)requestAnimationFrame(fr)};fr();if(REDUCED)setTimeout(go,2600)}
/* 1장 오프닝: 떨어진 뒤(꿈에서 깸) → 붉은 천을 찢음 → 문 두드리는 소리 → 성직자 */
let PRE=null;const opening=done=>{PRE=new Image();PRE.src=ENEMY_IMG.priest;talkScene('open',()=>done())};
/* 1장 판 도중의 대화 장면 — 끝나면 done(고른 선택지 번호) */
const talk=(key,done)=>{if(!SC[key])return done&&done(0);talkScene(key,k=>done&&done(k))};

/* ---- 천막 지도: 위에서 내려다본 팔각형 ---- */
const IC={feed:'<path d="M5 22h38c0 11-7 17-13 18H18C12 39 5 33 5 22z"/><path class="st" d="M17 15q-4-4 0-9M25 15q-4-4 0-9M33 15q-4-4 0-9" style="stroke-width:3"/>',laugh:'<path d="M6 8h36v24H25L14 42V32H6z"/><path d="M14 19h4M22 19h4M30 19h4" stroke="#15120e" stroke-width="4"/>',meal:'<path d="M24 4c3 0 4 2 4 4 7 2 9 8 9 15l4 11H7l4-11c0-7 2-13 9-15 0-2 1-4 4-4z"/><path d="M19 37h10a5 5 0 0 1-10 0z"/>',spar:'<path d="M37 7h5v5L20.5 33.5l-5-5z"/><path class="st" d="M11 25.5l11.5 11.5M15.5 34.5L9 41"/><circle cx="7.5" cy="42.5" r="3"/>',talk:'<circle cx="16" cy="14" r="7"/><path d="M4 40c0-12 5-17 12-17s12 5 12 17z"/><circle cx="34" cy="17" r="6"/><path d="M30 40c0-7-1-11-3-14 2-2 4-2 7-2 6 0 10 5 10 16z"/>'};
const OCT=[[620,96],[980,96],[1238,250],[1262,560],[1030,800],[570,800],[338,560],[362,250]],pt=a=>a.map(p=>p.join(' ')).join('L');
function tentMap(){S.screen='ch0';$('#vn')?.remove();const C=[800,450],next=R.at+1;
  const sc=(k,dy=0)=>OCT.map(([x,y])=>[Math.round(C[0]+(x-C[0])*k),Math.round(C[1]+(y-C[1])*k+dy)]),wall=sc(1.075,-26),inn=sc(1),rnd=mulberry(5);
  let s='';/* 바깥 땅 */
  for(let i=0;i<150;i++){const x=rnd()*1900-150,y=rnd()*1100-100;s+=`<path d="M${x} ${y}l${8+rnd()*26} -4l10 8l-26 5z" fill="${i%3?'#13161a':'#262a2e'}"/>`}
  s+=`<path d="M${pt(sc(1.13,20))}Z" fill="#050608" opacity=".7"/><path d="M${pt(wall)}Z" fill="#3a2429"/>`;
  wall.forEach((p,i)=>{const j=(i+1)%8,a=wall[j],b=inn[j],c=inn[i];s+=`<path d="M${pt([p,a,b,c])}Z" fill="${['#6d232b','#5c1e27','#431820','#37141b','#2c1118','#37141b','#4c1b23','#611f29'][i]}" stroke="#16090d" stroke-width="3"/>`});
  s+=`<path d="M${pt(inn)}Z" fill="url(#fl)"/>`;
  OCT.forEach(p=>s+=`<path d="M${C}L${p}" stroke="#0d0b0e" stroke-width="2" opacity=".5"/>`);[.8,.42].forEach(k=>s+=`<path d="M${pt(sc(k))}Z" fill="none" stroke="#6b5d47" stroke-width="1.2" opacity=".35"/>`);
  for(let i=0;i<70;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*330;s+=`<path d="M${800+Math.cos(a)*r*1.2} ${450+Math.sin(a)*r*.95}l${8+rnd()*16} -3l7 6l-18 3z" fill="${i%2?'#1a1517':'#4b3f38'}" opacity=".5"/>`}
  /* 자리마다 놓인 것 */
  const pr=(x,y,r,b)=>`<g transform="translate(${x} ${y}) rotate(${r})">${b}</g>`,bx=(w,h,c,d)=>`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="${c}" stroke="#0d0b0e" stroke-width="3"/><rect x="${-w/2+4}" y="${-h/2+4}" width="${w-8}" height="6" fill="${d}"/>`,
    stool=(x,y)=>`<circle cx="${x}" cy="${y}" r="13" fill="#4a382f" stroke="#0d0b0e" stroke-width="3"/><circle cx="${x-3}" cy="${y-3}" r="6" fill="#6a5140"/>`;
  s+=pr(800,150,0,bx(330,34,'#4a382f','#6a5140')+'<circle cx="-95" r="30" fill="#17151a" stroke="#5c5a61" stroke-width="6"/><circle cx="-95" r="20" fill="'+'#a36c38'+'"/>')+pr(444,318,-58,bx(150,56,'#4a382f','#6a5140'))+stool(405,390)+stool(470,268)+stool(545,275)+pr(560,722,0,bx(170,40,'#4a382f','#6a5140'))+stool(500,682)+pr(1090,706,-42,'<path d="M-70 -4h140M-70 10h110" stroke="#797e87" stroke-width="6"/><path d="M60 -14v20" stroke="#ae8d54" stroke-width="6"/>')+pr(1176,296,58,bx(110,40,'#3a3034','#5b4a4d'));
  /* 천막 입구 */
  const gate=[[708,800],[892,800],[905,832],[695,832]];
  s+=`<path d="M${pt(gate)}Z" fill="#1c0b10"/><path d="M800 800V832" stroke="#6d232b" stroke-width="3"/>`;
  /* 길과 화살표 */
  for(let i=0;i<3;i++){const a=NODES[i],b=NODES[i+1],dx=b[2]-a[2],dy=b[3]-a[3],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,x1=a[2]+ux*58,y1=a[3]+uy*58,x2=b[2]-ux*62,y2=b[3]-uy*62,done=i<R.at,now=i===R.at;
    s+=`<g class="arr${done?' done':now?' now':''}"><path class="medge${done||now?' walked':''}" d="M${x1} ${y1}L${x2} ${y2}"/><path d="M0 0L-18 -9L-12 0L-18 9Z" transform="translate(${x2+ux*8} ${y2+uy*8}) rotate(${Math.atan2(uy,ux)*57.3})"/></g>`}
  NODES.forEach((n,i)=>{const av=i===next,vis=i<=R.at,r=i?36:42,w=n[1].length*19+26;
    s+=`<g class="mnode ${av?'avail':vis?'visited':'ahead'}${i===R.at?' cur':''}" ${av?`data-n="${i}" tabindex="0" role="button" aria-label="${n[1]}"`:''}>${av?`<circle class="pulse" cx="${n[2]}" cy="${n[3]}" r="${r}"/>`:''}<circle class="ring" cx="${n[2]}" cy="${n[3]}" r="${r}"/><g class="ic" transform="translate(${n[2]-22} ${n[3]-22}) scale(.92)">${IC[n[0]]}</g></g><g class="dmzone${av?' on':''}"><rect x="${n[2]-w/2}" y="${n[3]+r+9}" width="${w}" height="30"/><text x="${n[2]}" y="${n[3]+r+25}">${n[1]}</text></g>`});
  screen(`<div class="tmap"><svg viewBox="${S.orient==='port'?'310 20 980 860':'0 0 1600 900'}" preserveAspectRatio="xMidYMid ${S.orient==='port'?'meet':'slice'}"><defs><radialGradient id="fl"><stop stop-color="#5a4a40"/><stop offset=".6" stop-color="#352b2a"/><stop offset="1" stop-color="#1b1619"/></radialGradient><linearGradient id="lt" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#ffcf8f" stop-opacity=".75"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></linearGradient><linearGradient id="lt2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd9a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></linearGradient></defs>${s}</svg></div>`);const go=()=>enter(next),n=$('#screen [data-n]');n.onclick=e=>{e.stopPropagation();go()};n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};}
return{first,begin,after,render,fall,opening,talk}})();
if(S.screen==='ch0'){if(CH0.first())CH0.begin();else showTitle({menu:!!S.titleMenu})}
