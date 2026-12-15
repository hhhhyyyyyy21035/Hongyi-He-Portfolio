// Run from the repository with node tests/models.cjs. No dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const base = fs.existsSync(path.join(root,'models')) ? root : path.join(root,'dist');

function model(name) {
  const file = path.join(base, 'models', name.toLowerCase() + '-model.js');
  return vm.runInNewContext(fs.readFileSync(file,'utf8') + '\n' + name + 'Model', {}, {filename:file});
}
const close = (x,y,tol=1e-10) => assert.ok(Math.abs(x-y) < tol, x + ' differs from ' + y);
const sum = values => values.reduce((a,b)=>a+b,0);
const insurance = model('Insurance');
for (let lambda = 1; lambda <= 10; lambda++) {
  for (const alpha of [2.1, 2.5, 5]) {
    let last = 0;
    for (const level of [.9, .95, .99]) {
      const d = insurance.simulate(lambda,alpha,level);
      const k = Math.round((1-level) * 10000);
      assert.equal(d.losses.length,10000);
      assert.equal(d.tailCount,k);
      assert.equal(d.quantile,d.losses[9999-k]);
      close(d.tvar,sum(d.losses.slice(-k))/k);
      close(d.mean,sum(d.losses)/10000,1e-6);
      assert.ok(d.quantile >= last && d.tvar >= d.quantile);
      last = d.quantile;
      close(d.expected,10000 * lambda / (1-1/alpha),1e-7);
      // These tolerances apply to this fixed set of simulated scenarios.
      assert.ok(Math.abs(d.mean / d.expected - 1) < .05);
      assert.ok(Math.abs(d.fittedShape / alpha - 1) < .05);
    }
  }
}
console.log('Insurance passed 90 checks of scenario settings, tail losses and means.');

const credit = model('Credit');
const trained = credit.training();
assert.equal(trained.scores.length,300);
assert.ok(trained.residual < 1e-9);
for (const rows of [trained.scores,credit.small]) {
  const a = rows.filter(r=>r.y).map(r=>r.score);
  const b = rows.filter(r=>!r.y).map(r=>r.score);
  // Independently use pairwise ranks with half credit for ties and CDFs.
  const wins = sum(a.map(x=>sum(b.map(y=>x > y ? 1 : x === y ? 0.5 : 0))));
  const cdf = (values,x)=>values.filter(v=>v<=x).length/values.length;
  const curve = credit.curve(rows);
  close(curve.auc,wins/(a.length*b.length));
  close(curve.ks,Math.max(...rows.map(({score:x})=>Math.abs(cdf(a,x)-cdf(b,x)))));
  for (let t=0;t<=100;t++) {
    const {tp,fp,fn,tn} = credit.classify(rows,t);
    assert.equal(tp+fn,a.length);
    assert.equal(fp+tn,b.length);
    assert.equal(fn,a.filter(s=>s<t).length);
    assert.equal(tn,b.filter(s=>s<t).length);
  }
}
console.log('Credit passed both ranking checks and 101 cutoffs on each sample.');

const pricing = model('Pricing');
for (const include of [true,false]) {
  const d = pricing.fit(include);
  const events = d.all.filter(r=>include || !r.promo);
  assert.equal(d.n,include ? 27 : 20);
  assert.equal(d.reps,2000);
  close(sum(events.map(({x,y})=>x*(y-d.slope*x))),0);
  assert.ok(d.low < d.slope && d.slope < d.high);
  assert.equal(d.high < 0,include);
  assert.deepEqual(d,pricing.fit(include));
}
console.log('Pricing passed both slope checks and bootstrap reproducibility checks.');

const fourier = model('Fourier');
for (let balance=100;balance<=199;balance++) {
  for (let k=1;k<=20;k++) {
    // The mean of two unit vectors has length |cos(half the angle between them)|.
    const expected = Math.abs(Math.cos(Math.PI*k*Math.log10(balance/120)));
    close(fourier.pair(balance,k).amplitude,expected);
  }
}
console.log('Fourier passed all 2,000 balance and frequency combinations.');
