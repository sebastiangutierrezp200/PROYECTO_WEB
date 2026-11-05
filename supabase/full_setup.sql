-- LEYMAR schema. Generated from docs/project-spec.json plus CMS publication guarantees.
create extension if not exists pgcrypto;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 avatar_url text,
 role text not null default 'editor' check(role in ('editor','admin','super_admin')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.site_settings (
 id uuid primary key default gen_random_uuid(),
 key text unique,
 value jsonb,
 updated_at timestamptz not null default now(),
 is_public boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.theme_settings (
 id uuid primary key default gen_random_uuid(),
 name text,
 tokens jsonb,
 is_active boolean,
 updated_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);
create table public.pages (
 id uuid primary key default gen_random_uuid(),
 title text,
 slug text unique,
 excerpt text,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 template text,
 seo_title text,
 seo_description text,
 og_image text,
 published_at timestamptz,
 scheduled_at timestamptz,
 created_by uuid,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 sections jsonb not null default '[]'::jsonb,
 published_data jsonb,
 scheduled_data jsonb,
 is_demo boolean not null default false
);
create table public.page_sections (
 id uuid primary key default gen_random_uuid(),
 page_id uuid,
 type text,
 position integer not null default 0,
 enabled boolean not null default true,
 content jsonb,
 styles jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.page_revisions (
 id uuid primary key default gen_random_uuid(),
 page_id uuid,
 snapshot jsonb,
 created_by uuid,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.media (
 id uuid primary key default gen_random_uuid(),
 file_name text,
 original_name text,
 mime_type text,
 url text,
 storage_path text,
 alt_text text,
 title text,
 caption text,
 width integer,
 height integer,
 file_size bigint,
 created_by uuid,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.releases (
 id uuid primary key default gen_random_uuid(),
 title text,
 slug text unique,
 release_type text,
 description text,
 cover_url text,
 release_date date,
 spotify_url text,
 apple_music_url text,
 youtube_url text,
 deezer_url text,
 external_url text,
 featured boolean not null default false,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 amazon_music_url text,
 position integer not null default 0,
 published_data jsonb,
 scheduled_data jsonb,
 scheduled_at timestamptz,
 published_at timestamptz,
 seo_title text,
 seo_description text,
 og_image text,
 is_demo boolean not null default false
);
create table public.tracks (
 id uuid primary key default gen_random_uuid(),
 release_id uuid,
 title text,
 track_number integer,
 duration text,
 audio_preview_url text,
 lyrics text,
 credits jsonb,
 created_at timestamptz not null default now(),
 credits_text text,
 updated_at timestamptz not null default now()
);
create table public.videos (
 id uuid primary key default gen_random_uuid(),
 title text,
 slug text unique,
 description text,
 platform text,
 video_url text,
 embed_url text,
 thumbnail_url text,
 featured boolean not null default false,
 published_at timestamptz,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 published_data jsonb,
 scheduled_data jsonb,
 scheduled_at timestamptz,
 seo_title text,
 seo_description text,
 og_image text,
 is_demo boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.events (
 id uuid primary key default gen_random_uuid(),
 title text,
 slug text unique,
 description text,
 venue text,
 city text,
 country text,
 address text,
 latitude numeric,
 longitude numeric,
 start_at timestamptz,
 end_at timestamptz,
 poster_url text,
 ticket_url text,
 ticket_label text,
 sold_out boolean not null default false,
 featured boolean not null default false,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 published_data jsonb,
 scheduled_data jsonb,
 scheduled_at timestamptz,
 published_at timestamptz,
 seo_title text,
 seo_description text,
 og_image text,
 is_demo boolean not null default false
);
create table public.galleries (
 id uuid primary key default gen_random_uuid(),
 title text,
 slug text unique,
 description text,
 cover_url text,
 event_date date,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 created_at timestamptz not null default now(),
 published_data jsonb,
 scheduled_data jsonb,
 scheduled_at timestamptz,
 published_at timestamptz,
 seo_title text,
 seo_description text,
 og_image text,
 is_demo boolean not null default false,
 updated_at timestamptz not null default now()
);
create table public.gallery_items (
 id uuid primary key default gen_random_uuid(),
 gallery_id uuid,
 media_id uuid,
 position integer not null default 0,
 caption text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.press_items (
 id uuid primary key default gen_random_uuid(),
 title text,
 publication text,
 excerpt text,
 url text,
 image_url text,
 publication_date date,
 featured boolean not null default false,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 published_data jsonb,
 scheduled_data jsonb,
 scheduled_at timestamptz,
 published_at timestamptz,
 seo_title text,
 seo_description text,
 og_image text,
 is_demo boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.social_links (
 id uuid primary key default gen_random_uuid(),
 platform text,
 label text,
 url text,
 icon text,
 position integer not null default 0,
 enabled boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.navigation_menus (
 id uuid primary key default gen_random_uuid(),
 name text,
 location text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.navigation_items (
 id uuid primary key default gen_random_uuid(),
 menu_id uuid,
 parent_id uuid,
 label text,
 url text,
 target text,
 position integer not null default 0,
 enabled boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.contact_messages (
 id uuid primary key default gen_random_uuid(),
 name text,
 email text,
 phone text,
 subject text,
 message text,
 status text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.newsletter_subscribers (
 id uuid primary key default gen_random_uuid(),
 email text unique,
 name text,
 status text,
 source text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.redirects (
 id uuid primary key default gen_random_uuid(),
 source_path text unique,
 destination_path text,
 status_code integer,
 enabled boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.activity_logs (
 id uuid primary key default gen_random_uuid(),
 user_id uuid,
 action text,
 entity_type text,
 entity_id uuid,
 metadata jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.testimonials (
 id uuid primary key default gen_random_uuid(),
 title text,
 author text,
 quote text,
 position integer not null default 0,
 status text not null default 'draft' check(status in ('draft','published','scheduled','archived')),
 published_data jsonb,
 scheduled_data jsonb,
 scheduled_at timestamptz,
 published_at timestamptz,
 seo_title text,
 seo_description text,
 og_image text,
 is_demo boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.page_sections add constraint sections_page foreign key(page_id) references public.pages(id) on delete cascade;
alter table public.page_revisions add constraint revisions_page foreign key(page_id) references public.pages(id) on delete cascade;
alter table public.tracks add constraint tracks_release foreign key(release_id) references public.releases(id) on delete cascade;
alter table public.gallery_items add constraint items_gallery foreign key(gallery_id) references public.galleries(id) on delete cascade;
alter table public.gallery_items add constraint items_media foreign key(media_id) references public.media(id) on delete restrict;
alter table public.navigation_items add constraint items_menu foreign key(menu_id) references public.navigation_menus(id) on delete cascade;
alter table public.navigation_items add constraint items_parent foreign key(parent_id) references public.navigation_items(id) on delete set null;
create unique index one_active_theme on public.theme_settings(is_active) where is_active=true;
create index sections_order on public.page_sections(page_id,position);
create index revisions_history on public.page_revisions(page_id,created_at desc);
create index events_date on public.events(start_at);
create index activity_date on public.activity_logs(created_at desc);
create unique index media_unique_path on public.media(storage_path) where storage_path is not null;
create table public.form_rate_limits (key text primary key, hits integer not null, window_start timestamptz not null);
create or replace function public.cms_role() returns text language sql stable security definer set search_path=public as $$select role from profiles where id=auth.uid()$$;
revoke all on function public.cms_role() from public;
grant execute on function public.cms_role() to authenticated;
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
create policy cms_read on public.profiles for select to authenticated using (id=auth.uid() or public.cms_role()='super_admin');
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
create policy cms_read on public.site_settings for select to authenticated using (public.cms_role() in ('admin','super_admin'));
alter table public.theme_settings enable row level security;
revoke all on public.theme_settings from anon, authenticated;
grant select on public.theme_settings to authenticated;
grant all on public.theme_settings to service_role;
create policy cms_read on public.theme_settings for select to authenticated using (public.cms_role() in ('admin','super_admin'));
alter table public.pages enable row level security;
revoke all on public.pages from anon, authenticated;
grant select on public.pages to authenticated;
grant all on public.pages to service_role;
create policy cms_read on public.pages for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.page_sections enable row level security;
revoke all on public.page_sections from anon, authenticated;
grant select on public.page_sections to authenticated;
grant all on public.page_sections to service_role;
create policy cms_read on public.page_sections for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.page_revisions enable row level security;
revoke all on public.page_revisions from anon, authenticated;
grant select on public.page_revisions to authenticated;
grant all on public.page_revisions to service_role;
create policy cms_read on public.page_revisions for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.media enable row level security;
revoke all on public.media from anon, authenticated;
grant select on public.media to authenticated;
grant all on public.media to service_role;
create policy cms_read on public.media for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.releases enable row level security;
revoke all on public.releases from anon, authenticated;
grant select on public.releases to authenticated;
grant all on public.releases to service_role;
create policy cms_read on public.releases for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.tracks enable row level security;
revoke all on public.tracks from anon, authenticated;
grant select on public.tracks to authenticated;
grant all on public.tracks to service_role;
create policy cms_read on public.tracks for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.videos enable row level security;
revoke all on public.videos from anon, authenticated;
grant select on public.videos to authenticated;
grant all on public.videos to service_role;
create policy cms_read on public.videos for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select on public.events to authenticated;
grant all on public.events to service_role;
create policy cms_read on public.events for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.galleries enable row level security;
revoke all on public.galleries from anon, authenticated;
grant select on public.galleries to authenticated;
grant all on public.galleries to service_role;
create policy cms_read on public.galleries for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.gallery_items enable row level security;
revoke all on public.gallery_items from anon, authenticated;
grant select on public.gallery_items to authenticated;
grant all on public.gallery_items to service_role;
create policy cms_read on public.gallery_items for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.press_items enable row level security;
revoke all on public.press_items from anon, authenticated;
grant select on public.press_items to authenticated;
grant all on public.press_items to service_role;
create policy cms_read on public.press_items for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.social_links enable row level security;
revoke all on public.social_links from anon, authenticated;
grant select on public.social_links to authenticated;
grant all on public.social_links to service_role;
create policy cms_read on public.social_links for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.navigation_menus enable row level security;
revoke all on public.navigation_menus from anon, authenticated;
grant select on public.navigation_menus to authenticated;
grant all on public.navigation_menus to service_role;
create policy cms_read on public.navigation_menus for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.navigation_items enable row level security;
revoke all on public.navigation_items from anon, authenticated;
grant select on public.navigation_items to authenticated;
grant all on public.navigation_items to service_role;
create policy cms_read on public.navigation_items for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant select on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
create policy cms_read on public.contact_messages for select to authenticated using (public.cms_role() in ('admin','super_admin'));
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
grant select on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
create policy cms_read on public.newsletter_subscribers for select to authenticated using (public.cms_role() in ('admin','super_admin'));
alter table public.redirects enable row level security;
revoke all on public.redirects from anon, authenticated;
grant select on public.redirects to authenticated;
grant all on public.redirects to service_role;
create policy cms_read on public.redirects for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.activity_logs enable row level security;
revoke all on public.activity_logs from anon, authenticated;
grant select on public.activity_logs to authenticated;
grant all on public.activity_logs to service_role;
create policy cms_read on public.activity_logs for select to authenticated using (public.cms_role() in ('admin','super_admin'));
alter table public.testimonials enable row level security;
revoke all on public.testimonials from anon, authenticated;
grant select on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
create policy cms_read on public.testimonials for select to authenticated using (public.cms_role() in ('editor','admin','super_admin'));
alter table public.form_rate_limits enable row level security;
revoke all on public.form_rate_limits from anon, authenticated;
grant select on public.form_rate_limits to authenticated;
grant all on public.form_rate_limits to service_role;
create policy cms_read on public.form_rate_limits for select to authenticated using (false);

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
   if p_table='galleries' then result:=result||jsonb_build_object('items',(select coalesce(jsonb_agg(jsonb_build_object('url',m.url,'alt_text',m.alt_text,'caption',g.caption) order by g.position),'[]') from gallery_items g join media m on m.id=g.media_id where g.gallery_id=target)); end if;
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


-- Include English gallery captions in publication snapshots.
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


-- Optional demonstration content. Do not run on an existing production content database.
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000001","title":"Inicio","slug":"inicio","status":"published","is_demo":true,"seo_title":"Inicio Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"hero","type":"hero_video","enabled":true,"content":{"title":"LEYMAR","subtitle":"LA PSICÃ“LOGA DE LA SALSA","eyebrow":"CANTANTE Â· COMPOSITORA","cta_label":"ESCUCHAR AHORA","cta_url":"/musica","secondary_label":"CONOCE A LEYMAR","secondary_url":"/leymar","video":"","image":"","background_type":"gradient","admin_label":"HERO PRINCIPAL"},"styles":{"alignment":"center","padding":0,"overlay":0.45,"height":"100svh"}},{"id":"announcement","type":"rich_text","enabled":true,"content":{"title":"Una nueva experiencia estÃ¡ tomando forma.","body":"<p>Contenido de demostraciÃ³n editable. Este espacio estÃ¡ preparado para los prÃ³ximos anuncios oficiales de Leymar.</p>","admin_label":"ANUNCIO"},"styles":{"alignment":"left","padding":96}},{"id":"latest","type":"music_release","enabled":true,"content":{"title":"Now playing","subtitle":"El prÃ³ximo capÃ­tulo musical.","admin_label":"ÃšLTIMO LANZAMIENTO"},"styles":{"alignment":"left","padding":96}},{"id":"intro","type":"image_text","enabled":true,"content":{"title":"MÃºsica, fe y un corazÃ³n dispuesto a servir.","title_en":"Music, faith and a heart ready to serve.","eyebrow":"LEY MAR","body":"<p>Soy Leydi Marcela Satizabal Campo, Ley Mar. Soy una mujer de fe, emprendedora y autÃ©ntica. Me gusta cantar, bailar, ser DJ y compartir la alegrÃ­a de la mÃºsica.</p><p>Mi historia une la justicia de la ley con la profundidad y la libertad del mar. Quiero crear, emprender y servir sin perder mi esencia.</p>","body_en":"<p>I am Leydi Marcela Satizabal Campo, Ley Mar. I am a woman of faith, an entrepreneur and an authentic person. I love singing, dancing, being a DJ and sharing the joy of music.</p><p>My story brings together the justice of law and the depth and freedom of the sea. I want to create, build and serve without losing my essence.</p>","image":"/brand/leymar-portrait.png","alt":"Ley Mar con su micrÃ³fono","alt_en":"Ley Mar holding her microphone","cta_label":"CONOCE MI HISTORIA","cta_label_en":"READ MY STORY","cta_url":"/leymar","admin_label":"SOBRE LEYMAR"},"styles":{"alignment":"left","padding":96}},{"id":"marquee","type":"marquee","enabled":true,"content":{"title":"SALSA Â· SENTIMIENTO Â· LEYMAR Â· ","admin_label":"CINTA MUSICAL"},"styles":{"alignment":"left","padding":96}},{"id":"music","type":"music_grid","enabled":true,"content":{"title":"La mÃºsica se siente.","subtitle":"DiscografÃ­a","admin_label":"MÃšSICA"},"styles":{"alignment":"left","padding":96}},{"id":"video","type":"video","enabled":true,"content":{"title":"En primera fila.","subtitle":"Videos","body":"Contenido de demostraciÃ³n editable. AÃ±ade un video oficial desde el CMS.","admin_label":"VIDEO DESTACADO"},"styles":{"alignment":"left","padding":96}},{"id":"events","type":"events","enabled":true,"content":{"title":"Nos vemos en vivo.","subtitle":"Conciertos","admin_label":"PRÃ“XIMOS CONCIERTOS"},"styles":{"alignment":"left","padding":96}},{"id":"manifesto","type":"quote","enabled":true,"content":{"title":"TÃ³mate tu tiempo","title_en":"Take your time","subtitle":"Ley Mar Â· Disfruta el aquÃ­ y el ahora.","subtitle_en":"Ley Mar Â· Enjoy the here and now.","admin_label":"MANIFIESTO"},"styles":{"alignment":"left","padding":96}},{"id":"gallery","type":"masonry_gallery","enabled":true,"content":{"title":"Leymar stories","subtitle":"GalerÃ­a","admin_label":"GALERÃA"},"styles":{"alignment":"left","padding":96}},{"id":"press","type":"press_grid","enabled":true,"content":{"title":"En sus palabras.","subtitle":"Prensa","admin_label":"PRENSA"},"styles":{"alignment":"left","padding":96}},{"id":"social","type":"social_links","enabled":true,"content":{"title":"El ritmo sigue aquÃ­.","admin_label":"REDES SOCIALES"},"styles":{"alignment":"left","padding":96}},{"id":"newsletter","type":"newsletter","enabled":true,"content":{"title":"Que la mÃºsica nos encuentre.","subtitle":"Recibe novedades oficiales cuando estÃ©n disponibles.","admin_label":"NEWSLETTER"},"styles":{"alignment":"left","padding":96}},{"id":"contact","type":"cta","enabled":true,"content":{"title":"Hablemos.","subtitle":"Contacto y propuestas profesionales.","cta_label":"CONTACTAR","cta_url":"/contacto","admin_label":"CONTACTO"},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000001","title":"Inicio","slug":"inicio","status":"published","is_demo":true,"seo_title":"Inicio Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"hero","type":"hero_video","enabled":true,"content":{"title":"LEYMAR","subtitle":"LA PSICÃ“LOGA DE LA SALSA","eyebrow":"CANTANTE Â· COMPOSITORA","cta_label":"ESCUCHAR AHORA","cta_url":"/musica","secondary_label":"CONOCE A LEYMAR","secondary_url":"/leymar","video":"","image":"","background_type":"gradient","admin_label":"HERO PRINCIPAL"},"styles":{"alignment":"center","padding":0,"overlay":0.45,"height":"100svh"}},{"id":"announcement","type":"rich_text","enabled":true,"content":{"title":"Una nueva experiencia estÃ¡ tomando forma.","body":"<p>Contenido de demostraciÃ³n editable. Este espacio estÃ¡ preparado para los prÃ³ximos anuncios oficiales de Leymar.</p>","admin_label":"ANUNCIO"},"styles":{"alignment":"left","padding":96}},{"id":"latest","type":"music_release","enabled":true,"content":{"title":"Now playing","subtitle":"El prÃ³ximo capÃ­tulo musical.","admin_label":"ÃšLTIMO LANZAMIENTO"},"styles":{"alignment":"left","padding":96}},{"id":"intro","type":"image_text","enabled":true,"content":{"title":"MÃºsica, fe y un corazÃ³n dispuesto a servir.","title_en":"Music, faith and a heart ready to serve.","eyebrow":"LEY MAR","body":"<p>Soy Leydi Marcela Satizabal Campo, Ley Mar. Soy una mujer de fe, emprendedora y autÃ©ntica. Me gusta cantar, bailar, ser DJ y compartir la alegrÃ­a de la mÃºsica.</p><p>Mi historia une la justicia de la ley con la profundidad y la libertad del mar. Quiero crear, emprender y servir sin perder mi esencia.</p>","body_en":"<p>I am Leydi Marcela Satizabal Campo, Ley Mar. I am a woman of faith, an entrepreneur and an authentic person. I love singing, dancing, being a DJ and sharing the joy of music.</p><p>My story brings together the justice of law and the depth and freedom of the sea. I want to create, build and serve without losing my essence.</p>","image":"/brand/leymar-portrait.png","alt":"Ley Mar con su micrÃ³fono","alt_en":"Ley Mar holding her microphone","cta_label":"CONOCE MI HISTORIA","cta_label_en":"READ MY STORY","cta_url":"/leymar","admin_label":"SOBRE LEYMAR"},"styles":{"alignment":"left","padding":96}},{"id":"marquee","type":"marquee","enabled":true,"content":{"title":"SALSA Â· SENTIMIENTO Â· LEYMAR Â· ","admin_label":"CINTA MUSICAL"},"styles":{"alignment":"left","padding":96}},{"id":"music","type":"music_grid","enabled":true,"content":{"title":"La mÃºsica se siente.","subtitle":"DiscografÃ­a","admin_label":"MÃšSICA"},"styles":{"alignment":"left","padding":96}},{"id":"video","type":"video","enabled":true,"content":{"title":"En primera fila.","subtitle":"Videos","body":"Contenido de demostraciÃ³n editable. AÃ±ade un video oficial desde el CMS.","admin_label":"VIDEO DESTACADO"},"styles":{"alignment":"left","padding":96}},{"id":"events","type":"events","enabled":true,"content":{"title":"Nos vemos en vivo.","subtitle":"Conciertos","admin_label":"PRÃ“XIMOS CONCIERTOS"},"styles":{"alignment":"left","padding":96}},{"id":"manifesto","type":"quote","enabled":true,"content":{"title":"TÃ³mate tu tiempo","title_en":"Take your time","subtitle":"Ley Mar Â· Disfruta el aquÃ­ y el ahora.","subtitle_en":"Ley Mar Â· Enjoy the here and now.","admin_label":"MANIFIESTO"},"styles":{"alignment":"left","padding":96}},{"id":"gallery","type":"masonry_gallery","enabled":true,"content":{"title":"Leymar stories","subtitle":"GalerÃ­a","admin_label":"GALERÃA"},"styles":{"alignment":"left","padding":96}},{"id":"press","type":"press_grid","enabled":true,"content":{"title":"En sus palabras.","subtitle":"Prensa","admin_label":"PRENSA"},"styles":{"alignment":"left","padding":96}},{"id":"social","type":"social_links","enabled":true,"content":{"title":"El ritmo sigue aquÃ­.","admin_label":"REDES SOCIALES"},"styles":{"alignment":"left","padding":96}},{"id":"newsletter","type":"newsletter","enabled":true,"content":{"title":"Que la mÃºsica nos encuentre.","subtitle":"Recibe novedades oficiales cuando estÃ©n disponibles.","admin_label":"NEWSLETTER"},"styles":{"alignment":"left","padding":96}},{"id":"contact","type":"cta","enabled":true,"content":{"title":"Hablemos.","subtitle":"Contacto y propuestas profesionales.","cta_label":"CONTACTAR","cta_url":"/contacto","admin_label":"CONTACTO"},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,seo_title_en,seo_description_en,title_en,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.seo_title_en,r.seo_description_en,r.title_en,r.sections,'{"id":"10000000-0000-4000-8000-000000000002","title":"Ley Mar","slug":"leymar","status":"published","is_demo":false,"seo_title":"Ley Mar Â· Mi historia","seo_description":"Conoce a Leydi Marcela Satizabal Campo: Ley Mar. MÃºsica, fe, emprendimiento y una vida guiada por la justicia, la autenticidad y el servicio.","seo_title_en":"Ley Mar Â· My story","seo_description_en":"Meet Leydi Marcela Satizabal Campo: Ley Mar. Music, faith, entrepreneurship and a life guided by justice, authenticity and service.","title_en":"Ley Mar","sections":[{"id":"biography-identity","type":"rich_text","enabled":true,"content":{"admin_label":"Soy Ley Mar","title":"Soy Ley Mar","title_en":"I am Ley Mar","body":"<p>Mi nombre es Leydi Marcela Satizabal Campo y mi nombre artÃ­stico es Ley Mar. â€œLeyâ€ representa el orden y la justicia, un valor Ã©tico y moral que consiste en dar a cada persona lo que le corresponde o pertenece, buscando la equidad, la imparcialidad y el bien comÃºn. â€œMarâ€ representa esa gran masa de agua salada que cubre la mayor parte de la superficie de la Tierra: un sÃ­mbolo de profundidad, amplitud, movimiento, libertad y vida.</p>","body_en":"<p>My name is Leydi Marcela Satizabal Campo, and my artistic name is Ley Mar. â€œLey,â€ the Spanish word for law, represents order and justice: an ethical and moral value that means giving each person what is rightfully theirs, seeking fairness, impartiality and the common good. â€œMar,â€ the Spanish word for sea, represents the great body of salt water that covers most of the Earth: a symbol of depth, vastness, movement, freedom and life.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-essence","type":"rich_text","enabled":true,"content":{"admin_label":"Mi esencia","title":"Mi esencia","title_en":"My essence","body":"<p>Soy una mujer de fe, cristiana, emprendedora, optimista, perseverante y luchadora. Soy una mujer natural y autÃ©ntica, con virtudes, errores y sueÃ±os. Me considero clÃ¡sica y bonita â˜ºï¸; disfruto cuidarme, sentirme bien conmigo misma y expresar mi feminidad.</p><p>Me gusta cantar, bailar y ser feliz. TambiÃ©n disfruto ser DJ, compartir la mÃºsica y ver sonreÃ­r a las personas ðŸ˜ŠðŸ˜‰ðŸŽµ. Para mÃ­, la mÃºsica y la alegrÃ­a son formas de conectar con los demÃ¡s, transmitir emociones y crear momentos especiales.</p>","body_en":"<p>I am a Christian woman of faith, an entrepreneur, an optimist, and someone who perseveres and keeps going. I am natural and authentic, with strengths, mistakes and dreams. I see myself as classic and beautiful â˜ºï¸; I enjoy taking care of myself, feeling good about who I am and expressing my femininity.</p><p>I love singing, dancing and being happy. I also enjoy being a DJ, sharing music and seeing people smile ðŸ˜ŠðŸ˜‰ðŸŽµ. For me, music and joy are ways to connect with others, convey emotions and create special moments.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-faith","type":"rich_text","enabled":true,"content":{"admin_label":"Mi historia y mi fe","title":"Mi historia y mi fe","title_en":"My story and my faith","body":"<p>Durante mi etapa escolar era indisciplinada y, en ocasiones, perdÃ­a materias. Incluso podÃ­a perder el descanso. En ese momento, muchas personas no comprendÃ­an que yo veÃ­a el mundo de una manera diferente. TambiÃ©n fui vÃ­ctima de bullying y abuso, experiencias que dejaron huellas en mi vida. Sin embargo, he decidido entregar todo mi dolor a Dios. Ã‰l me brinda direcciÃ³n y discernimiento para cada decisiÃ³n que tomo.</p><p>En mi camino cuento con el apoyo y los consejos de mis pastores, mis padres, mis hermanos, mis sobrinos y mis amigos. TambiÃ©n procuro aprender de cada persona con la que interactÃºo, porque creo que todos podemos enseÃ±arnos algo y aportar a nuestro crecimiento.</p>","body_en":"<p>During my school years, I struggled with discipline and sometimes failed subjects. I could even lose my recess time. Back then, many people did not understand that I saw the world differently. I was also a victim of bullying and abuse, experiences that left their mark on my life. Yet I have chosen to entrust all my pain to God. He gives me direction and discernment in every decision I make.</p><p>Along my journey, I have the support and guidance of my pastors, my parents, my siblings, my nieces and nephews, and my friends. I also try to learn from everyone I meet, because I believe we can all teach one another something and help each other grow.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-service","type":"rich_text","enabled":true,"content":{"admin_label":"Crear, emprender y servir","title":"Crear, emprender y servir","title_en":"Create, build and serve","body":"<p>Mi fe me inspira a ayudar a las personas mÃ¡s vulnerables y a defender los derechos humanos. Amo la mÃºsica, a mi familia y a la naturaleza. Deseo contribuir a la protecciÃ³n del medioambiente y al bienestar de los niÃ±os, los jÃ³venes, los adultos y los adultos mayores.</p><p>Me identifico con los valores de Home Depot: cuidar a las personas, brindar un excelente servicio al cliente, construir relaciones sÃ³lidas, mantener el espÃ­ritu emprendedor, respetar a todos, hacer lo correcto, retribuir a la comunidad y crear valor para los accionistas. Busco llevar estos principios a mi vida y a mis proyectos con integridad y responsabilidad.</p><p>Aunque algunas personas me han hecho daÃ±o, elijo perdonar. TambiÃ©n reconozco mis propios errores, pido perdÃ³n y procuro reparar con acciones el daÃ±o que haya podido causar. De los errores se aprende; solo Dios es perfecto.</p>","body_en":"<p>My faith inspires me to help the most vulnerable and defend human rights. I love music, my family and nature. I want to contribute to protecting the environment and supporting the well-being of children, young people, adults and older adults.</p><p>I identify with Home Depotâ€™s values: taking care of people, providing excellent customer service, building strong relationships, keeping an entrepreneurial spirit, respecting everyone, doing the right thing, giving back to the community and creating shareholder value. I seek to bring these principles into my life and my projects with integrity and responsibility.</p><p>Although some people have hurt me, I choose forgiveness. I also acknowledge my own mistakes, ask for forgiveness and try to make amends through actions for any harm I may have caused. We learn from our mistakes; only God is perfect.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-wellbeing","type":"rich_text","enabled":true,"content":{"admin_label":"TÃ³mate tu tiempo","title":"TÃ³mate tu tiempo","title_en":"Take your time","body":"<p>Para mÃ­, cuidarme significa atender mi bienestar espiritual, mental, emocional, fÃ­sico y social. Valoro nuestro cuerpo y la importancia de ser conscientes de lo que ingerimos, descansar y cultivar hÃ¡bitos que nos ayuden a sentirnos bien y vivir con mayor tranquilidad.</p><p>Una frase que me representa es: â€œTÃ³mate tu tiempoâ€. Creo en disfrutar el aquÃ­ y el ahora. Me preocupa que la prisa y el uso excesivo de lo digital nos lleven a vivir en automÃ¡tico, desconectados de nosotros mismos y de quienes tenemos cerca. Valoro la tecnologÃ­a, pero creo en utilizarla con mesura y equilibrio, haciendo pausas para respirar, conversar, disfrutar la naturaleza y cuidar nuestra salud.</p>","body_en":"<p>For me, taking care of myself means tending to my spiritual, mental, emotional, physical and social well-being. I value our bodies and the importance of being mindful of what we consume, resting and cultivating habits that help us feel good and live more peacefully.</p><p>A phrase that represents me is: â€œTake your time.â€ I believe in enjoying the here and now. I worry that rushing and excessive use of digital technology can lead us to live on autopilot, disconnected from ourselves and those around us. I value technology, but I believe in using it with moderation and balance, taking breaks to breathe, talk, enjoy nature and look after our health.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-saty","type":"rich_text","enabled":true,"content":{"admin_label":"De Saty a SATY PRODUCTIONS","title":"De Saty a SATY PRODUCTIONS","title_en":"From Saty to SATY PRODUCTIONS","body":"<p>Me gustan las finanzas. De niÃ±a era algo dispersa, conversadora y disfrutaba compartir con mis compaÃ±eras. Ellas me llamaban â€œSatyâ€ por mi apellido paterno. Ese apodo forma parte de mi historia y hoy da nombre a mi empresa: SATY PRODUCTIONS LLC, Texas, USA.</p><p>Quiero que mi historia muestre a una mujer que sigue aprendiendo, que encuentra fuerza en su fe y que desea emprender, crear y servir sin perder su esencia. Como Ley Mar, deseo unir el significado de la justicia y la inmensidad del mar: vivir con orden, defender la equidad, actuar con integridad y mantener un corazÃ³n amplio, profundo y dispuesto a servir.</p>","body_en":"<p>I like finance. As a child, I was a little easily distracted and talkative, and I enjoyed spending time with my classmates. They called me â€œSatyâ€ after my paternal surname. That nickname is part of my story and now gives its name to my company: SATY PRODUCTIONS LLC, Texas, USA.</p><p>I want my story to show a woman who keeps learning, finds strength in her faith and wants to build, create and serve without losing her essence. As Ley Mar, I want to bring together the meaning of justice and the vastness of the sea: to live with order, stand for fairness, act with integrity and keep a heart that is open, deep and ready to serve.</p>"},"styles":{"alignment":"left","padding":56}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000002","title":"Ley Mar","slug":"leymar","status":"published","is_demo":false,"seo_title":"Ley Mar Â· Mi historia","seo_description":"Conoce a Leydi Marcela Satizabal Campo: Ley Mar. MÃºsica, fe, emprendimiento y una vida guiada por la justicia, la autenticidad y el servicio.","seo_title_en":"Ley Mar Â· My story","seo_description_en":"Meet Leydi Marcela Satizabal Campo: Ley Mar. Music, faith, entrepreneurship and a life guided by justice, authenticity and service.","title_en":"Ley Mar","sections":[{"id":"biography-identity","type":"rich_text","enabled":true,"content":{"admin_label":"Soy Ley Mar","title":"Soy Ley Mar","title_en":"I am Ley Mar","body":"<p>Mi nombre es Leydi Marcela Satizabal Campo y mi nombre artÃ­stico es Ley Mar. â€œLeyâ€ representa el orden y la justicia, un valor Ã©tico y moral que consiste en dar a cada persona lo que le corresponde o pertenece, buscando la equidad, la imparcialidad y el bien comÃºn. â€œMarâ€ representa esa gran masa de agua salada que cubre la mayor parte de la superficie de la Tierra: un sÃ­mbolo de profundidad, amplitud, movimiento, libertad y vida.</p>","body_en":"<p>My name is Leydi Marcela Satizabal Campo, and my artistic name is Ley Mar. â€œLey,â€ the Spanish word for law, represents order and justice: an ethical and moral value that means giving each person what is rightfully theirs, seeking fairness, impartiality and the common good. â€œMar,â€ the Spanish word for sea, represents the great body of salt water that covers most of the Earth: a symbol of depth, vastness, movement, freedom and life.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-essence","type":"rich_text","enabled":true,"content":{"admin_label":"Mi esencia","title":"Mi esencia","title_en":"My essence","body":"<p>Soy una mujer de fe, cristiana, emprendedora, optimista, perseverante y luchadora. Soy una mujer natural y autÃ©ntica, con virtudes, errores y sueÃ±os. Me considero clÃ¡sica y bonita â˜ºï¸; disfruto cuidarme, sentirme bien conmigo misma y expresar mi feminidad.</p><p>Me gusta cantar, bailar y ser feliz. TambiÃ©n disfruto ser DJ, compartir la mÃºsica y ver sonreÃ­r a las personas ðŸ˜ŠðŸ˜‰ðŸŽµ. Para mÃ­, la mÃºsica y la alegrÃ­a son formas de conectar con los demÃ¡s, transmitir emociones y crear momentos especiales.</p>","body_en":"<p>I am a Christian woman of faith, an entrepreneur, an optimist, and someone who perseveres and keeps going. I am natural and authentic, with strengths, mistakes and dreams. I see myself as classic and beautiful â˜ºï¸; I enjoy taking care of myself, feeling good about who I am and expressing my femininity.</p><p>I love singing, dancing and being happy. I also enjoy being a DJ, sharing music and seeing people smile ðŸ˜ŠðŸ˜‰ðŸŽµ. For me, music and joy are ways to connect with others, convey emotions and create special moments.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-faith","type":"rich_text","enabled":true,"content":{"admin_label":"Mi historia y mi fe","title":"Mi historia y mi fe","title_en":"My story and my faith","body":"<p>Durante mi etapa escolar era indisciplinada y, en ocasiones, perdÃ­a materias. Incluso podÃ­a perder el descanso. En ese momento, muchas personas no comprendÃ­an que yo veÃ­a el mundo de una manera diferente. TambiÃ©n fui vÃ­ctima de bullying y abuso, experiencias que dejaron huellas en mi vida. Sin embargo, he decidido entregar todo mi dolor a Dios. Ã‰l me brinda direcciÃ³n y discernimiento para cada decisiÃ³n que tomo.</p><p>En mi camino cuento con el apoyo y los consejos de mis pastores, mis padres, mis hermanos, mis sobrinos y mis amigos. TambiÃ©n procuro aprender de cada persona con la que interactÃºo, porque creo que todos podemos enseÃ±arnos algo y aportar a nuestro crecimiento.</p>","body_en":"<p>During my school years, I struggled with discipline and sometimes failed subjects. I could even lose my recess time. Back then, many people did not understand that I saw the world differently. I was also a victim of bullying and abuse, experiences that left their mark on my life. Yet I have chosen to entrust all my pain to God. He gives me direction and discernment in every decision I make.</p><p>Along my journey, I have the support and guidance of my pastors, my parents, my siblings, my nieces and nephews, and my friends. I also try to learn from everyone I meet, because I believe we can all teach one another something and help each other grow.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-service","type":"rich_text","enabled":true,"content":{"admin_label":"Crear, emprender y servir","title":"Crear, emprender y servir","title_en":"Create, build and serve","body":"<p>Mi fe me inspira a ayudar a las personas mÃ¡s vulnerables y a defender los derechos humanos. Amo la mÃºsica, a mi familia y a la naturaleza. Deseo contribuir a la protecciÃ³n del medioambiente y al bienestar de los niÃ±os, los jÃ³venes, los adultos y los adultos mayores.</p><p>Me identifico con los valores de Home Depot: cuidar a las personas, brindar un excelente servicio al cliente, construir relaciones sÃ³lidas, mantener el espÃ­ritu emprendedor, respetar a todos, hacer lo correcto, retribuir a la comunidad y crear valor para los accionistas. Busco llevar estos principios a mi vida y a mis proyectos con integridad y responsabilidad.</p><p>Aunque algunas personas me han hecho daÃ±o, elijo perdonar. TambiÃ©n reconozco mis propios errores, pido perdÃ³n y procuro reparar con acciones el daÃ±o que haya podido causar. De los errores se aprende; solo Dios es perfecto.</p>","body_en":"<p>My faith inspires me to help the most vulnerable and defend human rights. I love music, my family and nature. I want to contribute to protecting the environment and supporting the well-being of children, young people, adults and older adults.</p><p>I identify with Home Depotâ€™s values: taking care of people, providing excellent customer service, building strong relationships, keeping an entrepreneurial spirit, respecting everyone, doing the right thing, giving back to the community and creating shareholder value. I seek to bring these principles into my life and my projects with integrity and responsibility.</p><p>Although some people have hurt me, I choose forgiveness. I also acknowledge my own mistakes, ask for forgiveness and try to make amends through actions for any harm I may have caused. We learn from our mistakes; only God is perfect.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-wellbeing","type":"rich_text","enabled":true,"content":{"admin_label":"TÃ³mate tu tiempo","title":"TÃ³mate tu tiempo","title_en":"Take your time","body":"<p>Para mÃ­, cuidarme significa atender mi bienestar espiritual, mental, emocional, fÃ­sico y social. Valoro nuestro cuerpo y la importancia de ser conscientes de lo que ingerimos, descansar y cultivar hÃ¡bitos que nos ayuden a sentirnos bien y vivir con mayor tranquilidad.</p><p>Una frase que me representa es: â€œTÃ³mate tu tiempoâ€. Creo en disfrutar el aquÃ­ y el ahora. Me preocupa que la prisa y el uso excesivo de lo digital nos lleven a vivir en automÃ¡tico, desconectados de nosotros mismos y de quienes tenemos cerca. Valoro la tecnologÃ­a, pero creo en utilizarla con mesura y equilibrio, haciendo pausas para respirar, conversar, disfrutar la naturaleza y cuidar nuestra salud.</p>","body_en":"<p>For me, taking care of myself means tending to my spiritual, mental, emotional, physical and social well-being. I value our bodies and the importance of being mindful of what we consume, resting and cultivating habits that help us feel good and live more peacefully.</p><p>A phrase that represents me is: â€œTake your time.â€ I believe in enjoying the here and now. I worry that rushing and excessive use of digital technology can lead us to live on autopilot, disconnected from ourselves and those around us. I value technology, but I believe in using it with moderation and balance, taking breaks to breathe, talk, enjoy nature and look after our health.</p>"},"styles":{"alignment":"left","padding":56}},{"id":"biography-saty","type":"rich_text","enabled":true,"content":{"admin_label":"De Saty a SATY PRODUCTIONS","title":"De Saty a SATY PRODUCTIONS","title_en":"From Saty to SATY PRODUCTIONS","body":"<p>Me gustan las finanzas. De niÃ±a era algo dispersa, conversadora y disfrutaba compartir con mis compaÃ±eras. Ellas me llamaban â€œSatyâ€ por mi apellido paterno. Ese apodo forma parte de mi historia y hoy da nombre a mi empresa: SATY PRODUCTIONS LLC, Texas, USA.</p><p>Quiero que mi historia muestre a una mujer que sigue aprendiendo, que encuentra fuerza en su fe y que desea emprender, crear y servir sin perder su esencia. Como Ley Mar, deseo unir el significado de la justicia y la inmensidad del mar: vivir con orden, defender la equidad, actuar con integridad y mantener un corazÃ³n amplio, profundo y dispuesto a servir.</p>","body_en":"<p>I like finance. As a child, I was a little easily distracted and talkative, and I enjoyed spending time with my classmates. They called me â€œSatyâ€ after my paternal surname. That nickname is part of my story and now gives its name to my company: SATY PRODUCTIONS LLC, Texas, USA.</p><p>I want my story to show a woman who keeps learning, finds strength in her faith and wants to build, create and serve without losing her essence. As Ley Mar, I want to bring together the meaning of justice and the vastness of the sea: to live with order, stand for fairness, act with integrity and keep a heart that is open, deep and ready to serve.</p>"},"styles":{"alignment":"left","padding":56}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000003","title":"MÃºsica","slug":"musica","status":"published","is_demo":true,"seo_title":"MÃºsica Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"musica","type":"music_grid","enabled":true,"content":{"title":"MÃºsica","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000003","title":"MÃºsica","slug":"musica","status":"published","is_demo":true,"seo_title":"MÃºsica Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"musica","type":"music_grid","enabled":true,"content":{"title":"MÃºsica","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000004","title":"Videos","slug":"videos","status":"published","is_demo":true,"seo_title":"Videos Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"videos","type":"video","enabled":true,"content":{"title":"Videos","subtitle":"LEYMAR","collection":"true"},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000004","title":"Videos","slug":"videos","status":"published","is_demo":true,"seo_title":"Videos Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"videos","type":"video","enabled":true,"content":{"title":"Videos","subtitle":"LEYMAR","collection":"true"},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000005","title":"Conciertos","slug":"conciertos","status":"published","is_demo":true,"seo_title":"Conciertos Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"conciertos","type":"events","enabled":true,"content":{"title":"Conciertos","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000005","title":"Conciertos","slug":"conciertos","status":"published","is_demo":true,"seo_title":"Conciertos Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"conciertos","type":"events","enabled":true,"content":{"title":"Conciertos","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000006","title":"GalerÃ­a","slug":"galeria","status":"published","is_demo":true,"seo_title":"GalerÃ­a Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"galeria","type":"gallery","enabled":true,"content":{"title":"GalerÃ­a","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000006","title":"GalerÃ­a","slug":"galeria","status":"published","is_demo":true,"seo_title":"GalerÃ­a Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"galeria","type":"gallery","enabled":true,"content":{"title":"GalerÃ­a","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000007","title":"Prensa","slug":"prensa","status":"published","is_demo":true,"seo_title":"Prensa Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"prensa","type":"press_grid","enabled":true,"content":{"title":"Prensa","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000007","title":"Prensa","slug":"prensa","status":"published","is_demo":true,"seo_title":"Prensa Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"prensa","type":"press_grid","enabled":true,"content":{"title":"Prensa","subtitle":"LEYMAR"},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.pages (id,title,slug,status,is_demo,seo_title,seo_description,sections,published_data) select r.id,r.title,r.slug,r.status,r.is_demo,r.seo_title,r.seo_description,r.sections,'{"id":"10000000-0000-4000-8000-000000000008","title":"Contacto","slug":"contacto","status":"published","is_demo":true,"seo_title":"Contacto Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"contact-form","type":"contact","enabled":true,"content":{"title":"Conectemos.","subtitle":"Contrataciones, prensa y propuestas."},"styles":{"alignment":"left","padding":96}}]}'::jsonb from jsonb_populate_record(null::public.pages,'{"id":"10000000-0000-4000-8000-000000000008","title":"Contacto","slug":"contacto","status":"published","is_demo":true,"seo_title":"Contacto Â· LEYMAR","seo_description":"LEYMAR Â· La psicÃ³loga de la salsa.","sections":[{"id":"contact-form","type":"contact","enabled":true,"content":{"title":"Conectemos.","subtitle":"Contrataciones, prensa y propuestas."},"styles":{"alignment":"left","padding":96}}]}'::jsonb) r on conflict(id) do nothing;
insert into public.releases (id,title,slug,release_type,description,is_demo,status,featured,position,published_data) select r.id,r.title,r.slug,r.release_type,r.description,r.is_demo,r.status,r.featured,r.position,'{"id":"20000000-0000-4000-8000-000000000001","title":"Tu prÃ³ximo lanzamiento","slug":"lanzamiento-demo","release_type":"single","description":"<p>Contenido de demostraciÃ³n editable. AÃ±ade una portada y los enlaces oficiales de tu mÃºsica.</p>","is_demo":true,"status":"published","featured":true,"position":0,"tracks":[]}'::jsonb from jsonb_populate_record(null::public.releases,'{"id":"20000000-0000-4000-8000-000000000001","title":"Tu prÃ³ximo lanzamiento","slug":"lanzamiento-demo","release_type":"single","description":"<p>Contenido de demostraciÃ³n editable. AÃ±ade una portada y los enlaces oficiales de tu mÃºsica.</p>","is_demo":true,"status":"published","featured":true,"position":0}'::jsonb) r on conflict(id) do nothing;
insert into public.videos (id,title,slug,description,is_demo,status,published_data) select r.id,r.title,r.slug,r.description,r.is_demo,r.status,'{"id":"30000000-0000-4000-8000-000000000001","title":"Tu prÃ³ximo video","slug":"video-demo","description":"Contenido de demostraciÃ³n editable. AÃ±ade el video oficial.","is_demo":true,"status":"published"}'::jsonb from jsonb_populate_record(null::public.videos,'{"id":"30000000-0000-4000-8000-000000000001","title":"Tu prÃ³ximo video","slug":"video-demo","description":"Contenido de demostraciÃ³n editable. AÃ±ade el video oficial.","is_demo":true,"status":"published"}'::jsonb) r on conflict(id) do nothing;
insert into public.galleries (id,title,slug,description,is_demo,status,published_data) select r.id,r.title,r.slug,r.description,r.is_demo,r.status,'{"id":"40000000-0000-4000-8000-000000000001","title":"Historias en imÃ¡genes","slug":"galeria-demo","description":"<p>GalerÃ­a de demostraciÃ³n editable. AÃ±ade fotografÃ­as oficiales desde Media.</p>","is_demo":true,"status":"published","items":[]}'::jsonb from jsonb_populate_record(null::public.galleries,'{"id":"40000000-0000-4000-8000-000000000001","title":"Historias en imÃ¡genes","slug":"galeria-demo","description":"<p>GalerÃ­a de demostraciÃ³n editable. AÃ±ade fotografÃ­as oficiales desde Media.</p>","is_demo":true,"status":"published"}'::jsonb) r on conflict(id) do nothing;
insert into theme_settings(id,name,tokens,is_active) values('50000000-0000-4000-8000-000000000001','LEYMAR','{"display_mode":"dark","sidebar_image":"/brand/leymar-portrait.png","sidebar_image_alt":"Retrato de Leymar","sidebar_badge":"Salsa Â· Colombia","sidebar_eyebrow":"LA MÃšSICA SE SIENTE","sidebar_description":"Salsa, pop y ritmos colombianos.","sidebar_cta_label":"Hablemos","sidebar_cta_url":"/contacto","sidebar_secondary_label":"Mi mÃºsica","sidebar_secondary_url":"/musica","primary":"#282829","secondary":"#FE2CFE","background":"#101012","light":"#FFFFFF","accent":"#F5A1FF","heading_font":"Apfel Grotezk","body_font":"Inter","base_size":16,"radius":4,"spacing":96,"logo":"/brand/leymar-logo.png","alternate_logo":"/brand/leymar-logo.png","favicon":"/favicon.svg","animations":true,"smooth_scroll":true,"cursor":false,"loader":false,"header_sticky":true,"footer_text":"LEYMAR Â· Todos los derechos reservados.","button_style":"solid","hero_video":"","hero_mobile_video":"","hero_poster":"","hero_overlay":0.45,"background_style":"gradient"}'::jsonb,true) on conflict(id) do nothing;
insert into site_settings(key,value,is_public) values('general','{"name":"LEYMAR","tagline":"LA PSICÃ“LOGA DE LA SALSA","footer_text":"LEYMAR Â· Todos los derechos reservados.","contact_success":"Gracias. Tu mensaje ha sido recibido.","newsletter_success":"Gracias. Hemos registrado tu solicitud.","empty_events":"Las prÃ³ximas fechas se anunciarÃ¡n aquÃ­.","empty_press":"Las prÃ³ximas publicaciones aparecerÃ¡n aquÃ­.","empty_music":"Los prÃ³ximos lanzamientos aparecerÃ¡n aquÃ­.","empty_gallery":"Las prÃ³ximas imÃ¡genes aparecerÃ¡n aquÃ­.","demo_notice":"VersiÃ³n de demostraciÃ³n Â· contenido editable","show_demo_notice":true}'::jsonb,true) on conflict(key) do nothing;
insert into navigation_menus(id,name,location) values('60000000-0000-4000-8000-000000000001','Principal','header') on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000001','Inicio','/','_self',0,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000002','60000000-0000-4000-8000-000000000001','Leymar','/leymar','_self',1,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000003','60000000-0000-4000-8000-000000000001','MÃºsica','/musica','_self',2,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000004','60000000-0000-4000-8000-000000000001','Videos','/videos','_self',3,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000005','60000000-0000-4000-8000-000000000001','Conciertos','/conciertos','_self',4,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000006','60000000-0000-4000-8000-000000000001','GalerÃ­a','/galeria','_self',5,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000007','60000000-0000-4000-8000-000000000001','Prensa','/prensa','_self',6,true) on conflict(id) do nothing;
insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-000000000008','60000000-0000-4000-8000-000000000001','Contacto','/contacto','_self',7,true) on conflict(id) do nothing;

