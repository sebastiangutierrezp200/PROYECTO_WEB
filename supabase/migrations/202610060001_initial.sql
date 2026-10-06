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

