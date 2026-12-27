// Preview-only facade. GET/HEAD are read-only; one explicitly test-only POST is allowed.
export default {
 async fetch(request, env) {
  const url=new URL(request.url),path=url.pathname;
  const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive","X-Content-Type-Options":"nosniff","Strict-Transport-Security":"max-age=86400"};
  const isTest=request.method==="POST"&&path==="/api/test-enquiry";
  if(isTest){
   const host=request.headers.get("Host");
   if(url.origin!=="https://staging-review.jorsmart-shop.pages.dev"||url.search||request.headers.get("Origin")!==url.origin||(host&&host.toLowerCase()!==url.host))return new Response("Invalid staging origin",{status:403,headers});
   if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get("Content-Type")||""))return new Response("Application/json required",{status:415,headers});
   const len=request.headers.get("Content-Length");
   if(len&&(!/^\d+$/.test(len)||Number(len)>16384))return new Response("Request too large",{status:413,headers});
  }
  else if(!["GET","HEAD"].includes(request.method)||path==="/api/test-enquiry")return new Response("Preview only. Orders and payments disabled.",{status:405,headers});
  if(isTest){/* Exact test-only route, Worker validates and applies both quotas. */}
  else if(path==="/"||path==="/original"||path==="/original/"||path==="/boutique-connected-preview")url.pathname="/boutique-connected-preview/";
  else if(!(path==="/boutique-connected-preview/"||path==="/connected-boutique-ux.js"||path==="/theme-settings.js"||path==="/api/catalog"||path==="/original/app.js"||path==="/original/style.css"||path==="/original/favicon.svg"||path.startsWith("/original/assets/")||path.startsWith("/original/products/")||path.startsWith("/images/")))return new Response("Not available in the preview.",{status:404,headers});
  try{
   const upstream=await env.JORSMART_STAGE.fetch(new Request(url,request));
   const h=new Headers(upstream.headers);
   h.set("X-Robots-Tag","noindex, nofollow, noarchive");
   h.set("Strict-Transport-Security","max-age=86400");
   return new Response(request.method==="HEAD"?null:upstream.body,{status:upstream.status,headers:h});
  }catch{return new Response("Store preview is temporarily unavailable.",{status:503,headers});}
 }
};