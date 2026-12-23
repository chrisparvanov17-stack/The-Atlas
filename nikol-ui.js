/* The look of the menus and buttons of game 2: wood, iron and parchment, and one tidy column of buttons. */
(()=>{
const wood='linear-gradient(#8a5a30,#5f3a1c)',gold='linear-gradient(#ffe08a,#e2ab3b)',paper='#f8edcf radial-gradient(circle at 50% 0,#fffaea,#f3e3ba 90%)';
const css=`
#nkG .gCard:not(.gScroll):not(.gTome){background:${paper};color:#33210f;border:6px solid #6b4423;outline:2px solid #d8a83c;outline-offset:-1px;border-radius:20px;box-shadow:0 20px 60px #000a,inset 0 0 40px #b07a3440}
#nkG .gCard h2,#nkG .gCard h3,#nkG .gCard h4,#nkG .gTalk .nm,#nkG .gGoal b,#nkG .gTitle b{font-family:Philosopher,Georgia,serif}
#nkG .gCard h2{font-weight:700;color:#4a2a10}
#nkG .gCard:not(.gTome) .kk{font:700 18px/1.2 Philosopher,Georgia,serif;text-transform:none;letter-spacing:0;color:#5a3414}
#nkG .gBook:not(.gTome)>.kk{background:${wood};color:#ffe9b8;border-bottom:2px solid #d8a83c;top:-22px;padding:10px 16px 10px 20px;margin-bottom:10px;text-shadow:0 2px 2px #0007}
#nkG .gB{background:${gold};color:#3b2309;border:2px solid #8a5a1c;border-radius:12px;box-shadow:inset 0 1px 0 #fff9,0 3px 0 #7a4c18;transition:transform .08s}
#nkG .gB:active{transform:translateY(2px);box-shadow:inset 0 1px 0 #fff9,0 1px 0 #7a4c18}
#nkG .gB.s,#nkG .gCard .gB.s,#nkG .gBat .gB.s,#nkG .gCard .nav .gB.s{background:${wood};color:#fff2cf;border-color:#d8a83c;box-shadow:inset 0 1px 0 #fff4,0 3px 0 #2c1909}
#nkG .gBook .tabs button{background:#e6cf9c;color:#4a2a10;border:2px solid #b98a4a;border-radius:12px 12px 4px 4px}
#nkG .gBook .tabs button.on{background:${wood};color:#ffe9b8;border-color:#d8a83c}
#nkG .gTalk{background:${paper};color:#33210f;border:6px solid #6b4423;outline:2px solid #d8a83c;outline-offset:-1px;border-radius:20px;box-shadow:0 12px 40px #0009,inset 0 0 34px #b07a3440}
#nkG .gTalk .nm{background:${wood};color:#ffe9b8;border:1px solid #d8a83c;font-size:16px;padding:2px 12px}
#nkG .gTalk .pt{background:radial-gradient(circle at 40% 30%,#fff6d8,#e9c777);border:4px solid #8a5a30;box-shadow:0 0 0 2px #d8a83c}
#nkG .gGoal{background:linear-gradient(#5a3a20f2,#38220ff2);border:2px solid #d8a83c;border-radius:14px;box-shadow:inset 0 1px 0 #ffffff30,0 4px 12px #0006;backdrop-filter:none}
#nkG .gGoal small{color:#ffd98a}
#nkG .gX{background:${wood};border:2px solid #d8a83c;box-shadow:0 4px 12px #0006}
#nkG .gStat{background:linear-gradient(#5a3a20f2,#38220ff2);border:2px solid #d8a83c;border-radius:26px;box-shadow:inset 0 1px 0 #ffffff30,0 4px 12px #0006}
#nkG .gLv::before{background:#38220f}
#nkG .gOnl{background:linear-gradient(#4a3a20f0,#2c2412f0);border-color:#6fae6a;backdrop-filter:none}
#nkG .gPrompt{background:${gold};border:2px solid #8a5a1c;box-shadow:inset 0 1px 0 #fff9,0 4px 0 #7a4c18,0 10px 20px #0006}
#nkG .gToast{background:linear-gradient(#5a3a20f5,#38220ff5);border-color:#d8a83c;border-radius:16px}
#nkG .gMiniW span{background:${wood};border:1px solid #d8a83c;color:#ffe9b8;bottom:3px}
#nkG .gBook .tabs{position:static!important;inset:auto!important;background:none!important;width:auto!important;box-shadow:none!important;border:0!important;padding:0!important;transform:none!important}#nkG .kk .gB{white-space:nowrap;flex:none}
/* the column of buttons */
#nkG .gDock{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px;z-index:5}
#nkG .gDock .more{position:absolute;right:calc(100% + 10px);bottom:78px;display:none;gap:10px;padding:8px 10px;border-radius:30px;background:linear-gradient(#5a3a20f5,#38220ff5);border:2px solid #d8a83c;box-shadow:0 8px 20px #0008}
#nkG .gDock.op .more{display:flex}
#nkG .gDock :is(.gBag,.gFr,.gMisB,.gAtk,.gVoc,.gCamL,.gCar,.gMore){position:relative;inset:auto;width:54px;height:54px;border-radius:50%;border:3px solid #d8a83c;background:radial-gradient(circle at 38% 28%,#a9713e,#5f3a1c 72%);color:#fff2cf;box-shadow:inset 0 2px 1px #ffffff50,0 0 0 2px #3a220f,0 6px 12px #0007;display:grid;place-items:center;padding:0;font-size:22px;line-height:1;cursor:pointer;transition:transform .1s}
#nkG .gDock :is(.gBag,.gFr,.gMisB,.gAtk,.gVoc,.gCamL,.gCar,.gMore)[hidden]{display:none}
#nkG .gDock button:active{transform:scale(.93)}
#nkG .gDock button.gBag{width:66px;height:66px}
#nkG .gDock button.gMisB{background:radial-gradient(circle at 38% 28%,#ffe79a,#d9962a 72%);color:#4a2708}
#nkG .gDock button.gFr.on{background:radial-gradient(circle at 38% 28%,#7fd08f,#2f8f5b 72%)}
#nkG .gDock button.gMore{width:44px;height:44px}
#nkG .gDock svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#nkG .gDock .gCar.on{background:radial-gradient(circle at 38% 28%,#8fd0e8,#2f6f9b 72%)}#nkG .gDock .off{opacity:.55}#nkG .gDock .gCamL.free{background:radial-gradient(circle at 38% 28%,#8fd0e8,#2f6f9b 72%)}
#nkG .gDock button>small{position:absolute;left:50%;bottom:-8px;top:auto;right:auto;transform:translateX(-50%);font-size:11px;font-weight:800;background:#3a220f;color:#ffe9b8;border:1px solid #d8a83c;border-radius:7px;padding:0 6px;opacity:1}
#nkG .gDock .gFr>span{display:contents}
#nkG.inBat .gJoy,#nkG.inBat .gJump,#nkG.inBat .gDock,#nkG:has(.gBat) .gDock,#nkG:has(.gTalk) .gDock,#nkG:has(.gTalk) .gOnl,#nkG:has(.gTalk) .gJump,#nkG:has(.gTalk) .gJoy{display:none}
#nkG .gJump{right:98px;bottom:max(18px,env(safe-area-inset-bottom));background:radial-gradient(circle at 38% 28%,#a9713ecc,#5f3a1ccc 72%);border:2px solid #d8a83c;color:#fff2cf}
/* choosing a hero, the shop */
#nkG .gHeroes{grid-template-columns:repeat(auto-fill,minmax(118px,1fr))}
#nkG .gHeroes button{background:linear-gradient(#fff8e2,#ecd6a2);border:3px solid #b98a4a;border-radius:16px;padding:0 6px 8px;overflow:hidden;color:#4a2a10;box-shadow:0 3px 0 #a5783c;transition:transform .12s,border-color .12s;font-family:Philosopher,Georgia,serif;font-size:16px}
#nkG .gHeroes button:hover,#nkG .gShop button:hover:not(:disabled){transform:translateY(-3px);border-color:#e8a51c}
#nkG .gHeroes button.on{border-color:#e8a51c;box-shadow:0 0 0 3px #ffd65a,0 3px 0 #a5783c}
#nkG .gHeroes .por{display:block;height:118px;margin:0 -6px 4px;background:radial-gradient(circle at 50% 35%,var(--pc,#cfe3ef),#8a6a4a22 75%),linear-gradient(#e8d3a2,#d3b478);border-bottom:2px solid #b98a4a}
#nkG .gHeroes .por img,#nkG .gShop .por img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;display:block;filter:drop-shadow(0 4px 4px #0005)}
#nkG .gCard.gPick{width:min(780px,100%)}
#nkG .gCard.gStall{width:min(760px,100%);padding-top:48px}
#nkG .gStall::before{content:'';position:sticky;display:block;height:30px;margin:-48px -24px 18px;background:repeating-linear-gradient(90deg,#c93a34 0 34px,#fff4d8 34px 68px);border-bottom:3px solid #8a2a20;box-shadow:0 6px 10px #0004;border-radius:12px 12px 0 0}
#nkG .gStall>.kk{top:-48px!important;margin-top:-18px!important}
#nkG .gShop{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
#nkG .gShop button{position:relative;display:flex;flex-direction:column;align-items:center;background:linear-gradient(#fff8e2,#ecd6a2);border:3px solid #b98a4a;border-radius:16px;padding:10px 10px 12px;box-shadow:0 3px 0 #a5783c;color:#33210f;transition:transform .12s}
#nkG .gShop button.on{border-color:#3b9a5b;box-shadow:0 0 0 3px #a6e0b4,0 3px 0 #a5783c}
#nkG .gShop button i{font-size:46px;line-height:1.15;filter:drop-shadow(0 4px 3px #0004)}
#nkG .gShop .por{display:block;height:92px;width:100%}
#nkG .gShop b{font:700 17px/1.15 Philosopher,Georgia,serif}#nkG .gShop small{opacity:.85}
#nkG .gShop em{margin-top:auto;font-style:normal;font-weight:900;background:${wood};color:#ffe9b8;border:1px solid #d8a83c;border-radius:10px;padding:4px 12px;font-size:14px}
#nkG .gShop button:disabled{opacity:.92}#nkG .gShop button:disabled :is(i,.por){filter:saturate(.55) opacity(.8)}
#nkG .gMi{background:linear-gradient(#fffaea,#f0dcac);border-color:#b98a4a;box-shadow:0 4px 0 #a5783c}
#nkG .gMi b{font:700 17px/1.2 Philosopher,Georgia,serif}#nkG .gMi::before{content:'';position:absolute;left:50%;top:-9px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9a8a,#a3262e 70%);box-shadow:0 3px 3px #0006}
#nkG .gMi.pin{background:linear-gradient(#fff6d2,#ffdf94);border-color:#e8a51c;box-shadow:0 4px 0 #c0801c}
#nkG .gMi u{background:${wood};color:#ffe9b8;border:1px solid #d8a83c}#nkG .gMi.pin u{background:${gold};color:#3b2309}
#nkG .gCard.gMisC:not(.gScroll):not(.gTome){padding-top:18px;background:repeating-linear-gradient(90deg,#0000 0 118px,#4a2a1055 118px 121px),linear-gradient(#a06c3a,#7d5029);color:#fff2d6}
#nkG .gCard.gMisC:not(.gTome) .kk{color:#fff2d6;text-shadow:0 2px 3px #0008}#nkG .gCard.gMisC p.gMisP{opacity:1;color:#fff2d6;font-size:15px;text-shadow:0 1px 2px #0008}#nkG .gMisC .gMis{padding-top:8px}
@media (max-width:700px),(max-height:500px){
#nkG .gDock{gap:8px;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom))}
#nkG .gDock :is(.gFr,.gMisB,.gAtk,.gVoc,.gCamL,.gCar){width:46px;height:46px}#nkG .gDock button.gBag{width:56px;height:56px}#nkG .gDock button.gMore{width:40px;height:40px}#nkG .gDock .more{bottom:62px}
#nkG .gDock button>small{display:none}#nkG .gJump{right:78px;width:52px;height:52px;bottom:max(12px,env(safe-area-inset-bottom))}
#nkG .gCard:not(.gScroll):not(.gTome),#nkG .gTalk{border-width:4px;border-radius:16px}
#nkG .gBook:not(.gTome)>.kk{top:-14px;margin:-14px -14px 8px;padding:8px 10px 8px 14px}
#nkG .gHeroes{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}#nkG .gHeroes .por{height:92px}#nkG .gHeroes button{font-size:14px;min-height:0}
#nkG .gShop{grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}#nkG .gStall::before{margin:-48px -14px 18px}#nkG .gStall>.kk{margin-top:-18px!important}
#nkG .gMis{grid-template-columns:1fr}#nkG .gMi{min-height:0}#nkG .gTalk{padding:14px 14px 12px}#nkG .gGoal small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw;display:block}#nkG .gOnl.none{display:none}}
@media (max-height:500px) and (min-width:500px){#nkG .gMis{grid-template-columns:repeat(3,1fr)}#nkG .gOnl{top:auto;bottom:90px;left:10px;right:auto;max-width:190px}#nkG .gOnl .r:nth-of-type(n+3){display:none}#nkG .gHeroes{grid-template-columns:repeat(6,1fr)}#nkG .gJoy{bottom:70px;left:14px}#nkG:has(.gJoy) .gOnl{left:160px;bottom:12px}}

#nkG .itP{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 4px 4px #2a1200a0)}#nkG .itP.shp{width:92px;height:92px;margin:0 auto}#nkG .itP.dim{filter:brightness(0) opacity(.45)}
#nkG .fgI{display:flex;align-items:center;gap:12px}#nkG .fgI .itP{width:58px;height:58px;flex:none}#nkG .fgI>span{display:grid}
#nkG .gUpT{display:flex;gap:10px;align-items:center;text-align:left}#nkG .gUpT .itP{width:54px;height:54px;flex:none}#nkG .gUpT small{display:block;font-weight:600;font-size:14px}
#nkG .gDock .gBag.up::after{content:'▲';position:absolute;right:-4px;top:-6px;width:22px;height:22px;border-radius:50%;background:#3fae4a;color:#fff;font:900 12px/20px system-ui;text-align:center;border:2px solid #fff6d8;box-sizing:border-box}
#nkG .stats{grid-template-columns:1fr 1fr;gap:8px 18px;background:none;border:0;padding:0 2px}#nkG .stats .st{grid-template-columns:1fr auto;gap:2px 6px;font:700 15px Philosopher,Georgia,serif}#nkG .stats .st b{font-size:17px}#nkG .stats .st .bar{grid-column:1/3;height:9px;background:#c9ad78}#nkG .stats .st .bar i{background:linear-gradient(#e8a83a,#b8691c)}#nkG .purse{font:700 17px Philosopher,Georgia,serif;gap:20px}
`;
const I={car:'M3 16v-4l3-1 2-4h8l3 4 2 1v4h-2M5 16H3M9 16h6M7 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4M17 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4',bag:'M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9 6V4h6v2M9 21v-6h6v6M6 12H4v6h2M18 12h2v6h-2',mis:'M6 4h11v13a3 3 0 0 0 3 3H8a3 3 0 0 1-3-3V6a2 2 0 0 0-3 0v2h3M9 8h5M9 12h5',fr:'M9 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M3 20c0-4 2.500-7 6-7s6 3 6 7M16 6a2.500 2.500 0 1 1 0 5M17 13c2.500 0 4 3 4 6',atk:'M4 4l12 12M20 4L8 16M14 18l4-4M10 18l-4-4M17 17l3 3M7 17l-3 3',voc:'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',set:'M12 5.500a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0-13M12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100',mute:'M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6',cam:'M3 7h11v10H3zM14 11l7-3v8l-7-3',more:'M5 12h.1M12 12h.1M19 12h.1'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
window.nkUi={init(){if(document.getElementById('nkUiCss'))return this;const s=document.createElement('style');s.id='nkUiCss';s.textContent=css;document.head.append(s);return this},svg,
 /* the buttons on the right: missions, friends, more, bag */
 dock(ui){const q=c=>ui.querySelector(c),d=document.createElement('div');d.className='gDock';const more=document.createElement('div');more.className='more';const put=(c,k)=>{const b=q(c),n=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(n)n.remove();b.querySelector('span')?.remove();b.insertAdjacentHTML('afterbegin',svg(k));return b};
  more.append(put('.gVoc','set'),put('.gCamL','cam'));const atk=put('.gAtk','atk'),car=put('.gCar','car');const m=document.createElement('button');m.type='button';m.className='gMore';m.setAttribute('aria-label','Още бутони');m.innerHTML=svg('more');m.querySelector('path').style.strokeWidth=4;m.onclick=e=>{e.stopPropagation();d.classList.toggle('op')};more.prepend(put('.gMisB','mis'),put('.gFr','fr'),atk);d.append(car,m,put('.gBag','bag'),more);ui.append(d)},
 pic:(t,id,c)=>`<span class="por" ${c?`style="--pc:${c}"`:''}><img src="assets/ui/${t}_${id}.webp" alt="" loading="lazy"></span>`};
})();
