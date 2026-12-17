(() => {
 'use strict';
 const el = name => document.querySelector(name);
 const journey=el('.journey'), screen=el('.cinema'), heading=el('.promise'), rig=el('.rig'), slr=el('.slr');
 const camera=el('.bodyplate'), barrel=el('.barrel'), rim=el('.rim');
 const photo=el('.memory'), glass=el('.glass'), flash=el('.glint'), bg=el('.night');
 const fullFrame=photo.cloneNode();
 fullFrame.className='full-frame';
 flash.before(fullFrame);
 const iris=el('#iris').getContext('2d'), dust=el('#dust').getContext('2d');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const play=el('.play-camera'),label=el('.play-label');
 if(new URLSearchParams(location.search).get('motion')==='full')journey.classList.add('zoom-enabled');
 const reduced=()=>motion.matches&&!journey.classList.contains('zoom-enabled');
 const dial=el('.dial'), panel=el('#quickmenu');
 function setMenu(show){
   panel.hidden=!show;
   dial.setAttribute('aria-expanded',String(show));
   dial.setAttribute('aria-label',show?'Close menu':'Open menu');
 }
 dial.addEventListener('click',()=>setMenu(panel.hidden));
 document.addEventListener('click',e=>{if(!dial.contains(e.target))setMenu(false)});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!panel.hidden){setMenu(false);dial.focus()}
 });
 document.addEventListener('focusin',e=>{if(!e.target.closest('.navigation'))setMenu(false)});
 // Local camera coordinates are in millimetre-like drawing units, centred on the optical axis.
 rim.style.backgroundImage='url("'+camera.src+'")';
 // Cache the shading and the ridged finish once, then project this half-cylinder
 // behind the moving front element. Its far edge disappears as the lens turns.
 const wall=document.createElement('canvas');
 wall.width=580;wall.height=822;
 const ctx=wall.getContext('2d');
 const lens=document.createElement('div');
 lens.className='lens-group';
 slr.append(lens);
 lens.append(barrel,el('.optic'));
 barrel.append(wall);
 for(let i=164;i>=0;i--){
   const t=i/164, r=407-24*t;
   const ring=i<6||i>155||Math.abs(i-87)<6||Math.abs(i-112)<3;
   const shade=ring?(i%4===0?1.35:.71):(.28+.55*Math.pow(Math.cos(i*.77),4));
   const gradient=ctx.createLinearGradient(0,0,0,822);
   for(const [pos,v] of [[0,137],[.12,74],[.31,34],[.44,53],[.68,27],[.88,45],[1,14]]){
     const c=v*shade;gradient.addColorStop(pos,'rgb('+c+','+c*.86+','+c*.68+')');
   }
   ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(i,411-18*t,r,0,Math.PI*2);ctx.fill();
 }

 const clamp=v=>Math.min(1,Math.max(0,v));
 const lerp=(a,b,t)=>a+(b-a)*t;
 function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 // The blades rotate and contract as one sheet. Draw their extended outer
 // edges once, so even at the widest opening only a transform changes.
 function prepareIris(){
   iris.save();iris.translate(384,384);
   const step=2*Math.PI/9,r=190,a=r*Math.tan(step/2);
   for(let j=0;j<9;j++){
     iris.rotate(step);
     iris.beginPath();iris.moveTo(-a,-r);iris.lineTo(a,-r);
     const dx=330,dy=-294;
     iris.lineTo(a+dx,-r+dy);
     iris.lineTo(-a+dx*Math.cos(step)+dy*Math.sin(step),-r+dy*Math.cos(step)-dx*Math.sin(step));
     iris.closePath();
     const grad=iris.createLinearGradient(-a,-r,a+110,-r-270);
     grad.addColorStop(0,'#151817');grad.addColorStop(.45,'#24251f');grad.addColorStop(1,'#040609');
     iris.fillStyle=grad;iris.fill();iris.lineWidth=1;iris.strokeStyle='#9e8654';iris.stroke();
   }
   iris.restore();
 }
 prepareIris();
 function aperture(t){
   const visible=t>0&&t<1;
   iris.canvas.style.visibility=visible?'visible':'hidden';
   if(visible)iris.canvas.style.transform='rotate('+t*.78+'rad) scale('+((404-185*Math.sin(Math.PI*t))/190)+')';
 }

 let W,H,travel,scale0,scale1,scale2,originX,originY,frontY,lastP=-1;
 const dots=Array.from({length:95},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 function measure(){
   W=screen.clientWidth;H=screen.clientHeight;
   travel=Math.max(1,journey.offsetHeight-H);
   const tall=W/H<=.8, square=W/H<=1.2;
   scale0=tall?Math.min(W*.000915,H*.00055):square?Math.min(W*.00062,H*.00051):Math.min(W*.00029,H*.000504);
   scale1=Math.min(W*.00104,H*.00097);
   scale2=Math.hypot(W,H)/505;
   originX=W*(tall?.675:square?.764:.793);
   originY=H*(tall?.795:square?.833:.848);
   frontY=H*(tall?.551:.677);
   rig.style.left='0';rig.style.top='0';
   const quality=Math.min(1,960/W,780/H);
   dust.canvas.width=Math.round(W*quality);dust.canvas.height=Math.round(H*quality);
   dust.setTransform(quality,0,0,quality,0,0);
   lastP=-1;
 }
 function dustFrame(time,p){
   dust.clearRect(0,0,W+2,H+2);

   for(const [x,y,f,phase] of dots){
     const a=time*(.25+.45*f)+phase*6;
     const dx=W*x+Math.sin(a)*9;
     const dy=H*(.925-.54*x*x+(y-.5)*.18)-Math.sin(a*.73)*11-p*H*.21;
     dust.globalAlpha=(.45+.4*Math.sin(a*1.4))*(1-smooth(.15,.69,p))*x;
     dust.fillStyle='#ffda85';dust.beginPath();dust.arc(dx,dy,.38+1.08*f,0,Math.PI*2);dust.fill();
   }
 }
 function render(p){
   if(lastP===p)return;
   lastP=p;
   if(reduced()){
     const mix=smooth(.06,.96,p);
     fullFrame.style.opacity=mix;
     fullFrame.style.transform='none';
     rig.style.visibility='visible';
     heading.style.opacity=1-mix;
     flash.style.opacity=0;
     p=0;
   }
   // Overlap translation and zoom to keep forward motion through the turn.
   const approach=1-Math.pow(1-clamp(p/.56),1.65),tilt=smooth(-.028,.51,p);
   const centre=smooth(.34,.775,p), enter=smooth(.397,.977,p);
   const fade=smooth(0,.298,p);
   const x=lerp(originX,W/2,approach);
   const y=lerp(lerp(originY,frontY,approach),H/2,centre);
   const base=lerp(scale0,scale1,approach);
   const scale=base*Math.pow(scale2/scale1,enter);
   const angle=(1-tilt)/(1-smooth(-.028,.51,0));
   rig.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+') rotate('+(-16*angle)+'deg)';
   const plane='perspective(3300px) rotateX('+(-4*angle)+'deg) rotateY('+(-32*angle)+'deg)';
   camera.style.transform=angle>0?plane+' translateZ(-260px)':'scale('+(3300/3560)+')';
   lens.style.transform=angle>0?plane:'none';
   barrel.style.transform='translate3d('+(-164*(1-angle))+'px,'+(18*(1-angle))+'px,0)';
   barrel.style.visibility=angle<.025?'hidden':'visible';
   if(!reduced()) heading.style.opacity=1-fade;
   heading.style.transform='translate(-50%,'+(-50-55*fade)+'%) scale('+(1-.07*fade)+')';
   bg.style.transform='scale('+(1+.09*approach)+')';
   const clarity=smooth(.05,.57,p), exit=smooth(.57,.86,p);
   photo.style.opacity=lerp(.67,1,clarity);
   glass.style.opacity=1-exit;
   const irisTime=clamp((p-.555)/.211);
   aperture(irisTime);
   // The photograph is on a separate focal plane. Compensate for zoom as its edges
   // leave the aperture, preserving the final full-bleed picture's native proportions.
   const push=1+.045*smooth(.71,1,p);
   const viewWidth=Math.max(W,H*1672/941)*push+2;
   const offset=(H/2-y)*smooth(.52,.69,p)/scale;
   // Cover either the whole aperture or the visible viewport, whichever is smaller.
   const circleWidth=Math.max(1030,(552+2*Math.abs(offset))*1672/941);
   const viewportWidth=Math.max(viewWidth,(H+2*Math.abs(y+offset*scale-H/2))*1672/941+2);
   const width=Math.min(circleWidth,viewportWidth/scale);
   photo.style.transform='translate3d(-50%,calc(-50% + '+offset+'px),0) scale('+(width/1030)+')';
   if(reduced())return;
   fullFrame.style.opacity=smooth(.91,.96,p);
   fullFrame.style.transform='scale('+push+')';
   rig.style.visibility=p>=.96?'hidden':'visible';
   flash.style.opacity=(p>.67&&p<.87) ? .195*Math.exp(-Math.pow((p-.765)/.037,2)) : 0;
   dust.canvas.style.opacity=1-smooth(.18,.63,p);
   if(!panel.hidden)setMenu(false);
 }
 // Keep the browser in charge of scrolling. Only the camera follows with a
 // short, frame-rate-independent lag that shrinks for fast swipes and jumps.
 let frame=0,onscreen=true,lastTime=0,prevDust=-Infinity,position=null,target=0;
 let playback=null,offset=0;
 function sample(){
   // Both document scrolling and ancestor scrolling move the track relative to its sticky scene.
   offset=screen.getBoundingClientRect().top-journey.getBoundingClientRect().top;
   target=clamp(offset/travel);
 }
 function stop(){
   playback=null;
   label.textContent='Play camera zoom';
   play.firstElementChild.textContent='▶';
 }
 function playZoom(){
   if(playback){stop();return}
   journey.classList.add('zoom-enabled');
   measure();sample();
   playback={start:performance.now(),from:target,to:target>.5?0:1};
   label.textContent='Pause zoom';
   play.firstElementChild.textContent='Ⅱ';
   schedule();
 }
 function paint(ms){
   frame=0;
   if(document.hidden||!onscreen)return;
   sample();
   if(playback){
     const t=clamp((ms-playback.start)/3200);
     const progress=lerp(playback.from,playback.to,smooth(0,1,t));
     const y=window.scrollY+progress*travel-offset;
     window.scrollTo({top:y,behavior:'instant'});
     target=position=progress;
     if(t===1)stop();
   }
   const dt=lastTime?Math.min(64,Math.max(1,ms-lastTime)):16;
   lastTime=ms;
   if(position===null||reduced())position=target;
   const difference=target-position, distance=Math.abs(difference);
   const tau=92-56*smooth(.035,.32,distance);
   position+=difference*(-Math.expm1(-dt/tau));
   if(Math.abs(target-position)*travel<.35)position=target;
   render(position);
   if(!playback){
     const next=position>.5&&!reduced()?'Reverse zoom':'Play camera zoom';
     if(label.textContent!==next)label.textContent=next;
   }
   const moving=position!==target;
   const sparkle=!reduced()&&position<.63;
   if(sparkle&&ms-prevDust>=(moving?80:41)){
     dustFrame(ms/1000,position);prevDust=ms;
   }
   if(moving||sparkle||playback)schedule();
   else lastTime=0;
 }
 function schedule(){if(!frame&&onscreen&&!document.hidden)frame=requestAnimationFrame(paint)}
 function refresh(){measure();sample();schedule()}
 play.hidden=false;
 play.addEventListener('click',playZoom);
 for(const event of ['wheel','touchmove','keydown']){
   window.addEventListener(event,e=>{
     if(e.target===play && (e.key==='Enter'||e.key===' '))return;
     if(playback)stop();
   },{passive:true});
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
   onscreen=e.isIntersecting;
   if(onscreen){sample();position=target;schedule()}
   else if(playback)stop();
 }).observe(journey);
 if('ResizeObserver' in window)new ResizeObserver(refresh).observe(screen);
 addEventListener('resize',refresh);
 function preferenceChanged(){stop();journey.classList.remove('zoom-enabled');refresh()}
 if(motion.addEventListener)motion.addEventListener('change',preferenceChanged);
 else motion.addListener(preferenceChanged);
 document.addEventListener('scroll',()=>{
   if(!panel.hidden)setMenu(false);
   schedule();
 },{passive:true,capture:true});
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',refresh);
 measure();sample();paint(0);
})();
