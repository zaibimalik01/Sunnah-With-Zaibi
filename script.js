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
function fTitle(k){const u=uiPack();if(!isBaseLang()&&u['f_'+k])return u['f_'+k];return lang==='ur'||!F[k]?DATA[k].title:(F[k][lang]||F[k].en)[0]}
function fDesc(k){return lang==='ur'||!F[k]?DATA[k].desc:(F[k][lang]||F[k].en)[1]}
function applyLang(){
  document.documentElement.lang=selLang;
  document.documentElement.dir=langInfo()[3];
  document.body.classList.toggle('ltr',langInfo()[3]!=='rtl');
  document.querySelectorAll('.lang-select-label').forEach(el=>el.textContent=(uiPack().selectLanguage||'Select Language')+': '+langInfo()[1]);
  document.querySelectorAll('.lang-btn').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
  const tag=document.getElementById('tagu');if(tag)tag.textContent=t().tag;
  const by=document.getElementById('byline');if(by)by.innerHTML=esc(t().by)+' <b>'+esc(ownerName())+'</b>';
  const db=document.getElementById('drawerBy');if(db)db.textContent=esc(t().by)+' '+ownerName();
  const cp=document.getElementById('copyLine');
  /* Footer lines hamesha English, har language mein (Malik ka hukm, change na karo) */
  if(cp){cp.setAttribute('dir','ltr');cp.innerHTML='© '+new Date().getFullYear()+' Sunnah With Zaibi. All rights reserved.<br>Made with ❤️ by <b>Malik Zada</b>';}
}
document.querySelectorAll('.lang-btn').forEach(b=>b.onclick=()=>setLanguage(b.dataset.lang));
const AYAT=[[2,255],[13,28],[94,6],[65,3],[40,60],[14,7],[2,152]];
const QKEY={ur:['urdu_junagarhi','Muhammad Junagarhi, v1.1.3'],en:['english_rwwad','Rowwad Translation Center, v1.0.22'],ko:['korean_rwwad','Rowwad Translation Center, v1.0.11']};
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
  let sh=document.getElementById('langSheet');if(!sh)return;sh.hidden=false;
  const list=document.getElementById('langList'),inp=document.getElementById('langSearch');
  const render=q=>{
    const items=(window.SWZ_LANGS||[]).filter(x=>!q||x[1].toLowerCase().includes(q)||x[2].toLowerCase().includes(q)||x[0].includes(q));
    list.innerHTML=items.map(x=>`<button class="lang-item ${x[0]===selLang?'active':''}" data-code="${x[0]}"><b>${esc(x[1])}</b><small>${esc(x[2])}${x[4]?' · 📖 Quran':''}</small></button>`).join('');
    list.querySelectorAll('.lang-item').forEach(b=>b.onclick=()=>setLanguage(b.dataset.code));
  };
  inp.value='';inp.placeholder=(uiPack().searchLanguage||'Search language')+'…';render('');inp.oninput=()=>render(inp.value.trim().toLowerCase());
  setTimeout(()=>inp.focus(),50);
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
    const j=await r.json(),res=j.result;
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
const APP_URL='https://zaibimalik01.github.io/Sunnah-With-Zaibi/';
function shareTextOf(id,it){return locTitle(id,it)+'\n\n'+(it.a||'')+'\n\n'+(locText(id,it)||'')+'\n\n— Sunnah With Zaibi\n'+APP_URL;}
/* Share sheet: native share (all installed apps incl. Instagram/TikTok) + platform buttons */
function openShareSheet(title,text,file,imgUrl){
  closeShareSheet();
  const note=lang==='ur'?'Instagram اور TikTok کے لیے پہلا بڑا بٹن دبائیں، موبائل کی شیئر لسٹ میں تمام ایپس آئیں گی۔ تصویر وہاں سے بھیجیں۔':lang==='ko'?'Instagram과 TikTok은 첫 번째 큰 버튼을 누르세요. 휴대폰 공유 목록에 모든 앱이 나타납니다.':'For Instagram & TikTok tap the first big button — your phone share list shows all installed apps. Send the picture there.';
  const head=lang==='ur'?'کہاں شیئر کریں؟':lang==='ko'?'어디에 공유할까요?':'Share to';
  const allApps=lang==='ur'?'📲 تمام ایپس (Instagram, TikTok سمیت)':lang==='ko'?'📲 모든 앱 (Instagram, TikTok 포함)':'📲 All Apps (incl. Instagram & TikTok)';
  const cp=lang==='ur'?'🔗 لنک کاپی کریں':lang==='ko'?'🔗 링크 복사':'🔗 Copy Link';
  const close=lang==='ur'?'بند کریں':lang==='ko'?'닫기':'Close';
  const enc=encodeURIComponent(text),encUrl=encodeURIComponent(APP_URL),encTitle=encodeURIComponent(title);
  const ov=document.createElement('div');ov.className='share-overlay';ov.id='shareOverlay';
  ov.innerHTML=`<div class="share-sheet" role="dialog" aria-label="${head}">
    <h3>↗ ${head}</h3>
    ${imgUrl?`<img class="share-preview" src="${imgUrl}" alt="Sunnah With Zaibi">`:''}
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
    `<p class="drawer-foot">Sunnah With Zaibi<br><b>${esc(ownerName())}</b> · ${hijriHTML(new Date())}</p>`;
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
  let extra=off;
  const now=new Date();
  if(date.getFullYear()===now.getFullYear()&&date.getMonth()===now.getMonth()&&date.getDate()===now.getDate()&&maghribPassed(now))extra+=1;
  const d=new Date(date.getTime()+extra*864e5);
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
      document.fonts.load('700 54px Georgia','SUNNAH WITH ZAIBI')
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
  x.fillText('☪ SUNNAH WITH ZAIBI',540,145);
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
  x.fillText('zaibimalik01.github.io/Sunnah-With-Zaibi',540,1352);
  x.font='30px Georgia,serif';x.fillStyle='#fdf8ec';
  x.fillText('by Malik Zada',540,1396);
  x.fillStyle='#f6d365';
  const partnerLine='🤝 In partnership with IslamHouse.com · QuranEnc.com · HadeethEnc.com';
  let pSize=27;x.font='bold '+pSize+'px Georgia,serif';
  while(x.measureText(partnerLine).width>940&&pSize>16){pSize--;x.font='bold '+pSize+'px Georgia,serif';}
  x.fillText(partnerLine,540,1436);
  return new Promise(res=>c.toBlob(blob=>{
    if(!blob){res(null);return;}
    res({file:new File([blob],'Sunnah-With-Zaibi.png',{type:'image/png'}),url:URL.createObjectURL(blob)});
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
 ko:{surah:'수라별',para:'파라(주즈)별',ayat:'아야',paraWord:'파라',search:'수라 검색…',src:'출처: QuranEnc.com — 한국어 Rowwad v1.0.11, 각주 포함.',last:'마지막 읽은 곳',ramadanCal:'🌙 라마단 달력 — 세흐리와 이프타르',sehriEnd:'세흐리 종료 (파즈르)',iftar:'이프타르 (마그립)',day:'라마단',note:'시간은 내 위치 기준입니다. 세흐리는 파즈르 전에 마치고, 이프타르는 마그립입니다.'}};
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
    ur:{t:'Sunnah With Zaibi انسٹال کریں',s:'قرآن، حدیث اور دعائیں موبائل پر، بغیر انٹرنیٹ بھی',b:'انسٹال کریں',hint:'Chrome کے مینو (⋮) سے ”Install app“ دبائیں',ios:'Share بٹن سے ”Add to Home Screen“ دبائیں'},
    en:{t:'Install Sunnah With Zaibi',s:'Quran, Hadith & Duas on your phone, works offline',b:'Install',hint:'Tap Chrome menu (⋮) and choose “Install app”',ios:'Tap Share, then “Add to Home Screen”'},
    ko:{t:'Sunnah With Zaibi 설치',s:'휴대폰에서 꾸란, 하디스, 두아를 오프라인으로',b:'설치',hint:'Chrome 메뉴(⋮)에서 “앱 설치”를 누르세요',ios:'공유 버튼에서 “홈 화면에 추가”를 누르세요'}
  };
  function hide(){const el=document.getElementById('installPop');if(el)el.remove();shown=false;}
  function show(){
    if(shown||isStandalone()||gone())return;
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
   ur:{h:'ہمارے بارے میں',p:['Sunnah With Zaibi ایک مفت اسلامی ایپ ہے جو ملک زادہ نے بنائی ہے، تاکہ ہر مسلمان اور اسلام سیکھنے والا قرآن، صحیح حدیث اور مسنون دعائیں آسانی سے پڑھ سکے۔','اس ایپ میں پورا قرآن مجید زبر زیر پیش اور ترجمے کے ساتھ، حدیث کی کتابیں حوالے کے ساتھ، صبح شام کے اذکار، سیرت، انبیاء کی کہانیاں، بچوں کے لیے مواد اور اسلام کا سادہ تعارف شامل ہے۔ ایپ کئی زبانوں میں ہے اور آف لائن بھی چلتی ہے۔','ہمارا مقصد صرف اللہ کی رضا اور لوگوں تک صحیح دینی علم پہنچانا ہے۔ ہر حدیث اور دعا کے ساتھ اس کا حوالہ دیا گیا ہے تاکہ پڑھنے والا خود بھی تحقیق کر سکے۔','یہ ایپ IslamHouse.com، QuranEnc.com اور HadeethEnc.com کی شراکت سے ان کے مستند مواد سے فائدہ اٹھاتی ہے۔ اللہ اس کوشش کو قبول فرمائے اور پڑھنے والوں کے لیے نفع کا ذریعہ بنائے۔ آمین۔']},
   en:{h:'About Us',p:['Sunnah With Zaibi is a free Islamic app made by Malik Zada, so every Muslim and every seeker can easily read the Quran, authentic Hadith and Prophetic duas.','The app contains the complete Quran with diacritics and translation, Hadith books with references, morning and evening azkaar, Seerah, stories of the Prophets, content for children and a simple introduction to Islam. It works in many languages and offline.','Our only aim is the pleasure of Allah and spreading authentic knowledge. Every hadith and dua carries its reference so readers can verify it themselves.','This app benefits from the authentic content of IslamHouse.com, QuranEnc.com and HadeethEnc.com, in partnership with them. May Allah accept this effort and make it beneficial for every reader. Ameen.']},
   ko:{h:'소개',p:['Sunnah With Zaibi는 말릭 자다가 만든 무료 이슬람 앱으로, 모든 무슬림과 배우고자 하는 사람이 꾸란, 정통 하디스, 예언자의 두아를 쉽게 읽을 수 있도록 했습니다.','앱에는 발음 기호와 번역이 있는 꾸란 전체, 출처가 있는 하디스 책, 아침저녁 아즈카르, 시라, 예언자들의 이야기, 어린이 콘텐츠와 이슬람 소개가 들어 있습니다. 여러 언어로 오프라인에서도 사용할 수 있습니다.','우리의 목적은 오직 알라의 기쁨과 정통 지식을 전하는 것입니다. 모든 하디스와 두아에는 출처가 있어 직접 확인할 수 있습니다.','이 앱은 IslamHouse.com, QuranEnc.com, HadeethEnc.com과의 파트너십으로 그 정통 콘텐츠를 활용합니다. 알라께서 이 노력을 받아 주시고 모든 독자에게 유익하게 하시기를 바랍니다. 아민.']}};
  const a=A[lang]||A.en;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>🕌 ${a.h}</h2><p>Sunnah With Zaibi</p></div>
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
    ur:['Sunnah With Zaibi ایپ کا نام، ڈیزائن، ترتیب اور اس میں لکھا گیا مواد ملک زادہ کا ہے۔ براہ کرم ایپ یا اس کے مواد کو کاپی کر کے اپنے نام سے شائع نہ کریں۔','قرآن مجید، حدیث اور دعاؤں کا مستند مواد IslamHouse.com، QuranEnc.com اور HadeethEnc.com کی شراکت سے شامل ہے۔ جہاں بھی یہ مواد استعمال کریں، ماخذ کا نام واضح لکھنا لازمی ہے۔','ایک دعا یا حدیث کی تصویر source کے ساتھ شیئر کرنا جائز اور صدقہ جاریہ ہے، لیکن پوری ایپ، اس کا ڈیزائن یا بڑا حصہ بغیر اجازت نقل کرنا منع ہے۔','اگر کہیں غلطی نظر آئے یا اجازت چاہیے ہو تو ای میل کریں: sunnahwithzaibi@gmail.com'],
    en:['The name, design, arrangement and written content of the Sunnah With Zaibi app belong to Malik Zada. Please do not copy the app or its content and publish it under another name.','Authentic Quran, Hadith and dua content is included in partnership with IslamHouse.com, QuranEnc.com and HadeethEnc.com. Wherever you use this content, clearly naming the source is required.','Sharing a single dua or hadith picture with its source is welcome and a continuing charity, but copying the whole app, its design or large parts of it without permission is not allowed.','Found an error, or need permission? Email: sunnahwithzaibi@gmail.com'],
    ko:['Sunnah With Zaibi 앱의 이름, 디자인, 구성과 작성 콘텐츠는 말릭 자다의 것입니다. 앱이나 콘텐츠를 복사해 다른 이름으로 게시하지 마세요.','꾸란, 하디스, 두아의 정통 콘텐츠는 IslamHouse.com, QuranEnc.com, HadeethEnc.com과의 파트너십으로 포함되어 있습니다. 사용할 때는 출처를 분명히 밝혀야 합니다.','출처와 함께 두아나 하디스 그림 하나를 공유하는 것은 환영하지만, 허락 없이 앱 전체나 디자인을 복사하는 것은 허용되지 않습니다.','오류 발견 또는 허락 요청: sunnahwithzaibi@gmail.com']}};
  const p=P[kind],a=p[lang]||p.en;
  main.innerHTML=`<button class="back" id="back">${t().back}</button>
  <div class="sec-head"><h2>${kind==='privacy'?'🔒':'©'} ${p.h[lang]||p.h.en}</h2><p>Sunnah With Zaibi</p></div>
  <article class="card">${a.map(x=>`<p class="${lang==='ur'?'urdu':'daily-tr'}" style="margin-bottom:14px">${esc(x)}</p>`).join('')}
  <p class="partner">🤝 In partnership with IslamHouse.com · QuranEnc.com · HadeethEnc.com</p>
  <p class="copy" dir="ltr">© ${new Date().getFullYear()} Sunnah With Zaibi. All rights reserved.<br>Made with ❤️ by <b>Malik Zada</b></p></article>`;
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
  if(name.length<2){msg.textContent='Baraye meharbani apna naam likhein.';msg.classList.add('err');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg.textContent='Baraye meharbani sahi email likhein.';msg.classList.add('err');return;}
  btn.disabled=true;btn.textContent='Subscribing…';msg.textContent='';
  try{
   const r=await fetch(URL,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({name:name,email:email,language:(typeof lang!=='undefined'?lang:'en'),source:'sunnah-with-zaibi-app'})});
   if(r.ok||r.status===409){msg.textContent='Jazakumullah khairan! Aap mailing list mein subscribe ho gaye hain. Rozana ki ayat aur hadees email par milegi, In shaa Allah.';msg.classList.add('ok');form.reset();}
   else{msg.textContent='Abhi subscribe nahi ho saka. Thodi der baad dobara koshish karein.';msg.classList.add('err');}
  }catch(_){msg.textContent='Internet connection check kar ke dobara koshish karein.';msg.classList.add('err');}
  btn.disabled=false;btn.textContent='Subscribe';
 });
})();
