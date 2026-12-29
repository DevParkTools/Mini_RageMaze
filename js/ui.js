'use strict';
function open(c,r){
  if(r<0||r>=ROWS)return false;
  const k=r*COLS+wrapC(c);
  return T[k]===0&&!(gateClosed&&GT[k]===1);
}
function drawLogo(key,x,y,h){
  const im=art[key];
  const w=h*im.width/im.height;
  ctx.drawImage(im,x-w/2,y-h/2,w,h);
}
function drawBtn(b,kind){
  plate(b.x,b.y,b.w,b.h,b.w*0.28,'rgba(120,110,220,0.18)','rgba(170,160,255,0.8)',2);
  ctx.fillStyle='#d9d4ff';
  const cx=b.x+b.w/2,cy=b.y+b.h/2,u=b.w*0.2;
  if(kind==='pause'){
    ctx.fillRect(cx-u*1.1,cy-u*1.3,u*0.8,u*2.6);
    ctx.fillRect(cx+u*0.3,cy-u*1.3,u*0.8,u*2.6);
  }else{
    ctx.beginPath();
    ctx.moveTo(cx-u*1.6,cy-u*0.7);
    ctx.lineTo(cx-u*0.6,cy-u*0.7);
    ctx.lineTo(cx+u*0.5,cy-u*1.5);
    ctx.lineTo(cx+u*0.5,cy+u*1.5);
    ctx.lineTo(cx-u*0.6,cy+u*0.7);
    ctx.lineTo(cx-u*1.6,cy+u*0.7);
    ctx.closePath();
    ctx.fill();
    if(muted){
      ctx.strokeStyle='#ff4f6d';
      ctx.beginPath();
      ctx.moveTo(cx-u*1.8,cy+u*1.8);
      ctx.lineTo(cx+u*1.8,cy-u*1.8);
      ctx.stroke();
    }else{
      ctx.strokeStyle='#d9d4ff';
      ctx.beginPath();
      ctx.arc(cx+u*0.5,cy,u*1.1,-0.9,0.9);
      ctx.stroke();
    }
  }
}
function drawHud(){
  const fs=Math.max(12,Math.min(22,Math.round(cell*0.85)));
  const sc=pad6(score),bs=pad6(Math.max(hi,score));
  const lab=fs*0.62;
  const mult=Math.min(5,1+((comboN/10)|0));
  const tm=MODES[cfg.mode].tm;
  const midLab=fever?'FEVER':(tm?'TIME':'BEST');
  const midVal=fever?String(Math.max(0,Math.ceil(feverT))):(tm?String(Math.ceil(timeLeft)):bs);
  const midCol=fever?'#ff3df2':(tm?(timeLeft<10?'#ff3d6e':'#2de2ff'):'#ffe14a');
  if(portrait){
    const top=my-hudT;
    plate(mx,top+hudT*0.06,mw,hudT*0.88,cell*0.6,'rgba(20,12,50,0.62)','rgba(160,150,255,0.28)',1.5);
    plate(mx,my+mh+hudB*0.06,mw,hudB*0.88,cell*0.6,'rgba(20,12,50,0.62)','rgba(160,150,255,0.28)',1.5);
    const x1=mx+cell*0.3,x2=W/2,x3=mx+mw-cell*0.3;
    text('SCORE',x1,top+hudT*0.3,lab,'#8f86c9','left',false);
    text(sc,x1,top+hudT*0.7,fs,'#ffffff','left','#2de2ff');
    if(comboN>=2)text('x'+mult+' '+comboN,x1+fs*4.2,top+hudT*0.7,fs*0.7,mult>1?'#ffe14a':'#9fe8ff','left');
    text(midLab,x2+fs*2,top+hudT*0.3,lab,'#8f86c9','center',false);
    text(midVal,x2+fs*2,top+hudT*0.7,fs,midCol,'center');
    text('LEVEL',x3,top+hudT*0.3,lab,'#8f86c9','right',false);
    text(String(level),x3,top+hudT*0.7,fs,'#ff8fe8','right');
    const by=my+mh+hudB*0.3,by2=my+mh+hudB*0.74;
    drawLives(mx+cell*0.3,by,mw*0.28);
    drawFruitRow(mx+mw*0.45,by);
    const bsz=Math.min(hudB*0.5,36);
    btnP.w=bsz;btnP.h=bsz;btnP.x=mx+mw-bsz-cell*0.4;btnP.y=by-bsz/2;
    btnM.w=bsz;btnM.h=bsz;btnM.x=btnP.x-bsz*1.3;btnM.y=btnP.y;
    drawDash(mx+cell*0.3,by2,mw*0.34,lab);
    drawChips(mx+mw*0.5,by2);
  }else{
    const lw=mx-SL,lx=SL+lw/2;
    const rw0=W-SR-mx-mw,rx=mx+mw+rw0/2;
    if(lw>70)plate(SL+5,my,lw-10,mh,12,'rgba(20,12,50,0.55)','rgba(160,150,255,0.25)',1.5);
    if(rw0>70)plate(mx+mw+5,my,rw0-10,mh,12,'rgba(20,12,50,0.55)','rgba(160,150,255,0.25)',1.5);
    const bsz=Math.min(36,Math.max(26,Math.min(lw,rw0)*0.17));
    btnP.w=bsz;btnP.h=bsz;btnP.x=lx+bsz*0.15;btnP.y=my+2;
    btnM.w=bsz;btnM.h=bsz;btnM.x=lx-bsz*1.15;btnM.y=my+2;
    const free=(ctl.on?(ctl.sy-ctl.R-6):(my+mh))-(my+bsz+8);
    const u=Math.max(fs,Math.min(fs*1.7,free/9.5));
    const y1=my+bsz+10+u*0.5;
    text('SCORE',lx,y1,lab,'#8f86c9','center',false);
    text(sc,lx,y1+u*1.3,fs,'#ffffff','center','#2de2ff');
    if(comboN>=2)text('COMBO x'+mult+' ('+comboN+')',lx,y1+u*2.5,fs*0.7,mult>1?'#ffe14a':'#9fe8ff','center');
    text(midLab,lx,y1+u*4,lab,'#8f86c9','center',false);
    text(midVal,lx,y1+u*5.3,fs,midCol,'center');
    text(MODES[cfg.mode].n,lx,y1+u*6.7,fs*0.8,'#8f86c9','center',false);
    text('LEVEL',rx,y1,lab,'#8f86c9','center',false);
    text(String(level),rx,y1+u*1.3,fs,'#ff8fe8','center');
    const lifeW=spr.life.width/dpr*0.9;
    drawLives(rx-lifeW*lives*0.5,y1+u*3,Math.max(lifeW*3,rw0*0.8));
    drawFruitRow(rx-cell*2.2,y1+u*4.5);
    drawDash(rx-Math.min(rw0*0.5,60),y1+u*6.5,Math.min(rw0*0.9,120),lab);
    drawChips(rx-Math.min(rw0*0.5,60),y1+u*8.1);
  }
  drawBtn(btnP,'pause');
  drawBtn(btnM,'sound');
}
function menuActive(){return state==='title'||paused;}
function uiOpen(scr,push){
  if(push)ui.stack.push(ui.scr);
  ui.scr=scr;
  ui.list=uiBuild(scr);
  ui.scroll=0;
  ui.vel=0;
  ui.confirm=0;
  ui.vc=scr==='title'&&!portrait;
  ui.sel=0;
  for(let i=0;i<ui.list.length;i++){
    if(isAct(ui.list[i])){ui.sel=i;break;}
  }
  for(let i=0;i<ui.list.length;i++){
    if(ui.list[i].dock&&ui.list[i].big){ui.sel=i;break;}
  }
  ui.ensure=true;
}
function uiBack(){
  if(ui.scr==='pause'){paused=false;return;}
  if(ui.stack.length>0){
    const s=ui.stack.pop();
    uiOpen(s,false);
    SFX.tick();
  }
}
function uiBuild(scr){
  const L=[];
  if(scr==='title'){
    L.push({t:'btn',big:1,ic:'play',l:'도망가기',a:function(){uiOpen('slots',true);}});
    L.push({t:'btn',ic:'sword',l:'온라인 대전',a:function(){Match.open();}});
    L.push({t:'btn',ic:'gear',l:'설정',a:function(){uiOpen('settings',true);}});
    if(DPRotate.can)L.push({t:'btn',ic:'retry',l:'화면 회전',a:function(){DPRotate.toggle();}});
    L.push({t:'btn',ic:'trophy',l:'기록 · 업적',a:function(){uiOpen('records',true);}});
    L.push({t:'btn',ic:'help',l:'도움말',a:function(){uiOpen('help',true);}});
  }else if(scr==='slots'){
    L.push({t:'hdr',l:'세이브 파일을 선택하세요'});
    for(let i=0;i<3;i++){
      L.push({t:'slot',i:i,a:function(){curSlot=i;bindSlot();save();uiOpen('slot',true);}});
    }
  }else if(scr==='slot'){
    L.push({t:'sum'});
    L.push({t:'cho',l:'모드',g:function(){return MODES[cfg.mode].n;},s:function(d){cfg.mode=(cfg.mode+d+MODES.length)%MODES.length;cs.mode=cfg.mode;hi=his[cfg.mode];}});
    L.push({t:'par',l:function(){return MODES[cfg.mode].d+'\n최고 점수 '+pad6(his[cfg.mode])+'  ·  최고 레벨 '+lvB[cfg.mode];}});
    L.push({t:'cho',l:'캐릭터 스킨',g:function(){return SKINS[cfg.skin].n;},s:function(d){cfg.skin=(cfg.skin+d+SKINS.length)%SKINS.length;cs.skin=cfg.skin;bakeSprites();}});
    L.push({t:'btn',col:'#ff5577',l:function(){return ui.confirm>0?'정말 초기화할까요? 한 번 더 탭':'이 슬롯 초기화';},a:function(){
      askReset(function(){slots[curSlot]=newSlot();bindSlot();save();uiOpen('slot',false);});
    }});
    if(cs.ck){
      L.push({t:'btn',dock:1,big:1,ic:'play',col:'#c8ff2e',l:function(){return '이어하기  ·  '+MODES[cs.ck.mode].n+'  Lv.'+cs.ck.level;},a:function(){startGame(true);}});
    }
    L.push({t:'btn',dock:1,big:cs.ck?0:1,ic:cs.ck?'retry':'play',col:cs.ck?'#ffffff':'#c8ff2e',l:cs.ck?'처음부터':'회식 시작',a:function(){
      if(false){cfg.tut=true;save();uiOpen('tut',true);}
      else startGame(false);
    }});
  }else if(scr==='settings'){
    L.push({t:'hdr',l:'사운드'});
    L.push({t:'tog',l:'효과음',g:function(){return cfg.sfx;},s:function(v){cfg.sfx=v;}});
    L.push({t:'sld',l:'효과음 볼륨',g:function(){return cfg.sv;},s:function(v){cfg.sv=v;applyVol();}});
    L.push({t:'tog',l:'배경 음악',g:function(){return cfg.music;},s:function(v){cfg.music=v;}});
    L.push({t:'sld',l:'음악 볼륨',g:function(){return cfg.mv;},s:function(v){cfg.mv=v;applyVol();}});
    L.push({t:'hdr',l:'화면'});
    L.push({t:'cho',l:'해상도 품질',g:function(){return QNAME[cfg.q];},s:function(d){cfg.q=(cfg.q+d+3)%3;relayout();}});
    L.push({t:'tog',l:'CRT 효과',g:function(){return cfg.crt;},s:function(v){cfg.crt=v;}});
    L.push({t:'tog',l:'화면 흔들림',g:function(){return cfg.shake;},s:function(v){cfg.shake=v;}});
    L.push({t:'tog',l:'파티클 효과',g:function(){return cfg.fx;},s:function(v){cfg.fx=v;}});
    L.push({t:'tog',l:'FPS 표시',g:function(){return cfg.fps;},s:function(v){cfg.fps=v;}});
    L.push({t:'tog',l:'자동 전체화면 (모바일)',g:function(){return cfg.afs;},s:function(v){cfg.afs=v;}});
    if(DPRotate.can)L.push({t:'btn',l:function(){return '화면 회전  ·  '+(DPRotate.on?'켜짐':'꺼짐');},a:function(){DPRotate.toggle();}});
    if(document.documentElement.requestFullscreen){
      L.push({t:'btn',l:'전체화면 전환',a:function(){
        if(document.fullscreenElement){document.exitFullscreen();}
        else{document.documentElement.requestFullscreen().catch(function(){});}
      }});
    }
    L.push({t:'hdr',l:'조작'});
    L.push({t:'cho',l:'조작 방식',g:function(){return CNAME[cfg.ctrl];},s:function(d){cfg.ctrl=(cfg.ctrl+d+4)%4;relayout();}});
    L.push({t:'sld',l:'버튼 크기',g:function(){return (cfg.csz-0.7)/0.7;},s:function(v){cfg.csz=0.7+v*0.7;layoutCtl();}});
    L.push({t:'sld',l:'버튼 투명도',g:function(){return (cfg.cop-0.3)/0.7;},s:function(v){cfg.cop=0.3+v*0.7;}});
    L.push({t:'tog',l:'왼손 모드',g:function(){return cfg.lh;},s:function(v){cfg.lh=v;layoutCtl();}});
    L.push({t:'tog',l:'진동',g:function(){return cfg.vib;},s:function(v){cfg.vib=v;if(v)vib(25);}});
    L.push({t:'hdr',l:'데이터'});
    L.push({t:'btn',col:'#ff5577',l:function(){return ui.confirm>0?'모든 슬롯이 삭제됩니다. 한 번 더 탭':'모든 데이터 초기화';},a:function(){
      askReset(function(){
        try{localStorage.removeItem('glowMaze3');localStorage.removeItem('glowMaze2');}catch(e){}
        slots=[newSlot(),newSlot(),newSlot()];
        curSlot=0;
        bindSlot();
        bakeSprites();
        uiOpen('settings',false);
      });
    }});
  }else if(scr==='records'){
    L.push({t:'hdr',l:function(){return 'SLOT '+(curSlot+1)+'  ·  모드별 최고 기록';}});
    for(let i=0;i<MODES.length;i++){
      L.push({t:'kv',l:MODES[i].n,v:function(){return pad6(cs.his[i])+'  ·  Lv.'+cs.lv[i];}});
    }
    L.push({t:'hdr',l:function(){return '업적  '+achCount(cs)+' / '+ACH.length;}});
    for(let i=0;i<ACH.length;i++){
      L.push({t:'row',n:ACH[i].n,d:ACH[i].d,k:i});
    }
  }else if(scr==='help'){
    L.push({t:'hdr',l:'조작'});
    L.push(icoI('stick','#9fe8ff','이동','조이스틱 · 스와이프 · 방향키'));
    L.push(icoI('bolt','#c8ff2e','대시','DASH 버튼 · 스페이스'));
    L.push(icoI('pause','#d9d4ff','일시정지','II 버튼 · P / Esc'));
    L.push({t:'hdr',l:'먹을 것'});
    L.push(icoS(function(){return spr.dot;},'땅콩','모두 먹으면 클리어'));
    L.push(icoS(function(){return spr.pill;},'숙취해소제','부장님을 잠시 집에 보내요'));
    L.push(icoS(function(){return spr.fr[0];},'과일','보너스 점수'));
    L.push({t:'hdr',l:'부장님 4명'});
    const gd=['곧장 쫓아와요','앞길을 막아요','양쪽에서 몰아요','가까우면 도망가요'];
    for(let i=0;i<4;i++)L.push(icoS(function(){return spr.g[i][0][3];},GNAME[i],gd[i],GCOL[i]));
    L.push({t:'hdr',l:'파워업'});
    const pd=['잠깐 빨라져요','한 번 막아줘요','부장님이 전화를 받아요','안주를 끌어당겨요'];
    for(let i=0;i<4;i++)L.push(icoS(function(){return spr.pu[i];},PU_NAME[i],pd[i]));
    L.push({t:'hdr',l:'특별 요소'});
    L.push(icoI('gate','#ff3d6e','게이트','길이 닫혀요 · 경고음 주의'));
    L.push(icoI('star','#ff3df2','피버','3레벨마다 부장님 귀가 타임'));
    L.push(icoI('clock','#2de2ff','막차','시간 안에 최대 점수'));
    L.push(icoI('trophy','#ffe14a','업적 · 슬롯','기록 3칸, 업적 10종'));
  }else if(scr==='tut'){
    L.push({t:'hdr',l:'30초 안내'});
    L.push(icoI('stick','#9fe8ff','이동','화면 아무 데나 밀어서 이동'));
    L.push(icoS(function(){return spr.dot;},'안주를 다 먹으면 클리어','접시를 비워야 일어날 수 있습니다'));
    L.push(icoS(function(){return spr.g[0][0][3];},'부장님 피하기','4명의 추격 방식이 다릅니다','#ff8fe8'));
    L.push(icoI('bolt','#c8ff2e','위기엔 대시','누르면 잠깐 빠르게 지나갑니다'));
    L.push(icoS(function(){return spr.pill;},'숙취해소제 하나는 가짜','어느 것인지는 먹어 봐야 압니다'));
    L.push({t:'btn',big:1,ic:'play',col:'#c8ff2e',l:'시작',a:function(){startGame(false);}});
  }else if(scr==='pause'){
    L.push({t:'btn',big:1,ic:'play',col:'#c8ff2e',l:'계속 도망가기',a:function(){paused=false;}});
    L.push({t:'btn',ic:'gear',l:'설정',a:function(){uiOpen('settings',true);}});
    L.push({t:'btn',ic:'retry',col:'#ffb62e',l:function(){return ui.confirm>0?'타이틀로 나갈까요? 한 번 더 탭':'처음부터';},a:function(){askReset(function(){startGame(false);});}});
    L.push({t:'btn',ic:'home',col:'#ff8fe8',l:'나가기 (진행 저장됨)',a:function(){toTitle();}});
  }
  return L;
}
function drawPanel(){
  const rh=rowH();
  const aw=W-SL-SR;
  const pw=Math.min(aw-12,560);
  const px=SL+(aw-pw)/2;
  const py=ST+6;
  const ph=H-ST-SB-12;
  plate(px,py,pw,ph,rh*0.35,'rgba(10,6,30,0.95)','rgba(160,150,255,0.65)',2);
  ctx.fillStyle='rgba(255,143,232,0.5)';
  ctx.fillRect(px+pw*0.3,py+rh*1.25,pw*0.4,2);
  const title=ui.scr==='slot'?'게임 준비':PANEL_T[ui.scr]||'';
  text(title,px+pw/2,py+rh*0.72,rh*0.5,'#ffffff','center',undefined,FONT_T);
  const bw=rh*1.9,bh=rh*0.8;
  ui.back={x:px+8,y:py+rh*0.32,w:bw,h:bh};
  plate(ui.back.x,ui.back.y,bw,bh,bh*0.3,'rgba(255,143,232,0.1)','rgba(255,143,232,0.85)',1.5);
  ctx.fillStyle='#ff8fe8';
  triPath(ui.back.x+bh*0.45,ui.back.y+bh/2,bh*0.17,ui.scr==='pause'?3:1);
  ctx.fill();
  text(ui.scr==='pause'?'계속':'뒤로',ui.back.x+bh*0.8,ui.back.y+bh/2,rh*0.34,'#ff8fe8','left',false);
  ui.v.x=px+10;
  ui.v.y=py+rh*1.4;
  ui.v.w=pw-20;
  ui.v.h=ph-rh*1.4-8;
  drawList(rh);
}
function drawTitleBg(){
  if(artOk)return;
  const g=70,off=clock*14;
  ctx.strokeStyle='rgba(77,232,255,0.075)';
  ctx.lineWidth=4;
  ctx.lineCap='round';
  ctx.beginPath();
  const nx=Math.ceil(W/g)+2,ny=Math.ceil(H/g)+2;
  for(let j=-1;j<ny;j++){
    for(let i=-1;i<nx;i++){
      const hh=((i*73856093)^(j*19349663))>>>0;
      const x=i*g+(off%g),y=j*g+(off%g);
      const k=hh%4;
      if(k===0){ctx.moveTo(x,y);ctx.lineTo(x+g*0.7,y);}
      else if(k===1){ctx.moveTo(x,y);ctx.lineTo(x,y+g*0.7);}
      else if(k===2){ctx.moveTo(x,y+g*0.7);ctx.lineTo(x,y);ctx.lineTo(x+g*0.4,y);}
    }
  }
  ctx.stroke();
  ctx.lineCap='butt';
}
function drawTitle(){
  const lnd=W>H*1.1,rh0=Math.max(touchDev?46:40,Math.min(54,H*.07)),n0=ui.list.length;
  ui.back=null;ui.v.w=Math.min((W-SL-SR)*(lnd?.42:.84),400);ui.v.x=lnd?W*.74-ui.v.w/2:(W-ui.v.w)/2;
  ui.v.h=Math.min(rh0*(n0*1.12+.7),(H-ST-SB)*(lnd?.56:.4));ui.v.y=H-SB-ui.v.h-8;
  KV.draw(ctx,W,H,uiClock,ui.v.y-6,ST);
  ctx.globalAlpha=1;
  drawList(lnd?Math.min(rh0,ui.v.h/(n0*1.12+.7)):rh0);
  return;
  ctx.globalAlpha=Math.min(1,uiClock*1.3);
  drawTitleBg();
  const land=!portrait;
  const aw=W-SL-SR,ah=H-ST-SB;
  const ox=SL;
  const cx=land?ox+aw*0.27:ox+aw/2;
  const fs=(land?Math.max(24,Math.min(aw*0.075,H*0.15,72)):Math.max(28,Math.min(aw*0.14,H*0.085,84)))*(1+0.015*Math.sin(clock*3));
  const cy=land?ST+ah*0.25:ST+ah*0.1;
  let bestAll=0;
  for(let i=0;i<MODES.length;i++)if(his[i]>bestAll)bestAll=his[i];
  const tw=Math.max(150,fs*3.6);
  plate(cx-tw/2,ST+ah*0.012,tw,Math.max(24,fs*0.5),Math.max(12,fs*0.25),'rgba(255,225,74,0.1)','rgba(255,225,74,0.6)',1.5);
  text('TOP  '+pad6(bestAll),cx,ST+ah*0.012+Math.max(24,fs*0.5)/2,Math.max(12,fs*0.3),'#ffe14a','center',false);
  const gl=ctx.createRadialGradient(cx,cy+fs*0.55,0,cx,cy+fs*0.55,fs*3.2);
  gl.addColorStop(0,'rgba(255,60,90,'+(0.26+0.08*Math.sin(clock*4))+')');
  gl.addColorStop(1,'rgba(255,60,90,0)');
  ctx.fillStyle=gl;
  ctx.fillRect(cx-fs*3.4,cy-fs*2.2,fs*6.8,fs*5.4);
  const jit=(clock%4)<0.22?Math.sin(clock*120)*fs*0.025:0;
  const hot=ctx.createLinearGradient(0,cy-fs*0.5,0,cy+fs*0.5);
  hot.addColorStop(0,'#fff36b');
  hot.addColorStop(0.5,'#ff9a2e');
  hot.addColorStop(1,'#ff3d5a');
  if(artOk){
    drawLogo('logo_rage',cx+jit,cy,fs*0.96);
    drawLogo('logo_maze',cx-jit,cy+fs*1.05,fs*0.96);
  }else{
    text('RAGE',cx+jit,cy,fs,hot,'center','#ff4a3a',FONT_T);
    text('MAZE',cx-jit,cy+fs*1.05,fs,'#2de2ff','center',undefined,FONT_T);
  }
  const am=fs*0.2*(1+0.18*Math.sin(clock*9));
  angerMark(cx+fs*1.72,cy-fs*0.4,am,'#ff3d5a');
  const sw=fs*3.1,sh=fs*0.52;
  plate(cx-sw/2,cy+fs*1.7,sw,sh,sh*0.5,'rgba(255,143,232,0.16)','#ff8fe8',2);
  text('2차 가자는 부장님',cx,cy+fs*1.7+sh/2,fs*0.34,'#ff8fe8','center');
  const tg=TAGS[Math.floor(clock/3)%TAGS.length];
  const ta=Math.min(1,(1.5-Math.abs((clock%3)-1.5))*2.4);
  ctx.globalAlpha=Math.min(1,uiClock*1.3)*Math.max(0.15,ta);
  text(tg,cx,cy+fs*2.7,fs*0.28,'#ffe14a','center',false);
  ctx.globalAlpha=Math.min(1,uiClock*1.3);
  const ry=land?ST+ah*0.8:cy+fs*3.5;
  const sz=Math.min(land?aw*0.07:aw*0.12,60);
  if(land)drawParade(ox+aw*0.03,ox+aw*0.5-sz*0.5,ry,sz);
  else drawParade(ox+sz*0.5,ox+aw-sz*0.8,ry,sz);
  ui.back=null;
  if(land){
    ui.v.w=Math.min(aw*0.4,380);
    ui.v.x=ox+aw*0.73-ui.v.w/2;
    ui.v.y=ST+ah*0.08;
    ui.v.h=ah*0.84;
    text('@dev_game_psh',cx,ST+ah*0.96,Math.max(11,fs*0.24),'#8f86c9','center',false);
  }else{
    ui.v.w=Math.min(aw*0.86,400);
    ui.v.x=ox+(aw-ui.v.w)/2;
    ui.v.y=ry+sz*1.7;
    ui.v.h=H-SB-ui.v.y-26;
    text('@dev_game_psh',W/2,H-SB-12,12,'#8f86c9','center',false);
  }
  drawList(Math.max(touchDev?46:40,Math.min(54,H*0.07)));
  ctx.globalAlpha=1;
}
function drawToasts(){
  for(let i=0;i<toasts.length;i++){
    const t=toasts[i];
    const y=ST+26+i*40;
    const fs=16;
    const s='★ 업적  '+t.s;
    ctx.font=fontBold+fs+'px '+FONT;
    const w=ctx.measureText(s).width+30;
    ctx.globalAlpha=Math.min(1,t.t*1.5);
    plate(W/2-w/2,y-18,w,36,18,'rgba(10,6,30,0.95)','#ffe14a',2);
    text(s,W/2,y,fs,'#ffe14a','center',false);
    ctx.globalAlpha=1;
  }
}
function toTitle(){
  paused=false;
  if(hi>his[cfg.mode])his[cfg.mode]=hi;
  save();
  state='title';
  stateT=0;
  ui.stack=['title','slots'];
  uiOpen('slot',false);
}
function uiNav(d){
  const n=ui.list.length;
  if(n===0)return;
  let i=ui.sel;
  for(let c=0;c<n;c++){
    i=(i+d+n)%n;
    if(isAct(ui.list[i])){ui.sel=i;ui.ensure=true;SFX.tick();return;}
  }
}
function uiAdj(d){
  const it=ui.list[ui.sel];
  if(it&&(it.t==='cho'||it.t==='sld'||it.t==='tog'))itemAct(it,d);
}
function uiEnter(){
  const it=ui.list[ui.sel];
  if(it&&it.t!=='sld')itemAct(it,1);
}
function uiDown(p){
  ui.vel=0;
  ui.drag=false;
  p.it=null;
  p.sl=null;
  p.bk=false;
  if(ui.back&&inBtn(ui.back,p.x,p.y)){p.bk=true;return;}
  const it=itemAt(p.x,p.y);
  if(it&&it.t==='sld'){p.sl=it;ui.sel=ui.list.indexOf(it);sldSet(it,p.x);}
  p.it=it;
}
function uiMove(p,x,y){
  if(p.sl){sldSet(p.sl,x);p.moved=true;return;}
  if(!p.moved&&Math.abs(y-p.sy)<9)return;
  p.moved=true;
  ui.drag=true;
  const dy=y-p.y;
  ui.scroll-=dy;
  ui.vel=-dy*60;
  p.y=y;
  p.x=x;
}
function uiUp(p,x,y){
  ui.drag=false;
  if(p.sl){SFX.tick();save();return;}
  if(p.moved)return;
  if(p.bk){if(inBtn(ui.back,x,y))uiBack();return;}
  const it=itemAt(x,y);
  if(!it||it!==p.it)return;
  ui.sel=ui.list.indexOf(it);
  if(it.t==='cho')itemAct(it,x<it.x+it.w*0.725?-1:1);
  else itemAct(it,1);
}
function uiUpdate(dt){
  if(ui.confirm>0)ui.confirm-=dt;
  if(!ui.drag&&Math.abs(ui.vel)>1){
    ui.scroll+=ui.vel*dt;
    ui.vel*=Math.pow(0.02,dt);
  }
}
function inBtn(b,x,y){const m=6;return x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;}
