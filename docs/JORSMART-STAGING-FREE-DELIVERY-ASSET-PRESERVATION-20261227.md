# Staging-only: free nationwide delivery and self-contained product media

The connected review storefront displays free nationwide delivery across Ghana, with GH₵0.00 delivery added to the visible customer subtotal. A missing product price leaves the order total pending. Stock, fit, final price and delivery details require confirmation before payment. No delivery-time commitment, checkout activation, real order or real message is added. The connected client source is `docs/connected-boutique-studio-ux-20261225.js` at commit `055b54d2a7ba8ee5483c0cbf09063e34b452791e`.

On the staging Worker connected HTML route only, update its existing replacement strings to include the delivery policy in the quick collection text and cinematic hero, update the how-to-order section to state delivery is free across all 16 regions with details confirmed, and replace the legacy hidden bag's delivery-fee wording with free delivery. Keep the accepted original route and all other routing unchanged.

## Worker media preservation

Append the 22 existing public product JPEG assets to the original 40-path static asset manifest; retain their byte-identical content and paths. Files under `/original/` are retained from the verified original integration package, not generated or retouched. All 22 JPEGs are the bytes from the repository's base catalogue commit. Do not publish any private source archive, authentication token, or secret. Use the existing static asset binding `ORIGINAL_ASSETS` and existing worker-first routing; no additional service or paid feature is required.

Remove the obsolete raw GitHub origin constant and replace only the existing allowlisted image route with:

```js
// JORSMART_LEGACY_IMAGE_ASSETS_V1: exact original JPEG bytes in the existing Worker static asset manifest, independent of GitHub visibility.
if(IMAGE_PATHS.has(path)){
 if(!["GET","HEAD"].includes(request.method))return new Response("Method not allowed",{status:405,headers:{...SECURITY,"Allow":"GET, HEAD"}});
 try{
   const asset=await env.ORIGINAL_ASSETS.fetch(new Request(new URL(path,request.url),{method:request.method}));
   if(!asset.ok||!(/^image\/jpeg(?:;|$)/i.test(asset.headers.get("Content-Type")||"")))return new Response("Asset unavailable",{status:502,headers:SECURITY});
   return new Response(request.method==="HEAD"?null:asset.body,{status:200,headers:{"Content-Type":"image/jpeg","Cache-Control":"public, max-age=3600",...SECURITY}});
 }catch{return new Response("Asset temporarily unavailable",{status:502,headers:SECURITY});}
}
```

Combined manifest (SHA-256 truncated to the first 32 hex characters; byte size):

```json
{
  "/original/style.css": {
    "hash": "7c8286934ae75c301ef0ecf3fdc4ea5f",
    "size": 36934
  },
  "/original/favicon.svg": {
    "hash": "e6d2e59b7b5bbb0342e0fb496dfc262d",
    "size": 712
  },
  "/original/app.js": {
    "hash": "b885e17a55059ebe217f116c5e2bee01",
    "size": 21518
  },
  "/original/products/wine.jpg": {
    "hash": "1380a0340b82d3dfc6d4a3568ec6203e",
    "size": 192935
  },
  "/original/products/two-tone.jpg": {
    "hash": "09b1f8389075b8ea595879a3ade9529f",
    "size": 205414
  },
  "/original/products/tanloafer.jpg": {
    "hash": "e992b00025fece35fafcd7c89778b05a",
    "size": 214167
  },
  "/original/products/suede.jpg": {
    "hash": "e6979fc127f7c9dbc886b2256241cc8b",
    "size": 225114
  },
  "/original/products/slides.jpg": {
    "hash": "e37c96478b8aad515d8fc0c77d0871d2",
    "size": 283420
  },
  "/original/products/quiltedslide.jpg": {
    "hash": "432532546706e8d79062af5a5a8c9b19",
    "size": 200287
  },
  "/original/products/oxford.jpg": {
    "hash": "05acd652e6eb6762326fd78239aad62b",
    "size": 183232
  },
  "/original/products/navy.jpg": {
    "hash": "9d252c4ab537ccf619876151d1f0c0d3",
    "size": 306308
  },
  "/original/products/letter.jpg": {
    "hash": "703fa5209fe0ee01877e27e896446a3c",
    "size": 168901
  },
  "/original/products/horsebit.jpg": {
    "hash": "78afda9b380502148e262a9bcbcd52d2",
    "size": 182724
  },
  "/original/products/glossy.jpg": {
    "hash": "ca22631deb36846d4972f3ff97711891",
    "size": 231497
  },
  "/original/products/embellished.jpg": {
    "hash": "5e466bd6bfca43cacd01ca5e4290c34d",
    "size": 207621
  },
  "/original/products/classic-slide.jpg": {
    "hash": "0bb86b6ab05046e2854c6c5ddc2fdee1",
    "size": 216438
  },
  "/original/products/buckle.jpg": {
    "hash": "da39f71c1c27427cf080039fceb48dd8",
    "size": 190274
  },
  "/original/products/boots.jpg": {
    "hash": "c1292d95eeb5832ca372f1dba4ab7aed",
    "size": 193982
  },
  "/original/products/blackpatent.jpg": {
    "hash": "787d4682df58f77f04d8f709eaa7492d",
    "size": 207018
  },
  "/original/assets/interior.webp": {
    "hash": "3c64e37aebb719a5cd2353c864cab3be",
    "size": 238422
  },
  "/original/assets/interior-mobile.webp": {
    "hash": "a539abfbaa1a1ab367814c80e3176fb1",
    "size": 184934
  },
  "/original/assets/hero.webp": {
    "hash": "469dfce1860bbdd9575a4b5b3d789930",
    "size": 166838
  },
  "/original/assets/entrance.webp": {
    "hash": "1bd4a49db35cfc5bd9a03268fec7a1b1",
    "size": 175634
  },
  "/original/assets/entrance-mobile.webp": {
    "hash": "99d3d33b9756ebb3fbeb6937049a843b",
    "size": 169240
  },
  "/original/products/angles/wine.webp": {
    "hash": "a3b4270364feef8f82d0439cfbf4bd24",
    "size": 143416
  },
  "/original/products/angles/two-tone.webp": {
    "hash": "bf7da2c1ad66acb623891ed7c60aaf09",
    "size": 110262
  },
  "/original/products/angles/tanloafer.webp": {
    "hash": "4b867ac5cb08d2a20dc9993b46524cf4",
    "size": 106160
  },
  "/original/products/angles/suede.webp": {
    "hash": "21a35a3a9bcf7190f8bbf978c4d285e0",
    "size": 95008
  },
  "/original/products/angles/slides.webp": {
    "hash": "347a0418930bb73dfd5c92dc83c3ab35",
    "size": 109110
  },
  "/original/products/angles/quiltedslide.webp": {
    "hash": "46ae0c96fabd0fa606c5525ca5c5a59b",
    "size": 112474
  },
  "/original/products/angles/oxford.webp": {
    "hash": "88c8e87e7fda6a1da883281b457d083e",
    "size": 128254
  },
  "/original/products/angles/navy.webp": {
    "hash": "92aa1075984ce2ad19b9c9324f7f1fd7",
    "size": 170392
  },
  "/original/products/angles/letter.webp": {
    "hash": "5339637bd2312c20512072e29031f80c",
    "size": 104574
  },
  "/original/products/angles/horsebit.webp": {
    "hash": "37b64c2f6716d9fbf1a9170bb9c2c5ed",
    "size": 95042
  },
  "/original/products/angles/glossy.webp": {
    "hash": "9e154f6870d4eaec3f011e6b6051d302",
    "size": 120346
  },
  "/original/products/angles/embellished.webp": {
    "hash": "64984c5bd5db6548f3d45a0f9e6c0a2e",
    "size": 109102
  },
  "/original/products/angles/classic-slide.webp": {
    "hash": "fbd60c6e61d8de4d1d9e8d4d8eb64cde",
    "size": 112314
  },
  "/original/products/angles/buckle.webp": {
    "hash": "a2b2be58d7cf27e7366a4b853b99e3ca",
    "size": 107406
  },
  "/original/products/angles/boots.webp": {
    "hash": "443dd6fc7225439ab973b434c46f9bf8",
    "size": 98242
  },
  "/original/products/angles/blackpatent.webp": {
    "hash": "f71b44d7a9aee1f30b930a10da90c12a",
    "size": 141546
  },
  "/images/01-black-suede-H-loafer.jpg": {
    "hash": "952d7ee96186e4b5991e1749e394ed5b",
    "size": 360397
  },
  "/images/02-navy-knit-slipon-gum-sole.jpg": {
    "hash": "3f57e2cef06941570a9363aa6e9f47f8",
    "size": 406805
  },
  "/images/03-black-suede-horsebit-loafer.jpg": {
    "hash": "5269600d6f68c25c885a70ba1763a678",
    "size": 436282
  },
  "/images/04-black-patent-chunky-loafer.jpg": {
    "hash": "1924928a5ac82ef77cb3eebc2c354614",
    "size": 387226
  },
  "/images/05-black-quilted-GG-slides.jpg": {
    "hash": "844490a430ccd357aef5a20b477efe39",
    "size": 354555
  },
  "/images/06-B-logo-sneakers-3-colours.jpg": {
    "hash": "f01de997a263da4083fc98cd7588440c",
    "size": 788982
  },
  "/images/07-royal-blue-knit-slipon.jpg": {
    "hash": "997c039392158de2fa455a894c71e13c",
    "size": 549627
  },
  "/images/08-black-CD-cross-slides.jpg": {
    "hash": "25f1702c21527f3a55d71b6655bdb048",
    "size": 468803
  },
  "/images/09-black-prada-oxford.jpg": {
    "hash": "97a5567102d5ead726869e16dd1fe39a",
    "size": 454435
  },
  "/images/10-black-white-two-tone-patent-loafer.jpg": {
    "hash": "b4a0323988c8f560ecbe156b7b497f1b",
    "size": 345323
  },
  "/images/11-burgundy-white-two-tone-patent-loafer.jpg": {
    "hash": "52b7b4265860cab0402105b0c7da4aa6",
    "size": 539762
  },
  "/images/12-black-patent-velvet-chunky-loafer.jpg": {
    "hash": "0f24eaa255fdaa4da95c996a7fc248a3",
    "size": 453325
  },
  "/images/13-black-boss-cross-slides.jpg": {
    "hash": "a235bf4f9847c7d9976e576913bd287b",
    "size": 570422
  },
  "/images/14-black-dg-slides.jpg": {
    "hash": "42482ff75bf834b972077751c627f242",
    "size": 341763
  },
  "/images/15-brown-suede-timberland-laceup.jpg": {
    "hash": "86586f5ec6adcf4532b49d55d4f17bdc",
    "size": 381578
  },
  "/images/16-black-suede-timberland-laceup.jpg": {
    "hash": "349b046fb837de4c640e7637a50ad6d7",
    "size": 256884
  },
  "/images/clarks-slides-black.jpg": {
    "hash": "89849859678d07fc6de7566fd0466d88",
    "size": 464222
  },
  "/images/john-foster-monk-black.jpg": {
    "hash": "6e650a1545048ef9f36747c44c43a258",
    "size": 285730
  },
  "/images/loafer-black-buckle.jpg": {
    "hash": "ea53dae90291ba78a5fe2b07dac03199",
    "size": 318801
  },
  "/images/loafer-black-white-patent.jpg": {
    "hash": "54f2e7129bcc3d76bec0e5ecc12034e8",
    "size": 287749
  },
  "/images/oxford-brogue-coffee-black.jpg": {
    "hash": "258031a49225edfec32063a44c926a12",
    "size": 341560
  },
  "/images/suede-loafer-logo-black.jpg": {
    "hash": "1136387eae3efc43e74df3900acc4d35",
    "size": 294786
  }
}
```

The staging Worker was deployed with the existing seven bindings retained, checkout disabled and noindex/HSTS protections intact. The separate Pages preview continues to proxy the same staging Worker. Production and custom-domain DNS are unchanged. The repository's visibility is unchanged.
