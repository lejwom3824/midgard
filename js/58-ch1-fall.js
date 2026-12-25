"use strict";
/* ================= 1장 끝 추락 — 탑 안쪽, 줄기를 따라 아래로 (움직이는 장면) =================
   1장 지도의 바벨탑 내부(js/46-disc-map.js paintIn · posIn)의 숫자와 빛깔 그대로. 단위 km.
   층 다섯 개(11~15막), 층 높이 11, 층 반지름 20 − 1.5k, 맨 위층 벽은 0.62층 높이에서 열림, 줄기 반지름 4.2 · 위에서 타 내려오는 불,
   칸 자리 = 층 반지름의 0.62 (가운데 줄), 원판 두께 14
   지도에 없는 것: 줄기 둘레의 뚫린 자리(반지름 7.5)와 난간 — 안쪽으로 떨어지려면 있어야 해서 새로 그림
   흐름: 맨 위층 안쪽 난간에서 올라온 층들을 내려다봄 → 밀림 → 몸이 돌아 위를 봄 → 층들이 위로 멀어짐, 내려다보는 사히테 → 원판 아래 → 암전 */
const CH1_FALL=(()=>{
  const TAU=Math.PI*2,PI=Math.PI,{sin,cos,min,max,hypot,atan2,abs,floor,pow}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
  const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,a=1)=>`rgba(${c.map(v=>Math.round(cl(v,0,255))).join()},${a})`;
  const FL=5,FH=11,flR=k=>20-k*1.5,TR=4.2,HOLE=7.5,THICK=14,TOPZ=(FL-1)*FH,FOG=hx('#07080a');
  const NODE=k=>[0,flR(k)*.62,k*FH];/* posIn(row, 가운데 줄) */
  function camera(o){const cp=cos(o.pit),sp=sin(o.pit),cy=cos(o.yaw||0),sy=sin(o.yaw||0),cr=cos(o.rol||0),sr=sin(o.rol||0),n=o.near||.05;
    const v=q=>{const x=q[0]-o.p[0],y=q[1]-o.p[1],z=q[2]-o.p[2],a=x*cy-y*sy,b=x*sy+y*cy,u=z*cp-b*sp,d=b*cp+z*sp;return[a*cr-u*sr,a*sr+u*cr,d]};
    const s=c=>[o.cx+o.f*c[0]/c[2],o.cy-o.f*c[1]/c[2]];
    const poly=P=>{const C=P.map(v),R=[];for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];if(a[2]>=n)R.push(s(a));if((a[2]>=n)!==(b[2]>=n)){const t=(n-a[2])/(b[2]-a[2]);R.push(s([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,n]))}}return R};
    return{...o,v,s,poly,pt:q=>{const c=v(q);return c[2]>n?[...s(c),o.f/c[2],c[2]]:null},dist:q=>hypot(q[0]-o.p[0],q[1]-o.p[1],q[2]-o.p[2])}}
  const fog=d=>cl(1-Math.exp(-max(0,d-6)/95))*.94;
  const P3=(r,a,z)=>[cos(a)*r,sin(a)*r,z];
  /* ---- 탑 안: 바뀌지 않는 면들을 한 번만 만든다. [점들, 빛깔, 앞뒤 순서 보정, 안개를 덜 먹는 정도] ---- */
  const WALLC=[hx('#1d1814'),hx('#51463a')],FLOORC=[hx('#7a6f5c'),hx('#4a4236')],CUT=hx('#8a8170'),GOLD=hx('#e4c894'),LAMPC=hx('#ffba6e'),EMBER=hx('#ffc98a');
  const SOLID=(()=>{const Q=[],f=rng(3),N=48;
    for(let k=0;k<FL;k++){const R=flR(k),z0=k*FH,z1=z0+(k===FL-1?FH*.62:FH);
      for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,m=(a+b)/2;
        /* 벽 안쪽 면: 지도처럼 가운데가 밝고 가장자리가 어두움 */
        Q.push([[P3(R,a,z0),P3(R,b,z0),P3(R,b,z1),P3(R,a,z1)],mx(WALLC[0],WALLC[1],.35+.4*f()),0,0]);
        /* 벽의 창: 불빛이 새어 드는 좁은 틈 */
        if(i%4===1){Q.push([[P3(R-.3,m-.03,z0+.02),P3(R-.3,m+.03,z0+.02),P3(R-4.6,m+.055,z0+.02),P3(R-4.6,m-.055,z0+.02)],mx(mx(FLOORC[0],FLOORC[1],.6),LAMPC,.3),-.3,.3,1]);const w=(b-a)*.2;Q.push([[P3(R-.08,m-w,z0+FH*.2),P3(R-.08,m+w,z0+FH*.2),P3(R-.08,m+w,z0+FH*.7),P3(R-.08,m-w,z0+FH*.7)],mx(hx('#8a5a30'),LAMPC,.35+.5*f()),-.4,.75])}
        /* 바닥: 윗면 두 겹 · 아랫면 · 뚫린 자리의 잘린 면 · 난간 */
        const mid=(HOLE+R)/2;
        Q.push([[P3(HOLE,a,z0),P3(HOLE,b,z0),P3(mid,b,z0),P3(mid,a,z0)],mx(FLOORC[0],FLOORC[1],.15+.1*f()),0,0,1]);
        Q.push([[P3(mid,a,z0),P3(mid,b,z0),P3(R,b,z0),P3(R,a,z0)],mx(FLOORC[0],FLOORC[1],.7+.2*f()),0,0,1]);
        /* 아랫면 = 아래층의 천장: 아래층 벽까지 닿음 */{const RC=k?flR(k-1):R;Q.push([[P3(HOLE,a,z0-.7),P3(HOLE,b,z0-.7),P3(RC,b,z0-.7),P3(RC,a,z0-.7)],mx(hx('#17130f'),hx('#30271e'),(i%4<2?.15:.6)+.25*f()),0,0,-1])}
        Q.push([[P3(HOLE,a,z0-.7),P3(HOLE,b,z0-.7),P3(HOLE,b,z0),P3(HOLE,a,z0)],mx(CUT,hx('#4a4236'),.3*f()),-.2,.2]);
        Q.push([[P3(HOLE,a,z0+.82),P3(HOLE,b,z0+.82),P3(HOLE,b,z0+.92),P3(HOLE,a,z0+.92)],mx(GOLD,hx('#8d826c'),.35),-.5,.35]);
        if(i%2===0)Q.push([[P3(HOLE,a,z0),P3(HOLE,a+.012,z0),P3(HOLE,a+.012,z0+.82),P3(HOLE,a,z0+.82)],hx('#8d826c'),-.5,.2])}
      /* 지나온 칸 (지도의 자리) */
      const c=NODE(k),ring=(r,z)=>Array.from({length:22},(_,i)=>[c[0]+cos(i/22*TAU)*r,c[1]+sin(i/22*TAU)*r,c[2]+z]);
      Q.push([ring(k===FL-1?1.6:1.2,.03),EMBER,-.8,.85,1]);Q.push([ring(k===FL-1?1.34:.96,.05),hx('#17120f'),-.9,.3,1]);
      if(k<FL-1){const d=NODE(k+1);for(let j=0;j<6;j++){const u=j/6,w=(j+1)/6,A=[c[0]+(d[0]-c[0])*u,c[1]+(d[1]-c[1])*u,c[2]+(d[2]-c[2])*u],B=[c[0]+(d[0]-c[0])*w,c[1]+(d[1]-c[1])*w,c[2]+(d[2]-c[2])*w];Q.push([[[A[0]-.13,A[1],A[2]],[A[0]+.13,A[1],A[2]],[B[0]+.13,B[1],B[2]],[B[0]-.13,B[1],B[2]]],hx('#f18b78'),-.6,.8])}}}
    /* 원판을 뚫고 내려가는 자리와 원판의 아랫면 */
    for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;Q.push([[P3(HOLE,a,-THICK),P3(HOLE,b,-THICK),P3(HOLE,b,-.7),P3(HOLE,a,-.7)],mx(hx('#0b0d10'),hx('#2a2622'),f()*.5),0,0]);
      Q.push([[P3(HOLE,a,-THICK),P3(HOLE,b,-THICK),P3(70,b,-THICK),P3(70,a,-THICK)],hx('#0b0d10'),0,0,-1])}
    return Q.map(q=>{const P=q[0],n=P.length,m=[0,0,0];for(const p of P){m[0]+=p[0]/n;m[1]+=p[1]/n;m[2]+=p[2]/n}return{P,col:q[1],bias:q[2]||0,keep:q[3]||0,face:q[4]||0,m}})})();
  /* 줄기: 지도의 빛깔 (#15100d · #3a2a20 · #0f0c0a), 높이 오를수록 불빛 */
  function trunkQuads(c,t,out){const D=hypot(c.p[0],c.p[1]),th=atan2(c.p[1],c.p[0]),n=36,ft=Math.acos(min(.98,TR/D)),zc=c.p[2];
    const Z=[zc];while(Z[Z.length-1]<1400){const z=Z[Z.length-1];Z.push(z+max(1.2,abs(z-zc)*.11))}const D2=[zc];while(D2[D2.length-1]>-420){const z=D2[D2.length-1];D2.push(z-max(1.2,abs(z-zc)*.11))}
    const seg=[];for(let j=0;j<Z.length-1;j++)seg.push([Z[j],Z[j+1]]);for(let j=0;j<D2.length-1;j++)seg.push([D2[j+1],D2[j]]);
    for(const[za,zb]of seg){const burn=sm(70,520,za),zm=(za+zb)/2;
      for(let i=0;i<n;i++){const a=-ft+2*ft*i/n,b=-ft+2*ft*(i+1)/n,u=sin((a+b)/2)/sin(ft),q=th+(a+b)/2,w=.9+.14*cos(q*31)+.1*cos(q*11+.6);
        const bark=mx(hx('#15100d'),hx('#3a2a20'),cl(1-abs(u+.1)*1.1)).map(v=>v*w*1.25),crack=cos(q*7+zm*.05+sin(zm*.03)*2)>.74;
        out.push({P:[P3(TR,th+a,za),P3(TR,th+b,za),P3(TR,th+b,zb),P3(TR,th+a,zb)],col:mx(bark,crack?hx('#ffb35c'):hx('#f4965a'),burn*(crack?.95:.5)+(crack?.1+.06*sin(t*5+i):0)),bias:0,keep:burn*.9+(crack?.3:0),face:0,m:[cos(q)*TR,sin(q)*TR,zm]})}}}
  function sahite(g,c,at,reach,al){const p=c.pt(at);if(!p)return;const k=p[2]*1.25,x=p[0],y=p[1];if(k<.5)return;
    const up=c.pt([at[0],at[1],at[2]+1]),ang=up?atan2(up[0]-x,-(up[1]-y)):0;g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(ang);g.scale(k,k);
    const P=(col,d)=>{g.fillStyle=col;g.fill(new Path2D(d))};
    P('#d2c69c','M-.26 0Q-.22 -1.0 0 -1.0Q.22 -1.0 .26 0Z');P('#b9ab7c','M-.26 0Q-.22 -1.0 -.06 -1.0L-.1 0Z');P('#e2d8b4','M-.1 -1.24a.1 .12 0 1 0 .2 0a.1 .12 0 1 0 -.2 0');P('#c8a25a','M-.13 -1.3L0 -1.66L.13 -1.3Z');P('#c8a25a','M-.16 -.72H.16V-.66H-.16Z');
    if(reach>0){g.strokeStyle='#d2c69c';g.lineWidth=.09;g.lineCap='round';g.beginPath();g.moveTo(.14,-.86);g.lineTo(.14+.3*reach,-.86+.5*reach);g.stroke()}
    g.restore()}
  /* ---- t초 ---- */
  const LOOK=3.0,PUSH=.45,TURN=1.0,DROP=3.7,DARK=.8,LEN=LOOK+PUSH+TURN+DROP+DARK;
  const STAND=[HOLE+.55,0,TOPZ],WHO=[HOLE+.1,0,TOPZ];
  function fall(g,W,H,t){const port=H>W,t1=LOOK,t2=t1+PUSH,t3=t2+TURN,t4=t3+DROP;
    const a=sm(0,LOOK,t),pu=sm(t1,t2,t),tu=sm(t2-.1,t3,t),dr=cl((t-t1-.15)/(t4-t1-.15)),dq=pow(dr,1.9);
    /* 자리: 난간 안쪽 → 난간 너머, 줄기와 바닥 사이 틈으로 */
    const r=STAND[0]-1.05-1.05*pu+.25*sin(dq*9),z=TOPZ+1.25-.45*pu-(TOPZ+92)*dq+.02*sin(t*2.1)*(1-pu),az=.10*sin(dq*5);
    const p=[cos(az)*r,sin(az)*r+.04*sin(t*1.3),z];
    /* 시선: 아래층의 지나온 칸들 → 줄기를 따라 바닥 없는 아래 → 돌아서 위의 사히테 */
    const n3=NODE(3),lookA=[n3[0]+(-1.5-n3[0])*a,n3[1]+(5.5-n3[1])*a,n3[2]+(-30-n3[2])*a],down=[r-1.2,1.2,z-30];
    const q=[lookA[0]+(down[0]-lookA[0])*pu,lookA[1]+(down[1]-lookA[1])*pu,lookA[2]+(down[2]-lookA[2])*pu],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],p0=atan2(d[2],hypot(d[0],d[1])),y0=atan2(d[0],d[1]);
    const e=[WHO[0]-p[0],WHO[1]-p[1],WHO[2]+1-p[2]],p1=atan2(e[2],hypot(e[0],e[1])+.6),y1=atan2(e[0]+.001,e[1]+.4);
    let dy=y1-y0;while(dy>PI)dy-=TAU;while(dy<-PI)dy+=TAU;
    const sh=(t>t1&&t<t1+.5?sin((t-t1)*60)*Math.exp(-(t-t1)*9):0);
    const c=camera({p,pit:p0+(p1-p0)*sm(.2,1,tu)-.35*sin(PI*tu)+.05*sh,yaw:y0+dy*tu,rol:.015*sin(t*1.1)+.06*sh+.9*sm(t3-.3,t4,t),f:H*(port?.56:.70),cx:W/2,cy:H/2,near:.04,W,H,lw:max(1,min(W,H)/720)});
    /* 바탕: 위는 까마득한 위의 불빛, 아래는 어둠 */
    g.fillStyle='#07080a';g.fillRect(0,0,W,H);
    {const up=c.v([0,0,1500]);if(up[2]>0){const x=c.cx+c.f*up[0]/up[2],y=c.cy-c.f*up[1]/up[2],R=hypot(W,H)*.9,gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'#f6a257');gr.addColorStop(.14,'#d5622b');gr.addColorStop(.4,'#6e2a24');gr.addColorStop(.75,'#2b1a22');gr.addColorStop(1,'#120f14');g.fillStyle=gr;g.fillRect(0,0,W,H)}}
    /* 면을 모아 먼 것부터 */
    const L=[];for(const s of SOLID){if(s.face>0&&p[2]<s.m[2])continue;if(s.face<0&&p[2]>s.m[2])continue;if(abs(s.m[2]-p[2])>150)continue;L.push(s)}trunkQuads(c,t,L);
    const A=[];for(const s of L){const dd=c.dist(s.m);const V=c.poly(s.P);if(V.length<3||V.every(v=>v[0]<0)||V.every(v=>v[0]>W)||V.every(v=>v[1]<0)||V.every(v=>v[1]>H))continue;A.push([dd+s.bias,V,css(mx(s.col,FOG,fog(dd)*(1-s.keep)))])}
    A.sort((x,y)=>y[0]-x[0]);for(const[,V,col]of A){g.beginPath();V.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=.7;g.stroke()}
    /* 사히테: 밀어낸 자리에 서서 내려다봄 */
    if(t>t2)sahite(g,c,WHO,sm(t2,t2+.5,t),1-.5*fog(c.dist(WHO)));
    /* 위쪽 불빛이 줄기 끝을 삼킴 */
    if(c.pit>.2){const up=c.v([0,0,1500]);if(up[2]>0){const x=c.cx+c.f*up[0]/up[2],y=c.cy-c.f*up[1]/up[2],R=min(W,H)*(.26-.12*dq),gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(255,214,150,.95)');gr.addColorStop(.3,'rgba(250,170,96,.6)');gr.addColorStop(1,'rgba(214,98,43,0)');g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)}}
    /* 재와 불티 */
    {const f=rng(11);for(let i=0;i<70;i++){const an=f()*TAU,rr=TR+.3+f()*(HOLE-TR-.5),zz=((f()*50-t*(1+f()*1.5))%50+50)%50+z-25,qq=c.pt([cos(an)*rr,sin(an)*rr,zz]);if(!qq)continue;const s=min(3.5*c.lw,max(1,(.02+f()*.03)*qq[2])),hot=f()<.4;g.fillStyle=hot?'rgba(255,170,90,.8)':'rgba(150,142,138,.45)';g.fillRect(qq[0],qq[1],s,s*(1+dq*3))}}
    /* 가장자리부터 닫히는 어둠 → 암전 */
    const dk=sm(t3,t4,t),vg=g.createRadialGradient(W/2,H*.48,min(W,H)*(.6-.46*dk),W/2,H*.48,hypot(W,H)*(.74-.36*dk));vg.addColorStop(0,'rgba(4,4,6,0)');vg.addColorStop(1,`rgba(4,4,6,${.6+.4*dk})`);g.fillStyle=vg;g.fillRect(0,0,W,H);
    const bl=sm(t4-.5,t4+.2,t);if(bl>0){g.fillStyle=`rgba(4,4,6,${bl})`;g.fillRect(0,0,W,H)}
    if(t<.5){g.fillStyle=`rgba(4,4,6,${1-sm(0,.5,t)})`;g.fillRect(0,0,W,H)}}
  return{fall,LEN,PUSH:LOOK}})();

/* 보스를 이긴 뒤 한 번. 눌러도 넘어가지 않고, 건너뛰기는 한 번 더 묻는다. js/16-combat-aux.js afterReward 가 부름 */
function ch1FallScene(done){let L=$('#cutlayer');if(L)L.remove();L=document.createElement('div');L.id='cutlayer';L.className='cut';
  L.innerHTML='<canvas style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"></canvas><div class="cut-tools"><button class="btn-ghost" data-k="skip">건너뛰기</button></div>';
  stage.appendChild(L);requestAnimationFrame(()=>L.classList.add('on'));
  const cv=L.firstChild,g=cv.getContext('2d'),F=CH1_FALL;let t=0,last=performance.now(),ended=false,paused=false,hit=false;
  const end=()=>{if(ended)return;ended=true;L.classList.remove('on');setTimeout(()=>{L.remove();if(done)done()},380)};
  const size=()=>{const q=Math.min(devicePixelRatio||1,1.25),W=Math.max(2,Math.round(L.clientWidth*q)),H=Math.max(2,Math.round(L.clientHeight*q));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}};
  const fr=now=>{if(ended||!L.isConnected)return;size();if(!paused)t+=Math.min(.12,(now-last)/1000);last=now;
    if(!hit&&t>=F.PUSH){hit=true;try{cutBeep('low')}catch(e){}}
    F.fall(g,cv.width,cv.height,Math.min(t,F.LEN));if(t>=F.LEN)return end();requestAnimationFrame(fr)};
  /* 움직임 줄이기: 내려다보는 한 장만 보여 주고 넘어감 */
  if(REDUCED){size();F.fall(g,cv.width,cv.height,2);setTimeout(end,2600)}else requestAnimationFrame(fr);
  L.querySelector('[data-k="skip"]').addEventListener('click',e=>{e.stopPropagation();if(paused||ended)return;paused=true;
    const o=document.createElement('div');o.className='cut-over';o.innerHTML='<div class="panel cut-ask"><div class="ptitle">진짜로 건너뜁니까?</div><div class="cut-askb"><button class="btn-main" data-y="1">예</button><button class="btn-ghost" data-y="0">아니오</button></div></div>';o.addEventListener('click',e=>e.stopPropagation());L.appendChild(o);
    o.querySelector('[data-y="1"]').onclick=()=>{o.remove();end()};o.querySelector('[data-y="0"]').onclick=()=>{o.remove();paused=false;last=performance.now()}})}
