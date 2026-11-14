create or replace function public.campaign_marketplace()
returns table(id uuid, name text, org_name text, dest_url text, commission_type text, commission_value numeric, cookie_days int, created_at timestamptz)
language sql stable security definer set search_path=public as $$
  select c.id,c.name,o.name,c.dest_url,c.commission_type::text,c.commission_value::numeric,c.cookie_days::int,c.created_at
  from campaigns c join orgs o on o.id=c.org_id
  where c.active and auth.uid() is not null
  order by c.created_at desc
$$;
revoke all on function public.campaign_marketplace() from public, anon;
grant execute on function public.campaign_marketplace() to authenticated;