'use strict';
function newSlot(){
  return {used:false,mode:0,skin:0,his:[0,0,0,0],lv:[1,1,1,1],ck:null,plays:0,time:0,dots:0,ghosts:0,fruit:0,ach:[0,0,0,0,0,0,0,0,0,0]};
}
function bindSlot(){
  cs=slots[curSlot];
  his=cs.his;
  lvB=cs.lv;
  cfg.mode=cs.mode;
  cfg.skin=cs.skin;
  hi=his[cfg.mode];
}
function fixSlot(s){
  const d=newSlot();
  if(!s||typeof s!=='object')return d;
  d.used=!!s.used;
  d.mode=(s.mode>=0&&s.mode<MODES.length)?(s.mode|0):0;
  d.skin=(s.skin>=0&&s.skin<SKINS.length)?(s.skin|0):0;
  for(let i=0;i<MODES.length;i++){
    d.his[i]=(Array.isArray(s.his)&&s.his[i]>=0)?+s.his[i]:0;
    d.lv[i]=(Array.isArray(s.lv)&&s.lv[i]>=1)?(s.lv[i]|0):1;
  }
  d.plays=s.plays>0?(s.plays|0):0;
  d.time=s.time>0?+s.time:0;
  d.dots=s.dots>0?(s.dots|0):0;
  d.ghosts=s.ghosts>0?(s.ghosts|0):0;
  d.fruit=s.fruit>0?(s.fruit|0):0;
  if(Array.isArray(s.ach))for(let i=0;i<ACH.length;i++)d.ach[i]=s.ach[i]?1:0;
  const k=s.ck;
  if(k&&k.level>=2&&k.mode>=0&&k.mode<MODES.length&&k.lives>=1){
    d.ck={mode:k.mode|0,level:k.level|0,score:+k.score||0,lives:k.lives|0,time:+k.time||0};
  }
  return d;
}
function loadSave(){
  try{
    const raw=localStorage.getItem('glowMaze3');
    if(raw){
      const s=JSON.parse(raw);
      if(s&&s.cfg){
        const c=s.cfg;
        ['sfx','music','crt','vib','lh','fps','shake','fx','afs','tut'].forEach(function(k){if(typeof c[k]==='boolean')cfg[k]=c[k];});
        if(c.sv>=0&&c.sv<=1)cfg.sv=c.sv;
        if(c.mv>=0&&c.mv<=1)cfg.mv=c.mv;
        if(c.csz>=0.7&&c.csz<=1.4)cfg.csz=c.csz;
        if(c.cop>=0.3&&c.cop<=1)cfg.cop=c.cop;
        if(c.q===0||c.q===1||c.q===2)cfg.q=c.q;
        if(c.ctrl>=0&&c.ctrl<=3)cfg.ctrl=c.ctrl|0;
      }
      if(s&&Array.isArray(s.slots))for(let i=0;i<3;i++)slots[i]=fixSlot(s.slots[i]);
      if(s&&s.cur>=0&&s.cur<3)curSlot=s.cur|0;
    }else{
      const o=JSON.parse(localStorage.getItem('glowMaze2')||'null');
      if(o){
        const sl=newSlot();
        if(Array.isArray(o.his))for(let i=0;i<3;i++)if(o.his[i]>0)sl.his[i]=+o.his[i];
        if(Array.isArray(o.lv))for(let i=0;i<3;i++)if(o.lv[i]>=1)sl.lv[i]=o.lv[i]|0;
        if(o.cfg){
          if(o.cfg.mode>=0&&o.cfg.mode<3)sl.mode=o.cfg.mode|0;
          if(o.cfg.skin>=0&&o.cfg.skin<SKINS.length)sl.skin=o.cfg.skin|0;
        }
        sl.used=sl.his[0]+sl.his[1]+sl.his[2]>0;
        slots[0]=sl;
      }
    }
  }catch(e){}
  bindSlot();
}
function save(){
  try{localStorage.setItem('glowMaze3',JSON.stringify({cfg:cfg,slots:slots,cur:curSlot}));}catch(e){}
}
function loadMaze(i){
  mazeIdx=i%MAZES.length;
  const m=MAZES[mazeIdx];
  const half=['###########'].concat(UPP[m.u],MID,LOW[m.l],['###########']);
  dotsTotal=0;
  for(let r=0;r<ROWS;r++){
    const h=half[r];
    const full=h+h.slice(0,10).split('').reverse().join('');
    for(let c=0;c<COLS;c++){
      const ch=full[c];
      const k=r*COLS+c;
      let t=0,d=0;
      if(ch==='#')t=1;
      else if(ch==='-')t=2;
      else if(ch==='G')t=3;
      else if(ch==='.')d=1;
      else if(ch==='o')d=2;
      else if(ch==='P'){startC=c;startR=r;}
      T[k]=t;
      D[k]=d;
      if(d)dotsTotal++;
    }
  }
  dotsLeft=dotsTotal;
  eatenDots=0;
  fruitTh=level===1?[8,Math.floor(dotsTotal*0.5)]:[Math.floor(dotsTotal*0.28),Math.floor(dotsTotal*0.62)];
  fruit=null;
  GT.fill(0);
  gates=[];
}
function loadArt(){
  const keys=Object.keys(ART_SRC);
  let left=keys.length;
  keys.forEach(function(k){
    const im=new Image();
    im.onload=function(){
      if(--left>0)return;
      artOk=true;
      bakeSprites();
      buildCaches();
    };
    im.src=ART_SRC[k];
    art[k]=im;
  });
}
