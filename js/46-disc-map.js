/* 원판 지도 — 지역마다 지도는 하나, 장마다 열리는 범위와 움직이는 규칙만 다르다.
   1장: 집(3구역)에서 교단으로 좁아지는 깔때기. 막 = 안쪽으로 들어온 걸음 수.
        1~10막은 바깥(10막 = 교단 입구), 11~15막은 바벨탑 내부 — 줄기를 감싼 층을 하나씩 오른다. 시점 고정, 깔때기 밖은 안개.
   갈래: 줄마다 칸이 나란히 놓이고 가까운 칸으로만 이어진다 — 어느 길로 가든 중심으로 모인다. */
const dmLane=p=>p.n===1?1:p.i;
const dmCurLane=M=>M.path.length?dmLane(M.path[M.path.length-1]):1;
/* 지금 선 칸에서 갈 수 있는 다음 막의 갈래 (세 갈래일 때 바로 옆 줄까지) */
function dmReach(M){const n=(M.opts||[]).length,c=dmCurLane(M);return[...Array(n).keys()].filter(i=>n!==3||Math.abs(i-c)<=1)}
/* 닿지 않는 줄에 사건 · 상점이 놓이면 닿는 줄의 전투와 자리를 바꾼다 — 고를 수 있는 것이 줄지 않게 */
function dmLaneFix(M){const o=M.opts||[],c=dmCurLane(M);if(o.length!==3||c===1)return;const far=c===0?2:0;if(o[far]==='battle')return;
  const j=[c,1].find(i=>o[i]==='battle');if(j!=null){const t=o[far];o[far]=o[j];o[j]=t}}

const discMap=(()=>{
  const TAU=Math.PI*2,R_OUT=430,WALL=40,TOP=23.8,GATE_ROW=10;
  const ZONES=[['0구역',0,40],['1구역',40,118],['2구역',118,196],['3구역',196,274],['4구역',274,352],['외곽',352,430]];
  const HOME={x:166,y:166},RH=Math.hypot(HOME.x,HOME.y),HX=HOME.x/RH,HY=HOME.y/RH;/* 남동쪽 3구역 */
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const jit=(row,lane)=>{const f=rng(row*31+lane*7+5);return[(f()-.5)*5,(f()-.5)*5]};
  /* 서쪽 바다: 1·2·3구역에 걸친 움푹 팬 자리 */
  const SEA=(()=>{const f=rng(77),p=[];for(let a=157;a<=205;a+=6){const t=a*Math.PI/180,r=262+(f()-.5)*22;p.push([Math.cos(t)*r,Math.sin(t)*r])}
    for(let a=203;a>=159;a-=7){const t=a*Math.PI/180,r=58+(f()-.5)*14;p.push([Math.cos(t)*r,Math.sin(t)*r])}return p})();
  /* 막과 줄 → 땅 위의 자리 (km). 0막 = 집, 10막 = 교단 입구 */
  function pos(row,lane){
    if(row<=0)return{x:HOME.x,y:HOME.y,z:0};
    const k=Math.min(row,GATE_ROW),d=RH-(RH-WALL)*k/GATE_ROW,off=(lane-1)*(30-1.9*(k-1)),j=k<GATE_ROW?jit(k,lane):[0,0];
    return{x:HX*d-HY*off+j[0],y:HY*d+HX*off+j[1],z:0}}
  /* 바벨탑 내부: 앞쪽 벽을 걷어 낸 모습. 11막 = 맨 아래층 … 15막 = 맨 위층, 10막은 입구 앞 */
  const FL=5,FH=11,flR=k=>20-k*1.5;
  function posIn(row,lane){if(row<=GATE_ROW)return{x:0,y:flR(0)+8,z:0};const k=Math.min(row,15)-11,a=(lane-1)*.95,r=flR(k)*.62;return{x:Math.sin(a)*r,y:Math.cos(a)*r,z:k*FH}}
  /* 고정 시점: 집 → 교단 방향이 화면에서 dir 쪽을 향하게 돌리고, pts가 rect 안에 꽉 차게 맞춘다 */
  function camFit(pts,rect,dir,pitch){const cp=Math.cos(pitch),sp=Math.sin(pitch),yaw=dir?Math.atan2(dir[1]/cp,dir[0])-Math.atan2(-HY,-HX):0,cs=Math.cos(yaw),sn=Math.sin(yaw);
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){const rx=p.x*cs-p.y*sn,ry=p.x*sn+p.y*cs,sx=rx,sy=ry*cp-(p.z||0)*sp;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}
    const s=Math.min((rect[2]-rect[0])/(x1-x0),(rect[3]-rect[1])/(y1-y0));
    return{yaw,pitch,s,ox:(rect[0]+rect[2])/2-s*(x0+x1)/2,oy:(rect[1]+rect[3])/2-s*(y0+y1)/2}}
  const proj=(p,c)=>{const cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),rx=p.x*cs-p.y*sn,ry=p.x*sn+p.y*cs;return{x:c.ox+c.s*rx,y:c.oy+c.s*(ry*Math.cos(c.pitch)-(p.z||0)*Math.sin(c.pitch)),d:ry}};
  const mix=(a,b,t)=>({yaw:a.yaw+(b.yaw-a.yaw)*t,pitch:a.pitch+(b.pitch-a.pitch)*t,s:Math.exp(Math.log(a.s)+(Math.log(b.s)-Math.log(a.s))*t),ox:a.ox+(b.ox-a.ox)*t,oy:a.oy+(b.oy-a.oy)*t});
  function cams(W,H,port){
    const out=[{x:HOME.x,y:HOME.y,z:0},{x:0,y:0,z:TOP+26}];for(let r=1;r<=GATE_ROW;r++)for(let l=0;l<3;l++)out.push(pos(r,l));
    /* 교단에 들어설 때 다가가는 시점 (바깥 지도) 과 탑 내부 시점 */
    const near=[{x:0,y:0,z:TOP+10},pos(GATE_ROW,1)];for(let a=0;a<12;a++)near.push({x:Math.cos(a*TAU/12)*14,y:Math.sin(a*TAU/12)*14,z:0});
    const inn=[posIn(GATE_ROW,1),{x:0,y:0,z:(FL-1)*FH+17}];for(let k=0;k<FL;k++)for(const sx of[-1,1])inn.push({x:sx*flR(k),y:0,z:k*FH});
    return port?{out:camFit(out,[80,150,W-80,H-480],[.1,-1],.82),near:camFit(near,[120,280,W-120,H-520],[.1,-1],.62),inn:camFit(inn,[70,230,W-70,H-470],null,1)}
      :L.low?{out:camFit(out,[300,34,W-180,H-168],[.95,-.3],.85),near:camFit(near,[400,50,W-400,H-130],[.95,-.3],.9),inn:camFit(inn,[300,26,W-300,H-160],null,.92)}/* 휴대폰 가로: 낮은 화면을 다 씀 */
      :{out:camFit(out,[360,96,W-120,H-190],[.86,-.5],.92),near:camFit(near,[430,120,W-430,H-190],[.86,-.5],.95),inn:camFit(inn,[380,104,W-380,H-150],null,1)}}
  /* ---- 바탕: 원판 · 구역 고리 · 바다 · 안개 · 탑 ---- */
  const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),c=v=>Math.round(clamp(v*f,0,255));return`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`};
  function fogCanvas(holes){const fog=document.createElement('canvas');fog.width=fog.height=760;const g=fog.getContext('2d'),SPAN=960,k=fog.width/SPAN,o=fog.width/2,f=rng(9);
    g.fillStyle='rgba(7,9,12,.74)';g.fillRect(0,0,fog.width,fog.height);
    for(let i=0;i<90;i++){const a=f()*TAU,r=Math.sqrt(f())*R_OUT,x=o+Math.cos(a)*r*k,y=o+Math.sin(a)*r*k,s=(30+f()*70)*k,gr=g.createRadialGradient(x,y,0,x,y,s);gr.addColorStop(0,'rgba(120,132,142,.15)');gr.addColorStop(1,'rgba(120,132,142,0)');g.fillStyle=gr;g.fillRect(x-s,y-s,s*2,s*2)}
    g.globalCompositeOperation='destination-out';
    for(const[x,y,r]of holes){const gr=g.createRadialGradient(o+x*k,o+y*k,r*k*.4,o+x*k,o+y*k,r*k);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(o+x*k,o+y*k,r*k,0,TAU);g.fill()}
    return{img:fog,SPAN}}
  function paint(cv,c,fog,zone,ratio){const g=cv.getContext('2d'),W=cv.width/ratio,H=cv.height/ratio,s=c.s,cs=Math.cos(c.yaw),sn=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
    const scr=()=>g.setTransform(ratio,0,0,ratio,0,0);
    scr();const bg=g.createRadialGradient(W*.5,H*.46,0,W*.5,H*.46,Math.max(W,H)*.7);bg.addColorStop(0,'#14191e');bg.addColorStop(1,'#07090c');g.fillStyle=bg;g.fillRect(0,0,W,H);
    /* 원판의 두께 */
    g.fillStyle='#0b0d10';g.beginPath();g.ellipse(c.ox,c.oy+14*s*sp,R_OUT*s,R_OUT*s*cp,0,0,TAU);g.rect(c.ox-R_OUT*s,c.oy,R_OUT*s*2,14*s*sp);g.fill();
    g.strokeStyle='rgba(192,138,85,.5)';g.lineWidth=1;g.beginPath();g.ellipse(c.ox,c.oy+14*s*sp,R_OUT*s,R_OUT*s*cp,0,0,Math.PI);g.stroke();
    g.setTransform(s*cs*ratio,s*sn*cp*ratio,-s*sn*ratio,s*cs*cp*ratio,c.ox*ratio,c.oy*ratio);
    const px=1/s,land=g.createRadialGradient(0,0,30,0,0,R_OUT);land.addColorStop(0,'#3c342a');land.addColorStop(.3,'#242a2c');land.addColorStop(1,'#161c21');
    g.fillStyle=land;g.beginPath();g.arc(0,0,R_OUT,0,TAU);g.fill();
    g.save();g.beginPath();g.arc(0,0,R_OUT,0,TAU);g.clip();
    if(zone){g.fillStyle='rgba(228,200,148,.07)';g.beginPath();g.arc(0,0,zone[2],0,TAU);g.arc(0,0,zone[1],0,TAU,true);g.fill()}
    g.strokeStyle='rgba(139,149,156,.16)';g.lineWidth=px;for(let i=0;i<16;i++){const a=i*TAU/16;g.beginPath();g.moveTo(Math.cos(a)*WALL,Math.sin(a)*WALL);g.lineTo(Math.cos(a)*R_OUT,Math.sin(a)*R_OUT);g.stroke()}
    g.fillStyle='#0f1a22';g.strokeStyle='rgba(143,183,201,.45)';g.lineWidth=1.5*px;g.beginPath();SEA.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke();
    for(const z of ZONES){g.strokeStyle=z[1]===0?'rgba(228,200,148,.9)':'rgba(192,160,104,.75)';g.lineWidth=(z[1]===0?2.4:1.4)*px;g.beginPath();g.arc(0,0,z[2],0,TAU);g.stroke()}
    g.drawImage(fog.img,-fog.SPAN/2,-fog.SPAN/2,fog.SPAN,fog.SPAN);g.restore();scr();
    /* 교단: 성벽 · 층층이 쌓인 탑 · 세계수 줄기와 그 위의 불 */
    const cyl=(R,z0,z1,body,top,ticks)=>{const a=proj({x:0,y:0,z:z0},c),b=proj({x:0,y:0,z:z1},c),rx=R*s,ry=R*s*cp,gr=g.createLinearGradient(a.x-rx,0,a.x+rx,0);gr.addColorStop(0,shade(body,.5));gr.addColorStop(.42,body);gr.addColorStop(1,shade(body,.38));
      g.fillStyle=gr;g.beginPath();g.moveTo(b.x-rx,b.y);g.lineTo(a.x-rx,a.y);g.ellipse(a.x,a.y,rx,ry,0,Math.PI,0,true);g.lineTo(b.x+rx,b.y);g.closePath();g.fill();
      if(ticks&&a.y-b.y>5&&rx>14){g.fillStyle='rgba(8,10,13,.6)';for(let i=1;i<ticks;i++){const t=i/ticks*Math.PI,x=a.x+Math.cos(t)*rx,y=a.y+Math.sin(t)*ry,h=(a.y-b.y)*.56,w=Math.max(1,rx*.05*Math.sin(t));g.fillRect(x-w/2,y-h-(a.y-b.y)*.14,w,h)}}
      g.fillStyle=top;g.beginPath();g.ellipse(b.x,b.y,rx,ry,0,0,TAU);g.fill();g.strokeStyle='rgba(228,200,148,.35)';g.lineWidth=1;g.stroke()};
    cyl(WALL,0,2.2,'#4b463c','#2a2c2b',0);for(let k=0;k<7;k++)cyl(13-k,k*3.4,k*3.4+3.4,'#9a917d','#6d675a',24-k*2);
    const a=proj({x:0,y:0,z:TOP},c),b=proj({x:0,y:0,z:1400},c),rx=4.2*s,ry=rx*cp,gr=g.createLinearGradient(a.x-rx,0,a.x+rx,0);gr.addColorStop(0,'#15100d');gr.addColorStop(.45,'#3a2a20');gr.addColorStop(1,'#0f0c0a');
    g.fillStyle=gr;g.beginPath();g.moveTo(b.x-rx*.8,b.y);g.lineTo(a.x-rx,a.y);g.ellipse(a.x,a.y,rx,ry,0,Math.PI,0,true);g.lineTo(b.x+rx*.8,b.y);g.closePath();g.fill();
    const fire=g.createLinearGradient(0,a.y,0,Math.max(b.y,-200));fire.addColorStop(0,'rgba(241,139,120,0)');fire.addColorStop(.35,'rgba(244,150,90,.28)');fire.addColorStop(1,'rgba(255,196,120,.7)');g.fillStyle=fire;g.fill()}
  /* 바벨탑 내부: 아래층부터 — 뒤쪽 벽, 바닥, 줄기 순으로 쌓는다 */
  function paintIn(cv,c,ratio){const g=cv.getContext('2d'),W=cv.width/ratio,H=cv.height/ratio,s=c.s,cp=Math.cos(c.pitch);
    g.setTransform(ratio,0,0,ratio,0,0);const bg=g.createRadialGradient(W*.5,H*.55,0,W*.5,H*.55,Math.max(W,H)*.7);bg.addColorStop(0,'#1d1814');bg.addColorStop(1,'#07080a');g.fillStyle=bg;g.fillRect(0,0,W,H);
    const o=z=>proj({x:0,y:0,z},c),tr=4.2*s;
    for(let k=0;k<FL;k++){const R=flR(k),rx=R*s,ry=rx*cp,a=o(k*FH),b=o(k*FH+(k===FL-1?FH*.62:FH));
      const wg=g.createLinearGradient(a.x-rx,0,a.x+rx,0);wg.addColorStop(0,'#1d1814');wg.addColorStop(.5,'#51463a');wg.addColorStop(1,'#1d1814');
      g.fillStyle=wg;g.beginPath();g.moveTo(a.x-rx,a.y);g.lineTo(b.x-rx,b.y);g.ellipse(b.x,b.y,rx,ry,0,Math.PI,TAU);g.lineTo(a.x+rx,a.y);g.ellipse(a.x,a.y,rx,ry,0,TAU,Math.PI,true);g.closePath();g.fill();
      g.strokeStyle='rgba(228,200,148,.35)';g.lineWidth=1;g.beginPath();g.ellipse(b.x,b.y,rx,ry,0,Math.PI,TAU);g.stroke();
      /* 걷어 낸 벽의 잘린 면 */
      g.fillStyle='#8a8170';for(const sx of[-1,1])g.fillRect(a.x+sx*rx-(sx<0?0:1.1*s),b.y,1.1*s,a.y-b.y);
      for(let i=1;i<12;i++){const t=Math.PI+i/12*Math.PI,x=a.x+Math.cos(t)*rx,y=a.y+Math.sin(t)*ry,h=(a.y-b.y)*.5,w=Math.max(2,rx*.07*-Math.sin(t));g.fillStyle=`rgba(255,186,110,${(.1-.32*Math.sin(t)*Math.sin(t)*-1).toFixed(2)})`;g.fillRect(x-w/2,y-h-(a.y-b.y)*.2,w,h)}
      const fg=g.createRadialGradient(a.x,a.y,0,a.x,a.y,rx);fg.addColorStop(0,'#7a6f5c');fg.addColorStop(1,'#4a4236');g.fillStyle=fg;g.beginPath();g.ellipse(a.x,a.y,rx,ry,0,0,TAU);g.fill();g.strokeStyle='rgba(228,200,148,.55)';g.lineWidth=1.5;g.stroke();
      const top=k===FL-1?o(k*FH+900):o((k+1)*FH),tg=g.createLinearGradient(a.x-tr,0,a.x+tr,0);tg.addColorStop(0,'#15100d');tg.addColorStop(.45,'#3a2a20');tg.addColorStop(1,'#0f0c0a');
      g.fillStyle=tg;g.beginPath();g.moveTo(top.x-tr,top.y);g.lineTo(a.x-tr,a.y);g.ellipse(a.x,a.y,tr,tr*cp,0,Math.PI,0,true);g.lineTo(top.x+tr,top.y);g.closePath();g.fill();
      if(k===FL-1){const fire=g.createLinearGradient(0,a.y,0,Math.max(top.y,-200));fire.addColorStop(0,'rgba(241,139,120,0)');fire.addColorStop(.4,'rgba(244,150,90,.3)');fire.addColorStop(1,'rgba(255,196,120,.7)');g.fillStyle=fire;g.fill()}}
    /* 입구 */
    const e=proj(posIn(GATE_ROW,1),c),f=proj({x:0,y:flR(0),z:0},c);g.strokeStyle='rgba(228,200,148,.5)';g.lineWidth=2;g.setLineDash([3,6]);g.beginPath();g.moveTo(e.x,e.y);g.lineTo(f.x,f.y);g.stroke();g.setLineDash([])}
  /* ---- 화면 ---- */
  const NOTE={battle:'싸워서 이기면 보상을 얻는다',elite:'강한 적이 길을 막고 있다',event:'무슨 일이 있을지 가 봐야 안다',boss:'이 장의 끝',rift:'길을 막은 자들이 있다'};
  const HOME_IC='<g class="ic"><path class="st" d="M-11 0L0 -10 11 0M-7.5 -2V10H7.5V-2" style="stroke-width:3"/></g>';
  return function(sc,r){const M=r.map,port=S.orient==='port',W=sc.clientWidth||L[S.orient].W,H=sc.clientHeight||L[S.orient].H;
    const C=cams(W,H,port),inside=M.row>=GATE_ROW,cam=inside?C.inn:C.out,nr=M.row+1,opts=M.row<BOSS_ROW?M.opts:[],reach=dmReach(M),R0=port?30:23;
    const P=inside?posIn:pos,at=(row,lane)=>proj(P(row,lane),cam),cur=M.path.length?M.path[M.path.length-1]:null,curLane=dmCurLane(M),here=pos(M.row,curLane);
    /* 안개: 걸어온 칸 · 선 칸 · 갈 수 있는 칸 둘레만 걷힌다. 교단 안에서는 성벽 안이 다 보인다 */
    const holes=[[HOME.x,HOME.y,30],[0,0,52]];M.path.forEach((p,k)=>{const q=pos(k+1,dmLane(p));holes.push([q.x,q.y,k===M.path.length-1?30:26])});reach.forEach(i=>{const q=pos(nr,opts.length===1?1:i);holes.push([q.x,q.y,22])});
    const fog=fogCanvas(holes),dC=Math.hypot(here.x,here.y),zone=ZONES.find(z=>dC<z[2])||ZONES[5];
    /* 길과 칸 */
    let edges='',nodes=[],labs='';const on=p=>p.x>-40&&p.x<W+40&&p.y>-40&&p.y<H+40,
      node=(p,cls,t,big,extra='')=>{const rr=big?R0*1.35:R0;nodes.push([p.y,`<g class="mnode t-${t} ${cls}"${extra}>${cls.includes('avail')?`<circle class="pulse" cx="${p.x}" cy="${p.y}" r="${rr}"/>`:''}<circle class="ring" cx="${p.x}" cy="${p.y}" r="${rr}"/>${t==='home'?`<g transform="translate(${p.x} ${p.y}) scale(${R0/23})">${HOME_IC}</g>`:nodeIcon(t,p.x,p.y,rr/36.6)}</g>`])};
    const h0=at(0,1);let prev=h0;if(on(h0)&&!inside)node(h0,'visited'+(cur?'':' cur'),'home');
    M.path.forEach((p,k)=>{if(inside&&k+1<GATE_ROW)return;const q=at(k+1,dmLane(p));if(!inside||k+1>GATE_ROW)edges+=`<path class="medge walked" d="M${prev.x} ${prev.y}L${q.x} ${q.y}"/>`;prev=q;if(on(q))node(q,'visited'+(k===M.path.length-1?' cur':''),p.t,p.t==='boss')});
    /* 갈 수 있는 칸끼리 겹치면 벌려 놓음 */
    const rp={};reach.forEach(i=>{rp[i]=at(nr,opts.length===1?1:i)});
    for(let k=0;k<8;k++)for(const a of reach)for(const b of reach){if(a>=b)continue;const A=rp[a],B=rp[b],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,need=R0*2+14;if(d>=need)continue;const m=(need-d)/2/d;rp[a]={...A,x:A.x-dx*m,y:A.y-dy*m};rp[b]={...B,x:B.x+dx*m,y:B.y+dy*m}}
    reach.forEach(i=>{const t=opts[i],q=rp[i];edges+=`<path class="medge" d="M${prev.x} ${prev.y}L${q.x} ${q.y}"/>`;
      node(q,'avail',t,t==='boss',` data-i="${i}" tabindex="0" role="button" aria-label="${NODE[t].n} (${nr}막)"`)});
    /* 앞으로 정해진 막 */
    /* 자리가 고정된 사건 · 상점은 앞으로 갈 막도 보임 */
    if(ch1Fixed(r))for(const row of Object.keys(CH1_FIX).map(Number)){if(row<=nr||(!inside&&row>GATE_ROW)||(inside&&row<=GATE_ROW))continue;for(const ln of Object.keys(CH1_FIX[row])){const q=at(row,+ln);if(on(q))node(q,'ahead',CH1_FIX[row][ln][0])}}
    for(const[row,t]of[[5,'event'],[10,'elite'],[11,'elite'],[15,'boss']]){if(row<=nr||(row===11&&r.mode!=='human')||(row===5&&!rapRow(r,5)))continue;const q=at(row,1);if(!on(q)||(!inside&&row>GATE_ROW))continue;node(q,'ahead',t,t==='boss')}
    const fs=port?21:14,pill=(txt,p0,onz)=>{const w=txt.length*fs*1.07+18,h=fs+10,p={x:clamp(p0.x,w/2+16,W-w/2-16),y:p0.y};labs+=`<g class="dmzone${onz?' on':''}"><rect x="${p.x-w/2}" y="${p.y-h/2}" width="${w}" height="${h}"/><text x="${p.x}" y="${p.y+1}">${txt}</text></g>`};
    if(inside){const t=proj({x:0,y:0,z:(FL-1)*FH+15},cam);labs+=`<text class="mrow dmboss" x="${t.x}" y="${t.y}" text-anchor="middle">순수유물주의자 사히테</text>`;pill('바벨탑 내부',port?proj({x:-flR(0)*.72,y:flR(0)+9,z:0},cam):proj({x:-flR(1)-(L.low?22:10),y:0,z:FH*(L.low?.6:1.5)},cam),true)}
    else{for(const z of ZONES.slice(1,4)){const d=(z[1]+z[2])/2,off=port?-58:62;pill(z[0],proj({x:HX*d-HY*off,y:HY*d+HX*off},cam),z===zone)}
      pill('0구역 · 교단',proj({x:-HY*(port?-60:66),y:HX*(port?-60:66)},cam),false)}
    /* 몇 막인지: 갈 수 있는 칸 가운데 가장 왼쪽 칸의 왼편 */
    if(reach.length){const lf=reach.map(i=>rp[i]).sort((a,b)=>a.x-b.x)[0];labs+=`<text class="mrow now dmrow" x="${lf.x-(opts[reach[0]]==='boss'?R0*1.35:R0)-14}" y="${lf.y+6}" text-anchor="end">${nr}막</text>`}
    nodes.sort((a,b)=>a[0]-b[0]);
    sc.innerHTML=`<div class="dmap${port?' port':''}"><canvas class="dmcv"></canvas><svg class="dmov" viewBox="0 0 ${W} ${H}">${edges}${labs}${nodes.map(n=>n[1]).join('')}</svg>
      <button class="dmlegb" id="dmLegB" aria-expanded="false">범례</button>
      <div class="m2box dmleg" id="dmLeg" hidden><div class="legend">${['battle','elite','shop','event'].map(k=>`<span class="lg-${k}"><svg viewBox="0 0 48 48" aria-hidden="true">${k==='event'?'<text x="24" y="26">?</text>':NODE_IC[k]}</svg>${NODE[k].n}</span>`).join('')}</div><p class="m2dim">점선 칸 = 갈 수 있는 곳 · 상점 ${M.shops} / ${SHOP_MAX}</p></div>
      <div class="dmopts" id="dmSel"></div></div>`;
    /* 바탕 그리기 — 화면 배율에 맞춰 또렷하게 */
    const cv=$('.dmcv',sc),ov=$('.dmov',sc),ratio=clamp((cv.getBoundingClientRect().width/W||1)*(devicePixelRatio||1),1,2.5);cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);
    if(M.row===GATE_ROW&&!M.dmIn&&!REDUCED&&!r.tut){/* 교단에 들어설 때 한 번: 바깥 지도에서 탑으로 다가간 뒤 내부로 바뀐다 */
      M.dmIn=1;save();ov.style.opacity=0;const t0=performance.now(),step=()=>{if(!cv.isConnected)return;const t=clamp((performance.now()-t0)/1000,0,1),e=t*t*(3-2*t);paint(cv,mix(C.out,C.near,e),fog,zone,ratio);
        if(t<1)return requestAnimationFrame(step);cv.style.opacity=0;setTimeout(()=>{if(!cv.isConnected)return;paintIn(cv,cam,ratio);cv.style.opacity='';ov.style.opacity=''},280)};step()}
    else if(inside){M.dmIn=1;paintIn(cv,cam,ratio)}
    else{delete M.dmIn;paint(cv,cam,fog,zone,ratio)}
    /* 칸: 한 번 누르면 고르고, 두 번 누르면 그 칸으로 간다 */
    /* 아래 줄: 갈 수 있는 칸을 왼쪽부터 — 적 · 레벨 · 보상 카드. 칸이나 이 줄을 한 번 누르면 고르고, 두 번 누르면 이동 */
    const bx=$('#dmSel',sc),plan=dmPlan(r)||[],info=i=>{const t=opts[i],pl=plan[i];return pl?[dmFoeName(pl),'Lv '+pl.foes.map(f=>f.lv).join(' · '),`보상 「${CARDS[pl.rw]?CARDS[pl.rw].name:'카드'}」`]:[NODE[t].n,'',t==='shop'?`들른 상점 ${M.shops} / ${SHOP_MAX}`:NOTE[t]||'']};
    bx.innerHTML=(opts.length?[...reach].sort((a,b)=>rp[a].x-rp[b].x):[]).map(i=>{const[a,b,c]=info(i);return`<div class="m2box dmopt t-${opts[i]}" data-o="${i}" role="button" tabindex="0"><b>${a}</b>${b?`<small>${b}</small>`:''}<p>${c}</p><button class="btn-main" data-go="${i}" hidden>오른다</button></div>`}).join('');
    const clear=()=>{sc.querySelectorAll('.mnode.sel,.dmopt.sel').forEach(x=>x.classList.remove('sel'));bx.querySelectorAll('[data-go]').forEach(b=>b.hidden=true)};let last={i:-1,t:0};
    const pickIt=i=>{clear();const n=sc.querySelector(`.mnode.avail[data-i="${i}"]`),o=bx.querySelector(`[data-o="${i}"]`);if(n)n.classList.add('sel');if(o){o.classList.add('sel');o.querySelector('[data-go]').hidden=false}},
      hit=(el,i)=>{el.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-go]'))return enterNode(i);const now=performance.now();if(last.i===i&&now-last.t<420)return enterNode(i);last={i,t:now};pickIt(i)});
        el.addEventListener('keydown',e=>{if(e.target!==el)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();el.classList.contains('sel')?enterNode(i):pickIt(i)}})};
    sc.querySelectorAll('.mnode.avail').forEach(el=>hit(el,+el.dataset.i));bx.querySelectorAll('[data-o]').forEach(el=>hit(el,+el.dataset.o));
    ov.addEventListener('click',clear);
    const lb=$('#dmLegB',sc),lg=$('#dmLeg',sc);lb.onclick=()=>{lg.hidden=!lg.hidden;lb.setAttribute('aria-expanded',String(!lg.hidden))}};
})();
