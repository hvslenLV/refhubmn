create or replace function public.enforce_campaign_plan()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_plan text; v_count int;
begin
  select plan into v_plan from orgs where id=new.org_id;
  if coalesce(v_plan,'Free')='Free' then raise exception 'PLAN_REQUIRED'; end if;
  if v_plan='Starter' then
    select count(*) into v_count from campaigns where org_id=new.org_id;
    if v_count>=3 then raise exception 'PLAN_LIMIT'; end if;
  end if;
  return new;
end $$;
drop trigger if exists campaigns_plan_check on public.campaigns;
create trigger campaigns_plan_check before insert on public.campaigns for each row execute function public.enforce_campaign_plan();