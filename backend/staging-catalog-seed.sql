-- Staging-only catalogue seed from existing public storefront. No price or confirmed stock is asserted.
insert into public.jorsmart_catalog (slug,name,category,image_path,sizes_eu,price_pesewas,is_published)
values
('patent-loafer','Two-Tone Patent Loafer','Loafers','/images/loafer-black-white-patent.jpg','{}'::integer[],null,true),
('monk-strap','Double Monk Strap — John Foster','Dress Shoes','/images/john-foster-monk-black.jpg','{}'::integer[],null,true),
('oxford-brogue','Oxford Brogue — Coffee/Black','Dress Shoes','/images/oxford-brogue-coffee-black.jpg','{}'::integer[],null,true),
('buckle-loafer','Leather Loafer with Buckle','Loafers','/images/loafer-black-buckle.jpg','{}'::integer[],null,true),
('suede-loafer','Suede Logo Loafer','Loafers','/images/suede-loafer-logo-black.jpg','{}'::integer[],null,true),
('clarks-slides','Clarks Leather Slides','Slides','/images/clarks-slides-black.jpg','{}'::integer[],null,true),
('abwoy-h-loafer','Suede H-Buckle Loafer — Black','Loafers','/images/01-black-suede-H-loafer.jpg','{}'::integer[],null,true),
('abwoy-navy-slipon','Knit Slip-On — Navy / Gum Sole','Sneakers','/images/02-navy-knit-slipon-gum-sole.jpg','{}'::integer[],null,true),
('abwoy-horsebit-loafer','Suede Horsebit Loafer — Black','Loafers','/images/03-black-suede-horsebit-loafer.jpg','{}'::integer[],null,true),
('abwoy-patent-chunky-loafer','Patent Chunky Loafer — Black','Loafers','/images/04-black-patent-chunky-loafer.jpg','{}'::integer[],null,true),
('abwoy-gg-slides','Quilted GG Slides — Black','Slides','/images/05-black-quilted-GG-slides.jpg','{}'::integer[],null,true),
('abwoy-b-sneakers','B-Logo Casual Sneakers — 3 Colours','Sneakers','/images/06-B-logo-sneakers-3-colours.jpg','{}'::integer[],null,true),
('abwoy-blue-slipon','Knit Slip-On — Royal Blue','Sneakers','/images/07-royal-blue-knit-slipon.jpg','{}'::integer[],null,true),
('abwoy-cd-slides','CD Cross Slides — Black','Slides','/images/08-black-CD-cross-slides.jpg','{}'::integer[],null,true),
('abwoy-prada-oxford','Oxford Dress Shoe — Black','Dress Shoes','/images/09-black-prada-oxford.jpg','{}'::integer[],null,true),
('abwoy-two-tone-chunky-loafer','Two-Tone Chunky Patent Loafer — Black/White','Loafers','/images/10-black-white-two-tone-patent-loafer.jpg','{}'::integer[],null,true),
('abwoy-burgundy-two-tone-loafer','Two-Tone Patent Loafer — Burgundy/White','Loafers','/images/11-burgundy-white-two-tone-patent-loafer.jpg','{}'::integer[],null,true),
('abwoy-velvet-chunky-loafer','Patent & Velvet Chunky Loafer — Black','Loafers','/images/12-black-patent-velvet-chunky-loafer.jpg','{}'::integer[],null,true),
('abwoy-boss-slides','Boss Cross Slides — Black','Slides','/images/13-black-boss-cross-slides.jpg','{}'::integer[],null,true),
('abwoy-dg-slides','DG Slides — Black','Slides','/images/14-black-dg-slides.jpg','{}'::integer[],null,true),
('abwoy-timberland-brown','Suede Lace-Up — Brown / White Sole','Sneakers','/images/15-brown-suede-timberland-laceup.jpg','{}'::integer[],null,true),
('abwoy-timberland-black','Suede Lace-Up — Black / White Sole','Sneakers','/images/16-black-suede-timberland-laceup.jpg','{}'::integer[],null,true)
on conflict (slug) do nothing;
