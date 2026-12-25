const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:960}});
for(const n of ['1_safar','2_qoidalar','3_goliblar','4_hujjatlar','5_aloqa']){await p.goto('file://'+__dirname+'/'+n+'.html');await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/'+n+'.png'});}await b.close();})();
