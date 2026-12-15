// A small teaching dataset for the index in our 2023 MCM/ICM report, §5.2.
// Every series spans a nonzero range, including at both slider limits.
const GreenGDPModel = (() => {
  const sum = xs => xs.reduce((a,b) => a+b, 0);
  function indicator(values, lowerIsBetter = false) {
    const lo = Math.min(...values), hi = Math.max(...values);
    const z = values.map(x => (lowerIsBetter ? hi-x : x-lo)/(hi-lo));
    // Eq. 11 uses the L2 norm. The entropy probabilities instead sum to 1.
    const norm = Math.hypot(...z);
    const r = z.map(x => x/norm), n = r.length;
    const total = sum(r), mean = total/n;
    const cv = Math.sqrt(sum(r.map(x => (x-mean)**2))/n)/mean;
    const p = r.map(x => x/total);
    const entropy = -sum(p.map(x => x === 0 ? 0 : x*Math.log(x)))/Math.log(n);
    return { r, cv, entropy };
  }
  function evaluate(forest, pollution) {
    const indicators = [
      indicator([30, 36, 40, 38, 34, forest]),
      indicator([28, 18, 8, 13, 16, pollution], true),
      indicator([6, 6.5, 7, 8, 7.2, 7.2])
    ];
    const totalCV = sum(indicators.map(d => d.cv));
    const totalGap = sum(indicators.map(d => 1-d.entropy));
    const byCV = indicators.map(d => d.cv/totalCV);
    const byEntropy = indicators.map(d => (1-d.entropy)/totalGap);
    const weights = byCV.map((w,i) => .5*(w+byEntropy[i]));
    // Compare both years with the same six-year scale and weights.
    const score = i => sum(indicators.map((d,j) => weights[j]*d.r[i]));
    return {weights, byCV, byEntropy, before:score(4), after:score(5)};
  }
  return {evaluate};
})();

const GreenGDPLab = ({range, numbers, equation, answer, more}) => {
  const pct = x => (100*x).toFixed(1)+'%';
  const bar = (name, label, weight, color) =>
    `<div class="row"><div class="labels"><span>${name} <small>${label}</small></span><b translate="no">${pct(weight)}</b></div>
      <div class="track" aria-hidden="true"><i style="width:${100*weight}%;background:${color}"></i></div></div>`;
  function explain(forest, pollution, improved) {
    if (forest>34 && pollution>16) return improved
      ? 'More forest cover lifted the score even as air pollution rose. I’d check air quality separately before calling this progress.'
      : 'Air pollution rose enough to outweigh the gain in forest cover. I’d look at the source of the pollution first.';
    if (forest<34 && pollution<16) return improved
      ? 'Cleaner air lifted the score despite forest loss. I’d check land use before calling this progress.'
      : 'The loss of forest cover outweighed the cleaner air. I’d look at where the forest was lost.';
    if (forest===34 && pollution===16) return 'All three indicators match last year. Raise forest cover and pollution together to see how one change can hide the other.';
    if (forest===34) return pollution<16
      ? 'Cleaner air accounts for the gain. Forest cover and water quality stayed the same.'
      : 'Higher air pollution accounts for the drop. Forest cover and water quality stayed the same.';
    if (pollution===16) return forest>34
      ? 'More forest cover accounts for the gain. Air and water quality stayed the same.'
      : 'Forest loss accounts for the drop. Air and water quality stayed the same.';
    return improved
      ? 'Forest cover grew and the air got cleaner. Both changes lifted the score.'
      : 'Forest cover shrank and the air got dirtier. Both changes pushed the score down.';
  }
  return {
    title:'Can the environmental score rise while the air gets dirtier?',
    source:'Green GDP · Six fictional years',
    controls:range('forest','Forest cover (%)',30,40,1,39)+
      range('pollution','Air pollution (PM2.5, µg/m³)',8,28,1,21),
    methods:'How I combined the three indicators',
    render({forest,pollution}){
      const {weights,byCV,byEntropy,before,after} = GreenGDPModel.evaluate(forest,pollution);
      const trend = before===after ? `stayed at <b>${after.toFixed(3)}</b>` :
        `${after>before?'rose':'fell'} from <b>${before.toFixed(3)}</b> to <b>${after.toFixed(3)}</b>`;
      return {
        takeaway:answer(`The environmental score ${trend} in the final year.`, explain(forest,pollution,after>before)),
        visual:`<div class="plot credit-bars"><div class="labels" style="margin-bottom:1rem"><b>Year 5 to year 6</b><b>Weight</b></div>`+
          bar('Forest cover',`34% to ${forest}%`,weights[0],'#10776e')+
          bar('Air pollution',`16 to ${pollution} µg/m³`,weights[1],'#c34a1f')+
          bar('Oxygen in water','7.2 mg/L both years',weights[2],'#2059be')+
          '<p>The bars show how much each measure counts toward the score. Changing year 6 recalculates the weights for all six years, so the year 5 score can move too.</p></div>',
        technical:numbers(['Forest by entropy',pct(byEntropy[0])],['Forest by CV',pct(byCV[0])],['Final forest weight',pct(weights[0])])+
          '<p>I put each measure on a scale where higher is better. More forest and more dissolved oxygen raise the score. Higher particle pollution lowers it. I scaled each series from 0 to 1, then divided each reading by the square root of the sum of its series’ squared values.</p>'+
          equation('rᵢⱼ = zᵢⱼ / √(∑ᵢ zᵢⱼ²)<br>pᵢⱼ = rᵢⱼ / ∑ᵢ rᵢⱼ')+
          '<p>For each indicator <i>j</i>, year <i>i</i> contributes a share <i>p</i> of the six-year total. Entropy falls when those shares are uneven. The coefficient of variation (CV) measures spread relative to the mean.</p>'+
          equation('eⱼ = −∑ᵢ pᵢⱼ ln(pᵢⱼ) / ln(6)<br>CVⱼ = σⱼ / μⱼ')+
          '<p>I average the weights from the two methods, then add up the weighted readings for each year. Greater variation earns more weight, even if a steadier measure matters more to policymakers.</p>'+
          equation('wⱼ = ½ [(1 − eⱼ) / ∑ₖ(1 − eₖ)<br>+ CVⱼ / ∑ₖ CVₖ]<br>Scoreᵢ = ∑ⱼ wⱼ rᵢⱼ')
      };
    },
    notes:more('How this compares with our study',
      '<p>Our 2023 team report used eight indicators over nearly 40 years. Carbon dioxide carried 27.48% of the weight and forest cover 24.80% (Table 3). This example uses three invented series to illustrate the weighting method in Section 5.2. Its scores are separate from our ten-year projections.</p>'+
      '<p>Green GDP deducts the cost of resource depletion and pollution from economic output. We used the environmental score to compare the consequences of different growth scenarios.</p>')
  };
};
