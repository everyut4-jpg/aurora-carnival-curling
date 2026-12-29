// Perspective renderer. The rules and simulation remain in sheet coordinates.
const VIEW = {horizon:145, foreground:515, center:380};
function project(x,y){
 const t=(x-ICE.left)/(ICE.right-ICE.left), width=0.96-0.43*t;
 return {x:VIEW.center+(y-280)*width,y:VIEW.foreground-(x-ICE.left)*.50,scale:width};
}
function pathOnIce(c,points){c.beginPath();points.forEach(([x,y],i)=>{let p=project(x,y);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)});c.closePath()}
function iceCircle(c,x,y,r,color){c.beginPath();for(let i=0;i<=80;i++){let a=i/80*Math.PI*2,p=project(x+Math.cos(a)*r,y+Math.sin(a)*r);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)}c.fillStyle=color;c.fill()}
function lineOnIce(c,x1,y1,x2,y2,color,width=1){let a=project(x1,y1),b=project(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
function drawSky(c,time,end,scene){
 const sky=c.createLinearGradient(0,0,0,560);sky.addColorStop(0,scene.sky);sky.addColorStop(.36,scene.horizon);sky.addColorStop(1,scene.ground);c.fillStyle=sky;c.fillRect(0,0,760,560);
 // The moving aurora and stars are procedural and require no network assets.
 c.save();c.globalCompositeOperation='screen';for(let band=0;band<3;band++){let grad=c.createLinearGradient(0,20+band*12,0,145);grad.addColorStop(0,'#1d9c8a00');grad.addColorStop(.45,band===1?'#ec76d188':'#40ecd088');grad.addColorStop(1,'#29d9c000');c.fillStyle=grad;c.beginPath();c.moveTo(-50,20+band*17);for(let x=-50;x<=810;x+=15)c.lineTo(x,60+band*12+Math.sin(x*.009+time*.00035+band)*16);c.lineTo(810,145);c.lineTo(-50,145);c.fill()}c.restore();
 for(let i=0;i<45;i++){let x=(i*157+13)%760,y=(i*71+17)%112;c.fillStyle=`rgba(224,245,238,${.25+(i%4)*.12})`;c.fillRect(x,y,i%7===0?2:1,i%7===0?2:1)}
 drawCitySkyline(c,scene);drawMeteors(c,time);
 c.fillStyle='#e8e9ce';c.font='bold 10px Arial';c.letterSpacing='2px';c.fillText('W O R L D   T O U R   A R E N A',27,25);c.textAlign='right';c.fillStyle='#b4ded4';c.fillText('NIGHT '+end+'  /  CHAMPIONSHIP',735,25);c.textAlign='left';
}
function drawAudience(c,state,time){
 const coats=['#ffbd5e','#f573a5','#66d6da','#a598ff','#f47665','#72e4a7','#ef8db7','#79aefa'];
 const hair=['#302438','#714a38','#c78049','#e1bc79','#242c36','#eee1cd'];
 const skin=['#f4d2b5','#ddaa84','#ad795e','#8d5f4d'];c.save();c.fillStyle='#241d4bcc';c.fillRect(0,166,760,62);
 for(let i=0;i<72;i++){
  let row=Math.floor(i/36),x=12+(i%36)*21,y=190+row*20;const style=i%6;let react=state.crowd==='cheer'?Math.abs(Math.sin(time*.014+i))*7:state.crowd==='boo'?Math.sin(time*.007+i)*2:Math.sin(time*.003+i)*1.1;y-=react;
  c.fillStyle=coats[(i*7+row)%coats.length];c.beginPath();c.moveTo(x-5,y+5);c.lineTo(x-4,y-5);c.lineTo(x+4,y-5);c.lineTo(x+5,y+5);c.closePath();c.fill();
  if(style===1||style===4){c.fillStyle='#fff1d4';c.fillRect(x-1,y-4,2,7)}if(style===2){c.strokeStyle='#ffe28b';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.stroke()}
  c.fillStyle=hair[i%hair.length];if(style===0||style===3){c.fillRect(x-5,y-13,10,9)}c.fillStyle=skin[i%skin.length];c.beginPath();c.arc(x,y-9,4,0,Math.PI*2);c.fill();
  c.fillStyle=hair[i%hair.length];if(style===1||style===5){c.beginPath();c.arc(x,y-11,4,Math.PI,Math.PI*2);c.fill()}else if(style===2){c.fillStyle=coats[(i+2)%coats.length];c.fillRect(x-5,y-15,10,3);c.fillRect(x-3,y-17,6,3)}else if(style===4){c.beginPath();c.arc(x,y-14,3,0,7);c.fill()}
  if(state.crowd==='cheer'){c.strokeStyle=coats[i%coats.length];c.lineWidth=2;c.beginPath();c.moveTo(x-5,y-2);c.lineTo(x-9,y-12);c.moveTo(x+5,y-2);c.lineTo(x+9,y-12);c.stroke()}
 }
 c.restore();
}
function drawObstacle(c,o,time){
 const p=project(o.x,o.y),r=o.r*p.scale;c.save();c.translate(p.x,p.y);c.fillStyle='#18234a66';c.beginPath();c.ellipse(3,5,r*1.2,r*.48,0,0,Math.PI*2);c.fill();
 if(o.type==='beacon'){c.strokeStyle=o.activated?'#56f7bd':'#ffbf36';c.lineWidth=4;c.shadowColor=c.strokeStyle;c.shadowBlur=12;c.beginPath();c.ellipse(0,0,r*1.1,r*.55,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;c.fillStyle=o.activated?'#087d68':'#513570';c.font='bold 13px Arial';c.textAlign='center';c.fillText(String(o.order)+(o.requiresSweep?' S':''),0,4)}
 else if(o.type==='switch'){c.fillStyle=o.activated?'#64f0b0':'#ffcc45';c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.ellipse(0,0,r,r*.48,0,0,Math.PI*2);c.fill();c.shadowBlur=0;c.fillStyle='#653b2b';c.font='bold 10px Arial';c.textAlign='center';c.fillText(o.activated?'ON':'SWITCH',0,3)}
 else if(o.type==='gate'&&o.open){c.strokeStyle='#78ffc7';c.setLineDash([4,4]);c.beginPath();c.ellipse(0,0,r,r*.5,0,0,Math.PI*2);c.stroke();c.setLineDash([])}
 else{c.fillStyle=o.type==='moving'?'#b254f4':o.type==='gate'?'#ff557f':o.type==='rebound'?'#edbd32':'#ff8b4a';c.beginPath();c.ellipse(0,0,r,r*.5,0,0,Math.PI*2);c.fill();c.fillRect(-r,-r*.5,r*2,r*.5);c.beginPath();c.ellipse(0,-r*.5,r,r*.5,0,0,Math.PI*2);c.fill();c.strokeStyle='#fff0ba';c.lineWidth=2;c.stroke();c.fillStyle='#fff6d9';c.textAlign='center';c.font='bold 9px Arial';c.fillText(o.type==='moving'?'↔':o.type==='gate'?'LOCK':o.type==='rebound'?(o.touched?'HIT':'HIT ME'):'BOUNCE',0,-r*.45)}c.restore();
}
function drawStone3D(c,s,scale){
 let p=project(s.x,s.y),r=14*p.scale*scale, h=Math.max(4,r*.65);c.save();c.translate(p.x,p.y);
 c.fillStyle='#102e3b77';c.beginPath();c.ellipse(3,5,r*1.4,r*.65,0,0,Math.PI*2);c.fill();
 let side=c.createLinearGradient(0,-h,0,h);side.addColorStop(0,'#dde9df');side.addColorStop(1,'#566c71');c.fillStyle=side;c.beginPath();c.ellipse(0,0,r,r*.55,0,0,Math.PI*2);c.fill();c.fillRect(-r,-h*.45,r*2,h*.6);c.beginPath();c.ellipse(0,-h*.45,r,r*.55,0,0,Math.PI*2);c.fill();
 let top=c.createRadialGradient(-r*.35,-h*.8,1,0,-h*.45,r);top.addColorStop(0,'#fffdf0');top.addColorStop(.6,'#c1cfcb');top.addColorStop(1,'#788f90');c.fillStyle=top;c.beginPath();c.ellipse(0,-h*.45,r,r*.52,0,0,Math.PI*2);c.fill();
 c.strokeStyle=s.team==='red'?'#ef6f50':'#53c6d4';c.lineWidth=Math.max(3,r*.38);c.lineCap='round';c.beginPath();c.moveTo(-r*.42,-h*.55);c.lineTo(r*.35,-h*.55);c.stroke();c.restore();
}
function drawMiniMap(c,state){
 const x=576,y=42,w=161,h=108;c.save();c.fillStyle='#092330dd';c.fillRect(x,y,w,h);c.strokeStyle='#91bfc1';c.strokeRect(x,y,w,h);c.fillStyle='#c6e2de';c.fillRect(x+9,y+20,w-18,h-28);const map=(px,py)=>({x:x+9+(px-ICE.left)/(ICE.right-ICE.left)*(w-18),y:y+20+(py-ICE.top)/(ICE.bottom-ICE.top)*(h-28)});let center=map(ICE.buttonX,ICE.buttonY);for(let [r,col] of [[19,'#407687'],[14,'#f5f1df'],[9,'#cd725f'],[4,'#f5f1df']]){c.fillStyle=col;c.beginPath();c.arc(center.x,center.y,r,0,Math.PI*2);c.fill()}for(let o of state.obstacles||[]){let p=map(o.x,o.y);c.fillStyle=o.type==='switch'?'#ffd04f':o.open?'#65eab7':'#c5329b';c.fillRect(p.x-3,p.y-3,6,6)}for(let s of state.stones){let p=map(s.x,s.y);c.fillStyle=s.team==='red'?'#dc4b39':'#168a9e';c.beginPath();c.arc(p.x,p.y,3.8,0,Math.PI*2);c.fill()}c.fillStyle='#e2d1a2';c.font='bold 9px Arial';c.fillText('TACTICAL OVERHEAD',x+9,y+13);c.restore();
}
function drawButtonCam(c,state,time){
 const s=state.active;if(state.phase!=='moving'||!s||s.x<440||s.x>700)return;
 c.save();const x=21,y=58,w=182,h=115;c.fillStyle='#082633e8';c.fillRect(x,y,w,h);c.strokeStyle='#e5c88d';c.lineWidth=2;c.strokeRect(x,y,w,h);c.beginPath();c.rect(x+2,y+2,w-4,h-4);c.clip();c.fillStyle='#cde7e3';c.fillRect(x+2,y+2,w-4,h-4);
 let bx=x+110,by=y+78;for(let [r,col] of [[75,'#386d7d'],[54,'#f2f1e4'],[36,'#cc6c59'],[18,'#f6f4e9'],[5,'#386d7d']]){c.fillStyle=col;c.beginPath();c.ellipse(bx,by,r,r*.52,0,0,Math.PI*2);c.fill()}let sx=bx+(s.y-ICE.buttonY)*.7,sy=by-(s.x-ICE.buttonX)*.34;c.save();c.translate(sx,sy);c.fillStyle='#49686a99';c.beginPath();c.ellipse(3,6,18,8,0,0,7);c.fill();c.fillStyle='#c7d8d1';c.beginPath();c.ellipse(0,0,17,9,0,0,7);c.fill();c.fillStyle=s.team==='red'?'#d55d47':'#388e9e';c.fillRect(-8,-4,16,5);c.restore();c.fillStyle='#092c38';c.fillRect(x+3,y+3,112,17);c.fillStyle='#fff2ce';c.font='bold 10px Arial';c.fillText('●  BUTTON CAM',x+8,y+15);c.restore();
}
function drawSheet(canvas,state){
 const c=canvas.getContext('2d'),time=performance.now();c.clearRect(0,0,760,560);const scene=sceneFor(state);drawSky(c,time,state.end,scene);drawCity(c,state,time);drawAudience(c,state,time);
 // Rink sides and luminous ice.
 pathOnIce(c,[[45,50],[715,50],[715,510],[45,510]]);c.fillStyle='#d4eeeb';c.fill();c.save();c.clip();
 const ice=c.createLinearGradient(0,150,0,525);ice.addColorStop(0,'#8cbec4');ice.addColorStop(.48,'#d4eded');ice.addColorStop(1,'#e9f6ef');c.fillStyle=ice;c.fillRect(0,130,760,410);
 if(state.ice&&state.ice.name!=='CLEAR SHEET'){pathOnIce(c,[[260,50],[505,50],[505,510],[260,510]]);c.fillStyle=state.ice.drift>0?'#66cdbb55':'#759ad955';c.fill()}
 if(state.mode==='challenge'&&state.pulseZone){pathOnIce(c,[[state.pulseZone.min,50],[state.pulseZone.max,50],[state.pulseZone.max,510],[state.pulseZone.min,510]]);c.fillStyle='#e6a3ff77';c.fill();lineOnIce(c,state.pulseZone.min,50,state.pulseZone.min,510,'#f0b8ff',3);lineOnIce(c,state.pulseZone.max,50,state.pulseZone.max,510,'#f0b8ff',3)}
 for(let i=0;i<16;i++)lineOnIce(c,45,50+i*30,715,50+i*30,'#ffffff2a',1);
 for(const [r,col] of [[112,'#5147a3'],[82,'#b9f4ef'],[54,'#ef758d'],[28,'#ffedb0'],[8,'#5147a3']])iceCircle(c,ICE.buttonX,ICE.buttonY,r,col);
 lineOnIce(c,45,280,715,280,'#426c7688',1);lineOnIce(c,555,50,555,510,'#426c7688',1);for(let x of [250,685])lineOnIce(c,x,50,x,510,'#a75450bb',2);
 if(state.phase==='aim'){let a=state.aim*.4,p1=project(100,280),p2=project(100+395*Math.cos(a),280+395*Math.sin(a));c.strokeStyle='#efbb69';c.lineWidth=2;c.setLineDash([7,7]);c.beginPath();c.moveTo(p1.x,p1.y);c.lineTo(p2.x,p2.y);c.stroke();c.setLineDash([])}
 for(const s of state.stones){if(s.trail.length){c.strokeStyle=s.team==='red'?'#fff4cf':'#b9ffff';c.lineWidth=5;c.lineCap='round';c.globalAlpha=.6;c.beginPath();s.trail.forEach((p,i)=>{let v=project(p.x,p.y);i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y)});c.stroke();c.globalAlpha=1;for(let i=0;i<s.trail.length;i+=5){let p=project(s.trail[i].x,s.trail[i].y);c.fillStyle='#ffffffbb';c.fillRect(p.x+Math.sin(time*.01+i)*6,p.y+Math.cos(time*.01+i)*4,2,2)}}}
 (state.obstacles||[]).forEach(o=>drawObstacle(c,o,time));[...state.stones].sort((a,b)=>b.x-a.x).forEach(s=>drawStone3D(c,s,1.15));if(state.phase==='aim')drawStone3D(c,{x:100,y:280,team:'red'},1.15);c.restore();
 pathOnIce(c,[[45,50],[715,50],[715,510],[45,510]]);c.strokeStyle='#9fdfd9';c.lineWidth=3;c.stroke();
 drawMiniMap(c,state);drawButtonCam(c,state,time);
 c.fillStyle='#e7d5a6';c.font='bold 11px Arial';c.fillText('SHEET 01   /   '+(state.ice?.name||'CLEAR'),24,544);c.textAlign='right';c.fillText(state.sweeping?'✦  SWEEPING':'FROST CURRENT',736,544);c.textAlign='left';
}
