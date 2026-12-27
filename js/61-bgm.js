"use strict";
// Music shares the game clock, but not the effects mute or gain.
const score=(()=>{
  const tracks={meal:['remainder_day'],first:['ISAID_Purification_Synth'],
    second:['orchestra','layer0','layer1','layer2','layer3']};
  let camp=false,ctx,bus,focus,active='',voices=[],generation=0,retired=-1,last=-1;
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
  const level=()=>SET.music===false?0:Math.min(1,Math.max(0,(SET.musicVol??65)/100))**2*.52;
  function unlock(){
    if(!level()&&!active)return;
    try{
      if(!ctx){
        ctx=AC=AC||new(window.AudioContext||window.webkitAudioContext)();
        bus=ctx.createGain();focus=ctx.createGain();focus.connect(bus).connect(ctx.destination);
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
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
  async function load(name,token){
    try{
      const buffers=await Promise.all(tracks[name].map(async file=>{
        return ctx.decodeAudioData((await grab(file)).slice(0));
      }));
      if(token!==generation)return;
      const when=ctx.currentTime+.045,end=Math.min(...buffers.map(b=>b.duration));
      const n=name==='second'?(S.C?.knOut||0):0;
      voices=buffers.map((buffer,i)=>{
        const src=ctx.createBufferSource(),gain=ctx.createGain();
        src.buffer=buffer;src.loop=true;src.loopEnd=end;
        src.connect(gain).connect(focus);
        gain.gain.value=0;gain.gain.setTargetAtTime(i===0||i>n?1:0,when,name==='meal' ? .38 : .14);
        src.start(when);return {src,gain};
      });
      retired=n;
    }catch(e){if(token===generation)console.warn('Music unavailable:',name,e)}
  }
  function sync(){
    if(!ctx)return;
    const C=S.C;
    if(S.screen!=='ch0')camp=false;
    if(S.screen==='ch0'&&!camp)ahead('meal');
    const boss=S.screen==='combat'&&!C?.over&&C?.foes?.find(f=>f.key==='bishop'&&!f.dead);
    let name=camp?'meal':'';
    if(boss&&!document.querySelector('#cutlayer.film'))name=boss.phase>=2?'second':'first';
    if(boss&&!(boss.phase>=2))ahead('second');
    if(!level()&&name!==active)name='';
    const v=document.hidden?0:level()*((name||active)==='second' ? .78 : 1);
    if(last!==v){bus.gain.setTargetAtTime(v,ctx.currentTime,.025);last=v}
    if(name===active){layers(C?.knOut||0);return}
    const t=ctx.currentTime;
    const ending=active==='second'&&C?.knOut>=4&&!name;
    for(const [i,{src,gain}] of voices.entries()){
      // Four retreats end the fight within the same frame. Let only the orchestra ring out.
      const fade=ending?(i===0 ? .36 : .065):.14;
      gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,fade);src.stop(t+6*fade);
    }
    voices=[];active=name;generation++;retired=-1;
    if(name)load(name,generation);
  }
  for(const evt of ['pointerdown','keydown','touchend'])addEventListener(evt,unlock,true);
  document.addEventListener('visibilitychange',sync);
  setInterval(sync,150);
  return {sync,unlock,duck,camp(on){camp=on;sync()}};
})();
