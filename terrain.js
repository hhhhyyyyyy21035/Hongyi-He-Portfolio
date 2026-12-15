// A decorative landscape made from a stack of sampled curves.
(()=>{
 const canvas=document.getElementById('landscape');
 const ctx=canvas.getContext('2d');
 const {exp,sin,cos,PI}=Math;
 const bell=(x,w)=>exp(-x*x/(w*w));
 let frame=0;
 function paint(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const small=window.matchMedia('(max-width:750px)').matches;
   const dpr=Math.min(window.devicePixelRatio||1,2.5);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   const width=small?w*1.46:Math.min(w,1880), H=h;
   ctx.setTransform(dpr,0,0,dpr,(w-width)*dpr,0);
   const start=small?.28:.29;
   function line(x,y,x2,y2,clr,weight=1){
     ctx.strokeStyle=clr;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
   }
   function circle(x,y,r,clr){
     ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fillStyle=clr;ctx.fill();
   }
   // Sunset disc and the fine registration grid of a plotted surface.
   const grid=Math.max(36,Math.min(62,width/23)), sx=width*.815, sy=H*.335;
   let sky=ctx.createRadialGradient(sx,sy,0,sx,sy,width*.38);
   sky.addColorStop(0,'#cadffc');sky.addColorStop(1,'#d2e7fe00');
   ctx.fillStyle=sky;ctx.fillRect(start*width,0,width,H);
   for(let i=-14;i<7;i++){
     const x=sx+grid*i;
     line(x,0,x,h,'#5280be20',.7);
     for(let j=-7;j<12;j++){
       let y=sy+grid*j;
       if(i===-14)line(start*width,y,width,y,'#5280be20',.7);
       if((j+1)%3===0&&i%3===0){
         line(x-3.5,y,x+3.5,y,'#5887bd69',.8);line(x,y-3.5,x,y+3.5,'#5887bd69',.8)
       }
     }
   }
   const sr=Math.min(H*.169,width*.074);
   let sun=ctx.createLinearGradient(0,sy-sr,0,sy+sr);
   sun.addColorStop(0,'#ff8658');sun.addColorStop(1,'#ffbc82');
   circle(sx,sy,sr,sun);
   ctx.save();ctx.clip();
   for(let y=sy-sr;y<sy+sr;y+=3.2)line(sx-sr,y,sx+sr,y,'#fff0d060',.72);
   ctx.restore();
   // Each row is continuous. Hidden lines are removed by the next row.
   function profile(x,z){
     const f=x+.048*sin(5.4*z+10*x)+.019*sin(18*x-7*z);
     const p=.60*bell(f-.687-.045*z,.093)*bell(z-.33,.245);
     const q=.44*bell(f-.927,.088)*bell(z-.51,.28);
     const r=.245*bell(x-.531+.095*z,.082)*bell(z-.52,.225);
     const near=.26*bell(f-.82-.11*z,.177)*bell(z-.9,.30);
     return .725+.51*z-p-q-r-near+.044*sin(24*x-7*z)+.027*cos(32*x+11*z)+.032*sin(14*x+7*z);
   }
   function ridge(x,j){return (.63+.061*j)-.17*bell(x-.86+.08*j,.18)-.09*bell(x-.62-.03*j,.075)+.055*sin(26*x+1.1*j)+.028*cos(46*x+j*.82)+.011*sin(96*x-j*.45)}
   for(let j=0;j<21;j++){
     ctx.beginPath();ctx.moveTo(width*start,H);
     for(let i=start;i<1.01;i+=.002)ctx.lineTo(i*width,H*ridge(i,j*.18));
     ctx.lineTo(width,H);ctx.closePath();ctx.fillStyle='#e4effc';ctx.fill();
     ctx.strokeStyle='rgba(64,119,204,'+(.19+j*.015)+')';ctx.lineWidth=.84;ctx.stroke()
   }
   const rows=small?89:118;
   const columns=Math.min(470,Math.round(width*.34));
   const bottom=Array(columns+1);
   const curveX=i=>start+(1.01-start)*i/columns;
   for(let row=0;row<=rows;row++){
     let z=row/rows;
     let ink=ctx.createLinearGradient(0,0,0,H);
     ink.addColorStop(0,'#498ff3');ink.addColorStop(.46,'#2668dc');ink.addColorStop(.85,'#123fae');ink.addColorStop(1,'#092a86');
     const edge=[];
     ctx.beginPath();
     for(let i=0;i<=columns;i++){
       let x=curveX(i),y=profile(x,z)*H;
       edge.push(y);ctx.lineTo(width*x,y);
     }
     ctx.lineTo(width*1.01,H*1.4);ctx.lineTo(width*start,H*1.4);ctx.closePath();
     ctx.fillStyle=ink;ctx.fill();
     if(row>0){
       ctx.beginPath();
       for(let i=0;i<=columns;i+=2){
         let x=width*curveX(i);ctx.moveTo(x,bottom[i]);ctx.lineTo(x,edge[i]);
       }
       ctx.lineWidth=.6;ctx.strokeStyle='rgba(221,240,255,'+(.33-.17*z)+')';ctx.stroke();
     }
     ctx.beginPath();
     for(let i=0;i<=columns;i++){ctx.lineTo(width*curveX(i),edge[i]);bottom[i]=edge[i]}
     ctx.strokeStyle='rgba(236,248,255,'+(.97-.63*z)+')';
     ctx.lineWidth=small?.83:1.1;ctx.stroke();
     if(row%2===0){
       for(let i=0;i<=columns;i+=3)circle(width*curveX(i),edge[i],.82,'#d0e8ffcc');
     }
   }
   let fade=ctx.createLinearGradient((small?.26:.33)*width,0,(small?.53:.655)*width,0);
   fade.addColorStop(0,'#fafaf8');fade.addColorStop(.28,'#fafaf8f8');fade.addColorStop(.56,'#f9faf9b5');fade.addColorStop(1,'#f9faf900');
   ctx.fillStyle=fade;ctx.fillRect(0,0,width,H);
   const horizon=ctx.createLinearGradient(0,0,0,H*.3);
   horizon.addColorStop(0,'#f5f8fc90');horizon.addColorStop(1,'#f5f8fc00');
   ctx.fillStyle=horizon;ctx.fillRect(width*start,0,width,H*.32);
   if(!small){
     const blend=ctx.createLinearGradient(width*.29,0,width*.36,0);
     blend.addColorStop(0,'#fbfaf7');blend.addColorStop(1,'#fbfaf700');
     ctx.fillStyle=blend;ctx.fillRect(0,0,width*.37,H);
   }
 }
 new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}).observe(canvas)
})();
