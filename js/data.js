'use strict';
const COLS=21,ROWS=23;
const DX=[0,-1,0,1],DY=[-1,0,1,0];
const DASH_CD=4.5;
const UPP=[
["#.....#....","#.###.#.###","#o###.#.###","#..........","#.###.###.#","#.###.###.#","#.........#","#.###.###.#"],
["#o.........","#.##.####.#","#.##.####.#","#..........","#.#.##.##.#","#.#.##.##.#","#.........#","#.###.#.#.#"],
["#o.........","#.#.###.#.#","#.#.....#.#","#.#.###.#.#","#.........#","#.###.#.###","#.###.#.###","#.###.#.###"]
];
const LOW=[
["#.###.#.###","#.###.#.###","#.....#...P","#.###.###.#","#.###.###.#","#o........#","#.###.###.#","#.........."],
["#.##.###.##","#.##.###.##","#.........P","#.#######.#","#.........#","#o##.#.##.#","#.##.#.##.#","#.........."],
["#.###.#.###","#.###.#.###","#.###.#.###","#.........P","#.#.###.#.#","#.#.....#.#","#.#.###.#.#","#o........."]
];
const MID=["#..........","######.###-","       ##GG","######.####","#.........."];
const MAZES=[
{u:0,l:0,color:'#3d7bff',fill:'#07122e'},
{u:1,l:1,color:'#b34bff',fill:'#16082e'},
{u:2,l:2,color:'#18e0a8',fill:'#04221c'},
{u:0,l:1,color:'#ff4fa3',fill:'#2a0a1e'},
{u:2,l:0,color:'#ffb62e',fill:'#2a1b05'}
];
const MAZE_NAMES=['1차 고깃집 골목','2차 호프 거리','3차 노래방 상가','4차 포장마차촌','첫차 기다리는 역 앞'];
const MODES=[
{n:'1차',d:'부장님 4명 · 생명 3개',lives:3,gm:1,fog:false},
{n:'정전',d:'어두운 골목 · 부장님 얼굴만 빛남',lives:3,gm:1.02,fog:true},
{n:'연말 송년회',d:'빠른 부장님 · 생명 2개',lives:2,gm:1.22,fog:false},
{n:'막차',d:'120초 · 안주를 먹으면 시간이 늘어남',lives:3,gm:1.05,fog:false,tm:true}
];
const SKINS=[
{n:'김신입',c:'#c8ff2e',h:'#f6ffb8'},
{n:'이사원',c:'#35e6ff',h:'#c9f8ff'},
{n:'박인턴',c:'#ff6fd0',h:'#ffd2f0'},
{n:'최주임',c:'#ffd23a',h:'#fff0a8'}
];
const GCOL=['#ff3df2','#ff8a1e','#2de2ff','#a374ff'];
const GNAME=['건배 부장님','어깨동무 부장님','노래방 부장님','해장국 부장님'];
const SCT=[[24,-3],[-4,-3],[24,26],[-4,26]];
const EYE={x:10,y:9};
const FRUIT_X=10,FRUIT_Y=13;
const FRUIT_PTS=[100,300,500,700,1000,2000,3000,5000];
const GBODY=[
"#...........#",
"##.........##",
".###########.",
"#############",
"#############",
"#############",
"#############",
"#############",
"#############",
"#############",
".###########."
];
const GLEG=[
[".##.##.##.##.",".#..#...#..#."],
["##.##.#.##.##","#..#.....#..#"]
];
const PAL={r:'#ff3355',g:'#33ff66',o:'#ff9a1e',y:'#ffe14a',w:'#ffffff',b:'#4de8ff',p:'#ff4fa3',d:'#118a3c',k:'#a0602a'};
const FM=[
{glow:'#ff3355',rows:[".....gg..","....g.g..","...g...g.","..g....g.",".rr...rr.","rrrr.rrrr","rrrr.rrrr",".rr...rr.","........."]},
{glow:'#ff3355',rows:["...ggg...",".rrrrrrr.","rrrwrrwrr","rrrrrrrrr",".rrwrrwr.",".rrrrrrr.","..rrwrr..","...rrr...","....r...."]},
{glow:'#ff9a1e',rows:["....gg...","...gg....","..ooooo..",".ooooooo.","ooooyoooo","ooooooooo",".ooooooo.","..ooooo..","........."]},
{glow:'#ff4fa3',rows:["....k.gg.",".....kg..","..pp.pp..",".ppppppp.","pppwppppp","ppppppppp",".ppppppp.","..pppp...","...pp...."]},
{glow:'#33ff66',rows:["..ggggg..",".gdgggdg.","ggdgggdgg","gdgggggdg","gdgggggdg","ggdgggdgg",".gdgggdg.","..ggggg..","........."]},
{glow:'#ffe14a',rows:["....y....","...yyy...","yyyyyyyyy",".yyyyyyy.","..yyyyy..","..yyyyy..",".yyy.yyy.",".yy...yy.","........."]},
{glow:'#ffe14a',rows:["....y....","...yyy...","..yyyyy..","..yywyy..",".yyywyyy.",".yyyyyyy.","yyyyyyyyy","....o....","........."]},
{glow:'#4de8ff',rows:["..bbb....",".b...b...",".b...b...","..bbb....","...b.....","...b.....","...bb....","...b.....","...bb...."]}
];
const PU_M=[
{glow:'#ffe14a',rows:[".....yy..","....yy...","...yy....","..yyyyyy.",".....yy..","....yy...","...yy....","..y......","........."]},
{glow:'#4de8ff',rows:["bbbbbbbbb","bwwwwwwwb","bwwwwwwwb","bwwwwwwwb",".bwwwwwb.",".bwwwwwb.","..bwwwb..","...bwb...","....b...."]},
{glow:'#bfe9ff',rows:["....w....",".w..w..w.","..w.w.w..","...www...","wwwwwwwww","...www...","..w.w.w..",".w..w..w.","....w...."]},
{glow:'#ff3355',rows:["ww.....ww","ww.....ww","rr.....rr","rr.....rr","rrr...rrr",".rrrrrrr.","..rrrrr..","....r....","........."]}
];
const PU_NAME=['택시','핑계','전화 통화','봉투'];
const QNAME=['자동','최고','절약'];
const CNAME=['자동','스와이프','조이스틱','D-패드'];
const PANEL_T={tut:'플레이 방법',slots:'세이브 파일',settings:'설정',records:'기록 · 업적',help:'조작법 · 도움말',pause:'일시정지'};
const BASSN=[55,55,82.41,55,65.41,65.41,98,65.41,73.42,73.42,110,73.42,61.74,61.74,92.5,61.74];
const ARP=[1,1.5,2,1.5];
const TG={x:0,y:0};
const GP={x:0,y:0};
const TPX={x:0,y:0};
const cfg={mode:0,skin:0,sfx:true,music:true,sv:1,mv:0.7,crt:false,vib:true,q:0,ctrl:0,csz:1,cop:0.8,lh:false,fps:false,shake:true,fx:true,afs:true,tut:false,v:4};
const TAUNT=['2차 가야지?','건배!','딱 한 잔만!','김신입 어디 가?','막차 끊겼어','노래 하나만 부르고','내가 산다니까','우리 팀 분위기 좋잖아','대리 불러 줄게','여기 맥주 하나 추가요'];
const TAUNT_F=['어, 아내 전화다','내일 아침 회의가 있네','속이 좀 안 좋네','나 먼저 들어갈게','택시! 택시!'];
const ROAST=['부장님이 어깨동무를 했다. 빠져나갈 수 없다','마이크를 건네받았다. 예약곡이 12개다','“막내가 한 곡 해야지”','잔이 채워졌다. 셋이서 채웠다','화장실 간다고 했는데 부장님도 간다고 했다','택시를 잡았는데 부장님이 타고 있었다','집이 같은 방향이라고 한다','건배사를 시켰다. 준비한 것이 없다','전화 받는 척했는데 전화가 거꾸로였다','2차 장소가 우리 집으로 정해졌다','내일 휴가인 것을 들켰다','부장님이 신발을 숨겼다'];
const READY_T=['1차가 끝났습니다','계산은 끝났습니다','가방을 챙겼습니다','신발 끈을 묶었습니다','부장님이 화장실에 갔습니다','지금입니다'];
const CLEAR_T=['무사히 빠져나왔다','다음 골목에도 부장님이 있다','부장님이 다른 팀을 잡았다','막차까지 한 정거장'];
const RANKS=[[0,'F · 5차까지 참석','#ff5a6e'],[800,'E · 4차까지 참석','#ff9a5a'],[2500,'D · 3차에서 탈출','#ffd23a'],[6000,'C · 2차에서 탈출','#c8ff2e'],[12000,'B · 건배만 하고 탈출','#35e6ff'],[25000,'A · 계산할 때 탈출','#a374ff'],[50000,'S · 회식이 있는 줄도 몰랐음','#ff3df2']];
const TAGS=['부장님은 4명, 출구는 없음','“딱 한 잔만”은 평균 네 잔','부장님들은 지치지 않는다','노래방 예약곡 12개 대기 중','집에 가는 사람이 이기는 게임','숙취해소제를 먹으면 부장님이 집에 간다','숙취해소제 하나는 가짜다','막차는 11시 48분','회식은 자율 참석이라고 들었다','오늘은 화요일이다'];
const sess={chain4:0,fever:0,clean:0};
const ctl={kind:0,on:false,R:40,sx:0,sy:0,kx:0,ky:0,id:-1,dir:-1,bx:0,by:0,br:24};
const ui={scr:'title',list:[],sel:0,scroll:0,max:0,vel:0,drag:false,stack:[],confirm:0,ensure:false,v:{x:0,y:0,w:0,h:0},back:null,vc:false,total:0};
const btnM={x:0,y:0,w:0,h:0},btnP={x:0,y:0,w:0,h:0},btnQ={x:0,y:0,w:0,h:0};
const spr={p:[],g:[],f:[],e:[],fr:[],pu:[],dot:null,pill:null,life:null};
const pl={c:10,r:17,dx:0,dy:0,t:0,wx:0,wy:0,fx:-1,fy:0,speed:7,onTile:null};
const art={};
const LOOK=[[0,-1],[-1,0],[0,1],[1,0],[0,0]];
const MS={5:['땅콩 5알','#ffe14a',50],12:['안주 12개','#c8ff2e',120],25:['접시 하나 비움','#2de2ff',250],50:['안주 50개. 배부르다','#ff8fe8',500],100:['100개. 부장님이 눈치챘다','#ffe14a',1000],150:['150개. 사장님이 서비스를 준다','#c8ff2e',1500],200:['200개. 가게 마감 시간이다','#ff3df2',2500]};
const FONT='"Noto Sans KR","Pretendard","Malgun Gothic","Apple SD Gothic Neo","Segoe UI",Roboto,sans-serif';
const FONT_T='"Black Han Sans","Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const fontBold='bold ';
const goB={r:{x:0,y:0,w:0,h:0},t:{x:0,y:0,w:0,h:0}};
const KEYS={ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3,KeyW:0,KeyA:1,KeyS:2,KeyD:3};
const pad0={u:false,d:false,l:false,r:false,a:false,b:false,s:false};
