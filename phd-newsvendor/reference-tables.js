/* Full normal reference tables, available without leaving the current slide. */
'use strict';
const TABLE_BUTTONS={
 'critical-ratio-meaning':[['cdf',0]], 'normal-distribution':[['cdf',0]],
 'normal-quantile':[['cdf',1]], 'normal-table':[['cdf',.56]],
 'expected-performance':[['loss',0]], 'normal-loss':[['loss',0]],
 'service-probability':[['cdf',0]], 'recipe':[['cdf',0],['loss',0]],
 'matt-normal':[['cdf',0]], 'matt-quantile':[['cdf',.57]], 'matt-performance':[['loss',.57]],
 'banking-order':[['cdf',-.32]], 'banking-performance':[['loss',-.32]],
 'banking-pooling':[['cdf',-.32],['loss',-.32]], 'banking-service':[['cdf',1.65]],
 'eloise-solutions':[['cdf',.62],['loss',.62]],
 'electricity-solutions':[['cdf',.39],['loss',.39]],
 'energy-solutions':[['cdf',-.43],['loss',-.43]]
};
let referenceState={kind:'cdf',negative:false,z:0,opener:null};
function referenceButton(kind,z=0){
 const button=document.createElement('button');button.type='button';button.className='hint-btn table-button';
 button.textContent=kind==='cdf'?'Table 1 · Normal probabilities':'Table 2 · Expected shortage';
 button.setAttribute('aria-haspopup','dialog');button.dataset.normalTable=kind;
 button.addEventListener('click',()=>openNormalTable(kind,z,button));return button;
}
function addReferenceButtons(id){
 const specs=TABLE_BUTTONS[id];if(!specs)return;
 let bar=document.querySelector('#slide-container .hint-bar');
 if(!bar){bar=document.createElement('div');bar.className='hint-bar';document.querySelector('#slide-container').append(bar);}
 specs.forEach(([kind,z])=>bar.append(referenceButton(kind,z)));
}
function ensureNormalDialog(){
 let dialog=document.getElementById('normal-table-dialog');if(dialog)return dialog;
 dialog=document.createElement('dialog');dialog.id='normal-table-dialog';dialog.setAttribute('aria-labelledby','normal-table-title');
 dialog.innerHTML=`<header class="normal-table-header"><h2 id="normal-table-title"></h2><button type="button" id="normal-table-close" autofocus>Close table</button></header>
 <div class="normal-table-controls"><div class="table-kind" aria-label="Select reference table"><button type="button" data-kind="cdf">Table 1: probabilities</button><button type="button" data-kind="loss">Table 2: expected shortage</button></div>
 <p id="normal-table-definition"></p><form id="normal-table-find"><label for="table-z">Find z</label> <input id="table-z" name="z" type="number" required min="-2.99" max="2.99" step=".01" value="0"> <button type="submit">Find in table</button><output id="normal-table-value" aria-live="polite"></output></form>
 <div class="table-sign" aria-label="Select z range"><button type="button" data-negative="true">Negative z</button><button type="button" data-negative="false">Zero and positive z</button></div>
 <p id="normal-table-reading"></p></div>
 <div class="normal-grid-scroll" tabindex="0" aria-label="Normal table, scroll for all rows"><table id="normal-grid"></table></div>
 <footer class="normal-table-footer"><span>Full range: −2.99 to 2.99 · 5 decimal places</span><a id="normal-original" target="_blank" rel="noopener">Original table (PDF)</a></footer>`;
 document.body.append(dialog);
 dialog.querySelector('#normal-table-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>referenceState.opener?.focus());
 dialog.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{referenceState.kind=b.dataset.kind;renderNormalTable();}));
 dialog.querySelectorAll('[data-negative]').forEach(b=>b.addEventListener('click',()=>{referenceState.negative=b.dataset.negative==='true';renderNormalTable();}));
 dialog.querySelector('form').addEventListener('submit',e=>{
  e.preventDefault();const input=dialog.querySelector('#table-z');if(!input.reportValidity())return;
  referenceState.z=Math.round(Number(input.value)*100)/100;referenceState.negative=referenceState.z<0;renderNormalTable();
 });
 return dialog;
}
function openNormalTable(kind='cdf',z=0,opener=document.activeElement){
 referenceState={kind,z,negative:z<0,opener};const dialog=ensureNormalDialog();
 renderNormalTable();dialog.showModal();requestAnimationFrame(scrollToTableValue);
}
function scrollToTableValue(){document.querySelector('#normal-grid .selected-value')?.scrollIntoView({block:'center',inline:'nearest'});}
function renderNormalTable(){
 const {kind,negative,z}=referenceState,dialog=document.getElementById('normal-table-dialog'),isCDF=kind==='cdf';
 const sign=negative?'−':'+',n=Math.round(Math.abs(z)*100),row=Math.floor(n/10),column=n%10;
 dialog.querySelector('#normal-table-title').textContent=isCDF?'Table 1 · Normal probabilities':'Table 2 · Normal loss function';
 dialog.querySelector('#normal-table-definition').textContent=isCDF?'Φ(z) = P(Z ≤ z), for a standard normal variable Z':'L(z) = E[max(0, Z − z)]   →   Expected shortage = σL(z)';
 dialog.querySelector('#normal-original').href=`assets/normal-table-${isCDF?1:2}.pdf`;
 dialog.querySelector('#table-z').value=z.toFixed(2);
 dialog.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
 dialog.querySelectorAll('[data-negative]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.negative==='true')===negative)));
 const value=NORMAL_TABLE_VALUES[Math.round(z*100)+299][isCDF?0:1];
 dialog.querySelector('#normal-table-value').textContent=`${isCDF?'Φ':'L'}(${z.toFixed(2)}) = ${value.toFixed(5)}`;
 dialog.querySelector('#normal-table-reading').textContent=negative=== (z<0)?`For z = ${z.toFixed(2)}, use row ${z<0?'−':''}${(row/10).toFixed(1)} and column ${z<0?'−':'+'}${(column/100).toFixed(2)}`:`Choose a row and column, or enter z above`;
 let html='<thead><tr><th scope="col">z</th>'+Array.from({length:10},(_,c)=>`<th scope="col">${sign}${(c/100).toFixed(2)}</th>`).join('')+'</tr></thead><tbody>';
 for(let r=0;r<30;r++){
  html+=`<tr><th scope="row">${negative?'−':''}${(r/10).toFixed(1)}</th>`;
  for(let c=0;c<10;c++){
   const k=(r*10+c)*(negative?-1:1),selected=k===Math.round(z*100);
   html+=`<td${selected?' class="selected-value" aria-current="true"':''}>${NORMAL_TABLE_VALUES[k+299][isCDF?0:1].toFixed(5)}</td>`;
  }html+='</tr>';
 }
 dialog.querySelector('#normal-grid').innerHTML=html+'</tbody>';requestAnimationFrame(scrollToTableValue);
}
document.addEventListener('DOMContentLoaded',()=>{
 const target=document.getElementById('normal-table-buttons');if(target){target.append(referenceButton('cdf'),referenceButton('loss'));}
});
