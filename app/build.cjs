const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').trim();
const parts={CSS:read('app/style.css'),NET:read('model/net.js'),ENGINE:read('app/engine.js'),UI:read('app/ui.js'),MODEL:read('model/weights.json'),DEMO:read('data/demo.json').replace(/</g,'\\u003c')};
const html=read('app/base.html').replace(/@@([A-Z]+)@@/g,(_,k)=>{if(!parts[k])throw Error(k);return parts[k]});
fs.writeFileSync(path.resolve(__dirname,'../index.html'),html);console.log('index.html',Buffer.byteLength(html));
