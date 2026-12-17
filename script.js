const tabs=document.getElementById('tabs'),main=document.getElementById('main');
document.getElementById('yr').textContent=new Date().getFullYear();
const keys=Object.keys(DATA);
tabs.innerHTML=keys.map((k,i)=>`<button class="tab${i==0?' active':''}" data-k="${k}">${DATA[k].icon} ${DATA[k].title}</button>`).join('');
function render(k){
  const s=DATA[k];
  main.innerHTML=`<div class="sec-head"><h2>${s.icon} ${s.title}</h2><p>${s.desc}</p></div>`+s.items.map((it,i)=>`
  <article class="card" style="animation-delay:${i*50}ms">
    <h3><span>${i+1}. ${it.n}</span><span class="badge">${it.c} martaba</span></h3>
    <p class="arabic">${it.a}</p>
    <p class="urdu"><b>Tarjuma:</b> ${it.u}</p>
    <div class="imp"><b>Fazeelat / Importance:</b> ${it.i}</div>
    <div class="counter">
      <button class="count-btn" data-c="${it.c}">0</button>
      <div class="bar"><i></i></div>
      <button class="reset">Reset</button>
    </div>
  </article>`).join('');
  main.querySelectorAll('.card').forEach(card=>{
    const btn=card.querySelector('.count-btn'),bar=card.querySelector('.bar i'),target=+btn.dataset.c;let n=0;
    btn.onclick=()=>{if(n<target){n++;btn.textContent=n;bar.style.width=(n/target*100)+'%';if(navigator.vibrate)navigator.vibrate(15);if(n===target){btn.classList.add('done');btn.textContent='✓';if(navigator.vibrate)navigator.vibrate([60,40,60]);}}};
    card.querySelector('.reset').onclick=()=>{n=0;btn.textContent=0;btn.classList.remove('done');bar.style.width=0};
  });
  window.scrollTo({top:0,behavior:'smooth'});
}
tabs.onclick=e=>{const b=e.target.closest('.tab');if(!b)return;tabs.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));b.classList.add('active');render(b.dataset.k)};
render(keys[0]);
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js');
