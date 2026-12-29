'use strict';
function ghostRows(leg,look){
  const g=GBODY.concat(GLEG[leg]).map(function(s){return s.split('');});
  const lx=LOOK[look][0],ly=LOOK[look][1];
  for(let y=4;y<=7;y++)for(let x=2;x<=10;x++)g[y][x]='v';
  for(let y=5+ly;y<=6+ly;y++){
    g[y][3+lx]='w';g[y][4+lx]='w';g[y][8+lx]='w';g[y][9+lx]='w';
  }
  return g;
}
function ghostTarget(g){
  if(mode===0){
    TG.x=SCT[g.id][0];
    TG.y=SCT[g.id][1];
    return TG;
  }
  if(g.id===0){
    TG.x=ptC;TG.y=ptR;
  }else if(g.id===1){
    TG.x=ptC+pl.fx*4;TG.y=ptR+pl.fy*4;
  }else if(g.id===2){
    const ax=ptC+pl.fx*2,ay=ptR+pl.fy*2;
    const b=ghosts[0];
    TG.x=ax*2-b.c;TG.y=ay*2-b.r;
  }else{
    const ex=g.c-ptC,ey=g.r-ptR;
    if(ex*ex+ey*ey>64){TG.x=ptC;TG.y=ptR;}
    else{TG.x=SCT[3][0];TG.y=SCT[3][1];}
  }
  return TG;
}
function decideGhost(g){
  let n=0,best=-1,bd=1e9;
  let tg=null;
  if(g.state==='eaten')tg=EYE;
  else if(!g.fright)tg=ghostTarget(g);
  for(let i=0;i<4;i++){
    const ddx=DX[i],ddy=DY[i];
    if((g.dx||g.dy)&&ddx===-g.dx&&ddy===-g.dy)continue;
    const nc=g.c+ddx,nr=g.r+ddy;
    if(!open(nc,nr))continue;
    opts[n++]=i;
    if(tg){
      const ex=wrapC(nc)-tg.x,ey=nr-tg.y;
      const dd=ex*ex+ey*ey;
      if(dd<bd){bd=dd;best=i;}
    }
  }
  if(n===0){g.dx=-g.dx;g.dy=-g.dy;return;}
  if(!tg)best=opts[(Math.random()*n)|0];
  g.dx=DX[best];
  g.dy=DY[best];
}
function ghostTile(g){
  if(g.state==='eaten'&&g.c===10&&g.r===9){
    g.state='enter';
    g.x=10;
    g.y=9;
    g.dx=0;
    g.dy=0;
    g.t=0;
    return true;
  }
  return false;
}
function ghostSpeed(g){
  if(g.state==='eaten')return 12;
  let s=ghostBase;
  if(rageT>0&&!g.fright)s*=1.3;
  if(g.fright)s*=0.52;
  else if(g.id===0){
    if(dotsLeft<=10)s*=1.2;
    else if(dotsLeft<=20)s*=1.1;
  }
  if(g.r===11&&(g.c<=5||g.c>=15))s*=0.6;
  return s;
}
function updateGhost(g,dt){
  if(g.state==='house'){
    g.release-=dt;
    if(g.release<=0)g.state='leave';
    return;
  }
  if(g.state==='leave'){
    const sp=4.5*dt;
    const off=10-g.x;
    if(Math.abs(off)>0.02){
      g.x+=Math.sign(off)*Math.min(sp,Math.abs(off));
    }else{
      g.x=10;
      g.y-=sp;
      if(g.y<=9){
        g.y=9;
        g.state='normal';
        g.c=10;
        g.r=9;
        g.t=0;
        g.dx=Math.random()<0.5?-1:1;
        g.dy=0;
      }
    }
    return;
  }
  if(g.state==='enter'){
    g.y+=7*dt;
    if(g.y>=11){
      g.y=11;
      g.state='house';
      g.release=0.5;
      g.fright=false;
    }
    return;
  }
  if(freezeT>0&&g.state==='normal')return;
  if(g.rev){reverse(g);g.rev=false;}
  advance(g,ghostSpeed(g)*dt,decideGhost);
}
function eatGhost(g,x,y){
  g.state='eaten';
  g.fright=false;
  if(chain===3)sess.chain4=1;
  const pts=200<<chain;
  chain=Math.min(chain+1,3);
  addScore(pts);
  statGhosts++;
  cs.ghosts++;
  if(MODES[cfg.mode].tm)timeLeft=Math.min(99,timeLeft+2);
  pops.push({x:x,y:y,s:String(pts),t:1,col:'#2de2ff'});
  spawnParts(x,y,GCOL[g.id],10);
  hitStop=0.35;
  shakeT=Math.max(shakeT,0.15);
  vib(30);
  SFX.ghost();
}
function spawnPU(){
  for(let tries=0;tries<50;tries++){
    const c=1+((Math.random()*(COLS-2))|0),r=1+((Math.random()*(ROWS-2))|0);
    const k=r*COLS+c;
    if(T[k]!==0||GT[k]===1)continue;
    if(r>=9&&r<=13)continue;
    const dx=c-pl.c,dy=r-pl.r;
    if(dx*dx+dy*dy<36)continue;
    pu={type:(Math.random()*4)|0,c:c,r:r,t:9};
    return;
  }
}
