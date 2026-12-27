"use strict";
/* 48 kHz PCM stereo. 게임과 미리 듣기는 같은 음원과 출력 설정을 공유한다. */
const combatSound = (() => {
  const cache = new WeakMap();
  function load(a) {
    if (cache.has(a)) return cache.get(a);
    const bank = {};
    for (const [key, encoded] of Object.entries(MIDGARD_PCM)) {
      const raw = atob(encoded), frames = (raw.length - 44) / 4;
      const b = a.createBuffer(2, frames, 48000);
      for (let ch = 0; ch < 2; ++ch) {
        const f = b.getChannelData(ch);
        for (let i = 0, p = 44 + 2*ch; i < frames; i++, p += 4) {
          const s = raw.charCodeAt(p) | (raw.charCodeAt(p+1) << 8);
          f[i] = (s >= 32768 ? s - 65536 : s) / 32768;
        }
      }
      bank[key] = b;
    }
    cache.set(a, bank);
    return bank;
  }
  const clocks = new WeakMap();
  const weapons = ['sword','spear','hammer'];
  const lead = {sword:.214,spear:.146,hammer:.242};
  const single = {lift:.175,play:.193,discard:.29,fuse:.812,fall:1.14,hurt:.69};
  const samples = {
    hit:['hit',2,{}],crit:['hit',3,{crit:true}],block:['block',1,{}],
    partial:['hit',2,{blocked:60,loss:40}],miss:['miss',1,{}]
  };
  // Gain and variation are local to sound; no game RNG or combat state is consumed.
  function render(a,out,kind,weapon,power=1,opts={}){
    const bank=load(a), incoming=kind==='hurt'||opts.incoming, wind=kind==='swing';
    if(kind==='chip'||kind==='chipGuard'){
      const guarded=kind==='chipGuard',s=a.createBufferSource(),g=a.createGain(),t=a.currentTime;
      s.buffer=bank[guarded?'block':incoming?'hurt':weapon+'Hit'];
      s.playbackRate.value=[.94,1.03,.97,1.06][opts.piece%4];
      s.connect(g).connect(out);g.gain.value=0;
      g.gain.linearRampToValueAtTime(.28*power,t+.003);g.gain.setValueAtTime(.28*power,t+.021);g.gain.exponentialRampToValueAtTime(.001,t+.071);
      s.start(t);s.stop(t+.075);return;
    }
    const clock=clocks.get(out)||{wind:-1,last:-1,idx:0};
    clocks.set(out,clock);
    const now=opts.at??(a.currentTime+.005);
    const broken=opts.blocked>0&&opts.loss>0;
    const t=(wind || (kind in single && kind!=='hurt')) ? now :
       Math.max(now,clock.wind+(broken ? .211 : weapon==='spear' ? .072 : weapon==='hammer' ? .122 : .096));
    const gap=t-clock.last;
    if(wind)clock.wind=t;
    else if(!(kind in single)||kind==='hurt')clock.last=t;
    const level=wind ? (gap<.055 ? .63:1) : gap<.055 ? .38:gap<.16 ? .7:1;
    const pitch=opts.at!=null?1:[1,.982,1.021,.994][clock.idx%4];
    function sound(key,gain,rate=1,offset=0,cut=0,fade=.03){
      if(!bank[key]||gain<=0)return;
      const s=a.createBufferSource(),g=a.createGain(),v=gain*level;
      s.buffer=bank[key];s.playbackRate.value=rate;
      s.connect(g).connect(out);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);
      if(cut){
        g.gain.setValueAtTime(v,t+cut-fade);g.gain.linearRampToValueAtTime(0,t+cut);
        s.start(t,offset,cut*rate);
      }else s.start(t,offset);
    }
    if(kind in single && kind!=='hurt'){sound(kind,power);return}
    if(wind){
      if(weapon==='sword'){
        const speed=incoming ? .91:1;
        sound('attack',.32*power,speed,0,.09/speed,.019);
        sound('evade',.83*power,speed*1.08,.012,.295/speed,.145/speed);
      }else sound(weapon+'Wind',weapon==='spear'?1.06:.82,incoming ? .96:1);
      return;
    }
    if(kind==='miss'){if(t-clock.wind>.36)sound('evade',.52,incoming ? .91 : 1);return}
    if(kind==='block'){sound('block',1.05,incoming ? .91:1);return}
    const weight=incoming?(power>1?1.04:.94):.87+.075*Math.min(3,power);
    if(broken){sound('break',Math.min(1,weight),incoming ? .985:1);return}
    clock.idx++;
    const gain=incoming ? .92:({sword:1.08,spear:.91,hammer:.86})[weapon];
    sound(incoming?'hurt':weapon+'Hit',gain*weight*(opts.crit ? .92:1),pitch*(opts.crit ? .935:1));
    if(opts.crit)sound('critical',weapon==='hammer' ? .69:.8);
  }
  function weaponFor(id){
    const key=id||S.C?.fxCard, group=CARD_WPN[key]||[], equipped=S.run&&WCLS[S.run.weapon];
    if(group.length>1&&group.includes(equipped))return equipped==='창'?'spear':equipped==='둔기'?'hammer':'sword';
    if(group.length===1&&group[0]==='둔기')return 'hammer';
    return sfxWpn(key);
  }
  function enemyWeapon(){
    const e=S.C&&S.C.E;
    return e&&e.key==='spearSect'?'spear':'sword';
  }
  let windOwner=null;
  function card(id,attack,first){
    windOwner=null;
    if(first)play('play',attack ? .88:1,id);
  }
  function swing(id,incoming=false){
    windOwner=null;play('swing',1,id,{incoming});windOwner=S.C;
  }
  function play(kind,power=1,id,opts={}){
    if(kind==='swing'&&windOwner&&windOwner===S.C)return;
    if(['miss','hit','block','hurt'].includes(kind))windOwner=null;
    const a=sfxCtx();if(!a||!sfxVol())return;
    if(['hit','block','hurt'].includes(kind))score.duck((opts.crit||opts.blocked&&opts.loss) ? .44 : .7,.14);
    render(a,sfxOut(a),kind,opts.incoming||kind==='hurt'?enemyWeapon():weaponFor(id),power,opts);
  }
  function demo(a,out,key,at,weapon='sword'){
    if(key in single){render(a,out,key,weapon,1,{at});return}
    const [kind,power,opts]=samples[key];
    render(a,out,'swing',weapon,1,{at});
    render(a,out,kind,weapon,power,{...opts,at:at+(key==='partial' ? .235:lead[weapon])});
  }
  let active=null,chosen='sword';
  function stop(){
    if(!active)return;
    const {g,a,frame}=active;
    cancelAnimationFrame(frame);active=null;
    g.gain.setTargetAtTime(0,a.currentTime,.006);
    setTimeout(()=>g.disconnect(),60);
  }
  function preview(key,weapon=chosen){
    stop();
    const a=sfxCtx();if(!a||!sfxVol())return;
    load(a);const g=a.createGain();g.connect(sfxOut(a));
    const t=a.currentTime+.013;active={g,a,frame:0};
    demo(a,g,key,t,weapon);
    return {a,g,t};
  }
  const titles={sword:'검',spear:'창',hammer:'둔기',hit:'공격',crit:'치명타',block:'막기',partial:'방어 돌파',miss:'회피',hurt:'피격',lift:'집기',play:'사용',discard:'버리기',fuse:'합성'};
  function panel(){
    const root=$('#modal');
    const buttons=(keys,attr)=>keys.map(k=>'<button type="button" '+attr+'="'+k+'">'+titles[k]+'</button>').join('');
    root.innerHTML='<div class="spanel soundPanel"><div class="shead"><h2>효과음 미리 듣기</h2><button id="mClose" class="ibtn" aria-label="설정으로">'+I_BACK+'</button></div>'+
      '<div class="forgeRead"><div><span id="forgeName" aria-live="polite">검 · 공격</span><small id="forgeTime">재생 준비</small></div><canvas width="940" height="112" id="forgeTrace" aria-hidden="true"></canvas></div>'+
      '<h3>무기 선택</h3><div class="forgeRow">'+buttons(weapons,'data-weapon')+'</div>'+
      '<h3>전투 판정</h3><div class="forgeRow">'+buttons(Object.keys(samples),'data-listen')+'</div>'+
      '<h3>카드 조작 및 피격</h3><div class="forgeRow">'+buttons(['lift','play','discard','fuse','hurt'],'data-listen')+'</div>'+
      '<div class="sopt"><span>음량</span><div class="svol"><input type="range" id="sVol" min="0" max="100" step="5" aria-label="음량"><b id="sVolN"></b></div></div></div>';
    const label=$('#forgeName'),timer=$('#forgeTime'),cv=$('#forgeTrace'),ctx=cv.getContext('2d');
    const vol=$('#sVol');vol.value=SET.vol??100;$('#sVolN').textContent=vol.value;
    vol.oninput=()=>{SET.vol=+vol.value;$('#sVolN').textContent=vol.value;if(sfxOut.g)sfxOut.g.gain.value=sfxVol()};
    vol.onchange=saveSet;
    let key='hit';
    const update=()=>{
      label.textContent=(samples[key]?titles[chosen]+' · ':'')+titles[key];
      root.querySelectorAll('[data-weapon]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.weapon===chosen));
      root.querySelectorAll('[data-listen]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.listen===key));
    };
    function draw(bars,cursor){
      ctx.clearRect(0,0,940,112);
      for(let i=0;i<188;i++){
        const h=bars?Math.min(55,1+bars[i]*60):1;
        ctx.fillStyle=i/188<cursor?'#edc883':'#67583e';
        ctx.fillRect(i*5,56-h,3,2*h);
      }
    }
    function listen(){
      update(); const result=preview(key);
      if(!result){timer.textContent='음량을 높여 주세요';draw(null,0);return}
      const {a,g,t}=result, thisPlay=active;
      const src=load(a),dur=single[key]||((key==='partial' ? .235:lead[chosen])+(key==='partial'?1.6:key==='block' ? .83:key==='miss' ? .51:Math.max(key==='crit' ? .72:0,src[chosen+'Hit'].duration*1.08)));
      // Render the selected layers only, so the waveform reflects the audible result.
      const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
      let bars=null;
      if(Offline){
        const off=new Offline(2,Math.ceil(dur*24000),24000);
        cache.set(off,src);demo(off,off.destination,key,0,chosen);
        off.startRendering().then(b=>{
          if(!cv.isConnected||thisPlay!==active)return;
          bars=new Float32Array(188);
          for(let ch=0;ch<2;ch++){const y=b.getChannelData(ch);for(let i=0;i<y.length;i++){
            const j=Math.floor(i*188/y.length);bars[j]=Math.max(bars[j],Math.abs(y[i]));
          }}
        }).catch(()=>{});
      }
      function tick(){
        if(active!==thisPlay)return;
        if(!cv.isConnected){stop();return}
        const sec=Math.min(dur,Math.max(0,a.currentTime-t));
        timer.textContent=sec.toFixed(2)+' / '+dur.toFixed(2)+' 초';draw(bars,sec/dur);
        if(sec<dur)thisPlay.frame=requestAnimationFrame(tick);
        else {g.disconnect();active=null}
      }
      tick();
    }
    root.querySelectorAll('[data-weapon]').forEach(b=>b.onclick=()=>{chosen=b.dataset.weapon;if(!samples[key])key='hit';listen()});
    root.querySelectorAll('[data-listen]').forEach(b=>b.onclick=()=>{key=b.dataset.listen;listen()});
    $('#mClose').onclick=()=>{stop();openEnvSettings()};
    update();draw(null,0);
  }
  return {load,card,swing,play,preview,render,demo,panel,stop};
})();

