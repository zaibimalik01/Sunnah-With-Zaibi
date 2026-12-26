/* =====================================================================
   Sunnah With Zaibi — add-tools.js (NEW, self-contained, additive only)
   ---------------------------------------------------------------------
   Malik ka hukm (2026-12-26): Islam24/7 jaisi features add karo
   (Ruqyah audio NAHI), lekin app ki layout / settings / scroll /
   tartib bilkul na chhero — sirf add karo.

   Is file ne kuch purana nahi badla:
   - script.js / index.html / service-worker.js untouched.
   - Side menu (drawer) ke Tools hisse ke AAKHIR mein, maujooda items
     ki tartib badle baghair, ek naya labelled section append hota hai.
     buildDrawer() menu dobara banaye (masalan language change) to
     MutationObserver section wapas wahin laga deta hai.
   - Har tool apni view #main mein kholta hai, "Back" se home wapas.
   - Sab data localStorage mein, offline chalta hai. Koi network nahi.
   - Kisi doosri app ka design/text copy nahi — sab original hai.

   LOAD ORDER (index.html mein, script.js ke BAAD, defer ke saath):
     <script defer src="prayer.js?v=64"></script>
     <script defer src="script.js?v=64"></script>
     <script defer src="add-tools.js?v=64"></script>
   Aur service-worker ki cache list mein 'add-tools.js' add karna hoga
   taake offline bhi mile (ye file khud SW ko nahi chherti).

   Features:
   1) Zakat calculator — sona/chandi nisab, naqd, tijarati maal,
      qarz minus, 2.5%.
   2) Rozana Ibadah tracker — 5 namazein (farz/sunnat), Quran safhaat,
      azkaar, istighfar, durood, sadaqah, 7-din strip, offline save.
   3) Masjid Jama'at timetable — user apni masjid ke jama'at auqaat
      khud set kare, offline save, agli jama'at + countdown.
   4) Namaz Focus reminder — app khuli ho to namaz ke waqt banner.
      Sach ye hai: ye phone silent NAHI kar sakta, background
      notification bhi nahi bhej sakta (web app ki hadd hai).
   5) Asr Hanafi/Shafi toggle — prayer.js opts.asr (1=Shafi, 2=Hanafi)
      support karta hai; ye wahi 'swz-asr' key likhta hai jo Settings
      use karti hai, is liye Prayer Times page se hamesha sync rahega.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- pure logic (Node mein test ho sakta hai) -------- */
  var GOLD_NISAB_G = 87.48;    // 7.5 tola sona
  var SILVER_NISAB_G = 612.36; // 52.5 tola chandi
  var PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  function num(v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }

  // input: {goldG,goldPrice,silverG,silverPrice,cash,trade,other,debts,basis:'silver'|'gold'}
  function zakatCalc(i) {
    i = i || {};
    var goldValue = num(i.goldG) * num(i.goldPrice);
    var silverValue = num(i.silverG) * num(i.silverPrice);
    var assets = goldValue + silverValue + num(i.cash) + num(i.trade) + num(i.other);
    var net = Math.max(0, assets - num(i.debts));
    var goldNisab = GOLD_NISAB_G * num(i.goldPrice);
    var silverNisab = SILVER_NISAB_G * num(i.silverPrice);
    var basis = i.basis === 'gold' ? 'gold' : 'silver';
    var nisab = basis === 'gold' ? goldNisab : silverNisab;
    var priceMissing = nisab <= 0;
    var due = !priceMissing && net >= nisab;
    return {
      goldValue: goldValue, silverValue: silverValue, assets: assets,
      debts: num(i.debts), net: net, goldNisab: goldNisab,
      silverNisab: silverNisab, basis: basis, nisab: nisab,
      priceMissing: priceMissing, due: due,
      zakat: due ? net * 0.025 : 0
    };
  }

  // times: {fajr:'05:30',...} 24h strings. now: Date.
  // Returns {key, at:Date, tomorrow:bool} ya null agar koi waqt set nahi.
  function nextJamaat(times, now) {
    if (!times) return null;
    var best = null;
    PRAYERS.concat(['jumuah']).forEach(function (k) {
      var t = times[k];
      if (!t || !/^\d{1,2}:\d{2}$/.test(t)) return;
      if (k === 'jumuah' && now.getDay() !== 5) return; // sirf Jummah ko
      if (k === 'dhuhr' && now.getDay() === 5 && times.jumuah) return; // Jummah ko Zuhr ki jagah Jumu'ah
      var p = t.split(':');
      var at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +p[0], +p[1], 0, 0);
      var tomorrow = false;
      if (at <= now) { at = new Date(at.getTime() + 864e5); tomorrow = true; if (k === 'jumuah') return; }
      if (!best || at < best.at) best = { key: k, at: at, tomorrow: tomorrow };
    });
    return best;
  }

  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
      '-' + String(d.getDate()).padStart(2, '0');
  }
  // ek din ki takmeel % : 5 farz + 5 sunnat + quran + azkaar + istighfar + durood + sadaqah = 15
  function trackerScore(day) {
    if (!day) return { done: 0, total: 15, pct: 0, fard: 0 };
    var done = 0, fard = 0;
    PRAYERS.forEach(function (k) {
      var p = (day.prayers || {})[k] || {};
      if (p.f) { done++; fard++; }
      if (p.s) done++;
    });
    if (num(day.quran) > 0) done++;
    if (day.azkar) done++;
    if (num(day.istighfar) > 0) done++;
    if (num(day.durood) > 0) done++;
    if (day.sadaqah) done++;
    return { done: done, total: 15, pct: Math.round(done / 15 * 100), fard: fard };
  }

  var pure = { zakatCalc: zakatCalc, nextJamaat: nextJamaat, trackerScore: trackerScore, dayKey: dayKey, GOLD_NISAB_G: GOLD_NISAB_G, SILVER_NISAB_G: SILVER_NISAB_G };
  if (typeof document === 'undefined') { // Node test
    if (typeof module !== 'undefined' && module.exports) module.exports = pure;
    return;
  }

  /* ---------------- language (ur / en / ko, baqi par English) ------- */
  function curLang() {
    var s = '';
    try { s = localStorage.getItem('swz-sel-lang') || localStorage.getItem('swz-lang') || ''; } catch (e) {}
    if (['ur', 'en', 'ko'].indexOf(s) >= 0) return s;
    var d = document.documentElement.lang || '';
    return ['ur', 'en', 'ko'].indexOf(d) >= 0 ? d : 'en';
  }

  var T = {
    ur: {
      section: 'اضافی اوزار', back: '← واپس',
      zakat: 'زکوٰۃ کیلکولیٹر', tracker: 'روزانہ عبادت ٹریکر',
      jamaat: 'مسجد جماعت کے اوقات', focus: 'نماز فوکس یاددہانی',
      asr: 'عصر کا وقت — حنفی / شافعی',
      prayers: { fajr: 'فجر', dhuhr: 'ظہر', asr: 'عصر', maghrib: 'مغرب', isha: 'عشاء', jumuah: 'جمعہ' },
      offline: 'یہ سب آپ کے موبائل میں محفوظ ہوتا ہے اور انٹرنیٹ کے بغیر چلتا ہے۔',
      // zakat
      zIntro: 'اپنے مال کی تفصیل لکھیں، زکوٰۃ خود حساب ہو جائے گی (ڈھائی فیصد)۔',
      currency: 'کرنسی کا نام', goldG: 'سونا (گرام)', goldPrice: 'سونے کی قیمت فی گرام',
      silverG: 'چاندی (گرام)', silverPrice: 'چاندی کی قیمت فی گرام',
      cash: 'نقد رقم اور بینک بیلنس', trade: 'تجارتی مال کی قیمت',
      other: 'دیگر قابلِ زکوٰۃ مال (مثلاً وصول طلب قرض)', debts: 'قرض جو آپ نے دینا ہے (منہا ہوگا)',
      basis: 'نصاب کس سے ناپیں؟', basisSilver: 'چاندی کا نصاب (احتیاط، اکثر علماء)',
      basisGold: 'سونے کا نصاب', totalAssets: 'کل مال', netWealth: 'قرض کے بعد مال',
      goldNisab: 'سونے کا نصاب (87.48 گرام)', silverNisab: 'چاندی کا نصاب (612.36 گرام)',
      zakatDue: 'آپ کی زکوٰۃ (2.5٪)', notDue: 'مال نصاب سے کم ہے — اس مال پر زکوٰۃ فرض نہیں۔',
      needPrice: 'نصاب جاننے کے لیے سونے یا چاندی کی فی گرام قیمت لکھیں۔',
      zNote: 'شرط: مال پر پورا قمری سال (حول) گزرا ہو۔ چاندی کا نصاب 200 درہم (صحیح بخاری: 1454) اور سونے کا 20 دینار (سنن ابی داؤد: 1573) ہے، شرح ربع العشر یعنی 2.5٪ ہے۔ ذاتی زیور اور خاص حالات میں اپنے عالم سے ضرور پوچھیں۔',
      // tracker
      tIntro: 'آج کی عبادت پر نشان لگائیں — خود محفوظ ہو جاتی ہے۔',
      fard: 'فرض', sunnah: 'سنت', quranPages: 'قرآن کے صفحات', azkar: 'صبح و شام کے اذکار',
      istighfar: 'استغفار (مرتبہ)', durood: 'درود شریف (مرتبہ)', sadaqah: 'صدقہ دیا',
      today: 'آج کی تکمیل', last7: 'پچھلے 7 دن', fardOf: 'فرض نمازیں',
      // jamaat
      jIntro: 'اپنی مسجد کی جماعت کے اوقات خود لکھیں — محفوظ رہیں گے، اگلی جماعت خود نظر آئے گی۔',
      mosque: 'مسجد کا نام', nextJamaat: 'اگلی جماعت', inTime: 'میں', tomorrow: 'کل',
      jNone: 'ابھی کوئی وقت نہیں لکھا — نیچے اوقات لکھیں، خود محفوظ ہو جائیں گے۔',
      jNote: 'جماعت کے اوقات ہر مسجد کے اپنے ہوتے ہیں اور موسم کے ساتھ بدلتے ہیں؛ جب مسجد میں وقت بدلے تو یہاں بھی بدل دیں۔',
      // focus
      fIntro: 'نماز کا وقت آنے پر، اگر ایپ کھلی ہو، تو اوپر یاددہانی کا بینر آئے گا۔',
      fOn: 'یاددہانی آن کریں', fOff: 'یاددہانی بند کریں', fLead: 'کتنی دیر پہلے؟',
      fAtTime: 'عین وقت پر', fMin: 'منٹ پہلے', fTest: 'بینر آزما کر دیکھیں',
      fHonest: 'ایمانداری سے: یہ ویب ایپ ہے — یہ آپ کے موبائل کو خاموش (silent) نہیں کر سکتی اور ایپ بند ہو تو اطلاع بھی نہیں بھیج سکتی۔ یہ صرف کھلی ایپ کے اندر یاد دلاتی ہے۔ نماز میں موبائل خود خاموش کرنا سنت کے قریب ہے۔',
      fBanner: 'نماز کا وقت ہو گیا ہے', fBannerSoon: 'نماز کا وقت قریب ہے',
      fJamaatAt: 'آپ کی مسجد میں جماعت', dismiss: 'ٹھیک ہے',
      // asr
      aIntro: 'عصر کا آغاز سائے کی لمبائی سے ناپا جاتا ہے: شافعی/مالکی/حنبلی کے نزدیک سایہ ایک مثل، امام ابو حنیفہ رحمہ اللہ کے نزدیک دو مثل۔',
      hanafi: 'حنفی (دو مثل)', shafi: 'شافعی / مالکی / حنبلی (ایک مثل)',
      aToday: 'آج عصر کا وقت', aApplied: 'یہی انتخاب نماز کے اوقات والے صفحے پر بھی لاگو ہوگا (ترتیبات سے بھی بدل سکتے ہیں)۔',
      aNow: 'موجودہ انتخاب'
    },
    en: {
      section: 'More Tools', back: '← Back',
      zakat: 'Zakat Calculator', tracker: 'Daily Ibadah Tracker',
      jamaat: 'Mosque Jama‘at Times', focus: 'Namaz Focus Reminder',
      asr: 'Asr Time — Hanafi / Shafi',
      prayers: { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha', jumuah: 'Jumu‘ah' },
      offline: 'All of this is saved on your phone and works without internet.',
      zIntro: 'Enter your wealth and your Zakat (2.5%) is calculated for you.',
      currency: 'Currency name', goldG: 'Gold (grams)', goldPrice: 'Gold price per gram',
      silverG: 'Silver (grams)', silverPrice: 'Silver price per gram',
      cash: 'Cash and bank balance', trade: 'Value of trade goods',
      other: 'Other zakatable wealth (e.g. money owed to you)', debts: 'Debts you owe (deducted)',
      basis: 'Measure nisab by?', basisSilver: 'Silver nisab (cautious, most scholars)',
      basisGold: 'Gold nisab', totalAssets: 'Total wealth', netWealth: 'Wealth after debts',
      goldNisab: 'Gold nisab (87.48 g)', silverNisab: 'Silver nisab (612.36 g)',
      zakatDue: 'Your Zakat (2.5%)', notDue: 'Wealth is below nisab — no Zakat is due on it.',
      needPrice: 'Enter the per-gram price of gold or silver to know the nisab.',
      zNote: 'Condition: a full lunar year (hawl) must pass over the wealth. Silver nisab is 200 dirhams (Sahih al-Bukhari 1454), gold nisab 20 dinars (Sunan Abi Dawud 1573), and the rate is a quarter of a tenth — 2.5%. For personal jewellery and special cases, please ask a scholar.',
      tIntro: 'Tick today’s worship — it saves automatically.',
      fard: 'Fard', sunnah: 'Sunnah', quranPages: 'Quran pages', azkar: 'Morning & evening azkaar',
      istighfar: 'Istighfar (times)', durood: 'Durood (times)', sadaqah: 'Gave sadaqah',
      today: 'Today’s completion', last7: 'Last 7 days', fardOf: 'Fard prayers',
      jIntro: 'Write your own mosque’s Jama‘at times — they are saved, and the next Jama‘at is shown for you.',
      mosque: 'Mosque name', nextJamaat: 'Next Jama‘at', inTime: 'in', tomorrow: 'tomorrow',
      jNone: 'No times written yet — enter them below and they save automatically.',
      jNote: 'Jama‘at times belong to each mosque and change with the season; when your mosque changes them, update them here too.',
      fIntro: 'When prayer time comes, if the app is open, a reminder banner appears at the top.',
      fOn: 'Turn reminder ON', fOff: 'Turn reminder OFF', fLead: 'How early?',
      fAtTime: 'At the exact time', fMin: 'minutes before', fTest: 'Preview the banner',
      fHonest: 'Honestly: this is a web app — it cannot silence your phone and cannot notify you while the app is closed. It only reminds you inside the open app. Silencing your phone yourself for prayer is closer to the Sunnah.',
      fBanner: 'It is time for prayer', fBannerSoon: 'Prayer time is near',
      fJamaatAt: 'Jama‘at at your mosque', dismiss: 'OK',
      aIntro: 'Asr begins by shadow length: one shadow-length for Shafi/Maliki/Hanbali, two shadow-lengths according to Imam Abu Hanifah (may Allah have mercy on him).',
      hanafi: 'Hanafi (two shadows)', shafi: 'Shafi / Maliki / Hanbali (one shadow)',
      aToday: 'Today’s Asr time', aApplied: 'This choice also applies on the Prayer Times page (you can change it in Settings too).',
      aNow: 'Current choice'
    },
    ko: {
      section: '추가 도구', back: '← 뒤로',
      zakat: '자카트 계산기', tracker: '일일 이바다 기록',
      jamaat: '모스크 자마트 시간', focus: '예배 집중 알림',
      asr: '아스르 시간 — 하나피 / 샤피',
      prayers: { fajr: '파즈르', dhuhr: '주흐르', asr: '아스르', maghrib: '마그립', isha: '이샤', jumuah: '주무아' },
      offline: '모두 휴대폰에 저장되며 인터넷 없이 작동합니다.',
      zIntro: '재산을 입력하면 자카트(2.5%)가 자동 계산됩니다.',
      currency: '통화 이름', goldG: '금 (그램)', goldPrice: '금 1그램 가격',
      silverG: '은 (그램)', silverPrice: '은 1그램 가격',
      cash: '현금과 은행 잔고', trade: '상품 가치',
      other: '기타 자카트 대상 재산 (예: 받을 돈)', debts: '갚을 빚 (차감됩니다)',
      basis: '니사브 기준은?', basisSilver: '은 니사브 (신중함, 다수 학자)',
      basisGold: '금 니사브', totalAssets: '총 재산', netWealth: '빚 차감 후 재산',
      goldNisab: '금 니사브 (87.48g)', silverNisab: '은 니사브 (612.36g)',
      zakatDue: '내 자카트 (2.5%)', notDue: '재산이 니사브보다 적어 자카트 의무가 없습니다.',
      needPrice: '니사브를 알려면 금 또는 은의 그램당 가격을 입력하세요.',
      zNote: '조건: 재산에 음력 1년(하울)이 지나야 합니다. 은 니사브는 200디르함(사히 알부카리 1454), 금 니사브는 20디나르(수난 아비 다우드 1573), 비율은 2.5%입니다. 개인 장신구 등 특별한 경우는 학자에게 문의하세요.',
      tIntro: '오늘의 예배를 표시하세요 — 자동 저장됩니다.',
      fard: '파르드', sunnah: '순나', quranPages: '꾸란 페이지', azkar: '아침·저녁 아즈카르',
      istighfar: '이스티그파르 (회)', durood: '두루드 (회)', sadaqah: '자선을 베풂',
      today: '오늘의 완성도', last7: '최근 7일', fardOf: '파르드 예배',
      jIntro: '내 모스크의 자마트 시간을 입력하세요 — 저장되고 다음 자마트가 표시됩니다.',
      mosque: '모스크 이름', nextJamaat: '다음 자마트', inTime: '후', tomorrow: '내일',
      jNone: '아직 입력된 시간이 없습니다 — 아래에 입력하면 자동 저장됩니다.',
      jNote: '자마트 시간은 모스크마다 다르고 계절에 따라 바뀝니다. 모스크에서 바뀌면 여기서도 수정하세요.',
      fIntro: '예배 시간이 되면 앱이 열려 있을 때 상단에 알림 배너가 나타납니다.',
      fOn: '알림 켜기', fOff: '알림 끄기', fLead: '얼마나 일찍?',
      fAtTime: '정시에', fMin: '분 전', fTest: '배너 미리보기',
      fHonest: '솔직히 말씀드리면, 이것은 웹 앱이라 휴대폰을 무음으로 만들 수 없고 앱이 닫혀 있으면 알림도 보낼 수 없습니다. 열린 앱 안에서만 알려 줍니다.',
      fBanner: '예배 시간입니다', fBannerSoon: '예배 시간이 가깝습니다',
      fJamaatAt: '내 모스크 자마트', dismiss: '확인',
      aIntro: '아스르는 그림자 길이로 시작됩니다: 샤피/말리키/한발리는 그림자 1배, 이맘 아부 하니파는 2배입니다.',
      hanafi: '하나피 (그림자 2배)', shafi: '샤피 / 말리키 / 한발리 (그림자 1배)',
      aToday: '오늘 아스르 시간', aApplied: '이 선택은 예배 시간 페이지에도 적용됩니다(설정에서도 변경 가능).',
      aNow: '현재 선택'
    }
  };
  var AR = { zakat: 'اَلزَّكَاة', tracker: 'مُتَابَعَةُ الْعِبَادَة', jamaat: 'جَمَاعَةُ الْمَسْجِد', focus: 'اَلتَّرْكِيزُ لِلصَّلَاة', asr: 'وَقْتُ الْعَصْر' };
  function L() { return T[curLang()] || T.en; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function store(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function fmtMoney(n, cur) {
    return (cur ? esc(cur) + ' ' : '') + Math.round(n).toLocaleString('en-US');
  }

  /* ---------------- apni CSS (sirf swzt- prefix, purani CSS untouched) */
  var css = [
    '.swzt-ar{font-family:"Traditional Arabic",Amiri,serif;direction:rtl;color:#b8860b;font-size:1.25rem;line-height:1.9;text-align:center;margin:0}',
    '.swzt-card{background:rgba(255,255,255,.9);border:1px solid rgba(184,134,11,.4);border-radius:22px;padding:20px;margin-bottom:16px;box-shadow:0 14px 34px rgba(11,61,46,.12)}',
    'body.dark .swzt-card{background:rgba(10,46,34,.92);color:#e8f3ec}',
    '.swzt-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px dashed rgba(184,134,11,.35);flex-wrap:wrap}',
    '.swzt-row:last-child{border-bottom:0}',
    '.swzt-row label{font-weight:700;flex:1 1 55%}',
    '.swzt-in{width:9.5em;max-width:45%;padding:10px 12px;border:1px solid rgba(11,107,74,.45);border-radius:12px;font:inherit;font-weight:700;background:#fffdf5;color:#0b3d2e;text-align:end}',
    'body.dark .swzt-in{background:#0a2e22;color:#e8f3ec}',
    '.swzt-in[type=time]{width:8.5em;text-align:center}',
    '.swzt-wide{width:100%;max-width:100%;text-align:start}',
    '.swzt-check{width:26px;height:26px;accent-color:#0b6b4a;flex:none}',
    '.swzt-big{text-align:center;font-size:1.5rem;font-weight:800;color:#0b6b4a;margin:8px 0}',
    'body.dark .swzt-big{color:#7fd6ae}',
    '.swzt-note{font-size:.92rem;line-height:1.9;opacity:.88}',
    '.swzt-bar{height:12px;border-radius:999px;background:rgba(184,134,11,.25);overflow:hidden;margin:8px 0}',
    '.swzt-bar i{display:block;height:100%;background:linear-gradient(90deg,#0b6b4a,#c9a227);border-radius:999px;transition:width .3s}',
    '.swzt-strip{display:flex;gap:8px;justify-content:space-between;text-align:center}',
    '.swzt-day{flex:1;border:1px solid rgba(184,134,11,.4);border-radius:14px;padding:8px 2px;background:rgba(255,255,255,.6)}',
    'body.dark .swzt-day{background:rgba(255,255,255,.06)}',
    '.swzt-day b{display:block;font-size:1.05rem;color:#0b6b4a}',
    'body.dark .swzt-day b{color:#7fd6ae}',
    '.swzt-day small{opacity:.75}',
    '.swzt-next{outline:2px solid #c9a227;border-radius:14px}',
    '.swzt-banner{position:fixed;top:12px;inset-inline:12px;z-index:55;background:linear-gradient(150deg,#0b6b4a,#064e36);color:#fdf8ec;border:1.5px solid #c9a227;border-radius:18px;padding:14px 16px;box-shadow:0 16px 40px rgba(0,0,0,.35);display:flex;align-items:center;gap:12px}',
    '.swzt-banner b{font-size:1.1rem}',
    '.swzt-banner button{margin-inline-start:auto;border:0;border-radius:999px;padding:9px 18px;font-weight:800;background:#f6d365;color:#5c4303;cursor:pointer;font-family:inherit;flex:none}',
    '.swzt-ur{font-family:"Jameel Noori Nastaleeq","Noto Nastaliq Urdu",serif;line-height:2}',
    '.swzt-en h2,.swzt-en .swzt-big{font-family:Fraunces,Manrope,serif}',
    '.swzt-ko{font-family:"Noto Sans KR",Manrope,sans-serif}'
  ].join('\n');
  var styleEl = document.createElement('style');
  styleEl.id = 'swzt-style';
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ---------------- view kholna / band karna ------------------------ */
  function mainEl() { return document.getElementById('main'); }
  function closeDrawer() {
    var d = document.getElementById('drawer'), o = document.getElementById('drawerOverlay');
    if (d) d.classList.remove('open');
    if (o) o.hidden = true;
    document.body.classList.remove('drawer-open');
  }
  function goHome() {
    try { view = 'home'; } catch (e) {} // script.js ka view, refreshView se takrao na ho
    if (typeof home === 'function') { try { home(); return; } catch (e) {} }
    location.reload();
  }
  function openView(tool, title, intro, bodyHTML) {
    var m = mainEl(); if (!m) return;
    try { view = 'swztools'; } catch (e) {}
    try { current = null; } catch (e) {}
    var lang = curLang();
    m.innerHTML =
      '<button class="back" id="swztBack">' + esc(L().back) + '</button>' +
      '<div class="sec-head swzt-' + lang + '"><p class="swzt-ar" lang="ar">' + esc(AR[tool] || '') + '</p>' +
      '<h2>' + esc(title) + '</h2><p>' + esc(intro) + '</p></div>' +
      '<div class="swzt-' + lang + '" dir="' + (lang === 'ur' ? 'rtl' : 'ltr') + '">' + bodyHTML +
      '<p class="swzt-note" style="text-align:center">' + esc(L().offline) + '</p></div>';
    document.getElementById('swztBack').onclick = goHome;
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  }

  /* ---------------- 1) Zakat calculator ----------------------------- */
  function zakatView() {
    var t = L();
    var s = store('swz-tools-zakat', { currency: 'Rs', basis: 'silver' });
    function field(key, label, type) {
      return '<div class="swzt-row"><label for="swzt-z-' + key + '">' + esc(label) + '</label>' +
        '<input class="swzt-in" id="swzt-z-' + key + '" data-z="' + key + '" type="' + (type || 'number') +
        '" inputmode="decimal" min="0" value="' + esc(s[key] == null ? '' : s[key]) + '"></div>';
    }
    openView('zakat', '🧮 ' + t.zakat, t.zIntro,
      '<div class="swzt-card">' +
      field('currency', t.currency, 'text') +
      field('goldG', t.goldG) + field('goldPrice', t.goldPrice) +
      field('silverG', t.silverG) + field('silverPrice', t.silverPrice) +
      field('cash', t.cash) + field('trade', t.trade) +
      field('other', t.other) + field('debts', t.debts) +
      '<div class="swzt-row"><label>' + esc(t.basis) + '</label><span>' +
      '<button class="cat" data-basis="silver">' + esc(t.basisSilver) + '</button> ' +
      '<button class="cat" data-basis="gold">' + esc(t.basisGold) + '</button></span></div>' +
      '<div id="swzt-z-out"></div>' +
      '<p class="swzt-note">' + esc(t.zNote) + '</p></div>');

    var out = document.getElementById('swzt-z-out');
    function render() {
      mainEl().querySelectorAll('[data-basis]').forEach(function (b) {
        b.classList.toggle('active', b.dataset.basis === s.basis);
      });
      var r = zakatCalc(s), cur = s.currency || '';
      var html =
        '<div class="swzt-row"><span>' + esc(t.totalAssets) + '</span><b>' + fmtMoney(r.assets, cur) + '</b></div>' +
        '<div class="swzt-row"><span>' + esc(t.netWealth) + '</span><b>' + fmtMoney(r.net, cur) + '</b></div>' +
        '<div class="swzt-row"><span>' + esc(t.goldNisab) + '</span><b>' + (r.goldNisab ? fmtMoney(r.goldNisab, cur) : '—') + '</b></div>' +
        '<div class="swzt-row"><span>' + esc(t.silverNisab) + '</span><b>' + (r.silverNisab ? fmtMoney(r.silverNisab, cur) : '—') + '</b></div>';
      if (r.priceMissing) html += '<p class="swzt-big">' + esc(t.needPrice) + '</p>';
      else if (r.due) html += '<p class="swzt-big">' + esc(t.zakatDue) + ': ' + fmtMoney(r.zakat, cur) + '</p>';
      else html += '<p class="swzt-big">' + esc(t.notDue) + '</p>';
      out.innerHTML = html;
    }
    mainEl().querySelectorAll('[data-z]').forEach(function (inp) {
      inp.oninput = function () { s[inp.dataset.z] = inp.value; save('swz-tools-zakat', s); render(); };
    });
    mainEl().querySelectorAll('[data-basis]').forEach(function (b) {
      b.onclick = function () { s.basis = b.dataset.basis; save('swz-tools-zakat', s); render(); };
    });
    render();
  }

  /* ---------------- 2) Daily Ibadah tracker ------------------------- */
  function trackerView() {
    var t = L(), lang = curLang();
    var all = store('swz-tools-ibadah', {});
    var today = dayKey(new Date());
    if (!all[today]) all[today] = { prayers: {} };
    var day = all[today];
    if (!day.prayers) day.prayers = {};
    // 90 din se purana record saaf (jagah bache)
    var cutoff = dayKey(new Date(Date.now() - 90 * 864e5));
    Object.keys(all).forEach(function (k) { if (k < cutoff) delete all[k]; });

    var rows = PRAYERS.map(function (k) {
      var p = day.prayers[k] || {};
      return '<div class="swzt-row"><label>' + esc(t.prayers[k]) + '</label><span>' +
        '<label><input type="checkbox" class="swzt-check" data-p="' + k + '" data-kind="f" ' + (p.f ? 'checked' : '') + '> ' + esc(t.fard) + '</label> ' +
        '<label><input type="checkbox" class="swzt-check" data-p="' + k + '" data-kind="s" ' + (p.s ? 'checked' : '') + '> ' + esc(t.sunnah) + '</label>' +
        '</span></div>';
    }).join('');
    function numRow(key, label) {
      return '<div class="swzt-row"><label for="swzt-t-' + key + '">' + esc(label) + '</label>' +
        '<input class="swzt-in" id="swzt-t-' + key + '" data-num="' + key + '" type="number" inputmode="numeric" min="0" value="' +
        esc(day[key] == null ? '' : day[key]) + '"></div>';
    }
    function checkRow(key, label) {
      return '<div class="swzt-row"><label for="swzt-t-' + key + '">' + esc(label) + '</label>' +
        '<input type="checkbox" class="swzt-check" id="swzt-t-' + key + '" data-check="' + key + '" ' + (day[key] ? 'checked' : '') + '></div>';
    }
    var strip = '';
    for (var i = 6; i >= 0; i--) {
      var d = new Date(Date.now() - i * 864e5), k2 = dayKey(d), sc = trackerScore(all[k2]);
      var wd = d.toLocaleDateString(lang === 'ur' ? 'ur-PK' : lang === 'ko' ? 'ko-KR' : 'en-GB', { weekday: 'short' });
      strip += '<div class="swzt-day' + (i === 0 ? ' swzt-next' : '') + '"><small>' + esc(wd) + '</small><b>' +
        sc.pct + '%</b><small>' + sc.fard + '/5 ' + esc(t.fardOf) + '</small></div>';
    }
    openView('tracker', '🌙 ' + t.tracker, t.tIntro,
      '<div class="swzt-card"><p class="swzt-big" id="swzt-t-score"></p>' +
      '<div class="swzt-bar"><i id="swzt-t-bar"></i></div>' + rows +
      numRow('quran', t.quranPages) + checkRow('azkar', t.azkar) +
      numRow('istighfar', t.istighfar) + numRow('durood', t.durood) +
      checkRow('sadaqah', t.sadaqah) + '</div>' +
      '<div class="swzt-card"><p class="swzt-note" style="text-align:center;font-weight:800">' + esc(t.last7) +
      '</p><div class="swzt-strip">' + strip + '</div></div>');

    function render() {
      var sc = trackerScore(day);
      document.getElementById('swzt-t-score').textContent = t.today + ': ' + sc.pct + '% (' + sc.done + '/' + sc.total + ')';
      document.getElementById('swzt-t-bar').style.width = sc.pct + '%';
    }
    function persist() { all[today] = day; save('swz-tools-ibadah', all); render(); }
    mainEl().querySelectorAll('[data-p]').forEach(function (c) {
      c.onchange = function () {
        if (!day.prayers[c.dataset.p]) day.prayers[c.dataset.p] = {};
        day.prayers[c.dataset.p][c.dataset.kind] = c.checked ? 1 : 0;
        persist();
      };
    });
    mainEl().querySelectorAll('[data-num]').forEach(function (inp) {
      inp.oninput = function () { day[inp.dataset.num] = inp.value; persist(); };
    });
    mainEl().querySelectorAll('[data-check]').forEach(function (c) {
      c.onchange = function () { day[c.dataset.check] = c.checked ? 1 : 0; persist(); };
    });
    render();
  }

  /* ---------------- 3) Masjid Jama'at timetable --------------------- */
  function fmt12(hhmm) {
    var p = hhmm.split(':'), h = +p[0], suf = h >= 12 ? 'PM' : 'AM';
    return (h % 12 || 12) + ':' + p[1] + ' ' + suf;
  }
  function jamaatView() {
    var t = L();
    var s = store('swz-tools-jamaat', { mosque: '', times: {} });
    if (!s.times) s.times = {};
    var keys = PRAYERS.concat(['jumuah']);
    openView('jamaat', '🕌 ' + t.jamaat, t.jIntro,
      '<div class="swzt-card"><div id="swzt-j-next"></div>' +
      '<div class="swzt-row"><label for="swzt-j-mosque">' + esc(t.mosque) + '</label>' +
      '<input class="swzt-in swzt-wide" id="swzt-j-mosque" type="text" maxlength="80" value="' + esc(s.mosque || '') + '"></div>' +
      keys.map(function (k) {
        return '<div class="swzt-row" data-jrow="' + k + '"><label for="swzt-j-' + k + '">' + esc(t.prayers[k]) + '</label>' +
          '<input class="swzt-in" id="swzt-j-' + k + '" data-j="' + k + '" type="time" value="' + esc(s.times[k] || '') + '"></div>';
      }).join('') +
      '<p class="swzt-note">' + esc(t.jNote) + '</p></div>');

    function render() {
      var now = new Date(), nx = nextJamaat(s.times, now);
      var box = document.getElementById('swzt-j-next');
      mainEl().querySelectorAll('[data-jrow]').forEach(function (r) {
        r.classList.toggle('swzt-next', !!nx && r.dataset.jrow === nx.key);
      });
      if (!nx) { box.innerHTML = '<p class="swzt-note" style="text-align:center">' + esc(t.jNone) + '</p>'; return; }
      var mins = Math.max(0, Math.round((nx.at - now) / 60000));
      var when = (nx.tomorrow ? t.tomorrow + ' ' : '') + fmt12(s.times[nx.key]);
      box.innerHTML = '<p class="swzt-big">' + esc(t.nextJamaat) + ': ' + esc(t.prayers[nx.key]) + ' — ' + esc(when) +
        '<br><small>' + esc(t.inTime) + ' ' + Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' +
        (s.mosque ? ' · ' + esc(s.mosque) : '') + '</small></p>';
    }
    document.getElementById('swzt-j-mosque').oninput = function (e) {
      s.mosque = e.target.value; save('swz-tools-jamaat', s); render();
    };
    mainEl().querySelectorAll('[data-j]').forEach(function (inp) {
      inp.onchange = function () { s.times[inp.dataset.j] = inp.value; save('swz-tools-jamaat', s); render(); };
    });
    render();
  }

  /* ---------------- prayer times helper (prayer.js / SWZ) ----------- */
  function tzOffset(tz, date) {
    try {
      var str = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).format(date);
      var m = str.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
      if (m) return +m[1] + (m[2] ? Math.sign(+m[1]) * (+m[2] / 60) : 0);
    } catch (e) {}
    return -date.getTimezoneOffset() / 60;
  }
  function todayTimes(asrOverride) {
    if (typeof SWZ === 'undefined' || !SWZ.prayerTimes) return null;
    var p = store('swz-place', null) || { name: 'Karachi, Pakistan', lat: 24.8608, lng: 67.0011, tz: 'Asia/Karachi' };
    var method = 'Karachi', asr = 2;
    try {
      method = localStorage.getItem('swz-method') || 'Karachi';
      asr = asrOverride || (+localStorage.getItem('swz-asr') || 2);
    } catch (e) {}
    var now = new Date();
    return { times: SWZ.prayerTimes(now, p.lat, p.lng, tzOffset(p.tz, now), { method: method, asr: asr }), place: p };
  }

  /* ---------------- 4) Namaz Focus reminder ------------------------- */
  var bannerEl = null;
  function showBanner(title, sub) {
    hideBanner();
    bannerEl = document.createElement('div');
    bannerEl.className = 'swzt-banner';
    bannerEl.setAttribute('role', 'alert');
    bannerEl.innerHTML = '<span style="font-size:1.6rem">🕌</span><span><b>' + esc(title) + '</b>' +
      (sub ? '<br><small>' + esc(sub) + '</small>' : '') + '</span>' +
      '<button type="button">' + esc(L().dismiss) + '</button>';
    bannerEl.querySelector('button').onclick = hideBanner;
    document.body.appendChild(bannerEl);
    if (navigator.vibrate) { try { navigator.vibrate([80, 60, 80]); } catch (e) {} }
    setTimeout(hideBanner, 5 * 60 * 1000);
  }
  function hideBanner() { if (bannerEl) { bannerEl.remove(); bannerEl = null; } }

  function focusCheck() {
    var s = store('swz-tools-focus', { on: 0, lead: 0 });
    if (!s.on) return;
    var got = todayTimes(); if (!got) return;
    var now = new Date(), nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    var leadH = num(s.lead) / 60, t = L();
    for (var i = 0; i < PRAYERS.length; i++) {
      var k = PRAYERS[i], at = got.times[k];
      if (!isFinite(at)) continue;
      // banner window: lead minutes pehle se namaz ke 10 minute baad tak, din mein ek dafa
      if (nowH >= at - leadH && nowH <= at + 10 / 60) {
        var mark = 'swz-tools-focus-shown-' + dayKey(now) + '-' + k;
        try { if (sessionStorage.getItem(mark)) return; sessionStorage.setItem(mark, '1'); } catch (e) {}
        var jam = store('swz-tools-jamaat', { times: {} });
        var sub = t.prayers[k] + ' · ' + SWZ.formatTime(at) +
          (jam.times && jam.times[k] ? ' · ' + t.fJamaatAt + ' ' + fmt12(jam.times[k]) : '');
        showBanner(nowH < at ? t.fBannerSoon : t.fBanner, sub);
        return;
      }
    }
  }
  setInterval(focusCheck, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) focusCheck(); });

  function focusView() {
    var t = L();
    var s = store('swz-tools-focus', { on: 0, lead: 0 });
    openView('focus', '🔔 ' + t.focus, t.fIntro,
      '<div class="swzt-card">' +
      '<div class="swzt-row"><label>' + esc(t.focus) + '</label>' +
      '<button class="cat" id="swzt-f-toggle"></button></div>' +
      '<div class="swzt-row"><label>' + esc(t.fLead) + '</label><span id="swzt-f-leads">' +
      [0, 5, 10, 15].map(function (m) {
        return '<button class="cat" data-lead="' + m + '">' + esc(m === 0 ? t.fAtTime : m + ' ' + t.fMin) + '</button>';
      }).join(' ') + '</span></div>' +
      '<div class="swzt-row"><label></label><button class="cat" id="swzt-f-test">' + esc(t.fTest) + '</button></div>' +
      '<p class="swzt-note">' + esc(t.fHonest) + '</p></div>');
    function render() {
      var b = document.getElementById('swzt-f-toggle');
      b.textContent = s.on ? 'ON — ' + t.fOff : 'OFF — ' + t.fOn;
      b.classList.toggle('active', !!s.on);
      mainEl().querySelectorAll('[data-lead]').forEach(function (x) {
        x.classList.toggle('active', +x.dataset.lead === num(s.lead));
      });
    }
    document.getElementById('swzt-f-toggle').onclick = function () {
      s.on = s.on ? 0 : 1; save('swz-tools-focus', s); render(); focusCheck();
    };
    mainEl().querySelectorAll('[data-lead]').forEach(function (x) {
      x.onclick = function () { s.lead = +x.dataset.lead; save('swz-tools-focus', s); render(); };
    });
    document.getElementById('swzt-f-test').onclick = function () { showBanner(t.fBanner, t.prayers.dhuhr); };
    render();
  }

  /* ---------------- 5) Asr Hanafi / Shafi toggle -------------------- */
  function asrView() {
    var t = L();
    var cur = 2;
    try { cur = +localStorage.getItem('swz-asr') || 2; } catch (e) {}
    var hanafi = todayTimes(2), shafi = todayTimes(1);
    function timeStr(got) {
      return got && typeof SWZ !== 'undefined' ? SWZ.formatTime(got.times.asr) : '--:--';
    }
    openView('asr', '🌇 ' + t.asr, t.aIntro,
      '<div class="swzt-card">' +
      '<div class="swzt-row"><label>' + esc(t.hanafi) + '</label><span><b>' + esc(timeStr(hanafi)) + '</b> ' +
      '<button class="cat" data-asr="2">' + esc(t.aNow) + '</button></span></div>' +
      '<div class="swzt-row"><label>' + esc(t.shafi) + '</label><span><b>' + esc(timeStr(shafi)) + '</b> ' +
      '<button class="cat" data-asr="1">' + esc(t.aNow) + '</button></span></div>' +
      '<p class="swzt-note">' + esc(t.aToday) + (hanafi ? ' · 📍 ' + esc(hanafi.place.name || '') : '') + '</p>' +
      '<p class="swzt-note">' + esc(t.aApplied) + '</p></div>');
    function render() {
      mainEl().querySelectorAll('[data-asr]').forEach(function (b) {
        var on = +b.dataset.asr === cur;
        b.classList.toggle('active', on);
        b.textContent = on ? '✓ ' + t.aNow : t.aNow;
      });
    }
    mainEl().querySelectorAll('[data-asr]').forEach(function (b) {
      b.onclick = function () {
        cur = +b.dataset.asr;
        try { localStorage.setItem('swz-asr', String(cur)); } catch (e) {} // Settings wali hi key
        render();
      };
    });
    render();
  }

  /* ---------------- drawer mein section append (tartib waisi ki waisi) */
  var TOOLS = [
    ['zakat', '🧮', zakatView],
    ['tracker', '🌙', trackerView],
    ['jamaat', '🕌', jamaatView],
    ['focus', '🔔', focusView],
    ['asr', '🌇', asrView]
  ];
  function injectDrawer() {
    var box = document.getElementById('drawerItems');
    if (!box || document.getElementById('swzt-drawer')) return;
    var t = L(), lang = curLang();
    var wrap = document.createElement('div');
    wrap.id = 'swzt-drawer';
    wrap.innerHTML = '<p class="drawer-sec">' + esc(t.section) + '</p>' + TOOLS.map(function (x) {
      return '<button class="drawer-item" data-swzt="' + x[0] + '"><span class="dicon">' + x[1] +
        '</span><span>' + esc(t[x[0]]) + '</span><span class="darrow">' + (lang === 'ur' ? '‹' : '›') + '</span></button>';
    }).join('');
    var foot = box.querySelector('.drawer-foot');
    if (foot) box.insertBefore(wrap, foot); else box.appendChild(wrap); // hamesha aakhir mein
    wrap.querySelectorAll('[data-swzt]').forEach(function (b) {
      b.onclick = function () {
        closeDrawer();
        var tool = TOOLS.filter(function (x) { return x[0] === b.dataset.swzt; })[0];
        if (tool) tool[2]();
      };
    });
  }
  function watchDrawer() {
    var box = document.getElementById('drawerItems');
    if (!box) return;
    injectDrawer();
    // buildDrawer() language change par menu dobara banata hai aur section
    // ura deta hai — observer usay wahin (aakhir mein) wapas laga deta hai.
    var obs = new MutationObserver(function () {
      if (!document.getElementById('swzt-drawer')) injectDrawer();
    });
    obs.observe(box, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchDrawer);
  else watchDrawer();
  focusCheck();

  window.SWZTools = pure; // test/debug ke liye
})();
