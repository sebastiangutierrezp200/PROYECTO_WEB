-- Optional English fields preserve Spanish originals and existing publication snapshots.
do $$
declare col record;
begin
  for col in select table_name,column_name from information_schema.columns
    where table_schema='public'
      and table_name in ('pages','releases','tracks','videos','events','galleries','gallery_items','press_items','testimonials','social_links','navigation_items')
      and column_name in ('title','description','excerpt','seo_title','seo_description','label','quote','caption','ticket_label','credits_text','lyrics')
  loop
    execute format('alter table public.%I add column if not exists %I text',col.table_name,col.column_name||'_en');
  end loop;
end $$;
