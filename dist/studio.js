const $ = (s,el=document)=>el.querySelector(s);
const all = (s,el=document)=>[...el.querySelectorAll(s)];
const ig = "https://www.instagram.com/inaflashphotostudio/";
const events = [
 ['Weddings & receptions','From getting ready to the last dance, we photograph the rituals, the portraits and the glances you share across a crowded room.','portrait','p/DcbFmflkn8w/','View wedding'],
 ['Baby showers','A portrait of the parents-to-be, a room full of family and the small gestures of care that make a baby shower personal.','shower','reel/DgmM7MHIlFr/','Watch celebration'],
 ['Cradle ceremonies','The first family portraits, the flowers around the cradle and the blessings of grandparents, all in one story.','cradle','p/DYj7HYCioKy/','View ceremony'],
 ['Birthdays','We follow the birthday child through the party, from their first look at the decorations to the laughter around the cake.','birthday','p/Df6-8tZCohf/','View birthday'],
 ['Photo booths & more','Thinking of a photo booth, a game zone or a photo magazine? Ask us which options are available for your celebration and venue.','first','', 'Studio highlights']
];
const data={
 wedding:[0,'A bride in pink exchanging a smile with her groom'],
 cradle:[2,'A mother in a blue sari holding her baby at the cradle ceremony'],
 evening:[0,'A couple against a curtain of golden light'],
 details:[0,'Mehndi and the embroidered cuff of a bridal robe'],
 garden:[0,'A couple walking through marigold garlands'],
 birthday:[3,'Parents laughing with their son at his circus-themed birthday'],
 shower:[1,'Parents-to-be with their hands resting on the baby bump'],
 first:[3,'A toddler smiling in front of colourful birthday decorations'],
 portrait:[0,'A bride following her groom through the garden'],
 bridal:[0,'Two close portraits of the bride while she gets ready'],
 flowers:[2,'The floral canopy above a cradle'],
 vows:[0,'An embrace under the palms'],
 setting:[0,'Two views of the red and gold wedding stage'],
 moments:[3,'Details of a first birthday and a family portrait'],
 family:[3,'A family together in front of a carousel'],
 glance:[0,'Black and white bridal portrait'],
 pink:[0,'Three candid moments from the wedding'],
 blue:[2,'A mother in royal blue at the ceremony']
};
const stage=$('.stage'), gallery=$('#gallery'), viewer=$('#viewer'), book=$('#booking'), menu=$('#site-menu'), toggle=$('.menu-toggle');
const featured=Object.keys(data).slice(0,7);
const src=id=>'photos/'+id+'.jpg';
const label=id=>events[data[id][0]][0];
const number=i=>String(i).padStart(2,'0');
let position=0, gridList=Object.keys(data), viewerList=[], current=0;
function picture(id){
 const img=new Image();img.src=src(id);img.alt=data[id][1];img.draggable=false;
 return img;
}
function button(parent, text, onClick){
 const b=document.createElement('button'); b.textContent=text;b.onclick=onClick;parent.append(b);return b;
}
function showAt(i){
 current=(i+viewerList.length)%viewerList.length;
 const id=viewerList[current];
 $('.big img').replaceWith(picture(id));
 $('.caption').textContent=label(id)+'   ·   '+number(current+1)+' / '+number(viewerList.length);
}
function view(id,list){
 viewerList=list;showAt(list.indexOf(id));viewer.showModal();
}
const prints=featured.map((id,index)=>{
 const b=button(stage,'',()=>{if(suppress)return;if(index===position)view(id,featured);else arrange(index)});
 b.className='print';b.append(picture(id));b.setAttribute('aria-label','View '+data[id][1]);return b;
});
function arrange(n){
 position=(n+7)%7;
 prints.forEach((el,i)=>{
  const d=(i-position+10)%7-3;
  const prev=Number(el.dataset.slot);
  if(Math.abs(prev-d)>3){
   el.style.transition='none';el.style.opacity='0';
   requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transition='';el.style.opacity=''}));
  }
  el.dataset.slot=d;
  el.style.setProperty('--i',d);
  el.style.setProperty('--y',d*d*.8);
  el.style.setProperty('--scale',1-Math.abs(d)*.045);
  el.style.zIndex=4-Math.abs(d);
  el.toggleAttribute('data-active',d===0);
  el.tabIndex=d===0?0:-1;
 });
 $('#frame').textContent=number(position+1);
 $('.meter').style.setProperty('--progress',(position+1)/7);
}
arrange(0);
function bindNav(holder,action){
 $('.prev',holder).onclick=()=>action(-1);
 $('.next',holder).onclick=()=>action(1);
}
bindNav($('.tools'),step=>arrange(position+step));
bindNav(viewer,step=>showAt(current+step));
let suppress=false;
function swipe(el,action){
 let start,point,delta;
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('.circle'))return;
  start=e.clientX;point=e.pointerId;delta=0;suppress=false;
  e.target.setPointerCapture(point);
 });
 el.addEventListener('pointermove',e=>{
  if(start===undefined||point!==e.pointerId)return;
  delta=e.clientX-start;if(Math.abs(delta)>8)suppress=true;
  if(suppress){el.classList.add('dragging');el.style.setProperty('--drag',delta*.52+'px')}
 });
 function release(e){
  if(start===undefined||point!==e.pointerId)return;
  el.classList.remove('dragging');el.style.removeProperty('--drag');start=undefined;
  if(e.type==='pointerup'&&Math.abs(delta)>32)action(delta<0?1:-1);
  setTimeout(()=>suppress=false,60);
 }
 el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);
}
swipe(stage,d=>arrange(position+d));swipe($('.big'),d=>showAt(current+d));
const collections=[
 ...events.slice(0,4).map(([name],index)=>({name,ids:Object.keys(data).filter(id=>data[id][0]===index)})),
 {name:'Candids',ids:['glance','pink','vows','birthday','bridal','garden']},
 {name:'Family portraits',ids:['family','cradle','shower','moments','birthday']}
];
function filter(cat){
 gridList=cat===-1?Object.keys(data):collections[cat].ids;
 all('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',i===cat+1));
 const tiles=$('.tiles');tiles.replaceChildren();
 gridList.forEach(id=>{
  const b=button(tiles,'',()=>view(id,gridList));
  const img=picture(id);img.loading='lazy';b.append(img);
 });
}
['All',...collections.map(entry=>entry.name)].forEach((name,i)=>button($('.filters'),name,()=>filter(i-1)));
function openCollection(cat){
 filter(cat);
 gallery.showModal();
 gallery.scrollTop=0;
}
all('[data-grid]').forEach(b=>b.onclick=()=>openCollection(-1));
all('.work-row[data-set]').forEach(b=>b.onclick=()=>openCollection(Number(b.dataset.set)));
all('dialog:not(#opening,#site-menu)').forEach(d=>{
 $('.dismiss',d).onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d&&(!d.matches('#booking')||!d.matches(':hover')))d.close()});
});
function openMenu(){
 menu.showModal();
 toggle.setAttribute('aria-expanded','true');
}
toggle.addEventListener('click',openMenu);
// Preview links bypass the intro and show the current menu.
if(location.hash==='#home' && new URLSearchParams(location.search).has('menuPreview'))openMenu();
const rail=$('nav',menu);
let switching=false;
menu.addEventListener('close',()=>{
 toggle.setAttribute('aria-expanded','false');
 menu.classList.remove('switching','revealing');
 switching=false;
});
menu.addEventListener('cancel',e=>{if(switching)e.preventDefault()});
$('.menu-close',menu).onclick=()=>{if(!switching)menu.close()};
menu.addEventListener('click',e=>{
 if(!switching && e.target===menu && e.clientX>=menu.getBoundingClientRect().right)menu.close();
});

// Animate one grid so the crops stay flush without distorting the photos.
async function sweep(from,to,duration){
 const motion=rail.animate([{width:from},{width:to}],
  {duration,delay:145,easing:'cubic-bezier(.76,0,.2,1)',fill:'both'});
 await motion.finished;
 rail.style.width=to;
 motion.cancel();
}
menu.addEventListener('click',async e=>{
 const item=e.target.closest('a,nav button');
 if(!item || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
 e.preventDefault();
 if(switching)return;
 switching=true;
 const section=item.hash && document.querySelector(item.hash);
 const animate=rail.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 const startWidth=rail.getBoundingClientRect().width;
 const mobile=startWidth>=window.innerWidth-1;
 const full=mobile?'115vw':'100vw';
 try{
  if(animate){
   menu.classList.add('switching');
   await sweep(startWidth+'px',full,mobile?340:620);
  }
  if(section){
   if(location.hash!==item.hash)history.pushState(null,'',item.hash);
   section.scrollIntoView({behavior:'instant',block:'start'});
  }
  if(animate){
   menu.classList.add('revealing');
   await sweep(full,'0px',580);
  }
 }finally{
  menu.close();
  rail.style.removeProperty('width');
 }
 if(section){
  section.setAttribute('tabindex','-1');
  section.focus({preventScroll:true});
 }else enquire();
});
document.addEventListener('keydown',e=>{
 if(menu.open)return;
 const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(!step)return;
 if(viewer.open)showAt(current+step);
 else if(!gallery.open&&!book.open&&stage.getBoundingClientRect().top<innerHeight&&stage.getBoundingClientRect().bottom>0){
  const focused=stage.contains(document.activeElement);arrange(position+step);
  if(focused)prints[position].focus({preventScroll:true});
 }
});
const form=$('form'),select=$('select'),date=$('input[type=date]');
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());date.min=today;
const occasions=['Wedding or reception','Baby shower','Cradle ceremony','Birthday','Photo booth or other extras','Other celebration'];
occasions.forEach(x=>select.add(new Option(x,x)));
function enquire(i){if(i!==undefined)select.selectedIndex=i;book.showModal()}
all('[data-book]').forEach(b=>b.onclick=()=>enquire());
form.onsubmit=e=>{
 e.preventDefault();
 const venue=form.elements.venue.value.trim();
 let msg='Hello In a Flash Photo Studio! I’d like to enquire about the following.\nEvent: '+select.value;
 if(date.value)msg+='\nDate: '+new Date(date.value+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
 if(venue)msg+='\nLocation: '+venue;
 msg+='\nCould you share your availability, packages and delivery timeline?';
 window.open('https://wa.me/919418784444?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');
};
events.forEach(([title,copy,id,path,link],i)=>{
 const details=document.createElement('details');details.name='services';details.open=i===0;
 details.innerHTML='<summary>'+title+'<svg aria-hidden="true"><use href="#plus"/></svg></summary><p>'+copy+'</p><div class="actions"></div>';
 const actions=$('.actions',details);
 button(actions,'Enquire',()=>enquire(i));
 const more=document.createElement('a');more.href=ig+path;more.target='_blank';more.rel='noopener';more.textContent=link;actions.append(more);
 details.ontoggle=()=>{if(details.open)$('.servicePhoto').replaceChildren(picture(id))};
 $('.list').append(details);
});
