'use strict';
function rankOf(v){let r=RANKS[0];for(let i=0;i<RANKS.length;i++)if(v>=RANKS[i][0])r=RANKS[i];return r;}
function vib(ms){
  const nav=window.navigator;
  if(cfg.vib&&nav&&nav.vibrate)nav.vibrate(ms);
}
function wrapC(c){return c<0?COLS-1:(c>=COLS?0:c);}
function dirIdx(dx,dy){return dy<0?0:(dx<0?1:(dy>0?2:3));}
function floodOK(){
  seen.fill(0);
  let first=-1,total=0;
  for(let k=0;k<COLS*ROWS;k++){
    if(T[k]===0&&GT[k]===0){total++;if(first<0)first=k;}
  }
  let n=0,sp=0;
  stk[sp++]=first;
  seen[first]=1;
  while(sp>0){
    const k=stk[--sp];
    n++;
    const c=k%COLS,r=(k/COLS)|0;
    for(let i=0;i<4;i++){
      const nr=r+DY[i];
      if(nr<0||nr>=ROWS)continue;
      const nk=nr*COLS+wrapC(c+DX[i]);
      if(T[nk]===0&&GT[nk]===0&&seen[nk]===0){seen[nk]=1;stk[sp++]=nk;}
    }
  }
  return n===total;
}
function pickGates(){
  GT.fill(0);
  gates=[];
  if(level<2)return;
  let seed=(mazeIdx+1)*7919+level*104729;
  const cand=[];
  for(let r=1;r<ROWS-1;r++){
    if(r>=9&&r<=13)continue;
    for(let c=1;c<=9;c++){
      const k=r*COLS+c;
      if(T[k]!==0)continue;
      const u=open(c,r-1),d=open(c,r+1),l=open(c-1,r),rt=open(c+1,r);
      const n=(u?1:0)+(d?1:0)+(l?1:0)+(rt?1:0);
      if(n===2&&((u&&d)||(l&&rt)))cand.push(k);
    }
  }
  for(let i=cand.length-1;i>0;i--){
    seed=(seed*1103515245+12345)&0x7fffffff;
    const j=seed%(i+1);
    const t=cand[i];cand[i]=cand[j];cand[j]=t;
  }
  const want=Math.min(3,1+((level-2)>>1));
  let count=0;
  for(let i=0;i<cand.length&&count<want;i++){
    const k=cand[i];
    const c=k%COLS,r=(k/COLS)|0;
    const mk=r*COLS+(COLS-1-c);
    if(T[mk]!==0||GT[k]===1||GT[mk]===1)continue;
    GT[k]=1;
    GT[mk]=1;
    if(floodOK()){gates.push(k,mk);count++;}
    else{GT[k]=0;GT[mk]=0;}
  }
}
function gateFree(){
  if(onGate(pl))return false;
  for(let i=0;i<4;i++){
    const g=ghosts[i];
    if((g.state==='normal'||g.state==='eaten')&&onGate(g))return false;
  }
  return true;
}
function updateGates(dt){
  if(gates.length===0)return;
  gateT-=dt;
  if(gatePhase===0){
    if(gateT<=0){gatePhase=1;gateT=1.4;SFX.gateWarn();}
  }else if(gatePhase===1){
    if(gateT<=0){
      if(gateFree()){gatePhase=2;gateClosed=true;gateT=5;SFX.gateClose();shakeT=Math.max(shakeT,0.12);}
      else gateT=0.15;
    }
  }else if(gateT<=0){
    gatePhase=0;
    gateClosed=false;
    gateT=9;
  }
}
function newCv(w,h){
  const c=document.createElement('canvas');
  c.width=w;
  c.height=h;
  return c;
}
function rot(src,d){
  if(d===3)return src;
  const c=newCv(src.width,src.height);
  const g=c.getContext('2d');
  g.translate(c.width/2,c.height/2);
  if(d===1)g.scale(-1,1);
  else g.rotate(d===0?-Math.PI/2:Math.PI/2);
  g.drawImage(src,-src.width/2,-src.height/2);
  return c;
}
function playerRows(frame){
  const g=[];
  for(let y=0;y<13;y++){
    const r=[];
    for(let x=0;x<13;x++){
      const dx=x-6,dy=y-6;
      r.push(dx*dx+dy*dy<=38?'b':'.');
    }
    g.push(r);
  }
  const hl=[[3,3],[4,3],[3,4],[4,2],[5,2]];
  for(let i=0;i<hl.length;i++){
    if(g[hl[i][1]][hl[i][0]]==='b')g[hl[i][1]][hl[i][0]]='h';
  }
  g[2][8]='w';g[2][9]='w';g[3][8]='w';g[3][9]='p';
  if(frame===0){
    for(let x=8;x<13;x++)if(g[7][x]==='b')g[7][x]='k';
  }else if(frame===1){
    for(let y=6;y<=8;y++)for(let x=8;x<13;x++)g[y][x]='.';
  }else{
    for(let y=5;y<=9;y++)for(let x=7;x<13;x++)g[y][x]='.';
  }
  return g;
}
function frightRows(leg,flash){
  const g=GBODY.concat(GLEG[leg]).map(function(s){return s.split('');});
  for(let y=0;y<13;y++)for(let x=0;x<13;x++)if(g[y][x]==='#')g[y][x]=flash?'W':'B';
  const f=[[3,4],[4,4],[3,5],[4,5],[8,4],[9,4],[8,5],[9,5]];
  for(let i=0;i<f.length;i++)g[f[i][1]][f[i][0]]='f';
  const a=[2,4,6,8,10],b=[3,5,7,9];
  for(let i=0;i<a.length;i++)g[8][a[i]]='f';
  for(let i=0;i<b.length;i++)g[9][b[i]]='f';
  return g;
}
function eyeRows(look){
  const g=[];
  for(let y=0;y<13;y++){
    const r=[];
    for(let x=0;x<13;x++)r.push('.');
    g.push(r);
  }
  const lx=LOOK[look][0],ly=LOOK[look][1];
  const ex=[2,8];
  for(let i=0;i<2;i++){
    for(let y=5;y<=7;y++)for(let x=ex[i];x<ex[i]+3;x++)g[y][x]='w';
    g[6+ly][ex[i]+1+lx]='u';
  }
  return g;
}
function buildCache(color,fill){
  const c=newCv(Math.ceil(mw*dpr),Math.ceil(mh*dpr));
  const g=c.getContext('2d');
  g.scale(dpr,dpr);
  g.fillStyle=fill;
  for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++)if(T[r*COLS+q]===1)g.fillRect(q*cell,r*cell,cell,cell);
  g.beginPath();
  for(let r=0;r<ROWS;r++){
    for(let q=0;q<COLS;q++){
      if(T[r*COLS+q]!==1)continue;
      const x=q*cell,y=r*cell;
      if(r>0&&T[(r-1)*COLS+q]!==1){g.moveTo(x,y);g.lineTo(x+cell,y);}
      if(r<ROWS-1&&T[(r+1)*COLS+q]!==1){g.moveTo(x,y+cell);g.lineTo(x+cell,y+cell);}
      if(q>0&&T[r*COLS+q-1]!==1){g.moveTo(x,y);g.lineTo(x,y+cell);}
      if(q<COLS-1&&T[r*COLS+q+1]!==1){g.moveTo(x+cell,y);g.lineTo(x+cell,y+cell);}
    }
  }
  g.lineCap='round';
  g.lineJoin='round';
  g.strokeStyle=color;
  g.shadowColor=color;
  g.shadowBlur=cell*0.8*dpr;
  g.lineWidth=Math.max(2,cell*0.2);
  g.stroke();
  g.shadowBlur=0;
  g.strokeStyle='rgba(255,255,255,0.78)';
  g.lineWidth=Math.max(1,cell*0.07);
  g.stroke();
  g.beginPath();
  for(let r=0;r<ROWS;r++){
    for(let q=0;q<COLS;q++){
      if(T[r*COLS+q]!==2)continue;
      g.moveTo(q*cell,r*cell+cell*0.5);
      g.lineTo(q*cell+cell,r*cell+cell*0.5);
    }
  }
  g.strokeStyle='#ff9bd8';
  g.shadowColor='#ff9bd8';
  g.shadowBlur=cell*0.5*dpr;
  g.lineWidth=Math.max(2,cell*0.16);
  g.stroke();
  return c;
}
function buildCaches(){
  const m=MAZES[mazeIdx];
  cacheN=artOk?artCache(m.color,false):buildCache(m.color,m.fill);
  cacheW=artOk?artCache(m.color,true):buildCache('#ffffff','#1b1b2e');
}
function snap(v){return Math.round(v*dpr)/dpr;}
function readInsets(){
  if(!saEl)return;
  const s=getComputedStyle(saEl);
  SL=parseFloat(s.paddingLeft)||0;
  ST=parseFloat(s.paddingTop)||0;
  SR=parseFloat(s.paddingRight)||0;
  SB=parseFloat(s.paddingBottom)||0;
}
function calcDpr(){
  const d=window.devicePixelRatio||1;
  let v;
  if(cfg.q===1)v=Math.max(3,Math.min(d*1.5,4));
  else if(cfg.q===2)v=Math.max(1,Math.min(d,2));
  else v=Math.max(2,Math.min(d,3));
  const cap=16000000;
  if(W*H*v*v>cap)v=Math.max(1,Math.sqrt(cap/(W*H)));
  return v;
}
function ctlKind(){
  if(cfg.ctrl===1)return 0;
  if(cfg.ctrl===2)return 1;
  if(cfg.ctrl===3)return 2;
  return touchDev?1:0;
}
function addScore(n){
  score+=n;
  if(score>hi)hi=score;
  if(!extra&&score>=10000){extra=true;lives++;SFX.life();}
}
function resetModes(){
  const sc=Math.max(2.5,7-0.8*(level-1));
  const sc2=Math.max(2,sc-2);
  modeSeq=[sc,20,sc,20,sc2,20,sc2,1e9];
  mode=0;
  modeIdx=0;
  modeT=0;
  frightT=0;
  chain=0;
  hitStop=0;
}
function resetActors(){
  pl.c=startC;
  pl.r=startR;
  pl.t=0;
  pl.dx=open(startC-1,startR)?-1:0;
  pl.dy=0;
  pl.wx=pl.dx;
  pl.wy=0;
  wExp=1e9;
  pl.fx=-1;
  pl.fy=0;
  const sc=Math.max(0.4,1-0.1*(level-1));
  const rel=[0,1.2,4,7.5];
  const hx=[10,10,9,11];
  for(let i=0;i<4;i++){
    const g=ghosts[i];
    g.id=i;
    g.fright=false;
    g.rev=false;
    g.t=0;
    if(i===0){
      g.state='normal';
      g.c=10;
      g.r=9;
      g.dx=-1;
      g.dy=0;
      g.x=10;
      g.y=9;
    }else{
      g.state='house';
      g.x=hx[i];
      g.y=11;
      g.c=hx[i];
      g.r=11;
      g.dx=0;
      g.dy=0;
      g.release=rel[i]*sc;
    }
  }
  plx=pl.c;
  ply=pl.r;
  ptC=pl.c;
  ptR=pl.r;
  invT=1.2;
  dashT=0;
}
function endFever(){
  fever=false;
  frightT=0;
  for(let i=0;i<4;i++)ghosts[i].fright=false;
  state='clear';
  stateT=0;
  SFX.clear();
}
function checkAch(){
  for(let i=0;i<ACH.length;i++){
    if(!cs.ach[i]&&ACH[i].t()){
      cs.ach[i]=1;
      toasts.push({s:ACH[i].n,t:3.2});
      SFX.life();
    }
  }
}
function tryFs(){
  if(!touchDev||!cfg.afs||document.fullscreenElement)return;
  const el=document.documentElement;
  try{if(el.requestFullscreen)el.requestFullscreen().catch(function(){});}catch(e){}
}
function finishGame(){
  newBest=score>0&&score>bestAtStart;
  if(hi>his[cfg.mode])his[cfg.mode]=hi;
  if(level>lvB[cfg.mode])lvB[cfg.mode]=level;
  cs.ck=null;
  checkAch();
  save();
}
function reverse(a){
  if(a.dx===0&&a.dy===0)return;
  a.c=wrapC(a.c+a.dx);
  a.r+=a.dy;
  a.dx=-a.dx;
  a.dy=-a.dy;
  a.t=1-a.t;
}
function advance(a,dist,decide){
  let guard=0;
  while(dist>0&&guard++<10){
    if(a.dx===0&&a.dy===0){
      decide(a);
      if(a.dx===0&&a.dy===0)return;
    }
    const rem=1-a.t;
    if(dist<rem){a.t+=dist;return;}
    dist-=rem;
    a.c=wrapC(a.c+a.dx);
    a.r+=a.dy;
    a.t=0;
    if(a.onTile(a))return;
    decide(a);
  }
}
function decidePlayer(p){
  if((p.wx||p.wy)&&(p!==pl||clock<=wExp)&&open(p.c+p.wx,p.r+p.wy)){p.dx=p.wx;p.dy=p.wy;return;}
  if(!open(p.c+p.dx,p.r+p.dy)){p.dx=0;p.dy=0;}
}
function checkFruit(){
  if(eatenDots===fruitTh[0]||eatenDots===fruitTh[1])fruit={type:Math.min(level-1,7),t:10};
}
function cheerSay(t,col,bonus){
  cheer.s=t+'  +'+bonus;
  cheer.col=col;
  cheer.t=1.7;
  addScore(bonus);
  SFX.cheer();
  vib(18);
  spawnParts(plx,ply,col,14);
}
function eatAt(k){
  const d=D[k];
  if(d===0)return;
  D[k]=0;
  dotsLeft--;
  eatenDots++;
  statDots++;
  cs.dots++;
  if(MS[statDots])cheerSay(MS[statDots][0],MS[statDots][1],MS[statDots][2]);
  if(MODES[cfg.mode].tm)timeLeft=Math.min(99,timeLeft+0.25);
  if(comboT>0)comboN++;else comboN=1;
  comboT=0.9;
  if(comboN>statCombo)statCombo=comboN;
  if(comboN===5||comboN%10===0)pops.push({x:plx,y:ply-1,s:'콤보 '+comboN,t:1,col:'#ffe14a'});
  const mult=Math.min(5,1+((comboN/10)|0));
  if(d===1){
    addScore(10*mult);
    dotSlow=0.04;
    if(clock-lastSfx>0.05){SFX.dot();lastSfx=clock;}
  }else{
    addScore(50*mult);
    if(k===fakeK){
      fakeK=-1;
      rageT=6;
      pops.push({x:plx,y:ply-1,s:'가짜 숙취해소제였다',t:1.6,col:'#ff5a6e'});
      SFX.womp();
      shakeT=Math.max(shakeT,0.3);
      flashR=0.5;
      vib(60);
    }else{
      SFX.pill();
      startFright();
      rings.push({x:plx,y:ply,t:0.6});
    }
  }
  checkFruit();
}
function magnet(){
  for(let dr=-3;dr<=3;dr++){
    const r=ptR+dr;
    if(r<0||r>=ROWS)continue;
    for(let dc=-3;dc<=3;dc++){
      if(dc*dc+dr*dr>10)continue;
      const c=ptC+dc;
      if(c<0||c>=COLS)continue;
      const k=r*COLS+c;
      if(D[k]===1)eatAt(k);
    }
  }
}
function gpos(g){
  if(g.state==='normal'||g.state==='eaten'){
    GP.x=g.c+g.dx*g.t;
    GP.y=g.r+g.dy*g.t;
  }else{
    GP.x=g.x;
    GP.y=g.y;
  }
  return GP;
}
function tryDash(){
  if(state!=='play'||hitStop>0||paused)return;
  if(dashCd>0||(pl.dx===0&&pl.dy===0))return;
  dashT=0.38;
  dashCd=DASH_CD;
  SFX.dash();
}
function applyPU(type){
  if(type===0)speedT=6;
  else if(type===1)shieldT=12;
  else if(type===2){freezeT=4;SFX.freeze();}
  else magnetT=7;
  SFX.power();
  pops.push({x:pu.c,y:pu.r,s:PU_NAME[type],t:1.1,col:'#ffe14a'});
  vib(15);
}
function playUpdate(dt){
  if(hitStop>0){hitStop-=dt;return;}
  cs.time+=dt;
  if(rageT>0)rageT-=dt;
  tauntCd-=dt;
  if(tauntCd<=0){
    tauntCd=4+Math.random()*4;
    const gi=(Math.random()*4)|0,gg=ghosts[gi];
    if(gg.state==='normal'||gg.fright){tauntId=gi;tauntT=2;tauntS=gg.fright?TAUNT_F[(Math.random()*TAUNT_F.length)|0]:TAUNT[(Math.random()*TAUNT.length)|0];}
  }
  if(tauntT>0)tauntT-=dt;
  achT-=dt;
  if(achT<=0){achT=0.5;checkAch();}
  if(MODES[cfg.mode].tm){
    timeLeft-=dt;
    if(timeLeft<=0){timeLeft=0;lives=1;killPlayer();return;}
  }
  if(comboT>0){comboT-=dt;if(comboT<=0)comboN=0;}
  if(speedT>0)speedT-=dt;
  if(shieldT>0)shieldT-=dt;
  if(freezeT>0)freezeT-=dt;
  if(magnetT>0)magnetT-=dt;
  if(dashT>0)dashT-=dt;
  if(dashCd>0)dashCd-=dt;
  if(invT>0)invT-=dt;
  if(dotSlow>0)dotSlow-=dt;
  if(fever){
    feverT-=dt;
    if(feverT<=0){endFever();return;}
    frightT=feverT;
    for(let i=0;i<4;i++)if(ghosts[i].state!=='eaten')ghosts[i].fright=true;
  }
  if(frightT>0){
    frightT-=dt;
    if(frightT<=0){
      frightT=0;
      for(let i=0;i<4;i++)ghosts[i].fright=false;
    }
  }else{
    modeT+=dt;
    if(modeT>=modeSeq[modeIdx]){
      modeT=0;
      modeIdx=Math.min(modeIdx+1,modeSeq.length-1);
      mode=modeIdx%2===0?0:1;
      for(let i=0;i<4;i++)if(ghosts[i].state==='normal')ghosts[i].rev=true;
    }
  }
  music(dt);
  if(!fever)updateGates(dt);
  if(!fever){
    if(pu===null){
      puT-=dt;
      if(puT<=0){spawnPU();puT=13+Math.random()*8;}
    }else{
      pu.t-=dt;
      if(pu.t<=0)pu=null;
    }
  }
  if((pl.dx||pl.dy)&&pl.wx===-pl.dx&&pl.wy===-pl.dy)reverse(pl);
  else if((pl.dx||pl.dy)&&pl.t>0&&pl.t<0.42&&(pl.wx||pl.wy)&&clock<=wExp&&pl.wx*pl.dx+pl.wy*pl.dy===0&&open(pl.c+pl.wx,pl.r+pl.wy)){
    pl.dx=pl.wx;
    pl.dy=pl.wy;
    pl.t=0;
  }
  let sp=pl.speed;
  if(speedT>0)sp*=1.4;
  if(dashT>0)sp*=2.2;
  if(frightT>0)sp*=1.08;
  if(dotSlow>0)sp*=0.96;
  advance(pl,sp*dt,decidePlayer);
  if(pl.dx||pl.dy){pl.fx=pl.dx;pl.fy=pl.dy;}
  plx=pl.c+pl.dx*pl.t;
  ply=pl.r+pl.dy*pl.t;
  const half=pl.t>0.5;
  ptC=wrapC(pl.c+(half?pl.dx:0));
  ptR=pl.r+(half?pl.dy:0);
  if(magnetT>0)magnet();
  if(dashT>0||speedT>0){
    parts.push({x:plx,y:ply,vx:0,vy:0,t:0.35,col:dashT>0?'#ffffff':'#ffe14a'});
  }
  if(!fever&&dotsLeft<=0){
    finishLevel();
    return;
  }
  if(pu!==null){
    const ex=pu.c-plx,ey=pu.r-ply;
    if(ex*ex+ey*ey<0.45){
      applyPU(pu.type);
      pu=null;
    }
  }
  for(let i=0;i<4;i++)updateGhost(ghosts[i],dt);
  for(let i=0;i<4;i++){
    const g=ghosts[i];
    if(g.state!=='normal')continue;
    const p=gpos(g);
    let ex=p.x-plx;
    const ey=p.y-ply;
    if(ex>COLS/2)ex-=COLS;
    else if(ex<-COLS/2)ex+=COLS;
    if(ex*ex+ey*ey>=0.36)continue;
    if(g.fright){
      eatGhost(g,p.x,p.y);
    }else{
      if(dashT>0||invT>0||freezeT>0)continue;
      if(shieldT>0){
        shieldT=0;
        invT=1.6;
        shakeT=0.25;
        SFX.shield();
        spawnParts(plx,ply,'#4de8ff',12);
        pops.push({x:plx,y:ply,s:'SHIELD!',t:1,col:'#4de8ff'});
        continue;
      }
      killPlayer();
      return;
    }
  }
  if(fruit!==null){
    fruit.t-=dt;
    const ex=FRUIT_X-plx,ey=FRUIT_Y-ply;
    if(ex*ex+ey*ey<0.4){
      const pts=FRUIT_PTS[fruit.type];
      addScore(pts);
      statFruit++;
      cs.fruit++;
      if(MODES[cfg.mode].tm)timeLeft=Math.min(99,timeLeft+3);
      pops.push({x:FRUIT_X,y:FRUIT_Y,s:String(pts),t:1.2,col:'#ffe14a'});
      SFX.fruit();
      fruit=null;
    }else if(fruit.t<=0){
      fruit=null;
    }
  }
}
function dyingUpdate(){
  if(!deathFx&&stateT>=0.5){deathFx=true;SFX.death();setTimeout(function(){if(state==='dying')SFX.laugh();},700);}
  if(!burstDone&&stateT>=1.7){burstDone=true;spawnParts(plx,ply,SKINS[cfg.skin].c,14);}
  if(stateT>=2.5){
    lives--;
    if(lives<=0){
      state='over';
      stateT=0;
      finishGame();
      SFX.over();
    }else{
      save();
      resetModes();
      resetActors();
      state='ready';
      stateT=0;
      readyDur=1.6;
    }
  }
}
function updateFx(dt){
  if(shakeT>0)shakeT-=dt;
  if(flashR>0)flashR-=dt;
  if(cheer.t>0)cheer.t-=dt;
  for(let i=rings.length-1;i>=0;i--){rings[i].t-=dt;if(rings[i].t<=0)rings.splice(i,1);}
  for(let i=pops.length-1;i>=0;i--){
    pops[i].t-=dt;
    pops[i].y-=dt*0.8;
    if(pops[i].t<=0)pops.splice(i,1);
  }
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];
    p.t-=dt;
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    if(p.t<=0)parts.splice(i,1);
  }
}
function update(dt){
  clock+=dt;
  stateT+=dt;
  updateFx(dt);
  if(state==='ready'){
    if(stateT>=readyDur){state='play';stateT=0;}
  }else if(state==='play'){
    playUpdate(dt);
  }else if(state==='dying'){
    dyingUpdate();
  }else if(state==='inter'){
    if(stateT>=4.6)nextLevel();
  }else if(state==='clear'){
    flashOn=Math.floor(stateT*5)%2===1;
    if(stateT>=2.4){
      flashOn=false;
      if(!feverDone&&level%3===0){
        startFever();
      }else{
        feverDone=false;
        if(level%3===2){state='inter';stateT=0;}
        else nextLevel();
      }
    }
  }
}
function plate(x,y,w,h,r,fill,stroke,lw){
  rr(x,y,w,h,r);
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1.5;ctx.stroke();}
}
function angerMark(x,y,s,col){
  ctx.strokeStyle=col;
  ctx.lineWidth=s*0.2;
  ctx.lineCap='round';
  for(let a=-1;a<=1;a+=2){
    for(let b=-1;b<=1;b+=2){
      ctx.beginPath();
      ctx.moveTo(x+a*s,y+b*s*0.22);
      ctx.quadraticCurveTo(x+a*s*0.36,y+b*s*0.36,x+a*s*0.22,y+b*s);
      ctx.stroke();
    }
  }
  ctx.lineCap='butt';
}
function banner(s,color,rows){
  const y=my+(rows+0.5)*cell;
  const fs=Math.max(14,cell*1.1);
  const w=fs*s.length*(s.charCodeAt(0)>255?1.05:0.75)+cell;
  plate(mx+mw/2-w/2,y-fs*0.85,w,fs*1.7,fs*0.4,'rgba(8,4,24,0.92)',color,2);
  text(s,mx+mw/2,y,fs,color,'center');
}
function overAct(retry){
  if(stateT<=0.8)return;
  if(retry)startGame(false);
  else toTitle();
}
function fmtTime(s){
  const m=Math.floor(s/60);
  if(m<60)return m+'분';
  return Math.floor(m/60)+'시간 '+(m%60)+'분';
}
function achCount(s){
  let n=0;
  for(let i=0;i<ACH.length;i++)if(s.ach[i])n++;
  return n;
}
function lab(it){return typeof it.l==='function'?it.l():it.l;}
function isAct(it){return it.t==='btn'||it.t==='tog'||it.t==='sld'||it.t==='cho'||it.t==='slot';}
function rowH(){return Math.max(touchDev?46:40,Math.min(56,Math.min(W,H)*0.095));}
function wrapLines(s,maxW,size){
  ctx.font=fontBold+Math.round(size)+'px '+FONT;
  const out=[];
  let line='',lastSp=-1;
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(ch==='\n'){out.push(line);line='';lastSp=-1;continue;}
    line+=ch;
    if(ch===' ')lastSp=line.length-1;
    if(ctx.measureText(line).width>maxW&&line.length>1){
      if(lastSp>0){
        out.push(line.slice(0,lastSp));
        line=line.slice(lastSp+1);
      }else{
        out.push(line.slice(0,-1));
        line=ch;
      }
      lastSp=-1;
    }
  }
  if(line)out.push(line);
  return out;
}
function askReset(fn){
  if(ui.confirm>0){ui.confirm=0;fn();}
  else ui.confirm=3;
}
function itemH(it,rh,w){
  if(it.t==='hdr')return rh*0.7;
  if(it.t==='slot')return rh*2.75;
  if(it.t==='sum')return rh*2.2;
  if(it.t==='row')return rh*1.25;
  if(it.t==='ico')return rh*1.2;
  if(it.t==='kv')return rh*0.85;
  if(it.t==='par'){
    const sz=rh*0.34;
    const s=lab(it);
    if(it.key!==s||it.cw!==w){it.lines=wrapLines(s,w-rh*0.6,sz);it.key=s;it.cw=w;}
    return it.lines.length*sz*1.5+rh*0.3;
  }
  return it.big?rh*(it.dock?1.5:1.25):rh;
}
function triPath(cx,cy,r,d){
  const tx=DX[d],ty=DY[d];
  const px=-ty,py=tx;
  ctx.beginPath();
  ctx.moveTo(cx+tx*r,cy+ty*r);
  ctx.lineTo(cx-tx*r*0.6+px*r*0.8,cy-ty*r*0.6+py*r*0.8);
  ctx.lineTo(cx-tx*r*0.6-px*r*0.8,cy-ty*r*0.6-py*r*0.8);
  ctx.closePath();
}
function setWant(i,ttl){
  pl.wx=DX[i];
  pl.wy=DY[i];
  wExp=ttl?clock+ttl:1e9;
  if(state==='ready'&&stateT>0.5){state='play';stateT=0;}
}
function togglePause(){
  if(state==='title'||state==='over')return;
  paused=!paused;
  if(paused){
    ui.stack=[];
    uiOpen('pause',false);
    ctlRelease();
  }
}
function ctlDir(x,y){
  const dx=x-ctl.sx,dy=y-ctl.sy;
  const d=Math.sqrt(dx*dx+dy*dy);
  if(ctl.kind===1){
    const lim=ctl.R*0.6;
    const k=d>lim?lim/d:1;
    ctl.kx=ctl.sx+dx*k;
    ctl.ky=ctl.sy+dy*k;
  }
  if(d<ctl.R*(ctl.kind===1?0.28:0.2))return;
  const ax=Math.abs(dx),ay=Math.abs(dy);
  let horiz=ax>ay;
  if(ctl.dir>=0){
    const ch=(ctl.dir&1)===1;
    if(ch&&ax>=ay*0.75)horiz=true;
    else if(!ch&&ay>=ax*0.75)horiz=false;
  }
  if(horiz)ctl.dir=dx>0?3:1;
  else ctl.dir=dy>0?2:0;
  setWant(ctl.dir);
}
function ctlRelease(){
  ctl.kx=ctl.sx;
  ctl.ky=ctl.sy;
  ctl.dir=-1;
  ctl.id=-1;
}
function itemAct(it,dir){
  if(it.t==='btn'||it.t==='slot'){SFX.tick();it.a();}
  else if(it.t==='tog'){it.s(!it.g());SFX.tick();save();}
  else if(it.t==='cho'){it.s(dir);SFX.tick();save();}
  else if(it.t==='sld'){it.s(Math.max(0,Math.min(1,it.g()+dir*0.1)));SFX.tick();save();}
}
function itemAt(x,y){
  const v=ui.v;
  if(x<v.x||x>v.x+v.w||y<v.y||y>v.y+v.h)return null;
  const vh=ui.vh||v.h;
  for(let i=0;i<ui.list.length;i++){
    const it=ui.list[i];
    if(!isAct(it)||y<it.y||y>it.y+it.h)continue;
    if(it.dock||y<=v.y+vh)return it;
  }
  return null;
}
function sldSet(it,x){
  const x0=it.x+it.w*0.5,x1=it.x+it.w-it.h*0.4;
  it.s(Math.max(0,Math.min(1,(x-x0)/(x1-x0))));
}
function endPt(e,cancel){
  const p=ptrs.get(e.pointerId);
  if(!p)return;
  ptrs.delete(e.pointerId);
  if(p.role==='ui'){
    if(cancel)ui.drag=false;
    else uiUp(p,e.clientX,e.clientY);
  }else if(p.role==='stick'){
    ctlRelease();
  }else if(p.role==='swipe'&&!p.moved&&!cancel){
    tap(p.sx,p.sy);
  }
}
function frame(ts){
  const dt=Math.min(0.05,(ts-last)/1000||0);
  last=ts;
  uiClock+=dt;
  fpsN++;
  fpsT+=dt;
  if(fpsT>=0.5){fpsV=Math.round(fpsN/fpsT);fpsN=0;fpsT=0;}
  for(let i=toasts.length-1;i>=0;i--){
    toasts[i].t-=dt;
    if(toasts[i].t<=0)toasts.splice(i,1);
  }
  pollPad();
  if(menuActive())uiUpdate(dt);
  if(!paused){
    let rem=dt;
    while(rem>0){
      const s=Math.min(rem,1/60);
      update(s);
      rem-=s;
    }
  }
  render();
  requestAnimationFrame(frame);
}
function applyVol(){
  if(gS)gS.gain.value=cfg.sv;
  if(gM)gM.gain.value=cfg.mv;
}
function initAudio(){
  if(ac){if(ac.state==='suspended')ac.resume();return;}
  const A=window.AudioContext||window.webkitAudioContext;
  if(!A)return;
  ac=new A();
  mg=ac.createGain();
  mg.gain.value=0.22;
  mg.connect(ac.destination);
  gS=ac.createGain();
  gM=ac.createGain();
  gS.connect(mg);
  gM.connect(mg);
  applyVol();
}
function tone(f,d,type,v,delay,slide,mus){
  if(!ac||muted||(mus?!cfg.music:!cfg.sfx))return;
  const t=ac.currentTime+(delay||0);
  const o=ac.createOscillator();
  const g=ac.createGain();
  o.type=type||'square';
  o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+d);
  g.gain.setValueAtTime(v||0.3,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+d);
  o.connect(g);
  g.connect(mus?gM:gS);
  o.start(t);
  o.stop(t+d+0.03);
}
function music(dt){
  if(!ac||muted||!cfg.music)return;
  const prog=dotsTotal>0?1-dotsLeft/dotsTotal:0;
  const sd=(fever?0.11:0.17)*(1-0.3*prog);
  musT+=dt;
  if(musT<sd)return;
  musT-=sd;
  const i=musStep&15;
  const b=BASSN[i]*(frightT>0?1.5:1);
  tone(b,sd*1.6,'triangle',0.16,0,0,true);
  if(i&1)tone(b*4*ARP[(i>>1)&3],sd*0.9,'square',0.045,0,0,true);
  if(frightT>0&&i%4===2)tone(900,0.05,'square',0.035,0,0,true);
  musStep++;
}
function nextLevel(){
  level++;
  if(level>lvB[cfg.mode])lvB[cfg.mode]=level;
  startLevel();
}
function finishLevel(){
  state='clear';
  stateT=0;
  SFX.clear();
  for(let i=0;i<8;i++)spawnParts(2+Math.random()*17,3+Math.random()*10,['#ff3df2','#c8ff2e','#2de2ff','#ffe14a'][i&3],8);
  if(MODES[cfg.mode].tm)timeLeft=Math.min(99,timeLeft+10);
  if(!diedThisLevel){
    sess.clean=1;
    addScore(1000);
    pops.push({x:10,y:13,s:'무사 귀가 +1000',t:2,col:'#c8ff2e'});
  }
}
function putTile(img,x,y){
  const w=img.width/dpr,h=img.height/dpr;
  const px=snap(mx+(x+0.5)*cell-w/2),py=snap(my+(y+0.5)*cell-h/2);
  ctx.drawImage(img,px,py,w,h);
  if(x<0.8)ctx.drawImage(img,px+mw,py,w,h);
  else if(x>COLS-1.8)ctx.drawImage(img,px-mw,py,w,h);
}
function tilePx(x,y){
  TPX.x=mx+(x+0.5)*cell;
  TPX.y=my+(y+0.5)*cell;
  return TPX;
}
function killPlayer(){
  state='dying';
  stateT=0;
  deathFx=false;
  burstDone=false;
  diedThisLevel=true;
  comboN=0;
  comboT=0;
  speedT=0;shieldT=0;freezeT=0;magnetT=0;dashT=0;
  shakeT=0.4;
  vib(220);
  roastS=ROAST[(Math.random()*ROAST.length)|0];
  flashR=0.4;
}
function hitDash(x,y){
  const dx=x-ctl.bx,dy=y-ctl.by;
  const r=ctl.br*1.5;
  return dx*dx+dy*dy<=r*r;
}
