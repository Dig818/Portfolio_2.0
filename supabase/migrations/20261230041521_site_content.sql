begin;

-- One independently versioned document per editor. No seed content or project writes.
create table public.site_content (
  area text primary key check (area in ('profile','homepage')),
  version integer not null default 1 check (version > 0),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  live jsonb check (live is null or jsonb_typeof(live) = 'object')
);
alter table public.site_content enable row level security;
revoke all on public.site_content from public, anon, authenticated;
grant select, insert(area, draft), update(draft, live, version) on public.site_content to authenticated;
create policy "Verified owner edits portfolio copy" on public.site_content for all to authenticated
 using ((select portfolio_private.portfolio_owner()))
 with check ((select portfolio_private.portfolio_owner()));

create function portfolio_private.site_publication() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(area, live), '{}'::jsonb)
  from public.site_content where live is not null
$$;
create function public.site_publication() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select portfolio_private.site_publication()
$$;
revoke all on function portfolio_private.site_publication(), public.site_publication() from public;
grant execute on function portfolio_private.site_publication(), public.site_publication() to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('profile-assets','profile-assets',false,4194304,array['image/webp','application/pdf']);

create policy "Verified owner adds profile files" on storage.objects for insert to authenticated
 with check (bucket_id='profile-assets' and (select portfolio_private.portfolio_owner()));
create policy "Owner reads profile drafts" on storage.objects for select to authenticated
 using (bucket_id='profile-assets' and (select portfolio_private.portfolio_owner()));
create policy "Read published profile files" on storage.objects for select to anon, authenticated
 using (bucket_id='profile-assets' and name in ((select public.site_publication()) #>> '{profile,portrait}',
            (select public.site_publication()) #>> '{profile,cv}')
 );
commit;
