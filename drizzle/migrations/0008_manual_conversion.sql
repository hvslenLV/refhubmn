create or replace function public.add_manual_conversion(p_affiliate uuid, p_order text, p_revenue numeric)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_c campaigns; v_id uuid;
begin
  select c.* into v_c from campaigns c join affiliates a on a.campaign_id=c.id join orgs o on o.id=c.org_id
   where a.id=p_affiliate and o.owner_id=auth.uid();
  if v_c.id is null then raise exception 'Unauthorized'; end if;
  if p_revenue is null or p_revenue<=0 or length(trim(coalesce(p_order,'')))=0 or length(p_order)>100 then raise exception 'Invalid conversion'; end if;
  insert into conversions(affiliate_id,order_id,revenue,commission)
  values(p_affiliate,trim(p_order),p_revenue,case when v_c.commission_type='percent' then round(p_revenue*v_c.commission_value/100,2) else v_c.commission_value end)
  on conflict(affiliate_id,order_id) do nothing returning id into v_id;
  if v_id is null then raise exception 'DUPLICATE'; end if;
  return v_id;
end $$;
revoke all on function public.add_manual_conversion(uuid,text,numeric) from public, anon;
grant execute on function public.add_manual_conversion(uuid,text,numeric) to authenticated;