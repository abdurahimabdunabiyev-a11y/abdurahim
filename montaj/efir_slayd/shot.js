const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
for(const n of fs.readFileSync(__dirname+'/names.txt','utf8').split('\n')){await p.goto('file://'+__dirname+'/'+n+'.html');await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/'+n+'.png'});}await b.close();})();
