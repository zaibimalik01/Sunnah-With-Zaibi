const main=document.getElementById('main');
document.getElementById('yr').textContent=new Date().getFullYear();
const keys=Object.keys(DATA);
function home(){
  main.innerHTML=`<div class="sec-head"><h2>📁 Azkaar ke Folder</h2><p>Kisi folder par click karein, us ki duayein khul jayengi</p></div>
  <div class="folders">`+keys.map((k,i)=>{const s=DATA[k];return `
    <button class="folder" data-k="${k}" style="animation-delay:${i*60}ms">
      <span class="ficon">${s.icon}</span>
      <b>${s.title}</b>
      <small>${s.items.length} duayein</small>
      <span class="fdesc">${s.desc}</span>
    </button>`}).join('')+`</div>`;
  main.querySelectorAll('.folder').forEach(f=>f.onclick=()=>render(f.dataset.k));
  window.scrollTo({top:0,behavior:'smooth'});
}
function render(k){
  const s=DATA[k];
  main.innerHTML=`<button class="back" id="back">← Wapas Folder</button>
  <div class="sec-head"><h2>${s.icon} ${s.title}</h2><p>${s.desc}</p></div>`+s.items.map((it,i)=>`
  <article class="card" style="animation-delay:${i*50}ms">
    <h3><span>${i+1}. ${it.n}</span><span class="badge">${it.c} martaba</span></h3>
    <p class="arabic">${it.a}</p>
    ${it.full?`<button class="read-more" type="button">Read More / مزید پڑھیں ▼</button>
    <div class="full-surah" hidden>${it.full.split('\n').map(line=>line?`<p class="arabic full-line">${line}</p>`:'<div class="full-gap"></div>').join('')}</div>`:''}
    <p class="urdu"><b>Tarjuma:</b> ${it.u}</p>
    <div class="imp"><b>Fazeelat / Importance:</b> ${it.i}</div>
    <div class="counter">
      <button class="count-btn" data-c="${it.c}">0</button>
      <div class="bar"><i></i></div>
      <button class="reset">Reset</button>
    </div>
  </article>`).join('');
  document.getElementById('back').onclick=home;
  main.querySelectorAll('.card').forEach(card=>{
    const btn=card.querySelector('.count-btn'),bar=card.querySelector('.bar i'),target=+btn.dataset.c;let n=0;
    btn.onclick=()=>{if(n<target){n++;btn.textContent=n;bar.style.width=(n/target*100)+'%';if(navigator.vibrate)navigator.vibrate(15);if(n===target){btn.classList.add('done');btn.textContent='✓';if(navigator.vibrate)navigator.vibrate([60,40,60]);}}};
    card.querySelector('.reset').onclick=()=>{n=0;btn.textContent=0;btn.classList.remove('done');bar.style.width=0};
    const rm=card.querySelector('.read-more');
    if(rm){const full=card.querySelector('.full-surah');rm.onclick=()=>{const open=full.hidden;full.hidden=!open;rm.textContent=open?'Read Less / بند کریں ▲':'Read More / مزید پڑھیں ▼';rm.classList.toggle('open',open);};}
  });
  window.scrollTo({top:0,behavior:'smooth'});
}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
