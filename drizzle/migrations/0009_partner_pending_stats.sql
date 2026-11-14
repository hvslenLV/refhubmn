create or replace function public.partner_stats(p_token uuid)
returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object('name',a.name,'code',a.code,
  'clicks',(select count(*) from public.clicks where affiliate_id=a.id),
  'conversions',(select count(*) from public.conversions where affiliate_id=a.id and status='approved'),
  'earnings',(select coalesce(sum(commission),0) from public.conversions where affiliate_id=a.id and status='approved'),
  'pending',(select count(*) from public.conversions where affiliate_id=a.id and status='pending'),
  'pending_earnings',(select coalesce(sum(commission),0) from public.conversions where affiliate_id=a.id and status='pending'),
  'paid',(select coalesce(sum(amount),0) from public.payouts where affiliate_id=a.id and status='paid'))
 from public.affiliates a where a.portal_token=p_token
$$;