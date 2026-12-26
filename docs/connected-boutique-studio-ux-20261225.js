"use strict";
// JORSMART_SHOP_DISCOVERY_V4: optional cinematic showroom, quick catalogue, honest filters and saved styles.
// JORSMART_DYNAMIC_CATALOGUE_V2: Supabase is authoritative for the original Shop collection.
(()=>{
const $=id=>document.getElementById(id);
const cat=p=>p.category==="Slides"?"slides":p.category==="Boots"?"boots":p.category==="Loafers"||p.category==="Dress Shoes"?"loafers":"casual";
const price=p=>p.price_pesewas==null?"Price on request":"GH₵ "+(p.price_pesewas/100).toFixed(2);
const sizes=p=>Array.isArray(p.sizes_eu)?p.sizes_eu:[];
const safePhoto=x=>typeof x==="string"&&(x.startsWith("/images/")||x.startsWith("https://llrqbsbajpltiggxnefa.supabase.co/storage/v1/object/public/jorsmart-product-photos/staging/"))?x:"";
const photo=p=>safePhoto(p.image_path);
// Owner-approved existing color photos; optional, never required for new listings.
const knownColorPhotos={
 "abwoy-timberland-brown":{main:"/images/15-brown-suede-timberland-laceup.jpg",colors:{"Black":"/images/16-black-suede-timberland-laceup.jpg"}},
 "patent-loafer":{main:"/images/loafer-black-white-patent.jpg",colors:{"Burgundy/White":"/images/11-burgundy-white-two-tone-patent-loafer.jpg"}}
};
const variantFor=(p,color)=>(Array.isArray(p.studio_variant_display)?p.studio_variant_display:[]).find(v=>v&&v.name===color);
const availabilityFor=(p,color)=>variantFor(p,color)?.availability||"unconfirmed";
const photoFor=(p,color)=>{const v=variantFor(p,color);if(v?.image&&(v.image.startsWith("/images/")||v.image.startsWith("https://llrqbsbajpltiggxnefa.supabase.co/storage/v1/object/public/jorsmart-product-photos/staging/")))return v.image;const match=knownColorPhotos[p.slug];return match&&photo(p)===match.main&&(p.available_colors||[]).includes(color)&&Object.hasOwn(match.colors,color)?match.colors[color]:photo(p);};
const photoLink=(p,color)=>{try{const src=photoFor(p,color);return src?new URL(src,location.origin).href:"";}catch{return "";}};
const productLink=p=>location.origin+"/boutique-connected-preview/?product="+encodeURIComponent(p.slug)+"&view=shop#shop";
const whatsapp=text=>"https://wa.me/233558102770?text="+encodeURIComponent(text);
const contact=(p,color="Not selected",size="")=>whatsapp("Hello JorSmart! I would like to enquire about "+p.name+". Preferred color: "+color+(size?(". EU size: "+size):"")+". "+price(p)+". Please confirm stock and delivery.\nProduct: "+productLink(p)+"\nPhoto: "+photoLink(p,color));
// JORSMART_LAB_RECONCILE_V3: update edited records and remove stale cards on outage.
// JORSMART_VARIANT_GROUP_V1: group only staff-specified shared styles.
const bagKey="jorsmart-connected-bag-v2";
function readBag(){try{const o=JSON.parse(localStorage.getItem(bagKey)||"[]");return Array.isArray(o)?o.filter(x=>x&&typeof x.slug==="string"&&x.slug.length<=160&&typeof x.color==="string"&&x.color.length<=80&&Number.isInteger(x.size)&&x.size>=30&&x.size<=55&&Number.isInteger(x.qty)&&x.qty>=1&&x.qty<=20).slice(0,100):[];}catch{return [];}}
let data=[],enabled=false,bag=readBag(),catalogueOnline=false,mutating=false,pending=false,lastSignature="";
function saveBag(){try{localStorage.setItem(bagKey,JSON.stringify(bag));}catch{}}
const favoritesKey="jorsmart-favorites-v1";function readFavorites(){try{const x=JSON.parse(localStorage.getItem(favoritesKey)||"[]");return new Set(Array.isArray(x)?x.filter(v=>typeof v==="string"&&v.length<=180).slice(0,300):[]);}catch{return new Set()}}
let favorites=readFavorites(),showingFavorites=false,shopMode=true;const saveFavorites=()=>{try{localStorage.setItem(favoritesKey,JSON.stringify([...favorites]));}catch{}};
function addItem(p,size,color){const existing=bag.find(x=>x.slug===p.slug&&x.size===size&&x.color===color);if(existing)existing.qty=Math.min(20,existing.qty+1);else if(bag.length<100)bag.push({slug:p.slug,size,color,qty:1});saveBag();badge();}

let chosenColor="";let previousFocus=null;let roomZone=null;let spotlightType="slides";
const groupKey=p=>p.style_group?"style:"+p.style_group.trim().toLowerCase():"single:"+p.slug;
const family=p=>data.filter(v=>groupKey(v)===groupKey(p));
const families=()=>{const done=new Set();return data.filter(p=>{const k=groupKey(p);if(done.has(k))return false;done.add(k);return true;});};
const colorText=p=>p.color_name||(Array.isArray(p.available_colors)&&p.available_colors.length===1?p.available_colors[0]:"Color on request");
const ownColors=p=>Array.isArray(p.available_colors)&&p.available_colors.length?p.available_colors:[colorText(p)];
const choices=p=>[...new Set(family(p).flatMap(ownColors))];
const stockLabel=p=>{const values=family(p).flatMap(v=>ownColors(v).map(c=>availabilityFor(v,c)));return values.includes("in_stock")?"Color stock confirmed":values.length&&values.every(v=>v==="out_of_stock")?"Out of stock":"Stock on request";};
const knownSizeLabel=p=>{const values=[...new Set(family(p).flatMap(sizes))].sort((a,b)=>a-b);return values.length?"Listed EU sizes: "+values.join(", "):"EU size on request";};
const saveKey=p=>groupKey(p);
function setFavorite(p){const key=saveKey(p);if(favorites.has(key))favorites.delete(key);else favorites.add(key);saveFavorites();refreshFavorites();update();}
function favoriteButton(p){const b=document.createElement("button");b.type="button";b.className="jor-favorite";b.dataset.favorite=saveKey(p);b.dataset.name=p.name;b.onclick=()=>setFavorite(p);return b;}
function refreshFavorites(){for(const b of document.querySelectorAll("[data-favorite]")){const on=favorites.has(b.dataset.favorite);b.textContent=on?"♥ Saved":"♡ Save";b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",(on?"Remove from favorites: ":"Save to favorites: ")+b.dataset.name);}const nav=$("jor-favorites");if(nav)nav.textContent=(showingFavorites?"♥":"♡")+" Favorites"+(favorites.size?" ("+favorites.size+")":"");const pill=$("jor-fav-toggle");if(pill)pill.setAttribute("aria-pressed",String(showingFavorites));}
function setFavorites(on){showingFavorites=on;refreshFavorites();update();}
function setMode(mode){shopMode=mode!=="showroom";document.documentElement.classList.toggle("jor-quick-shop",shopMode);const quick=$("jor-quick-mode"),cinema=$("jor-showroom-mode");quick?.setAttribute("aria-pressed",String(shopMode));cinema?.setAttribute("aria-pressed",String(!shopMode));}
function clearAdvanced(){for(const id of ["jor-size-filter","jor-color-filter","jor-stock-filter","jor-price-filter","jor-sort"]){const el=$(id);if(el)el.value="";}}
function updateFilterOptions(){const boot=document.querySelector('[data-filter="boots"]');if(boot)boot.hidden=!data.some(p=>cat(p)==="boots");const values=[...new Set(data.flatMap(ownColors).filter(v=>v!=="Color on request"))].sort((a,b)=>a.localeCompare(b));const c=$("jor-color-filter");if(c){const prev=c.value;c.replaceChildren(new Option("All colors",""),...values.map(v=>new Option(v,v)));if(values.includes(prev))c.value=prev;}const known=[...new Set(data.flatMap(sizes))].filter(Number.isInteger).sort((a,b)=>a-b);const el=$("jor-size-filter");if(el){const prev=el.value;el.replaceChildren(new Option("All EU sizes",""),...known.map(n=>new Option("EU "+n,String(n))));if(known.map(String).includes(prev))el.value=prev;}}
function addDiscoveryControls(){
 const wrap=document.createElement("section");wrap.id="jor-mode";wrap.className="jor-mode";wrap.setAttribute("aria-label","Choose how to browse");wrap.innerHTML='<div><p class="eyebrow">YOUR WAY TO SHOP</p><h2>Find your fit.</h2><p>Luxury footwear, simple shopping. Dispatching from Adum, Kumasi.</p></div><div class="jor-mode-buttons"><button id="jor-quick-mode" type="button" aria-pressed="true">Shop collection</button><button id="jor-showroom-mode" type="button" aria-pressed="false">Explore showroom</button></div>';document.querySelector(".preview-label")?.after(wrap);
 const filters=document.createElement("div");filters.id="jor-advanced";filters.className="jor-advanced";filters.innerHTML='<div class="jor-advance-head"><h3>Find your pair</h3><button id="jor-fav-toggle" type="button" aria-pressed="false">♡ Favorites</button></div><div class="jor-filter-grid"><label>Listed EU size<select id="jor-size-filter"><option value="">All EU sizes</option></select></label><label>Listed color<select id="jor-color-filter"><option value="">All colors</option></select></label><label>Color stock<select id="jor-stock-filter"><option value="">Any stock status</option><option value="in_stock">Confirmed color stock</option><option value="unconfirmed">Stock on request</option><option value="out_of_stock">Out of stock</option></select></label><label>Price (GH₵)<select id="jor-price-filter"><option value="">Any price</option><option value="under300">Under 300</option><option value="300to500">300–500</option><option value="over500">Over 500</option><option value="request">Price on request</option></select></label><label>Sort<select id="jor-sort"><option value="">Name A–Z</option><option value="priceup">Price: low to high</option><option value="pricedown">Price: high to low</option></select></label></div><p class="jor-filter-tip">Filters use published catalogue details; unlisted colors, sizes and prices are not guessed.</p>';document.querySelector(".shop-controls")?.after(filters);
 const nav=document.createElement("nav");nav.className="jor-mobile-nav";nav.setAttribute("aria-label","Quick shopping navigation");nav.innerHTML='<button id="jor-shop-nav" type="button">⌂ Shop</button><button id="jor-search-nav" type="button">⌕ Search</button><button id="jor-favorites" type="button">♡ Favorites</button><button id="jor-bag-nav" type="button">▣ Bag <span id="jor-mobile-bag">0</span></button>';document.body.append(nav);
 $("jor-quick-mode").onclick=()=>{setFavorites(false);goShop();};$("jor-showroom-mode").onclick=()=>{setMode("showroom");$("showroom")?.scrollIntoView({behavior:"auto"});};
 $("jor-shop-nav").onclick=()=>{setFavorites(false);goShop();};$("jor-search-nav").onclick=()=>{setFavorites(false);goShop();$("filterSearch")?.focus();};
 $("jor-favorites").onclick=()=>{setMode("shop");setFavorites(!showingFavorites);goShop();};$("jor-bag-nav").onclick=()=>showBag();$("jor-fav-toggle").onclick=()=>setFavorites(!showingFavorites);
 for(const id of ["jor-size-filter","jor-color-filter","jor-stock-filter","jor-price-filter","jor-sort"])$(id)?.addEventListener("change",update);
 const initial=new URL(location.href);setMode(initial.searchParams.get("view")==="shop"?"shop":initial.searchParams.get("view")==="showroom"||["#showroom","#spotlight","#top"].includes(initial.hash)?"showroom":"shop");refreshFavorites();
}
const css=document.createElement("style");
css.textContent="/* JorSmart connected boutique: warm boutique palette, accessible controls */\n#productGrid .live-shoe{min-width:0;border-radius:14px;overflow:hidden;background:#211e1b;color:#f7f2e9;border:1px solid #554a3e;box-shadow:0 8px 24px #0002;display:flex;flex-direction:column}\n#productGrid .live-shoe[hidden]{display:none!important}\n#productGrid .live-shoe .live-photo-button{display:block;border:0;padding:0;width:100%;border-radius:0;background:#e9e3da;overflow:hidden}\n#productGrid .live-shoe img{width:100%;aspect-ratio:4/4.5;object-fit:contain;background:#e9e3da;display:block;filter:none!important}\n#productGrid .live-shoe .live-body{min-width:0;padding:clamp(.7rem,2vw,1rem);display:flex;flex:1;flex-direction:column;gap:.48rem}\n#productGrid .live-shoe h3{margin:0;font-size:clamp(.98rem,2vw,1.14rem);line-height:1.3;overflow-wrap:anywhere;color:inherit}\n#productGrid .live-shoe p{color:inherit;margin:0;font-weight:650}\n#productGrid .live-shoe small{color:#e1d6c6;line-height:1.4;font-size:.83rem;overflow-wrap:anywhere}\n#productGrid .live-shoe .live-actions{display:grid;gap:.48rem;margin-top:auto}\n#productGrid .live-shoe .live-actions button,#live-bag button,#live-bag a{background:#e9ba83;color:#1c1713;border:1px solid transparent;border-radius:8px;padding:.65rem .8rem;min-height:44px;text-decoration:none;font:inherit;font-weight:650;cursor:pointer;text-align:center}\n#productGrid .live-shoe .live-actions .live-secondary{background:transparent;color:#f1d9ba;border-color:#927b61}\n#live-bag{border:1px solid #ac967b;border-radius:18px;background:#f5f0e8;color:#211b17;max-height:calc(100dvh - 24px);overflow:auto;width:min(470px,calc(100vw - 24px));padding:clamp(14px,4vw,24px);margin:auto;box-sizing:border-box}\n#live-bag::backdrop{background:#000b}\n#live-bag .live-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:.65rem}\n#live-bag h2{font-size:clamp(1.25rem,5vw,1.6rem);line-height:1.2;margin:0;color:#221b16}\n#live-bag label{display:block;margin-top:.85rem;font-weight:650;color:#211b17}\n#live-bag input,#live-bag select{display:block;width:100%;min-height:48px;padding:.6rem;color:#211b17;background:#fff;border:1px solid #8f8070;border-radius:8px;font:16px system-ui,sans-serif;margin:.3rem 0;box-sizing:border-box}\n#live-bag .live-detail-photo{display:block;width:100%;height:clamp(165px,35vh,260px);object-fit:contain;border-radius:12px;background:#e7e1d9;filter:none!important}\n#live-bag .live-photo-actions{display:flex;gap:8px;flex-wrap:wrap;margin:.5rem 0}\n#live-bag .live-photo-actions>*{font-size:.85rem;background:transparent;border:1px solid #a08e78}\n#live-bag .live-detail-actions{display:grid;gap:10px;margin-top:12px}\n#live-bag .live-detail-actions a,#live-bag a[href*=\"wa.me\"]{background:#155c43;color:#fff}\n#live-bag .live-hint,#live-bag .live-error{font-size:.88rem;line-height:1.4;margin:.4rem 0;color:#514940}\n#live-bag .live-error:not(:empty){color:#9e2828;font-weight:650}\n#live-bag .live-price{font-size:1.18rem;font-weight:750;color:#211b17;margin:.7rem 0}\n#live-bag .live-row{display:grid;grid-template-columns:64px 1fr;gap:.45rem .7rem;border-bottom:1px solid #c4b9ac;padding:.9rem 0;align-items:center}\n#live-bag .live-row img{grid-row:span 3;width:64px;height:76px;object-fit:contain;background:#e7e1d9;border-radius:6px;filter:none!important}\n#live-bag .live-row p{margin:0;font-size:.9rem}\n#live-bag .live-row button{justify-self:start;background:transparent;border:1px solid #9c8c79}\n#live-bag #live-content>a,#live-bag #live-content>button{display:block;width:100%;margin-top:.65rem;box-sizing:border-box}\n#live-bag #live-close{background:transparent;border:1px solid #9c8b75;flex:none}\n#live-bag button:focus-visible,#live-bag a:focus-visible,#live-bag select:focus-visible,#live-bag input:focus-visible,#productGrid button:focus-visible,.filters button:focus-visible,.header a:focus-visible,.header button:focus-visible{outline:3px solid #9b682a;outline-offset:3px}\nhtml[data-jorsmart-theme=light] #productGrid .live-shoe{background:#fffaf1;color:#251e18;border-color:#cabdad}\nhtml[data-jorsmart-theme=light] #productGrid .live-shoe small{color:#51483d}\nhtml[data-jorsmart-theme=light] #productGrid .live-shoe .live-actions .live-secondary{color:#49372a;border-color:#927b61}\n#roomItems button{min-width:0;min-height:44px}\n#filterSearch{font-size:16px}\n.jor-clear{border:1px solid currentColor;border-radius:8px;padding:.5rem .75rem;background:transparent;color:inherit;min-height:44px;margin:.4rem 0}\n#shop,#showroom,#how{scroll-margin-top:100px}\n@media(max-width:600px){#productGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#productGrid .live-shoe h3{font-size:.95rem}#productGrid .live-shoe .live-actions button{font-size:.86rem;padding:.5rem .3rem}#jorsmart-theme-settings{bottom:max(8px,env(safe-area-inset-bottom));left:8px}.whatsapp-float{bottom:max(8px,env(safe-area-inset-bottom))}.shop-controls .filters{overflow-x:auto;scrollbar-width:thin;max-width:100%}.shop-controls .filters button{min-height:44px;flex-shrink:0}}\n@media(max-width:350px){#productGrid{grid-template-columns:minmax(0,1fr)}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.reveal{opacity:1!important;transform:none!important}}\n\n.jor-clear[hidden]{display:none!important}#catalogStatus{color:#d0c4b4}html[data-jorsmart-theme=light] #catalogStatus{color:#53493f}.live-shoe .live-photo-button:focus-visible{outline-offset:-5px}\n#live-bag .live-quantity{display:flex;align-items:center;flex-wrap:wrap;gap:5px}#live-bag .live-quantity button{min-width:44px;min-height:44px;padding:.4rem .55rem}#live-bag button:disabled{opacity:.45;cursor:not-allowed}";
css.textContent+="\n/* Fast collection mode keeps the approved original cinematic scene available on request. */\nhtml.jor-quick-shop .hero-track,html.jor-quick-shop .ticker,html.jor-quick-shop #spotlight,html.jor-quick-shop #showroom {display:none}\nhtml.jor-quick-shop .collection-header.reveal {opacity:1!important;transform:none!important}\nhtml.jor-quick-shop #shop {padding-top:clamp(1.2rem,3vw,2.6rem)}\n.jor-mode{max-width:1400px;margin:0 auto;padding:clamp(1rem,3vw,2.2rem) clamp(1.1rem,4vw,3.2rem);display:flex;justify-content:space-between;gap:20px;align-items:center;background:linear-gradient(128deg,#2a2119,#181410);color:#fff6ea;border-bottom:1px solid #6a5541}\n.jor-mode h2{color:inherit;font-size:clamp(1.4rem,5vw,2.5rem);line-height:1.05;margin:.3rem 0;font-weight:640}\n.jor-mode p{color:inherit;margin:.3rem 0;line-height:1.5;max-width:42ch}\n.jor-mode .eyebrow{color:#e6bf91;font-size:.76rem}\n.jor-mode-buttons{display:flex;flex-wrap:wrap;gap:9px;align-items:center}\n.jor-mode button,.jor-advanced button,.jor-favorite,.jor-mobile-nav button{min-height:44px;padding:.5rem .9rem;border:1px solid #b89872;border-radius:9px;font:inherit;font-weight:650;color:inherit;background:transparent;cursor:pointer}\n.jor-mode button[aria-pressed=true],.jor-advanced button[aria-pressed=true]{background:#e7be87;color:#1c1713}\n.jor-advanced{border:1px solid #6d5d4d;border-radius:14px;padding:14px;margin:12px 0 18px;background:#211b16;color:#f4e7d6}\n.jor-advance-head{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px}\n.jor-advance-head h3{font:inherit;font-weight:700;margin:0;color:inherit}\n.jor-filter-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}\n.jor-filter-grid label{min-width:0;font-size:.82rem;font-weight:600;display:flex;flex-direction:column;gap:5px;color:inherit}\n.jor-filter-grid select{font:16px system-ui,sans-serif;min-height:44px;width:100%;padding:7px;border:1px solid #9e8161;border-radius:8px;background:#f5eee5;color:#211a13;box-sizing:border-box}\n.jor-filter-tip{font-size:.8rem;margin:.6rem 0 0;line-height:1.4;color:#dbcab6}\n.jor-card-head{display:flex;align-items:center;justify-content:space-between;gap:5px}\n.jor-favorite{font-size:.82rem;padding:.3rem .5rem;flex-shrink:0;line-height:1.2}\n.jor-favorite[aria-pressed=true]{color:#e8ba80;background:#3a2618}\n.jor-detail-link{color:inherit;text-decoration:none}.jor-detail-link:hover,.jor-detail-link:focus-visible{text-decoration:underline}\n#live-bag .jor-favorite{background:transparent;color:#251e18;border-color:#9e8161}\n#live-bag .jor-favorite[aria-pressed=true]{color:#7b451d;background:#efdbbf}\n.jor-swatches{display:flex;gap:6px;flex-wrap:wrap;margin:.4rem 0}\n#live-bag .jor-swatch{min-height:44px;background:transparent;border:1px solid #9e8161;color:#211b17;padding:.4rem .65rem;display:flex;align-items:center;gap:6px}\n#live-bag .jor-swatch[aria-pressed=true]{outline:2px solid #8a571e;background:#f0dcbd}\n.jor-color-dot{width:18px;height:18px;display:inline-block;border:1px solid #211b17;border-radius:50%;flex:none}\n.jor-mobile-nav{display:none}\nhtml[data-jorsmart-theme=light] .jor-mode{background:#f9f0e4;color:#252019;border-color:#d3b99a}\nhtml[data-jorsmart-theme=light] .jor-mode .eyebrow{color:#805a35}\nhtml[data-jorsmart-theme=light] .jor-advanced{background:#fffaf1;color:#261d16;border-color:#cbb89e}\nhtml[data-jorsmart-theme=light] .jor-filter-tip{color:#5b4b3a}\nhtml[data-jorsmart-theme=light] .jor-favorite[aria-pressed=true]{background:#f4dcbb;color:#754a23}\n.jor-mode button:focus-visible,.jor-advanced button:focus-visible,.jor-advanced select:focus-visible,.jor-mobile-nav button:focus-visible,.jor-favorite:focus-visible{outline:3px solid #d3a366;outline-offset:3px}\n@media(max-width:900px){.jor-filter-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}\n@media(max-width:600px){.jor-mode{flex-direction:column;align-items:flex-start;padding:1rem 1.15rem;gap:10px}.jor-filter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.jor-advanced{padding:10px}.jor-mode-buttons button{font-size:.9rem}.jor-mobile-nav{position:fixed;inset:auto 0 0 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;background:#1d1713;color:#f6e6d3;padding:5px 6px max(6px,env(safe-area-inset-bottom));box-shadow:0 -4px 22px #0003;z-index:45;border-top:1px solid #7a644a}.jor-mobile-nav button{min-width:0;font-size:.73rem;padding:.4rem .15rem;border:none;overflow-wrap:anywhere}.jor-mobile-nav button:focus-visible{outline-offset:-1px}.jor-mobile-nav #jor-mobile-bag{font-size:.68rem}.whatsapp-float{bottom:calc(60px + env(safe-area-inset-bottom))!important}.jor-quick-shop #jorsmart-theme-settings,#jorsmart-theme-settings{bottom:calc(60px + env(safe-area-inset-bottom))!important}body{padding-bottom:calc(68px + env(safe-area-inset-bottom))}.jor-card-head{align-items:flex-start;flex-wrap:wrap}}\n@media(max-width:350px){.jor-filter-grid{grid-template-columns:1fr}}\n";
css.textContent+="\n/* Website test enquiry: explicit test-only mode and responsive form */\n#live-bag .jor-test-only{display:block;background:#fff2d7;color:#623d08;border:1px solid #ba8a37;border-radius:10px;padding:.75rem;line-height:1.45;font-weight:650;font-size:.9rem;margin:.8rem 0}\n#live-bag .jor-test-summary{margin:.7rem 0;padding-left:1.25rem;color:#2e2119;font-size:.9rem;line-height:1.55}\n#live-bag .jor-test-form{display:grid;gap:.55rem}\n#live-bag .jor-test-form button,#live-bag .jor-test-entry{min-height:48px}\n#live-bag .jor-test-secondary{background:#fff3e0;border-color:#ad8650;color:#402815}\n#live-bag .jor-test-reference{font-size:1.25rem;font-weight:700;color:#3a281c;overflow-wrap:anywhere;margin:1rem 0}\n";
document.head.appendChild(css);
const modal=document.createElement("dialog");modal.id="live-bag";modal.setAttribute("aria-labelledby","live-title");modal.innerHTML='<div class="live-dialog-head"><h2 id="live-title">Your bag</h2><button type="button" id="live-close" aria-label="Close">Close ✕</button></div><div id="live-content"></div>';document.body.appendChild(modal);
const openModal=()=>{if(!modal.open){previousFocus=document.activeElement;modal.showModal();}};
modal.addEventListener("close",()=>{if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});});
$("live-close").addEventListener("click",()=>modal.close());
const badge=()=>{const n=String(bag.reduce((n,i)=>n+i.qty,0));if($("bagCount"))$("bagCount").textContent=n;if($("jor-mobile-bag"))$("jor-mobile-bag").textContent=n;};
function showBag(){
 const host=$("live-content");host.replaceChildren();$("live-title").textContent="Your bag";
 if(!bag.length){host.textContent="Your bag is empty. Browse the collection to find your next pair.";openModal();return;}
 if(!catalogueOnline){host.textContent="The catalogue is temporarily unavailable. Your bag is saved on this device; try again shortly.";openModal();return;}
 const valid=[];
 for(const item of bag){const p=data.find(x=>x.slug===item.slug);
  const div=document.createElement("div");div.className="live-row";
  const del=document.createElement("button");del.textContent="Remove";del.onclick=()=>{bag=bag.filter(x=>x!==item);saveBag();badge();showBag();};
  if(!p||!choices(p).includes(item.color)||availabilityFor(p,item.color)==="out_of_stock"||(sizes(p).length&&!sizes(p).includes(item.size))){const warning=document.createElement("p");warning.textContent="A saved selection is no longer available. Remove it and choose a current style.";div.append(warning,del);host.appendChild(div);continue;}
  valid.push(item);
  const thumb=document.createElement("img");thumb.src=photoFor(p,item.color);thumb.alt="";thumb.loading="lazy";
  const name=document.createElement("strong");name.textContent=p.name;
  const info=document.createElement("p");info.textContent="Color: "+item.color+" · EU "+item.size+" · "+price(p);
  const qty=document.createElement("div");qty.className="live-quantity";const minus=document.createElement("button");minus.textContent="−";minus.setAttribute("aria-label","Decrease quantity for "+p.name);minus.disabled=item.qty<=1;minus.onclick=()=>{item.qty--;saveBag();badge();showBag();};const count=document.createElement("span");count.textContent="Qty "+item.qty;const plus=document.createElement("button");plus.textContent="+";plus.setAttribute("aria-label","Increase quantity for "+p.name);plus.disabled=item.qty>=20;plus.onclick=()=>{item.qty++;saveBag();badge();showBag();};qty.append(minus,count,plus,del);
  div.append(thumb,name,info,qty);host.appendChild(div);
 }
 const wa=document.createElement("a");wa.textContent="Send bag enquiry on WhatsApp";wa.target="_blank";wa.rel="noopener noreferrer";
 wa.href=whatsapp("Hello JorSmart, please confirm stock, prices and delivery for my bag:\n"+valid.map(i=>{const p=data.find(x=>x.slug===i.slug);return p?p.name+" · "+i.color+" · EU "+i.size+" · Qty "+i.qty+" ("+price(p)+")\nPhoto: "+photoLink(p,i.color):"";}).join("\n\n"));
 if(valid.length){host.appendChild(wa);if(valid.length===bag.length&&valid.length<=20&&valid.reduce((sum,i)=>sum+i.qty,0)<=100){const test=document.createElement("button");test.type="button";test.className="jor-test-entry jor-test-secondary";test.textContent="Test website enquiry";test.onclick=()=>showTestEnquiry(valid);host.appendChild(test);}else{const msg=document.createElement("p");msg.className="live-hint";msg.textContent="Website testing requires current selections (up to 20 items and 100 pairs). Remove unavailable or excess selections to try the test form.";host.append(msg);}}const more=document.createElement("button");more.textContent="Continue shopping";more.onclick=()=>modal.close();host.appendChild(more);const note=document.createElement("p");note.textContent="Enquiry only. No payment is collected. We confirm stock, prices and delivery before payment.";host.appendChild(note);openModal();
}
function showTestEnquiry(valid){
 const host=$("live-content");host.replaceChildren();$("live-title").textContent="Test website enquiry";
 const notice=document.createElement("p");notice.className="jor-test-only";notice.textContent="STAGING TEST ONLY. This submits a fictional enquiry to the private test inbox. No actual purchase, payment, customer message, or delivery is made. Do not enter real customer information.";
 const intro=document.createElement("p");intro.className="live-hint";intro.textContent="These selections come from your bag. Stock and prices still require confirmation.";
 const items=valid.map(i=>({product_slug:i.slug,size_eu:i.size,color_name:i.color==="Color on request"?"":i.color,quantity:i.qty}));
 const summary=document.createElement("ul");summary.className="jor-test-summary";for(const i of valid){const p=data.find(x=>x.slug===i.slug);const row=document.createElement("li");row.textContent=(p?.name||i.slug)+" · "+i.color+" · EU "+i.size+" · Qty "+i.qty;summary.append(row);}
 const form=document.createElement("form");form.className="jor-test-form";
 const regionLabel=document.createElement("label");regionLabel.htmlFor="jor-test-region";regionLabel.textContent="Sample delivery region (optional)";
 const region=document.createElement("select");region.id="jor-test-region";region.append(new Option("No sample region",""));for(const r of ["Ahafo","Ashanti","Bono","Bono East","Central","Eastern","Greater Accra","North East","Northern","Oti","Savannah","Upper East","Upper West","Volta","Western","Western North"])region.append(new Option(r,r));
 const townLabel=document.createElement("label");townLabel.htmlFor="jor-test-town";townLabel.textContent="Fictional town (optional)";
 const town=document.createElement("select");town.id="jor-test-town";town.append(new Option("No sample town",""),new Option("Sample town (fictional)","Sample town"));
 const status=document.createElement("p");status.className="live-error";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const submit=document.createElement("button");submit.type="submit";submit.textContent="Submit fictional test enquiry";
 const back=document.createElement("button");back.type="button";back.className="jor-test-secondary";back.textContent="Return to bag";back.onclick=showBag;
 form.append(regionLabel,region,townLabel,town,status,submit,back);
 host.append(notice,intro,summary,form);
 let requestKey=null,pending=false,lockedPayload=null;
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(pending)return;
  if(!requestKey){if(typeof crypto.randomUUID!=="function"){status.textContent="Secure browser required for testing.";return;}requestKey=crypto.randomUUID();lockedPayload={request_key:requestKey,region:region.value,town:town.value,items};}
  pending=true;submit.disabled=true;submit.textContent="Submitting test…";back.disabled=true;region.disabled=true;town.disabled=true;status.textContent="";
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
  try{
   const res=await fetch("/api/test-enquiry",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(lockedPayload),cache:"no-store",signal:controller.signal});
   const result=await res.json().catch(()=>null);
   if(!res.ok){const msg=res.status===429?"Testing limit reached. Wait a minute, then retry.":res.status===400||res.status===422?"The test selection was not accepted. Return to your bag and select current items.":res.status===403?"Test submissions are unavailable from this page.": "Test inbox is temporarily unavailable. Retry the same request later.";throw Error(msg);}
   if(!result||result.is_test!==true||!/^JS-W-[A-Za-z0-9-]{1,60}$/.test(result.reference||""))throw Error("No valid test reference returned. Retry the same request later.");
   if(!host.contains(form)||!modal.open)return;
   $("live-title").textContent="Test enquiry received";host.replaceChildren();const successful=document.createElement("p");successful.className="jor-test-only";successful.textContent="TEST ONLY. A fictional enquiry was saved to the private review inbox. No payment, customer message or delivery was made.";const ref=document.createElement("p");ref.className="jor-test-reference";ref.textContent="Test reference: "+result.reference;const prompt=document.createElement("p");prompt.className="live-hint";prompt.textContent="Your bag remains on this device. This reference is not a real order.";const again=document.createElement("button");again.type="button";again.textContent="Return to bag";again.onclick=showBag;host.append(successful,ref,prompt,again);again.focus();
  }catch(e){if(host.contains(form)&&modal.open){status.textContent=e.name==="AbortError"?"The response timed out. Retry this same test request.":(e instanceof Error&&e.message?e.message:"Could not submit the test. Try again.");submit.textContent="Retry same test enquiry";}}finally{clearTimeout(timer);pending=false;submit.disabled=false;back.disabled=false;}
 });
 openModal();
}
function details(p,preferred="",enteredSize=""){
 const host=$("live-content");host.replaceChildren();$("live-title").textContent=p.name;
 const img=document.createElement("img");img.src=photo(p);img.alt=p.name;img.className="live-detail-photo";
 const variants=family(p);const options=choices(p);chosenColor=options.includes(preferred)?preferred:(p.color_name&&options.includes(p.color_name)?p.color_name:options.length===1?options[0]:"");
 const colorLabel=document.createElement("label");colorLabel.textContent="Preferred color";colorLabel.htmlFor="live-color";
 const colorSelect=document.createElement("select");colorSelect.id="live-color";
 if(options.length>1){const placeholder=new Option("Choose a color","");placeholder.disabled=true;colorSelect.append(placeholder);}
 for(const c of options)colorSelect.append(new Option(c,c));colorSelect.value=chosenColor;
 const swatches=document.createElement("div");swatches.className="jor-swatches";swatches.setAttribute("aria-label","Color choices");for(const color of options){const btn=document.createElement("button");btn.type="button";btn.className="jor-swatch";btn.dataset.color=color;btn.setAttribute("aria-pressed",String(color===chosenColor));const v=variants.find(x=>ownColors(x).includes(color));const hex=variantFor(v||p,color)?.hex;if(typeof hex==="string"&&/^#[0-9a-f]{6}$/i.test(hex)){const dot=document.createElement("span");dot.className="jor-color-dot";dot.style.backgroundColor=hex;dot.setAttribute("aria-hidden","true");btn.append(dot);}btn.append(document.createTextNode(color));btn.onclick=()=>{colorSelect.value=color;colorSelect.dispatchEvent(new Event("change"));};swatches.append(btn);}
 const amount=document.createElement("p");amount.className="live-price";amount.textContent=price(p);
 const label=document.createElement("label");label.htmlFor="live-size";label.textContent="Preferred EU size";
 let input;
 if(sizes(p).length){input=document.createElement("select");input.append(new Option("Choose a size",""));for(const v of sizes(p).slice().sort((a,b)=>a-b))input.append(new Option("EU "+v,String(v)));}
 else{input=document.createElement("input");input.type="number";input.inputMode="numeric";input.min="30";input.max="55";input.step="1";input.placeholder="e.g. 42";}
 input.id="live-size";input.value=enteredSize;
 const hint=document.createElement("p");hint.className="live-hint";hint.textContent=sizes(p).length?"Listed sizes still require stock confirmation.":"Enter your preferred size; availability is not yet confirmed.";
 const err=document.createElement("p");err.setAttribute("role","alert");err.className="live-error";
 const add=document.createElement("button");add.textContent="Add to bag";add.onclick=()=>{
  const v=Number(input.value);if(availabilityFor(p,chosenColor)==="out_of_stock"){err.textContent="This color is currently out of stock.";return;}if(!chosenColor){err.textContent="Please choose a color.";colorSelect.focus();return;}
  if(!Number.isInteger(v)||v<30||v>55||(sizes(p).length&&!sizes(p).includes(v))){err.textContent="Please choose a valid EU size.";input.focus();return;}
  addItem(p,v,chosenColor);showBag();
 };
 const wa=document.createElement("a");wa.textContent="Enquire on WhatsApp";wa.target="_blank";wa.rel="noopener noreferrer";
 const updateLink=()=>{for(const b of swatches.children)b.setAttribute("aria-pressed",String(b.dataset.color===chosenColor));wa.href=contact(p,chosenColor||"Not selected",input.value);err.textContent="";const availability=availabilityFor(p,chosenColor);add.disabled=availability==="out_of_stock";add.textContent=add.disabled?"Out of stock":"Add to bag";wa.textContent=add.disabled?"Enquire about restock":"Enquire on WhatsApp";hint.textContent=availability==="out_of_stock"?"This color is out of stock. Ask about restocking.":availability==="in_stock"?"Color stock is confirmed; please confirm your exact size before payment.":sizes(p).length?"Listed sizes still require stock confirmation.":"Enter your preferred size; availability is not yet confirmed.";};
 input.addEventListener("input",updateLink);
 colorSelect.onchange=()=>{chosenColor=colorSelect.value;const next=variants.find(v=>v.color_name===chosenColor)||variants.find(v=>(v.available_colors||[]).includes(chosenColor));if(next&&next.slug!==p.slug){details(next,chosenColor,input.value);}else{updateLink();}};
 updateLink();
 const note=document.createElement("p");note.className="live-hint";
 const photoActions=document.createElement("div");photoActions.className="live-photo-actions";
 const zoom=document.createElement("button");zoom.type="button";zoom.textContent="Zoom detail";zoom.setAttribute("aria-pressed","false");zoom.onclick=()=>{const on=zoom.getAttribute("aria-pressed")!=="true";zoom.setAttribute("aria-pressed",String(on));img.style.objectFit=on?"cover":"contain";zoom.textContent=on?"Show full photo":"Zoom detail";};photoActions.appendChild(zoom);
 const view=document.createElement("a");view.textContent="Open full photo";view.target="_blank";view.rel="noopener noreferrer";photoActions.appendChild(view);const linkShare=document.createElement("button");linkShare.type="button";linkShare.textContent="Share product link";linkShare.onclick=async()=>{try{if(navigator.share)await navigator.share({title:p.name,url:productLink(p)});else if(navigator.clipboard)await navigator.clipboard.writeText(productLink(p));else throw Error("Share unavailable");if(!navigator.share)linkShare.textContent="Link copied";}catch(e){if(e.name!=="AbortError")err.textContent="Share this product from the link on the product title."}};photoActions.append(linkShare,favoriteButton(p));
 const refreshImage=()=>{const src=photoFor(p,chosenColor);img.src=src;view.href=photoLink(p,chosenColor);
 note.textContent=src!==photo(p)?"Showing your selected "+chosenColor+" color.":options.length>1?"The photo shows a reference color; your chosen color is included in the enquiry.":"Confirm size, stock and final price with us before paying."};
 refreshImage();colorSelect.addEventListener("change",refreshImage);

 if(typeof navigator.share==="function"&&typeof navigator.canShare==="function"){
  const share=document.createElement("button");share.type="button";share.textContent="Share photo + enquiry";
  // Prepare image ahead of a tap so the browser's secure share sheet retains user activation.
  let file=null;let active=true;modal.addEventListener("close",()=>{active=false;},{once:true});
  let fileGeneration=0;const prepare=()=>{const gen=++fileGeneration;file=null;fetch(photoLink(p,chosenColor)).then(r=>r.ok?r.blob():null).then(blob=>{if(blob&&active&&gen===fileGeneration&&blob.type.startsWith("image/"))file=new File([blob],p.slug+"."+(blob.type.includes("png")?"png":blob.type.includes("webp")?"webp":"jpg"),{type:blob.type});}).catch(()=>{});};prepare();colorSelect.addEventListener("change",prepare);
  share.onclick=async()=>{try{const data={title:p.name,text:decodeURIComponent(wa.href.split("?text=")[1]||""),url:productLink(p)};if(file&&navigator.canShare({files:[file]}))await navigator.share({...data,files:[file]});else await navigator.share(data);}catch(e){if(e.name!=="AbortError")err.textContent="Sharing is unavailable. Use WhatsApp or view the full photo.";}};
  photoActions.appendChild(share);
 }
 const actions=document.createElement("div");actions.className="live-detail-actions";actions.append(add,wa);
 const description=document.createElement("p");description.className="live-hint";description.textContent=p.studio_description||"";const sizeGuide=document.createElement("p");sizeGuide.className="live-hint";sizeGuide.textContent="Size guide: choose your usual EU size. If you are unsure of fit, tell us your foot length on WhatsApp and ask us to confirm the supplier's sizing.";host.append(img,note,photoActions,amount,description,colorLabel,swatches,colorSelect,label,input,hint,sizeGuide,err,actions);refreshFavorites();openModal();
}
function card(p){
 const el=document.createElement("article");el.className="live-shoe";el.dataset.slug=p.slug;el.dataset.cat=cat(p);
 const img=document.createElement("img");img.src=photo(p);img.alt=p.name;img.loading="lazy";img.decoding="async";
 const body=document.createElement("div");body.className="live-body";
 const type=document.createElement("small");type.textContent=p.category;
 const title=document.createElement("h3");const titleLink=document.createElement("a");titleLink.className="jor-detail-link";titleLink.href=productLink(p);titleLink.textContent=p.name;titleLink.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();details(p);}};title.append(titleLink);
 const amount=document.createElement("p");amount.textContent=price(p);
 const sz=document.createElement("small");sz.textContent=knownSizeLabel(p);const stock=document.createElement("small");stock.textContent=stockLabel(p);
 const variants=family(p);const colors=document.createElement("small");colors.textContent="Colors: "+choices(p).join(", ");const cardHead=document.createElement("div");cardHead.className="jor-card-head";cardHead.append(type,favoriteButton(p));
 const actions=document.createElement("div");actions.className="live-actions";
 const open=document.createElement("button");open.textContent="View details";open.onclick=()=>details(p);
 const wa=document.createElement("button");wa.type="button";wa.className="live-secondary";wa.onclick=()=>details(p);wa.textContent="Enquire";
 actions.append(open,wa);body.append(cardHead,title,colors,amount,sz,stock,actions);const photoButton=document.createElement("button");photoButton.type="button";photoButton.className="live-photo-button";photoButton.setAttribute("aria-label","View "+p.name);photoButton.onclick=()=>details(p);photoButton.append(img);el.append(photoButton,body);return el;
}
function update(){
 if(!enabled)return;const grid=$("productGrid");if(!grid)return;
 const query=($("filterSearch")?.value||"").trim().toLowerCase();
 const active=document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter||"all";
 const size=$("jor-size-filter")?.value||"",color=$("jor-color-filter")?.value||"",stock=$("jor-stock-filter")?.value||"",priceBand=$("jor-price-filter")?.value||"",sort=$("jor-sort")?.value||"";
 const priceMatch=p=>{const n=p.price_pesewas;return !priceBand||priceBand==="request"&&n==null||Number.isFinite(n)&&(priceBand==="under300"&&n<30000||priceBand==="300to500"&&n>=30000&&n<=50000||priceBand==="over500"&&n>50000);};
 const tokens=query.split(/\s+/).filter(Boolean),hay=v=>(v.name+" "+v.category+" "+(cat(v)==="slides"?"slippers sandals slides slip ons":cat(v)==="casual"?"casual sneakers trainers shoes slip on":cat(v)==="loafers"?"dress formal loafers office shoes":"boots")+" "+colorText(v)+" "+(v.available_colors||[]).join(" ")+" "+(v.style_group||"")).toLowerCase();
 const matches=p=>family(p).filter(v=>(active==="all"||cat(v)===active)&&(!size||sizes(v).includes(Number(size)))&&priceMatch(v)&&ownColors(v).some(c=>(!color||c===color)&&(!stock||availabilityFor(v,c)===stock))&&tokens.every(t=>hay(v).includes(t)));
 const items=families();const ordered=items.slice().sort((a,b)=>{if(!sort)return a.name.localeCompare(b.name);const val=p=>{const filtered=matches(p);return (filtered.length?filtered:family(p)).map(v=>v.price_pesewas).filter(Number.isFinite).sort((a,b)=>sort==="priceup"?a-b:b-a)[0];};const x=val(a),y=val(b);return x==null&&y==null?a.name.localeCompare(b.name):x==null?1:y==null?-1:sort==="priceup"?x-y||a.name.localeCompare(b.name):y-x||a.name.localeCompare(b.name);});
 let count=0;const bySlug=new Map([...grid.children].map(el=>[el.dataset.slug,el]));
 mutating=true;for(const p of ordered){const el=bySlug.get(p.slug);if(!el)continue;const match=matches(p);const show=(!showingFavorites||favorites.has(saveKey(p)))&&match.length>0;el.hidden=!show;if(show)count++;const chosen=match[0]||p;const preferred=color&&ownColors(chosen).includes(color)?color:"";el.querySelector(".jor-detail-link").href=productLink(chosen);const thumb=el.querySelector("img");const src=photoFor(chosen,preferred);if(thumb.getAttribute("src")!==src)thumb.src=src;thumb.alt=chosen.name;el.querySelector(".live-photo-button").setAttribute("aria-label","View "+chosen.name);el.querySelector(".jor-detail-link").textContent=chosen.name;el.querySelector(".live-body p").textContent=price(chosen);el.querySelector(".jor-detail-link").onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();details(chosen,preferred,size);}};for(const b of el.querySelectorAll(".live-actions button,.live-photo-button"))b.onclick=()=>details(chosen,preferred,size);}
 for(let i=0;i<ordered.length;i++){const el=bySlug.get(ordered[i].slug);if(el&&grid.children[i]!==el)grid.insertBefore(el,grid.children[i]||null);}mutating=false;
 if($("resultsCount"))$("resultsCount").textContent=count+(count===1?" style found":" styles found")+(showingFavorites?" · Favorites":"");
 if($("noResults")){$("noResults").hidden=count>0;$("noResults").textContent=showingFavorites?"No saved styles match these filters. Tap the heart beside a product to save it.":"No products match your filters. Try another category or keyword.";}
 const reset=$("connected-clear-search");if(reset)reset.hidden=!query&&active==="all"&&!size&&!color&&!stock&&!priceBand&&!sort&&!showingFavorites;
 if($("catalogStatus"))$("catalogStatus").textContent="Choose your size and color. Prices and stock are confirmed before payment.";
 refreshFavorites();
}
function render(){
 if(!enabled)return;const grid=$("productGrid");if(!grid)return;
 const signature=JSON.stringify(data.map(p=>[p.slug,p.name,p.category,p.image_path,p.price_pesewas,p.sizes_eu,p.style_group,p.color_name,p.available_colors,p.studio_description,p.studio_variant_display]));
 const old=Array.from(grid.children);if(signature===lastSignature&&old.length===families().length&&old.every(el=>families().some(p=>p.slug===el.dataset.slug))){update();return;}
 lastSignature=signature;
 mutating=true;grid.replaceChildren(...families().map(card));mutating=false;update();
}
function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;render();});}
async function refresh(){
 try{const r=await fetch("/api/catalog",{cache:"no-store"});if(!r.ok)throw Error("Catalog offline");const json=await r.json();if(!Array.isArray(json.items))throw Error("Invalid catalog");
 data=json.items.filter(p=>typeof p.slug==="string"&&typeof p.name==="string").sort((a,b)=>a.name.localeCompare(b.name));
 catalogueOnline=true;enabled=true;updateFilterOptions();render();badge();renderSpotlight();renderRoom();
 const requested=new URL(location.href).searchParams.get("product");if(requested&&requested!==window.__jorsmartLabOpenedProduct){const match=data.find(p=>p.slug===requested);if(match){window.__jorsmartLabOpenedProduct=requested;details(match);}}
 }catch{catalogueOnline=false;data=[];enabled=true;lastSignature="";render();badge();renderSpotlight();renderRoom();if($("catalogStatus"))$("catalogStatus").textContent="Catalogue temporarily unavailable. No products displayed; refresh to retry.";}
}
function setFilter(type){
 const buttons=[...document.querySelectorAll("[data-filter]")];const button=buttons.find(x=>x.dataset.filter===type)||buttons.find(x=>x.dataset.filter==="all");
 if(button){button.click();for(const x of buttons){const on=x===button;x.setAttribute("aria-pressed",String(on));x.classList.toggle("selected",on);}update();}
}
function goShop(type="all"){setMode("shop");setFilter(type);$("shop")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});history.replaceState(null,"",location.pathname+location.search+"#shop");}
function renderSpotlight(){
 const group=spotlightType==="glossy"?"loafers":spotlightType==="navy"?"casual":spotlightType;
 const p=families().find(x=>cat(x)===group);
 const spot=$("spotDetail");if(!spot)return;
 for(const button of document.querySelectorAll("[data-spot]")){const active=button.dataset.spot===spotlightType;button.setAttribute("aria-pressed",String(active));button.classList.toggle("selected",active);}
 $("spotKicker").textContent="From our collection";$("spotName").textContent=p?.name||"More styles coming soon";
 $("spotDesc").textContent=p?"Discover this style in our current catalogue.":"Browse the collection or contact us to enquire.";
 $("spotPrice").textContent=p?price(p):"";
 if(p){$("spotImg").style.visibility="visible";$("spotImg").src=photo(p);$("spotImg").alt=p.name;spot.textContent="View details";spot.dataset.liveSlug=p.slug;}
 else{$("spotImg").style.visibility="hidden";$("spotImg").alt="";delete spot.dataset.liveSlug;spot.textContent="Browse collection";}
}
function renderRoom(){
 const host=$("roomItems");if(!host||!roomZone)return;
 const list=families().filter(p=>cat(p)===roomZone);const signature=JSON.stringify(list.map(p=>[p.slug,p.name,p.image_path,p.price_pesewas]));
 if(host.dataset.liveRoom===signature&&[...host.children].every(c=>c.dataset.liveRoomItem==="true"))return;
 host.dataset.liveRoom=signature;host.replaceChildren();
 if(!list.length){const msg=document.createElement("p");msg.dataset.liveRoomItem="true";msg.textContent="No confirmed styles in this section yet. Explore another collection.";host.append(msg);return;}
 for(const p of list){const button=document.createElement("button");button.type="button";button.className="room-item";button.dataset.liveRoomItem="true";const image=document.createElement("img");image.src=photo(p);image.alt="";image.loading="lazy";const desc=document.createElement("span");desc.textContent=p.name+" · "+price(p);button.append(image,desc);button.onclick=()=>details(p);host.append(button);}
}
function init(){
 const grid=$("productGrid");if(!grid)return;
 grid.replaceChildren();$("catalogStatus").textContent="Loading the collection…";addDiscoveryControls();
 // Keep internal navigation inside the connected boutique, even with the original asset base.
 document.addEventListener("click",event=>{
  const a=event.target.closest("a[href]");if(a){const href=a.getAttribute("href");if(href.startsWith("#")||href.startsWith("/boutique-connected-preview/#")||href==="/original/#top"){
   const id=href.split("#")[1];const destination=$(id);
   if(destination){if(id==="shop"){setMode("shop");setFavorites(false);}else if(id==="showroom"||id==="top"||id==="spotlight"){setMode("showroom");}event.preventDefault();event.stopImmediatePropagation();destination.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});history.replaceState(null,"",location.pathname+location.search+"#"+id);if(a.classList.contains("skip")){destination.tabIndex=-1;destination.focus({preventScroll:true});}return;}
  }}
  const btn=event.target.closest("button");if(!btn)return;
  if(btn.id==="searchBtn"){event.preventDefault();event.stopImmediatePropagation();setFavorites(false);goShop();$("filterSearch")?.focus();}
  else if(btn.matches(".hero-caption [data-detail]")){event.preventDefault();event.stopImmediatePropagation();goShop("loafers");}
  else if(btn.matches("[data-spot]")){event.preventDefault();event.stopImmediatePropagation();spotlightType=btn.dataset.spot;renderSpotlight();}
  else if(btn.id==="spotDetail"){event.preventDefault();event.stopImmediatePropagation();const p=data.find(x=>x.slug===btn.dataset.liveSlug);if(p)details(p);else goShop();}
  else if(btn.matches("[data-zone]")){roomZone=btn.dataset.zone;setTimeout(renderRoom,0);}
  else if(btn.id==="roomShop"&&roomZone){event.preventDefault();event.stopImmediatePropagation();goShop(roomZone);}
 },true);
 const room=$("roomItems");if(room)new MutationObserver(()=>{if(roomZone)renderRoom();}).observe(room,{childList:true});
 const clear=document.createElement("button");clear.id="connected-clear-search";clear.className="jor-clear";clear.type="button";clear.hidden=true;clear.textContent="Clear search and filters";clear.onclick=()=>{$("filterSearch").value="";clearAdvanced();setFavorites(false);setFilter("all");};$("resultsCount").after(clear);
 $("resultsCount").setAttribute("aria-live","polite");
 new MutationObserver(()=>{if(!mutating)schedule();}).observe(grid,{childList:true});
 $("filterSearch")?.addEventListener("input",()=>queueMicrotask(update));
 document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>setTimeout(update,10)));
 $("bagBtn")?.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();showBag();},{capture:true});
 badge();refresh();document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});window.addEventListener("focus",refresh);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
