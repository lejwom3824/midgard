"use strict";
/* 궁극기 뒷면 맨 아래 한 줄 */
const FLAVOR={u_purge:'무슨 명령이든 정확히 이행하는 자',u_ichthys:'이행하는 자들로 만드는 사람',u_exec:'이행하는 자들을 죽이는 이행하는 자',u_spear:'이행하는 자들을 죽이는 집단'};
for(const k in FLAVOR)if(CARDS[k])CARDS[k].flavor=FLAVOR[k];
/* 적이 쓰는 같은 카드 */
const FOE_FLAV={'명령 이행-처단':'u_purge','행동-처형 집행':'u_exec','익투스':'u_ichthys','일창필살':'u_spear'};
