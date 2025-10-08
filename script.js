// --- Date demo încărcate o singură dată ---
const demo = [
    {id:crypto.randomUUID(), title:"Invitație Florală", price:9.5, category:"Invitații", desc:"Model elegant cu sigiliu din ceară.", image:"https://images.unsplash.com/photo-1519681393784-6f2cb90b72a1?q=80&w=1200&auto=format&fit=crop"},
    {id:crypto.randomUUID(), title:"Plic de dar Roz Pal", price:6, category:"Plicuri", desc:"Carton texturat, fundă satin.", image:"https://images.unsplash.com/photo-1527259232211-2a12fda1d24a?q=80&w=1200&auto=format&fit=crop"},
    {id:crypto.randomUUID(), title:"Meniu Elegant", price:7.5, category:"Meniuri", desc:"Print calitativ, fonturi moderne.", image:"https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=1200&auto=format&fit=crop"},
    {id:crypto.randomUUID(), title:"Număr de masă Minimal", price:5, category:"Numere", desc:"Aspect curat, ușor de citit.", image:"https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop"},
    {id:crypto.randomUUID(), title:"Mărturie Soia – Fluture", price:12, category:"Mărturii soia", desc:"Aromă florală discretă.", image:"https://images.unsplash.com/photo-1505577058444-a3dab90d4253?q=80&w=1200&auto=format&fit=crop"},
    {id:crypto.randomUUID(), title:"Set Papetărie Roz", price:39, category:"Set", desc:"Invitație + plic + meniu + număr.", image:"https://images.unsplash.com/photo-1520975922329-8273f33a69a6?q=80&w=1200&auto=format&fit=crop"}
  ];
  
  const KEY = "delia_products_v1";
  const $  = (s, r=document)=>r.querySelector(s);
  const $$ = (s, r=document)=>[...r.querySelectorAll(s)];
  
  function load(){
    const saved = localStorage.getItem(KEY);
    if(!saved){ localStorage.setItem(KEY, JSON.stringify(demo)); return demo; }
    try { return JSON.parse(saved) } catch { return demo }
  }
  function save(data){ localStorage.setItem(KEY, JSON.stringify(data)); }
  
  let PRODUCTS = load();
  
  // ---- Render produse + filtre/căutare ----
  const grid = $("#grid");
  const q = $("#q");
  const filterBtns = $$(".filter .pill");
  let activeFilter = "toate";
  
  function card(p){
    return `
    <article class="item">
      <div class="media">${p.image ? `<img src="${p.image}" alt="${p.title}">` : "<span>Fără imagine</span>"}</div>
      <div class="content">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap">
          <h3 style="margin:0;font-size:1rem">${p.title}</h3>
          <span class="pill">${p.category}</span>
        </div>
        <p class="muted" style="margin:.25rem 0 .6rem">${p.desc || ""}</p>
        <div class="price">${Number(p.price).toFixed(2)} RON</div>
      </div>
      <div class="actions">
        <button class="btn" onclick="share('${p.title}')">Distribuie</button>
        <button class="btn primary" onclick="inquire('${p.title}')">Solicită ofertă</button>
      </div>
    </article>`;
  }
  
  function render(){
    const term = q.value.toLowerCase();
    const items = PRODUCTS.filter(p=>{
      const hitTerm = [p.title,p.desc,p.category].join(" ").toLowerCase().includes(term);
      const hitCat = activeFilter==="toate" || p.category===activeFilter;
      return hitTerm && hitCat;
    });
    grid.innerHTML = items.map(card).join("");
  }
  
  q.addEventListener("input", render);
  filterBtns.forEach(btn => btn.addEventListener("click", ()=>{
    filterBtns.forEach(b=>b.setAttribute("aria-pressed","false"));
    btn.setAttribute("aria-pressed","true");
    activeFilter = btn.dataset.filter;
    render();
  }));
  
  // ---- Admin: adăugare produs ----
  const form = $("#form");
  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const fd = new FormData(form);
    let image = fd.get("image");
    const file = fd.get("file");
    if(file && file.size){ image = await toDataURL(file); } // convertim fișierul local în dataURL
    const p = {
      id: crypto.randomUUID(),
      title: fd.get("title"),
      price: Number(fd.get("price")),
      category: fd.get("category"),
      desc: fd.get("desc"),
      image
    };
    PRODUCTS.unshift(p); save(PRODUCTS); form.reset(); render();
  });
  
  $("#reset").addEventListener("click", ()=>{
    if(confirm("Ștergi toate produsele salvate local?")){
      localStorage.removeItem(KEY); PRODUCTS = load(); render();
    }
  });
  
  function toDataURL(file){
    return new Promise((res,rej)=>{
      const r = new FileReader();
      r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file);
    });
  }
  
  // ---- Acțiuni carduri ----
  function inquire(title){
    const url = location.href.split('#')[0] + '#contact';
    alert(`Mulțumesc pentru interes în „${title}”! Mergi la Contact pentru ofertă.\n\n${url}`);
    location.hash = 'contact';
  }
  window.inquire = inquire;
  
  async function share(title){
    const shareData = {title:"Delia's – Papetărie & Mărturii", text:`Îți recomand: ${title}`, url: location.href};
    try{ if(navigator.share){ await navigator.share(shareData) } else { throw 0 } }
    catch{ navigator.clipboard?.writeText(shareData.url); alert("Link copiat!"); }
  }
  window.share = share;
  
  // ---- Formular Contact -> WhatsApp (cu fallback la email) ----
  (function () {
    const form = document.getElementById('contactForm');
    if (!form) return; // dacă pagina nu are formular, ieșim
  
    const PHONE = '40760617724'; // format international: 40 + numărul fără 0
  
    form.addEventListener('submit', (e) => {
      e.preventDefault();
  
      const fd = new FormData(form);
      if (fd.get('website')) return; // honeypot: oprește boții
  
      const name  = (fd.get('name')    || '').trim() || '-';
      const email = (fd.get('email')   || '').trim() || '-';
      const phone = (fd.get('phone')   || '').trim() || '-';
      const msg   = (fd.get('message') || '').trim() || '-';
  
      const text =
  `Bună, Delia!
  Am o întrebare despre produsele tale.
  
  Nume: ${name}
  Email: ${email}
  Telefon: ${phone}
  
  Mesaj:
  ${msg}`;
  
      const wa = `https://wa.me/${PHONE}?text=` + encodeURIComponent(text);
  
      // încearcă să deschidă WhatsApp
      const w = window.open(wa, '_blank');
  
      // dacă pop-up-ul a fost blocat / nu se poate, trimite email
      if (!w || w.closed || typeof w.closed === 'undefined') {
        const subject = 'Cerere ofertă de pe site';
        const body    = encodeURIComponent(text);
        window.location.href = `mailto:boundlesscollection@yahoo.com?subject=${encodeURIComponent(subject)}&body=${body}`;
      }
  
      form.reset();
    });
  })();
  
  // ---- MENIU MOBIL: hamburger + închidere + dropdown "Produse" ----
  (function () {
    const btn  = document.querySelector('.nav-toggle');
    const menu = document.getElementById('mainmenu');
    const dd   = document.querySelector('.dropdown');
    const ddBtn= dd?.querySelector('.dropbtn');
  
    if (!btn || !menu) return;
  
    // Toggle meniu principal
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const open = document.body.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (dd) dd.classList.remove('open');
    });
  
    // Dropdown „Produse” doar pe mobil
    const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
    if (dd && ddBtn) {
      ddBtn.addEventListener('click', (e) => {
        if (!isMobile()) return;
        e.preventDefault();
        dd.classList.toggle('open');
      });
    }
  
    // Închide tot când dai click în afară
    document.addEventListener('click', (e) => {
      if (!document.body.classList.contains('menu-open')) return;
      const inside = e.target.closest('.nav-toggle') || e.target.closest('nav');
      if (!inside) {
        document.body.classList.remove('menu-open');
        btn.setAttribute('aria-expanded', 'false');
        if (dd) dd.classList.remove('open');
      }
    });
  
    // Închide la Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.body.classList.remove('menu-open');
        btn.setAttribute('aria-expanded', 'false');
        if (dd) dd.classList.remove('open');
      }
    });
  })();
  
  // ---- Init ----
  document.getElementById("year").textContent = new Date().getFullYear();
  render();
  // Dropdown "Produse" - deschidere pe click + inchidere la click in afara / ESC
(function(){
    document.querySelectorAll('.dropdown').forEach(dd=>{
      const btn  = dd.querySelector('.dropbtn');
      const menu = dd.querySelector('.menu');
      if(!btn || !menu) return;
  
      const open  = ()=>{ dd.classList.add('open');  btn.setAttribute('aria-expanded','true');  };
      const close = ()=>{ dd.classList.remove('open'); btn.setAttribute('aria-expanded','false'); };
  
      btn.addEventListener('click', (e)=>{
        e.preventDefault();
        dd.classList.toggle('open');
        btn.setAttribute('aria-expanded', dd.classList.contains('open') ? 'true' : 'false');
      });
  
      document.addEventListener('click', (e)=>{
        if(!dd.contains(e.target)) close();
      });
  
      dd.addEventListener('keydown', (e)=>{
        if(e.key === 'Escape') close();
      });
    });
  })();
  