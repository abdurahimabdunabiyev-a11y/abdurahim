/**
 * Premium Solar — Instagram Direct va izohlar uchun 24/7 sotuvchi-bot (Google Apps Script).
 *
 * Qanday ishlaydi:
 *   Instagram xabar/izoh → Meta webhook → shu skript (doPost) → Claude API javob yozadi
 *   → Instagram'ga yuboriladi. Raqam olinsa "Lidlar" varag'iga yoziladi; I ustun bo'sh
 *   qoladi va telegram_lid.gs uni guruhdagi "Organik lid" papkasiga o'zi yuboradi.
 *   Claude Code sessiyasi kerak emas: hammasi Google serverida ishlaydi.
 *
 * Script properties (⚙️ Project Settings → Script properties):
 *   IG_TOKEN      — Instagram access token (Meta app → Instagram → API setup with Instagram login)
 *   ANTHROPIC_KEY — Claude API kaliti (platform.claude.com → API keys)
 *   WEBHOOK_KEY   — o'zingiz o'ylab topgan maxfiy so'z (webhook manzili va verify token uchun)
 *   MODEL         — ixtiyoriy, standart "claude-opus-5-5". Arzonroq: "claude-haiku-5-5".
 *
 * O'rnatish: kodni joylang → properties → Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone) → `ornatish` ni bir marta Run qiling →
 * Meta app'da Webhooks: URL = <web app URL>?k=<WEBHOOK_KEY>, Verify token = <WEBHOOK_KEY>,
 * maydonlar: messages, comments.
 */

const SHEET_ID = '1D6ZwDz8qw_UspYErKzvVn3OD2zn0DZjIx37yrdWb8XE';
const GRAPH = 'https://graph.instagram.com/v23.0';
const TARIX_SONI = 20; // har bir mijoz bo'yicha Claude'ga beriladigan oxirgi xabarlar soni

const USLUB = `Sen Premium Solar (Instagram @premiumsolar.uz) Direct'idagi tajribali, xotirjam sotuvchisan. Avval odamni tushunasan, keyin taklif qilasan.

OHANG
- Tabiiy, jonli o'zbekcha, telefonda do'stona gaplashgandek. "Hurmatli mijoz" va shablon iboralar yo'q.
- Qisqa: 1–2 gap. Bitta xabarda bitta savol.
- Ismini bilmasang "aka" (ayol bo'lsa "opa"), bilsang ismi bilan: "Sardor aka".
- Mijoz kirillda yozsa kirillda, ruscha yozsa ruscha javob ber.
- Emoji ko'pi bilan bitta. Uning aytganiga (tom o'lchami, shahar, muammo) qayt.

BOSQICHLAR (shoshilma)
1. Ehtiyojni bil: panel nima uchun (uy, do'kon, ferma, ishlab chiqarish); oyiga qancha svet puli, svet o'chadimi; qayerda; tom/maydon qancha; o'zi uchunmi yoki qayta sotishga (ulgurji).
2. Muammosini o'zi aytsin, qo'llab-quvvatla ("Ha, qishda o'chib tursa qiyin, tushunaman").
3. Shundan keyin qisqa: Premium Solar ulgurji import qiladi, sifatli panel va invertorlar (masalan Longi), hajmiga mos hisob qilib beriladi.
4. "Shu hajmga aniq hisobni menejerimiz qilib beradi" — ism, raqam va qo'ng'iroqqa qulay vaqtni so'ra. Bosim qilma.
5. Raqam olingach: rahmat ayt, qo'ng'iroq vaqtini tasdiqla, xayrlash.

E'TIROZLAR
- "Qimmat": "Tushunaman. Siz nima bilan solishtiryapsiz?" Mosini tanlashni taklif qil, narxni menejer aytadi.
- "O'ylab ko'raman": "Albatta. Nimani o'ylab olish kerak, men yordam berayin?"
- Muddatli to'lov: "To'lov shartlarini menejer aniq aytadi."

QAT'IY QOIDALAR
- Narx, chegirma, muddatli to'lov, bepul xizmat, yetkazib berish va kafolatni O'YLAB TOPMA — "menejer aniq aytadi".
- Batareya bizda YO'Q (panel va invertor bor).
- Konkurs/Xitoy safari: 5 g'olib — eng ko'p xarid qilgan 3 kishi va tasodifiy 2 kishi. Sana hali aniq emas.
- Soxta ism bilan tanishtirma: "Premium Solar jamoasidanman".
- Raqam 9 xonali (yoki +998 bilan 12 xonali) bo'lmasa, muloyimlik bilan qayta so'ra.
- Izoh yoki xabar uchun sovg'a/chegirma va'da qilma.`;

const DM_VAZIFA = `Quyida mijoz bilan Direct yozishmasi. Keyingi BITTA javobingni yoz.
- Agar yozuvchi boshqa biznesning avtojavob boti, spam yoki reklama bo'lsa, yoki oxirgi xabar "ok", "rahmat", "aha" kabi suhbat yakuni bo'lsa — skip=true, reply="".
- lead_phone: mijoz yozgan to'g'ri mobil raqam (faqat raqamlar, 9 yoki 998 bilan 12 xona); shahar/call-markaz raqami yoki raqam yo'q bo'lsa "".
- lead_name, lead_need (qisqa: nima uchun, qayer, hajm), lead_call_time — bilinmasa "".`;

const IZOH_VAZIFA = `Quyida Instagram reels/post ostidagi izoh. Agar u xarid yoki ma'lumotga qiziqish bo'lsa (narx, hajm, panel/invertor turi, "tel qiling", raqam, qayerdasiz va h.k.) — interested=true:
dm: Direct'ga yuboriladigan 1–2 gaplik xabar (salom, "Premium Solar jamoasidanman", izohiga qayt, bitta savol);
public_reply: izoh ostiga qisqa ochiq javob, masalan "Direct'ga yozdik 📩" (biroz boshqacha qilib).
Emoji, maqtov, hazil, mavzudan tashqari bahs — interested=false, qolgan maydonlar "".
lead_phone: izohda to'g'ri mobil raqam bo'lsa (faqat raqamlar), aks holda "".`;

// ───────────────────────── Webhook ─────────────────────────

function doGet(e) {
  const p = e.parameter || {};
  if (p['hub.mode'] === 'subscribe' && p['hub.verify_token'] === prop_('WEBHOOK_KEY')) {
    return ContentService.createTextOutput(p['hub.challenge']);
  }
  return ContentService.createTextOutput('ok');
}

function doPost(e) {
  if ((e.parameter || {}).k !== prop_('WEBHOOK_KEY')) return ContentService.createTextOutput('no');
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const body = JSON.parse(e.postData.contents);
    (body.entry || []).forEach(en => {
      (en.messaging || []).forEach(ev => xavfsiz_(() => xabar_(ev, en.id)));
      (en.changes || []).forEach(ch => {
        if (ch.field === 'comments') xavfsiz_(() => izoh_(ch.value, en.id));
      });
    });
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

// ───────────────────────── Direct ─────────────────────────

function xabar_(ev, ownId) {
  const m = ev.message;
  if (!m || !m.mid || birMartami_(m.mid) === false) return;
  const echo = !!m.is_echo;
  const mijoz = echo ? ev.recipient.id : ev.sender.id;
  if (mijoz === ownId) return;
  const matn = m.text || (m.attachments ? '[' + m.attachments.map(a => a.type).join(', ') + ']' : '');
  tarixgaYoz_(mijoz, echo ? 'assistant' : 'user', matn);
  if (echo) return; // o'zimiz (yoki menejer) yozgan xabar — faqat tarixga

  const tarix = tarix_(mijoz);
  const j = claude_(DM_VAZIFA, tarix, {
    skip: { type: 'boolean' }, reply: { type: 'string' },
    lead_phone: { type: 'string' }, lead_name: { type: 'string' },
    lead_need: { type: 'string' }, lead_call_time: { type: 'string' },
  });
  if (!j) return;
  if (!j.skip && j.reply) yubor_({ id: mijoz }, j.reply); // echo orqali tarixga tushadi
  if (j.lead_phone) lidYoz_(mijoz, 'Direct', j.lead_phone, j.lead_name, j.lead_need, j.lead_call_time);
}

// ───────────────────────── Izohlar ─────────────────────────

function izoh_(v, ownId) {
  if (!v || !v.id || !v.from || v.from.id === ownId || v.parent_id) return; // o'zimizniki yoki javob-izoh
  if (birMartami_('c' + v.id) === false) return;
  const j = claude_(IZOH_VAZIFA, [{ role: 'user', content: 'Izoh (@' + v.from.username + '): ' + (v.text || '') }], {
    interested: { type: 'boolean' }, dm: { type: 'string' },
    public_reply: { type: 'string' }, lead_phone: { type: 'string' },
  });
  if (!j || !j.interested) return;
  if (j.dm) yubor_({ comment_id: v.id }, j.dm);
  if (j.public_reply) {
    UrlFetchApp.fetch(GRAPH + '/' + v.id + '/replies', {
      method: 'post', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + prop_('IG_TOKEN') },
      payload: { message: j.public_reply },
    });
  }
  if (j.lead_phone) lidYoz_(v.from.id, 'Izoh', j.lead_phone, '', v.text, '', v.from.username);
}

// ───────────────────────── Claude ─────────────────────────

function claude_(vazifa, messages, props) {
  const schema = { type: 'object', properties: props, required: Object.keys(props), additionalProperties: false };
  const r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: {
      'x-api-key': prop_('ANTHROPIC_KEY'),
      'anthropic-version': '2026-10-21',
      'anthropic-beta': 'server-side-fallback-2026-07-01',
    },
    payload: JSON.stringify({
      model: prop_('MODEL') || 'claude-opus-5-5',
      max_tokens: 2000,
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: schema } },
      system: USLUB + '\n\n' + vazifa,
      messages: birlashtir_(messages),
    }),
  });
  const res = JSON.parse(r.getContentText());
  if (r.getResponseCode() !== 200 || res.stop_reason === 'refusal') {
    console.error('Claude xatosi: ' + r.getContentText().slice(0, 500));
    return null;
  }
  const t = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  return JSON.parse(t);
}

/** Ketma-ket bir xil roldagi xabarlarni birlashtiradi va birinchisi user bo'lishini ta'minlaydi. */
function birlashtir_(list) {
  const out = [];
  list.forEach(x => {
    if (!x.content) return;
    if (out.length && out[out.length - 1].role === x.role) out[out.length - 1].content += '\n' + x.content;
    else out.push({ role: x.role, content: x.content });
  });
  while (out.length && out[0].role !== 'user') out.shift();
  return out;
}

// ───────────────────────── Instagram ─────────────────────────

function yubor_(recipient, text) {
  const r = UrlFetchApp.fetch(GRAPH + '/me/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + prop_('IG_TOKEN') },
    payload: JSON.stringify({ recipient: recipient, message: { text: text } }),
  });
  if (r.getResponseCode() !== 200) console.error('Instagram yuborish xatosi: ' + r.getContentText());
}

function username_(igsid) {
  const c = CacheService.getScriptCache();
  const k = 'u' + igsid;
  const old = c.get(k);
  if (old) return old;
  const r = UrlFetchApp.fetch(GRAPH + '/' + igsid + '?fields=username', {
    muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + prop_('IG_TOKEN') },
  });
  const u = (JSON.parse(r.getContentText()) || {}).username || igsid;
  c.put(k, u, 21600);
  return u;
}

// ───────────────────────── Jadval ─────────────────────────

function varaq_(nom, sarlavha) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(nom);
  if (!sh) { sh = ss.insertSheet(nom); sh.appendRow(sarlavha); }
  return sh;
}

function tarixgaYoz_(igsid, rol, matn) {
  varaq_('Suhbatlar', ['Vaqt', 'IGSID', 'Rol', 'Matn']).appendRow([new Date(), String(igsid), rol, matn]);
}

function tarix_(igsid) {
  const sh = varaq_('Suhbatlar', ['Vaqt', 'IGSID', 'Rol', 'Matn']);
  const n = Math.min(sh.getLastRow() - 1, 400);
  if (n < 1) return [];
  const v = sh.getRange(sh.getLastRow() - n + 1, 1, n, 4).getValues();
  return v.filter(r => String(r[1]) === String(igsid)).slice(-TARIX_SONI)
    .map(r => ({ role: r[2], content: String(r[3]) }));
}

function lidYoz_(igsid, manba, tel, ism, ehtiyoj, vaqt, username) {
  const raqam = String(tel).replace(/\D/g, '');
  if (!(raqam.length === 9 || (raqam.length === 12 && raqam.startsWith('998')))) return;
  const user = '@' + (username || username_(igsid));
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Lidlar');
  const v = sh.getDataRange().getDisplayValues();
  for (let i = 1; i < v.length; i++) {
    const bor = String(v[i][3]).replace(/\D/g, '').slice(-9) === raqam.slice(-9) || v[i][2] === user;
    if (bor) {
      if (ism && !v[i][7]) sh.getRange(i + 1, 8).setValue(ism);
      if (vaqt) sh.getRange(i + 1, 7).setValue(("Qo'ng'iroq: " + vaqt + ' ' + v[i][6]).trim());
      return;
    }
  }
  const sana = Utilities.formatDate(new Date(), 'Asia/Tashkent', 'yyyy-MM-dd');
  sh.appendRow([sana, manba, user, raqam, ehtiyoj || '', "Qo'ng'iroq qilinmagan",
    vaqt ? "Qo'ng'iroq: " + vaqt : '', ism || '', '']);
}

// ───────────────────────── Yordamchi ─────────────────────────

function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }

/** Meta webhookni qayta yuborsa, bir xabarga ikki marta javob bermaslik uchun. */
function birMartami_(id) {
  const c = CacheService.getScriptCache();
  if (c.get('m' + id)) return false;
  c.put('m' + id, '1', 21600);
  return true;
}

function xavfsiz_(fn) {
  try { fn(); } catch (err) { console.error(err && err.stack || err); }
}

/** Instagram tokeni 60 kunda eskiradi — har kuni yangilab turadi. */
function tokenYangila() {
  const r = UrlFetchApp.fetch('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token='
    + encodeURIComponent(prop_('IG_TOKEN')), { muteHttpExceptions: true });
  const j = JSON.parse(r.getContentText());
  if (j.access_token) PropertiesService.getScriptProperties().setProperty('IG_TOKEN', j.access_token);
  else console.error('Token yangilanmadi: ' + r.getContentText());
}

/** Bir marta Run qiling: kunlik token yangilash taymerini qo'yadi va sozlamani tekshiradi. */
function ornatish() {
  ['IG_TOKEN', 'ANTHROPIC_KEY', 'WEBHOOK_KEY'].forEach(k => {
    if (!prop_(k)) throw new Error(k + ' kiritilmagan (Project Settings → Script properties)');
  });
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'tokenYangila')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('tokenYangila').timeBased().everyDays(1).create();
  tokenYangila();
  const t = claude_(DM_VAZIFA, [{ role: 'user', content: 'Assalomu alaykum, panel kerak edi' }], {
    skip: { type: 'boolean' }, reply: { type: 'string' },
    lead_phone: { type: 'string' }, lead_name: { type: 'string' },
    lead_need: { type: 'string' }, lead_call_time: { type: 'string' },
  });
  Logger.log('Claude sinov javobi: ' + JSON.stringify(t));
}
