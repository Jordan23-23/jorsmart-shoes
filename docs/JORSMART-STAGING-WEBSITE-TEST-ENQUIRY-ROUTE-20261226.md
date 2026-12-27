# JorSmart staging-only website enquiry route (2026-12-26)

No production release, DNS change, live checkout or outward customer messages. This is the exact narrow server patch to the existing staging Worker, not a standalone Worker.

Add the following route immediately after parsing the request URL and before general method routing. Preserve all existing Worker assets, settings and bindings including the existing `TEST_ENQUIRY_TOKEN` secret binding; do not read or replace its value. Keep the existing free `ADMIN_RECOVERY_LIMIT` and use the unique `jorsmart-test-enquiry-v1|IP` key. Database RPC also enforces global caps. Retain the noindex and HSTS staging headers.

Connected UX source: `e775c32732c73394bf388b2ae285c96e1838bf98`; embed file `docs/connected-boutique-studio-ux-20261225.js` as JSON-stringified `CONNECTED_BOUTIQUE_UX_JS`. Pages facade source: `861f8301b446f508419bd8a9c6d1530fb37a8ca7` (`docs/jorsmart-shop-pages-preview-20261225.js`). Deploy only the `staging-review` preview branch, leave `approved-launch` untouched.

```js
// JORSMART_TEST_ENQUIRY_V1: owner-approved staging simulation only, no payments or live notifications.
if(path==="/api/test-enquiry"){
 const reply=(body,status=200,extra={})=>Response.json(body,{status,headers:{...SECURITY,"Cache-Control":"no-store",...extra}});
 if(request.method!=="POST")return reply({error:"Method not allowed"},405,{"Allow":"POST"});
 const stagingOrigins=new Set(["https://jorsmart-staging.jorsmart.workers.dev","https://staging-review.jorsmart-shop.pages.dev"]);
 const host=request.headers.get("Host");
 if(url.search||!stagingOrigins.has(url.origin)||request.headers.get("Origin")!==url.origin||(host&&host.toLowerCase()!==url.host))return reply({error:"Invalid staging origin"},403);
 if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get("Content-Type")||""))return reply({error:"Application/json required"},415);
 // The existing free rate-limiter has a separate per-key namespace for test enquiries;
 // the DB RPC also enforces strict global caps independent of Cloudflare location.
 const limiter=env.ADMIN_RECOVERY_LIMIT,ip=request.headers.get("CF-Connecting-IP");
 if(!limiter||!ip||typeof env.TEST_ENQUIRY_TOKEN!=="string"||env.TEST_ENQUIRY_TOKEN.length<32)return reply({error:"Test inbox unavailable"},503);
 try{const rate=await limiter.limit({key:"jorsmart-test-enquiry-v1|"+ip});if(!rate.success)return reply({error:"Test request limit reached"},429,{"Retry-After":"60"});}catch{return reply({error:"Test inbox unavailable"},503);}
 const maxBytes=16384,length=request.headers.get("Content-Length");
 if(length&&(!/^\d+$/.test(length)||Number(length)>maxBytes))return reply({error:"Request too large"},413);
 let payload;
 try{
  if(!request.body)return reply({error:"Invalid request"},400);
  const reader=request.body.getReader(),chunks=[];let bytes=0;
  for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>maxBytes){await reader.cancel().catch(()=>{});return reply({error:"Request too large"},413);}chunks.push(value);}
  const buffer=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.byteLength;}
  payload=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(buffer));
 }catch{return reply({error:"Invalid request"},400);}
 const exact=(x,keys)=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
 const regionNames=new Set(["","Ahafo","Ashanti","Bono","Bono East","Central","Eastern","Greater Accra","North East","Northern","Oti","Savannah","Upper East","Upper West","Volta","Western","Western North"]);
 if(!exact(payload,["request_key","region","town","items"])||typeof payload.request_key!=="string"||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(payload.request_key)||!regionNames.has(payload.region)||!["","Sample town"].includes(payload.town)||!Array.isArray(payload.items)||!payload.items.length||payload.items.length>20)return reply({error:"Invalid fictional enquiry"},400);
 const chosen=new Set();let total=0;
 for(const item of payload.items){
  if(!exact(item,["product_slug","size_eu","color_name","quantity"])||typeof item.product_slug!=="string"||!/^[a-z0-9_-]{1,160}$/i.test(item.product_slug)||!Number.isInteger(item.size_eu)||item.size_eu<20||item.size_eu>60||typeof item.color_name!=="string"||item.color_name.length>80||/[\u0000-\u001f\u007f]/.test(item.color_name)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>25)return reply({error:"Invalid test selection"},400);
  const k=JSON.stringify([item.product_slug,item.size_eu,item.color_name]);if(chosen.has(k))return reply({error:"Duplicate test selection"},400);chosen.add(k);total+=item.quantity;if(total>100)return reply({error:"Test quantity limit exceeded"},400);
 }
 try{
  const upstream=await fetch(env.SUPABASE_URL+"/rest/v1/rpc/jorsmart_receive_test_enquiry",{method:"POST",redirect:"manual",headers:{"apikey":env.SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({p_token:env.TEST_ENQUIRY_TOKEN,p_request_key:payload.request_key,p_region:payload.region,p_town:payload.town,p_items:payload.items})});
  const result=await upstream.json().catch(()=>null);
  if(!upstream.ok){
   if(upstream.status===429||result?.code==="54000"||result?.code==="P0001"&&typeof result.message==="string"&&/limit|cap/i.test(result.message))return reply({error:"Test request limit reached"},429,{"Retry-After":"60"});
   if([400,409,422].includes(upstream.status))return reply({error:"Test selection not accepted"},400);
   return reply({error:"Test inbox unavailable"},503);
  }
  if(result?.is_test!==true||typeof result.reference!=="string"||!/^JS-W-[A-Za-z0-9-]{1,60}$/.test(result.reference))return reply({error:"Test inbox unavailable"},503);
  return reply({reference:result.reference,is_test:true});
 }catch{return reply({error:"Test inbox unavailable"},503);}
}
```

Tests: successful synthetic request path; missing secret/IP, wrong Origin, wrong Host, wrong method/content type, query, oversized body, malformed JSON, duplicate lines, invalid size and personal-contact fields rejected. Pages mock confirms only this POST can reach the service binding and all protected routes stay blocked.