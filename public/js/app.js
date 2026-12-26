const API = `${window.API_BASE || ''}/api`;
const WHATSAPP = 'https://wa.me/2347030660694';
const themeKey = 'swv_store_theme';
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    button.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  });
}
function applyTheme(theme){localStorage.setItem(themeKey,theme);setTheme(theme)}
function toggleTheme(button){
  const nextTheme=document.documentElement.dataset.theme==='dark'?'light':'dark';
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!document.startViewTransition||reduceMotion){applyTheme(nextTheme);return}
  const rect=button.getBoundingClientRect();
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  const radius=Math.hypot(Math.max(x,window.innerWidth-x),Math.max(y,window.innerHeight-y));
  const root=document.documentElement;
  root.style.setProperty('--x',`${x}px`);
  root.style.setProperty('--y',`${y}px`);
  root.style.setProperty('--r',`${radius}px`);
  root.classList.add('theme-transition');
  const transition=document.startViewTransition(()=>applyTheme(nextTheme));
  transition.finished.finally(()=>{
    root.classList.remove('theme-transition');
    root.style.removeProperty('--x');
    root.style.removeProperty('--y');
    root.style.removeProperty('--r');
  });
}
const sampleProducts = [
  {id:1,name:'Ruby Curve Occasion Gown',slug:'amara-purple-maxi-dress',price:44500,category:'Dresses',images:['/images/catalog/gown-2.jpeg'],sizes:['XS','S','M','L','XL','XXL'],colors:['Purple'],stock:12,bestSeller:true},
  {id:2,name:'Soft Pastel Shirt and Trouser Set',slug:'lagos-glam-two-piece',price:46500,category:'Two-Piece Sets',images:['/images/catalog/two-piece-2.jpeg'],sizes:['S','M','L','XL'],colors:['Lavender','Black'],stock:8,featured:1,newArrival:true},
  {id:3,name:'Noir Sleeveless Wide-Leg Jumpsuit',slug:'zuri-satin-jumpsuit',price:38500,category:'Jumpsuits',images:['/images/catalog/jumpsuit-2.jpg'],sizes:['XS','S','M','L','XL'],colors:['Wine','Purple'],stock:5,newArrival:true},
  {id:4,name:'Jade Adire Maxi Dress',slug:'nneka-ankara-midi',price:48500,category:'Ankara/Native Wear',images:['/images/catalog/native-2.jpg'],sizes:['S','M','L','XL','XXL'],colors:['Purple','Gold'],stock:14,bestSeller:true},
  {id:5,name:'Lilac Fitted Long-Sleeve Top',slug:'velvet-evening-top',price:22500,category:'Tops',images:['/images/catalog/top-2.jpeg'],sizes:['S','M','L'],colors:['Black','Purple'],stock:20,newArrival:true},
  {id:6,name:'Sunburst Ankara Maxi Skirt',slug:'ayo-pleated-skirt',price:23500,category:'Skirts',images:['/images/catalog/skirt-2.jpg'],sizes:['S','M','L','XL'],colors:['Lavender'],stock:9,featured:1},
  {id:7,name:'Marigold Mini Shoulder Bag',slug:'vikky-mini-luxury-bag',price:28500,category:'Bags & Accessories',images:['/images/catalog/bag-2.jpeg'],sizes:['One Size'],colors:['Purple'],stock:16,bestSeller:true},
  {id:8,name:'Sage and Rose Midi Gown',slug:'chioma-statement-dress',price:46500,category:'Dresses',images:['/images/catalog/gown-3.jpeg'],sizes:['XS','S','M','L','XL'],colors:['Pink','Purple'],stock:7,newArrival:true},
  {id:9,name:'Classic Ankle-Strap Stiletto',slug:'red-vikky-sneaker',price:28500,category:'Footwear',images:['/images/catalog/footwear-2.jpeg'],sizes:['36','37','38','39','40','41','42'],colors:['Red'],stock:15,bestSeller:true},
  {id:10,name:'Color Pop Slingback Heel',slug:'floral-platform-heel',price:27500,category:'Footwear',images:['/images/catalog/footwear-3.jpeg'],sizes:['36','37','38','39','40','41'],colors:['Blue','Floral'],stock:10,newArrival:true},
  {id:11,name:'Jewel-Tone Top-Handle Bag',slug:'vikky-red-shoulder-bag',price:35500,category:'Bags & Accessories',images:['/images/catalog/bag-3.jpeg'],sizes:['One Size'],colors:['Red'],stock:12,newArrival:true},
  {id:12,name:'Crystal Accent Evening Sandal',slug:'classic-heeled-mule',price:30500,category:'Footwear',images:['/images/catalog/footwear-4.jpeg'],sizes:['36','37','38','39','40','41'],colors:['Blue','Red'],stock:8,bestSeller:true},
  {id:13,name:'Sky Blue Bow-Collar Peplum Blouse',slug:'vikky-african-skin-top',price:24500,category:'Tops',images:['/images/catalog/top-3.jpeg'],sizes:['XS','S','M','L','XL','XXL'],colors:['White','Black'],stock:20,newArrival:true}
];
const cartKey='swv-cart', wishlistKey='swv-wishlist';
const formatNGN=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(Number(n||0));
async function api(path,options={}) {
  const r=await fetch(API+path,{cache:'no-store',headers:{'Content-Type':'application/json'},credentials:'include',...options});
  const data=await r.json().catch(()=>({}));
  if(!r.ok) {
    const details=Array.isArray(data.details)
      ? data.details.map(detail=>detail.path ? `${detail.path}: ${detail.message}` : detail.message).filter(Boolean).join('; ')
      : '';
    throw new Error([data.error||data.message||`Request failed (HTTP ${r.status})`,details].filter(Boolean).join(': '));
  }
  return data;
}
function getCart(){try{return JSON.parse(localStorage.getItem(cartKey)||'[]')}catch{return[]}}
function setCart(cart){localStorage.setItem(cartKey,JSON.stringify(cart)); updateCartCount()}
function getWishlist(){try{return JSON.parse(localStorage.getItem(wishlistKey)||'[]')}catch{return[]}}
function pulseBadges(selector){document.querySelectorAll(selector).forEach(badge=>{badge.classList.remove('pulse');void badge.offsetWidth;badge.classList.add('pulse')})}
function updateCartCount(withPulse){document.querySelectorAll('.cart-count').forEach(e=>e.textContent=getCart().reduce((n,i)=>n+i.qty,0));if(withPulse)pulseBadges('.cart-count')}
function updateWishlistCount(withPulse){const total=getWishlist().length;document.querySelectorAll('.wishlist-count').forEach(e=>e.textContent=total);if(withPulse)pulseBadges('.wishlist-count')}
function setButtonLoading(button,text){if(!button||button.dataset.loading==='1')return()=>{};const original=button.innerHTML;button.dataset.loading='1';button.disabled=true;button.setAttribute('aria-busy','true');button.innerHTML='<span class="btn-spinner" aria-hidden="true"></span>'+text;return()=>{delete button.dataset.loading;button.disabled=false;button.removeAttribute('aria-busy');button.innerHTML=original}}
function flashButtonConfirm(button,text,ms=900){if(!button||button.dataset.flashing==='1')return;const original=button.innerHTML;button.dataset.flashing='1';button.disabled=true;button.innerHTML=text;setTimeout(()=>{delete button.dataset.flashing;button.disabled=false;button.innerHTML=original},ms)}
function toast(message){const w=document.querySelector('.toast-wrap')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'toast-wrap'})); w.innerHTML=`<div class="toast toast-brand shadow rounded-3 p-3">${message}</div>`; setTimeout(()=>w.innerHTML='',2600)}
function ribbon(side){return `<svg class="corner-ribbon ${side}" viewBox="0 0 220 220" aria-hidden="true"><path d="M0 100C80 60 110 20 220 0v38C120 58 72 100 0 165z" fill="#3B0B73"/><path d="M0 116C72 75 112 42 220 18v10C120 52 74 86 0 130z" fill="#B99AF0"/></svg>`}
function headerFooter(){
  document.body.classList.add('marble');
  document.querySelectorAll('[data-header]').forEach(el=>el.innerHTML=`
    <div class="announcement" data-announcement>“Style you love, delivered quickly and reliably.”</div>
    <nav class="navbar navbar-expand-lg sticky-top" aria-label="Main navigation"><div class="container">
      <div class="navbar-brand-wrap"><a class="navbar-brand" href="/" aria-label="Go to the Shop with Vikky homepage" title="Click the logo to return to the homepage"><img class="vikky-brand-image" src="/images/vikky.jpeg" alt="Vikky" width="84" height="84" decoding="async" fetchpriority="high" data-image-fallback></a><span class="navbar-brand-hint">Click the logo to return to the homepage</span></div>
      <div class="navbar-tools"><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false" title="Switch to dark mode"><svg class="theme-moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 15.4A8.4 8.4 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="theme-sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="visually-hidden">Toggle dark mode</span></button><button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation"><span class="navbar-toggler-icon"></span></button></div>
      <div class="collapse navbar-collapse" id="mainNav"><ul class="navbar-nav ms-auto align-items-lg-center">
      <li class="nav-item"><a class="nav-link" href="/shop.html">Shop</a></li><li class="nav-item"><a class="nav-link" href="/about.html">About</a></li><li class="nav-item"><a class="nav-link" href="/contact.html">Contact</a></li>
      <li class="nav-item"><a class="nav-link" href="/faq.html">FAQ</a></li><li class="nav-item"><a class="nav-link" href="/cart.html">Cart <span class="cart-count">0</span></a></li><li class="nav-item"><button class="nav-link wishlist-indicator" type="button" data-wishlist-open aria-haspopup="dialog" aria-expanded="false" title="View your wishlist">Wishlist <span class="wishlist-count">0</span></button></li>
      <li class="nav-item ms-lg-2"><a class="nav-social nav-social-whatsapp" href="${WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with Shop with Vikky on WhatsApp">WhatsApp <span aria-hidden="true">→</span></a></li>
      <li class="nav-item ms-lg-1"><a class="nav-social nav-social-tiktok" href="https://www.tiktok.com/@shopwithvikky12" target="_blank" rel="noopener" aria-label="Follow Shop with Vikky on TikTok">TikTok <span aria-hidden="true">♪</span></a></li></ul></div>
    </div></nav>`);
  document.querySelectorAll('[data-header] .nav-link').forEach(link=>{
    if(link.pathname===location.pathname) link.setAttribute('aria-current','page');
  });
  document.querySelectorAll('[data-footer]').forEach(el=>el.innerHTML=`
    <footer class="footer"><svg class="footer-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52C220 10 370 70 590 28S950 8 1200 48V60H0z" fill="#3B0B73"/></svg>
    <div class="container-main"><div class="row g-4"><div class="col-md-5"><img src="/images/logo-full.png" alt="Shop with Vikky" width="138" height="90" style="height:90px;width:auto" loading="lazy" decoding="async" data-image-fallback><p>Luxury fashion, shoes, bags, accessories and unique everyday finds.</p><p><strong>Visit us:</strong> <a href="https://maps.google.com/?q=Abeokuta+Osiele" target="_blank" rel="noopener">Abeokuta Osiele</a></p><p>07030660694 · 09043786316</p></div>
    <div class="col-md-3"><h5>Explore</h5><a href="/shop.html" class="d-block mb-2">Shop</a><a href="/about.html" class="d-block mb-2">Our story</a><a href="/track.html" class="d-block mb-2">Track order</a></div>
    <div class="col-md-4"><h5>Stay in touch</h5><a class="footer-action footer-whatsapp" href="${WHATSAPP}" target="_blank" rel="noopener">Chat on WhatsApp <span>→</span></a><a class="footer-action footer-tiktok" href="https://www.tiktok.com/@shopwithvikky12" target="_blank" rel="noopener">Follow on TikTok <span>♪</span></a></div></div>
    <hr style="border-color:#B99AF0"><small>© ${new Date().getFullYear()} Shop with Vikky</small></div></footer>
    <div class="social-float-dock" aria-label="Quick social links"><a class="tiktok-float" href="https://www.tiktok.com/@shopwithvikky12" target="_blank" rel="noopener" aria-label="Follow Shop with Vikky on TikTok" title="Follow Shop with Vikky on TikTok"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M35 11c-2.4-1.6-4-4.1-4.4-7h-6.2v29.1a7 7 0 1 1-5.8-6.9v-6.4a13.2 13.2 0 1 0 12 13V20.1A18.2 18.2 0 0 0 41 24v-6.4A11.7 11.7 0 0 1 35 11Z" fill="currentColor"/></svg></a><a class="whatsapp-float" href="${WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with Shop with Vikky on WhatsApp" title="Chat on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M27.3 4.7A15.8 15.8 0 0 0 2.5 23.2L.4 31l8-2.1A15.8 15.8 0 0 0 27.3 4.7Zm-11 23.1c-2.4 0-4.7-.6-6.7-1.8l-.5-.3-4.7 1.2 1.3-4.6-.3-.5a13 13 0 1 1 11 6Zm7.1-9.7c-.4-.2-2.3-1.1-2.7-1.2-.4-.2-.7-.2-1 .2-.3.4-1.1 1.2-1.3 1.5-.2.3-.5.3-.9.1-2.4-1.2-4-2.2-5.6-5-.4-.7.4-.7 1.2-2.2.1-.3.1-.6 0-.8-.1-.2-1-2.4-1.3-3.3-.4-.9-.7-.8-1-.8h-.8c-.3 0-.8.1-1.2.6-.4.4-1.6 1.6-1.6 3.9s1.7 4.5 1.9 4.8c.2.3 3.2 5 7.9 7 1.1.5 2 .8 2.7 1 1.1.4 2.2.3 3 .2.9-.1 2.3-.9 2.6-1.8.3-.9.3-1.7.2-1.8-.1-.3-.4-.4-.8-.6Z"/></svg></a></div><button class="back-to-top" aria-label="Back to top">↑</button>`);
}
function mediaUrl(url){
  if(!url) return '';
  if(/^https?:\/\//i.test(url)) return url;
  return url;
}
/* Cloudinary delivery optimization: inject f_auto,q_auto,w_800 when no transform is present. */
function optimizeImage(url){
  if(!url) return '';
  const value=String(url);
  if(!/res\.cloudinary\.com\//i.test(value)||value.indexOf('/upload/')===-1) return value;
  const firstSegment=(value.split('/upload/')[1]||'').split('/')[0];
  if(firstSegment.indexOf('_')!==-1) return value;
  return value.replace('/upload/','/upload/f_auto,q_auto,w_800/');
}
function productCard(p,index=0){
  const image=optimizeImage(mediaUrl((p.images&&p.images[0])||p.imageUrl)||'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80');
  const imageAlt=p.imageAlt||p.name;
  const wishes=JSON.parse(localStorage.getItem(wishlistKey)||'[]');
  const badges=[p.newArrival?'<span class="badge-featured">New</span>':'',p.bestSeller?'<span class="badge-featured">Popular</span>':''].filter(Boolean).join('');
  /* First row (visible without scrolling) loads eagerly so mobile Safari/Chrome fetch it immediately. */
  const eager=index<4;
  const loadingAttr=eager?'eager':'lazy';
  const priorityAttr=eager?' fetchpriority="high"':'';
  return `<article class="product-card glass reveal"><div class="product-badges">${badges}</div><button class="wishlist-btn" data-wish="${p.id}" aria-label="${wishes.includes(p.id)?'Remove':'Add'} ${p.name} ${wishes.includes(p.id)?'from':'to'} wishlist" aria-pressed="${wishes.includes(p.id)}">${wishes.includes(p.id)?'♥':'♡'}</button><a href="/product.html?id=${p.id}"><div class="image-wrap"><img src="${image}" alt="${imageAlt}" loading="${loadingAttr}"${priorityAttr} decoding="async" width="600" height="750" data-image-fallback data-fallback-src="/images/product-placeholder.svg"></div><div class="product-card-body"><h3 class="h6">${p.name}</h3><div class="price">${formatNGN(p.price)}</div>${p.stock>0&&p.stock<=5?'<small class="stock-note">Almost gone</small>':''}</div></a></article>`;
}
async function loadProducts(){
  const fetchCatalog=async()=>{
    const first=await api('/products?limit=50&page=1');
    const products=first.data||first.products||[];
    const pages=first.pagination?.pages||1;
    if(pages<2)return products;
    const remaining=await Promise.all(
      Array.from({length:pages-1},(_,index)=>api(`/products?limit=50&page=${index+2}`))
    );
    return products.concat(...remaining.map(page=>page.data||page.products||[]));
  };
  try{return await fetchCatalog()}
  catch{try{return await fetchCatalog()}catch{return sampleProducts}}
}
/* ---- Wishlist drawer (opened from the navbar Wishlist button) ---- */
let wishlistCatalog=null;
function wishlistDrawer(){
  if(document.getElementById('wishlistDrawer'))return;
  const shell=document.createElement('div');
  shell.className='wishlist-shell';
  shell.innerHTML=`<div class="wishlist-backdrop" data-wishlist-close></div><aside class="wishlist-drawer" id="wishlistDrawer" role="dialog" aria-modal="true" aria-label="Your wishlist"><header class="wishlist-drawer-head"><h2 class="h5 mb-0">Wishlist <span class="wishlist-count">0</span></h2><div class="wishlist-head-actions"><button class="btn btn-sm btn-outline-brand" type="button" data-wishlist-clear>Clear Wishlist</button><button class="wishlist-close" type="button" data-wishlist-close aria-label="Close wishlist">&times;</button></div></header><div class="wishlist-body" id="wishlistBody"></div></aside>`;
  document.body.appendChild(shell);
}
function wishlistItem(p){
  const image=optimizeImage(mediaUrl((p.images&&p.images[0])||p.imageUrl)||'/images/product-placeholder.svg');
  const out=(p.stock||0)<1;
  return `<article class="wishlist-item"><img src="${image}" alt="${p.imageAlt||p.name}" loading="lazy" decoding="async" data-image-fallback><div class="wishlist-item-info"><a class="wishlist-item-name" href="/product.html?id=${p.id}">${p.name}</a><div class="price">${formatNGN(p.price)}</div><div class="wishlist-item-actions"><button class="btn btn-sm btn-glossy" type="button" data-wish-move="${p.id}" ${out?'disabled':''}>${out?'Out of stock':'Move to Cart'}</button><button class="btn btn-sm btn-outline-brand" type="button" data-wish-remove="${p.id}">Remove</button></div></div></article>`;
}
async function renderWishlistDrawer(){
  const body=document.getElementById('wishlistBody');
  if(!body)return;
  updateWishlistCount();
  const ids=getWishlist();
  if(!ids.length){body.innerHTML=`<div class="wishlist-empty text-center p-4"><img class="empty-icon" src="/images/logo-icon.svg" alt="Empty wishlist"><h3 class="h5 mt-3">Your wishlist is empty</h3><p>Tap the &hearts; on any style to save it here.</p><a class="btn btn-glossy" href="/shop.html">Start Shopping</a></div>`;return}
  if(!wishlistCatalog){body.innerHTML='<p class="text-center py-4">Loading your saved styles&hellip;</p>';try{wishlistCatalog=await loadProducts()}catch{wishlistCatalog=sampleProducts}}
  const byId=new Map((wishlistCatalog||sampleProducts).map(p=>[p.id,p]));
  const items=ids.map(id=>byId.get(id)).filter(Boolean);
  body.innerHTML=items.length?items.map(wishlistItem).join(''):`<div class="wishlist-empty text-center p-4"><h3 class="h5">Saved styles unavailable</h3><p>We could not load your saved items right now.</p></div>`;
}
function openWishlist(){
  wishlistDrawer();
  const shell=document.querySelector('.wishlist-shell');
  if(!shell)return;
  shell.classList.add('open');
  document.body.classList.add('drawer-open');
  document.querySelectorAll('[data-wishlist-open]').forEach(b=>b.setAttribute('aria-expanded','true'));
  renderWishlistDrawer();
  document.querySelector('.wishlist-close')?.focus();
}
function closeWishlist(){
  document.querySelector('.wishlist-shell')?.classList.remove('open');
  document.body.classList.remove('drawer-open');
  document.querySelectorAll('[data-wishlist-open]').forEach(b=>b.setAttribute('aria-expanded','false'));
}
function removeWishlistId(id,silent){
  localStorage.setItem(wishlistKey,JSON.stringify(getWishlist().filter(x=>x!==id)));
  document.querySelectorAll(`[data-wish="${id}"]`).forEach(b=>{b.textContent='♡';b.setAttribute('aria-pressed','false')});
  updateWishlistCount(true);
  if(document.querySelector('.wishlist-shell.open'))renderWishlistDrawer();
  if(!silent)toast('Removed from wishlist');
}
function moveWishlistToCart(id){
  const p=(wishlistCatalog||[]).find(x=>x.id===id);
  if(!p){toast('That style is unavailable right now');return}
  if((p.stock||0)<1){toast('That style is out of stock');return}
  const size=(p.sizes&&p.sizes[0])||'',color=(p.colors&&p.colors[0])||'';
  const cart=getCart(),key=`${p.id}-${size}-${color}`,item=cart.find(x=>x.key===key);
  if(item)item.qty+=1;else cart.push({key,id:p.id,name:p.name,price:p.price,image:mediaUrl((p.images&&p.images[0])||p.imageUrl),size,color,qty:1});
  setCart(cart);updateCartCount(true);
  removeWishlistId(id,true);
  toast('Moved to your bag');
}
function clearWishlist(){
  if(!getWishlist().length){toast('Your wishlist is already empty');return}
  localStorage.setItem(wishlistKey,'[]');
  document.querySelectorAll('[data-wish]').forEach(b=>{b.textContent='♡';b.setAttribute('aria-pressed','false')});
  updateWishlistCount(true);
  renderWishlistDrawer();
  toast('Wishlist cleared');
}
function bindGlobal(){
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => button.addEventListener('click', () => toggleTheme(button)));
  window.addEventListener('storage', (event) => {
    if (event.key === themeKey) setTheme(event.newValue === 'dark' ? 'dark' : 'light');
  });
  updateCartCount();
  updateWishlistCount();
  document.addEventListener('load',event=>{
    const image=event.target;
    if(image instanceof HTMLImageElement) image.classList.add('img-loaded');
  },true);
  document.addEventListener('error',event=>{
    const image=event.target;
    if(image instanceof HTMLImageElement&&image.hasAttribute('data-image-fallback')&&!image.dataset.fallbackApplied){
      if(image.dataset.fallbackSrc&&!image.dataset.fallbackStep){
        image.dataset.fallbackStep='1';
        image.src=image.dataset.fallbackSrc;
        return;
      }
      image.dataset.fallbackApplied='true';
      image.src='/images/product-placeholder.svg';
    }
  },true);
  document.querySelectorAll('img').forEach(image=>{if(image.complete&&image.naturalWidth>0)image.classList.add('img-loaded')});
  window.addEventListener('scroll',()=>document.querySelector('.back-to-top')?.classList.toggle('visible',scrollY>500));
  document.querySelector('.back-to-top')?.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
  document.addEventListener('click',e=>{
    const wish=e.target.closest('[data-wish]');
    if(wish){const id=Number(wish.dataset.wish),current=getWishlist(),adding=!current.includes(id),w=adding?[...current,id]:current.filter(x=>x!==id);localStorage.setItem(wishlistKey,JSON.stringify(w));wish.textContent=adding?'♥':'♡';wish.setAttribute('aria-pressed',String(adding));updateWishlistCount(true);toast(adding?'Saved to wishlist':'Removed from wishlist');flashButtonConfirm(wish,adding?'✓ Saved':'✓ Removed');if(document.querySelector('.wishlist-shell.open'))renderWishlistDrawer();return}
    if(e.target.closest('[data-wishlist-open]')){e.preventDefault();openWishlist();return}
    if(e.target.closest('[data-wishlist-close]')){closeWishlist();return}
    if(e.target.closest('[data-wishlist-clear]')){clearWishlist();return}
    const move=e.target.closest('[data-wish-move]');
    if(move){moveWishlistToCart(Number(move.dataset.wishMove));return}
    const remove=e.target.closest('[data-wish-remove]');
    if(remove){removeWishlistId(Number(remove.dataset.wishRemove));return}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeWishlist()});
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');entry.target.classList.remove('reveal-pending');observer.unobserve(entry.target)}
    }),{threshold:.12});
    const observe = root => {
      if(root.matches?.('.reveal:not(.visible)')){root.classList.add('reveal-pending');observer.observe(root)}
      root.querySelectorAll?.('.reveal:not(.visible)').forEach(element=>{element.classList.add('reveal-pending');observer.observe(element)});
    };
    observe(document);
    new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{
      if(node.nodeType===Node.ELEMENT_NODE)observe(node);
    }))).observe(document.body,{childList:true,subtree:true});
  } else {
    document.querySelectorAll('.reveal').forEach(element=>element.classList.add('visible'));
  }
  setTimeout(()=>document.querySelector('.preloader')?.classList.add('hidden'),450);
  api('/settings').then(d=>{const s=d.settings||d; if(s?.announcement)document.querySelectorAll('[data-announcement]').forEach(e=>e.textContent=s.announcement)}).catch(()=>{});
}
document.addEventListener('DOMContentLoaded',()=>{headerFooter();setTheme(localStorage.getItem(themeKey)==='dark'?'dark':'light');bindGlobal()});
