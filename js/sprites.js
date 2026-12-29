'use strict';
function bakeArt(key,box,size,glow,blur){
  const s=Math.max(2,Math.round(cell*dpr*box));
  const c=newCv(s,s);
  const g=c.getContext('2d');
  const d=cell*dpr*size;
  g.imageSmoothingQuality='high';
  g.shadowColor=glow;
  g.shadowBlur=cell*dpr*blur;
  g.drawImage(art[key],(s-d)/2,(s-d)/2,d,d);
  return c;
}
function artSprites(){
  const sk=SKINS[cfg.skin].c;
  const right=[0,1,2].map(function(f){return bakeArt('p'+cfg.skin+'_'+f,1.8,1.75,sk,0.3);});
  spr.p=[];
  for(let d=0;d<4;d++)spr.p.push(right.map(function(c){return d===1?rot(c,d):c;}));
  spr.g=GCOL.map(function(col,id){
    return [0,1].map(function(leg){
      return [0,1,2,3,4].map(function(lk){return bakeArt('g'+id+'_'+leg+'_'+lk,1.8,1.75,col,0.3);});
    });
  });
  spr.f=[0,1].map(function(fl){
    return [0,1].map(function(leg){return bakeArt('f'+fl+'_'+leg,1.8,1.75,fl?'#ffffff':'#2b44ff',0.35);});
  });
  spr.e=[0,1,2,3,4].map(function(lk){return bakeArt('e'+lk,1.8,1.75,'#9fc4ff',0.25);});
  spr.fr=FM.map(function(f,i){return bakeArt('fr'+i,1.8,1.55,f.glow,0.3);});
  spr.pu=PU_M.map(function(f,i){return bakeArt('pu'+i,1.8,1.55,f.glow,0.45);});
  spr.dot=bakeArt('dot',0.7,0.34,'#ffd27a',0.2);
  spr.pill=bakeArt('pill',1.6,0.9,'#ff7ab0',0.4);
  spr.life=right[1];
}
function artCache(color,flash){
  const c=newCv(Math.ceil(mw*dpr),Math.ceil(mh*dpr));
  const g=c.getContext('2d');
  g.imageSmoothingQuality='high';
  g.shadowColor=color;
  g.shadowBlur=cell*0.45*dpr;
  g.drawImage(art['maze'+mazeIdx],0,0,mw*dpr,mh*dpr);
  g.shadowBlur=0;
  if(flash){
    g.globalCompositeOperation='source-atop';
    g.fillStyle='rgba(255,255,255,0.65)';
    g.fillRect(0,0,c.width,c.height);
    g.globalCompositeOperation='source-over';
  }
  g.scale(dpr,dpr);
  g.fillStyle='#ff9bd8';
  g.shadowColor='#ff9bd8';
  g.shadowBlur=cell*0.5*dpr;
  for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++)if(T[r*COLS+q]===2)g.fillRect(q*cell,r*cell+cell*0.42,cell,Math.max(2,cell*0.16));
  g.globalCompositeOperation='destination-over';
  g.shadowBlur=0;
  g.fillStyle='rgba(5,3,15,0.82)';
  g.fillRect(0,0,mw,mh);
  return c;
}
function bakeGrid(rows,pal,s,pad,glow,blur){
  const h=rows.length,w=rows[0].length;
  const c=newCv(w*s+pad*2,h*s+pad*2);
  const g=c.getContext('2d');
  g.shadowColor=glow;
  g.shadowBlur=blur;
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      if(!pal[rows[y][x]])continue;
      g.fillStyle=glow;
      g.fillRect(pad+x*s,pad+y*s,s,s);
    }
  }
  g.shadowBlur=0;
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      const col=pal[rows[y][x]];
      if(!col)continue;
      g.fillStyle=col;
      g.fillRect(pad+x*s,pad+y*s,s,s);
    }
  }
  return c;
}
function bakeCircle(rad,color,blur){
  const pad=Math.ceil(blur)+2;
  const s=Math.ceil((rad+pad)*2*dpr);
  const c=newCv(s,s);
  const g=c.getContext('2d');
  g.shadowColor=color;
  g.shadowBlur=blur*dpr;
  g.fillStyle=color;
  g.beginPath();
  g.arc(s/2,s/2,rad*dpr,0,6.2832);
  g.fill();
  return c;
}
function bakeSprites(){
  const s=Math.max(1,Math.round(cell*dpr*1.0/13));
  const pad=Math.round(cell*dpr*0.4);
  const blur=pad*0.9;
  const sk=SKINS[cfg.skin];
  const PP={b:sk.c,h:sk.h,w:'#ffffff',p:'#1a0b3a',k:'#4a2200'};
  const frames=[0,1,2].map(function(f){return bakeGrid(playerRows(f),PP,s,pad,sk.c,blur);});
  spr.p=[];
  for(let d=0;d<4;d++)spr.p.push(frames.map(function(c){return rot(c,d);}));
  spr.g=[];
  for(let id=0;id<4;id++){
    const pal={'#':GCOL[id],v:'#0a0420',w:'#ffffff'};
    const legs=[];
    for(let leg=0;leg<2;leg++){
      const looks=[];
      for(let lk=0;lk<5;lk++)looks.push(bakeGrid(ghostRows(leg,lk),pal,s,pad,GCOL[id],blur));
      legs.push(looks);
    }
    spr.g.push(legs);
  }
  spr.f=[];
  for(let fl=0;fl<2;fl++){
    const pal=fl?{W:'#f4f4ff',f:'#ff3355'}:{B:'#2b44ff',f:'#ffd3f1'};
    const legs=[];
    for(let leg=0;leg<2;leg++)legs.push(bakeGrid(frightRows(leg,fl),pal,s,pad,fl?'#ffffff':'#2b44ff',blur));
    spr.f.push(legs);
  }
  spr.e=[];
  for(let lk=0;lk<5;lk++)spr.e.push(bakeGrid(eyeRows(lk),{w:'#eaf4ff',u:'#2255ff'},s,pad,'#9fc4ff',blur*0.7));
  const s2=Math.max(1,Math.round(cell*dpr*1.0/9));
  spr.fr=FM.map(function(f){return bakeGrid(f.rows,PAL,s2,pad,f.glow,blur*0.8);});
  spr.pu=PU_M.map(function(f){return bakeGrid(f.rows,PAL,s2,pad,f.glow,blur*0.9);});
  spr.dot=bakeCircle(cell*0.1,'#ffe8c2',cell*0.22);
  spr.pill=bakeCircle(cell*0.27,'#ffffff',cell*0.45);
  spr.life=frames[1];
  if(artOk)artSprites();
}
function bakeCrt(){
  const w=Math.ceil(W*dpr),h=Math.ceil(H*dpr);
  crtCv=newCv(w,h);
  const g=crtCv.getContext('2d');
  g.fillStyle='rgba(0,0,0,0.1)';
  const step=Math.max(3,Math.round(3*dpr));
  const th=Math.max(1,Math.round(dpr));
  for(let y=0;y<h;y+=step)g.fillRect(0,y,w,th);
  const gr=g.createRadialGradient(w/2,h/2,Math.min(w,h)*0.35,w/2,h/2,Math.max(w,h)*0.75);
  gr.addColorStop(0,'rgba(0,0,0,0)');
  gr.addColorStop(1,'rgba(0,0,0,0.4)');
  g.fillStyle=gr;
  g.fillRect(0,0,w,h);
}
function startLevel(){
  loadMaze((level-1)%MAZES.length);
  gateClosed=false;
  gatePhase=0;
  gateT=8;
  pickGates();
  buildCaches();
  ghostBase=6*Math.min(1.6,1+0.07*(level-1))*MODES[cfg.mode].gm*(level===1?0.88:1);
  pl.speed=7.2*Math.min(1.3,1+0.025*(level-1));
  fever=false;
  resetModes();
  resetActors();
  pops=[];
  parts=[];
  rings=[];
  rageT=0;tauntT=0;tauntCd=3;
  fakeK=-1;
  {let n=0;for(let i=0;i<D.length;i++)if(D[i]===2&&Math.random()*(++n)<1)fakeK=i;}
  pu=null;
  puT=9;
  speedT=0;shieldT=0;freezeT=0;magnetT=0;dashCd=0;
  comboN=0;comboT=0;
  cheer.t=0;
  if(level===1&&!MODES[cfg.mode].tm){shieldT=7;puT=3;pops.push({x:startC,y:startR-1.6,s:'시작 보호막 적용',t:2.4,col:'#4de8ff'});}
  diedThisLevel=false;
  cs.ck=level>1?{mode:cfg.mode,level:level,score:score,lives:lives,time:timeLeft}:null;
  save();
  state='ready';
  stateT=0;
  readyDur=level===1?2.6:1.8;
}
function startFever(){
  fever=true;
  sess.fever=1;
  feverT=14;
  feverDone=true;
  D.fill(0);
  dotsLeft=0;
  fruit=null;
  pu=null;
  gateClosed=false;
  gatePhase=0;
  gateT=999;
  speedT=0;shieldT=0;freezeT=0;magnetT=0;
  resetModes();
  resetActors();
  const rel=[0,0.4,0.8,1.2];
  for(let i=1;i<4;i++)ghosts[i].release=rel[i];
  state='ready';
  stateT=0;
  readyDur=1.9;
  SFX.fever();
}
function startGame(cont){
  initAudio();
  tryFs();
  const ck=cont&&cs.ck?cs.ck:null;
  cs.used=true;
  if(ck){
    cfg.mode=ck.mode;
  }
  cs.mode=cfg.mode;
  cs.skin=cfg.skin;
  score=ck?ck.score:0;
  lives=ck?ck.lives:MODES[cfg.mode].lives;
  hi=his[cfg.mode];
  bestAtStart=hi;
  level=ck?ck.level:1;
  extra=ck?ck.score>=10000:false;
  timeLeft=MODES[cfg.mode].tm?(ck?ck.time:120):0;
  paused=false;
  feverDone=false;
  statDots=0;statGhosts=0;statCombo=0;statFruit=0;
  sess.chain4=0;sess.fever=0;sess.clean=0;
  newBest=false;
  musStep=0;
  cs.plays++;
  startLevel();
  SFX.start();
}
function startFright(){
  frightT=Math.max(1.5,8-(level-1)*0.9);
  chain=0;
  for(let i=0;i<4;i++){
    const g=ghosts[i];
    if(g.state!=='eaten'){
      g.fright=true;
      if(g.state==='normal')g.rev=true;
    }
  }
}
function spawnParts(x,y,col,n){
  if(!cfg.fx)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*6.2832,v=2+Math.random()*4;
    parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0.7,col:col});
  }
}
function putImg(img,x,y,k){
  const w=img.width/dpr*k,h=img.height/dpr*k;
  ctx.drawImage(img,snap(x-w/2),snap(y-h/2),w,h);
}
function ghostImg(g){
  if(g.state==='eaten'||g.state==='enter'){
    const look=g.state==='enter'?2:(g.dx||g.dy?dirIdx(g.dx,g.dy):4);
    return spr.e[look];
  }
  const leg=Math.floor(clock*8)%2;
  if(g.fright){
    const fl=frightT<2.2&&Math.floor(clock*6)%2===1?1:0;
    return spr.f[fl][leg];
  }
  let look=4;
  if(g.state==='leave')look=Math.abs(g.x-10)>0.02?(g.x<10?3:1):0;
  else if(g.state==='normal'&&(g.dx||g.dy))look=dirIdx(g.dx,g.dy);
  return spr.g[g.id][leg][look];
}
function drawIcon(n,cx,cy,r,c){
  ctx.fillStyle=c;
  ctx.strokeStyle=c;
  ctx.lineWidth=Math.max(2,r*0.22);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.beginPath();
  if(n==='play'){
    ctx.moveTo(cx-r*0.6,cy-r);
    ctx.lineTo(cx+r*0.9,cy);
    ctx.lineTo(cx-r*0.6,cy+r);
    ctx.closePath();
    ctx.fill();
  }else if(n==='sword'){
    ctx.moveTo(cx-r*0.8,cy-r*0.8);
    ctx.lineTo(cx+r*0.8,cy+r*0.8);
    ctx.moveTo(cx+r*0.8,cy-r*0.8);
    ctx.lineTo(cx-r*0.8,cy+r*0.8);
    ctx.stroke();
  }else if(n==='gear'){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      ctx.moveTo(cx+Math.cos(a)*r*0.7,cy+Math.sin(a)*r*0.7);
      ctx.lineTo(cx+Math.cos(a)*r*1.05,cy+Math.sin(a)*r*1.05);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx,cy,r*0.68,0,6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx,cy,r*0.25,0,6.2832);
    ctx.fill();
  }else if(n==='trophy'){
    ctx.moveTo(cx-r*0.6,cy-r*0.8);
    ctx.lineTo(cx+r*0.6,cy-r*0.8);
    ctx.lineTo(cx+r*0.45,cy+r*0.1);
    ctx.quadraticCurveTo(cx,cy+r*0.6,cx-r*0.45,cy+r*0.1);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx-r*0.7,cy-r*0.4,r*0.3,Math.PI/2,Math.PI*1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx+r*0.7,cy-r*0.4,r*0.3,-Math.PI/2,Math.PI/2);
    ctx.stroke();
    ctx.fillRect(cx-r*0.08,cy+r*0.4,r*0.16,r*0.35);
    ctx.fillRect(cx-r*0.45,cy+r*0.72,r*0.9,r*0.22);
  }else if(n==='help'){
    text('?',cx,cy,r*2.1,c,'center',false);
  }else if(n==='home'){
    ctx.moveTo(cx-r,cy);
    ctx.lineTo(cx,cy-r*0.9);
    ctx.lineTo(cx+r,cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(cx-r*0.65,cy,r*1.3,r*0.9);
    ctx.stroke();
  }else if(n==='retry'){
    ctx.arc(cx,cy,r*0.8,-0.4,Math.PI*1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx+r*0.2,cy-r*1.25);
    ctx.lineTo(cx+r*0.95,cy-r*0.75);
    ctx.lineTo(cx+r*0.15,cy-r*0.35);
    ctx.closePath();
    ctx.fill();
  }else if(n==='bolt'){
    ctx.moveTo(cx+r*0.2,cy-r);
    ctx.lineTo(cx-r*0.6,cy+r*0.1);
    ctx.lineTo(cx-r*0.05,cy+r*0.1);
    ctx.lineTo(cx-r*0.25,cy+r);
    ctx.lineTo(cx+r*0.6,cy-r*0.2);
    ctx.lineTo(cx+r*0.05,cy-r*0.2);
    ctx.closePath();
    ctx.fill();
  }else if(n==='pause'){
    ctx.fillRect(cx-r*0.6,cy-r*0.8,r*0.45,r*1.6);
    ctx.fillRect(cx+r*0.15,cy-r*0.8,r*0.45,r*1.6);
  }else if(n==='dot'){
    ctx.arc(cx,cy,r*0.35,0,6.2832);
    ctx.fill();
  }else if(n==='pill'){
    ctx.shadowColor=c;
    ctx.shadowBlur=r*0.6*dpr;
    ctx.arc(cx,cy,r*0.7,0,6.2832);
    ctx.fill();
    ctx.shadowBlur=0;
  }else if(n==='stick'){
    ctx.arc(cx,cy,r,0,6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx,cy,r*0.45,0,6.2832);
    ctx.fill();
  }else if(n==='gate'){
    ctx.moveTo(cx-r*0.8,cy-r);
    ctx.lineTo(cx-r*0.8,cy+r);
    ctx.moveTo(cx+r*0.8,cy-r);
    ctx.lineTo(cx+r*0.8,cy+r);
    ctx.moveTo(cx-r*0.8,cy);
    ctx.lineTo(cx+r*0.8,cy);
    ctx.stroke();
  }else if(n==='star'){
    for(let i=0;i<10;i++){
      const a=-Math.PI/2+i*Math.PI/5,rr=i%2===0?r:r*0.45;
      if(i===0)ctx.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);
      else ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);
    }
    ctx.closePath();
    ctx.fill();
  }else if(n==='clock'){
    ctx.arc(cx,cy,r,0,6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx,cy-r*0.6);
    ctx.lineTo(cx,cy);
    ctx.lineTo(cx+r*0.45,cy+r*0.2);
    ctx.stroke();
  }
}
function sprIcon(img,cx,cy,sz){
  const w=img.width/dpr,h=img.height/dpr,k=sz/h;
  ctx.drawImage(img,snap(cx-w*k/2),snap(cy-sz/2),w*k,sz);
}
function icoI(name,col,n,d){
  return {t:'ico',n:n,d:d,dr:function(cx,cy,r){drawIcon(name,cx,cy,r,col);}};
}
function icoS(fn,n,d,col){
  return {t:'ico',n:n,d:d,col:col,dr:function(cx,cy,r){sprIcon(fn(),cx,cy,r*2.4);}};
}
