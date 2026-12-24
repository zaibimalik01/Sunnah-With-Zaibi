const main=document.getElementById('main');
document.getElementById('yr').textContent=new Date().getFullYear();
const keys=Object.keys(DATA);
let lang=localStorage.getItem('swz-lang')||'ur';
if(!['ur','en','ko'].includes(lang))lang='ur';
let current=null,cat='all';
const UI={
ur:{dir:'rtl',folders:'📁 اذکار کے فولڈر',hint:'کسی فولڈر پر کلک کریں، اس کی دعائیں کھل جائیں گی',duas:'دعائیں',back:'← واپس فولڈر',times:'مرتبہ',tarjuma:'ترجمہ:',fazeelat:'فضیلت / اہمیت:',reset:'دوبارہ',readMore:'مزید پڑھیں ▼',readLess:'کم دکھائیں ▲',tag:'“خبردار! اللہ کے ذکر سے ہی دلوں کو سکون ملتا ہے۔” (الرعد: 28)',by:'از',dailyAyah:'📖 آج کی آیت',dailyHadith:'📜 آج کی حدیث',loading:'لوڈ ہو رہا ہے…',offline:'انٹرنیٹ نہیں ہے — آف لائن دعائیں نیچے موجود ہیں۔',fallback:'نوٹ: اس دعا کا ترجمہ فی الحال اردو میں ہے۔',cats:{all:'سب',azkaar:'اذکار و دعائیں',books:'کتبِ حدیث',history:'تاریخ و سیرت'}},
en:{dir:'ltr',folders:'📁 Dua Folders',hint:'Tap a folder to open its duas',duas:'duas',back:'← Back to Folders',times:'times',tarjuma:'Translation (Urdu):',fazeelat:'Virtue / Importance (Urdu):',reset:'Reset',readMore:'Read More ▼',readLess:'Show Less ▲',tag:'“Verily, in the remembrance of Allah do hearts find rest.” (Ar-Ra‘d: 28)',by:'by',dailyAyah:'📖 Ayah of the Day',dailyHadith:'📜 Hadith of the Day',loading:'Loading…',offline:'No internet — the offline duas below still work.',fallback:'Note: this dua’s translation is currently in Urdu.',cats:{all:'All',azkaar:'Azkaar & Duas',books:'Hadith Books',history:'History & Seerah'}},
ko:{dir:'ltr',folders:'📁 두아 폴더',hint:'폴더를 눌러 두아를 열어 보세요',duas:'개의 두아',back:'← 폴더로 돌아가기',times:'회',tarjuma:'번역 (우르두어):',fazeelat:'덕목 / 중요성 (우르두어):',reset:'초기화',readMore:'더 읽기 ▼',readLess:'접기 ▲',tag:'“실로 알라를 기억함으로써 마음이 평안을 얻느니라.” (아르라드: 28)',by:'제작',dailyAyah:'📖 오늘의 아야',dailyHadith:'📜 오늘의 하디스',loading:'불러오는 중…',offline:'인터넷이 없습니다 — 아래 오프라인 두아는 그대로 사용할 수 있습니다.',fallback:'참고: 이 두아의 번역은 현재 우르두어로 제공됩니다.',cats:{all:'전체',azkaar:'아즈카르와 두아',books:'하디스 책',history:'역사와 시라'}}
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
document.querySelectorAll('.lang-btn').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('swz-lang',lang);applyLang();current?render(current):home();});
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
  daily();
  window.scrollTo({top:0,behavior:'smooth'});
}
function render(k){
  current=k;
  const s=DATA[k];
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${s.icon} ${esc(fTitle(k))}</h2><p>${esc(fDesc(k))}</p></div>`+s.items.map((it,i)=>`
  <article class="card" style="animation-delay:${i*50}ms">
    <h3><span>${i+1}. ${esc(it.n)}</span><span class="badge">${it.c} ${t().times}</span></h3>
    <p class="arabic">${it.full?collapsible(it.full,260,true):collapsible(it.a,260)}</p>
    ${lang!=='ur'?`<p class="fallback">${t().fallback}</p>`:''}
    <p class="urdu"><b>${t().tarjuma}</b> ${collapsible(it.u,340)}</p>
    <div class="imp"><b>${t().fazeelat}</b> ${collapsible(it.i,240)}</div>
    <div class="counter">
      <button class="count-btn" data-c="${it.c}">0</button>
      <div class="bar"><i></i></div>
      <button class="reset">${t().reset}</button>
    </div>
  </article>`).join('');
  document.getElementById('back').onclick=home;
  main.querySelectorAll('.card').forEach(card=>{
    const btn=card.querySelector('.count-btn'),bar=card.querySelector('.bar i'),target=+btn.dataset.c;let n=0;
    btn.onclick=()=>{if(n<target){n++;btn.textContent=n;bar.style.width=(n/target*100)+'%';if(navigator.vibrate)navigator.vibrate(15);if(n===target){btn.classList.add('done');btn.textContent='✓';if(navigator.vibrate)navigator.vibrate([60,40,60]);}}};
    card.querySelector('.reset').onclick=()=>{n=0;btn.textContent=0;btn.classList.remove('done');bar.style.width=0};
  });
  window.scrollTo({top:0,behavior:'smooth'});
}
applyLang();
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
