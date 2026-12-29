// Ice-sheet simulation: equal-mass granite stones, friction, rotation and sweeping.
const ICE = {left:45,right:715,top:50,bottom:510,buttonX:555,buttonY:280,house:112,radius:14};
function makeStone(team, aim, weight, curl) {
  const speed=193+weight*1.28, angle=aim*0.40;
  return {team,x:100,y:280,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,curl,trail:[],swept:false};
}
function moveStones(stones, dt, sweeping, active, ice = {friction:1, drift:0}) {
  for(const s of stones){
    let speed=Math.hypot(s.vx,s.vy); if(speed<1){s.vx=0;s.vy=0;continue}
    const sweep=s===active&&sweeping; if(sweep){s.swept=true;s.trail.push({x:s.x,y:s.y,life:1});if(s.trail.length>65)s.trail.shift()}
    const zone=s.x>260 && s.x<505; const bend=(s.curl*(sweep?1.8:5.5)+(zone?ice.drift:0))*dt; s.vy+=bend;
    speed=Math.hypot(s.vx,s.vy);const next=Math.max(0,speed-(sweep?51:68)*(zone?ice.friction:1)*dt), scale=next/speed;
    s.vx*=scale;s.vy*=scale;s.x+=s.vx*dt;s.y+=s.vy*dt;
  }
  for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
    const a=stones[i],b=stones[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=ICE.radius*2;
    if(d>0&&d<min){const nx=dx/d,ny=dy/d,overlap=(min-d)/2;a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
      const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(relative<0){const impulse=-(1+0.92)*relative/2;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny}}
  }
  for(const s of stones)for(const p of s.trail)p.life=Math.max(.18,p.life-dt*.035);
  for(let i=stones.length-1;i>=0;i--){const s=stones[i];if(s.x<ICE.left||s.x>ICE.right||s.y<ICE.top||s.y>ICE.bottom)stones.splice(i,1)}
}
function allStopped(stones){return stones.every(s=>Math.hypot(s.vx,s.vy)<1)}
function scoreEnd(stones){
  const ranked=stones.map(s=>({team:s.team,d:Math.hypot(s.x-ICE.buttonX,s.y-ICE.buttonY)})).filter(s=>s.d<=ICE.house+ICE.radius).sort((a,b)=>a.d-b.d);
  if(!ranked.length)return {team:null,points:0};if(ranked[1]&&Math.abs(ranked[0].d-ranked[1].d)<.05&&ranked[0].team!==ranked[1].team)return {team:null,points:0};
  const team=ranked[0].team;let points=0;for(const s of ranked){if(s.team!==team)break;points++}return {team,points};
}



// Scene obstacles are physical: the switch opens its gate and bumpers deflect moving stones.
function interactWithObstacles(stones,obstacles,dt){
 for(const o of obstacles){
  if(o.type==='moving'){o.phase+=dt*o.speed;o.y=o.centerY+Math.sin(o.phase)*o.amplitude;}
  if(o.type==='beacon'&&!o.activated){
   const prior=obstacles.filter(b=>b.type==='beacon'&&b.order<o.order);
   if(prior.every(b=>b.activated)&&(!o.requiresSweep||o.sweeping))for(const stone of stones){if(stone.team==='red'&&Math.hypot(stone.x-o.x,stone.y-o.y)<o.r+ICE.radius){o.activated=true;break}}
  }
  if(o.type==='switch'&&!o.activated){for(const s of stones){if(Math.hypot(s.x-o.x,s.y-o.y)<o.r+ICE.radius){o.activated=true;for(const g of obstacles)if(g.type==='gate')g.open=true;break}}}
  if(o.type==='switch'||o.type==='beacon'||(o.type==='gate'&&o.open))continue;
  for(const s of stones){let dx=s.x-o.x,dy=s.y-o.y,d=Math.hypot(dx,dy),min=o.r+ICE.radius;if(d>0&&d<min){if(o.type==='rebound'&&s.team==='red')o.touched=true;let nx=dx/d,ny=dy/d;s.x=o.x+nx*min;s.y=o.y+ny*min;let v=s.vx*nx+s.vy*ny;if(v<0){s.vx-=1.72*v*nx;s.vy-=1.72*v*ny}}}
 }
}
