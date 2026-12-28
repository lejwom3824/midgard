"use strict";
// Music shares the game clock, but not the effects mute or gain.
const score=(()=>{
  // 전투 변주 6곡 — 같은 84초 구조, 전투 도중 바뀌면 재생 위치를 유지한 채 1.5초 크로스페이드
  const VAR={field:'01_Field',nord:'02_Nord',norn:'03_Norn',elite:'04_Elite',inq:'05_Inquisitor',exec:'06_Executor'};
  const tracks={meal:['remainder_day'],first:['08_ISAID_Purification'],
    second:['orchestra','layer0','layer1','layer2','layer3']};
  for(const k in VAR)tracks[k]=[VAR[k]];
  const NORN=new Set(['priest','candidate','husk']);
  const CROSS=1.5,END=1;
  let camp=false,ctx,bus,focus,active='',voices=[],clock=null,generation=0,retired=-1,last=-1,paused=false;
  // Files load over the network here, so they are fetched ahead of the moment they play.
  const files=new Map();
  function grab(file){
    if(!files.has(file)){
      const p=fetch('sfx/bgm/'+file+'.mp3?v=1').then(res=>{if(!res.ok)throw Error(file);return res.arrayBuffer()});
      files.set(file,p);p.catch(()=>{if(files.get(file)===p)files.delete(file)});
    }
    return files.get(file);
  }
  const ahead=name=>{if(level())for(const file of tracks[name])grab(file).catch(()=>{})};
  // 지금 곡과 미리 받아 둘 곡만 남김
  function prune(names){const keep=new Set();for(const n of names)if(n&&tracks[n])for(const f of tracks[n])keep.add(f);for(const f of [...files.keys()])if(!keep.has(f))files.delete(f)}
  const level=()=>SET.music===false?0:Math.min(1,Math.max(0,(SET.musicVol??40)/100))**2*.52;
  function unlock(){
    if(!level()&&!active)return;
    try{
      if(!ctx){
        ctx=AC=AC||new(window.AudioContext||window.webkitAudioContext)();
        bus=ctx.createGain();focus=ctx.createGain();focus.connect(bus).connect(ctx.destination);
      }
      if(ctx.state!=='running'&&!document.hidden){paused=false;ctx.resume().catch(()=>{})}
      sync();
    }catch(e){console.warn('Music unavailable',e)}
  }
  function duck(dep=.65,duration=.25){
    if(!voices.length||!level())return;
    const p=focus.gain,t=ctx.currentTime;
    p.cancelScheduledValues(t);p.setTargetAtTime(dep,t,.014);p.setTargetAtTime(1,t+duration,.16);
  }
  function layers(n){
    if(active!=='second'||n===retired||!voices.length)return;
    retired=n;
    voices.forEach(({gain},i)=>gain.gain.setTargetAtTime(i===0||i>n?1:0,ctx.currentTime,.13));
  }
  // 지금 값에서 곧게 내려가거나 올라감
  function ramp(p,to,t,d){
    const now=ctx.currentTime,v=p.value;
    p.cancelScheduledValues(now);p.setValueAtTime(v,now);if(t>now)p.setValueAtTime(v,t);
    p.linearRampToValueAtTime(to,t+d);
  }
  // 전투 곡: 보스 → 전용 정예 → 일반 정예 → 소속 교단 → 일반 전투. null = 지금 곡 그대로
  function battle(C){
    const all=C.foes||(C.E?[C.E]:[]);
    const boss=all.find(f=>f&&f.key==='bishop'&&!f.dead);
    if(boss)return document.querySelector('#cutlayer.film')?'':boss.phase>=2?'second':'first';
    const fs=all.filter(f=>f&&f.hp>0&&!f.dead&&!f.fled&&!f.out);
    if(!fs.length)return null;
    const tier=f=>(ENEMY[f.key]||f).tier;
    if(fs.some(f=>f.key==='inquisitor'))return'inq';
    if(fs.some(f=>f.key==='nordJudge'))return'exec';
    if(fs.some(f=>tier(f)==='elite'))return'elite';
    const g=fs.find(f=>f.nord||NORN.has(f.key));
    return g?(g.nord?'nord':'norn'):'field';
  }
  async function load(name,token,cross){
    try{
      const buffers=await Promise.all(tracks[name].map(async file=>{
        return ctx.decodeAudioData((await grab(file)).slice(0));
      }));
      if(token!==generation)return;
      const when=ctx.currentTime+.045,end=Math.min(...buffers.map(b=>b.duration));
      const n=name==='second'?(S.C?.knOut||0):0;
      // 변주가 바뀐 것이면 앞 곡이 가던 자리에서 이어 감
      const old=cross&&clock&&voices.length?voices:null,pos=old?(((when-clock.t0)%end)+end)%end:0;
      const next=buffers.map((buffer,i)=>{
        const src=ctx.createBufferSource(),gain=ctx.createGain();
        src.buffer=buffer;src.loop=true;src.loopEnd=end;
        src.connect(gain).connect(focus);
        gain.gain.value=0;
        if(old){gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(1,when+CROSS)}
        else gain.gain.setTargetAtTime(i===0||i>n?1:0,when,name==='meal' ? .38 : .14);
        src.start(when,pos);return {src,gain};
      });
      if(old)for(const {src,gain} of old){ramp(gain.gain,0,when,CROSS);src.stop(when+CROSS+.05)}
      voices=next;clock={t0:when-pos};retired=n;
    }catch(e){if(token===generation)console.warn('Music unavailable:',name,e)}
  }
  function sync(){
    if(!ctx)return;
    // 백그라운드에서는 멈췄다가 돌아오면 이어서
    if(document.hidden){if(ctx.state==='running'){paused=true;ctx.suspend().catch(()=>{})}return}
    if(paused){paused=false;if(ctx.state==='suspended')ctx.resume().catch(()=>{})}
    const C=S.C;
    if(S.screen!=='ch0')camp=false;
    if(S.screen==='ch0'&&!camp)ahead('meal');
    const fight=S.screen==='combat'&&C&&!C.over&&!C.intro;
    let name=camp?'meal':'';
    if(fight){const b=battle(C);name=b==null?(active!=='meal'?active:''):b}
    const boss1=fight&&name!=='second'&&(C.foes||[]).some(f=>f&&f.key==='bishop'&&!f.dead);
    if(boss1)ahead('second');
    if(!level()&&name!==active)name='';
    prune([name,active,boss1?'second':'',S.screen==='ch0'?'meal':'']);
    const v=level()*((name||active)==='second' ? .78 : 1);
    if(last!==v){bus.gain.setTargetAtTime(v,ctx.currentTime,.025);last=v}
    if(name===active){layers(C?.knOut||0);return}
    const t=ctx.currentTime;
    // 변주끼리 바뀜: 앞 곡은 새 곡이 준비될 때까지 그대로 두었다가 겹쳐 넘김
    if(VAR[name]&&VAR[active]&&voices.length){active=name;generation++;load(name,generation,true);return}
    const ending=active==='second'&&C?.knOut>=4&&!name;
    const over=!name&&!fight&&active!=='meal'&&!ending;
    for(const [i,{src,gain}] of voices.entries()){
      // 전투 종료: 1초에 걸쳐 멎음
      if(over){ramp(gain.gain,0,t,END);src.stop(t+END+.05);continue}
      // Four retreats end the fight within the same frame. Let only the orchestra ring out.
      const fade=ending?(i===0 ? .36 : .065):.14;
      gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,fade);src.stop(t+6*fade);
    }
    voices=[];clock=null;active=name;generation++;retired=-1;
    if(name)load(name,generation,false);
  }
  for(const evt of ['pointerdown','keydown','touchend'])addEventListener(evt,unlock,true);
  document.addEventListener('visibilitychange',sync);
  setInterval(sync,150);
  return {sync,unlock,duck,camp(on){camp=on;sync()}};
})();
