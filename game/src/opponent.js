// Select a draw around the opposing shot stone, or a takeout when it is exposed.

function chooseShot(stones){
 const targets=stones.filter(s=>s.team==='red'&&Math.hypot(s.x-ICE.buttonX,s.y-ICE.buttonY)<120).sort((a,b)=>Math.hypot(a.x-ICE.buttonX,a.y-ICE.buttonY)-Math.hypot(b.x-ICE.buttonX,b.y-ICE.buttonY));
 const target=targets[0];const y=target?target.y:ICE.buttonY+(Math.random()-.5)*48;
 return {aim:Math.max(-.8,Math.min(.8,Math.atan2(y-280,455)/.4+(Math.random()-.5)*.08)),weight:target?65:44,curl:(Math.random()-.5)*.22};
}

