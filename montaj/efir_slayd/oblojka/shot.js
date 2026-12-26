const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file://'+__dirname+'/c.html');await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/oblojka3.jpg',type:'jpeg',quality:92});await b.close();})();
