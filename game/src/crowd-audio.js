// Procedural stadium reaction: filtered crowd-like noise with rising or falling voices.
let crowdAudio=null,crowdSound=true;
function unlockCrowdAudio(){if(!crowdSound)return;try{crowdAudio??=new (window.AudioContext||window.webkitAudioContext)();if(crowdAudio.state==='suspended')crowdAudio.resume()}catch{crowdAudio=null}}
function reactCrowd(success){
 if(!crowdSound||!crowdAudio)return;const ctx=crowdAudio,now=ctx.currentTime,duration=1.8;
 const buffer=ctx.createBuffer(1,ctx.sampleRate*duration,ctx.sampleRate),data=buffer.getChannelData(0);let smooth=0;for(let i=0;i<data.length;i++){smooth=smooth*.8+(Math.random()*2-1)*.2;data[i]=smooth}
 const noise=ctx.createBufferSource();noise.buffer=buffer;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=success?750:360;filter.Q.value=.5;const gain=ctx.createGain();gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.22,now+.18);gain.gain.exponentialRampToValueAtTime(.001,now+duration);noise.connect(filter).connect(gain).connect(ctx.destination);noise.start(now);noise.stop(now+duration);
 for(let i=0;i<7;i++){let osc=ctx.createOscillator(),voice=ctx.createGain();osc.type='triangle';let base=(success?250:150)+i*19;osc.frequency.setValueAtTime(base,now);osc.frequency.linearRampToValueAtTime(base*(success?1.45:.72),now+1);voice.gain.setValueAtTime(.0001,now);voice.gain.exponentialRampToValueAtTime(.014,now+.2);voice.gain.exponentialRampToValueAtTime(.001,now+1.5);osc.connect(voice).connect(ctx.destination);osc.start(now);osc.stop(now+1.5)}
}
