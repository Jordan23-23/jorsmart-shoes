"use strict";
// JORSMART_DYNAMIC_CATALOGUE_V2: Supabase is authoritative for the original Shop collection.
(()=>{
const $=id=>document.getElementById(id);
const cat=p=>p.category==="Slides"?"slides":p.category==="Loafers"||p.category==="Dress Shoes"?"loafers":"casual";
const price=p=>p.price_pesewas==null?"Price on request":"GH₵ "+(p.price_pesewas/100).toFixed(2);
const sizes=p=>Array.isArray(p.sizes_eu)?p.sizes_eu:[];
const photo=p=>{const x=p.image_path||"";return x.startsWith("/images/")||x.startsWith("https://")?x:"";};
// Owner-approved existing color photos; optional, never required for new listings.
const knownColorPhotos={
 "abwoy-timberland-brown":{main:"/images/15-brown-suede-timberland-laceup.jpg",colors:{"Black":"/images/16-black-suede-timberland-laceup.jpg"}},
 "patent-loafer":{main:"/images/loafer-black-white-patent.jpg",colors:{"Burgundy/White":"/images/11-burgundy-white-two-tone-patent-loafer.jpg"}}
};
const variantFor=(p,color)=>(Array.isArray(p.studio_variant_display)?p.studio_variant_display:[]).find(v=>v&&v.name===color);
const availabilityFor=(p,color)=>variantFor(p,color)?.availability||"unconfirmed";
const photoFor=(p,color)=>{const v=variantFor(p,color);if(v?.image&&(v.image.startsWith("/images/")||v.image.startsWith("https://llrqbsbajpltiggxnefa.supabase.co/storage/v1/object/public/jorsmart-product-photos/staging/")))return v.image;const match=knownColorPhotos[p.slug];return match&&photo(p)===match.main&&(p.available_colors||[]).includes(color)&&Object.hasOwn(match.colors,color)?match.colors[color]:photo(p);};
const photoLink=(p,color)=>{try{const src=photoFor(p,color);return src?new URL(src,location.origin).href:"";}catch{return "";}};
const productLink=p=>location.origin+"/boutique-connected-preview/?product="+encodeURIComponent(p.slug)+"#shop";
const whatsapp=text=>"https://wa.me/233558102770?text="+encodeURIComponent(text);
const contact=(p,color="Not selected",size="")=>whatsapp("Hello JorSmart! I would like to enquire about "+p.name+". Preferred color: "+color+(size?(". EU size: "+size):"")+". "+price(p)+". Please confirm stock and delivery.\nProduct: "+productLink(p)+"\nPhoto: "+photoLink(p,color));
// JORSMART_LAB_RECONCILE_V3: update edited records and remove stale cards on outage.
// JORSMART_VARIANT_GROUP_V1: group only staff-specified shared styles.
const bagKey="jorsmart-connected-bag-v2";
function readBag(){try{const o=JSON.parse(localStorage.getItem(bagKey)||"[]");return Array.isArray(o)?o.filter(x=>x&&typeof x.slug==="string"&&x.slug.length<=160&&typeof x.color==="string"&&x.color.length<=80&&Number.isInteger(x.size)&&x.size>=30&&x.size<=55&&Number.isInteger(x.qty)&&x.qty>=1&&x.qty<=20).slice(0,100):[];}catch{return [];}}
let data=[],enabled=false,bag=readBag(),catalogueOnline=false,mutating=false,pending=false,lastSignature="";
function saveBag(){try{localStorage.setItem(bagKey,JSON.stringify(bag));}catch{}}
function addItem(p,size,color){const existing=bag.find(x=>x.slug===p.slug&&x.size===size&&x.color===color);if(existing)existing.qty=Math.min(20,existing.qty+1);else if(bag.length<100)bag.push({slug:p.slug,size,color,qty:1});saveBag();badge();}

let chosenColor="";let previousFocus=null;let roomZone=null;let spotlightType="slides";
const groupKey=p=>p.style_group?"style:"+p.style_group.trim().toLowerCase():"single:"+p.slug;
const family=p=>data.filter(v=>groupKey(v)===groupKey(p));
const families=()=>{const done=new Set();return data.filter(p=>{const k=groupKey(p);if(done.has(k))return false;done.add(k);return true;});};
const colorText=p=>p.color_name||(Array.isArray(p.available_colors)&&p.available_colors.length===1?p.available_colors[0]:"Color on request");
const choices=p=>[...new Set(family(p).flatMap(v=>Array.isArray(v.available_colors)&&v.available_colors.length?v.available_colors:[colorText(v)]))];
const css=document.createElement("style");
css.textContent="/* JorSmart connected boutique: warm boutique palette, accessible controls */\n#productGrid .live-shoe{min-width:0;border-radius:14px;overflow:hidden;background:#211e1b;color:#f7f2e9;border:1px solid #554a3e;box-shadow:0 8px 24px #0002;display:flex;flex-direction:column}\n#productGrid .live-shoe[hidden]{display:none!important}\n#productGrid .live-shoe .live-photo-button{display:block;border:0;padding:0;width:100%;border-radius:0;background:#e9e3da;overflow:hidden}\n#productGrid .live-shoe img{width:100%;aspect-ratio:4/4.5;object-fit:contain;background:#e9e3da;display:block;filter:none!important}\n#productGrid .live-shoe .live-body{min-width:0;padding:clamp(.7rem,2vw,1rem);display:flex;flex:1;flex-direction:column;gap:.48rem}\n#productGrid .live-shoe h3{margin:0;font-size:clamp(.98rem,2vw,1.14rem);line-height:1.3;overflow-wrap:anywhere;color:inherit}\n#productGrid .live-shoe p{color:inherit;margin:0;font-weight:650}\n#productGrid .live-shoe small{color:#e1d6c6;line-height:1.4;font-size:.83rem;overflow-wrap:anywhere}\n#productGrid .live-shoe .live-actions{display:grid;gap:.48rem;margin-top:auto}\n#productGrid .live-shoe .live-actions button,#live-bag button,#live-bag a{background:#e9ba83;color:#1c1713;border:1px solid transparent;border-radius:8px;padding:.65rem .8rem;min-height:44px;text-decoration:none;font:inherit;font-weight:650;cursor:pointer;text-align:center}\n#productGrid .live-shoe .live-actions .live-secondary{background:transparent;color:#f1d9ba;border-color:#927b61}\n#live-bag{border:1px solid #ac967b;border-radius:18px;background:#f5f0e8;color:#211b17;max-height:calc(100dvh - 24px);overflow:auto;width:min(470px,calc(100vw - 24px));padding:clamp(14px,4vw,24px);margin:auto;box-sizing:border-box}\n#live-bag::backdrop{background:#000b}\n#live-bag .live-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:.65rem}\n#live-bag h2{font-size:clamp(1.25rem,5vw,1.6rem);line-height:1.2;margin:0;color:#221b16}\n#live-bag label{display:block;margin-top:.85rem;font-weight:650;color:#211b17}\n#live-bag input,#live-bag select{display:block;width:100%;min-height:48px;padding:.6rem;color:#211b17;background:#fff;border:1px solid #8f8070;border-radius:8px;font:16px system-ui,sans-serif;margin:.3rem 0;box-sizing:border-box}\n#live-bag .live-detail-photo{display:block;width:100%;height:clamp(165px,35vh,260px);object-fit:contain;border-radius:12px;background:#e7e1d9;filter:none!important}\n#live-bag .live-photo-actions{display:flex;gap:8px;flex-wrap:wrap;margin:.5rem 0}\n#live-bag .live-photo-actions>*{font-size:.85rem;background:transparent;border:1px solid #a08e78}\n#live-bag .live-detail-actions{display:grid;gap:10px;margin-top:12px}\n#live-bag .live-detail-actions a,#live-bag a[href*=\"wa.me\"]{background:#155c43;color:#fff}\n#live-bag .live-hint,#live-bag .live-error{font-size:.88rem;line-height:1.4;margin:.4rem 0;color:#514940}\n#live-bag .live-error:not(:empty){color:#9e2828;font-weight:650}\n#live-bag .live-price{font-size:1.18rem;font-weight:750;color:#211b17;margin:.7rem 0}\n#live-bag .live-row{display:grid;grid-template-columns:64px 1fr;gap:.45rem .7rem;border-bottom:1px solid #c4b9ac;padding:.9rem 0;align-items:center}\n#live-bag .live-row img{grid-row:span 3;width:64px;height:76px;object-fit:contain;background:#e7e1d9;border-radius:6px;filter:none!important}\n#live-bag .live-row p{margin:0;font-size:.9rem}\n#live-bag .live-row button{justify-self:start;background:transparent;border:1px solid #9c8c79}\n#live-bag #live-content>a,#live-bag #live-content>button{display:block;width:100%;margin-top:.65rem;box-sizing:border-box}\n#live-bag #live-close{background:transparent;border:1px solid #9c8b75;flex:none}\n#live-bag button:focus-visible,#live-bag a:focus-visible,#live-bag select:focus-visible,#live-bag input:focus-visible,#productGrid button:focus-visible,.filters button:focus-visible,.header a:focus-visible,.header button:focus-visible{outline:3px solid #9b682a;outline-offset:3px}\nhtml[data-jorsmart-theme=light] #productGrid .live-shoe{background:#fffaf1;color:#251e18;border-color:#cabdad}\nhtml[data-jorsmart-theme=light] #productGrid .live-shoe small{color:#51483d}\nhtml[data-jorsmart-theme=light] #productGrid .live-shoe .live-actions .live-secondary{color:#49372a;border-color:#927b61}\n#roomItems button{min-width:0;min-height:44px}\n#filterSearch{font-size:16px}\n.jor-clear{border:1px solid currentColor;border-radius:8px;padding:.5rem .75rem;background:transparent;color:inherit;min-height:44px;margin:.4rem 0}\n#shop,#showroom,#how{scroll-margin-top:100px}\n@media(max-width:600px){#productGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#productGrid .live-shoe h3{font-size:.95rem}#productGrid .live-shoe .live-actions button{font-size:.86rem;padding:.5rem .3rem}#jorsmart-theme-settings{bottom:max(8px,env(safe-area-inset-bottom));left:8px}.whatsapp-float{bottom:max(8px,env(safe-area-inset-bottom))}.shop-controls .filters{overflow-x:auto;scrollbar-width:thin;max-width:100%}.shop-controls .filters button{min-height:44px;flex-shrink:0}}\n@media(max-width:350px){#productGrid{grid-template-columns:minmax(0,1fr)}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.reveal{opacity:1!important;transform:none!important}}\n\n.jor-clear[hidden]{display:none!important}#catalogStatus{color:#d0c4b4}html[data-jorsmart-theme=light] #catalogStatus{color:#53493f}.live-shoe .live-photo-button:focus-visible{outline-offset:-5px}\n#live-bag .live-quantity{display:flex;align-items:center;flex-wrap:wrap;gap:5px}#live-bag .live-quantity button{min-width:44px;min-height:44px;padding:.4rem .55rem}#live-bag button:disabled{opacity:.45;cursor:not-allowed}";
document.head.appendChild(css);
const modal=document.createElement("dialog");modal.id="live-bag";modal.setAttribute("aria-labelledby","live-title");modal.innerHTML='<div class="live-dialog-head"><h2 id="live-title">Your bag</h2><button type="button" id="live-close" aria-label="Close">Close ✕</button></div><div id="live-content"></div>';document.body.appendChild(modal);
const openModal=()=>{if(!modal.open){previousFocus=document.activeElement;modal.showModal();}};
modal.addEventListener("close",()=>{if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});});
$("live-close").addEventListener("click",()=>modal.close());
const badge=()=>{if($("bagCount"))$("bagCount").textContent=String(bag.reduce((n,i)=>n+i.qty,0));};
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
 if(valid.length)host.appendChild(wa);const more=document.createElement("button");more.textContent="Continue shopping";more.onclick=()=>modal.close();host.appendChild(more);const note=document.createElement("p");note.textContent="Enquiry only. No payment is collected. We confirm stock, prices and delivery before payment.";host.appendChild(note);openModal();
}
function details(p,preferred="",enteredSize=""){
 const host=$("live-content");host.replaceChildren();$("live-title").textContent=p.name;
 const img=document.createElement("img");img.src=photo(p);img.alt=p.name;img.className="live-detail-photo";
 const variants=family(p);const options=choices(p);chosenColor=options.includes(preferred)?preferred:(p.color_name&&options.includes(p.color_name)?p.color_name:options.length===1?options[0]:"");
 const colorLabel=document.createElement("label");colorLabel.textContent="Preferred color";colorLabel.htmlFor="live-color";
 const colorSelect=document.createElement("select");colorSelect.id="live-color";
 if(options.length>1){const placeholder=new Option("Choose a color","");placeholder.disabled=true;colorSelect.append(placeholder);}
 for(const c of options)colorSelect.append(new Option(c,c));colorSelect.value=chosenColor;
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
 const updateLink=()=>{wa.href=contact(p,chosenColor||"Not selected",input.value);err.textContent="";const availability=availabilityFor(p,chosenColor);add.disabled=availability==="out_of_stock";add.textContent=add.disabled?"Out of stock":"Add to bag";wa.textContent=add.disabled?"Enquire about restock":"Enquire on WhatsApp";hint.textContent=availability==="out_of_stock"?"This color is out of stock. Ask about restocking.":availability==="in_stock"?"Color stock is confirmed; please confirm your exact size before payment.":sizes(p).length?"Listed sizes still require stock confirmation.":"Enter your preferred size; availability is not yet confirmed.";};
 input.addEventListener("input",updateLink);
 colorSelect.onchange=()=>{chosenColor=colorSelect.value;const next=variants.find(v=>v.color_name===chosenColor)||variants.find(v=>(v.available_colors||[]).includes(chosenColor));if(next&&next.slug!==p.slug){details(next,chosenColor,input.value);}else{updateLink();}};
 updateLink();
 const note=document.createElement("p");note.className="live-hint";
 const photoActions=document.createElement("div");photoActions.className="live-photo-actions";
 const zoom=document.createElement("button");zoom.type="button";zoom.textContent="Zoom detail";zoom.setAttribute("aria-pressed","false");zoom.onclick=()=>{const on=zoom.getAttribute("aria-pressed")!=="true";zoom.setAttribute("aria-pressed",String(on));img.style.objectFit=on?"cover":"contain";zoom.textContent=on?"Show full photo":"Zoom detail";};photoActions.appendChild(zoom);
 const view=document.createElement("a");view.textContent="Open full photo";view.target="_blank";view.rel="noopener noreferrer";photoActions.appendChild(view);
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
 const description=document.createElement("p");description.className="live-hint";description.textContent=p.studio_description||"";host.append(img,note,photoActions,amount,description,colorLabel,colorSelect,label,input,hint,err,actions);openModal();
}
function card(p){
 const el=document.createElement("article");el.className="live-shoe";el.dataset.slug=p.slug;el.dataset.cat=cat(p);
 const img=document.createElement("img");img.src=photo(p);img.alt=p.name;img.loading="lazy";
 const body=document.createElement("div");body.className="live-body";
 const type=document.createElement("small");type.textContent=p.category;
 const title=document.createElement("h3");title.textContent=p.name;
 const amount=document.createElement("p");amount.textContent=price(p);
 const sz=document.createElement("small");sz.textContent=sizes(p).length?"EU sizes: "+sizes(p).join(", "):"Size availability on request";
 const variants=family(p);const colors=document.createElement("small");colors.textContent="Available colors: "+choices(p).join(", ");
 const actions=document.createElement("div");actions.className="live-actions";
 const open=document.createElement("button");open.textContent="View details";open.onclick=()=>details(p);
 const wa=document.createElement("button");wa.type="button";wa.className="live-secondary";wa.onclick=()=>details(p);wa.textContent="Enquire";
 actions.append(open,wa);body.append(type,title,colors,amount,sz,actions);const photoButton=document.createElement("button");photoButton.type="button";photoButton.className="live-photo-button";photoButton.setAttribute("aria-label","View "+p.name);photoButton.onclick=()=>details(p);photoButton.append(img);el.append(photoButton,body);return el;
}
function update(){
 if(!enabled)return;const grid=$("productGrid");if(!grid)return;
 const query=($("filterSearch")?.value||"").trim().toLowerCase();
 const active=document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter||"all";
 let count=0;
 for(const el of grid.children){const p=data.find(x=>x.slug===el.dataset.slug);if(!p)continue;const show=(!query||family(p).some(v=>(v.name+" "+v.category+" "+(cat(v)==="slides"?"slippers sandals slides":cat(v)==="casual"?"casual sneakers trainers shoes":cat(v)==="loafers"?"dress formal loafers shoes":"boots")+" "+colorText(v)+" "+(v.available_colors||[]).join(" ")+" "+(v.style_group||"")).toLowerCase().includes(query)))&&(active==="all"||cat(p)===active);el.hidden=!show;if(show)count++;}
 if($("resultsCount"))$("resultsCount").textContent=count+(count===1?" style found":" styles found");
 if($("noResults"))$("noResults").hidden=count>0;
 const reset=$("connected-clear-search");if(reset)reset.hidden=!query&&active==="all";
 if($("catalogStatus"))$("catalogStatus").textContent="Choose your size and color. Prices and stock are confirmed before payment.";
}
function render(){
 if(!enabled)return;const grid=$("productGrid");if(!grid)return;
 const signature=JSON.stringify(data.map(p=>[p.slug,p.name,p.category,p.image_path,p.price_pesewas,p.sizes_eu,p.style_group,p.color_name,p.available_colors,p.studio_description,p.studio_variant_display]));
 const old=Array.from(grid.children);if(signature===lastSignature&&old.length===families().length&&old.every((el,i)=>el.dataset.slug===families()[i].slug)){update();return;}
 lastSignature=signature;
 mutating=true;grid.replaceChildren(...families().map(card));mutating=false;update();
}
function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;render();});}
async function refresh(){
 try{const r=await fetch("/api/catalog",{cache:"no-store"});if(!r.ok)throw Error("Catalog offline");const json=await r.json();if(!Array.isArray(json.items))throw Error("Invalid catalog");
 data=json.items.filter(p=>typeof p.slug==="string"&&typeof p.name==="string").sort((a,b)=>a.name.localeCompare(b.name));
 catalogueOnline=true;enabled=true;render();badge();renderSpotlight();renderRoom();
 const requested=new URL(location.href).searchParams.get("product");if(requested&&requested!==window.__jorsmartLabOpenedProduct){const match=data.find(p=>p.slug===requested);if(match){window.__jorsmartLabOpenedProduct=requested;details(match);}}
 }catch{catalogueOnline=false;data=[];enabled=true;lastSignature="";render();badge();renderSpotlight();renderRoom();if($("catalogStatus"))$("catalogStatus").textContent="Catalogue temporarily unavailable. No products displayed; refresh to retry.";}
}
function setFilter(type){
 const buttons=[...document.querySelectorAll("[data-filter]")];const button=buttons.find(x=>x.dataset.filter===type)||buttons.find(x=>x.dataset.filter==="all");
 if(button){button.click();for(const x of buttons){const on=x===button;x.setAttribute("aria-pressed",String(on));x.classList.toggle("selected",on);}update();}
}
function goShop(type="all"){setFilter(type);$("shop")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});history.replaceState(null,"",location.pathname+location.search+"#shop");}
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
 grid.replaceChildren();$("catalogStatus").textContent="Loading the collection…";
 // Keep internal navigation inside the connected boutique, even with the original asset base.
 document.addEventListener("click",event=>{
  const a=event.target.closest("a[href]");if(a){const href=a.getAttribute("href");if(href.startsWith("#")||href.startsWith("/boutique-connected-preview/#")||href==="/original/#top"){
   const id=href.split("#")[1];const destination=$(id);
   if(destination){event.preventDefault();event.stopImmediatePropagation();destination.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});history.replaceState(null,"",location.pathname+location.search+"#"+id);if(a.classList.contains("skip")){destination.tabIndex=-1;destination.focus({preventScroll:true});}return;}
  }}
  const btn=event.target.closest("button");if(!btn)return;
  if(btn.matches(".hero-caption [data-detail]")){event.preventDefault();event.stopImmediatePropagation();goShop("loafers");}
  else if(btn.matches("[data-spot]")){event.preventDefault();event.stopImmediatePropagation();spotlightType=btn.dataset.spot;renderSpotlight();}
  else if(btn.id==="spotDetail"){event.preventDefault();event.stopImmediatePropagation();const p=data.find(x=>x.slug===btn.dataset.liveSlug);if(p)details(p);else goShop();}
  else if(btn.matches("[data-zone]")){roomZone=btn.dataset.zone;setTimeout(renderRoom,0);}
  else if(btn.id==="roomShop"&&roomZone){event.preventDefault();event.stopImmediatePropagation();goShop(roomZone);}
 },true);
 const room=$("roomItems");if(room)new MutationObserver(()=>{if(roomZone)renderRoom();}).observe(room,{childList:true});
 const clear=document.createElement("button");clear.id="connected-clear-search";clear.className="jor-clear";clear.type="button";clear.hidden=true;clear.textContent="Clear search and filters";clear.onclick=()=>{$("filterSearch").value="";setFilter("all");};$("resultsCount").after(clear);
 $("resultsCount").setAttribute("aria-live","polite");
 new MutationObserver(()=>{if(!mutating)schedule();}).observe(grid,{childList:true});
 $("filterSearch")?.addEventListener("input",()=>queueMicrotask(update));
 document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>setTimeout(update,10)));
 $("bagBtn")?.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();showBag();},{capture:true});
 badge();refresh();document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});window.addEventListener("focus",refresh);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
