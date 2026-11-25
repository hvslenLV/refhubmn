ALTER TABLE public.clipping_funding_requests ADD COLUMN wire_intent_id text UNIQUE;
CREATE TABLE public.clipping_budget_alerts (campaign_id uuid NOT NULL REFERENCES public.clipping_campaigns(id), level text NOT NULL CHECK(level IN ('low','empty')), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(campaign_id,level));
GRANT ALL ON public.clipping_budget_alerts TO service_role;
ALTER TABLE public.clipping_budget_alerts ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.clipping_wire_attach(p_id uuid, p_intent text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ UPDATE public.clipping_funding_requests SET wire_intent_id=p_intent WHERE id=p_id AND kind='deposit' AND status='pending' AND wire_intent_id IS NULL $$;
CREATE FUNCTION public.clipping_wire_mark_paid(p_intent text, p_amount numeric) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE f public.clipping_funding_requests; c public.clipping_campaigns; dep numeric;
BEGIN
 SELECT * INTO f FROM clipping_funding_requests WHERE wire_intent_id=p_intent;
 IF f.id IS NULL THEN RETURN false; END IF;
 SELECT * INTO c FROM clipping_campaigns WHERE id=f.campaign_id FOR UPDATE;
 SELECT * INTO f FROM clipping_funding_requests WHERE id=f.id FOR UPDATE;
 IF f.status<>'pending' OR f.kind<>'deposit' OR f.amount<>p_amount THEN RETURN false; END IF;
 SELECT coalesce(sum(amount),0) INTO dep FROM clipping_budget_transactions WHERE campaign_id=c.id AND kind IN ('deposit','transfer_in');
 IF c.status='completed' OR f.amount+dep>c.budget THEN RETURN false; END IF;
 INSERT INTO clipping_budget_transactions(campaign_id,user_id,kind,amount,reference_id,created_by) VALUES(c.id,f.user_id,'deposit',f.amount,f.id,f.user_id);
 UPDATE clipping_funding_requests SET status='approved',review_note='wire.mn автомат' WHERE id=f.id;
 INSERT INTO clipping_admin_reviews(campaign_id,funding_id,action,note,created_by) VALUES(c.id,f.id,'deposit_approved','wire.mn автомат',f.user_id);
 DELETE FROM clipping_budget_alerts WHERE campaign_id=c.id;
 RETURN true;
END $$;
CREATE FUNCTION public.clipping_budget_alert(p_campaign uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.clipping_campaigns; bal numeric; lvl text; n int;
BEGIN
 SELECT * INTO c FROM clipping_campaigns WHERE id=p_campaign; IF c.id IS NULL OR c.budget<=0 THEN RETURN NULL; END IF;
 SELECT coalesce(sum(CASE WHEN kind IN ('deposit','transfer_in') THEN amount WHEN kind IN ('reward','fee','refund','transfer_out') THEN -amount ELSE 0 END),0) INTO bal FROM clipping_budget_transactions WHERE campaign_id=p_campaign;
 IF bal<1 THEN lvl:='empty'; ELSIF bal<=c.budget*0.2 THEN lvl:='low'; ELSE RETURN NULL; END IF;
 INSERT INTO clipping_budget_alerts(campaign_id,level) VALUES(p_campaign,lvl) ON CONFLICT DO NOTHING; GET DIAGNOSTICS n=ROW_COUNT;
 IF n=0 THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('level',lvl,'owner',c.created_by,'title',c.title,'balance',bal,'budget',c.budget);
END $$;
REVOKE ALL ON FUNCTION public.clipping_wire_attach(uuid,text) FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.clipping_wire_attach(uuid,text) TO service_role;
REVOKE ALL ON FUNCTION public.clipping_wire_mark_paid(text,numeric) FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.clipping_wire_mark_paid(text,numeric) TO service_role;
REVOKE ALL ON FUNCTION public.clipping_budget_alert(uuid) FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.clipping_budget_alert(uuid) TO service_role;