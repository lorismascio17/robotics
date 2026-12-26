'use strict';
(() => {
  const cases = {
    42: {
      last:600, start:161, title:'Reversed order',
      text:'The wrist view shows the blue rim around the pink bowl. By frame 241 the fingers are clear. I’d keep the placement label and mark the task as failed.',
      cues:[[0,'Starting positions','Pink is on the left. Blue is on the right.'],[161,'Wrong bowl lifted','The gripper is moving the pink bowl.'],[210,'Blue rim visible','Check the outer rim in the wrist view.'],[241,'Gripper clear','Pink remains inside blue as the fingers move away.']]
    },
    40: {
      last:602, start:387, title:'Release unconfirmed',
      text:'The bowls overlap in the fixed view. A finger remains at the pink rim in the last wrist frame. I’d keep the carry and leave the placement open.',
      cues:[[0,'Starting positions','This time pink is on the right.'],[321,'Bowl in transit','The pink bowl moves towards the blue one.'],[387,'Overlapping bowls','The fixed view hides the gap between the bowls.'],[602,'Last frame','There is no clear withdrawal before the recording ends.']]
    },
    21: {
      last:604, start:307, title:'Late completion',
      text:'At ten seconds the blue bowl is still moving. The fingers then move clear and the blue bowl stays inside the pink one. I’d accept both the placement and the task.',
      cues:[[0,'Starting positions','The blue bowl is on the left.'],[300,'Ten-second cut','The bowl is still in transit. The outcome is pending here.'],[422,'Gripper clear','The blue bowl is now inside the pink bowl.'],[604,'Last frame','The final view confirms the requested order.']]
    }
  };
  const id = s => document.getElementById(s);
  const film=id('film'), seek=id('seek'), play=id('play'), prev=id('previous'), next=id('next');
  const buttons=Array.from(document.querySelectorAll('[data-episode]'));
  const views=Array.from(document.querySelectorAll('[data-view]'));
  let number=42, record=cases[number], cursor=-1, pending=null, cycle=0, view='both';
  const updateView = () => {
    id('screen').dataset.camera=view;
    for(const v of views){
      v.disabled=false;
      v.setAttribute('aria-pressed',String(v.dataset.view===view));
      v.title=v.dataset.view===view?'Show both views':'Enlarge the '+v.dataset.view+' view';
    }
    film.setAttribute('aria-label','SO-101 episode '+number+', '+(view==='both'?'fixed and wrist cameras':view+' camera enlarged')+', silent recording');
    id('view-tip').textContent=(view==='both'?'Select a camera above to enlarge it.':'Select the same camera again to see both views.')+' Silent video at 30 frames per second. Frames start at zero.';
  };
  for(const v of views)v.addEventListener('click',()=>{
    view=view===v.dataset.view?'both':v.dataset.view;updateView();
  });
  const seconds = i => (i/30).toFixed(2);
  const write = i => {
    i=Math.max(0,Math.min(record.last,i));
    if(i===cursor)return;
    const was=cursor;
    cursor=i;
    seek.value=i;
    seek.setAttribute('aria-valuetext','Frame '+i+', '+seconds(i)+' seconds');
    id('position').textContent='Frame '+i;
    id('time').textContent=seconds(i)+' s';
    prev.disabled=i===0; next.disabled=i===record.last;
    if(was===record.last || i===record.last)play.textContent=film.paused?(i===record.last?'Replay':'Play'):'Pause';
    let line='';
    for(const cue of record.cues){
      if(cue[0]===i)line=cue[2];
    }
    for(const b of id('jumps').children)b.setAttribute('aria-pressed',String(+b.dataset.frame===i));
    if(id('observation').textContent!==line)id('observation').textContent=line;
  };
  const applySeek = () => {
    if(pending===null||film.readyState<1)return;
    const target=pending;
    pending=null;
    film.currentTime=(target+.2)/30;
  };
  const go = i => {
    film.pause();
    pending=Math.max(0,Math.min(record.last,i));
    write(pending);applySeek();
  };
  const choose = (n, initial=false) => {
    if(!initial&&number===n)return;
    cycle++;film.pause();
    number=n;record=cases[n];cursor=-1;pending=null;
    id('media-failure').hidden=true;
    id('transport').hidden=false;
    id('jumps').hidden=false;
    for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.episode===n));
    updateView();
    film.poster='assets/frame-'+n+'.webp';
    const src='assets/episode-'+n+'.mp4';
    id('raw-film').href=src;
    if(!initial){film.src=src;film.load();}
    id('finding').textContent=record.title;
    id('evidence').textContent=record.text;
    seek.max=record.last;
    play.textContent='Play';
    id('jumps').replaceChildren();
    for(const [f,label] of record.cues){
      const b=document.createElement('button'),stamp=document.createElement('span');
      b.type='button'; b.dataset.frame=f;
      stamp.textContent=seconds(f)+' s';
      b.append(stamp,document.createTextNode(label));
      b.addEventListener('click',()=>go(f));
      id('jumps').append(b);
    }
    pending=record.start;write(record.start);applySeek();
  };
  const readClock = () => {
    if(!film.seeking && pending===null && !film.paused)write(Math.floor(film.currentTime*30+.0001));
  };
  film.addEventListener('loadedmetadata',applySeek);
  film.addEventListener('timeupdate',readClock);
  film.addEventListener('play',()=>{
    play.textContent='Pause';
    const playbackCycle=++cycle;
    function tick(){
      if(playbackCycle!==cycle||film.paused)return;
      readClock();requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  film.addEventListener('pause',()=>{
    cycle++;
    play.textContent=cursor===record.last?'Replay':'Play';
  });
  film.addEventListener('ended',()=>{write(record.last);play.textContent='Replay';});
  const fail=()=>{
    id('media-failure').hidden=false;
    id('transport').hidden=true;
    id('jumps').hidden=true;
    film.controls=true;
  };
  film.addEventListener('error',fail);
  play.addEventListener('click',async()=>{
    if(!film.paused){film.pause();return;}
    if(cursor>=record.last)go(0);
    const current=number;
    try{await film.play();}catch(e){if(current===number&&e.name!=='AbortError')fail();}
  });
  film.addEventListener('click',()=>{if(!film.controls)play.click();});
  prev.addEventListener('click',()=>go(cursor-1));
  next.addEventListener('click',()=>go(cursor+1));
  seek.addEventListener('input',()=>go(+seek.value));
  for(const b of buttons)b.addEventListener('click',()=>choose(+b.dataset.episode));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();});
  film.controls=false;
  film.preload='metadata';
  const wanted=Number(location.hash.replace('#episode-',''));
  choose(cases[wanted]?wanted:42,!cases[wanted]||wanted===42);
  document.querySelector('.film').classList.add('ready');
  if(film.error)fail();
})();
