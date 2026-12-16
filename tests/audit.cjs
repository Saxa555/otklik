const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const a=fs.readFileSync(path.join(__dirname,'../analytics/sample.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
assert.equal(a.length,50);assert.equal(new Set(a.map(r=>r[0])).size,50);
const stars=[1,2,3,4,5].map(n=>a.filter(r=>+r[3]===n).length);
const delivery=[1,2,3,4,5].map(n=>a.filter(r=>+r[3]===n&&+r[4]===1).length);
assert.deepEqual(stars,[27,6,3,3,11]);assert.deepEqual(delivery,[15,1,2,1,3]);
assert.deepEqual([4,5,6,7,8].map(i=>a.reduce((s,r)=>s+Number(r[i]),0)),[22,10,9,0,0]);
const margin=count=>+(20-.0006*count-5.9-36/6-400/100).toFixed(2);
assert.equal(margin(1000),3.5);assert.equal(margin(10000),-1.9);assert.equal(Math.ceil(400/7.5),54);
console.log('Проверено', {stars,delivery,base:margin(1000),stress:margin(10000)});

for(const [input,output,base,costly,stress] of [[.30,1.20,3.62,-5.38,-.70],[.15,.60,3.86,-5.14,1.70]]){
 const cost=(800*input+200*output)/1e6;
 const net=(n,cac)=>+(20-5.90-n*cost-cac/6-400/100).toFixed(2);
 assert.equal(net(1000,36),base);assert.equal(net(1000,90),costly);assert.equal(net(10000,36),stress)
}
console.log('Проверены пиковый и непиковый тарифы DeepSeek Flash.');
