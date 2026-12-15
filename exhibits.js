// Plain HTML charts retain labels, counts and units at every viewport width.
function bars(rows,maximum,format=x=>x) {
 return '<div class="bars">'+rows.map(([key,value,meta],i)=>
  '<div class="row"><div class="labels"><span>'+key+(meta?' <small>'+meta+'</small>':'')+'</span><b translate="no">'+format(value)+'</b></div><div class="track" aria-hidden="true"><i style="width:'+(100*value/maximum)+'%"></i></div></div>'
 ).join('')+'</div>'
}
function drawExhibit(id,host) {
 const show=(s)=>{host.innerHTML=s};
 const num=x=>x.toLocaleString('en-US');
 const fix=x=>x.toFixed(2);
 const pct=x=>fix(x)+'%';
 const switcher=(label,options,render)=>{
   show('<label class="choice">'+label+'<span><select>'+options.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></span></label><div class="result" aria-live="polite"></div>');
   const sel=host.querySelector('select'), out=host.querySelector('.result');
   sel.onchange=()=>out.innerHTML=render(+sel.value);
   sel.onchange()
 }
 const slider=(label,min,max,step,value,format,render)=>{
   show('<div class="range"><label for="adjust">'+label+'</label><b></b></div><input type="range" id="adjust" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><div class="result" aria-live="polite"></div>');
   const el=host.querySelector('input');
   el.oninput=()=>{
     const val=+el.value;
     host.querySelector('.range b').textContent=format(val);
     el.setAttribute('aria-valuetext',format(val));
     host.querySelector('.result').innerHTML=render(val)
   };
   el.oninput()
 }
 if(id==='sales'){
   show(bars([['Completed sales',35442],['$10,000 to $5 million',35371],['Both dates recorded',28028]],35442,num))
 }
 if(id==='fourier'){
   show(bars([['2024',.1024],['2025',.0147]],.12,x=>x.toFixed(4))+'<p class="math">The strength of the pattern fell by '+((1-.0147/.1024)*100).toFixed(1)+'%.</p>')
 }
 if(id==='hospital'){
   const groups=['Under 5%','5% to <10%','10% to <15%','15% to <20%','20% to <25%','25% to <30%','30% or more'];
   const stars=[3.44,3.22,3.12,3.12,3.26,3.42,4];
   const n=[302,1610,854,163,81,12,2];
   switcher('Measure',['Average rating out of 5','Rated hospital count'],i=>
    bars(groups.map((group,k)=>[group,i?n[k]:stars[k],i?'':num(n[k])+' hospitals']),i?Math.max(...n):5,i?num:fix)+'<p class="math">'+(i?'Only two rated hospitals fall in the last group. Each has a large effect on its average.':'The highest average comes from just two hospitals. The larger groups give a better basis for comparison.')+'</p>'
   )
 }
 if(id==='insurance'){
   slider('Largest loss',200,1000,25,550,x=>'$'+num(x*1000),x=>
    bars([['Loss cutoff for both portfolios',100],['Worst five years · Original average',150],['Worst five years · New average',(550+x)/5]],310,v=>'$'+num(v*1000))+
    '<p class="math">'+(x===200?'Both portfolios have the same losses. Increase the largest loss to see what changes.':'The cutoff stays at $100,000, but the worst five years now cost $'+num((x-200)*200)+' more on average.')+'</p>'
   )
 }
 if(id==='credit'){
   const scores=[9,14,18,27,33,40,49,55,61,73,82,93], risks=[33,55,73,93];
   slider('Minimum score for review',5,95,5,50,String,x=>{
     const queue=scores.filter(s=>s>=x), caught=risks.filter(s=>s>=x);
     return '<div class="scoreline" aria-label="Example scores. A star indicates a higher-risk case.">'+scores.map(s=>'<span class="'+(s>=x?'on':'')+'">'+s+(risks.includes(s)?'<sup>★</sup>':'')+'</span>').join('')+'</div><p class="key">Blue indicates a review. A star marks a higher-risk case.</p>'+
      bars([['Accounts sent for review',queue.length],['High-risk accounts missed',4-caught.length],['False alarms',queue.length-caught.length]],scores.length)
   })
 }
 if(id==='pricing'){
   slider('Store brand pack size',3,8,1,5,x=>x+' oz',x=>{
     const own=1.8/x,national=2.4/6;
     const d=(40*x-180)*100/(40*x);
     return bars([['Store brand',own,'$1.80 for '+x+' oz'],['National brand',national,'$2.40 for 6 oz']],.6,v=>'$'+v.toFixed(3).replace(/(\.\d\d)0$/,'$1')+'/oz')+
       '<p class="math">The store brand costs 25% less per can '+(d>0?'and ':'but ')+(Math.round(Math.abs(d)*10)/10).toFixed(1)+'% '+(d>0?'less':'more')+' per ounce.</p>'
   })
 }
 if(id==='coffee'){
   const events=[
    ['Jan 7, 2008 · Return',33.24,44.02,20.66,25.13],
    ['Apr 4, 2022 · Return',34.77,43.94,21.46,28.83],
    ['Jun 1, 2000 · Exit',91.16,48.01,28.51,14.43],
    ['Apr 3, 2017 · Exit',16.06,13.89,6.54,7.29],
    ['Mar 20, 2023 · Exit',20.72,26.53,17.07,12.47]
   ];
   switcher('CEO transition',events.map(e=>e[0]),i=>{
     const [,a,b,c,d]=events[i];
     return bars([['Starbucks · Before',a],['Starbucks · After',b],['S&P 500 · Before',c],['S&P 500 · After',d]],100,pct)+
       '<p class="math">'+((b>a)===(d>c)?'Volatility '+(b>a?'rose':'fell')+' for both Starbucks and the market.':'Starbucks shares became '+(b>a?'more':'less')+' volatile while the market became '+(d>c?'more':'less')+' volatile.')+'</p>'
   })
 }
 if(id==='green-gdp'){
   show('<div class="green-scenarios">'+bars([
     ['Starting index',0.62],['Year 10 · GDP',0.65],['Year 10 · Green GDP',0.73]
   ],1,fix)+'</div><p class="math">Our model projected a <b>0.08-point</b> advantage for Green GDP worldwide. The cost of switching varied by country.</p>')
 }
 if(id==='tail-risk'){
   // Table 4.6, 99% TVaR in the thesis's simulated loss units.
   const fixed=398.47, rolling=[408.24,414.02,427.65,444.64,455.02,418.87];
   const x=i=>100*i+50, y=v=>155-(v-390)*1.9;
   const points=rolling.map((v,i)=>x(i)+','+y(v)).join(' ');
   show(`<div class="tail-key"><span>Updated estimate</span><span>Fixed estimate</span></div>
    <svg class="tail-plot" viewBox="0 0 600 172" aria-hidden="true">
      <path d="M0 40H600M0 90H600" stroke="#d1dbee" stroke-width="1"/>
      <line class="selected-month" y1="6" y2="166" stroke="#b0c8ee" stroke-width="42" stroke-opacity=".32"/>
      <line x1="0" x2="600" y1="${y(fixed)}" y2="${y(fixed)}" stroke="#0a716e" stroke-width="3" stroke-dasharray="8 6"/>
      <polyline points="${points}" fill="none" stroke="#174eca" stroke-width="3.5" stroke-linejoin="round"/>
      ${rolling.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="6" fill="white" stroke="#174eca" stroke-width="3"/>`).join('')}
    </svg>
    <div class="months" role="group" aria-label="Simulation month">${rolling.map((v,i)=>
      `<button type="button" aria-label="Month ${110+i}">${110+i}</button>`).join('')}</div>
    <div class="month-result" role="status"></div>`);
   const buttons=host.querySelectorAll('.months button'),dots=host.querySelectorAll('circle');
   const select=i=>{
     const val=rolling[i], diff=((val/fixed-1)*100).toFixed(1);
     for(const attr of ['x1','x2'])host.querySelector('.selected-month').setAttribute(attr,x(i));
     buttons.forEach((b,j)=>{
       b.setAttribute('aria-pressed',String(i===j));
       dots[j].setAttribute('r',i===j?9:6);
       dots[j].setAttribute('fill',i===j?'#174eca':'white');
     });
     host.querySelector('.month-result').innerHTML=`<b>Month ${110+i}</b> · The updated estimate was <b>${fix(val)}</b> units, ${diff}% above the fixed estimate of ${fix(fixed)}.`;
   };
   buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
   select(4);
 }
}
