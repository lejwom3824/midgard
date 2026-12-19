"use strict";
/* ================= 장면 연출 (소유자 고정 12월 11일 — 시험판 「1장 장면 연출 시험판」) =================
   큰 장면: 위아래 검은 띠 + 가운데 자막 + 금색 화자 이름, 대사 없는 컷으로 호흡 (cutScene)
   지도 위 독백: 누르지 않음, 칸에 도착하면 한 줄, 3~6초 뒤 사라짐 (mapMono)
   전투 중 한마디: 말한 쪽 근처에 2.5초, 조작을 막지 않음 (battleSay)
   건너뛰기는 가운데에서 한 번 더 묻는다. 대사는 새 기획서 「시나리오 작성안」 문장 그대로 — 고치지 않는다.
   그림은 실제 그림이 올 때까지 회색 실루엣 자리 그림. */
const SC_ART={
  sky:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fb5"/><stop offset="1" stop-color="#a9d2ee"/></linearGradient></defs><rect width="160" height="90" fill="url(#s)"/><ellipse cx="40" cy="62" rx="34" ry="7" fill="#fff" opacity=".55"/><ellipse cx="118" cy="48" rx="28" ry="5" fill="#fff" opacity=".4"/><ellipse cx="84" cy="74" rx="46" ry="8" fill="#fff" opacity=".35"/></svg>`,
  window:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0c0b0d"/><rect x="48" y="12" width="64" height="58" fill="#3a1410"/><rect x="48" y="12" width="64" height="24" fill="#7a2a16"/><path d="M76 70 L80 26 L84 70 Z" fill="#1a1210"/><path d="M70 30 Q80 8 90 30 Q84 22 80 28 Q76 22 70 30Z" fill="#e0703a"/><path d="M48 12h64v58h-64z M80 12v58 M48 41h64" fill="none" stroke="#050506" stroke-width="2.4"/><rect x="0" y="70" width="160" height="20" fill="#08080a"/></svg>`,
  door:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0a0c"/><rect x="52" y="8" width="56" height="82" fill="#3b1712"/><rect x="52" y="8" width="56" height="30" fill="#6a2516"/><ellipse cx="80" cy="34" rx="7" ry="8" fill="#2a2d35"/><path d="M66 90 Q66 44 80 44 Q94 44 94 90Z" fill="#3a3e48"/><path d="M71 30 Q80 20 89 30 L89 38 Q80 34 71 38Z" fill="#4a4f5a"/><rect x="46" y="4" width="6" height="86" fill="#050506"/><rect x="108" y="4" width="6" height="86" fill="#050506"/></svg>`,
  fallen:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0a0c"/><rect x="96" y="0" width="46" height="70" fill="#4a1a12"/><rect x="0" y="70" width="160" height="20" fill="#111115"/><rect x="30" y="0" width="4" height="70" fill="#18181e"/><ellipse cx="46" cy="44" rx="7" ry="8" fill="#2c3039"/><path d="M36 72 Q36 52 46 52 Q54 52 58 66 L96 66 L98 72Z" fill="#3a3e48"/><path d="M58 72 L100 72 L100 76 L58 76Z" fill="#2c3039"/><ellipse cx="118" cy="20" rx="7" ry="8" fill="#1a1b20"/><path d="M109 76 L110 30 Q118 26 126 30 L127 76Z" fill="#22242b"/><path d="M127 34 L136 58 L132 60 L127 50Z" fill="#3a1512"/><path d="M110 76 L108 86 M118 76 L118 87 M126 76 L128 86" stroke="#22242b" stroke-width="3"/></svg>`,
  tower:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0b0e"/><rect x="0" y="66" width="160" height="24" fill="#131318"/><g fill="#15151b"><rect x="10" y="0" width="10" height="66"/><rect x="140" y="0" width="10" height="66"/></g><g fill="#2c3039"><ellipse cx="46" cy="40" rx="5" ry="6"/><path d="M36 70 Q38 46 46 46 Q54 46 56 70Z"/><ellipse cx="114" cy="40" rx="5" ry="6"/><path d="M104 70 Q106 46 114 46 Q122 46 124 70Z"/></g><ellipse cx="80" cy="34" rx="6" ry="7" fill="#3a3e48"/><path d="M68 72 Q70 42 80 42 Q90 42 92 72Z" fill="#4a4f5a"/><rect x="93" y="30" width="2.4" height="42" fill="#6b7280"/><rect x="89" y="26" width="10" height="7" fill="#6b7280"/></svg>`,
  pushed:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="pit2" cx=".35" cy=".75" r=".8"><stop offset="0" stop-color="#020203"/><stop offset="1" stop-color="#17171d"/></radialGradient></defs><rect width="160" height="90" fill="url(#pit2)"/><g stroke="#26262e" stroke-width=".5"><path d="M54 68 L0 20 M54 68 L60 0 M54 68 L130 0 M54 68 L160 50 M54 68 L0 86"/></g><path d="M46 56 L34 6 L41 4 L56 52Z" fill="#3a3e48"/><path d="M68 54 L122 8 L128 14 L78 62Z" fill="#3a3e48"/><path d="M48 58 Q62 44 80 30 L94 40 Q82 56 68 70Z" fill="#2c3039"/><path d="M84 30 L100 12 L106 17 L94 38Z" fill="#22252c"/><ellipse cx="52" cy="68" rx="12" ry="10" fill="#4a4f5a"/></svg>`,
  watch:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#060608"/><rect width="160" height="34" fill="#2a1512"/><ellipse cx="66" cy="18" rx="7" ry="8" fill="#3a3e48"/><path d="M54 34 Q56 24 66 24 Q76 24 78 34Z" fill="#4a4f5a"/><path d="M20 26 Q80 38 140 36 L140 41 Q80 43 20 31Z" fill="#15151b"/><g stroke="#15151b" stroke-width="3"><path d="M36 31 L18 90 M66 37 L60 90 M98 40 L104 90 M128 40 L140 90"/></g></svg>`,
  corridor:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121218"/><stop offset="1" stop-color="#060608"/></linearGradient></defs><rect width="160" height="90" fill="url(#cr)"/><path d="M0 90 L62 40 L98 40 L160 90Z" fill="#101015"/><path d="M62 40 L62 0 M98 40 L98 0" stroke="#1c1c22" stroke-width="1"/></svg>`,
  butcher:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0c0807"/><rect x="0" y="70" width="160" height="20" fill="#120c0b"/><g fill="#3a1512"><ellipse cx="44" cy="58" rx="30" ry="16"/><ellipse cx="30" cy="44" rx="16" ry="12"/><ellipse cx="62" cy="40" rx="14" ry="11"/><ellipse cx="50" cy="28" rx="9" ry="8"/><ellipse cx="20" cy="62" rx="12" ry="9"/></g><g fill="#5a1d17" opacity=".7"><ellipse cx="36" cy="50" rx="6" ry="4"/><ellipse cx="58" cy="44" rx="5" ry="3"/></g><ellipse cx="112" cy="30" rx="7" ry="8" fill="#22242b"/><path d="M100 76 Q100 38 112 38 Q124 38 124 76Z" fill="#2a2c33"/><path d="M100 46 L80 36 L78 40 L98 50Z" fill="#6b7280"/></svg>`,
  council:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0a0a0c"/><ellipse cx="80" cy="74" rx="62" ry="10" fill="#17171c"/><g fill="#24262d"><ellipse cx="30" cy="48" rx="5" ry="6"/><path d="M22 74 Q24 54 30 54 Q36 54 38 74Z"/><ellipse cx="130" cy="48" rx="5" ry="6"/><path d="M122 74 Q124 54 130 54 Q136 54 138 74Z"/><ellipse cx="54" cy="44" rx="5" ry="6"/><path d="M46 72 Q48 50 54 50 Q60 50 62 72Z"/><ellipse cx="106" cy="44" rx="5" ry="6"/><path d="M98 72 Q100 50 106 50 Q112 50 114 72Z"/></g><ellipse cx="80" cy="34" rx="6" ry="7" fill="#d8d1c5" opacity=".85"/><path d="M68 70 Q70 42 80 42 Q90 42 92 70Z" fill="#cfc8bb" opacity=".85"/><path d="M72 52 L88 52 L88 55 L72 55Z" fill="#c8a25a"/></svg>`,
  towerdoor:`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><rect width="160" height="90" fill="#0b0b0e"/><rect x="58" y="10" width="44" height="70" fill="#1a1512"/><path d="M58 10 Q80 -6 102 10Z" fill="#2a1d14"/><rect x="0" y="80" width="160" height="10" fill="#131318"/><rect x="40" y="0" width="12" height="80" fill="#15151b"/><rect x="108" y="0" width="12" height="80" fill="#15151b"/><ellipse cx="80" cy="56" rx="4" ry="4.6" fill="#3a3e48"/><path d="M74 80 Q75 60 80 60 Q85 60 86 80Z" fill="#4a4f5a"/></svg>`
};
/* ---- 임시 그림 (소유자 12월 19일: 스토리에서는 완성 그림을 모두 빼고 도형 그림으로만 — 연출부터 잡는다) ----
   SC_FIG: 컷에 세우는 인물(st). 전에는 ENEMY_IMG 의 완성 일러스트였음. 완성 그림으로 돌리려면 cutScene 의 인물 그리는 줄만 바꾸면 됨
   사건 장면: SC_ART.ev_사건키 — 사건 화면(23-ch1-events.js showEv1)이 씀 */
const SC_FIG={
  bishop:`<svg viewBox="0 0 40 90"><rect x="34" y="16" width="1.6" height="74" fill="#c8a25a"/><rect x="31" y="77" width="8" height="9" rx="1" fill="#c8a25a"/><path d="M13 21 L20 3 L27 21Z" fill="#c8a25a"/><ellipse cx="20" cy="25" rx="5.5" ry="6.5" fill="#e2d8b4"/><path d="M7 90 Q9 33 20 33 Q31 33 33 90Z" fill="#d2c69c"/><rect x="12" y="47" width="16" height="3" fill="#c8a25a"/></svg>`,
  cultist:`<svg viewBox="0 0 40 90"><path d="M7 90 Q9 34 20 34 Q31 34 33 90Z" fill="#4a1a12"/><ellipse cx="20" cy="26" rx="5.5" ry="6.5" fill="#1a1210"/><path d="M11 30 Q20 6 29 30 L29 36 Q20 30 11 36Z" fill="#6a2516"/></svg>`,
  inquisitor:`<svg viewBox="0 0 40 90"><rect x="35" y="30" width="1.6" height="52" fill="#c9ced6"/><rect x="32.5" y="40" width="6.6" height="1.6" fill="#c9ced6"/><path d="M5 90 L8 42 Q20 31 32 42 L35 90Z" fill="#6b717c"/><ellipse cx="20" cy="25" rx="6" ry="7" fill="#9aa0ab"/><path d="M14 22 L26 22 L26 24 L14 24Z" fill="#2a2d35"/><path d="M19 18 L21 18 L21 10 L19 10Z" fill="#9aa0ab"/></svg>`
};
{const P=(x,y,k,f,o)=>`<g fill="${f}"${o?` opacity="${o}"`:''}><ellipse cx="${x}" cy="${y-30*k}" rx="${5*k}" ry="${6*k}"/><path d="M${x-8*k} ${y} Q${x-6*k} ${y-24*k} ${x} ${y-24*k} Q${x+6*k} ${y-24*k} ${x+8*k} ${y}Z"/></g>`,
  W=b=>`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">${b}</svg>`,D='#24262d',G='#3a3e48',
  F=(x,y,k,c)=>`<path d="M${x} ${y-18*k} Q${x+8*k} ${y-6*k} ${x+5*k} ${y} Q${x} ${y+4*k} ${x-5*k} ${y} Q${x-8*k} ${y-6*k} ${x} ${y-18*k}Z" fill="${c}"/>`;
  Object.assign(SC_ART,{
  /* 창 사건: 건물에 기댄 셋 + 붉은 천을 감은 창 */
  ev_spear:W(`<rect width="160" height="90" fill="#0b0a0c"/><rect x="92" y="6" width="68" height="76" fill="#17171c"/><rect x="128" y="46" width="14" height="36" fill="#0d0d10"/><ellipse cx="78" cy="80" rx="76" ry="8" fill="#131318"/>${[58,76,94].map(x=>`<rect x="${x+8}" y="20" width="1" height="60" fill="#4a4f5a"/><rect x="${x+7}" y="24" width="3" height="7" fill="#7a2a16"/>`).join('')}${P(58,80,1,D)}${P(76,80,1.05,G)}${P(94,80,1,D)}`),
  /* 깽판치는 노르드교: 좌판 앞, 큰 단원이 작은 노인을 내려다봄 */
  ev_extort:W(`<rect width="160" height="90" fill="#0b0a0c"/><ellipse cx="80" cy="80" rx="76" ry="8" fill="#131318"/><rect x="98" y="46" width="44" height="34" fill="#17171c"/><path d="M92 46 L148 46 L142 36 L98 36Z" fill="#2a1512"/>${P(64,80,1.3,G)}<rect x="56" y="56" width="16" height="3" fill="#7a2a16"/>${P(88,80,.78,D)}<circle cx="110" cy="52" r="1.6" fill="#c8a25a"/><circle cx="115" cy="53" r="1.6" fill="#c8a25a"/>`),
  /* 백색불의 기사: 나무 없이 타는 하얀 불, 번제를 기다리는 셋, 기사 */
  ev_whitefire:W(`<defs><radialGradient id="evwf" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#efe9dc" stop-opacity=".35"/><stop offset="1" stop-color="#efe9dc" stop-opacity="0"/></radialGradient></defs><rect width="160" height="90" fill="#0a0a0c"/><ellipse cx="80" cy="80" rx="76" ry="8" fill="#15151a"/><ellipse cx="80" cy="56" rx="44" ry="36" fill="url(#evwf)"/>${F(80,72,1.7,'#efe9dc')}${F(80,73,.9,'#ffffff')}${P(28,80,.9,D)}${P(41,80,.9,D)}${P(54,80,.9,D)}${P(116,80,1.1,'#6b717c')}<rect x="126" y="50" width="1.2" height="30" fill="#c9ced6"/>`),
  /* 돌아간 고향: 고아원, 주교가 된 핀터, 낯선 아이들 */
  ev_home:W(`<rect width="160" height="90" fill="#0b0a0c"/><ellipse cx="80" cy="80" rx="76" ry="8" fill="#131318"/><path d="M40 36 L80 12 L120 36Z" fill="#1d1d23"/><rect x="48" y="36" width="64" height="44" fill="#17171c"/><rect x="56" y="46" width="9" height="9" fill="#c8a25a" opacity=".7"/><rect x="95" y="46" width="9" height="9" fill="#c8a25a" opacity=".35"/><rect x="74" y="56" width="12" height="24" fill="#0d0d10"/>${P(96,80,1,'#cfc39a')}<path d="M92 44 L96 35 L100 44Z" fill="#c8a25a"/>${P(26,80,.55,D)}${P(36,80,.6,D)}${P(130,80,.55,D)}`),
  /* 모닥불: 뿌리 아래, 불가에 앉은 둘 */
  ev_campfire:W(`<defs><radialGradient id="evcf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d8742a" stop-opacity=".4"/><stop offset="1" stop-color="#d8742a" stop-opacity="0"/></radialGradient></defs><rect width="160" height="90" fill="#0b0a0c"/><path d="M0 0 L160 0 L160 22 Q124 14 98 30 Q70 46 40 34 Q16 26 0 42Z" fill="#17120f"/><ellipse cx="80" cy="80" rx="76" ry="8" fill="#131318"/><ellipse cx="80" cy="70" rx="40" ry="26" fill="url(#evcf)"/><rect x="72" y="78" width="16" height="2" fill="#2a1d14"/>${F(80,78,.9,'#d8742a')}${F(80,78,.45,'#f0c27a')}${P(56,82,.8,G)}${P(104,82,.8,D)}`),
  /* 불타오르는 한 밤: 멀리 불타는 마을 */
  ev_burnnight:W(`<rect width="160" height="90" fill="#140807"/><ellipse cx="80" cy="66" rx="90" ry="26" fill="#7a2a16" opacity=".55"/><ellipse cx="80" cy="68" rx="50" ry="12" fill="#c2551f" opacity=".35"/>${[[30,9],[48,12],[66,8],[84,13],[102,9],[120,11]].map(([x,h])=>`<path d="M${x} 70 L${x} ${70-h} L${x+7} ${63-h} L${x+14} ${70-h} L${x+14} 70Z" fill="#070606"/>`).join('')}${F(38,58,.6,'#d8742a')}${F(74,56,.8,'#d8742a')}${F(92,56,.5,'#f0c27a')}${F(126,57,.65,'#d8742a')}<rect y="70" width="160" height="20" fill="#070606"/>${P(18,88,.9,'#050505')}`)
  })}

const SC_CUT={
  open:{lb:true,steps:[{art:'sky'},{art:'window'},{art:'window',snd:'knock'},
    {art:'door',who:'성직자',text:'"전달드릴 게 있어 왔습니다"'},
    {art:'door',who:'성직자',text:'"안타까운 소식이지만 이번 이단과의 접전으로 인해"'},
    {art:'door',who:'성직자',text:'"부모님이 돌아가셨습니다"'},
    {art:'door',who:'성직자',text:'"기사로서 마지막까지 자리를 지키셨기에 기도를..."'},
    {art:'door',who:'성직자',text:'"이번이 마지막 번제비입니다."'},
    {art:'door',who:'성직자',text:'"그런데 저 칼은...."'},
    {art:'door',who:'성직자',text:'"이단이군요?"',dim:true,snd:'low'},
    {art:'door',who:'성직자',text:'"거두절미하고, 이단은 처형입니다"',dim:true,punch:true,snd:'low'}]},
  win:{lb:true,steps:[{art:'fallen'},
    {art:'fallen',who:'성직자',text:'"저를 살려 놓으셔도"'},
    {art:'fallen',who:'성직자',text:'"이미 낙인이 찍히셨답니다...?"'},
    {art:'fallen',who:'성직자',text:'"돌이키실 수 없다는 거예요"'},
    {art:'fallen',dim:true,snd:'low'}]},
  fall:{lb:true,steps:[{art:'tower'},{art:'pushed',snd:'low'},{art:'watch'}]},
  /* 아래는 예시안 v5 (소유자 확인 12월 11일) — 전투 앞 컷은 칸을 눌렀을 때, 전투 화면보다 먼저 */
  cultist:{lb:true,steps:[{art:'corridor',st:'cultist',sil:true,mono:'"형제라고 부를 때는 언제고, 이렇게 적대하나?"'}]},
  knight1:{lb:true,steps:[{art:'corridor',st:'inquisitor',sil:true,snd:'step',mono:'평소라면 그냥 가만히 있을 저 은빛기사가 나를 향해 다가온다'},
    {art:'corridor',st:'inquisitor',snd:'step',mono:"아까 그 사람이 말한 '낙인'이 그런 것인가 보다."}]},
  knight2:{lb:true,steps:[{art:'corridor',st:'inquisitor',sil:true,snd:'step',mono:'또 다른 기사, 똑같은 모습.'},
    {art:'corridor',st:'inquisitor',mono:'지켜졌을 때의 모습은 어땠을까.'}]},
  council:{lb:true,steps:[{art:'council',snd:'crowd'},
    {art:'council',who:'???',text:'"이대로는 안 됩니다. 이단이 교단 안으로 들어왔다니까요?"'},
    {art:'council',who:'???',text:'"빌헬름 씨 진정하세요. 아직까지 피해자는 없으니 섣불리 판단하는 건..."'},
    {art:'council',st:'bishop',stpos:'fg',sil:true,dim:true,who:'사히테',text:'"처형, 처형해야 합니다. 지금 에인헤랴르 두 명이 당했어요."'},
    {art:'council',who:'???',text:'"사히테-! 조금만 진정하고-"'},
    {art:'council',st:'bishop',stpos:'fg',sil:true,dim:true,who:'사히테',text:'"진정? 지금 회복 불가능한 귀중한 전력 두 개체가 파괴에 가까워졌는데 진정?"'},
    {art:'council',who:'???',text:'"자네가 이렇게까지 감정적인 건 처음 보는 듯하군. 유독 에인헤랴르를 아끼는 건 잘 알지만-"'},
    {art:'council',dim:true,who:'교황 레겔',text:'"정숙"',punch:true}]},
  flash:{lb:true,steps:[{art:'corridor',st:'nordJudge',mono:'저 모습, 어딘가에서 본 적 있다'},
    {art:'butcher',dim:true,snd:'flesh'},
    {art:'butcher',dim:true,who:'이행자',text:'"도축 완료. 분배 시작"',snd:'flesh'},
    {art:'butcher',dim:true,who:'???',text:'"항상 수고가 많아."'},
    {art:'butcher',dim:true,who:'???',text:'"아 게스트가 굳이 말하지 말라고 했는데"'},
    {art:'butcher',dim:true,who:'???',text:'"뭐 상관없겠지 받아 갈게."'},
    {art:'butcher',st:'nordJudge',stpos:'r',dim:true,snd:'low'}]},
  sortie:{lb:true,steps:[{art:'towerdoor'},
    {art:'council',dim:true,who:'???',text:'"이젠 정말로..."'},
    {art:'council',dim:true,who:'빌헬름',text:'"누군가가 나서야겠군"'},
    {art:'council',st:'bishop',stpos:'fg',sil:true,dim:true,who:'사히테',text:'"제가 하죠, 망치의 해금을 요청합니다"'},
    {art:'council',dim:true,who:'레겔',text:'"안 돼, 그러면 죽여 버릴 거잖니"'},
    {art:'council',dim:true,who:'레겔',text:'"망치는 써도 돼, 하지만 해금은 안 돼"'},
    {art:'council',st:'bishop',stpos:'fg',sil:true,dim:true,who:'사히테',text:'"... 네"'},
    {art:'corridor',st:'bishop',snd:'step'}]}
};
/* 1장 지도 독백 없음 (새 기획서 시나리오 적용안) */
const SC_MONO=[];
const SC_MONO_ROWS=[];
/* 전투 중 지문 · 외침 */
const SC_SAY={purge:'몸에 새겨진 표식은 쉽사리 사라지지 않았다',shout:'"다치지 말랬잖아!"'};
/* 장면 소리 — 합성음은 지움. 13-fx.js 의 SFX_MIX 에 'cut:knock' 같은 이름으로 연결됨 */
function cutBeep(kind){try{sfx('cut:'+kind)}catch(e){}}
function cutScene(key,done){const sc=SC_CUT[key];let L=$('#cutlayer');if(L)L.remove();if(!sc){if(done)done();return}
  L=document.createElement('div');L.id='cutlayer';L.className='cut'+(sc.lb?' lb':'');
  L.innerHTML='<div class="cut-art"></div><div class="cut-st"></div><div class="cut-shade"></div><div class="cut-mono"></div><div class="cut-bar t"></div><div class="cut-bar b"></div><div class="cut-sub" hidden><div class="cut-who"></div><div class="cut-line"></div></div><div class="cut-tools"><button class="btn-ghost" data-k="log">기록</button><button class="btn-ghost" data-k="skip">건너뛰기</button></div>';
  stage.appendChild(L);requestAnimationFrame(()=>L.classList.add('on'));
  const art=L.querySelector('.cut-art'),stE=L.querySelector('.cut-st'),mono=L.querySelector('.cut-mono'),sub=L.querySelector('.cut-sub'),who=L.querySelector('.cut-who'),line=L.querySelector('.cut-line'),hist=[];
  let i=-1,timer=null,full='',shown=0,ended=false,paused=false;
  /* 한 글자씩: 줄 전체를 투명하게 먼저 깔고 앞부분만 보이게 — 가운데 정렬이어도 글자가 밀리지 않음 (소유자 12월 14일) */
  const draw=n=>{const a=document.createElement('span'),b=document.createElement('span');a.textContent=full.slice(0,n);b.textContent=full.slice(n);b.style.visibility='hidden';line.replaceChildren(a,b)};const steps=sc.steps.slice();/* 선택지가 고른 가지의 컷을 끼워 넣으므로 복사본으로 */
  const end=()=>{if(ended)return;ended=true;clearInterval(timer);L.classList.remove('on');setTimeout(()=>{L.remove();if(done)done()},380)};
  const show=()=>{const st=steps[i];if(st.choice)return ask(st);shown=performance.now();if(art.dataset.a!==st.art){art.innerHTML=SC_ART[st.art]||'';art.dataset.a=st.art}art.classList.toggle('dim',!!st.dim);
    {const fig=st.st?SC_FIG[st.st]||'':'';const key=fig?st.st+(st.sil?'s':'')+(st.stpos||''):'';/* 임시 그림: 도형 인물 */
      if(stE.dataset.k!==key){stE.dataset.k=key;stE.innerHTML=fig?`<div class="fig ${st.sil?'sil':''} ${st.stpos||''}">${fig}</div>`:''}}
    mono.classList.remove('on');if(st.mono){mono.textContent=st.mono;hist.push(['',st.mono]);requestAnimationFrame(()=>mono.classList.add('on'))}clearInterval(timer);timer=null;line.className='cut-line';
    if(st.text){sub.hidden=false;who.textContent=st.who||'';who.hidden=!st.who;hist.push([st.who||'',st.text]);full=st.text;
      if(st.punch){line.textContent=full;const wide=line.offsetWidth*1.2>L.clientWidth*.8;void line.offsetWidth;line.classList.add(wide?'shake':'punch')}
      draw(0);let n=0;const per=Math.max(1,Math.ceil(full.length/46));/* 26ms × 46 ≈ 1.2초 안에 다 찍힘 */
      timer=setInterval(()=>{if(paused)return;n+=per;draw(n);if(n>=full.length){clearInterval(timer);timer=null}},26)}
    else sub.hidden=true;
    if(st.snd)cutBeep(st.snd)};
  const next=()=>{if(ended||paused)return;if(timer){clearInterval(timer);timer=null;draw(full.length);return}
    if(i>=0&&!steps[i].text&&!steps[i].mono&&performance.now()-shown<600)return;/* 대사 없는 컷은 최소 0.6초 */
    if(i<steps.length-1){i++;show()}else end()};
  const over=(html,bind)=>{paused=true;const o=document.createElement('div');o.className='cut-over';o.innerHTML=html;o.addEventListener('click',e=>e.stopPropagation());L.appendChild(o);const close=()=>{o.remove();paused=false};bind(o,close)};
  /* 선택지 컷 {choice:[{t,fx,add}]} — 고르면 fx를 실행하고 add 컷을 바로 뒤에 끼움. 고르기 전에는 넘어가지 않음 */
  const ask=st=>{clearInterval(timer);timer=null;over(`<div class="panel cut-ask"><div class="choices" style="flex-direction:column;gap:10px">${st.choice.map((c,n)=>`<button class="plate-btn" data-ch="${n}"${c.off?' disabled':''}>${c.t}</button>`).join('')}</div></div>`,(o,close)=>{o.style.background='#0005';/* 질문 자막이 보이게 덜 어둡게, 가운데에 */
    o.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const c=st.choice[+b.dataset.ch];close();hist.push(['','▸ '+c.t]);try{if(c.fx)c.fx()}catch(e){console.error(e)}if(c.add)steps.splice(i+1,0,...c.add);if(i<steps.length-1){i++;show()}else end()})})};
  L.addEventListener('click',next);
  L.querySelector('[data-k="skip"]').addEventListener('click',e=>{e.stopPropagation();if(paused)return;
    over('<div class="panel cut-ask"><div class="ptitle">진짜로 건너뜁니까?</div><div class="cut-askb"><button class="btn-main" data-y="1">예</button><button class="btn-ghost" data-y="0">아니오</button></div></div>',(o,close)=>{o.querySelector('[data-y="1"]').onclick=()=>{close();const j=steps.findIndex((s,n)=>n>i&&s.choice);if(j>=0){i=j;show()}else end()};/* 건너뛰어도 선택지에서는 멈춤 */o.querySelector('[data-y="0"]').onclick=close})});
  L.querySelector('[data-k="log"]').addEventListener('click',e=>{e.stopPropagation();if(paused)return;
    over(`<div class="panel cut-logbox"><div class="ptitle">기록</div><div class="cut-loglist">${hist.map(h=>`<p>${h[0]?`<b>${h[0]}</b>`:''}${h[1]}</p>`).join('')||'<p>아직 지나간 대사가 없다.</p>'}</div><button class="btn-ghost" data-c="1">닫기</button></div>`,(o,close)=>{o.querySelector('[data-c]').onclick=close})});
  next()}
/* 지도 위 독백 — 누르지 않는다. 지도를 떠나면 사라진다 */
function mapMono(text){let m=$('#cutmono');if(m)m.remove();if(!text)return;m=document.createElement('div');m.id='cutmono';m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));
  /* 예시안 v5: 다음 칸을 누를 때(지도를 떠날 때)까지 남는다 */
  const iv=setInterval(()=>{if(!m.isConnected)return clearInterval(iv);if(S.screen!=='map'){clearInterval(iv);m.classList.remove('on');setTimeout(()=>m.remove(),500)}},200)}
/* 전투 중 한마디 — side 'me' = 내 체력 칸 위, 그 밖 = 적 머리 위. 2.5초 뒤 사라지고 조작을 막지 않는다 */
function battleSay(text,side){const m=document.createElement('div');m.className='cutsay '+(side==='me'?'me':'foe');m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),300)},2500)}
/* 전투 로그 띠 — 위 가운데 모서리 깎인 반투명 판, 3초. 조작을 막지 않는다 */
function logStrip(text){const m=document.createElement('div');m.className='cutstrip';m.textContent=text;stage.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),400)},3000)}
/* 전투 외침 — 위 가운데 큰 글씨 + 흔들림 + 낮은 소리, 2.5초 */
function bigSay(text){const m=document.createElement('div');m.className='cutbig';m.textContent=text;stage.appendChild(m);cutBeep('low');requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>{m.classList.remove('on');setTimeout(()=>m.remove(),400)},2500)}
/* ---- 1장 연결 ---- */
const cutCh1=r=>!!(r&&(!r.act||r.act===1)&&r.mode==='human'&&!r.tut&&!r.train&&!r.tutB&&r.map);
{const _sm=showMap;showMap=function(){const r=S.run;
  /* 오프닝이 끝나면 지도를 거치지 않고 바로 1막 전투(성직자) */
  if(cutCh1(r)&&r.map.row===0&&!(r.flags=r.flags||{}).cutOpen){r.flags.cutOpen=1;save();return cutScene('open',()=>{_sm();const M=r.map;if(S.screen==='map'&&M.row===0&&M.opts&&M.opts[0]==='battle')enterNode(0)})}
  _sm();
  if(cutCh1(r)&&S.screen==='map'){r.flags=r.flags||{};const k=SC_MONO_ROWS.indexOf(r.map.row),seen=r.flags.cutMono||0;if(k>=0&&seen<=k){r.flags.cutMono=k+1;save();mapMono(SC_MONO[k])}}}}
/* 첫 성직자 제압 뒤 장면은 js/06-combat-end.js 가 부른다 (r.flags.curseSeen) */

/* 전투 앞 컷 — 칸을 눌러 전투가 정해진 뒤, 전투 화면보다 먼저 (한 번씩) */
function cutBefore(r){const at=r.at;if(!cutCh1(r)||!at||at.kind!=='combat'||!at.enemy)return null;const f=r.flags=r.flags||{},k=at.enemy.key;
  if(k==='cultist'&&!f.cutCult){f.cutCult=1;return'cultist'}
  if(k==='inquisitor'){const n=f.cutKn||0;if(n<2){f.cutKn=n+1;return n?'knight2':'knight1'}}
  if(k==='bishop'&&!f.cutSortie){f.cutSortie=1;return'sortie'}
  return null}
{const _ra=resumeAt;resumeAt=function(){const r=S.run,k=r&&cutBefore(r);if(k){save();return cutScene(k,()=>_ra())}return _ra()}}
/* 이긴 뒤 보상 전 컷 — 두 번째 은빛기사 → 성역구 회의, 노르드교 이행자 → 회상. js/06-combat-end.js 가 부름 */
function cutAfterWin(r,top){if(!cutCh1(r)||!top)return null;const f=r.flags=r.flags||{};
  if(top.key==='inquisitor'&&(f.cutKn||0)>=2&&!f.cutCouncil){f.cutCouncil=1;return'council'}
  if(top.key==='nordJudge'&&!f.cutFlash){f.cutFlash=1;return'flash'}
  return null}
/* 처단에 맞았을 때 지문 (한 번) — js/06-combat-enemy.js 가 부름 */
function cutPurge(){const r=S.run;if(!cutCh1(r)||r.flags.cutPurge)return;r.flags.cutPurge=1;logStrip(SC_SAY.purge)}
/* 사히테가 부른 은빛기사 체력이 절반 이하가 될 때 (한 번) — js/03-enemies.js addKnight 가 부름 */
function cutKnightHurt(){const r=S.run;if(!cutCh1(r)||r.flags.cutShout)return;r.flags.cutShout=1;bigSay(SC_SAY.shout)}
