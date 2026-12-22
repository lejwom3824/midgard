/* 1장 컷신 재생기 — 그림은 47-film-motion.js · 47-film-knight.js 가 매 순간 SVG로 그린다.
   받은 재생기에서 바꾼 것:
   · 시계는 벽시계. 소리는 따라오기만 한다 — 소리 위치를 옮기지 못하는 곳에서도 그림이 처음으로 되돌아가지 않는다
   · load(key, n): 게임의 대사 줄 수 n 만큼만 멈춘다
   · jump(): 누르면 지금 줄(또는 대사 없는 구간)을 넘긴다 */
class MidgardPlayer {
 static scenes=MidgardScenes;
 static draw(s,t,width=1600){
   return s.key==='knight1'?SilverKnight.frame(t,false,width):MidgardBoard.frame(s.key,t,s.duration,[],width);
 }
 constructor(element,options={}){
   this.opt=options;
   this.root=element.shadowRoot||element.attachShadow({mode:'open'});
   this.root.innerHTML='<style>svg{width:100%;height:100%;display:block}</style><div style="width:100%;height:100%"></div>';
   this.el=this.root.lastChild;
   this.audio=new Audio();this.audio.preload='auto';this.audio.muted=!!options.muted;
   this.step=!!options.step; this.time=0;this.version=0;this.state='empty';
   this.tick=this.tick.bind(this);
   this.hide=()=>{if(document.hidden&&this.state==='playing')this.pause()};
   document.addEventListener('visibilitychange',this.hide);
 }
 load(key,n){
   let scene=MidgardScenes.find(s=>s.key===key);
   if(!scene)throw Error(key);
   this.stopClock();this.scene=scene;this.state='ready';this.time=0;this.silent=false;
   this.lines=scene.lines.slice(0,n==null?scene.lines.length:n);
   this.ends=this.lines.map(([a,b])=>Math.max(a,Math.min(b,scene.duration-.67)));
   this.audio.src=this.opt.src?.(key)||'sfx/film/'+key+'.mp3';
   this.audio.load();this.frame=-1;this.cursor=0;this.started=0;
   this.el.innerHTML=MidgardPlayer.draw(scene,scene.poster);this.report();
 }
 /* 소리를 지금 그림 시각에 맞춰 다시 건다 */
 sound(){
   if(this.silent)return;
   const v=this.version;this.resync=0;
   try{if(Math.abs(this.audio.currentTime-this.time)>.05)this.audio.currentTime=this.time}catch(e){}
   const p=this.audio.play();
   if(p&&p.catch)p.catch(()=>{if(v===this.version){this.silent=true;this.opt.onsilent?.(this.scene.key)}});
 }
 play(key,n){
   if(key)this.load(key,n);
   if(!this.scene||this.state==='playing')return;
   if(this.state==='ended')this.seek(0);
   this.state='playing';this.wall=performance.now()-1000*this.time;
   ++this.version;this.sound();
   this.report();this.raf=requestAnimationFrame(this.tick)
 }
 stopClock(){++this.version;cancelAnimationFrame(this.raf);this.audio.pause()}
 pause(){if(this.state!=='playing')return;this.stopClock();this.state='paused';this.report()}
 seek(t){
   const go=this.state==='playing'; this.stopClock();
   this.time=Math.max(0,Math.min(this.scene.duration,t));
   this.cursor=this.ends.filter(x=>x<=this.time).length;this.started=this.cursor;
   this.state='paused';this.paint(true);if(go)this.play()
 }
 /* 재생 중에 누름: 줄 안이면 그 줄의 끝으로(멈추지 않고 다음 줄로), 줄 사이면 다음 줄의 시작으로, 마지막이면 끝으로 */
 jump(){
   if(this.state!=='playing')return;
   const s=this.scene;let t;
   if(this.cursor<this.ends.length){
     if(this.started>this.cursor){t=this.ends[this.cursor];this.cursor++;this.started=this.cursor}
     else t=this.lines[this.cursor][0];
   }else t=s.duration-.66;
   if(t<=this.time)return;
   this.time=t;this.wall=performance.now()-1000*t;this.sound();this.paint(true)
 }
 report(){this.opt.onchange?.(this)}
 paint(force=false){
   const f=Math.floor(this.time*24);
   if(force||this.frame!==f){
     this.frame=f;this.el.innerHTML=MidgardPlayer.draw(this.scene,this.time);this.report()
   }
 }
 tick(now){
   if(this.state!=='playing')return;
   const v=this.version,s=this.scene;
   const t=(now-this.wall)/1000;
   /* 소리가 그림과 0.3초 넘게 어긋나면 두 번까지 다시 맞추고, 그래도 안 맞으면 이 장면은 소리 없이 간다 */
   if(!this.silent&&!this.audio.paused&&!this.audio.ended&&t<s.duration-.3&&Math.abs(this.audio.currentTime-t)>.3){
     if(this.resync<2){this.resync++;try{this.audio.currentTime=t}catch(e){}}
     else{this.audio.pause();this.silent=true;this.opt.onsilent?.(s.key)}
   }
   while(this.cursor<this.ends.length){
     if(this.started===this.cursor && t>=this.lines[this.cursor][0]){
       this.started++;this.opt.online?.(s.key,this.cursor);
       if(v!==this.version)return
     }
     if(t<this.ends[this.cursor])break;
     const i=this.cursor++;
     if(this.step){
       this.stopClock();this.time=this.ends[i];
       this.state='waiting';this.paint(true);this.opt.oncue?.(s.key,i);return
     }
   }
   this.time=Math.min(s.duration,t);
   if(t>=s.duration-.002){
     this.stopClock();this.time=s.duration;this.state='ended';this.paint(true);
     this.opt.onend?.(s.key);return
   }
   this.paint();if(this.version===v)this.raf=requestAnimationFrame(this.tick)
 }
 destroy(){
   this.stopClock();this.audio.removeAttribute('src');this.audio.load();
   document.removeEventListener('visibilitychange',this.hide);this.root.replaceChildren();this.state='empty';this.scene=null
 }
}
