// 384 × 216 scene coordinates, shared with the transparent interaction layer.
const spots = { water:[247,177], phone:[340,142], captain:[253,100], shootTeammate:[103,88], concernedTeammate:[284,88] };
const crossingDelay=500;
function crossingX(elapsed){return 375-363*Math.min(1,Math.max(0,elapsed-crossingDelay)/14500)}
const palette = { ink:'#253038', skin:'#ecab78', light:'#ffe0a4', green:'#437453', orange:'#e48347' };
const ambulanceTiming={load:2600,drive:2000};
function drawRewardStar(c,half){
 const points=Array.from({length:10},(_,i)=>{
  const angle=i*Math.PI/5-Math.PI/2,r=i%2?27:51;
  return [60+Math.cos(angle)*r,61+Math.sin(angle)*r];
 });
 c.beginPath();
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i],next=points[(i+1)%points.length],prev=points[(i+9)%points.length];
  const round=i%2?.22:.26;
  const before=[x+(prev[0]-x)*round,y+(prev[1]-y)*round];
  if(i===0)c.moveTo(...before);else c.lineTo(...before);
  c.quadraticCurveTo(x,y,x+(next[0]-x)*round,y+(next[1]-y)*round);
 }
 c.closePath();c.lineWidth=7;c.lineJoin='round';c.strokeStyle='#69472e';c.stroke();
 c.fillStyle='#ffd064';c.fill();
 if(half){
  c.save();c.clip();c.fillStyle='#a9b1bb';c.fillRect(60,0,60,120);c.restore();
 }
 c.fillStyle='#61432f';
 for(const x of [50,70]){c.beginPath();c.ellipse(x,60,2.5,3.5,0,0,Math.PI*2);c.fill()}
 c.beginPath();c.moveTo(55,69);c.quadraticCurveTo(60,75,65,69);c.lineWidth=2;c.stroke();
 for(const x of [43,77]){
  c.fillStyle=half&&x>60?'#d2d5da':'#f49a78';
  c.beginPath();c.ellipse(x,67,4,2,0,0,Math.PI*2);c.fill();
 }
}
function drawArt(c, view, state, t=0) {
 const p=palette;
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const poly=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const ring=(x,y,a,b,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.stroke()};
 const ball=(x,y,s=1)=>{pRect(x,y,[[2,0,6,10,p.ink],[0,2,10,6,p.ink],[2,2,6,6,p.orange],[2,4,6,1,'#763f2c'],[5,2,1,6,'#763f2c'],[2,2,2,2,'#ffb66e']],s)};
 function pRect(x,y,parts,s){parts.forEach(([a,b,w,h,k])=>r(x+a*s,y+b*s,w*s,h*s,k))}
 function person(x,y,shirt,s=1,phone=false,step=0,seated=false){
  const top=y-(seated?20:25)*s;
  pRect(x-7*s,top,[[0,seated?21:24,seated?22:16,3,'#344e46'],[4,0,8,2,p.ink],[2,2,12,8,p.ink],[4,5,8,5,p.skin],[10,6,2,2,'#663f37'],[3,10,10,10,p.ink],[4,11,8,7,shirt],[5,12,4,2,'#fff2c6'],[4,18,8,4,'#303849']],s);
  const pose=seated
   ?[[1,12,3,8,p.skin],[0,19,4,3,p.skin],[11,12,3,6,p.skin],[13,16,4,3,p.skin],[10,17,7,4,'#303849'],[15,18,4,4,p.skin],[18,20,5,2,'#faf1d8'],[12,21,5,2,'#faf1d8']]
   :[[1,11,3,7,p.skin],[12,11,3,7,p.skin],[4,22,3,3+step,p.skin],[9,22,3,3-step,p.skin],[2,24+step,5,2,'#faf1d8'],[9,24-step,5,2,'#faf1d8']];
  pRect(x-7*s,top,pose,s);
  if(phone)pRect(x-7*s,y-25*s,[[10,11,5,6,p.ink],[11,12,3,3,'#a3d8e4']],s);
 }
 function hoop(x,y,s=1){
  pRect(x,y,[[18,15,3,56,p.ink],[20,15,2,56,'#879688'],[0,0,36,19,p.ink],[2,2,32,15,'#e6e9cf'],[12,7,13,9,'#a85b45'],[14,9,9,6,'#e6e9cf'],[9,16,20,3,'#e87d49'],[11,19,2,8,'#e6e9cf'],[25,19,2,8,'#e6e9cf'],[14,25,11,2,'#e6e9cf']],s);
 }
 function showFeedback(x,y){
  if(!state.feedback)return;
  const stars=state.feedback.stars;
  const color=stars===1?'#448c5b':stars===.5?'#b8872f':'#ac5146';
  person(x,y+32,'#e07e4f',1.35);
  r(x-2,y-14,4,26,p.ink);r(x-14,y-33,28,23,p.ink);r(x-12,y-31,24,19,color);
  c.fillStyle='#fff0cf';c.font='bold 15px sans-serif';c.textAlign='center';
  c.fillText(stars===1?'✓':stars===.5?'!':'×',x,y-16);
 }
 if(view==='feedback'){showFeedback(20,36);return}
 function landscape(){
  r(0,0,384,216,'#7cbbc0');
  for(const [x,y] of [[15,18],[100,28],[230,17],[332,33]])pRect(x,y,[[0,4,37,6,'#b8d8cd'],[8,0,18,7,'#cce0cf'],[31,7,16,4,'#afcfc1']],1);
  r(0,76,384,140,'#688e58');
  for(let x=-5;x<384;x+=66){const h=37+(x%3)*3;r(x,76-h,59,h+4,'#b48261');r(x-2,73-h,63,5,'#704d43');for(let i=5;i<54;i+=13){r(x+i,85-h,8,11,'#465e62');r(x+i+1,85-h,2,9,'#8cb8ae');r(x+i,101-h,8,7,'#536d6e')}}
  for(const [x,y] of [[13,70],[67,73],[194,71],[273,71],[372,76]])pRect(x-12,y-26,[[10,11,4,25,'#5c5040'],[4,3,16,21,'#3c654b'],[0,8,24,12,'#3c654b'],[6,0,13,16,'#5f8b56'],[3,9,10,9,'#779f62']],1);
  for(let i=0;i<84;i++){const x=(i*71)%384,y=84+(i*19)%132;r(x,y,3+(i%4),1,i%3?'#7f9e60':'#547b4e')}
   for(let x=6;x<382;x+=12){r(x,84,1,13,'#437452');r(x,84,7,1,'#a4ad81')}
  r(0,93,384,1,'#526f52');
  r(0,193,384,23,'#b49570');r(0,194,384,3,'#d8b888');for(let x=11;x<384;x+=35)r(x,201,20,1,'#9a7e64');
 }
 if(view==='ambulance'){
  r(0,0,384,216,'#000');
  const loading=state.age<ambulanceTiming.load;
  const parked=74;
  const progress=Math.min(1,Math.max(0,(state.age-ambulanceTiming.load)/ambulanceTiming.drive));
  const x=state.still?parked:parked+(385-parked)*progress;
  const doorOpen=loading&&state.age<2250;
  r(0,150,384,2,'#272e30');
  if(doorOpen){
   const carry=Math.min(1,Math.max(0,(state.age-250)/1850));
   const stretcherX=11+60*carry;
   const lift=Math.max(0,(carry-.75)*4)*8;
   const y=124-lift;
   person(stretcherX+4,148,'#75b7ae',1.2,false,state.still?0:t%2);
   person(stretcherX+36,147,'#a7d5cb',1.2,false,state.still?0:(t+1)%2);
   pRect(stretcherX,y,[
    [0,0,43,4,'#7b9d9b'],[3,-2,37,3,'#ece2cc'],
    [5,4,3,7,'#a4bebb'],[36,4,3,7,'#a4bebb'],
    [8,-5,12,4,'#454e5f'],[18,-9,14,8,'#df7546'],
    [30,-10,7,7,p.skin],[35,-10,3,6,p.ink]
   ],1);
  }
  pRect(x,97,[
   [0,7,60,32,'#263238'],[3,9,54,27,'#f5ebd7'],
   [56,16,16,4,'#f5ebd7'],[56,20,23,16,'#f5ebd7'],[79,26,6,13,'#263238'],
   [59,21,13,8,'#77aeba'],[3,29,76,4,'#e86b58'],[3,36,76,3,'#263238'],
   [23,14,5,14,'#cb453f'],[18,19,15,4,'#cb453f'],
   [9,35,13,10,'#353c43'],[63,35,13,10,'#353c43'],[13,38,5,4,'#acb9b6'],[67,38,5,4,'#acb9b6'],
   [44,4,12,4,'#456d92'],[47,1,6,4,'#8bd0f0'],[79,29,5,3,'#ffeab4']
  ],1);
  if(doorOpen){
   r(x+1,109,10,22,'#142022');r(x-4,108,4,24,'#b7c7bc');
   if(state.age>1900)r(x+2,124,8,3,'#9cb8b4');
  }
  return;
 }
 if(view==='hospital'){
  r(0,0,384,216,'#b7c8b2');r(0,153,384,63,'#7f9c91');r(0,148,384,5,'#5a7f75');
  r(24,22,90,78,p.ink);r(28,26,82,70,'#80b9be');r(68,26,3,70,'#e8ead4');r(28,60,82,4,'#e8ead4');
  r(264,38,85,92,'#edf0d9');r(269,45,75,28,'#d0d9bc');r(269,80,75,44,'#d0d9bc');
  r(53,136,118,41,p.ink);r(56,130,111,35,'#e5eee2');r(56,163,111,8,'#6b9f9d');person(123,149,'#e07e4f',2);person(221,165,'#f6f0d8',2);
  if(state.scene?.startsWith('hospital')){
   r(189,140,72,5,'#536c63');r(190,145,5,35,'#536c63');r(258,145,5,35,'#536c63');
   r(203,137,15,4,'#f7efd4');r(206,138,8,1,'#657e74');
   r(141,153,23,5,'#6a7f73');r(145,158,4,12,'#536c63');r(157,158,4,12,'#536c63');
  }
  if(state.route==='hurt'){r(308,146,47,37,p.ink);ring(329,183,14,14,'#edf0da',4);r(310,161,34,6,'#53766f')}
  return;
 }
 landscape();
 if(view==='play'){
  poly([[124,81],[267,81],[384,194],[384,216],[0,216],[0,193]],'#385b49');
  poly([[128,84],[264,84],[384,206],[0,206]],'#b48560');
  poly([[158,91],[236,91],[261,146],[129,146]],'#548165');ring(195,145,65,14,'#f4d8a2');
  hoop(167,35,1.55);person(179,135,'#49698c',1.8,false);
  if(state.scene==='last'){
   if(state.beat===1){
    person(spots.shootTeammate[0],135,'#e07b48',1.65);
    person(spots.concernedTeammate[0],135,'#d79456',1.65);
   }
  }else person(305,146,'#e07b48',1.6,false);
  if(state.scene==='hurt'){
   poly([[120,216],[138,176],[175,173],[174,189],[151,195],[152,216]],'#354453');
   poly([[226,216],[223,175],[256,164],[274,165],[270,181],[251,189],[257,216]],'#354453');
   r(147,167,34,13,p.skin);r(162,163,22,8,'#ede6d3');r(253,156,21,12,'#ede6d3');
   ball(285,175,1.3);return;
  }
  if(state.scene==='result'&&state.age<700){
   const flight=Math.min(1,state.age/600);
   ball(172+(state.won?18:54)*flight,150-340*flight+258*flight*flight,2-flight);return;
  }
  poly([[126,216],[154,179],[177,185],[168,216]],p.skin);poly([[258,216],[226,179],[205,185],[212,216]],p.skin);ball(170,162+(t%3),4.4);
  return;
 }
 poly([[46,97],[319,97],[370,187],[12,187]],'#2f4b40');
 poly([[48,101],[316,101],[362,183],[19,183]],'#44735d');
 poly([[53,105],[312,105],[352,178],[27,178],[53,105],[56,107],[33,175],[346,175],[309,108],[56,108]],'#d8cd9c');
 r(191,106,2,72,'#d8cd9c');ring(192,139,25,14,'#d8cd9c');ring(72,132,27,16,'#d8cd9c');ring(307,132,27,16,'#d8cd9c');
 hoop(38,71,.87);hoop(302,69,.87);
 if(view==='hurt-fall'){
  const scale=1.35;
  const teammates=[
   [82,159,145,171,0],
   [291,155,241,168,160],
   [246,112,203,134,260]
  ];
  const gather=([startX,startY,endX,endY,delay])=>{
   const progress=Math.min(1,Math.max(0,(state.age-delay)/1150));
   const ease=progress*(2-progress);
   person(startX+(endX-startX)*ease,startY+(endY-startY)*ease,'#e27b48',scale,false,progress<1?t%2:0);
  };
  gather(teammates[2]);
  person(187,170,'#e27b48',scale,false,0,true);
  gather(teammates[0]);gather(teammates[1]);
  return;
 }
 if(view==='fall'){
  const jump=Math.max(0,1-Math.abs(state.age-300)/300);
  const tilt=Math.min(1,Math.max(0,(state.age-600)/440));
  person(205,153,'#405d82',1.65);
  c.save();c.translate(182-21*tilt,153-32*jump+4*tilt);c.rotate(-tilt*Math.PI*.47);
  person(0,0,'#e27b48',1.75);ball(5,-35,1.05);c.restore();
  return;
 }
 if(view==='collision'){
  const approach=Math.min(1,state.age/620);
  const recoil=Math.min(1,Math.max(0,(state.age-620)/310));
  const bump=Math.max(0,1-Math.abs(state.age-620)/175);
  person(176+36*approach-13*recoil,141,'#e27b48',1.3,false,state.age<620?t%2:0);
  c.save();c.translate(282-55*approach+13*recoil,141);c.scale(-1,1);
  person(0,0,'#f1ce76',1.25,state.age<620,state.age<620?t%2:0);c.restore();
  if(bump>0){r(218,112,3,8,p.light);r(211,115,4,3,p.light);r(224,114,4,3,p.light)}
  return;
 }
 if(view==='water-warning'){
  pRect(228,170,[[0,6,31,5,'#5b9899'],[6,3,20,10,'#5b9899'],[11,3,12,2,'#92bbad'],[1,0,7,3,'#d2e0bc']],1);
  person(275,166,'#e27b48',1.8);
  return;
 }
 person(165+(t%14),137,'#e27b48',1,false,t%2);person(217-(t%11),121,'#405d82');person(281+(t%9),157,'#e27b48',1,false,t%2);
 person(253,125,view==='warm'?'#d79456':'#405d82');
 ball(185+(t%18),140-t%7,.8);
 r(14,187,62,5,'#684e3b');r(17,182,58,5,'#b88151');r(22,190,4,6,p.ink);r(61,190,4,6,p.ink);
 person(103,184,'#e27b48',1.2); person(126,172,'#d79456',1.15,false,view==='warm'?t%2:0);
 if(view==='bench'){
  person(155,187,'#f7f0d5',1.22);
  r(118,191,13,6,'#99cace');r(52,177,13,5,'#f1e9ce');r(34,178,6,4,'#d4ab7f');
  r(83,189,16,4,'#b88151');r(84,193,3,6,p.ink);r(94,193,3,6,p.ink);
  return;
 }
 if(!state.water){
  pRect(228,170,[[0,6,31,5,'#5b9899'],[6,3,20,10,'#5b9899'],[11,3,12,2,'#92bbad'],[1,0,7,3,'#d2e0bc'],[0,0,2,3,'#4f7777']],1);
 }
 if(view==='warm'&&state.warm){
  if(!state.phone&&state.crossX!==null){
   c.save();c.translate(state.crossX,0);c.scale(-1,1);
   person(0,149,'#f1ce76',1.15,true,state.crossX>12?t%2:0);c.restore();
   r(state.crossX-3,106,6,12,'#692c2b');
   r(state.crossX-1,107,2,6,'#ff524b');r(state.crossX-1,115,2,2,'#ff524b');
  }else if(state.phone)person(state.crossStop,166,'#f1ce76',1);
 }else if(state.recapPhone)person(340,149,'#f1ce76',1.15,true);
}

function drawWarmup(c, move, progress){
 const {ink,skin}=palette;
 const wave=Math.sin(progress*4*Math.PI);
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const limb=(a,b,width,color)=>{
  const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));
  for(let i=0;i<=steps;i++){
   const f=i/steps;
   rect(a[0]+(b[0]-a[0])*f-width/2,a[1]+(b[1]-a[1])*f-width/2,width,width,color);
  }
 };
 rect(0,0,384,216,'#76aeb0');rect(0,119,384,97,'#527860');
 for(let x=0;x<384;x+=24){rect(x,96,3,24,'#527661');rect(x,101,24,2,'#c4c49a')}
 rect(0,147,384,2,'#86a280');rect(0,191,384,2,'#86a280');
 const phase=progress*2*Math.PI;
 const bend=(1-Math.cos(phase*2))/2;
 const stride=Math.sin(phase*2);
 const cx=192+(move===5?18*Math.sin(phase):0);
 const dip=move===1?10*bend:move===5?6:move===7?15*bend:move===8?-7*bend:move===3?-4*Math.abs(stride):0;
 rect(cx-45,186,90,6,'#3d5d4f');
 const torso=67+dip, hip=116+dip;
 const activeSide=progress<.5?-1:1;
 for(const side of [-1,1]){
  const lift=Math.max(0,stride*side);
  const knee=[cx+side*(13+(move===1?4*bend:0)),146+dip];
  const foot=[cx+side*17,178];
  if(move===2&&side===activeSide)foot[1]-=12;
  if(move===3||move===4){
   knee[1]-=lift*(move===4?26:10);knee[0]+=side*lift*4;
   foot[1]-=lift*(move===4?17:10);
  }
  if(move===5){foot[0]+=side*(7+7*bend);knee[0]+=side*9}
  if(move===7){
   const step=side===activeSide?29:18;
   foot[0]+=side*step*bend;knee[0]+=side*(side===activeSide?25:8)*bend;
   if(side!==activeSide)knee[1]+=7*bend;
  }
  if(move===8)foot[1]-=5*bend;
  limb([cx+side*10,hip],knee,13,ink);
  limb([knee[0],knee[1]+1],foot,9,skin);
  const toe=[foot[0]+side*8,foot[1]];
  if(move===2&&side===activeSide){toe[0]+=6*Math.cos(phase*2);toe[1]+=5*Math.sin(phase*2)}
  if(move===8)toe[1]=178;
  limb([foot[0]-side*3,foot[1]],toe,7,ink);
  limb([foot[0]-side*3,foot[1]-1],[toe[0],toe[1]-1],4,'#eee4c6');
 }
 rect(cx-18,torso,36,57,ink);
 rect(cx-15,torso+3,30,42,'#dc7844');
 rect(cx-11,torso+3,22,4,'#ffc081');
 rect(cx-5,torso+15,10,16,'#ffedc3');
 rect(cx-1,torso+19,4,8,'#dc7844');
 rect(cx-12,torso-32,25,32,ink);
 rect(cx-16,torso-27,31,15,ink);
 rect(cx-11,torso-20,22,17,skin);
 rect(cx-7,torso-15,2,3,ink);rect(cx+5,torso-15,2,3,ink);
 for(const side of [-1,1]){
  const shoulder=[cx+side*17,torso+10];
  const elbow=[cx+side*23,torso+28];
  const hand=[cx+side*28,torso+48];
  if(move===0){
   const spread=(wave+1)/2;
   elbow[0]=cx+side*(20+17*spread);elbow[1]=torso+10;
   hand[0]=cx+side*(6+48*spread);hand[1]=torso+5+6*spread;
  }
  if(move===1){hand[0]=cx+side*16;hand[1]=hip+16}
  if(move===3||move===4){
   const swing=stride*side;
   elbow[0]+=side*4*swing;elbow[1]+=7*swing;
   hand[0]-=side*10*swing;hand[1]=torso+29+12*swing;
  }
  if(move===5){elbow[0]+=side*7;hand[1]=torso+27}
  if(move===6){
   const angle=phase*2;
   elbow[0]+=side*12*Math.sin(angle);elbow[1]=torso+12+18*Math.cos(angle);
   hand[0]+=side*23*Math.sin(angle);hand[1]=torso+12+33*Math.cos(angle);
  }
  if(move===7){elbow[0]+=side*4;hand[1]=torso+31}
  limb(shoulder,elbow,11,ink);limb(elbow,hand,10,ink);
  limb(shoulder,elbow,7,skin);limb(elbow,hand,6,skin);
 }
}

function drawAnkle(c){
 c.fillStyle='#182a2a';c.fillRect(0,0,130,52);
 c.fillStyle='#f5e3b7';c.fillRect(42,5,10,29);c.fillRect(55,7,7,22);
 c.fillRect(49,29,17,8);c.fillRect(56,37,29,5);c.fillRect(77,40,19,4);
 c.fillStyle='#ec8c50';c.fillRect(45,31,5,10);c.fillRect(50,36,5,7);c.fillRect(54,40,9,4);
}
