// Challenge scoring uses the delivered stone's final center-to-button distance in ice units.
function challengeScore(stone,stones){
 if(!stone||!stones.includes(stone))return {points:0,distance:null,stars:0};
 const distance=Math.hypot(stone.x-ICE.buttonX,stone.y-ICE.buttonY);
 const points=distance<=10?10:distance>ICE.house?0:Math.max(1,Math.ceil(10*(ICE.house-distance)/(ICE.house-10)));
 return {points,distance,stars:points>=10?3:points>=7?2:points>=1?1:0};
}
function launchConfetti(){
 const layer=document.getElementById('confetti');layer.replaceChildren();
 const colors=['#ff609c','#ffd75b','#68e8df','#a989ff','#ffffff'];
 for(let i=0;i<64;i++){const piece=document.createElement('i');piece.style.setProperty('--x',`${45+Math.random()*10}%`);piece.style.setProperty('--delay',`${Math.random()*.6}s`);const drift=Math.round((Math.random()-.5)*650);piece.style.setProperty('--drift',`${drift}px`);piece.style.setProperty('--mid',`${Math.round(drift*.6)}px`);piece.style.setProperty('--spin',`${Math.round((Math.random()-.5)*1000)}deg`);piece.style.setProperty('--color',colors[i%colors.length]);layer.appendChild(piece)}
}
