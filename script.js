const main=document.getElementById('main');
document.getElementById('yr').textContent=new Date().getFullYear();
const keys=Object.keys(DATA);
let selLang=localStorage.getItem('swz-sel-lang')||localStorage.getItem('swz-lang')||'ur';
let lang=['ur','en','ko'].includes(selLang)?selLang:'en';
const langInfo=()=>((window.SWZ_LANGS||[]).find(x=>x[0]===selLang)||['en','English','English','ltr',null]);
const uiPack=()=>((window.SWZ_UI||{})[selLang]||{});
const isBaseLang=()=>['ur','en','ko'].includes(selLang);
let current=null,cat='all',returnFolder=null,returnScrollY=null;
/* Malik ka naam har language mein: Urdu ملک زادہ, English Malik Zada, Korean 말릭 자다 */
const OWNER_NAME={ur:'ملک زادہ',en:'Malik Zada',ko:'말릭 자다'};
const ownerName=()=>OWNER_NAME[lang]||OWNER_NAME.en;
const UI={
ur:{dir:'rtl',folders:'📁 اذکار کے فولڈر',hint:'کسی فولڈر پر کلک کریں، اس کی دعائیں کھل جائیں گی',duas:'دعائیں',back:'← واپس فولڈر',times:'مرتبہ',tarjuma:'ترجمہ:',fazeelat:'فضیلت / اہمیت:',reset:'دوبارہ',readMore:'مزید پڑھیں ▼',readLess:'کم دکھائیں ▲',tag:'“خبردار! اللہ کے ذکر سے ہی دلوں کو سکون ملتا ہے۔” (الرعد: 28)',by:'از',dailyAyah:'📖 آج کی آیت',dailyHadith:'📜 آج کی حدیث',loading:'لوڈ ہو رہا ہے…',offline:'انٹرنیٹ نہیں ہے — آف لائن دعائیں نیچے موجود ہیں۔',fallback:'نوٹ: اس دعا کا ترجمہ فی الحال اردو میں ہے۔',cats:{all:'سب',azkaar:'اذکار و دعائیں',books:'کتبِ حدیث',history:'تاریخ و سیرت'}},
en:{dir:'ltr',folders:'📁 Dua Folders',hint:'Tap a folder to open its duas',duas:'duas',back:'← Back to Folders',times:'times',tarjuma:'Translation:',fazeelat:'Virtue / Importance:',reset:'Reset',readMore:'Read More ▼',readLess:'Show Less ▲',tag:'“Verily, in the remembrance of Allah do hearts find rest.” (Ar-Ra‘d: 28)',by:'by',dailyAyah:'📖 Ayah of the Day',dailyHadith:'📜 Hadith of the Day',loading:'Loading…',offline:'No internet — the offline duas below still work.',fallback:'Note: this dua’s translation is currently in Urdu.',cats:{all:'All',azkaar:'Azkaar & Duas',books:'Hadith Books',history:'History & Seerah'}},
ko:{dir:'ltr',folders:'📁 두아 폴더',hint:'폴더를 눌러 두아를 열어 보세요',duas:'개의 두아',back:'← 폴더로 돌아가기',times:'회',tarjuma:'번역:',fazeelat:'덕목 / 중요성:',reset:'초기화',readMore:'더 읽기 ▼',readLess:'접기 ▲',tag:'“실로 알라를 기억함으로써 마음이 평안을 얻느니라.” (아르라드: 28)',by:'제작',dailyAyah:'📖 오늘의 아야',dailyHadith:'📜 오늘의 하디스',loading:'불러오는 중…',offline:'인터넷이 없습니다 — 아래 오프라인 두아는 그대로 사용할 수 있습니다.',fallback:'참고: 이 두아의 번역은 현재 우르두어로 제공됩니다.',cats:{all:'전체',azkaar:'아즈카르와 두아',books:'하디스 책',history:'역사와 시라'}}
};
const F={
subah:{en:['Morning Azkaar','Authentic remembrances after Fajr'],ko:['아침 아즈카르','파즈르 후의 예언자적 기념']},
sham:{en:['Evening Azkaar','Authentic remembrances after Asr/Maghrib'],ko:['저녁 아즈카르','아스르/마그립 후의 예언자적 기념']},
munajat:{en:['Munajaat — Quranic Duas','Duas of the Prophets and believers in the Quran'],ko:['무나자트 — 꾸란의 두아','꾸란 속 예언자들과 신자들의 두아']},
rozmarra:{en:['Daily Life Duas','Duas for eating, sleeping, travel, home and every task'],ko:['일상생활 두아','식사, 수면, 여행, 집과 모든 일을 위한 두아']},
darood:{en:['Durood & Salaam','Virtue and words of sending blessings on the Prophet ﷺ'],ko:['두루드와 살람','예언자 ﷺ께 축복을 보내는 덕목과 문구']},
tasbeeh:{en:['Tasbeeh & Dhikr','Easy daily remembrances with great reward, with counter'],ko:['타스비와 지크르','큰 보상이 있는 쉬운 일상 기념, 카운터 포함']},
namaz:{en:['Prayer Duas','Wudu, prayer and after-prayer remembrances'],ko:['예배 두아','우두, 예배와 예배 후의 기념']},
quran:{en:['Surahs of the Quran','Complete virtuous surahs — tap Read More, works offline'],ko:['꾸란의 수라','덕목 있는 수라 전문 — 더 읽기, 오프라인 가능']},
hifazat:{en:['Protection Duas','Protection from every evil, envy and calamity'],ko:['보호 두아','모든 악과 질투와 재난으로부터의 보호']},
rizq:{en:['Rizq & Barakah','Duas for halal provision, blessing and relief'],ko:['리스크와 바라카','할랄 생계와 축복과 어려움을 위한 두아']},
ramadan:{en:['Ramadan & Hajj','Duas for fasting, Laylatul Qadr, Hajj and Umrah'],ko:['라마단과 핫즈','단식, 라일라툴 까드르, 핫즈와 움라 두아']},
mishkat:{en:['Duas from Mishkat al-Masabih','Selected authentic duas from Kitab ad-Da‘awaat'],ko:['미슈카트 알마사비흐의 두아','키탑 앗다아와트에서 선별한 두아']},
bukhari:{en:['Duas from Sahih al-Bukhari','Selected famous authentic duas with references'],ko:['사히 알부카리의 두아','출처와 함께 선별한 유명한 두아']},
muslim:{en:['Duas from Sahih Muslim','Selected famous authentic duas with references'],ko:['사히 무슬림의 두아','출처와 함께 선별한 유명한 두아']},
abudawud:{en:['Duas from Sunan Abi Dawud','Selected famous authentic duas with references'],ko:['수난 아비 다우드의 두아','출처와 함께 선별한 유명한 두아']},
tirmizi:{en:['Duas from Jami‘ at-Tirmidhi','Selected famous authentic duas with references'],ko:['자미 앗티르미디의 두아','출처와 함께 선별한 유명한 두아']},
nasai:{en:['Duas from Sunan an-Nasa’i','Selected famous authentic duas with references'],ko:['수난 안나사이의 두아','출처와 함께 선별한 유명한 두아']},
ibnmajah:{en:['Duas from Sunan Ibn Majah','Selected authentic duas with Urdu translation and references'],ko:['수난 이븐 마자의 두아','우르두 번역과 출처 포함']},
muwatta:{en:['Duas from Muwatta Imam Malik','Selected authentic duas with Urdu translation and references'],ko:['무왓타 이맘 말릭의 두아','우르두 번역과 출처 포함']},
musnadahmad:{en:['Duas from Musnad Ahmad','Selected authentic duas with Urdu translation and references'],ko:['무스나드 아흐마드의 두아','우르두 번역과 출처 포함']},
ibnhibban:{en:['Duas from Sahih Ibn Hibban','Selected authentic duas with Urdu translation and references'],ko:['사히 이븐 힙반의 두아','우르두 번역과 출처 포함']},
mustadrak:{en:['Duas from Mustadrak al-Hakim','Duas declared authentic by Imam al-Hakim, with references'],ko:['무스타드라크 알하킴의 두아','이맘 알하킴이 사히로 판정한 두아']},
mishkat2:{en:['More Duas from Mishkat','More selected authentic duas with references'],ko:['미슈카트의 추가 두아','출처와 함께 선별한 추가 두아']},
hisnehaseen:{en:['Duas from Hisn-e-Haseen','Selected authentic duas by Imam Ibn al-Jazari'],ko:['히스네 하신의 두아','이맘 이븐 알자자리의 선별 두아']},
kitabuddua:{en:['Duas from Kitab ad-Dua (Tabarani)','Selected authentic duas by Imam at-Tabarani'],ko:['키탑 앗두아 (타바라니)의 두아','이맘 앗타바라니의 선별 두아']},
amalyaum:{en:['Duas from Amal al-Yaum wal-Laylah','Selected authentic duas of Nasa’i and Ibn as-Sunni'],ko:['아말 알야움 왈라일라의 두아','나사이와 이븐 앗순니의 선별 두아']},
adhkar:{en:['Duas from Al-Adhkar (Nawawi)','Selected authentic duas by Imam an-Nawawi'],ko:['알아즈카르 (나와위)의 두아','이맘 안나와위의 선별 두아']},
anbiya:{en:['The Noble Prophets ﷺ','Lives, call and lessons of the famous Prophets in detail'],ko:['존귀한 예언자들 ﷺ','유명한 예언자들의 삶과 가르침']},
ghazwaat:{en:['Battles of the Prophet ﷺ','Details, causes and lessons of the famous expeditions'],ko:['예언자 ﷺ의 전투','유명한 원정들의 상세와 교훈']},
'islamic-history':{en:['Islamic History','Key events and personalities from the Rashidun to the Ottomans'],ko:['이슬람 역사','라시둔 시대부터 오스만 시대까지']},
seerat:{en:['Seerah of the Prophet ﷺ','From his blessed birth to his passing'],ko:['예언자 ﷺ의 시라','축복받은 탄생부터 서거까지']}
};
const CAT={azkaar:['subah','sham','munajat','rozmarra','darood','tasbeeh','namaz','quran','hifazat','rizq','ramadan'],books:['mishkat','bukhari','muslim','abudawud','tirmizi','nasai','ibnmajah','muwatta','musnadahmad','ibnhibban','mustadrak','mishkat2','hisnehaseen','kitabuddua','amalyaum','adhkar'],history:['anbiya','ghazwaat','islamic-history','seerat']};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let _tCache=null,_tKey='';
const t=()=>{if(isBaseLang())return UI[lang];if(_tKey===selLang&&_tCache)return _tCache;const u=uiPack();_tCache=Object.assign({},UI.en,{dir:langInfo()[3],folders:'📁 '+(u.folders||'Dua Folders'),hint:u.hint||UI.en.hint,duas:u.duas||'duas',back:'← '+(u.back||'Back'),times:u.times||'times',tarjuma:(u.translation||'Translation')+':',fazeelat:(u.virtue||'Virtue')+':',reset:u.reset||'Reset',readMore:(u.readMore||'Read More')+' ▼',readLess:(u.readLess||'Show Less')+' ▲',dailyAyah:'📖 '+(u.dailyAyah||'Ayah of the Day'),dailyHadith:'📜 '+(u.dailyHadith||'Hadith of the Day'),loading:(u.loading||'Loading')+'…',cats:{all:u.all||'All',azkaar:u.azkaarDuas||'Azkaar & Duas',books:u.hadithBooks||'Hadith Books',history:u.historySeerah||'History & Seerah'}});_tKey=selLang;return _tCache;};

// Inline Read More (Facebook/WhatsApp style): preview stays, the rest
// continues right after it in the same paragraph. Short text gets no button.
function collapsible(text,limit,firstLine){
  text=String(text??'');
  if(text.length<=limit)return esc(text);
  let cut=-1;
  if(firstLine){
    const nl=text.indexOf('\n');
    if(nl>0&&nl<=limit)cut=nl;
  }
  if(cut<0){
    if(text.length<=limit)return esc(text);
    cut=text.lastIndexOf(' ',limit);
    const nl=text.lastIndexOf('\n',limit);
    if(nl>cut&&nl>limit*0.4)cut=nl;
    if(cut<limit*0.4)cut=limit;
  }
  const preview=text.slice(0,cut).replace(/\s+$/,'');
  let rest=text.slice(cut);
  if(!rest.startsWith('\n'))rest=' '+rest.replace(/^\s+/,'');
  if(!rest.trim())return esc(text);
  return `<span class="rm-preview">${esc(preview)}</span><span class="rm-ellipsis">… </span><span class="rm-rest" hidden>${esc(rest)}</span> <button class="read-more" type="button" aria-expanded="false">${t().readMore}</button>`;
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('.read-more');if(!btn)return;
  const wrap=btn.parentElement,rest=wrap.querySelector('.rm-rest'),dots=wrap.querySelector('.rm-ellipsis');
  if(!rest)return;
  const open=rest.hidden;
  rest.hidden=!open;
  if(dots)dots.hidden=open;
  btn.textContent=open?t().readLess:t().readMore;
  btn.setAttribute('aria-expanded',open);
  btn.classList.toggle('open',open);
});
/* Mailing list har language mein apni language (Malik 2026-12-26): [title,desc,name,email,subscribe,note,success,errName,errEmail,errFail,errNet,subscribing] */
const MAIL_T=Object.assign({"ur": ["ہماری میلنگ لسٹ میں شامل ہوں", "روزانہ کی آیت، حدیث اور نئی ویڈیو کی خبر ای میل پر پائیں۔ آپ کا نام اور ای میل کسی دوسرے سبسکرائبر کو کبھی نہیں دکھایا جائے گا۔", "آپ کا نام", "ای میل ایڈریس", "سبسکرائب کریں", "Sunnah With Zohaib کی طرف سے روزانہ ای میل آئے گی۔ آپ کسی بھی وقت ان سبسکرائب کر سکتے ہیں۔", "جزاکم اللہ خیراً! آپ سبسکرائب ہو گئے ہیں۔ روزانہ کی آیت اور حدیث آپ کی ای میل پر ملے گی، ان شاء اللہ۔", "براہ کرم اپنا نام لکھیں۔", "براہ کرم درست ای میل لکھیں۔", "ابھی سبسکرائب نہیں ہو سکا۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔", "انٹرنیٹ کنکشن دیکھ کر دوبارہ کوشش کریں۔", "سبسکرائب ہو رہا ہے…"], "en": ["Join our mailing list", "Get the daily verse, hadith and news of new videos by email. Your name and email will never be shown to other subscribers.", "Your name", "Email address", "Subscribe", "Daily email from Sunnah With Zohaib. You can unsubscribe at any time.", "Jazakumullah khairan! You are subscribed. The daily verse and hadith will reach your email, In shaa Allah.", "Please write your name.", "Please write a correct email.", "Could not subscribe right now. Please try again later.", "Check your internet connection and try again.", "Subscribing…"], "ko": ["메일링 리스트에 가입하세요", "매일 아야와 하디스, 새 영상 소식을 이메일로 받아 보세요. 이름과 이메일은 다른 구독자에게 절대 공개되지 않습니다.", "이름", "이메일 주소", "구독하기", "Sunnah With Zohaib에서 매일 이메일을 보내 드립니다. 언제든지 구독을 취소할 수 있습니다.", "자자쿰물라후 카이란! 구독이 완료되었습니다. 매일 아야와 하디스가 이메일로 도착합니다, 인샤알라.", "이름을 입력해 주세요.", "올바른 이메일을 입력해 주세요.", "지금은 구독할 수 없습니다. 잠시 후 다시 시도해 주세요.", "인터넷 연결을 확인하고 다시 시도해 주세요.", "구독 중…"]},{"aa":["Ni posta liistah gac","Ayroh aayah, hadiis kee cusub videooyin xaagu postaah gey. Ku migaq kee ku posta kaxxa gacaanah ma mulcinta.","Ku migaq","Posta addres","Gac","Ayro posta Sunnah With Zohaib-k. Waktih tanih gac waasak geyta.","Jazakumullah khairan! Atu gacteh. Ayroh aayah kee hadiis ku postah geyta, In shaa Allah.","Ku migaq kutub.","Sahih posta kutub.","Tahak gac ma duddumta. Lakal elle cab.","Ku internet geytam yooxox kee elle cab.","Gacaanama…"],"ak":["Ka ho wo yɛn mailing list no mu","Nya da biara asɛm, hadith ne video foforo ho amanneɛbɔ wɔ email so. Wɔrenkyerɛ wo din ne wo email nkyerɛ afoforo a wɔagye atom da.","Wo din","Email address","Gye tom","Da biara email fi Sunnah With Zohaib. Wubetumi agyae bere biara.","Jazakumullah khairan! Woagye atom. Da biara asɛm ne hadith bɛba wo email so, In shaa Allah.","Yɛ srɛ wo, kyerɛw wo din.","Yɛ srɛ wo, kyerɛw email a ɛyɛ nokware.","Yɛantumi annye atom seesei. Yɛ srɛ wo, sɔ hwɛ bio akyiri yi.","Hwɛ wo intanɛt nkitahodi na sɔ hwɛ bio.","Yɛregye atom…"],"am":["ወደ የኢሜል ዝርዝራችን ይቀላቀሉ","የዕለቱን አንቀጽ፣ ሐዲስ እና የአዳዲስ ቪዲዮዎች ዜና በኢሜል ያግኙ። ስምዎ እና ኢሜልዎ ለሌሎች ተመዝጋቢዎች በፍጹም አይታዩም።","ስምዎ","የኢሜል አድራሻ","ይመዝገቡ","ከSunnah With Zohaib ዕለታዊ ኢሜል። በማንኛውም ጊዜ ምዝገባዎን መሰረዝ ይችላሉ።","ጃዛኩሙላሁ ኸይራን! ተመዝግበዋል። የዕለቱ አንቀጽ እና ሐዲስ ወደ ኢሜልዎ ይደርሳል፣ ኢንሻ አላህ።","እባክዎ ስምዎን ይጻፉ።","እባክዎ ትክክለኛ ኢሜል ይጻፉ።","አሁን መመዝገብ አልተቻለም። እባክዎ በኋላ እንደገና ይሞክሩ።","የኢንተርኔት ግንኙነትዎን ያረጋግጡ እና እንደገና ይሞክሩ።","በመመዝገብ ላይ…"],"ar":["انضم إلى قائمتنا البريدية","احصل على الآية اليومية والحديث وأخبار الفيديوهات الجديدة عبر البريد الإلكتروني. لن يظهر اسمك وبريدك الإلكتروني أبدًا للمشتركين الآخرين.","اسمك","البريد الإلكتروني","اشترك","بريد يومي من Sunnah With Zohaib. يمكنك إلغاء الاشتراك في أي وقت.","جزاكم الله خيرًا! لقد اشتركت. ستصلك الآية اليومية والحديث إلى بريدك الإلكتروني، إن شاء الله.","يرجى كتابة اسمك.","يرجى كتابة بريد إلكتروني صحيح.","تعذر الاشتراك الآن. يرجى المحاولة مرة أخرى لاحقًا.","تحقق من اتصالك بالإنترنت وحاول مرة أخرى.","جارٍ الاشتراك…"],"as":["আমাৰ মেইলিং তালিকাত যোগদান কৰক","দৈনিক আয়াত, হাদীছ আৰু নতুন ভিডিঅ’ৰ খবৰ ইমেইলযোগে পাওক। আপোনাৰ নাম আৰু ইমেইল আন গ্ৰাহকসকলক কেতিয়াও দেখুওৱা নহ’ব।","আপোনাৰ নাম","ইমেইল ঠিকনা","সদস্য হওক","Sunnah With Zohaib-ৰ পৰা দৈনিক ইমেইল। আপুনি যিকোনো সময়তে সদস্যতা বাতিল কৰিব পাৰে।","জাযাকুমুল্লাহ খাইৰান! আপুনি সদস্য হৈছে। দৈনিক আয়াত আৰু হাদীছ আপোনাৰ ইমেইলত পাব, ইনশ্বা আল্লাহ।","অনুগ্ৰহ কৰি আপোনাৰ নাম লিখক।","অনুগ্ৰহ কৰি শুদ্ধ ইমেইল লিখক।","এতিয়া সদস্য হ’ব পৰা নগ’ল। অনুগ্ৰহ কৰি পিছত আকৌ চেষ্টা কৰক।","আপোনাৰ ইণ্টাৰনেট সংযোগ পৰীক্ষা কৰি আকৌ চেষ্টা কৰক।","সদস্য হৈ আছে…"],"az":["Poçt siyahımıza qoşulun","Gündəlik ayəni, hədisi və yeni videolar haqqında xəbərləri e-poçtla alın. Adınız və e-poçtunuz digər abunəçilərə heç vaxt göstərilməyəcək.","Adınız","E-poçt ünvanı","Abunə olun","Sunnah With Zohaib-dən gündəlik e-poçt. İstənilən vaxt abunəlikdən çıxa bilərsiniz.","Cəzakumullah xayran! Abunə oldunuz. Gündəlik ayə və hədis e-poçtunuza çatacaq, İnşallah.","Zəhmət olmasa adınızı yazın.","Zəhmət olmasa düzgün e-poçt yazın.","İndi abunə olmaq mümkün olmadı. Zəhmət olmasa sonra yenidən cəhd edin.","İnternet bağlantınızı yoxlayın və yenidən cəhd edin.","Abunə olunur…"],"bn":["আমাদের মেইলিং তালিকায় যোগ দিন","দৈনিক আয়াত, হাদিস এবং নতুন ভিডিওর খবর ইমেইলে পান। আপনার নাম ও ইমেইল অন্য গ্রাহকদের কখনো দেখানো হবে না।","আপনার নাম","ইমেইল ঠিকানা","সাবস্ক্রাইব করুন","Sunnah With Zohaib থেকে দৈনিক ইমেইল। আপনি যেকোনো সময় সাবস্ক্রিপশন বাতিল করতে পারবেন।","জাযাকুমুল্লাহু খাইরান! আপনি সাবস্ক্রাইব করেছেন। দৈনিক আয়াত ও হাদিস আপনার ইমেইলে পৌঁছাবে, ইনশাআল্লাহ।","অনুগ্রহ করে আপনার নাম লিখুন।","অনুগ্রহ করে সঠিক ইমেইল লিখুন।","এখন সাবস্ক্রাইব করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।","আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।","সাবস্ক্রাইব করা হচ্ছে…"],"bs":["Pridružite se našoj mailing listi","Primajte dnevni ajet, hadis i vijesti o novim videozapisima e-poštom. Vaše ime i e-pošta nikada neće biti prikazani drugim pretplatnicima.","Vaše ime","Adresa e-pošte","Pretplatite se","Dnevna e-pošta od Sunnah With Zohaib. Možete se odjaviti u bilo kojem trenutku.","Džezakumullah hajran! Pretplaćeni ste. Dnevni ajet i hadis stići će na vašu e-poštu, inšallah.","Molimo upišite svoje ime.","Molimo upišite ispravnu e-poštu.","Trenutno se nije moguće pretplatiti. Molimo pokušajte kasnije ponovo.","Provjerite internetsku vezu i pokušajte ponovo.","Pretplaćivanje…"],"ceb":["Apil sa among mailing list","Kuhaa ang adlaw-adlaw nga bersikulo, hadith ug balita sa bag-ong mga video pinaagi sa email. Ang imong ngalan ug email dili gayod ipakita sa ubang mga subscriber.","Imong ngalan","Email address","Mag-subscribe","Adlaw-adlaw nga email gikan sa Sunnah With Zohaib. Mahimo kang mo-unsubscribe bisan unsang orasa.","Jazakumullah khairan! Naka-subscribe ka na. Ang adlaw-adlaw nga bersikulo ug hadith moabot sa imong email, In shaa Allah.","Palihug isulat ang imong ngalan.","Palihug isulat ang husto nga email.","Dili maka-subscribe karon. Palihug sulayi pag-usab unya.","Susiha ang imong koneksyon sa internet ug sulayi pag-usab.","Nag-subscribe…"],"de":["Tragen Sie sich in unsere Mailingliste ein","Erhalten Sie den täglichen Vers, Hadith und Neuigkeiten zu neuen Videos per E-Mail. Ihr Name und Ihre E-Mail werden anderen Abonnenten niemals gezeigt.","Ihr Name","E-Mail-Adresse","Abonnieren","Tägliche E-Mail von Sunnah With Zohaib. Sie können sich jederzeit abmelden.","Jazakumullah khairan! Sie sind abonniert. Der tägliche Vers und Hadith erreichen Ihre E-Mail, In shaa Allah.","Bitte geben Sie Ihren Namen ein.","Bitte geben Sie eine korrekte E-Mail ein.","Abonnement derzeit nicht möglich. Bitte versuchen Sie es später erneut.","Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.","Wird abonniert…"],"es":["Únete a nuestra lista de correo","Recibe por correo el versículo diario, el hadiz y las novedades de nuevos videos. Tu nombre y correo nunca se mostrarán a otros suscriptores.","Tu nombre","Dirección de correo electrónico","Suscribirse","Correo diario de Sunnah With Zohaib. Puedes cancelar tu suscripción en cualquier momento.","¡Jazakumullah khairan! Ya estás suscrito. El versículo y el hadiz diarios llegarán a tu correo, In shaa Allah.","Por favor escribe tu nombre.","Por favor escribe un correo correcto.","No se pudo suscribir ahora. Inténtalo de nuevo más tarde.","Comprueba tu conexión a internet e inténtalo de nuevo.","Suscribiendo…"],"fa":["به فهرست پستی ما بپیوندید","آیه روزانه، حدیث و خبر ویدیوهای جدید را با ایمیل دریافت کنید. نام و ایمیل شما هرگز به مشترکین دیگر نشان داده نخواهد شد.","نام شما","نشانی ایمیل","مشترک شوید","ایمیل روزانه از Sunnah With Zohaib. هر زمان می‌توانید اشتراک را لغو کنید.","جزاکم‌الله خیراً! شما مشترک شدید. آیه و حدیث روزانه به ایمیل شما خواهد رسید، ان‌شاءالله.","لطفاً نام خود را بنویسید.","لطفاً ایمیل درستی بنویسید.","اکنون نمی‌توان مشترک شد. لطفاً بعداً دوباره تلاش کنید.","اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید.","در حال اشتراک…"],"ff":["Naatnu e doggol men email","Heɓ aaya ñalnde, hadiis e kabaruuji wideooji kesi e email. Innde maa e email maa meeɗaa hollirteede yimɓe woɗɓe.","Innde maa","Adres email","Naatnu","Email ñalnde kala ummoraade Sunnah With Zohaib. A waawi dartinde naatgol ngol sahaa kala.","Jazakumullah khairan! A naatii. Aaya ñalnde e hadiis njottoto email maa, In shaa Allah.","Tiiɗno winnd innde maa.","Tiiɗno winnd email goonga.","Naatgol waawaaka jooni. Tiiɗno eto kadi caggal.","Ƴeew jokkondiral maa internet e eto kadi.","Naatgol…"],"fr":["Rejoignez notre liste de diffusion","Recevez par e-mail le verset quotidien, le hadith et les nouveautés des vidéos. Votre nom et votre e-mail ne seront jamais montrés aux autres abonnés.","Votre nom","Adresse e-mail","S'abonner","E-mail quotidien de Sunnah With Zohaib. Vous pouvez vous désabonner à tout moment.","Jazakumullah khairan ! Vous êtes abonné. Le verset et le hadith quotidiens arriveront dans votre e-mail, In shaa Allah.","Veuillez écrire votre nom.","Veuillez écrire un e-mail correct.","Impossible de s'abonner pour le moment. Veuillez réessayer plus tard.","Vérifiez votre connexion internet et réessayez.","Abonnement en cours…"],"gu":["અમારી મેઇલિંગ સૂચિમાં જોડાઓ","દૈનિક આયત, હદીસ અને નવા વિડિયોના સમાચાર ઇમેઇલ દ્વારા મેળવો. તમારું નામ અને ઇમેઇલ અન્ય સબ્સ્ક્રાઇબર્સને ક્યારેય બતાવવામાં આવશે નહીં.","તમારું નામ","ઇમેઇલ સરનામું","સબ્સ્ક્રાઇબ કરો","Sunnah With Zohaib તરફથી દૈનિક ઇમેઇલ. તમે કોઈપણ સમયે અનસબ્સ્ક્રાઇબ કરી શકો છો.","જઝાકુમુલ્લાહ ખૈરન! તમે સબ્સ્ક્રાઇબ થઈ ગયા છો. દૈનિક આયત અને હદીસ તમારા ઇમેઇલ પર પહોંચશે, ઇન્શાઅલ્લાહ.","કૃપા કરીને તમારું નામ લખો.","કૃપા કરીને સાચો ઇમેઇલ લખો.","અત્યારે સબ્સ્ક્રાઇબ કરી શકાયું નથી. કૃપા કરીને પછીથી ફરી પ્રયાસ કરો.","તમારું ઇન્ટરનેટ કનેક્શન તપાસો અને ફરી પ્રયાસ કરો.","સબ્સ્ક્રાઇબ થઈ રહ્યું છે…"],"ha":["Shiga jerin imel ɗinmu","Karɓi ayar yau da kullum, hadisi da labarin sabbin bidiyo ta imel. Ba za a taɓa nuna sunanka da imel ɗinka ga sauran masu biyan kuɗi ba.","Sunanka","Adireshin imel","Yi rajista","Imel na yau da kullum daga Sunnah With Zohaib. Za ka iya fita a kowane lokaci.","Jazakumullah khairan! Ka yi rajista. Ayar yau da kullum da hadisi za su isa imel ɗinka, In shaa Allah.","Don Allah rubuta sunanka.","Don Allah rubuta imel daidai.","Ba a iya yin rajista yanzu ba. Don Allah sake gwadawa daga baya.","Duba haɗin intanet ɗinka ka sake gwadawa.","Ana yin rajista…"],"hi":["हमारी मेलिंग सूची से जुड़ें","रोज़ाना की आयत, हदीस और नए वीडियो की खबर ईमेल से पाएं। आपका नाम और ईमेल अन्य सब्सक्राइबर्स को कभी नहीं दिखाया जाएगा।","आपका नाम","ईमेल पता","सब्सक्राइब करें","Sunnah With Zohaib से रोज़ाना ईमेल। आप किसी भी समय अनसब्सक्राइब कर सकते हैं।","जज़ाकुमुल्लाह ख़ैरन! आप सब्सक्राइब हो गए हैं। रोज़ाना की आयत और हदीस आपके ईमेल पर पहुंचेगी, इन्शा अल्लाह।","कृपया अपना नाम लिखें।","कृपया सही ईमेल लिखें।","अभी सब्सक्राइब नहीं हो सका। कृपया बाद में फिर कोशिश करें।","अपना इंटरनेट कनेक्शन जांचें और फिर कोशिश करें।","सब्सक्राइब हो रहा है…"],"hr":["Pridružite se našoj mailing listi","Primajte dnevni ajet, hadis i novosti o novim videozapisima e-poštom. Vaše ime i e-pošta nikada neće biti prikazani drugim pretplatnicima.","Vaše ime","Adresa e-pošte","Pretplatite se","Dnevna e-pošta od Sunnah With Zohaib. Možete se odjaviti u bilo kojem trenutku.","Džezakumullah hajran! Pretplaćeni ste. Dnevni ajet i hadis stići će na vašu e-poštu, inšallah.","Molimo upišite svoje ime.","Molimo upišite ispravnu e-poštu.","Trenutno se nije moguće pretplatiti. Molimo pokušajte kasnije ponovno.","Provjerite internetsku vezu i pokušajte ponovno.","Pretplaćivanje…"],"id":["Bergabunglah dengan milis kami","Dapatkan ayat harian, hadis, dan kabar video baru melalui email. Nama dan email Anda tidak akan pernah ditampilkan kepada pelanggan lain.","Nama Anda","Alamat email","Berlangganan","Email harian dari Sunnah With Zohaib. Anda dapat berhenti berlangganan kapan saja.","Jazakumullah khairan! Anda sudah berlangganan. Ayat dan hadis harian akan sampai ke email Anda, In shaa Allah.","Silakan tulis nama Anda.","Silakan tulis email yang benar.","Tidak dapat berlangganan saat ini. Silakan coba lagi nanti.","Periksa koneksi internet Anda dan coba lagi.","Berlangganan…"],"ja":["メーリングリストに参加","毎日の節、ハディース、新しい動画のお知らせをメールで受け取りましょう。あなたの名前とメールアドレスが他の登録者に表示されることは決してありません。","お名前","メールアドレス","登録する","Sunnah With Zohaibからの毎日のメール。いつでも登録解除できます。","ジャザクムッラーフ・ハイラン！登録が完了しました。毎日の節とハディースがあなたのメールに届きます。インシャーアッラー。","お名前を入力してください。","正しいメールアドレスを入力してください。","現在登録できません。後でもう一度お試しください。","インターネット接続を確認して、もう一度お試しください。","登録中…"],"ka":["შემოგვიერთდით საფოსტო სიაში","მიიღეთ ყოველდღიური აიათი, ჰადისი და ახალი ვიდეოების ამბები ელფოსტით. თქვენი სახელი და ელფოსტა არასოდეს გამოჩნდება სხვა გამომწერებისთვის.","თქვენი სახელი","ელფოსტის მისამართი","გამოწერა","ყოველდღიური ელფოსტა Sunnah With Zohaib-დან. გამოწერის გაუქმება შეგიძლიათ ნებისმიერ დროს.","ჯაზაკუმულლაჰ ხაირან! თქვენ გამოიწერეთ. ყოველდღიური აიათი და ჰადისი თქვენს ელფოსტაზე მოვა, ინ შა ალლაჰ.","გთხოვთ დაწეროთ თქვენი სახელი.","გთხოვთ დაწეროთ სწორი ელფოსტა.","ამჟამად გამოწერა ვერ მოხერხდა. გთხოვთ სცადოთ მოგვიანებით.","შეამოწმეთ ინტერნეტკავშირი და სცადეთ ხელახლა.","გამოწერა მიმდინარეობს…"],"km":["ចូលរួមបញ្ជីសំបុត្ររបស់យើង","ទទួលបានខគម្ពីរប្រចាំថ្ងៃ ហាឌីស និងដំណឹងវីដេអូថ្មីតាមអ៊ីមែល។ ឈ្មោះ និងអ៊ីមែលរបស់អ្នកនឹងមិនត្រូវបានបង្ហាញដល់អ្នកជាវផ្សេងទៀតឡើយ។","ឈ្មោះរបស់អ្នក","អាសយដ្ឋានអ៊ីមែល","ជាវ","អ៊ីមែលប្រចាំថ្ងៃពី Sunnah With Zohaib។ អ្នកអាចឈប់ជាវបានគ្រប់ពេល។","Jazakumullah khairan! អ្នកបានជាវហើយ។ ខគម្ពីរ និងហាឌីសប្រចាំថ្ងៃនឹងទៅដល់អ៊ីមែលរបស់អ្នក In shaa Allah។","សូមសរសេរឈ្មោះរបស់អ្នក។","សូមសរសេរអ៊ីមែលត្រឹមត្រូវ។","មិនអាចជាវបានឥឡូវនេះទេ។ សូមព្យាយាមម្តងទៀតនៅពេលក្រោយ។","ពិនិត្យការតភ្ជាប់អ៊ីនធឺណិតរបស់អ្នក ហើយព្យាយាមម្តងទៀត។","កំពុងជាវ…"],"kn":["ನಮ್ಮ ಮೇಲಿಂಗ್ ಪಟ್ಟಿಗೆ ಸೇರಿ","ದೈನಂದಿನ ಆಯತ್, ಹದೀಸ್ ಮತ್ತು ಹೊಸ ವೀಡಿಯೊಗಳ ಸುದ್ದಿಯನ್ನು ಇಮೇಲ್ ಮೂಲಕ ಪಡೆಯಿರಿ. ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಇಮೇಲ್ ಇತರ ಚಂದಾದಾರರಿಗೆ ಎಂದಿಗೂ ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.","ನಿಮ್ಮ ಹೆಸರು","ಇಮೇಲ್ ವಿಳಾಸ","ಚಂದಾದಾರರಾಗಿ","Sunnah With Zohaib ನಿಂದ ದೈನಂದಿನ ಇಮೇಲ್. ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಚಂದಾದಾರಿಕೆ ರದ್ದುಗೊಳಿಸಬಹುದು.","ಜಝಾಕುಮುಲ್ಲಾಹ್ ಖೈರನ್! ನೀವು ಚಂದಾದಾರರಾಗಿದ್ದೀರಿ. ದೈನಂದಿನ ಆಯತ್ ಮತ್ತು ಹದೀಸ್ ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ ತಲುಪುತ್ತದೆ, ಇನ್ಶಾ ಅಲ್ಲಾಹ್.","ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ಬರೆಯಿರಿ.","ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ಬರೆಯಿರಿ.","ಈಗ ಚಂದಾದಾರರಾಗಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.","ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.","ಚಂದಾದಾರರಾಗುತ್ತಿದೆ…"],"ku":["Tev li lîsteya me ya e-nameyê bibin","Ayeta rojane, hedîs û nûçeyên vîdyoyên nû bi e-nameyê bistînin. Nav û e-nameya we qet ji aboneyên din re nayê nîşandan.","Navê we","Navnîşana e-nameyê","Abone bibin","E-nameya rojane ji Sunnah With Zohaib. Hûn dikarin her dem abonementê betal bikin.","Cezakumullah xeyran! Hûn abone bûn. Ayet û hedîsa rojane dê bigihîje e-nameya we, înşallah.","Ji kerema xwe navê xwe binivîsin.","Ji kerema xwe e-nameyek rast binivîsin.","Niha abonebûn ne mumkin bû. Ji kerema xwe paşê dîsa biceribînin.","Girêdana xwe ya înternetê kontrol bikin û dîsa biceribînin.","Abone dibe…"],"ky":["Почта тизмебизге кошулуңуз","Күнүмдүк аятты, хадисти жана жаңы видеолор тууралуу кабарларды электрондук почта аркылуу алыңыз. Атыңыз жана почтаңыз башка жазылуучуларга эч качан көрсөтүлбөйт.","Атыңыз","Электрондук почта дареги","Жазылуу","Sunnah With Zohaibден күнүмдүк кат. Каалаган убакта жазылуудан чыга аласыз.","Жазакумуллах хайран! Сиз жазылдыңыз. Күнүмдүк аят жана хадис почтаңызга жетет, инша Аллах.","Сураныч, атыңызды жазыңыз.","Сураныч, туура электрондук почта жазыңыз.","Азыр жазылуу мүмкүн болбоду. Сураныч, кийинчерээк кайра аракет кылыңыз.","Интернет байланышыңызды текшерип, кайра аракет кылыңыз.","Жазылып жатат…"],"ln":["Kota na liste na biso ya email","Zwa mokanda ya mokolo, hadith mpe sango ya ba video ya sika na email. Nkombo na yo mpe email na yo ekomonanaka te epai ya bato mosusu.","Nkombo na yo","Adresi email","Koma nkombo","Email ya mokolo na mokolo uta Sunnah With Zohaib. Okoki kotika tango nyonso.","Jazakumullah khairan! Okoti. Mokanda mpe hadith ya mokolo ekokoma na email na yo, In shaa Allah.","Svp koma nkombo na yo.","Svp koma email ya malamu.","Ekoki te kokota sikoyo. Svp meka lisusu na sima.","Tala connexion internet na yo mpe meka lisusu.","Ezali kokota…"],"lt":["Prisijunkite prie mūsų naujienlaiškio","Gaukite kasdienę eilutę, hadisą ir naujienas apie naujus vaizdo įrašus el. paštu. Jūsų vardas ir el. paštas niekada nebus rodomi kitiems prenumeratoriams.","Jūsų vardas","El. pašto adresas","Prenumeruoti","Kasdienis laiškas iš Sunnah With Zohaib. Bet kada galite atsisakyti prenumeratos.","Jazakumullah khairan! Jūs prenumeruojate. Kasdienė eilutė ir hadisas pasieks jūsų el. paštą, In shaa Allah.","Prašome įrašyti savo vardą.","Prašome įrašyti teisingą el. paštą.","Šiuo metu prenumeruoti nepavyko. Bandykite vėliau.","Patikrinkite interneto ryšį ir bandykite dar kartą.","Prenumeruojama…"],"mdh":["Sumali ka sa mailing list nami","Kuwaha su ayah sa uman gay, hadith endu balita nu bagu a mga video sa email. Su ngala nengka endu email nengka dili kabatun sa salakaw a mga subscriber.","Ngala nengka","Email address","Mag-subscribe","Uman gay a email ebpun sa Sunnah With Zohaib. Makapag-unsubscribe ka apiya kanu a oras.","Jazakumullah khairan! Naka-subscribe ka den. Su ayah endu hadith sa uman gay makasampay sa email nengka, In shaa Allah.","Palihug isulat su ngala nengka.","Palihug isulat su usto a email.","Dili maka-subscribe saguna. Palihug subali bon sa kaped a oras.","Ilay ka su internet connection nengka endu subali bon.","Pedsusubscribe…"],"mk":["Придружете се на нашата мејлинг листа","Добивајте го дневниот ајет, хадис и вести за нови видеа по е-пошта. Вашето име и е-пошта никогаш нема да им се прикажат на другите претплатници.","Вашето име","Адреса на е-пошта","Претплатете се","Дневна е-пошта од Sunnah With Zohaib. Можете да се одјавите во секое време.","Џезакумуллах хајран! Претплатени сте. Дневниот ајет и хадис ќе стигнат на вашата е-пошта, иншалах.","Ве молиме напишете го вашето име.","Ве молиме напишете точна е-пошта.","Во моментов не може да се претплатите. Ве молиме обидете се подоцна повторно.","Проверете ја интернет-врската и обидете се повторно.","Се претплатува…"],"ml":["ഞങ്ങളുടെ മെയിലിംഗ് ലിസ്റ്റിൽ ചേരുക","ദൈനംദിന ആയത്തും ഹദീസും പുതിയ വീഡിയോകളുടെ വാർത്തകളും ഇമെയിൽ വഴി നേടുക. നിങ്ങളുടെ പേരും ഇമെയിലും മറ്റ് സബ്‌സ്‌ക്രൈബർമാർക്ക് ഒരിക്കലും കാണിക്കില്ല.","നിങ്ങളുടെ പേര്","ഇമെയിൽ വിലാസം","സബ്‌സ്‌ക്രൈബ് ചെയ്യുക","Sunnah With Zohaib-യിൽ നിന്നുള്ള ദൈനംദിന ഇമെയിൽ. എപ്പോൾ വേണമെങ്കിലും അൺസബ്‌സ്‌ക്രൈബ് ചെയ്യാം.","ജസാകുമുല്ലാഹു ഖൈറൻ! നിങ്ങൾ സബ്‌സ്‌ക്രൈബ് ചെയ്തു. ദൈനംദിന ആയത്തും ഹദീസും നിങ്ങളുടെ ഇമെയിലിൽ എത്തും, ഇൻഷാ അല്ലാഹ്.","ദയവായി നിങ്ങളുടെ പേര് എഴുതുക.","ദയവായി ശരിയായ ഇമെയിൽ എഴുതുക.","ഇപ്പോൾ സബ്‌സ്‌ക്രൈബ് ചെയ്യാൻ കഴിഞ്ഞില്ല. ദയവായി പിന്നീട് വീണ്ടും ശ്രമിക്കുക.","നിങ്ങളുടെ ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.","സബ്‌സ്‌ക്രൈബ് ചെയ്യുന്നു…"],"it":["Iscriviti alla nostra mailing list","Ricevi il versetto quotidiano, l'hadith e le notizie sui nuovi video via email. Il tuo nome e la tua email non saranno mai mostrati agli altri iscritti.","Il tuo nome","Indirizzo email","Iscriviti","Email quotidiana da Sunnah With Zohaib. Puoi annullare l'iscrizione in qualsiasi momento.","Jazakumullah khairan! Sei iscritto. Il versetto quotidiano e l'hadith arriveranno nella tua email, In shaa Allah.","Per favore scrivi il tuo nome.","Per favore scrivi un'email corretta.","Impossibile iscriversi ora. Riprova più tardi.","Controlla la tua connessione internet e riprova.","Iscrizione in corso…"],"mos":["Pʋg-y tɔnd kibay pʋgẽ","Dɩk-y barka wakat fãa aaya ne hadith, la kibay sɩngr videwã. Y yʋʋr ne y email ka na n wilg neba a taab ye.","Y yʋʋr","Email adres","Pʋg-y","Barka email Sunnah With Zohaib nengẽ. Y tõe n yiis y meng wakat fãa.","Jazakumullah khairan! Y pʋgɩ. Barka aaya ne hadith na n taa y email, In shaa Allah.","Sɩbg-y y yʋʋr.","Sɩbg-y email sẽn tog.","D ka tõe n pʋg-y masã ye. Maak-y a paas.","Ges-y y internet la maak-y a paas.","Pʋgda…"],"ms":["Sertai senarai mel kami","Terima ayat harian, hadis dan berita video baharu melalui e-mel. Nama dan e-mel anda tidak akan ditunjukkan kepada pelanggan lain.","Nama anda","Alamat e-mel","Langgan","E-mel harian daripada Sunnah With Zohaib. Anda boleh berhenti melanggan pada bila-bila masa.","Jazakumullah khairan! Anda telah melanggan. Ayat harian dan hadis akan sampai ke e-mel anda, In shaa Allah.","Sila tulis nama anda.","Sila tulis e-mel yang betul.","Tidak dapat melanggan sekarang. Sila cuba lagi kemudian.","Semak sambungan internet anda dan cuba lagi.","Sedang melanggan…"],"nl":["Word lid van onze mailinglijst","Ontvang het dagelijkse vers, de hadith en nieuws over nieuwe video's per e-mail. Uw naam en e-mailadres worden nooit aan andere abonnees getoond.","Uw naam","E-mailadres","Abonneren","Dagelijkse e-mail van Sunnah With Zohaib. U kunt zich op elk moment afmelden.","Jazakumullah khairan! U bent geabonneerd. Het dagelijkse vers en de hadith bereiken uw e-mail, In shaa Allah.","Schrijf alstublieft uw naam.","Schrijf alstublieft een correct e-mailadres.","Abonneren is nu niet mogelijk. Probeer het later opnieuw.","Controleer uw internetverbinding en probeer het opnieuw.","Bezig met abonneren…"],"nqo":["ߊߟߎ߬ ߟߊ߬ ߛߌ߲߬ߘߌ߫ ߟߎ߬ ߛߌ߬ߕߐ߬ ߟߊ߬ ߞߊ߲߬ ߘߐ߫","ߟߐ߲߬ ߛߏ߬ ߞߍ߬ ߟߐ߲߬ ߓߍ߬ ߟߊ߬ ߡߊ߬ߛߊ߬ߟߊ߫ ߟߎ߬ ߟߊ߬ ߞߏ߬ ߛߏ߬ ߘߋ߲߬ ߡߊ߬ ߞߎ߲߬߬ߓߊ߬ ߞߊ߲߬ ߘߐ߫. ߌ ߕߐ߮ ߣߌ߫ ߌ ߟߊ߬ ߞߎ߲߬߬ߓߊ߬ ߕߍ߬ ߖߌ߬ߟߊ߬ ߓߐ߬ߟߐ߬ ߦߋ߫.","ߌ ߕߐ߮","ߞߎ߲߬߬ߓߊ߬ ߟߊ߬ ߛߌ߬ߕߐ߬","ߛߌ߬ߕߐ߬ ߟߊ߬ ߞߊ߲߬ ߘߐ߫","ߟߐ߲߬ ߛߏ߬ ߞߎ߲߬߬ߓߊ߬ Sunnah With Zohaib ߟߊ߬. ߌ ߛߍ߬ ߛߌ߬ߕߐ߬ ߟߊ߬ ߓߐ߬ߟߐ߬ ߕߎ߬ߡߊ߬ ߕߎ߬ߡߊ߬.","Jazakumullah khairan! ߌ ߛߌ߬ߕߐ߬ ߟߊ߬ ߞߊ߲߬ ߘߐ߬ߣߍ߲߬. ߟߐ߲߬ ߛߏ߬ ߞߍ߬ ߟߐ߲߬ ߓߍ߬ ߟߊ߬ ߡߊ߬ߛߊ߬ߟߊ߫ ߓߍ߬ ߛߍ߬ ߌ ߟߊ߬ ߞߎ߲߬߬ߓߊ߬ ߡߊ߬, In shaa Allah.","ߌ ߕߐ߮ ߛߓߍ߬ ߞߋ߬.","ߞߎ߲߬߬ߓߊ߬ ߕߌ߬ߟߌ߲߬߬ߣߍ߲߬ ߛߓߍ߬ ߞߋ߬.","ߛߌ߬ߕߐ߬ ߕߍ߬ ߛߐ߲߬ ߛߌ߬ߛߊ߲߬ ߘߐ߫. ߊ߬ ߟߊ߬ߖߋ߬ ߞߏ߫.","ߌ ߟߊ߬ ߌ߲߬ߕߍ߬ߙ߲ߍ߬ߕߌ ߟߊߖߋ߫ ߞߊ߬ ߊ߬ ߟߊ߬ߖߋ߬ ߞߏ߫.","ߛߌ߬ߕߐ߬ ߟߊ߬ ߞߊ߲߬ ߘߐ߬ߟߊ߫…"],"om":["Tarree ergaa keenyaatti makamaa","Aayata guyyaa, hadiisa fi oduu viidiyoo haaraa imeeliidhaan argadhaa. Maqaan keessanii fi imeeliin keessan gonkumaa namoota birootti hin mul'ifamu.","Maqaa keessan","Teessoo imeelii","Galmaa'aa","Imeelii guyyaa Sunnah With Zohaib irraa. Yeroo barbaaddanitti galmee keessan haqachuu dandeessu.","Jazakumullah khairan! Galmooftaniittu. Aayanni guyyaa fi hadiisni imeelii keessan ni ga'a, In shaa Allah.","Maaloo maqaa keessan barreessaa.","Maaloo imeelii sirrii barreessaa.","Amma galmaa'uun hin danda'amne. Maaloo booda irra deebi'aa yaalaa.","Walqunnamtii interneetii keessan mirkaneessaa irra deebi'aa yaalaa.","Galmaa'aa jira…"],"pa":["ਸਾਡੀ ਮੇਲਿੰਗ ਲਿਸਟ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੋ","ਰੋਜ਼ਾਨਾ ਆਇਤ, ਹਦੀਸ ਅਤੇ ਨਵੀਆਂ ਵੀਡੀਓਜ਼ ਦੀਆਂ ਖ਼ਬਰਾਂ ਈਮੇਲ ਰਾਹੀਂ ਪ੍ਰਾਪਤ ਕਰੋ। ਤੁਹਾਡਾ ਨਾਮ ਅਤੇ ਈਮੇਲ ਕਦੇ ਵੀ ਹੋਰ ਗਾਹਕਾਂ ਨੂੰ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਵੇਗਾ।","ਤੁਹਾਡਾ ਨਾਮ","ਈਮੇਲ ਪਤਾ","ਸਬਸਕ੍ਰਾਈਬ ਕਰੋ","Sunnah With Zohaib ਵੱਲੋਂ ਰੋਜ਼ਾਨਾ ਈਮੇਲ। ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਸਮੇਂ ਅਨਸਬਸਕ੍ਰਾਈਬ ਕਰ ਸਕਦੇ ਹੋ।","Jazakumullah khairan! ਤੁਸੀਂ ਸਬਸਕ੍ਰਾਈਬ ਕਰ ਲਿਆ ਹੈ। ਰੋਜ਼ਾਨਾ ਆਇਤ ਅਤੇ ਹਦੀਸ ਤੁਹਾਡੀ ਈਮੇਲ 'ਤੇ ਪਹੁੰਚੇਗੀ, In shaa Allah।","ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਲਿਖੋ।","ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਈਮੇਲ ਲਿਖੋ।","ਹੁਣ ਸਬਸਕ੍ਰਾਈਬ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਕਨੈਕਸ਼ਨ ਚੈੱਕ ਕਰੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।","ਸਬਸਕ੍ਰਾਈਬ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ…"],"pl":["Dołącz do naszej listy mailingowej","Otrzymuj codzienny werset, hadis i wiadomości o nowych filmach e-mailem. Twoje imię i e-mail nigdy nie zostaną pokazane innym subskrybentom.","Twoje imię","Adres e-mail","Subskrybuj","Codzienny e-mail od Sunnah With Zohaib. Możesz zrezygnować w dowolnym momencie.","Jazakumullah khairan! Subskrybujesz. Codzienny werset i hadis dotrą na Twój e-mail, In shaa Allah.","Proszę wpisać swoje imię.","Proszę wpisać poprawny e-mail.","Nie można teraz zasubskrybować. Spróbuj ponownie później.","Sprawdź połączenie internetowe i spróbuj ponownie.","Subskrybowanie…"],"ps":["زموږ د بریښنالیک لیست سره یوځای شئ","هره ورځ آیت، حدیث او د نویو ویډیوګانو خبرونه د بریښنالیک له لارې ترلاسه کړئ. ستاسو نوم او بریښنالیک به هیڅکله نورو ګډونوالو ته ونه ښودل شي.","ستاسو نوم","د بریښنالیک پته","ګډون وکړئ","له Sunnah With Zohaib څخه ورځنی بریښنالیک. تاسو هر وخت ګډون لغوه کولی شئ.","Jazakumullah khairan! تاسو ګډون وکړ. ورځنی آیت او حدیث به ستاسو بریښنالیک ته ورسیږي، In shaa Allah.","مهرباني وکړئ خپل نوم ولیکئ.","مهرباني وکړئ سم بریښنالیک ولیکئ.","اوس ګډون نشو کیدی. مهرباني وکړئ وروسته بیا هڅه وکړئ.","خپل د انټرنیټ اړیکه وګورئ او بیا هڅه وکړئ.","ګډون کیږي…"],"pt":["Junte-se à nossa lista de e-mails","Receba o versículo diário, o hadith e notícias de novos vídeos por e-mail. Seu nome e e-mail nunca serão mostrados a outros assinantes.","Seu nome","Endereço de e-mail","Assinar","E-mail diário de Sunnah With Zohaib. Você pode cancelar a assinatura a qualquer momento.","Jazakumullah khairan! Você está assinado. O versículo diário e o hadith chegarão ao seu e-mail, In shaa Allah.","Por favor, escreva seu nome.","Por favor, escreva um e-mail correto.","Não foi possível assinar agora. Tente novamente mais tarde.","Verifique sua conexão com a internet e tente novamente.","Assinando…"],"rn":["Injira mu rutonde rwacu rwa imeyili","Raronka umurongo wa buri musi, hadith n'amakuru y'amavidewo mashasha kuri imeyili. Izina ryawe na imeyili yawe ntibizigera vyerekwa abandi biyandikishije.","Izina ryawe","Aderesi ya imeyili","Iyandikishe","Imeyili ya buri musi ivuye kuri Sunnah With Zohaib. Urashobora guhagarika igihe cose.","Jazakumullah khairan! Wiyandikishije. Umurongo wa buri musi na hadith bizoshika kuri imeyili yawe, In shaa Allah.","Andika izina ryawe.","Andika imeyili ikwiye.","Ntibishoboye kwiyandikisha ubu. Gerageza hanyuma.","Raba ihuriro ryawe rya interineti ugerageze kandi.","Biriko biriyandikisha…"],"ro":["Alăturați-vă listei noastre de e-mail","Primiți versetul zilnic, hadith-ul și știri despre videoclipuri noi prin e-mail. Numele și e-mailul dumneavoastră nu vor fi niciodată arătate altor abonați.","Numele dumneavoastră","Adresă de e-mail","Abonați-vă","E-mail zilnic de la Sunnah With Zohaib. Vă puteți dezabona oricând.","Jazakumullah khairan! Sunteți abonat. Versetul zilnic și hadith-ul vor ajunge la e-mailul dumneavoastră, In shaa Allah.","Vă rugăm să vă scrieți numele.","Vă rugăm să scrieți un e-mail corect.","Nu s-a putut realiza abonarea acum. Vă rugăm să încercați mai târziu.","Verificați conexiunea la internet și încercați din nou.","Se abonează…"],"ru":["Присоединяйтесь к нашей рассылке","Получайте ежедневный аят, хадис и новости о новых видео по электронной почте. Ваше имя и адрес электронной почты никогда не будут показаны другим подписчикам.","Ваше имя","Адрес электронной почты","Подписаться","Ежедневное письмо от Sunnah With Zohaib. Вы можете отписаться в любое время.","Jazakumullah khairan! Вы подписаны. Ежедневный аят и хадис придут на вашу электронную почту, In shaa Allah.","Пожалуйста, напишите ваше имя.","Пожалуйста, напишите правильный адрес электронной почты.","Сейчас не удалось подписаться. Пожалуйста, попробуйте позже.","Проверьте подключение к интернету и попробуйте снова.","Подписка…"],"rw":["Injira mu rutonde rwacu rwa imeyili","Akira umurongo wa buri munsi, hadith n'amakuru y'amavidewo mashya kuri imeyili. Izina ryawe na imeyili yawe ntibizigera byerekwa abandi biyandikishije.","Izina ryawe","Aderesi ya imeyili","Iyandikishe","Imeyili ya buri munsi ivuye kuri Sunnah With Zohaib. Ushobora guhagarika igihe icyo ari cyo cyose.","Jazakumullah khairan! Wiyandikishije. Umurongo wa buri munsi na hadith bizagera kuri imeyili yawe, In shaa Allah.","Andika izina ryawe.","Andika imeyili ikwiye.","Ntibyashobotse kwiyandikisha ubu. Gerageza nyuma.","Reba ihuriro ryawe rya interineti ugerageze nanone.","Birimo kwiyandikisha…"],"si":["අපගේ තැපැල් ලැයිස්තුවට සම්බන්ධ වන්න","දෛනික පදය, හදීසය සහ නව වීඩියෝ පිළිබඳ පුවත් විද්‍යුත් තැපෑලෙන් ලබා ගන්න. ඔබේ නම සහ විද්‍යුත් තැපෑල කිසි විටෙක වෙනත් දායකයින්ට නොපෙන්වනු ඇත.","ඔබේ නම","විද්‍යුත් තැපැල් ලිපිනය","දායක වන්න","Sunnah With Zohaib වෙතින් දෛනික විද්‍යුත් තැපෑල. ඔබට ඕනෑම වේලාවක දායකත්වය අවලංගු කළ හැක.","Jazakumullah khairan! ඔබ දායක වී ඇත. දෛනික පදය සහ හදීසය ඔබේ විද්‍යුත් තැපෑලට ලැබෙනු ඇත, In shaa Allah.","කරුණාකර ඔබේ නම ලියන්න.","කරුණාකර නිවැරදි විද්‍යුත් තැපෑලක් ලියන්න.","දැන් දායක විය නොහැක. කරුණාකර පසුව නැවත උත්සාහ කරන්න.","ඔබේ අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.","දායක වෙමින්…"],"so":["Ku biir liiska email-keena","Hel aayadda maalinlaha ah, xadiiska iyo wararka muuqaallada cusub email ahaan. Magacaaga iyo email-kaaga weligood lama tusi doono macaamiisha kale.","Magacaaga","Cinwaanka email-ka","Isdiiwaangeli","Email maalinle ah oo ka yimid Sunnah With Zohaib. Waxaad ka bixi kartaa wakhti kasta.","Jazakumullah khairan! Waad isdiiwaangelisay. Aayadda maalinlaha ah iyo xadiisku waxay gaari doonaan email-kaaga, In shaa Allah.","Fadlan qor magacaaga.","Fadlan qor email sax ah.","Hadda lama isdiiwaangelin karo. Fadlan mar kale isku day hadhow.","Hubi isku xirka internetkaaga oo mar kale isku day.","Waa la isdiiwaangelinayaa…"],"sq":["Bashkohuni me listën tonë të email-it","Merrni vargun e përditshëm, hadithin dhe lajmet e videove të reja me email. Emri dhe email-i juaj nuk do t'u tregohen kurrë abonentëve të tjerë.","Emri juaj","Adresa e email-it","Abonohu","Email i përditshëm nga Sunnah With Zohaib. Mund të çregjistroheni në çdo kohë.","Jazakumullah khairan! Jeni abonuar. Vargu i përditshëm dhe hadithi do të arrijnë në email-in tuaj, In shaa Allah.","Ju lutemi shkruani emrin tuaj.","Ju lutemi shkruani një email të saktë.","Nuk u arrit abonimi tani. Ju lutemi provoni përsëri më vonë.","Kontrolloni lidhjen tuaj të internetit dhe provoni përsëri.","Duke u abonuar…"],"sr":["Придружите се нашој мејлинг листи","Примајте дневни ајет, хадис и вести о новим видеима путем е-поште. Ваше име и е-пошта никада неће бити приказани другим претплатницима.","Ваше име","Адреса е-поште","Претплатите се","Дневна е-пошта од Sunnah With Zohaib. Можете се одјавити у било ком тренутку.","Jazakumullah khairan! Претплаћени сте. Дневни ајет и хадис ће стићи на вашу е-пошту, In shaa Allah.","Молимо напишите своје име.","Молимо напишите исправну е-пошту.","Није могуће претплатити се сада. Молимо покушајте касније.","Проверите своју интернет везу и покушајте поново.","Претплаћивање…"],"sv":["Gå med i vår e-postlista","Få den dagliga versen, hadithen och nyheter om nya videor via e-post. Ditt namn och din e-post kommer aldrig att visas för andra prenumeranter.","Ditt namn","E-postadress","Prenumerera","Dagligt e-postmeddelande från Sunnah With Zohaib. Du kan avprenumerera när som helst.","Jazakumullah khairan! Du prenumererar. Den dagliga versen och hadithen kommer att nå din e-post, In shaa Allah.","Skriv ditt namn.","Skriv en korrekt e-postadress.","Det gick inte att prenumerera just nu. Försök igen senare.","Kontrollera din internetanslutning och försök igen.","Prenumererar…"],"sw":["Jiunge na orodha yetu ya barua pepe","Pata aya ya kila siku, hadithi na habari za video mpya kwa barua pepe. Jina lako na barua pepe yako havitaonyeshwa kamwe kwa waliojisajili wengine.","Jina lako","Anwani ya barua pepe","Jisajili","Barua pepe ya kila siku kutoka Sunnah With Zohaib. Unaweza kujiondoa wakati wowote.","Jazakumullah khairan! Umejisajili. Aya ya kila siku na hadithi zitafika kwenye barua pepe yako, In shaa Allah.","Tafadhali andika jina lako.","Tafadhali andika barua pepe sahihi.","Imeshindwa kujisajili sasa. Tafadhali jaribu tena baadaye.","Angalia muunganisho wako wa intaneti na ujaribu tena.","Inajisajili…"],"ta":["எங்கள் அஞ்சல் பட்டியலில் சேரவும்","தினசரி வசனம், ஹதீஸ் மற்றும் புதிய வீடியோக்களின் செய்திகளை மின்னஞ்சல் மூலம் பெறவும். உங்கள் பெயரும் மின்னஞ்சலும் மற்ற சந்தாதாரர்களுக்கு ஒருபோதும் காட்டப்படாது.","உங்கள் பெயர்","மின்னஞ்சல் முகவரி","சந்தா செலுத்தவும்","Sunnah With Zohaib இடமிருந்து தினசரி மின்னஞ்சல். எந்த நேரத்திலும் சந்தாவை நிறுத்தலாம்.","Jazakumullah khairan! நீங்கள் சந்தா செலுத்திவிட்டீர்கள். தினசரி வசனமும் ஹதீஸும் உங்கள் மின்னஞ்சலை அடையும், In shaa Allah.","தயவுசெய்து உங்கள் பெயரை எழுதவும்.","தயவுசெய்து சரியான மின்னஞ்சலை எழுதவும்.","இப்போது சந்தா செலுத்த முடியவில்லை. தயவுசெய்து பின்னர் மீண்டும் முயற்சிக்கவும்.","உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.","சந்தா செலுத்துகிறது…"],"te":["మా మెయిలింగ్ జాబితాలో చేరండి","రోజువారీ వచనం, హదీస్ మరియు కొత్త వీడియోల వార్తలను ఇమెయిల్ ద్వారా పొందండి. మీ పేరు మరియు ఇమెయిల్ ఇతర చందాదారులకు ఎప్పటికీ చూపించబడవు.","మీ పేరు","ఇమెయిల్ చిరునామా","సభ్యత్వం పొందండి","Sunnah With Zohaib నుండి రోజువారీ ఇమెయిల్. మీరు ఎప్పుడైనా సభ్యత్వాన్ని రద్దు చేసుకోవచ్చు.","Jazakumullah khairan! మీరు సభ్యత్వం పొందారు. రోజువారీ వచనం మరియు హదీస్ మీ ఇమెయిల్‌కు చేరుతాయి, In shaa Allah.","దయచేసి మీ పేరు వ్రాయండి.","దయచేసి సరైన ఇమెయిల్ వ్రాయండి.","ఇప్పుడు సభ్యత్వం పొందలేకపోయాము. దయచేసి తరువాత మళ్లీ ప్రయత్నించండి.","మీ ఇంటర్నెట్ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.","సభ్యత్వం పొందుతోంది…"],"tg":["Ба рӯйхати почтаи мо ҳамроҳ шавед","Ояти ҳаррӯза, ҳадис ва хабарҳои видеои навро тавассути почтаи электронӣ гиред. Ном ва почтаи электронии шумо ҳеҷ гоҳ ба дигар обуначиён нишон дода намешавад.","Номи шумо","Суроғаи почтаи электронӣ","Обуна шавед","Почтаи ҳаррӯза аз Sunnah With Zohaib. Шумо метавонед ҳар вақт обунаро бекор кунед.","Jazakumullah khairan! Шумо обуна шудед. Ояти ҳаррӯза ва ҳадис ба почтаи электронии шумо мерасад, In shaa Allah.","Лутфан номи худро нависед.","Лутфан почтаи электронии дуруст нависед.","Ҳоло обуна шудан имконнопазир аст. Лутфан баъдтар боз кӯшиш кунед.","Пайвасти интернетии худро санҷед ва боз кӯшиш кунед.","Обуна шуда истодааст…"],"th":["เข้าร่วมรายชื่ออีเมลของเรา","รับโองการประจำวัน หะดีษ และข่าววิดีโอใหม่ทางอีเมล ชื่อและอีเมลของคุณจะไม่ถูกแสดงให้ผู้สมัครคนอื่นเห็น","ชื่อของคุณ","ที่อยู่อีเมล","สมัครสมาชิก","อีเมลประจำวันจาก Sunnah With Zohaib คุณสามารถยกเลิกการสมัครได้ทุกเมื่อ","Jazakumullah khairan! คุณสมัครสมาชิกแล้ว โองการประจำวันและหะดีษจะส่งถึงอีเมลของคุณ In shaa Allah","กรุณาเขียนชื่อของคุณ","กรุณาเขียนอีเมลที่ถูกต้อง","ไม่สามารถสมัครได้ในขณะนี้ กรุณาลองอีกครั้งภายหลัง","ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตของคุณและลองอีกครั้ง","กำลังสมัคร…"],"tl":["Sumali sa aming mailing list","Tanggapin ang pang-araw-araw na talata, hadith at balita ng mga bagong video sa pamamagitan ng email. Ang iyong pangalan at email ay hindi kailanman ipapakita sa ibang mga subscriber.","Iyong pangalan","Email address","Mag-subscribe","Pang-araw-araw na email mula sa Sunnah With Zohaib. Maaari kang mag-unsubscribe anumang oras.","Jazakumullah khairan! Naka-subscribe ka na. Ang pang-araw-araw na talata at hadith ay darating sa iyong email, In shaa Allah.","Pak isulat ang iyong pangalan.","Pak isulat ang tamang email.","Hindi makapag-subscribe ngayon. Pakisubukan muli mamaya.","Suriin ang iyong koneksyon sa internet at subukang muli.","Nag-su-subscribe…"],"tr":["Posta listemize katılın","Günlük ayeti, hadisi ve yeni videoların haberlerini e-posta ile alın. Adınız ve e-postanız diğer abonelere asla gösterilmeyecektir.","Adınız","E-posta adresi","Abone ol","Sunnah With Zohaib'den günlük e-posta. İstediğiniz zaman abonelikten çıkabilirsiniz.","Jazakumullah khairan! Abone oldunuz. Günlük ayet ve hadis e-postanıza ulaşacaktır, In shaa Allah.","Lütfen adınızı yazın.","Lütfen doğru bir e-posta yazın.","Şu anda abone olunamadı. Lütfen daha sonra tekrar deneyin.","İnternet bağlantınızı kontrol edin ve tekrar deneyin.","Abone olunuyor…"],"ug":["ئېلخەت تىزىملىكىمىزگە قوشۇلۇڭ","كۈندىلىك ئايەت، ھەدىس ۋە يېڭى سىنلارنىڭ خەۋىرىنى ئېلخەت ئارقىلىق قوبۇل قىلىڭ. ئىسمىڭىز ۋە ئېلخېتىڭىز باشقا مۇشتەرىلەرگە ھەرگىز كۆرسىتىلمەيدۇ.","ئىسمىڭىز","ئېلخەت ئادرېسى","مۇشتەرى بولۇڭ","Sunnah With Zohaib دىن كۈندىلىك ئېلخەت. خالىغان ۋاقىتتا مۇشتەرىلىكنى بىكار قىلالايسىز.","Jazakumullah khairan! سىز مۇشتەرى بولدىڭىز. كۈندىلىك ئايەت ۋە ھەدىس ئېلخېتىڭىزگە يېتىپ كېلىدۇ، In shaa Allah.","ئىسمىڭىزنى يېزىڭ.","توغرا ئېلخەت يېزىڭ.","ھازىر مۇشتەرى بولغىلى بولمىدى. كېيىن قايتا سىناڭ.","ئىنتېرنېت ئۇلىنىشىڭىزنى تەكشۈرۈپ قايتا سىناڭ.","مۇشتەرى بولۇۋاتىدۇ…"],"uz":["Pochta ro'yxatimizga qo'shiling","Kundalik oyat, hadis va yangi videolar yangiliklarini elektron pochta orqali oling. Ismingiz va elektron pochtangiz boshqa obunachilarga hech qachon ko'rsatilmaydi.","Ismingiz","Elektron pochta manzili","Obuna bo'lish","Sunnah With Zohaib dan kundalik elektron pochta. Istalgan vaqtda obunani bekor qilishingiz mumkin.","Jazakumullah khairan! Siz obuna bo'ldingiz. Kundalik oyat va hadis elektron pochtangizga yetadi, In shaa Allah.","Iltimos, ismingizni yozing.","Iltimos, to'g'ri elektron pochta yozing.","Hozir obuna bo'lib bo'lmadi. Iltimos, keyinroq qayta urinib ko'ring.","Internet aloqangizni tekshiring va qayta urinib ko'ring.","Obuna bo'linmoqda…"],"vi":["Tham gia danh sách email của chúng tôi","Nhận câu kinh hằng ngày, hadith và tin tức video mới qua email. Tên và email của bạn sẽ không bao giờ được hiển thị cho những người đăng ký khác.","Tên của bạn","Địa chỉ email","Đăng ký","Email hằng ngày từ Sunnah With Zohaib. Bạn có thể hủy đăng ký bất cứ lúc nào.","Jazakumullah khairan! Bạn đã đăng ký. Câu kinh hằng ngày và hadith sẽ đến email của bạn, In shaa Allah.","Vui lòng viết tên của bạn.","Vui lòng viết email đúng.","Không thể đăng ký ngay bây giờ. Vui lòng thử lại sau.","Kiểm tra kết nối internet của bạn và thử lại.","Đang đăng ký…"],"yo":["Darapọ̀ mọ́ àtòjọ ìmeeli wa","Gba ẹsẹ ojoojumọ, hadith àti ìròyìn fídíò tuntun nípa ìmeeli. Orúkọ rẹ àti ìmeeli rẹ kò ní hàn sí àwọn olùforúkọsílẹ̀ mìíràn láéláé.","Orúkọ rẹ","Àdírẹ́sì ìmeeli","Forúkọsílẹ̀","Ìmeeli ojoojumọ láti Sunnah With Zohaib. O lè yọ orúkọ rẹ kúrò nígbàkígbà.","Jazakumullah khairan! O ti forúkọsílẹ̀. Ẹsẹ ojoojumọ àti hadith yóò dé ìmeeli rẹ, In shaa Allah.","Jọ̀wọ́ kọ orúkọ rẹ.","Jọ̀wọ́ kọ ìmeeli tó tọ́.","Kò ṣeé forúkọsílẹ̀ ní báyìí. Jọ̀wọ́ gbìyànjú lẹ́ẹ̀kan sí i lẹ́yìn.","Ṣàyẹ̀wò ìsopọ̀ intanẹ́ẹ̀tì rẹ kí o sì gbìyànjú lẹ́ẹ̀kan sí i.","Ń forúkọsílẹ̀…"],"zh":["加入我们的邮件列表","通过电子邮件接收每日经文、圣训和新视频消息。您的姓名和电子邮件永远不会显示给其他订阅者。","您的姓名","电子邮件地址","订阅","来自 Sunnah With Zohaib 的每日电子邮件。您可以随时取消订阅。","Jazakumullah khairan！您已订阅。每日经文和圣训将发送到您的电子邮件，In shaa Allah。","请写下您的姓名。","请写下正确的电子邮件。","现在无法订阅。请稍后再试。","检查您的互联网连接并重试。","正在订阅…"],"be":["Далучайцеся да нашага спісу рассылкі","Атрымлівайце штодзённы аят, хадзіс і навіны пра новыя відэа па электроннай пошце. Ваша імя і адрас электроннай пошты ніколі не будуць паказаны іншым падпісчыкам.","Ваша імя","Адрас электроннай пошты","Падпісацца","Штодзённы ліст ад Sunnah With Zohaib. Вы можаце адпісацца ў любы час.","Джазакумуллаху хайран! Вы падпісаліся. Штодзённы аят і хадзіс будуць даходзіць на вашу электронную пошту, ін ша Аллах.","Калі ласка, напішыце сваё імя.","Калі ласка, напішыце правільны адрас электроннай пошты.","Зараз не ўдалося падпісацца. Калі ласка, паспрабуйце пазней.","Праверце падключэнне да інтэрнэту і паспрабуйце яшчэ раз.","Падпіска…"],"bg":["Присъединете се към нашия списък с получатели","Получавайте ежедневния стих, хадис и новини за нови видеоклипове по имейл. Вашето име и имейл никога няма да бъдат показани на други абонати.","Вашето име","Имейл адрес","Абониране","Ежедневен имейл от Sunnah With Zohaib. Можете да се отпишете по всяко време.","Джазакумуллаху хайран! Вие сте абонирани. Ежедневният стих и хадис ще достигат до вашия имейл, ин ша Аллах.","Моля, напишете името си.","Моля, напишете правилен имейл.","Не можахме да ви абонираме сега. Моля, опитайте отново по-късно.","Проверете интернет връзката си и опитайте отново.","Абониране…"],"cs":["Připojte se k našemu seznamu příjemců","Získejte denní verš, hadís a zprávy o nových videích e-mailem. Vaše jméno a e-mail nikdy nebudou zobrazeny ostatním odběratelům.","Vaše jméno","E-mailová adresa","Odebírat","Denní e-mail od Sunnah With Zohaib. Odběr můžete kdykoli zrušit.","Džazákumulláhu chajran! Jste přihlášeni k odběru. Denní verš a hadís vám budou chodit e-mailem, inšáalláh.","Napište prosím své jméno.","Napište prosím správný e-mail.","Nyní se nepodařilo přihlásit k odběru. Zkuste to prosím později.","Zkontrolujte připojení k internetu a zkuste to znovu.","Přihlašování k odběru…"],"cy":["Ymunwch â'n rhestr bostio","Mynnwch yr adnod ddyddiol, yr hadith a newyddion am fideos newydd drwy e-bost. Ni ddangosir eich enw a'ch e-bost byth i danysgrifwyr eraill.","Eich enw","Cyfeiriad e-bost","Tanysgrifio","E-bost dyddiol gan Sunnah With Zohaib. Gallwch ddad-danysgrifio ar unrhyw adeg.","Jazakumullah khairan! Rydych wedi tanysgrifio. Bydd yr adnod ddyddiol a'r hadith yn cyrraedd eich e-bost, in shaa Allah.","Ysgrifennwch eich enw, os gwelwch yn dda.","Ysgrifennwch e-bost cywir, os gwelwch yn dda.","Ni ellid tanysgrifio ar hyn o bryd. Rhowch gynnig arall arni'n ddiweddarach, os gwelwch yn dda.","Gwiriwch eich cysylltiad rhyngrwyd a rhowch gynnig arall arni.","Yn tanysgrifio…"],"da":["Tilmeld dig vores mailingliste","Få det daglige vers, hadith og nyheder om nye videoer via e-mail. Dit navn og din e-mail vil aldrig blive vist til andre abonnenter.","Dit navn","E-mailadresse","Abonner","Daglig e-mail fra Sunnah With Zohaib. Du kan afmelde dig når som helst.","Jazakumullah khairan! Du er tilmeldt. Det daglige vers og hadith vil nå din e-mail, in shaa Allah.","Skriv venligst dit navn.","Skriv venligst en korrekt e-mail.","Kunne ikke tilmelde dig lige nu. Prøv venligst igen senere.","Tjek din internetforbindelse, og prøv igen.","Tilmelder…"],"el":["Εγγραφείτε στη λίστα αλληλογραφίας μας","Λαμβάνετε το καθημερινό εδάφιο, το χαντίθ και νέα για νέα βίντεο μέσω email. Το όνομα και το email σας δεν θα εμφανίζονται ποτέ σε άλλους συνδρομητές.","Το όνομά σας","Διεύθυνση email","Εγγραφή","Καθημερινό email από το Sunnah With Zohaib. Μπορείτε να διαγραφείτε οποιαδήποτε στιγμή.","Τζαζακουμουλλάχου χάιραν! Έχετε εγγραφεί. Το καθημερινό εδάφιο και το χαντίθ θα φτάνουν στο email σας, ίν σα Αλλάχ.","Παρακαλώ γράψτε το όνομά σας.","Παρακαλώ γράψτε ένα σωστό email.","Δεν ήταν δυνατή η εγγραφή τώρα. Παρακαλώ δοκιμάστε ξανά αργότερα.","Ελέγξτε τη σύνδεσή σας στο διαδίκτυο και δοκιμάστε ξανά.","Γίνεται εγγραφή…"],"et":["Liitu meie meililistiga","Saad igapäevase salmi, hadithi ja uudised uute videote kohta e-postiga. Sinu nime ja e-posti ei näidata kunagi teistele tellijatele.","Sinu nimi","E-posti aadress","Telli","Igapäevane e-kiri Sunnah With Zohaiblt. Saad tellimuse igal ajal tühistada.","Jazakumullah khairan! Oled tellinud. Igapäevane salm ja hadith jõuavad sinu e-posti, in shaa Allah.","Palun kirjuta oma nimi.","Palun kirjuta õige e-posti aadress.","Praegu ei õnnestunud tellida. Palun proovi hiljem uuesti.","Kontrolli oma internetiühendust ja proovi uuesti.","Tellimine…"],"fi":["Liity postituslistallemme","Saat päivittäisen jakeen, hadithin ja uutiset uusista videoista sähköpostilla. Nimeäsi ja sähköpostiasi ei koskaan näytetä muille tilaajille.","Nimesi","Sähköpostiosoite","Tilaa","Päivittäinen sähköposti Sunnah With Zohaibltä. Voit peruuttaa tilauksen milloin tahansa.","Jazakumullah khairan! Olet tilannut. Päivittäinen jae ja hadith saapuvat sähköpostiisi, in shaa Allah.","Kirjoita nimesi.","Kirjoita oikea sähköpostiosoite.","Tilaaminen ei onnistunut juuri nyt. Yritä myöhemmin uudelleen.","Tarkista internetyhteytesi ja yritä uudelleen.","Tilataan…"],"fil":["Sumali sa aming mailing list","Tanggapin ang araw-araw na talata, hadith at balita tungkol sa mga bagong video sa pamamagitan ng email. Ang iyong pangalan at email ay hindi kailanman ipapakita sa ibang mga subscriber.","Ang iyong pangalan","Email address","Mag-subscribe","Araw-araw na email mula sa Sunnah With Zohaib. Maaari kang mag-unsubscribe anumang oras.","Jazakumullah khairan! Naka-subscribe ka na. Ang araw-araw na talata at hadith ay makararating sa iyong email, in shaa Allah.","Mangyaring isulat ang iyong pangalan.","Mangyaring isulat ang tamang email.","Hindi makapag-subscribe ngayon. Mangyaring subukang muli mamaya.","Suriin ang iyong koneksyon sa internet at subukang muli.","Nag-su-subscribe…"],"ga":["Bí páirteach inár liosta poist","Faigh an véarsa laethúil, an hadith agus nuacht faoi fhíseáin nua trí ríomhphost. Ní thaispeánfar d'ainm agus do ríomhphost do shíntiúsóirí eile riamh.","D'ainm","Seoladh ríomhphoist","Liostáil","Ríomhphost laethúil ó Sunnah With Zohaib. Is féidir leat díliostáil ag am ar bith.","Jazakumullah khairan! Tá tú liostáilte. Sroichfidh an véarsa laethúil agus an hadith do ríomhphost, in shaa Allah.","Scríobh d'ainm, le do thoil.","Scríobh ríomhphost ceart, le do thoil.","Níorbh fhéidir liostáil faoi láthair. Bain triail eile as níos déanaí, le do thoil.","Seiceáil do nasc idirlín agus bain triail eile as.","Ag liostáil…"],"he":["הצטרפו לרשימת התפוצה שלנו","קבלו את הפסוק היומי, החדית' וחדשות על סרטונים חדשים בדוא\"ל. שמכם וכתובת הדוא\"ל שלכם לעולם לא יוצגו למנויים אחרים.","השם שלכם","כתובת דוא\"ל","הרשמה","דוא\"ל יומי מ-Sunnah With Zohaib. תוכלו לבטל את ההרשמה בכל עת.","ג'זאכומוללה ח'יירן! נרשמתם. הפסוק היומי והחדית' יגיעו לדוא\"ל שלכם, אינשאללה.","אנא כתבו את שמכם.","אנא כתבו כתובת דוא\"ל נכונה.","לא ניתן להירשם כעת. אנא נסו שוב מאוחר יותר.","בדקו את חיבור האינטרנט שלכם ונסו שוב.","נרשם…"],"hu":["Csatlakozzon levelezőlistánkhoz","Kapja meg e-mailben a napi verset, hadíszt és az új videók híreit. Neve és e-mail-címe soha nem jelenik meg más feliratkozók számára.","Az Ön neve","E-mail-cím","Feliratkozás","Napi e-mail a Sunnah With Zohaib-től. Bármikor leiratkozhat.","Dzsazákumulláhu khairan! Feliratkozott. A napi vers és hadísz e-mailben érkezik majd, in sá Allah.","Kérjük, írja be a nevét.","Kérjük, írjon be helyes e-mail-címet.","Most nem sikerült feliratkozni. Kérjük, próbálja újra később.","Ellenőrizze internetkapcsolatát, és próbálja újra.","Feliratkozás…"],"hy":["Միացեք մեր փոստային ցուցակին","Ստացեք ամենօրյա այաթը, հադիսը և նոր տեսանյութերի մասին նորությունները էլ. փոստով։ Ձեր անունը և էլ. փոստը երբեք չեն ցուցադրվի այլ բաժանորդներին։","Ձեր անունը","Էլ. փոստի հասցե","Բաժանորդագրվել","Ամենօրյա էլ. նամակ Sunnah With Zohaib-ից։ Կարող եք ցանկացած ժամանակ հրաժարվել բաժանորդագրությունից։","Ջազակումուլլահու խայրան։ Դուք բաժանորդագրված եք։ Ամենօրյա այաթը և հադիսը կհասնեն ձեր էլ. փոստին, ին շաա Ալլահ։","Խնդրում ենք գրել ձեր անունը։","Խնդրում ենք գրել ճիշտ էլ. փոստ։","Հիմա հնարավոր չեղավ բաժանորդագրվել։ Խնդրում ենք փորձել ավելի ուշ։","Ստուգեք ձեր ինտերնետ կապը և փորձեք կրկին։","Բաժանորդագրվում է…"],"is":["Gakktu í póstlistann okkar","Fáðu daglega versið, hadith og fréttir um ný myndbönd í tölvupósti. Nafn þitt og tölvupóstur verða aldrei sýnd öðrum áskrifendum.","Nafnið þitt","Netfang","Gerast áskrifandi","Daglegur tölvupóstur frá Sunnah With Zohaib. Þú getur sagt upp hvenær sem er.","Jazakumullah khairan! Þú ert áskrifandi. Daglega versið og hadith munu berast í tölvupóstinn þinn, in shaa Allah.","Vinsamlegast skrifaðu nafnið þitt.","Vinsamlegast skrifaðu rétt netfang.","Ekki var hægt að gerast áskrifandi núna. Vinsamlegast reyndu aftur síðar.","Athugaðu nettenginguna þína og reyndu aftur.","Gerist áskrifandi…"],"kk":["Біздің пошта тізімімізге қосылыңыз","Күнделікті аятты, хадисті және жаңа бейнелер туралы жаңалықтарды электрондық пошта арқылы алыңыз. Атыңыз бен электрондық поштаңыз басқа жазылушыларға ешқашан көрсетілмейді.","Атыңыз","Электрондық пошта мекенжайы","Жазылу","Sunnah With Zohaib-ден күнделікті хат. Кез келген уақытта жазылудан бас тарта аласыз.","Жазакумуллаху хайран! Сіз жазылдыңыз. Күнделікті аят пен хадис электрондық поштаңызға жетеді, ин шаа Аллаһ.","Атыңызды жазыңыз.","Дұрыс электрондық пошта жазыңыз.","Қазір жазылу мүмкін болмады. Кейінірек қайталап көріңіз.","Интернет байланысын тексеріп, қайталап көріңіз.","Жазылуда…"],"lo":["ເຂົ້າຮ່ວມລາຍຊື່ສົ່ງອີເມວຂອງພວກເຮົາ","ຮັບອາຍັດ, ຮາດິດ ແລະ ຂ່າວກ່ຽວກັບວິດີໂອໃໝ່ທຸກມື້ທາງອີເມວ. ຊື່ ແລະ ອີເມວຂອງທ່ານຈະບໍ່ຖືກສະແດງໃຫ້ຜູ້ສະໝັກຄົນອື່ນເຫັນເລີຍ.","ຊື່ຂອງທ່ານ","ທີ່ຢູ່ອີເມວ","ສະໝັກ","ອີເມວທຸກມື້ຈາກ Sunnah With Zohaib. ທ່ານສາມາດຍົກເລີກການສະໝັກໄດ້ທຸກເວລາ.","ຈາຊາກຸມຸລລາຮ໌ ຄອຍຣອນ! ທ່ານສະໝັກແລ້ວ. ອາຍັດ ແລະ ຮາດິດປະຈຳວັນຈະສົ່ງເຖິງອີເມວຂອງທ່ານ, ອິນຊາອັລລາຮ໌.","ກະລຸນາຂຽນຊື່ຂອງທ່ານ.","ກະລຸນາຂຽນອີເມວທີ່ຖືກຕ້ອງ.","ບໍ່ສາມາດສະໝັກໄດ້ໃນຕອນນີ້. ກະລຸນາລອງອີກຄັ້ງພາຍຫຼັງ.","ກວດສອບການເຊື່ອມຕໍ່ອິນເຕີເນັດຂອງທ່ານ ແລະ ລອງອີກຄັ້ງ.","ກຳລັງສະໝັກ…"],"lv":["Pievienojieties mūsu e-pasta sarakstam","Saņemiet ikdienas pantu, hadisu un ziņas par jauniem videoklipiem e-pastā. Jūsu vārds un e-pasts nekad netiks rādīti citiem abonentiem.","Jūsu vārds","E-pasta adrese","Abonēt","Ikdienas e-pasts no Sunnah With Zohaib. Jūs varat atteikties jebkurā laikā.","Džazakumullah hairan! Jūs esat abonējis. Ikdienas pants un hadiss sasniegs jūsu e-pastu, in shaa Allah.","Lūdzu, ierakstiet savu vārdu.","Lūdzu, ierakstiet pareizu e-pastu.","Pašlaik nevarēja abonēt. Lūdzu, mēģiniet vēlāk.","Pārbaudiet interneta savienojumu un mēģiniet vēlreiz.","Abonēšana…"],"mn":["Манай имэйл жагсаалтад нэгдээрэй","Өдөр бүрийн аят, хадис болон шинэ бичлэгийн мэдээг имэйлээр аваарай. Таны нэр, имэйлийг бусад захиалагчдад хэзээ ч харуулахгүй.","Таны нэр","Имэйл хаяг","Захиалах","Sunnah With Zohaib-гаас өдөр бүр имэйл. Та хүссэн үедээ захиалгаа цуцалж болно.","Жазакумуллаху хайран! Та захиалсан байна. Өдөр бүрийн аят, хадис таны имэйлд хүрэх болно, ин шаа Аллах.","Нэрээ бичнэ үү.","Зөв имэйл бичнэ үү.","Одоогоор захиалж чадсангүй. Дараа дахин оролдоно уу.","Интернет холболтоо шалгаад дахин оролдоно уу.","Захиалж байна…"],"mr":["आमच्या मेलिंग यादीत सामील व्हा","दररोजची आयत, हदीस आणि नवीन व्हिडिओंच्या बातम्या ईमेलने मिळवा. तुमचे नाव आणि ईमेल इतर सदस्यांना कधीही दाखवले जाणार नाहीत.","तुमचे नाव","ईमेल पत्ता","सदस्यता घ्या","Sunnah With Zohaib कडून दररोजचा ईमेल. तुम्ही कधीही सदस्यता रद्द करू शकता.","जझाकुमुल्लाह खैरन! तुम्ही सदस्यता घेतली आहे. दररोजची आयत आणि हदीस तुमच्या ईमेलवर पोहोचतील, इन्शाअल्लाह.","कृपया तुमचे नाव लिहा.","कृपया बरोबर ईमेल लिहा.","आत्ता सदस्यता घेता आली नाही. कृपया नंतर पुन्हा प्रयत्न करा.","तुमचे इंटरनेट कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.","सदस्यता घेत आहे…"],"mt":["Ingħaqad mal-lista tal-posta tagħna","Ikseb il-vers ta' kuljum, il-ħadith u aħbarijiet dwar vidjows ġodda bl-email. Ismek u l-email tiegħek qatt ma jintwerew lil abbonati oħra.","Ismek","Indirizz tal-email","Abbona","Email ta' kuljum minn Sunnah With Zohaib. Tista' tħassar l-abbonament fi kwalunkwe ħin.","Jazakumullah khairan! Int abbonat. Il-vers u l-ħadith ta' kuljum se jaslu fl-email tiegħek, in shaa Allah.","Jekk jogħġbok ikteb ismek.","Jekk jogħġbok ikteb email korrett.","Ma setax jiġi abbonat bħalissa. Jekk jogħġbok erġa' pprova aktar tard.","Iċċekkja l-konnessjoni tal-internet tiegħek u erġa' pprova.","Qed jiġi abbonat…"],"my":["ကျွန်ုပ်တို့၏ စာပို့စာရင်းတွင် ပါဝင်ပါ","နေ့စဉ် အာယသ်၊ ဟဒီးစ်နှင့် ဗီဒီယိုအသစ်များအကြောင်း သတင်းများကို အီးမေးလ်ဖြင့် ရယူပါ။ သင့်အမည်နှင့် အီးမေးလ်ကို အခြားစာရင်းသွင်းသူများအား မည်သည့်အခါမျှ ပြသမည်မဟုတ်ပါ။","သင့်အမည်","အီးမေးလ်လိပ်စာ","စာရင်းသွင်းပါ","Sunnah With Zohaib မှ နေ့စဉ်အီးမေးလ်။ သင်သည် အချိန်မရွေး စာရင်းဖျက်နိုင်ပါသည်။","ဂျာဇာကူမူလ္လာဟ် ခိုင်ရန်! သင် စာရင်းသွင်းပြီးပါပြီ။ နေ့စဉ် အာယသ်နှင့် ဟဒီးစ်သည် သင့်အီးမေးလ်သို့ ရောက်ရှိလာပါမည်၊ အင်ရှာအလ္လာဟ်။","ကျေးဇူးပြု၍ သင့်အမည်ကို ရေးပါ။","ကျေးဇူးပြု၍ မှန်ကန်သော အီးမေးလ်ကို ရေးပါ။","ယခုအချိန်တွင် စာရင်းသွင်း၍ မရပါ။ ကျေးဇူးပြု၍ နောက်မှ ထပ်ကြိုးစားပါ။","သင့်အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။","စာရင်းသွင်းနေသည်…"],"ne":["हाम्रो मेलिङ सूचीमा सामेल हुनुहोस्","दैनिक आयत, हदीस र नयाँ भिडियोहरूको समाचार इमेलबाट प्राप्त गर्नुहोस्। तपाईंको नाम र इमेल अन्य सदस्यहरूलाई कहिल्यै देखाइने छैन।","तपाईंको नाम","इमेल ठेगाना","सदस्यता लिनुहोस्","Sunnah With Zohaib बाट दैनिक इमेल। तपाईं जुनसुकै बेला सदस्यता रद्द गर्न सक्नुहुन्छ।","जजाकुमुल्लाह खैरान! तपाईंले सदस्यता लिनुभयो। दैनिक आयत र हदीस तपाईंको इमेलमा पुग्नेछन्, इन्शाअल्लाह।","कृपया आफ्नो नाम लेख्नुहोस्।","कृपया सही इमेल लेख्नुहोस्।","अहिले सदस्यता लिन सकिएन। कृपया पछि फेरि प्रयास गर्नुहोस्।","आफ्नो इन्टरनेट जडान जाँच गर्नुहोस् र फेरि प्रयास गर्नुहोस्।","सदस्यता लिँदै…"],"no":["Bli med på e-postlisten vår","Få det daglige verset, hadith og nyheter om nye videoer på e-post. Navnet og e-postadressen din vil aldri bli vist til andre abonnenter.","Navnet ditt","E-postadresse","Abonner","Daglig e-post fra Sunnah With Zohaib. Du kan avslutte abonnementet når som helst.","Jazakumullah khairan! Du er abonnert. Det daglige verset og hadith vil nå e-posten din, in shaa Allah.","Skriv navnet ditt.","Skriv en riktig e-postadresse.","Kunne ikke abonnere akkurat nå. Prøv igjen senere.","Sjekk internettforbindelsen din og prøv igjen.","Abonnerer…"],"or":["ଆମ ମେଲିଂ ତାଲିକାରେ ଯୋଗ ଦିଅନ୍ତୁ","ଦୈନିକ ଆୟତ, ହଦୀସ ଏବଂ ନୂଆ ଭିଡିଓ ବିଷୟରେ ଖବର ଇମେଲ୍ ଦ୍ୱାରା ପାଆନ୍ତୁ। ଆପଣଙ୍କ ନାମ ଏବଂ ଇମେଲ୍ ଅନ୍ୟ ଗ୍ରାହକମାନଙ୍କୁ କେବେ ଦେଖାଯିବ ନାହିଁ।","ଆପଣଙ୍କ ନାମ","ଇମେଲ୍ ଠିକଣା","ସଦସ୍ୟତା ନିଅନ୍ତୁ","Sunnah With Zohaib ଠାରୁ ଦୈନିକ ଇମେଲ୍। ଆପଣ ଯେକୌଣସି ସମୟରେ ସଦସ୍ୟତା ବାତିଲ କରିପାରିବେ।","ଜଜାକୁମୁଲ୍ଲାହ ଖାଇରାନ! ଆପଣ ସଦସ୍ୟତା ନେଇଛନ୍ତି। ଦୈନିକ ଆୟତ ଏବଂ ହଦୀସ ଆପଣଙ୍କ ଇମେଲକୁ ପହଞ୍ଚିବ, ଇନଶାଅଲ୍ଲାହ।","ଦୟାକରି ଆପଣଙ୍କ ନାମ ଲେଖନ୍ତୁ।","ଦୟାକରି ସଠିକ୍ ଇମେଲ୍ ଲେଖନ୍ତୁ।","ବର୍ତ୍ତମାନ ସଦସ୍ୟତା ନେଇହେଲା ନାହିଁ। ଦୟାକରି ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।","ଆପଣଙ୍କ ଇଣ୍ଟରନେଟ୍ ସଂଯୋଗ ଯାଞ୍ଚ କରନ୍ତୁ ଏବଂ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।","ସଦସ୍ୟତା ନେଉଛି…"],"sd":["اسان جي ميلنگ لسٽ ۾ شامل ٿيو","روزانو آيت، حديث ۽ نون وڊيوز جون خبرون اي ميل ذريعي حاصل ڪريو. توهان جو نالو ۽ اي ميل ٻين ميمبرن کي ڪڏهن به نه ڏيکاريا ويندا.","توهان جو نالو","اي ميل پتو","ميمبر ٿيو","Sunnah With Zohaib کان روزانو اي ميل. توهان ڪنهن به وقت ميمبرشپ ختم ڪري سگهو ٿا.","جزاڪم الله خيران! توهان ميمبر ٿي ويا آهيو. روزانو آيت ۽ حديث توهان جي اي ميل تي پهچندا، ان شاء الله.","مهرباني ڪري پنهنجو نالو لکو.","مهرباني ڪري صحيح اي ميل لکو.","هن وقت ميمبر ٿي نه سگهيو. مهرباني ڪري پوءِ ٻيهر ڪوشش ڪريو.","پنهنجو انٽرنيٽ ڪنيڪشن چيڪ ڪريو ۽ ٻيهر ڪوشش ڪريو.","ميمبر ٿي رهيو آهي…"],"sk":["Pripojte sa k nášmu zoznamu príjemcov","Získajte denný verš, hadís a správy o nových videách e-mailom. Vaše meno a e-mail sa nikdy nezobrazia ostatným odberateľom.","Vaše meno","E-mailová adresa","Odoberať","Denný e-mail od Sunnah With Zohaib. Odber môžete kedykoľvek zrušiť.","Džazákumulláhu chajran! Ste prihlásení na odber. Denný verš a hadís vám budú chodiť e-mailom, inšáalláh.","Napíšte prosím svoje meno.","Napíšte prosím správny e-mail.","Teraz sa nepodarilo prihlásiť na odber. Skúste to prosím neskôr.","Skontrolujte pripojenie na internet a skúste to znova.","Prihlasovanie na odber…"],"sl":["Pridružite se našemu seznamu prejemnikov","Prejmite dnevni verz, hadis in novice o novih videoposnetkih po e-pošti. Vaše ime in e-pošta ne bosta nikoli prikazana drugim naročnikom.","Vaše ime","E-poštni naslov","Naročite se","Dnevno e-poštno sporočilo od Sunnah With Zohaib. Odjavite se lahko kadar koli.","Džazakumullah hajran! Naročeni ste. Dnevni verz in hadis bosta prispela na vašo e-pošto, in ša Allah.","Prosimo, vpišite svoje ime.","Prosimo, vpišite pravilen e-poštni naslov.","Trenutno se ni bilo mogoče naročiti. Prosimo, poskusite znova pozneje.","Preverite internetno povezavo in poskusite znova.","Naročanje…"],"tt":["Безнең почта исемлегенә кушылыгыз","Көн саен аять, хәдис һәм яңа видеолар турында яңалыкларны электрон почта аша алыгыз. Исемегез һәм электрон почтагыз башка язылучыларга беркайчан да күрсәтелмәячәк.","Исемегез","Электрон почта адресы","Язылу","Sunnah With Zohaib-дән көн саен хат. Сез теләсә кайсы вакытта язылудан баш тарта аласыз.","Җәзәкумуллаһу хәйран! Сез язылдыгыз. Көн саен аять һәм хәдис электрон почтагызга җитәр, ин шаа Аллаһ.","Зинһар, исемегезне языгыз.","Зинһар, дөрес электрон почта языгыз.","Хәзер язылып булмады. Зинһар, соңрак тагын тырышып карагыз.","Интернет тоташуын тикшерегез һәм тагын тырышып карагыз.","Языла…"],"uk":["Приєднуйтеся до нашої розсилки","Отримуйте щоденний аят, хадис і новини про нові відео електронною поштою. Ваше ім'я та адреса електронної пошти ніколи не будуть показані іншим підписникам.","Ваше ім'я","Адреса електронної пошти","Підписатися","Щоденний лист від Sunnah With Zohaib. Ви можете відписатися будь-коли.","Джазакумуллаху хайран! Ви підписалися. Щоденний аят і хадис надходитимуть на вашу електронну пошту, ін ша Аллах.","Будь ласка, напишіть своє ім'я.","Будь ласка, напишіть правильну адресу електронної пошти.","Зараз не вдалося підписатися. Будь ласка, спробуйте пізніше.","Перевірте підключення до інтернету та спробуйте ще раз.","Підписка…"],"yi":["שליסט זיך אָן אין אונדזער פּאָסט-ליסטע","באַקומט דעם טעגלעכן פּסוק, חדית און נייַעס וועגן נייַע ווידעאָס דורך אימעיל. אײַער נאָמען און אימעיל וועלן קיינמאָל נישט געוויזן ווערן צו אַנדערע אַבאָנענטן.","אײַער נאָמען","אימעיל אַדרעס","אַבאָנירן","טעגלעכער אימעיל פֿון Sunnah With Zohaib. איר קענט זיך אָפּזאָגן אין יעדער צײַט.","דזשאַזאַקומוללאַה כאַיראַן! איר זענט אַבאָנירט. דער טעגלעכער פּסוק און חדית וועלן אָנקומען צו אײַער אימעיל, אינשאַללאַה.","ביטע שרײַבט אײַער נאָמען.","ביטע שרײַבט אַ ריכטיקן אימעיל.","מען האָט איצט נישט געקענט אַבאָנירן. ביטע פּרוּווט ווידער שפּעטער.","קאָנטראָלירט אײַער אינטערנעט-פֿאַרבינדונג און פּרוּווט ווידער.","אַבאָנירט זיך…"],"bal":["مئے ایمیل لسٹءَ شامل ببیت","روچءِ آیت، حدیث ءُ نوکیں ویڈیوانی حال ایمیلءَ گریت۔ شمئے نام ءُ ایمیل دگہ شامل بوتگیں مردمانی دیمءَ ھچبر پیش دارگ نہ بیت۔","شمئے نام","ایمیلءِ نشانی","شامل ببیت","Sunnah With Zohaib ءَ چہ روچءِ ایمیل۔ شما ھر وھدءَ شامل بوھگءَ یل دات کنیت۔","Jazakumullah khairan! شما شامل بوتیت۔ روچءِ آیت ءُ حدیث شمئے ایمیلءَ سر بیت، In shaa Allah۔","مھربانی کنیت وتی نامءَ بنویسّیت۔","مھربانی کنیت راستے ایمیل بنویسّیت۔","انّوں شامل بوھگ نہ بیت۔ مھربانی کنیت دیمترا پدا کوشش بکنیت۔","وتی انٹرنیٹءِ جوڑءَ چاریت ءُ پدا کوشش بکنیت۔","شامل بوھگءَ انت…"],"bm":["Don an ka email lisɛ la","Sɔrɔ verset don o don, hadith ani wideo kuraw kibaruya email fɛ. I tɔgɔ ani i email tɛna jira abonné wɛrɛw la abada.","I tɔgɔ","Email adrɛsi","Abonné","Email don o don ka bɔ Sunnah With Zohaib la. I bɛ se ka abonnement dabila waati o waati.","Jazakumullah khairan! I abonnéna. Verset ani hadith don o don bɛna se i email ma, In shaa Allah.","I tɔgɔ sɛbɛn, i barika.","Email ɲuman sɛbɛn, i barika.","A ma se ka abonné sisan. I lajɛ kokura kɔfɛ, i barika.","I ka interneti lajɛ ani i lajɛ kokura.","A bɛ abonné la…"],"bo":["ང་ཚོའི་གློག་འཕྲིན་ཐོ་གཞུང་ལ་ཞུགས་རོགས།","ཉིན་རེའི་ཚིགས་བཅད་དང་། ཧ་དིས། བརྙན་འཕྲིན་གསར་པའི་གནས་ཚུལ་བཅས་གློག་འཕྲིན་ཐོག་ཐོབ་རོགས། ཁྱེད་ཀྱི་མིང་དང་གློག་འཕྲིན་ཐོ་འགོད་མཁན་གཞན་ལ་ནམ་ཡང་མི་སྟོན།","ཁྱེད་ཀྱི་མིང་།","གློག་འཕྲིན་ཁ་བྱང་།","ཐོ་འགོད་བྱེད།","Sunnah With Zohaib ནས་ཉིན་རེའི་གློག་འཕྲིན། ཁྱེད་ཀྱིས་དུས་ཚོད་གང་རུང་ལ་ཐོ་འགོད་འདོར་ཆོག","Jazakumullah khairan! ཁྱེད་ཐོ་འགོད་བྱས་ཟིན། ཉིན་རེའི་ཚིགས་བཅད་དང་ཧ་དིས་ཁྱེད་ཀྱི་གློག་འཕྲིན་ལ་འབྱོར་རྒྱུ་རེད། In shaa Allah།","ཁྱེད་ཀྱི་མིང་བྲིས་རོགས།","གློག་འཕྲིན་ཡང་དག་ཅིག་བྲིས་རོགས།","ད་ལྟ་ཐོ་འགོད་བྱེད་མ་ཐུབ། རྗེས་སུ་ཡང་བསྐྱར་ཚོད་ལྟ་བྱེད་རོགས།","ཁྱེད་ཀྱི་དྲ་བའི་མཐུད་སྦྲེལ་ལྟ་ཞིབ་བྱས་ནས་ཡང་བསྐྱར་ཚོད་ལྟ་བྱེད་རོགས།","ཐོ་འགོད་བྱེད་བཞིན་པ་…"],"brx":["जोंनि इमेल फारिलाइयाव हाबफै","सानफ्रोमबो आयात, हादिस आरो गोदान भिडियोफोरनि खौरां इमेलजों मोन। नोंथांनि मुं आरो इमेल गुबुन हाबफैनायफोरनो माब्लाबाबो दिन्थिनाय जाया।","नोंथांनि मुं","इमेल थं","हाबफै","Sunnah With Zohaib निफ्राय सानफ्रोमबो इमेल। नोंथाङा जेब्ला जाया हाबफैनाय नागारनो हागोन।","Jazakumullah khairan! नोंथाङा हाबफैबाय। सानफ्रोमबो आयात आरो हादिस नोंथांनि इमेलाव सौहैगोन, In shaa Allah।","अननानै नोंथांनि मुं लिर।","अननानै गेबें इमेल लिर।","दा हाबफैनो हाया। अननानै उनाव आरोबाव नाजानाय हो।","नोंथांनि इन्टारनेट सोमोन्दो नाय आरो आरोबाव नाजा।","हाबफैगासिनो…"],"ckb":["بەشداربە لە لیستی ئیمەیڵەکەمان","ئایەت و حەدیس و هەواڵی ڤیدیۆ نوێیەکانی ڕۆژانە بە ئیمەیڵ وەربگرە. ناو و ئیمەیڵەکەت هەرگیز بە بەشداربووانی تر نیشان نادرێت.","ناوەکەت","ناونیشانی ئیمەیڵ","بەشداربە","ئیمەیڵی ڕۆژانە لە Sunnah With Zohaib. دەتوانیت لە هەر کاتێکدا بەشدارییەکە هەڵبوەشێنیتەوە.","Jazakumullah khairan! تۆ بەشداربوویت. ئایەت و حەدیسی ڕۆژانە دەگاتە ئیمەیڵەکەت، In shaa Allah.","تکایە ناوەکەت بنووسە.","تکایە ئیمەیڵێکی دروست بنووسە.","ئێستا نەتوانرا بەشداربیت. تکایە دواتر دووبارە هەوڵ بدەرەوە.","پەیوەندی ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.","بەشدار دەبێت…"],"doi":["साड़ी ईमेल सूची च शामिल होओ","रोज़ दी आयत, हदीस ते नवीं वीडियो दी खबर ईमेल राएं लैओ। तुंदा नां ते ईमेल दूए शामिल होए लोकें गी कदें नेईं दस्सेआ जाग।","तुंदा नां","ईमेल पता","शामिल होओ","Sunnah With Zohaib थमां रोज़ ईमेल। तुस कुसै बी बेल्लै शामिल होना छोड़ी सकदे ओ।","Jazakumullah khairan! तुस शामिल होई गे ओ। रोज़ दी आयत ते हदीस तुंदी ईमेल पर पुज्जग, In shaa Allah।","किरपा करियै अपना नां लिखो।","किरपा करियै सही ईमेल लिखो।","हुन शामिल नेईं होई सकदा। किरपा करियै बाद च फिरी कोशिश करो।","अपना इंटरनेट कनेक्शन जांचो ते फिरी कोशिश करो।","शामिल होआ करदा ऐ…"],"dz":["ང་བཅས་ཀྱི་གློག་འཕྲིན་ཐོ་ཡིག་ནང་འཛུལ་ཞུགས་གནང་།","ཉིན་རེའི་ཚིག་དང་། ཧ་དིས། བརྙན་འཕྲིན་གསརཔའི་གནས་ཚུལ་ཚུ་གློག་འཕྲིན་ཐོག་ལེན་གནང་། ཁྱོད་ཀྱི་མིང་དང་གློག་འཕྲིན་ཐོ་བཀོད་མི་གཞན་ལུ་ནམ་ཡང་མི་སྟོན།","ཁྱོད་ཀྱི་མིང་།","གློག་འཕྲིན་ཁ་བྱང་།","ཐོ་བཀོད་འབད།","Sunnah With Zohaib ལས་ཉིན་རེའི་གློག་འཕྲིན། ཁྱོད་ཀྱིས་དུས་ཚོད་ག་དེ་རུང་ཐོ་བཀོད་བཏོན་ཆོག","Jazakumullah khairan! ཁྱོད་ཐོ་བཀོད་འབད་ཡི། ཉིན་རེའི་ཚིག་དང་ཧ་དིས་ཁྱོད་ཀྱི་གློག་འཕྲིན་ནང་ལྷོད་འོང་། In shaa Allah།","ཁྱོད་ཀྱི་མིང་བྲིས་གནང་།","གློག་འཕྲིན་ཡང་དག་ཅིག་བྲིས་གནང་།","ད་ལྟོ་ཐོ་བཀོད་འབད་མ་ཚུགས། རྗེས་སུ་ཡང་བསྐྱར་འབད་གནང་།","ཁྱོད་ཀྱི་དྲ་བའི་མཐུད་སྦྲེལ་བལྟ་སྟེ་ཡང་བསྐྱར་འབད་གནང་།","ཐོ་བཀོད་འབད་བཞིན་པ་…"],"ewe":["Ge ɖe míaƒe email ŋkɔwo me","Xɔ ŋkeke sia ŋkeke ƒe kpukpui, hadith kple video yeyewo ƒe nyadzɔdzɔwo to email dzi. Womaɖe wò ŋkɔ kple wò email afia ame bubu siwo ŋlɔ ŋkɔ la o.","Wò ŋkɔ","Email adrɛs","Ŋlɔ ŋkɔ","Email si tso Sunnah With Zohaib gbɔ ŋkeke sia ŋkeke. Àte ŋu aɖe asi le ŋkɔŋɔŋlɔ ŋu ɣesiaɣi.","Jazakumullah khairan! Èŋlɔ ŋkɔ. Ŋkeke sia ŋkeke ƒe kpukpui kple hadith la ava wò email dzi, In shaa Allah.","Taflatse ŋlɔ wò ŋkɔ.","Taflatse ŋlɔ email si nyo.","Míate ŋu aŋlɔ ŋkɔ fifia o. Taflatse gadze agbagba emegbe.","Kpɔ wò internet kadodo la ɖa eye nagadze agbagba.","Ŋkɔŋɔŋlɔ le edzi yim…"],"hne":["हमर ईमेल सूची म सामिल होवव","रोज के आयत, हदीस अउ नवा वीडियो के खबर ईमेल ले पावव। तोर नाम अउ ईमेल दूसर सामिल होवइया मन ला कभू नइ दिखाय जाही।","तोर नाम","ईमेल पता","सामिल होवव","Sunnah With Zohaib ले रोज ईमेल। तैं कभू घलो सामिल होय ला छोड़ सकत हस।","Jazakumullah khairan! तैं सामिल हो गे हस। रोज के आयत अउ हदीस तोर ईमेल म पहुंचही, In shaa Allah।","किरपा करके अपन नाम लिखव।","किरपा करके सही ईमेल लिखव।","अभी सामिल नइ हो सकय। किरपा करके बाद म फेर कोसिस करव।","अपन इंटरनेट कनेक्शन जांचव अउ फेर कोसिस करव।","सामिल होवत हे…"],"ig":["Sonye na ndepụta email anyị","Nweta amaokwu kwa ụbọchị, hadith na akụkọ vidiyo ọhụrụ site na email. A gaghị egosi aha gị na email gị nye ndị debanyere aha ndị ọzọ.","Aha gị","Adreesị email","Debanye aha","Email kwa ụbọchị sitere na Sunnah With Zohaib. Ị nwere ike ịkwụsị ndebanye aha mgbe ọ bụla.","Jazakumullah khairan! Ị debanyela aha. Amaokwu na hadith kwa ụbọchị ga-eru email gị, In shaa Allah.","Biko dee aha gị.","Biko dee email ziri ezi.","Enweghị ike ịdebanye aha ugbu a. Biko nwaa ọzọ ma emechaa.","Lelee njikọ ịntanetị gị wee nwaa ọzọ.","Na-edebanye aha…"],"jv":["Gabung dhaptar email kita","Entuk ayat saben dina, hadith lan kabar video anyar liwat email. Jeneng lan email sampeyan ora bakal dituduhake marang pelanggan liyane.","Jeneng sampeyan","Alamat email","Langganan","Email saben dina saka Sunnah With Zohaib. Sampeyan bisa mandheg langganan kapan wae.","Jazakumullah khairan! Sampeyan wis langganan. Ayat lan hadith saben dina bakal tekan email sampeyan, In shaa Allah.","Mangga tulis jeneng sampeyan.","Mangga tulis email sing bener.","Ora bisa langganan saiki. Mangga coba maneh mengko.","Priksa sambungan internet sampeyan lan coba maneh.","Lagi langganan…"],"kmr":["Tevlî lîsteya me ya e-nameyê bibe","Ayet, hedîs û nûçeyên vîdeoyên nû yên rojane bi e-nameyê bistîne. Nav û e-nameya te tu carî ji aboneyên din re nayê nîşandan.","Navê te","Navnîşana e-nameyê","Abone bibe","E-nameya rojane ji Sunnah With Zohaib. Tu dikarî her dem abonetiyê betal bikî.","Jazakumullah khairan! Tu abone bûyî. Ayet û hedîsa rojane dê bigihîje e-nameya te, In shaa Allah.","Ji kerema xwe navê xwe binivîse.","Ji kerema xwe e-nameyeke rast binivîse.","Niha nekarî abone bibe. Ji kerema xwe paşê dîsa biceribîne.","Têkiliya xwe ya înternetê kontrol bike û dîsa biceribîne.","Abone dibe…"],"kok":["आमच्या ईमेल वळेरींत सामील जावात","दर दिसाची आयत, हदीस आनी नव्या व्हिडियोची खबर ईमेलान मेळयात। तुमचें नांव आनी ईमेल हेर सामील जाल्ल्यांक केन्नाच दाखोवचे नात।","तुमचें नांव","ईमेल पत्तो","सामील जावात","Sunnah With Zohaib कडल्यान दर दिसा ईमेल। तुमी केन्नाय सामील जावप सोडूं शकतात।","Jazakumullah khairan! तुमी सामील जाले। दर दिसाची आयत आनी हदीस तुमच्या ईमेलार पावतली, In shaa Allah।","उपकार करून तुमचें नांव बरयात।","उपकार करून बरोबर ईमेल बरयात।","आतां सामील जावंक मेळना। उपकार करून उपरांत परत यत्न करात।","तुमचें इंटरनेट कनेक्शन तपासात आनी परत यत्न करात।","सामील जाता…"],"ks":["سٲنۍ ای میل فہرستس منٛز شٲمِل گژھیو","پرٛٮ۪تھ دۄہ آیت، حدیث تہٕ نٔوؠن ویڈیون ہٕنٛز خبر ای میل سٟتۍ حٲصِل کریو۔ تُہنٛد ناو تہٕ ای میل کینٛہہ تہٕ دۄیمن شٲمِل گژھن والین نِش ہاوٕنہٕ یِیہِ نہٕ۔","تُہنٛد ناو","ای میل پتہ","شٲمِل گژھیو","Sunnah With Zohaib پٮ۪ٹھٕ پرٛٮ۪تھ دۄہ ای میل۔ تُہؠ ہیٚکِو کُنہِ تہٕ وقتہٕ شٲمِل گژھُن ترٛٲوِتھ۔","Jazakumullah khairan! تُہؠ شٲمِل گٔیِو۔ پرٛٮ۪تھ دۄہ آیت تہٕ حدیث تُہنٛدِس ای میلس پٮ۪ٹھ واتِ، In shaa Allah۔","مہربٲنی کٔرِتھ پنُن ناو لٮ۪کھیو۔","مہربٲنی کٔرِتھ صٔحیٖح ای میل لٮ۪کھیو۔","وُنہِ شٲمِل گژھُن ہیٚکِو نہٕ۔ مہربٲنی کٔرِتھ پتہٕ دوبارٕ کوٗشِش کریو۔","پنُن اِنٹرنیٹ کنکشن جانچِو تہٕ دوبارٕ کوٗشِش کریو۔","شٲمِل گژھان چھُ…"],"mai":["हमर ईमेल सूची मे शामिल होऊ","रोजक आयत, हदीस आ नव वीडियो सभक खबरि ईमेल सँ पाऊ। अहाँक नाम आ ईमेल दोसर शामिल भेल लोक सभ केँ कखनो नहि देखाओल जायत।","अहाँक नाम","ईमेल पता","शामिल होऊ","Sunnah With Zohaib सँ रोज ईमेल। अहाँ कखनो शामिल होयब छोड़ि सकैत छी।","Jazakumullah khairan! अहाँ शामिल भऽ गेलहुँ। रोजक आयत आ हदीस अहाँक ईमेल पर पहुँचत, In shaa Allah।","कृपा कऽ अपन नाम लिखू।","कृपा कऽ सही ईमेल लिखू।","एखन शामिल नहि भऽ सकैत अछि। कृपा कऽ बाद मे फेर प्रयास करू।","अपन इंटरनेट कनेक्शन जाँचू आ फेर प्रयास करू।","शामिल भऽ रहल अछि…"],"mg":["Midira amin'ny lisitry ny mailaka","Mahazoa andininy isan'andro, hadith ary vaovao momba ny horonan-tsary vaovao amin'ny alalan'ny mailaka. Ny anaranao sy ny mailakao dia tsy haseho amin'ny mpisoratra anarana hafa mihitsy.","Ny anaranao","Adiresy mailaka","Misoratra anarana","Mailaka isan'andro avy amin'ny Sunnah With Zohaib. Afaka miala amin'ny famandrihana ianao amin'ny fotoana rehetra.","Jazakumullah khairan! Voasoratra anarana ianao. Ho tonga any amin'ny mailakao ny andininy sy hadith isan'andro, In shaa Allah.","Azafady soraty ny anaranao.","Azafady soraty mailaka marina.","Tsy afaka misoratra anarana izao. Azafady andramo indray any aoriana.","Jereo ny fifandraisanao amin'ny aterineto ary andramo indray.","Misoratra anarana…"],"mni":["ꯑꯩꯈꯣꯏꯒꯤ ꯏꯃꯦꯜ ꯂꯤꯁꯠꯇꯥ ꯌꯥꯎꯁꯤꯟꯕꯤꯌꯨ","ꯅꯨꯃꯤꯠ ꯈꯨꯗꯤꯡꯒꯤ ꯑꯥꯌꯠ, ꯍꯗꯤꯁ ꯑꯃꯁꯨꯡ ꯑꯅꯧꯕ ꯚꯤꯗꯤꯑꯣꯒꯤ ꯄꯥꯎ ꯏꯃꯦꯜꯗꯒꯤ ꯐꯪꯕꯤꯌꯨ꯫ ꯅꯍꯥꯛꯀꯤ ꯃꯤꯡ ꯑꯃꯁꯨꯡ ꯏꯃꯦꯜ ꯑꯇꯣꯞꯄ ꯌꯥꯎꯁꯤꯟꯃꯤꯟꯅꯥ ꯃꯇꯝ ꯄꯨꯝꯅꯃꯛ ꯎꯠꯂꯣꯏ꯫","ꯅꯍꯥꯛꯀꯤ ꯃꯤꯡ","ꯏꯃꯦꯜ ꯂꯩꯐꯝ","ꯌꯥꯎꯁꯤꯟꯕꯤꯌꯨ","Sunnah With Zohaib ꯗꯒꯤ ꯅꯨꯃꯤꯠ ꯈꯨꯗꯤꯡꯒꯤ ꯏꯃꯦꯜ꯫ ꯅꯍꯥꯛꯅ ꯃꯇꯝ ꯑꯃꯍꯦꯛꯇꯥ ꯌꯥꯎꯁꯤꯟꯕ ꯂꯦꯞꯄ ꯌꯥꯏ꯫","Jazakumullah khairan! ꯅꯍꯥꯛ ꯌꯥꯎꯁꯤꯟꯂꯦ꯫ ꯅꯨꯃꯤꯠ ꯈꯨꯗꯤꯡꯒꯤ ꯑꯥꯌꯠ ꯑꯃꯁꯨꯡ ꯍꯗꯤꯁ ꯅꯍꯥꯛꯀꯤ ꯏꯃꯦꯜꯗꯥ ꯌꯧꯔꯛꯀꯅꯤ, In shaa Allah꯫","ꯆꯥꯟꯕꯤꯗꯨꯅ ꯅꯍꯥꯛꯀꯤ ꯃꯤꯡ ꯏꯕꯤꯌꯨ꯫","ꯆꯥꯟꯕꯤꯗꯨꯅ ꯑꯆꯨꯝꯕ ꯏꯃꯦꯜ ꯏꯕꯤꯌꯨ꯫","ꯍꯧꯖꯤꯛ ꯌꯥꯎꯁꯤꯟꯕ ꯉꯝꯗꯦ꯫ ꯆꯥꯟꯕꯤꯗꯨꯅ ꯃꯇꯨꯡꯗꯥ ꯑꯃꯨꯛ ꯍꯣꯠꯅꯕꯤꯌꯨ꯫","ꯅꯍꯥꯛꯀꯤ ꯏꯟꯇꯔꯅꯦꯠ ꯃꯔꯤ ꯌꯦꯡꯁꯤꯟꯕꯤꯌꯨ ꯑꯃꯁꯨꯡ ꯑꯃꯨꯛ ꯍꯣꯠꯅꯕꯤꯌꯨ꯫","ꯌꯥꯎꯁꯤꯟꯂꯤ…"],"pnb":["ساڈی ای میل لسٹ وچ شامل ہووو","روزانہ آیت، حدیث تے نویاں ویڈیوز دیاں خبراں ای میل راہیں حاصل کرو۔ تہاڈا ناں تے ای میل کدی وی دوجے شامل ہون والیاں نوں نئیں وکھایا جائے گا۔","تہاڈا ناں","ای میل پتہ","شامل ہووو","Sunnah With Zohaib ولوں روزانہ ای میل۔ تسیں کسے وی ویلے شامل ہونا چھڈ سکدے او۔","Jazakumullah khairan! تسیں شامل ہو گئے او۔ روزانہ آیت تے حدیث تہاڈی ای میل تے پہنچے گی، In shaa Allah۔","مہربانی کر کے اپنا ناں لکھو۔","مہربانی کر کے درست ای میل لکھو۔","ہن شامل نئیں ہویا جا سکدا۔ مہربانی کر کے بعد وچ فیر کوشش کرو۔","اپنا انٹرنیٹ کنکشن چیک کرو تے فیر کوشش کرو۔","شامل ہو رہیا اے…"],"prs":["به فهرست ایمیل ما بپیوندید","آیه و حدیث روزانه و خبر ویدیوهای جدید را با ایمیل دریافت کنید. نام و ایمیل شما هرگز به مشترکین دیگر نشان داده نمی‌شود.","نام شما","نشانی ایمیل","اشتراک","ایمیل روزانه از Sunnah With Zohaib. هر وقت بخواهید می‌توانید اشتراک را لغو کنید.","Jazakumullah khairan! شما مشترک شدید. آیه و حدیث روزانه به ایمیل شما می‌رسد، In shaa Allah.","لطفاً نام خود را بنویسید.","لطفاً ایمیل درست بنویسید.","اکنون نمی‌توان مشترک شد. لطفاً بعداً دوباره کوشش کنید.","اتصال انترنت خود را بررسی کنید و دوباره کوشش کنید.","در حال اشتراک…"],"sat":["ᱟᱞᱮᱭᱟᱜ ᱤᱢᱮᱞ ᱛᱟᱞᱤᱠᱟᱨᱮ ᱥᱮᱞᱮᱫ ᱢᱮ","ᱥᱤᱧ ᱥᱤᱧ ᱟᱭᱚᱛ, ᱦᱚᱫᱤᱥ ᱟᱨ ᱱᱟᱶᱟ ᱵᱷᱤᱰᱤᱭᱚ ᱨᱮᱭᱟᱜ ᱠᱷᱚᱵᱚᱨ ᱤᱢᱮᱞ ᱛᱮ ᱧᱟᱢ ᱢᱮ᱾ ᱟᱢᱟᱜ ᱧᱩᱛᱩᱢ ᱟᱨ ᱤᱢᱮᱞ ᱮᱴᱟᱜ ᱥᱮᱞᱮᱫ ᱠᱚ ᱛᱷᱮᱱ ᱛᱤᱥ ᱦᱚᱸ ᱵᱟᱝ ᱩᱫᱩᱜᱼᱟ᱾","ᱟᱢᱟᱜ ᱧᱩᱛᱩᱢ","ᱤᱢᱮᱞ ᱴᱷᱤᱠᱟᱱᱟ","ᱥᱮᱞᱮᱫ ᱢᱮ","Sunnah With Zohaib ᱠᱷᱚᱱ ᱥᱤᱧ ᱥᱤᱧ ᱤᱢᱮᱞ᱾ ᱟᱢ ᱡᱟᱦᱟᱸ ᱛᱤᱥ ᱦᱚᱸ ᱥᱮᱞᱮᱫ ᱵᱟᱜᱤ ᱫᱟᱲᱮᱭᱟᱜᱼᱟ᱾","Jazakumullah khairan! ᱟᱢ ᱥᱮᱞᱮᱫ ᱮᱱᱟᱢ᱾ ᱥᱤᱧ ᱥᱤᱧ ᱟᱭᱚᱛ ᱟᱨ ᱦᱚᱫᱤᱥ ᱟᱢᱟᱜ ᱤᱢᱮᱞᱨᱮ ᱥᱮᱴᱮᱨᱚᱜᱼᱟ, In shaa Allah᱾","ᱫᱟᱭᱟ ᱠᱟᱛᱮ ᱟᱢᱟᱜ ᱧᱩᱛᱩᱢ ᱚᱞ ᱢᱮ᱾","ᱫᱟᱭᱟ ᱠᱟᱛᱮ ᱴᱷᱤᱠ ᱤᱢᱮᱞ ᱚᱞ ᱢᱮ᱾","ᱱᱤᱛᱚᱜ ᱥᱮᱞᱮᱫ ᱵᱟᱝ ᱦᱩᱭᱩᱜᱼᱟ᱾ ᱫᱟᱭᱟ ᱠᱟᱛᱮ ᱛᱟᱭᱚᱢᱛᱮ ᱟᱨᱦᱚᱸ ᱠᱩᱨᱩᱢᱩᱴᱩ ᱢᱮ᱾","ᱟᱢᱟᱜ ᱤᱱᱴᱚᱨᱱᱮᱴ ᱡᱚᱲᱟᱣ ᱧᱮᱞ ᱠᱟᱛᱮ ᱟᱨᱦᱚᱸ ᱠᱩᱨᱩᱢᱩᱴᱩ ᱢᱮ᱾","ᱥᱮᱞᱮᱫᱚᱜ ᱠᱟᱱᱟ…"],"skr":["ساڈی ای میل لسٹ وچ شامل تھیوو","روزانہ آیت، حدیث تے نویاں ویڈیوز دیاں خبراں ای میل راہیں گھنو۔ تہاڈا ناں تے ای میل کݙاہیں ٻئے شامل تھیوݨ والیاں کوں نی ݙکھایا ویسی۔","تہاڈا ناں","ای میل پتہ","شامل تھیوو","Sunnah With Zohaib ولوں روزانہ ای میل۔ تساں کہیں وی ویلے شامل تھیوݨ چھوڑ سڳدے او۔","Jazakumullah khairan! تساں شامل تھی ڳئے او۔ روزانہ آیت تے حدیث تہاڈی ای میل تے پڄسی، In shaa Allah۔","مہربانی کر تے اپݨا ناں لکھو۔","مہربانی کر تے درست ای میل لکھو۔","ہݨ شامل نی تھی سڳدا۔ مہربانی کر تے بعد وچ ولا کوشش کرو۔","اپݨا انٹرنیٹ کنکشن چیک کرو تے ولا کوشش کرو۔","شامل تھیندا پئے…"],"sn":["Batanidza rondedzero yedu yeemail","Tora vhesi yezuva nezuva, hadith nenhau dzemavhidhiyo matsva neemail. Zita rako neemail hazvizoratidzwi kune vamwe vanonyoresa.","Zita rako","Kero yeemail","Nyoresa","Email yezuva nezuva kubva kuSunnah With Zohaib. Unogona kumisa kunyoresa chero nguva.","Jazakumullah khairan! Wanyoresa. Vhesi nehadith yezuva nezuva zvichasvika kuemail yako, In shaa Allah.","Ndapota nyora zita rako.","Ndapota nyora email chaiyo.","Hazvigone kunyoresa izvozvi. Ndapota edza zvakare gare gare.","Tarisa kubatana kwako kweinternet woedza zvakare.","Kunyoresa…"],"st":["Kenela lenane la rona la imeile","Fumana temana ya letsatsi le letsatsi, hadith le ditaba tsa divideo tse ntjha ka imeile. Lebitso la hao le imeile ha di ka ke tsa bontshwa ho ba ingodisitseng ba bang.","Lebitso la hao","Aterese ya imeile","Ingodise","Imeile ya letsatsi le letsatsi e tswang ho Sunnah With Zohaib. O ka emisa ho ingodisa neng kapa neng.","Jazakumullah khairan! O ingodisitse. Temana le hadith ya letsatsi le letsatsi di tla fihla imeileng ya hao, In shaa Allah.","Ka kopo ngola lebitso la hao.","Ka kopo ngola imeile e nepahetseng.","Ha ho kgonehe ho ingodisa hona jwale. Ka kopo leka hape hamorao.","Hlahloba kgokelo ya hao ya inthanete mme o leke hape.","E a ingodisa…"],"su":["Gabung ka daptar email urang","Meunangkeun ayat sapopoé, hadits jeung béja vidéo anyar ku email. Ngaran jeung email anjeun moal pernah ditembongkeun ka palanggan séjén.","Ngaran anjeun","Alamat email","Langganan","Email sapopoé ti Sunnah With Zohaib. Anjeun tiasa eureun langganan iraha waé.","Jazakumullah khairan! Anjeun parantos langganan. Ayat jeung hadits sapopoé bakal dugi ka email anjeun, In shaa Allah.","Mangga tulis ngaran anjeun.","Mangga tulis email anu leres.","Teu tiasa langganan ayeuna. Mangga cobi deui engké.","Pariksa sambungan internét anjeun teras cobi deui.","Nuju ngalanggan…"],"tn":["Tsena mo lenaaneng la rona la imeile","Amogela temana ya letsatsi le letsatsi, hadith le dikgang tsa dibidio tse disha ka imeile. Leina la gago le imeile ga di kitla di bontshiwa go ba ba ikwadisitseng ba bangwe.","Leina la gago","Aterese ya imeile","Ikwadise","Imeile ya letsatsi le letsatsi go tswa kwa Sunnah With Zohaib. O ka emisa go ikwadisa nako nngwe le nngwe.","Jazakumullah khairan! O ikwadisitse. Temana le hadith ya letsatsi le letsatsi di tla fitlha mo imeileng ya gago, In shaa Allah.","Tsweetswee kwala leina la gago.","Tsweetswee kwala imeile e e nepagetseng.","Ga go kgonege go ikwadisa jaanong. Tsweetswee leka gape moragonyana.","Tlhatlhoba kgolagano ya gago ya inthanete mme o leke gape.","Go a ikwadisiwa…"],"tw":["Ka wo ho gu yɛn email dinnkrataa mu","Nya da biara asɛm, hadith ne video foforo ho amanneɛbɔ wɔ email so. Wɔrenkyerɛ wo din ne wo email nkyerɛ afoforo a wɔakyerɛw wɔn din da.","Wo din","Email address","Kyerɛw wo din","Email a ɛfiri Sunnah With Zohaib da biara. Wubetumi agyae bere biara.","Jazakumullah khairan! Woakyerɛw wo din. Da biara asɛm ne hadith no bɛduru wo email so, In shaa Allah.","Mesrɛ wo, kyerɛw wo din.","Mesrɛ wo, kyerɛw email a ɛyɛ nokware.","Antumi ankyerɛw din seesei. Mesrɛ wo, sɔ hwɛ bio akyiri.","Hwɛ wo intanɛt nkitahodi na sɔ hwɛ bio.","Ɛrekyerɛw din…"],"wo":["Bokk ci sunu liste email","Am aaya bu bés bu nekk, hadith ak xibaar yu wideo yu bees ci email. Sa tur ak sa email duñu leen won ñeneen ñi abonnés.","Sa tur","Adres email","Abonné","Email bu bés bu nekk bu Sunnah With Zohaib. Man nga dakk abonnement bi saa su nekk.","Jazakumullah khairan! Abonné nga. Aaya bi ak hadith bu bés bu nekk dina ñëw ci sa email, In shaa Allah.","Bindal sa tur, baal ma.","Bindal email bu baax, baal ma.","Mënunu abonne léegi. Jéemaat léegi ci kanam, baal ma.","Seetal sa connexion internet te jéemaat.","Mungi abonne…"],"xh":["Joyina uluhlu lwethu lwe-imeyile","Fumana ivesi yemihla ngemihla, i-hadith kunye neendaba zevidiyo ezintsha nge-imeyile. Igama lakho ne-imeyile aziyi kuboniswa kwabanye ababhalisileyo.","Igama lakho","Idilesi ye-imeyile","Bhalisa","I-imeyile yemihla ngemihla evela ku-Sunnah With Zohaib. Ungarhoxisa ubhaliso nangaliphi na ixesha.","Jazakumullah khairan! Ubhalisile. Ivesi ne-hadith yemihla ngemihla ziya kufika kwi-imeyile yakho, In shaa Allah.","Nceda bhala igama lakho.","Nceda bhala i-imeyile echanekileyo.","Ayikwazanga ukubhalisa ngoku. Nceda zama kwakhona kamva.","Jonga uqhagamshelo lwakho lwe-intanethi uze uzame kwakhona.","Iyabhalisa…"],"zu":["Joyina uhlu lwethu lwe-imeyili","Thola ivesi lansuku zonke, i-hadith nezindaba zamavidiyo amasha nge-imeyili. Igama lakho ne-imeyili ngeke kukhonjiswe kwabanye ababhalisile.","Igama lakho","Ikheli le-imeyili","Bhalisa","I-imeyili yansuku zonke evela ku-Sunnah With Zohaib. Ungayeka ukubhalisa nganoma yisiphi isikhathi.","Jazakumullah khairan! Ubhalisile. Ivesi ne-hadith yansuku zonke kuzofika ku-imeyili yakho, In shaa Allah.","Sicela ubhale igama lakho.","Sicela ubhale i-imeyili efanele.","Ayikwazanga ukubhalisa njengamanje. Sicela uzame futhi kamuva.","Hlola uxhumo lwakho lwe-inthanethi bese uzama futhi.","Iyabhalisa…"]});
const mailArr=()=>MAIL_T[selLang]||MAIL_T.en;
function applyMailingLang(){
  const a=mailArr(),sec=document.getElementById('mailingSection');if(!sec)return;
  sec.setAttribute('dir',langInfo()[3]);sec.setAttribute('lang',selLang);
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
  set('mailingTitle',a[0]);set('mailingDesc',a[1]);set('mailNameLabel',a[2]);set('mailEmailLabel',a[3]);
  set('mailSubmit',a[4]);set('mailNote',a[5]);
  const n=document.getElementById('mailName');if(n)n.placeholder=a[2];
  const m=document.getElementById('mailMsg');if(m){m.textContent='';m.className='mail-msg';}
}
function fTitle(k){const u=uiPack();if(!isBaseLang()&&u['f_'+k])return u['f_'+k];if(!DATA[k])return k;return lang==='ur'||!F[k]?DATA[k].title:(F[k][lang]||F[k].en)[0]}
function fDesc(k){if(!DATA[k])return '';return lang==='ur'||!F[k]?DATA[k].desc:(F[k][lang]||F[k].en)[1]}
function applyLang(){
  document.documentElement.lang=selLang;
  document.documentElement.dir=langInfo()[3];
  document.body.classList.toggle('ltr',langInfo()[3]!=='rtl');
  document.querySelectorAll('.lang-select-label').forEach(el=>el.textContent=(uiPack().selectLanguage||'Select Language')+': '+langInfo()[1]);
  document.querySelectorAll('.lang-btn').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
  const tag=document.getElementById('tagu');if(tag)tag.textContent=t().tag;
  const by=document.getElementById('byline');if(by)by.innerHTML=esc(t().by)+' <b>'+esc(ownerName())+'</b>';
  const db=document.getElementById('drawerBy');if(db)db.textContent=esc(t().by)+' '+ownerName();
  applyMailingLang();
  const cp=document.getElementById('copyLine');
  /* Footer lines hamesha English, har language mein (Malik ka hukm, change na karo) */
  if(cp){cp.setAttribute('dir','ltr');cp.innerHTML='© '+new Date().getFullYear()+' Sunnah With Zohaib. All rights reserved.<br>Made with ❤️ by <b>Malik Zada</b>';}
}
document.querySelectorAll('.lang-btn').forEach(b=>b.onclick=()=>setLanguage(b.dataset.lang));
const AYAT=[[2,255],[13,28],[94,6],[65,3],[40,60],[14,7],[2,152]];
const QKEY={ur:['urdu_junagarhi','Muhammad Junagarhi, v1.1.3'],en:['english_rwwad','Rowwad Translation Center, v1.0.22'],ko:['korean_rwwad','Rowwad Translation Center v1.0.11; Surah 14–35: Hamed Choi (korean_hamid)']};
const qkey=()=>{const q=langInfo()[4];return q?[q[0],q[2]+', v'+q[1]]:QKEY[lang];};
const QPACK={};
async function loadQuranSura(s){
  const q=langInfo()[4];if(!q||isBaseLang())return null;
  if(QPACK[selLang+':'+s])return QPACK[selLang+':'+s];
  const url=`https://quranenc.com/api/v1/translation/sura/${q[0]}/${s+1}`;
  try{
    let res=null;
    if(window.caches){const c=await caches.open('swz-langpack-'+selLang);res=await c.match(url);
      if(!res){const r=await fetch(url);if(r.ok){await c.put(url,r.clone());res=r;}}}
    else res=await fetch(url);
    if(!res||!res.ok)return null;
    const j=await res.json();const arr=(j.result||[]).map(x=>x.translation+(x.footnotes?'\n'+x.footnotes:''));
    QPACK[selLang+':'+s]=arr;return arr;
  }catch(e){return null;}
}
async function downloadQuranPack(){
  const q=langInfo()[4];if(!q||isBaseLang()||!window.caches)return;
  if(localStorage.getItem('swz-pack-'+selLang)==='1')return;
  showLangToast((uiPack().packDownloading||'Downloading language pack for offline use')+'…');
  let ok=0;
  for(let s=0;s<114;s+=6){
    await Promise.all([0,1,2,3,4,5].map(async o=>{const n=s+o;if(n<114&&await loadQuranSura(n))ok++;}));
  }
  if(ok>=100){localStorage.setItem('swz-pack-'+selLang,'1');showLangToast('✓ '+(uiPack().packReady||'Language pack ready offline'));}
}
function showLangToast(msg){let el=document.getElementById('langToast');if(!el){el=document.createElement('div');el.id='langToast';el.className='lang-toast';document.body.appendChild(el);}el.textContent=msg;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,5000);}
function setLanguage(code){
  selLang=code;lang=['ur','en','ko'].includes(code)?code:'en';_tCache=null;_lCache=null;_l2Cache=null;
  localStorage.setItem('swz-sel-lang',code);localStorage.setItem('swz-lang',lang);
  closeLangSheet();applyLang();buildDrawer();buildBottomNav();refreshView();
  const u=uiPack();if(!isBaseLang()&&u.packNote)showLangToast(u.packNote);
  downloadQuranPack();
}
function openLangSheet(){
  let sh=document.getElementById('langSheet');if(!sh)return;if(sh.parentNode!==document.body)document.body.appendChild(sh);sh.hidden=false;
  const list=document.getElementById('langList'),inp=document.getElementById('langSearch');
  const render=q=>{
    const items=(window.SWZ_LANGS||[]).filter(x=>!q||x[1].toLowerCase().includes(q)||x[2].toLowerCase().includes(q)||x[0].includes(q));
    list.innerHTML=items.map(x=>`<button class="lang-item ${x[0]===selLang?'active':''}" data-code="${x[0]}"><b>${esc(x[1])}</b><small>${esc(x[2])}${x[4]?' · 📖 Quran':''}</small></button>`).join('');
    list.querySelectorAll('.lang-item').forEach(b=>b.onclick=()=>setLanguage(b.dataset.code));
  };
  inp.value='';inp.placeholder=(uiPack().searchLanguage||'Search language')+'…';render('');inp.oninput=()=>render(inp.value.trim().toLowerCase());
  list.scrollTop=0;requestAnimationFrame(()=>{list.scrollTop=0;});setTimeout(()=>{list.scrollTop=0;},60); /* pehli Urdu/English hamesha saaf dikhein, keyboard khud na khule */
}
function closeLangSheet(){const sh=document.getElementById('langSheet');if(sh)sh.hidden=true;}
document.addEventListener('click',e=>{
  if(e.target.closest('.lang-select-btn')){openLangSheet();}
  if(e.target.id==='langSheet'||e.target.closest('#langClose'))closeLangSheet();
});
async function daily(){
  const box=document.getElementById('daily');if(!box)return;
  const day=islamicDayIndex(),[s,a]=AYAT[day%AYAT.length];
  box.innerHTML=`<div class="daily-card"></div><div class="daily-card"></div>`;
  const showAyah=res=>{box.children[0].innerHTML=`<h3>${t().dailyAyah} <small>(${s}:${a})</small></h3><p class="arabic">${collapsible(res.arabic_text,260)}</p><p class="daily-tr">${collapsible(res.translation,340)}</p><p class="src">Source: QuranEnc.com — ${qkey()[1]}</p>`;};
  /* Offline pehle: pura Quran app mein hai, internet message kabhi nahi */
  let localShown=false;
  try{
    if(typeof QURAN_FULL!=='undefined'&&QURAN_FULL[s-1]&&QURAN_FULL[s-1][a-1]){
      const it=QURAN_FULL[s-1][a-1],pack=QPACK[selLang+':'+(s-1)],tr=pack&&pack[a-1]?pack[a-1]:(lang==='ur'?it[1]:lang==='en'?it[2]:it[3]);
      showAyah({arabic_text:it[0],translation:tr});localShown=true;
    }
  }catch(e){}
  if(!localShown){
    try{const saved=JSON.parse(localStorage.getItem('swz-ayah-'+lang)||'null');if(saved&&saved.res){showAyah(saved.res);localShown=true;}}catch(e){}
  }
  if(!localShown)box.children[0].innerHTML=`<h3>${t().dailyAyah}</h3><p class="daily-load">${t().loading}</p>`;
  try{
    const r=await fetch(`https://quranenc.com/api/v1/translation/aya/${qkey()[0]}/${s}/${a}`);
    const j=await r.json(),res=j.result;if(!res||!res.translation||!res.translation.trim())throw new Error('empty translation');
    try{localStorage.setItem('swz-ayah-'+lang,JSON.stringify({s,a,res}));}catch(e){}
    showAyah(res);
  }catch(e){/* offline cached/local ayat pehle se dikh rahi hai */}
  const showHadith=j=>{box.children[1].innerHTML=`<h3>${t().dailyHadith}</h3><p class="arabic">${collapsible(j.hadeeth_ar,260)}</p><p class="daily-tr">${collapsible(j.hadeeth,340)}</p><p class="src">${esc(j.attribution)} · ${esc(j.grade)}<br>Source: HadeethEnc.com</p>`;};
  let hadithShown=false;
  try{const saved=JSON.parse(localStorage.getItem('swz-hadith-'+(lang==='ur'?'ur':'en'))||'null');if(saved){showHadith(saved);hadithShown=true;}}catch(e){}
  if(!hadithShown){
    try{
      const items=(DATA.bukhari&&DATA.bukhari.items)||[];
      if(items.length){
        const idx=day%items.length,it=items[idx],tr=(typeof TR!=='undefined'&&TR['bukhari:'+idx])||null;
        const txt=lang==='ur'?it.u:(tr?(lang==='en'?tr.ue:tr.uk):it.u);
        showHadith({hadeeth_ar:it.a,hadeeth:txt,attribution:it.i||'Sahih al-Bukhari',grade:''});hadithShown=true;
      }
    }catch(e){}
  }
  if(!hadithShown)box.children[1].innerHTML=`<h3>${t().dailyHadith}</h3><p class="daily-load">${t().loading}</p>`;
  /* Hadees rozana Islami tareekh ke saath local data se change hoti hai, offline */
}
/* ---- Folder se wapis: usi folder ke samne rukna (2026-12-25 fix) ----
   Purana fix sirf ek dafa scrollIntoView karta tha. Roz ki ayat/hadees
   aur fonts baad mein load ho kar oopar ki jagah barha dete thay, folder
   neeche chala jata tha aur screen top par reh jati thi. Ab folder ko
   baar baar center karte hain jab tak layout set na ho jaye; user khud
   scroll kare to foran ruk jate hain. Mobile back button ke liye
   history bhi hai: folder khulne par pushState, back par popstate. */
let restoreTimers=[],restoreKey=null;
function cancelRestore(){
  restoreTimers.forEach(clearTimeout);restoreTimers=[];restoreKey=null;
  window.removeEventListener('touchmove',cancelRestore);
  window.removeEventListener('wheel',cancelRestore);
}
function centerFolder(k){
  const el=main.querySelector(`.folder[data-k="${k}"]`);
  if(!el)return false;
  const r=el.getBoundingClientRect();
  const top=Math.max(0,r.top+window.scrollY-(window.innerHeight-r.height)/2);
  try{window.scrollTo({top,behavior:'instant'});}catch(e){window.scrollTo(0,top);}
  return true;
}
function scheduleRestore(k,savedY){
  cancelRestore();restoreKey=k;
  const el=main.querySelector(`.folder[data-k="${k}"]`);
  if(el){el.classList.add('folder-return');setTimeout(()=>el.classList.remove('folder-return'),2600);}
  const again=()=>{if(restoreKey===k&&!current)centerFolder(k);};
  if(savedY!=null){try{window.scrollTo({top:savedY,behavior:'instant'});}catch(e){window.scrollTo(0,savedY);}}
  again();
  requestAnimationFrame(()=>requestAnimationFrame(again));
  [120,350,700,1200,2000,3200].forEach(ms=>restoreTimers.push(setTimeout(again,ms)));
  restoreTimers.push(setTimeout(cancelRestore,3600));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again).catch(()=>{});
  window.addEventListener('touchmove',cancelRestore,{passive:true});
  window.addEventListener('wheel',cancelRestore,{passive:true});
}
function home(restoreFolder){
  current=null;
  if(!restoreFolder)cancelRestore();
  /* Folder se wapis aane par usi folder ke samne aao, top par nahi.
     Agar folder maujooda category filter mein nazar na aaye to 'all' kar do. */
  if(restoreFolder && cat!=='all' && !GROUPS.some(g=>g.id===cat && g.folders.includes(restoreFolder))) cat='all';
  const groups = cat==='all' ? GROUPS : GROUPS.filter(g=>g.id===cat);
  main.innerHTML = aajKaDinHTML() + `
  <section id="daily" class="daily"></section>
  <section id="reminder"></section>
  <div class="searchbar"><span>🔎</span><input id="searchInput" type="search" placeholder="${L().search}" aria-label="${L().search}"></div>
  <div id="searchResults"></div>
  <div class="sec-head"><h2>${t().folders}</h2><p>${t().hint}</p></div>
  <div class="cats"><button class="cat ${cat==='all'?'active':''}" data-c="all">${t().cats.all}</button>${GROUPS.map(g=>`<button class="cat ${g.id===cat?'active':''}" data-c="${g.id}">${g.icon} ${groupLabel(g)[0]}</button>`).join('')}</div>
  ` + groups.map(g=>`
  <section class="group-sec">
    <div class="group-head"><h3>${g.icon} ${groupLabel(g)[0]}</h3><p>${g[lang][1]}</p></div>
    <div class="folders">${g.folders.filter(k=>DATA[k]).map((k,i)=>{const s=DATA[k];return `
      <button class="folder" data-k="${k}" style="animation-delay:${i*50}ms">
        <span class="ficon">${s.icon}</span>
        <b>${esc(fTitle(k))}</b>
        <small>${s.items.length} ${t().duas}</small>
        <span class="fdesc">${esc(fDesc(k))}</span>
      </button>`}).join('')}</div>
  </section>`).join('');
  main.querySelectorAll('.folder').forEach(f=>f.onclick=()=>{returnFolder=f.dataset.k;returnScrollY=window.scrollY;render(f.dataset.k);});
  main.querySelectorAll('.cat').forEach(b=>b.onclick=()=>{cat=b.dataset.c;home();});
  bindGoButtons(main);
  bindSearch();
  dailyReminder();
  const dailyDone=daily();
  if(restoreFolder){
    const savedY=returnScrollY;
    returnFolder=null;returnScrollY=null;
    scheduleRestore(restoreFolder,savedY);
    /* Ayat/hadees load hone ke baad layout badalta hai, phir center karo */
    if(dailyDone&&dailyDone.then)dailyDone.then(()=>{if(restoreKey===restoreFolder)centerFolder(restoreFolder);}).catch(()=>{});
  }else{
    window.scrollTo({top:0,behavior:'smooth'});
  }
}
function render(k,opts){
  cancelRestore();
  view='home';
  current=k;
  if(returnFolder!==k){returnFolder=k;returnScrollY=null;}
  localStorage.setItem('swz-last-folder',k);
  /* Mobile/browser back button: folder history mein rakho taake back
     dabane se app band/top par na jaye, usi folder ke samne wapis aaye */
  if(!(opts&&opts.fromHistory)){
    try{
      if(!history.state||history.state.folder!==k)
        history.pushState({swz:'folder',folder:k},'','#'+k);
    }catch(e){}
  }
  if(k==='quranfull'){quranListView();return;}
  const s=DATA[k];
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${s.icon} ${esc(fTitle(k))}</h2><p>${esc(fDesc(k))}</p></div>`+`<div class="${['seerat','anbiya','ghazwaat','islamic-history'].includes(k)?'timeline':''}">`+s.items.map((it,i)=>cardHTML(k,it,i)).join('')+`</div>`;
  document.getElementById('back').onclick=()=>{
    if(history.state&&history.state.folder===k)history.back();
    else home(k);
  };
  bindCards(main);
  try{window.scrollTo({top:0,behavior:'instant'});}catch(e){window.scrollTo(0,0);}
}
window.addEventListener('popstate',e=>{
  const st=e.state;
  if(st&&st.folder&&DATA[st.folder]){render(st.folder,{fromHistory:true});}
  else if(current){const k=current;view='home';home(k);}
  else{view='home';home();}
});
/* ================= Features (2026-12-24): menu, search, favorites,
   tasbeeh, prayer times, qibla, dark mode, font size, share, audio.
   All work offline after install; settings in localStorage. ============ */
const LX={
ur:{menuHome:'🏠 ہوم',menuQuran:'📖 قرآن',menuHadith:'📜 کتبِ حدیث',menuDuas:'🤲 اذکار و دعائیں',menuHistory:'🕌 تاریخ و سیرت',menuFav:'❤️ پسندیدہ',menuTasbeeh:'📿 تسبیح',menuPrayer:'🕋 نماز کے اوقات',menuQibla:'🧭 قبلہ کی سمت',menuSettings:'⚙️ ترتیبات',search:'دعا یا حدیث تلاش کریں…',noResults:'کوئی نتیجہ نہیں ملا',results:'نتائج',favEmpty:'ابھی کوئی پسندیدہ نہیں۔ کسی دعا پر ❤️ دبائیں، وہ یہاں آ جائے گی۔',share:'شیئر',stop:'روکیں',fav:'پسندیدہ',tasbeehTitle:'📿 تسبیح کاؤنٹر',target:'ہدف',free:'آزاد',total:'کل',prayerTitle:'🕋 نماز کے اوقات',qiblaTitle:'🧭 قبلہ کی سمت',settingsTitle:'⚙️ ترتیبات',detect:'📍 میری جگہ معلوم کریں',chooseCity:'یا شہر چنیں',locating:'جگہ معلوم ہو رہی ہے…',locDenied:'جگہ کی اجازت نہیں ملی — نیچے سے شہر چن لیں۔',yourPlace:'آپ کی جگہ',nextPrayer:'اگلی نماز',inTime:'میں',qiblaFrom:'قبلہ اس سمت میں ہے',degrees:'درجے',fromNorth:'شمال سے',distance:'مکہ مکرمہ سے فاصلہ',km:'کلومیٹر',compassHint:'موبائل گھمائیں، تیر قبلے کی طرف رہے گا۔ اگر کمپاس نہ چلے تو درجے دیکھ کر سمت معلوم کریں۔',enableCompass:'کمپاس چلائیں',darkMode:'🌙 ڈارک موڈ',fontSize:'🔠 حرف کا سائز',language:'🌐 زبان',method:'حساب کا طریقہ',asrMethod:'عصر کا وقت',hanafi:'حنفی',shafi:'شافعی / مالکی / حنبلی',offlineNote:'یہ سب انسٹال کے بعد انٹرنیٹ کے بغیر بھی چلتا ہے۔',prayers:{fajr:'فجر',sunrise:'طلوعِ آفتاب',dhuhr:'ظہر',asr:'عصر',maghrib:'مغرب',isha:'عشاء'},dirs:['شمال','شمال مشرق','مشرق','جنوب مشرق','جنوب','جنوب مغرب','مغرب','شمال مغرب'],copied:'کاپی ہو گیا ✓'},
en:{menuHome:'🏠 Home',menuQuran:'📖 Quran',menuHadith:'📜 Hadith Books',menuDuas:'🤲 Azkaar & Duas',menuHistory:'🕌 History & Seerah',menuFav:'❤️ Favorites',menuTasbeeh:'📿 Tasbeeh',menuPrayer:'🕋 Prayer Times',menuQibla:'🧭 Qibla Direction',menuSettings:'⚙️ Settings',search:'Search a dua or hadith…',noResults:'No results found',results:'results',favEmpty:'No favorites yet. Tap ❤️ on any dua and it will appear here.',share:'Share',stop:'Stop',fav:'Favorite',tasbeehTitle:'📿 Tasbeeh Counter',target:'Target',free:'Free',total:'Total',prayerTitle:'🕋 Prayer Times',qiblaTitle:'🧭 Qibla Direction',settingsTitle:'⚙️ Settings',detect:'📍 Detect my location',chooseCity:'or choose a city',locating:'Finding your location…',locDenied:'Location permission denied — choose a city below.',yourPlace:'Your place',nextPrayer:'Next prayer',inTime:'in',qiblaFrom:'The Qibla is in this direction',degrees:'degrees',fromNorth:'from North',distance:'Distance to Makkah',km:'km',compassHint:'Turn your phone; the arrow keeps pointing to the Qibla. If the compass does not move, use the degrees.',enableCompass:'Enable compass',darkMode:'🌙 Dark mode',fontSize:'🔠 Font size',language:'🌐 Language',method:'Calculation method',asrMethod:'Asr time',hanafi:'Hanafi',shafi:'Shafi / Maliki / Hanbali',offlineNote:'All of this works offline after install, without internet.',prayers:{fajr:'Fajr',sunrise:'Sunrise',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'},dirs:['North','North-East','East','South-East','South','South-West','West','North-West'],copied:'Copied ✓'},
ko:{menuHome:'🏠 홈',menuQuran:'📖 꾸란',menuHadith:'📜 하디스 책',menuDuas:'🤲 아즈카르와 두아',menuHistory:'🕌 역사와 시라',menuFav:'❤️ 즐겨찾기',menuTasbeeh:'📿 타스비',menuPrayer:'🕋 예배 시간',menuQibla:'🧭 키블라 방향',menuSettings:'⚙️ 설정',search:'두아나 하디스 검색…',noResults:'결과가 없습니다',results:'개 결과',favEmpty:'즐겨찾기가 없습니다. 두아의 ❤️를 누르면 여기에 나타납니다.',share:'공유',stop:'중지',fav:'즐겨찾기',tasbeehTitle:'📿 타스비 카운터',target:'목표',free:'자유',total:'합계',prayerTitle:'🕋 예배 시간',qiblaTitle:'🧭 키블라 방향',settingsTitle:'⚙️ 설정',detect:'📍 내 위치 찾기',chooseCity:'또는 도시 선택',locating:'위치를 찾는 중…',locDenied:'위치 권한이 없습니다 — 아래에서 도시를 선택하세요.',yourPlace:'내 위치',nextPrayer:'다음 예배',inTime:'후',qiblaFrom:'키블라는 이 방향입니다',degrees:'도',fromNorth:'북쪽 기준',distance:'메카까지 거리',km:'km',compassHint:'휴대폰을 돌리면 화살표가 키블라를 가리킵니다. 나침반이 움직이지 않으면 도수를 보세요.',enableCompass:'나침반 켜기',darkMode:'🌙 다크 모드',fontSize:'🔠 글자 크기',language:'🌐 언어',method:'계산 방법',asrMethod:'아스르 시간',hanafi:'하나피',shafi:'샤피 / 말리키 / 한발리',offlineNote:'설치 후 인터넷 없이도 모두 작동합니다.',prayers:{fajr:'파즈르',sunrise:'일출',dhuhr:'주흐르',asr:'아스르',maghrib:'마그립',isha:'이샤'},dirs:['북','북동','동','남동','남','남서','서','북서'],copied:'복사됨 ✓'}
};
let _lCache=null;
const L=()=>{if(isBaseLang())return LX[lang];if(_lCache)return _lCache;const u=uiPack();_lCache=Object.assign({},LX.en,{menuHome:'🏠 '+(u.home||'Home'),menuQuran:'📖 '+(u.quran||'Quran'),menuHadith:'📜 '+(u.hadithBooks||'Hadith Books'),menuDuas:'🤲 '+(u.azkaarDuas||'Azkaar & Duas'),menuHistory:'🕌 '+(u.historySeerah||'History & Seerah'),menuFav:'❤️ '+(u.favorites||'Favorites'),menuTasbeeh:'📿 '+(u.tasbeeh||'Tasbeeh'),menuPrayer:'🕋 '+(u.prayerTimes||'Prayer Times'),menuQibla:'🧭 '+(u.qibla||'Qibla'),menuSettings:'⚙️ '+(u.settings||'Settings'),search:(u.search||'Search')+'…',noResults:u.noResults||LX.en.noResults,share:u.share||'Share',fav:u.favorites||'Favorite',tasbeehTitle:'📿 '+(u.tasbeeh||'Tasbeeh'),prayerTitle:'🕋 '+(u.prayerTimes||'Prayer Times'),qiblaTitle:'🧭 '+(u.qibla||'Qibla'),settingsTitle:'⚙️ '+(u.settings||'Settings'),nextPrayer:u.nextPrayer||'Next prayer',darkMode:'🌙 '+(u.darkMode||'Dark mode'),fontSize:'🔠 '+(u.fontSize||'Font size'),language:'🌐 '+(u.language||'Language'),offlineNote:u.offlineNote||LX.en.offlineNote});return _lCache;};
let view='home';
function refreshView(){
  if(view==='home'){current?render(current):home();}
  else if(view==='fav')favView();
  else if(view==='tasbeeh')tasbeehView();
  else if(view==='prayer')prayerView();
  else if(view==='qibla')qiblaView();
  else if(view==='settings')settingsView();
  else if(view==='calendar')calendarView();
}
/* ---- settings: dark mode + font size ---- */
function applyPrefs(){
  document.body.classList.toggle('dark',localStorage.getItem('swz-dark')==='1');
  const fs=parseFloat(localStorage.getItem('swz-font')||'1');
  document.documentElement.style.setProperty('--fs',fs);
}
/* ---- favorites ---- */
const favSet=()=>new Set(JSON.parse(localStorage.getItem('swz-fav')||'[]'));
function toggleFav(id){const s=favSet();s.has(id)?s.delete(id):s.add(id);localStorage.setItem('swz-fav',JSON.stringify([...s]));return s.has(id);}
/* ---- card with actions ---- */
function cardHTML(k,it,i){
  const id=k+':'+i,on=favSet().has(id);
  return `<article class="card" data-id="${id}" style="animation-delay:${Math.min(i,12)*50}ms">
    <h3><span>${i+1}. ${esc(locTitle(id,it))}</span><span class="badge">${it.c} ${t().times}</span></h3>
    <p class="arabic">${it.full?collapsible(it.full,260,true):collapsible(it.a,260)}</p>
    <p class="urdu" ${lang!=='ur'?'dir="ltr" style="text-align:left"':''}><b>${t().tarjuma}</b> ${collapsible(locText(id,it),340)}</p>
    <div class="imp" ${lang!=='ur'?'dir="ltr" style="text-align:left"':''}><b>${t().fazeelat}</b> ${collapsible(locImp(id,it),240)}</div>
    ${GRADE[k]?`<p class="grade-line">✔ <b>${L2().grade}</b> ${(GRADE[k][lang]||GRADE[k].en)}</p>`:''}
    ${GRADE[k]?`<div class="sharah" ${lang!=='ur'?'dir="ltr" style="text-align:left"':''}>${collapsible((SHARAH[lang]||SHARAH.en),200)}<br><b>${L2().amal}</b> ${(AMAL[i%AMAL.length][lang]||AMAL[i%AMAL.length].en)}</div>`:''}
    ${k==='quran'&&typeof SURAH_INTRO!=='undefined'&&SURAH_INTRO[i]?`<div class="sharah" ${lang!=='ur'?'dir="ltr" style="text-align:left"':''}><b>${L2().surahIntro}</b> ${collapsible((SURAH_INTRO[i][lang]||SURAH_INTRO[i].en),260)}</div>`:''}
    <div class="actions">
      <button class="act fav-btn ${on?'on':''}" aria-label="${L().fav}">${on?'❤️':'🤍'}</button>
      <button class="act saveimg-btn">${L2().saveImg}</button>
      <button class="act shareimg-btn">${L2().shareImg}</button>
    </div>
    <div class="counter">
      <button class="count-btn" data-c="${it.c}">0</button>
      <div class="bar"><i></i></div>
      <button class="reset">${t().reset}</button>
    </div>
  </article>`;
}
function itemOf(id){const [k,i]=id.split(':');return DATA[k]&&DATA[k].items[+i];}
function trOf(id){return (typeof TR!=='undefined'&&TR[id])||{};}
function locTitle(id,it){const tr=trOf(id);return lang==='en'?(tr.ne||it.n):lang==='ko'?(tr.nk||it.n):it.n;}
function locText(id,it){const tr=trOf(id);return lang==='en'?(tr.ue||it.u):lang==='ko'?(tr.uk||it.u):it.u;}
function locImp(id,it){const tr=trOf(id);return lang==='en'?(tr.ie||it.i):lang==='ko'?(tr.ik||it.i):it.i;}
function bindCards(root){
  root.querySelectorAll('.card').forEach(card=>{
    const btn=card.querySelector('.count-btn'),bar=card.querySelector('.bar i'),target=+btn.dataset.c;let n=0;
    btn.onclick=()=>{if(n<target){n++;btn.textContent=n;bar.style.width=(n/target*100)+'%';if(navigator.vibrate)navigator.vibrate(15);if(n===target){btn.classList.add('done');btn.textContent='✓';if(navigator.vibrate)navigator.vibrate([60,40,60]);try{const d=new Set(JSON.parse(localStorage.getItem('swz-done')||'[]'));d.add(card.dataset.id);localStorage.setItem('swz-done',JSON.stringify([...d]));}catch(e){}const nx=card.nextElementSibling;if(nx&&nx.classList.contains('card'))setTimeout(()=>nx.scrollIntoView({behavior:'smooth',block:'start'}),600);}}};
    card.querySelector('.reset').onclick=()=>{n=0;btn.textContent=0;btn.classList.remove('done');bar.style.width=0};
    const fav=card.querySelector('.fav-btn');
    fav.onclick=()=>{const on=toggleFav(card.dataset.id);fav.textContent=on?'❤️':'🤍';fav.classList.toggle('on',on);if(view==='fav'&&!on)favView();};
    const svb=card.querySelector('.saveimg-btn');if(svb)svb.onclick=()=>saveImage(card.dataset.id,svb);
    const sib=card.querySelector('.shareimg-btn');if(sib)sib.onclick=()=>shareImage(card.dataset.id);
  });
}
const APP_URL='https://zaibimalik01.github.io/Sunnah-With-Zohaib/';
function shareTextOf(id,it){return locTitle(id,it)+'\n\n'+(it.a||'')+'\n\n'+(locText(id,it)||'')+'\n\n— Sunnah With Zohaib\n'+APP_URL;}
/* Share sheet: native share (all installed apps incl. Instagram/TikTok) + platform buttons */
function openShareSheet(title,text,file,imgUrl){
  closeShareSheet();
  const note=lang==='ur'?'Instagram اور TikTok کے لیے پہلا بڑا بٹن دبائیں، موبائل کی شیئر لسٹ میں تمام ایپس آئیں گی۔ تصویر وہاں سے بھیجیں۔':lang==='ko'?'Instagram과 TikTok은 첫 번째 큰 버튼을 누르세요. 휴대폰 공유 목록에 모든 앱이 나타납니다.':'For Instagram & TikTok tap the first big button — your phone share list shows all installed apps. Send the picture there.';
  const head=lang==='ur'?'کہاں شیئر کریں؟':lang==='ko'?'어디에 공유할까요?':'Share to';
  const allApps=lang==='ur'?'📲 تمام ایپس (Instagram, TikTok سمیت)':lang==='ko'?'📲 모든 앱 (Instagram, TikTok 포함)':'📲 All Apps (incl. Instagram & TikTok)';
  const cp=lang==='ur'?'🔗 لنک کاپی کریں':lang==='ko'?'🔗 링크 복사':'🔗 Copy Link';
  const close=lang==='ur'?'بند کریں':lang==='ko'?'닫기':'Close';
  const enc=encodeURIComponent(text),encUrl=encodeURIComponent(APP_URL),encTitle=encodeURIComponent(title);
  document.getElementById('shareOverlay')?.remove();const ov=document.createElement('div');ov.className='share-overlay';ov.id='shareOverlay';
  ov.innerHTML=`<div class="share-sheet" role="dialog" aria-label="${head}">
    <h3>↗ ${head}</h3>
    ${imgUrl?`<img class="share-preview" src="${imgUrl}" alt="Sunnah With Zohaib">`:''}
    <p class="share-note">${note}</p>
    <div class="share-grid">
      <button class="native" id="shNative">${allApps}</button>
      <a target="_blank" rel="noopener" href="https://wa.me/?text=${enc}">🟢 WhatsApp</a>
      <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encUrl}&quote=${enc}">🔵 Facebook</a>
      <a href="fb-messenger://share/?link=${encUrl}">💬 Messenger</a>
      <button id="shInsta">📸 Instagram</button>
      <button id="shTiktok">🎵 TikTok</button>
      <a target="_blank" rel="noopener" href="https://t.me/share/url?url=${encUrl}&text=${enc}">✈️ Telegram</a>
      <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc}">𝕏 X (Twitter)</a>
      <a target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}">💼 LinkedIn</a>
      <a target="_blank" rel="noopener" href="mailto:?subject=${encTitle}&body=${enc}">✉️ Email</a>
      <button id="shCopy">${cp}</button>
    </div>
    <button class="share-close" id="shClose">${close} ✕</button>
  </div>`;
  document.body.appendChild(ov);
  ov.onclick=e=>{if(e.target===ov)closeShareSheet();};
  ov.querySelector('#shClose').onclick=closeShareSheet;
  const nativeShare=async()=>{
    try{
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title,text});return;}
      if(navigator.share){await navigator.share({title,text,url:APP_URL});return;}
    }catch(e){if(e.name==='AbortError')return;}
    window.open('https://wa.me/?text='+enc,'_blank');
  };
  ov.querySelector('#shNative').onclick=nativeShare;
  ov.querySelector('#shInsta').onclick=nativeShare;
  ov.querySelector('#shTiktok').onclick=nativeShare;
  ov.querySelector('#shCopy').onclick=async e=>{
    try{await navigator.clipboard.writeText(text);}catch(err){}
    e.target.textContent=L().copied;
  };
}
function closeShareSheet(){const o=document.getElementById('shareOverlay');if(o)o.remove();}
function downloadFile(file){
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
/* ---- search ---- */
function bindSearch(){
  const inp=document.getElementById('searchInput'),box=document.getElementById('searchResults');
  if(!inp)return;
  inp.oninput=()=>{
    const q=inp.value.trim().toLowerCase();
    if(q.length<2){box.innerHTML='';return;}
    const hits=[];
    for(const k of keys){
      DATA[k].items.forEach((it,i)=>{
        const tr=trOf(k+':'+i);const hay=(it.n+' '+(it.a||'')+' '+(it.u||'')+' '+(it.i||'')+' '+(tr.ne||'')+' '+(tr.ue||'')+' '+(tr.nk||'')+' '+(tr.uk||'')+' '+fTitle(k)).toLowerCase();
        if(hay.includes(q))hits.push([k,it,i]);
      });
      if(hits.length>=40)break;
    }
    box.innerHTML=`<div class="sec-head"><h2>🔎 ${hits.length} ${L().results}</h2></div>`+
      (hits.length?hits.slice(0,40).map(([k,it,i])=>`<p class="search-folder">${DATA[k].icon} ${esc(fTitle(k))}</p>`+cardHTML(k,it,i)).join('')
        :`<p class="empty-note">${L().noResults}</p>`);
    bindCards(box);
  };
}
/* ---- favorites view ---- */
function favView(){
  view='fav';current=null;
  const ids=[...favSet()].filter(id=>itemOf(id));
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L().menuFav}</h2><p>${ids.length} ${t().duas}</p></div>`+
  (ids.length?ids.map(id=>{const k=id.split(':')[0];return `<p class="search-folder">${DATA[k].icon} ${esc(fTitle(k))}</p>`+cardHTML(k,itemOf(id),+id.split(':')[1]);}).join('')
    :`<p class="empty-note">${L().favEmpty}</p>`);
  document.getElementById('back').onclick=()=>{view='home';home();};
  bindCards(main);window.scrollTo({top:0,behavior:'smooth'});
}
/* ---- tasbeeh ---- */
const DHIKR=[['سُبْحَانَ اللّٰه','SubhanAllah'],['اَلْحَمْدُ لِلّٰه','Alhamdulillah'],['اَللّٰهُ أَكْبَر','Allahu Akbar'],['لَا إِلٰهَ إِلَّا اللّٰه','La ilaha illallah'],['أَسْتَغْفِرُ اللّٰه','Astaghfirullah'],['اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ','Allahumma salli ala Muhammad']];
function tasbeehView(){
  view='tasbeeh';current=null;
  let idx=+localStorage.getItem('swz-tasbeeh-idx')||0;
  let target=+localStorage.getItem('swz-tasbeeh-target')||33;
  let count=+localStorage.getItem('swz-tasbeeh-count')||0;
  let total=+localStorage.getItem('swz-tasbeeh-total')||0;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L().tasbeehTitle}</h2><p>${L().offlineNote}</p></div>
  <div class="cats">${DHIKR.map((d,i)=>`<button class="cat ${i===idx?'active':''}" data-i="${i}">${d[1]}</button>`).join('')}</div>
  <div class="tasbeeh-box">
    <p class="arabic tasbeeh-word">${DHIKR[idx][0]}</p>
    <button id="tasbeehBtn" class="tasbeeh-btn">${count}</button>
    <div class="bar tasbeeh-bar"><i style="width:${target?Math.min(100,count/target*100):0}%"></i></div>
    <p class="tasbeeh-meta">${L().target}: <b>${target||L().free}</b> · ${L().total}: <b id="tasbeehTotal">${total}</b></p>
    <div class="cats">${[33,99,100,0].map(v=>`<button class="cat ${v===target?'active':''}" data-t="${v}">${v||L().free}</button>`).join('')}</div>
    <button class="reset" id="tasbeehReset">${t().reset}</button>
  </div>`;
  document.getElementById('back').onclick=()=>{view='home';home();};
  main.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{localStorage.setItem('swz-tasbeeh-idx',b.dataset.i);localStorage.setItem('swz-tasbeeh-count',0);tasbeehView();});
  main.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{localStorage.setItem('swz-tasbeeh-target',b.dataset.t);tasbeehView();});
  const btn=document.getElementById('tasbeehBtn'),bar=main.querySelector('.tasbeeh-bar i');
  btn.onclick=()=>{
    count++;total++;
    localStorage.setItem('swz-tasbeeh-count',count);localStorage.setItem('swz-tasbeeh-total',total);
    btn.textContent=count;document.getElementById('tasbeehTotal').textContent=total;
    if(target)bar.style.width=Math.min(100,count/target*100)+'%';
    if(navigator.vibrate)navigator.vibrate(15);
    if(target&&count===target){btn.classList.add('done');btn.textContent='✓ '+count;if(navigator.vibrate)navigator.vibrate([80,50,80,50,160]);}
  };
  document.getElementById('tasbeehReset').onclick=()=>{localStorage.setItem('swz-tasbeeh-count',0);tasbeehView();};
  window.scrollTo({top:0,behavior:'smooth'});
}
/* ---- location, prayer times, qibla ---- */
const CITIES=[
['Karachi, Pakistan',24.8608,67.0011,'Asia/Karachi'],['Lahore, Pakistan',31.5497,74.3436,'Asia/Karachi'],
['Islamabad, Pakistan',33.7294,73.0931,'Asia/Karachi'],['Makkah, Saudi Arabia',21.3891,39.8579,'Asia/Riyadh'],
['Madinah, Saudi Arabia',24.5247,39.5692,'Asia/Riyadh'],['Dubai, UAE',25.2048,55.2708,'Asia/Dubai'],
['Seoul, South Korea',37.5665,126.9780,'Asia/Seoul'],['Busan, South Korea',35.1796,129.0756,'Asia/Seoul'],
['Kuala Lumpur, Malaysia',3.1390,101.6869,'Asia/Kuala_Lumpur'],['Jakarta, Indonesia',-6.2088,106.8456,'Asia/Jakarta'],
['Dhaka, Bangladesh',23.8103,90.4125,'Asia/Dhaka'],['Delhi, India',28.6139,77.2090,'Asia/Kolkata'],
['Istanbul, Türkiye',41.0082,28.9784,'Europe/Istanbul'],['London, UK',51.5074,-0.1278,'Europe/London'],
['Berlin, Germany',52.5200,13.4050,'Europe/Berlin'],['Paris, France',48.8566,2.3522,'Europe/Paris'],
['Moscow, Russia',55.7558,37.6173,'Europe/Moscow'],['New York, USA',40.7128,-74.0060,'America/New_York'],
['Chicago, USA',41.8781,-87.6298,'America/Chicago'],['Los Angeles, USA',34.0522,-118.2437,'America/Los_Angeles'],
['Toronto, Canada',43.6532,-79.3832,'America/Toronto'],['Sydney, Australia',-33.8688,151.2093,'Australia/Sydney'],
['Rawalpindi, Pakistan',33.5651,73.0169,'Asia/Karachi'],['Faisalabad, Pakistan',31.4504,73.1350,'Asia/Karachi'],
['Multan, Pakistan',30.1575,71.5249,'Asia/Karachi'],['Peshawar, Pakistan',34.0151,71.5249,'Asia/Karachi'],
['Quetta, Pakistan',30.1798,66.9750,'Asia/Karachi'],['Hyderabad, Pakistan',25.3960,68.3578,'Asia/Karachi'],
['Incheon, South Korea',37.4563,126.7052,'Asia/Seoul'],['Daegu, South Korea',35.8714,128.6014,'Asia/Seoul'],
['Daejeon, South Korea',36.3504,127.3845,'Asia/Seoul'],['Gwangju, South Korea',35.1595,126.8526,'Asia/Seoul'],
['Houston, USA',29.7604,-95.3698,'America/Chicago'],['Dallas, USA',32.7767,-96.7970,'America/Chicago'],
['San Francisco, USA',37.7749,-122.4194,'America/Los_Angeles'],['Seattle, USA',47.6062,-122.3321,'America/Los_Angeles'],
['Washington DC, USA',38.9072,-77.0369,'America/New_York'],['Miami, USA',25.7617,-80.1918,'America/New_York']];
function tzOffset(tz,date){
  try{
    const s=new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'longOffset'}).format(date);
    const m=s.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
    if(m)return +m[1]+(m[2]?Math.sign(+m[1])*(+m[2]/60):0);
  }catch(e){}
  return -date.getTimezoneOffset()/60;
}
function getPlace(){
  try{const p=JSON.parse(localStorage.getItem('swz-place')||'null');if(p&&isFinite(p.lat))return p;}catch(e){}
  return {name:'Karachi, Pakistan',lat:24.8608,lng:67.0011,tz:'Asia/Karachi'};
}
function placeControlsHTML(){
  const p=getPlace();
  return `<div class="place-box">
    <p class="place-name">📍 ${L().yourPlace}: <b>${esc(p.name)}</b></p>
    <button class="cat" id="detectBtn">${L().detect}</button>
    <label class="place-label">${L().chooseCity}
      <select id="citySelect"><option value="">—</option>${CITIES.map((c,i)=>`<option value="${i}" ${c[0]===p.name?'selected':''}>${c[0]}</option>`).join('')}</select>
    </label>
    <p class="place-msg" id="placeMsg"></p>
    <p class="place-note">${L().offlineNote}</p>
  </div>`;
}
function bindPlaceControls(rerender){
  const sel=document.getElementById('citySelect'),msg=document.getElementById('placeMsg');
  if(sel)sel.onchange=()=>{
    if(sel.value==='')return;
    const c=CITIES[+sel.value];
    localStorage.setItem('swz-place',JSON.stringify({name:c[0],lat:c[1],lng:c[2],tz:c[3]}));
    rerender();
  };
  const btn=document.getElementById('detectBtn');
  if(btn)btn.onclick=()=>{
    if(!navigator.geolocation){msg.textContent=L().locDenied;return;}
    msg.textContent=L().locating;
    navigator.geolocation.getCurrentPosition(async pos=>{
      const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
      const lat=pos.coords.latitude,lng=pos.coords.longitude;
      let name=lat.toFixed(3)+', '+lng.toFixed(3);
      /* Location on karne par sheher/gaon ka naam: reverse geocode (internet ho to),
         warna coordinates se prayer/qibla phir bhi sahi chalega, offline bhi. */
      try{
        const loc=lang==='ko'?'ko':lang==='ur'?'ur':'en';
        const r=await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude='+lat+'&longitude='+lng+'&localityLanguage='+loc);
        const j=await r.json();
        const parts=[j.locality||j.city,j.city!==j.locality?j.city:'',j.principalSubdivision,j.countryName].filter(Boolean);
        if(parts.length)name=[...new Set(parts)].join(', ');
      }catch(e){}
      localStorage.setItem('swz-place',JSON.stringify({name,lat,lng,tz}));
      rerender();
    },()=>{msg.textContent=L().locDenied;},{timeout:12000,maximumAge:600000});
  };
}
function prayerView(){
  view='prayer';current=null;
  const p=getPlace(),now=new Date();
  const method=localStorage.getItem('swz-method')||'Karachi';
  const asr=+localStorage.getItem('swz-asr')||2;
  const times=SWZ.prayerTimes(now,p.lat,p.lng,tzOffset(p.tz,now),{method,asr});
  const order=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
  const nowH=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
  let next=order.find(k=>k!=='sunrise'&&times[k]>nowH);
  let nextDay=false;
  if(!next){next='fajr';nextDay=true;}
  const diffH=(nextDay?times[next]+24:times[next])-nowH;
  const dh=Math.floor(diffH),dm=Math.round((diffH-dh)*60);
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L().prayerTitle}</h2><p>${now.toLocaleDateString(lang==='ur'?'ur-PK':lang==='ko'?'ko-KR':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
  ${placeControlsHTML()}
  <p class="next-prayer">${L().nextPrayer}: <b>${L().prayers[next]}</b> ${SWZ.formatTime(times[next])} · ${L().inTime} ${dh}h ${dm}m</p>
  <div class="prayer-list">${order.map(k=>`
    <div class="prayer-row ${k===next?'next':''}"><span>${k==='sunrise'?'🌅':'🕌'} ${L().prayers[k]}</span><b>${SWZ.formatTime(times[k])}</b></div>`).join('')}
  </div>`;
  document.getElementById('back').onclick=()=>{view='home';home();};
  bindPlaceControls(prayerView);
  window.scrollTo({top:0,behavior:'smooth'});
}
let compassHandler=null;
function qiblaView(){
  view='qibla';current=null;
  const p=getPlace();
  const bearing=SWZ.qiblaBearing(p.lat,p.lng);
  const dist=Math.round(SWZ.distanceKm(p.lat,p.lng));
  const dir=L().dirs[Math.round(bearing/45)%8];
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L().qiblaTitle}</h2><p>${L().qiblaFrom}</p></div>
  ${placeControlsHTML()}
  <div class="qibla-box">
    <div class="compass"><div class="compass-n">N</div><div id="qiblaArrow" class="qibla-arrow" style="transform:rotate(${bearing}deg)">➤</div><div class="compass-kaaba">🕋</div></div>
    <p class="qibla-deg"><b>${bearing.toFixed(1)}°</b> ${L().fromNorth} · ${dir}</p>
    <p class="qibla-dist">${L().distance}: <b>${dist.toLocaleString()} ${L().km}</b></p>
    <button class="cat" id="compassBtn">${L().enableCompass}</button>
    <p class="place-note">${L().compassHint}</p>
  </div>`;
  document.getElementById('back').onclick=()=>{view='home';home();};
  bindPlaceControls(qiblaView);
  const arrow=document.getElementById('qiblaArrow');
  const startCompass=()=>{
    if(compassHandler)window.removeEventListener('deviceorientationabsolute',compassHandler);
    compassHandler=e=>{
      let heading=null;
      if(typeof e.webkitCompassHeading==='number')heading=e.webkitCompassHeading;
      else if(e.absolute&&typeof e.alpha==='number')heading=360-e.alpha;
      if(heading!==null&&arrow.isConnected)arrow.style.transform=`rotate(${bearing-heading}deg)`;
    };
    window.addEventListener('deviceorientationabsolute',compassHandler);
    window.addEventListener('deviceorientation',compassHandler);
  };
  document.getElementById('compassBtn').onclick=async()=>{
    try{
      if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)
        await DeviceOrientationEvent.requestPermission();
    }catch(e){}
    startCompass();
  };
  startCompass();
  window.scrollTo({top:0,behavior:'smooth'});
}
/* ---- settings ---- */
function settingsView(){
  view='settings';current=null;
  const dark=localStorage.getItem('swz-dark')==='1';
  const fs=parseFloat(localStorage.getItem('swz-font')||'1');
  const method=localStorage.getItem('swz-method')||'Karachi';
  const asr=+localStorage.getItem('swz-asr')||2;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L().settingsTitle}</h2><p>${L().offlineNote}</p></div>
  <div class="settings-box">
    <div class="set-row"><span>${L().language}</span>
      <button class="lang-select-btn">🌐 <span class="lang-select-label">Select Language</span> ▾</button></div>
    <div class="set-row"><span>${L().darkMode}</span>
      <button class="cat ${dark?'active':''}" id="darkToggle">${dark?'ON':'OFF'}</button></div>
    <div class="set-row"><span>${L().fontSize}</span>
      <span><button class="cat" id="fontMinus">A−</button> <b>${Math.round(fs*100)}%</b> <button class="cat" id="fontPlus">A+</button></span></div>
    <div class="set-row"><span>${L().method}</span>
      <select id="methodSelect">${Object.keys(SWZ.METHODS).map(m=>`<option ${m===method?'selected':''}>${m}</option>`).join('')}</select></div>
    <div class="set-row"><span>${L().asrMethod}</span>
      <span><button class="cat ${asr===2?'active':''}" data-asr="2">${L().hanafi}</button>
      <button class="cat ${asr===1?'active':''}" data-asr="1">${L().shafi}</button></span></div>
    <div class="set-row"><span>${L2().hijriOffset}</span>
      <span><button class="cat" id="hijriMinus">−</button> <b>${+localStorage.getItem('swz-hijri-offset')||0}</b> <button class="cat" id="hijriPlus">+</button></span></div>
    <div class="set-row"><span>${L2().ramadanMode}</span>
      <button class="cat ${localStorage.getItem('swz-ramadan')==='1'?'active':''}" id="ramadanToggle">${localStorage.getItem('swz-ramadan')==='1'?'ON':'OFF'}</button></div>
  </div>
  ${placeControlsHTML()}`;
  document.getElementById('back').onclick=()=>{view='home';home();};
  main.querySelectorAll('.lang-btn').forEach(b=>{
    b.classList.toggle('active',b.dataset.lang===lang);
    b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('swz-lang',lang);applyLang();buildDrawer();settingsView();};
  });
  document.getElementById('darkToggle').onclick=()=>{
    localStorage.setItem('swz-dark',dark?'0':'1');applyPrefs();settingsView();
  };
  const setFont=v=>{localStorage.setItem('swz-font',Math.min(1.6,Math.max(0.8,Math.round(v*10)/10)));applyPrefs();settingsView();};
  document.getElementById('fontMinus').onclick=()=>setFont(fs-0.1);
  document.getElementById('fontPlus').onclick=()=>setFont(fs+0.1);
  document.getElementById('methodSelect').onchange=e=>localStorage.setItem('swz-method',e.target.value);
  main.querySelectorAll('[data-asr]').forEach(b=>b.onclick=()=>{localStorage.setItem('swz-asr',b.dataset.asr);settingsView();});
  const setHijri=v=>{localStorage.setItem('swz-hijri-offset',Math.max(-2,Math.min(2,v)));settingsView();};
  const hm=document.getElementById('hijriMinus'),hp=document.getElementById('hijriPlus');
  if(hm)hm.onclick=()=>setHijri((+localStorage.getItem('swz-hijri-offset')||0)-1);
  if(hp)hp.onclick=()=>setHijri((+localStorage.getItem('swz-hijri-offset')||0)+1);
  const rt=document.getElementById('ramadanToggle');
  if(rt)rt.onclick=()=>{localStorage.setItem('swz-ramadan',localStorage.getItem('swz-ramadan')==='1'?'0':'1');settingsView();};
  bindPlaceControls(settingsView);
  window.scrollTo({top:0,behavior:'smooth'});
}
/* ---- daily reminder (rotates by day, fully offline, no push) ---- */
const REMINDERS=[
{ur:'آج 100 مرتبہ سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ پڑھیں، گناہ معاف ہوں گے چاہے سمندر کی جھاگ کے برابر ہوں۔',en:'Today recite SubhanAllahi wa bihamdihi 100 times — sins are forgiven even if like the foam of the sea.',ko:'오늘 수브한알라히 와 비함디히를 100번 읽으세요. 바다 거품만큼 많아도 죄가 용서됩니다.'},
{ur:'آج فجر کے بعد صبح کے اذکار ضرور پڑھیں، دن بھر حفاظت رہے گی۔',en:'Today read the Morning Azkaar after Fajr — protection all day.',ko:'오늘 파즈르 후 아침 아즈카르를 꼭 읽으세요. 하루 종일 보호받습니다.'},
{ur:'آج 33 مرتبہ سُبْحَانَ اللّٰه، 33 مرتبہ اَلْحَمْدُ لِلّٰه، 34 مرتبہ اَللّٰهُ أَكْبَر پڑھیں۔',en:'Today recite SubhanAllah 33, Alhamdulillah 33 and Allahu Akbar 34 times.',ko:'오늘 수브한알라 33번, 알함두릴라 33번, 알라후 아크바르 34번 읽으세요.'},
{ur:'آج سونے سے پہلے آیۃ الکرسی پڑھیں، رات بھر اللہ کی حفاظت میں رہیں گے۔',en:'Tonight read Ayat al-Kursi before sleeping — Allah will guard you all night.',ko:'오늘 밤 자기 전에 아야툴 쿠르시를 읽으세요. 밤새 알라께서 지켜 주십니다.'},
{ur:'آج نبی ﷺ پر 100 مرتبہ درود بھیجیں۔',en:'Today send blessings (Durood) upon the Prophet ﷺ 100 times.',ko:'오늘 예언자 ﷺ께 두루드를 100번 보내세요.'},
{ur:'آج سورۃ الملک پڑھیں، یہ قبر کے عذاب سے شفاعت کرتی ہے۔',en:'Today read Surah Al-Mulk — it intercedes against the punishment of the grave.',ko:'오늘 수라 알물크를 읽으세요. 무덤의 벌로부터 중재해 줍니다.'},
{ur:'آج 100 مرتبہ أَسْتَغْفِرُ اللّٰهَ پڑھ کر توبہ کریں۔',en:'Today seek forgiveness: recite Astaghfirullah 100 times.',ko:'오늘 아스타그피룰라를 100번 읽으며 용서를 구하세요.'},
{ur:'آج ہر نماز کے بعد تسبیحِ فاطمہ پڑھنے کی کوشش کریں۔',en:'Today try to read Tasbeeh-e-Fatima after every prayer.',ko:'오늘 매 예배 후 타스비 파티마를 읽어 보세요.'},
{ur:'آج سورۃ الکہف کی پہلی دس آیات پڑھیں، دجال کے فتنے سے حفاظت ہوگی۔',en:'Today read the first ten verses of Surah Al-Kahf — protection from the trial of Dajjal.',ko:'오늘 수라 알카흐프의 처음 열 구절을 읽으세요. 다잘의 시련으로부터 보호됩니다.'},
{ur:'آج شام کے اذکار مغرب سے پہلے پڑھ لیں۔',en:'Today read the Evening Azkaar before Maghrib.',ko:'오늘 마그립 전에 저녁 아즈카르를 읽으세요.'},
{ur:'آج 100 مرتبہ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ پڑھیں۔',en:'Today recite La ilaha illallahu wahdahu la sharika lah 100 times.',ko:'오늘 라 일라하 일랄라후 와흐다후 라 샤리카 라후를 100번 읽으세요.'},
{ur:'آج والدین کے لیے خاص دعا کریں: رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا۔',en:'Today make a special dua for your parents: Rabbi irhamhuma kama rabbayani sagheera.',ko:'오늘 부모님을 위해 특별히 기도하세요: 랍비 이르함후마 카마 랍바야니 사기라.'},
{ur:'آج سورۃ یٰسٓ پڑھیں، یہ قرآن کا دل ہے۔',en:'Today read Surah Ya-Sin — the heart of the Quran.',ko:'오늘 수라 야신을 읽으세요. 꾸란의 심장입니다.'},
{ur:'آج کسی ایک شخص کی مدد کریں یا صدقہ دیں، چاہے مسکراہٹ ہی کیوں نہ ہو۔',en:'Today help someone or give charity — even a smile counts.',ko:'오늘 누군가를 돕거나 자선을 베푸세요. 미소도 자선입니다.'}];
const REMINDER_TITLE={ur:'⏰ آج کی یاددہانی',en:'⏰ Daily Reminder',ko:'⏰ 오늘의 알림'};
function dailyReminder(){
  const box=document.getElementById('reminder');if(!box)return;
  const day=Math.floor(Date.now()/864e5);
  const r=REMINDERS[day%REMINDERS.length];
  box.innerHTML=`<div class="reminder-card"><h3>${REMINDER_TITLE[lang]||('⏰ '+(uiPack().dailyReminder||'Daily Reminder'))}</h3><p>${esc(r[lang]||r.en)}</p>
  <button class="act" id="reminderTasbeeh">📿 ${L().menuTasbeeh.replace(/^📿 /,'')}</button></div>`;
  document.getElementById('reminderTasbeeh').onclick=tasbeehView;
}
/* ---- side menu drawer ---- */

function buildDrawer(){
  const box=document.getElementById('drawerItems');if(!box)return;
  const sec=(title,items)=>`<p class="drawer-sec">${title}</p>`+items.map(([v,ic,label])=>
    `<button class="drawer-item" data-v="${v}"><span class="dicon">${ic}</span><span>${label}</span><span class="darrow">${lang==='ur'?'‹':'›'}</span></button>`).join('');
  const _u=uiPack();const T=isBaseLang()?{ur:['روز کا ساتھی','قرآن و حدیث','دعائیں اور سیکھنا','اوزار'],en:['Daily Companion','Quran & Hadith','Duas & Learning','Tools'],ko:['일상의 동반자','꾸란과 하디스','두아와 배움','도구']}[lang]:[_u.dailyCompanion||'Daily Companion',_u.quranHadith||'Quran & Hadith',_u.duasLearning||'Duas & Learning',_u.tools||'Tools'];
  box.innerHTML=
    sec(L2().islamkya.replace(/^☪️ /,''),[['islamkya','☪️',L2().islamkya.replace(/^☪️ /,'')]])+
    sec(T[0],[['home','🏠',L().menuHome.replace(/^🏠 /,'')],['prayer','🕌',L().menuPrayer.replace(/^🕋 /,'')],['qibla','🧭',L().menuQibla.replace(/^🧭 /,'')],['tasbeeh','📿',L().menuTasbeeh.replace(/^📿 /,'')],['calendar','📅',L2().calendar.replace(/^📅 /,'')],['fav','❤️',L().menuFav.replace(/^❤️ /,'')]])+
    sec(T[1],[['quran','📖',L().menuQuran.replace(/^📖 /,'')],['hadith','📜',L().menuHadith.replace(/^📜 /,'')],['names','🌟',L2().names.replace(/^🌟 /,'')]])+
    sec(T[2],[['duas','🤲',L().menuDuas.replace(/^🤲 /,'')],['history','🕌',L().menuHistory.replace(/^🕌 /,'')],['kids','🧒',L2().kids.replace(/^🧒 /,'')],['sawal','❓',L2().sawal.replace(/^❓ /,'')]])+
    sec(T[3],[['settings','⚙️',L().menuSettings.replace(/^⚙️ /,'')]])+
    `<p class="drawer-foot">Sunnah With Zohaib<br><b>${esc(ownerName())}</b> · ${hijriHTML(new Date())}</p>`;
  box.querySelectorAll('.drawer-item').forEach(b=>b.onclick=()=>{
    closeDrawer();
    const v=b.dataset.v;
    if(v==='home'){view='home';cat='all';home();}
    else if(v==='quran'){view='home';render('quran');}
    else if(v==='hadith'){view='home';cat='booksG';home();}
    else if(v==='duas'){view='home';cat='mauqa';home();}
    else if(v==='history'){view='home';cat='historyG';home();}
    else if(v==='fav')favView();
    else if(v==='tasbeeh')tasbeehView();
    else if(v==='prayer')prayerView();
    else if(v==='qibla')qiblaView();
    else if(v==='settings')settingsView();
    else if(v==='calendar')calendarView();
    else if(v==='names'){view='home';render('names99');}
    else if(v==='kids'){view='home';render('kids');}
    else if(v==='islamkya'){view='home';render('islamkya');}
    else if(v==='sawal'){view='home';render('sawal');}
  });
}
function openDrawer(){
  window.scrollTo(0,window.scrollY);
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').hidden=false;
  document.body.classList.add('drawer-open');
}
function closeDrawer(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawerOverlay').hidden=true;
  document.body.classList.remove('drawer-open');
  window.scrollTo(0,window.scrollY);
}
/* Duplicate footer/mailing kabhi na ho: sirf pehla rakho */
document.querySelectorAll('footer').forEach((f,i)=>{if(i>0)f.remove();});
document.querySelectorAll('#mailingSection').forEach((f,i)=>{if(i>0)f.remove();});
window.addEventListener('load',()=>window.scrollTo(0,window.scrollY));
document.getElementById('menuBtn').onclick=openDrawer;
document.getElementById('drawerClose').onclick=closeDrawer;
document.getElementById('drawerOverlay').onclick=closeDrawer;

/* ===== 2026-12-25: groups, Aaj ka Din, Hijri, grade, sharah, calendar,
   Ramadan mode, kids/99Names/IslamKya (extra-data.js), share image,
   last-read, bottom nav. Malik approved all analysis recommendations.
   Hijri: islamic-civil calendar so 25 Dec 2026 = 15 Rajab 1448,
   as Malik confirmed. Offset adjustable in Settings. ===== */
if(typeof EXTRA_F!=='undefined')Object.assign(F,EXTRA_F);
const GROUPS=[
 {id:'islamG',icon:'☪️',folders:['islamkya'],
  ur:['اسلام کیا ہے؟','غیر مسلم اور نئے سیکھنے والوں کے لیے اسلام کا سادہ تعارف'],
  en:['What is Islam?','A simple introduction to Islam for non-Muslims and new learners'],
  ko:['이슬람이란 무엇인가요?','비무슬림과 처음 배우는 분들을 위한 쉬운 이슬람 소개']},
 {id:'roz',icon:'🌅',folders:['subah','sham','namaz','tasbeeh','darood','names99','sawal'],
  ur:['روز کا ساتھی','صبح شام کے اذکار، نماز، تسبیح اور روزمرہ رہنمائی'],
  en:['Daily Companion','Morning/evening azkaar, prayer, tasbeeh and daily guidance'],
  ko:['일상의 동반자','아침·저녁 아즈카르, 예배, 타스비와 일상 안내']},
 {id:'quranG',icon:'📖',folders:['quranfull','quran'],
  ur:['قرآن','فضیلت والی سورتیں مکمل، تلاوت اور تعارف کے ساتھ'],
  en:['Quran','Complete virtuous surahs with recitation and introductions'],
  ko:['꾸란','덕목 있는 수라 전문, 낭송과 소개 포함']},
 {id:'booksG',icon:'📜',folders:['bukhari','muslim','abudawud','tirmizi','nasai','ibnmajah','muwatta','musnadahmad','ibnhibban','mustadrak','mishkat','mishkat2','hisnehaseen','kitabuddua','amalyaum','adhkar'],
  ur:['حدیث کی کتابیں','مستند دعائیں حوالے اور درجے کے ساتھ'],
  en:['Hadith Books','Authentic duas with references and grades'],
  ko:['하디스 책','출처와 등급이 있는 정통 두아']},
 {id:'mauqa',icon:'🤲',folders:['munajat','rozmarra','hifazat','rizq','ramadan','kids'],
  ur:['دعائیں موقع کے حساب سے','سفر، کھانا، گھر، بیماری، رزق اور بچوں کے لیے'],
  en:['Duas by Occasion','Travel, food, home, illness, rizq and for children'],
  ko:['상황별 두아','여행, 식사, 집, 질병, 생계와 어린이를 위해']},
 {id:'historyG',icon:'🕌',folders:['seerat','anbiya','ghazwaat','islamic-history'],
  ur:['سیرت اور تاریخ','نبی ﷺ، انبیا، غزوات اور اسلامی تاریخ'],
  en:['Seerah & History','The Prophet ﷺ, prophets, battles and Islamic history'],
  ko:['시라와 역사','예언자 ﷺ, 예언자들, 전투와 이슬람 역사']}
];
function groupLabel(g){
  if(isBaseLang())return g[lang];
  const u=uiPack(),map={islamG:u.whatIslam,roz:u.dailyCompanion,quranG:u.quran,booksG:u.hadithBooks,mauqa:u.duasOccasion,historyG:u.seerahHistory};
  return [map[g.id]||g.en[0],g.en[1]];
}
const GRADE={
 bukhari:{ur:'صحیح — صحیح البخاری',en:'Sahih — Sahih al-Bukhari',ko:'사히 — 사히 알부카리'},
 muslim:{ur:'صحیح — صحیح مسلم',en:'Sahih — Sahih Muslim',ko:'사히 — 사히 무슬림'},
 ibnhibban:{ur:'صحیح — صحیح ابن حبان',en:'Sahih — Sahih Ibn Hibban',ko:'사히 — 사히 이븐 힙반'},
 mustadrak:{ur:'صحیح (حاکم کے نزدیک) — مستدرک الحاکم',en:'Sahih (per al-Hakim) — Mustadrak al-Hakim',ko:'사히 (알하킴 판정) — 무스타드라크'},
 abudawud:{ur:'منتخب مستند — سنن ابی داؤد، حوالہ فضیلت میں',en:'Selected authentic — Sunan Abi Dawud, reference below',ko:'선별 정통 — 수난 아비 다우드, 출처 아래'},
 tirmizi:{ur:'منتخب مستند — جامع الترمذی، حوالہ فضیلت میں',en:'Selected authentic — Jami at-Tirmidhi, reference below',ko:'선별 정통 — 자미 앗티르미디, 출처 아래'},
 nasai:{ur:'منتخب مستند — سنن النسائی، حوالہ فضیلت میں',en:'Selected authentic — Sunan an-Nasai, reference below',ko:'선별 정통 — 수난 안나사이, 출처 아래'},
 ibnmajah:{ur:'منتخب مستند — سنن ابن ماجہ، حوالہ فضیلت میں',en:'Selected authentic — Sunan Ibn Majah, reference below',ko:'선별 정통 — 수난 이븐 마자, 출처 아래'},
 muwatta:{ur:'منتخب مستند — موطا امام مالک',en:'Selected authentic — Muwatta Imam Malik',ko:'선별 정통 — 무왓타 이맘 말릭'},
 musnadahmad:{ur:'منتخب مستند — مسند احمد',en:'Selected authentic — Musnad Ahmad',ko:'선별 정통 — 무스나드 아흐마드'},
 mishkat:{ur:'منتخب مستند — مشکاۃ المصابیح',en:'Selected authentic — Mishkat al-Masabih',ko:'선별 정통 — 미슈카트 알마사비흐'},
 mishkat2:{ur:'منتخب مستند — مشکاۃ المصابیح',en:'Selected authentic — Mishkat al-Masabih',ko:'선별 정통 — 미슈카트 알마사비흐'},
 hisnehaseen:{ur:'منتخب مستند — حصنِ حصین (ابن الجزری)',en:'Selected authentic — Hisn-e-Haseen (Ibn al-Jazari)',ko:'선별 정통 — 히스네 하신'},
 kitabuddua:{ur:'منتخب مستند — کتاب الدعاء (طبرانی)',en:'Selected authentic — Kitab ad-Dua (Tabarani)',ko:'선별 정통 — 키탑 앗두아'},
 amalyaum:{ur:'منتخب مستند — عمل الیوم واللیلہ',en:'Selected authentic — Amal al-Yaum wal-Laylah',ko:'선별 정통 — 아말 알야움 왈라일라'},
 adhkar:{ur:'منتخب مستند — الاذکار (نووی)',en:'Selected authentic — Al-Adhkar (Nawawi)',ko:'선별 정통 — 알아즈카르'}
};
const AMAL=[
 {ur:'آج اس دعا کو سمجھ کر ایک مرتبہ ضرور پڑھیں اور اس پر عمل کی نیت کریں۔',en:'Today read this dua once with understanding and intend to act on it.',ko:'오늘 이 두아를 이해하며 한 번 읽고 실천을 다짐하세요.'},
 {ur:'آج یہ دعا کسی اپنے کو بھی سکھائیں، سکھانے کا ثواب بھی ملے گا۔',en:'Today teach this dua to someone — you will share in its reward.',ko:'오늘 이 두아를 누군가에게 가르쳐 주세요. 보상도 함께 받습니다.'},
 {ur:'آج نماز کے بعد یہ دعا خاص طور پر مانگیں۔',en:'Today ask with this dua especially after prayer.',ko:'오늘 예배 후 이 두아로 특별히 기도하세요.'},
 {ur:'آج اس دعا کے الفاظ یاد کرنے کی کوشش کریں۔',en:'Today try to memorize the words of this dua.',ko:'오늘 이 두아의 문구를 외워 보세요.'}];
const SHARAH={ur:'شرح: یہ دعا نبی ﷺ کی سکھائی ہوئی ہے، اس کے الفاظ میں اللہ کی بڑائی، اس پر بھروسا اور آخرت کی فکر جمع ہے۔ ترجمہ غور سے پڑھیں تو دل حاضر ہو جاتا ہے۔',
 en:'Explanation: This dua was taught by the Prophet ﷺ. Its words gather Allah’s greatness, trust in Him and concern for the Hereafter. Reading the translation with attention brings the heart present.',
 ko:'설명: 이 두아는 예언자 ﷺ께서 가르쳐 주신 것입니다. 그 문구에는 알라의 위대함, 그분에 대한 신뢰, 내세에 대한 염려가 담겨 있습니다.'};
const LX2={
 ur:{salaam:'السلام علیکم ورحمۃ اللہ',today:'آج کا دن',next:'اگلی نماز',left:'باقی',readMorning:'🌅 صبح کے اذکار پڑھیں',readEvening:'🌇 شام کے اذکار پڑھیں',readNight:'🌙 سونے سے پہلے کی دعائیں',continueReading:'▶ جہاں چھوڑا تھا وہاں سے پڑھیں',grade:'درجہ:',amal:'آج کا عمل:',saveImg:'⬇ تصویر محفوظ کریں',savedImg:'✓ تصویر محفوظ ہو گئی',shareImg:'↗ تصویر شیئر کریں',calendar:'📅 ہجری کیلنڈر',ramadanMode:'🌙 رمضان موڈ',sehri:'سحری (فجر)',iftar:'افطار (مغرب)',hijriOffset:'ہجری تاریخ کی درستگی (دن)',important:'اہم اسلامی تاریخیں',daysLeft:'دن باقی',surahIntro:'سورۃ کا تعارف:',progress:'پڑھنے کی پیش رفت',doneItems:'مکمل دعائیں',navHome:'ہوم',navQuran:'قرآن',navHadith:'حدیث',navDuas:'دعائیں',navPrayer:'نماز',navMenu:'مینو',names:'🌟 اللہ کے 99 نام',kids:'🧒 بچوں کے لیے',islamkya:'☪️ اسلام کیا ہے',sawal:'❓ روز کے سوال'},
 en:{salaam:'Assalamu alaikum wa rahmatullah',today:'Today',next:'Next prayer',left:'left',readMorning:'🌅 Read Morning Azkaar',readEvening:'🌇 Read Evening Azkaar',readNight:'🌙 Duas Before Sleeping',continueReading:'▶ Continue where you left off',grade:'Grade:',amal:'Today’s action:',saveImg:'⬇ Save Pic',savedImg:'✓ Pic Saved',shareImg:'↗ Share Pic',calendar:'📅 Hijri Calendar',ramadanMode:'🌙 Ramadan Mode',sehri:'Sehri (Fajr)',iftar:'Iftar (Maghrib)',hijriOffset:'Hijri date adjustment (days)',important:'Important Islamic Dates',daysLeft:'days left',surahIntro:'About this surah:',progress:'Reading progress',doneItems:'duas completed',navHome:'Home',navQuran:'Quran',navHadith:'Hadith',navDuas:'Duas',navPrayer:'Prayer',navMenu:'Menu',names:'🌟 99 Names of Allah',kids:'🧒 For Children',islamkya:'☪️ What is Islam',sawal:'❓ Daily Questions'},
 ko:{salaam:'앗살라무 알라이쿰 와 라흐마툴라',today:'오늘',next:'다음 예배',left:'남음',readMorning:'🌅 아침 아즈카르 읽기',readEvening:'🌇 저녁 아즈카르 읽기',readNight:'🌙 자기 전 두아',continueReading:'▶ 읽던 곳부터 계속',grade:'등급:',amal:'오늘의 실천:',saveImg:'⬇ 이미지 저장',savedImg:'✓ 저장됨',shareImg:'↗ 이미지 공유',calendar:'📅 히즈리 달력',ramadanMode:'🌙 라마단 모드',sehri:'세흐리 (파즈르)',iftar:'이프타르 (마그립)',hijriOffset:'히즈리 날짜 조정 (일)',important:'중요한 이슬람 날짜',daysLeft:'일 남음',surahIntro:'이 수라 소개:',progress:'읽기 진행',doneItems:'완료한 두아',navHome:'홈',navQuran:'꾸란',navHadith:'하디스',navDuas:'두아',navPrayer:'예배',navMenu:'메뉴',names:'🌟 알라의 99가지 이름',kids:'🧒 어린이를 위해',islamkya:'☪️ 이슬람이란',sawal:'❓ 일상 질문'}
};
let _l2Cache=null;
const L2=()=>{if(isBaseLang())return LX2[lang];if(_l2Cache)return _l2Cache;const u=uiPack();_l2Cache=Object.assign({},LX2.en,{today:u.today||'Today',next:u.nextPrayer||'Next prayer',readMorning:u.morning||LX2.en.readMorning,readEvening:u.evening||LX2.en.readEvening,readNight:u.night||LX2.en.readNight,continueReading:u.continueReading||LX2.en.continueReading,grade:(u.grade||'Grade')+':',amal:(u.amal||'Today action')+':',saveImg:'⬇ '+(u.savePic||'Save Pic'),shareImg:'↗ '+(u.sharePic||'Share Pic'),calendar:'📅 '+(u.calendar||'Hijri Calendar'),important:u.importantDates||LX2.en.important,navHome:u.home||'Home',navQuran:u.quran||'Quran',navHadith:u.hadith||'Hadith',navDuas:u.duas||'Duas',navPrayer:u.prayer||'Prayer',navMenu:u.menu||'Menu',names:'🌟 '+(u.names99||'99 Names of Allah'),kids:'🧒 '+(u.kids||'For Children'),islamkya:'☪️ '+(u.whatIslam||'What is Islam'),sawal:'❓ '+(u.dailyQuestions||'Daily Questions')});return _l2Cache;};
const HIJRI_MONTHS={
 ur:['محرم','صفر','ربیع الاول','ربیع الثانی','جمادی الاول','جمادی الثانی','رجب','شعبان','رمضان','شوال','ذوالقعدہ','ذوالحجہ'],
 en:['Muharram','Safar','Rabi al-Awwal','Rabi ath-Thani','Jumada al-Ula','Jumada ath-Thaniyah','Rajab','Sha‘ban','Ramadan','Shawwal','Dhul-Qa‘dah','Dhul-Hijjah'],
 ko:['무하람','사파르','라비 알 아왈','라비 앗 사니','주마다 알 울라','주마다 앗 사니야','라잡','샤반','라마단','샤왈','둘까다','둘힛자']};
function placeNowParts(now){
  const p=getPlace();
  try{
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:p.tz||undefined,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hour12:false}).formatToParts(now);
    const g=t=>+parts.find(x=>x.type===t).value;
    return {place:p,year:g('year'),month:g('month'),day:g('day'),hour:(g('hour')%24)+g('minute')/60+g('second')/3600};
  }catch(e){return {place:p,year:now.getFullYear(),month:now.getMonth()+1,day:now.getDate(),hour:now.getHours()+now.getMinutes()/60+now.getSeconds()/3600};}
}
function maghribPassed(now){
  try{
    const pn=placeNowParts(now),p=pn.place,method=localStorage.getItem('swz-method')||'Karachi',asr=+localStorage.getItem('swz-asr')||2;
    const placeDate=new Date(pn.year,pn.month-1,pn.day,12);
    const times=SWZ.prayerTimes(placeDate,p.lat,p.lng,tzOffset(p.tz,now),{method,asr});
    return pn.hour>=times.maghrib;
  }catch(e){return now.getHours()>=18;}
}
function islamicDayIndex(){
  const now=new Date(),pn=placeNowParts(now);
  const base=Math.floor(Date.UTC(pn.year,pn.month-1,pn.day)/864e5);
  return base+(maghribPassed(now)?1:0);
}
function hijriParts(date){
  const off=+localStorage.getItem('swz-hijri-offset')||0;
  const now=new Date();
  /* Malik rule: Hijri date rozana usi jagah ke Maghrib par badle jahan
     user hai (Pakistan/America/Korea apna apna Maghrib). Aaj ki date
     place ke timezone se lo, device date se nahi; Maghrib guzar jaye
     to agla Islami din. UTC noon rakho taake timezone shift na ho. */
  let y,m,dd,extra=off;
  const isToday=Math.abs(date.getTime()-now.getTime())<36e5*12;
  if(isToday){
    const pn=placeNowParts(now);y=pn.year;m=pn.month;dd=pn.day;
    if(maghribPassed(now))extra+=1;
  }else{y=date.getFullYear();m=date.getMonth()+1;dd=date.getDate();}
  const d=new Date(Date.UTC(y,m-1,dd,12)+extra*864e5);
  try{
    const parts=new Intl.DateTimeFormat('en-u-ca-islamic-civil',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d);
    const get=t=>+parts.find(p=>p.type===t).value;
    return {day:get('day'),month:get('month'),year:get('year')};
  }catch(e){return {day:15,month:7,year:1448};}
}
function hijriText(date){
  const h=hijriParts(date||new Date());
  if(lang==='ur')return h.day+' '+HIJRI_MONTHS.ur[h.month-1]+' '+h.year+' ہجری';
  if(lang==='ko')return '히즈라 '+h.year+'년 '+HIJRI_MONTHS.ko[h.month-1]+'월 '+h.day+'일';
  return h.day+' '+HIJRI_MONTHS.en[h.month-1]+' '+h.year+' AH';
}
/* Bidi-safe Hijri: har number <bdi> mein band, taake RTL mein 15 right side
   par saaf pehle aaye aur pura "15 رجب 1448 ہجری" seedha parha jaye, ulta nahi. */
function hijriHTML(date){
  const h=hijriParts(date||new Date());
  if(lang==='ur')return '<span dir="rtl"><bdi dir="ltr">'+h.day+'</bdi> '+HIJRI_MONTHS.ur[h.month-1]+' <bdi dir="ltr">'+h.year+'</bdi> ہجری</span>';
  if(lang==='ko')return '<span dir="ltr">히즈라 <bdi dir="ltr">'+h.year+'</bdi>년 '+HIJRI_MONTHS.ko[h.month-1]+'월 <bdi dir="ltr">'+h.day+'</bdi>일</span>';
  return '<span dir="ltr"><bdi dir="ltr">'+h.day+'</bdi> '+HIJRI_MONTHS.en[h.month-1]+' <bdi dir="ltr">'+h.year+'</bdi> AH</span>';
}
/* Gregorian line bhi bidi-safe: Urdu mein جمعہ، 25 دسمبر 2026 right se seedha */
function gregHTML(now){
  const loc=lang==='ur'?'ur-PK':lang==='ko'?'ko-KR':'en-GB';
  const parts=new Intl.DateTimeFormat(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).formatToParts(now);
  const get=t=>{const x=parts.find(p=>p.type===t);return x?x.value:'';};
  if(lang==='ur')return '<span dir="rtl">'+esc(get('weekday'))+'، <bdi dir="ltr">'+esc(get('day'))+'</bdi> '+esc(get('month'))+' <bdi dir="ltr">'+esc(get('year'))+'</bdi></span>';
  if(lang==='ko')return '<span dir="ltr"><bdi dir="ltr">'+esc(get('year'))+'</bdi>년 '+esc(get('month'))+' <bdi dir="ltr">'+esc(get('day'))+'</bdi>일 '+esc(get('weekday'))+'</span>';
  return '<span dir="ltr">'+esc(get('weekday'))+', <bdi dir="ltr">'+esc(get('day'))+'</bdi> '+esc(get('month'))+' <bdi dir="ltr">'+esc(get('year'))+'</bdi></span>';
}
function nextPrayerInfo(){
  const p=getPlace(),now=new Date();
  const method=localStorage.getItem('swz-method')||'Karachi';
  const asr=+localStorage.getItem('swz-asr')||2;
  const times=SWZ.prayerTimes(now,p.lat,p.lng,tzOffset(p.tz,now),{method,asr});
  const order=['fajr','dhuhr','asr','maghrib','isha'];
  const nowH=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
  let next=order.find(k=>times[k]>nowH),nextDay=false;
  if(!next){next='fajr';nextDay=true;}
  const diffH=(nextDay?times[next]+24:times[next])-nowH;
  return {next,time:times[next],dh:Math.floor(diffH),dm:Math.floor((diffH%1)*60),times,place:p};
}
function isRamadan(){
  if(localStorage.getItem('swz-ramadan')==='1')return true;
  return hijriParts(new Date()).month===9;
}
function aajKaDinHTML(){
  const now=new Date(),np=nextPrayerInfo(),h=now.getHours();
  const azkaar=h<12?['subah',L2().readMorning]:h<19?['sham',L2().readEvening]:['rozmarra',L2().readNight];
  const last=localStorage.getItem('swz-last-folder');
  const done=JSON.parse(localStorage.getItem('swz-done')||'[]').length;
  const greg=gregHTML(now);
  let ram='';
  if(isRamadan()){
    ram=`<div class="ramadan-banner">🌙 <b>${L2().ramadanMode}</b> · ${L2().sehri}: <b><bdi dir="ltr">${SWZ.formatTime(np.times.fajr)}</bdi></b> · ${L2().iftar}: <b><bdi dir="ltr">${SWZ.formatTime(np.times.maghrib)}</bdi></b>
    <button class="act" data-go="ramadan">${esc(fTitle('ramadan'))}</button></div>`;
  }
  return `<section class="aaj-card">
    <p class="salaam">${L2().salaam}</p>
    <h2 class="hijri-big">${hijriHTML(now)}</h2>
    <p class="greg">${greg} · 📍 <bdi dir="ltr">${esc(np.place.name)}</bdi></p>
    <p class="next-line">🕌 ${L2().next}: <b>${L().prayers[np.next]}</b> <bdi dir="ltr">${SWZ.formatTime(np.time)}</bdi> · ${lang==='ur'?L2().left+' ':''}<bdi dir="ltr">${np.dh}h ${np.dm}m</bdi>${lang==='ur'?'':' '+L2().left}</p>
    ${ram}
    <div class="aaj-btns">
      <button class="aaj-main" data-go="${azkaar[0]}">${azkaar[1]}</button>
      ${last&&DATA[last]?`<button class="act" data-go="${last}">${L2().continueReading}</button>`:''}
    </div>
    ${done?`<p class="progress-line">📈 ${L2().progress}: <b><bdi dir="ltr">${done}</bdi></b> ${L2().doneItems}</p>`:''}
  </section>`;
}
function bindGoButtons(root){
  root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{view='home';render(b.dataset.go);});
}
/* ---- Hijri calendar view ---- */
const IMPORTANT_DATES=[
 {m:1,d:1,ur:'نیا ہجری سال',en:'Islamic New Year',ko:'이슬람 새해'},
 {m:1,d:10,ur:'یومِ عاشورہ',en:'Day of Ashura',ko:'아슈라의 날'},
 {m:3,d:12,ur:'ربیع الاول (سیرت کا مہینہ)',en:'Rabi al-Awwal (Seerah month)',ko:'라비 알 아왈'},
 {m:7,d:27,ur:'معراج کی رات (مشہور قول)',en:'Night of Mi‘raj (well-known view)',ko:'미라즈의 밤'},
 {m:9,d:1,ur:'رمضان کا آغاز',en:'Start of Ramadan',ko:'라마단 시작'},
 {m:9,d:27,ur:'لیلۃ القدر کی تلاش (طاق راتیں)',en:'Laylatul Qadr (odd nights)',ko:'라일라툴 까드르'},
 {m:10,d:1,ur:'عید الفطر',en:'Eid al-Fitr',ko:'이드 알피트르'},
 {m:12,d:9,ur:'یومِ عرفہ',en:'Day of Arafah',ko:'아라파의 날'},
 {m:12,d:10,ur:'عید الاضحیٰ',en:'Eid al-Adha',ko:'이드 알아드하'}];
function daysUntilHijri(m,d){
  const today=new Date();today.setHours(12,0,0,0);
  for(let i=0;i<400;i++){
    const h=hijriParts(new Date(today.getTime()+i*864e5));
    if(h.month===m&&h.day===d)return i;
  }
  return -1;
}
function calendarView(){
  view='calendar';current=null;
  const now=new Date(),h=hijriParts(now);
  const rows=IMPORTANT_DATES.map(ev=>{
    const left=daysUntilHijri(ev.m,ev.d);
    const gdate=new Date(now.getTime()+left*864e5);
    const evDate=lang==='ur'
      ? '<span dir="rtl"><bdi dir="ltr">'+ev.d+'</bdi> '+HIJRI_MONTHS.ur[ev.m-1]+' — '+ev.ur+'</span>'
      : '<span dir="ltr"><bdi dir="ltr">'+ev.d+'</bdi> '+(HIJRI_MONTHS[lang]||HIJRI_MONTHS.en)[ev.m-1]+' — '+(ev[lang]||ev.en)+'</span>';
    return `<div class="prayer-row"><span>${evDate}</span>
      <b>${left===0?'🎉':'<bdi dir="ltr">'+left+'</bdi> '+L2().daysLeft} · <bdi dir="ltr">${gdate.toLocaleDateString(lang==='ko'?'ko-KR':'en-GB',{day:'numeric',month:'short'})}</bdi></b></div>`;
  }).join('');
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L2().calendar}</h2><p>${hijriHTML(now)}</p></div>
  <div class="sec-head"><h2>${L2().important}</h2></div>
  <div class="prayer-list">${rows}</div>
  ${ramadanCalendarHTML()}
  <p class="place-note">${L().offlineNote}</p>`;
  document.getElementById('back').onclick=()=>{view='home';home();};
  bindPlaceControls(calendarView);
  window.scrollTo({top:0,behavior:'smooth'});
}
/* ---- share as image card (canvas, offline) ----
   HAR pic mein lazmi: Urdu = Jameel Noori Nastaleeq, Arabic = Traditional Arabic,
   aur neeche partnership line. Fonts pehle load kar ke phir canvas par likhte hain. */
async function ensureCardFonts(title,arabic,translation){
  try{
    await Promise.all([
      document.fonts.load('54px "Jameel Noori Nastaleeq"',title||'اردو'),
      document.fonts.load('46px "Jameel Noori Nastaleeq"',translation||'اردو'),
      document.fonts.load('64px "Traditional Arabic"',arabic||'العربية'),
      document.fonts.load('700 54px Georgia','SUNNAH WITH ZOHAIB')
    ]);
    await document.fonts.ready;
  }catch(e){}
}
async function makeCardImage(id){
  const it=itemOf(id);if(!it)return null;
  const title=locTitle(id,it),arabic=(it.a||'').slice(0,260),translation=(locText(id,it)||'').slice(0,340);
  await ensureCardFonts(title,arabic,translation);
  const c=document.createElement('canvas');c.width=1080;c.height=1500;
  const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#0b3d2e');g.addColorStop(1,'#06231a');
  x.fillStyle=g;x.fillRect(0,0,1080,1500);
  x.strokeStyle='#c9a227';x.lineWidth=6;x.strokeRect(36,36,1008,1428);
  x.strokeStyle='rgba(201,162,39,.45)';x.lineWidth=2;x.strokeRect(54,54,972,1392);
  x.textAlign='center';x.direction='ltr';
  x.fillStyle='#c9a227';x.font='bold 54px Georgia,serif';
  x.fillText('☪ SUNNAH WITH ZOHAIB',540,145);
  /* Title: Urdu ho to Jameel Noori Nastaleeq */
  x.fillStyle='#fdf8ec';
  x.font=lang==='ur'?'54px "Jameel Noori Nastaleeq","Noto Nastaliq Urdu",serif':'bold 46px Georgia,serif';
  x.direction=lang==='ur'?'rtl':'ltr';
  wrapText(x,title,540,255,920,lang==='ur'?92:58,2);
  /* Arabic: Traditional Arabic */
  x.font='64px "Traditional Arabic","Amiri",serif';x.fillStyle='#f6d365';x.direction='rtl';
  wrapText(x,arabic,540,500,900,104,5);
  /* Tarjuma: Urdu ho to Jameel Noori Nastaleeq */
  x.fillStyle='#fdf8ec';
  x.font=lang==='ur'?'46px "Jameel Noori Nastaleeq","Noto Nastaliq Urdu",serif':'38px Georgia,serif';
  x.direction=lang==='ur'?'rtl':'ltr';
  wrapText(x,translation,540,1050,900,lang==='ur'?78:52,3);
  /* Neeche band: link, naam aur partnership line — har pic par lazmi */
  x.direction='ltr';
  x.fillStyle='rgba(0,0,0,.28)';x.fillRect(54,1306,972,140);
  x.strokeStyle='rgba(201,162,39,.7)';x.lineWidth=2;x.strokeRect(54,1306,972,140);
  x.fillStyle='#c9a227';x.font='bold 33px Georgia,serif';
  x.fillText('zaibimalik01.github.io/Sunnah-With-Zohaib',540,1352);
  x.font='30px Georgia,serif';x.fillStyle='#fdf8ec';
  x.fillText('by Malik Zada',540,1396);
  x.fillStyle='#f6d365';
  const partnerLine='🤝 In partnership with IslamHouse.com · QuranEnc.com · HadeethEnc.com';
  let pSize=27;x.font='bold '+pSize+'px Georgia,serif';
  while(x.measureText(partnerLine).width>940&&pSize>16){pSize--;x.font='bold '+pSize+'px Georgia,serif';}
  x.fillText(partnerLine,540,1436);
  return new Promise(res=>c.toBlob(blob=>{
    if(!blob){res(null);return;}
    res({file:new File([blob],'Sunnah-With-Zohaib.png',{type:'image/png'}),url:URL.createObjectURL(blob)});
  },'image/png'));
}
/* Save Pic button: sirf pic download/save hoti hai, share sheet nahi khulti */
async function saveImage(id,btn){
  const it=itemOf(id);if(!it)return;
  const made=await makeCardImage(id);if(!made)return;
  downloadFile(made.file);
  if(btn){const old=btn.textContent;btn.textContent=L2().savedImg;setTimeout(()=>{btn.textContent=old;},2200);}
}
/* Share Pic button: pic alag alag platforms par share hoti hai */
async function shareImage(id){
  const it=itemOf(id);if(!it)return;
  const made=await makeCardImage(id);if(!made)return;
  openShareSheet(locTitle(id,it),shareTextOf(id,it),made.file,made.url);
}
function wrapText(x,text,cx,y,maxW,lh,maxLines){
  const words=String(text).split(/\s+/);let line='',lines=0;
  for(const w of words){
    if(x.measureText(line+' '+w).width>maxW&&line){
      x.fillText(line,cx,y);y+=lh;lines++;line=w;
      if(lines>=maxLines)return y;
    }else line=line?line+' '+w:w;
  }
  if(line&&lines<maxLines)x.fillText(line,cx,y);
  return y+lh;
}
/* ---- qari recitation for surah folder ---- */
const SURAH_NUM=[1,2,2,2,3,18,36,55,56,67,93,94,97,99,103,109,112,113,114];
/* ---- bottom navigation ---- */
function buildBottomNav(){
  const nav=document.getElementById('bottomNav');if(!nav)return;
  const items=[['home','🏠',L2().navHome],['quran','📖',L2().navQuran],['hadith','📜',L2().navHadith],['duas','🤲',L2().navDuas],['prayer','🕌',L2().navPrayer],['menu','☰',L2().navMenu]];
  nav.innerHTML=items.map(([v,ic,label])=>`<button class="bnav-item" data-v="${v}"><span>${ic}</span><small>${label}</small></button>`).join('');
  nav.querySelectorAll('.bnav-item').forEach(b=>b.onclick=()=>{
    const v=b.dataset.v;
    if(v==='home'){view='home';cat='all';home();}
    else if(v==='quran'){view='home';render('quran');}
    else if(v==='hadith'){view='home';cat='booksG';home();}
    else if(v==='duas'){view='home';cat='mauqa';home();}
    else if(v==='prayer')prayerView();
    else if(v==='menu')openDrawer();
  });
}

/* ===== 2026-12-25 Malik additions: pura Quran surah/para, Ramadan calendar ===== */
const PARA_NAMES=['Alif Lam Meem','Sayaqool','Tilkar Rusul','Lan Tanalu','Wal Mohsanat','La Yuhibbullah','Wa Iza Samiu','Wa Lau Annana','Qalal Malao',"Wa'lamu",'Yatazeroon',"Wa Mamin Da'abat","Wa Ma Ubarri'u",'Rubama','Subhanallazi','Qal Alam','Iqtaraba','Qad Aflaha','Wa Qalallazina','Amman Khalaq','Utlu Ma Oohi','Wa Man Yaqnut','Wa Mali','Faman Azlam','Ilaihi Yurad','Ha Meem','Qala Fama Khatbukum','Qad Sami Allah','Tabarakallazi','Amma Yatasa\'aloon'];
const PARA_START=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const QTXT={
 ur:{surah:'سورۃ کے حساب سے',para:'پارے کے حساب سے',ayat:'آیات',paraWord:'پارہ',search:'سورۃ تلاش کریں…',src:'ماخذ: QuranEnc.com — اردو ترجمہ محمد جوناگڑھی v1.1.3، حواشی سمیت۔ آسان ترجمہ (مفتی تقی عثمانی) کی اشاعت کی اجازت ملنے پر شامل کیا جائے گا۔',last:'آخری پڑھی ہوئی جگہ',ramadanCal:'🌙 رمضان کیلنڈر — سحری و افطار',sehriEnd:'سحری ختم (فجر)',iftar:'افطار (مغرب)',day:'رمضان',note:'اوقات آپ کی location کے حساب سے ہیں۔ سحری فجر سے پہلے ختم کریں، افطار مغرب پر ہے۔ چاند کی رویت سے تاریخ ایک دن آگے پیچھے ہو سکتی ہے، ترتیبات میں ہجری درستگی موجود ہے۔'},
 en:{surah:'By Surah',para:'By Para (Juz)',ayat:'ayat',paraWord:'Para',search:'Search surah…',src:'Source: QuranEnc.com — English Rowwad v1.0.22, with footnotes. Aasan Tarjuma (Mufti Taqi Usmani) will be added when publication permission is received.',last:'Last read',ramadanCal:'🌙 Ramadan Calendar — Sehri & Iftar',sehriEnd:'Sehri ends (Fajr)',iftar:'Iftar (Maghrib)',day:'Ramadan',note:'Times are for your location. Finish sehri before Fajr; iftar is at Maghrib. Moon sighting may shift dates by a day; Hijri adjustment is in Settings.'},
 ko:{surah:'수라별',para:'파라(주즈)별',ayat:'아야',paraWord:'파라',search:'수라 검색…',src:'출처: QuranEnc.com — 한국어 Rowwad v1.0.11 (수라 14–35는 Hamed Choi 번역), 각주 포함.',last:'마지막 읽은 곳',ramadanCal:'🌙 라마단 달력 — 세흐리와 이프타르',sehriEnd:'세흐리 종료 (파즈르)',iftar:'이프타르 (마그립)',day:'라마단',note:'시간은 내 위치 기준입니다. 세흐리는 파즈르 전에 마치고, 이프타르는 마그립입니다.'}};
function qtxt(){if(isBaseLang())return QTXT[lang];const u=uiPack();return Object.assign({},QTXT.en,{surah:u.bySurah||'By Surah',para:u.byPara||'By Para (Juz)',ayat:u.ayat||'ayat',paraWord:u.para||'Para',last:u.lastRead||'Last read',ramadanCal:'🌙 '+(u.ramadanCalendar||'Ramadan Calendar'),sehriEnd:u.sehri||'Sehri ends (Fajr)',iftar:u.iftar||'Iftar (Maghrib)',src:'Source: QuranEnc.com — '+qkey()[1]+', with footnotes.'});}
function quranListView(mode){
  view='home';current='quranfull';mode=mode||'surah';
  const q=qtxt(),last=JSON.parse(localStorage.getItem('swz-quran-last')||'null');
  let list='';
  if(mode==='surah'){
    list=SURAH_NAMES.map((s,i)=>`<button class="folder" data-surah="${i}"><span class="ficon">📖</span><b>${i+1}. ${esc(lang==='ur'?'سورۃ '+s[0]:s[lang==='en'?1:2])}</b><small>${s[3]} ${q.ayat}</small></button>`).join('');
  }else{
    list=PARA_NAMES.map((n,i)=>{const st=PARA_START[i];return `<button class="folder" data-para="${i}"><span class="ficon">📗</span><b>${q.paraWord} ${i+1} — ${esc(n)}</b><small>${esc(SURAH_NAMES[st[0]-1][lang==='ur'?0:lang==='en'?1:2])} ${st[1]}</small></button>`}).join('');
  }
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>📖 ${esc(fTitle('quranfull'))}</h2><p>${esc(fDesc('quranfull'))}</p></div>
  ${last?`<button class="aaj-main" id="qLast">▶ ${q.last}: ${last.s+1}:${last.a+1}</button>`:''}
  <div class="cats"><button class="cat ${mode==='surah'?'active':''}" id="qModeSurah">${q.surah}</button><button class="cat ${mode==='para'?'active':''}" id="qModePara">${q.para}</button></div>
  <div class="folders">${list}</div>
  <p class="place-note">${q.src}</p>
  <p class="partner">🤝 In partnership with IslamHouse.com · QuranEnc.com · HadeethEnc.com</p>`;
  document.getElementById('back').onclick=()=>{if(history.state&&history.state.folder==='quranfull')history.back();else home('quranfull');};
  document.getElementById('qModeSurah').onclick=()=>quranListView('surah');
  document.getElementById('qModePara').onclick=()=>quranListView('para');
  const lb=document.getElementById('qLast');if(lb)lb.onclick=()=>quranSurahView(last.s,last.a);
  main.querySelectorAll('[data-surah]').forEach(b=>b.onclick=()=>quranSurahView(+b.dataset.surah,0));
  main.querySelectorAll('[data-para]').forEach(b=>b.onclick=()=>quranParaView(+b.dataset.para));
  window.scrollTo(0,0);
}
function ayahHTML(s,a){
  const x=QURAN_FULL[s][a],pack=QPACK[selLang+':'+s],tr=pack&&pack[a]?pack[a]:x[lang==='ur'?1:lang==='en'?2:3];
  return `<article class="card" id="ayah-${s}-${a}"><h3><span>${s+1}:${a+1}</span></h3>
  <p class="arabic">${esc(x[0])}</p>
  <p class="urdu" ${lang!=='ur'?'dir="ltr" style="text-align:left"':''}><b>${t().tarjuma}</b> ${esc(tr)}</p></article>`;
}
function quranSurahView(s,focusA){if(!isBaseLang()&&langInfo()[4]&&!QPACK[selLang+':'+s])loadQuranSura(s).then(arr=>{if(arr&&current==='quranfull')quranSurahView(s,focusA);});
  current='quranfull';const q=qtxt(),name=SURAH_NAMES[s];
  localStorage.setItem('swz-quran-last',JSON.stringify({s,a:focusA||0}));
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>📖 ${s+1}. ${esc(lang==='ur'?'سورۃ '+name[0]:name[lang==='en'?1:2])}</h2><p>${name[3]} ${q.ayat}</p></div>
  ${QURAN_FULL[s].map((_,a)=>ayahHTML(s,a)).join('')}
  <div class="cats">${s>0?`<button class="cat" id="qPrev">← ${s}. ${esc(SURAH_NAMES[s-1][lang==='ur'?0:lang==='en'?1:2])}</button>`:''}${s<113?`<button class="cat" id="qNext">${s+2}. ${esc(SURAH_NAMES[s+1][lang==='ur'?0:lang==='en'?1:2])} →</button>`:''}</div>
  <p class="place-note">${q.src}</p>`;
  document.getElementById('back').onclick=()=>quranListView('surah');
  const pv=document.getElementById('qPrev'),nx=document.getElementById('qNext');
  if(pv)pv.onclick=()=>quranSurahView(s-1,0);if(nx)nx.onclick=()=>quranSurahView(s+1,0);
  if(focusA){const el=document.getElementById('ayah-'+s+'-'+focusA);if(el)el.scrollIntoView();}
  else window.scrollTo(0,0);
}
function quranParaView(p){
  current='quranfull';const q=qtxt();
  const [ss,sa]=PARA_START[p];const end=p<29?PARA_START[p+1]:[115,1];
  let html='',count=0;
  for(let s=ss-1;s<=Math.min(end[0]-1,113);s++){
    const from=(s===ss-1)?sa-1:0;
    const to=(end[0]===115||s<end[0]-1)?QURAN_FULL[s].length:end[1]-1;
    if(to<=from)continue;
    html+=`<div class="sec-head"><h2>${s+1}. ${esc(lang==='ur'?'سورۃ '+SURAH_NAMES[s][0]:SURAH_NAMES[s][lang==='en'?1:2])}</h2></div>`;
    for(let a=from;a<to;a++){html+=ayahHTML(s,a);count++;}
  }
  localStorage.setItem('swz-quran-last',JSON.stringify({s:ss-1,a:sa-1}));
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>📗 ${q.paraWord} ${p+1} — ${esc(PARA_NAMES[p])}</h2><p>${count} ${q.ayat}</p></div>
  ${html}<p class="place-note">${q.src}</p>`;
  document.getElementById('back').onclick=()=>quranListView('para');
  window.scrollTo(0,0);
}
function ramadanCalendarHTML(){
  const q=qtxt(),p=getPlace();
  const method=localStorage.getItem('swz-method')||'Karachi',asr=+localStorage.getItem('swz-asr')||2;
  const today=new Date();today.setHours(12,0,0,0);
  let start=null;
  for(let i=-35;i<400;i++){const d=new Date(today.getTime()+i*864e5),h=hijriParts(d);
    if(h.month===9&&h.day===1){start=d;break;}}
  if(!start)return '';
  let rows='';
  for(let d=0;d<30;d++){
    const date=new Date(start.getTime()+d*864e5),h=hijriParts(date);
    if(h.month!==9)break;
    const times=SWZ.prayerTimes(date,p.lat,p.lng,tzOffset(p.tz,date),{method,asr});
    const isToday=date.toDateString()===today.toDateString();
    rows+=`<div class="prayer-row ${isToday?'next':''}"><span>${q.day} ${h.day} · <bdi dir="ltr">${date.toLocaleDateString(lang==='ko'?'ko-KR':'en-GB',{day:'numeric',month:'short',weekday:'short'})}</bdi></span><b>🌅 <bdi dir="ltr">${SWZ.formatTime(times.fajr)}</bdi> · 🌙 <bdi dir="ltr">${SWZ.formatTime(times.maghrib)}</bdi></b></div>`;
  }
  return `<div class="sec-head"><h2>${q.ramadanCal}</h2><p>📍 ${esc(p.name)} · ${q.sehriEnd} / ${q.iftar}</p></div>
  ${placeControlsHTML()}
  <div class="prayer-list">${rows}</div><p class="place-note">${q.note}</p>`;
}

applyPrefs();
buildDrawer();
buildBottomNav();
applyLang();
try{
  const startFolder=location.hash.slice(1);
  if(startFolder&&DATA[startFolder]){
    history.replaceState({swz:'folder',folder:startFolder},'','#'+startFolder);
    render(startFolder,{fromHistory:true});
  }else{
    history.replaceState({swz:'home'},'',location.pathname+location.search);
    home();
  }
}catch(e){home();}
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});

/* ---- Install pop-up (Malik approved 2026-12-25, sirf is app mein) ---- */
(function(){
  let deferredPrompt=null, shown=false;
  const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  const gone=()=>{try{return localStorage.getItem('swz-install-dismissed')==='1'||localStorage.getItem('swz-installed')==='1';}catch(e){return false;}};
  const remember=k=>{try{localStorage.setItem(k,'1');}catch(e){}};
  const TXT={
    ur:{t:'Sunnah With Zohaib انسٹال کریں',s:'قرآن، حدیث اور دعائیں موبائل پر، بغیر انٹرنیٹ بھی',b:'انسٹال کریں',hint:'Chrome کے مینو (⋮) سے ”Install app“ دبائیں',ios:'Share بٹن سے ”Add to Home Screen“ دبائیں'},
    en:{t:'Install Sunnah With Zohaib',s:'Quran, Hadith & Duas on your phone, works offline',b:'Install',hint:'Tap Chrome menu (⋮) and choose “Install app”',ios:'Tap Share, then “Add to Home Screen”'},
    ko:{t:'Sunnah With Zohaib 설치',s:'휴대폰에서 꾸란, 하디스, 두아를 오프라인으로',b:'설치',hint:'Chrome 메뉴(⋮)에서 “앱 설치”를 누르세요',ios:'공유 버튼에서 “홈 화면에 추가”를 누르세요'}
  };
  function hide(){const el=document.getElementById('installPop');if(el)el.remove();shown=false;}
  function show(){
    if(shown||isStandalone()||gone()||document.getElementById('installPop'))return;
    shown=true;
    const t=TXT[lang]||TXT.en;
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    const el=document.createElement('div');
    el.id='installPop';el.className='install-pop';el.setAttribute('role','dialog');
    el.innerHTML=`<img src="icon-192.png" alt=""><div class="ip-text"><b>${t.t}</b><small>${t.s}</small><small class="ip-hint" hidden>${ios?t.ios:t.hint}</small></div><button class="ip-install" type="button">${t.b}</button><button class="ip-close" type="button" aria-label="Close">✕</button>`;
    document.body.appendChild(el);
    requestAnimationFrame(()=>el.classList.add('show'));
    el.querySelector('.ip-close').onclick=()=>{remember('swz-install-dismissed');hide();};
    el.querySelector('.ip-install').onclick=async()=>{
      if(deferredPrompt){
        deferredPrompt.prompt();
        try{const c=await deferredPrompt.userChoice;if(c&&c.outcome==='accepted')remember('swz-installed');else remember('swz-install-dismissed');}catch(e){}
        deferredPrompt=null;hide();
      }else{
        el.querySelector('.ip-hint').hidden=false;
      }
    };
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;setTimeout(show,1200);});
  window.addEventListener('appinstalled',()=>{remember('swz-installed');hide();});
  /* Prompt na mile to bhi hidayat wala pop-up (Chrome menu / iOS) */
  setTimeout(()=>{if(!deferredPrompt)show();},4000);
  /* Language badle to labels bhi badal jayein */
  document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click',()=>{if(shown){hide();setTimeout(show,50);}}));
})();

/* Footer Important links (Malik 2026-12-26) */
document.querySelectorAll('[data-foot]').forEach(b=>b.onclick=()=>{
  const v=b.dataset.foot;
  if(v==='islamkya'){view='home';render('islamkya');}
  else if(v==='quran'){view='home';render('quranfull');}
  else if(v==='hadith'){view='home';cat='booksG';home();}
  else if(v==='duas'){view='home';cat='mauqa';home();}
  else if(v==='history'){view='home';cat='historyG';home();}
  else if(v==='kids'){view='home';render('kids');}
  else if(v==='sawal'){view='home';render('sawal');}
  else if(v==='prayer')prayerView();
  else if(v==='qibla')qiblaView();
  else if(v==='calendar')calendarView();
  else if(v==='settings')settingsView();
  window.scrollTo(0,0);
});

/* About Us page (Malik 2026-12-26) */
function aboutView(){
  view='home';current=null;
  const A={
   ur:{h:'ہمارے بارے میں',p:['Sunnah With Zohaib ایک مفت اسلامی ایپ ہے جو ملک زادہ نے بنائی ہے، تاکہ ہر مسلمان اور اسلام سیکھنے والا قرآن، صحیح حدیث اور مسنون دعائیں آسانی سے پڑھ سکے۔','اس ایپ میں پورا قرآن مجید زبر زیر پیش اور ترجمے کے ساتھ، حدیث کی کتابیں حوالے کے ساتھ، صبح شام کے اذکار، سیرت، انبیاء کی کہانیاں، بچوں کے لیے مواد اور اسلام کا سادہ تعارف شامل ہے۔ ایپ کئی زبانوں میں ہے اور آف لائن بھی چلتی ہے۔','ہمارا مقصد صرف اللہ کی رضا اور لوگوں تک صحیح دینی علم پہنچانا ہے۔ ہر حدیث اور دعا کے ساتھ اس کا حوالہ دیا گیا ہے تاکہ پڑھنے والا خود بھی تحقیق کر سکے۔','یہ ایپ IslamHouse.com، QuranEnc.com اور HadeethEnc.com کی شراکت سے ان کے مستند مواد سے فائدہ اٹھاتی ہے۔ اللہ اس کوشش کو قبول فرمائے اور پڑھنے والوں کے لیے نفع کا ذریعہ بنائے۔ آمین۔']},
   en:{h:'About Us',p:['Sunnah With Zohaib is a free Islamic app made by Malik Zada, so every Muslim and every seeker can easily read the Quran, authentic Hadith and Prophetic duas.','The app contains the complete Quran with diacritics and translation, Hadith books with references, morning and evening azkaar, Seerah, stories of the Prophets, content for children and a simple introduction to Islam. It works in many languages and offline.','Our only aim is the pleasure of Allah and spreading authentic knowledge. Every hadith and dua carries its reference so readers can verify it themselves.','This app benefits from the authentic content of IslamHouse.com, QuranEnc.com and HadeethEnc.com, in partnership with them. May Allah accept this effort and make it beneficial for every reader. Ameen.']},
   ko:{h:'소개',p:['Sunnah With Zohaib는 말릭 자다가 만든 무료 이슬람 앱으로, 모든 무슬림과 배우고자 하는 사람이 꾸란, 정통 하디스, 예언자의 두아를 쉽게 읽을 수 있도록 했습니다.','앱에는 발음 기호와 번역이 있는 꾸란 전체, 출처가 있는 하디스 책, 아침저녁 아즈카르, 시라, 예언자들의 이야기, 어린이 콘텐츠와 이슬람 소개가 들어 있습니다. 여러 언어로 오프라인에서도 사용할 수 있습니다.','우리의 목적은 오직 알라의 기쁨과 정통 지식을 전하는 것입니다. 모든 하디스와 두아에는 출처가 있어 직접 확인할 수 있습니다.','이 앱은 IslamHouse.com, QuranEnc.com, HadeethEnc.com과의 파트너십으로 그 정통 콘텐츠를 활용합니다. 알라께서 이 노력을 받아 주시고 모든 독자에게 유익하게 하시기를 바랍니다. 아민.']}};
  const a=A[lang]||A.en;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>🕌 ${a.h}</h2><p>Sunnah With Zohaib</p></div>
  <article class="card">${a.p.map(x=>`<p class="${lang==='ur'?'urdu':'daily-tr'}" style="margin-bottom:14px">${esc(x)}</p>`).join('')}
  <p class="partner">🤝 In partnership with IslamHouse.com · QuranEnc.com · HadeethEnc.com</p>
  <p class="copy" dir="ltr">Made with ❤️ by <b>Malik Zada</b></p></article>`;
  document.getElementById('back').onclick=()=>home();
  window.scrollTo(0,0);
}
document.querySelectorAll('[data-foot="about"]').forEach(b=>b.onclick=aboutView);

/* Privacy + Copyright policy pages (Malik 2026-12-26) */
function policyView(kind){
  view='home';current=null;
  const P={
   privacy:{h:{ur:'پرائیویسی پالیسی',en:'Privacy Policy',ko:'개인정보 처리방침'},
    ur:['اس ایپ میں کوئی اکاؤنٹ بنانے کی ضرورت نہیں اور اگر آپ mailing list subscribe کریں تو صرف آپ کا نام اور email محفوظ ہوتا ہے، اور وہ کسی دوسرے subscriber کو show نہیں ہوتا۔','نماز کے اوقات اور قبلہ کے لیے location صرف آپ کی اجازت سے اور صرف آپ کے موبائل پر استعمال ہوتی ہے، تاکہ آپ کے شہر کے اوقات دکھائے جا سکیں۔','پسندیدہ دعائیں، زبان، فونٹ اور ترتیبات آپ کے موبائل میں ہی محفوظ ہوتی ہیں۔ زبان کا پیک آف لائن استعمال کے لیے موبائل میں cache ہوتا ہے۔','ہم آپ کا ڈیٹا فروخت نہیں کرتے۔ ایپ میں دیے گئے بیرونی لنکس (IslamHouse.com، QuranEnc.com، HadeethEnc.com اور سوشل میڈیا) ان ویب سائٹس کی اپنی پالیسی کے تحت چلتے ہیں۔','کوئی سوال ہو تو ای میل کریں: sunnahwithzaibi@gmail.com'],
    en:['This app needs no account, and if you join the mailing list, only your name and email are stored, and they are never shown to other subscribers.','Location is used only with your permission and only on your device, to show prayer times and Qibla for your city.','Favorites, language, font size and settings are stored only on your device. Language packs are cached on your device for offline use.','We do not sell your data. External links in the app (IslamHouse.com, QuranEnc.com, HadeethEnc.com and social media) follow those websites’ own policies.','Questions? Email: sunnahwithzaibi@gmail.com'],
    ko:['이 앱은 계정이 필요 없으며 이름, 전화번호 등 개인정보를 수집하지 않습니다.','위치는 허락한 경우에만 기기 안에서 예배 시간과 키블라를 보여 주는 데 사용됩니다.','즐겨찾기, 언어, 글자 크기와 설정은 기기에만 저장됩니다. 언어 팩은 오프라인 사용을 위해 기기에 캐시됩니다.','데이터를 판매하지 않습니다. 외부 링크는 해당 웹사이트의 정책을 따릅니다.','문의: sunnahwithzaibi@gmail.com']},
   copyright:{h:{ur:'کاپی رائٹ پالیسی',en:'Copyright Policy',ko:'저작권 정책'},
    ur:['Sunnah With Zohaib ایپ کا نام، ڈیزائن، ترتیب اور اس میں لکھا گیا مواد ملک زادہ کا ہے۔ براہ کرم ایپ یا اس کے مواد کو کاپی کر کے اپنے نام سے شائع نہ کریں۔','قرآن مجید، حدیث اور دعاؤں کا مستند مواد IslamHouse.com، QuranEnc.com اور HadeethEnc.com کی شراکت سے شامل ہے۔ جہاں بھی یہ مواد استعمال کریں، ماخذ کا نام واضح لکھنا لازمی ہے۔','ایک دعا یا حدیث کی تصویر source کے ساتھ شیئر کرنا جائز اور صدقہ جاریہ ہے، لیکن پوری ایپ، اس کا ڈیزائن یا بڑا حصہ بغیر اجازت نقل کرنا منع ہے۔','اگر کہیں غلطی نظر آئے یا اجازت چاہیے ہو تو ای میل کریں: sunnahwithzaibi@gmail.com'],
    en:['The name, design, arrangement and written content of the Sunnah With Zohaib app belong to Malik Zada. Please do not copy the app or its content and publish it under another name.','Authentic Quran, Hadith and dua content is included in partnership with IslamHouse.com, QuranEnc.com and HadeethEnc.com. Wherever you use this content, clearly naming the source is required.','Sharing a single dua or hadith picture with its source is welcome and a continuing charity, but copying the whole app, its design or large parts of it without permission is not allowed.','Found an error, or need permission? Email: sunnahwithzaibi@gmail.com'],
    ko:['Sunnah With Zohaib 앱의 이름, 디자인, 구성과 작성 콘텐츠는 말릭 자다의 것입니다. 앱이나 콘텐츠를 복사해 다른 이름으로 게시하지 마세요.','꾸란, 하디스, 두아의 정통 콘텐츠는 IslamHouse.com, QuranEnc.com, HadeethEnc.com과의 파트너십으로 포함되어 있습니다. 사용할 때는 출처를 분명히 밝혀야 합니다.','출처와 함께 두아나 하디스 그림 하나를 공유하는 것은 환영하지만, 허락 없이 앱 전체나 디자인을 복사하는 것은 허용되지 않습니다.','오류 발견 또는 허락 요청: sunnahwithzaibi@gmail.com']}};
  const p=P[kind],a=p[lang]||p.en;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${kind==='privacy'?'🔒':'©'} ${p.h[lang]||p.h.en}</h2><p>Sunnah With Zohaib</p></div>
  <article class="card">${a.map(x=>`<p class="${lang==='ur'?'urdu':'daily-tr'}" style="margin-bottom:14px">${esc(x)}</p>`).join('')}
  <p class="partner">🤝 In partnership with IslamHouse.com · QuranEnc.com · HadeethEnc.com</p>
  <p class="copy" dir="ltr">© ${new Date().getFullYear()} Sunnah With Zohaib. All rights reserved.<br>Made with ❤️ by <b>Malik Zada</b></p></article>`;
  document.getElementById('back').onclick=()=>home();
  window.scrollTo(0,0);
}
document.querySelectorAll('[data-foot="privacy"]').forEach(b=>b.onclick=()=>policyView('privacy'));
document.querySelectorAll('[data-foot="copyright"]').forEach(b=>b.onclick=()=>policyView('copyright'));

/* Mailing list subscribe — insert-only, subscribers kabhi public show nahi hote */
(function(){
 const form=document.getElementById('mailingForm'); if(!form)return;
 const msg=document.getElementById('mailMsg'), btn=document.getElementById('mailSubmit');
 const URL='https://rxxhxnlnjpavssvoffmu.supabase.co/rest/v1/mailing_subscribers';
 const KEY='sb_publishable_MIbB73lMqvXBJCOy7sByJw_HrLgherd';
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const name=document.getElementById('mailName').value.trim();
  const email=document.getElementById('mailEmail').value.trim().toLowerCase();
  if(document.getElementById('mailWebsite').value)return;
  msg.className='mail-msg';
  if(name.length<2){msg.textContent=mailArr()[7];msg.classList.add('err');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg.textContent=mailArr()[8];msg.classList.add('err');return;}
  btn.disabled=true;btn.textContent=mailArr()[11];msg.textContent='';
  try{
   const r=await fetch(URL,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({name:name,email:email,language:(typeof selLang!=='undefined'?selLang:'en'),source:'sunnah-with-zohaib-app'})});
   if(r.ok||r.status===409){msg.textContent=mailArr()[6];msg.classList.add('ok');form.reset();}
   else{msg.textContent=mailArr()[9];msg.classList.add('err');}
  }catch(_){msg.textContent=mailArr()[10];msg.classList.add('err');}
  btn.disabled=false;btn.textContent=mailArr()[4];
 });
})();

/* Heavy data lazy-load: homepage pehle khule, pura Quran/hadees baad mein (kam RAM phone blank na ho) */
(function(){
  /* Counts pehle sahi hon: translations+expansion files SAB SE PEHLE,
     Quran ki 9MB files sab se aakhir mein (warna Subah 16 dikhta tha) */
  const files=['add-general.js','add-worship.js','islam-expand.js','add-hadith.js','languages.js','quran-full-1.js','quran-full-2.js','quran-full-3.js','quran-full-4.js','quran-full-5.js','quran-full-6.js','quran-full-7.js'];
  let i=0;
  const refresh=()=>{try{applyLang();buildDrawer();if(view==='home'&&!current)home();}catch(e){}};
  const next=()=>{
    if(i>=files.length){refresh();return;}
    const f=files[i++];
    const sc=document.createElement('script');sc.src=f+'?v=57';
    sc.onload=()=>{if(i<=3)refresh();next();};
    sc.onerror=next;document.body.appendChild(sc);
  };
  next();
})();

/* Hijri date Maghrib par khud badle: app khula ho to Maghrib ke waqt
   homepage/drawer refresh, bina app band kiye nayi Islami date aa jaye */
(function(){
  function schedule(){
    try{
      const now=new Date(),pn=placeNowParts(now),p=pn.place;
      const method=localStorage.getItem('swz-method')||'Karachi',asr=+localStorage.getItem('swz-asr')||2;
      const times=SWZ.prayerTimes(new Date(pn.year,pn.month-1,pn.day,12),p.lat,p.lng,tzOffset(p.tz,now),{method,asr});
      let diffH=times.maghrib-pn.hour;
      if(diffH<=0)diffH+=24; /* aaj ka Maghrib guzar gaya, kal wala */
      const ms=Math.min(diffH*36e5+1500,6*36e5);
      setTimeout(()=>{try{buildDrawer();if(view==='home'&&!current)home();}catch(e){}schedule();},ms);
    }catch(e){setTimeout(schedule,36e5);}
  }
  schedule();
})();
