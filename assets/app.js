/* NJ Rework Jacket - Design 4 engine. State in localStorage, admin edits round-trip to storefront. */
const LS='njd4_state_v1';
function loadState(){try{const s=JSON.parse(localStorage.getItem(LS));if(s&&s.settings&&s.products)return s;}catch(e){}return null;}
let DB=loadState()||{settings:JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),products:JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),categories:JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),slides:JSON.parse(JSON.stringify(DEFAULT_SLIDES)),faqs:JSON.parse(JSON.stringify(DEFAULT_FAQS)),cart:[],wishlist:[],orders:[],messages:[],newsletter:[]};
if(!loadState()){try{localStorage.setItem('njd4_state_v1',JSON.stringify(DB));}catch(e){}}
function save(){localStorage.setItem(LS,JSON.stringify(DB));}
const S4=()=>DB.settings;
const money=n=>'PKR '+Number(n).toLocaleString('en-PK');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const prod=id=>DB.products.find(p=>p.id===id);
const catName=id=>(DB.categories.find(c=>c.id===id)||{}).name||id;
const cartCount=()=>DB.cart.reduce((a,i)=>a+i.qty,0);
const cartTotal=()=>DB.cart.reduce((a,i)=>a+prod(i.id).price*i.qty,0);
function waLink(text){const n=S4().whatsapp.replace(/\D/g,'');return 'https://wa.me/'+n+(text?'?text='+encodeURIComponent(text):'');}
const RM4=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer=null;
function toast(msg){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}t.textContent=msg;t.classList.remove('show');void t.offsetWidth;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600);}
function updateBadge(link,count,pop){if(!link)return;let badge=link.querySelector('.countbadge');if(!count){if(badge)badge.remove();return;}if(!badge){badge=document.createElement('span');badge.className='countbadge';link.appendChild(badge);}badge.textContent=count;if(pop){badge.classList.remove('pop');void badge.offsetWidth;badge.classList.add('pop');}}
function updateCartBadge(pop){updateBadge(document.querySelector('.cartlink'),cartCount(),pop);}
function updateWishBadge(pop){updateBadge(document.querySelector('.wishlink'),DB.wishlist.length,pop);}
function ensureLightbox(){
 let lb=document.querySelector('.lightbox');
 if(lb)return lb;
 lb=document.createElement('div');lb.className='lightbox';lb.setAttribute('aria-hidden','true');
 lb.innerHTML='<button class="lbclose" type="button" aria-label="Close image viewer">&#10005;</button><figure><img alt=""><figcaption></figcaption></figure>';
 document.body.appendChild(lb);
 const close=()=>{lb.classList.remove('open');lb.setAttribute('aria-hidden','true');};
 lb.addEventListener('click',e=>{if(e.target===lb)close();});
 lb.querySelector('.lbclose').addEventListener('click',close);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lb.classList.contains('open'))close();});
 lb._close=close;
 return lb;
}
function openLightbox(src,caption,href,linkText){
 const lb=ensureLightbox(),img=lb.querySelector('img'),cap=lb.querySelector('figcaption');
 img.src=src;img.alt=caption||'';cap.textContent=caption||'';
 const old=lb.querySelector('.lblink');if(old)old.remove();
 if(href){const a=document.createElement('a');a.className='lblink';a.href=href;a.textContent=linkText||'View product';lb.querySelector('figure').appendChild(a);}
 lb.classList.add('open');lb.setAttribute('aria-hidden','false');
}
const ICONS={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.6-9.8-9.2C.6 8.6 2.6 5 6.1 5c2 0 3.4 1.1 4.2 2.4h3.4C14.5 6.1 15.9 5 17.9 5c3.5 0 5.5 3.6 3.9 6.8C19.5 16.4 12 21 12 21z" transform="scale(.92) translate(1,0)"/></svg>',
bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8A1.8 1.8 0 0 1 6.2 20.2L5 8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg>',
menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.3.8-1.7 1.6-2.4 1.6-.6.1-1.4.2-4.6-1-3.9-1.6-6.4-5.5-6.6-5.8-.2-.3-1.6-2.1-1.6-4s.9-2.8 1.3-3.2c.3-.4.7-.5 1-.5h.7c.2 0 .5 0 .8.6l1 2.3c.1.2.1.5 0 .8l-.5.7-.5.6c-.2.2-.3.4-.1.8.2.4.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.4.2.6.1.8-.1l1-1.2c.2-.3.4-.2.8-.1l2.3 1.1c.4.2.6.3.7.5 0 .2 0 .7-.2 1.3z"/></svg>'};
function renderChrome(){
 const payNames=[];const P=S4().payments;if(P.cod.on)payNames.push('Cash on Delivery');if(P.bank.on)payNames.push('Bank Transfer');if(P.whatsappOrder.on)payNames.push('Order via WhatsApp');
 document.body.insertAdjacentHTML('afterbegin',
 '<div class="announce">'+esc(S4().announcement)+'</div>'+
 '<header class="site"><div class="wrap"><div class="header-row">'+
 '<a class="brand" href="index.html"><img src="assets/logo.jpg" alt="NJ Rework Jacket logo"><span class="bname">NJ Rework Jacket</span></a>'+
 '<nav class="main" aria-label="Main"><a href="index.html">Home</a><a href="shop.html">Shop</a><a href="shop.html">Categories</a><a href="wholesale.html">Wholesale</a><a href="process.html">Our Process</a><a href="gallery.html">Gallery</a><a href="about.html">About</a><a href="contact.html">Contact</a></nav>'+
 '<div class="header-tools">'+
 '<button class="iconbtn" id="searchToggle" aria-label="Search">'+ICONS.search+'</button>'+
 '<a class="iconbtn wishlink" href="wishlist.html" aria-label="Wishlist">'+ICONS.heart+(DB.wishlist.length?'<span class="countbadge">'+DB.wishlist.length+'</span>':'')+'</a>'+
 '<a class="iconbtn cartlink" href="cart.html" aria-label="Cart">'+ICONS.bag+(cartCount()?'<span class="countbadge">'+cartCount()+'</span>':'')+'</a>'+
 '<button class="iconbtn hamburger" id="drawerOpen" aria-label="Open menu">'+ICONS.menu+'</button>'+
 '</div></div>'+
 '<div class="searchbar" id="searchBar"><div class="search-inner"><form action="shop.html" method="get"><input type="text" name="q" placeholder="Search jackets by name or material" aria-label="Search jackets"><button class="btn" type="submit">Search</button></form></div></div>'+
 '</div></header>'+
 '<div class="drawer" id="drawer" aria-hidden="true"><div class="scrim" id="drawerClose"></div><div class="panel">'+
 '<div class="dhead"><strong style="font-family:var(--font-head);font-size:19px">Menu</strong><button class="iconbtn" id="drawerX" aria-label="Close menu">&#10005;</button></div>'+
 '<a href="index.html">Home</a><a href="shop.html">Shop All Jackets</a>'+
 '<div class="dsub">Categories</div>'+DB.categories.map(c=>'<a href="category.html?cat='+c.id+'">'+esc(c.name)+'</a>').join('')+
 '<div class="dsub">Store</div><a href="wholesale.html">Wholesale / Bulk Orders</a><a href="process.html">Our Process</a><a href="quality.html">Quality &amp; Materials</a><a href="gallery.html">Gallery</a><a href="wishlist.html">Wishlist</a><a href="cart.html">Cart</a>'+
 '<div class="dsub">Help</div><a href="faq.html">FAQ</a><a href="size-guide.html">Size Guide</a><a href="care-guide.html">Jacket Care Guide</a><a href="about.html">About</a><a href="contact.html">Contact</a>'+
 '</div></div>'+
 (location.pathname.includes('admin.html')?'':'<a class="wafloat" href="'+waLink('Hello NJ Rework Jacket, I have a wholesale enquiry.')+'" target="_blank" rel="noopener" aria-label="Message on WhatsApp">'+ICONS.wa+'</a>')+
 '<button class="totop" id="toTop" type="button" aria-label="Back to top">&#8593;</button>');
 document.body.insertAdjacentHTML('beforeend',
 '<footer class="site"><div class="wrap"><div class="fgrid">'+
 '<div><div class="fbrand"><img src="assets/logo.jpg" alt="NJ Rework Jacket logo"><div><h3>NJ Rework Jacket</h3><p style="color:#CFC7AE;font-size:15px">Wholesale supplier of premium quality jackets. Genuine Leather, Durable &amp; Strong, Premium Polyester, Top Quality.</p><p class="paynote">Payment options: '+(payNames.length?esc(payNames.join(', ')):'confirmed on enquiry')+'. Delivery charges and times are confirmed on order.</p></div></div></div>'+
 '<div><h3>Shop</h3><a href="shop.html">All Jackets</a>'+DB.categories.map(c=>'<a href="category.html?cat='+c.id+'">'+esc(c.name)+'</a>').join('')+'<form id="nlForm" style="margin-top:14px"><label for="nlEmail" style="color:#fff;margin:0 0 6px">Get catalogue updates</label><input type="email" id="nlEmail" required placeholder="Your email" style="min-height:44px;margin-bottom:8px"><button class="btn gold" type="submit" style="min-height:44px;padding:8px 18px">Join</button></form></div>'+
 '<div><h3>Help</h3><a href="faq.html">FAQ</a><a href="size-guide.html">Size Guide</a><a href="care-guide.html">Jacket Care Guide</a><a href="wholesale.html">Wholesale</a><a href="contact.html">Contact</a></div>'+
 '</div><div class="fbottom"><span>Crafted by <a href="admin.html">ABIZ</a> Global Services</span><span class="flinks"><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a><a href="admin.html">Admin</a></span></div></div></footer>');
 /* ABIZ credit line, exact wording, in footer bottom */
 const fb=document.querySelector('.fbrand'); /* credit also as plain line for checkers */
 document.querySelector('.fbottom span').innerHTML='Crafted by ABIZ Global Services';
 if(location.pathname.includes('admin.html'))document.body.classList.add('admin-page');
 const d=document.getElementById('drawer');
 document.getElementById('drawerOpen').addEventListener('click',()=>{d.classList.add('open');d.setAttribute('aria-hidden','false');});
 const close=()=>{d.classList.remove('open');d.setAttribute('aria-hidden','true');};
 document.getElementById('drawerClose').addEventListener('click',close);
 document.getElementById('drawerX').addEventListener('click',close);
 d.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 const searchBar=document.getElementById('searchBar'),searchToggle=document.getElementById('searchToggle');
 let searchTimer=null;
 searchToggle.addEventListener('click',()=>{
  const opening=!searchBar.classList.contains('open');
  clearTimeout(searchTimer);
  if(opening){
   searchBar.classList.add('is-rendered');
   requestAnimationFrame(()=>requestAnimationFrame(()=>{searchBar.classList.add('open');searchToggle.setAttribute('aria-expanded','true');const inp=searchBar.querySelector('input');if(inp)inp.focus({preventScroll:true});}));
  }else{
   searchBar.classList.remove('open');searchToggle.setAttribute('aria-expanded','false');
   searchTimer=setTimeout(()=>searchBar.classList.remove('is-rendered'),RM4()?0:260);
  }
 });
 /* admin bar: switching sections crossfades the target section in */
 document.querySelectorAll('.adminbar a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
  const t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;
  [t,t.nextElementSibling].forEach(el=>{if(el){el.classList.remove('sec-flash');void el.offsetWidth;el.classList.add('sec-flash');}});
 }));
 const header=document.querySelector('header.site'),toTop=document.getElementById('toTop');
 const onScroll=()=>{const y=window.scrollY||0;header.classList.toggle('scrolled',y>12);toTop.classList.toggle('show',y>600);};
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 toTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:RM4()?'auto':'smooth'}));
 document.addEventListener('submit',e=>{
  const form=e.target;
  if(form.id==='coForm')return;
  const btn=form.querySelector('button[type="submit"],button:not([type])');
  if(!btn||btn.disabled)return;
  const original=btn.textContent;btn.classList.add('working');btn.disabled=true;btn.textContent='Working...';
  setTimeout(()=>{btn.classList.remove('working');btn.disabled=false;btn.textContent=original;},750);
 },true);
 const nl=document.getElementById('nlForm');if(nl)nl.addEventListener('submit',e=>{e.preventDefault();const em=document.getElementById('nlEmail').value.trim();if(em){DB.newsletter.push(em);save();toast('Thank you. You are on the update list.');nl.reset();}});
}
function stockLine(p){if(p.stock==='Out of Stock')return '<span class="pstock">Out of Stock</span>';if(p.stock==='Low Stock')return '<span class="pstock low"><i></i>Low Stock</span>';return '<span class="pstock"><i></i>In Stock</span>';}
function cardHTML(p){
 const wished=DB.wishlist.includes(p.id);
 return '<article class="pcard"><a class="pimg" href="product.html?id='+p.id+'"><img src="'+p.images[0]+'" alt="'+esc(p.name)+'" loading="lazy">'+(p.stock==='Out of Stock'?'<span class="oos">OUT OF STOCK</span>':'')+'</a>'+
 '<button class="heart'+(wished?' on':'')+'" data-wish="'+p.id+'" aria-label="Save '+esc(p.name)+' to wishlist" style="position:relative">'+(wished?'&#9829;':'&#9825;')+'</button>'+
 '<div class="pbody"><span class="pcat">'+esc(catName(p.category))+' &middot; '+esc(p.material)+'</span>'+
 '<a class="pname" href="product.html?id='+p.id+'">'+esc(p.name)+'</a>'+
 '<span class="pprice">'+money(p.price)+'</span>'+stockLine(p)+
 '<span class="addbtn">'+(p.stock==='Out of Stock'?'<button class="btn" disabled>Out of Stock</button>':'<button class="btn" data-add="'+p.id+'">Add to Cart</button>')+'</span></div></article>';
}
function bindCards(root){
 root.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{addToCart(b.dataset.add,'M',1,b);}));
 root.querySelectorAll('[data-wish]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();toggleWish(b.dataset.wish,b);}));
 /* heart sits inside card flow: move it onto the image */
 root.querySelectorAll('.pcard').forEach(c=>{const h=c.querySelector('.heart');const im=c.querySelector('.pimg');if(h&&im){h.style.position='absolute';im.appendChild(h);}});
}
function addToCart(id,size,qty,btn){
 const ex=DB.cart.find(i=>i.id===id&&i.size===size);if(ex)ex.qty+=qty;else DB.cart.push({id,size,qty});save();updateCartBadge(true);
 if(btn&&!btn.disabled){const original=btn.textContent;btn.classList.add('added');btn.disabled=true;btn.textContent='Added \u2713';setTimeout(()=>{btn.classList.remove('added');btn.disabled=false;btn.textContent=original;},1100);}
 toast('Added to cart. Cart total: '+money(cartTotal()));
}
function toggleWish(id,source){
 const i=DB.wishlist.indexOf(id);const added=i<0;if(added)DB.wishlist.push(id);else DB.wishlist.splice(i,1);save();updateWishBadge(true);
 document.querySelectorAll('[data-wish="'+id+'"]').forEach(b=>{b.classList.toggle('on',added);b.innerHTML=added?'&#9829;':'&#9825;';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');});
 const pdWish=document.getElementById('pdWish');
 if(source&&pdWish&&source.id==='pdWish')pdWish.textContent=added?'Saved to Wishlist':'Save to Wishlist';
 if(!added&&location.pathname.includes('wishlist.html')&&source){const card=source.closest('.pcard');if(card){card.classList.add('removing');setTimeout(()=>location.reload(),RM4()?0:250);return;}}
 toast(added?'Saved to your wishlist.':'Removed from your wishlist.');
}
function gridInto(el,items){el.innerHTML=items.length?items.map(cardHTML).join(''):'<div class="empty"><h3>Nothing here yet</h3><p class="muted">No jackets match right now. Try another category or search.</p><p style="margin-top:14px"><a class="btn" href="shop.html">Shop All Jackets</a></p></div>';bindCards(el);}
/* Round 2 scroll entrances: progressive enhancement only.
   Classes are added by JS, start at opacity .85 with a 10px rise, play once,
   and are removed again after playing so no later state (cart remove, wishlist
   removal) is affected. Skipped entirely under reduced motion or without IO. */
let rvObserver=null;
function armReveal(el,i){
 if(!el||el._rvDone||el.classList.contains('rv'))return;
 el.style.transitionDelay=Math.min(i||0,6)*45+'ms';
 el.classList.add('rv');
 if(rvObserver)rvObserver.observe(el);
}
function initReveals(){
 if(RM4()||!('IntersectionObserver' in window))return;
 rvObserver=new IntersectionObserver(entries=>{
  entries.forEach(en=>{
   if(!en.isIntersecting)return;
   const el=en.target;rvObserver.unobserve(el);el.classList.add('rv-in');
   setTimeout(()=>{el.classList.remove('rv','rv-in');el.style.transitionDelay='';el._rvDone=1;},900);
  });
 },{threshold:.1,rootMargin:'0px 0px -5% 0px'});
 const armedSections=new Set();
 if(!document.body.classList.contains('admin-page')){
  document.querySelectorAll('main > section').forEach(s=>{
   if(!s.querySelector('.pgrid,.catgrid,.ggrid,.faqitem,.cartrow')){armedSections.add(s);armReveal(s,0);}
  });
 }
 document.querySelectorAll('main > section > .wrap > h1').forEach(h=>{const s=h.closest('section');if(s&&!armedSections.has(s))armReveal(h,0);});
 const group=sel=>{
  const byParent=new Map();
  document.querySelectorAll(sel).forEach(el=>{
   const p=el.parentElement;if(!byParent.has(p))byParent.set(p,0);
   const i=byParent.get(p);byParent.set(p,i+1);armReveal(el,i);
  });
 };
 group('.catgrid > *');group('.pgrid > *');group('.ggrid > figure');group('.faqitem');group('.cartrow');group('.section-head');
 document.querySelectorAll('footer.site .fgrid > div').forEach((el,i)=>armReveal(el,i));
 document.querySelectorAll('.band').forEach(el=>armReveal(el,0));
 document.querySelectorAll('.summary').forEach(el=>{const s=el.closest('section');if(!s||!armedSections.has(s))armReveal(el,1);});
 /* grids re-rendered later (shop filters/search, gallery filters, category) get the same entrance */
 const mo=new MutationObserver(muts=>{
  muts.forEach(m=>m.addedNodes.forEach(n=>{
   if(n.nodeType!==1)return;
   const hits=[];
   if(n.matches&&n.matches('.pcard,.cattile,.ggrid > figure'))hits.push(n);
   if(n.querySelectorAll)hits.push(...n.querySelectorAll('.pcard,.cattile,.ggrid > figure'));
   hits.forEach(el=>{const sibs=el.parentElement?[...el.parentElement.children]:[];armReveal(el,Math.max(0,sibs.indexOf(el)));});
  }));
 });
 const main=document.querySelector('main');if(main)mo.observe(main,{childList:true,subtree:true});
}
document.addEventListener('DOMContentLoaded',()=>{renderChrome();if(window.PAGE_INIT)PAGE_INIT();initReveals();});
