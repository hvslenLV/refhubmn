alter table public.profiles add column if not exists bank_name text not null default '';
alter table public.profiles add column if not exists bank_account text not null default '';
alter table public.profiles add column if not exists account_holder text not null default '';
alter table public.profiles add column if not exists phone text not null default '';
create or replace function public.org_partner_accounts()
returns table(affiliate_id uuid, bank_name text, bank_account text, account_holder text, phone text)
language sql stable security definer set search_path=public as $$
  select a.id, p.bank_name, p.bank_account, p.account_holder, p.phone
  from affiliates a join campaigns c on c.id=a.campaign_id join orgs o on o.id=c.org_id
  join profiles p on p.id=a.user_id
  where o.owner_id=auth.uid()
$$;
revoke all on function public.org_partner_accounts() from public, anon;
grant execute on function public.org_partner_accounts() to authenticated;