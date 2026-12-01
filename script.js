/* ============ DATE (de completat cu produsele și prețurile reale, în MDL) ============ */
const PRODUCTS = [
    {id:1,  name:'Dulciuri Bucuria',                   cat:'Dulciuri',        price:185, w:'500 g',  e:'🍬'},
    {id:2,  name:'Semințe de floarea soarelui prăjite',cat:'Gustări',         price:25,  w:'200 g',  e:'🌻'},
    {id:3,  name:'Dulceață și magiun',                 cat:'Dulciuri',        price:120, w:'350 g',  e:'🍓'},
    {id:4,  name:'Ceai din plante naturale',           cat:'Ceaiuri',         price:140, w:'100 g',  e:'🌿'},
    {id:5,  name:'Miere',                              cat:'Ingrediente',     price:235, w:'500 g',  e:'🍯'},
    {id:6,  name:'Nuci',                               cat:'Gustări',         price:150, w:'500 g',  e:'🌰'},
    {id:7,  name:'Mălai',                              cat:'Ingrediente',     price:60,  w:'1 kg',   e:'🌽'},
    {id:8,  name:'Fructe uscate',                      cat:'Gustări',         price:160, w:'400 g',  e:'🍑'},
    {id:9,  name:'Brânză de oi',                       cat:'Lactate & Carne', price:215, w:'400 g',  e:'🧀'},
    {id:10, name:'Murături și conserve',               cat:'Conserve',        price:150, w:'900 g',  e:'🥒'},
    {id:11, name:'Salam',                              cat:'Lactate & Carne', price:200, w:'500 g',  e:'🥓'},
    {id:12, name:'Carne',                              cat:'Lactate & Carne', price:350, w:'1 kg',   e:'🥩'},
    {id:13, name:'Ulei',                               cat:'Ingrediente',     price:50, w:'1 l',    e:'🫒'},
    {id:14, name:'Hrișcă',                             cat:'Ingrediente',     price:30,  w:'800 g',  e:'🌾'}
  ];
  
  const ZONES = {
    'Moldova':  {cities:['Chișinău','Bălți','Cahul','Orhei','Altă localitate'], cost:60,  free:1000, time:'1–2 zile'},
    'România':  {cities:['București','Iași','Cluj-Napoca','Timișoara','Altă localitate'], cost:160, free:1600, time:'2–4 zile'},
    'Italia':   {cities:['Roma','Milano','Torino','Altă localitate'], cost:300, free:2000, time:'5–8 zile'},
    'Germania': {cities:['Berlin','München','Frankfurt','Altă localitate'], cost:350, free:2000, time:'5–8 zile'},
    'Spania':   {cities:['Madrid','Barcelona','Valencia','Altă localitate'], cost:350, free:2000, time:'6–9 zile'}
  };
  
  /* Poze produse (folder images/). Dacă lipsește o poză, se afișează emoji-ul. */
  const IMG = {
    1:'images/dulciuri-bucuria.jpg',  2:'images/seminte-floarea-soarelui.jpg', 3:'images/dulceata-si-magiun.jpg',
    4:'images/ceai-plante-naturale.jpg', 5:'images/miere.jpg', 6:'images/nuci.jpg', 7:'images/malai.jpg',
    8:'images/fructe-uscate.jpg', 9:'images/branza-de-oi.jpg', 10:'images/murituri-conserve.jpg',
    11:'images/salam.jpg', 12:'images/carne.jpg', 13:'images/ulei.jpg', 14:'images/hrisca.jpg'
  };
  function thumb(p, cls){
    return `<div class="${cls}" aria-hidden="true"><img src="${IMG[p.id]}" alt="" loading="lazy" onerror="this.parentNode.textContent='${p.e}'"></div>`;
  }
  
  /* ============ STARE ============ */
  const $ = s => document.querySelector(s);
  const fmt = n => Math.round(n).toLocaleString('ro-RO') + ' MDL';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let cat = 'Toate';
  let q = '';
  let cart = loadJSON('dda_cart', {});
  
  function loadJSON(key, fallback){ try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch(e){ return fallback; } }
  function saveJSON(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){} }
  function saveCart(){ saveJSON('dda_cart', cart); }
  function count(){ return Object.values(cart).reduce((a,b)=>a+b,0); }
  function subtotal(){
    return Object.entries(cart).reduce((s,[id,n]) => {
      const p = PRODUCTS.find(x => x.id == id);
      return p ? s + p.price * n : s;
    }, 0);
  }
  
  /* ============ RANDARE ============ */
  function renderChips(){
    const cats = ['Toate', ...new Set(PRODUCTS.map(p => p.cat))];
    $('#chips').innerHTML = cats.map(c =>
      `<button class="chip ${c === cat ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  }
  
  function renderProducts(){
    const term = q.trim().toLowerCase();
    const list = PRODUCTS.filter(p =>
      (cat === 'Toate' || p.cat === cat) &&
      p.name.toLowerCase().includes(term));
    $('#grid').innerHTML = list.length ? list.map(p => `
      <article class="card">
        ${thumb(p, 'emoji')}
        <h3>${esc(p.name)}</h3>
        <div class="row">
          <span class="price">${fmt(p.price)}</span>
          <button class="add" data-add="${p.id}">+ Adaugă</button>
        </div>
      </article>`).join('')
      : '<div class="empty">Nu am găsit produse pentru căutarea ta.</div>';
  }
  
  function renderZones(){
    $('#zoneBody').innerHTML = Object.entries(ZONES).map(([c, z]) => `
      <tr>
        <td><strong>${esc(c)}</strong></td>
        <td>${z.cities.filter(x => !x.startsWith('Altă')).join(', ')}</td>
        <td>${fmt(z.cost)}</td>
        <td>${fmt(z.free)}</td>
        <td>${z.time}</td>
      </tr>`).join('');
  }
  
  function renderCart(){
    const ids = Object.keys(cart);
    $('#toCheckout').disabled = !ids.length;
    if (!ids.length){
      $('#cartItems').innerHTML = '<p class="meta">Coșul este gol. Adaugă câteva produse din catalog 🙂</p>';
      $('#totals').innerHTML = '';
      return;
    }
    $('#cartItems').innerHTML = ids.map(id => {
      const p = PRODUCTS.find(x => x.id == id);
      return `
      <div class="line">
        ${thumb(p, 'thumb')}
        <div class="info2"><strong>${esc(p.name)}</strong><div class="meta">${fmt(p.price)} / buc.</div></div>
        <div class="qty">
          <button data-q="${id}" data-d="-1" aria-label="Scade">−</button>
          <span>${cart[id]}</span>
          <button data-q="${id}" data-d="1" aria-label="Crește">+</button>
        </div>
      </div>`;
    }).join('');
    $('#totals').innerHTML = `<div><span>Subtotal</span><strong>${fmt(subtotal())}</strong></div>
      <div class="meta">Livrarea se calculează la pasul următor.</div>`;
  }
  
  function renderSummary(){
    const c = $('#fCountry').value;
    const sub = subtotal();
    const ship = c ? (sub >= ZONES[c].free ? 0 : ZONES[c].cost) : 0;
    $('#sumBox').innerHTML = `
      <div><span>Produse</span><span>${fmt(sub)}</span></div>
      <div><span>Livrare</span><span>${c ? (ship ? fmt(ship) : 'Gratuită') : '–'}</span></div>
      <div class="tot"><span>Total</span><span>${fmt(sub + ship)}</span></div>
      <div class="meta">${c ? `Timp estimat: ${ZONES[c].time}` : 'Alege țara pentru costul livrării'}</div>`;
  }
  
  function fillCountries(){
    $('#fCountry').innerHTML = '<option value="">Alege țara</option>' +
      Object.keys(ZONES).map(c => `<option>${esc(c)}</option>`).join('');
    $('#fCity').innerHTML = '<option value="">Alege mai întâi țara</option>';
  }
  
  function renderOrders(){
    const orders = loadJSON('dda_orders', []);
    $('#ordersList').innerHTML = orders.length ? orders.map(o => `
      <div class="box" style="margin-bottom:10px;padding:14px">
        <strong>Comanda #${esc(o.id)}</strong>
        <div class="meta">${esc(o.date)} · ${esc(o.status)}</div>
        <ul style="margin:8px 0;padding-left:18px">
          ${o.items.map(i => `<li>${esc(i.name)} × ${i.qty} – ${fmt(i.price * i.qty)}</li>`).join('')}
        </ul>
        <div>Livrare: ${esc(o.ship ? fmt(o.ship) : 'Gratuită')} · <strong>Total: ${fmt(o.total)}</strong></div>
        <div class="meta">${esc(o.oras)}, ${esc(o.tara)} · ${esc(o.plata)}</div>
      </div>`).join('')
      : '<p class="meta">Nu ai trimis încă nicio comandă.</p>';
  }
  
  /* ============ ACȚIUNI ============ */
  function updateCount(){ $('#cartCount').textContent = count(); }
  
  function addToCart(id){
    cart[id] = (cart[id] || 0) + 1;
    saveCart(); updateCount();
    toast('Produs adăugat în coș ✓');
  }
  
  function changeQty(id, d){
    cart[id] = (cart[id] || 0) + d;
    if (cart[id] <= 0) delete cart[id];
    saveCart(); updateCount(); renderCart();
  }
  
  let toastTimer;
  function toast(msg){
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
  }
  
  function openOv(id){ $(id).classList.add('open'); }
  function closeAll(){ document.querySelectorAll('.overlay').forEach(o => o.classList.remove('open')); }
  
  /* ============ EVENIMENTE ============ */
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.dataset.cat !== undefined){ cat = t.dataset.cat; renderChips(); renderProducts(); }
    else if (t.dataset.add){ addToCart(+t.dataset.add); }
    else if (t.dataset.q){ changeQty(+t.dataset.q, +t.dataset.d); }
    else if (t.dataset.close !== undefined || t.classList.contains('overlay')){ closeAll(); }
  });
  
  ['#search', '#searchProd'].forEach(sel => {
    $(sel).addEventListener('input', e => {
      q = e.target.value;
      ['#search', '#searchProd'].forEach(s => { if ($(s) !== e.target) $(s).value = q; });
      renderProducts();
    });
  });
  
  $('#cartBtn').addEventListener('click', () => { renderCart(); openOv('#cartOv'); });
  
  $('#ordersLink').addEventListener('click', e => {
    e.preventDefault();
    renderOrders();
    openOv('#ordersOv');
  });
  
  $('#toCheckout').addEventListener('click', () => {
    closeAll();
    fillCountries();
    renderSummary();
    openOv('#checkoutOv');
  });
  
  $('#fCountry').addEventListener('change', e => {
    const c = e.target.value;
    $('#fCity').innerHTML = c
      ? '<option value="">Alege orașul</option>' + ZONES[c].cities.map(x => `<option>${esc(x)}</option>`).join('')
      : '<option value="">Alege mai întâi țara</option>';
    renderSummary();
  });
  
  $('#orderForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()){
      f.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(f));
    const sub = subtotal();
    const ship = sub >= ZONES[data.tara].free ? 0 : ZONES[data.tara].cost;
    const id = 'DA-' + Date.now().toString(36).toUpperCase().slice(-6);
    const order = {
      id,
      date: new Date().toLocaleString('ro-RO'),
      status: 'În așteptare',
      items: Object.entries(cart).map(([pid, n]) => {
        const p = PRODUCTS.find(x => x.id == pid);
        return {name: p.name, qty: n, price: p.price};
      }),
      ship,
      total: sub + ship,
      tara: data.tara,
      oras: data.oras,
      adresa: data.adresa,
      plata: data.plata
    };
    // Aici se conectează backend-ul / serviciul de email pentru trimiterea comenzii.
    saveJSON('dda_orders', [order, ...loadJSON('dda_orders', [])]);
    cart = {}; saveCart(); updateCount();
    f.reset();
    closeAll();
    $('#doneText').textContent =
      `Comanda #${id} a fost primită. Te contactăm la ${data.telefon} sau ${data.email} pentru confirmare.`;
    openOv('#doneOv');
  });
  
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  
  /* ============ INIT ============ */
  renderChips();
  renderProducts();
  renderZones();
  updateCount();
  fillCountries();