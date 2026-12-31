begin;

create table public.contact_messages (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 80),
  email text not null check (length(email) between 3 and 254),
  topic text not null check (topic in ('Project','Hiring','Hello')),
  body text not null check (length(body) between 10 and 2500),
  is_read boolean not null default false,
  delivery text not null default 'pending' check (delivery in ('pending','accepted','failed','disabled'))
);
create index contact_newest on public.contact_messages(created_at desc);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public,anon,authenticated;
grant select,update(is_read) on public.contact_messages to authenticated;
create policy "owner inbox" on public.contact_messages to authenticated
  using ((select portfolio_private.portfolio_owner()))
  with check ((select portfolio_private.portfolio_owner()));

-- The public site's publishable Supabase key alone must never authorize a submission.
create table portfolio_private.contact_config (
  singleton boolean primary key default true check (singleton),
  key_hash text not null check (length(key_hash)=64)
);
alter table portfolio_private.contact_config enable row level security;
revoke all on portfolio_private.contact_config from public,anon,authenticated;

create function portfolio_private.check_contact_key(p_key text) returns void
language plpgsql set search_path='' as $$
begin
  if not exists (select 1 from portfolio_private.contact_config
      where key_hash=encode(sha256(convert_to(p_key,'UTF8')),'hex')) then
    raise exception 'Submission unavailable' using errcode='42501';
  end if;
end $$;
revoke all on function portfolio_private.check_contact_key(text) from public,anon,authenticated;

create function portfolio_private.submit_contact(p_key text,p_id uuid,p_name text,p_email text,p_topic text,p_body text)
returns text language plpgsql security definer set search_path='' as $$
begin
  perform portfolio_private.check_contact_key(p_key);
  -- Serialize the check and insert, never the SMTP call.
  perform pg_advisory_xact_lock(6432101);
  if exists (select 1 from public.contact_messages where id=p_id or
      (created_at > now()-interval '5 minutes' and email=p_email and body=p_body and topic=p_topic)) then
    return 'duplicate';
  end if;
  if (select count(*) >= 30 or count(*) filter (where email=p_email) >= 3
      from public.contact_messages where created_at > now()-interval '1 hour') then
    return 'limited';
  end if;
  insert into public.contact_messages(id,name,email,topic,body) values(p_id,p_name,p_email,p_topic,p_body);
  return 'saved';
end $$;

create function portfolio_private.contact_delivery(p_key text,p_id uuid,p_status text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform portfolio_private.check_contact_key(p_key);
  update public.contact_messages set delivery=p_status where id=p_id and delivery='pending';
end $$;

create function public.submit_contact(p_key text,p_id uuid,p_name text,p_email text,p_topic text,p_body text)
returns text language sql security invoker set search_path='' as $$
  select portfolio_private.submit_contact(p_key,p_id,p_name,p_email,p_topic,p_body)
$$;
create function public.contact_delivery(p_key text,p_id uuid,p_status text)
returns void language sql security invoker set search_path='' as $$
  select portfolio_private.contact_delivery(p_key,p_id,p_status)
$$;
revoke all on function public.submit_contact(text,uuid,text,text,text,text),
  portfolio_private.submit_contact(text,uuid,text,text,text,text),
  public.contact_delivery(text,uuid,text),portfolio_private.contact_delivery(text,uuid,text)
  from public,anon,authenticated;
grant execute on function public.submit_contact(text,uuid,text,text,text,text),
  portfolio_private.submit_contact(text,uuid,text,text,text,text),
  public.contact_delivery(text,uuid,text),portfolio_private.contact_delivery(text,uuid,text)
  to anon;
commit;
