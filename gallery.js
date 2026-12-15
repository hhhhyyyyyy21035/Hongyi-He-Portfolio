// Keep the same section links on narrow screens and full-size displays.
const menu=document.querySelector('.nav-toggle');
const nav=menu.closest('nav');
const closeMenu=()=>menu.setAttribute('aria-expanded','false');
menu.hidden=false;
menu.addEventListener('click',()=>{
  menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
});
document.addEventListener('click',ev=>{
  if(!nav.contains(ev.target)||ev.target.closest('a'))closeMenu();
});
nav.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
    closeMenu();
    menu.focus();
  }
});
nav.addEventListener('focusout',ev=>{if(!nav.contains(ev.relatedTarget))closeMenu()});
window.matchMedia('(max-width: 760px)').addEventListener('change',closeMenu);

const gallery=document.querySelector('#gallery');
const filters=document.querySelector('#filters');
const dialog=document.querySelector('#study');
const panel=document.querySelector('#study-body');
const views=dialog.querySelector('.views');
const originalTitle=document.title;
let selected='All', current=null, opener=null, refreshLab=null;
const matches=p=>selected==='All'||selected===p.category;
const actions={
 insurance:'Simulate insurance losses',credit:'Adjust the review threshold',
 pricing:'Compare orders with and without promotions',benford:'See what first digits miss'
};
const glyph='<svg class="icon" aria-hidden="true"><use href="#model-icon"/></svg>';
const compactChart=window.matchMedia('(max-width:590px)');
compactChart.addEventListener('change',()=>{if(dialog.open&&refreshLab)refreshLab()});

function drawGallery(){
  const list=work.filter(matches);
  for(const button of filters.querySelectorAll('button')){
    button.setAttribute('aria-pressed',button.dataset.group===selected)
  }
  document.getElementById('match-count').textContent=list.length+(list.length===1?' project':' projects');
  gallery.innerHTML=list.map(p=>`
    <article class="card"><a href="#case-${p.id}" aria-haspopup="dialog" aria-label="Read ${p.title}">
    <div class="cover"><img src="art/${p.id}.svg" alt="" width="800" height="480"></div>
    <p class="field">${p.field}</p><h3>${p.title}</h3><p class="summary">${p.summary}</p></a>
    ${Labs.available(p.id)?`<a class="model-link" aria-haspopup="dialog" href="#model-${p.id}">${glyph}${actions[p.id]}</a>`:''}
    </article>`).join('');
}
for(const name of ['All',...new Set(work.map(p=>p.category))]){
  const button=document.createElement('button');
  button.dataset.group=name;
  button.innerHTML=name+(name==='All'?' <span>'+work.length+'</span>':'');
  button.onclick=()=>{selected=name;drawGallery()};
  filters.appendChild(button);
}
drawGallery();

function overview(p){
  const list=work.filter(matches);
  const next=list[(list.indexOf(p)+1)%list.length];
  panel.innerHTML=`
    <div class="case-hero">
      <img width="800" height="480" alt="" src="art/${p.id}.svg">
      <div><p class="field">${p.title}</p><h2 id="case-title">${p.question}</h2><p class="role">${p.context}</p></div>
    </div>
    <div class="case-copy">
      <p class="case-answer">${p.answer}</p>
      <h3>My role</h3><p>${p.contribution}</p>
      ${p.process?`<ol class="case-process">${p.process.map(([step,body])=>`<li><b>${step}</b><p>${body}</p></li>`).join('')}</ol>`:''}
      ${Labs.available(p.id)?`<button class="model-link" type="button" data-switch="model">${glyph}${actions[p.id]}</button>`:''}
      <figure><h3>${p.exhibit}</h3><figcaption>${p.note}</figcaption><div class="exhibit"></div></figure>
      ${p.id==='insurance'?`<details class="notes">
        <summary>Why the largest losses matter</summary>
        <div>In this separate example, both insurers pay more than $100,000 in five out of 100 years. Change the largest loss for one insurer and see how the average for its five worst years changes.
        <div class="exhibit loss-example"></div></div></details>`:''}
      <details class="notes">
        <summary>Methods and limitations</summary>
        <div><p class="methods">${p.methods}</p><p>${p.detail}</p><p>${p.limit}</p></div>
      </details>
      ${p.links?`<div class="external">${p.links.map(([name,url])=>`<a href="${url}">${name}</a>`).join('')}</div>`:''}
      <aside><b>Sources &amp; credits</b><p>${p.source}</p></aside>
      <div class="end"><button class="btn outline" data-dismiss>Back to projects</button>
        ${list.length>1?`<button type="button" class="btn primary" data-next="${next.id}">Next project</button>`:''}
      </div>
    </div>`;
  drawExhibit(p.chart, panel.querySelector('figure .exhibit'));
  if(p.id==='insurance')drawExhibit('insurance',panel.querySelector('.loss-example'));
}

let lastRoute=null;
function route(){
  if(location.hash===lastRoute)return;
  lastRoute=location.hash;
  const model=location.hash.startsWith('#model-');
  const p=work.find(item=>location.hash==='#case-'+item.id||(Labs.available(item.id)&&location.hash==='#model-'+item.id));
  refreshLab=null;
  if(!p){
    if(dialog.open)dialog.close();
    document.title=originalTitle;
    current=null;
    if(opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
    return
  }
  if(!matches(p)){selected='All';drawGallery()}
  current=p;
  document.title=p.title+(model?' · Interactive example':'')+' | Hongyi He';
  views.innerHTML=Labs.available(p.id)?`<a href="#case-${p.id}" data-switch="overview" aria-current="${!model}">Overview</a>
    <a href="#model-${p.id}" data-switch="model" aria-current="${model}">${glyph}<span>Try the model</span></a>`:'Project details';
  if(model)refreshLab=Labs.mount(panel,p.id);
  else overview(p);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('.dismiss').focus({preventScroll:true});
}
function dismissStudy(){
  if(history.state?.openedHere){history.back();return}
  history.replaceState(null,'','#work');route();
  document.getElementById('work').scrollIntoView()
}
function ordinary(ev){
 return !ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey&&!ev.altKey&&ev.button===0
}
for(const container of [gallery,document.querySelector('#skills')]){
 container.addEventListener('click',ev=>{
   const a=ev.target.closest('a');
   if(!a||!ordinary(ev))return;
   ev.preventDefault();
   opener=a;
   history.pushState({openedHere:true},'',a.hash);
   route();
 });
}
dialog.addEventListener('cancel',e=>{e.preventDefault();dismissStudy()});
dialog.addEventListener('click',e=>{
  const next=e.target.closest('[data-next]');
  const toggle=e.target.closest('[data-switch]');
  if(toggle){
    if(toggle.tagName==='A'&&!ordinary(e))return;
    e.preventDefault();
    const prefix=toggle.dataset.switch==='model'?'#model-':'#case-';
    history.replaceState(history.state,'',prefix+current.id);
    route()
  }else if(next){
    history.replaceState(history.state,'','#case-'+next.dataset.next);
    route();
  }else if(e.target.closest('[data-dismiss]'))dismissStudy();
  else if(e.target===dialog){
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dismissStudy()
  }
});
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
route();

const copyButton=document.getElementById('copy-email');
let timer;
copyButton.addEventListener('click',async ()=>{
 const address=document.querySelector('a.email');
 try{
   await navigator.clipboard.writeText(address.textContent);
   copyButton.querySelector('span').textContent='Copied';
 }catch{
   const selection=window.getSelection();
   const range=document.createRange();
   range.selectNodeContents(address);selection.removeAllRanges();selection.addRange(range);
   copyButton.querySelector('span').textContent='Selected';
 }
 clearTimeout(timer);
 timer=setTimeout(()=>copyButton.querySelector('span').textContent='Copy',2500)
});
