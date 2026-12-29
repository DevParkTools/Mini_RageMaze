'use strict';
window.addEventListener('keydown',function(e){
  initAudio();
  if(menuActive()){
    const c=e.code;
    if(c==='ArrowUp'||c==='KeyW')uiNav(-1);
    else if(c==='ArrowDown'||c==='KeyS')uiNav(1);
    else if(c==='ArrowLeft'||c==='KeyA')uiAdj(-1);
    else if(c==='ArrowRight'||c==='KeyD')uiAdj(1);
    else if(c==='Enter'||c==='Space')uiEnter();
    else if(c==='Escape'||c==='Backspace'||(c==='KeyP'&&paused))uiBack();
    else if(c==='PageDown')ui.scroll+=ui.v.h*0.8;
    else if(c==='PageUp')ui.scroll-=ui.v.h*0.8;
    else return;
    e.preventDefault();
    return;
  }
  if(e.code in KEYS){
    e.preventDefault();
    setWant(KEYS[e.code]);
    return;
  }
  if(e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyZ'){
    e.preventDefault();
    if(state==='over')overAct(true);
    else if(state==='inter'){if(stateT>0.8)nextLevel();}
    else tryDash();
  }else if(e.code==='Enter'){
    e.preventDefault();
    if(state==='over')overAct(true);
    else if(state==='inter'){if(stateT>0.8)nextLevel();}
    else togglePause();
  }else if(e.code==='KeyP'||e.code==='Escape'){
    if(state==='over')overAct(false);
    else togglePause();
  }else if(e.code==='KeyM'){
    muted=!muted;
  }
});
const ptrs=new Map();
cv.addEventListener('pointerdown',function(e){
  initAudio();
  if(e.pointerType==='touch'&&!touchDev){
    touchDev=true;
    if(cfg.ctrl===0)relayout();
  }
  const p={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false,role:''};
  if(menuActive()){
    p.role='ui';
    uiDown(p);
  }else if(ctl.on&&(state==='play'||state==='ready')&&ctl.id<0&&hitStick(p.x,p.y)){
    p.role='stick';
    ctl.id=p.id;
    ctlDir(p.x,p.y);
  }else if(ctl.on&&(state==='play'||state==='ready')&&hitDash(p.x,p.y)){
    p.role='dash';
    tryDash();
  }else{
    p.role='swipe';
  }
  ptrs.set(p.id,p);
  try{cv.setPointerCapture(p.id);}catch(err){}
  e.preventDefault();
});
cv.addEventListener('pointermove',function(e){
  const p=ptrs.get(e.pointerId);
  if(!p)return;
  if(p.role==='ui'){
    uiMove(p,e.clientX,e.clientY);
  }else if(p.role==='stick'){
    ctlDir(e.clientX,e.clientY);
  }else if(p.role==='swipe'){
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(dx*dx+dy*dy>121){
      p.moved=true;
      if(state!=='title'&&!paused){
        if(Math.abs(dx)>Math.abs(dy))setWant(dx>0?3:1,0.7);
        else setWant(dy>0?2:0,0.7);
      }
      p.x=e.clientX;
      p.y=e.clientY;
    }
  }
  e.preventDefault();
});
cv.addEventListener('pointerup',function(e){endPt(e,false);});
cv.addEventListener('pointercancel',function(e){endPt(e,true);});
cv.addEventListener('wheel',function(e){
  if(menuActive()){
    ui.scroll+=e.deltaY;
    ui.vel=0;
    e.preventDefault();
  }
},{passive:false});
document.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});
document.addEventListener('gesturestart',function(e){e.preventDefault();});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
document.addEventListener('visibilitychange',function(){
  if(document.hidden){
    if(hi>his[cfg.mode])his[cfg.mode]=hi;
    save();
    if((state==='play'||state==='ready')&&!paused)togglePause();
  }
});
window.addEventListener('pagehide',save);
let rlPend=false;
window.addEventListener('resize',queueRelayout);
window.addEventListener('orientationchange',function(){setTimeout(queueRelayout,250);});
if(window.visualViewport)window.visualViewport.addEventListener('resize',queueRelayout);
let padOk=!!(navigator&&navigator.getGamepads);
let last=0;
initFont();
loadSave();
layout();
loadMaze(0);
bakeSprites();
loadArt();
buildCaches();
bakeCrt();
uiOpen('title',false);
requestAnimationFrame(frame);
