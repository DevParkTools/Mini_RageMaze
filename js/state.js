'use strict';
const cv=document.getElementById('c');
const ctx=cv.getContext('2d');
const saEl=document.getElementById('sa');
const ACH=[
{n:'안주 시식',d:'땅콩 한 알 먹기',t:function(){return cs.dots>=1;}},
{n:'안주 도둑',d:'땅콩 1,000알 먹기',t:function(){return cs.dots>=1000;}},
{n:'역공 성공',d:'숙취해소제 하나로 부장님 4명 귀가',t:function(){return sess.chain4===1;}},
{n:'젓가락 불꽃',d:'30콤보 달성',t:function(){return statCombo>=30;}},
{n:'과일 안주 담당',d:'과일 3개 먹기',t:function(){return statFruit>=3;}},
{n:'흥 폭발',d:'피버 돌입',t:function(){return sess.fever===1;}},
{n:'회비 1만 원',d:'1만 점 달성',t:function(){return score>=10000;}},
{n:'완벽한 도망',d:'한 번도 안 잡히고 클리어',t:function(){return sess.clean===1;}},
{n:'6차 생존자',d:'레벨 6 도달',t:function(){return level>=6;}},
{n:'회식 개근',d:'10판 플레이',t:function(){return cs.plays>=10;}}
];
const T=new Uint8Array(COLS*ROWS);
const D=new Uint8Array(COLS*ROWS);
const GT=new Uint8Array(COLS*ROWS);
const seen=new Uint8Array(COLS*ROWS);
const stk=new Int16Array(COLS*ROWS);
const opts=new Int8Array(4);
let slots=[newSlot(),newSlot(),newSlot()],curSlot=0;
let cs=slots[0];
let his=cs.his,lvB=cs.lv;
let W=0,H=0,dpr=1,cell=16,mx=0,my=0,mw=0,mh=0,portrait=true,hudT=0,hudB=0;
let state='title',stateT=0,paused=false,clock=0,muted=false;
let level=1,score=0,hi=0,lives=3,extra=false,eatenDots=0,fruit=null,fruitTh=[0,0];
let mazeIdx=0,dotsTotal=0,dotsLeft=0,startC=10,startR=17;
let mode=0,modeIdx=0,modeT=0,modeSeq=[],frightT=0,chain=0,hitStop=0;
let ghostBase=6,readyDur=2,flashOn=false,deathFx=false,burstDone=false;
let ptC=10,ptR=17,plx=10,ply=17;
let cacheN=null,cacheW=null,crtCv=null;
let pops=[],parts=[],stars=[];
let wExp=1e9,cheer={s:'',t:0,col:'#ffffff'},rageT=0,fakeK=-1,roastS='',tauntT=0,tauntCd=3,tauntS='',tauntId=0,rings=[],flashR=0,sh0=0;
let fever=false,feverT=0,feverDone=false;
let comboN=0,comboT=0,dotSlow=0,lastSfx=0;
let dashT=0,dashCd=0,invT=0,speedT=0,shieldT=0,freezeT=0,magnetT=0;
let pu=null,puT=10;
let gates=[],gateClosed=false,gateT=8,gatePhase=0;
let shakeT=0,musT=0,musStep=0;
let statDots=0,statGhosts=0,statCombo=0,statFruit=0,diedThisLevel=false,newBest=false,bestAtStart=0;
let timeLeft=0,achT=0,toasts=[],uiClock=0,fpsV=0,fpsN=0,fpsT=0;
let touchDev=!!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);
let SL=0,ST=0,SR=0,SB=0,ctlH=0;
const ghosts=[0,1,2,3].map(function(i){
  return {id:i,c:10,r:9,dx:0,dy:0,t:0,x:10,y:11,state:'house',fright:false,rev:false,release:0,onTile:null};
});
let ac=null,mg=null,gS=null,gM=null,dotAlt=0;
const SFX={
  dot:function(){dotAlt^=1;tone((dotAlt?520:390)+Math.min(comboN,40)*11,0.07,'square',0.15);},
  cheer:function(){[784,988,1318,1568].forEach(function(f,i){tone(f,0.1,'triangle',0.26,i*0.06);});},
  pill:function(){tone(180,0.3,'sawtooth',0.28,0,900);tone(120,0.3,'square',0.18,0.05,600);},
  ghost:function(){tone(260,0.28,'square',0.28,0,1100);},
  fruit:function(){[660,880,1180].forEach(function(f,i){tone(f,0.11,'triangle',0.3,i*0.07);});},
  womp:function(){[300,260,220,160].forEach(function(f,i){tone(f,0.22,'sawtooth',0.26,i*0.2,-40);});},
  laugh:function(){for(let i=0;i<5;i++)tone(i%2?420:520,0.08,'square',0.16,i*0.1);},
  death:function(){tone(700,0.9,'sawtooth',0.3,0,-620);tone(500,0.8,'square',0.16,0.15,-420);},
  start:function(){[392,523,659,784,659,784,1046].forEach(function(f,i){tone(f,0.13,'square',0.2,i*0.12);});},
  clear:function(){[523,659,784,1046,784,1046,1318].forEach(function(f,i){tone(f,0.12,'triangle',0.3,i*0.1);});},
  life:function(){[880,1175,1568].forEach(function(f,i){tone(f,0.12,'square',0.2,i*0.08);});},
  over:function(){[392,330,262,196].forEach(function(f,i){tone(f,0.28,'sawtooth',0.24,i*0.22);});},
  dash:function(){tone(300,0.2,'sawtooth',0.2,0,800);},
  power:function(){[523,784,1046,1568].forEach(function(f,i){tone(f,0.09,'triangle',0.28,i*0.05);});},
  shield:function(){tone(900,0.3,'square',0.25,0,-700);},
  freeze:function(){tone(1500,0.35,'sine',0.25,0,-1100);},
  gateWarn:function(){tone(1200,0.06,'square',0.12);tone(1200,0.06,'square',0.12,0.14);tone(1200,0.06,'square',0.12,0.28);},
  gateClose:function(){tone(120,0.2,'square',0.3,0,-50);},
  fever:function(){[440,554,659,880,1108,1318].forEach(function(f,i){tone(f,0.1,'square',0.2,i*0.07);});},
  tick:function(){tone(700,0.05,'square',0.1);}
};
let artOk=false;
pl.onTile=function(p){
  eatAt(p.r*COLS+p.c);
  return false;
};
for(let i=0;i<4;i++)ghosts[i].onTile=ghostTile;
let bgG=null;
