"use strict";
/* ================= 꼭대기에서 떨어짐 — 1장 지도(discMap)와 같은 숫자 · 같은 그림 방식 =================
   단위 km. 땅 = 반지름 430 원판, 구역 고리 40 · 118 · 196 · 274 · 352, 줄기 반지름 4.2, 서쪽 바다 */
const CH0_FALL=(()=>{
  const TAU=Math.PI*2,PI=Math.PI,{sin,cos,min,max,hypot,atan2,abs,floor}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
  const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,a=1)=>`rgba(${c.map(v=>Math.round(cl(v,0,255))).join()},${a})`;
  const HAZE=hx('#c6dfec'),GOLD=hx('#e4c894'),R_OUT=430,ZONES=[40,118,196,274,352,430];
  const SEA=(()=>{const f=rng(77),p=[];for(let a=157;a<=205;a+=6){const t=a*PI/180,r=262+(f()-.5)*22;p.push([cos(t)*r,-sin(t)*r])}for(let a=203;a>=159;a-=7){const t=a*PI/180,r=58+(f()-.5)*14;p.push([cos(t)*r,-sin(t)*r])}return p})();
  /* ---- 카메라: 위치 p, 올려다보는 각 pit, 돌아간 각 yaw · 기울기 rol. (cx,cy) = 시선이 닿는 화면 자리 ---- */
  function camera(o){const cp=cos(o.pit),sp=sin(o.pit),cy=cos(o.yaw||0),sy=sin(o.yaw||0),cr=cos(o.rol||0),sr=sin(o.rol||0),n=o.near||.05;
    const v=q=>{const x=q[0]-o.p[0],y=q[1]-o.p[1],z=q[2]-o.p[2],a=x*cy-y*sy,b=x*sy+y*cy,u=z*cp-b*sp,d=b*cp+z*sp;return[a*cr-u*sr,a*sr+u*cr,d]};
    const s=c=>[o.cx+o.f*c[0]/c[2],o.cy-o.f*c[1]/c[2]];
    const poly=P=>{const C=P.map(v),R=[];for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];if(a[2]>=n)R.push(s(a));if((a[2]>=n)!==(b[2]>=n)){const t=(n-a[2])/(b[2]-a[2]);R.push(s([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,n]))}}return R};
    return{...o,v,s,poly,pt:q=>{const c=v(q);return c[2]>n?[...s(c),o.f/c[2],c[2]]:null},dist:q=>hypot(q[0]-o.p[0],q[1]-o.p[1],q[2]-o.p[2])}}
  const path=(g,P)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
  const fill=(g,P,c)=>{if(P.length<3)return;path(g,P);g.fillStyle=c;g.fill();g.strokeStyle=c;g.lineWidth=.6;g.stroke()};
  const ring=(x,y,z,r,n=40,e=1,rot=0)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,u=cos(a)*r,w=sin(a)*r*e;return[x+u*cos(rot)-w*sin(rot),y+u*sin(rot)+w*cos(rot),z]});
  /* 원기둥 한 면씩: 지도 탑의 좌우 그늘과 같은 결 */
  const STOP=[[-1,.50],[-.16,1],[1,.42]],lit=u=>{for(let i=0;i<2;i++)if(u<=STOP[i+1][0]){const t=(u-STOP[i][0])/(STOP[i+1][0]-STOP[i][0]);return STOP[i][1]+(STOP[i+1][1]-STOP[i][1])*t}return .42};
  /* 줄기 = 1장 지도의 기둥 */
  const BARK=hx('#a28d7b'),COL=[[0,7.0],[.8,5.7],[2.4,4.85],[5.5,4.42],[12,4.2],[200,4.2]];
  const colR=z=>{for(let i=0;i<COL.length-1;i++)if(z<=COL[i+1][0]){const t=(z-COL[i][0])/(COL[i+1][0]-COL[i][0]);return COL[i][1]+(COL[i+1][1]-COL[i][1])*t}return 4.2};
  function column(g,c,z0,z1,hz){const dx=c.p[0],dy=c.p[1],D=hypot(dx,dy),th=atan2(dy,dx),n=60,m=Math.ceil((z1-z0)/1.6);
    for(let j=0;j<m;j++){const za=z0+(z1-z0)*j/m,zb=z0+(z1-z0)*(j+1)/m,ra=colR(za),rb=colR(zb),sk=zb<7&&c.p[2]>zb,ft=sk?PI:Math.acos(min(.98,ra/D)),h=cl(hz+.4*(1-Math.exp(-c.dist([0,0,za])/70)));
      for(let i=0;i<n;i++){const k=sk?(i%2?n-1-(i>>1):i>>1):i,a=-ft+2*ft*k/n,b=-ft+2*ft*(k+1)/n,u=sk?sin((a+b)/2):sin((a+b)/2)/sin(ft),q=th+(a+b)/2,w=.97+.030*cos(q*26)+.025*cos(q*9+.6);
        fill(g,c.poly([[cos(th+a)*ra,sin(th+a)*ra,za],[cos(th+b)*ra,sin(th+b)*ra,za],[cos(th+b)*rb,sin(th+b)*rb,zb],[cos(th+a)*rb,sin(th+a)*rb,zb]]),css(mx(BARK.map(v=>v*lit(u)*w),HAZE,h)))}}}
  const tree=(g,c,hz)=>column(g,c,0,c.p[2]+60,hz);
  /* ---- 위에서 본 미드가르드: 1장 지도의 땅, 한낮 ---- */
  const FIELD=(()=>{const f=rng(12),R=[8];while(R[R.length-1]<430)R.push(min(430,R[R.length-1]*1.15+.5));const C=['#a9b872','#bfae6c','#94a964','#cdbd7e','#87a05e','#b4a468','#9db06b'].map(hx),Q=[];
    for(let i=0;i<R.length-1;i++){const n=min(150,floor(TAU*(R[i]+R[i+1])/2/((R[i+1]-R[i])*1.35))),o=f();for(let k=0;k<n;k++)Q.push([R[i],R[i+1],(k+o)/n*TAU,(k+1+o)/n*TAU,mx(C[floor(f()*C.length)],hx('#8fa468'),.60+.28*sm(60,300,R[i]))])}return Q})();
  const TOWN=(()=>{const f=rng(31),T=[];for(let i=0;i<120;i++){const a=f()*TAU,r=9+Math.pow(f(),1.4)*88,n=5+floor(f()*9);for(let k=0;k<n;k++)T.push([cos(a)*r+(f()-.5)*2.2,sin(a)*r+(f()-.5)*2.2,.10+f()*.10,f()*PI,f()<.6?0:1])}return T})();
  function ground(g,c){const H=d=>cl(1-Math.exp(-max(0,d-20)/260))*.72,col=(q,d)=>css(mx(q,HAZE,H(d)));
    /* 원판의 두께 */
    for(let i=0;i<72;i++){const a=i/72*TAU,b=(i+1)/72*TAU;if(cos(a)*c.p[0]+sin(a)*c.p[1]<R_OUT*.2&&0)continue;fill(g,c.poly([[cos(a)*430,sin(a)*430,0],[cos(b)*430,sin(b)*430,0],[cos(b)*425,sin(b)*425,-14],[cos(a)*425,sin(a)*425,-14]]),css(mx(hx('#7d6650'),HAZE,.62)))}
    fill(g,c.poly(ring(0,0,0,430,120)),col(hx('#95a76a'),150));
    const S=(r,t)=>[cos(t)*r,sin(t)*r,0];
    for(const[a,b,s,e,q]of FIELD){const m=(a+b)/2,t=(s+e)/2,d=c.dist([cos(t)*m,sin(t)*m,0]);const P=[],n=b-a>14?3:1;for(let i=0;i<=n;i++)P.push(S(a,s+(e-s)*i/n));for(let i=n;i>=0;i--)P.push(S(b,s+(e-s)*i/n));const V=c.poly(P);if(V.length<3||V.every(p=>p[0]<0)||V.every(p=>p[0]>c.W)||V.every(p=>p[1]>c.H))continue;fill(g,V,col(q,d))}
    /* 서쪽 바다 */
    const sea=c.poly(SEA.map(p=>[p[0],p[1],0]));if(sea.length>2){fill(g,sea,col(hx('#4f93b4'),150));path(g,sea);g.strokeStyle='rgba(214,236,244,.8)';g.lineWidth=c.lw*1.3;g.stroke()}
    /* 구역 고리 · 살 */
    const arc=(r,w,al)=>{const N=180;let on=false;g.beginPath();for(let i=0;i<=N;i++){const p=c.pt(S(r,i/N*TAU));if(!p){on=false;continue}on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}g.strokeStyle=`rgba(255,238,196,${al})`;g.lineWidth=w;g.stroke()};
    ZONES.forEach((r,i)=>arc(r,(i?1.6:2.6)*c.lw,i?.72:.95));
    g.strokeStyle='rgba(255,244,214,.42)';g.lineWidth=c.lw*1.1;for(let i=0;i<16;i++){const a=i*TAU/16;let on=false;g.beginPath();for(let k=0;k<=30;k++){const p=c.pt(S(7+(423)*Math.pow(k/30,2),a));if(!p){on=false;continue}on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}g.stroke()}
    for(const[x,y,s,t,k]of TOWN){const d=c.dist([x,y,0]);if(d>85)continue;const u=cos(t)*s,w=sin(t)*s,h=s*.8,q=k?'#cfa963':'#b9583c';
      const A=[x-u*1.5+w,y-w*1.5-u,h*.7],B=[x+u*1.5+w,y+w*1.5-u,h*.7],C=[x+u*1.5-w,y+w*1.5+u,h*.7],E=[x-u*1.5-w,y-w*1.5+u,h*.7],F=[x-u*1.5,y-w*1.5,h*1.7],G=[x+u*1.5,y+w*1.5,h*1.7];fill(g,c.poly([A,B,G,F]),col(hx(q),d));fill(g,c.poly([E,C,G,F]),col(hx(q).map(v=>v*.74),d))}}
  /* 구름 층 */
  const CL=(()=>{const f=rng(5),C=[];for(let i=0;i<30;i++){const a=f()*TAU,r=9+Math.pow(f(),1.2)*90;C.push([cos(a)*r,sin(a)*r,20+f()*18,3+f()*8,.5+f()*.4])}return C})();
  function clouds(g,c,lo,hi){for(const[x,y,z,s,o]of CL){if(z<lo||z>=hi)continue;const d=c.dist([x,y,z]);for(let k=0;k<3;k++){const p=c.pt([x+(k-1)*s*.8,y+(k%2)*s*.35,z]);if(!p)continue;const r=s*p[2]*(k===1?1:.7);if(r<2||p[0]+r<0||p[0]-r>c.W||p[1]+r<0||p[1]-r>c.H)continue;const e=max(.16,abs(c.p[2]-z)/d),al=o*.55*sm(1.2,7,d),gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(250,253,255,${al})`);gr.addColorStop(.55,`rgba(250,253,255,${al*.62})`);gr.addColorStop(1,'rgba(250,253,255,0)');g.save();g.translate(p[0],p[1]);g.rotate(c.rol||0);g.scale(1,e);g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore()}}}
  /* ---- 꿈: 내려다보다 떨어짐. t = 0(꼭대기) → 1(땅) ---- */
  const HOLD=2.6,DROP=2.3;
  function fall(g,W,H,t){const a=sm(0,HOLD,t),u=cl((t-HOLD)/DROP),z=64-2*a-57.5*Math.pow(u,2.1),pit=-(.80+.12*a+.30*sm(0,1,u)),port=H>W;
    const c=camera({p:[-1.5+.6*sin(t*.7),-19-1.2*a+3.0*u,z],pit,yaw:-.04+.03*sin(t*.9),rol:.022*sin(t*1.3)-.16*Math.pow(u,1.7),f:H*(port?.60:.74),cx:W/2,cy:H/2,near:.08,W,H,lw:max(1,min(W,H)/720)});
    /* 하늘 */
    const hy=c.cy-c.f*Math.tan(-pit),bg=g.createLinearGradient(0,hy-H*.5,0,hy+H*.7);bg.addColorStop(0,'#3580ba');bg.addColorStop(.40,'#8cc3e2');bg.addColorStop(.42,'#c6dfec');bg.addColorStop(1,'#8fbfda');g.fillStyle=bg;g.fillRect(0,0,W,H);
    ground(g,c);clouds(g,c,0,min(z,99));tree(g,c,.06);if(u>0)clouds(g,c,z,z+2);
    /* 떨어질 때 바람 결 */
    if(u>.15){const f=rng(floor(t*24)),v=[W/2,c.cy+c.f*Math.tan(PI/2+pit>1.2?1.2:PI/2+pit)];g.lineCap='round';for(let i=0;i<34;i++){const a=f()*TAU,r=hypot(W,H)*(.30+.45*f()),l=(40+150*f())*u*c.lw;g.strokeStyle=`rgba(255,255,255,${(.10+.30*f())*sm(.15,.7,u)})`;g.lineWidth=(1+f()*1.6)*c.lw;const x=W/2+cos(a)*r,y=H*.62+sin(a)*r;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l);g.stroke()}}}
  return{fall,LEN:HOLD+DROP}})();
