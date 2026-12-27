"use strict";
/* ===== 간격 표시 (V2.39.86.27) =====
   행동 포인트 = 공방 사이의 간격
   빛의 줄기: 적마다 자기 발밑, 모든 적은 같은 거리에서 시작하고 그 거리를 최대 행동 포인트만큼 나눔
   적은 남은 간격의 맨 앞에 섬 — 간격이 좁을수록 앞으로 나와 커짐, 0이면 원래 자리(도달)
   간격 막대: 내 체력 위, 위치 = 남은 행동 포인트 ÷ 최대 행동 포인트
   적이 여럿이면 나는 한쪽 끝, 같은 위치의 적은 표식 하나에 수 */
const GAP_FAR_S=.5;
/* 원근: 멀수록 블록이 얇지만 너무 눌리지 않게 — 한 칸씩 줄 때 적이 눈에 띄게 다가옴 */
const gapEase=t=>.6*t+.4*t*t;
function gapAp(f){return f.apShow0?0:Math.max(0,f.ap||0)}
function gapRatio(f){const am=f.apMax||0;return am?clamp(gapAp(f)/am,0,1):0}
function gapFigs(){const C=S.C;if(!C)return[];const all=figFoes(),out=[];
  all.forEach((f,i)=>{if(!alive(f)||f.noAct||!(f.apMax>0))return;
    const el=f===C.E?$('#enemy'):document.querySelector(`#foefigs .ufoe[data-foe="${i}"]`);if(!el||el.hidden)return;
    const x=parseFloat(el.style.left),y=parseFloat(el.style.top),w=parseFloat(el.style.width),h=parseFloat(el.style.height);if(!(w>0&&h>0))return;
    out.push({f,el,art:el.querySelector(f===C.E?'#eart':'.uf-art'),x,y,w,h})});return out}
function gapLayer(){let s=$('#gapfloor');if(!s){const sc=$('#scene');if(!sc)return null;s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='gapfloor';s.setAttribute('aria-hidden','true');sc.insertBefore(s,sc.firstChild)}
  const o=L[S.orient];s.setAttribute('viewBox',`0 0 ${o.W} ${o.H}`);s.setAttribute('width',o.W);s.setAttribute('height',o.H);return s}
/* 빛의 줄기 (V1.14.74.22) — 줄 하나 = 행동 포인트 1. 평소에는 숨기고(남은 칸은 내 체력 위 막대가 보여 줌)
   카드를 드는 동안: 남은 줄 전부, 이 카드로 사라질 줄은 밝게 깜박이고 적이 올 자리에 잔상이 섬. 적이 움직이게 되면 붉게
   행동 포인트 1: 마지막 줄 하나만 붉게 */
const GAP_NEAR_S=1.1,GAP_BIG_S=1.2;
const GAP_DEFS='<defs>'+[['gbA','#ffb25e'],['gbR','#ff5a38']].map(([i,c])=>`<radialGradient id="${i}"><stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')+'</defs>';
/* 가운데가 살짝 솟고 양 끝이 가늘어지는 줄 */
const gapArc=(cx,y,hw,th)=>{const g=hw*.13,n=v=>v.toFixed(1);return`M${n(cx-hw)} ${n(y+g)}Q${n(cx)} ${n(y-g-th)} ${n(cx+hw)} ${n(y+g)}Q${n(cx)} ${n(y-g+th)} ${n(cx-hw)} ${n(y+g)}Z`};
function gapRender(){const C=S.C,s=gapLayer();if(!s)return;
  document.querySelectorAll('.gghost').forEach(e=>e.remove());
  if(!C||C.over||S.screen!=='combat'){s.innerHTML='';gapArtReset();const ln=$('#gapLane');if(ln)ln.hidden=true;return}
  let h=GAP_DEFS;
  const figs=gapFigs(),port=S.orient==='port',myT=C.phase==='player';gapFigs.n=figs.length;
  /* 세로 화면은 멀리 있어도 크게 서고 이름표가 발밑을 따라감 — 에인헤랴르 뒤에 선 보스만 예전 거리 */
  const near=port&&!!L.phone&&!C.foes.some(f=>f.knight&&alive(f)),FD=near?.22:.5,FS=near?.8:GAP_FAR_S;
  /* 대상이 바뀌면 큰 그림(#enemy)의 거리도 새 적의 것으로 바로 바꿈 — 거리가 없는 에인헤랴르는 제자리 (보스의 먼 거리를 물려받지 않게) */
  {const a=$('#eart');if(a&&a._gf!==C.E){a._gf=C.E;a.style.transition='none';if(!figs.some(g=>g.f===C.E)){a.style.translate='';a.style.scale='';const ep=$('#eplate');if(ep)ep.style.transform=''}else delete a.dataset.gap;void a.offsetWidth;a.style.transition=''}}
  /* 멀리 선 적도 바닥 위에 — 올라가는 높이는 배경 그림의 바닥이 끝나는 줄까지만 */
  const fl=sceneFloor();
  for(const g of figs){const{f,x,w}=g,feet=g.y+g.h,D=fl?clamp(feet-fl.far,0,Math.round(g.h*FD)):Math.round(g.h*FD),am=f.apMax,ap=gapAp(f),cx=x+w/2;
    const many=gapFigs.n>1,yAt=t=>feet-D+D*gapEase(t),half=t=>w*(many?.26+.22*t:.32+.36*t);
    const pre=S.gapPre!=null&&myT&&!f.apShow0,to=pre?gapAfter(f):ap,go=pre&&to<ap&&to<=0,warn=ap===1&&myT;
    if(pre||warn)for(let j=am-ap;j<am;j++){const t=(j+.5)/am,y=yAt(t),hw=half(t),hot=pre&&j<am-to,red=warn||go,k=(port?1.35:1)*(.7+.5*t),th=(hot||warn?4.4:2.8)*k,c=red?'#ff7a58':'#ffc987';
      if(hot||warn)h+=`<ellipse class="${hot?'ghot':''}" cx="${cx}" cy="${y}" rx="${hw}" ry="${Math.max(7,(yAt((j+1)/am)-yAt(j/am))*.34)}" fill="url(#${red?'gbR':'gbA'})" opacity="${red?.75:.5}"/>`;
      h+=`<path class="gln${hot?' ghot':''}" d="${gapArc(cx,y,hw,th)}" fill="${c}" opacity="${hot||warn?1:port?.75:.6}"/>`}
    /* 첫 전투 안내가 짚을 자리 — 지금 대상의 줄 전체 */
    if(f===C.E){let ln=$('#gapLane');if(!ln){ln=document.createElement('div');ln.id='gapLane';ln.setAttribute('aria-hidden','true');$('#scene').appendChild(ln)}
      const L0=cx-half(1)-30,T0=yAt(0)-14;Object.assign(ln.style,{left:L0+'px',top:T0+'px',width:(half(1)*2+60)+'px',height:(yAt(1)-T0+8)+'px'});ln.hidden=false}
    /* 적: 남은 간격의 맨 앞에 섬 — 멀면 작게, 마지막 칸에서는 눈앞 */
    if(g.art){const big=C.burstF===f&&C.apBurst,at=r=>[big?0:-(D-D*gapEase(1-r)),big?GAP_BIG_S:FS+(GAP_NEAR_S-FS)*(1-r)];
      const[dy,sc]=at(gapRatio(f));
      /* 다른 적이 맞을 때마다 옆 적의 그림이 새로 그려짐 — 새 그림은 움직임 없이 바로 제자리에 둠 */
      const a=g.art,fresh=!a.dataset.gap;a.dataset.gap=1;if(fresh){a.style.transition='none'}
      a.style.translate=`0 ${dy}px`;a.style.scale=String(sc);{const pl=f===C.E?$('#enemy #eplate'):g.el.querySelector('.uf-plate');if(pl)pl.style.transform=near&&dy?`translateY(${dy}px)`:''}if(fresh){void a.offsetWidth;a.style.transition=''}
      /* 잔상: 이 카드를 낸 뒤 적이 올 자리 */
      if(pre&&to<ap){const c=a.cloneNode(true),[gy,gs]=at(to/am);c.classList.add('gghost');if(go)c.classList.add('w');c.setAttribute('aria-hidden','true');c.style.translate=`0 ${gy}px`;c.style.scale=String(gs);a.after(c)}}}
  s.innerHTML=h;gapBarPre()}
function gapArtReset(){for(const a of document.querySelectorAll('#eart,.ufoe .uf-art')){a.style.translate='';a.style.scale=''}const ep=$('#eplate');if(ep)ep.style.transform=''}
/* 간격 막대 — 내 체력 패널 위 */
function gapBarHTML(){const C=S.C;if(!C||C.over)return'';const fs=foes().filter(f=>alive(f)&&!f.noAct&&f.apMax>0);if(!fs.length)return'';
  const n=fs.length;
  if(n===1){const f=fs[0],am=f.apMax,ap=gapAp(f),w=ap===1&&C.phase==='player';
    return`<div class="gapbar one" aria-label="${f.name}와의 간격 ${ap} / ${am}"><span class="gw me">나</span><div class="gtrk">${[...Array(am)].map((_,i)=>`<i class="${i<ap?'on':''}${w&&i===0?' w':''}"></i>`).join('')}<b class="gmk${ap<=1?' w':''}" style="left:calc(17px + (100% - 34px)*${ap/am})">${ap}</b></div><span class="gw foe">적</span></div>`}
  const pts=[];/* 여럿: 나는 한쪽 끝, 적들은 한 줄에서 각자 다가옴 */
  fs.forEach(f=>{const k=Math.round(gapRatio(f)*1000)/10,hit=pts.find(p=>p.k===k);if(hit)hit.fs.push(f);else pts.push({k,fs:[f]})});
  const mk=pts.map(p=>{const f=p.fs[0],ap=gapAp(f),w=p.fs.some(x=>gapAp(x)<=1);
    return`<b class="gmk${w?' w':''}" style="left:calc(17px + (100% - 34px)*${p.k/100})" title="${p.fs.map(x=>`${x.name} ${gapAp(x)} / ${x.apMax}`).join(' · ')}">${p.fs.length>1?`적<small>${p.fs.length}</small>`:ap}</b>`}).join('');
  return`<div class="gapbar many" aria-label="적과의 간격"><span class="gw me">나</span><div class="gtrk">${mk}</div><span class="gw foe">적</span></div>`}
/* 막대에도 같은 답: 줄어들 칸이 깜박임, 적이 여럿이면 각자 갈 자리에 흐린 표식 */
function gapBarPre(){const C=S.C,b=$('#ppanel .gapbar');if(!b)return;b.querySelectorAll('.cut').forEach(e=>e.classList.remove('cut','go'));b.querySelectorAll('.gsh').forEach(e=>e.remove());
  if(S.gapPre==null||!C||C.phase!=='player')return;const fs=foes().filter(f=>alive(f)&&!f.noAct&&f.apMax>0),trk=b.querySelector('.gtrk');
  if(fs.length===1){const f=fs[0],ap=gapAp(f),to=gapAfter(f);trk.querySelectorAll('i').forEach((e,i)=>{if(i>=to&&i<ap)e.classList.add('cut',...(to<=0?['go']:[]))});return}
  for(const f of fs){const ap=gapAp(f),to=gapAfter(f);if(to>=ap)continue;const m=document.createElement('b');m.className='gmk gsh'+(to<=1?' w':'');m.style.left=`calc(17px + (100% - 34px)*${to/f.apMax})`;m.textContent=to;trk.prepend(m)}}
/* 이 카드를 내면 줄어들 남은 거리 — apTick과 같은 차례로 봄. 확률로 정해지는 것(성급함 등)은 세지 않음 */
function gapCost(id){const C=S.C,d=CARDS[id];if(!d||d.noAP)return 0;const k=link2Of(id);if(k&&k[3].free)return 0;
  if(C.freeAP>0&&id!=='quick')return 0;if(C.keepAp>0||id==='ms_kendo2')return 0;if(pt('offbeat')&&C.offT!==C.turn)return 0;return d.ap||1}
/* 끌어당기기(h_pull)는 대상만 2 당기고 1에서 멈춤 */
const gapAfter=f=>{const ap=gapAp(f);if(f.key==='connector')return ap;if(S.gapId==='h_pull')return f===S.C.E?Math.min(ap,Math.max(1,ap-2)):ap;if(S.gapId==='sp_gauge'&&f===S.C.E)return Math.max(0,Math.min(f.apMax,ap+1)-(S.gapPre||0));/* 거리 재기: 먼저 +1 */return Math.max(0,ap-(S.gapPre||0))};
/* 카드를 드는 동안 (js/12 bindCard가 부름), null이면 끔 */
function gapLift(id){const n=id==null?null:gapCost(id);if((S.gapPre==null?null:S.gapPre)===n)return;S.gapPre=n;S.gapId=id;try{gapRender()}catch(e){console.error(e)}}
/* 방어 카드: 화면이 잠시 파랗게 됐다가 돌아옴 (임시) */
function blueWash(){if(REDUCED)return;const st=$('#stage');if(!st)return;const d=document.createElement('div');d.className='bluewash';st.appendChild(d);
  d.animate([{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>d.remove()}
/* ===== 적 코스트: 체력 바 안 왼쪽 (V2.39.86.27) =====
   채워진 구슬 = 남은 코스트, 어두운 구슬 = 쓴 코스트, 최대 7 이상은 숫자
   카드를 내면 쓴 만큼 구슬이 꺼지고 "−n · 카드 이름"이 바 위에 뜸 */
function costIn(f){if(!f||f.noAct||f.key==='connector'||!(f.cMax>0))return'';const c=Math.max(0,f.c||0),cm=f.cMax,sp=f._spent&&Date.now()-f._spent.t<900?f._spent:null;
  if(Math.max(c,cm)>6)return`<div class="ecost num" title="불씨 ${c} / ${cm}"><b class="cp on"></b><b class="cn">${c}<small>/${cm}</small></b></div>`;
  return`<div class="ecost" title="불씨 ${c} / ${cm}">${[...Array(Math.max(c,cm))].map((_,i)=>`<b class="cp${i<c?' on':''}${sp&&i>=sp.to&&i<sp.from?' gone':''}"></b>`).join('')}</div>`}
function costBarOf(f){const C=S.C;if(!C)return null;if(f===C.E)return document.querySelector('#eplate .ebar');const i=figFoes().indexOf(f);return document.querySelector(`#foefigs .ufoe[data-foe="${i}"] .fhp`)}
function costSpendFx(f){const sp=f&&f._spent;if(!sp||sp.from===sp.to)return;const bar=costBarOf(f),st=$('#stage');if(!bar||!st)return;
  const o=st.getBoundingClientRect(),b=bar.getBoundingClientRect(),sc=S.scale||1,d=document.createElement('div');d.className='cspend';
  d.innerHTML=`<b>불씨 −${sp.from-sp.to}</b><span>${sp.n}</span>`;d.style.left=((b.left-o.left)/sc)+'px';d.style.top=((b.top-o.top)/sc-6)+'px';st.appendChild(d);
  const kill=()=>d.remove();if(REDUCED){setTimeout(kill,1400);return}
  d.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(-100%)',offset:.15},{opacity:1,transform:'translateY(-100%)',offset:.8},{opacity:0,transform:'translateY(calc(-100% - 10px))'}],{duration:1500,easing:'ease-out'}).onfinish=kill}
/* 전투 화면을 벗어나면 남은 거리 띠를 지움 (시작 화면 · 지도에 띠가 남던 문제) */
{const _h=hideCombatUI;hideCombatUI=function(){const r=_h.apply(this,arguments);try{if(S.screen!=='combat'||!S.C||S.C.over)gapRender()}catch(e){}return r}}
{const _o=openScreen;openScreen=function(){const r=_o.apply(this,arguments);try{if(S.screen!=='combat')gapRender()}catch(e){}return r}}
