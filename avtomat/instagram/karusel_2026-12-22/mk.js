const { chromium } = require('playwright');
const fs=require('fs');
const S='/tmp/claude-0/-home-user-abdurahim/89d923e5-0d83-5078-9a5b-c88833f8114d/scratchpad/kar/';
const T='/tmp/claude-0/-home-user-abdurahim/89d923e5-0d83-5078-9a5b-c88833f8114d/scratchpad/wt/avtomat/telegram/';
const b64=(f,t)=>'data:image/'+t+';base64,'+fs.readFileSync(f).toString('base64');
const img=k=>fs.existsSync(S+k+'.webp')?b64(S+k+'.webp','webp'):'';
const logo=b64(T+'brend/logo_shaffof.png','png');
const css=`*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;background:#06110e;font-family:'Montserrat ExtraBold',sans-serif;color:#fff}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,12,10,.55) 0%,rgba(4,12,10,0) 28%,rgba(4,12,10,0) 48%,rgba(4,12,10,.88) 78%,rgba(4,12,10,.97) 100%)}
.logo{position:absolute;left:72px;top:60px;height:74px}
.pg{position:absolute;right:72px;top:78px;font:600 26px Inter,sans-serif;letter-spacing:4px;color:rgba(255,255,255,.8)}
.line{display:inline-block;width:56px;height:3px;background:#d4a64a;vertical-align:middle;margin-right:18px}
.k{font:700 26px Inter,sans-serif;letter-spacing:6px;color:#e9c46a;text-transform:uppercase}
.b{position:absolute;left:72px;right:72px;bottom:110px}
h1{font-family:'Montserrat Black';font-weight:normal;font-size:104px;line-height:.98;letter-spacing:-2px;margin:26px 0 30px;text-transform:uppercase}
h1 em{font-style:normal;color:#e9c46a}
h2{font-family:'Montserrat ExtraBold';font-weight:normal;font-size:84px;line-height:1.02;letter-spacing:-1px;margin:24px 0 28px}
h2 em{font-style:normal;color:#e9c46a}
p{font:500 34px/1.45 Inter,sans-serif;color:rgba(255,255,255,.86)}
.swipe{position:absolute;right:72px;bottom:56px;font:600 24px Inter;letter-spacing:3px;color:rgba(255,255,255,.7)}
.ai{position:absolute;left:72px;bottom:40px;font:500 16px Inter;color:rgba(255,255,255,.35)}
.card{background:linear-gradient(160deg,#0d2a22,#06110e 70%);position:absolute;inset:0}
.glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(233,196,106,.18),transparent 60%);right:-300px;top:-250px}
.st{display:flex;gap:30px;align-items:flex-start;padding:30px 0;border-bottom:1px solid rgba(233,196,106,.25)}
.st .n{font:64px 'Montserrat ExtraBold';color:#e9c46a;width:90px;line-height:1}
.st .t{font:600 38px/1.35 Inter;color:#fff}.st .t small{display:block;font:500 28px/1.4 Inter;color:rgba(255,255,255,.65);margin-top:6px}
.pill{display:inline-block;border:2px solid #e9c46a;border-radius:60px;padding:16px 32px;font:700 30px Inter;color:#e9c46a;margin:8px 10px 8px 0}
.big{font:170px/1 'Montserrat Black';color:#e9c46a;letter-spacing:-4px}`;
const top=(n)=>`<img class="logo" src="${logo}"><div class="pg">${n} / 8</div>`;
const ai='<div class="ai">Illyustrativ tasvir</div>';
const slides=[
`<div class="bg" style="background-image:url(${img('s1')})"></div><div class="v"></div>${top('01')}
<div class="b"><div class="k"><span class="line"></span>Premium Solar · Xitoy safari</div><h1>Xitoyga<br><em>10 kishi</em><br>bepul uchadi</h1><p>G'oliblar 25-dekabr kuni jonli efirda aniqlanadi.</p></div><div class="swipe">VARAQLANG →</div>${ai}`,
`<div class="bg" style="background-image:url(${img('s2')})"></div><div class="v"></div>${top('02')}
<div class="b"><div class="k"><span class="line"></span>Yanvar</div><h2>Chipta — <em>bizdan</em></h2><p>Sizdan faqat pasport va yaxshi kayfiyat.</p></div>${ai}`,
`<div class="bg" style="background-image:url(${img('s3')})"></div><div class="v"></div>${top('03')}
<div class="b"><div class="k"><span class="line"></span>Zavodlar</div><h2>Ronma · Deye<br><em>LONGi</em></h2><p>Har bir zavodda 2 kun. Panel qanday tug'ilishini o'z ko'zingiz bilan ko'rasiz.</p></div>${ai}`,
`<div class="bg" style="background-image:url(${img('s4')})"></div><div class="v"></div>${top('04')}
<div class="b"><div class="k"><span class="line"></span>Yashash</div><h2>Mehmonxona — <em>bizdan</em></h2><p>Kun bo'yi zavodda, kechqurun — shahar chiroqlari derazangiz ortida.</p></div>${ai}`,
`<div class="bg" style="background-image:url(${img('s5')})"></div><div class="v"></div>${top('05')}
<div class="b"><div class="k"><span class="line"></span>Ovqat</div><h2>Dasturxon — <em>bizdan</em></h2><p>Aylanma stol, Xitoy oshxonasi va turli viloyatlardan kelgan hamkasblar.</p></div>${ai}`,
`<div class="bg" style="background-image:url(${img('s6')})"></div><div class="v"></div>${top('06')}
<div class="b"><div class="k"><span class="line"></span>Dam olish</div><h2><em>2 kun</em> — sayohat<br>va dam olish</h2><p>Zavodlardan keyin — Xitoyning eng go'zal joylari.</p></div>${ai}`,
`<div class="card"></div><div class="glow"></div>${top('07')}
<div style="position:absolute;left:72px;right:72px;top:220px"><div class="k"><span class="line"></span>Qanday qatnashaman?</div><h2 style="margin-bottom:20px">Qoidalar <em>oddiy</em></h2>
<div class="st"><div class="n">01</div><div class="t">25-dekabr soat 18:00 gacha panel oling<small>Premium Solar omboridan</small></div></div>
<div class="st"><div class="n">02</div><div class="t">Har bir xarid = barabanda 1 sharik<small>Ko'p olsangiz — imkoniyat ko'p</small></div></div>
<div class="st"><div class="n">03</div><div class="t">5 kishi — eng ko'p panel olganlar<small>Ular barabanda qatnashmaydi</small></div></div>
<div class="st" style="border:0"><div class="n">04</div><div class="t">5 kishi — barabandan, tasodifiy<small>Guvohlar oldida, jonli efirda</small></div></div></div>`,
`<div class="card"></div><div class="glow" style="left:-300px;top:600px;right:auto"></div>${top('08')}
<div style="position:absolute;left:72px;right:72px;top:260px"><div class="k"><span class="line"></span>Jonli efir</div><div class="big" style="margin-top:30px">25</div><h2 style="margin-top:6px">dekabr</h2>
<div style="margin:10px 0 50px"><span class="pill">Instagram</span><span class="pill">Telegram</span><span class="pill">YouTube</span></div>
<p>Ulgurib qoling — 18:00 gacha<br>har bir xarid barabanga tushadi.</p>
<p style="margin-top:50px;font:52px 'Montserrat ExtraBold';color:#fff">+998 78 113 88 33</p></div>`,
];
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
for(let i=0;i<slides.length;i++){await pg.setContent(`<html><head><style>${css}</style></head><body>${slides[i]}</body></html>`);await pg.waitForTimeout(400);
await pg.screenshot({path:S+'out/'+String(i+1).padStart(2,'0')+'.png'});}
await b.close();console.log('ok')})();
