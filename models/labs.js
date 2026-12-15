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
 const validation=(title,details)=>`<div class="interpret"><h4>${title}</h4><p>${details}</p></div>`;
 const more=(name,details)=>`<details class="notes"><summary>${name}</summary><div>${details}</div></details>`;
 const insurance={
   title:'Simulating annual losses',
   prompt:'How large could an insurer’s annual claims be in a bad year? Adjust claim frequency or severity to see how far losses can extend past the cutoff.',
   source:'10,000 simulated years. The assumptions are illustrative and separate from my thesis data.',
   controls:range('lambda','Claims per year (λ)',1,10,1,4)+range('shape','Pareto shape (α)',2.1,5,.1,2.5)+
      choice('confidence','Confidence level',[[90,'90%'],[95,'95%'],[99,'99%']],95),
   render({lambda,shape,confidence},small){
     const d=InsuranceModel.simulate(lambda,shape,confidence/100);
     const gap=(d.mean/d.expected-1)*100;
     return numbers(['Mean annual loss',money(d.mean)], [confidence+'% VaR',money(d.quantile)], [confidence+'% TVaR',money(d.tvar)])+
       '<div class="plot">'+Plots.histogram(d,small)+'</div>'+
       validation('Beyond the cutoff',`The ${confidence}th percentile is <b>${money(d.quantile)}</b>. The worst ${d.tailCount.toLocaleString('en-US')} simulated years average <b>${money(d.tvar)}</b>, or ${money(d.tvar-d.quantile)} above that threshold. A lower α gives extreme claims more weight.`)+
       `<h4>Frequency and severity</h4><p>Each year has a Poisson claim count with mean λ. I add up independent Pareto claims, each at least $10,000. The random seed stays fixed so that slider changes use comparable scenarios.</p>`+
       equation('N ∼ Poisson(λ) &nbsp; &nbsp; S = X<sub>1</sub> + ⋯ + X<sub>N</sub>')+
       `<h4>Checking the simulation</h4><p>The theoretical mean is λ × $10,000 × α / (α − 1), or <b>${money(d.expected)}</b>. The simulated mean is ${Math.abs(gap).toFixed(2)}% ${gap>=0?'higher':'lower'}. This checks the calculation. An accurate mean alone cannot verify the far tail.</p>`+
       `<p>Fitting a Pareto distribution to the ${d.claims.toLocaleString('en-US')} generated claims by maximum likelihood gives α̂ = <b>${d.fittedShape.toFixed(3)}</b>. Compare this with the input α of ${shape.toFixed(1)}.</p>`
   },
   notes:more('Fitting the distribution and measuring risk',
     `<p>With a fixed minimum m = $10,000, the Pareto Type I survival probability for x ≥ m is (m/x)<sup>α</sup>. Maximizing the likelihood gives the estimate below, where n counts individual claims.</p>`+
     equation('α̂ = n / ∑<sub>i</sub> ln(X<sub>i</sub> / m)')+
     `<p>VaR uses the sorted annual loss at rank 10,000 × confidence. TVaR averages the remaining largest losses. These estimates depend on the assumptions about severity and independence.</p>`)+
     more('Dynamic thresholds and capital allocation',
     `<p>My thesis examined how the definition of an extreme claim changes over time. Under a dynamic threshold u(t), the tail model uses the excess X − u(t) only when X exceeds the threshold. Too high a threshold leaves little data. Too low a threshold mixes routine and extreme claims.</p>
     <p>For capital allocation, the key question is how losses across business lines move together. Diversification offers less protection when several lines suffer large losses at once. The simulation above isolates one portfolio and holds its parameters fixed over time.</p>`)
 };
 const credit={
   title:'Testing a credit score',
   prompt:'Lowering a cutoff catches more high-risk accounts and adds work for reviewers. Move the cutoff to see both effects on the same set of accounts.',
   source:'Synthetic data only. The fitted example uses 900 training accounts and 300 separate test accounts. The smaller example uses the 12 scores in the overview.',
   controls:choice('dataset','Evaluation sample',[[1,'300 test accounts'],[0,'12 example scores']],1)+range('cut','Review cutoff (0–100)',0,100,1,50),
   render({dataset,cut}){
      const train=CreditModel.training(), rows=dataset?train.scores:CreditModel.small;
      const curve=CreditModel.curve(rows), s=CreditModel.classify(rows,cut);
      const [b0,b1,b2]=train.coef;
      return numbers(['ROC AUC',curve.auc.toFixed(3)],['KS statistic',curve.ks.toFixed(3)],['Sent for review',s.tp+s.fp+' / '+rows.length])+
       `<div class="dual-plot"><div class="roc">${Plots.roc(curve,s)}</div><div class="matrix"><table><caption>Confusion matrix</caption>
       <thead><tr><td></td><th scope="col">High risk</th><th scope="col">Other</th></tr></thead>
       <tbody><tr><th scope="row">Flagged</th><td>${s.tp}</td><td class="error">${s.fp}</td></tr>
       <tr><th scope="row">Unflagged</th><td class="error">${s.fn}</td><td>${s.tn}</td></tr></tbody></table>
       <p>The orange point marks the current cutoff. The two orange cells show false alarms and missed cases.</p></div></div>`+
       validation('The review decision',`At a cutoff of <b>${cut}</b>, the team flags ${s.tp} of ${s.tp+s.fn} higher-risk accounts (${pct(s.tpr)}) and ${s.fp} of ${s.fp+s.tn} others (${pct(s.fpr)}). That leaves <b>${s.fn} missed</b> and <b>${s.fp} false alarms</b>. I would compare the cost of each missed case with the time needed for extra reviews.`)+
       `<h4>What stays fixed?</h4><p>The ROC curve compares the true and false positive rates across all cutoffs. AUC summarizes the ranking across those cutoffs. KS is the largest absolute gap between the two rates, <b>${pct(curve.ks)}</b> here. Moving the point changes the decision and leaves both statistics fixed.</p>`+
       (dataset?`<h4>Fitting the logistic model</h4>
       <p>Two fictional inputs describe past arrears and credit utilization. I grouped each into four bands and converted them to weights of evidence (WOE) using the training data. A logistic regression then estimates the probability of a high-risk label.</p>`+
       equation('p = 1 / (1 + e<sup>−z</sup>)<br>z = '+fixed(b0)+' + '+fixed(b1)+' w<sub>arrears</sub> + '+fixed(b2)+' w<sub>usage</sub>')+
       `<p>Scores equal 100 × p. I fit the coefficients by maximum likelihood, froze the weights and coefficients, then evaluated them on 300 untouched synthetic cases. The exercise shows how to separate training and evaluation. These figures describe no real lender.</p>`:
       `<h4>Reading the smaller example</h4><p>These are the twelve hand-set scores from the overview, with four high-risk cases. The scores were chosen to illustrate threshold decisions. They are separate from the fitted logistic model.</p>`)
   },
   notes:more('How the training example works',
    `<p>For each band I take the log of its share among high-risk accounts divided by its share among other accounts. A half-count added to each cell keeps the logarithm finite. Using only training labels for this step prevents information from the test set leaking into the weights.</p>
    <p>Both input bands range from 0 to 3. The synthetic labels come from a logistic probability with a known log-odds rule. The fitted model sees the bands and labels, never the generating coefficients.</p>`+
    equation('z<sub>generated</sub> = −3.8 + 0.92 a + 0.63 u')+
    `<p>A real model would also need an out-of-time test, probability calibration, and checks for drift and unequal error rates before operational use.</p>`)
 };
 const pricing={
   title:'When promotions change the slope',
   prompt:'A price cut often arrives with a promotion. Compare the same regression with and without those events before trusting the apparent response.',
   source:'27 fictional price events. No client records or actual retailer estimates appear in this demonstration.',
   controls:choice('promos','Events included',[[1,'All events'],[0,'Exclude promotions']],1),
   render({promos},small){
     const d=PricingModel.fit(Boolean(promos)),overlap=d.low<=0&&d.high>=0;
     return numbers(['Events',d.n],['Slope',fixed(d.slope)],['95% interval',fixed(d.low)+' to '+fixed(d.high)])+
     '<div class="plot">'+Plots.scatter(d,promos,small)+'</div>'+
     validation('Would I act on this estimate?',overlap?
     'The interval includes zero. After removing the seven promotions, the remaining changes are consistent with both higher and lower orders. I would wait for more evidence before using this slope to set a price.':
     'The interval is below zero. All seven promotions coincide with discounts, so their extra orders can make customers look more price-sensitive. Exclude them to check how much the conclusion depends on those events.')+
     `<h4>Estimating the response</h4><p>Each observation pairs a percentage change in price, x, with a percentage change in orders, y. The line passes through zero, assuming no expected order change when price stays fixed. The least-squares estimate is</p>`+
     equation('y<sub>i</sub> = βx<sub>i</sub> + ε<sub>i</sub> &nbsp; &nbsp; β̂ = ∑ x<sub>i</sub>y<sub>i</sub> / ∑ x<sub>i</sub>²')+
     `<p>A 1% higher price corresponds to ${Math.abs(d.slope).toFixed(2)}% fewer orders along this line. This is an association between store orders and prices. It cannot isolate a causal change in shopper demand.</p>`+
     `<h4>Checking the estimate</h4><p>I resample ${d.n} complete price–order pairs with replacement and refit the slope 2,000 times. The 2.5th and 97.5th percentiles give the displayed interval. The random seed is fixed so you can reproduce the comparison.</p>`
   },
   notes:more('Why the choice of observation matters',`<p>This demonstration assumes independent price events. If several divisions report the same repricing, counting them separately can exaggerate the evidence. Repeated changes to the same product may also call for resampling by product.</p><p>In the original fish analysis, too few price changes met our eligibility rules to support an elasticity recommendation. The example illustrates how I assess a slope when enough events are available.</p>`)
 };
 const benford={
   title:'What a first digit misses',
   prompt:'Keep one balance at $120. Move the other between $100 and $199. The first digit stays the same, but the position of the second amount on a log scale changes.',
   source:'Two illustrative amounts explain the geometry. The audit study in the overview uses reported SEC balances.',
   controls:range('amount','Second balance ($)',100,199,1,125)+range('frequency','Frequency (k)',1,20,1,12),
   render({amount,frequency}){
     const d=FourierModel.pair(amount,frequency);
     return numbers(['First digits','1 and 1'],['Frequency',frequency],['Amplitude',d.amplitude.toFixed(3)])+
       `<div class="dual-plot"><div class="phases">${Plots.phase(d,amount)}</div><div class="phase-text"><h4>One turn at a time</h4><p>$120 maps to <b>${d.a.u.toFixed(4)}</b> of a turn and $${amount} maps to <b>${d.b.u.toFixed(4)}</b>. Multiply each position by ${frequency} and wrap the result around the circle.</p><p>The green line is the mean of the two vectors. Its length gives the amplitude.</p></div></div>`+
       validation('Reading the signal','When the two vectors align, the amplitude approaches 1. When they point in opposite directions, it approaches 0. Two observations can illustrate that geometry, but they cannot establish an audit concern.')+
       `<h4>From balances to frequency</h4><p>For a positive amount x, I keep the fractional part of its base-10 logarithm. Multiplying x by 10 leaves this fraction unchanged. Under Benford’s law, these positions are uniform over a full turn.</p>`+
       equation('u = log<sub>10</sub>(x) − ⌊log<sub>10</sub>(x)⌋<br>A<sub>k</sub> = |(1/n) ∑ e<sup>2πikuⱼ</sup>|')+
       `<h4>How I checked the actual filings</h4><p>In 2024, the Business Equipment first-digit test gave p = 0.458. I scanned 20 frequencies and compared the largest amplitude with simulated maxima under uniform log positions. The resulting p-value was about 0.031. After a Holm correction across 12 industries, it rose to about 0.371.</p>
       <p>I then fixed k at 12 for a follow-up on the same 523 issuers. Amplitude fell from 0.1024 in 2024 to 0.0147 in 2025. The 2025 targeted p-value was about 0.913. I recommended routine review.</p>`
   },
   notes:more('Why simulate the maximum?',`<p>Searching 20 frequencies creates 20 opportunities to find a large value. Repeating the whole search in each simulated sample accounts for that choice. The follow-up tested one previously chosen frequency, so it used a different reference distribution.</p>`)
 };
 const cases={insurance,credit,pricing,benford};
 function mount(host,id){
   const lab=cases[id];
   host.innerHTML=`<div class="lab"><div class="lab-intro"><p class="field">Interactive model</p><h2 id="case-title">${lab.title}</h2><p>${lab.prompt}</p></div>
     <p class="demo-source">${lab.source}</p>
     <form class="lab-inputs">${lab.controls}<button type="reset" class="reset-model">Reset</button></form>
     <div class="lab-result"></div>
     <div class="visually-hidden" role="status"></div>
     <div class="lab-notes">${lab.notes}</div>
     <p class="lab-credit">I built this teaching example with ChatGPT Codex. Project findings and sources appear in the overview.</p>
     <div class="end"><button class="btn primary" data-switch="overview">Project overview</button><button class="btn outline" data-dismiss>Close model</button></div>
   </div>`;
   const form=host.querySelector('form'),out=host.querySelector('.lab-result');
   function refresh(){
     const args=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
     for(const el of form.querySelectorAll('input[type="range"]')){
       const s=el.name==='shape'?Number(el.value).toFixed(1):el.value;
       el.previousElementSibling.value=s;
     }
     out.innerHTML=lab.render(args,window.matchMedia('(max-width:590px)').matches);
     host.querySelector('[role="status"]').textContent=Array.from(out.querySelectorAll('.stats div')).map(d=>d.firstElementChild.textContent+' '+d.lastElementChild.textContent).join(', ');
   }
   form.addEventListener('input',refresh);
   form.addEventListener('reset',()=>requestAnimationFrame(() => { if (form.isConnected) refresh() }));
   form.addEventListener('submit',e=>e.preventDefault());
   refresh();
   return refresh
 }
 return {mount,available:id=>Object.hasOwn(cases,id)};
})();
