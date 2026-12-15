// Fractional log positions are unchanged by multiplication by a power of ten.
const FourierModel=(()=>{
  function vector(amount,k){
    const logged=Math.log10(amount);
    const u=logged-Math.floor(logged), theta=2*Math.PI*k*u;
    return {u,x:Math.cos(theta),y:Math.sin(theta)};
  }
  function pair(second,k){
    const a=vector(120,k), b=vector(second,k);
    const mean={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    return {a,b,mean,amplitude:Math.hypot(mean.x,mean.y)};
  }
  return {pair};
})();
