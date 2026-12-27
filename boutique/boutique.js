"use strict";
const WHATSAPP="https://wa.me/233507525267";
const $=id=>document.getElementById(id);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sizesDefault=[40,41,42,43,44,45,46];
let products=[],category="all",bag=[];
try{const saved=JSON.parse(localStorage.getItem("jorsmart-boutique-bag")||"[]");if(Array.isArray(saved))bag=saved.filter(i=>i&&typeof i.slug==="string"&&Number.isInteger(i.size)&&i.size>=30&&i.size<=55&&Number.isSafeInteger(i.quantity)&&i.quantity>0&&i.quantity<=99).slice(0,100)}catch{}
const messageURL=message=>WHATSAPP+"?text="+encodeURIComponent(message);
const money=cents=>cents===null||cents===undefined?"Price pending":new Intl.NumberFormat("en-GH",{style:"currency",currency:"GHS"}).format(Number(cents)/100);
const bySlug=slug=>products.find(x=>x.slug===slug);
const label=category=>({"Slides":"Slippers","Sneakers":"Casual","Loafers":"Loafers","Dress Shoes":"Dress shoes & loafers"}[category]||category);
const image=p=>p.image_path&&/^\/images\/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(p.image_path)?p.image_path:"/images/loafer-black-white-patent.jpg";
function render(){
const query=$("search").value.toLowerCase().trim();
const shown=products.filter(p=>(category==="all"||p.category===category)&&(!query||(p.name+" "+p.category).toLowerCase().includes(query)));
$("count").textContent=shown.length+" styles";$("empty").hidden=shown.length>0;
$("products").innerHTML=shown.map(p=>'<article class="product"><figure><img loading="lazy" class="product-photo" src="'+escapeHTML(image(p))+'" alt="'+escapeHTML(p.name)+'"><figcaption>View gallery</figcaption></figure><p class="category">'+escapeHTML(label(p.category))+'</p><h3>'+escapeHTML(p.name)+'</h3><p class="price">'+escapeHTML(money(p.price_pesewas))+'</p><button class="product-action" type="button" data-product="'+escapeHTML(p.slug)+'">Choose size & enquire ↗</button></article>').join("");
}
async function loadProducts(){
 try{const response=await fetch("/api/catalog",{cache:"no-store"});if(!response.ok)throw Error("Catalogue currently unavailable");const data=await response.json();if(!Array.isArray(data.items))throw Error("Unexpected response");products=data.items.filter(p=>typeof p.slug==="string"&&typeof p.name==="string"&&typeof p.category==="string");$("data-status").textContent="Live staging catalogue";render();}
 catch(e){$("count").textContent="Catalogue temporarily unavailable";$("data-status").textContent="Please try again";$("products").textContent="We're unable to load products right now. Please refresh the page.";}
}
function showDetail(slug){
 const p=bySlug(slug);if(!p)return;const sizes=Array.isArray(p.sizes_eu)&&p.sizes_eu.length?p.sizes_eu:sizesDefault;
 $("detail-body").innerHTML='<div class="detail-layout"><img src="'+escapeHTML(image(p))+'" alt="'+escapeHTML(p.name)+'"><div><p class="eyebrow">'+escapeHTML(label(p.category))+'</p><h2>'+escapeHTML(p.name)+'</h2><p>'+escapeHTML(money(p.price_pesewas))+'</p><p class="subtle">Availability and sizes must be confirmed before ordering.</p><label for="chosen-size">Preferred EU size</label><select id="chosen-size">'+sizes.map(s=>'<option value="'+Number(s)+'">EU '+Number(s)+'</option>').join("")+'</select><button class="btn btn-gold" type="button" id="add-item">Add to bag</button><a class="btn btn-outline" id="chat-item" target="_blank" rel="noopener noreferrer">Ask on WhatsApp ↗</a><p class="subtle">Enquiry only. This is not a paid order.</p></div></div>';
 const selected=()=>Number($("chosen-size").value);
 const url=()=>messageURL("Hello JorSmart Shoes! Please confirm availability and price for "+p.name+" (EU "+selected()+").");
 $("chat-item").href=url();$("chosen-size").addEventListener("change",()=>$("chat-item").href=url());
 $("add-item").addEventListener("click",()=>{const old=bag.find(i=>i.slug===slug&&i.size===selected());if(old){if(old.quantity<99)old.quantity++}else bag.push({slug,size:selected(),quantity:1});persist();$("detail").close();$("bag").showModal()});
 $("detail").showModal();
}
function persist(){try{localStorage.setItem("jorsmart-boutique-bag",JSON.stringify(bag))}catch{}renderBag()}
function renderBag(){
$("bag-count").textContent=bag.reduce((a,i)=>a+i.quantity,0);
$("bag-count-dialog").textContent="("+bag.length+")";
$("bag-lines").innerHTML=bag.length?bag.map((item,index)=>'<div class="bag-row"><span>'+escapeHTML(bySlug(item.slug)?.name||item.slug)+'<br><small>EU '+item.size+' · Quantity '+item.quantity+'</small></span><button type="button" data-remove="'+index+'">Remove</button></div>').join(""):"Your bag is empty.";
$("enquire-bag").style.display=bag.length?"inline-flex":"none";
$("enquire-bag").href=messageURL("Hello JorSmart Shoes, please confirm stock, prices and delivery for:\n"+bag.map((i,n)=>(n+1)+". "+(bySlug(i.slug)?.name||i.slug)+" · EU "+i.size+" · Qty "+i.quantity).join("\n"));
}
document.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.cat;document.querySelectorAll("[data-cat]").forEach(x=>x.classList.toggle("active",x===b));render()}));
$("search").addEventListener("input",render);
$("products").addEventListener("click",e=>{const b=e.target.closest("[data-product]");if(b)showDetail(b.dataset.product)});
$("open-bag").addEventListener("click",()=>{renderBag();$("bag").showModal()});
$("bag-lines").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){bag.splice(Number(b.dataset.remove),1);persist()}});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).close()));
loadProducts().then(renderBag);
