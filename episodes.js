'use strict';
(() => {
  const rows = {
    10:{old:0, stayed:0, other:10, title:'Keep the reference', text:'The old and retained entries both cover frames 0–89 under 10. I’d keep the reference and check that the two labels agree before dropping a duplicate.',a:4,b:0},
    11:{old:180, stayed:90, other:12, title:'Check the source', text:'The extra row for 11 covers frames 180–269. A join on ID would point to frames 90–179. The old segment also appears under 12. I’d check the original annotation before assigning it to either ID.',a:5,b:1},
    13:{old:360, stayed:270, other:null, title:'Hold the label', text:'The old segment covers frames 360–449. The retained entry for 13 points to 270–359. No retained ID covers the old interval. I’d hold the label until its source can be identified.',a:6,b:3}
  };
  const id=s=>document.getElementById(s);
  const choices=Array.from(document.querySelectorAll('[data-row]'));
  function display(n){
    const row=rows[n];
    const put=(name,start)=>{
      const rail=id('track-'+name),block=rail.querySelector('span');
      block.hidden=start===null;
      block.textContent=start===null?'':start+'–'+(start+89);
      block.style.setProperty('--column',start===null?1:1+start/90);
    };
    for(const choice of choices)choice.setAttribute('aria-pressed',String(+choice.dataset.row===n));
    put('old',row.old);put('new',row.stayed);put('match',row.other===null?null:row.old);
    id('old-id').textContent=id('new-id').textContent='ID '+n;
    id('exact-id').textContent=row.other===null?'None':'ID '+row.other;
    id('row-result').textContent=row.title;
    id('row-note').textContent=row.text;
    id('row-key').textContent='Earlier row '+row.a+', retained row '+row.b+'. Data rows start at zero.';
    id('chart').setAttribute('aria-label',row.text);
  }
  for(const choice of choices)choice.addEventListener('click',()=>display(+choice.dataset.row));
  display(11);
  document.querySelector('.index-demo').classList.add('ready');
})();
