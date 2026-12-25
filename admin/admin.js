"use strict";
const $=id=>document.getElementById(id);
let accessToken=null,items=[];
function say(message){$("status").textContent=message;}
function closeSession(){accessToken=null;items=[];$("product-editor").hidden=true;$("auth-panel").hidden=false;$("password").value="";}
async function api(path,options={}){
  const headers={"Content-Type":"application/json",...(accessToken?{Authorization:"Bearer "+accessToken}:{})};
  const response=await fetch(path,{...options,headers,cache:"no-store",credentials:"omit"});
  const body=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(body.error||"Request failed ("+response.status+")");
  return body;
}
async function load(){
 const response=await api("/api/admin/catalog");items=response.items;
 const select=$("product");select.replaceChildren();
 for(const item of items){const o=document.createElement("option");o.value=item.slug;o.textContent=item.name+" · "+item.slug;select.appendChild(o);}
 showSelected();say("Loaded "+items.length+" staging products.");
}
function showSelected(){
 const item=items.find(p=>p.slug===$("product").value);if(!item)return;
 $("name").value=item.name;$("category").value=item.category;
 $("sizes").value=(item.sizes_eu||[]).join(", ");
 $("price").value=item.price_pesewas==null?"":(Number(item.price_pesewas)/100).toFixed(2);
 $("published").checked=Boolean(item.is_published);
}
$("product").addEventListener("change",showSelected);
$("login").addEventListener("submit",async event=>{
 event.preventDefault();say("Checking staff access...");
 try{
  const credentials={email:$("email").value.trim(),password:$("password").value};
  const response=await api("/api/admin/login",{method:"POST",body:JSON.stringify(credentials)});
  accessToken=response.access_token;$("password").value="";
  await load();$("auth-panel").hidden=true;$("product-editor").hidden=false;
 }catch(error){closeSession();say("Sign-in failed: "+error.message);}
});
$("editor").addEventListener("submit",async event=>{
 event.preventDefault();if(!accessToken)return;
 const price=$("price").value.trim();
 const sizes=$("sizes").value.trim()?$("sizes").value.split(",").map(v=>Number(v.trim())):[];
 if(sizes.some(x=>!Number.isInteger(x)||x<30||x>55)||new Set(sizes).size!==sizes.length){say("Enter unique EU sizes between 30 and 55.");return;}
 const amount=price===""?null:Math.round(Number(price)*100);
 if(amount!==null&&(!Number.isSafeInteger(amount)||amount<0||!/^\\d+(\\.\\d{1,2})?$/.test(price))){say("Enter a valid GHS amount with up to two decimal places.");return;}
 const payload={name:$("name").value.trim(),category:$("category").value,sizes_eu:sizes,price_pesewas:amount,is_published:$("published").checked};
 const slug=$("product").value;
 try{await api("/api/admin/catalog?slug="+encodeURIComponent(slug),{method:"PATCH",body:JSON.stringify(payload)});await load();$("product").value=slug;showSelected();say("Saved staging product "+slug+".");}
 catch(error){say("Save failed: "+error.message);}
});
$("reload").addEventListener("click",()=>load().catch(e=>say("Reload failed: "+e.message)));
$("logout").addEventListener("click",()=>{closeSession();say("Signed out. Session token cleared.");});
