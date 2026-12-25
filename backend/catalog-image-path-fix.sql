alter table public.jorsmart_catalog drop constraint jorsmart_catalog_image_path_check;
alter table public.jorsmart_catalog add constraint jorsmart_catalog_image_path_check check (image_path ~ '^/images/[A-Za-z0-9._-]+[.](jpg|jpeg|png|webp)$');
