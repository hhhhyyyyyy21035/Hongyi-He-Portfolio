// Each case keeps its reported work in the overview. These are optional,
// interactive reconstructions of the methods, with the data provenance in view.
const Labs=(()=>{
 const money=v=>'$'+Math.round(v).toLocaleString('en-US');
 const pct=v=>(v*100).toFixed(1)+'%';
 const fixed=v=>v.toFixed(2).replace('-','−');
 const metric=(label,value)=>`<div><dt>${label}</dt><dd translate="no">${value}</dd></div>`;
 const numbers=(...items)=>`<dl class="stats">${items.map(i=>metric(...i)).join('')}</dl>`;
 const range=(name,label,min,max,step,v)=>`<div class="tune"><label for="m-${name}">${label}</label><output for="m-${name}">${v}</output><input id="m-${name}" name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></div>`;
 const choice=(name,label,items,chosen)=>`<fieldset class="switch"><legend>${label}</legend><div>${items.map(([v,t])=>`<label><input type="radio" name="${name}" value="${v}" ${v===chosen?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
 const equation=t=>`<div class="equation" translate="no">${t}</div>`;
 const answer=(headline,detail)=>`<p>${headline}</p><p>${detail}</p>`;
 const bar=(label,n,total,color)=>`<div class="row"><div class="labels"><span>${label}</span><b translate="no">${n} / ${total}</b></div>
   <div class="track" aria-hidden="true"><i style="width:${100*n/total}%;background:${color}"></i></div></div>`;
 const more=(name,details)=>`<details class="notes"><summary>${name}</summary><div>${details}</div></details>`;
 // Move right to make large claims more likely. The model uses Pareto shape.
 const shapeFrom=step=>(50-step)/10;
 const insurance={
   title:'How much do bad years cost an insurer?',
   source:'Insurance · 10,000 simulated years',
   controls:range('lambda','Average claims per year',1,10,1,4)+range('severity','Chance of a $30k+ claim',0,29,1,25)+
      choice('confidence','Worst years',[[90,'10%'],[95,'5%'],[99,'1%']],95),
   methods:'How I modeled insurance losses',
   render({lambda,severity,confidence},small){
     const shape=shapeFrom(severity),d=InsuranceModel.simulate(lambda,shape,confidence/100);
     const gap=(d.mean/d.expected-1)*100, worst=100-confidence;
     return {
       takeaway:answer(`Claims averaged <b>${money(d.tvar)}</b> in the worst ${worst}% of years, compared with <b>${money(d.mean)}</b> across all years.`,
         `The insurer paid more than ${money(d.quantile)} in the ${d.tailCount.toLocaleString('en-US')} years shown in orange. Planning for the average year alone would leave a shortfall.`),
       visual:'<div class="plot">'+Plots.histogram(d,small)+'</div>',
       technical:numbers(['Mean annual loss',money(d.mean)], [confidence+'% VaR',money(d.quantile)], [confidence+'% TVaR',money(d.tvar)])+
       `<p>In this example, claims stay at or below ${money(d.quantile)} in ${confidence}% of years. That cutoff is value at risk (VaR). The average in the remaining years is tail value at risk (TVaR). It exceeds the cutoff by ${money(d.tvar-d.quantile)}.</p>`+
       `<h4>Frequency and severity</h4><p>Each year has a Poisson claim count with mean λ. I add up independent Pareto claims, each at least $10,000. The severity slider shows the chance of a claim above $30,000, which is (1/3)<sup>α</sup>. Lowering α makes large claims more likely.</p>`+
       equation('N ∼ Poisson(λ) &nbsp; &nbsp; S = X<sub>1</sub> + ⋯ + X<sub>N</sub><br>TVaR<sub>q</sub> = E[S ∣ S &gt; VaR<sub>q</sub>]')+
       `<h4>Checking the simulation</h4><p>The theoretical mean is λ × $10,000 × α / (α − 1), or <b>${money(d.expected)}</b>. The simulated mean is ${Math.abs(gap).toFixed(2)}% ${gap>=0?'higher':'lower'}. This checks the calculation. An accurate mean alone cannot verify the far tail.</p>`+
       `<p>Fitting a Pareto distribution to the ${d.claims.toLocaleString('en-US')} generated claims by maximum likelihood gives α̂ = <b>${d.fittedShape.toFixed(3)}</b>. Compare this with the input α of ${shape.toFixed(1)}.</p>`
     }
   },
   notes:more('Fitting the distribution and measuring risk',
     `<p>With a fixed minimum m = $10,000, the Pareto Type I survival probability for x ≥ m is (m/x)<sup>α</sup>. Maximizing the likelihood gives the estimate below, where n counts individual claims.</p>`+
     equation('α̂ = n / ∑<sub>i</sub> ln(X<sub>i</sub> / m)')+
     `<p>VaR uses the sorted annual loss at rank 10,000 × confidence. TVaR averages the remaining largest losses. These estimates depend on the assumptions about severity and independence.</p>`)+
     more('Dynamic thresholds and capital allocation',
     `<p>My thesis examined how the definition of an extreme claim changes over time. Under a dynamic threshold u(t), the tail model uses the excess X − u(t) only when X exceeds the threshold. Too high a threshold leaves little data. Too low a threshold mixes routine and extreme claims.</p>
     <p>For capital allocation, the key question is how losses across business lines move together. Diversification offers less protection when several lines suffer large losses at once. The simulation above isolates one portfolio and holds its parameters fixed over time.</p>`)
 };
 function thresholdChange(cut,s,base,lower,alternative){
   const difference=(a,b)=>a.tp+a.fp-b.tp-b.fp;
   if(cut===50)return `Lowering the minimum score to ${alternative} points adds ${difference(lower,base)} accounts to the review queue, including ${lower.tp-base.tp===1?'one high-risk account':(lower.tp-base.tp)+' high-risk accounts'}.`;
   const reviews=difference(s,base), found=s.tp-base.tp;
   if(!reviews)return 'The review list is the same as it was at 50 points.';
   const n=Math.abs(reviews),m=Math.abs(found);
   const time=`${n} ${reviews>0?'extra':'fewer'} ${n===1?'review':'reviews'}`;
   const accounts=m?`${m} ${found>0?'more':'fewer'} high-risk ${m===1?'account':'accounts'}`:'the same high-risk accounts';
   return `Compared with a minimum score of 50 points, the team conducts ${time} and identifies ${accounts}.`;
 }
 const credit={
   title:'How many risky accounts get reviewed?',
   source:'Credit alerts · Fictional accounts',
   controls:choice('dataset','Accounts to check',[[1,'300 accounts'],[0,'12 accounts']],1)+range('cut','Minimum score for review',0,100,1,50),
   methods:'How I tested the credit scores',
   render({dataset,cut}){
      const train=CreditModel.training(), rows=dataset?train.scores:CreditModel.small;
      const curve=CreditModel.curve(rows), s=CreditModel.classify(rows,cut);
      const [b0,b1,b2]=train.coef;
      const base=CreditModel.classify(rows,50), lower=CreditModel.classify(rows,dataset?40:30);
      const delta=thresholdChange(cut,s,base,lower,dataset?40:30);
      const count=s.tp+s.fp;
      return {
       takeaway:answer(`The team reviews <b>${count} ${count===1?'account':'accounts'}</b> with risk scores of ${cut} points or higher. That covers <b>${s.tp} of the ${s.tp+s.fn} high-risk accounts</b>.`,delta),
       visual:`<div class="plot credit-bars">${bar('High-risk accounts identified',s.tp,s.tp+s.fn,'#10776e')}${bar('Other accounts under review',s.fp,s.fp+s.tn,'#c34a1f')}
         <p>The team misses ${s.fn} high-risk ${s.fn===1?'account':'accounts'} and investigates ${s.fp} false ${s.fp===1?'alarm':'alarms'}.</p></div>`,
       technical:numbers(['ROC AUC',curve.auc.toFixed(3)],['KS statistic',curve.ks.toFixed(3)],['Sent for review',count+' / '+rows.length])+
       `<div class="dual-plot"><div class="roc">${Plots.roc(curve,s)}</div><div class="matrix"><table><caption>Confusion matrix</caption>
       <thead><tr><td></td><th scope="col">High risk</th><th scope="col">Other</th></tr></thead>
       <tbody><tr><th scope="row">Flagged</th><td>${s.tp}</td><td class="error">${s.fp}</td></tr>
       <tr><th scope="row">Unflagged</th><td class="error">${s.fn}</td><td>${s.tn}</td></tr></tbody></table>
       <p>The orange point marks the current cutoff. The two orange cells show false alarms and missed cases.</p></div></div>`+
       `<p>The team identifies ${pct(s.tpr)} of high-risk accounts and flags ${pct(s.fpr)} of other accounts. The right cutoff depends on how much each missed case costs and how much review time the team has.</p>`+
       `<h4>What stays fixed?</h4><p>The ROC curve compares the true and false positive rates across all cutoffs. AUC summarizes the ranking across those cutoffs. KS is the largest absolute gap between the two rates, <b>${pct(curve.ks)}</b> here. Moving the point changes the decision and leaves both statistics fixed.</p>`+
       (dataset?`<h4>Fitting the logistic model</h4>
       <p>Two fictional inputs describe past arrears and credit utilization. I grouped each into four bands and converted them to weights of evidence (WOE) using the training data. A logistic regression estimates the probability of a high-risk label from these two weights.</p>`+
       equation('p = 1 / (1 + e<sup>−z</sup>)<br>z = '+fixed(b0)+' + '+fixed(b1)+' w<sub>arrears</sub> + '+fixed(b2)+' w<sub>usage</sub>')+
       `<p>Scores equal 100 × p. I fit the model on 900 fictional accounts using maximum likelihood, then tested it on 300 separate accounts. The exercise shows how to separate training and evaluation. These figures describe no real lender.</p>`:
       `<h4>Reading the smaller example</h4><p>These are the twelve hand-set scores from the overview, with four high-risk cases. The scores were chosen to illustrate threshold decisions. They are separate from the fitted logistic model.</p>`)
      }
   },
   notes:more('How the training example works',
    `<p>For each band I take the log of its share among high-risk accounts divided by its share among other accounts. A half-count added to each cell keeps the logarithm finite. Using only training labels for this step prevents information from the test set leaking into the weights.</p>
    <p>Both input bands range from 0 to 3. The synthetic labels come from a logistic probability with a known log-odds rule. The fitted model sees the bands and labels, never the generating coefficients.</p>`+
    equation('z<sub>generated</sub> = −3.8 + 0.92 a + 0.63 u')+
    `<p>A real model would also need an out-of-time test, probability calibration, and checks for drift and unequal error rates before operational use.</p>`)
 };
 const pricing={
   title:'Do stores order more when prices fall?',
   source:'Retail pricing · 27 fictional price changes',
   controls:choice('promos','Compare price changes',[[1,'With promotions'],[0,'Without promotions']],1),
   methods:'How I estimated the response to price',
   render({promos},small){
     const d=PricingModel.fit(Boolean(promos)),overlap=d.low<=0&&d.high>=0;
     const change=Math.abs(d.slope).toFixed(2);
     return {
       takeaway:answer(`${promos?'With promotions included':'Without promotions'}, a <b>1% price cut</b> was associated with <b>${change}% more orders</b> in the model.`,
         overlap?'With just 20 regular price changes, orders could plausibly rise or fall. I’d wait for more evidence before recommending a discount.':'All seven promotions came with discounts. Excluding them cuts the estimate to '+Math.abs(PricingModel.fit(false).slope).toFixed(2)+'%, so I’d want more evidence before attributing the increase to price.'),
       visual:'<div class="plot">'+Plots.scatter(d,promos,small)+'<p>Each point represents one price change. Points above the horizontal zero line show stores ordering more.</p></div>',
       technical:numbers(['Events',d.n],['Slope',fixed(d.slope)],['95% interval',fixed(d.low)+' to '+fixed(d.high)])+
       `<p>${overlap?'The interval includes zero. The direction of the response remains uncertain.':'The interval lies below zero. Promotions may still explain part of the apparent price response.'}</p>`+
     `<h4>Estimating the response</h4><p>Each observation pairs a percentage change in price, x, with a percentage change in orders, y. The line passes through zero, assuming no expected order change when price stays fixed. The slope is the sum of the paired products divided by the sum of squared price changes.</p>`+
     equation('y<sub>i</sub> = βx<sub>i</sub> + ε<sub>i</sub> &nbsp; &nbsp; β̂ = ∑ x<sub>i</sub>y<sub>i</sub> / ∑ x<sub>i</sub>²')+
     `<p>A 1% higher price corresponds to ${Math.abs(d.slope).toFixed(2)}% fewer orders along this line. This is an association between store orders and prices. It cannot isolate a causal change in shopper demand.</p>`+
     `<h4>Checking the estimate</h4><p>I resample ${d.n} complete price–order pairs with replacement and refit the slope 2,000 times. The 2.5th and 97.5th percentiles give the displayed interval.</p>`
     }
   },
   notes:more('Why the choice of observation matters',`<p>This demonstration assumes independent price events. If several divisions report the same repricing, counting them separately can exaggerate the evidence. Repeated changes to the same product may also call for resampling by product.</p><p>In the original fish analysis, too few price changes met our eligibility rules to support an elasticity recommendation. The example illustrates how I assess a slope when enough events are available.</p>`)
 };
 const benford={
   title:'What can a first-digit check miss?',
   source:'Audit screening · Two example balances',
   controls:range('amount','Second balance ($)',100,199,1,125),
   advanced:range('frequency','Fourier frequency',1,20,1,12),
   methods:'How Fourier analysis detects patterns',
   render({amount,frequency}){
     const d=FourierModel.pair(amount,frequency);
     const diff=Math.abs(amount-120);
     return {
       takeaway:answer(diff?`<b>$120</b> and <b>$${amount}</b> both start with 1, even though they’re <b>$${diff} apart</b>.`:'Both balances are <b>$120</b>. A first-digit count and a check of the full amounts both see a match.',
        `At frequency ${frequency}, the two amounts give an amplitude of <b>${d.amplitude.toFixed(3)}</b>. Change either slider to see how closely the two directions line up. The first digits stay the same.`),
       visual:`<div class="plot balance-demo"><div class="balance-line"><span>First digit</span><b>1</b><b>1</b></div>
         <div class="balance-line"><span>Full amount</span><b>$120</b><b>$${amount}</b></div>
         <p>In my study of actual filings, a pattern in 2024 faded a year later across the same 523 companies. I recommended routine review.</p></div>
         <div class="dual-plot"><div class="phases">${Plots.phase(d,amount)}</div><div class="phase-text"><h4>Reading the circle</h4><p>The green line averages the blue and orange directions. Its length is the amplitude. Aligned lines give a value near 1. Opposite lines give a value near 0.</p><p>Two balances illustrate the idea but cannot establish an audit concern.</p></div></div>`,
       technical:numbers(['First digits','1 and 1'],['Frequency',frequency],['Amplitude',d.amplitude.toFixed(3)])+
       `<p>$120 maps to <b>${d.a.u.toFixed(4)}</b> of a turn and $${amount} maps to <b>${d.b.u.toFixed(4)}</b>. Multiply each position by ${frequency} and wrap the result around the circle.</p>`+
       `<h4>From balances to frequency</h4><p>For a positive amount x, I keep the fractional part of its base-10 logarithm. Multiplying x by 10 leaves this fraction unchanged. Under Benford’s law, these positions are uniform over a full turn.</p>`+
       equation('u = log<sub>10</sub>(x) − ⌊log<sub>10</sub>(x)⌋<br>A<sub>k</sub> = |(1/n) ∑ e<sup>2πikuⱼ</sup>|')+
       `<h4>How I checked the actual filings</h4><p>In 2024, the Business Equipment first-digit test gave p = 0.458. I scanned 20 frequencies and compared the largest amplitude with simulated maxima under uniform log positions. The resulting p-value was about 0.031. After a Holm correction across 12 industries, it rose to about 0.371.</p>
       <p>I then fixed k at 12 for a follow-up on the same 523 issuers. Amplitude fell from 0.1024 in 2024 to 0.0147 in 2025. The 2025 targeted p-value was about 0.913. I recommended routine review.</p>`
     }
   },
   notes:more('Why simulate the maximum?',`<p>Searching 20 frequencies creates 20 opportunities to find a large value. Repeating the whole search in each simulated sample accounts for that choice. The follow-up tested one previously chosen frequency, so it used a different reference distribution.</p>`)
 };
 const helpers={range,choice,numbers,equation,answer,more};
 const cases={insurance,credit,pricing,benford,
   'tail-risk':TailRiskLab(helpers),'green-gdp':GreenGDPLab(helpers)};
 const guide={
   insurance:'I simulate the number of claims in a year, then add up their individual costs. A few large claims can account for much of the annual total.',
   'tail-risk':'I estimate where extreme claims begin and how large they are on average. Both estimates change when the cutoff moves.',
   'green-gdp':'The index is a weighted average. A measure that varies more across years can have more influence on the final score.',
   credit:'Each account receives a score. The cutoff controls which accounts an analyst sees. The fitted probability uses past arrears and credit usage in the larger example.',
   pricing:'I fit a line through zero to compare percentage changes in orders with percentage changes in price. Each price change contributes once.',
   benford:'Each balance becomes a point on a circle. When points cluster, their directions reinforce one another and the average vector gets longer.'
 };
 function mount(host,id){
   const lab=cases[id];
   const insuranceLinks=['insurance','tail-risk'].includes(id)?
     `<div class="related-models" role="group" aria-label="Insurance models">
       <a href="#model-tail-risk" data-switch="model" aria-current="${id==='tail-risk'}">Dynamic threshold</a>
       <a href="#model-insurance" data-switch="model" aria-current="${id==='insurance'}">Annual losses</a>
     </div>`:'';
   host.innerHTML=`<div class="lab">
     <div class="lab-intro"><p class="field">${lab.source}</p><h2 id="case-title">${lab.title}</h2></div>
     ${insuranceLinks}
     <div class="interpret" role="status" aria-atomic="true"></div>
     <form>
       <div class="lab-inputs">${lab.controls}${lab.advanced||''}<button type="reset" class="reset-model">Reset</button></div>
       <div class="lab-result"></div>
       <div class="lab-tools"><a data-switch="formula" href="#formula-${id}"><span translate="no">ƒ(x)</span> View formulas &amp; assumptions</a></div>
       <section class="lab-math" aria-label="Formulas and method">
         <h3>${lab.methods}</h3><p>${guide[id]}</p>
         <div class="main-equation"></div>
         <a class="math-return" href="#model-${id}" data-switch="model">Adjust the inputs <span aria-hidden="true">→</span></a>
         <div class="technical"></div>
         <div class="lab-notes">${lab.notes}</div>
       </section>
     </form>
     <p class="lab-credit">I built this example with ChatGPT Codex. The project overview describes my original work and its findings.</p>
     <div class="end"><button class="btn primary" type="button" data-switch="overview">Project overview</button><button class="btn outline" type="button" data-dismiss>Close model</button></div>
   </div>`;
   if(id==='insurance')host.querySelector('.lab-notes details').open=true;
   const form=host.querySelector('form'),out=host.querySelector('.lab-result');
   const math=host.querySelector('.technical'),lead=host.querySelector('.main-equation');
   function refresh(){
     const args=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
     for(const el of form.querySelectorAll('input[type="range"]')){
       const s=el.name==='severity'?pct(3**(-shapeFrom(Number(el.value)))):el.value;
       el.previousElementSibling.value=s;
       el.setAttribute('aria-valuetext',el.name==='amount'?'$'+s:s);
     }
     const result=lab.render(args,window.matchMedia('(max-width:590px)').matches);
     host.querySelector('.interpret').innerHTML=result.takeaway;
     out.innerHTML=result.visual;
     math.innerHTML=result.technical;
     const expressions=math.querySelectorAll('.equation');
     // Move the main expression to the top. The remaining derivation stays in order.
     const main=id==='green-gdp'?expressions[expressions.length-1]:expressions[0];
     if(main)lead.replaceChildren(main);
     else lead.innerHTML=equation('Flag account if score ≥ '+args.cut);
   }
   form.addEventListener('input',refresh);
   form.addEventListener('reset',()=>requestAnimationFrame(()=>{if(form.isConnected)refresh()}));
   form.addEventListener('submit',e=>e.preventDefault());
   refresh();
   return refresh
 }
 return {mount,available:id=>Object.hasOwn(cases,id)};
})();
