'use strict';
(() => {
  const camera=['Top','Top right','Right','Bottom right','Bottom','Bottom left','Left','Top left'];
  const robot=['Front','Front right','Right','Back right','Back','Back left','Left','Front left'];
  const trays={
    1:{index:4,heading:6,location:'below the cross',explain:'When the robot faces left, the bottom of the picture lies to its left.'},
    2:{index:7,heading:2,location:'above and to the left of the cross',explain:'The robot faces right. The top of the picture is on its left and the left edge is behind it.'},
    3:{index:2,heading:4,location:'to the right of the cross',explain:'The robot faces the bottom of the picture, so its left is the camera’s right.'},
    4:{index:1,heading:0,location:'above and to the right of the cross',explain:'The robot faces the top of the picture. Front right and top right describe the same direction here.'}
  };
  const id=s=>document.getElementById(s);
  const c=id('camera'),r=id('robot'),form=id('pair-form'),result=id('answer'),pic=id('practice-image');
  const choices=Array.from(document.querySelectorAll('[data-scene]'));
  let n=3;
  const clear=()=>{result.replaceChildren();};
  for(const [el,list] of [[c,camera],[r,robot]]){
    for(const word of list.concat('Unsure'))el.add(new Option(word,word));
    el.addEventListener('change',clear);
  }
  function show(i){
    n=i;clear();form.reset();
    for(const b of choices)b.setAttribute('aria-pressed',String(+b.dataset.scene===n));
    const a=trays[n];
    pic.src='assets/practice-scene-0'+n+'.svg';
    pic.alt='The ring sits '+a.location+'. The white arrow points '+['up','up and right','right','down and right','down','down and left','left','up and left'][a.heading]+'.';
  }
  function explain(scored){
    const t=trays[n],first=camera[t.index],second=robot[(t.index-t.heading+8)%8];
    const verdict=document.createElement('strong');
    const words=document.createElement('p');
    if(!scored)verdict.textContent='Solution for tray '+n;
    else if(c.value===first&&r.value===second)verdict.textContent='Both answers are correct.';
    else if(c.value===first)verdict.textContent='The camera answer is correct. Check the robot’s heading.';
    else if(r.value===second)verdict.textContent='The robot answer is correct. Check the camera view.';
    else verdict.textContent='Check both directions using the centre cross.';
    words.textContent='The camera answer is “'+first.toLowerCase()+'” and the robot answer is “'+second.toLowerCase()+'”. '+t.explain;
    result.replaceChildren(verdict,words);
  }
  form.addEventListener('submit',e=>{e.preventDefault();explain(true);});
  id('reveal').addEventListener('click',()=>explain(false));
  for(const button of choices)button.addEventListener('click',()=>show(+button.dataset.scene));
  show(3);
  document.querySelector('.viewpoint').classList.add('ready');
})();
