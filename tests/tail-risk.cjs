// Run with node tests/tail-risk.cjs. No DOM or third-party packages are needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.resolve(__dirname, '../models/tail-risk.js');
const build = vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nTailRiskLab', {}, {filename:file});
const format = (...args) => args.join(' ');
const lab = build({range:format,choice:format,answer:format,equation:format,more:format,numbers:format});
const initial = {week:36,lookback:6,level:99};
const sample = lab.render(initial,false);
assert.match(sample.takeaway,/\$68,556/);
assert.match(sample.takeaway,/62.2% above/);
assert.match(sample.technical,/\$49,804/);
assert.match(lab.source,/simulated/i);
assert.match(lab.notes,/thesis/);
const cash = s => Number(s.replace(/[^0-9]/g,''));
let checks = 0;
for(let lookback=4;lookback<=12;lookback++){
  for(let week=16;week<=52;week++){
    let last;
    for (const level of [95,99]){
      const settings={week,lookback,level};
      const display=lab.render(settings,false), mobile=lab.render(settings,true);
      assert.equal(display.takeaway,mobile.takeaway);
      assert.notEqual(display.visual,mobile.visual);
      for(const view of [display,mobile]){
        assert.doesNotMatch(JSON.stringify(view),/undefined|NaN|Infinity/);
        for(const plot of [view.visual,view.technical]){
          assert.match(plot,/<svg[^>]*role="img"/);
          const [,width,height]=plot.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
          for(const [,x,y] of plot.matchAll(/(\d+\.\d+),(\d+\.\d+)/g)){
            assert.ok(+x<=width && +y<=height);
          }
        }
      }
      const match=display.technical.match(/Threshold,(\$[\d,]+) \d+% VaR,(\$[\d,]+) \d+% TVaR,(\$[\d,]+)/);
      const [u,v,t]=match.slice(1).map(cash);
      const n=Number(display.technical.match(/which (\d+) of /)[1]);
      const p=n/(lookback*120);
      assert.ok(p>.05 && p<.15);
      assert.ok(u<v && v<t);
      const beta=cash(display.technical.match(/β \((\$[\d,]+)\)/)[1]);
      // Recover survival and conditional mean independently from the rounded display.
      const xi=.18;
      const survival=p*(1+xi*(v-u)/beta)**(-1/xi);
      assert.ok(Math.abs(survival-(1-level/100))<.00005);
      assert.ok(Math.abs(t-(v+beta-xi*u)/(1-xi))<2);
      if(last) assert.ok(last.u===u && last.v<v && last.t<t);
      last={u,v,t};
      assert.ok(display.takeaway.includes(match[3]));
      assert.ok(display.takeaway.includes(level===99?'$42,258':'$26,806'));
      checks++;
    }
  }
}
assert.deepEqual(lab.render(initial,false),sample);
console.log('Tail risk passed',checks,'scenarios, both chart sizes and reset reproducibility.');
