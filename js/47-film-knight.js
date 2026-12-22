/* 은빛기사 / 10막. 1600 x 900. All times in seconds. */
const SilverKnight = (()=>{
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
function frame(t,sub=false,width=1600){
 const back=ramp(t,12.8,13.42),step1=ramp(t,8.52,9.63),step2=ramp(t,10.08,11.17),step3=ramp(t,13.55,14.45),step4=ramp(t,14.55,15.56),
 walk=step1+step2+step3+step4,raise=ramp(t,20.15,21.57),look=ramp(t,6.12,7.41),
 tilt=ramp(t,15.69,16.46)-ramp(t,19.18,19.85), watch=t>=5.55&&t<8.3;
 let c=1+.12*ramp(t,0,5.12)-.198*back+.08*ramp(t,19.52,22.6);
 let shake=0;
 for(const beat of [9.61,11.15,13.32,14.43,15.54,21.5])if(t>beat)shake+=6*sin((t-beat)*40)*Math.exp(-(t-beat)*10);
 let cx=-38*ramp(t,0,5.4)+38*step2,cy=-tilt*572+shake+13*sin(back*PI);
 const kx=1000-68*step1-82*step2-33*step3-17*step4,
 ks=.58+.10*step1+.12*step2+.17*step3+.25*step4+.46*ramp(t,19,19.82)+.16*raise,
 ky=408+350*ks+88*step4+238*ramp(t,19,19.82)+51*raise;
 const dust=Array.from({length:78},(_,i)=>circle(i%4?'#e7d3b0':'#fff9d6',((i*127.78+sin(i*2+t*.6)*15+3*t)%1680)-40,(i*321.41+t*(i%5+4))%900,.6+i%3*.44,.25+.19*sin(t+i))).join('');
 let world=g(pos(800,0),architecture);
 const citizens=[[740,44,1.26,145,0],[920,-245,1.09,162,3],[1150,-610,1.18,173,2],[419,2000,1.49,185,1],[270,1740,1.55,197,3],[-330,1730,1.94,199,0],[-540,2100,2.2,236,2],[1920,-230,2.57,244,1],[-1330,1930,2.69,283,3],[1350,-560,3.7,382,0]];
 const people=front=>citizens.map(([x0,x1,h,v,kind],i)=>{
   const dir=Math.sign(x1-x0),x=x0+t*v*dir;
   if(x< -300||x>1900||front!==(h>2))return '';
   return g(pos(x,406+78*h,h),passer(t*(.84+.08*(i%3)),dir,kind),h>2?1:.85);
 }).join('');
 const foot=P('#090c13','M-135 0L44 -18L158 0L362 305H-38Z',.65);
 const metal=knight(t,look,walk*PI,raise, .96*ramp(t,7.01,7.14)*(1-ramp(t,7.14,7.72)));
 world+=people(false)+g(pos(kx,ky,ks),foot+g('translate(0 -676)',metal))+people(true);
 if(watch){
   const u=ramp(t,5.56,8.28);
   world=g(pos(-390,-44,1.58),g(pos(800,0),architecture))+box('#0c0e18',0,0,1600,900,.46)+g(pos(800-52*(1-look),124-26*u,5.21+.81*u),metal);
 }else{
   world=g(pos(800+cx,405+cy,c),' <g transform="translate(-800 -405)">'+world+'</g>');
 }
 let result=world+dust+box('url(#falloff)',0,0,1600,900,.72);
 if(t>15.71&&t<19.86)result+=box('#030409',0,0,1600,900,.67*tilt)+g('translate(0 0)',markedHand(t),tilt);
 result+=box('#040508',0,0,1600,900,1-ramp(t,0,.64)+ramp(t,22.4,22.88))+
 box('#040508',0,0,1600,87)+box('#040508',0,813,1600,87);

 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="'+width+'" height="'+width*9/16+'">'+defs+result+'</svg>'
}
return {frame,N}
})();
if(typeof module!=='undefined')module.exports=SilverKnight;
