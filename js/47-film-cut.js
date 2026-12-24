/* ================= 1장 컷신 — 도형 애니메이션(47-film-*.js)을 게임 컷신 창에 연결 =================
   대사는 게임이 갖고 있다. SC_CUT 의 글 줄(text · mono)이 장면의 줄 순서와 1:1 이고, 게임에 없던 장면(rapie · explain · blade · phase)은 SC_FILM 에 적는다
   (대사 출처: 기획서 시나리오 작성안 1장 5노드 라피에).
   선택지가 있는 장면(rapie)은 마지막 줄 뒤에 누르면 그 그림 위에서 선택지가 뜬다
   누르기: 글이 찍히는 중 = 다 찍음 / 줄 도중 = 그 줄을 넘김 / 줄이 끝나 멈춘 뒤 = 다음 줄 / 대사 사이 = 다음 줄 앞으로 (0.6초 뒤부터)
           대사가 없는 장면(phase · fall)은 눌러도 넘어가지 않는다 — 전투 중에 카드를 누르다 넘겨 버리지 않게. 건너뛰기 단추는 그대로
   소리: 게임의 음량 · 효과음 설정을 따른다. 장면 소리가 따로 있으므로 cutBeep 은 울리지 않는다
   번쩍임: 설정 '번쩍임 연출'이 꺼져 있으면 화면 전체가 밝게 번쩍이는 전환을 어둡게 넘긴다 */
const SC_FILM={
  rapie:{lines:[
    {who:'라피에',text:'"...안녕 한참 찾았어"'},
    {who:'라피에',text:'"일단 먼저 물어볼게."'},
    {who:'라피에',text:'"왜 그런 짓을 한 거야?"'},
    {who:'라피에',text:'"아니, 신도들 건드린 건 빼고 말할게"'},
    {who:'라피에',text:'"지금이라도 돌아오면 없던 일로 할 수 있으니깐 다시 너가 있을 곳으로 돌아와."'}],
    choice:[{t:'말로 설명한다',go:'explain'},{t:'칼을 겨눈다',go:'blade'}]},
  explain:{lines:[
    {who:'주인공',text:'"이제 더 이상 그곳에 머물지 않을 거예요."'},
    {who:'주인공',text:'"남아야 할 이유가 사라졌거든요"'},
    {who:'라피에',text:'"그게 무슨..."'},
    {who:'라피에',text:'"...그래 떠나기로 했다면 이해해 줄게"'},
    {who:'라피에',text:'"...다른 단원들이 널 노리고 있어 형제들끼리 싸우는 건 안 되지만.. 넌 이제 형제가 아니니깐"'},
    {who:'라피에',text:'"몸조심해"'}]},
  blade:{lines:[
    {who:'라피에',text:'"...그것이 너의 선택이구나"'},
    {who:'라피에',text:'"그래 더 이상 할 말은 없겠지"'},
    {who:'라피에',text:'"가. 네가 뭘 원하는지는 모르겠어."'},
    {who:'라피에',text:'"앞으로 단원들이 너를 노릴 거야 조심해"'}]},
  phase:{lines:[]},
  /* 1장 시작: 떨어지며 깨어남 → 붉은 천을 찢음. marks = 누르면 건너뛸 자리, cues = 소리 */
  wake:{lines:[],marks:[3,6,7.4],cues:[[6.12,'n_puff.wav']]}
};
const FILM_SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const filmLines=key=>SC_FILM[key]?SC_FILM[key].lines:SC_CUT[key]?SC_CUT[key].steps.filter(s=>s.text||s.mono).map(s=>s.mono?{mono:s.mono}:{who:s.who,text:s.text,punch:s.punch}):null;
const filmHas=key=>typeof MidgardPlayer!=='undefined'&&typeof MidgardBoard!=='undefined'&&MidgardScenes.some(s=>s.key===key)&&!!filmLines(key);
function filmScene(key,done){let L=$('#cutlayer');if(L)L.remove();
  L=document.createElement('div');L.id='cutlayer';L.className='cut film';
  L.innerHTML='<div class="cut-film"></div><div class="cut-shade"></div><div class="cut-sub" hidden><div class="cut-who"></div><div class="cut-line"></div></div><div class="cut-tools"><button class="btn-ghost" data-k="log">기록</button><button class="btn-ghost" data-k="skip">건너뛰기</button></div>';
  stage.appendChild(L);requestAnimationFrame(()=>L.classList.add('on'));
  const host=L.querySelector('.cut-film'),sub=L.querySelector('.cut-sub'),who=L.querySelector('.cut-who'),line=L.querySelector('.cut-line'),hist=[];
  let cueN=0,cur=key,lines=[],slots=[],n=0,li=-1,open=false,extra=-1,timer=null,full='',ended=false,paused=false,asking=false,mark=0;
  const vol=()=>{const v=Math.max(0,Math.min(100,SET.vol==null?100:SET.vol))/100;return SET.sound?v*v:0};
  try{MidgardBoard.calm=!SET.flash||REDUCED}catch(e){}
  const draw=k=>{const a=document.createElement('span'),b=document.createElement('span');a.textContent=full.slice(0,k);b.textContent=full.slice(k);b.style.visibility='hidden';line.replaceChildren(a,b)};
  const say=i=>{const st=lines[i];if(!st)return;clearInterval(timer);timer=null;sub.hidden=false;full=st.mono||st.text;who.textContent=st.who||'';who.hidden=!st.who;hist.push([st.who||'',full]);line.className='cut-line'+(st.mono?' mono':'');
    if(st.punch){line.textContent=full;const wide=line.offsetWidth*1.2>L.clientWidth*.8;void line.offsetWidth;line.classList.add(wide?'shake':'punch')}
    draw(0);let k=0;const per=Math.max(1,Math.ceil(full.length/46));
    timer=setInterval(()=>{if(paused)return;k+=per;draw(k);if(k>=full.length){clearInterval(timer);timer=null}},26)};
  /* 줄 i 가 끝난 뒤 다음 줄까지 틈이 길면 자막을 치운다 */
  const gap=i=>{const nx=i+1<n?slots[i+1]:null;if(!nx||nx[0]-slots[i][1]>.4)sub.hidden=true};
  const film=new MidgardPlayer(host,{step:true,muted:!vol(),src:k=>SC_FILM[k]&&SC_FILM[k].cues?FILM_SILENT:'',
    onchange(f){const q=SC_FILM[cur]&&SC_FILM[cur].cues;if(!q||f.state!=='playing')return;while(cueN<q.length&&f.time>=q[cueN][0]){const x=q[cueN++];if(f.time-x[0]<.5&&vol()){const a=new Audio('sfx/'+x[1]);a.volume=Math.min(1,vol()*.7);a.play().catch(()=>{})}}},
    online(k,i){li=i;open=true;say(i)},oncue(){open=false},onend(){fin()}});L.film=film;
  const end=()=>{if(ended)return;ended=true;clearInterval(timer);try{film.pause()}catch(e){}L.classList.remove('on');setTimeout(()=>{try{film.destroy()}catch(e){}L.remove();if(done)done()},380)};
  const start=k=>{cur=k;lines=filmLines(k)||[];slots=MidgardScenes.find(s=>s.key===k).lines;n=Math.min(lines.length,slots.length);li=-1;open=false;extra=-1;sub.hidden=true;clearInterval(timer);timer=null;mark=performance.now();
    film.load(k,n);film.audio.volume=vol();film.audio.muted=!vol();cueN=0;film.play()};
  /* 장면이 끝남: 자리보다 글이 더 많으면 남은 글을 마저 → 선택지 → 끝 */
  const fin=()=>{if(ended)return;open=false;if(extra<0&&lines.length>n){extra=n;return say(extra)}after()};
  const pick=()=>SC_FILM[cur]&&SC_FILM[cur].choice;
  const after=()=>{const c=pick();if(c)return ask(c);end()};
  const over=(html,bind)=>{paused=true;const was=film.state==='playing';if(was)film.pause();const o=document.createElement('div');o.className='cut-over';o.innerHTML=html;o.addEventListener('click',e=>e.stopPropagation());L.appendChild(o);
    const close=go=>{o.remove();paused=false;if(was&&go!==false&&!ended)film.play()};bind(o,close)};
  const ask=ch=>{asking=true;clearInterval(timer);timer=null;draw(full.length);over(`<div class="panel cut-ask"><div class="choices" style="flex-direction:column;gap:10px">${ch.map((c,k)=>`<button class="plate-btn" data-ch="${k}">${c.t}</button>`).join('')}</div></div>`,(o,close)=>{o.style.background='#0005';
    o.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const c=ch[+b.dataset.ch];close(false);asking=false;hist.push(['','▸ '+c.t]);if(c.go&&filmHas(c.go))start(c.go);else end()})})};
  const next=()=>{if(ended||paused)return;if(timer){clearInterval(timer);timer=null;draw(full.length);return}
    if(extra>=0){if(extra<lines.length-1)return say(++extra);extra=lines.length;return after()}
    const st=film.state,now=performance.now();
    if(pick()&&li===n-1&&lines.length<=n&&(st==='waiting'||open)){open=false;film.pause();return ask(pick())}/* 선택지는 마지막 줄의 그림 위에서 고른다 (장면 끝의 어두워짐까지 가지 않음) */
    if(st==='waiting'){gap(li);mark=now;return film.play()}
    if(st==='paused'||st==='ready')return film.play();
    {const mk=SC_FILM[cur]&&SC_FILM[cur].marks;if(!n&&mk){if(now-mark<500)return;const x=mk.find(x=>x>film.time+.2);if(!x)return end();mark=now;film.seek(x);return film.play()}}
    if(!n&&!/^(phase|fall)$/.test(cur))return end();/* 대사 없는 전투 앞 장면은 누르면 넘어감 */
    if(st!=='playing'||!n)return;
    if(open){open=false;gap(li);mark=now;return film.jump()}
    if(now-mark<600)return;mark=now;film.jump()};
  L.addEventListener('click',next);
  L.querySelector('[data-k="skip"]').addEventListener('click',e=>{e.stopPropagation();if(paused)return;
    over('<div class="panel cut-ask"><div class="ptitle">진짜로 건너뜁니까?</div><div class="cut-askb"><button class="btn-main" data-y="1">예</button><button class="btn-ghost" data-y="0">아니오</button></div></div>',(o,close)=>{
      o.querySelector('[data-y="1"]').onclick=()=>{close(false);film.pause();clearInterval(timer);timer=null;sub.hidden=true;extra=lines.length;after()};/* 건너뛰어도 선택지에서는 멈춤 */
      o.querySelector('[data-y="0"]').onclick=()=>close()})});
  L.querySelector('[data-k="log"]').addEventListener('click',e=>{e.stopPropagation();if(paused)return;
    over(`<div class="panel cut-logbox"><div class="ptitle">기록</div><div class="cut-loglist">${hist.map(h=>`<p>${h[0]?`<b>${h[0]}</b>`:''}${h[1]}</p>`).join('')||'<p>아직 지나간 대사가 없다.</p>'}</div><button class="btn-ghost" data-c="1">닫기</button></div>`,(o,close)=>{o.querySelector('[data-c]').onclick=()=>close()})});
  start(key)}
/* 5막 라피에 — 사건 칸 하나. 대화만 하고 지도로 돌아간다 (전투 없음) */
function showRapie(){const r=S.run;try{hideCombatUI()}catch(e){}
  cutScene('rapie',()=>{r.flags=r.flags||{};r.flags.cutRapie=1;r.at=null;save();showMap()})}
