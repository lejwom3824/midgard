"use strict";
/* ================= 손가락으로 누르는 화면(휴대폰 · 태블릿)에서 글자와 버튼의 최소 크기 =================
   창(#modal)과 화면(#screen)이 바뀔 때마다 11px보다 작은 글자와 40px보다 낮은 버튼을 키움.
   그리기 전에(MutationObserver) 끝나므로 작은 글자가 잠깐 보이는 일은 없음. 카드 그림 안과 지도 그림은 따로 다룸 */
const MIN_FS=11,MIN_TAP=40,MIN_SKIP='.card,.scard,.rib,.fcz,svg,canvas,.dmov,.sb,#introFilm,.film';
const minDone=new Set();
function minFit(reset){
  if(reset)for(const e of minDone){e.style.fontSize=e._fs0||'';e.style.minHeight=e._mh0||'';e.style.minWidth='';e._mf=0}
  if(reset)minDone.clear();
  if(!L.touch)return;
  const zs=new Map([[stage,S.scale||1]]),zOf=e=>{if(!e||e===document.body)return S.scale||1;if(zs.has(e))return zs.get(e);const z=zOf(e.parentElement)*(parseFloat(getComputedStyle(e).zoom)||1);zs.set(e,z);return z};
  const mark=e=>{if(!minDone.has(e)){minDone.add(e);e._fs0=e.style.fontSize;e._mh0=e.style.minHeight}};
  for(const id of['screen','modal']){const root=document.getElementById(id);if(!root||root.hidden||!root.firstElementChild)continue;
    const fs=[],mh=[],seen=new Set(),tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
    while(n=tw.nextNode()){const e=n.parentElement;if(!e||seen.has(e)||e._mf||!n.data.trim())continue;seen.add(e);if(e.closest(MIN_SKIP))continue;
      const f=parseFloat(getComputedStyle(e).fontSize),z=zOf(e);if(f&&f*z<MIN_FS-.1)fs.push([e,MIN_FS/z])}
    for(const[e,v]of fs){mark(e);e._mf=1;e.style.fontSize=v.toFixed(1)+'px'}
    for(const e of root.querySelectorAll('button,select,[role=radio],[role=button]')){if(e._mt||e.closest(MIN_SKIP)||e.matches('.sw,.tgl'))continue;const h=e.offsetHeight,w=e.offsetWidth,z=zOf(e);if(h&&h*z<MIN_TAP-.5)mh.push([e,MIN_TAP/z,w<=h*1.25])}
    /* 네모난 단추는 너비도 함께 */for(const[e,v,q]of mh){mark(e);e.style.minHeight=Math.ceil(v)+'px';e.style.alignContent='center';if(q)e.style.minWidth=Math.ceil(v*(e.matches('.trctl button')?.8:1))+'px'}}
}
for(const id of['screen','modal']){const e=document.getElementById(id);if(e)new MutationObserver(()=>{try{minFit()}catch(x){}}).observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})}
minFit();
