"use strict";
/* ================= 전투 중 갱신도 · Lv 오르는 효과 — 체력 바 자리의 Lv (12/29) =================
   평소: 게이지가 차오름, 가로 화면은 얻은 갱신도 숫자. 오를 때: 낸 카드에서 Lv로 선 하나 → 숫자가 한 칸 넘어감 → 체력 바에서 늘어난 만큼 밝아짐. 1초 안, 전투는 멈추지 않음
   전투 화면은 도중에 몇 번이고 다시 그려지므로, 요소에 거는 대신 매 프레임 지금 있는 요소에 값을 넣음. 전투 밖과 움직임 줄이기에서는 알림 글 그대로 */
function lvFxOn(){const C=S.C,e=$('#ppanel .pp-lv');return!!(!REDUCED&&S.screen==='combat'&&C&&!C.over&&!C.intro&&e&&e.offsetWidth)}
let LVF=null;
const LVF_T={fill:320,hp:720};
function lvFx(gain,l0,p0,add){const r=S.run,C=S.C,l1=r.lvl,n=l1-l0;
  if(n)renderCombat();
  const run=LVF;LVF={C,t0:performance.now(),gain:Math.round(gain),l0,l1,p0:clamp(p0,0,100),p1:clamp(r.exp/lvNeed(l1)*100,0,100),add,step:n>1?110:240};
  if(n)lvTrace(S.glFrom);if(!run)requestAnimationFrame(lvFrame);else lvDraw(LVF,0)}
function lvEnd(F){return F.l1>F.l0?LVF_T.fill+Math.max(LVF_T.hp,(F.l1-F.l0)*F.step):850}
function lvDraw(F,t){const p=$('#ppanel .pp-lv');if(!p)return;const out=x=>1-(1-x)*(1-x),up=F.l1>F.l0,G=p.querySelector('.pl-g>i'),b=p.querySelector('.pl-n b'),g=p.querySelector('.pl-p'),f=clamp(t/LVF_T.fill,0,1);
  if(G)G.style.width=(!up?F.p0+(F.p1-F.p0)*out(f):f<1?F.p0+(100-F.p0)*out(f):F.p1*out(clamp((t-LVF_T.fill)/360,0,1)))+'%';
  if(g){g.textContent='+'+F.gain;g.style.opacity=t<120?t/120:t<560?1:clamp(1-(t-560)/290,0,1)}
  if(!up)return;
  const q=clamp((t-LVF_T.fill)/F.step,0,F.l1-F.l0),k=Math.min(Math.floor(q),F.l1-F.l0-1),x=out(q-k);
  if(b){if(q>=F.l1-F.l0)b.textContent=F.l1;else b.innerHTML=`<i style="transform:translateY(${-100*x}%)">${F.l0+k}</i><i class="nx" style="transform:translateY(${100-100*x}%)">${F.l0+k+1}</i>`}
  const r=S.run,bar=$('#ppanel .pbar'),h=t-LVF_T.fill;if(!bar)return;let e=bar.querySelector('.pl-h');
  if(!e){e=document.createElement('em');e.className='pl-h';bar.insertBefore(e,bar.lastElementChild)}
  const w=clamp(r.hp/r.maxHp*100,0,100),a=Math.min(F.add/r.maxHp*100,w);e.style.left=w-a+'%';e.style.width=a+'%';e.style.opacity=h<0?0:h<140?h/140:h<330?1:clamp(1-(h-330)/390,0,1)}
function lvFrame(){const F=LVF;if(!F)return;const t=performance.now()-F.t0,end=S.C!==F.C||S.screen!=='combat'||t>=lvEnd(F);
  try{if(S.C===F.C&&S.screen==='combat')lvDraw(F,end?1e5:t)}catch(e){console.error(e);LVF=null;return}
  if(end){LVF=null;const e=$('#ppanel .pl-h');if(e)e.remove();return}
  requestAnimationFrame(lvFrame)}
/* 낸 카드가 닿은 곳(공격은 적, 나머지는 패 위)에서 Lv 숫자로 */
function lvTrace(from){const to=$('#ppanel .pl-n');if(!to)return;const W=L[S.orient].W,H=L[S.orient].H,T=S.C.E,i=foes().indexOf(T),el=from==='foe'&&((i>=0&&document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`))||$('#enemy')),b=fbRect(to);
  let ax=W*.5,ay=H*(S.orient==='port'?.72:.6);if(el&&el.offsetWidth){const r=fbRect(el);ax=r.x+r.w/2;ay=r.y+r.h*.5}
  const bx=b.x+b.w*.6,by=b.y+2,N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');
  s.setAttribute('class','lvtrace');s.setAttribute('width',W);s.setAttribute('height',H);p.setAttribute('d',`M${ax} ${ay} Q${(ax+bx)/2} ${(ay+by)/2-H*.02} ${bx} ${by}`);s.appendChild(p);stage.appendChild(s);
  const n=p.getTotalLength(),t=n*.34;p.style.strokeDasharray=`${t} ${n*2}`;
  p.animate([{strokeDashoffset:t,opacity:.2},{opacity:.95,offset:.3},{strokeDashoffset:-n,opacity:.8}],{duration:430,easing:'cubic-bezier(.4,0,.5,1)'}).finished.catch(()=>{}).then(()=>s.remove())}
