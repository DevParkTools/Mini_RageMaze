const cfgSwitch=(tab,label,k,hint)=>({tab,type:'toggle',label,hint,get:()=>cfg[k],set:v=>{cfg[k]=v}});
DPQuality.seed(cfg.q===1?'max':cfg.q===2?'mid':'auto');
DPQuality.onChange(relayout);
DPSettings.setup({
theme:{bg:'#2a1248',text:'#ffffff',accent:'#c8ff2e',accentText:'#1a0a2e',line:'#0d0618',off:'#5b4380'},
onChange(){applyVol();save()},
rows:[
cfgSwitch('sound','배경음 켜기','music'),
{tab:'sound',type:'range',label:'배경음',get:()=>cfg.mv,set:v=>{cfg.mv=v}},
cfgSwitch('sound','효과음 켜기','sfx'),
{tab:'sound',type:'range',label:'효과음',get:()=>cfg.sv,set:v=>{cfg.sv=v}},
DPFX.row,
cfgSwitch('screen','화면 흔들림','shake'),
cfgSwitch('screen','파티클 효과','fx'),
cfgSwitch('screen','옛날 모니터 효과','crt'),
cfgSwitch('screen','시작할 때 전체 화면','afs'),
{tab:'control',type:'choice',label:'이동 방식',options:[[0,'자동'],[1,'밀기'],[2,'조이스틱'],[3,'십자키']],get:()=>cfg.ctrl,set:v=>{cfg.ctrl=v;relayout()}},
{tab:'control',type:'range',label:'버튼 크기',min:.7,max:1.4,step:.05,get:()=>cfg.csz,set:v=>{cfg.csz=v;layoutCtl()}},
{tab:'control',type:'range',label:'버튼 진하기',min:.3,max:1,step:.05,get:()=>cfg.cop,set:v=>{cfg.cop=v}},
{tab:'control',type:'toggle',label:'왼손 모드',get:()=>cfg.lh,set:v=>{cfg.lh=v;layoutCtl()}},
{tab:'control',type:'toggle',label:'진동',get:()=>cfg.vib,set:v=>{cfg.vib=v;if(v)vib(25)}},
{tab:'game',type:'button',label:'모든 기록 지우기',text:'지우기',danger:true,close:true,when:()=>ui.scr!=='pause',run(){
try{localStorage.removeItem('glowMaze3');localStorage.removeItem('glowMaze2')}catch(e){}
slots=[newSlot(),newSlot(),newSlot()];curSlot=0;bindSlot();bakeSprites();save();
}}
]
});
