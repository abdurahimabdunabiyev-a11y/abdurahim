/**
 * Premium Solar — "Lidlar" jadvalidagi yangi lidlarni Telegram guruhidagi
 * "Organik lid" papkasiga (topic) avtomatik yuboradi.
 *
 * Qanday ishlaydi: har 1 daqiqada jadvalni tekshiradi. Telefon bor, lekin
 * "Telegramga yuborildi" (I ustun) bo'sh qatorlarni guruhga tashlaydi va
 * I ustunga vaqtni yozib qo'yadi (ikki marta yubormaydi).
 *
 * Sozlash: Apps Script → Project Settings (⚙️) → Script properties:
 *   TG_TOKEN  — BotFather bergan bot tokeni
 *   TG_CHAT   — guruh id si (masalan -1001234567890)
 *   TG_THREAD — "Organik lid" papkasining raqami (masalan 15)
 * Keyin `ornatish` funksiyasini bir marta Run qiling.
 */

function yuborish() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    const token = p.getProperty('TG_TOKEN');
    const chat = p.getProperty('TG_CHAT');
    const thread = p.getProperty('TG_THREAD');
    if (!token || !chat) throw new Error('TG_TOKEN yoki TG_CHAT kiritilmagan');

    const sh = SpreadsheetApp.getActive().getSheetByName('Lidlar');
    const v = sh.getDataRange().getDisplayValues();
    for (let i = 1; i < v.length; i++) {
      const [sana, manba, insta, tel, xabar, holat, izoh, ism, yuborildi] = v[i];
      if (!tel || yuborildi) continue;
      const matn =
        '🟢 ORGANIK LID\n' +
        '👤 ' + (ism || '—') + '\n' +
        '📞 ' + tel + '\n' +
        '📷 ' + insta + ' (' + manba + ')\n' +
        '💬 ' + (xabar || '—') + '\n' +
        '📅 ' + sana;
      const body = { chat_id: chat, text: matn, disable_web_page_preview: true };
      if (thread) body.message_thread_id = Number(thread);
      const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
        method: 'post', contentType: 'application/json',
        payload: JSON.stringify(body), muteHttpExceptions: true,
      });
      const j = JSON.parse(r.getContentText());
      if (!j.ok) throw new Error('Telegram xatosi: ' + j.description);
      sh.getRange(i + 1, 9).setValue(Utilities.formatDate(new Date(), 'Asia/Tashkent', 'yyyy-MM-dd HH:mm'));
      Utilities.sleep(1200); // Telegram cheklovi: guruhga daqiqasiga ~20 xabar
    }
  } finally {
    lock.releaseLock();
  }
}

/** Bir marta ishga tushiring: har daqiqada `yuborish` ni chaqiradigan taymer qo'yadi. */
function ornatish() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('yuborish').timeBased().everyMinutes(1).create();
  yuborish();
}
