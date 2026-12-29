'use strict';
function layoutCtl(){
  ctl.on=ctl.kind>0;
  if(!ctl.on)return;
  const sw=W-SL-SR;
  let R,xs,xd,y;
  if(portrait){
    R=Math.max(28,Math.min(ctlH*0.36*cfg.csz,sw*0.21*cfg.csz,ctlH*0.48));
    y=H-SB-ctlH*0.5;
    const a=Math.max(SL+R*1.3+6,SL+sw*0.25);
    const b=Math.min(W-SR-R*0.9-8,SL+sw*0.78);
    xs=cfg.lh?b:a;
    xd=cfg.lh?a:b;
  }else{
    const lw=mx-SL,rw=W-SR-mx-mw;
    R=Math.max(26,Math.min(Math.min(lw,rw)*0.36*cfg.csz,(H-ST-SB)*0.2*cfg.csz,Math.min(lw,rw)*0.46));
    y=H-SB-R*1.35-6;
    const a=SL+lw/2,b=mx+mw+rw/2;
    xs=cfg.lh?b:a;
    xd=cfg.lh?a:b;
  }
  xs=Math.max(SL+R+6,Math.min(W-SR-R-6,xs));
  xd=Math.max(SL+R*0.62+6,Math.min(W-SR-R*0.62-6,xd));
  ctl.R=R;
  ctl.sx=xs;ctl.sy=y;
  ctl.kx=xs;ctl.ky=y;
  ctl.bx=xd;ctl.by=y;
  ctl.br=R*0.62;
}
function layout(){
  readInsets();
  W=window.innerWidth;
  H=window.innerHeight;
  dpr=calcDpr();
  cv.width=Math.round(W*dpr);
  cv.height=Math.round(H*dpr);
  portrait=H>=W;
  bgG=null;
  ctl.kind=ctlKind();
  const sw=W-SL-SR,sh=H-ST-SB;
  let cs0;
  ctlH=0;
  if(portrait){
    const minCtl=ctl.kind>0?Math.min(sh*0.24,sw*0.5,200):0;
    cs0=Math.min(sw/COLS,(sh-6-minCtl)/(ROWS+6.8));
    if(ctl.kind>0){
      const used=Math.floor(cs0*dpr)/dpr*(ROWS+6.8);
      ctlH=Math.max(minCtl,Math.min(sh-6-used,sh*0.4)*0.9);
    }
  }else{
    const side=ctl.kind>0?Math.min(sw*0.27,250):Math.min(150,sw*0.2);
    cs0=Math.min((sw-side*2)/COLS,(sh-8)/ROWS);
  }
  cell=Math.max(8*dpr,Math.floor(cs0*dpr))/dpr;
  mw=cell*COLS;
  mh=cell*ROWS;
  mx=snap(SL+(sw-mw)/2);
  if(portrait){
    hudT=snap(cell*3.2);
    hudB=snap(cell*3.6);
    my=snap(ST+(sh-ctlH-(mh+hudT+hudB))/2+hudT);
  }else{
    hudT=0;
    hudB=0;
    my=snap(ST+(sh-mh)/2);
  }
  layoutCtl();
  stars=[];
  for(let i=0;i<60;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:0.3+Math.random()});
}
function relayout(){
  layout();
  bakeSprites();
  buildCaches();
  bakeCrt();
}
function initFont(){
  const f=document.fonts;
  if(f&&f.load){
    f.load('bold 20px "Noto Sans KR"','가나다라마바사아자차카타파하게임시작설정기록업적조작법도움말세이브슬롯이어하기').catch(function(){});
    f.load('20px "Black Han Sans"','열받는미로RAGEMAZE게임준비').catch(function(){});
  }
}
function rr(x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function text(s,x,y,size,color,align,glow,fam){
  ctx.font=(fam?'':fontBold)+Math.round(size)+'px '+(fam||FONT);
  ctx.textAlign=align||'left';
  ctx.textBaseline='middle';
  ctx.lineJoin='round';
  ctx.lineWidth=Math.max(2,size*0.2);
  ctx.strokeStyle='rgba(5,3,15,0.92)';
  ctx.shadowBlur=0;
  ctx.strokeText(s,x,y);
  if(glow!==false){ctx.shadowColor=glow||color;ctx.shadowBlur=size*0.4*dpr;}
  ctx.fillStyle=color;
  ctx.fillText(s,x,y);
  ctx.shadowBlur=0;
}
function drawGates(){
  if(gates.length===0)return;
  const blink=Math.floor(clock*12)%2===0;
  for(let i=0;i<gates.length;i++){
    const k=gates[i];
    const x=mx+(k%COLS)*cell,y=my+((k/COLS)|0)*cell;
    if(gateClosed&&artOk){
      ctx.drawImage(art.gate,x-cell*0.1,y-cell*0.1,cell*1.2,cell*1.2);
    }else if(gateClosed){
      ctx.shadowColor='#ff3d6e';
      ctx.shadowBlur=cell*0.6*dpr;
      ctx.fillStyle='#ff3d6e';
      ctx.fillRect(x+cell*0.08,y+cell*0.08,cell*0.84,cell*0.84);
      ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,0.7)';
      ctx.fillRect(x+cell*0.3,y+cell*0.3,cell*0.4,cell*0.4);
    }else if(gatePhase===1){
      if(blink){
        ctx.strokeStyle='#ff3d6e';
        ctx.lineWidth=2;
        ctx.strokeRect(x+cell*0.1,y+cell*0.1,cell*0.8,cell*0.8);
      }
    }else{
      ctx.fillStyle='rgba(255,61,110,0.35)';
      ctx.fillRect(x+cell*0.38,y+cell*0.38,cell*0.24,cell*0.24);
    }
  }
}
const plR=new DPFX.Ribbon(18),ghR=[0,1,2,3].map(()=>new DPFX.Ribbon(16)),GHC=['#ff5a6e','#ff9ad8','#5ae8ff','#ffb04a'];
function drawMaze(){
  ctx.drawImage(flashOn?cacheW:cacheN,mx,my,mw,mh);
  if(state!=='clear'){
    const dw=spr.dot.width/dpr,pw=spr.pill.width/dpr;
    const blink=paused||Math.floor(clock*4)%2===0;
    const pk=0.85+0.15*Math.sin(clock*8);
    for(let r=0;r<ROWS;r++){
      for(let c=0;c<COLS;c++){
        const d=D[r*COLS+c];
        if(d===0)continue;
        const cx=mx+(c+0.5)*cell,cy=my+(r+0.5)*cell;
        if(d===1)ctx.drawImage(spr.dot,snap(cx-dw/2),snap(cy-dw/2),dw,dw);
        else if(blink){ctx.drawImage(spr.pill,snap(cx-pw*pk/2),snap(cy-pw*pk/2),pw*pk,pw*pk);DPFX.flare(ctx,cx,cy,cell*1.7,mx+mw/2,my+mh/2,.3,'#ffd8a0');}
      }
    }
  }
  drawGates();
  ctx.save();
  ctx.beginPath();
  ctx.rect(mx,my,mw,mh);
  ctx.clip();
  if(fruit!==null&&state!=='clear'&&(fruit.t>2||Math.floor(clock*6)%2===0))putTile(spr.fr[fruit.type],FRUIT_X,FRUIT_Y);
  if(pu!==null&&(pu.t>3||Math.floor(clock*8)%2===0))putTile(spr.pu[pu.type],pu.c,pu.r+Math.sin(clock*5)*0.12);
  const showGhosts=state==='play'||state==='ready'||(state==='dying'&&stateT<0.5);
  if(showGhosts){
    for(let i=0;i<4;i++){
      const g=ghosts[i];
      let x,y;
      if(g.state==='house'){x=g.x;y=11+Math.sin(clock*8+g.id*1.7)*0.2;}
      else{const p=gpos(g);x=p.x;y=p.y;}
      if(state==='play'&&g.state!=='house'){const q=tilePx(x,y);if(!paused)ghR[i].push(q.x,q.y,cell*2);ghR[i].draw(ctx,0,0,cell*.8,g.state==='eaten'?'#dfe8ff':frightT>0?'#7a8cff':GHC[g.id&3],.4);}else ghR[i].clear();
      putTile(ghostImg(g),x,y);
      if(tauntT>0&&tauntId===i&&state==='play'){
        const q0=tilePx(x,y);
        const fz=Math.max(10,cell*0.62),bw0=fz*tauntS.length*1.05+fz,by0=q0.y-cell*1.5;
        let bx0=q0.x-bw0/2;
        bx0=Math.max(mx,Math.min(mx+mw-bw0,bx0));
        plate(bx0,by0-fz*0.85,bw0,fz*1.7,fz*0.6,'rgba(255,255,255,0.96)');
        ctx.fillStyle='rgba(255,255,255,0.96)';
        ctx.beginPath();ctx.moveTo(q0.x-fz*0.3,by0+fz*0.8);ctx.lineTo(q0.x+fz*0.3,by0+fz*0.8);ctx.lineTo(q0.x,by0+fz*1.5);ctx.fill();
        text(tauntS,bx0+bw0/2,by0,fz,'#1a1030','center',false);
      }
      if(freezeT>0&&g.state==='normal'){
        const q=tilePx(x,y);
        ctx.fillStyle='rgba(140,230,255,0.4)';
        ctx.beginPath();
        ctx.arc(q.x,q.y,cell*0.75,0,6.2832);
        ctx.fill();
      }
    }
  }
  if(state==='dying'){
    if(stateT<0.5){
      putTile(spr.p[dirIdx(pl.fx,pl.fy)][1],plx,ply);
    }else if(stateT<1.7){
      const p=(stateT-0.5)/1.2;
      const img=spr.p[dirIdx(pl.fx,pl.fy)][1];
      const w=img.width/dpr,h=img.height/dpr;
      ctx.save();
      ctx.imageSmoothingEnabled=true;
      ctx.translate(mx+(plx+0.5)*cell,my+(ply+0.5)*cell);
      ctx.rotate(p*Math.PI*8);
      ctx.scale(1-p,1-p);
      ctx.drawImage(img,-w/2,-h/2,w,h);
      ctx.restore();
    }
  }else if(state!=='clear'||!fever){
    const moving=pl.dx||pl.dy;
    const fr=moving&&state==='play'?[0,1,2,1][Math.floor(clock*14)%4]:1;
    {const q=tilePx(pl.c+pl.dx*pl.t,pl.r+pl.dy*pl.t);if(state!=='play')plR.clear();else if(!paused){if(moving)plR.push(q.x,q.y,cell*2);else plR.fade();}
    plR.draw(ctx,0,0,cell*(dashT>0?1.15:.75),fever?'#ff7af2':'#c8ff2e',dashT>0?.8:.4);}
    const blinkInv=invT>0&&shieldT<=0&&state==='play'&&Math.floor(clock*14)%2===0;
    if(!blinkInv){
      ctx.globalAlpha=dashT>0?0.85:1;
      putTile(spr.p[dirIdx(pl.fx,pl.fy)][fr],pl.c+pl.dx*pl.t,pl.r+pl.dy*pl.t);
      ctx.globalAlpha=1;
    }
    const q=tilePx(pl.c+pl.dx*pl.t,pl.r+pl.dy*pl.t);
    if(shieldT>0){
      ctx.strokeStyle='rgba(77,232,255,'+(0.55+0.3*Math.sin(clock*10))+')';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(q.x,q.y,cell*0.95,0,6.2832);
      ctx.stroke();
    }
    if(magnetT>0){
      ctx.strokeStyle='rgba(255,51,85,'+(0.2+0.15*Math.sin(clock*8))+')';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(q.x,q.y,cell*3.2,0,6.2832);
      ctx.stroke();
    }
  }
  const ps=Math.max(2,cell*0.2);
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    ctx.globalAlpha=Math.max(0,p.t/0.7);
    ctx.fillStyle=p.col;
    ctx.fillRect(mx+(p.x+0.5)*cell-ps/2,my+(p.y+0.5)*cell-ps/2,ps,ps);
  }
  ctx.globalAlpha=1;
  if(MODES[cfg.mode].fog&&(state==='play'||state==='ready'||state==='dying')){
    const q=tilePx(plx,ply);
    const rad=cell*(frightT>0?8:5.8)*(dashT>0?1.2:1);
    const gr=ctx.createRadialGradient(q.x,q.y,rad*0.4,q.x,q.y,rad);
    gr.addColorStop(0,'rgba(5,3,15,0)');
    gr.addColorStop(1,'rgba(5,3,15,0.97)');
    ctx.fillStyle=gr;
    ctx.fillRect(mx,my,mw,mh);
  }
  for(let i=0;i<rings.length;i++){
    const rg=rings[i],q1=tilePx(rg.x,rg.y),pr=1-rg.t/0.6;
    ctx.globalAlpha=1-pr;
    ctx.strokeStyle='#ffe14a';
    ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(q1.x,q1.y,cell*(0.5+pr*7),0,6.2832);ctx.stroke();
  }
  ctx.globalAlpha=1;
  if(rageT>0&&state==='play'){
    ctx.fillStyle='rgba(255,40,70,'+(0.12+0.08*Math.sin(clock*14))+')';
    ctx.fillRect(mx,my,mw,mh);
  }
  ctx.restore();
  for(let i=0;i<pops.length;i++){
    const p=pops[i];
    text(p.s,mx+(p.x+0.5)*cell,my+(p.y+0.5)*cell,cell*0.95,p.col,'center');
  }
}
function drawLives(x,y,maxW){
  const w=spr.life.width/dpr*0.9,h=spr.life.height/dpr*0.9;
  const step=Math.min(w*1.05,maxW/Math.max(1,lives));
  for(let i=0;i<lives;i++)ctx.drawImage(spr.life,x+i*step,y-h/2,w,h);
}
function drawFruitRow(x,y){
  let n=0;
  for(let l=Math.max(1,level-3);l<=level;l++){
    putImg(spr.fr[Math.min(l-1,7)],x+n*cell*1.5,y,1.1);
    n++;
  }
}
function drawDash(x,y,w,lab){
  const f=dashCd>0?1-dashCd/DASH_CD:1;
  text('DASH',x,y-cell*0.85,lab,f>=1?'#c8ff2e':'#8f86c9','left',false);
  plate(x,y-4,w,9,4.5,'rgba(160,150,255,0.2)','rgba(160,150,255,0.6)',1);
  if(f>0.04){
    if(f>=1){ctx.shadowColor='#c8ff2e';ctx.shadowBlur=8*dpr;}
    plate(x,y-4,Math.max(9,w*f),9,4.5,f>=1?'#c8ff2e':'#6a63b8');
    ctx.shadowBlur=0;
  }
}
function drawChips(x,y){
  const arr=[speedT,shieldT,freezeT,magnetT];
  let n=0;
  for(let i=0;i<4;i++){
    if(arr[i]<=0)continue;
    const px=x+n*cell*3.6;
    putImg(spr.pu[i],px,y,0.9);
    text(String(Math.ceil(arr[i])),px+cell*0.95,y,Math.max(12,cell*0.75),'#ffffff','left',false);
    n++;
  }
}
function drawOver(){
  const w=Math.min(mw*0.94,360),h=Math.max(cell*13,Math.min(mh*0.95,250));
  const x=mx+mw/2-w/2,y=my+mh/2-h/2;
  plate(x,y,w,h,cell*0.8,'rgba(8,4,24,0.95)',rankOf(score)[2],3);
  const fs=Math.max(12,cell*0.72);
  const cx=x+w/2;
  text(MODES[cfg.mode].tm&&timeLeft<=0?'TIME UP':'GAME OVER',cx,y+h*0.09,fs*1.7,'#ff3df2','center');
  text(MODES[cfg.mode].n+' 모드',cx,y+h*0.18,fs*0.9,'#8f86c9','center',false);
  text('SCORE '+pad6(score),cx,y+h*0.28,fs*1.3,'#ffffff','center');
  if(newBest)text('최고 기록!',cx,y+h*0.37,fs*1.1,'#ffe14a','center');
  else text('BEST '+pad6(his[cfg.mode]),cx,y+h*0.37,fs,'#ffe14a','center',false);
  const rk=rankOf(score);
  text(rk[1],cx,y+h*0.47,fs*1.15,rk[2],'center');
  text(roastS,cx,y+h*0.56,fs*0.9,'#ff8fa0','center',false);
  text('LV '+level+'  안주 '+statDots+'  부장님 '+statGhosts+'  콤보 '+statCombo,cx,y+h*0.64,fs*0.85,'#8f86c9','center',false);
  const bh=h*0.2,by=y+h*0.74,gp=w*0.04,bw=(w-gp*3)/2;
  const on=stateT>0.8;
  ctx.globalAlpha=on?1:0.4;
  goB.r.x=x+gp;goB.r.y=by;goB.r.w=bw;goB.r.h=bh;
  goB.t.x=x+gp*2+bw;goB.t.y=by;goB.t.w=bw;goB.t.h=bh;
  const bs=[[goB.r,'retry','한 번 더 도망','#c8ff2e'],[goB.t,'home','타이틀로','#ff8fe8']];
  for(let i=0;i<2;i++){
    const b=bs[i][0],c=bs[i][3];
    plate(b.x,b.y,b.w,b.h,bh*0.3,'rgba(120,110,220,0.16)',c,2);
    drawIcon(bs[i][1],b.x+bh*0.55,b.y+bh/2,bh*0.22,c);
    let fz=Math.max(11,bh*0.36);
    ctx.font=fontBold+Math.round(fz)+'px '+FONT;
    const avail=b.w-bh*1.15,tw=ctx.measureText(bs[i][2]).width;
    if(tw>avail)fz=fz*avail/tw;
    text(bs[i][2],b.x+b.w/2+bh*0.3,b.y+bh/2,fz,c,'center',false);
  }
  ctx.globalAlpha=1;
}
function drawBg(){
  ctx.fillStyle='#05030f';
  ctx.fillRect(0,0,W,H);
  if(artOk){
    const d=Math.max(W,H);
    ctx.globalAlpha=0.7;
    ctx.drawImage(art.bg,(W-d)/2,(H-d)/2,d,d);
    ctx.globalAlpha=1;
  }
  if(!bgG){
    bgG=ctx.createRadialGradient(W/2,H*0.45,0,W/2,H*0.45,Math.max(W,H)*0.7);
    bgG.addColorStop(0,'rgba(60,30,140,0.28)');
    bgG.addColorStop(1,'rgba(5,3,15,0)');
  }
  ctx.fillStyle=bgG;
  ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#b9b0ff';
  for(let i=0;i<stars.length;i++){
    const s=stars[i];
    const y=(((s.y-clock*s.z*10)%H)+H)%H;
    ctx.globalAlpha=0.2+0.35*s.z*(0.6+0.4*Math.sin(clock*2+s.x));
    ctx.fillRect(s.x,y,s.z*2,s.z*2);
  }
  ctx.globalAlpha=1;
}
function layoutItems(rh){
  const v=ui.v;
  const gap=rh*0.12;
  let dockH=0;
  for(let i=0;i<ui.list.length;i++){
    const it=ui.list[i];
    if(it.dock)dockH+=itemH(it,rh,v.w)+gap;
  }
  if(dockH>0)dockH+=gap*2;
  ui.dockH=dockH;
  ui.vh=v.h-dockH;
  let y=0,selY=0,selH=0,dy=v.y+ui.vh+gap*2;
  for(let i=0;i<ui.list.length;i++){
    const it=ui.list[i];
    const h=itemH(it,rh,v.w);
    it.h=h;it.w=v.w;it.x=v.x;
    if(it.dock){
      it.y=dy;
      dy+=h+gap;
      continue;
    }
    it.ry=y;
    if(i===ui.sel){selY=y;selH=h;}
    y+=h+(it.t==='hdr'?0:gap);
  }
  ui.total=y;
  ui.max=Math.max(0,y-ui.vh);
  if(ui.ensure){
    if(!(ui.list[ui.sel]&&ui.list[ui.sel].dock)){
      if(selY<ui.scroll)ui.scroll=selY-gap;
      else if(selY+selH>ui.scroll+ui.vh)ui.scroll=selY+selH-ui.vh+gap;
    }
    ui.ensure=false;
  }
  ui.scroll=Math.max(0,Math.min(ui.max,ui.scroll));
  const off=ui.vc&&ui.max===0?(ui.vh-ui.total)/2:0;
  for(let i=0;i<ui.list.length;i++){
    const it=ui.list[i];
    if(!it.dock)it.y=v.y+off+it.ry-ui.scroll;
  }
}
function drawItem(it,sel,rh){
  const x=it.x,y=it.y,w=it.w,h=it.h;
  const fs=rh*0.4;
  if(it.t==='hdr'){
    text(lab(it),x+rh*0.2,y+h*0.55,rh*0.36,'#ff8fe8','left',false);
    ctx.fillStyle='rgba(255,143,232,0.35)';
    ctx.fillRect(x,y+h-1,w,1.5);
    return;
  }
  if(it.t==='par'){
    const sz=rh*0.34;
    for(let i=0;i<it.lines.length;i++){
      text(it.lines[i],x+rh*0.3,y+rh*0.15+(i+0.5)*sz*1.5,sz,'#d3ceff','left',false);
    }
    return;
  }
  if(it.t==='sum'){
    plate(x+1,y+1,w-2,h-2,h*0.16,'rgba(120,110,220,0.12)','rgba(160,150,255,0.4)',1.5);
    const sc=SKINS[cfg.skin].c;
    ctx.fillStyle='rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.arc(x+h*0.62,y+h/2,h*0.34,0,6.2832);
    ctx.fill();
    const pk=spr.p[3][1];
    putImg(pk,x+h*0.62,y+h/2,Math.min(1.9,h*0.5/(pk.width/dpr)));
    const bx=x+h*1.2;
    let bh2=0,bl=1;
    for(let i=0;i<MODES.length;i++){if(cs.his[i]>bh2)bh2=cs.his[i];if(cs.lv[i]>bl)bl=cs.lv[i];}
    text('SLOT '+(curSlot+1),bx,y+h*0.24,rh*0.46,sc,'left');
    text(cs.used?'BEST '+pad6(bh2)+'  ·  Lv.'+bl:'새 파일 · 첫 회식 전',bx,y+h*0.5,rh*0.34,cs.used?'#ffe14a':'#9fe8ff','left',false);
    text(cs.used?'플레이 '+cs.plays+'회 · '+fmtTime(cs.time)+' · 업적 '+achCount(cs)+'/'+ACH.length:'기록은 자동으로 저장됩니다',bx,y+h*0.78,rh*0.29,'#b9b3ea','left',false);
    return;
  }
  if(it.t==='ico'){
    plate(x+1,y+1,w-2,h-2,h*0.2,'rgba(120,110,220,0.1)','rgba(160,150,255,0.28)',1.5);
    it.dr(x+rh*0.65,y+h/2,rh*0.3);
    text(it.n,x+rh*1.3,y+h*0.36,rh*0.4,it.col||'#ffffff','left',false);
    text(it.d,x+rh*1.3,y+h*0.72,rh*0.3,'#a9a2dc','left',false);
    return;
  }
  if(it.t==='kv'){
    text(lab(it),x+rh*0.3,y+h/2,rh*0.38,'#e6e2ff','left',false);
    text(it.v(),x+w-rh*0.3,y+h/2,rh*0.38,'#ffe14a','right',false);
    ctx.fillStyle='rgba(160,150,255,0.18)';
    ctx.fillRect(x,y+h-1,w,1);
    return;
  }
  if(it.t==='row'){
    const on=cs.ach[it.k]===1;
    plate(x+1,y+1,w-2,h-2,h*0.2,on?'rgba(255,225,74,0.12)':'rgba(120,110,220,0.08)',on?'rgba(255,225,74,0.75)':'rgba(160,150,255,0.3)',1.5);
    const r=rh*0.3;
    ctx.beginPath();
    ctx.arc(x+rh*0.55,y+h/2,r,0,6.2832);
    ctx.fillStyle=on?'#ffe14a':'rgba(120,110,220,0.25)';
    ctx.fill();
    text(on?'★':'?',x+rh*0.55,y+h/2,r*1.2,on?'#5a3b00':'#8f86c9','center',false);
    text(it.n,x+rh*1.1,y+h*0.34,rh*0.38,on?'#ffe14a':'#b9b3ea','left',false);
    text(it.d,x+rh*1.1,y+h*0.72,rh*0.3,'#8f86c9','left',false);
    return;
  }
  if(sel){ctx.shadowColor='#c8ff2e';ctx.shadowBlur=(10+6*Math.sin(clock*6))*dpr;}
  plate(x+2,y+2,w-4,h-4,h*0.24,sel?'rgba(200,255,46,0.16)':'rgba(120,110,220,0.12)',sel?'#c8ff2e':'rgba(160,150,255,0.5)',sel?2.5:1.5);
  ctx.shadowBlur=0;
  if(!sel){ctx.fillStyle='rgba(255,255,255,0.05)';rr(x+4,y+4,w-8,(h-8)*0.45,h*0.18);ctx.fill();}
  if(it.t==='btn'){
    const col=sel&&!it.col?'#c8ff2e':(it.col||'#ffffff');
    if(it.ic)drawIcon(it.ic,x+h*0.55,y+h/2,h*0.22,col);
    text(lab(it),x+w/2+(it.ic?h*0.2:0),y+h/2,fs*(it.big?(it.dock?1.3:1.15):1),col,'center');
  }else if(it.t==='tog'){
    text(lab(it),x+rh*0.35,y+h/2,fs,'#e6e2ff','left',false);
    const sw=rh*0.95,sh2=rh*0.5,sx=x+w-sw-rh*0.35,sy=y+h/2-sh2/2;
    const on=it.g();
    ctx.fillStyle=on?'#c8ff2e':'#3a3566';
    ctx.beginPath();
    ctx.arc(sx+sh2/2,sy+sh2/2,sh2/2,Math.PI/2,Math.PI*1.5);
    ctx.arc(sx+sw-sh2/2,sy+sh2/2,sh2/2,-Math.PI/2,Math.PI/2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(on?sx+sw-sh2/2:sx+sh2/2,sy+sh2/2,sh2*0.38,0,6.2832);
    ctx.fillStyle=on?'#1b2a00':'#c9c4ff';
    ctx.fill();
  }else if(it.t==='cho'){
    text(lab(it),x+rh*0.35,y+h/2,fs,'#e6e2ff','left',false);
    const x0=x+w*0.45,x1=x+w-rh*0.3;
    ctx.fillStyle=sel?'#c8ff2e':'#b9b3ea';
    triPath(x0+rh*0.2,y+h/2,rh*0.16,1);
    ctx.fill();
    triPath(x1-rh*0.05,y+h/2,rh*0.16,3);
    ctx.fill();
    text(it.g(),(x0+x1)/2+rh*0.05,y+h/2,fs,'#ffffff','center',false);
  }else if(it.t==='sld'){
    text(lab(it),x+rh*0.35,y+h/2,fs,'#e6e2ff','left',false);
    const x0=x+w*0.5,x1=x+w-h*0.4;
    const v=Math.max(0,Math.min(1,it.g()));
    ctx.fillStyle='rgba(160,150,255,0.25)';
    ctx.fillRect(x0,y+h/2-3,x1-x0,6);
    ctx.fillStyle='#c8ff2e';
    ctx.fillRect(x0,y+h/2-3,(x1-x0)*v,6);
    ctx.beginPath();
    ctx.arc(x0+(x1-x0)*v,y+h/2,rh*0.2,0,6.2832);
    ctx.fillStyle='#ffffff';
    ctx.fill();
  }else if(it.t==='slot'){
    const s=slots[it.i];
    let bh=0,bl=1;
    for(let i=0;i<MODES.length;i++){if(s.his[i]>bh)bh=s.his[i];if(s.lv[i]>bl)bl=s.lv[i];}
    text('SLOT '+(it.i+1),x+rh*0.35,y+rh*0.52,rh*0.52,s.used?SKINS[s.skin].c:'#8f86c9','left');
    const st=s.used?(s.ck?'이어하기 가능':'저장됨'):'비어있음';
    text(st,x+w-rh*0.3,y+rh*0.52,rh*0.34,s.ck?'#c8ff2e':'#9fe8ff','right',false);
    text(s.used?'BEST '+pad6(bh)+'   ·   최고 Lv.'+bl:'새 회식을 시작하세요',x+rh*0.35,y+rh*1.25,rh*0.34,s.used?'#ffe14a':'#8f86c9','left',false);
    text(s.used?'플레이 '+s.plays+'회 · '+fmtTime(s.time)+' · 업적 '+achCount(s)+'/'+ACH.length:'탭하여 선택',x+rh*0.35,y+rh*1.95,rh*0.3,'#b9b3ea','left',false);
  }
}
function drawList(rh){
  layoutItems(rh);
  const v=ui.v;
  ctx.save();
  ctx.beginPath();
  ctx.rect(v.x-6,v.y,v.w+12,ui.vh);
  ctx.clip();
  for(let i=0;i<ui.list.length;i++){
    const it=ui.list[i];
    if(it.dock||it.y+it.h<v.y||it.y>v.y+ui.vh)continue;
    drawItem(it,i===ui.sel&&isAct(it),rh);
  }
  ctx.restore();
  if(ui.dockH>0){
    ctx.fillStyle='rgba(160,150,255,0.25)';
    ctx.fillRect(v.x,v.y+ui.vh+rh*0.06,v.w,1.5);
    for(let i=0;i<ui.list.length;i++){
      const it=ui.list[i];
      if(it.dock)drawItem(it,i===ui.sel,rh);
    }
  }
  if(ui.max>0){
    const th=Math.max(24,ui.vh*ui.vh/(ui.total));
    const ty=v.y+(ui.vh-th)*(ui.scroll/ui.max);
    ctx.fillStyle='rgba(200,190,255,0.45)';
    ctx.fillRect(v.x+v.w+1,ty,3,th);
  }
}
function drawParade(x0,x1,y,sz){
  const bw=spr.p[3][1].width/dpr;
  const k=sz/bw;
  const T=4.4,tt=(clock+2.6)%(T*2);
  const gap=sz*1.45;
  const xa=x0-gap*5;
  const leg=Math.floor(clock*8)%2;
  const fr=Math.floor(clock*12)%3;
  if(tt<T){
    const px=xa+(x1-xa)*(tt/T);
    ctx.fillStyle='#ffe8c2';
    for(let x=x0;x<x1-sz*0.4;x+=sz*0.8){
      if(x<=px)continue;
      ctx.fillRect(Math.round(x-1.5),Math.round(y-1.5),3,3);
    }
    ctx.beginPath();
    ctx.arc(x1,y,sz*(0.2+0.04*Math.sin(clock*8)),0,6.2832);
    ctx.fillStyle='#ffffff';
    ctx.shadowColor='#ffffff';
    ctx.shadowBlur=10;
    ctx.fill();
    ctx.shadowBlur=0;
    putImg(spr.p[3][fr],px,y,k);
    for(let i=0;i<4;i++)putImg(spr.g[i][leg][3],px-gap*(i+1),y,k);
  }else{
    const px=x1-(x1-xa)*((tt-T)/T);
    const fl=Math.floor(clock*6)%2;
    putImg(spr.p[1][fr],px,y,k*1.2);
    for(let i=0;i<4;i++)putImg(spr.f[fl][leg],px-gap*(i+1),y,k);
  }
}
function drawInter(){
  const t=stateT;
  const bw=spr.p[3][1].width/dpr;
  const k=Math.min(W,H)*0.17/bw;
  const sz=bw*k;
  const half=2.2;
  const span=W+sz*7;
  const y=ST+(H-ST-SB)*0.5;
  text('INTERMISSION',W/2,ST+(H-ST-SB)*0.2,Math.max(18,Math.min(W*0.07,40)),'#ff8fe8','center',undefined,FONT_T);
  const leg=Math.floor(clock*8)%2;
  const fr=Math.floor(clock*12)%3;
  if(t<half){
    const x=-sz*3+span*(t/half);
    putImg(spr.p[3][fr],x,y,k);
    for(let i=0;i<4;i++)putImg(spr.g[i][leg][3],x-sz*1.5*(i+1),y,k);
  }else{
    const x=W+sz*3-span*Math.min(1,(t-half)/half);
    putImg(spr.p[1][fr],x,y,k*1.4);
    const fl=Math.floor(clock*6)%2;
    for(let i=0;i<4;i++)putImg(spr.f[fl][leg],x-sz*1.9*(i+1),y,k);
  }
  if(Math.floor(clock*2)%2===0)text('탭하여 건너뛰기',W/2,H-SB-Math.max(30,H*0.08),Math.max(13,Math.min(W*0.035,20)),'#8f86c9','center',false);
}
function drawCtl(){
  if(!ctl.on)return;
  const R=ctl.R,sk=SKINS[cfg.skin].c;
  const idx=pl.wx||pl.wy?dirIdx(pl.wx,pl.wy):-1;
  ctx.globalAlpha=cfg.cop;
  if(ctl.kind===1){
    ctx.beginPath();
    ctx.arc(ctl.sx,ctl.sy,R,0,6.2832);
    ctx.fillStyle='rgba(120,110,220,0.14)';
    ctx.fill();
    ctx.lineWidth=2;
    ctx.strokeStyle='rgba(170,160,255,0.75)';
    ctx.stroke();
    for(let i=0;i<4;i++){
      ctx.fillStyle=i===idx?sk:'rgba(200,195,255,0.5)';
      triPath(ctl.sx+DX[i]*R*0.78,ctl.sy+DY[i]*R*0.78,R*0.1,i);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(ctl.kx,ctl.ky,R*0.42,0,6.2832);
    ctx.shadowColor=sk;
    ctx.shadowBlur=R*0.3;
    ctx.fillStyle=sk;
    ctx.globalAlpha=Math.min(1,cfg.cop+0.1);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.globalAlpha=cfg.cop;
  }else{
    const s=R*0.6;
    for(let i=0;i<4;i++){
      const px=ctl.sx+DX[i]*R*0.66,py=ctl.sy+DY[i]*R*0.66;
      const act=i===idx;
      ctx.fillStyle=act?sk:'rgba(120,110,220,0.18)';
      ctx.fillRect(px-s/2,py-s/2,s,s);
      ctx.strokeStyle='rgba(170,160,255,0.75)';
      ctx.lineWidth=2;
      ctx.strokeRect(px-s/2,py-s/2,s,s);
      ctx.fillStyle=act?'#05030f':'rgba(220,215,255,0.9)';
      triPath(px,py,s*0.26,i);
      ctx.fill();
    }
  }
  const f=dashCd>0?1-dashCd/DASH_CD:1;
  const ready=f>=1;
  ctx.beginPath();
  ctx.arc(ctl.bx,ctl.by,ctl.br,0,6.2832);
  ctx.fillStyle=ready?'rgba(200,255,46,0.2)':'rgba(120,110,220,0.14)';
  ctx.fill();
  ctx.lineWidth=2;
  ctx.strokeStyle=ready?'#c8ff2e':'rgba(170,160,255,0.6)';
  ctx.stroke();
  if(!ready){
    ctx.beginPath();
    ctx.arc(ctl.bx,ctl.by,ctl.br*0.86,-Math.PI/2,-Math.PI/2+6.2832*f);
    ctx.strokeStyle='#6a63b8';
    ctx.lineWidth=4;
    ctx.stroke();
  }
  ctx.globalAlpha=Math.min(1,cfg.cop+0.2);
  text('DASH',ctl.bx,ctl.by,ctl.br*0.38,ready?'#c8ff2e':'#8f86c9','center',false);
  ctx.globalAlpha=1;
}
function render(){
  ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  ctx.imageSmoothingEnabled=false;
  if(shakeT>0&&cfg.shake){
    const m=Math.min(1,shakeT*3)*cell*0.35;
    ctx.translate((Math.random()-0.5)*m,(Math.random()-0.5)*m);
  }
  drawBg();
  if(state==='title'){
    if(ui.scr==='title')drawTitle();
    else drawPanel();
  }else if(state==='inter'){
    drawInter();
  }else{
    drawMaze();
    if(cfg.shake){const q=tilePx(plx,ply);DPFX.rise(dashT>.3?.24:shakeT,.23,.45,q.x/W,q.y/H);}
    DPFX.radial(ctx,cv);
    drawHud();
    if(cheer.t>0&&(state==='play'||state==='ready')){
      const k=Math.min(1,cheer.t*2.2),pop=1+0.4*Math.max(0,cheer.t-1.45)*5;
      ctx.globalAlpha=k;
      text(cheer.s,mx+mw/2,my+cell*2.6,Math.max(14,cell*0.95*pop),cheer.col,'center');
      ctx.globalAlpha=1;
    }
    if(state==='ready'){
      banner(fever?'FEVER TIME!':READY_T[(level-1)%READY_T.length],fever?'#ff3df2':'#fff36b',13);
      if(level===1&&touchDev)text('화면 아무 데나 밀어서 이동하세요',mx+mw/2,my+17.5*cell,Math.max(12,cell*0.72),'#ffe14a','center');
      if(!fever)text('LEVEL '+level+'  ·  '+MAZE_NAMES[mazeIdx],mx+mw/2,my+15.5*cell,Math.max(13,cell*0.85),'#9fe8ff','center');
    }else if(state==='clear'&&Math.floor(stateT*4)%2===0)banner(CLEAR_T[level%CLEAR_T.length],'#c8ff2e',13);
    else if(state==='over')drawOver();
    else if(state==='play'&&gatePhase===1&&gates.length>0&&Math.floor(clock*6)%2===0)text('가게 문이 닫힙니다',mx+mw/2,my+cell*0.5,cell*0.8,'#ff3d6e','center');
    if(state==='dying'&&stateT>0.6)banner(roastS,'#ff8fa0',13);
    if(rageT>0&&state==='play'&&Math.floor(clock*5)%2===0)text('가짜였습니다. 부장님이 신났습니다',mx+mw/2,my+mh-cell*0.8,cell*0.8,'#ff5a6e','center');
    if(flashR>0){ctx.fillStyle='rgba(255,60,90,'+Math.min(0.5,flashR)+')';ctx.fillRect(0,0,W,H);}
    drawCtl();
  }
  if(paused&&state!=='title'){
    ctx.fillStyle='rgba(0,0,0,0.62)';
    ctx.fillRect(0,0,W,H);
    drawPanel();
  }
  drawToasts();
  if(cfg.fps)text(fpsV+' FPS',SL+8,ST+14,12,'#9fe8ff','left',false);
  ctx.setTransform(1,0,0,1,0,0);
  if(cfg.crt&&crtCv)ctx.drawImage(crtCv,0,0);
}
function queueRelayout(){
  if(rlPend)return;
  rlPend=true;
  requestAnimationFrame(function(){rlPend=false;relayout();});
}
