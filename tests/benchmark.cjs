const test=require('./cases.json'),training=require('../model/training.json'),m=require('../model/weights.json');
const {vector,predict}=require('../model/net.js');
const fs=require('node:fs'),assert=require('node:assert/strict');
const out={total:0,correct:0,baseline:0,agreed:0,bothCorrect:0,byTopic:{},errors:[],baselineErrors:[]};
const train=Object.values(training).flat();
const refs=Object.entries(training).flatMap(([label,rows])=>rows.map(text=>({label,x:new Map(vector(text))})));
for(const [gold,examples] of Object.entries(test)){
  out.byTopic[gold]=0;
  for(const text of examples){
    assert(!train.includes(text));
    const x=vector(text);
    const near=refs.map(r=>({label:r.label,v:x.reduce((s,[i,w])=>s+w*(r.x.get(i)||0),0)})).sort((a,b)=>b.v-a.v)[0].label;
    const {type}=predict(m,text);
    out.total++;
    if(type===near){out.agreed++;if(type===gold)out.bothCorrect++}
    if(gold===type){out.correct++;out.byTopic[gold]++}else out.errors.push({text,gold,predicted:type});
    if(gold===near)out.baseline++;else out.baselineErrors.push({text,gold,predicted:near});
  }
}
assert(out.total===40);
if(process.argv.includes('--write'))fs.writeFileSync(__dirname+'/result.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify(out,null,2));
