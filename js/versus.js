const baseChaseUpdate=update,baseChasePause=togglePause,baseChaseLevel=startLevel;
let chaseSeed=0;
update=dt=>{
  if(Match.frozen)return;
  if(Match.playing){lives=3;extra=true;}
  baseChaseUpdate(dt);
};
togglePause=()=>{if(Match.playing)Match.askQuit();else baseChasePause();};
startLevel=()=>{
  if(Match.playing)DPMulti.withSeed(chaseSeed+level,baseChaseLevel);
  else baseChaseLevel();
};
const MP=Match.setup({
  game:'Mini_RageMaze',title:'2차 도망 대결',desc:'같은 골목에서 90초 동안 도망칩니다. 점수가 높은 쪽이 이깁니다. 1,500점마다 상대 부장님이 신이 나서 빨라집니다.',
  rule:'score',time:90,aiScore:[1800,3800,6500],aiStep:10,attackEvery:1500,attackText:'상대가 부장님을 신나게 했습니다',
  theme:{accent:'#c8ff2e',accentInk:'#1a0a2e',bg:'#2a1248',ink:'#ffffff',line:'#0d0618',font:'"Noto Sans KR",system-ui,sans-serif'},hudTop:32,hudLand:'top:168px;left:14.5%'
},{
  prepare(m){
    chaseSeed=m.seed;
    cfg.mode=0;paused=false;ui.stack=[];
    startGame(false);
  },
  score:()=>score,
  attacked(n){rageT=Math.min(12,Math.max(0,rageT)+5*n);}
});
