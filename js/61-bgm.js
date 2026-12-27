"use strict";
/* ================= 배경음 =================
   곡: 사히테전 1페이즈(sahite1) · 2페이즈(sahite2) · 0장 천막 안(tent)
   어느 곡을 틀지는 지금 화면 상태를 보고 정한다 — 나가기 · 패배 · 다시 시작에서도 저절로 꺼진다
     사히테전: 전투 시작부터 1페이즈 곡 → 2페이즈 연출이 뜨면 멎음 → 연출이 끝나면 2페이즈 곡 → 승패가 갈리면 멎음
     천막 안: 0장 배식부터 라피에와 작별까지 (대련 중에도 이어짐) → 집으로 넘어가면 멎음
   반복: 파일 끝에 곡의 앞 1초를 덧붙여 두고 0.5초 ↔ 0.5초 + 곡 길이 사이를 돈다 — 압축 파일 앞뒤의 빈칸과 상관없이 이어진다
   음량: 환경설정의 음량 · 효과음을 따른다 */
const BGM=(()=>{
  /* len 곡 길이(초) · in 켜질 때 · out 꺼질 때 걸리는 시간(초) */
  const T={sahite1:{len:57,in:.3,out:.7},sahite2:{len:87.27,in:.05,out:2},tent:{len:104.31,in:1.2,out:1.4}},VER='1';
  let ctx=null,master=null,cur=null,want=null;const cache=new Map();
  const vol=()=>{const v=Math.max(0,Math.min(100,SET.vol==null?100:SET.vol))/100;return SET.sound?v*v*.5:0};
  function boot(){if(ctx)return ctx;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    try{ctx=new A();master=ctx.createGain();master.gain.value=vol();master.connect(ctx.destination)}catch(e){ctx=null}return ctx}
  function load(k){if(cache.has(k))return cache.get(k);if(!boot())return Promise.reject();
    const p=fetch('sfx/bgm/'+k+'.mp3?v='+VER).then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()}).then(ab=>new Promise((ok,no)=>ctx.decodeAudioData(ab,ok,no)));
    cache.set(k,p);p.catch(()=>setTimeout(()=>{if(cache.get(k)===p)cache.delete(k)},8000));return p}
  function start(k,buf){const o=T[k],t=ctx.currentTime,g=ctx.createGain(),s=ctx.createBufferSource();
    s.buffer=buf;s.loop=true;s.loopStart=.5;s.loopEnd=.5+o.len;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+o.in);s.connect(g);g.connect(master);s.start(t);cur={k,s,g}}
  function stop(){if(!cur)return;const{k,s,g}=cur,o=T[k],t=ctx.currentTime;cur=null;
    s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};
    try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+o.out);s.stop(t+o.out+.05)}catch(e){try{s.stop()}catch(e2){}}}
  /* [지금 틀 곡, 미리 받아 둘 곡] */
  function pick(){
    if(typeof S==='undefined'||typeof SET==='undefined'||!SET.sound)return[null,null];
    const C=S.C,fight=S.screen==='combat'&&C;
    if(typeof CH0!=='undefined'&&CH0.tent){
      if(CH0.tent()){if(S.screen==='ch0'||fight&&S.run&&S.run.flags&&S.run.flags.sparFrom==='ch0')return['tent',null];CH0.tentOff()}
      else if(CH0.tentSoon())return[null,'tent'];
    }
    if(fight&&!C.over){const B=foes().find(f=>f&&f.key==='bishop');
      if(B){if((B.phase||1)>=2)return['sahite2',null];return[document.getElementById('cutlayer')?null:'sahite1','sahite2']}}
    return[null,null]}
  function tick(){let k=null,pre=null;try{[k,pre]=pick()}catch(e){}
    if(k!==want){want=k;if(cur&&cur.k!==k)stop();
      if(k&&!cur)load(k).then(b=>{if(want===k&&!cur)start(k,b)}).catch(()=>{})}
    if(pre)load(pre).catch(()=>{});
    for(const n of[...cache.keys()])if(n!==k&&n!==pre&&!(cur&&cur.k===n))cache.delete(n);
    if(ctx){try{master.gain.setTargetAtTime(vol(),ctx.currentTime,.05)}catch(e){}
      if((k||cur)&&ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{})}}
  /* 소리는 누른 뒤에야 낼 수 있다 — 막혀 있으면 다음에 누를 때 풀림 */
  const wake=()=>{if(ctx&&ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{})};
  for(const ev of['pointerdown','keydown','touchend'])document.addEventListener(ev,wake,true);
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;try{if(document.hidden)ctx.suspend();else if(want||cur)ctx.resume()}catch(e){}});
  setInterval(tick,200);
  return{tick,now:()=>({want,on:cur?cur.k:null,ctx:ctx?ctx.state:null,held:[...cache.keys()]})}})();
