// Run with node tests/green-gdp.cjs. This tests the fictional demonstration only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname,'..','models','green-gdp.js');
const {GreenGDPModel,GreenGDPLab} = vm.runInNewContext(
  fs.readFileSync(file,'utf8')+'\n({GreenGDPModel, GreenGDPLab})', {}, {filename:file});
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-12, a+' differs from '+b);
const total = v => v.reduce((a,b) => a+b,0);
const text = (...args) => args.join(' ');
const lab = GreenGDPLab({range:text, numbers:text, equation:text, answer:text, more:text});
for(let forest=30; forest<=40; forest++){
  for(let pollution=8; pollution<=28; pollution++){
    // Shift and orient each column. Scale factors cancel after normalization.
    const cols = [[0,6,10,8,4,forest-30],[0,10,20,15,12,28-pollution],[0,5,10,20,12,12]];
    const norm = col => Math.sqrt(total(col.map(x => x*x)));
    const cv = cols.map(col => Math.sqrt(6*(norm(col)/total(col))**2-1));
    // Independent calculation of 1 − entropy as divergence from equal shares.
    const gap = cols.map(col => total(col.filter(x=>x>0).map(x =>
      (x/total(col))*Math.log(6*x/total(col)))) / Math.log(6));
    const weights = cv.map((v,i) => (v/total(cv)+gap[i]/total(gap))/2);
    const score = t => total(cols.map((col,i) => weights[i]*col[t]/norm(col)));
    const d = GreenGDPModel.evaluate(forest,pollution);
    close(total(d.weights),1);
    weights.forEach((w,i) => {
      close(d.byCV[i],cv[i]/total(cv));
      close(d.byEntropy[i],gap[i]/total(gap));
      close(d.weights[i],w);
    });
    close(d.before,score(4));
    close(d.after,score(5));
    const result = lab.render({forest,pollution});
    assert.doesNotMatch(Object.values(result).join(''), /undefined|NaN|Infinity/);
    assert.ok(result.takeaway.includes(d.before.toFixed(3)));
    assert.ok(result.takeaway.includes(d.after.toFixed(3)));
    assert.ok(result.takeaway.includes(score(4)===score(5)?'stayed':score(5)>score(4)?'rose':'fell'));
    weights.forEach(w => assert.ok(result.visual.includes((w*100).toFixed(1)+'%')));
  }
}
const initial = GreenGDPModel.evaluate(39,21);
close(initial.before,0.3542333324902611);
close(initial.after,0.3895618897710126);
assert.ok(GreenGDPModel.evaluate(39,28).after < initial.after);
console.log('Green GDP passed all 231 combinations of forest cover and air pollution.');
