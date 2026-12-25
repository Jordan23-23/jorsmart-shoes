// Preview-only read-only facade for the future JorSmart shop subdomain.
export default {
 async fetch(request, env) {
  const url=new URL(request.url),path=url.pathname;
  const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive","X-Content-Type-Options":"nosniff"};
  if(!["GET","HEAD"].includes(request.method))return new Response("Preview only. Orders and payments disabled.",{status:405,headers});
  if(path==="/"||path==="/original"||path==="/original/"||path==="/boutique-connected-preview")url.pathname="/boutique-connected-preview/";
  else if(!(path==="/boutique-connected-preview/"||path==="/connected-boutique-ux.js"||path==="/theme-settings.js"||path==="/api/catalog"||path==="/original/app.js"||path==="/original/style.css"||path.startsWith("/original/assets/")||path.startsWith("/original/products/")||path.startsWith("/images/")))return new Response("Not available in the preview.",{status:404,headers});
  try{
   const upstream=await env.JORSMART_STAGE.fetch(new Request(url,request));
   const h=new Headers(upstream.headers);
   h.set("X-Robots-Tag","noindex, nofollow, noarchive");
   h.set("Strict-Transport-Security","max-age=86400");
   return new Response(request.method==="HEAD"?null:upstream.body,{status:upstream.status,headers:h});
  }catch{return new Response("Store preview is temporarily unavailable.",{status:503,headers});}
 }
};