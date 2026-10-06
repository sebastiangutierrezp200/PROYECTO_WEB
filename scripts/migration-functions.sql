
-- All writes go through an authorized transaction; clients cannot mutate publication snapshots.
create or replace function public.cms_write(p_table text,p_data jsonb,p_mode text default 'save') returns uuid
language plpgsql security definer set search_path=public as $$
declare r text:=public.cms_role(); target uuid; old_data jsonb; result jsonb; fields text; vals text; assignments text; k text; cat text; publishing boolean; sec jsonb; i integer:=0;
begin
 if r is null then raise exception 'Authentication required'; end if;
 if p_table not in ('pages','releases','tracks','videos','events','galleries','gallery_items','press_items','testimonials','social_links','navigation_menus','navigation_items','redirects','media','contact_messages','newsletter_subscribers','profiles','site_settings','theme_settings') then raise exception 'Invalid entity'; end if;
 if p_mode not in ('save','publish','schedule','unpublish','archive','delete') then raise exception 'Invalid action'; end if;
 cat:=case when p_table='profiles' then 'users' when p_table='site_settings' then 'settings' when p_table='theme_settings' then 'appearance' when p_table in ('contact_messages','newsletter_subscribers','redirects') then 'admin' else 'content' end;
 if cat in ('users','settings') and r<>'super_admin' then raise exception 'Super admin required'; end if;
 if cat in ('appearance','admin') and r='editor' then raise exception 'Admin required'; end if;
 if r='editor' and (p_mode<>'save' or (p_table='media' and p_data ? 'id')) then raise exception 'Editor cannot publish, delete or change existing media'; end if;
 if jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>2000000 then raise exception 'Invalid payload'; end if;
 target:=coalesce(nullif(p_data->>'id','')::uuid,gen_random_uuid());
 execute format('select to_jsonb(t) from public.%I t where id=$1 for update',p_table) into old_data using target;
 if p_mode='delete' then
   if p_table in ('profiles','site_settings','theme_settings','contact_messages') then raise exception 'Deletion unavailable'; end if;
   execute format('delete from public.%I where id=$1',p_table) using target;
 else
   if p_table='profiles' then
     if old_data is null then raise exception 'Create the account in Supabase Auth first'; end if;
     if target=auth.uid() and p_data->>'role' is distinct from old_data->>'role' then raise exception 'Cannot change your own role'; end if;
   end if;
   if p_table in ('contact_messages','newsletter_subscribers') and old_data is null then raise exception 'Use the public form'; end if;
   for k in select jsonb_object_keys(p_data) loop
     if k in ('id','created_at','updated_at','created_by','published_data','scheduled_data','published_at') then continue; end if;
     if k='scheduled_at' and p_mode<>'schedule' then continue; end if;
     if not exists(select 1 from information_schema.columns where table_schema='public' and table_name=p_table and column_name=k) then raise exception 'Invalid field: %',k; end if;
     if p_table in ('contact_messages','newsletter_subscribers') and k<>'status' then raise exception 'Only status can be edited'; end if;
     if p_table='media' and old_data is not null and k not in ('title','alt_text','caption','file_size') then raise exception 'Immutable media reference'; end if;
     if k='status' and p_table not in ('contact_messages','newsletter_subscribers') then continue; end if;
     fields:=concat_ws(',',fields,format('%I',k));
     vals:=concat_ws(',',vals,format('(jsonb_populate_record(null::public.%I,$2)).%I',p_table,k));
     assignments:=concat_ws(',',assignments,format('%I=(jsonb_populate_record(null::public.%I,$2)).%I',k,p_table,k));
   end loop;
   if old_data is null then
     execute format('insert into public.%I(id%s) select $1%s',p_table,case when fields is null then '' else ','||fields end,case when vals is null then '' else ','||vals end) using target,p_data;
   elsif assignments is not null then
     execute format('update public.%I set %s, updated_at=now() where id=$1',p_table,assignments) using target,p_data;
   end if;
   if p_table='pages' then
     delete from page_sections where page_id=target;
     for sec in select value from jsonb_array_elements(coalesce(p_data->'sections',old_data->'sections','[]'::jsonb)) loop
       insert into page_sections(page_id,type,position,enabled,content,styles) values(target,sec->>'type',i,coalesce((sec->>'enabled')::boolean,true),sec->'content',sec->'styles'); i:=i+1;
     end loop;
   end if;
   execute format('select to_jsonb(t) from public.%I t where id=$1',p_table) into result using target;
   result:=result-'published_data'-'scheduled_data';
   if p_table='releases' then result:=result||jsonb_build_object('tracks',(select coalesce(jsonb_agg(to_jsonb(t) order by track_number),'[]') from tracks t where release_id=target)); end if;
   if p_table='galleries' then result:=result||jsonb_build_object('items',(select coalesce(jsonb_agg(jsonb_build_object('url',m.url,'alt_text',m.alt_text,'caption',g.caption,'caption_en',g.caption_en) order by g.position),'[]') from gallery_items g join media m on m.id=g.media_id where g.gallery_id=target)); end if;
   publishing:=p_table in ('pages','releases','videos','events','galleries','press_items','testimonials');
   if publishing then
     -- Promote a due scheduled snapshot before any later editing changes the schedule.
     if old_data->>'status'='scheduled' and (old_data->>'scheduled_at')::timestamptz<=now() and old_data->'scheduled_data' is not null then
       execute format('update public.%I set published_data=$2,status=''published'',scheduled_data=null where id=$1',p_table) using target,old_data->'scheduled_data';
     end if;
     if p_mode='publish' then
       execute format('update public.%I set status=''published'',published_at=now(),published_data=$2,scheduled_data=null,scheduled_at=null where id=$1',p_table) using target,result;
     elsif p_mode='schedule' then
       if nullif(p_data->>'scheduled_at','') is null or (p_data->>'scheduled_at')::timestamptz<=now() then raise exception 'Choose a future publication date'; end if;
       execute format('update public.%I set status=''scheduled'',scheduled_data=$2 where id=$1',p_table) using target,result;
     elsif p_mode in ('unpublish','archive') then
       execute format('update public.%I set status=$2,published_data=null,scheduled_data=null,scheduled_at=null where id=$1',p_table) using target,case when p_mode='archive' then 'archived' else 'draft' end;
     end if;
   end if;
   if p_table='pages' then insert into page_revisions(page_id,snapshot,created_by) values(target,result,auth.uid()); end if;
 end if;
 insert into activity_logs(user_id,action,entity_type,entity_id,metadata) values(auth.uid(),p_mode,p_table,target,jsonb_build_object('fields',p_data-'sections'-'description'-'message'));
 return target;
end $$;
revoke all on function public.cms_write(text,jsonb,text) from public;
grant execute on function public.cms_write(text,jsonb,text) to authenticated;

-- Anonymous reads expose only published snapshots, never working copies or private tables.
create or replace function public.public_content() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare output jsonb:='{}'; table_key text; records jsonb;
begin
 foreach table_key in array array['pages','releases','videos','events','galleries','press_items','testimonials'] loop
   execute format('select coalesce(jsonb_agg(payload),''[]'') from (select case when status=''scheduled'' and scheduled_at<=now() then scheduled_data else published_data end as payload from public.%I) q where payload is not null',table_key) into records;
   output:=output||jsonb_build_object(table_key,records);
 end loop;
 output:=output||jsonb_build_object('social_links',(select coalesce(jsonb_agg(to_jsonb(s) order by position),'[]') from social_links s where enabled),'navigation_items',(select coalesce(jsonb_agg(to_jsonb(n)||jsonb_build_object('location',m.location) order by n.position),'[]') from navigation_items n join navigation_menus m on m.id=n.menu_id where n.enabled),'theme_settings',(select coalesce(jsonb_agg(to_jsonb(t)),'[]') from theme_settings t where is_active),'site_settings',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from site_settings s where is_public),'redirects',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from redirects r where enabled));
 return output;
end $$;
revoke all on function public.public_content() from public;
grant execute on function public.public_content() to anon,authenticated;

create or replace function public.submit_form(p_kind text,p_data jsonb,p_key text) returns void language plpgsql security definer set search_path=public as $$
declare n integer;
begin
 if p_kind not in ('contact','newsletter') then raise exception 'Invalid form'; end if;
 if length(p_key)>128 or length(p_key)<20 then raise exception 'Invalid rate key'; end if;
 insert into form_rate_limits(key,hits,window_start) values(p_key,1,now()) on conflict(key) do update set hits=case when form_rate_limits.window_start<now()-interval '1 hour' then 1 else form_rate_limits.hits+1 end,window_start=case when form_rate_limits.window_start<now()-interval '1 hour' then now() else form_rate_limits.window_start end returning hits into n;
 if n>5 then raise exception 'RATE_LIMIT'; end if;
 if p_kind='contact' then insert into contact_messages(name,email,phone,subject,message,status) values(p_data->>'name',lower(p_data->>'email'),p_data->>'phone',p_data->>'subject',p_data->>'message','new');
 else insert into newsletter_subscribers(email,name,status,source) values(lower(p_data->>'email'),p_data->>'name','subscribed','website') on conflict(email) do nothing; end if;
 delete from form_rate_limits where window_start<now()-interval '2 days';
end $$;
revoke all on function public.submit_form(text,jsonb,text) from public,anon,authenticated;
grant execute on function public.submit_form(text,jsonb,text) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('images','images',true,10485760,array['image/jpeg','image/png','image/webp','image/avif','image/gif']),
 ('videos','videos',true,104857600,array['video/mp4','video/webm']),
 ('audio','audio',true,20971520,array['audio/mpeg','audio/wav','audio/ogg']),
 ('documents','documents',true,20971520,array['application/pdf']) on conflict(id) do nothing;
create policy media_upload on storage.objects for insert to authenticated with check(bucket_id in ('images','videos','audio','documents') and (public.cms_role() in ('admin','super_admin') or (public.cms_role()='editor' and (storage.foldername(name))[1]=auth.uid()::text)));
create policy media_delete on storage.objects for delete to authenticated using(bucket_id in ('images','videos','audio','documents') and public.cms_role() in ('admin','super_admin'));
create policy media_replace on storage.objects for update to authenticated using(bucket_id in ('images','videos','audio','documents') and public.cms_role() in ('admin','super_admin')) with check(bucket_id in ('images','videos','audio','documents') and public.cms_role() in ('admin','super_admin'));
create policy media_read on storage.objects for select to authenticated using(bucket_id in ('images','videos','audio','documents') and public.cms_role() in ('editor','admin','super_admin'));

