/* The fight screen: a slim strip at the bottom with the question and the answers, the cards in the corner, the fight in full view above.
   Only styles and sizes. What an answer does is decided in battle() in nikol-game.js. Duels in the arena keep their own layout. */
(()=>{
const B='#nkG div.gBat.gF2',H='#nkG div.gHandF.gH2',R='#nkG.inBat:has(.gF2)',wood='linear-gradient(#38425cee,#1e2438f5)';
const wide='@media (min-width:1180px) and (min-height:641px)',low='@media (max-height:640px) and (min-aspect-ratio:1/1)',tall='@media (max-width:1179px) and (min-height:641px),(max-aspect-ratio:1/1)';
const CSS=`
${B}{overflow:visible;max-height:none;padding:14px 14px 12px;background:${wood};border:2px solid #d3b06a;outline:0;border-radius:18px;box-shadow:inset 0 1px 0 #ffe9b030,0 10px 34px #000a;color:#fff2d6}
${B} .q{color:#fff6e2;font-size:20px!important;line-height:1.25;text-align:center;text-shadow:0 1px 3px #000a;text-wrap:balance}
${B}>.gSp:empty,${B} .nx:empty,${B} .gFbW:empty{display:none}
${B} .gGeoK{position:absolute;left:50%;top:0;transform:translate(-50%,-55%);margin:0;max-width:calc(100% - 40px);box-sizing:border-box;padding:2px 13px;border-radius:12px;background:#171f35;border:1.5px solid #d3b06a;color:#ffe2a0;font:700 13px/1.35 Philosopher,Georgia,serif;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B} .gAgainT,${B} .tcT{display:table;margin:2px auto 5px}
${B} .gWait{color:#fff2d6;text-align:center}
${B} :is(.gCmp,.gSubA,.gAns){display:grid;grid-template:none;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;--sb:#c49a52}
${B} .gCmp.gNat{--sb:#5fae45}${B} .gMath{--sb:#8a63e8}${B} .gBel{--sb:#b0683a}${B} .gHist{--sb:#9a8052}${B} .gEng{--sb:#3a8fd8}
${B} .gCmp .rose{display:none}
${B} :is(.gCmp,.gSubA,.gAns) button{grid-area:auto;justify-self:stretch;min-width:0;min-height:48px;margin:0;padding:6px 10px;transform:none;clip-path:none;font:800 16px/1.2 system-ui,sans-serif;letter-spacing:0;text-align:center;overflow-wrap:anywhere;color:#19223a;background:linear-gradient(#fffefa,#ece6d8);border:2px solid #fff8e6;border-bottom:4px solid var(--sb);border-radius:12px;box-shadow:0 3px 8px #0007;transition:translate .12s,filter .12s}
@media (hover:hover){${B} :is(.gCmp,.gSubA,.gAns) button:not(:disabled):hover{translate:0 -3px;filter:brightness(1.06)}}
${B} :is(.gCmp,.gSubA,.gAns) button:active{translate:0 2px}
${B} :is(.gCmp,.gSubA,.gAns) button.ok{background:#d6f5dd!important;border-color:#2e9e5b!important;color:#12401f}${B} :is(.gCmp,.gSubA,.gAns) button.no{background:#fbdcdc!important;border-color:#d64545!important;color:#5a1414}
${B} [data-qa] kbd{display:inline-block;min-width:18px;margin:0 7px 0 0;padding:1px 4px;border:0;border-radius:6px;background:#26314d;box-shadow:none;color:#ffe2a0;font:800 12px/1.35 system-ui;opacity:1}@media (hover:none){${B} [data-qa] kbd{display:none}}
${B} .gGMap{height:150px;margin-top:9px}${B} .gGMap .gPin{transform:translate(-50%,-60%)}${B} .gTime{height:104px;margin-top:9px}
/* a mistake: only the two answers that matter stay, and the explanation gets the room */
${B}:has(.gFb) :is(.gCmp,.gSubA,.gAns) button:not(.ok,.no){display:none}
${B} .gFb{margin-top:9px;padding:9px 13px;border-radius:12px;background:#fff6e2;color:#202940;font-size:16px;line-height:1.35}${B} .gFb.no{background:#fff1e6}${B} .gFb.ok{background:#dff6e4}
${B} .nx{margin-top:9px!important}${B} .nx .gB{margin:0;min-height:44px}
/* small buttons and potions stand on the edge of the strip */
${B} .top{position:absolute;right:0;bottom:calc(100% + 16px);margin:0;display:flex;gap:6px;align-items:center;justify-content:flex-end}
${B} .top .tp{display:none;flex:none;padding:3px 11px;border-radius:12px;background:#171f35e0;border:1.5px solid #d3b06a;color:#fff2d6;font:700 13px/1.35 system-ui}
${B} .top .gPot{display:flex;gap:6px}${B} .top .gPot button:disabled{display:none}${B} .top .gPot button{margin:0;min-width:44px;min-height:44px;border-radius:14px;background:${wood}!important;border:1.5px solid #d3b06a;color:#fff2d6;font-size:18px}
${B} .top .gB{min-width:44px;min-height:44px!important;margin:0;font-size:14px!important;padding:4px 11px;border-radius:14px;font-size:14px;box-shadow:0 3px 8px #0007}
/* the cards */
${H}{width:auto;max-width:none;scale:1;overflow:visible}${H} .gSp{display:flex!important;flex-direction:column;align-items:center;gap:0;margin:0!important;overflow:visible!important}
${H} .gSp .gHand{overflow:visible;gap:4px;padding:21px 0 0 7px!important}${H} .gSp .gAura{padding:2px 10px;font-size:12px}
${H} .gSp button.gCard2{width:62px;min-width:62px;height:88px;border-width:2px;border-radius:11px}${H} .gSp .gCard2 i{font-size:26px}${H} .gSp .gCard2 em.ftE{font-size:12px}
${H} .gSp .gCard2 .ftB{font-size:10px;padding:1px 5px}${H} .gSp .gCard2.on{transform:translateY(-7px) scale(1.05)}
${H} .ftO{position:static;order:-1;flex-direction:row;flex-wrap:wrap;margin:0 0 7px;width:auto}${H} .ftO button{flex-direction:row!important;gap:5px;padding:2px 10px 2px 7px;font-size:13px;line-height:1.1}${H} .ftO button i{font-size:19px}
/* the monster's name and health */
${R} .gFoe{width:min(430px,62%);top:max(12px,env(safe-area-inset-top))}${R} .gFoe b{font:700 19px/1.2 Philosopher,Georgia,serif;color:#fff2d6}
${R} .gFoe .bar{height:13px;border:2px solid #d3b06a;border-radius:8px;background:#12192ad0;box-shadow:0 2px 8px #0008}${R} .gFoe .bar i{background:linear-gradient(#ff7a5a,#c81f33)}${R} .gFoe .gTrick{width:max-content;max-width:calc(100vw - 24px);margin-inline:0;position:relative;left:50%;translate:-50% 0;font-size:12.5px}${R} .gFoe small{text-shadow:0 1px 4px #000}
${R} :is(.gMiniW,.gOnl,.gGoal){display:none!important}
${wide}{${B} .qW[data-w=s] :is(.gCmp,.gSubA,.gAns) button{font-size:15px;padding:6px 5px}${B} [data-qa] kbd{margin-right:5px}${B}{left:256px;right:364px;bottom:16px;width:auto;max-width:900px;margin:0 auto;transform:none}${H}{left:auto;right:14px;bottom:16px;transform:none!important}
 ${B} .qW[data-w=s] :is(.gCmp,.gSubA,.gAns){grid-template-columns:repeat(4,1fr)}${B}:has(.gFb) .qW :is(.gCmp,.gSubA,.gAns){grid-template-columns:1fr 1fr}}
${tall}{${B}{left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:auto;max-width:720px;margin:0 auto;transform:none;padding:15px 9px 9px}${B} .q{font-size:17px!important}${B} :is(.gCmp,.gSubA,.gAns){gap:7px;margin-top:9px}${B} :is(.gCmp,.gSubA,.gAns) button{font-size:15px;padding:5px 7px}
 ${B} .top{width:94px;flex-wrap:wrap}${B} .top .gB{flex:none;width:44px;padding:0!important;font-size:17px!important}${B} .top .gB span{display:none}${B} .top .gPot{display:contents}${B} .top .tp{display:block;position:absolute;left:max(110px - 100vw,-610px);right:auto;bottom:calc(100% + 136px);white-space:nowrap}
 ${H}{left:8px;right:8px;justify-content:flex-start;bottom:calc(var(--bt,170px) + max(8px,env(safe-area-inset-bottom)) + 16px);transform:none!important}${H} .gSp{align-items:flex-start}${H} .gSp .gHand{gap:3px}${H} .ftO{position:absolute;left:auto;right:0;bottom:calc(100% + 8px);margin:0;flex-direction:column;align-items:flex-end;width:max-content}${H} .gSp button.gCard2{width:min(54px,calc((100vw - 142px)/5));min-width:0;height:78px}${H} .gSp .gCard2 i{font-size:23px}${H} .gSp .gCard2 span{font-size:8.5px;max-width:50px}${H} .gSp .gCard2 .ky{display:none}
 ${H} .gSp .gAura{margin:0}${H} .gAura b{width:17px;overflow:hidden;white-space:nowrap}${H} .gAura small{display:none}
 ${R} .gStat{display:none!important}${B} .qW[data-w=l] button{font-size:13px;min-height:44px}${B} .gGMap{height:138px}}
@media (max-width:700px) and (max-aspect-ratio:1/1){${R} .tmS{top:104px}${R} .tmS .tmP>div{grid-template-columns:minmax(0,1fr) auto;column-gap:4px}${R} .tmS .tmP b{grid-area:1/1}${R} .tmS .tmP small{grid-area:1/2}${R} .tmS .tmP .hb{grid-area:2/1/3/3}}
${low}{${B}{left:auto;right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));width:calc(100% - 314px - env(safe-area-inset-left) - env(safe-area-inset-right));max-width:780px;max-height:none;overflow:visible;transform:none;padding:12px 9px 8px}${B} .q{font-size:16px!important}${B} :is(.gCmp,.gSubA,.gAns){gap:6px;margin-top:7px}${B} :is(.gCmp,.gSubA,.gAns) button{font-size:14px;min-height:44px;padding:4px 6px}
 ${B} .qW[data-w=s] :is(.gCmp,.gSubA,.gAns){grid-template-columns:repeat(4,1fr)}${B}:has(.gFb) .qW :is(.gCmp,.gSubA,.gAns){grid-template-columns:1fr 1fr}
 ${B} .top{bottom:calc(100% + 13px)}${B} .top .tp{display:block}${B} .top .gB{width:44px;padding:0!important;font-size:17px!important}${B} .top .gB span{display:none}${B} .gFb{font-size:14.5px;padding:7px 11px;margin-top:7px;max-height:calc(100vh - 240px);overflow:auto}${B} .nx{margin-top:7px!important}${B} .qW[data-w=l] button{font-size:12.5px}${B} .gGMap{height:116px}${B} .gTime{height:92px}
 ${H}{left:max(8px,env(safe-area-inset-left));right:auto;bottom:max(8px,env(safe-area-inset-bottom));transform:none!important}${H} .gSp{align-items:flex-start}${H} .gSp .gHand{gap:2px}${H} .gSp button.gCard2{width:54px!important;min-width:54px!important;height:76px!important}${H} .gSp .gCard2 i{font-size:22px}${H} .gSp .gCard2 span{font-size:8.5px;max-width:50px}
 ${H} .ftO{max-width:312px;gap:5px}${H} .ftO button{font-size:12px;padding:2px 8px 2px 6px}${R} .tmS{left:max(8px,env(safe-area-inset-left));right:auto;top:6px;width:calc(29vw - 9px)}${R} .tmS .tmP{flex-direction:column;gap:3px}${R} .tmS .tmP>div{flex:none;grid-template-columns:minmax(0,1fr) 34% auto;align-items:center;column-gap:6px;padding:2px 7px}${R} .tmS .tmP :is(b,small,.hb){grid-row:1}${R} .tmS .tmP b{grid-column:1;font-size:12px}${R} .tmS .tmP .hb{grid-column:2;margin:0}${R} .tmS .tmP small{grid-column:3;font-size:11.5px;margin:0}${R} .tmS .tmB{padding:5px 8px}${R} .tmS .tmB p{font-size:12px}${R} .gFoe :is(.ftI,.gTrick){translate:none!important}${R} .gFoe{top:6px;width:min(330px,42%)}${R} .gFoe b{font-size:16px}${R} .gFoe .bar{height:10px;margin-top:2px}${R} .gFoe :is(.gTrick,.ftI){position:absolute;top:0;margin:0;width:max-content;max-width:min(230px,28vw);font-size:12px}${R} .gFoe .gTrick{left:auto;translate:none;right:calc(100% + 10px)}${R} .gFoe .ftI{left:calc(100% + 10px);flex-direction:column;align-items:flex-start;gap:4px}${R} .gFoe .ftI span{font-size:12px;padding:1px 8px}${R} .gStat{display:none!important}}
/* a phone on its side, and no cards in the corner: the question takes the whole width and stays low, so both fighters are seen */
@media (max-height:640px) and (min-aspect-ratio:1/1) and (min-width:760px){#nkG:has(.gH2:empty) div.gBat.gF2 .q{font-size:18px!important}#nkG:has(.gH2:empty) div.gBat.gF2 .qW:is([data-w=s],[data-w=m]) :is(.gCmp,.gSubA,.gAns) button{font-size:15.5px;min-height:48px}#nkG:has(.gH2:empty) div.gBat.gF2{left:0;right:0;margin:0 auto;width:min(calc(100% - 20px - env(safe-area-inset-left) - env(safe-area-inset-right)),880px);max-width:none}#nkG:has(.gH2:empty) div.gBat.gF2:not(:has(.gFb)) .qW:is([data-w=s],[data-w=m]) :is(.gCmp,.gSubA,.gAns){grid-template-columns:repeat(4,1fr)}}
@media (max-height:640px) and (max-width:759px) and (min-aspect-ratio:1/1){${B}{width:calc(100% - 274px)}${B} .qW[data-w=s] :is(.gCmp,.gSubA,.gAns){grid-template-columns:1fr 1fr}${H} .ftO button{font-size:0;gap:0;padding:2px 11px}${H} .gSp button.gCard2{width:46px!important;min-width:46px!important}}
@media (prefers-reduced-motion:reduce){${B} [data-qa]{transition:none!important}}`;
const s=document.createElement('style');s.textContent=CSS;
window.nkHud={init(){if(!s.isConnected)document.head.append(s);return this},
 /* short answers fit in one row, longer ones in two */
 fit(el,answers){const n=Math.max(...answers.map(a=>String(a).replace(/<[^>]+>/g,'').length));el.dataset.w=n<=13?'s':n<=40?'m':'l'}};
})();
