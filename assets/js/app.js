\
/* Images en ligne (Picsum seed): URLs stables et légères */
const menuData = {
  jus: [
    { id: 'J01', name: 'Jus d’Ananas', price: 5000, img: 'https://picsum.photos/seed/jus-ananas/800/600' },
    { id: 'J02', name: 'Jus de Mangue', price: 5500, img: 'https://picsum.photos/seed/jus-mangue/800/600' },
    { id: 'J03', name: 'Orange & Gingembre', price: 6000, img: 'https://picsum.photos/seed/jus-orange/800/600' },
  ],
  plats: [
    { id: 'P01', name: 'Poulet braisé + Frites', price: 18000, img: 'https://picsum.photos/seed/poulet/800/600' },
    { id: 'P02', name: 'Saka-saka + Poisson', price: 16000, img: 'https://picsum.photos/seed/saka/800/600' },
    { id: 'P03', name: 'Riz sauté spécial', price: 14000, img: 'https://picsum.photos/seed/riz/800/600' },
  ],
  desserts: [
    { id: 'D01', name: 'Tarte aux fruits', price: 8000, img: 'https://picsum.photos/seed/tarte/800/600' },
    { id: 'D02', name: 'Crêpes chocolat', price: 7000, img: 'https://picsum.photos/seed/crepes/800/600' },
  ]
};

const CART_KEY = 'tatajouice_cart_v2';

function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) ?? []; } catch { return []; } }
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartBadge(); }
function addToCart(it){ const c=getCart(); const f=c.find(x=>x.id===it.id); if(f) f.qty+=1; else c.push({...it, qty:1}); saveCart(c); toast(`Ajouté: ${it.name}`); }
function removeFromCart(id){ saveCart(getCart().filter(x=>x.id!==id)); }
function setQty(id,qty){ const c=getCart(); const it=c.find(x=>x.id===id); if(it){ it.qty=Math.max(1, qty|0); saveCart(c);} }
function formatCDF(v){ return v.toLocaleString('fr-CD'); }

function updateCartBadge(){
  const b=document.getElementById('cart-count-badge'); if(!b) return;
  const t=getCart().reduce((s,x)=>s+x.qty,0); b.textContent=t; b.classList.toggle('d-none', t===0);
}
function toast(m){ const d=document.createElement('div'); d.className='position-fixed top-0 start-50 translate-middle-x mt-3 alert alert-success shadow'; d.style.zIndex=1080; d.textContent=m; document.body.appendChild(d); setTimeout(()=>d.remove(),1800); }

function renderMenuGrid(){
  const sections=[['jus','grid-jus'],['plats','grid-plats'],['desserts','grid-desserts']];
  for(const [key,gridId] of sections){
    const grid=document.getElementById(gridId); if(!grid) continue; grid.innerHTML='';
    menuData[key].forEach(item=>{
      const col=document.createElement('div'); col.className='col-sm-6 col-md-4';
      col.innerHTML=`<div class="card card-glass h-100">
        <img src="${item.img}" class="card-img-top" alt="${item.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${item.name}</h5>
          <p class="card-text fw-semibold text-secondary mb-4">${formatCDF(item.price)} CDF</p>
          <button class="btn btn-primary mt-auto" data-id="${item.id}"><i class="bi bi-plus-circle"></i> Ajouter</button>
        </div>
      </div>`;
      grid.appendChild(col);
    });
  }
  document.querySelectorAll('[data-id]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const id=btn.getAttribute('data-id');
      const it=Object.values(menuData).flat().find(x=>x.id===id);
      if(it) addToCart(it);
    });
  });
}

function renderCartPage(){
  const list=document.getElementById('cart-list');
  const empty=document.getElementById('cart-empty');
  const totalEl=document.getElementById('cart-total');
  const clearBtn=document.getElementById('btn-clear-cart');
  if(!list||!empty||!totalEl) return;

  function refresh(){
    const cart=getCart(); list.innerHTML='';
    if(cart.length===0){ empty.classList.remove('d-none'); totalEl.textContent='0'; return; }
    empty.classList.add('d-none');
    let total=0;
    cart.forEach(it=>{
      const line=document.createElement('div');
      const lineTotal=it.price*it.qty; total+=lineTotal;
      line.className='list-group-item d-flex align-items-center justify-content-between';
      line.innerHTML=`
        <div class="d-flex align-items-center gap-3">
          <img src="${it.img}" class="rounded" width="64" height="64" style="object-fit:cover">
          <div><div class="fw-semibold">${it.name}</div><div class="text-muted small">${formatCDF(it.price)} CDF</div></div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <input type="number" min="1" class="form-control form-control-sm qty-input" style="width:80px" value="${it.qty}" data-id="${it.id}">
          <div class="fw-semibold" style="width:120px; text-align:right">${formatCDF(lineTotal)} CDF</div>
          <button class="btn btn-sm btn-outline-danger" data-remove="${it.id}">&times;</button>
        </div>`;
      list.appendChild(line);
    });
    totalEl.textContent=formatCDF(total); updateCartBadge();
  }

  list.addEventListener('input',e=>{ const inp=e.target.closest('.qty-input'); if(inp){ setQty(inp.getAttribute('data-id'), parseInt(inp.value||'1',10)); refresh(); }});
  list.addEventListener('click',e=>{ const btn=e.target.closest('[data-remove]'); if(btn){ removeFromCart(btn.getAttribute('data-remove')); refresh(); }});
  clearBtn?.addEventListener('click',()=>{ localStorage.setItem(CART_KEY, JSON.stringify([])); refresh(); });
  refresh();
}

function setupCheckout(){
  const form=document.getElementById('checkout-form');
  const emailBtn=document.getElementById('btn-email-order');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    if(!form.checkValidity()){ form.classList.add('was-validated'); return; }
    const cart=getCart(); if(cart.length===0){ alert('Votre panier est vide.'); return; }
    const name=document.getElementById('cust-name').value.trim();
    const phone=document.getElementById('cust-phone').value.trim();
    const address=document.getElementById('cust-address').value.trim();
    const method=document.getElementById('cust-method').value;
    const notes=document.getElementById('cust-notes').value.trim();
    const lines=cart.map(x=>`• ${x.name} x${x.qty} — ${formatCDF(x.price*x.qty)} CDF`).join('%0A');
    const total=formatCDF(cart.reduce((s,x)=>s+x.price*x.qty,0));
    const message=`Nouvelle commande Tata Jouice%0A`+
      `Nom: ${name}%0A`+`Téléphone: ${phone}%0A`+`Adresse: ${address}%0A`+`Mode: ${method}%0A`+
      (notes?`Notes: ${notes}%0A`:'')+`%0AArticles:%0A${lines}%0A%0ATotal: ${total} CDF`;
    const restaurantPhone='243000000000'; // <<<< Remplace par ton numéro (sans +)
    window.open(`https://wa.me/${restaurantPhone}?text=${message}`,'_blank');
  });
  emailBtn?.addEventListener('click',()=>{
    const cart=getCart(); if(cart.length===0){ alert('Votre panier est vide.'); return; }
    const name=document.getElementById('cust-name').value.trim();
    const phone=document.getElementById('cust-phone').value.trim();
    const address=document.getElementById('cust-address').value.trim();
    const method=document.getElementById('cust-method').value;
    const notes=document.getElementById('cust-notes').value.trim();
    const lines=cart.map(x=>`• ${x.name} x${x.qty} — ${formatCDF(x.price*x.qty)} CDF`).join('\n');
    const total=formatCDF(cart.reduce((s,x)=>s+x.price*x.qty,0));
    const body=`Nouvelle commande Tata Jouice\nNom: ${name}\nTéléphone: ${phone}\nAdresse: ${address}\nMode: ${method}\n${notes?('Notes: '+notes+'\n'):''}Articles:\n${lines}\n\nTotal: ${total} CDF`;
    window.location.href=`mailto:contact@tatajouice.cd?subject=${encodeURIComponent('Commande - Tata Jouice')}&body=${encodeURIComponent(body)}`;
  });
}

function setupContactForm(){
  const f=document.getElementById('contact-form'); if(!f) return;
  f.addEventListener('submit', e=>{
    e.preventDefault();
    if(!f.checkValidity()){ f.classList.add('was-validated'); return; }
    const n=document.getElementById('c-name').value.trim();
    const em=document.getElementById('c-email').value.trim();
    const m=document.getElementById('c-message').value.trim();
    const body=`Nom: ${n}\nE‑mail: ${em}\n\n${m}`;
    window.location.href=`mailto:contact@tatajouice.cd?subject=${encodeURIComponent('Message site web')}&body=${encodeURIComponent(body)}`;
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  const y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();
  updateCartBadge(); renderMenuGrid(); renderCartPage(); setupCheckout(); setupContactForm();
});
