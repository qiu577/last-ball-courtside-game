const $=id=>document.getElementById(id);
const canvas=document.querySelector('#scene canvas');
const ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
const test=params.get('qa')==='1';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const timed=new Set(['practice','choose4','choose5']);
const inPlay=new Set(['ready','practice','playback','signal','choose4','last','choose5','return','hurt']);
const bench=new Set(['talk','assess','care','care-feedback','hospital-notice']);
let state, timer, actionSeq=0, deadline=0, armed=false, actions=[];
let warmBookSaved=false, bookOpenedAt=0;
const moveDuration=2400;
const folder=document.createElement('button');
folder.id='knowledge-folder';folder.textContent='知识文件夹';folder.type='button';
const book=document.createElement('dialog');
book.id='knowledge-book';book.setAttribute('aria-labelledby','book-title');
$('scene').append(folder,book);
folder.onclick=()=>showBook();
function positionBook(){
 const scene=$('scene').getBoundingClientRect();
 const top=Math.max(8,scene.top),bottom=Math.min(innerHeight-8,scene.bottom);
 book.style.setProperty('--book-center',(top+bottom)/2+'px');
 book.style.maxHeight=Math.max(120,bottom-top-16)+'px';
}
window.addEventListener('resize',()=>{if(book.open)positionBook()});
function showBook(unlock=false){
 if(book.open)return;
 if(unlock)warmBookSaved=true;
 bookOpenedAt=performance.now();
 renderBook(0,unlock);
 positionBook();book.showModal();
}
function renderBook(page, returning, section='warm'){
 book.replaceChildren();
 book.scrollTop=0;
 const title=document.createElement('h2');title.id='book-title';
 const card=knowledgeCards[section];
 title.textContent=card?.title??(warmBookSaved?(page===0?warmBookTitle:'热身可以做以下的运动：'):'知识文件夹');
 const menu=document.createElement('nav');menu.className='knowledge-menu';menu.setAttribute('aria-label','知识主题');
 for(const [key,label] of [['warm','运动前热身'],['care','紧急护理'],['visit','就医说明']]){
  if(key!=='warm'&&!state.answers[key==='visit'?'hospital':'care'])continue;
  const tab=document.createElement('button');tab.type='button';tab.textContent=label;
  tab.setAttribute('aria-pressed',String(section===key));
  tab.onclick=()=>{renderBook(page,returning,key);book.querySelector('[aria-pressed="true"]').focus({preventScroll:true})};
  menu.append(tab);
 }
 book.append(menu);
 book.append(title);
 if(card){
  if(card.intro){
   const intro=document.createElement('p'), emphasis=document.createElement('strong');
   emphasis.textContent=card.intro;intro.append(emphasis);book.append(intro);
  }
  const list=document.createElement('ul');list.className='knowledge-points';
  for(const [label,detail] of card.points){
   const row=document.createElement('li'), emphasis=document.createElement('strong');
   emphasis.textContent=label;row.append(emphasis);
   if(detail)row.append('：'+detail);
   list.append(row);
  }
  book.append(list);
 }else if(warmBookSaved&&page===1){
  const names=document.createElement('ul');names.className='warm-name-list';
  warmMoves.forEach(([name])=>{const item=document.createElement('li');item.textContent=name;names.append(item)});
  book.append(names);
 }else{
  const copy=document.createElement('p');
  copy.textContent=warmBookSaved?'热身让心率、呼吸和肌肉温度逐渐升高，帮助身体为跑动、变向和起跳做准备。先从轻松的活动开始，再逐渐接近正式运动的节奏。':'完成热身后，可以在这里重看热身知识本。';
  book.append(copy);
 }
 const controls=document.createElement('div');controls.className='book-controls';
 if(!card&&warmBookSaved){
  const flip=document.createElement('button');flip.type='button';
  flip.textContent=page===0?'下一页':'上一页';flip.autofocus=true;
  flip.onclick=()=>{renderBook(1-page,returning);book.querySelector('.book-controls button').focus()};
  const number=document.createElement('span');number.textContent=(page+1)+' / 2';
  controls.append(flip,number);
 }
 const close=document.createElement('button');close.type='button';
 close.textContent=returning?'回到球场':'关闭';close.onclick=()=>book.close();
 if(!warmBookSaved)close.autofocus=true;
 controls.append(close);book.append(controls);
}
book.addEventListener('close',()=>{
 const paused=performance.now()-bookOpenedAt;
 state.since+=paused;
 if(armed)deadline+=paused;
 if(state.node==='warmup'&&state.warm){go('warm');return}
 folder.focus({preventScroll:true});
});
function reset(node='title'){
 window.dispatchEvent(new Event('campus-game:reset'));
 warmBookSaved=false;
 state={node,water:false,phone:false,warm:0,entered:false,won:null,route:null,clock:40,practiceClock:120,misses:[],choices:[],shooter:'',draws:0,warmText:''};
 state.answers={};
 go(node);
}
function go(node){clearInterval(timer);armed=false;state.node=node;state.since=performance.now();state.beat=0;render(true)}
function button(label, handler, target=$('actions')){
 const b=document.createElement('button');b.textContent=label;b.type='button';target.append(b);
 const seq=actionSeq;b.onclick=()=>{if(seq===actionSeq){if(armed&&performance.now()>=deadline)expire();else handler()}};
 if(target===$('actions'))actions.push(b);return b;
}
function para(text,cls){const p=document.createElement('p');p.textContent=text;if(cls)p.className=cls;$('story').append(p)}
function quizOptions(key,quiz,feedbackNode){
 para(quiz.prompt);
 quiz.options.forEach((answer,index)=>{
  button('ABC'[index]+'．'+answer.text,()=>{
   if(state.answers[key])return;
   state.answers[key]={index,stars:answer.stars,label:answer.label};
   go(feedbackNode);
  }).classList.add('quiz-option');
 });
}
function quizFeedback(key,quiz){
 const answer=quiz.options[state.answers[key].index];
 const status=answer.stars===1?['correct','✓','规范']:answer.stars===.5?['partial','!','部分合适']:['incorrect','×','需要纠正'];
 const sign=document.createElement('p');
 sign.className='quiz-sign '+status[0];sign.textContent=status[1]+' '+(answer.verdict||status[2])+' · +'+answer.stars+' 星';
 $('story').append(sign);para(answer.feedback);
 const card=document.createElement('section');card.className='tips';
 const title=document.createElement('strong');title.textContent=answer.title;card.append(title);
 const list=document.createElement('ul');
 for(const note of answer.notes){const line=document.createElement('li');line.textContent=note;list.append(line)}
 card.append(list);$('story').append(card);
 const mascot=document.createElement('canvas');
 mascot.id='feedback-mascot';mascot.width=40;mascot.height=73;
 mascot.setAttribute('aria-hidden','true');
 drawArt(mascot.getContext('2d'),'feedback',{feedback:answer});
 $('scene').append(mascot);
 if(answer.stars&&!reduced){
  const star=document.createElement('span');star.className='quiz-star'+(answer.stars===.5?' half':'');
  const icon=document.createElement('canvas');icon.width=120;icon.height=120;
  drawRewardStar(icon.getContext('2d'),answer.stars===.5);
  star.append(icon);star.setAttribute('aria-hidden','true');
  for(let i=0;i<4;i++){
   const glint=document.createElement('i');glint.className='star-glint';
   glint.style.setProperty('--spark',i);star.append(glint);
  }
  $('scene').append(star);
  const scene=$('scene'), target=$('care-stars').getBoundingClientRect(), bounds=scene.getBoundingClientRect();
  const endX=target.left-bounds.left-scene.clientLeft+target.width/2-scene.clientWidth/2;
  const endY=target.top-bounds.top-scene.clientTop+target.height/2-scene.clientHeight/2;
  const frames=[
   {transform:'translate(-50%,-50%) rotate(-360deg) scale(.2)',opacity:0,offset:0},
   {transform:'translate(-50%,-50%) rotate(0) scale(1)',opacity:1,offset:.2},
   {transform:'translate(-50%,-50%) scale(.77,.69)',opacity:1,offset:.25},
   {transform:'translate(-50%,-50%) translateY(-16px) scale(1.29,1.38)',opacity:1,offset:.33},
   {transform:'translate(-50%,-50%) scale(.79,.72)',opacity:1,offset:.43},
   {transform:'translate(-50%,-50%) translateY(-9px) scale(1.2,1.26)',opacity:1,offset:.51},
   {transform:'translate(-50%,-50%) scale(.91,.85)',opacity:1,offset:.59},
   {transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.65}
  ];
  for(let step=1;step<=12;step++){
   const t=step/12, curve=2*t*(1-t);
   const x=endX*t+scene.clientWidth*.12*curve;
   const y=endY*t-scene.clientHeight*.18*curve;
   frames.push({transform:`translate(-50%,-50%) translate(${x}px,${y}px) scale(${1-.91*t})`,opacity:t>.8?(1-t)*5:1,offset:.65+.35*t});
  }
  star.animate(frames,{duration:2250,fill:'both'}).onfinish=()=>star.remove();
 }
}
function next(label,node){button(label,()=>go(node))}
function view(){
 const n=state.node;
 if(n==='ambulance')return 'ambulance';
 if(n==='fall'||n==='hurt-fall')return n;
 if(n==='hurt')return 'hurt-fall';
 if(n==='collision'||(n==='field'&&!state.phone))return 'collision';
 if(n==='water-dialogue'||n==='water-warning')return 'water-warning';
 if(['hospital','hospital-feedback','hospital-review'].includes(n)||(n==='result'&&state.route==='hurt'))return 'hospital';
 if(bench.has(n)||(n==='result'&&state.route==='safe'))return 'bench';
 return inPlay.has(n)?'play':n==='warm'?'warm':'wide';
}
function artState(){
 return state.node==='title'?{}:state.entered?{...state,water:true,phone:true}:state;
}
function paint(now){
 if(state.node==='warmup'){
  paintWarmup(book.open?bookOpenedAt-state.since:now-state.since);
  requestAnimationFrame(paint);return;
 }
 const elapsed=(book.open?bookOpenedAt:now)-state.since;
 if(!book.open){
  if(state.node==='fall'&&elapsed>1450)go('signal');
  if(state.node==='hurt-fall'&&elapsed>=(reduced?650:2850))go('hurt');
  if(state.node==='collision'&&elapsed>1450)go('field');
  if(state.node==='water-dialogue'&&elapsed>3200)go('water-warning');
  if(state.node==='ambulance'&&elapsed>=ambulanceTiming.load+ambulanceTiming.drive)go(state.route==='hurt'?'result':'hospital');
  if(state.node==='signal'){
   const lastBeat=story.signal.length-3;
   const beat=Math.min(lastBeat,Math.floor(elapsed/2600));
   if(beat>state.beat){
    state.beat=beat;
    const line=$('story').firstElementChild;
    line.textContent=story.signal[beat+2];
    line.classList.toggle('urgent-text',line.textContent==='学院队落后 1 分。');
    $('actions').hidden=beat<lastBeat;
   }
  }
  if(state.node==='last'){
   const beat=elapsed>=6600?2:elapsed>=3200?1:0;
   if(beat>state.beat){state.beat=beat;render(beat===2)}
  }
 }
 const crossX=elapsed<crossingDelay?null:reduced?340:crossingX(elapsed);
 const phone=$('crossing-phone');
 if(phone){
  phone.hidden=crossX===null;
  if(crossX!==null)phone.style.left=(crossX/384*100)+'%';
 }
 const supportLine=$('support-line');
 if(supportLine)supportLine.hidden=!reduced&&elapsed<1430;
 const finalShot=state.node==='result'&&state.route==='safe'&&elapsed<950&&!reduced;
 const age=state.node==='hurt'||(reduced&&state.node==='hurt-fall')?2850:reduced||state.node==='field'?1450:elapsed;
 drawArt(ctx,finalShot?'play':view(),{...artState(),crossX,scene:state.node,age,still:reduced},reduced?0:Math.floor(now/115));
 requestAnimationFrame(paint);
}
function score(){
 if(!state.entered||['collision','field','water-dialogue','water-warning','pressure','stakes','ambulance'].includes(state.node)){$('score').textContent='';return}
 const pending=state.won===null||(state.route==='hurt'&&['hurt-fall','hurt','care','care-feedback','hospital-notice'].includes(state.node));
 let a=pending?42:state.won?44:42,b=43,clock=pending?state.clock:0;
 if(['ready','practice','playback'].includes(state.node)){a=state.node==='playback'&&state.firstOK?40:38;b=39;clock=state.node==='playback'?68:state.node==='practice'?state.practiceClock:120}
 const mm=String(Math.floor(clock/60)).padStart(2,'0'),ss=String(clock%60).padStart(2,'0');
 $('score').textContent='学院 '+a+' : '+b+' 对手　'+mm+':'+ss;
}
function spot(key,label,handler){
 const [x,y]=spots[key],b=button('',handler,$('overlay'));
 b.className='spot';b.setAttribute('aria-label',label);b.style.left=(x/384*100)+'%';b.style.top=(y/216*100)+'%';
 return b;
}
function courtBubble(text,x,y,kind){
 const bubble=document.createElement('p');bubble.className='court-bubble '+kind;bubble.textContent=text;
 bubble.style.left=(x/384*100)+'%';bubble.style.top=(y/216*100)+'%';
 $('overlay').append(bubble);
 return bubble;
}
function paintWarmup(elapsed){
 const move=state.warmMove??-1;
 drawWarmup(ctx,move,reduced?.28:(Math.max(0,elapsed)%moveDuration)/moveDuration);
 if(move<0)return;
 const notes=$('warm-popups');
 const count=Math.min(3,Math.max(0,1+Math.floor((elapsed-250)/900)));
 while(notes.children.length<count){
  const tag=document.createElement('span');
  tag.textContent=warmMoves[move][notes.children.length+1];notes.append(tag);
 }
}
function typeCaption(text,copy,emphasis=''){
 text.className='typing-caption';
 const start=emphasis?copy.indexOf(emphasis):-1;
 text.replaceChildren(...Array.from(copy,(letter,index)=>{
  const glyph=document.createElement('span');
  glyph.textContent=letter;glyph.style.setProperty('--letter',index);
  if(start>=0&&index>=start&&index<start+emphasis.length)glyph.className='urgent-text';
  return glyph;
 }));
}
function showOpening(index=0){
 const shot=opening[index], frame=document.createElement('div');
 frame.className='opening-shot';frame.id='opening-description';
 frame.setAttribute('aria-live','polite');
 const text=document.createElement('p');text.textContent=shot.text;
 if(shot.sender){
  const phone=document.createElement('div');phone.className='opening-phone';
  const status=document.createElement('time');status.textContent=shot.time;
  const sender=document.createElement('strong');sender.textContent=shot.sender;
  const message=document.createElement('div');message.className='opening-message';
  message.append(sender,text);phone.append(status,message);frame.append(phone);
 }else{
  typeCaption(text,shot.text);
  const caption=document.createElement('div');caption.className='opening-caption';
  if(shot.task){
   const task=document.createElement('p');task.className='opening-task';
   task.textContent=shot.task;caption.append(task);
  }
  caption.append(text);frame.append(caption);
 }
 $('overlay').replaceChildren(frame);
 const last=index===opening.length-1;
 const advance=button(last?'点击进入球场':'点击继续',()=>{
  if(last)go('warm');
  else showOpening(index+1);
 },$('overlay'));
 advance.className='opening-next';
 advance.setAttribute('aria-describedby',frame.id);
 advance.focus({preventScroll:true});
}
function render(focus){
 actionSeq++;actions=[];for(const id of ['overlay','story','actions','timer'])$(id).replaceChildren();
 $('story').removeAttribute('aria-live');
 $('actions').hidden=false;
 $('scene').dataset.node=state.node;
 $('feedback-mascot')?.remove();
 document.querySelector('.quiz-star')?.remove();
 renderCareStars();
 $('scene').dataset.dialogue=String(state.node==='last'&&state.beat===1);
 $('panel').hidden=['title','intro','warmup','fall','hurt-fall','collision','water-dialogue','pressure','stakes','ambulance'].includes(state.node);score();
 if(state.node==='ambulance')return;
 if(state.node==='water-dialogue'){
  courtBubble('这怎么有水！我差点滑倒了。',275,119,'water-line');
  return;
 }
 if(state.node==='hurt-fall'){
  const line=courtBubble('你还好吗？我们陪着你。',203,99,'support-line');
  line.id='support-line';line.hidden=!reduced;
  return;
 }
 if(state.node==='fall'||state.node==='collision')return;
 if(state.node==='pressure'||state.node==='stakes'){
  const last=state.node==='stakes', frame=document.createElement('div');
  frame.className='final-intertitle';
  const copy=document.createElement('p');typeCaption(copy,finalBuildUp[state.node],'40');
  frame.append(copy);$('overlay').append(frame);
  const advance=button(last?'进入最后 40 秒':'点击继续',()=>go(last?'fall':'stakes'),frame);
  if(last)advance.classList.add('final-entry');
  advance.focus({preventScroll:true});
  return;
 }
 if(state.node==='warmup'){
  const title=document.createElement('p');title.id='warm-move';title.setAttribute('aria-live','polite');
  title.textContent='选择热身动作';
  const notes=document.createElement('div');notes.id='warm-popups';notes.setAttribute('aria-live','polite');
  const choices=document.createElement('div');choices.id='warm-choices';
  const buttons=warmMoves.map(([name],index)=>{
   const option=button(name,()=>{
    state.warmMove=index;state.since=performance.now();
    notes.replaceChildren();title.textContent=name;finish.disabled=false;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   },choices);
   option.setAttribute('aria-pressed','false');return option;
  });
  const finish=button('完成热身',()=>{
   state.warm=1;state.warmText='';
   showBook(true);
  },choices);
  finish.disabled=true;finish.className='warm-finish';
  $('overlay').append(title,notes,choices);buttons[0].focus({preventScroll:true});return;
 }
 if(state.node==='intro'){showOpening();return;}
 if(state.node==='title'){
  const hero=document.createElement('div');hero.className='hero';
  hero.innerHTML='<small>运动场 · 校园健康互动短篇</small><h1>还差最后一球</h1><p>第一次首发。决赛最后 40 秒。</p>';
  $('overlay').append(hero);button('开始游戏',()=>reset('intro'),hero);
  if(focus)hero.querySelector('button').focus({preventScroll:true});return;
 }
 const rows=story[state.node]||['第二幕 · 决赛','比分咬得很紧'];
 $('label').textContent=rows[0];$('heading').textContent=rows[1];
 const lines=state.node==='signal'?rows.slice(2,3):rows.slice(2);
 if(state.node!=='last'||state.beat===0){
  lines.forEach(text=>para(text));
 }
 switch(state.node){

 case 'warm':
  if(!state.water)spot('water','查看场边的水瓶',()=>{state.water=true;state.warmText='你提醒队长，队长请队员绕开这块地并把水擦干。';render(false);$('actions').querySelector('button')?.focus()});
  if(!state.warm)courtBubble('先把身体活动开，别一来就冲。',...spots.captain,'captain');
  if(state.warm&&!state.phone){
   const walker=spot('phone','叫住看手机的同学',()=>{
    state.crossStop=reduced?340:crossingX(performance.now()-state.since);
    state.phone=true;state.warmText='谢谢提醒，我从场边绕。';
    render(false);$('actions').querySelector('button')?.focus();
   });
   walker.id='crossing-phone';
   walker.hidden=true;
  }
  if(state.warmText)courtBubble(state.warmText,state.phone?Math.max(58,Math.min(326,state.crossStop)):247,state.phone?139:157,'reaction');
  if(!state.warm)next('开始热身','warmup');
  else button('进场比赛',()=>{
   state.entered=true;go(!state.phone?'collision':!state.water?'water-dialogue':'field');
  });
  break;
 case 'field':
  if(!state.phone)para('低头玩手机横穿球场的同学与在场同学轻碰了一下，好在双方都没事，比赛得以继续。');
  if(state.water&&state.phone)para('场边已清理，经过的同学也从外围绕行。裁判吹响开场哨。');
  next(state.water?'进入比赛':'继续',state.water?'ready':'water-dialogue');break;
 case 'water-warning':
  $('heading').textContent='场边水迹';
  para('队长请大家先绕开，清理干净后比赛继续。');
  next('进入比赛','ready');break;
 case 'ready':button('接球跑位',()=>go('practice'));break;
 case 'practice':button('传球',()=>choose('pass'));button('自己进攻',()=>choose('attack'));break;
 case 'playback':
  para(state.firstOK?'球擦着边进网。':'球没进。队友拍拍你的肩：“没事，下个球一定能行。”');
  next('继续','pressure');break;
 case 'signal':
  {
   const title=$('heading'), forty=document.createElement('span');
   forty.className='urgent-text';forty.textContent='40';
   title.replaceChildren('还剩 ',forty,' 秒');
  }
  $('story').setAttribute('aria-live','polite');
  next('开始 5 秒选择','choose4');$('actions').hidden=true;break;
 case 'choose4':button('继续跟进',()=>choose('continue'));button('传球并示意下场',()=>choose('exit'));break;
 case 'last':
  if(state.beat===1){
   $('panel').hidden=true;
   courtBubble('好机会！投',...spots.shootTeammate,'teammate-line');
   courtBubble('你的脚怎么了',...spots.concernedTeammate,'teammate-line');
  }
  if(state.beat===2){
   para(state.misses.includes('choose4')?'你没来得及回应，脚步顺着原本的动作向前。':'你继续跟进，跑起来时脚步已经有些迟疑。');
   next('开始 5 秒选择','choose5');
  }
  break;
 case 'choose5':button('继续进攻',()=>choose('attack'));button('传球并下场',()=>choose('exit'));break;
 case 'talk':
  para('你回答队长：');
  button('说明疼痛，请医护看看',()=>{state.route='safe';go('assess')});
  button('应该没事，我再试试',()=>{state.route='hurt';go('return')});break;
 case 'assess':next('替补上场','care');break;
 case 'return':button('接球进攻',startHurt);break;
 case 'hurt':
  next('继续','care');break;
 case 'care':
  $('heading').textContent='场边紧急护理';
  quizOptions('care',emergencyCare,'care-feedback');break;
 case 'care-feedback':
  $('heading').textContent='护理反馈';
  quizFeedback('care',emergencyCare);
  if(state.route==='hurt'){
   if(state.answers.care.stars>0)next('继续','hospital-notice');
   else next('前往医院','ambulance');
  }else button('看最后一球',()=>finishGame('替补'));
  break;
 case 'result':
  $('heading').textContent=state.route==='hurt'?'医院 · 球队群消息':'场边 · 终场哨响';
  para((state.shooter==='你'?'你离场前的那次出手':state.shooter+'的两分球')+(state.won?'进了！学院队以 44 比 43 赢下决赛。':'没进。学院队以 42 比 43 结束决赛。'));
  para(state.won?'“前面那几个配合真好，下一场等恢复再一起。”':'“差一点，下次再来，都尽力了。”');
  if(state.route==='hurt')next('听医生说明','hospital');
  else if(state.answers.care?.stars>0)next('继续','hospital-notice');
  else next('前往医院','ambulance');
  break;
 case 'hospital-notice':
  $('heading').textContent='前往医院';
  para('你虽然已经对脚踝扭伤做了初步处理，但仍须前往医院进行进一步的诊断。');
  next('前往医院','ambulance');break;
 case 'hospital':
  $('heading').textContent='医院问诊';
  para(state.route==='hurt'?'你在场上再次失稳后由急救人员送来。医生需要先了解受伤经过和当前症状。':'到了诊室，医生需要了解受伤经过和当前症状。');
  quizOptions('hospital',consultation,'hospital-feedback');break;
 case 'hospital-feedback':
  $('heading').textContent='问诊反馈';
  quizFeedback('hospital',consultation);
  next('继续','hospital-review');break;
 case 'hospital-review':
  $('heading').textContent='以后还有球打';
  hospitalCopy[state.route].forEach(t=>para(t));
  next('继续下一阶段','end');break;
 case 'end':recap();button('进入场边演练',()=>location.assign('sideline-practice.html'));button('重新开始',()=>reset('intro'));button('返回标题',()=>reset());break;
 }
 if(focus)$('panel').scrollTop=0;
 if(focus)$('heading').focus({preventScroll:true});
 if(timed.has(state.node))startTimer();
}
function renderCareStars(){
 $('care-stars')?.remove();
 if(!['care','care-feedback','hospital','hospital-feedback','hospital-review','end'].includes(state.node))return;
 const stars=document.createElement('div');stars.id='care-stars';
 const total=Object.values(state.answers).reduce((sum,answer)=>sum+answer.stars,0);
 stars.textContent='★ 照护与问诊 '+total+' 星';
 $('scene').append(stars);
}
function startTimer(){
 deadline=performance.now()+5000;armed=true;const original=state.clock;
 function update(){
  if(book.open)return;
  const left=Math.max(0,deadline-performance.now());
  if(!left){expire();return}
  $('timer').textContent='动作剩余 '+(left/1000).toFixed(1)+' 秒';
  const elapsed=Math.floor((5000-left)/1000); if(state.node==='practice')state.practiceClock=120-elapsed;else state.clock=original-elapsed;score()
 }
 timer=setInterval(update,80);update();
}
function expire(){if(armed)choose('timeout')}
function choose(choice){
 if(!armed)return;
 armed=false;
 const n=state.node;state.choices.push([n,choice]);
 if(choice==='timeout')state.misses.push(n);
 if(n!=='practice'&&choice==='timeout'){state.clock--;score()}
 if(n==='practice'){state.first=choice;state.firstOK=choice!=='timeout'&&(test?choice==='pass':Math.random()<.5);go('playback');return}
 if(choice==='exit'){go('talk');return}
 if(n==='choose4'){go('last');return}
 startHurt();
}
function startHurt(){state.route='hurt';drawResult('你');go('hurt-fall')}
function finishGame(shooter){drawResult(shooter);go('result')}
function drawResult(shooter){
 if(state.won!==null)return;
 state.draws++;state.shooter=shooter;
 const forced=test?params.get('result'):null;
 state.won=forced==='win'||(forced!=='lose'&&Math.random()<.5);
}
async function awardRecapStars(pictures){
 const badge=$('care-stars');
 let total=Object.values(state.answers).reduce((sum,answer)=>sum+answer.stars,0);
 for(const picture of pictures){
  if(!picture.isConnected || !badge.isConnected)return;
  if(!reduced){
   const start=picture.getBoundingClientRect(),end=badge.getBoundingClientRect();
   const star=document.createElement('canvas');
   star.width=star.height=120;
   star.setAttribute('aria-hidden','true');
   star.style.cssText='position:fixed;width:48px;height:48px;pointer-events:none;z-index:9999';
   const x=start.left+start.width/2,y=start.top+start.height/2;
   star.style.left=(x-24)+'px';star.style.top=(y-24)+'px';
   drawRewardStar(star.getContext('2d'),false);
   picture.parentElement.append(star);
   const dx=end.left+end.width/2-x,dy=end.top+end.height/2-y;
   try{
    await star.animate([{transform:'scale(.4)'},{transform:'translateY(-12px) scale(1.1)',offset:.25},
     {transform:'translate('+dx+'px,'+dy+'px) scale(.4)'}],{duration:850,easing:'ease-in-out'}).finished;
   }finally{star.remove()}
  }
  if(!badge.isConnected)return;
  badge.textContent='★ 照护与问诊 '+(++total)+' 星';
 }
}
function recap(){
 const earnedPictures=[];
 window.dispatchEvent(new CustomEvent('campus-game:completed',{detail:{
  case_id:state.route==='hurt'?'ankle-aggravated':'ankle-stopped',
  case_facts:{
   mechanism:{status:'known',value:'争抢篮板落地后踩到他人脚边，足部内翻'},
   pain_location:{status:'known',value:'外踝'},
   swelling:{status:state.route==='hurt'?'known':'unknown',...(state.route==='hurt'?{value:'再次失稳后比刚才更肿'}:{})},
   previous_injury:{status:'unknown'},numbness:{status:'unknown'},weight_bearing:{status:'unknown'}
  },
  events:{route:state.route,choices:structuredClone(state.choices),quiz_answers:structuredClone(state.answers),won:state.won}
 }}));
 const wrap=document.createElement('div');wrap.className='recap';$('story').append(wrap);
 for(const [key,title] of [['water','场边水迹'],['phone','低头看手机的同学']]){
  const item=document.createElement('article'),pic=document.createElement('canvas'),h=document.createElement('strong');
  pic.width=112;pic.height=52;pic.setAttribute('aria-hidden','true');
  const buffer=document.createElement('canvas');buffer.width=384;buffer.height=216;
  drawArt(buffer.getContext('2d'),'wide',{recapPhone:true});const [x,y]=spots[key];pic.getContext('2d').drawImage(buffer,x-35,y-31,70,33,0,0,112,52);
  h.className='star';h.textContent=(state[key]?'★ ':'☆ ')+title;
  const p=document.createElement('p');p.textContent=feedback[key][state[key]?0:1];item.append(pic,h,p);wrap.append(item);
  if(state[key])earnedPictures.push(pic);
 }
 requestAnimationFrame(()=>awardRecapStars(earnedPictures));
 para(state.route==='safe'?'你把疼痛说清楚，让队友接手并接受评估。':'这一次，继续跑跳后你再次失稳。脚疼已经影响动作时，可以把球交给队友并尽快接受评估。','tips');
 if(state.misses.some(n=>n!=='practice'))para('限时回合里有一次或多次未及时回应，角色沿原动作继续。');
}
document.addEventListener('keydown',e=>{
 if(book.open)return;
 if(!e.repeat&&armed&&['1','2'].includes(e.key)){e.preventDefault();actions[Number(e.key)-1]?.click()}
});
if(test)window.qa={snapshot:()=>JSON.parse(JSON.stringify(state)),expire};
reset();requestAnimationFrame(paint);
