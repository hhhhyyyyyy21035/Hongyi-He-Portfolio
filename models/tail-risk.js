// A separate teaching scenario. The thesis used monthly maxima, not this series.
const TailRiskLab = ({range,choice,numbers,equation,answer,more}) => {
  const xi = 0.18, count = 120, first = 16, last = 52;
  const usd = v => '$' + Math.round(v).toLocaleString('en-US');
  const avg = xs => xs.reduce((sum,x)=>sum+x,0)/xs.length;
  let seed = 43215;
  const draw = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  // A temporary change in claim severity, peaking in week 32.
  const claims = Array.from({length:last * count}, (_,i)=>{
    const week = Math.floor(i/count)+1;
    const scale = 3000*(1+0.85*Math.exp(-0.5*((week-32)/4)**2));
    return 4000 + scale * Math.expm1(-xi * Math.log(draw())) / xi;
  });
  const quantile = xs => [...xs].sort((a,b)=>a-b)[Math.ceil(.9*xs.length)-1];

  // One-sided local linear regression. Fit the last five rolling thresholds
  // against their ages and evaluate the fitted line at age zero.
  function smooth(recent) {
    let s0=0,s1=0,s2=0,v0=0,v1=0;
    recent.forEach((u,i)=>{
      const t=recent.length-1-i, w=(1-(t/recent.length)**3)**3;
      s0+=w; s1+=w*t; s2+=w*t*t; v0+=w*u; v1+=w*t*u;
    });
    return (s2*v0-s1*v1)/(s0*s2-s1*s1);
  }
  function fit(sample,u) {
    const excess=sample.filter(x=>x>u).map(x=>x-u);
    // Conditional MLE of scale for known positive shape. The score changes
    // sign exactly once between zero and (1+xi) times the mean excess.
    let lo=0, hi=(1+xi)*avg(excess);
    for(let i=0;i<36;i++) {
      const mid=(lo+hi)/2;
      let score=0;
      for(const y of excess) score+=(1+xi)*y/(mid+xi*y);
      if(score>excess.length) lo=mid;
      else hi=mid;
    }
    return {u,beta:(lo+hi)/2,prob:excess.length/sample.length,n:excess.length};
  }
  function risk({u,beta,prob},level) {
    const tail=(100-level)/100;
    if(prob<tail) throw Error('Requested risk level falls below the fitted tail.');
    const cutoff=u+beta*Math.expm1(xi*Math.log(prob/tail))/xi;
    return {cutoff,loss:cutoff+(beta+xi*(cutoff-u))/(1-xi)};
  }
  const baseline=fit(claims,quantile(claims));
  const cache=new Map();
  function series(lookback) {
    if(!cache.has(lookback)) {
      const recent=[],rows=[];
      for(let week=first-4;week<=last;week++) {
        const xs=claims.slice((week-lookback)*count,week*count);
        const raw=quantile(xs);
        recent.push(raw);
        if(week>=first) rows.push({week,raw,...fit(xs,smooth(recent.slice(-5)))});
      }
      cache.set(lookback,rows);
    }
    return cache.get(lookback);
  }

  // Keep the vertical scale stable as the reader changes the window.
  function chart({title,week,values,fixed,ticks,raw,small}) {
    const w=small?292:600, h=small?213:243, left=44, right=w-14, bottom=h-27;
    const teal='#09766c', blue='#244aa0', orange='#b34719';
    const x=i=>left+(right-left)*i/(values.length-1);
    const y=v=>bottom-(bottom-32)*(v-ticks[0])/(ticks.at(-1)-ticks[0]);
    const pos=week-first;
    const path=a=>a.map((v,i)=>x(i).toFixed(2)+','+y(v).toFixed(2)).join(' ');
    const text=(x,y,label,anchor='middle',fill='#33425b')=>
      `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}">${label}</text>`;
    const fixedY=y(fixed);
    let body=text(1,14,title,'start','#142e52');
    for(const t of ticks) {
      body+=`<path d="M${left} ${y(t)} H${right}" stroke="#dbe4ef"/>`+text(left-6,y(t)+4,'$'+t/1000+'k','end');
    }
    body+=`<rect x="${x(pos)-5}" y="25" width="10" height="${bottom-25}" rx="4" fill="#fef0df"/>
      <path d="M${left} ${fixedY} H${right}" stroke="${blue}" stroke-width="2" stroke-dasharray="5 4"/>`;
    if(raw) body+=`<polyline points="${path(raw)}" stroke="#92a0b6" stroke-width="1.7" fill="none"/>`;
    else body+=`<polygon points="${left},${fixedY} ${path(values)} ${right},${fixedY}" fill="${teal}" fill-opacity=".09"/>`;
    body+=`<polyline points="${path(values)}" stroke="${teal}" stroke-width="2.8" stroke-linejoin="round" fill="none"/>
      <path d="M${x(pos)} 26 V${bottom}" stroke="${orange}" stroke-width="1.3" stroke-dasharray="3 3"/>
      <circle cx="${x(pos)}" cy="${fixedY}" r="4" fill="${blue}" stroke="white" stroke-width="1.5"/>
      <circle cx="${x(pos)}" cy="${y(values[pos])}" r="5" fill="${orange}" stroke="white" stroke-width="1.5"/>`;
    for(let i=0;i<values.length;i+=small?9:6) body+=text(x(i),h-5,i+first);
    const key=(color,label)=>`<span><i style="background:${color}"></i>${label}</span>`;
    return `<svg class="plotted" role="img" viewBox="0 0 ${w} ${h}" aria-label="${title}. Week ${week}. Updated ${usd(values[pos])}, fixed ${usd(fixed)}.">${body}</svg>
      <div class="plot-key">${key(teal,raw?'Smoothed':'Updated')}${key(blue,'Fixed')}${raw?key('#92a0b6','Rolling'):''}${key(orange,'Week '+week)}</div>`;
  }

  return {
    title:'What if large claims get more expensive?',
    source:'Insurance · Simulated claims over 52 weeks',
    controls:range('week','Week',first,last,1,36)+range('lookback','Weeks of recent data',4,12,1,6)+
      choice('level','Largest claims',[[95,'5%'],[99,'1%']],99),
    methods:'How the threshold changes',
    render({week,lookback,level},small) {
      const rows=series(lookback), row=rows[week-first];
      const updated=rows.map(d=>risk(d,level)), now=updated[week-first], fixed=risk(baseline,level);
      const diff=now.loss-fixed.loss, share=(100-level)+'%';
      const comparison=Math.abs(diff/fixed.loss)<.001?'nearly equal to':
        (100*Math.abs(diff/fixed.loss)).toFixed(1)+'% '+(diff>0?'above':'below');
      return {
        takeaway:answer(`In week ${week}, the updated model puts the average of the largest ${share} of claims at <b>${usd(now.loss)}</b>. That’s <b>${comparison}</b> the fixed estimate of ${usd(fixed.loss)}.`,
          `The insurer can use the gap to decide when to review reserves. A longer window gives older claims more influence.`),
        visual:'<div class="plot">'+chart({
          title:'Average of the largest '+share+' by week',week,small,
          values:updated.map(d=>d.loss),fixed:fixed.loss,
          ticks:level===99?[20000,35000,50000,65000,80000]:[15000,23000,31000,39000,47000]
        })+`<p>Claims grow more expensive around week 32 in this simulation. The green line uses the latest ${lookback} weeks to fit the tail. The dashed line uses the full year.</p></div>`,
        technical:`<p>Each week I find the 90th percentile of recent claims. I smooth the last five cutoffs with a locally weighted line (LOESS), using only information available by that week.</p>
          <div class="plot" style="margin-top:1rem">${chart({
            title:'Large-claim threshold by week',week,small,values:rows.map(d=>d.u),
            fixed:baseline.u,raw:rows.map(d=>d.raw),ticks:[10000,13500,17000,20500,24000]
          })}</div>
          <p>In week ${week}, smoothing moves the cutoff from ${usd(row.raw)} to ${usd(row.u)}. I fit a generalized Pareto distribution to the amounts by which ${row.n} of ${lookback*count} claims exceed that threshold.</p>
          <h4>How severe are the largest claims?</h4>`+
          numbers(['Threshold',usd(row.u)],[level+'% VaR',usd(now.cutoff)],[level+'% TVaR',usd(now.loss)])+
          `<p>Value at risk (VaR) marks where the largest ${share} begin. Tail value at risk (TVaR) is their estimated average. The lower threshold tells me where to start fitting the model.</p>
          <p>For confidence q = ${level/100}, u is the smoothed threshold and p is the share above it (${(row.prob*100).toFixed(2)}%). I hold the shape ξ at ${xi} and estimate the scale β (${usd(row.beta)}) by maximum likelihood.</p>`+
          equation('VaR<sub>q</sub> = u + (β / ξ) [(p / (1 − q))<sup>ξ</sup> − 1]<br>TVaR<sub>q</sub> = VaR<sub>q</sub> + [β + ξ(VaR<sub>q</sub> − u)] / (1 − ξ)'),
      };
    },
    notes:more('What this example can show',
      '<p>I simulated 120 individual claims each week and increased their severity temporarily. Both models use the same claims. The fixed estimate uses the entire year in hindsight. A gap shows how sensitive the estimates are to recent losses. It cannot tell us which forecast would be more accurate.</p>'+
      '<p>My thesis studied the largest claim in each month over ten simulated years. I estimated both the shape and scale and skipped windows with too few extreme claims. The overview shows the original results from Table 4.6.</p>')
  };
};
