// Inline SVGs keep plots crisp. Labels and results also appear in HTML.
const Plots=(()=>{
 const ink='#182d51', blue='#2059c9', orange='#c34a1f', teal='#077871';
 const shape=(x,y,w,h,c,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const dot=(x,y,color,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white" stroke-width="1.3"/>`;
 const line=(x,y,x2,y2,c='#ccd9eb',width=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`;
 const note=(x,y,t,align='middle',c='#394c68')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${align}">${t}</text>`;
 const svg=(desc,w,h,body)=>`<svg class="plotted" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
 const points=(a,x,y)=>a.map(p=>x(p)+','+y(p)).join(' ');
 const legend=(items)=>'<div class="plot-key">'+items.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')+'</div>';

 function histogram(d,compact){
   const W=compact?330:610,H=compact?205:222;
   const count=compact?26:43,L=38,R=W-12,T=25,B=H-33;
   // Include the extreme observations in a final open bin.
   const step=Math.ceil((d.tvar*1.24)/((count-1)*1000))*1000;
   const bins=Array.from({length:count},()=>[0,0]);
   d.losses.forEach((v,i)=>bins[Math.min(count-1,Math.floor(v/step))][Number(i>=d.n-d.tailCount)]++);
   const peak=Math.max(...bins.map(([a,b])=>a+b)),max=Math.ceil(peak/200)*200;
   const dx=(R-L)/count, x=v=>L+v/step*dx, fy=v=>B-v*(B-T)/max;
   let a='';
   for(let i=0;i<=4;i++){
     const n=max/4*i;
     a+=line(L,fy(n),R,fy(n))+note(L-6,fy(n)+4,(n/100)+'%','end');
   }
   bins.forEach(([u,v],i)=>{
     a+=shape(L+i*dx+1,fy(u),dx-2,B-fy(u),blue);
     if(v)a+=shape(L+i*dx+1,fy(u+v),dx-2,Math.max(1,fy(u)-fy(u+v)),orange);
   });
   const tickCount=compact?3:5;
   for(let k=0;k<=tickCount;k++){
     const i=Math.round((count-1)*k/tickCount);
     const label=i===0?'$0':'$'+(i*step/1000)+'k'+(k===tickCount?'+':'');
     a+=note(L+i*dx+(k===tickCount?dx:0),B+21,label,k===tickCount?'end':'middle');
   }
   const split=x(d.quantile);
   a+=line(split,T-3,split,B,ink,1.6,'4 3')+note(split,T-10,'Cutoff','middle',ink);
   return svg('Annual loss distribution. The vertical line marks the loss cutoff. The final bin includes all higher losses.',W,H,a)+
    legend([[blue,'Years at or below cutoff'],[orange,'Worst '+d.tailCount.toLocaleString('en-US')+' years']])
 }

 function roc(curve,now){
   const x=n=>37+240*n,y=n=>216-198*n;
   let body='';
   for(let i=0;i<=4;i++){
     const n=i/4;
     body+=line(x(n),18,x(n),216)+line(37,y(n),277,y(n))+
       note(x(n),235,n*100+'%')+note(30,y(n)+4,n*100+'%','end');
   }
   const path=points(curve.pts,p=>x(p.fpr),p=>y(p.tpr));
   body+=`<polygon points="${path} 277,216" fill="#215bd417"/>`+line(37,216,277,18,'#6c7c96',1.4,'4 4')+
    `<polyline points="${path}" stroke="${blue}" stroke-width="2.7" stroke-linejoin="round" fill="none"/>`+
    line(x(now.fpr),y(now.tpr),x(now.fpr),216,orange,1.4,'3 3')+dot(x(now.fpr),y(now.tpr),orange,5.5)+
    note(37,11,'True positive rate','start',ink)+note(157,258,'False positive rate','middle',ink);
   return svg('ROC curve. The selected cutoff has '+(100*now.fpr).toFixed(1)+' percent false positives and '+(100*now.tpr).toFixed(1)+' percent true positives.',300,265,body)
 }

 function scatter(d,on,compact){
   const W=compact?320:610,H=compact?246:285;
   const x=v=>45+(v+10)*(W-69)/20,y=v=>H-47-(v+10)*(H-78)/30;
   let s=note(41,15,'Change in orders','start',ink);
   for(let j=-10;j<=20;j+=5){
     s+=line(x(-10),y(j),x(10),y(j),j===0?'#71829b':'#dae2ee')+
      note(35,y(j)+4,j+'%','end');
   }
   for(let j=-10;j<=10;j+=5){
     s+=line(x(j),y(-10),x(j),y(20),j===0?'#71829b':'#dae2ee')+
       note(x(j),H-27,j+'%')
   }
   s+=line(x(-10),y(-10*d.slope),x(10),y(10*d.slope),ink,2.5);
   d.all.forEach(p=>{
     if(!p.promo)s+=dot(x(p.x),y(p.y),blue,4.65);
     else s+=`<path d="M0,-6L6,0L0,6L-6,0Z" transform="translate(${x(p.x)},${y(p.y)})" stroke="${on?orange:'#9ca9bf'}" fill="${on?orange:'#fff'}"/>`;
   });
   s+=note(x(0),H-5,'Price change','middle',ink);
   return svg('Changes in orders against price changes with an estimated slope of '+d.slope.toFixed(2)+'.',W,H,s)+
      legend([[blue,'Regular event'],[on?orange:'#9ca9bf',on?'Promotion':'Promotion excluded'],[ink,'Fitted line']])
 }

 function phase(d,second){
   const x=p=>130+94*p.x,y=p=>119-94*p.y;
   let s=`<circle cx="130" cy="119" r="94" fill="#f7faff" stroke="#b9cbe4" stroke-width="1.4"/>`;
   for(let j=0;j<24;j++){
     const a=j*Math.PI/12;
     const u=Math.cos(a),v=Math.sin(a);
     s+=line(130+90*u,119+90*v,130+94*u,119+94*v,'#9aafcb');
   }
   s+=line(27,119,233,119)+line(130,16,130,222)+line(x(d.a),y(d.a),x(d.b),y(d.b),'#91a1b7',1.5,'5 4');
   for(const [p,c] of [[d.a,blue],[d.b,orange],[d.mean,teal]])
    s+=line(130,119,x(p),y(p),c,p===d.mean?4:2.1)+dot(x(p),y(p),c,5);
   s+=dot(130,119,ink,3)+note(130,13,'¼ turn')+note(240,123,'0')+note(17,123,'½')+note(130,236,'¾ turn');
   return svg('Two unit vectors. The length of their average is '+d.amplitude.toFixed(3),260,244,s)+
     legend([[blue,'$120'],[orange,'$'+second],[teal,'Mean']])
 }
 return {histogram,roc,scatter,phase};
})();
