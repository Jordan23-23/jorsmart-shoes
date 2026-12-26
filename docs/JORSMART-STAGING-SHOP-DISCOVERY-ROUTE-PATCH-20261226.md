# JorSmart staging shop discovery and product-share route patch (2026-12-26)

Staging only: Cloudflare Worker `jorsmart-staging` and its existing Pages review facade. This file records the exact server-side changes backing the connected storefront. It is not a standalone Worker and should not be deployed by itself. The existing, reviewed master `/original/` route, assets, administrative functions, Supabase public catalogue, bindings, and disabled-checkout behavior are preserved.

The connected client script is `docs/connected-boutique-studio-ux-20261225.js` at reviewed commit `8b9423848354ffff998f590077274da69daa3bd3`. Embed that exact file as the JSON-stringified value of the existing `CONNECTED_BOUTIQUE_UX_JS` constant. No secrets are in this patch; retain the six existing staging bindings and existing uploaded assets when applying changes.

## Shared staging response security headers

```js
const SECURITY={"X-Robots-Tag":"noindex, nofollow, noarchive","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","X-Frame-Options":"DENY","Strict-Transport-Security":"max-age=86400"};
```

## Connected boutique route (replace this route only)

```js
if(path==="/boutique-connected-preview/"||path==="/boutique-connected-preview/index.html"){
 if(!["GET","HEAD"].includes(request.method))return new Response("Method not allowed",{status:405,headers:SECURITY});
 let html=ORIGINAL_STOREFRONT_HTML
  .replace('<html lang="en">','<html lang="en" class="jor-quick-shop">')
  .replace('</head>','<style>html.jor-quick-shop .hero-track,html.jor-quick-shop .ticker,html.jor-quick-shop #spotlight,html.jor-quick-shop #showroom{display:none}</style></head>')
  .replace('src="assets/hero.webp"','src="assets/hero.webp" loading="lazy" decoding="async"')
  .replace('src="products/slides.jpg"','src="products/slides.jpg" loading="lazy" decoding="async"')
  .replace('id="spotPrice">GH₵350.00','id="spotPrice">')
  .replace('<script src="app.js"></script>','<script src="app.js"></script><script src="/connected-boutique-ux.js" defer></script>')
  .replace('<title>JorSmart — Step into your world</title>','<title>JorSmart Connected Boutique — Review</title>')
  .replace('STAGING DESIGN PREVIEW <span>Catalogue review • no real payments</span>','STAGING PREVIEW <span>Enquiries only · No payments collected</span>')
  .replaceAll('href="#','href="/boutique-connected-preview/#')
  .replaceAll('href="/original/#top"','href="/boutique-connected-preview/#top"')
  .replace('Browse our footwear edit. Tap any product for more views. Styled photos and AI angle previews are based on supplied products; stock and sizes are to be confirmed.','Browse by style or color, then choose your preferred size. Ask us to confirm stock and final price.')
  .replace('Find your next pair. From effortless everyday styles to your sharpest look.','Find your next pair. Explore the collection, choose your preferred size and color, and enquire from anywhere in Ghana.')
  .replace('<button data-detail="glossy" class="text-button">View details</button>','<button data-detail="glossy" class="text-button">Browse dress shoes</button>')
  .replace('Glossy Black Loafer</b>','Dress &amp; loafers</b>');
 // JORSMART_PRODUCT_SHARE_METADATA_V1: query-linked product names/photos only, staging remains noindex.
 const requested=url.searchParams.get("product");
 if(requested&&/^[a-z0-9_-]{1,160}$/i.test(requested)){
  try{
   const fields="slug,name,image_path";
   const q=new URLSearchParams({select:fields,slug:"eq."+requested,is_published:"eq.true",limit:"1"});
   const found=await fetch(env.SUPABASE_URL+"/rest/v1/jorsmart_catalog?"+q,{headers:{"apikey":env.SUPABASE_PUBLISHABLE_KEY,"Accept":"application/json"},redirect:"manual"});
   if(found.ok){const rows=await found.json();const row=Array.isArray(rows)?rows[0]:null;
    if(row&&row.slug===requested&&typeof row.name==="string"){
     const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
     const title=escape(row.name+" | JorSmart"),desc=escape("Explore "+row.name+" in the JorSmart collection. Enquire to confirm size, color, price and stock before paying.");
     const itemUrl=escape(url.origin+"/boutique-connected-preview/?product="+encodeURIComponent(row.slug)+"&view=shop");
     const image=typeof row.image_path==="string"&&(row.image_path.startsWith("/images/")||row.image_path.startsWith("https://llrqbsbajpltiggxnefa.supabase.co/storage/v1/object/public/jorsmart-product-photos/staging/"))?escape(new URL(row.image_path,url.origin).href):"";
     const meta='<meta property="og:type" content="website"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:url" content="'+itemUrl+'">'+(image?'<meta property="og:image" content="'+image+'">':"");
     html=html.replace("<title>JorSmart Connected Boutique — Review</title>","<title>"+title+"</title>").replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+desc+'">').replace("</head>",meta+"</head>");
    }
   }
  }catch{} // Preserve browse experience if metadata lookup is temporarily unavailable.
 }
 return new Response(request.method==="HEAD"?null:html,{headers:{...SECURITY,"Cache-Control":"no-store","Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'self'; img-src 'self' data: https://*.supabase.co; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://llrqbsbajpltiggxnefa.supabase.co; base-uri 'self'; frame-ancestors 'none'; form-action 'none'"}});
}
```

## Catalogue readiness diagnostic route (replace this route only)

The upstream fetch uses the same options as the successful catalogue API path; `cache: 'no-store'` is deliberately omitted from this Cloudflare Worker fetch while `Cache-Control: no-store` remains on the diagnostic response. This fixes the staging-only 503 returned by the prior diagnostic.

```js
if(path==="/boutique-connection-readiness"){
 if(!["GET","HEAD"].includes(request.method))return new Response("Method not allowed",{status:405,headers:SECURITY});
 try {
  const res=await fetch(env.SUPABASE_URL+"/rest/v1/jorsmart_catalog?select=slug,name,category,image_path,sizes_eu,price_pesewas,style_group,color_name,available_colors,studio_description,studio_variant_display&is_published=eq.true&order=name.asc&limit=100",{headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,Accept:"application/json"},redirect:"manual"});
  if(!res.ok)throw Error("Catalogue read failed");
  const rows=await res.json();if(!Array.isArray(rows))throw Error("Invalid catalogue response");
  const active=rows;
  const groups=new Set(active.map(x=>x.style_group?"style:"+x.style_group.toLowerCase().trim():"single:"+x.slug));
  const report={scope:"staging-only",originalStorefrontUnchanged:true,dynamicPreviewUrl:"/boutique-connected-preview/",publishedEntries:active.length,visibleStyleGroups:groups.size,unverifiedPrices:active.filter(x=>x.price_pesewas==null).length,unverifiedSizes:active.filter(x=>!Array.isArray(x.sizes_eu)||x.sizes_eu.length===0).length,publishedWithoutPhoto:active.filter(x=>!x.image_path).length,dynamicIntegrationIntoApprovedOriginal:false,checkoutEnabled:false};
  return Response.json(report,{headers:{...SECURITY,"Cache-Control":"no-store"}});
 }catch{return Response.json({scope:"staging-only",ready:false,error:"Could not verify catalogue"},{status:503,headers:{...SECURITY,"Cache-Control":"no-store"}});}
}
```

## Health response (updated source marker)

```js
if(path==="/health")return Response.json({service:"JorSmart Staging",status:"ready",storefrontDeployed:true,checkoutEnabled:false,adminAuthVersion:"email-code-recovery-v1",sourceCommit:"a6dd7da759af2c12c0e1c9fbf10fe8e25f70e70f",sourceCommitScope:"base-worker-only",connectedUxCommit:"8b9423848354ffff998f590077274da69daa3bd3",stagingRelease:"2026-12-26-shop-discovery-v4"},{headers:{...SECURITY,"Cache-Control":"no-store"}});
```

## Verification notes

- Deployed via guarded script update only; source readback FNV-1a hash 4138546537 (JavaScript UTF-16 code units). Cloudflare Worker update ETAG `8cf26c48ae47dd4e366f788689a36bb9b279173fdf63e55b0c34efd86cc47a1a`.
- All six bindings retained (including original asset binding). HSTS restricted to staging responses; noindex, nofollow, noarchive stays in place. Checkout remains disabled and new WhatsApp number 0558102770 remains.
- Live browser diagnostic previously returned `ready:false` and now returns success data: 21 published entries/styles, 20 unverified prices, 20 unverified sizes, no missing photos. Product metadata and original showroom were verified from the existing review facade.
- This is not production authorization. Do not change DNS, production, real payments, supplier or customer records, or unrelated projects.