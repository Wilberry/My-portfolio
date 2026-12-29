/* Locally rendered three-dimensional fountain pen; no assets or external libraries.
   Each lathed section is a mesh of faces in x/y/z. The camera projects and depth-sorts it. */
(() => {
 const body=document.querySelector('.pen-body');if(!body)return;
 const canvas=document.createElement('canvas');canvas.width=132;canvas.height=660;canvas.className='pen-mesh';canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');if(!ctx)return;
 const faces=[],N=32,ink=[31,43,79],gold=[195,158,83],dark=[17,22,38];
 function ring(y,rx,rz,a){return [Math.cos(a)*rx,y,Math.sin(a)*rz];}
 function lathe(profile,material){
  for(let j=0;j<profile.length-1;j++){const one=profile[j],two=profile[j+1];for(let i=0;i<N;i++){
   const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,mid=(a+b)/2;
   faces.push({v:[ring(...one,a),ring(...two,a),ring(...two,b),ring(...one,b)],n:[Math.cos(mid),0,Math.sin(mid)],material});
  }}
 }
 lathe([[0,.5,.5],[2,6.5,6.5],[6,10.3,10.3],[12,12.1,12.1],[17,12.6,12.6]],ink);
 lathe([[17,12.7,12.7],[20,12.7,12.7]],gold);
 lathe([[20,12.7,12.7],[114,12.1,12.1],[119,11.8,11.8]],ink);
 lathe([[119,12.1,12.1],[123,12.1,12.1]],gold);
 lathe([[123,11.8,11.8],[132,10.7,10.7],[140,8.5,8.5]],ink);
 lathe([[140,8.5,8.5],[146,7.7,7.7],[164,6.8,6.8],[170,7.3,7.3]],dark);
 lathe([[169,7.5,7.5],[173,7.5,7.5]],gold);
 lathe([[173,6.8,2.4],[180,8.6,2.2],[188,9.8,1.9],[201,5.8,1.2],[213,2.0,.5],[219,.12,.12]],gold);
 // Raised decorative clip: a small, curved metal bar sitting on the barrel.
 function clipBox(y1,y2,x1,x2,z1,z2){
  const v=[[x1,y1,z1],[x2,y1,z1],[x2,y2,z1],[x1,y2,z1],[x1,y1,z2],[x2,y1,z2],[x2,y2,z2],[x1,y2,z2]];
  for(const [idx,n] of [[[0,1,2,3],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,5,6,2],[1,0,0]],[[0,1,5,4],[0,-1,0]],[[3,2,6,7],[0,1,0]]])faces.push({v:idx.map(i=>v[i]),n,material:gold});
 }
 clipBox(22,63,-5.8,-2.8,12,14.1);clipBox(22,27,-6.2,-2.4,12,15);
 let last=null;function draw(angle){
  if(last!==null&&Math.abs(last-angle)<.018)return;last=angle;
  const c=Math.cos(angle),s=Math.sin(angle);
  const rotate=v=>[v[0]*c+v[2]*s,v[1],v[2]*c-v[0]*s];
  const project=v=>{const k=1+v[2]/500;return[22+v[0]*k,219+(v[1]-219)*k];};
  const lit=faces.map(f=>{const v=f.v.map(rotate),n=rotate(f.n),z=v.reduce((a,b)=>a+b[2],0)/v.length;return{v,n,z,m:f.material};}).sort((a,b)=>a.z-b.z);
  ctx.setTransform(3,0,0,3,0,0);ctx.clearRect(0,0,44,220);
  for(const f of lit){if(f.n[2]<-.12)continue;const diffuse=Math.max(0,-f.n[0]*.48+f.n[2]*.87),spec=Math.pow(Math.max(0,-f.n[0]*.25+f.n[2]*.97),14);
   const col=f.m.map(v=>Math.round(Math.min(255,v*(.42+diffuse*.71)+spec*(f.m===gold?44:27))));const color='rgb('+col.join(',')+')';ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=.3;ctx.beginPath();for(const [i,v] of f.v.entries()){const p=project(v);if(i)ctx.lineTo(...p);else ctx.moveTo(...p);}ctx.closePath();ctx.fill();ctx.stroke();
  }
  const points=[[0,191,2.05],[0,219,.2]].map(v=>project(rotate(v)));ctx.beginPath();ctx.moveTo(...points[0]);ctx.lineTo(...points[1]);ctx.strokeStyle='#514225';ctx.lineWidth=.65;ctx.stroke();ctx.beginPath();ctx.ellipse(points[0][0],points[0][1],1.8,2.1,0,0,Math.PI*2);ctx.fillStyle='#554426';ctx.fill();
  const left=project(rotate([-3.6,179,2.1])),mid=project(rotate([0,185,2.1])),right=project(rotate([3.6,179,2.1]));ctx.beginPath();ctx.moveTo(...left);ctx.quadraticCurveTo(mid[0],mid[1]+5,...right);ctx.strokeStyle='#8a6b35';ctx.lineWidth=.7;ctx.stroke();
 }
 draw(.2);body.append(canvas);body.classList.add('mesh-ready');window.renderPenModel=draw;
})();
