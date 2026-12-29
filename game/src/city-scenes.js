// Distinct, stylized city scenes and local landmark artwork for the twelve levels.
const CITY_SCENES=[
 {name:'PARIS, FRANCE · EIFFEL TOWER',country:'FRANCE',landmark:'eiffel',sky:'#302454',horizon:'#ed91ac',ground:'#435478',buildings:'#51476c',accent:'#ffd99b',water:true},
 {name:'LONDON, UK · BIG BEN',country:'UNITED KINGDOM',landmark:'clock',sky:'#1c3152',horizon:'#c2a9c7',ground:'#36536a',buildings:'#495469',accent:'#f7cf82',water:true},
 {name:'NEW YORK, USA · LIBERTY',country:'UNITED STATES',landmark:'liberty',sky:'#112d5a',horizon:'#df97a2',ground:'#355d78',buildings:'#344967',accent:'#91dfca',water:true},
 {name:'ROME, ITALY · COLOSSEUM',country:'ITALY',landmark:'colosseum',sky:'#633769',horizon:'#ffa86b',ground:'#a77763',buildings:'#ad795f',accent:'#ffdb9a'},
 {name:'GIZA, EGYPT · PYRAMIDS',country:'EGYPT',landmark:'pyramids',sky:'#54305d',horizon:'#f2b676',ground:'#ba9467',buildings:'#b38d68',accent:'#ffe0a1'},
 {name:'KYOTO, JAPAN · PAGODA',country:'JAPAN',landmark:'pagoda',sky:'#303359',horizon:'#edb5c4',ground:'#628374',buildings:'#5c6c69',accent:'#fa9eac'},
 {name:'AGRA, INDIA · TAJ MAHAL',country:'INDIA',landmark:'taj',sky:'#45315f',horizon:'#edabb4',ground:'#608a89',buildings:'#a98897',accent:'#fff2d9',water:true},
 {name:'BEIJING, CHINA · TEMPLE',country:'CHINA',landmark:'temple',sky:'#283862',horizon:'#e7918e',ground:'#5c8077',buildings:'#7f6570',accent:'#f8c67a'},
 {name:'DUBAI, UAE · BURJ KHALIFA',country:'UNITED ARAB EMIRATES',landmark:'burj',sky:'#233c69',horizon:'#f6bd8f',ground:'#ac927b',buildings:'#797c8f',accent:'#b9e6f3',water:true},
 {name:'SYDNEY, AUSTRALIA · OPERA HOUSE',country:'AUSTRALIA',landmark:'opera',sky:'#1e4568',horizon:'#e6b5a8',ground:'#538b99',buildings:'#627c8f',accent:'#fff2d8',water:true},
 {name:'RIO, BRAZIL · CHRIST THE REDEEMER',country:'BRAZIL',landmark:'christ',sky:'#283b6b',horizon:'#e6a8b5',ground:'#55847a',buildings:'#697b84',accent:'#f8ecd6',water:true},
 {name:'ATHENS, GREECE · PARTHENON',country:'GREECE',landmark:'parthenon',sky:'#273a69',horizon:'#e7a997',ground:'#a59785',buildings:'#b1a394',accent:'#fff0d0'}
];
function sceneFor(state){return CITY_SCENES[(state.mode==='challenge'?state.challengeIndex:state.end-1)%CITY_SCENES.length]}
function drawCitySkyline(c,scene){
 c.save();c.fillStyle=scene.buildings;for(let i=0;i<28;i++){let x=i*29-10,h=28+((i*37+scene.name.length*11)%45),w=20+(i%3)*5;c.fillRect(x,165-h,w,h);if(i%4===0){c.beginPath();c.moveTo(x,165-h);c.lineTo(x+w/2,150-h);c.lineTo(x+w,165-h);c.fill()}c.fillStyle='#ffdf9b99';for(let yy=170-h;yy<158;yy+=10)for(let xx=x+5;xx<x+w-2;xx+=9)c.fillRect(xx,yy,3,4);c.fillStyle=scene.buildings}c.restore();
}
function drawMeteors(c,time){
 c.save();c.lineCap='round';for(let i=0;i<3;i++){let cycle=(time+i*1900)%6200;if(cycle>1250)continue;let t=cycle/1250,x=95+i*210+t*145,y=20+i*15+t*72;let alpha=Math.sin(Math.PI*t);let glow=c.createLinearGradient(x-55,y-27,x,y);glow.addColorStop(0,'#ffffff00');glow.addColorStop(.65,`rgba(126,236,255,${alpha*.5})`);glow.addColorStop(1,`rgba(255,248,202,${alpha})`);c.strokeStyle=glow;c.lineWidth=3;c.beginPath();c.moveTo(x-55,y-27);c.lineTo(x,y);c.stroke();c.fillStyle=`rgba(255,250,220,${alpha})`;c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}c.restore();
}
function drawMonument(c,type,x,y){
 c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
 if(type==='eiffel'){
  c.strokeStyle='#f3cb96';c.lineWidth=5;c.beginPath();c.moveTo(0,-175);c.lineTo(-8,-120);c.lineTo(-18,-66);c.lineTo(-43,0);c.moveTo(0,-175);c.lineTo(8,-120);c.lineTo(18,-66);c.lineTo(43,0);c.stroke();c.lineWidth=3;for(let h of [-120,-75,-32]){let w=h===-120?10:h===-75?18:29;c.beginPath();c.moveTo(-w,h);c.lineTo(w,h);c.stroke()}c.lineWidth=2;for(let h=-114;h<-35;h+=17){let w=(h+175)*.2;c.beginPath();c.moveTo(-w,h);c.lineTo(w,h+16);c.moveTo(w,h);c.lineTo(-w,h+16);c.stroke()}c.fillStyle='#ffe6a6';c.fillRect(-3,-183,6,8);
 }else if(type==='clock'){
  c.fillStyle='#a67c59';c.fillRect(-24,-145,48,145);c.fillStyle='#e1b97d';c.fillRect(-20,-137,40,122);c.fillStyle='#725d74';c.beginPath();c.moveTo(-27,-145);c.lineTo(0,-179);c.lineTo(27,-145);c.fill();c.fillStyle='#fff5d8';c.beginPath();c.arc(0,-117,13,0,7);c.fill();c.strokeStyle='#4b4965';c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(0,-117);c.lineTo(0,-126);c.moveTo(0,-117);c.lineTo(7,-113);c.stroke();
 }else if(type==='liberty'){
  c.fillStyle='#a4c4ad';c.fillRect(-35,-12,70,12);c.fillStyle='#6ab6a4';c.beginPath();c.moveTo(-18,-12);c.lineTo(-12,-108);c.lineTo(9,-118);c.lineTo(22,-12);c.fill();c.fillStyle='#9cdbc1';c.beginPath();c.arc(0,-123,11,0,7);c.fill();c.beginPath();c.moveTo(-14,-132);c.lineTo(-13,-145);c.lineTo(-7,-136);c.lineTo(0,-150);c.lineTo(7,-136);c.lineTo(14,-145);c.lineTo(14,-132);c.fill();c.strokeStyle='#6ab6a4';c.lineWidth=8;c.beginPath();c.moveTo(12,-100);c.lineTo(29,-142);c.stroke();c.fillStyle='#ffd86b';c.beginPath();c.ellipse(29,-151,5,11,0,0,7);c.fill();
 }else if(type==='colosseum'){
  c.fillStyle='#d2a57d';c.beginPath();c.ellipse(0,-24,57,19,0,Math.PI,2*Math.PI);c.lineTo(57,0);c.lineTo(-57,0);c.fill();c.fillRect(-57,-48,114,42);c.fillStyle='#805b55';for(let row=0;row<2;row++)for(let i=-3;i<=3;i++){let x=i*15;c.beginPath();c.arc(x,-37+row*18,4,Math.PI,0);c.lineTo(x+4,-28+row*18);c.lineTo(x-4,-28+row*18);c.fill()}
 }else if(type==='pyramids'){
  c.fillStyle='#e9c385';c.beginPath();c.moveTo(-63,0);c.lineTo(-16,-100);c.lineTo(31,0);c.fill();c.fillStyle='#cda578';c.beginPath();c.moveTo(-16,-100);c.lineTo(31,0);c.lineTo(-16,0);c.fill();c.fillStyle='#f5d89b';c.beginPath();c.moveTo(5,0);c.lineTo(38,-68);c.lineTo(68,0);c.fill();
 }else if(type==='pagoda'||type==='temple'){
  c.fillStyle='#f3d6a9';c.fillRect(-30,-105,60,105);c.fillStyle='#8d4d62';for(let i=0;i<4;i++){let yy=-120+i*30,w=25+i*6;c.beginPath();c.moveTo(-w,yy+10);c.lineTo(0,yy-4);c.lineTo(w,yy+10);c.lineTo(w+7,yy+5);c.lineTo(w,yy+17);c.lineTo(-w,yy+17);c.lineTo(-w-7,yy+5);c.fill()}c.fillStyle='#533c54';c.fillRect(-6,-28,12,28);c.fillStyle='#ffcf70';c.fillRect(-2,-133,4,12);
 }else if(type==='taj'){
  c.fillStyle='#fff0dc';c.fillRect(-45,-60,90,60);c.beginPath();c.moveTo(-23,-60);c.quadraticCurveTo(-29,-83,0,-100);c.quadraticCurveTo(29,-83,23,-60);c.fill();for(let i of [-49,49]){c.fillRect(i-4,-103,8,103);c.beginPath();c.arc(i,-103,6,Math.PI,0);c.fill()}c.fillStyle='#7f718e';c.beginPath();c.arc(0,-25,10,Math.PI,0);c.lineTo(10,0);c.lineTo(-10,0);c.fill();
 }else if(type==='burj'){
  c.fillStyle='#b7d9e4';c.beginPath();c.moveTo(-25,0);c.lineTo(-17,-70);c.lineTo(-10,-70);c.lineTo(-8,-135);c.lineTo(-4,-135);c.lineTo(0,-195);c.lineTo(4,-135);c.lineTo(8,-135);c.lineTo(10,-70);c.lineTo(17,-70);c.lineTo(25,0);c.fill();c.strokeStyle='#7298b1';c.lineWidth=2;for(let y=-120;y<0;y+=14){c.beginPath();c.moveTo(-8,y);c.lineTo(8,y);c.stroke()}
 }else if(type==='opera'){
  c.fillStyle='#dfd4bd';c.fillRect(-60,-10,120,10);c.fillStyle='#fff3de';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*20-16,-10);c.quadraticCurveTo(i*20-8,-55,i*20+4,-74+Math.abs(i)*9);c.quadraticCurveTo(i*20+5,-29,i*20+18,-10);c.fill()}
 }else if(type==='christ'){
  c.fillStyle='#88a28c';c.beginPath();c.moveTo(-65,0);c.lineTo(0,-80);c.lineTo(65,0);c.fill();c.fillStyle='#f1e7d5';c.fillRect(-7,-125,14,56);c.beginPath();c.arc(0,-134,9,0,7);c.fill();c.fillRect(-45,-123,90,10);c.beginPath();c.moveTo(-10,-70);c.lineTo(-18,-34);c.lineTo(18,-34);c.lineTo(10,-70);c.fill();
 }else{
  c.fillStyle='#f4d9ae';c.fillRect(-57,-10,114,10);for(let i=-4;i<=4;i++)c.fillRect(i*12-3,-65,6,55);c.fillRect(-57,-72,114,8);c.beginPath();c.moveTo(-62,-72);c.lineTo(0,-98);c.lineTo(62,-72);c.fill();
 }c.restore();
}
function drawCity(c,state,time){
 const scene=sceneFor(state);c.save();
 // Promenades, street facades and water sit alongside the rink, not in play.
 c.fillStyle=scene.water?'#367593':scene.ground;c.fillRect(0,225,760,335);c.fillStyle=scene.ground;c.beginPath();c.moveTo(0,290);c.lineTo(220,305);c.lineTo(220,560);c.lineTo(0,560);c.fill();c.beginPath();c.moveTo(760,290);c.lineTo(540,305);c.lineTo(540,560);c.lineTo(760,560);c.fill();
 for(let side=0;side<2;side++)for(let i=0;i<4;i++){let x=side?650+i*31:10+i*31,h=45+(i*19+scene.name.length)%45;c.fillStyle=i%2?scene.buildings:'#8d7d91';c.fillRect(x,385-h,29,h);c.fillStyle='#4f5267';c.beginPath();c.moveTo(x-3,385-h);c.lineTo(x+14,370-h);c.lineTo(x+32,385-h);c.fill();c.fillStyle='#ffe2a5';for(let yy=393-h;yy<378;yy+=14)for(let xx=x+5;xx<x+25;xx+=10)c.fillRect(xx,yy,4,6)}
 c.fillStyle='#c0b7ad';c.fillRect(0,390,145,8);c.fillRect(615,390,145,8);for(let side of [0,1])for(let i=0;i<4;i++){let x=side?630+i*35:20+i*35;c.strokeStyle='#454964';c.lineWidth=3;c.beginPath();c.moveTo(x,485);c.lineTo(x,425);c.stroke();c.fillStyle='#ffdf92';c.beginPath();c.arc(x,423,5,0,7);c.fill()}
 let x=['liberty','opera','pyramids','christ'].includes(scene.landmark)?685:75;drawMonument(c,scene.landmark,x,520);
 c.restore();
}
