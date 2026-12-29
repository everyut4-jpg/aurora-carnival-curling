


const $=id=>document.getElementById(id), canvas=$('rink');
const iceConditions=[{name:'CLEAR SHEET',desc:'Neutral ice. Predictable curl and pace.',friction:1,drift:0},{name:'NORTHERN CURRENT',desc:'Blue ice pulls DOWN and runs faster through the middle.',friction:.90,drift:7},{name:'CROSSWIND ICE',desc:'Blue ice pulls UP and runs slower through the middle.',friction:1.08,drift:-7},{name:'FINAL THAW',desc:'Fast ice pulls DOWN: reserve your sweeping for the finish.',friction:.86,drift:5}];
const callHints={draw:'Finish inside the inner rings.',guard:'Stop in front of the house, near the center line.',takeout:'Displace an opposing stone by at least its width.'};
const challenges=[
 {name:'THE BUTTON',hint:'Draw into the small center circle.',stones:[],obstacles:[],goal:'button'},
 {name:'THE TAKEOUT',hint:'Knock the blue stone away from the button.',stones:[{team:'blue',x:555,y:280}],obstacles:[],goal:'takeout'},
 {name:'BEHIND THE GUARD',hint:'Land inside the house behind the blue guard.',stones:[{team:'blue',x:412,y:280}],obstacles:[],goal:'behind'},
 {name:'PINBALL PASS',hint:'Bend around the coral bumper and finish in the house.',stones:[],obstacles:[{type:'bumper',x:360,y:280,r:32}],goal:'house'},
 {name:'MOVING TARGET',hint:'Time your delivery past the moving purple bumper into the house.',stones:[],obstacles:[{type:'moving',x:365,y:280,centerY:280,r:30,phase:0,speed:1.6,amplitude:100}],goal:'house'},
 {name:'LIGHT THE GATE',hint:'Hit the golden switch to open the pink gate, then reach the house.',stones:[],obstacles:[{type:'switch',x:300,y:280,r:24,activated:false},{type:'gate',x:405,y:280,r:36,open:false}],goal:'switch'},
 {name:'NORTHERN LIGHTS TRAIL',hint:'Cross checkpoint 1, then checkpoint 2, and finish in the house.',stones:[],obstacles:[{type:'beacon',x:245,y:280,r:19,order:1},{type:'beacon',x:365,y:265,r:19,order:2}],goal:'beacons'},
 {name:'PULSE WINDOW',hint:'Press E inside the glowing zone to boost your stone, then reach the house.',stones:[],obstacles:[{type:'moving',x:390,y:280,centerY:310,r:21,phase:0,speed:1.5,amplitude:65}],goal:'pulse',pulseMin:200,pulseMax:340},
 {name:'BANK SHOT',hint:'Strike the gold rebound bumper before landing in the house.',stones:[],obstacles:[{type:'rebound',x:350,y:315,r:22}],goal:'rebound'},
 {name:'SWEEP AGAINST TIME',hint:'Cross checkpoint 1, then sweep through 2 within 2 seconds and reach the house.',stones:[],obstacles:[{type:'beacon',x:245,y:280,r:19,order:1},{type:'beacon',x:355,y:280,r:19,order:2,requiresSweep:true}],goal:'timed',timeLimit:2},
 {name:'DOUBLE DANCE',hint:'Slip past two moving bumpers and land in the house.',stones:[],obstacles:[{type:'moving',x:305,y:280,centerY:280,r:23,phase:0,speed:1.3,amplitude:90},{type:'moving',x:415,y:280,centerY:280,r:23,phase:2,speed:1.7,amplitude:90}],goal:'house'},
 {name:'WORLD TOUR FINALE',hint:'Cross both checkpoints, release a pulse in the zone, then finish within the inner rings.',stones:[],obstacles:[{type:'beacon',x:225,y:280,r:18,order:1},{type:'beacon',x:315,y:280,r:18,order:2},{type:'bumper',x:410,y:350,r:20}],goal:'finale',pulseMin:345,pulseMax:425}
];
const state={obstacles:[],crowd:'idle',mode:'match',challengeIndex:0,ice:iceConditions[0],energy:100,call:'draw',callResult:'',before:[],stones:[],phase:'aim',aim:0,hammer:'blue',end:1,scores:{red:0,blue:0},shot:0,active:null,sweeping:false,history:[]};
const PROGRESS_KEY='aurora-carnival-level-scores-v2', OLD_PROGRESS_KEY='aurora-carnival-level-scores-v1';
let levelScores=loadProgress();
function loadProgress(){try{const current=localStorage.getItem(PROGRESS_KEY);const data=JSON.parse(current||localStorage.getItem(OLD_PROGRESS_KEY)||'[]');if(!Array.isArray(data))return [];const scores=data.slice(0,challenges.length);if(!current)for(const i of [6,7,8,9,11])scores[i]=null;return scores}catch{return []}}
function saveProgress(){try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(levelScores))}catch{}}
function updateLevelTrack(){
 const track=$('levelTrack');track.replaceChildren();let next=challenges.findIndex((_,i)=>levelScores[i]==null);
 challenges.forEach((_,i)=>{const chip=document.createElement('button');const available=levelScores[i]!=null||i===next||(next<0);chip.className='level-dot '+(i===state.challengeIndex&&state.mode==='challenge'?'current':levelScores[i]!=null?'done':'locked');chip.textContent=String(i+1);chip.title=levelScores[i]!=null?`Replay level ${i+1}: ${levelScores[i]}/10`:`Level ${i+1}`;chip.setAttribute('aria-label',chip.title);chip.disabled=!available;chip.addEventListener('click',()=>startChallenge(i));track.appendChild(chip)})
}
let last=performance.now(), accumulator=0, aiTimer=0, sweepKey=false, sweepPointer=false;
function updateControls(){
 state.aim=Number($('aim').value);$('aimValue').textContent=state.aim.toFixed(2);let p=Number($('power').value);$('powerValue').textContent=p<26?'GUARD':p<58?'DRAW':'TAKEOUT';let curl=Number($('curl').value);$('curlValue').textContent=curl===0?'STRAIGHT':curl<0?'IN-TURN':'OUT-TURN';
}
function teamUp(){const first=state.hammer==='red'?'blue':'red';return state.shot%2===0?first:state.hammer}
function refresh(){
 $('sceneLabel').textContent=sceneFor(state).name;$('redScore').textContent=state.scores.red;$('blueScore').textContent=state.scores.blue;$('endLabel').innerHTML=`END ${Math.min(state.end,4)} <em>/ 4</em>`;$('hammer').textContent=`HAMMER · ${state.hammer==='red'?'EMBER':'AURORA'}`;$('stonesLeft').textContent=`${8-state.shot} STONES REMAIN · END ${Math.min(state.end,4)}`;
 $('iceName').textContent='ICE REPORT · '+state.ice.name;$('iceDesc').textContent=state.ice.desc;$('energyFill').style.width=state.energy+'%';$('energyText').textContent=Math.round(state.energy)+'%';$('callHint').textContent=state.callResult||callHints[state.call];document.querySelectorAll('.call').forEach(b=>{b.classList.toggle('selected',b.dataset.call===state.call);b.disabled=state.phase!=='aim'});
 if(state.mode==='challenge'){$('endLabel').innerHTML=`CHALLENGE ${state.challengeIndex+1} <em>/ ${challenges.length}</em>`;$('hammer').textContent=challenges[state.challengeIndex].name;$('stonesLeft').textContent='ONE STONE · '+challenges[state.challengeIndex].hint}
 updateMissionUI();$('deliver').disabled=state.phase!=='aim';$('sweep').classList.toggle('active',state.sweeping);
 if(state.phase==='aim'){$('turnTitle').textContent='Set your line';$('instruction').textContent='Aim, choose weight and curl. Then send your stone down the ice.'}
 else if(state.phase==='moving'){$('turnTitle').textContent=state.active?.team==='red'?'Stone in motion':'Aurora delivers';$('instruction').textContent=state.active?.team==='red'?'Hold SPACE to sweep and carry the stone farther.':'Watch the opposing skip choose a line.'}
 else if(state.phase==='ai'){$('turnTitle').textContent='Aurora is choosing';$('instruction').textContent='The opposing skip studies the house.'}
 else if(state.phase==='finished'){$('turnTitle').textContent='Match complete';$('instruction').textContent='Start a new match to play again.'}
}
function throwStone(team,settings){if(team==='red'){state.before=state.stones.filter(s=>s.team==='blue').map(s=>({stone:s,x:s.x,y:s.y}));state.callResult=''} state.active=makeStone(team,settings.aim,settings.weight,settings.curl);state.stones.push(state.active);state.phase='moving';state.shot++;refresh()}
function deliver(){if(state.phase!=='aim')return;unlockCrowdAudio();updateControls();throwStone('red',{aim:state.aim,weight:Number($('power').value),curl:Number($('curl').value)})}
function checkCall(){
 const s=state.active;if(!s||s.team!=='red')return;
 let success=false;if(state.stones.includes(s)){
  if(state.call==='draw')success=Math.hypot(s.x-ICE.buttonX,s.y-ICE.buttonY)<=54+ICE.radius;
  if(state.call==='guard')success=s.x>=290&&s.x<=430&&Math.abs(s.y-ICE.buttonY)<=85;
 }
 if(state.call==='takeout')success=state.before.some(b=>!state.stones.includes(b.stone)||Math.hypot(b.x-b.stone.x,b.y-b.stone.y)>=28);
 if(success){state.energy=Math.min(100,state.energy+25);state.callResult='SHOT MADE · +25% BRUSH';}else state.callResult='Call missed · try another line.';
}
function beginTurn(){if(state.mode==='challenge'){finishChallenge();return}if(state.shot>=8){finishEnd();return}if(teamUp()==='red')state.phase='aim';else{state.phase='ai';aiTimer=.8}refresh()}
function startChallenge(index){
 const challenge=challenges[index];state.mode='challenge';state.challengeIndex=index;state.ice=iceConditions[index%iceConditions.length];state.obstacles=challenge.obstacles.map(o=>({...o}));state.crowd='idle';$('crowdReaction').textContent='';state.energy=100;state.pulseUsed=false;state.missionTimer=0;state.missionExpired=false;state.pulseZone=challenge.pulseMin!=null?{min:challenge.pulseMin,max:challenge.pulseMax}:null;state.stones=challenge.stones.map(s=>({...s,vx:0,vy:0,curl:0,trail:[]}));state.shot=0;state.active=null;state.phase='aim';state.callResult=challenge.hint;$('modal').hidden=true;updateLevelTrack();refresh();
}

function allBeacons(){const beacons=state.obstacles.filter(o=>o.type==='beacon');return beacons.length>0&&beacons.every(o=>o.activated)}
function canPulse(){const ch=challenges[state.challengeIndex],s=state.active;return state.mode==='challenge'&&ch.pulseMin!=null&&state.phase==='moving'&&s&&state.stones.includes(s)&&!state.pulseUsed&&s.x>=ch.pulseMin&&s.x<=ch.pulseMax&&(ch.goal!=='finale'||allBeacons())}
function triggerPulse(){if(!canPulse())return;state.active.vx+=35;state.pulseUsed=true;refresh()}
function updateMissionUI(){const ch=state.mode==='challenge'?challenges[state.challengeIndex]:null,beacons=state.obstacles.filter(o=>o.type==='beacon');const status=$('missionStatus'),button=$('pulse');button.hidden=!ch||ch.pulseMin==null;button.disabled=!canPulse();status.hidden=!ch||!['beacons','pulse','rebound','timed','finale'].includes(ch.goal);if(status.hidden)return;const parts=[];if(beacons.length)parts.push('CHECKPOINTS '+beacons.filter(o=>o.activated).length+'/'+beacons.length);if(ch.goal==='timed')parts.push(state.missionExpired?'TIME EXPIRED':beacons[0].activated&&!beacons[1].activated?'TIME '+Math.max(0,ch.timeLimit-state.missionTimer).toFixed(1)+'s':'SWEEP AT 2');if(ch.goal==='rebound')parts.push(state.obstacles.some(o=>o.type==='rebound'&&o.touched)?'BUMPER HIT':'HIT GOLD BUMPER');if(ch.pulseMin!=null)parts.push(state.pulseUsed?'PULSE RELEASED':canPulse()?'PRESS E NOW':'PULSE: WAIT FOR ZONE');status.textContent=parts.join('  •  ')}
function finishChallenge(){
 const challenge=challenges[state.challengeIndex],s=state.active;
 const inHouse=s&&state.stones.includes(s)&&Math.hypot(s.x-ICE.buttonX,s.y-ICE.buttonY)<=ICE.house;
 let success=challenge.goal==='button'?!!s&&state.stones.includes(s)&&Math.hypot(s.x-ICE.buttonX,s.y-ICE.buttonY)<=28:challenge.goal==='takeout'?state.before.some(b=>!state.stones.includes(b.stone)||Math.hypot(b.x-b.stone.x,b.y-b.stone.y)>=40):challenge.goal==='switch'?!!inHouse&&state.obstacles.some(o=>o.type==='switch'&&o.activated):challenge.goal==='beacons'?!!inHouse&&allBeacons():challenge.goal==='pulse'?!!inHouse&&state.pulseUsed:challenge.goal==='rebound'?!!inHouse&&state.obstacles.some(o=>o.type==='rebound'&&o.touched):challenge.goal==='timed'?!!inHouse&&allBeacons()&&!state.missionExpired:challenge.goal==='finale'?!!inHouse&&allBeacons()&&state.pulseUsed&&Math.hypot(s.x-ICE.buttonX,s.y-ICE.buttonY)<=54:!!inHouse&&s.x>490;
 const rating=challengeScore(s,state.stones);if(success){levelScores[state.challengeIndex]=Math.max(levelScores[state.challengeIndex]??0,rating.points);saveProgress();updateLevelTrack()}
 state.phase='challengeDone';state.crowd=success?'cheer':'boo';reactCrowd(success);showModal(success?'CHALLENGE COMPLETE':'TRY AGAIN',success?`${challenge.name}: precise delivery!`:`${challenge.name}: ${challenge.hint}`,false);if(success){$('retryLevel').hidden=false;$('scoreCard').hidden=false;$('resultPoints').textContent=rating.points;$('resultStars').textContent='★'.repeat(rating.stars)+'☆'.repeat(3-rating.stars);$('resultDistance').textContent=rating.distance===null?'STONE OUT OF PLAY':`DISTANCE FROM BUTTON: ${rating.distance.toFixed(1)} ICE UNITS`;if(rating.points===10)launchConfetti()}$('crowdReaction').textContent=success?'★ THE CROWD ERUPTS! ★':'BOOO... THE CROWD WANTS ANOTHER SHOT';const allComplete=challenges.every((_,i)=>levelScores[i]!=null);$('closeModal').textContent=success?(allComplete?'VIEW FINAL SCORE':state.challengeIndex<challenges.length-1?'NEXT CHALLENGE':'CONTINUE'):'RETRY CHALLENGE';$('closeModal').dataset.challenge=success?(allComplete?'summary':state.challengeIndex<challenges.length-1?'next':'next-unfinished'):'retry';refresh();
}
function showFinalSummary(){
 const total=challenges.reduce((sum,_,i)=>sum+(levelScores[i]??0),0),max=challenges.length*10,average=total/challenges.length;
 const grade=average>=9.5?'S':average>=8?'A':average>=6?'B':'C';
 showModal('ALL CHALLENGES COMPLETE',`Best scores across ${challenges.length} levels: ${total} / ${max} points. Average ${average.toFixed(1)} / 10. Select any completed level to improve your score.`,false);
 $('crowdReaction').textContent='FINAL RATING · '+grade;$('scoreCard').hidden=false;$('resultPoints').textContent=average.toFixed(1);$('resultStars').textContent=grade==='S'?'★★★':grade==='A'?'★★☆':'★☆☆';$('resultDistance').textContent=`TOTAL ${total} / ${max} · GRADE ${grade}`;$('closeModal').textContent='BACK TO LEVELS';$('retryLevel').hidden=false;
}
function finishEnd(){
 const result=scoreEnd(state.stones);if(result.team){state.scores[result.team]+=result.points;state.hammer=result.team==='red'?'blue':'red'}state.history.push(result);
 const summary=result.team?`${result.team==='red'?'Ember':'Aurora'} scores ${result.points}.`:'Blank end. The hammer stays put.';
 if(state.end>=4){state.phase='finished';let winner=state.scores.red===state.scores.blue?'A hard-fought draw':state.scores.red>state.scores.blue?'Ember wins the match':'Aurora wins the match';showModal(winner,`${summary} Final score: Ember ${state.scores.red} – ${state.scores.blue} Aurora.`,false)}
 else{state.phase='between';showModal(`End ${state.end} complete`,`${summary} ${state.hammer==='red'?'Ember':'Aurora'} has the hammer next end.`,true)}refresh();
}
function showModal(title,text,next){$('retryLevel').hidden=true;$('crowdReaction').textContent='';$('scoreCard').hidden=true;$('confetti').replaceChildren();$('closeModal').dataset.challenge='';$('modalTitle').textContent=title;$('modalText').textContent=text;$('closeModal').textContent=next?'NEXT END':'BACK TO THE ICE';$('modal').hidden=false;$('closeModal').dataset.next=next?'yes':'no'}
function newMatch(){Object.assign(state,{obstacles:[],pulseZone:null,crowd:'idle',mode:'match',ice:iceConditions[0],energy:100,call:'draw',callResult:'',before:[],stones:[],phase:'aim',aim:0,hammer:'blue',end:1,scores:{red:0,blue:0},shot:0,active:null,sweeping:false,history:[]});$('modal').hidden=true;$('aim').value=0;updateControls();updateLevelTrack();beginTurn()}
document.querySelectorAll('.call').forEach(b=>b.addEventListener('click',()=>{if(state.phase==='aim'){state.call=b.dataset.call;state.callResult='';refresh()}}));
$('soundToggle').addEventListener('click',()=>{crowdSound=!crowdSound;$('soundToggle').textContent=crowdSound?'SOUND ON':'SOUND OFF'});
$('deliver').addEventListener('click',deliver);for(const id of ['aim','power','curl'])$(id).addEventListener('input',updateControls);
$('challenge').addEventListener('click',()=>{let next=challenges.findIndex((_,i)=>levelScores[i]==null);if(next<0)showFinalSummary();else startChallenge(next)});$('restart').addEventListener('click',newMatch);$('help').addEventListener('click',()=>showModal('The art of the draw','Teams alternate four stones per end. The closest stone to the button wins the end; every stone closer than the opponent’s best earns one point. The team that did not score gets the hammer—the last stone—in the next end.',false));
$('retryLevel').addEventListener('click',()=>startChallenge(state.challengeIndex));
$('closeModal').addEventListener('click',()=>{let challengeAction=$('closeModal').dataset.challenge;if(challengeAction){$('closeModal').dataset.challenge='';if(challengeAction==='summary'){showFinalSummary();return}let missing=challenges.findIndex((_,i)=>levelScores[i]==null);startChallenge(challengeAction==='next'?state.challengeIndex+1:challengeAction==='next-unfinished'?Math.max(0,missing):state.challengeIndex);return}let next=$('closeModal').dataset.next==='yes';$('modal').hidden=true;if(next){state.end++;state.ice=iceConditions[state.end-1];state.energy=Math.min(100,state.energy+15);state.callResult='New ice · +15% brush';state.shot=0;state.stones=[];state.active=null;beginTurn()}});
$('pulse').addEventListener('click',triggerPulse);$('sweep').addEventListener('pointerdown',e=>{sweepPointer=true;e.target.setPointerCapture(e.pointerId)});$('sweep').addEventListener('pointerup',()=>sweepPointer=false);$('sweep').addEventListener('pointercancel',()=>sweepPointer=false);
document.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)triggerPulse();if(e.code==='Space'){e.preventDefault();sweepKey=true}if(e.code==='Enter'&&$('modal').hidden)deliver();if(state.phase==='aim'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('aim').value=Math.max(-1,Math.min(1,Number($('aim').value)+(e.code==='ArrowLeft'?-.04:.04)));updateControls()}});document.addEventListener('keyup',e=>{if(e.code==='Space')sweepKey=false});window.addEventListener('blur',()=>{sweepKey=false;sweepPointer=false});
function frame(now){let delta=Math.min(.1,(now-last)/1000);last=now;accumulator+=delta;while(accumulator>=1/120){const dt=1/120;if(state.mode==='challenge'&&state.phase==='aim')interactWithObstacles([],state.obstacles,dt);if(state.phase==='ai'){aiTimer-=dt;if(aiTimer<=0)throwStone('blue',chooseShot(state.stones))}else if(state.phase==='moving'){state.sweeping=(sweepKey||sweepPointer)&&state.active?.team==='red'&&state.energy>0;if(state.sweeping)state.energy=Math.max(0,state.energy-28*dt);if(state.mode==='challenge'){for(const o of state.obstacles)o.sweeping=state.sweeping;interactWithObstacles(state.stones,state.obstacles,dt)}moveStones(state.stones,dt,state.sweeping,state.active,state.ice);if(state.mode==='challenge'){interactWithObstacles(state.stones,state.obstacles,0);const ch=challenges[state.challengeIndex],b=state.obstacles.filter(o=>o.type==='beacon');if(ch.goal==='timed'&&b[0].activated&&!b[1].activated){state.missionTimer+=dt;if(state.missionTimer>ch.timeLimit)state.missionExpired=true}}if(allStopped(state.stones)){checkCall();state.sweeping=false;beginTurn()}}accumulator-=dt}refresh();drawSheet(canvas,state);requestAnimationFrame(frame)}
updateControls();updateLevelTrack();refresh();requestAnimationFrame(frame);

