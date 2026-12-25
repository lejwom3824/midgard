/* 은빛기사 / 10막. 1600 x 900. All times in seconds. */
const MidgardBoard = (()=>{
const N=23.5, {sin,cos,PI,abs}=Math, f=n=>Math.round(n*100)/100;
const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)), ramp=(t,a,b)=>ease((t-a)/(b-a));
const P=(c,d,o=1)=>'<path fill="'+c+'" d="'+d+'" opacity="'+f(o)+'"/>',
 line=(c,w,d,o=1)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="'+d+'" opacity="'+f(o)+'"/>',
 box=(c,x,y,w,h,o=1)=>'<rect fill="'+c+'" x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" opacity="'+f(o)+'"/>',
 circle=(c,x,y,r,o=1)=>'<circle fill="'+c+'" cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" opacity="'+f(o)+'"/>',
 g=(tr,b,o=1)=>'<g transform="'+tr+'" opacity="'+f(o)+'">'+b+'</g>',
 pos=(x,y,k=1,r=0,sy=k)=>'translate('+f(x)+' '+f(y)+') rotate('+f(r)+') scale('+k.toFixed(5)+' '+sy.toFixed(5)+')',
 pair=fn=>fn(1)+g('scale(-1 1)',fn(-1)),
 defs='<defs><linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#424651"/><stop offset=".48" stop-color="#d8cdb5"/><stop offset=".73" stop-color="#868681"/><stop offset="1" stop-color="#363842"/></linearGradient><linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#878682"/><stop offset=".26" stop-color="#434753"/><stop offset="1" stop-color="#11141b"/></linearGradient><radialGradient id="falloff"><stop offset=".35" stop-color="#03050b" stop-opacity="0"/><stop offset="1" stop-color="#05070f" stop-opacity=".76"/></radialGradient><radialGradient id="glow"><stop stop-color="#ed250e" stop-opacity=".44"/><stop offset="1" stop-color="#b4190c" stop-opacity="0"/></radialGradient></defs>';
function tree(c){
 return pair(()=>line(c,3,'M0 50V-29L14 -44V-57M0 -13L28 -36V-48M23 -32L39 -36M0 4L40 -17V-25M17 -5L37 -4M1 25L28 41V52M13 33L17 53M23 38L37 39M0 -29V-59')+P(c,'M0 -72L4 -64L0 -58ZM39 -36L47 -43L44 -34ZM24 -48L28 -56L32 -48L28 -43ZM40 -17L51 -18L45 -11ZM37 -4L45 -6L42 0ZM10 -55L14 -64L18 -55L14 -51ZM0 -23L5 6L2 18L8 29H0Z'));
}
function hall(){
 let b=box('url(#fog)',-1800,-1000,3600,2400);
 b+=pair(()=>P('#676974','M0 45L12 130V208H35L40 127L43 206H87V447H65V307L33 278H0Z')+P('#484d59','M0 15L100 11V446H88V225L57 154L0 83Z')+
 line('#888887',3,'M0 52L68 126L99 209M16 192V240H56M28 193V240')+
 P('#5c6067','M7 247L15 257L72 257L72 443L64 443L64 337L7 281Z')+
 P('#e8d7b4','M14 234L22 223L30 234L22 244Z')+P('#393e46','M50 444V409H510V444Z'));
 b+=g(pos(0,206,.66),tree('#c6ae80'))+box('url(#stone)',-1800,442,3600,1000);
 for(const y of [448,456,467,483,507,544,596,678,801,993,1270]){
   b+=box('#10121e',-1600,y,3200,Math.max(.7,(y-440)*.009),.6)+box('#bfb9a7',-1600,y+3,3200,.9,.2);
 }
 for(let i=-10;i<=10;i++)b+=line('#131824',2,'M'+i*12+' 442L'+i*406+' 1460',.66)
 b+=pair(()=>P('#d8d1b3','M28 443L43 443L485 1170L426 1170Z',.13)+P('#0c0e15','M78 444H1725V1180H1320Z',.45));
 for(let i=0;i<7;i++){
   const k=.165*Math.pow(1.59,i);
   b+=g(pos(0,405,k),pair(s=>{
    const c=['#83827c','#696a6c','#494e58','#343844','#242833','#161923','#0c0f17'][i],
     face=['#93918a','#86847b','#787871','#51545c','#3c4049','#262b38','#181c28'][i],
     shade=['#6e7073','#535964','#3b414c','#262b36','#1d202a','#0f121c','#070a10'][i];
    return P(c,'M0 -2580H1100V172H524V-618L496 -697L406 -823L0 -1110Z')+
     line(face,8,'M0 -1164L412 -865L521 -720L557 -632V109')+
     P(shade,'M550 -1170V178H742V-1170ZM800 -1150H1120V222H800V122L959 55V-420L800 -630Z')+
     P(face,'M502 -721L540 -635V174H514V-610ZM572 -860H587V178H572Z')+
     P(c,'M489 130H695L786 207V226H470V149ZM481 -593H717V-565H481Z')+
     P(face,'M489 130H695L711 143H480ZM470 196H752L786 207H470ZM481 -593H717V-587H481Z')+
     P(shade,'M481 -580H717V-566H481ZM470 208H786V226H470Z')+
     (i%2?P('#161822','M373 -664H490V-172L431 -101L373 -172Z')+
      line('#b29461',3,'M380 -659V-177L431 -118L483 -177V-659M372 -640H490M431 -297V-154')+
      g(pos(431,-358,.88),tree('#bca173'))+P('#bca173','M431 -170L441 -156L431 -142L421 -156Z'):'')+
     (i>1?line('#5f5341',3,'M507 -360H467V-290')+P('#e6c185','M457 -291L467 -310L477 -291L475 -262L467 -255L459 -262Z')+box('#fff1cc',463,-292,7,28):'');
   }),.68+i*.05)
 }
 b+=pair(()=>P('#fff0c1','M340 -180H520L-110 577L-286 574Z',.049)+P('#f4e4be','M442 -70H510L-270 792L-526 862Z',.041)+P('#ffd599','M558 297L521 303L329 780L389 771Z',.024));
 return b
}
const architecture=hall();
function passer(t,dir,kind){
 const ph=t*6.1+kind*1.7,z=sin(ph),s=cos(ph),h=abs(s)*4,dk=['#1e2029','#13161e','#262832','#292b2e'][kind],lit=['#484851','#2f3540','#514e4a','#504941'][kind];
 let b=P('#060913','M-29 0L18 -3L88 15L-4 18Z',.4);
 for(const sign of [-1,1]){
  const a=z*sign*20,knee=sin(ph+sign)*6, lift=-Math.max(0,sign*s)*11;
  b+=g(pos(-2,-72,1,sign*22*z),P('#11141b','M-12 0H8L9 39H-8Z')+g(pos(knee*.2,34,1,17*(1-s*sign)),P('#10121a','M-8 0H7L6 33L17 38V41H-9Z')))
 }
 let coat=P(dk,'M-14 -136L15 -137L26 -119L22 -90L31 -27L-26 -20L-40 -28L-31 -94L-29 -117Z')+
 P(lit,'M-14 -136L14 -137L24 -122L2 -118L-28 -98L-26 -117Z')+P('#0b0f16','M-29 -112L-7 -108L-3 -52L-22 -25L-39 -28L-31 -94Z',.53)+
 P(lit,'M8 -103L18 -79L24 -38L10 -52Z',.52)+line('#cbbda2',1,'M-38 -36L-26 -29L30 -34',.4);
 if(kind===0||kind===2)coat+=P(dk,'M-23 -143L-10 -164L10 -164L23 -150L18 -136L28 -123L1 -112L-24 -122Z')+P('#0c1018','M9 -154L23 -150L18 -136L14 -130L3 -145Z')+P(lit,'M-22 -144L-9 -165L12 -165L-6 -158Z');
 else coat+=P(dk,'M-15 -143L-12 -163L9 -167L17 -151L21 -146L16 -145L13 -134H-8Z')+P(lit,'M-14 -154L-10 -164L8 -167L14 -161Z');
 coat+=g(pos(-4,-114,1,-z*20),P(dk,'M-13 -1L9 -3L12 55L3 64L-9 51L-16 27Z')+P(lit,'M-13 -1L-9 0L-11 29L-6 46L-14 28Z'));
 if(kind===1)coat+=line('#0d1016',5,'M10 -128L-27 -69')+P('#302e2d','M-38 -78L-7 -67L-13 -40L-45 -48Z');
 return b+g(pos(0,h,dir,0,1),coat)
}
const black='#11141d',dark='#272b35',steel='#797e87',mid='#505660',light='#c7c6bf',white='#ede6d2',gold='#ae8d54',brass='#765832';
function helm(q,flash){
 const dx=24*(1-q),x=f(dx);
 return P(black,'M-43 24L0 -3L43 24L38 82L1 108L-36 81Z')+
 P(steel,'M-41 24L0 0L41 24L35 79L0 103L-34 79Z')+
 P(mid,'M-41 24L0 2L'+x+' 26L'+f(dx*.25)+' 101L-33 79Z')+
 P(light,'M'+x+' 19L40 26L35 78L'+f(dx*.25)+' 102Z')+
 P(white,'M-41 24L0 0L41 24L36 25L0 4Z')+
 P('#969795','M-41 25L0 4L'+x+' 18L'+(x-29)+' 29Z')+
 P(dark,'M-41 24L'+(x-29)+' 29L'+(x-25)+' 83L-34 79Z')+
 P(steel,'M'+x+' 20L'+(x-29)+' 29L'+(x-25)+' 82L'+f(dx*.25)+' 102Z')+
 line(white,1.3,'M'+x+' 19L'+f(dx*.25)+' 101M-41 25L-34 79L0 104')+
 g('translate('+x+' 0)',P('#04060b','M-25 52L-4 53V60L-24 59Z')+g('scale('+f(.05+.95*q)+' 1)',P('#080a10','M4 53L26 52L25 59L4 60Z'))+
 line('#eee1ba',.9,'M-24 60L-4 61M4 61L'+f(4+20*q)+' 60',.55)+
 g('translate(-14 56)',line('#ffe1a2',1.35,'M-17 0H18M0 -7V7')+circle('#fff8dd',0,0,2.1),flash))
}
const armor=pair(s=>{
 const l=s===1;
 return P(black,'M3 145L70 111L110 134L129 181L109 213L119 242L105 293L77 309L56 286L41 258Z')+
 P(l?steel:mid,'M62 118L98 135L123 177L96 168L63 184L35 164Z')+
 P(l?light:steel,'M63 118L99 135L123 177L91 158L56 167Z')+
 P(l?white:light,'M63 118L99 135L111 155L94 140Z')+
 P(l?mid:dark,'M123 177L91 158L96 168L70 175L76 191L94 174Z')+
 P(l?steel:mid,'M72 186L99 175L117 210L95 201L67 221Z')+
 P(l?light:steel,'M99 175L117 210L104 202Z')+
 P(l?mid:dark,'M70 221L98 207L107 240L86 261L67 249Z')+
 P(l?steel:mid,'M98 207L110 236L97 248L90 219Z')+
 P(l?steel:mid,'M79 243L99 227L122 255L89 269L69 290L63 271Z')+
 P(l?light:steel,'M99 227L122 255L108 251L81 266Z')+
 P(black,'M0 94L33 88L31 114L63 112L60 219L47 243L50 300L0 315Z')+
 P(l?'#d6cab1':'#998e79','M0 159L53 126L54 224L39 239L45 288L0 301Z')+
 P(l?'#b9ac91':'#736d62','M44 145L54 140L54 224L39 239L35 273L26 232Z')+
 line(gold,3,'M0 165L47 139L48 219L34 237L38 284')+
 P(l?steel:mid,'M0 120L32 97L31 121L0 139Z')+
 P(l?light:steel,'M0 146L39 119L57 126L0 158Z')+
 P(l?light:steel,'M39 117L67 113L58 139L45 146L36 138Z')+
 line(black,2.2,'M0 143L35 120L43 137L52 143L61 138L68 114')+
 circle(brass,50,133,7)+circle(gold,50,132,5)+circle(white,51,130,2)
})+g(pos(0,224,.81),tree('#785a32'))+
 P(black,'M-59 278L6 287L60 278L69 306L0 317L-67 307Z')+
 P('#473c35','M-57 282L0 292L59 282L63 303L0 309L-63 303Z')+
 line(gold,4,'M-11 288H11V308H-11Z')+circle(gold,-47,294,4)+circle(gold,47,294,4);
function sword(raise){
 return g(pos(0,0,1,raise),
 P(black,'M-10 -80H10V43L15 53L10 290L0 353L-10 290L-15 53Z')+
 P('#695133','M-6 -74H6V34H-6Z')+circle(black,0,-66,15)+circle(gold,0,-66,12)+circle(brass,0,-66,8)+circle('#e8cf92',1,-68,6)+
 P(steel,'M-13 32H13L9 283L0 348L-8 283Z')+P(white,'M13 37L9 283L0 348V33Z')+P(mid,'M-11 37L-7 281L-2 302V38Z')+
 P('#b09158','M-38 22H38V33H11L0 44L-9 33H-38Z')+line(black,3,'M-38 22H38V33H11L0 44L-9 33H-38Z')+line('#f4d48c',2,'M-36 25H36')+box(brass,-6,20,12,16))
}
function knight(t,turn,gait,raise,flash){
 const stride=sin(gait), d=sin(2*gait),lean=11*stride;
 let cape=pair(s=>g(pos(0,0,1,-1.8*stride),P('#151a23','M0 229H53L119 616L85 587L56 649L0 576Z')+P(s>0?'#9a8c73':'#574f46','M46 310L108 599L72 574L57 601L19 460Z')));
 let legs=pair(s=>{
  const stretch=s*stride,lift=Math.max(0,s*stride)*24,x=stretch*10;
  return g(pos(47,295,1-stretch*.065,-x*.15,1+stretch*.066-lift/375),
   P(black,'M-43 -8L30 0L45 129L31 284L40 381L-28 381L-15 311L-38 183Z')+
   P(s>0?mid:dark,'M-39 12L23 14L35 132L27 218L-22 225L-34 120Z')+
   P(steel,'M-31 180L9 133L34 171L17 224Z')+P(light,'M8 136L36 173L5 168L-27 179Z')+P(mid,'M6 169L34 175L16 216Z')+
   P(s>0?steel:mid,'M-20 198L14 231L29 201L24 302L9 315L-12 302Z')+
   P(s>0?light:steel,'M15 232L28 206L23 300L12 309Z')+
   P(steel,'M-15 307L8 318L26 306L35 339L12 333L-19 345Z')+
   P(s>0?light:steel,'M-19 350L13 339L39 359L50 378H-26Z')+
   P(mid,'M13 339L22 370L50 378H-26L-20 359Z')+
   line(black,3,'M-17 359L16 350L38 365M-24 378H52'))
 });
 let middle=pair(s=>P(s>0?'#c7b595':'#837967','M0 301L53 302L98 469L53 444L44 482L0 579Z')+P('#28282b','M38 310L89 446L58 421L33 456Z')+P(s>0?light:steel,'M47 311L54 311L83 393L54 363Z'))+
 P(black,'M-44 309H42L35 518L0 557L-37 519Z')+P('#c3b395','M-40 302H40L30 515L0 554L-32 515Z')+P('#a79980','M-39 308L-33 514L0 554L-11 437Z')+
 line(brass,3,'M-30 308L-24 508L0 534L23 508L31 309');
 const h=110-85*raise+stride*3,y=332-80*raise;
 const arms=g(pos(-95,265,1,7-stride*16),P(black,'M-24 0L16 -11L23 106L17 151L-6 151L-22 117Z')+P(mid,'M-24 3L15 -9L10 68L-15 79Z')+P(steel,'M-16 4L-4 1L-7 65L-15 74Z')+P(steel,'M-19 88L9 72L16 89L-17 107Z')+P(mid,'M-15 111L12 99L14 133L5 147L-9 138Z')+line(black,3,'M-8 109V138M0 106V142'))+
 g(pos(94,263,1,raise*105),P(black,'M-25 0L27 -21L34 84L-11 83Z')+P(steel,'M-20 8L22 -15L29 68L0 80Z')+P(light,'M20 -12L30 67L10 80L6 7Z')+line(dark,4,'M-15 30L7 17L25 13M-10 49L10 37L24 34'))+
 g(pos(h,y),sword(raise*149)+P(black,'M-18 -23L16 -24L20 9L11 20L-12 16L-22 4Z')+P(steel,'M-15 -18L13 -21L18 6L11 16L-9 14L-18 4Z')+P(light,'M-7 -15L13 -19L16 8L-4 11Z')+line(dark,3,'M-8 -10L16 -13M-6 -2L17 -5M-5 6L18 3'));
 return cape+legs+g(pos(lean,-6*abs(stride),1,d*.9+stride*1.15),middle+armor+arms+g(pos(0,0,1,(turn-1)*4),helm(turn,flash)));
}
function markedHand(t){
 const a=ramp(t,15.95,16.8),p=ramp(t,16.76,17.72),u=ramp(t,19.08,19.68);
 // palm, with each finger curling separately
 let fingers='';
 for(let i=0;i<4;i++){
   let l=[146,170,151,110][i],k=.7+.3*ramp(t,16.1+i*.13,16.96+i*.12)-.24*u;
   fingers+=g(pos(-73+i*47,-74+abs(i-1)*10,.97,(i-1)*8-8+8*u,k),
    P('#14151d','M-23 7L-21 -71L-18 -'+(l-9)+'L-1 -'+l+'L16 -'+(l-6)+'L21 -63L22 9Z')+
    P('#4b4a50','M-22 -1L-20 -75L-16 -'+(l-8)+'L-2 -'+l+'L15 -'+(l-5)+'L-6 -'+(l-13)+'L-14 -63Z')+
    line('#77726e',2,'M-20 -68L-16 -'+(l-9)+'L-2 -'+l+'L15 -'+(l-5))+
    P('#292931','M-13 -3L-6 -62L14 -70L10 -22Z'))
 }
 return g(pos(821+80*u,856-355*a+380*u,1.26,-19+8*a-15*u),fingers+
 P('#0b0c12','M-82 64L-98 -79L-33 -103L78 -89L99 1L155 -42L182 -34L183 -9L147 14L126 79L71 134L72 220L-78 240L-68 108Z')+
 P('#26262e','M-97 -79L-21 -88L78 -89L94 -3L69 58L78 131L-67 129L-83 64Z')+
 P('#414048','M-99 -79L-88 -83L-75 36L-40 95L-60 94L-81 77Z')+
 P('#383740','M94 1L155 -43L182 -34L181 -13L151 10L106 78L70 82L54 44Z')+
 P('#18181f','M79 112L79 168L-81 181L-78 112L-11 132Z')+
 P('#080910','M-86 143L81 150L130 470H-136Z')+
 line('#676166',3,'M-84 146L80 153M-80 165L85 172')+
 g(pos(-5,15),circle('url(#glow)',0,0,142)+line('#df432d',4,'M0 -66L63 42H-63ZM-36 5Q0 -29 36 5Q0 39 -36 5Z')+circle('#ff7850',0,5,10)+line('#ffae78',1,'M0 -66L63 42H-63Z'),(.25+.72*p+.03*sin(12*t))));
}
const ink='#040508',bone='#ddd4c0',iron='#333843',red='#8c2023',smoke='#14151e',paper='#f2e6cb';
const place=(x,y,b,k=1,r=0,o=1,h=k)=>g(pos(x,y,k,r,h),b,o),fill=(c,o=1)=>box(c,0,0,1600,900,o);
/* 게임 설정 '번쩍임 연출'이 꺼져 있으면(calm) 화면 전체가 밝게 번쩍이는 전환을 어둡게 넘긴다 */
let calm=false;const glare=(c,o)=>calm?fill('#040508',o*.9):fill(c,o);
const view=(b,x=800,y=450,k=1,r=0)=>place(800,450,place(-x,-y,b),k,r);
function gradient(id,cols){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+cols.map((c,i)=>'<stop offset="'+(i/(cols.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'}
const more='<defs>'+gradient('blue',['#24599a','#68abe0','#eae9d8'])+gradient('fire',['#191723','#5a2027','#c44424','#f49350'])+gradient('flat',['#5b5550','#24222b','#0a0c11'])+gradient('metal',['#67686a','#d7cab5','#383a48'])+'</defs>';
function shake(t,...beats){return beats.reduce((s,a)=>s+(a>t?0:sin((t-a)*42)*Math.exp(-(t-a)*8)),0)}
function flakes(t,hot=0,n=80){
 let b='';for(let i=0;i<n;i++){let x=((3220+i*291.09+sin(i+t*.68)*18+t*(10+i%7*3))%1660)-30,y=(i*137.83+(hot?-1:1)*t*(8+i%8*4)+9000)%900;
 b+=box(hot&&i%4===1?'#ff8d45':'#fff2d4',x,y,1+(i%4)*.9,1+i%3,.34+.21*sin(i+t*1.3))}
 return b
}
const seal=(x,y,k)=>place(x,y,tree(gold),k);
function sky(t){
 let b=box('url(#blue)',-100,-200,1800,1230);
 const cloud=P('#fffef4','M-220 30L-151 10L-119 4L-121 -1L-61 -2L-11 -30L53 -30L100 1L155 9L126 14L260 33L66 26L39 35L-22 29L-66 34Z')+P('#cfe3ea','M-167 25H12L73 6L120 18L82 22L215 30L68 26L38 35L-21 29L-67 34Z')+P('white','M-258 43L-155 32L-117 36Z M240 50L298 47L326 56Z');
 [[97,328,1.8],[1301,238,1.37],[905,558,.61],[315,622,1.13],[1210,710,1.48],[715,748,.32],[5,90,.95]].forEach(([x,y,k])=>b+=place(x-t*k*13,y,cloud,k,-8,.68,k*.66));
 for(let i=0;i<4;i++)b+=place(300+i*56+t*125,525-i*22-26*sin(i+t),P('#203651','M-22 -6L-7 -5L0 1L13 -8L20 -6L9 -4L1 5L-7 0Z'),.66+i*.13,sin(t*2+i)*15,.78,.5+.38*sin(t*5+i));
 let u=ramp(t,2.7,5.3);
 let ground=box('#91a7a5',-700,0,3200,1400)+P('#788f8e','M-400 102L370 45L663 173L940 42L1915 18V990H-300Z')+P('#b7c2ad','M-40 42L840 263L1332 72L2000 79L1701 473L990 519L926 839L84 673Z')+P('#d2e8e7','M1366 0L1137 149L770 240L1157 328L561 659L598 850L533 800L512 616L1021 336L675 241L1131 136Z');
 for(let i=0;i<190;i++){let x=800+sin(i*5.3)*(i*3.7),y=385+cos(i*5.3)*(i*1.85);ground+=place(x,y,P('#6a7c7a','M0 0L14 -6L28 3L16 11Z')+P('#e5dec1','M0 0L18 -8L28 3L12 4Z'),.7+i%4*.25)}
 for(let i=0;i<5;i++)ground+=place(i*489-290-t*74,75+i*119,cloud,1.5+i*.41,-13,.9);
 b+=place(0,916-851*u,ground);
 return view(b,800,450,1.08+.18*u,5*u);
}
function city(t){
 let b=box('url(#fire)',-1250,-400,4100,1150)+box('#1b161e',-1250,749,4100,460);
 b+=place(815,369,circle('url(#glow)',0,0,490),1.6,0,.83+.14*sin(t*3));
 function branch(x,y,deg,k,n){
 const trunk=P('#24151b','M-62 40L-25 -98L-20 -208L6 -347L27 -216L30 -131L70 38Z')+P('#632124','M-48 13L-18 -73L-11 -216L6 -335L3 -181L16 -141L4 -67L15 15Z')+P('#ed5027','M-13 18L3 -81L-6 -173L9 -223L2 -179L13 -87Z M-11 -146L-59 -204L-8 -160Z');
 return place(x,y,trunk+(n?branch(-6,-176,-42,.68,n-1)+branch(10,-229,34,.77,n-1)+branch(2,-294,-6,.58,n-1):''),k,deg)}
 b+=branch(818,757,2,1.71,3);
 for(let j=0;j<3;j++)for(let i=0;i<24;i++){let x=-560+117*i+j*41,y=514+j*83+sin(i*98+j*110)*46;
 let c=['#412630','#29202a','#15151e'][j];
 b+=place(x,y,box(c,0,0,120,325)+P(c,'M-8 1L48 -64L129 1ZM76 0V-54H86V0Z')+P('#bd5932','M-8 0L48 -65L134 0H127L48 -60Z',.61)+box('#e08c52',22,36,6,12,.5)+box('#e08c52',38,36,6,12,.38)+(i%5===0?P(c,'M32 0V-120L49 -231L66 -120V0Z')+box('#d97840',45,-125,6,57):''))}
 return b+flakes(t,1,105)
}
function windowShot(t){
 let k=1+1.83*(1-ramp(t,5.68,8.12)),a=shake(t,8.12,8.46);
 let b=view(city(t),805,410,1.04+.18*(k-1));
 b+=pairWindow();
 function pairWindow(){return place(800,0,pair(()=>box('#0e0d13',463,-60,1250,1040)+box('#272028',450,-60,24,903)+box('#623332',445,-60,6,841)+box('#211d24',537,-50,53,954)+box('#342429',539,-30,3,952)+box('#18141a',243,-80,16,891)+box('#ae4d34',243,-30,2,890)))+box('#151217',330,350,929,20)+box('#16131a',330,677,929,57)+box('#a94835',331,678,928,6)+box('#0d0e16',0,731,1600,212)+P('#4a2726','M274 735H1326L1420 775H185Z')+box('#17151b',0,0,1600,126)+box('#613034',343,125,907,5)+P('#0c0c11','M-100 0H586L514 250L408 475L499 820H0Z M1700 0H1075L1154 287L1210 456L1107 820H1700Z')+P('#22191e','M522 0L446 385L550 46ZM1131 12L1199 355L1194 104Z')}
 return view(b,800+3*a,428+6*a,k)+fill(ink,ramp(t,8.7,9.25))
}
const glove=(c=light)=>P(black,'M-21 -19L8 -25L25 -9L18 17L3 24L-20 16L-25 -2Z')+P(c,'M-18 -17L8 -21L22 -8L15 14L3 21L-17 14L-21 -1Z')+line('#504b49',2,'M-19 -6L15 1M-19 1L14 8M-15 10L10 15');
function prelate(t,rank=0,bend=0,arm=0,look=0,down=false){
 let c=rank===2?'#888789':bone;
 let clothes=pair(s=>P(black,'M0 97L54 100L106 136L170 562L116 612L113 649H0Z')+P(s>0?c:'#928d85','M0 100L47 103L101 139L159 556L100 610L105 638H0Z')+P(s>0?'#aca18e':'#625f62','M51 182L101 218L158 555L91 527L58 393L85 585L46 563Z')+P(s>0?'#726e6a':'#45454c','M90 238L132 455L95 415L75 294Z')+line(gold,4,'M50 162L71 464L82 587L2 603')+P(s>0?bone:'#aba492','M0 152L34 160L44 583L0 622Z')+line(brass,2,'M31 165L34 578L0 607')+P(black,'M0 90L52 91L95 127L142 223L21 183L0 121Z')+P(s>0?paper:'#b9ae9b','M0 97L51 96L92 130L133 215L23 178L0 121Z')+P(s>0?'#baae98':'#746e69','M0 101L48 94L92 130L107 159L31 135Z')+line(gold,4,'M10 120L35 166L125 207M46 171L60 148L72 183L78 162L91 190')+line(brass,2,'M10 120L35 174L125 213'));
 clothes+=seal(0,348,.55)+place(0,118,circle(brass,0,0,16)+circle('#d3ae66',0,0,12)+P(paper,'M0 -10L6 0L0 10L-7 0Z'));
 const mitre=P(black,'M-55 31L-77 -51L0 -141L77 -51L55 31Z')+P(paper,'M-51 24L-71 -51L0 -134L71 -51L51 24Z')+P('#aaa192','M-51 25L-71 -51L0 -134V8Z')+line(gold,5,'M-47 20L-64 -51L0 -124L64 -51L47 20M-51 15L0 -1L51 15')+seal(0,-56,.82);
 let head=P(black,'M-52 19L0 -12L52 19L38 76L0 106L-37 77Z')+P('#25232b','M0 -3L46 23L34 73L0 99Z')+place(look*19,7+10*bend,pair(()=>P('#ebcf8e','M9 43L28 40L24 45L11 47Z')))+
 (rank?place(0,6,mitre,.79,0,1,.54):P('#a69e8f','M-73 72L-51 -4L0 -66L51 -3L74 72L0 5Z')+P(paper,'M0 -66L51 -3L74 72L0 5L-73 72L-26 -13Z')+P('#eee1c6','M-73 72L0 5L74 72L0 14Z')+P('#6f665c','M-73 72L-20 -7L0 -66L-52 -6Z'))+
 pair(s=>P(s===1?bone:'#948e86','M46 46L75 71L42 88L92 126L19 102L42 76Z')+P('#655e59','M44 67L73 72L41 86Z'));
 let sleeve=place(-82,203,P('#514c4c','M-28 0L15 -7L30 105L-37 139Z')+P('#a59d90','M-17 0L15 -7L29 102L-4 124Z')+place(0,105,P('#766f67','M-30 14L-28 -17L80 -34L84 29Z')+P('#c7bead','M-28 -17L80 -34L82 -10L-6 7Z')+line(brass,4,'M66 -30V24')+place(86,-5,glove(),1),1,-57+43*arm),1,1+13*arm);
 if(rank) clothes+=pair(side=>P(side>0?'#865f32':'#594530','M32 144L59 155L80 466L52 450Z')+line('#e8bb6e',3,'M39 153L60 441L75 452M52 412L76 425')+P(paper,'M50 193L59 204L52 218L44 206Z'));
 return clothes+(down?"":sleeve)+place(0,8*bend,head,1,look*8-3*bend,1,1-.09*bend);
}
function dagger(t){
 return P('#0c0d11','M-22 -37L-19 -300L0 -384L21 -300L24 -37L65 -45L62 -22L16 -9L13 126L-13 126L-17 -9L-63 -22L-68 -45Z')+P('#555860','M-17 -35L-14 -303L0 -375L16 -299L19 -31Z')+P('#c9c5b8','M0 -375L16 -299L19 -31L1 -33Z')+line(white,2,'M0 -375L16 -299L19 -31')+P('#262732','M-2 -350L-5 -115L-11 -60L0 -68Z')+P('#514548','M-62 -37L0 -22L59 -37L55 -26L0 -12L-58 -24Z')+box('#6c3a32',-9,-16,18,133)+line('#24171d',5,'M-9 12L9 4M-9 28L9 20M-9 44L9 36M-9 60L9 52M-9 76L9 68')+circle('#b18a52',0,119,16)+circle('#37181c',0,119,11)+P(red,'M-11 -11L12 -15L14 -2L-22 9L-74 82L-99 82L-101 102L-116 78L-77 52Z')+place(14,-213, P('white','M-49 0L-3 -2L0 -44L3 -2L49 0L3 2L0 49L-3 2Z'),1,14,Math.max(0,sin(t*3))**10);
}
function purse(){
 return P('#16141c','M-12 -53L-34 -90L23 -75L48 -92L23 -44L82 5L70 58L-7 79L-79 43L-73 0Z')+P('#6a4433','M-10 -53L-24 -80L25 -67L37 -78L12 -45L71 9L63 51L-8 72L-71 40L-65 5Z')+P('#382831','M-15 -44L-34 5L-21 50L28 62L-8 71L-71 40L-65 6Z')+P('#a46c46','M7 -43L67 8L55 38L47 4Z')+line(gold,6,'M-17 -52L23 -45M-21 -45L26 -51')+seal(4,13,.39);
}
function door(t,win=false){
 const open=win?1:ramp(t,9.65,11.56),tilt=win?0:ramp(t,18,20.7)-ramp(t,21,22.27),gift=win?0:ramp(t,24,25.6)-ramp(t,28.1,29.25),see=win?0:ramp(t,27.55,28.38),attack=win?0:ramp(t,33.12,33.38);
 let b=place(800,0,architecture)+fill('#230f13',.35)+box('url(#flat)',0,704,1600,360);
 b+=place(800,0,pair(()=>box('#16141b',386,-500,870,1980)+box('#403234',385,-30,24,831)+box('#a46a45',385,4,3,699)+box('#292129',422,0,48,950)+box('#463331',470,0,4,836)+P('#141219','M389 705H1450V1320H763Z')+P('#634239','M384 705L385 742L724 1243H816Z')));
 for(let i=0;i<6;i++)b+=box('#0c0b10',0,716+i*i*14,1600,4);
 let z=win?ramp(t,3,5.4):0;
 if(win)b+=place(616,467+5*sin(3*t),prelate(t,0,1-z,1,-.5),1.23,-26+14*z)+place(471,750,purse(),.67,-81);
 else b+=place(800+8*see,288+2*sin(t*2)-39*attack,prelate(t,0,ramp(t,17.6,18.7)-ramp(t,20.7,21.5)+see-.95*ramp(t,30,31),gift,see-ramp(t,30,31.2)),1.48+.24*attack)+place(925,426,P('#66513e','M-8 -110L10 -116L17 550H-6Z')+line('#bb9260',3,'M6 -111L10 550')+place(-3,-112,P('#49352b','M-11 6L-35 -35L0 -88L34 -35L12 6Z')+line(gold,5,'M-9 2L-28 -35L0 -79L26 -35L10 2Z')+circle(paper,0,-35,9))+place(0,130,glove()),1.39,-4-31*attack);
 if(gift)b+=place(710,928-263*gift,purse(),1+.25*gift,-9, gift);
 if(win){
 for(let i=0;i<11;i++){const a=ramp(t,i*.04,1.6+i*.13);b+=place(500-(20+i*21)*a,780+sin(i*9)*36-abs(sin(t*(6+i*.16)))*124*(1-a),circle(brass,0,0,18)+circle(gold,0,-3,17)+circle('#e6c784',1,-4,11),1,-8,.98,.34+.64*(1-a))}
 }else b+=place(416,0,box('#18141b',0,0,773,1200)+Array.from({length:9},(_,i)=>box('#352329',i*90,0,80,1060)+box('#594039',i*90,0,3,1060)).join('')+box('#120f14',0,135,817,72)+box('#120f14',0,635,817,62)+circle(brass,696,505,32)+circle('#99744a',696,503,26),1.02-1.019*open,0,1-open**14,1);
 if(win){
 b=view(b,720-38*z,617-94*z,1.19+.62*z,5-5*z);
 let palm=ramp(t,9.17,10.9);return b+fill(ink,.7*palm)+place(0,0,markedHand(15.95+palm*1.87),1,0,palm)
 }
 let close=ramp(t,14.1,17.9),shock=ramp(t,31,31.36);
 b=view(b,800+26*see,453+90*tilt+98*gift-68*shock,1+.29*close+.59*shock+.08*attack);
 if(t>=28.72&&t<30.95){
 b=box('url(#flat)',0,0,1600,900)+P('#312327','M0 320L1600 109V840H0Z');
 for(let j=0;j<6;j++)b+=line('#1f191f',7,'M0 '+(355+j*144)+'l1600 -216');
 b+=place(970,496,dagger(t-28.63),2.58,-103)+P('#e4a76e','M1126 0H1324L823 890H446Z',.11);
 }
 return b+fill(ink,.26*shock+.13*tilt+1-ramp(t,9.25,9.85))
}
function opening(t){return t<5.48?sky(t)+glare('#fff7e1',ramp(t,5.13,5.48)):t<9.25?windowShot(t)+glare('#f9e8d4',1-ramp(t,5.48,5.7)):door(t)}
const nordHead=(turn=0,judge=0)=>place(0,0,P('#0c0f16','M-42 11L-11 -5L29 1L46 20L36 70L20 115L-26 103L-39 58Z')+P('#34343b','M-48 54L-45 10L-19 -10L25 -6L50 20L42 52L28 18L-18 34L-30 65Z')+P('#67656a','M-45 14L-19 -10L25 -6L38 6L-17 0Z')+P('#252630','M-29 47L-12 44L-5 83L-20 75Z')+place(14*turn,46,pair(()=>P(judge?'#f77958':'#9f9991','M8 0L28 -3L23 2L10 3Z'))),1,9*turn);
function nord(t,{gesture=0,turn=0,ready=0,slump=0,carry=0,judge=0}={}){
 const wave=17*sin(t*2)+9*sin(4*t);
 let cap=P('#12141c','M0 85L-107 141L-123 268L-199 520L-122 495L-67 555L22 472L126 516L197 443L120 168L77 107Z')+P('#3c3d46','M-37 116L-110 171L-138 348L-174 479L-93 455L-118 506L-49 435L72 408L131 487L166 435L93 155Z')+P('#1c2029','M-71 191L-96 346L-142 461L-91 441L-78 400L-69 480L21 426L106 447L115 360L92 182Z')+P('#080a12','M-73 304L73 292L81 413L67 605L100 631L34 631L3 388L-33 631L-102 631L-74 587Z')+P('#35343b','M-67 397L-27 417L-48 560L-70 584ZM24 413L68 389L58 576L46 571Z');
 let body=P('#171821','M-102 129L-53 95L48 93L108 126L90 210L68 319L99 389L22 371L0 320L-25 405L-95 414L-69 301Z')+P('#363942','M-75 156L78 169L59 311L23 282L-12 341L-68 367L-47 296Z')+P('#222630','M54 181L47 232L-42 337L8 213Z')+line('#13121a',21,'M-66 297L67 277M-63 277L59 187')+line('#706452',4,'M-14 274L11 271L15 295L-11 298Z')+pair(s=>place(85,161,P('#12151c','M-26 -23L21 -23L31 97L-3 119L-31 79Z')+P('#47454b','M-22 -16L16 -20L19 51L-8 83L-12 18Z'),1,s>0?-5-ready*36:gesture*25));
 const head=nordHead(turn,judge);
 const cape=P('#15171d','M-135 186L-95 108L-41 78L35 66L104 105L142 171L75 164L1 225L-75 166Z')+P('#484950','M-129 178L-85 110L-51 97L34 91L97 107L129 165L70 156L-7 210L-74 156Z')+P('#242832','M-115 155L-63 127L-8 194L77 126L26 190L-3 210L-70 157Z')+P(red,'M-61 68L-14 98L60 63L84 107L-19 157L-92 112Z')+P('#521a23','M-80 111L44 83L70 106L-18 147Z')+line('#967575',2,'M-76 119L-20 152L65 112')+P('#7f1921','M-80 107L-157 '+(127+wave)+'L-226 '+(219+wave)+'L-326 '+(249+wave*2)+'L-237 '+(249+wave)+'L-173 '+(205+wave)+'Z')+circle('#15151e',54,123,17)+P('#971824','M54 109L60 129L55 135L48 130Z');
 const swordArm=place(95+57*ready,250-24*ready,P('#12131c','M-20 0L24 -22L41 107L0 124Z')+P('#343744','M-11 2L20 -14L32 84L1 95Z')+line('#837265',4,'M-3 18L24 9M3 52L29 43M4 63L31 53')+place(19,117, (carry?dagger(t):'')+place(0,37,glove(iron),1.27),.79,169-66*ready),1,121*ready-5);
 const left=place(-99-39*gesture,248-18*gesture,P('#13141c','M-23 -2L22 -19L43 116L-14 129Z')+P('#494850','M-19 -1L14 -9L21 75L-9 106Z')+place(10,115,glove(mid),1.18),1,-19-119*gesture);
 return cap+place(0,310,place(0,-310,body+head+cape+left+swordArm),1,-32*slump,1,1-.38*slump)
}
function road(t){
 let b=city(t)+box('url(#flat)',-100,516,2100,880)+box('#171621',0,0,1600,1100,.29);
 for(let i=-9;i<=9;i++)b+=line('#15151c',3,'M800 503L'+(800+i*270)+' 1120');
 for(let i=0;i<6;i++){
 let k=.23*1.60**i;b+=place(800,516,pair(s=>box('#161820',432,-1211,610,1295)+P('#2c2c32','M395 -715L490 -806V112L395 72Z')+box('#3a3438',396,-824,16,890)+box('#474044',415,-722,3,795)+P('#100e15','M360 -511L543 -701H730L493 -497Z')+box('#13141c',448,-415,27,121)+box('#5b3a32',453,-410,5,101)+P('#0b0c10','M389 65H515L600 161H365V81Z')+box('#4a4344',365,81,148,9)),k,0,.45+i*.1)}
 return b+flakes(t,1,44)
}
function cult(t){
 let u=ramp(t,.3,2.4),a=ramp(t,2.36,3.15),j=ramp(t,8.15,9.1),k=.82+.15*a+.41*j;
 let b=road(t)+place(1338-535*u,528+339*k-7*abs(sin(u*PI*3)),place(0,-636,nord(t,{turn:1-u,carry:1,ready:a*.73+j*.27})),k);
 if(t<2.8)b+=place(-225+t*785,1012,passer(t*1.26,1,1),4.89);
 if(t>=3&&t<4.35)b=view(b,733,400,2.3+.22*ramp(t,3,4.35));
 else b=view(b,800+18*a,450-78*j,1.05+.13*ramp(t,4.4,8));
 return b
}
// Open hand, individual fingers and palm. The wrist is at (0,0).
function palm(c,shade){
 let b=P(shade,'M-28 4L-45 -55L-39 -101L33 -111L54 -78L43 -37L22 6Z');
 for(let i=0;i<4;i++)b+=place(-32+21*i,-84-6*sin(i),P(shade,'M-11 6L-10 -58L-3 -77L8 -73L10 -53L11 5Z')+P(c,'M-8 2L-7 -59L-1 -74L6 -70L7 -31L3 -1Z')+line(shade,2,'M-9 -41H6'),1,(i-1.4)*12,1,[.79,1,.95,.68][i]);
 return b+P(c,'M-30 -23L-40 -80L-27 -95L33 -90L48 -68L20 -8Z')+P(shade,'M-24 -55L25 -76L27 -49L10 -54Z')+P(c,'M-26 -12L-48 -39L-80 -70L-73 -82L-56 -78L-13 -43Z')
}
// Rapie's mantle hangs to one side. A low open hand gives way to a clear path.
/* 라피에의 몸 — 5막 장면(friend) · 0장 대화(still)이 모두 이 그림. 대련 그림은 두건을 쓴 cultist 그대로.
   설정(기획서): 노르드교 교단원, 여, 35세, 번제로 가족을 잃음 · 소속을 드러내는 붉은 망토와 두건 · 조잡한 단검 · 등에 붉은 깃발(참고서)
   설정에 없어 정한 것: 낮게 묶은 갈색 머리, 갈색 가죽옷, 그을린 망토 끝. bow 고개, invite 내민 손, wave 자락, step 걸음 */
const nordMark=(x,y,k,c,o)=>place(x,y,P(c,'M0 -82C28 -48 52 -22 52 16C52 50 28 78 0 78C-28 78 -52 50 -52 16C-52 -4 -42 -20 -30 -32C-28 -16 -20 -8 -12 -8C-16 -34 -10 -60 0 -82Z')+P(o,'M0 60L-10 8H-22V0H-5V-20H5V0H22V8H10Z'),k);
function rapie({bow=0,invite=0,wave=0,step=0,lean=0}={}){
 const w=wave;
 /* 등에 멘 깃발 */
 let back=line('#17120f',9,'M40 330L92 -128')+line('#6a5140',4,'M39 326L91 -128')+line('#17120f',8,'M84 -112L176 -101')+line('#6a5140',3,'M84 -113L176 -102')+
  P('#4f151c',`M92 -108L172 -99L${166+w*.5} 60L${148+w*.6} 92L${134+w*.6} 66L${110+w*.5} 98L${78+w*.2} 70Z`)+P('#741d26',`M92 -108L150 -101L${132+w*.4} 66L${110+w*.5} 98L${78+w*.2} 70Z`)+nordMark(124+w*.25,-22,.36,'#c07a58','#5d1820');
 /* 망토 안쪽 */
 back+=P('#1c0b10',`M-58 104L-104 210L-132 420L${-146+w*.3} 566L-96 548L-70 582L-20 556L30 584L72 552L${122+w*.5} 578L${142+w*.6} 540L118 330L92 190L56 104Z`);
 /* 다리 */
 back+=pair(side=>place(33,330,P('#100d10','M-30 -8L31 -8L25 210L23 262L42 288L44 300L-20 300L-22 200Z')+P('#33292a','M-24 0L22 0L19 130L-16 130Z')+P('#4b3428','M-20 138L22 134L21 256L-15 260Z')+P('#6a4a37','M-20 138L-2 136L-1 258L-15 260Z')+line('#1c1412',4,'M-20 168L22 163M-18 200L21 196M-17 232L21 228')+P('#33231c','M-15 262L21 258L38 286L39 296L-16 296Z'),1,side*6*sin(4*PI*step)-3));
 /* 가죽 겉옷 · 허리띠 · 단검 */
 let coat=P('#140f11','M-50 92L-66 170L-55 262L-86 440L-48 424L-20 452L6 420L40 450L82 428L56 262L64 170L48 92Z')+P('#4e382d','M-44 100L44 100L56 172L47 258L-46 258L-58 172Z')+P('#6b4c3a','M-44 100L-4 104L-10 258L-46 258L-58 172Z')+P('#3a2922','M18 104L44 100L56 172L47 258L22 258Z')+
  P('#5a4032','M-48 270L-10 274L-20 438L-46 412L-76 428Z')+P('#46312a','M-6 274L50 270L72 418L40 436L6 408L-14 432Z')+P('#33231d','M26 272L50 270L72 418L46 430Z')+line('#8d6a50',3,'M-2 108L-8 252')+line('#241814',3,'M-26 128L-2 142M-30 160L-4 174M-32 192L-6 206')+
  line('#171013',20,'M-52 264L52 262')+line('#7d5a42',3,'M-52 257L52 255')+P('#b18a52','M-14 252H12V276H-14Z')+P('#2a1c17','M-7 258H5V270H-7Z')+
  place(-24,274,P('#15100f','M-15 -4L14 -6L10 96L-2 116L-13 96Z')+P('#5b3f30','M-10 0L9 -2L6 92L-2 106L-9 92Z')+P('#b18a52','M-24 -10L22 -14L22 -6L-24 -2Z')+box('#33231c',-7,-46,12,34)+line('#8d6a50',3,'M-7 -40L5 -34M-7 -30L5 -24M-7 -20L5 -14')+circle('#8d6a50',-1,-50,8),1,16);
 /* 내민 손 */
 const arm=place(-66,138,P('#17110f','M-27 -22L18 -10L18 124L-31 122Z')+P('#5a4032','M-22 -14L13 -5L12 118L-26 116Z')+P('#73523f','M-22 -14L-8 -8L-14 116L-26 116Z')+place(-7,107,P('#171110','M-24 -12L19 -11L15 95L-19 107Z')+P('#5a4032','M-19 -5L13 -4L10 32L-18 34Z')+P('#a59684','M-19 36L12 32L10 88L-15 94Z')+line('#6d6055',3,'M-19 50L11 44M-18 64L11 58M-17 78L10 73')+place(-3,96,palm('#c09a86','#4a332d'),.33+.12*invite,172+56*invite),1,10+99*invite),1,7+15*invite);
 /* 망토 앞자락: 왼쪽은 걷어 팔이 나오고 오른쪽은 길게 내려옴 */
 const sleeve=P('#2a0d13','M-34 88L-84 118L-114 214L-108 262L-74 236L-46 190Z')+P('#81232b','M-36 92L-82 121L-108 212L-103 246L-72 222L-46 176Z')+P('#982f38','M-82 121L-108 212L-103 246L-88 180Z')+P('#64191f','M-58 128L-72 222L-46 176Z');
 let drape=P('#2a0d13',`M30 88L82 114L112 190L${132+w*.3} 400L${140+w*.6} 520L${116+w*.5} 498L${98+w*.5} 540L${78+w*.3} 500L${60+w*.2} 520L58 300L44 170Z`)+P('#6f1d25',`M34 92L80 118L107 192L${126+w*.3} 400L${131+w*.6} 500L${114+w*.5} 482L${97+w*.5} 522L${79+w*.3} 484L${65+w*.2} 500L63 300L50 172Z`)+P('#8a2932',`M80 118L107 192L${126+w*.3} 400L${131+w*.6} 500L${114+w*.5} 482L98 270Z`)+P('#571620',`M50 160L70 240L${84+w*.2} 420L${79+w*.3} 484L${65+w*.2} 500L63 300Z`)+
  P('#17090c',`M${131+w*.6} 500L${114+w*.5} 482L${97+w*.5} 522L${79+w*.3} 484L${65+w*.2} 500L64 480L${80+w*.3} 466L${97+w*.5} 500L${113+w*.5} 462L${130+w*.6} 482Z`,.7);
 /* 젖힌 두건이 목 둘레에 접힘 */
 const hood=P('#2a0d13','M-52 66L-80 96L-70 128L-24 152L4 172L36 150L78 124L84 94L54 62Z')+P('#81232b','M-48 72L-73 98L-64 122L-20 145L4 163L-2 128L-34 104Z')+P('#9e333c','M-48 72L-73 98L-64 122L-52 98Z')+P('#6f1d25','M50 68L77 97L71 119L33 143L4 163L4 128L36 104Z')+P('#571620','M-34 104L-2 128L4 163L6 128L36 104L2 118Z')+nordMark(4,160,.17,'#d3a066','#5d1820');
 /* 고개: 얼굴은 다른 인물처럼 그늘로만 (이목구비 없음 — 사용자 요청). 옆으로 넘긴 앞머리, 낮게 묶어 어깨 앞으로 내린 머리 */
 const tail=P('#171013','M30 60L52 74L66 120L60 178L70 226L48 262L34 214L38 160L24 104Z')+P('#5b4540','M34 66L50 80L60 122L53 178L62 222L49 246L41 210L45 158L32 104Z')+P('#7d6053','M34 66L46 98L50 134L45 158L32 104Z')+line('#81232b',9,'M30 112L64 106');
 const head=place(0,100,place(0,-100,P('#171013','M-46 28L-34 -10L-4 -30L30 -22L50 6L50 50L36 82L4 92L-30 82L-46 56Z')+P('#382a29','M-40 30L-30 -4L24 -14L46 14L44 56L34 76L-34 74Z')+
  P('#1d1417','M-15 74L20 72L24 104L4 116L-20 104Z')+P('#120d10','M-32 24L-6 4L32 20L31 56L20 78L3 91L-16 80L-30 58Z')+P('#2c2023','M-32 30L-24 22L-25 54L-13 80L-16 80L-30 58Z')+
  P('#5b4540','M-48 62L-46 20L-30 -14L-2 -28L28 -20L48 6L48 58L38 78L36 34L20 10L-4 2L-30 22L-36 56L-42 78Z')+P('#7d6053','M-46 20L-30 -14L-2 -28L10 -25L-14 -8L-32 18L-38 48L-48 62Z')+P('#6b5148','M-4 2L10 -25L28 -20L34 0L40 34L24 26L31 58L12 28Z')+P('#443330','M28 -20L48 6L48 58L38 78L40 34L34 0Z')),1,bow);
 const body=coat+drape+arm+sleeve+hood+place(0,100,place(0,-100,tail),1,bow*.3)+head;
 return back+place(0,320,place(0,-320,body),1,lean)
}
function friend(t,key){
 const ask=key==='rapie',blade=key==='blade',exit=ask?0:ramp(t,blade?9.6:17,blade?12.6:20.7);
 const pull=ask?0:ramp(t,.24,blade?.88:2.46),invite=ask?ramp(t,8.82,11.2):1-pull;
 const recoil=blade?ramp(t,.31,1.39)-ramp(t,3.1,6.2):0;
 const bow=ask?4*sin(t*1.17):pull*10-6*exit+3*sin(t*1.29);
 const lean=ask?1.7*sin(t*.98):recoil*-7+exit*6,step=ask?ramp(t,.24,2.52):exit;
 const s=.68+.34*(ask?step:1)-.07*recoil-.16*exit,wave=sin(t*2.26)*10+51*exit;
 let x=817-520*exit+6*sin(step*4*PI),y=503+331*s-8*abs(sin(step*PI*2));
 let b=road(t)+place(x,y,place(0,-631,rapie({bow,invite,wave,step,lean})),s);
 let close=ask?ramp(t,4,6)-ramp(t,8.9,11.6):ramp(t,1.7,3)-ramp(t,7,8.9);
 b=view(b,800-36*invite,450-140*close,1+.89*close);
 if(blade){let r=ramp(t,.15,1.2)-ramp(t,8.8,10.6);b+=place(1118,1360-576*r,dagger(t)+place(0,61,glove(iron),1.87),1.43,-24-35*(1-r))}
 return b
}
function worker(t,look=0,lower=0){
 let b=P('#1b191f','M-36 75Q-102 91 -109 153L-130 307L-92 329L-88 436H86L106 276L134 299Q123 120 78 100L28 76Z')+P('#453a3c','M-42 70Q-93 83 -112 204L-70 217L-42 150L15 270L85 178L123 225Q114 101 34 81Z');
 b+=P('#211e24','M-57 118L-47 164L-72 405L93 422L56 162L49 110Z')+line('#856655',7,'M-48 92L-42 165M54 100L46 161M-51 148L52 150')+P('#383137','M-41 156L30 164L57 347L-47 330Z')+line('#191a21',14,'M-86 274L84 290');
 b+=place(0,81,place(0,-81,P('#131419','M-38 -7L21 -13L43 13L33 64L7 86L-23 74L-39 43Z')+P('#4c4241','M-38 -7L21 -13L31 -1L-23 7L-43 25Z')+P('#2c2428','M-35 12L-16 16L-13 56L-32 46Z')+place(-14*look,37,pair(()=>P('#e79d7a','M6 0L24 -1L17 4L8 3Z')))+P('#6d1b25','M-45 46L-7 54L38 43L34 81L-4 110L-35 81Z')+P('#42161e','M-40 54L24 82L-6 99Z')),1,look*-13+lower*18);
 return g(pos(0,0),b)
}
function pontiff(t,hush){
 const crown=P('#493619','M-69 -86L-41 -58L-33 -104L-17 -79L0 -142L17 -79L33 -104L41 -58L69 -86L54 -15L-54 -15Z')+P('#d3a95b','M-66 -81L-39 -50L-32 -96L-15 -67L0 -137L15 -67L32 -96L39 -50L66 -81L50 -22L-50 -22Z')+P('#fff0c6','M0 -137L0 -65L-20 -31L-11 -86Z M-66 -81L-41 -45L-44 -28Z M32 -96L38 -45L23 -66Z')+line('#ffeabc',5,'M-54 -24L0 -34L54 -24')+P('#624426','M0 -76L11 -54L0 -39L-11 -54Z');
 const cape=pair(s=>P(s>0?'#f2e5c8':'#bcae92','M0 95L63 64L113 94Q159 155 184 322L58 296L0 168Z')+line('#bc9449',6,'M2 137L64 86L107 111L156 279')+line('#efca7b',3,'M4 148L65 96L101 119L147 272'));
 return elder(t,1,0,0)+cape+crown+place(0,146,circle('#614929',0,0,22)+circle('#d6ac58',0,0,18)+P('#fff4d4','M0 -16L8 0L0 16L-8 0Z'))+place(84,200,P('#574c47','M-27 21L-17 -104H16L36 18Z')+P(paper,'M-19 11L-12 -90H7L26 12Z')+line(gold,5,'M-16 -78H18')+place(0,-86,palm(paper,'#877c68'),.47,-10),1,133-137*hush);
}
function other(t){
 let b=place(800,0,architecture)+place(779,192,knight(t,ramp(t,3.7,5.3),0,0,0),.89);
 for(let i=0;i<4;i++)b+=place(1480-i*537-t*210,884,passer(t,-1,i),3.51);
 return view(b,800,450-69*ramp(t,1.8,9.8),1+.55*ramp(t,1.8,9.8))
}
function flash(t){
 const peer=ramp(t,1.1,3.86),rise=ramp(t,18,19.23),chop=ramp(t,5,5.59)-ramp(t,6.13,6.35),slide=ramp(t,8.96,10.31),take=ramp(t,15.9,17.8);
 const shadow=box('#180e15',0,0,1600,900);
 let b=place(800,0,architecture)+fill('#191123',.41)+place(762,528,worker(t,.55,1),1.32,-48);
 b=view(b,811-6*peer,555+26*peer,1.21+1.21*peer,4*peer);
 if(t>=4.23){
 b=box('url(#flat)',-100,0,1890,900)+shadow.replace('<rect','<rect opacity=".46"').replace('opacity="1"','');
 for(let i=0;i<7;i++)b+=place(i*296-71,0,box('#17101a',-25,0,44,900)+line('#17101a',6,'M30 0V207L15 237V251L31 257L41 241')+box('#593431',-27,0,4,930));
 b+=P('#ef9661','M313 0H721L1392 829H121Z',.077)+box('#1b1116',0,621,1600,299);
 for(let i=0;i<13;i++){let r=86+i%3*28, x=405+cos(i*1.81)*(146+i*10),y=466+sin(i*1.56)*151;
 b+=place(x,y,circle('#291018',0,0,r+10)+circle(i%2?'#542126':'#44151b',0,0,r)+P('#902e2e','M-71 -38L-30 -77L22 -78L-31 -57Z'),1+.032*sin(3*t+i),17*i,.96,1+.07*cos(t*1.35+i))}
 let j=shake(t,6.35);
 b+=place(1031-54*rise,219-24*rise+12*j,worker(t,1-rise,.62*(1-rise)),1.19);
 let hatchet=P('#191721','M-27 -25H149V-221L65 -290H-27Z')+P('#757479','M-20 -31H142V-217L62 -283H-20Z')+P('#d0c5b7','M120 -31H142V-217L62 -283L119 -216Z')+box('#30232a',-16,-120,32,257)+line('#ae8964',3,'M-15 29H16M-15 41H16M-15 55H16');
 b+=place(915,478,P('#18151c','M-16 38L-162 67L-161 12L9 -23Z')+P('#48454a','M-30 27L-148 48L-153 18L-2 -15Z')+place(-148,36,hatchet+place(0,9,glove(iron),1.5),.92,-58),1,66*chop-10+2*j);
 b+=P('#413038','M0 574L1600 538V649L0 707Z')+P('#120f16','M0 659L1600 609V960H0Z')+line('#836557',6,'M0 659L1600 609');
 // The counter masks the object. Only the two arms exchange places.
 const give=ramp(t,7.42,9.84)-ramp(t,11.45,12.86);
 b+=place(1125,401,P('#3e383d','M-30 -50L16 -38L41 114L-12 117Z')+P('#665858','M-10 33L33 21L38 62L-13 67Z')+place(15,100,P('#413b3b','M-23 -19L19 -20L27 115L-17 105Z')+line('#948070',5,'M-20 54L22 62M-18 65L18 75')+place(4,116,glove(mid),1.34),1,26-64*give),1,-16*give);
 if(t>=9.6)b+=place(1855-589*ramp(t,9.6,10.9)+672*take,608-114*take,P('#11131c','M-11 -33L454 -229V-37L46 44Z')+P('#383946','M-11 -33L445 -231L74 -22Z')+place(-6,-4,glove(iron),1.84,-20));
 b+=P('#100e15','M0 633L1600 556V971H0Z')+line('#775548',5,'M0 633L1600 556');
 if(t<7.32)b=view(b,810,459+22*j,1.07);
 else if(t<15.65)b=view(b,879+169*slide,507,1.56);
 else b=view(b,1030,509-187*rise,1.17+1.18*rise);
 b+=fill('#4f2113',.13)+flakes(t,0,40);
 }
 return b+glare('#ecdfcb',Math.max(0,1-Math.abs(t-4.23)*6))+fill(ink,.65*Math.max(0,1-Math.abs(t-6.35)*8))
}
function elder(t,ruler=0,lean=0,hand=0){
 let body=pair(s=>P(ruler?(s===1?bone:'#9e978d'):(s===1?'#4c4b51':'#32333e'),'M0 65L41 62L95 112L141 358L0 394Z')+P(ruler?'#6e6866':'#232631','M90 118L121 337L71 322L55 179Z')+line(ruler?gold:'#78777a',4,'M0 144L89 100M0 157L94 113'));
 let head=P('#10131b','M-58 -10L-22 -54L29 -47L56 -21L45 27L15 75L-20 67L-49 38Z')+P(ruler?'#e1ded3':'#68666b','M-58 -10L-31 -52L23 -61L55 -31L62 -2L20 -31L-9 -14L-36 -22L-44 24Z')+P('#232631','M-40 -9L-4 -10L0 62L-20 58Z');
 return place(0,269,place(0,-269,body+place(0,4*sin(t*1.4),head,1,lean*7)+place(88,192,P('#1b1d27','M-20 20L-22 -109L22 -124L26 6Z')+P(ruler?bone:'#66636a','M-14 3L-16 -99L16 -105L11 2Z')+place(0,-118,glove(ruler?paper:mid),1.1),1,142-170*hand)),1,12*lean)
}
function table(t,order=false){
 let stand=order?ramp(t,6.4,7.67)-.52*ramp(t,17.9,19.5):ramp(t,9.47,10.16)-.6*ramp(t,26.28,26.97);
 let hush=order?ramp(t,10.6,11.72)-ramp(t,13.56,15.21):ramp(t,25.68,26.3),hit=order?0:ramp(t,16,16.43)-ramp(t,17.06,18);
 let b=place(800,-35,architecture)+fill('#090a12',.69)+place(800,0,P('#10111a','M-159 0H159V453L0 565L-159 453Z')+line(gold,3,'M-147 0V448L0 556L147 448V0')+seal(0,128,1.17))+P('#fff4c2','M766 15H978L872 675H314Z',.087);
 b+=place(800,309,pontiff(t,hush),1.06);
 let talk=order?ramp(t,4.6,5.3)-ramp(t,6.4,7.56):ramp(t,1.83,2.54)-ramp(t,5.5,6.5);
 b+=place(257,425,elder(t,0,.38+.36*talk,talk),1.24)+place(1305,412,elder(t,0,-.35,.68*(ramp(t,5.5,6.07)-ramp(t,9.8,10.3))),1.29)+place(1059,383,elder(t,0,-.14,.67*(ramp(t,13.7,14.29)-ramp(t,16,16.42))),1.05);
 b+=place(526,431-144*stand+9*hit,prelate(t,1,1-stand,.32+.59*hit,.52-.44*stand),1.02,3+4*hit);
 b+=P('#11121a','M-50 715L152 588L641 552H951L1457 588L1690 718V959H-50Z')+P('#39373a','M-50 715L157 587L641 552H951L1446 588L1680 715L1155 844H420Z')+P('#22232d','M-11 715L157 594L641 557H951L1446 594L1673 715L1155 835H420Z')+line('#988165',3,'M68 706L177 605L647 567H947L1436 606L1553 704L1127 800H471Z')+P('#f2deb7','M700 552L838 552L746 838H370Z',.08);
 if(hit)b+=place(545,551+49*hit,glove(),1.67,-17,hit);
 let z=order?t>=6.99&&t<10.7||t>17.95:t>=9.65&&t<13.76||t>=16.02&&t<20.86;
 if(z)b=view(b,526,338+30*(1-stand)+11*shake(t,16.4),1.89+.39*stand);
 else if(order?t>=10.74:t>26.19)b=view(b,800,339,1.84+.09*hush);
 else b=view(b,800-133*talk,451,1+.14*talk+.1*ramp(t,0,25));
 if(!order&&t>=26.19)b+=fill(ink,.21);
 return b
}
function hammer(){
 let b=box('#302834',-16,-342,32,480)+box('#ab8853',-10,-343,21,480)+box('#f7d892',5,-340,4,468)+P(brass,'M-24 -324V-351L0 -373L24 -351V-324Z')+P(gold,'M0 -372L22 -350V-328H0Z')+
 P('#181821','M-131 24L-99 0H100L132 24V139L106 166H-107L-131 139Z')+box('#846842',-124,26,248,111)+box('#b6995b',-90,11,180,146)+P('#574336','M-91 15L-49 52L-50 127L-91 155ZM90 11V155L49 129V50Z')+line(paper,5,'M-119 128V28H-100L-80 13H83L105 28H123V132')+seal(0,87,.82);
 for(let s of [-1,1])for(let i=-5;i<=5;i++)b+=place(22*i,78+s*12*i,line(black,10,'M-14 -7H14L19 0L14 7H-14L-19 0Z')+line(steel,3,'M-14 -7H14L19 0L14 7H-14L-19 0Z'),1,s*29);
 return b+box('#34313a',-28,58,56,54)+box(gold,-23,64,46,43)+circle(black,0,80,8)+box(black,-4,79,8,18);
}
function sanctum(t){
 let b=place(800,0,architecture)+fill('#090a12',.64);
 b+=place(800,0,pair(()=>P('#12131c','M0 32L176 132L231 209V767H0Z')+line('#736247',6,'M0 57L166 155L213 223V751H6V66')+line('#403939',3,'M18 104L152 191L188 255V639L147 710H18Z')+box('#242630',243,0,66,810)+box('#484444',243,0,4,810)+box('#c4a064',-2,65,5,675)))+seal(800,349,1.47)+P('#f2c573','M793 735L808 735L901 936H709Z',.35);
 for(let j=0;j<5;j++)b+=box('#13151f',530-j*40,743+j*23,540+j*80,23)+box('#59504a',530-j*40,743+j*23,540+j*80,3);
 return b+place(800,826-6*abs(sin(4*t)),passer(t,1,3),1.75);
}
function sortie(t){
 if(t<2.75)return view(sanctum(t),800,485,1+.057*t);
 if(t<20.26){let b=table(t,true);
 if(t>8.55&&t<11.05||t>15.4&&t<18.23){
 let a=ramp(t,8.55,10.8),k=ramp(t,15.4,18.24);
 b=place(800,0,architecture)+fill('#05050b',.8)+place(800,245+43*k,hammer(),2.19+.44*a,-13+5*a)+glare('#dca659',.18*Math.max(0,1-abs(t-16.2)*3))}
 return b}
 const u=ramp(t,20.26,21.49)+ramp(t,21.56,22.49)+ramp(t,22.59,23.39),s=sin(u*PI);
 let b=place(800,0,architecture)+place(800+13*s,434+340*(.65+u*.087),place(0,-635,prelate(t,1,.25,0,.1*s)+place(164,458,hammer(),.89,2*s)+place(159,302,glove(),1.1)),.65+u*.087);
 return view(b,800,418+6*shake(t,21.49,22.49,23.39),1.07)
}
function terrace(t){
 let b=city(t)+box('url(#flat)',-260,480,2200,620)+box('#1a1923',-190,422,2100,57)+box('#77504a',-190,422,2100,4);
 for(let i=-3;i<15;i++)b+=box('#1e1f28',i*151,448,26,140)+box('#4b3a3e',i*151,450,4,136)+line('#0a0b13',3,'M800 495L'+(i*344-1300)+' 1077');
 return b+box('#141720',-53,569,1920,34)+box('#4c3b3c',-53,570,1920,4)+flakes(t,1,73)
}
function phase(t){
 let a=ramp(t,.52,1.97),hit=ramp(t,2.2,2.57),j=shake(t,2.57,4.4,5.18,6.99),u=ramp(t,3.07,4.4),v=ramp(t,4.02,5.18);
 let b=terrace(t)+place(800,236,prelate(t,1,1-a,.44)+place(162,423-182*a+182*hit,hammer(),.94,42*(a-hit))+place(159,271-182*a+182*hit,glove()),.86);
 b+=P('#f7dc9c','M916 717L-170 829L-220 904L936 717L1663 934V876Z',.48*(hit-u));
 for(let s of [-1,1]){
 let e=s>0?u:v,k=.89+.11*e;
 b+=place(800+s*(1190-789*e),773+18*e,place(0,-676,knight(t,e,PI*2*e,ramp(t,5.56,6.99),.86*(ramp(t,5.23,5.46)-ramp(t,5.47,5.92)))),s*k,0,1,k)}
 b=view(b,949-149*u,661-215*u+16*j,2.64-1.64*u);
 return b+glare('#fae2bd',.54*Math.max(0,1-abs(t-2.57)*5));
}
function fallen(t,step,a){
 const breath=5*sin(5*t)*(1-step),x=674+94*step+53*a,y=388+breath-106*step-50*a;
 const angle=25-15*step-12*a;
 const segment=(x,y,X,Y,w,h)=>{
  let D=Math.hypot(X-x,Y-y),rot=Math.atan2(Y-y,X-x)*180/PI-90;
  return place(x,y,P('#3d3840',`M${-w} -17L0 -36L${w} -12L${h} ${D}L0 ${D+12}L${-h} ${D}Z`)+P('#948b7f',`M${4-w} -13L1 -32L${w-4} -9L${h-4} ${D-4}L0 ${D+8}L${4-h} ${D-4}Z`)+P(bone,`M${w-5} -8L${h-4} ${D-14}L${-h*.4} ${D-47}L-8 29Z`)+line(brass,7,`M${4-h} ${D-25}L0 ${D-13}L${h-4} ${D-25}`),1,rot)
 };
 let b=place(810,706,'<ellipse rx="365" ry="52" fill="#13131b" opacity=".7"/>');
 b+=P('#403b40','M557 693L643 581L846 551L1034 656L1178 700L922 740L660 723Z')+P('#aca293','M598 678L661 592L806 574L906 586L995 650L1153 702L960 692L850 727L794 662Z');
 b+='<defs><clipPath id="kneel"><rect width="1600" height="689"/></clipPath></defs><g clip-path="url(#kneel)">'+place(x,y,prelate(t,1,1-step,.2,-.2,true),1.08+.21*a,angle,1,.86+.32*step)+'</g>';
 b+=P('#696261','M553 699L664 577L749 594L802 706L736 742L620 734Z')+P('#b8aea0','M565 697L668 585L735 600L788 696L691 676L632 725Z')+P(bone,'M584 695L671 592L736 603L693 609Z')+line(brass,5,'M564 696L640 713L698 643L776 680');
 b+=P('#867d71','M758 700L880 557L950 569L1070 713L921 741Z')+P(bone,'M780 693L881 562L945 575L1029 689L914 657Z')+P('#a39885','M879 565L908 583L914 654L802 695Z')+line(gold,4,'M804 700L940 707L1036 691');
 b+=segment(x-126,y+102,485,719,44,36)+place(482,722,palm('#bdb2a2','#6e655f'),.60,115,1,.38);
 const sx=x+62+46*step,sy=y+159+32*step,elx=1000+65*step-77*a,ely=591-37*step+54*a;
 const wx=1016-62*step-132*a,wy=702-203*step+250*a;
 b+=segment(sx,sy,elx,ely,43,39)+segment(elx,ely,wx,wy,42,33+85*a);
 let s=.58+.36*step+3.6*a;
 return b+place(wx,wy,palm(paper,'#817765'),s,104-90*step-19*a,1,s*(.46+.54*step))
}
function fall(t){
 let step=ramp(t,2.18,3.51),a=ramp(t,3.55,3.99),j=shake(t,2.19,3.94);
 if(t<4.12){
 let b=terrace(t)+place(1400,648,knight(t,0,0,0,0),.64,87)+place(134,569,knight(t,1,0,0,0),.54,-82)+place(255,725,hammer(),.57,87);
 b+=fallen(t,step,a);
 return view(b,800,463-23*step+24*j,1.03+step*.22,2-2*step-8*a)+fill(ink,.85*ramp(t,3.94,4.10))
 }
 let v=t-4.12,k=1.36/(1+v*.79+v*v*.07),float=ramp(t,4.16,5.67),ang=-22+float*29-v*1.65;
 let b=box('url(#fire)',-1450,-400,4500,1660)+fill('#1b0e1b',.48);
 let wall=place(15,-111,place(-800,-721,fallen(t,1-ramp(v,0,1.65),.45*(1-ramp(v,0,.66)))),.52,-4)+P('#181923','M-450 -52H449L4700 13400H-4700Z')+P('#3b3339','M-421 -14H391L3600 12400H-3680Z');
 for(let i=-4;i<=4;i++)wall+=P(i%2?'#171721':'#28252f','M'+(i*98-28)+' 0h56L'+(i*1274+367)+' 12900h-734Z')+line('#514048',6,'M'+(i*98-29)+' 0L'+(i*1274-365)+' 12900');
 wall+=box('#11121b',-480,-111,960,113)+box('#6b4841',-473,-111,946,12)+box('#272630',-495,-52,990,31);
 b+=place(800,341-96*float+48*v,wall,k,ang);
 for(let i=0;i<68;i++){let x=i*173.17%1730-50; b+=place(x,((i*78.1+13800-v*(220+i%7*90))%1160)-116,P('#13131d','M-9 -5L3 -8L9 3L0 11Z'),.4+(i%4)*.63,67*v+i)}
 let hand=ramp(t,4.18,4.93)-ramp(t,6.07,7.85);
 b+=place(-382,539*(1-hand)+203,markedHand(16.43+hand*.56),1,-21,hand);
 return b+fill(ink,.68*(1-ramp(t,4.12,4.7))+.53*ramp(t,7.6,11.31))
}
/* ================= 0장 장면 — 게임의 도형 그림(기사 · 단원 · 라피에 · 칼)을 그대로 쓰고 무대만 새로 그림 ================= */
const el=(c,x,y,rx,ry,o=1)=>'<ellipse fill="'+c+'" cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" opacity="'+f(o)+'"/>';
const defs0='<defs><radialGradient id="lamp"><stop stop-color="#ffc27a" stop-opacity=".62"/><stop offset=".45" stop-color="#e08a4a" stop-opacity=".2"/><stop offset="1" stop-color="#a04a28" stop-opacity="0"/></radialGradient>'+gradient('dirt',['#3a3029','#211b1c','#0c0a0e'])+gradient('sheet',['#6f6a6c','#45424a','#23222b'])+gradient('dusk',['#e0763a','#7a2e24','#2a1c26'])+'</defs>';
const lantern=(x,y,t,k=1)=>place(x,y-200,line('#0b0a0e',5,'M0 -400V170')+circle('url(#lamp)',0,215,330,.9+.08*sin(t*7))+P('#17130f','M-24 170H24L31 186H-31ZM-28 246H28L22 262H-22Z')+P('#f4b566','M-22 186H22L25 246H-25Z')+P('#fff0c8','M-9 238Q-12 216 0 200Q12 216 9 238Z')+line('#17130f',4,'M-22 186L-25 246M22 186L25 246M0 186V200'),k,2.2*sin(t*.9));
/* 천막 안 */
function tent(t,{lx=800,flap=0}={}){
 let b=box('#15121a',-500,-300,2600,1500);
 for(let i=-9;i<9;i++){const c=i%2?'#322a30':'#28222a',A=800+i*30,B=A+30,C=800+i*205,D=C+205;
  b+=P(c,`M${A} -190L${B} -190L${D} 640L${C} 640Z`)+P('#0d0b11',`M${B-6} -190L${B} -190L${D} 640L${D-34} 640Z`,.5)}
 b+=pair(()=>'')+place(800,0,pair(()=>P('#0f0d13','M405 -100H437L455 660H400Z')+P('#4a3c37','M405 -100H412L410 660H400Z')))+
  line('#0f0d12',6,'M-200 262Q420 318 800 262Q1180 318 1800 262');
 for(const [x,w,h] of [[150,120,210],[565,84,150],[985,96,170],[1360,130,220]]){const s=5*sin(t*1.1+x);b+=P('#4c1920',`M${x} 288L${x+w} 292L${x+w+s} ${290+h}L${x+w/2+s} ${262+h}L${x+s} ${290+h}Z`)+P('#721f28',`M${x} 288L${x+w*.6} 290L${x+w*.5+s} ${262+h}L${x+s} ${290+h}Z`)}
 if(flap)b+=P('#c4683c','M690 640L800 120L910 640Z',flap)+P('#f0a868','M738 640L800 250L862 640Z',flap*.6)+P('#3b3036','M690 640L800 120L744 640ZM910 640L800 120L856 640Z');
 b+=box('url(#dirt)',-500,632,2600,700);
 for(let i=0;i<46;i++)b+=P(i%3?'#17131a':'#4a3d36',`M${(i*397)%1700-50} ${655+(i*61)%230}l${16+i%5*9} -4l${9+i%4*6} 7l-${20+i%3*7} 5Z`,.5);
 return b+lantern(lx,150,t)}
const steam=(t,x,y,k=1,o=.34)=>[0,1,2].map(i=>{const p=(t*.32+i/3)%1;return place(x+(i-1)*24*k,y-150*p*k,line('#e6dccb',9,'M0 40Q-16 20 0 0Q16 -20 0 -40'),k*(.6+p*.7),0,o*sin(p*PI))}).join('');
const bowl=(x,y,k=1,full=1)=>place(x,y,el('#08070b',6,30,74,15,.6)+P('#241c1b','M-70 -6Q-60 36 -28 40H28Q60 36 70 -6Z')+P('#6a4b38','M-70 -6Q-58 34 -26 38H4Q-34 26 -46 -4Z')+el('#8c6649',0,-6,70,17)+el('#1c1414',0,-5,61,13)+(full?el('#a5713f',0,-3,57,11)+P('#d29a5c','M-30 -5L-8 -13L10 -5L-6 2ZM14 -4L30 -10L41 -2L26 3Z'):el('#4b3626',0,1,36,6)),k);
function cauldron(x,y,k,lv,t){return place(x,y,(lv>.5?steam(t,0,-70,1.7,.4):'')+P('#0b0a0f','M-190 -30Q-206 170 -112 196H112Q206 170 190 -30Z')+P('#393740','M-178 -26Q-190 158 -108 184H-40Q-128 140 -122 -26Z')+el('#5c5a61',0,-32,196,44)+el('#0d0b10',0,-30,178,35)+(lv>.5?P('#80552f','M-160 -28Q-90 -78 -10 -76Q92 -80 160 -26Q80 4 0 4Q-90 4 -160 -28Z')+P('#c08a4e','M-96 -40L-50 -66L-18 -48L-52 -30ZM8 -56L50 -70L86 -46L44 -32ZM-24 -26L18 -38L40 -20L4 -10Z'):el('#33231a',0,-16,104,13)+el('#6d4a2d',-18,-17,40,5)),k)}
/* 대화 화면 인물 — 1장 장면의 도형 인물(rapie · nord · worker)을 그대로 세움. 발이 (x,y), 키는 600 안팎
   주인공과 단원은 같은 단복(붉은 망토)에 자세와 방향만 다름. 성직자는 전투에 나오는 그림 */
const tint=(b,fn)=>b.replace(/#([0-9a-f]{6})\b/g,(c,h)=>'#'+fn([0,2,4].map(i=>parseInt(h.substr(i,2),16)),c).map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''));
const flip=b=>g('scale(-1 1)',b);
const CAST={
 '라피에':()=>rapie({invite:.12}),
 '주인공':()=>nord(.9,{turn:.5}),
 '배식':()=>place(0,-20,worker(0),1.35),
 '노제스':()=>flip(nord(2.2,{gesture:.6,turn:.6})),
 '단원1':()=>nord(.3,{gesture:.35,turn:.8}),
 '단원2':()=>nord(1.4,{gesture:.7}),
 '단원3':()=>flip(nord(2.8,{gesture:.15,turn:.8}))};
function man(x,y,k,name,lit=1){
 if(name==='성직자')return el('#050409',x,y,150*k,17*k,.5)+'<image href="img/foe/priest.webp" x="'+f(x-250*k)+'" y="'+f(y-740*k)+'" width="'+f(500*k)+'" height="'+f(750*k)+'"/>';
 const b=(CAST[name]||CAST['단원1'])();
 return el('#050409',x,y,130*k,17*k,.5)+place(x,y,place(0,-625,tint(b,v=>v.map(c=>lit?c*1.22+10:c*.62))),k)}
/* 붉은 천을 찢는 손: 단복 소매 + 장갑 */
const fist=()=>tint(P('#12131c','M-30 26L28 22L52 420H-56Z')+P('#343744','M-22 30L18 27L32 420H-36Z')+P('#494850','M-22 30L-4 29L-8 420H-36Z')+line('#837265',5,'M-30 62L30 56M-33 84L33 78')+place(0,0,glove(mid),1.55),v=>v.map(c=>c*1.22+10));
function bell(t){const a=22*sin(t*3.1)*Math.exp(-t*.12);
 return box('#141119',-200,-200,2000,1300)+circle('url(#lamp)',800,540,620,.6)+P('#241f26','M-50 150H1650V206H-50Z')+box('#4a3c37',-50,150,1700,6)+place(800,196,line('#0d0b10',14,'M0 -20V70')+P('#0c0a0d','M-46 60Q-126 110 -140 330L-190 402H190L140 330Q126 110 46 60Z')+P('#7b5c34','M-40 68Q-114 116 -128 332L-174 394H60Q10 200 -10 68Z')+P('#c79a55','M-38 74Q-98 130 -108 330L-140 386H-60Q-60 170 -20 72Z')+P('#4b371f','M-150 366H150L172 394H-172Z')+line('#e9c98c',3,'M-128 332H120')+circle('#1a1412',22*sin(t*3.1-.7),418,30),1.05,a)}

/* ---- 불타는 세계수: 곧고 굵은 줄기를 노른교 바벨탑이 감싸고, 불은 까마득한 위에서 내려오는 중. 끝은 보이지 않음 ---- */
const defs1='<defs>'+gradient('fall',['#f08a45','#b8431f','#5e2422','#2b1a22','#1a151d'])+'<linearGradient id="bark"><stop stop-color="#120d10"/><stop offset=".3" stop-color="#3a2a25"/><stop offset=".55" stop-color="#4a362c"/><stop offset="1" stop-color="#110c10"/></linearGradient><linearGradient id="ember" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffc56e"/><stop offset=".45" stop-color="#ee6a26" stop-opacity=".85"/><stop offset="1" stop-color="#b8361a" stop-opacity="0"/></linearGradient><linearGradient id="babel"><stop stop-color="#1d191d"/><stop offset=".42" stop-color="#6f6458"/><stop offset=".62" stop-color="#574d47"/><stop offset="1" stop-color="#171419"/></linearGradient><radialGradient id="above"><stop stop-color="#ffc070" stop-opacity=".95"/><stop offset=".4" stop-color="#f0702c" stop-opacity=".55"/><stop offset="1" stop-color="#a32d18" stop-opacity="0"/></radialGradient></defs>';
function city0(t){
 const X=815,fl=.9+.07*sin(t*3)+.03*sin(t*7.3);
 let b=box('url(#fall)',-1250,-400,4100,1160)+box('#1b161e',-1250,749,4100,460);
 /* 위에서 쏟아지는 빛 */
 b+=place(X,-70,'<ellipse rx="980" ry="390" fill="url(#above)" opacity="'+f(fl)+'"/>');
 for(const[a,w,o]of[[-520,170,.10],[-250,120,.13],[210,140,.12],[470,190,.09]])b+=P('#f59a55',`M${X-30} -80H${X+30}L${X+a+w} 760H${X+a-w}Z`,o*fl);
 /* 연기: 위를 가려 끝이 보이지 않음 */
 const sky=b;b='';/* 나무와 탑은 멀리 작게 */
 const bough=(sx,y0,L,k)=>P('#1b1115',`M${X+sx*70} ${y0+60}L${X+sx*(L*.45)} ${y0-30*k}L${X+sx*L} ${y0-150*k}L${X+sx*(L+26)} ${y0-146*k}L${X+sx*(L*.5)} ${y0+6}L${X+sx*76} ${y0+130}Z`)+P('#d9531f',`M${X+sx*80} ${y0+64}L${X+sx*(L*.45)} ${y0-27*k}L${X+sx*L} ${y0-148*k}L${X+sx*(L*.46)} ${y0-16*k}L${X+sx*82} ${y0+78}Z`,.8*fl);
 b+=bough(-1,-215,700,.9)+bough(1,-250,800,.9)+bough(-1,-300,520,1)+bough(1,-330,460,1);
 /* 줄기 */
 b+=P('url(#bark)',`M${X-84} -400H${X+84}L${X+92} 420L${X+128} 760H${X-128}L${X-92} 420Z`);
 for(let i=0;i<9;i++){const u=-72+i*18;b+=P(i%2?'#0f0a0d':'#5a4133',`M${X+u} -400L${X+u+3+i%3} -400L${X+u*1.12+sin(i*2)*7+4} 470L${X+u*1.12+sin(i*2)*7} 470Z`,.5)}
 /* 불: 위에서부터 타 내려옴 · 아래로는 갈라진 틈만 */
 b+=P('url(#ember)',`M${X-85} -400H${X+85}L${X+87} -120L${X+58} -168L${X+34} -84L${X+6} -156L${X-22} -66L${X-50} -160L${X-88} -110Z`,fl);
 for(const[u,y,l,w]of[[-62,-130,250,3],[-34,-100,330,4],[-4,-120,290,3],[26,-110,390,4.4],[58,-140,260,3]]){let d='',q='';for(let k=0;k<=12;k++){const v=k/12,x=X+u*(1+.1*v)+sin(k*1.1+u)*5+sin(k*.47+u*2)*6,yy=y+l*v,h=w*(1-v)*(.6+.4*sin(k*2.3+u));d+=(k?'L':'M')+f(x-h)+' '+f(yy);q='L'+f(x+h)+' '+f(yy)+q}b+=P('#ff9a48',d+q+'Z',.8*fl)}
 for(let i=0;i<12;i++){const sx=i%2?1:-1,y=-300+i*15,h=60+i%4*24+8*sin(t*5+i);b+=P(i%3?'#f0702c':'#ffb35c',`M${X+sx*82} ${y+40}Q${X+sx*(104+i%3*9)} ${y+10} ${X+sx*(96+i%4*8)} ${f(y-h)}Q${X+sx*88} ${y-6} ${X+sx*80} ${y-10}Z`,.85)}
 /* 바벨탑: 줄기를 감싼 층, 비탈길이 감아 오름 */
 for(let i=0;i<9;i++){const y1=770-i*47,y0=y1-43,w1=262-i*17,w0=w1-15,q=9;
  b+=P('url(#babel)',`M${X-w1} ${y1}Q${X} ${y1+q*2} ${X+w1} ${y1}L${X+w0} ${y0}Q${X} ${y0+q*2} ${X-w0} ${y0}Z`)+P('#0f0c10',`M${X-w0-5} ${y0}Q${X} ${y0+q*2} ${X+w0+5} ${y0}L${X+w0+5} ${y0+5}Q${X} ${y0+q*2+7} ${X-w0-5} ${y0+5}Z`,.75)+P('#f09a5c',`M${X-w0-5} ${y0-2}Q${X} ${y0+q*2-2} ${X+w0+5} ${y0-2}L${X+w0+5} ${y0+.6}Q${X} ${y0+q*2+.6} ${X-w0-5} ${y0+.6}Z`,.35+.06*i);
  const n=Math.round(w1/11);for(let k=0;k<n;k++){const u=(k+.5)/n*2-1,a=sin(u*1.45),x=X+a*w1*.97,yy=y1-9+q*(1-a*a)*1.6,ww=5.4*Math.max(.25,cos(u*1.45));b+=P((k*7+i*5)%9===0?'#f4b566':'#120e13',`M${f(x-ww/2)} ${f(yy)}V${f(yy-12)}Q${f(x)} ${f(yy-19)} ${f(x+ww/2)} ${f(yy-12)}V${f(yy)}Z`,.9)}
  if(i<8){const s=i%2?1:-1;b+=P('#0e0b0f',`M${X-s*w1*.95} ${y1+1}L${X+s*w0*.93} ${y0+7}L${X+s*w0*.93} ${y0+13}L${X-s*w1*.95} ${y1+8}Z`,.55)}}
 b+=el('#8a7a6a',X,349,112,12)+P('#100c10',`M${X-93} 336H${X+93}V349Q${X} 364 ${X-93} 349Z`,.0);
 b+=P('url(#bark)',`M${X-91} 300H${X+91}V348Q${X} 366 ${X-91} 348Z`,1);
 b=sky+place(X,760,'<g transform="translate(-815 -760)">'+b+'</g>',.74)+P('#2a1b22','M-1250 640Q200 560 815 640Q1500 560 2850 650V780H-1250Z',.55);
 /* 집들: 지붕에 위에서 온 빛 */
 for(let j=0;j<3;j++)for(let i=0;i<24;i++){const x=-560+117*i+j*41,y=560+j*74+sin(i*98+j*110)*34;if(j===0&&Math.abs(x+60-X)<150)continue;const c=['#3a2630','#29202a','#15151e'][j];
  b+=place(x,y,box(c,0,0,120,325)+P(c,'M-8 1L48 -64L129 1ZM76 0V-54H86V0Z')+P('#d8693a',x<X?'M48 -64L129 1H121L47 -57Z':'M-8 1L48 -64L50 -57L2 1Z',.7)+box('#e08c52',22,36,6,12,.5)+box('#e08c52',38,36,6,12,.38),j===0?.8:1)}
 /* 떨어지는 불티와 재 */
 for(let i=0;i<70;i++){const k=(t*(.05+i%5*.012)+i*.137)%1,x=X+((i*173)%1500-750)*(.35+.65*k)+sin(t*.8+i)*14,y=-20+k*800;b+=box(i%3?'#8d817b':'#ffa055',x,y,1.5+i%3,1.5+i%2,(i%3?.35:.8)*(1-k*.5))}
 return b}
/* ---- 집 ---- */
const bundle=(open=0)=>{const half=s=>place(s*open*330,open*open*230,P('#3c1118',s<0?'M-420 -28L-380 -52L6 -60L22 -20L-6 14L16 58L-392 50L-428 18Z':'M6 -60L300 -46L392 -22L404 20L300 48L16 58L-6 14L22 -20Z')+P('#8c2029',s<0?'M-420 -28L-380 -52L6 -60L14 -36L-300 -6L-428 18Z':'M6 -60L300 -46L392 -22L250 -4L14 -36Z')+P('#64171f',s<0?'M-300 -6L-100 -20L-160 52L-392 50Z':'M100 -26L250 -4L204 50L60 56Z'),1,s*open*34,1-.0*open);
 return half(-1)+half(1)+(open<.02?line('#2a0c11',7,'M-262 -52L-240 54M-60 -58L-40 56M196 -50L214 50'):'')};
function bedtop(t){let b=box('#2b2a33',-200,-200,2000,1300)+P('url(#sheet)','M-100 60L1700 -60V1000H-100Z')+P('#7d787a','M-60 -40L520 -90L610 170L30 236Z')+P('#96908f','M-40 -40L500 -86L570 90L0 150Z')+P('#5a5660','M30 236L610 170L590 206L60 270Z');
 for(const [x,y] of [[200,420],[760,300],[1120,560],[420,700],[1300,260]])b+=P('#2c2a33',`M${x} ${y}l210 -34l160 30l-190 -4Z`,.6)+P('#8b8586',`M${x} ${y+10}l200 -28l120 14l-150 2Z`,.35);
 return b+P('#e4a76e','M1126 -60H1424L823 960H346Z',.13)}
function room(t,lie=0,sw=1,hands=0){
 let b=box('#17141b',-200,-100,2000,1200);for(let i=0;i<13;i++)b+=box('#211c23',i*140-60,-100,132,760)+box('#2d252b',i*140-60,-100,3,760);
 b+=box('#0c0a0e',1010,120,330,330)+box('url(#dusk)',1026,136,298,298)+P('#1c1216','M1108 434L1122 300H1238L1252 434Z')+P('#241519','M1146 136H1214V300H1146Z')+P('#f08a45','M1146 136H1214L1210 196L1196 172L1184 214L1170 176L1154 202Z')+[0,1,2].map(i=>box('#8a5a40',1120-i*4,318+i*36,120+i*8,3,.6)).join('')+box('#0c0a0e',1168,136,12,298)+box('#0c0a0e',1026,276,298,12)+P('#d8743c','M1026 434H1324L900 900H380Z',.09);
 b+=box('#0e0c11',-200,652,2000,500)+P('#0b090d','M180 420H250V800H180ZM250 470L1180 470L1180 520H250Z')+P('#0d0b10','M210 640L1260 640L1390 830L1390 900H110V830Z')+P('url(#sheet)','M230 560H1230L1370 790H120Z')+P('#7d787a','M250 520L520 516L540 640L236 648Z')+P('#a09a98','M262 524L506 520L520 596L252 606Z');
 if(lie)b+=tint(place(440,592,place(0,-52,nordHead()),1.25,-74),v=>v.map(c=>c*1.22+10))+P('#33323b','M500 560Q560 520 700 548Q960 520 1260 580L1330 740L470 760Z')+P('#4d4a54','M512 572Q600 536 700 560Q960 534 1240 590Q900 580 540 630Z');
 if(sw)b+=place(850,(lie?694:656)-250*hands,bundle(0)+(hands>.01?'':''),.74,-3);
 return b}
/* 침대 위 붉은 천을 두 손이 찢어 칼이 드러남. t = 4.5(천만 놓임) → 9.4(조각이 가라앉음) */
function wake(t){
 const grip=ramp(t,4.8,5.6),rip=ramp(t,6.1,6.75),sk=shake(t,6.15,6.4),off=ramp(t,7.2,8.2);
 let b=bedtop(t);
 if(rip>0)b+=place(800,470,place(120,-6,dagger(t),1.5,-97));
 b+=place(800,470,bundle(rip),1.1,-6,1-.9*0);
 if(t>4.7)b+=place(560-430*rip-off*400,560+130*rip+520*(1-grip)+off*300,fist(),1.9,24)+place(1040+430*rip+off*400,540+130*rip+520*(1-grip)+off*300,fist(),1.9,-24);
 if(rip>0)for(let i=0;i<9;i++){const u=ramp(t,6.15+i*.03,8.2+i*.12);b+=place(800+cos(i*2.3)*(80+u*620),450+sin(i*1.9)*120-170*sin(u*PI)+u*430,P(i%2?red:'#5a1720','M-34 -8L20 -16L38 4L-8 14Z'),.8+i%3*.4,i*50+u*400,1-.85*ramp(t,8,9.4))}
 return view(b,800+12*sk,450+16*sk,1.02+.16*ramp(t,7,12),1.5*sk)}

/* 대화 화면 배경: [뒤, 앞(인물 앞에 놓이는 것)] */
const counter=()=>P('#0f0c10','M-60 742H1660V980H-60Z')+P('#3f302a','M-60 742H1660V756H-60Z');
const BG={
 dark:()=>[box('#070709',-300,-300,2300,1600),''],
 feed:t=>[tent(t,{lx:560}),cauldron(800,560,1.05,1,t)+counter()+[190,320,450,1120,1250,1380].map(x=>bowl(x,724,.8)).join('')],
 feed2:t=>[tent(t,{lx:560}),cauldron(800,560,1.05,0,t)+counter()+[1180,1310].map(x=>bowl(x,724,.8,0)).join('')],
 laugh:t=>[tent(t),P('#0c0a0e','M150 700L380 640H1220L1450 700V980H150Z')+P('#4a382f','M150 700L380 640H1220L1450 700L1240 746H360Z')+P('#5f493b','M200 698L394 648H1206L1396 698L1220 732H380Z',.6)+bowl(470,688,.9)+bowl(800,672,.86)+bowl(1130,688,.9)],
 bell:t=>[bell(t),''],
 meal:t=>[tent(t,{lx:420,flap:.75}),P('#0d0b0f','M-60 790L1660 770V980H-60Z')+P('#4a382f','M-60 790L1660 770V786L-60 808Z')+bowl(560,792,1.5)+steam(t,560,740,.9)],
 pot:t=>[view(tent(t,{lx:1120})+cauldron(800,480,1.7,1,t),800,450,1.1),''],pot2:t=>[view(tent(t,{lx:1120})+cauldron(800,480,1.7,0,t),800,430,1.1),''],
 spar:t=>[tent(t,{lx:300}),''],talk:t=>[tent(t,{lx:1180,flap:.95}),''],
 /* 집 문 안에서 밖을 봄: 마을과 불타는 세계수, 문 앞 흙길 · 양옆은 집 안 나무 벽 */
 door:t=>{let b=view(city0(t),800,430,.94)+box('url(#dirt)',-100,628,1800,400)+P('#4b3c34','M700 628H900L1290 960H310Z',.75)+P('#6a5140','M740 628H800L640 960H420Z',.35);
  for(let i=0;i<34;i++)b+=P(i%3?'#17131a':'#5a493e',`M${300+(i*397)%1000} ${650+(i*61)%240}l${16+i%5*9} -4l${9+i%4*6} 7l-${20+i%3*7} 5Z`,.5);
  for(let i=0;i<9;i++)b+=box('#17121a',390+i*44+(i>3?190:0),566+i%2*4,14,92)+(i===3?'':box('#241a20',380+i*44+(i>3?190:0),592,48,9));
  let w=box('#17141b',-300,-100,700,1200)+box('#17141b',1200,-100,700,1200)+box('#17141b',-300,-100,2200,170);
  for(let i=0;i<6;i++)for(const x of [-60+i*78,1230+i*78])w+=box('#221d24',x,-100,72,1200)+box('#2f272d',x,-100,3,1200);
  w+=box('#0d0b0f',372,46,48,1000)+box('#0d0b0f',1180,46,48,1000)+box('#0d0b0f',372,46,856,40)+box('#6a4030',416,86,5,900)+box('#6a4030',1179,86,5,900)+box('#6a4030',416,84,768,4)+
   P('#1d171c','M1228 60L1420 -10V1000H1228Z')+P('#2c2329','M1240 70L1408 8V1000H1240Z')+circle(brass,1268,520,13)+P('#e08a4a','M420 900L560 760H1040L1180 900Z',.08);
  return[b,w]},
 blade:t=>[bedtop(t)+place(800,470,place(120,-6,dagger(0),1.75,-97))+place(1330,850,bundle(0),.5,-24),''],
 out:t=>[city0(t)+box('url(#flat)',-300,600,2300,700)+circle('url(#lamp)',330,640,560,.95)+place(330,790,P('#0d0b10','M-430 0L-250 -250L0 -400L250 -250L430 0Z')+P('#2e2229','M-430 0L-250 -250L0 -400L-60 0Z')+P('#e08a4a','M-44 0L0 -190L44 0Z')+P('#fbd08c','M-20 0L0 -120L20 0Z')),''],
 /* 집 안에서 문이 닫히며 붉은 하늘이 가려짐 */
 shut:t=>{const q=Math.max(0,Math.min(1,(t-.25)/.8)),k=q*q*(3-2*q),x=1184-768*k;let[b,w]=BG.door(t);w=w.slice(0,w.indexOf(P('#1d171c','M1228 60L1420 -10V1000H1228Z')));if(k===1)b='';let d=box('#1d171c',x,88,1184-x,900);
  for(let i=0;i<8;i++){const a=x+(1184-x)*i/8;d+=box('#2c2329',a,88,(1184-x)/8-4*k,900)}
  return[b+d+(k<1?'':circle(brass,1130,520,13)+box('#7a2f22',416,88,3,900)),w+(k<1?'':fill(ink,.25))]},
 bed:t=>[room(t,0,1,0),''],sleep:t=>[room(t,1,1)+fill(ink,.4),''],
 /* 1장 시작: 잠든 방이 밝아지며 눈을 뜸 → 천을 찢음 (1초 동안은 천만 놓여 있음) */
 woke:t=>[room(t,1,1)+fill(ink,.75*(1-ramp(t,.3,1.6))),''],rip:t=>[wake(t<1?4.5:Math.min(9.4,4.5+(t-1)*1.25)),''],
 /* 메인 화면(js/56-lobby.js) — 같은 집. 가운데 창, 왼쪽 침대, 탁자(지도) · 궤짝(보관함) · 말뚝(훈련장) */
 lobby:t=>{let b=box('#17141b',-900,-500,3400,1900);for(let i=-7;i<25;i++)b+=box('#211c23',i*140-60,-500,132,1140)+box('#2d252b',i*140-60,-500,3,1140);
  b+=place(-380,0,box('#0c0a0e',1010,120,330,330)+box('url(#dusk)',1026,136,298,298)+P('#1c1216','M1108 434L1122 300H1238L1252 434Z')+P('#241519','M1146 136H1214V300H1146Z')+P('#f08a45','M1146 136H1214L1210 196L1196 172L1184 214L1170 176L1154 202Z')+box('#0c0a0e',1168,136,12,298)+box('#0c0a0e',1026,276,298,12)+P('#d8743c','M1026 434H1324L1260 900H740Z',.09));
  b+=box('#0e0c11',-900,640,3400,800)+line('#1d171c',3,'M-900 700H2500M-900 780H2500M-900 875H2500');
  /* 침대와 싸 둔 천 */
  b+=box('#0b090d',120,520,28,260)+box('#0b090d',130,700,390,60)+box('#0b090d',150,760,22,44)+box('#0b090d',478,760,22,44)+P('url(#sheet)','M150 640H490L530 705H120Z')+P('#a09a98','M158 612L262 606L276 660L150 666Z')+place(370,668,bundle(0),.27,-4);
  /* 탁자 · 지도 · 촛불 */
  b+=el('#050409',825,808,200,20,.5)+box('#1c1216',680,676,26,128)+box('#1c1216',944,676,26,128)+P('#4a382f','M690 615H960L1000 668H650Z')+box('#2e2229',650,668,350,24)+P('#c9bb9c','M730 622H918L945 660H705Z')+line('#8c2023',4,'M748 650Q792 620 830 642T920 632')+circle('#1a1412',748,650,7)+circle('#1a1412',830,642,7)+circle('#1a1412',920,632,7)+box('#d9cfbd',965,590,10,40)+P('#ffb35c','M970 562q13 18 0 28q-13 -10 0 -28')+circle('url(#lamp)',970,578,170,.55);
  /* 궤짝 */
  b+=el('#050409',1150,772,130,16,.5)+P('#5a4133','M1070 648H1230L1248 682H1052Z')+box('#3f302a',1052,682,196,88)+box('#7b5c34',1052,702,196,12)+box('#7b5c34',1090,648,14,122)+box('#7b5c34',1196,648,14,122)+box('#c79a55',1136,696,28,32);
  /* 훈련 말뚝 */
  b+=el('#050409',1390,752,80,15,.6)+P('#4a382f','M1366 390H1414L1422 748H1358Z')+P('#33261f','M1394 390H1414L1422 748H1396Z')+box('#4a382f',1306,462,168,28)+box('#a09a98',1362,420,56,13)+box('#a09a98',1360,566,60,13)+box('#a09a98',1360,590,60,13)+line('#17121a',5,'M1372 436L1406 456M1372 452L1406 472M1372 530L1406 550');
  return[b,'']}};
function still(key,t,men=[],W=1600){const[a,b]=BG[key](t);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'+defs+more+defs0+defs1+a+men.map(m=>'<g class="'+(m.hop?'hop':'')+'">'+man(m.x,m.y||900,m.k||1.06,m.name,m.lit)+'</g>').join('')+b+box('url(#falloff)',0,0,1600,900,.6)+'</svg>'}

function frame(key,t,N,cues,W=1600){
 const fn={open:opening,win:t=>door(t,true),cultist:cult,knight2:other,rapie:t=>friend(t,key),explain:t=>friend(t,key),blade:t=>friend(t,key),flash,council:table,phase,sortie,fall}[key];
 let b=fn(t);
 b+=flakes(t,0,49)+box('url(#falloff)',0,0,1600,900,key==='open'&&t<5.45?.26:.77);
 b+=box(ink,0,0,1600,87)+box(ink,0,813,1600,87);
 const hitAt=key==='open'?[33.28,35.56]:key==='council'?[26.3,28.41]:null;
 if(hitAt)b+=box(ink,0,0,1600,810,.38*(ramp(t,hitAt[0],hitAt[0]+.16)-ramp(t,hitAt[1]-.18,hitAt[1])));
 b+=fill(ink,1-ramp(t,0,.56)+ramp(t,N-.65,N-.13));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="'+W+'" height="'+W*9/16+'">'+defs+more+b+'</svg>'
}
return {frame,still,set calm(v){calm=!!v},get calm(){return calm}}
})();
if(typeof module!=='undefined')module.exports=MidgardBoard;
