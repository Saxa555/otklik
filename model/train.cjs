// Воспроизводимая тренировка без внешних API и зависимостей. Node.js 22+.
const fs=require('node:fs'),data=require('./training.json'),{vector,forward}=require('./net.js');
let seed=12162026;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const init=n=>Array.from({length:n},()=>0.12*(rand()-.5));
const labels=Object.keys(data),n=2048,d=20;
const m={labels,W:Array.from({length:n},()=>init(d)),V:labels.map(()=>init(d)),b:init(d),c:init(labels.length)};
const rows=labels.flatMap((k,y)=>data[k].map(text=>[vector(text,n),y]));
for(let epoch=0;epoch<120;epoch++){
  const lr=.12/(1+epoch/80);
  for(let i=rows.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
  for(const [x,y] of rows){
    const {h,p}=forward(m,x);
    const dz=p.map((v,i)=>v-Number(i===y));
    const dh=h.map((v,k)=>(1-v*v)*dz.reduce((s,z,i)=>s+z*m.V[i][k],0));
    for(let i=0;i<dz.length;i++){
      for(let k=0;k<d;k++)m.V[i][k]-=lr*dz[i]*h[k];
      m.c[i]-=lr*dz[i];
    }
    for(const [i,v] of x)for(let k=0;k<d;k++)m.W[i][k]-=lr*v*dh[k];
    for(let k=0;k<d;k++)m.b[k]-=lr*dh[k];
  }
}
fs.writeFileSync(__dirname+'/weights.json',JSON.stringify(m,(_,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n');
console.log(rows.length+' фраз, '+labels.length+' классов, 120 эпох.');
