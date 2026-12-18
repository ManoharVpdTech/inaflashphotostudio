(() => {
  const list=document.querySelector('.work-list');
  const rows=[...list.querySelectorAll('.work-row')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(hover: none)');
  const section=document.querySelector('#work');
  // Bring the nearest matching print forward without rearranging the list.
  const prints={
    weddings:'wedding', candid:'sunset', maternity:'baby', birthdays:'party',
    cradle:'baby', family:'party', reels:'sunset'
  };
  const motionOption=document.createElement('button');
  motionOption.className='work-motion-option';
  motionOption.type='button';
  section.append(motionOption);
  function setMotion(on){
    section.classList.toggle('work-motion',on);
    motionOption.textContent=on?'Stop motion':'Play effects';
  }
  setMotion(new URLSearchParams(location.search).get('motion')==='full');
  const reduced=()=>reduce.matches&&!section.classList.contains('work-motion');
  const frames={
    weddings:[['wedding',37],['garden',44],['evening',38],['portrait',31]],
    candid:[['birthday',32],['wedding',38],['first',41],['pink',48]],
    maternity:[['shower',22],['shower',54],['shower',10]],
    birthdays:[['first',42],['birthday',33],['moments',69]],
    cradle:[['cradle',37],['flowers',46],['blue',39]],
    family:[['family',38],['cradle',33],['birthday',28],['shower',21]],
    reels:[['pink',52],['birthday',32],['wedding',39],['flowers',50]]
  };
  const reactions=[
    ['#ff365b','M12 21C6 16 1 13 1 7.6 1 2 8 0 12 5.6 16 0 23 2 23 7.6 23 13 18 16 12 21Z'],
    ['#2485fb','M1 10H5V22H1ZM7 10 12 3Q14 -2 16 3L15 9H21Q24 9 23 13L21 20Q20 22 18 22H7Z'],
    ['#28b981','M1 11C1 -2 23 -2 23 11Q23 21 10 21L3 24 5 19Q1 16 1 11Z'],
    ['#a266f4','M1 20Q2 9 14 8V2L24 12 14 21V15Q7 14 1 20Z']
  ];
  // Decorations share a white cut edge. The photo/video mask stays below them.
  const sticker=(name,art,view='0 0 100 100')=>
    `<svg class="cutout ${name}" viewBox="${view}">${art}</svg>`;
  const glint='<path d="M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0" fill="#ffcf51" stroke="white" stroke-width="5"/>';
  const heart='<path d="M50 90C42 82 5 59 5 32 5 7 36 0 50 22 64 0 95 7 95 32 95 59 58 82 50 90Z" fill="#ed5472" stroke="white" stroke-width="6"/>';
  const stars=(count)=>Array.from({length:count},(_,i)=>sticker('spark spark-'+i,glint)).join('');
  const ring=(side,cx)=>`<g class="band band-${side}">
    <circle cx="${cx}" cy="53" r="28" stroke="white" stroke-width="14"/>
    <circle cx="${cx}" cy="53" r="28" stroke="url(#work-gold)" stroke-width="9"/>
    <circle cx="${cx}" cy="53" r="24.5" stroke="#8c530c" stroke-width="1"/>
    ${side==='right'?'<path d="M72 16 80 7H98L106 16 89 31Z" fill="#ddf8ff" stroke="white" stroke-width="6"/><path d="M72 16 80 7H98L106 16 89 31Z M72 16H106M81 16 89 7 97 16 89 31Z" fill="#c2edff" stroke="#47758d" stroke-width="1.5"/>':''}
  </g>`;
  function weddings(){
    const rings=sticker('rings',`<defs><linearGradient id="work-gold" x2="90%" y2="65%">
      <stop stop-color="#a26410"/><stop offset=".27" stop-color="#ffe9a4"/><stop offset=".55" stop-color="#d68d1c"/><stop offset=".8" stop-color="#ffdc6f"/><stop offset="1" stop-color="#b26a04"/>
      </linearGradient></defs>
      ${ring('left',45)}${ring('right',89)}
      <path class="join" d="M73 53A28 28 0 0 1 57 78" fill="none" stroke="#e9aa32" stroke-width="9"/> `, '0 0 134 92');
    return rings+stars(3)+Array.from({length:12},(_,i)=>
      `<i class="petal" style="--x:${(i*37+8)%96}%;--d:${i*.12}s;--drift:${i%2?1:-1}em;--pink:${['#e78c91','#c93360','#f5b1b8'][i%3]}"></i>`).join('');
  }
  function maternity(){
    const sole=`<path d="M28 25C2 29-1 47 9 60 16 70 8 87 24 89 38 91 43 80 36 68 27 54 51 51 48 37 46 29 39 24 28 25Z"/>
      <circle cx="40" cy="12" r="9"/><circle cx="22" cy="10" r="6"/><circle cx="10" cy="15" r="5"/><circle cx="4" cy="24" r="4"/><circle cx="2" cy="33" r="3"/>`;
    return Array.from({length:8},(_,i)=>sticker('step step-'+i,
      `<g transform="${i%2?'translate(50 0) scale(-1 1)':''}" fill="${i%2?'#f1a389':'#bc736b'}" stroke="white" stroke-width="2">${sole}</g>`,'-4 0 58 94')).join('')+
      sticker('pulse-heart',heart);
  }
  function birthdays(){
    const balloon=(n,color)=>sticker('balloon balloon-'+n,`
      <path d="M40 87C60 109 21 117 46 146" stroke="#763921" stroke-width="2" fill="none"/>
      <path d="M40 87C22 80 5 60 5 38A35 35 0 0 1 75 38C75 60 59 80 40 87L46 94H34Z" stroke="white" stroke-width="4" fill="${color}"/>
      <path d="M19 37Q19 24 31 18" stroke="white" stroke-width="6" opacity=".75"/>
    `,'0 0 80 150');
    const confetti=Array.from({length:28},(_,i)=>{
      const angle=(i%14)*2.4;
      return `<i class="party-bit" style="--x:${i%2?80:20}%;--dx:${(Math.cos(angle)*(1.3+.6*(i%3))).toFixed(2)}em;--dy:${(.44*Math.sin(angle)-.28).toFixed(2)}em;--t:${i%7*.045}s;--tone:${['#f34761','#ffa81e','#41a57c','#b176e6','#49abed'][i%5]}"></i>`;
    }).join('');
    return balloon(0,'#ff516f')+balloon(1,'#ffb021')+balloon(2,'#549ce6')+confetti;
  }
  function cradle(){
    return sticker('bassinet',`
      <g stroke="white" stroke-width="4">
        <path d="M25 64 18 82M74 64 81 82" stroke="#9a5637" stroke-width="7"/>
        <path d="M8 74Q50 97 92 74L94 82Q50 108 6 82Z" fill="#9f6246"/>
        <path d="M9 42Q9 6 48 6L31 42Z" fill="#f8bf68"/>
        <path d="M10 42Q23 10 48 6L31 42Z" fill="#da9050"/>
        <path d="M8 39H92Q91 72 65 72H35Q9 72 8 39Z" fill="#ce8657"/>
        <path d="M10 45H90" stroke="#ffd89c" stroke-width="6"/>
        <path d="M50 66 40 57C36 50 45 47 50 53 55 47 64 50 60 57Z" stroke="none" fill="white"/>
      </g>`)+sticker('sleep-moon',`
        <path d="M77 72A41 41 0 0 1 35 7 44 44 0 1 0 90 70Z" stroke="white" stroke-width="5" fill="#ffc34b"/>
        <path d="M17 47Q22 53 27 47M31 59Q36 64 41 59" stroke="#98521a" stroke-width="3"/>`)+stars(3);
  }
  function portraits(){
    return ['birthday','cradle'].map((id,i)=>
      `<span class="instant print-${i}"><img alt="" loading="lazy" src="${src(id)}"></span>`).join('')+sticker('love',heart);
  }
  const makeEffect={
    weddings, maternity, birthdays, cradle, family:portraits,
    candid:()=>'<span class="work-finder"><i></i><i></i><i></i><i></i></span><span class="focus-lock"></span>',
    reels:()=>'<span class="rec-light">REC</span><span class="rec-clock">00:00:00</span>'
  };
  const items=rows.map(row=>{
    const type=row.querySelector('.work-type');
    const media=document.createElement('span');
    media.className='work-media';media.setAttribute('aria-hidden','true');
    type.querySelector('.work-mask').prepend(media);
    const effect=document.createElement('span');
    effect.className='work-effect';
    effect.setAttribute('aria-hidden','true');
    effect.innerHTML=makeEffect[row.dataset.work]();
    type.append(effect);
    let video=null,clock=null;
    if(row.dataset.work==='reels'){
      video=document.createElement('video');
      video.muted=true;video.loop=true;video.playsInline=true;
      video.preload='none';video.src='reels.mp4';
      media.append(video);
      clock=effect.querySelector('.rec-clock');
      [0,1,2,0,3,1].forEach((icon,i)=>{
        const [tint,path]=reactions[icon];
        const sticker=document.createElement('span');
        sticker.className='reaction';
        sticker.setAttribute('aria-hidden','true');
        sticker.style.cssText='--tint:'+tint+';--x:'+(9+16*i)+'%;--y:'+([88,17,87,13,91,85][i])+'%;--angle:'+(i%2?13:-12)+'deg;--wait:'+(i*53)+'ms';
        sticker.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
        effect.append(sticker);
      });
    }
    const print=section.querySelector('.album-'+prints[row.dataset.work]);
    return {row,type,media,video,clock,photos:[],print};
  });
  function fitLabels(){
    const available=list.clientWidth*(innerWidth<=760 ? .805 : .855);
    items.forEach(({type})=>type.style.removeProperty('font-size'));
    const sizes=items.map(({type})=>Math.min(1,available/type.getBoundingClientRect().width));
    items.forEach(({type},i)=>type.style.fontSize=sizes[i]+'em');
  }
  fitLabels();
  document.fonts.ready.then(fitLabels);
  let previousWidth=list.clientWidth;
  new ResizeObserver(()=>{
    if(previousWidth!==list.clientWidth){previousWidth=list.clientWidth;fitLabels()}
  }).observe(list);
  function load(item){
    if(item.photos.length)return;
    item.photos=frames[item.row.dataset.work].map(([id,y],index)=>{
      const img=new Image();
      img.alt='';img.decoding='async';img.style.objectPosition='50% '+y+'%';
      img.src=src(id); if(!index)img.className='current';
      item.media.append(img);
      return img;
    });
  }
  let active=null,timer;
  const intervals={weddings:2400,candid:1420,maternity:2300,birthdays:1700,cradle:2400,family:2100};
  function record(item){
    const {video,clock}=item;
    const start=performance.now();
    function tick(){
      const ticks=Math.floor((performance.now()-start)/40);
      clock.textContent=[Math.floor(ticks/1500)%60,Math.floor(ticks/25)%60,ticks%25]
        .map(n=>String(n).padStart(2,'0')).join(':');
    }
    tick();
    timer=setInterval(tick,40);
    video.currentTime=0;
    video.play().then(()=>{
      if(active===item&&!reduced())item.row.classList.add('film-playing');
    }).catch(()=>{
      if(active===item&&!reduced()&&video.paused){
        // Some browsers block muted autoplay. Use the event stills in that case.
        clearInterval(timer);
        let n=0;
        timer=setInterval(()=>{
          tick();
          const frame=Math.floor(++n/30)%item.photos.length;
          if(n%30===0)item.photos.forEach((img,i)=>img.classList.toggle('current',i===frame));
        },40);
      }
    });
  }
  function preview(item){
    if(document.hidden||document.querySelector('dialog[open]'))item=null;
    if(item===active)return;
    clearInterval(timer);
    if(active){
      active.video?.pause();
      active.print.classList.remove('lifted');
      active.row.classList.remove('is-previewing');
      active.row.classList.remove('film-playing');
    }
    active?.media.classList.remove('exposing');
    active=item;
    if(!item)return;
    load(item);
    item.print.classList.add('lifted');
    let index=0;
    item.photos.forEach((img,i)=>img.classList.toggle('current',!i));
    item.row.classList.add('is-previewing');
    if(reduced())return;
    if(item.video){record(item);return}
    const key=item.row.dataset.work;
    timer=setInterval(()=>{
      const next=(index+1)%item.photos.length;
      if(!item.photos[next].naturalWidth)return;
      item.photos[index].classList.remove('current');
      item.photos[next].classList.add('current');
      index=next;
      if(key==='candid')item.media.classList.add('exposing');
    },intervals[key]);
  }
  items.forEach(item=>{
    const {row,media}=item;
    media.addEventListener('animationend',e=>{if(e.animationName==='expose')media.classList.remove('exposing')});
    row.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')preview(item)});
    row.addEventListener('pointerleave',()=>{if(item===active&&!row.matches(':focus-visible'))preview(null)});
    row.addEventListener('focus',()=>{if(row.matches(':focus-visible'))preview(item)});
    row.addEventListener('blur',()=>{if(item===active)preview(null)});
  });
  let visible=false,raf=0;
  new MutationObserver(requestUpdate).observe(document.querySelector('#site-menu'),{attributeFilter:['open']});
  function update(){
    raf=0;
    if(!visible||document.hidden){preview(null);return}
    const focus=items.find(({row})=>row.matches(':focus-visible'));
    if(focus){preview(focus);return}
    if(touch.matches){
      const center=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.work-row');
      preview(reduced()?null:items.find(({row})=>row===center));
    }else preview(items.find(({row})=>row.matches(':hover')));
  }
  function requestUpdate(){if(!raf)raf=requestAnimationFrame(update)}
  new IntersectionObserver(([entry],observer)=>{
    if(entry.isIntersecting){items.forEach(load);observer.disconnect()}
  },{rootMargin:'300px'}).observe(list);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;requestUpdate()}).observe(list);
  addEventListener('scroll',()=>{if(visible&&touch.matches)requestUpdate()},{passive:true});
  addEventListener('resize',requestUpdate);
  document.addEventListener('visibilitychange',()=>document.hidden?preview(null):requestUpdate());
  document.querySelectorAll('dialog').forEach(d=>{
    d.addEventListener('beforetoggle',()=>preview(null));
    d.addEventListener('close',requestUpdate);
  });
  motionOption.addEventListener('click',()=>{
    setMotion(reduced());
    preview(null);requestUpdate();
  });
  reduce.addEventListener('change',()=>{setMotion(false);preview(null);requestUpdate()});
  touch.addEventListener('change',requestUpdate);
})();
