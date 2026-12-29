'use strict';
function pad6(n){return String(Math.floor(n)).padStart(6,'0');}
function onGate(a){
  if(GT[a.r*COLS+a.c]===1)return true;
  if(a.dx||a.dy){
    const nr=a.r+a.dy;
    if(nr>=0&&nr<ROWS&&GT[nr*COLS+wrapC(a.c+a.dx)]===1)return true;
  }
  return false;
}
function hitStick(x,y){
  const dx=x-ctl.sx,dy=y-ctl.sy;
  return dx*dx+dy*dy<=ctl.R*ctl.R*2.4;
}
function tap(x,y){
  if(inBtn(btnM,x,y)){muted=!muted;return;}
  if(inBtn(btnP,x,y)){togglePause();return;}
  if(state==='over'){
    if(stateT>0.8){
      if(inBtn(goB.r,x,y))startGame(false);
      else if(inBtn(goB.t,x,y))toTitle();
    }
    return;
  }
  if(state==='inter'){if(stateT>0.8)nextLevel();return;}
  if(state==='play'&&!ctl.on)tryDash();
}
function pollPad(){
  if(!padOk)return;
  let gps;
  try{gps=navigator.getGamepads();}catch(e){padOk=false;return;}
  let gp=null;
  for(let i=0;i<gps.length;i++){if(gps[i]){gp=gps[i];break;}}
  if(!gp)return;
  const b=gp.buttons;
  const ax=gp.axes[0]||0,ay=gp.axes[1]||0;
  const pr=function(i){return !!(b[i]&&b[i].pressed);};
  const u=pr(12)||ay<-0.5,d=pr(13)||ay>0.5,l=pr(14)||ax<-0.5,rt=pr(15)||ax>0.5;
  const a=pr(0)||pr(2),bb=pr(1),st=pr(9);
  if(menuActive()){
    if(u&&!pad0.u)uiNav(-1);
    if(d&&!pad0.d)uiNav(1);
    if(l&&!pad0.l)uiAdj(-1);
    if(rt&&!pad0.r)uiAdj(1);
    if(a&&!pad0.a)uiEnter();
    if((bb&&!pad0.b)||(st&&!pad0.s&&paused))uiBack();
  }else{
    if(u&&!pad0.u)setWant(0);
    if(l&&!pad0.l)setWant(1);
    if(d&&!pad0.d)setWant(2);
    if(rt&&!pad0.r)setWant(3);
    if(a&&!pad0.a){
      if(state==='over')overAct(true);
      else if(state==='inter'){if(stateT>0.8)nextLevel();}
      else tryDash();
    }
    if(st&&!pad0.s){
      if(state==='over')overAct(false);
      else togglePause();
    }
  }
  pad0.u=u;pad0.d=d;pad0.l=l;pad0.r=rt;pad0.a=a;pad0.b=bb;pad0.s=st;
}
