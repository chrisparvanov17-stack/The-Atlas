// Keyboard, mouse and touch become the same few commands: walk, look, jump, fast, use.
export class Input{
  constructor(el,eye){this.k={};this.mx=0;this.my=0;this.pressed={};this.stick=null;this.on=true;const dn=n=>{if(!this.k[n])this.pressed[n]=1;this.k[n]=1},up=n=>this.k[n]=0;const M={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ShiftLeft:'fast',ShiftRight:'fast',KeyE:'use',Enter:'use',KeyF:'use'};
    addEventListener('keydown',e=>{const m=M[e.code];if(m&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)){if(document.activeElement?.tagName!=='BUTTON'||m!=='use'&&m!=='jump')e.preventDefault();dn(m)}});addEventListener('keyup',e=>{const m=M[e.code];if(m)up(m)});addEventListener('blur',()=>this.k={});
    this.touch=matchMedia('(pointer:coarse)').matches;let L=null,R=null;el.addEventListener('pointerdown',e=>{if(!this.on)return;if(e.pointerType==='touch'&&e.clientX<innerWidth*.45&&!L){L={id:e.pointerId,x:e.clientX,y:e.clientY};this.stick={x:0,y:0,ox:e.clientX,oy:e.clientY}}else if(!R)R={id:e.pointerId,x:e.clientX,y:e.clientY};try{el.setPointerCapture(e.pointerId)}catch{}});
    el.addEventListener('pointermove',e=>{if(L&&e.pointerId===L.id){let x=(e.clientX-L.x)/52,y=(e.clientY-L.y)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}this.stick.x=x;this.stick.y=y;this.stick.l=l}else if(R&&e.pointerId===R.id){const s=e.pointerType==='touch'?.0062:.0042;eye.turn((e.clientX-R.x)*s,(e.clientY-R.y)*s*.8);R.x=e.clientX;R.y=e.clientY}});
    const end=e=>{if(L&&e.pointerId===L.id){L=null;this.stick=null}if(R&&e.pointerId===R.id)R=null};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
  button(b,n){b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!this.k[n])this.pressed[n]=1;this.k[n]=1});for(const t of['pointerup','pointercancel','pointerleave'])b.addEventListener(t,()=>this.k[n]=0)}
  take(n){const p=this.pressed[n];this.pressed[n]=0;return!!p}
  want(yaw){if(!this.on)return{x:0,z:0};let x=(this.k.right?1:0)-(this.k.left?1:0),y=(this.k.up?1:0)-(this.k.down?1:0);if(this.stick){x=this.stick.x;y=-this.stick.y}const l=Math.hypot(x,y);if(l<.12)return{x:0,z:0};if(l>1){x/=l;y/=l}const s=Math.sin(yaw),c=Math.cos(yaw);return{x:s*y-c*x,z:c*y+s*x}}
  clear(){this.pressed={}}
}
