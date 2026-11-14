create or replace function public.join_campaign(p_campaign uuid)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_id uuid; v_name text; v_email text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not exists(select 1 from campaigns where id=p_campaign and active) then raise exception 'campaign unavailable'; end if;
  select id into v_id from affiliates where campaign_id=p_campaign and user_id=auth.uid();
  if v_id is not null then return v_id; end if;
  select email into v_email from auth.users where id=auth.uid();
  select coalesce(nullif(display_name,''),v_email) into v_name from profiles where id=auth.uid();
  insert into affiliates(campaign_id,user_id,name,email) values(p_campaign,auth.uid(),coalesce(v_name,v_email,'Түнш'),coalesce(v_email,'')) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.join_campaign(uuid) from public, anon;
grant execute on function public.join_campaign(uuid) to authenticated;
drop function if exists public.campaign_marketplace();
create function public.campaign_marketplace()
returns table(id uuid, name text, org_name text, dest_url text, commission_type text, commission_value numeric, cookie_days int, created_at timestamptz, joined boolean)
language sql stable security definer set search_path=public as $$
  select c.id,c.name,o.name,c.dest_url,c.commission_type::text,c.commission_value::numeric,c.cookie_days::int,c.created_at,
    exists(select 1 from affiliates a where a.campaign_id=c.id and a.user_id=auth.uid())
  from campaigns c join orgs o on o.id=c.org_id
  where c.active and auth.uid() is not null
  order by c.created_at desc
$$;
revoke all on function public.campaign_marketplace() from public, anon;
grant execute on function public.campaign_marketplace() to authenticated;