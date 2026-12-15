// A small, fully synthetic development set and a disjoint synthetic test set.
// The 12-account scorecard in the overview is a separate hand-built example.
const CreditModel = (() => {
  const small = [9,14,18,27,33,40,49,55,61,73,82,93]
    .map(score=>({score, y:[33,55,73,93].includes(score)?1:0}));
  const logistic = x => 1/(1+Math.exp(-x));
  function sample(){
    let seed=20261215;
    const rand=()=> (seed=seed*48271%2147483647)/2147483647;
    return Array.from({length:1200},()=>{
      const arrears=Math.floor(4*rand()), usage=Math.floor(4*rand());
      const p=logistic(-3.8+.92*arrears+.63*usage);
      return {arrears,usage,y:Number(rand()<p)};
    });
  }
  // Positive values indicate buckets overrepresented among higher-risk cases.
  // A half count on each cell prevents undefined logarithms.
  function weights(rows,key){
    const pos=rows.reduce((a,b)=>a+b.y,0);
    return Array.from({length:4},(_,bucket)=>{
      const records=rows.filter(r=>r[key]===bucket);
      const n=records.reduce((a,b)=>a+b.y,0);
      return Math.log(((n+.5)/(pos+2))/((records.length-n+.5)/(rows.length-pos+2)));
    });
  }
  const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0);
  function fit(){
    const data=sample(), train=data.slice(0,900), test=data.slice(900);
    const a=weights(train,'arrears'), b=weights(train,'usage');
    const features=r=>[1,a[r.arrears],b[r.usage]];
    const rows=train.map(r=>({x:features(r),y:r.y}));
    // Full batch ascent on the mean Bernoulli log likelihood.
    const coef=[0,0,0];
    let residual=Infinity;
    for(let step=0;step<1600;step++){
      const gradient=[0,0,0];
      for(const {x,y} of rows){
        const err=y-logistic(dot(coef,x));
        for(let i=0;i<3;i++)gradient[i]+=x[i]*err/rows.length;
      }
      residual=Math.max(...gradient.map(Math.abs));
      if(residual<1e-10)break;
      for(let i=0;i<3;i++)coef[i]+=gradient[i];
    }
    const scores=test.map(r=>({score:100*logistic(dot(coef,features(r))),y:r.y}));
    return {coef, scores, a,b,residual};
  }
  function classify(rows,cutoff){
    let tp=0,fp=0,tn=0,fn=0;
    for (const {score,y} of rows){
      if(score>=cutoff){if(y)tp++;else fp++;}
      else {if(y)fn++;else tn++;}
    }
    return {tp,fp,tn,fn, tpr:tp/(tp+fn), fpr:fp/(fp+tn)};
  }
  function curve(rows){
    const thresholds=[Infinity,...new Set(rows.map(r=>r.score).sort((a,b)=>b-a))];
    const pts=thresholds.map(t=>classify(rows,t));
    let auc=0;
    for(let i=1;i<pts.length;i++){
      const p=pts[i-1],q=pts[i];
      auc+=(q.fpr-p.fpr)*(q.tpr+p.tpr)/2;
    }
    const ks=Math.max(...pts.map(p=>Math.abs(p.tpr-p.fpr)));
    return {pts,auc,ks};
  }
  let fitted;
  return {small,classify,curve,training:()=>fitted??(fitted=fit())};
})();
