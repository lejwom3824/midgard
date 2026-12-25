"use strict";
/* ================= 적 카드 우르르 (모든 전투) =================
   적 차례에는 카드가 한 장씩 끝나기를 기다리지 않고 옆으로 이어서 깔리고, 공격 숫자는 각 카드 밑에서 동시에 굴러감.
   계산 순서와 규칙은 그대로. 궁극기는 기존 연출 그대로 */
const fw=ms=>wait(S.C&&S.C.volley?Math.round(ms*.3):ms);
let VOL_SKIP=false;
function volleyBox(){let b=$('#fvolley');if(!b){b=document.createElement('div');b.id='fvolley';stage.appendChild(b);b.addEventListener('pointerdown',()=>{VOL_SKIP=true})}return b}
function volleyClear(){const b=$('#fvolley');if(b)b.remove();if(S.C)S.C.volley=false}
async function volleyEnd(){const b=$('#fvolley');if(S.C)S.C.volley=false;if(!b)return;VOL_SKIP=false;
  for(let t=0;t<600&&!VOL_SKIP;t+=50)await wait(50);b.classList.add('out');await wait(160);b.remove()}
{const _fp=foePlayFx;foePlayFx=async function(n){const C=S.C;if(!C||!C.volley)return _fp(n);if(!ACT[n])return;
  const box=volleyBox(),col=document.createElement('div'),many=liveFoes().length>1;col.className='fv';
  const last=box.lastElementChild,same=!!last&&last._foe===C.E;col._foe=C.E;
  col.innerHTML=`${many?`<div class="fv-who"${same?' style="visibility:hidden"':''}>${C.E.name}</div>`:''}${foeFace(n,C.E)}<div class="fv-dice"></div>`;box.appendChild(col);
  box.classList.toggle('lots',box.children.length>4);box.classList.toggle('flood',box.children.length>8);
  await wait(90)}}
{const _df=diceFocus;diceFocus=async function(o){const C=S.C;if(!o.foe||!C||!C.volley)return _df(o);
  /* 위력 주사위를 끄면 숫자는 내 쪽에서 — 공격 사이에 0.3초쯤 틈 */
  if(dfOff()){dfNote(o);await wait(260);return}
  if(REDUCED||SET.dfocus===false)return;
  const col=volleyBox().lastElementChild;if(!col)return;
  const d=document.createElement('b');d.className='roll';col.querySelector('.fv-dice').appendChild(d);sfx('diceTick',.2);
  const spin=setInterval(()=>{d.textContent=ri(o.sa??o.a,o.sb??o.b)},45);
  setTimeout(()=>{clearInterval(spin);d.className=o.hit?(o.dmg>0?'hit':'blk'):'miss';d.textContent=o.hit?(o.dmg>0?'−'+o.dmg:'막음 '+o.bl):'빗나감'},320);
  await wait(150);combatSound.swing(null,true)}}
