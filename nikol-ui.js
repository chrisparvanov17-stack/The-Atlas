/* The look of the menus and buttons of game 2: wood, iron and parchment, and one tidy column of buttons. */
(()=>{
const wood='linear-gradient(#8a5a30,#5f3a1c)',gold='linear-gradient(#ffe08a,#e2ab3b)',paper='#f8edcf radial-gradient(circle at 50% 0,#fffaea,#f3e3ba 90%)';
const css=`
#nkG .gCard:not(.gScroll):not(.gTome){background:${paper};color:#33210f;border:6px solid #6b4423;outline:2px solid #d8a83c;outline-offset:-1px;border-radius:20px;box-shadow:0 20px 60px #000a,inset 0 0 40px #b07a3440}
#nkG .gCard h2,#nkG .gCard h3,#nkG .gCard h4,#nkG .tmTop,#nkG .gTalk .nm,#nkG .gGoal b,#nkG .gTitle b{font-family:Philosopher,Georgia,serif}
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
#nkG .gCard.gTome{width:min(1100px,100%);height:min(760px,calc(100% - 12px));font-family:Philosopher,Georgia,serif}#nkG .tmTop{font:700 24px Philosopher,Georgia,serif}
#nkG .tmMarks{gap:6px;padding:0 8px;overflow:visible}#nkG .tmMarks button{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;padding:5px 8px 9px;opacity:1;background:linear-gradient(#a8743f,#7a4e28);color:#ffeecb;font:700 17px Philosopher,Georgia,serif;border-radius:12px 12px 0 0;box-shadow:inset 0 2px 0 #ffffff30;transform:translateY(5px)}#nkG .tmMarks button img{width:32px;height:32px;filter:drop-shadow(0 2px 2px #0007)}#nkG .tmMarks button.on{background:linear-gradient(#fff6dc,#f6e8c4);color:#5a2f12;transform:none}
#nkG .tmSub{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}#nkG .tmSub button{padding:7px 14px;border-radius:20px;background:#ecdab0;border:2px solid #cfae70;color:#5a3a1c;font:700 15px Philosopher,Georgia,serif}#nkG .tmSub button.on{background:#7a4422;border-color:#d8a83c;color:#fff2d6}
#nkG .tmPages.inv{grid-template-columns:42% 58%}#nkG .tmPages.inv::after{left:42%}#nkG .tmPages.inv .pg.l{padding:14px 20px 12px;gap:10px}#nkG .tmPages.inv .pg.r{padding:14px 20px}
#nkG .hdoll{position:relative;width:100%;flex:1 1 auto;min-height:300px;max-height:460px;display:flex}
#nkG .hsc{position:relative;flex:1;border-radius:14px;overflow:hidden;background-size:cover;background-position:50% 60%;border:4px solid #7a4e28;outline:2px solid #d8a83c;box-shadow:inset 0 0 40px #2a120080,0 6px 14px #4a220060;display:flex;align-items:flex-end;justify-content:center}#nkG .hsc::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#0000 45%,#2a120088);pointer-events:none}
#nkG .hsc img{position:relative;height:88%;max-width:100%;object-fit:contain;margin-bottom:9%;z-index:1;filter:drop-shadow(0 3px 5px #0006)}#nkG .hsc .sh{position:absolute;left:50%;bottom:14%;width:150px;height:26px;margin-left:-75px;border-radius:50%;background:radial-gradient(#1a0c00b0,#0000 70%)}#nkG .hsc .rt{position:absolute;bottom:58px;z-index:2;width:44px;height:44px;border-radius:50%;background:#5a3416d0;color:#ffe9b8;border:2px solid #d8a83c;font-size:20px;padding:0}#nkG .hsc .rt.l{left:28%}#nkG .hsc .rt.r{right:28%}#nkG .hsc.big{height:min(42vh,360px);margin-bottom:10px}#nkG .hsc.big .rt{bottom:12px}#nkG .hsc.big .rt.l{left:12px}#nkG .hsc.big .rt.r{right:12px}
#nkG .hdoll .slot{position:absolute;z-index:3;width:82px;height:88px;padding:5px 5px 17px;border-radius:14px;background:radial-gradient(circle at 50% 35%,#7a5433,#3a2412);border:3px solid #b98d4c;color:#ffe9b8;font-size:30px;cursor:pointer;transition:transform .12s}#nkG .hdoll .slot:hover{transform:scale(1.06)}#nkG .hdoll .slot small{position:absolute;left:0;right:0;bottom:2px;font:700 12px Philosopher,Georgia,serif;text-align:center;text-shadow:0 1px 2px #000}#nkG .hdoll .slot.em{opacity:.85;border-style:dashed}#nkG .hdoll .sw{left:12px;top:12px}#nkG .hdoll .sa{right:12px;top:12px}#nkG .hdoll .sp{left:12px;bottom:62px}#nkG .hdoll .sm{right:12px;bottom:62px}
#nkG .hdoll .dnm{position:absolute;left:4px;right:4px;bottom:4px;z-index:2;padding:6px 8px 7px;display:block;text-align:center;background:linear-gradient(#0000,#2a1204d0 40%);border-radius:0 0 10px 10px}#nkG .hdoll .dnm b{color:#fff2d0;font-size:23px;margin-right:8px}#nkG .hdoll .dnm small{color:#ffe0a0;font-size:15px}
#nkG .stats{grid-template-columns:1fr 1fr;gap:8px 18px;background:none;border:0;padding:0 2px}#nkG .stats .st{grid-template-columns:1fr auto;gap:2px 6px;font:700 15px Philosopher,Georgia,serif}#nkG .stats .st b{font-size:17px}#nkG .stats .st .bar{grid-column:1/3;height:9px;background:#c9ad78}#nkG .stats .st .bar i{background:linear-gradient(#e8a83a,#b8691c)}#nkG .purse{font:700 17px Philosopher,Georgia,serif;gap:20px}
#nkG .gpW{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}#nkG .gp{background:linear-gradient(#fffaf0,#f3e3bd);border:2px solid #cfae70;border-radius:16px;padding:10px;box-shadow:0 3px 0 #cbb07c}#nkG .gpN{display:flex;gap:10px;align-items:center;min-height:112px}#nkG .gpN .itP{width:96px;height:96px;flex:none}#nkG .gpN>div{display:grid;gap:2px;flex:1;min-width:0;text-align:left;font-family:Philosopher,Georgia,serif;color:#4a2a12}#nkG .gpN small{font-size:14px;color:#8a5a2a}#nkG .gpN.rd small{color:#2f7a34;font-weight:700}#nkG .gpN b{font-size:19px;line-height:1.1}#nkG .gpN em{font-style:normal;font-size:15px}#nkG .gpN .nd{font-size:14px;margin-top:4px}#nkG .gpN .bar{height:9px;border-radius:6px;background:#d6bf90;overflow:hidden}#nkG .gpN .bar i{display:block;height:100%;background:linear-gradient(#e8a83a,#b8691c)}#nkG .gpN .gB{padding:7px 10px;font-size:15px;margin-top:3px;min-height:44px}
#nkG .gpL{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}#nkG .gpL button{aspect-ratio:1;min-width:0;padding:3px;border-radius:10px;background:radial-gradient(circle at 50% 35%,#7a5433,#3a2412);border:2px solid #a97e44;position:relative}#nkG .gpL .lk{background:#dcc797;border-color:#c4a566}#nkG .gpL .lk .itP{filter:brightness(0) opacity(.35)}#nkG .gpL .on{border-color:#7ae07a;box-shadow:0 0 0 2px #2f7a34}#nkG .gpL .on::after{content:'✓';position:absolute;right:-5px;top:-7px;width:19px;height:19px;border-radius:50%;background:#2f7a34;color:#fff;font:900 11px/19px system-ui}#nkG .gpL .sel{outline:3px solid #d8902a;outline-offset:1px}
#nkG .ivD{background:linear-gradient(#5f3e20,#40270f);border:2px solid #b98d4c;padding:8px 14px}#nkG .ivD>.itP{width:78px;height:78px;flex:none}#nkG .ivD b{font:700 20px Philosopher,Georgia,serif}#nkG .ivD .rr{font:700 13px Philosopher,Georgia,serif;text-transform:none;letter-spacing:0;color:#ffd98a}#nkG .ivD p{font-size:14px}#nkG .ivD>.itP.dim{filter:brightness(0) invert(1) opacity(.3)}
#nkG .ivF button{font:700 14px Philosopher,Georgia,serif;color:#5a3a1c}#nkG .ivF button.on{background:#7a4422;border-color:#d8a83c;color:#fff2d6}#nkG .ivE{font-size:16px;color:#6a4a2a}
#nkG .ivG{grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:9px;background:linear-gradient(#7a5230,#553516);border:2px solid #b98d4c}#nkG .ivS{background:radial-gradient(circle at 50% 35%,#8a6240,#42291400),#4a2f18;padding:6px;border-width:2px}#nkG .ivS.lk{background:#5e4024;border-color:#7a5a36;box-shadow:none;animation:none}#nkG .ivS.lk::before{display:none}#nkG .ivS.lk .itP{filter:brightness(0) opacity(.45)}#nkG .ivS u{font-size:15px}
#nkG .ivG{align-content:start}#nkG .ivG .ivS{align-self:start}#nkG .gpW{align-items:start}#nkG .gp{align-self:start}
#nkG .gTome .gMode button,#nkG .gTome .gHeroes button,#nkG .gTome .gHair button{font-family:Philosopher,Georgia,serif}#nkG .gTome .gMode button.on{background:linear-gradient(#fff3cf,#f3d58c);border-color:#b8691c;box-shadow:0 0 0 2px #d8a83c}
@media (max-width:700px){#nkG .tmTop{font-size:18px}#nkG .tmMarks{gap:3px;padding:0 2px}#nkG .tmMarks button{flex-direction:column;gap:0;font-size:12px;padding:3px 1px 6px}#nkG .tmMarks button img{width:27px;height:27px}#nkG .tmPages.inv{display:block;overflow:auto}#nkG .tmPages.inv .pg{overflow:visible;padding:10px}#nkG .tmPages.inv .pg.l{border-bottom:0;padding:10px}#nkG .hdoll{height:300px;min-height:0}#nkG .hdoll .slot{width:70px;height:76px}#nkG .gpW{gap:8px}#nkG .gp{padding:8px}#nkG .gpN{flex-direction:column;align-items:stretch;text-align:center}#nkG .gpN .itP{width:84px;height:84px;margin:0 auto}#nkG .gpN>div{text-align:center}#nkG .gpN b{font-size:17px}#nkG .gpL{gap:3px}#nkG .gpL button{padding:1px;border-radius:8px}#nkG .ivG{grid-template-columns:repeat(4,1fr);gap:7px}#nkG .tmPages .pn{display:none}}
@media (max-height:520px){#nkG .hdoll{min-height:230px}#nkG .tmFoot{display:none}#nkG .tmMarks button img{width:24px;height:24px}}
`;
const I={car:'M3 16v-4l3-1 2-4h8l3 4 2 1v4h-2M5 16H3M9 16h6M7 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4M17 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4',bag:'M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9 6V4h6v2M9 21v-6h6v6M6 12H4v6h2M18 12h2v6h-2',mis:'M6 4h11v13a3 3 0 0 0 3 3H8a3 3 0 0 1-3-3V6a2 2 0 0 0-3 0v2h3M9 8h5M9 12h5',fr:'M9 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M3 20c0-4 2.500-7 6-7s6 3 6 7M16 6a2.500 2.500 0 1 1 0 5M17 13c2.500 0 4 3 4 6',atk:'M4 4l12 12M20 4L8 16M14 18l4-4M10 18l-4-4M17 17l3 3M7 17l-3 3',voc:'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',set:'M12 5.500a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0-13M12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100',mute:'M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6',cam:'M3 7h11v10H3zM14 11l7-3v8l-7-3',more:'M5 12h.1M12 12h.1M19 12h.1'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
window.nkUi={init(){if(document.getElementById('nkUiCss'))return this;const s=document.createElement('style');s.id='nkUiCss';s.textContent=css;document.head.append(s);return this},svg,
 /* the buttons on the right: missions, friends, more, bag */
 dock(ui){const q=c=>ui.querySelector(c),d=document.createElement('div');d.className='gDock';const more=document.createElement('div');more.className='more';const put=(c,k)=>{const b=q(c),n=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(n)n.remove();b.querySelector('span')?.remove();b.insertAdjacentHTML('afterbegin',svg(k));return b};
  more.append(put('.gVoc','set'),put('.gCamL','cam'));const atk=put('.gAtk','atk'),car=put('.gCar','car');const m=document.createElement('button');m.type='button';m.className='gMore';m.setAttribute('aria-label','Още бутони');m.innerHTML=svg('more');m.querySelector('path').style.strokeWidth=4;m.onclick=e=>{e.stopPropagation();d.classList.toggle('op')};more.prepend(put('.gMisB','mis'),put('.gFr','fr'),atk);d.append(car,m,put('.gBag','bag'),more);ui.append(d)},
 pic:(t,id,c)=>`<span class="por" ${c?`style="--pc:${c}"`:''}><img src="assets/ui/${t}_${id}.webp" alt="" loading="lazy"></span>`};
})();
