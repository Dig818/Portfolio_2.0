begin;

alter table public.site_content drop constraint site_content_area_check,
  add constraint site_content_area_check check (area in ('profile','homepage','credentials','settings'));

-- Only published references may make an object readable. Keep private account
-- operations in Auth, outside these documents and the public feed.
create policy "Read published credentials and sharing image" on storage.objects
for select to anon, authenticated using (
  bucket_id='profile-assets' and name in (
    select item->>'document'
    from jsonb_array_elements((select public.site_publication()) #> '{credentials,entries}') as item
    union all
    select (select public.site_publication()) #>> '{settings,image}'
  )
);

commit;
