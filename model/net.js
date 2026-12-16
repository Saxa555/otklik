(function(root){
  'use strict';
  function vector(s,n=2048){
    const t=s.toLowerCase().replace(/ё/g,'е').match(/[а-яa-z₽]+/g)||[];
    const stop=new Set('на от их вы для во без по про или как этот что она они это кто так при из его мы наш мне над чтобы всех все когда под чем уже после свою наш мой где нам за есть если один через'.split(' '));
    const a=new Map();
    function add(k,w){
      let h=2166136261;
      for(let j=0;j<k.length;j++)h=Math.imul(h^k.charCodeAt(j),16777619);
      const ix=(h>>>0)%n;
      a.set(ix,(a.get(ix)||0)+w);
    }
    for(const word of t){
      if(stop.has(word))continue;
      if(word.length>2||word==='ии'||word==='₽')add(':'+word.slice(0,5),2.3);
      let v='^'+word;
      for(let i=0;i+3<=v.length;i++)add(v.slice(i,i+3),1);
    }
    let norm=Math.sqrt([...a.values()].reduce((s,w)=>s+w*w,0))||1;
    return [...a].map(([i,v])=>[i,v/norm]);
  }
  function forward(m,x){
    let h=m.b.slice();
    for(const [i,z] of x)for(let k=0;k<h.length;k++)h[k]+=m.W[i][k]*z;
    h=h.map(Math.tanh);
    const logits=m.V.map((row,i)=>row.reduce((t,v,k)=>t+v*h[k],m.c[i]));
    const mx=Math.max(...logits),ex=logits.map(v=>Math.exp(v-mx)),sum=ex.reduce((a,b)=>a+b,0);
    return {h,p:ex.map(v=>v/sum)};
  }
  function predict(m,text){
    const {p}=forward(m,vector(text,m.W.length));
    const ranking=p.map((v,i)=>({type:m.labels[i],score:v})).sort((a,b)=>b.score-a.score);
    return {...ranking[0],margin:ranking[0].score-ranking[1].score,ranking};
  }
  const api={vector,forward,predict};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TopicNet=api;
})(globalThis);
