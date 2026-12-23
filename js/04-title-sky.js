"use strict";
/* ================= 시작 화면 하늘 =================
   낮 = 정오의 태양, 다크 모드 = 보름달 (설정). 창 전체에 그림
   마우스를 움직이면 그쪽 빛이 더 넓게 퍼짐. 세계수 등반을 누르면 빛이 차오른 뒤 다음 화면이 드러남 (skyRise) */
const SKY_FS=`precision highp float;
uniform vec2 R,M;uniform float T,K,F,E,D;uniform vec3 U,V,W;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
// 빛줄기 한 벌: 넓은 덩어리와 가는 결이 겹침. 한 벌 안에서는 자리가 움직이지 않음
float rays(vec2 d,float seed,float open){
 float a=n(vec3(d*2.3+7.,seed*3.7+.5)),b=n(vec3(d*6.5+31.,seed*5.3+.5));
 return smoothstep(.40-open,.70-open*.75,a*.68+b*.32);}
// 밤: 태양 자리에 뜬 보름달. 빛의 모양과 흐름은 낮과 같고 은은하게
vec3 night(vec2 p,vec2 d,float r,float far,float amt,float breath,float menu){
 vec3 s=mix(vec3(.115,.215,.385),vec3(.065,.135,.28),smoothstep(0.,.5,far));
 s=mix(s,vec3(.025,.055,.14),smoothstep(.4,1.05,far));
 s=1.-(1.-s)*(1.-vec3(.66,.79,.98)*amt*mix(.20,.50,K));
 float R0=.078*(1.+K*.9);
 s=1.-(1.-s)*(1.-vec3(.60,.74,.96)*(.24+.05*breath+.04*E+.5*K)*exp(-max(r-R0,0.)*(10.-6.5*K)));
 // 달 표면: 옅은 얼룩과 가장자리 그늘
 float px=1.6/min(R.x,R.y),disc=smoothstep(R0+px,R0-px,r);vec2 q=p/R0;
 float spot=smoothstep(.40,.62,n(vec3(q*1.9+14.,2.5))*.6+n(vec3(q*4.3+9.,6.5))*.28+n(vec3(q*9.+3.,1.5))*.12);
 vec3 moon=mix(vec3(.93,.94,.92),vec3(.66,.72,.80),spot*.85)*(1.-.20*pow(min(1.,length(q)),3.))*.93;
 return mix(s,moon,disc);}
void main(){
 float m=min(R.x,R.y);
 vec2 c=vec2(R.x*.5,R.y*.80),p=(gl_FragCoord.xy-c)/m;
 float r=length(p);vec2 d=p/max(r,1e-4);
 float far=r/(length(vec2(R.x*.5,R.y*.8))/m);
 // 하늘 (첫 시안 그대로)
 vec3 sky=mix(U,V,smoothstep(0.,.62,far));
 sky=mix(sky,W,smoothstep(.5,1.05,far));
 // 마우스: 있는 빛이 그쪽에서 더 넓고 밝게 퍼짐
 float near=pow(max(dot(d,normalize(M)),0.),3.),g=E*(.22+.78*near);
 // 늘 같지 않은 빛: 두 벌이 번갈아 짙어지고 옅어짐. 다 옅어진 벌만 다른 자리로 바뀜
 float q=T/20.,s1=floor(q),s2=floor(q+.5)+40.;
 float w1=pow(sin(3.14159*fract(q)),2.);
 float open=.35*K+.13*g;
 float ray=rays(d,s1,open)*w1+rays(d,s2,open)*(1.-w1);
 float breath=.70+.36*smoothstep(.2,.8,n(vec3(T*.16,4.,9.)));
 // 바깥으로 번져 나가는 물결 (첫 시안 그대로)
 float w=n(vec3(d*1.6+3.,r*2.6-F*.55)),w2=.5+.5*sin(r*5.2-F*1.5+n(vec3(d*2.3,2.))*5.);
 float flow=.56+.36*w+.16*w2;
 float fall=mix(exp(-r*1.15*(1.-.45*g)),1.,K*.9);
 float menu=smoothstep(.62,.12,abs(p.x))*smoothstep(.68,.40,gl_FragCoord.y/R.y)*(1.-smoothstep(0.,.3,K));
 float amt=clamp(ray*flow*fall*smoothstep(.05,.18,r)*(1.12*mix(breath,1.,max(E,K))+.38*g+1.2*K),0.,.93);
 amt*=1.-.5*menu;
 sky=1.-(1.-sky)*(1.-vec3(.86,.92,.58)*amt);
 // 태양: 경계 없이 빛에 녹아듦. 흰 부분은 첫 시안보다 좁게
 float R0=.036*(1.+K*1.8),bl=1.-.5*menu;
 sky=1.-(1.-sky)*(1.-vec3(1.,.95,.76)*min(1.,(.46+.10*breath+.07*E+.5*K)*exp(-r*(7.2-4.8*K)))*bl);
 sky=1.-(1.-sky)*(1.-vec3(1.,.97,.86)*.98*exp(-max(r-R0,0.)*(15.-6.*K)));
 sky*=1.-vec3(.20,.14,.09)*menu;   // 글씨 뒤만 살짝 깊게
 sky=mix(sky,night(p,d,r,far,amt,breath,menu),D);
 // 등반: 가운데서부터 차오름. 밤에는 달빛 색으로 은은하게
 float front=K*1.75;
 sky=mix(sky,mix(vec3(.985,.975,.94),mix(vec3(.90,.93,.95),vec3(.66,.74,.86),smoothstep(.05,.4,far)),D),smoothstep(front,front-.75,far)*smoothstep(0.,.25,K));
 sky+=(h(vec3(gl_FragCoord.xy,1.))-.5)/255.;
 gl_FragColor=vec4(sky,1.);
}`;
/* 낮 하늘색 — 태양 둘레 · 가운데 · 가장자리 */
const SKY_COL=['#9ed2ee','#569fd2','#3580ba'].map(c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255));
/* 등반 전환 (초): 메뉴 사라짐 → 차오름 → 멈춤 → 걷힘 */
const SKY_T={hold:.5,rise:2,full:.1,clear:1.6};
let SKY=null;
function startTitleScene(){
  viewFor('title');if($('#introFilm'))return;
  const ov=document.createElement('div');ov.id='introFilm';ov.setAttribute('aria-hidden','true');ov.innerHTML='<canvas></canvas>';
  const wrap=$('#wrap');wrap.insertBefore(ov,wrap.firstChild);wrap.classList.add('sky');
  const cv=ov.firstChild,gl=cv.getContext('webgl',{antialias:false}),o={cv,gl,u:{},D:SET.dark?1:0,want:0,E:0,F:8,last:0,px:null,py:0,mx:0,my:-1,tx:0,ty:-1,rise:0,raf:0,off:new AbortController()};SKY=o;
  if(gl){const P=gl.createProgram();
    for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,SKY_FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(P,h)}
    gl.linkProgram(P);
    if(gl.getProgramParameter(P,gl.LINK_STATUS)){gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      for(const k of'RTKMFEDUVW')o.u[k]=gl.getUniformLocation(P,k)}else o.gl=null}
  const size=()=>{const q=Math.min(devicePixelRatio||1,1.25);cv.width=Math.max(1,innerWidth*q);cv.height=Math.max(1,innerHeight*q);if(REDUCED)skyDraw(o,8,0)};
  const sig={signal:o.off.signal};
  addEventListener('resize',size,sig);
  addEventListener('pointermove',e=>{const m=Math.min(innerWidth,innerHeight),dx=(e.clientX-innerWidth*.5)/m,dy=(innerHeight*.2-e.clientY)/m,l=Math.hypot(dx,dy);
    if(l>.03){o.tx=dx/l;o.ty=dy/l}
    if(o.px!==null)o.want=Math.min(1,o.want+Math.hypot(e.clientX-o.px,e.clientY-o.py)/m*.9);
    o.px=e.clientX;o.py=e.clientY},sig);
  addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')o.px=null},sig);
  size();skyMode();
  if(!REDUCED){const loop=t=>{if(SKY!==o)return;if(S.screen!=='title')return endTitleScene();skyStep(o,t/1000);if(SKY===o)o.raf=requestAnimationFrame(loop)};o.raf=requestAnimationFrame(loop)}
}
function endTitleScene(){const o=SKY;SKY=null;
  if(o){cancelAnimationFrame(o.raf);o.off.abort();const x=o.gl&&o.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}
  const e=$('#introFilm');if(e)e.remove();$('#wrap').classList.remove('sky','night','rising')}
/* 설정에서 다크 모드를 바꾸면 서서히 넘어감 */
function skyMode(){if(!SKY)return;$('#wrap').classList.toggle('night',!!SET.dark);if(REDUCED){SKY.D=SET.dark?1:0;skyDraw(SKY,8,0)}}
function skyStep(o,sec){
  const dt=Math.min(.05,Math.max(0,sec-o.last)),v=dt/1.2;o.last=sec;
  o.D+=Math.max(-v,Math.min(v,(SET.dark?1:0)-o.D));
  o.want*=Math.exp(-dt/1.8);o.E+=(o.want-o.E)*(1-Math.exp(-dt*3));o.F+=dt*(.65+o.E);
  const q=1-Math.exp(-dt*2.5);o.mx+=(o.tx-o.mx)*q;o.my+=(o.ty-o.my)*q;if(Math.hypot(o.mx,o.my)<.05)o.mx+=.1;
  let k=0;
  if(o.rise){const e=(performance.now()-o.rise)/1000,x=clamp((e-SKY_T.hold)/SKY_T.rise,0,1);k=x*x*(3-2*x);
    o.veil.style.opacity=clamp((k-.85)/.15,0,1);
    if(x>=1)return skyClear(o)}
  skyDraw(o,sec+8,k)}
function skyDraw(o,T,K){const{gl,u,cv}=o;if(!gl)return;
  gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u.R,cv.width,cv.height);gl.uniform2f(u.M,o.mx,o.my);
  gl.uniform1f(u.T,T);gl.uniform1f(u.K,K);gl.uniform1f(u.F,o.F);gl.uniform1f(u.E,o.E);gl.uniform1f(u.D,o.D);
  'UVW'.split('').forEach((k,i)=>gl.uniform3fv(u[k],SKY_COL[i]));gl.drawArrays(gl.TRIANGLES,0,3)}
/* 세계수 등반: 빛이 차오른 뒤 fn으로 넘어감 */
function skyRise(fn){
  const o=SKY;if(!o||REDUCED){endTitleScene();transition(fn);return}
  if(o.rise)return;
  o.fn=fn;o.rise=performance.now();o.veil=document.createElement('div');o.veil.id='skyVeil';if(SET.dark)o.veil.className='night';
  const w=$('#wrap');w.appendChild(o.veil);w.classList.add('rising')}
function skyClear(o){
  const v=o.veil,dark=v.className==='night',b=$('#box');v.style.opacity=1;endTitleScene();
  const ms=SKY_T.clear*1000,d=SKY_T.full*1000;
  try{o.fn()}finally{
    b.animate([{filter:`brightness(${dark?1.9:2.6}) blur(9px)`},{filter:`brightness(${dark?1.22:1.4}) blur(2.2px)`,offset:.5},{filter:'brightness(1) blur(0)'}],{duration:ms,delay:d,fill:'backwards'});
    v.animate([{opacity:1},{opacity:.3,offset:.5},{opacity:0}],{duration:ms,delay:d,fill:'both'}).onfinish=()=>v.remove();
    v.style.pointerEvents='none'}}
