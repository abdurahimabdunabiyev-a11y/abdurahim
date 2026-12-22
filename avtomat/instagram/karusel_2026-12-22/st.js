const { chromium } = require('playwright');
const fs=require('fs');
const S='/tmp/claude-0/-home-user-abdurahim/89d923e5-0d83-5078-9a5b-c88833f8114d/scratchpad/kar/';
const T='/tmp/claude-0/-home-user-abdurahim/89d923e5-0d83-5078-9a5b-c88833f8114d/scratchpad/wt/avtomat/telegram/';
const b64=(f,t)=>'data:image/'+t+';base64,'+fs.readFileSync(f).toString('base64');
const img=k=>b64(S+k+'.webp','webp');
const logo=b64(T+'brend/logo_shaffof.png','png');
const css=`*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#06110e;color:#fff;font-family:Inter,sans-serif}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,12,10,.75) 0%,rgba(4,12,10,.35) 30%,rgba(4,12,10,.55) 60%,rgba(4,12,10,.95) 100%)}
.logo{position:absolute;left:50%;transform:translateX(-50%);top:250px;height:80px}
.c{position:absolute;left:80px;right:80px;text-align:center}
.k{font:700 30px Inter;letter-spacing:7px;color:#e9c46a;text-transform:uppercase}
h1{font:96px/1.02 'Montserrat Black';text-transform:uppercase;letter-spacing:-1px;margin:28px 0}
h1 em{font-style:normal;color:#e9c46a}
p{font:500 38px/1.4 Inter;color:rgba(255,255,255,.9)}
.slot{position:absolute;left:140px;right:140px;height:330px;border:3px dashed rgba(233,196,106,.0);border-radius:40px}
.ai{position:absolute;left:0;right:0;bottom:150px;text-align:center;font:500 18px Inter;color:rgba(255,255,255,.35)}
.tel{position:absolute;left:0;right:0;bottom:200px;text-align:center;font:34px 'Montserrat ExtraBold';color:#fff}`;
const st={
'story_1_vaqt':`<div class="bg" style="background-image:url(${img('s1')})"></div><div class="v"></div><img class="logo" src="${logo}">
<div class="c" style="top:420px"><div class="k">25-dekabr · jonli efir</div><h1>Efirni soat<br><em>nechida</em><br>qilaylik?</h1><p>Xitoyga ketadigan 10 kishini<br>jonli efirda aniqlaymiz 🇨🇳</p></div>
<div class="tel" style="bottom:260px">Ovoz bering 👆</div><div class="ai">Illyustrativ tasvir</div>`,
'story_2_guvoh':`<div class="bg" style="background-image:url(${img('s3')})"></div><div class="v"></div><img class="logo" src="${logo}">
<div class="c" style="top:420px"><div class="k">Efirga 5 ta guvoh kerak</div><h1>Barabanni<br><em>siz</em><br>tekshirasiz</h1><p>Sharikni o'zingiz tortasiz,<br>dalolatnomaga imzo qo'yasiz.<br>25-dekabr kechqurun, ofisimizda.</p></div>
<div class="tel">+998 78 113 88 33</div><div class="ai">Illyustrativ tasvir</div>`,
'story_3_shans':`<div class="bg" style="background-image:url(${img('s2')})"></div><div class="v"></div><img class="logo" src="${logo}">
<div class="c" style="top:420px"><div class="k">Hali shans bor</div><h1>25-dekabr<br><em>18:00</em><br>gacha</h1><p>Panel oling — barabanda sharigingiz bor.<br>Har bir xarid = 1 sharik 🎲</p></div>
<div class="tel">+998 78 113 88 33</div><div class="ai">Illyustrativ tasvir</div>`,
};
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:2});
for(const [k,h] of Object.entries(st)){await pg.setContent(`<html><head><style>${css}</style></head><body>${h}</body></html>`);await pg.waitForTimeout(400);await pg.screenshot({path:S+'out/'+k+'.png'});}
await b.close();console.log('ok')})();
