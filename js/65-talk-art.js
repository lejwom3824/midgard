"use strict";
/* ================= 대화 장면 그림 — 단순한 장소 + 동그라미 얼굴 =================
   얼굴: 동그라미 안에 글자 하나. 이름이 ??? 로 시작하면 ? · 교황(레겔)은 교 · 그 밖에는 이름 첫 글자
   장소 이름이 여기 없으면 js/47-film-motion.js 의 물건 · 연출 그림(종 · 검 · 천 · 문 · 꿈)을 쓰고 그 위에 얼굴만 얹음
   사건 화면의 대사 이름 앞에도 같은 얼굴 (faceChip) */
const TALK_ART=(()=>{
const COL={'교':'#c79a45','사':'#a87f3c','빌':'#4f7360','성':'#8f845f','주':'#3f6186','라':'#8f2b30','배':'#7d5c40','노':'#5f4f7c','이':'#7a2831','창':'#8a4a2a','핀':'#4d7f7a','할':'#79736a','?':'#4b515c'};
const ch=n=>/^\?/.test(n)?'?':/교황|레겔/.test(n)?'교':n[0]||'?',col=n=>COL[ch(n)]||'#4b515c';
const P=(c,d,o=1)=>`<path fill="${c}" d="${d}" opacity="${o}"/>`,R=(c,x,y,w,h,o=1,r=0)=>`<rect fill="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" opacity="${o}"/>`,C=(c,x,y,r,o=1)=>`<circle fill="${c}" cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`,E=(c,x,y,a,b,o=1)=>`<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${a}" ry="${b}" opacity="${o}"/>`;
const sm=(t,a,b)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
/* 얼굴 — 말하는 사람은 밝게, 나머지는 어둡게 */
const face=m=>{const r=m.k||130,x=m.x,y=m.y||370;return`<g class="${m.hop?'hop':''}">${E('#000',x,y+r+16,r*.8,r*.12,.35)}${C('#0c0e12',x,y,r+7)}${C(col(m.name),x,y,r)}${C('#12151b',x,y,r-9)}${C(col(m.name),x,y,r-9,.3)}<text x="${x}" y="${y+r*.34}" text-anchor="middle" font-family="'Nanum Myeongjo','Noto Serif KR',serif" font-weight="800" font-size="${Math.round(r*.98)}" fill="#f3ead6">${ch(m.name)}</text>${m.lit?`<circle cx="${x}" cy="${y}" r="${r+3}" fill="none" stroke="#f0d79c" stroke-width="4" opacity=".85"/>`:C('#0c0e12',x,y,r+8,.58)}</g>`};
const bowl=(x,y,k=1)=>E('#0b0a0d',x,y+30*k,64*k,10*k,.5)+P('#5a4030',`M${x-62*k} ${y}Q${x-50*k} ${y+42*k} ${x-20*k} ${y+42*k}H${x+20*k}Q${x+50*k} ${y+42*k} ${x+62*k} ${y}Z`)+E('#7b5a42',x,y,62*k,13*k)+E('#a5713f',x,y,50*k,9*k);
const tent=(lamp=800,open=0)=>{let b=R('#1c1518',0,0,1600,900);for(let i=0;i<8;i++)b+=P(i%2?'#2c1d21':'#241a1e',`M800 -160L${i*230-120} 640H${i*230+110}Z`);if(open)b+=P('#b8643a','M800 150L880 640H720Z')+P('#e8a868','M800 260L850 640H750Z');
  b+=P('#5d1f26','M0 190Q800 270 1600 190V204Q800 284 0 204Z')+[180,460,1140,1420].map(x=>P('#74252c',`M${x-34} 226H${x+34}V330L${x} 306L${x-34} 330Z`)).join('');return b+C('#f0a860',lamp,150,210,.12)+C('#f0a860',lamp,150,90,.2)+R('#0c0a0c',lamp-2,0,4,120)+R('#f3c47c',lamp-15,118,30,44,1,6)+R('#141013',0,630,1600,270)};
const table=(y,c='#4a382f',e='#2a1f1b')=>P(c,`M120 ${y}H1480L1600 ${y+70}H0Z`)+R(e,0,y+70,1600,400);
/* 회의실 — q: 뒤쪽 문이 열린 정도 */
const hall=(q=0)=>{let b=R('#12141b',0,0,1600,900);for(const x of[60,330,1150,1420])b+=R('#1c2029',x,0,120,640)+R('#262b36',x,0,14,640);
  b+=P('#0a0b0f','M620 640V210Q800 70 980 210V640Z');if(q)b+=P('#f2d9a0','M632 640V216Q800 84 968 216V640Z',.95*q);const w=168*(1-.82*q);
  b+=P('#2b2f3a',`M632 640V216Q${632+w*.5} 150 ${632+w} 150V640Z`)+P('#2b2f3a',`M968 640V216Q${968-w*.5} 150 ${968-w} 150V640Z`)+C('#c79a45',632+w-14,430,8)+C('#c79a45',968-w+14,430,8);if(q)b+=P('#f2d9a0','M640 640H960L1240 900H360Z',.16*q);return b+R('#171922',0,560,1600,340)};
const BG={
  dark:()=>R('#070709',0,0,1600,900),
  feed:()=>tent(420)+R('#2a1f1b',0,650,1600,250)+R('#4a382f',0,632,1600,26)+E('#0b0a0d',800,640,220,24,.6)+P('#1d1c22','M620 520Q610 660 700 680H900Q990 660 980 520Z')+E('#4c4a52',800,520,180,30)+E('#a5713f',800,520,160,22)+[200,340,480,1140,1280,1420].map(x=>bowl(x,612,.8)).join(''),
  laugh:()=>tent(800)+table(610)+bowl(430,612)+bowl(800,604)+bowl(1170,612),
  stew:t=>tent(1150)+table(560)+bowl(800,470,4.2)+[0,1,2].map(i=>`<path d="M${700+i*100} 400q-30 -50 0 -100t0 -100" fill="none" stroke="#e9dfc8" stroke-width="7" stroke-linecap="round" opacity="${(.16+.1*Math.sin(t*2+i*2)).toFixed(2)}"/>`).join(''),
  meal:()=>tent(420,1)+table(620),
  eat:()=>tent(420,1)+table(620)+bowl(500,622,1.3)+bowl(1100,622,1.3),
  spar:()=>tent(300)+E('#241b1c',800,730,640,110)+`<ellipse cx="800" cy="730" rx="560" ry="88" fill="none" stroke="#6b5d47" stroke-width="4" opacity=".5"/>`,
  road:()=>R('#5a1d1a',0,0,1600,900)+C('#c4532a',800,300,420,.35)+R('#241318',726,0,148,560)+R('#c4532a',780,0,10,470,.7)+R('#c4532a',824,0,6,360,.6)+[0,1,2,3].map(i=>P('#1c1318',`M${i*170-60} 640V${400+i*46}L${i*170+30} ${330+i*50}L${i*170+120} ${400+i*46}V640Z`)+P('#1c1318',`M${1660-i*170} 640V${400+i*46}L${1570-i*170} ${330+i*50}L${1480-i*170} ${400+i*46}V640Z`)).join('')+R('#1a1417',0,600,1600,300)+P('#3a2c28','M720 600H880L1240 900H360Z'),
  door:()=>R('#8a3a26',0,0,1600,900)+C('#e08a4a',800,330,360,.35)+R('#2c1b1c',756,60,88,520)+P('#2c1b1c','M0 600H1600V900H0Z')+P('#4b3c34','M680 600H920L1140 900H460Z')+R('#17141b',0,0,400,900)+R('#17141b',1200,0,400,900)+R('#17141b',0,0,1600,56)+R('#2c2329',400,56,16,844)+R('#2c2329',1184,56,16,844)+R('#2c2329',400,56,800,14),
  hall:()=>hall()+table(620,'#2b2e39','#14161d'),
  open:t=>hall(sm(t,.35,1.35))+table(620,'#2b2e39','#14161d'),
  opened:()=>hall(1)+table(620,'#2b2e39','#14161d'),
  gate:()=>hall(),
  march:t=>hall(1)+P('#14161d','M0 640H1600V900H0Z')+`<g transform="translate(1090 ${(8*Math.abs(Math.sin(t*4))).toFixed(1)})">${R('#846842',-12,190,24,430)+R('#1f1f28',-110,520,220,130,1,10)+R('#b6995b',-96,534,192,102,1,6)+R('#1f1f28',-18,534,36,102)}</g>`,
  past:()=>R('#191121',0,0,1600,900)+P('#241a2e','M560 0H1040L1500 900H100Z'),
  flesh:()=>R('#2a1216',0,0,1600,900)+[80,380,680,980,1280,1520].map(x=>R('#170c10',x,0,26,620)).join('')+[[210,300,110],[330,430,130],[120,470,120],[1440,440,120]].map(a=>C('#4b171c',...a)+C('#6a2026',a[0]-14,a[1]-14,a[2]*.72,.7)).join('')+table(620,'#413038','#120d11')+`<g transform="translate(860 560) rotate(-18)">${R('#8d8a88',-20,-60,190,96,1,6)+R('#d0c5b7',-20,24,190,12)+R('#5a4030',-120,-34,104,30,1,8)}</g>`,
  brand:t=>R('#0c0a0d',0,0,1600,900)+C('#b3261f',800,400,330,+(.12+.05*Math.sin(t*3)).toFixed(3))+`<g fill="none" stroke="#e8553c" stroke-width="12" stroke-linejoin="round"><path d="M800 210L980 520H620Z"/><path d="M706 440Q800 362 894 440Q800 512 706 440Z"/></g>`+C('#e8553c',800,438,26)};
const svg=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${b}</svg>`;
return{still(k,t,men=[]){const f=men.map(face).join('');return BG[k]?svg(BG[k](t)+f):MidgardBoard.still(k,t,[]).replace(/<\/svg>$/,f+'</svg>')},ch,col}})();
const faceChip=n=>`<i class="fchip" aria-hidden="true" style="--fc:${TALK_ART.col(n)}">${TALK_ART.ch(n)}</i>`;
