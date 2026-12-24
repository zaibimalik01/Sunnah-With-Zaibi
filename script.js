const main=document.getElementById('main');
document.getElementById('yr').textContent=new Date().getFullYear();
const keys=Object.keys(DATA);
let lang=localStorage.getItem('swz-lang')||'ur';
if(!['ur','en','ko'].includes(lang))lang='ur';
let current=null,cat='all';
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
const t=()=>UI[lang];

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
function fTitle(k){return lang==='ur'||!F[k]?DATA[k].title:F[k][lang][0]}
function fDesc(k){return lang==='ur'||!F[k]?DATA[k].desc:F[k][lang][1]}
function applyLang(){
  document.documentElement.lang=lang==='ur'?'ur':lang;
  document.body.classList.toggle('ltr',lang!=='ur');
  document.querySelectorAll('.lang-btn').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
  const tag=document.getElementById('tagu');if(tag)tag.textContent=t().tag;
  const by=document.getElementById('byline');if(by)by.innerHTML=esc(t().by)+' <b>Malik Zada</b>';
}
document.querySelectorAll('.lang-btn').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('swz-lang',lang);applyLang();buildDrawer();refreshView();});
const AYAT=[[2,255],[13,28],[94,6],[65,3],[40,60],[14,7],[2,152]];
const QKEY={ur:['urdu_junagarhi','Muhammad Junagarhi, v1.1.3'],en:['english_rwwad','Rowwad Translation Center, v1.0.22'],ko:['korean_rwwad','Rowwad Translation Center, v1.0.11']};
async function daily(){
  const box=document.getElementById('daily');if(!box)return;
  const day=Math.floor(Date.now()/864e5),[s,a]=AYAT[day%AYAT.length];
  box.innerHTML=`<div class="daily-card"><h3>${t().dailyAyah}</h3><p class="daily-load">${t().loading}</p></div><div class="daily-card"><h3>${t().dailyHadith}</h3><p class="daily-load">${t().loading}</p></div>`;
  const showAyah=res=>{box.children[0].innerHTML=`<h3>${t().dailyAyah} <small>(${s}:${a})</small></h3><p class="arabic">${collapsible(res.arabic_text,260)}</p><p class="daily-tr">${collapsible(res.translation,340)}</p><p class="src">Source: QuranEnc.com — ${QKEY[lang][1]}</p>`;};
  try{
    const r=await fetch(`https://quranenc.com/api/v1/translation/aya/${QKEY[lang][0]}/${s}/${a}`);
    const j=await r.json(),res=j.result;
    try{localStorage.setItem('swz-ayah-'+lang,JSON.stringify({s,a,res}));}catch(e){}
    showAyah(res);
  }catch(e){
    let done=false;
    try{const saved=JSON.parse(localStorage.getItem('swz-ayah-'+lang)||'null');if(saved&&saved.res){showAyah(saved.res);done=true;}}catch(_){}
    if(!done)box.children[0].innerHTML=`<h3>${t().dailyAyah}</h3><p class="daily-load">${t().offline}</p>`;
  }
  const showHadith=j=>{box.children[1].innerHTML=`<h3>${t().dailyHadith}</h3><p class="arabic">${collapsible(j.hadeeth_ar,260)}</p><p class="daily-tr">${collapsible(j.hadeeth,340)}</p><p class="src">${esc(j.attribution)} · ${esc(j.grade)}<br>Source: HadeethEnc.com</p>`;};
  try{
    const hl=lang==='ur'?'ur':'en';
    const r=await fetch(`https://hadeethenc.com/api/v1/hadeeths/one?language=${hl}&id=4560`);
    const j=await r.json();
    try{localStorage.setItem('swz-hadith-'+hl,JSON.stringify(j));}catch(e){}
    showHadith(j);
  }catch(e){
    let done=false;
    try{const saved=JSON.parse(localStorage.getItem('swz-hadith-'+(lang==='ur'?'ur':'en'))||'null');if(saved){showHadith(saved);done=true;}}catch(_){}
    if(!done)box.children[1].innerHTML=`<h3>${t().dailyHadith}</h3><p class="daily-load">${t().offline}</p>`;
  }
}
function home(){
  current=null;
  const shown=cat==='all'?keys:keys.filter(k=>CAT[cat].includes(k));
  main.innerHTML=`<section id="daily" class="daily"></section>
  <section id="reminder"></section>
  <div class="searchbar"><span>🔎</span><input id="searchInput" type="search" placeholder="${L().search}" aria-label="${L().search}"></div>
  <div id="searchResults"></div>
  <div class="sec-head"><h2>${t().folders}</h2><p>${t().hint}</p></div>
  <div class="cats">${Object.keys(t().cats).map(c=>`<button class="cat ${c===cat?'active':''}" data-c="${c}">${t().cats[c]}</button>`).join('')}</div>
  <div class="folders">`+shown.map((k,i)=>{const s=DATA[k];return `
    <button class="folder" data-k="${k}" style="animation-delay:${i*60}ms">
      <span class="ficon">${s.icon}</span>
      <b>${esc(fTitle(k))}</b>
      <small>${s.items.length} ${t().duas}</small>
      <span class="fdesc">${esc(fDesc(k))}</span>
    </button>`}).join('')+`</div>`;
  main.querySelectorAll('.folder').forEach(f=>f.onclick=()=>render(f.dataset.k));
  main.querySelectorAll('.cat').forEach(b=>b.onclick=()=>{cat=b.dataset.c;home();});
  bindSearch();
  dailyReminder();
  daily();
  window.scrollTo({top:0,behavior:'smooth'});
}
function render(k){
  current=k;
  const s=DATA[k];
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${s.icon} ${esc(fTitle(k))}</h2><p>${esc(fDesc(k))}</p></div>`+s.items.map((it,i)=>cardHTML(k,it,i)).join('');
  document.getElementById('back').onclick=home;
  bindCards(main);
  window.scrollTo({top:0,behavior:'smooth'});
}
/* ================= Features (2026-12-24): menu, search, favorites,
   tasbeeh, prayer times, qibla, dark mode, font size, share, audio.
   All work offline after install; settings in localStorage. ============ */
const LX={
ur:{menuHome:'🏠 ہوم',menuQuran:'📖 قرآن',menuHadith:'📜 کتبِ حدیث',menuDuas:'🤲 اذکار و دعائیں',menuHistory:'🕌 تاریخ و سیرت',menuFav:'❤️ پسندیدہ',menuTasbeeh:'📿 تسبیح',menuPrayer:'🕋 نماز کے اوقات',menuQibla:'🧭 قبلہ کی سمت',menuSettings:'⚙️ ترتیبات',search:'دعا یا حدیث تلاش کریں…',noResults:'کوئی نتیجہ نہیں ملا',results:'نتائج',favEmpty:'ابھی کوئی پسندیدہ نہیں۔ کسی دعا پر ❤️ دبائیں، وہ یہاں آ جائے گی۔',share:'شیئر',listen:'سنیں',stop:'روکیں',fav:'پسندیدہ',tasbeehTitle:'📿 تسبیح کاؤنٹر',target:'ہدف',free:'آزاد',total:'کل',prayerTitle:'🕋 نماز کے اوقات',qiblaTitle:'🧭 قبلہ کی سمت',settingsTitle:'⚙️ ترتیبات',detect:'📍 میری جگہ معلوم کریں',chooseCity:'یا شہر چنیں',locating:'جگہ معلوم ہو رہی ہے…',locDenied:'جگہ کی اجازت نہیں ملی — نیچے سے شہر چن لیں۔',yourPlace:'آپ کی جگہ',nextPrayer:'اگلی نماز',inTime:'میں',qiblaFrom:'قبلہ اس سمت میں ہے',degrees:'درجے',fromNorth:'شمال سے',distance:'مکہ مکرمہ سے فاصلہ',km:'کلومیٹر',compassHint:'موبائل گھمائیں، تیر قبلے کی طرف رہے گا۔ اگر کمپاس نہ چلے تو درجے دیکھ کر سمت معلوم کریں۔',enableCompass:'کمپاس چلائیں',darkMode:'🌙 ڈارک موڈ',fontSize:'🔠 حرف کا سائز',language:'🌐 زبان',method:'حساب کا طریقہ',asrMethod:'عصر کا وقت',hanafi:'حنفی',shafi:'شافعی / مالکی / حنبلی',audioLang:'🔊 آواز کی زبان',audioNote:'آواز موبائل کی اپنی آواز سے چلتی ہے، انٹرنیٹ کے بغیر بھی۔ جس زبان کی آواز موبائل میں نہ ہو، وہ نہیں چلے گی۔',offlineNote:'یہ سب انسٹال کے بعد انٹرنیٹ کے بغیر بھی چلتا ہے۔',prayers:{fajr:'فجر',sunrise:'طلوعِ آفتاب',dhuhr:'ظہر',asr:'عصر',maghrib:'مغرب',isha:'عشاء'},dirs:['شمال','شمال مشرق','مشرق','جنوب مشرق','جنوب','جنوب مغرب','مغرب','شمال مغرب'],copied:'کاپی ہو گیا ✓'},
en:{menuHome:'🏠 Home',menuQuran:'📖 Quran',menuHadith:'📜 Hadith Books',menuDuas:'🤲 Azkaar & Duas',menuHistory:'🕌 History & Seerah',menuFav:'❤️ Favorites',menuTasbeeh:'📿 Tasbeeh',menuPrayer:'🕋 Prayer Times',menuQibla:'🧭 Qibla Direction',menuSettings:'⚙️ Settings',search:'Search a dua or hadith…',noResults:'No results found',results:'results',favEmpty:'No favorites yet. Tap ❤️ on any dua and it will appear here.',share:'Share',listen:'Listen',stop:'Stop',fav:'Favorite',tasbeehTitle:'📿 Tasbeeh Counter',target:'Target',free:'Free',total:'Total',prayerTitle:'🕋 Prayer Times',qiblaTitle:'🧭 Qibla Direction',settingsTitle:'⚙️ Settings',detect:'📍 Detect my location',chooseCity:'or choose a city',locating:'Finding your location…',locDenied:'Location permission denied — choose a city below.',yourPlace:'Your place',nextPrayer:'Next prayer',inTime:'in',qiblaFrom:'The Qibla is in this direction',degrees:'degrees',fromNorth:'from North',distance:'Distance to Makkah',km:'km',compassHint:'Turn your phone; the arrow keeps pointing to the Qibla. If the compass does not move, use the degrees.',enableCompass:'Enable compass',darkMode:'🌙 Dark mode',fontSize:'🔠 Font size',language:'🌐 Language',method:'Calculation method',asrMethod:'Asr time',hanafi:'Hanafi',shafi:'Shafi / Maliki / Hanbali',audioLang:'🔊 Audio language',audioNote:'Audio uses your phone’s own voice, even without internet. A language whose voice is not on the phone will not play.',offlineNote:'All of this works offline after install, without internet.',prayers:{fajr:'Fajr',sunrise:'Sunrise',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'},dirs:['North','North-East','East','South-East','South','South-West','West','North-West'],copied:'Copied ✓'},
ko:{menuHome:'🏠 홈',menuQuran:'📖 꾸란',menuHadith:'📜 하디스 책',menuDuas:'🤲 아즈카르와 두아',menuHistory:'🕌 역사와 시라',menuFav:'❤️ 즐겨찾기',menuTasbeeh:'📿 타스비',menuPrayer:'🕋 예배 시간',menuQibla:'🧭 키블라 방향',menuSettings:'⚙️ 설정',search:'두아나 하디스 검색…',noResults:'결과가 없습니다',results:'개 결과',favEmpty:'즐겨찾기가 없습니다. 두아의 ❤️를 누르면 여기에 나타납니다.',share:'공유',listen:'듣기',stop:'중지',fav:'즐겨찾기',tasbeehTitle:'📿 타스비 카운터',target:'목표',free:'자유',total:'합계',prayerTitle:'🕋 예배 시간',qiblaTitle:'🧭 키블라 방향',settingsTitle:'⚙️ 설정',detect:'📍 내 위치 찾기',chooseCity:'또는 도시 선택',locating:'위치를 찾는 중…',locDenied:'위치 권한이 없습니다 — 아래에서 도시를 선택하세요.',yourPlace:'내 위치',nextPrayer:'다음 예배',inTime:'후',qiblaFrom:'키블라는 이 방향입니다',degrees:'도',fromNorth:'북쪽 기준',distance:'메카까지 거리',km:'km',compassHint:'휴대폰을 돌리면 화살표가 키블라를 가리킵니다. 나침반이 움직이지 않으면 도수를 보세요.',enableCompass:'나침반 켜기',darkMode:'🌙 다크 모드',fontSize:'🔠 글자 크기',language:'🌐 언어',method:'계산 방법',asrMethod:'아스르 시간',hanafi:'하나피',shafi:'샤피 / 말리키 / 한발리',audioLang:'🔊 음성 언어',audioNote:'음성은 휴대폰 자체 음성으로 재생되며 인터넷이 없어도 됩니다. 휴대폰에 없는 언어 음성은 재생되지 않습니다.',offlineNote:'설치 후 인터넷 없이도 모두 작동합니다.',prayers:{fajr:'파즈르',sunrise:'일출',dhuhr:'주흐르',asr:'아스르',maghrib:'마그립',isha:'이샤'},dirs:['북','북동','동','남동','남','남서','서','북서'],copied:'복사됨 ✓'}
};
const L=()=>LX[lang];
let view='home';
function refreshView(){
  if(view==='home'){current?render(current):home();}
  else if(view==='fav')favView();
  else if(view==='tasbeeh')tasbeehView();
  else if(view==='prayer')prayerView();
  else if(view==='qibla')qiblaView();
  else if(view==='settings')settingsView();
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
    <div class="actions">
      <button class="act fav-btn ${on?'on':''}" aria-label="${L().fav}">${on?'❤️':'🤍'}</button>
      <button class="act listen-btn">🔊 ${L().listen}</button>
      <button class="act share-btn">↗ ${L().share}</button>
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
    btn.onclick=()=>{if(n<target){n++;btn.textContent=n;bar.style.width=(n/target*100)+'%';if(navigator.vibrate)navigator.vibrate(15);if(n===target){btn.classList.add('done');btn.textContent='✓';if(navigator.vibrate)navigator.vibrate([60,40,60]);}}};
    card.querySelector('.reset').onclick=()=>{n=0;btn.textContent=0;btn.classList.remove('done');bar.style.width=0};
    const fav=card.querySelector('.fav-btn');
    fav.onclick=()=>{const on=toggleFav(card.dataset.id);fav.textContent=on?'❤️':'🤍';fav.classList.toggle('on',on);if(view==='fav'&&!on)favView();};
    card.querySelector('.share-btn').onclick=()=>shareItem(card.dataset.id);
    const lb=card.querySelector('.listen-btn');
    lb.onclick=()=>speakItem(card.dataset.id,lb);
  });
}
async function shareItem(id){
  const it=itemOf(id);if(!it)return;
  const text=locTitle(id,it)+'\n\n'+(it.a||'')+'\n\n'+(locText(id,it)||'')+'\n\n— Sunnah With Zaibi\nhttps://zaibimalik01.github.io/Sunnah-With-Zaibi/';
  if(navigator.share){try{await navigator.share({title:locTitle(id,it),text});return;}catch(e){if(e.name==='AbortError')return;}}
  window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank');
}
/* ---- audio (device TTS, offline-capable) ---- */
let speakingBtn=null,speakQueue=[],resumeTimer=null;
function stopSpeak(){try{speechSynthesis.cancel();}catch(e){} if(resumeTimer){clearInterval(resumeTimer);resumeTimer=null;} if(speakingBtn)speakingBtn.textContent='🔊 '+L().listen; speakingBtn=null; speakQueue=[];}
function speakItem(id,btn){
  const it=itemOf(id);if(!it)return;
  if(!('speechSynthesis' in window)){btn.textContent='🔇';setTimeout(()=>btn.textContent='🔊 '+L().listen,1500);return;}
  if(speakingBtn){const was=speakingBtn;stopSpeak();if(was===btn)return;}
  const audioLang=localStorage.getItem('swz-audio-lang')||lang;
  const tr=trOf(id);
  const transText=audioLang==='en'?(tr.ue||it.u):audioLang==='ko'?(tr.uk||it.u):it.u;
  const chunks=[];
  const split=(txt,code)=>{
    const clean=String(txt||'').replace(/[﴿﴾۝۞]/g,' ').replace(/\s+/g,' ').trim();
    if(!clean)return;
    const sentences=clean.split(/(?<=[.!?؟۔])\s+/);
    sentences.forEach(sent=>{
      let rest=sent.trim();
      while(rest.length>150){let cut=rest.lastIndexOf(' ',150);if(cut<60)cut=150;chunks.push([rest.slice(0,cut).trim(),code]);rest=rest.slice(cut).trim();}
      if(rest)chunks.push([rest,code]);
    });
  };
  split(it.a,'ar');
  split(transText,audioLang);
  if(!chunks.length)return;
  speakingBtn=btn;btn.textContent='⏹ '+L().stop;
  try{speechSynthesis.cancel();}catch(e){}
  const voices=speechSynthesis.getVoices()||[];
  const pick=code=>voices.find(v=>v.lang&&v.lang.toLowerCase().replace('_','-').startsWith(code));
  speakQueue=chunks.map(([txt,code],idx)=>{
    const u=new SpeechSynthesisUtterance(txt);
    u.lang=code==='ar'?'ar-SA':code==='ur'?'ur-PK':code==='ko'?'ko-KR':'en-US';
    const v=pick(code);if(v)u.voice=v;
    u.rate=code==='ar'?0.85:0.95;u.pitch=1;u.volume=1;
    if(idx===chunks.length-1){u.onend=()=>stopSpeak();u.onerror=()=>stopSpeak();}
    return u;
  });
  // Chrome Android bug: long speech pauses; resume periodically.
  resumeTimer=setInterval(()=>{try{if(speechSynthesis.speaking&&speechSynthesis.paused)speechSynthesis.resume();}catch(e){}},4000);
  speakQueue.forEach(u=>speechSynthesis.speak(u));
  try{speechSynthesis.resume();}catch(e){}
}
if('speechSynthesis' in window){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices();}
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
['Toronto, Canada',43.6532,-79.3832,'America/Toronto'],['Sydney, Australia',-33.8688,151.2093,'Australia/Sydney']];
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
    navigator.geolocation.getCurrentPosition(pos=>{
      const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
      localStorage.setItem('swz-place',JSON.stringify({
        name:pos.coords.latitude.toFixed(3)+', '+pos.coords.longitude.toFixed(3),
        lat:pos.coords.latitude,lng:pos.coords.longitude,tz}));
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
  const audioLang=localStorage.getItem('swz-audio-lang')||lang;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${L().settingsTitle}</h2><p>${L().offlineNote}</p></div>
  <div class="settings-box">
    <div class="set-row"><span>${L().language}</span>
      <span class="langbar inline"><button class="lang-btn" data-lang="ur">اردو</button><button class="lang-btn" data-lang="en">English</button><button class="lang-btn" data-lang="ko">한국어</button></span></div>
    <div class="set-row"><span>${L().darkMode}</span>
      <button class="cat ${dark?'active':''}" id="darkToggle">${dark?'ON':'OFF'}</button></div>
    <div class="set-row"><span>${L().fontSize}</span>
      <span><button class="cat" id="fontMinus">A−</button> <b>${Math.round(fs*100)}%</b> <button class="cat" id="fontPlus">A+</button></span></div>
    <div class="set-row"><span>${L().method}</span>
      <select id="methodSelect">${Object.keys(SWZ.METHODS).map(m=>`<option ${m===method?'selected':''}>${m}</option>`).join('')}</select></div>
    <div class="set-row"><span>${L().asrMethod}</span>
      <span><button class="cat ${asr===2?'active':''}" data-asr="2">${L().hanafi}</button>
      <button class="cat ${asr===1?'active':''}" data-asr="1">${L().shafi}</button></span></div>
    <div class="set-row"><span>${L().audioLang}</span>
      <select id="audioLangSelect">
        <option value="ur" ${audioLang==='ur'?'selected':''}>اردو</option>
        <option value="en" ${audioLang==='en'?'selected':''}>English</option>
        <option value="ko" ${audioLang==='ko'?'selected':''}>한국어</option>
      </select></div>
    <p class="place-note">${L().audioNote}</p>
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
  document.getElementById('audioLangSelect').onchange=e=>localStorage.setItem('swz-audio-lang',e.target.value);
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
  box.innerHTML=`<div class="reminder-card"><h3>${REMINDER_TITLE[lang]}</h3><p>${esc(r[lang])}</p>
  <button class="act" id="reminderTasbeeh">📿 ${L().menuTasbeeh.replace(/^📿 /,'')}</button></div>`;
  document.getElementById('reminderTasbeeh').onclick=tasbeehView;
}
/* ---- side menu drawer ---- */
function buildDrawer(){
  const box=document.getElementById('drawerItems');if(!box)return;
  const items=[
    ['home',L().menuHome],['quran',L().menuQuran],['hadith',L().menuHadith],
    ['duas',L().menuDuas],['history',L().menuHistory],['fav',L().menuFav],
    ['tasbeeh',L().menuTasbeeh],['prayer',L().menuPrayer],['qibla',L().menuQibla],
    ['settings',L().menuSettings]];
  box.innerHTML=items.map(([v,label])=>`<button class="drawer-item" data-v="${v}">${label}</button>`).join('');
  box.querySelectorAll('.drawer-item').forEach(b=>b.onclick=()=>{
    closeDrawer();
    const v=b.dataset.v;
    if(v==='home'){view='home';cat='all';home();}
    else if(v==='quran'){view='home';render('quran');}
    else if(v==='hadith'){view='home';cat='books';home();}
    else if(v==='duas'){view='home';cat='azkaar';home();}
    else if(v==='history'){view='home';cat='history';home();}
    else if(v==='fav')favView();
    else if(v==='tasbeeh')tasbeehView();
    else if(v==='prayer')prayerView();
    else if(v==='qibla')qiblaView();
    else if(v==='settings')settingsView();
  });
}
function openDrawer(){
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').hidden=false;
}
function closeDrawer(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawerOverlay').hidden=true;
}
document.getElementById('menuBtn').onclick=openDrawer;
document.getElementById('drawerClose').onclick=closeDrawer;
document.getElementById('drawerOverlay').onclick=closeDrawer;
applyPrefs();
buildDrawer();
applyLang();
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
