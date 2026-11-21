CREATE TABLE public.clipping_user_roles (user_id uuid NOT NULL REFERENCES public.profiles(id), role text NOT NULL CHECK(role IN ('advertiser','clipper')), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,role));
GRANT SELECT ON public.clipping_user_roles TO authenticated; GRANT ALL ON public.clipping_user_roles TO service_role;
ALTER TABLE public.clipping_user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_roles_read ON public.clipping_user_roles FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.is_admin(auth.uid()));

CREATE TABLE public.clipping_campaigns (
id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_by uuid NOT NULL REFERENCES public.profiles(id), title text NOT NULL CHECK(length(title) BETWEEN 1 AND 150), brand_name text NOT NULL CHECK(length(brand_name) BETWEEN 1 AND 150), description text NOT NULL DEFAULT '' CHECK(length(description)<=10000), thumbnail_path text NOT NULL DEFAULT '', source_url text NOT NULL DEFAULT '', source_path text NOT NULL DEFAULT '', instructions text NOT NULL DEFAULT '' CHECK(length(instructions)<=10000), hashtags text NOT NULL DEFAULT '' CHECK(length(hashtags)<=2000), forbidden_content text NOT NULL DEFAULT '' CHECK(length(forbidden_content)<=5000), platforms text[] NOT NULL DEFAULT ARRAY['tiktok']::text[] CHECK(cardinality(platforms)>0 AND platforms <@ ARRAY['tiktok','instagram','youtube']::text[]), budget numeric(18,2) NOT NULL CHECK(budget>0 AND budget<=1000000000000), payment_model text NOT NULL CHECK(payment_model IN ('CPM','CPA','Hybrid')), cpm_rate numeric(18,2) NOT NULL DEFAULT 0 CHECK(cpm_rate>=0 AND cpm_rate<=1000000000), cpa_rate numeric(18,2) NOT NULL DEFAULT 0 CHECK(cpa_rate>=0 AND cpa_rate<=1000000000), max_video_payout numeric(18,2) NOT NULL CHECK(max_video_payout>0), max_total_payout numeric(18,2) NOT NULL CHECK(max_total_payout>0), starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL CHECK(ends_at>starts_at), max_clippers integer NOT NULL DEFAULT 100 CHECK(max_clippers BETWEEN 1 AND 100000), status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending_review','active','paused','completed','rejected')), review_note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), CHECK(max_total_payout<=budget*0.9), CHECK(max_video_payout<=max_total_payout), CHECK((payment_model='CPM' AND cpm_rate>0) OR (payment_model='CPA' AND cpa_rate>0) OR (payment_model='Hybrid' AND cpm_rate>0 AND cpa_rate>0)), CHECK(source_url='' OR source_url ~ '^https://'), CHECK(source_url<>'' OR source_path<>'')
);
GRANT SELECT ON public.clipping_campaigns TO authenticated; GRANT ALL ON public.clipping_campaigns TO service_role;
ALTER TABLE public.clipping_campaigns ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.clipping_campaign_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campaign_id uuid NOT NULL REFERENCES public.clipping_campaigns(id), user_id uuid NOT NULL REFERENCES public.profiles(id), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(campaign_id,user_id));
GRANT SELECT ON public.clipping_campaign_members TO authenticated; GRANT ALL ON public.clipping_campaign_members TO service_role;
ALTER TABLE public.clipping_campaign_members ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.clipping_owns(p_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM clipping_campaigns WHERE id=p_id AND created_by=auth.uid()) $$;
CREATE FUNCTION public.clipping_member(p_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM clipping_campaign_members WHERE campaign_id=p_id AND user_id=auth.uid()) $$;
REVOKE ALL ON FUNCTION public.clipping_owns(uuid),public.clipping_member(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.clipping_owns(uuid),public.clipping_member(uuid) TO authenticated,service_role;
CREATE POLICY clipping_campaign_read ON public.clipping_campaigns FOR SELECT TO authenticated USING(created_by=auth.uid() OR public.is_admin(auth.uid()) OR status='active' OR public.clipping_member(id));
CREATE POLICY clipping_member_read ON public.clipping_campaign_members FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.clipping_owns(campaign_id) OR public.is_admin(auth.uid()));
CREATE TABLE public.clipping_submissions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campaign_id uuid NOT NULL REFERENCES public.clipping_campaigns(id), created_by uuid NOT NULL REFERENCES public.profiles(id), platform text NOT NULL CHECK(platform IN ('tiktok','instagram','youtube')), video_url text NOT NULL CHECK(video_url ~ '^https://' AND length(video_url)<=2000), caption text NOT NULL DEFAULT '' CHECK(length(caption)<=5000), published_at timestamptz NOT NULL, claimed_views bigint NOT NULL DEFAULT 0 CHECK(claimed_views BETWEEN 0 AND 1000000000000), evidence_path text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '' CHECK(length(notes)<=5000), status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','under_review','approved','rejected','needs_correction')), review_note text NOT NULL DEFAULT '', verified_views bigint NOT NULL DEFAULT 0 CHECK(verified_views>=0), verified_conversions bigint NOT NULL DEFAULT 0 CHECK(verified_conversions>=0), fraud_flag boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(video_url));
GRANT SELECT ON public.clipping_submissions TO authenticated; GRANT ALL ON public.clipping_submissions TO service_role;
ALTER TABLE public.clipping_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_submission_read ON public.clipping_submissions FOR SELECT TO authenticated USING(created_by=auth.uid() OR public.clipping_owns(campaign_id) OR public.is_admin(auth.uid()));
CREATE TABLE public.clipping_view_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission_id uuid NOT NULL REFERENCES public.clipping_submissions(id), campaign_id uuid NOT NULL REFERENCES public.clipping_campaigns(id), user_id uuid NOT NULL REFERENCES public.profiles(id), batch_key uuid NOT NULL UNIQUE, total_views bigint NOT NULL CHECK(total_views>=0), total_conversions bigint NOT NULL CHECK(total_conversions>=0), delta_views bigint NOT NULL CHECK(delta_views>=0), delta_conversions bigint NOT NULL CHECK(delta_conversions>=0), created_by uuid NOT NULL REFERENCES public.profiles(id), evidence text NOT NULL CHECK(length(trim(evidence))>0 AND length(evidence)<=5000), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.clipping_view_logs TO authenticated; GRANT ALL ON public.clipping_view_logs TO service_role;
ALTER TABLE public.clipping_view_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_views_read ON public.clipping_view_logs FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.clipping_owns(campaign_id) OR public.is_admin(auth.uid()));
CREATE TABLE public.clipping_earnings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), batch_id uuid NOT NULL UNIQUE REFERENCES public.clipping_view_logs(id), submission_id uuid NOT NULL REFERENCES public.clipping_submissions(id), campaign_id uuid NOT NULL REFERENCES public.clipping_campaigns(id), user_id uuid NOT NULL REFERENCES public.profiles(id), amount numeric(18,2) NOT NULL CHECK(amount>=0), platform_fee numeric(18,2) NOT NULL CHECK(platform_fee>=0), gross_spend numeric(18,2) NOT NULL CHECK(gross_spend=amount+platform_fee), created_by uuid NOT NULL REFERENCES public.profiles(id), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.clipping_earnings TO authenticated; GRANT ALL ON public.clipping_earnings TO service_role;
ALTER TABLE public.clipping_earnings ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_earnings_read ON public.clipping_earnings FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.clipping_owns(campaign_id) OR public.is_admin(auth.uid()));
CREATE TABLE public.clipping_payouts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id), amount numeric(18,2) NOT NULL CHECK(amount>0), bank_name text NOT NULL, account_holder text NOT NULL, bank_account text NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','paid','rejected')), review_note text NOT NULL DEFAULT '', payment_reference text NOT NULL DEFAULT '', created_by uuid NOT NULL REFERENCES public.profiles(id), reviewed_by uuid REFERENCES public.profiles(id), created_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz);
GRANT SELECT ON public.clipping_payouts TO authenticated; GRANT ALL ON public.clipping_payouts TO service_role;
ALTER TABLE public.clipping_payouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_payout_read ON public.clipping_payouts FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.is_admin(auth.uid()));
CREATE TABLE public.clipping_funding_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campaign_id uuid NOT NULL REFERENCES public.clipping_campaigns(id), user_id uuid NOT NULL REFERENCES public.profiles(id), kind text NOT NULL CHECK(kind IN ('deposit','refund')), amount numeric(18,2) NOT NULL CHECK(amount>0), reference text NOT NULL CHECK(length(trim(reference))>0 AND length(reference)<=1000), bank_name text NOT NULL DEFAULT '', bank_account text NOT NULL DEFAULT '', account_holder text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), reviewed_by uuid REFERENCES public.profiles(id), review_note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.clipping_funding_requests TO authenticated; GRANT ALL ON public.clipping_funding_requests TO service_role;
ALTER TABLE public.clipping_funding_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_funding_read ON public.clipping_funding_requests FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.is_admin(auth.uid()));
CREATE UNIQUE INDEX clipping_one_pending_funding ON public.clipping_funding_requests(campaign_id,kind) WHERE status='pending';
CREATE TABLE public.clipping_budget_transactions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campaign_id uuid REFERENCES public.clipping_campaigns(id), user_id uuid NOT NULL REFERENCES public.profiles(id), kind text NOT NULL CHECK(kind IN ('deposit','reward','fee','withdrawal_reserve','withdrawal_release','withdrawal_paid','refund','transfer_in','transfer_out')), amount numeric(18,2) NOT NULL CHECK(amount>0), reference_id uuid NOT NULL, created_by uuid NOT NULL REFERENCES public.profiles(id), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(kind,reference_id));
GRANT SELECT ON public.clipping_budget_transactions TO authenticated; GRANT ALL ON public.clipping_budget_transactions TO service_role;
ALTER TABLE public.clipping_budget_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_ledger_read ON public.clipping_budget_transactions FOR SELECT TO authenticated USING(user_id=auth.uid() OR (campaign_id IS NOT NULL AND public.clipping_owns(campaign_id)) OR public.is_admin(auth.uid()));
CREATE TABLE public.clipping_admin_reviews (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), campaign_id uuid REFERENCES public.clipping_campaigns(id), submission_id uuid REFERENCES public.clipping_submissions(id), payout_id uuid REFERENCES public.clipping_payouts(id), funding_id uuid REFERENCES public.clipping_funding_requests(id), action text NOT NULL, note text NOT NULL DEFAULT '', created_by uuid NOT NULL REFERENCES public.profiles(id), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.clipping_admin_reviews TO authenticated; GRANT ALL ON public.clipping_admin_reviews TO service_role;
ALTER TABLE public.clipping_admin_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY clipping_review_read ON public.clipping_admin_reviews FOR SELECT TO authenticated USING(public.is_admin(auth.uid()) OR (campaign_id IS NOT NULL AND public.clipping_owns(campaign_id)) OR EXISTS(SELECT 1 FROM clipping_submissions s WHERE s.id=submission_id AND s.created_by=auth.uid()) OR EXISTS(SELECT 1 FROM clipping_payouts p WHERE p.id=payout_id AND p.user_id=auth.uid()) OR EXISTS(SELECT 1 FROM clipping_funding_requests f WHERE f.id=funding_id AND f.user_id=auth.uid()));
CREATE INDEX clipping_campaign_owner ON public.clipping_campaigns(created_by,created_at DESC);
CREATE INDEX clipping_campaign_status ON public.clipping_campaigns(status,ends_at);
CREATE INDEX clipping_submission_campaign ON public.clipping_submissions(campaign_id,status);
CREATE INDEX clipping_submission_user ON public.clipping_submissions(created_by,created_at DESC);
CREATE INDEX clipping_earning_user ON public.clipping_earnings(user_id);
CREATE INDEX clipping_earning_campaign ON public.clipping_earnings(campaign_id);
CREATE INDEX clipping_ledger_campaign ON public.clipping_budget_transactions(campaign_id,kind);
CREATE INDEX clipping_payout_user ON public.clipping_payouts(user_id,status);
CREATE FUNCTION public.clipping_immutable() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN RAISE EXCEPTION 'IMMUTABLE_LEDGER'; END $$;
CREATE TRIGGER clipping_ledger_immutable BEFORE UPDATE OR DELETE ON public.clipping_budget_transactions FOR EACH ROW EXECUTE FUNCTION public.clipping_immutable();
CREATE TRIGGER clipping_earnings_immutable BEFORE UPDATE OR DELETE ON public.clipping_earnings FOR EACH ROW EXECUTE FUNCTION public.clipping_immutable();
CREATE TRIGGER clipping_views_immutable BEFORE UPDATE OR DELETE ON public.clipping_view_logs FOR EACH ROW EXECUTE FUNCTION public.clipping_immutable();
CREATE TRIGGER clipping_reviews_immutable BEFORE UPDATE OR DELETE ON public.clipping_admin_reviews FOR EACH ROW EXECUTE FUNCTION public.clipping_immutable();
CREATE FUNCTION public.clipping_balance(p_campaign uuid) RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce(sum(CASE WHEN kind IN ('deposit','transfer_in') THEN amount WHEN kind IN ('reward','fee','refund','transfer_out') THEN -amount ELSE 0 END),0) FROM clipping_budget_transactions WHERE campaign_id=p_campaign AND (clipping_owns(p_campaign) OR clipping_member(p_campaign) OR is_admin(auth.uid()) OR EXISTS(SELECT 1 FROM clipping_campaigns WHERE id=p_campaign AND status='active')) $$;
REVOKE ALL ON FUNCTION public.clipping_balance(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.clipping_balance(uuid) TO authenticated,service_role;
CREATE FUNCTION public.clipping_validate_dates() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF NEW.ends_at<=now() AND NEW.status IN ('draft','pending_review','active') THEN RAISE EXCEPTION 'INVALID_DATES'; END IF; IF NEW.status='active' AND NEW.starts_at>now() THEN RAISE EXCEPTION 'NOT_STARTED'; END IF; RETURN NEW; END $$;
CREATE TRIGGER clipping_dates BEFORE INSERT OR UPDATE ON public.clipping_campaigns FOR EACH ROW EXECUTE FUNCTION public.clipping_validate_dates();

CREATE FUNCTION public.clipping_action(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); adm boolean; cid uuid; sid uuid; rid uuid; target uuid; c clipping_campaigns; s clipping_submissions; f clipping_funding_requests; p clipping_payouts; prof profiles; st text; note text:=left(coalesce(p_payload->>'note',''),5000); v bigint; cv bigint; dv bigint; dc bigint; raw numeric; reward numeric; fee numeric; gross numeric; bal numeric; prior numeric; total_reward numeric; amt numeric; count_members integer; batch uuid; existing clipping_view_logs; model text; plats text[]; url text; ref text;
BEGIN
IF u IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;
adm:=is_admin(u);
IF p_action='enable_role' THEN
 st:=p_payload->>'role'; IF st NOT IN ('advertiser','clipper') OR st IS NULL THEN RAISE EXCEPTION 'INVALID_ROLE'; END IF;
 INSERT INTO clipping_user_roles(user_id,role) VALUES(u,st) ON CONFLICT DO NOTHING; RETURN jsonb_build_object('ok',true);
ELSIF p_action IN ('create_campaign','update_campaign') THEN
 IF NOT EXISTS(SELECT 1 FROM clipping_user_roles WHERE user_id=u AND role='advertiser') THEN RAISE EXCEPTION 'ADVERTISER_REQUIRED'; END IF;
 SELECT coalesce(array_agg(value),ARRAY[]::text[]) INTO plats FROM jsonb_array_elements_text(p_payload->'platforms');
 IF p_action='update_campaign' THEN cid:=(p_payload->>'id')::uuid; SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE; IF c.id IS NULL OR c.created_by<>u OR c.status NOT IN ('draft','rejected') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF; END IF;
 IF coalesce(p_payload->>'thumbnail_path','')<>'' AND split_part(p_payload->>'thumbnail_path','/',1)<>u::text THEN RAISE EXCEPTION 'INVALID_FILE'; END IF;
 IF coalesce(p_payload->>'source_path','')<>'' AND split_part(p_payload->>'source_path','/',1)<>u::text THEN RAISE EXCEPTION 'INVALID_FILE'; END IF;
 IF p_action='create_campaign' THEN
 INSERT INTO clipping_campaigns(created_by,title,brand_name,description,thumbnail_path,source_url,source_path,instructions,hashtags,forbidden_content,platforms,budget,payment_model,cpm_rate,cpa_rate,max_video_payout,max_total_payout,starts_at,ends_at,max_clippers)
 VALUES(u,trim(p_payload->>'title'),trim(p_payload->>'brand_name'),coalesce(p_payload->>'description',''),coalesce(p_payload->>'thumbnail_path',''),coalesce(p_payload->>'source_url',''),coalesce(p_payload->>'source_path',''),coalesce(p_payload->>'instructions',''),coalesce(p_payload->>'hashtags',''),coalesce(p_payload->>'forbidden_content',''),plats,(p_payload->>'budget')::numeric,p_payload->>'payment_model',coalesce((p_payload->>'cpm_rate')::numeric,0),coalesce((p_payload->>'cpa_rate')::numeric,0),(p_payload->>'max_video_payout')::numeric,(p_payload->>'max_total_payout')::numeric,(p_payload->>'starts_at')::timestamptz,(p_payload->>'ends_at')::timestamptz,(p_payload->>'max_clippers')::integer) RETURNING id INTO cid;
 ELSE
 UPDATE clipping_campaigns SET title=trim(p_payload->>'title'),brand_name=trim(p_payload->>'brand_name'),description=coalesce(p_payload->>'description',''),thumbnail_path=coalesce(p_payload->>'thumbnail_path',''),source_url=coalesce(p_payload->>'source_url',''),source_path=coalesce(p_payload->>'source_path',''),instructions=coalesce(p_payload->>'instructions',''),hashtags=coalesce(p_payload->>'hashtags',''),forbidden_content=coalesce(p_payload->>'forbidden_content',''),platforms=plats,budget=(p_payload->>'budget')::numeric,payment_model=p_payload->>'payment_model',cpm_rate=(p_payload->>'cpm_rate')::numeric,cpa_rate=(p_payload->>'cpa_rate')::numeric,max_video_payout=(p_payload->>'max_video_payout')::numeric,max_total_payout=(p_payload->>'max_total_payout')::numeric,starts_at=(p_payload->>'starts_at')::timestamptz,ends_at=(p_payload->>'ends_at')::timestamptz,max_clippers=(p_payload->>'max_clippers')::integer,status='draft',updated_at=now() WHERE id=cid;
 END IF; RETURN jsonb_build_object('id',cid);
ELSIF p_action IN ('campaign_status','join','request_funding','reuse_budget') THEN
 cid:=(p_payload->>'campaign_id')::uuid;
 IF p_action='reuse_budget' THEN target:=(p_payload->>'target_id')::uuid; PERFORM id FROM clipping_campaigns WHERE id IN(cid,target) ORDER BY id FOR UPDATE; END IF;
 SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE; IF c.id IS NULL THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
 IF p_action='join' THEN
 IF c.created_by=u THEN RAISE EXCEPTION 'OWN_CAMPAIGN'; END IF;
 IF NOT EXISTS(SELECT 1 FROM clipping_user_roles WHERE user_id=u AND role='clipper') THEN RAISE EXCEPTION 'CLIPPER_REQUIRED'; END IF;
 IF EXISTS(SELECT 1 FROM clipping_campaign_members WHERE campaign_id=cid AND user_id=u) THEN RETURN jsonb_build_object('ok',true,'duplicate',true); END IF;
 IF c.status<>'active' OR now()<c.starts_at OR now()>=c.ends_at OR clipping_balance(cid)<=0 THEN RAISE EXCEPTION 'CAMPAIGN_UNAVAILABLE'; END IF;
 SELECT count(*) INTO count_members FROM clipping_campaign_members WHERE campaign_id=cid; IF count_members>=c.max_clippers THEN RAISE EXCEPTION 'MEMBER_LIMIT'; END IF;
 INSERT INTO clipping_campaign_members(campaign_id,user_id) VALUES(cid,u); RETURN jsonb_build_object('ok',true);
 END IF;
 IF c.created_by<>u AND NOT adm THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 IF p_action='campaign_status' THEN
 st:=p_payload->>'status';
 IF st='pending_review' AND c.created_by=u AND c.status IN ('draft','rejected') THEN NULL;
 ELSIF st='active' AND adm AND c.status IN ('pending_review','paused') THEN IF clipping_balance(cid)<=0 OR now()<c.starts_at OR now()>=c.ends_at THEN RAISE EXCEPTION 'FUNDING_OR_DATE_REQUIRED'; END IF;
 ELSIF st='rejected' AND adm AND c.status='pending_review' AND length(trim(note))>0 THEN NULL;
 ELSIF st='paused' AND c.status='active' THEN NULL;
 ELSIF st='completed' AND c.status IN ('active','paused','pending_review','rejected','draft') THEN NULL;
 ELSE RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
 UPDATE clipping_campaigns SET status=st,review_note=note,updated_at=now() WHERE id=cid;
 INSERT INTO clipping_admin_reviews(campaign_id,action,note,created_by) VALUES(cid,'campaign_'||st,note,u); RETURN jsonb_build_object('ok',true);
 ELSIF p_action='request_funding' THEN
 IF c.created_by<>u THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 st:=p_payload->>'kind'; amt:=(p_payload->>'amount')::numeric; ref:=trim(p_payload->>'reference');
 IF amt IS NULL OR amt<=0 OR amt>1000000000000 OR coalesce(length(ref),0)=0 OR length(ref)>1000 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF;
 SELECT * INTO prof FROM profiles WHERE id=u;
 IF st='deposit' THEN IF c.status='completed' OR amt+coalesce((SELECT sum(amount) FROM clipping_budget_transactions WHERE campaign_id=cid AND kind IN ('deposit','transfer_in')),0)>c.budget THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF;
 ELSIF st='refund' THEN IF c.status<>'completed' OR amt>clipping_balance(cid) OR prof.bank_account='' OR prof.bank_name='' OR prof.account_holder='' THEN RAISE EXCEPTION 'INVALID_REFUND'; END IF;
 ELSE RAISE EXCEPTION 'INVALID_KIND'; END IF;
 INSERT INTO clipping_funding_requests(campaign_id,user_id,kind,amount,reference,bank_name,bank_account,account_holder) VALUES(cid,u,st,amt,ref,CASE WHEN st='refund' THEN prof.bank_name ELSE '' END,CASE WHEN st='refund' THEN prof.bank_account ELSE '' END,CASE WHEN st='refund' THEN prof.account_holder ELSE '' END) RETURNING id INTO rid; RETURN jsonb_build_object('id',rid);
 ELSE
 IF c.created_by<>u OR c.status<>'completed' OR target=cid THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 IF NOT EXISTS(SELECT 1 FROM clipping_campaigns WHERE id=target AND created_by=u AND status IN ('draft','pending_review','paused')) THEN RAISE EXCEPTION 'INVALID_TARGET'; END IF;
 IF EXISTS(SELECT 1 FROM clipping_funding_requests WHERE campaign_id=cid AND status='pending' AND kind='refund') THEN RAISE EXCEPTION 'REFUND_PENDING'; END IF;
 amt:=(p_payload->>'amount')::numeric; IF amt IS NULL OR amt<=0 OR amt>clipping_balance(cid) OR amt+clipping_balance(target)>(SELECT budget FROM clipping_campaigns WHERE id=target) THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF;
 rid:=gen_random_uuid(); INSERT INTO clipping_budget_transactions(campaign_id,user_id,kind,amount,reference_id,created_by) VALUES(cid,u,'transfer_out',amt,rid,u),(target,u,'transfer_in',amt,rid,u); RETURN jsonb_build_object('ok',true);
 END IF;
ELSIF p_action='submit_video' THEN
 cid:=(p_payload->>'campaign_id')::uuid; SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE;
 IF c.id IS NULL OR NOT clipping_member(cid) OR c.status<>'active' OR now()<c.starts_at OR now()>=c.ends_at THEN RAISE EXCEPTION 'CAMPAIGN_UNAVAILABLE'; END IF;
 IF NOT (p_payload->>'platform'=ANY(c.platforms)) THEN RAISE EXCEPTION 'INVALID_PLATFORM'; END IF;
 url:=p_payload->>'video_url'; IF url IS NULL OR url !~ '^https://(www\.)?(tiktok\.com|instagram\.com|youtube\.com|youtu\.be)/' THEN RAISE EXCEPTION 'INVALID_VIDEO_URL'; END IF;
 IF (p_payload->>'platform'='tiktok' AND url !~ '^https://(www\.)?tiktok\.com/') OR (p_payload->>'platform'='instagram' AND url !~ '^https://(www\.)?instagram\.com/') OR (p_payload->>'platform'='youtube' AND url !~ '^https://(www\.)?(youtube\.com|youtu\.be)/') THEN RAISE EXCEPTION 'INVALID_PLATFORM'; END IF;
 IF (p_payload->>'published_at')::timestamptz>now() OR (p_payload->>'published_at')::timestamptz<c.starts_at OR (p_payload->>'published_at')::timestamptz>c.ends_at THEN RAISE EXCEPTION 'INVALID_PUBLISHED_DATE'; END IF;
 IF coalesce(p_payload->>'evidence_path','')<>'' AND split_part(p_payload->>'evidence_path','/',1)<>u::text THEN RAISE EXCEPTION 'INVALID_FILE'; END IF;
 sid:=nullif(p_payload->>'id','')::uuid;
 IF sid IS NOT NULL THEN SELECT * INTO s FROM clipping_submissions WHERE id=sid FOR UPDATE; IF s.id IS NULL OR s.created_by<>u OR s.campaign_id<>cid OR s.status<>'needs_correction' OR s.verified_views>0 OR s.verified_conversions>0 THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 UPDATE clipping_submissions SET platform=p_payload->>'platform',video_url=url,caption=coalesce(p_payload->>'caption',''),published_at=(p_payload->>'published_at')::timestamptz,claimed_views=(p_payload->>'claimed_views')::bigint,evidence_path=coalesce(p_payload->>'evidence_path',''),notes=coalesce(p_payload->>'notes',''),status='pending',updated_at=now() WHERE id=sid;
 ELSE INSERT INTO clipping_submissions(campaign_id,created_by,platform,video_url,caption,published_at,claimed_views,evidence_path,notes) VALUES(cid,u,p_payload->>'platform',url,coalesce(p_payload->>'caption',''),(p_payload->>'published_at')::timestamptz,(p_payload->>'claimed_views')::bigint,coalesce(p_payload->>'evidence_path',''),coalesce(p_payload->>'notes','')) RETURNING id INTO sid; END IF;
 RETURN jsonb_build_object('id',sid);
ELSIF p_action IN ('review_video','flag_video') THEN
 sid:=(p_payload->>'submission_id')::uuid; SELECT campaign_id INTO cid FROM clipping_submissions WHERE id=sid; SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE; SELECT * INTO s FROM clipping_submissions WHERE id=sid FOR UPDATE;
 IF s.id IS NULL THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
 IF p_action='flag_video' THEN IF c.created_by<>u AND NOT adm THEN RAISE EXCEPTION 'FORBIDDEN'; END IF; IF length(trim(note))=0 THEN RAISE EXCEPTION 'NOTE_REQUIRED'; END IF; UPDATE clipping_submissions SET fraud_flag=true WHERE id=sid; INSERT INTO clipping_admin_reviews(campaign_id,submission_id,action,note,created_by) VALUES(cid,sid,'flag',note,u); RETURN jsonb_build_object('ok',true); END IF;
 IF NOT adm THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 st:=p_payload->>'status';
 IF st IN ('under_review','rejected','needs_correction') THEN
 IF s.status NOT IN ('pending','under_review','needs_correction') THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
 IF st IN ('rejected','needs_correction') AND length(trim(note))=0 THEN RAISE EXCEPTION 'NOTE_REQUIRED'; END IF;
 UPDATE clipping_submissions SET status=st,review_note=note,fraud_flag=coalesce((p_payload->>'fraud_flag')::boolean,fraud_flag),updated_at=now() WHERE id=sid;
 INSERT INTO clipping_admin_reviews(campaign_id,submission_id,action,note,created_by) VALUES(cid,sid,st,note,u); RETURN jsonb_build_object('ok',true);
 END IF;
 IF st IS DISTINCT FROM 'approved' OR s.status='rejected' OR c.status NOT IN ('active','paused') THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
 batch:=(p_payload->>'batch_key')::uuid; IF batch IS NULL THEN RAISE EXCEPTION 'BATCH_REQUIRED'; END IF;
 SELECT * INTO existing FROM clipping_view_logs WHERE batch_key=batch; IF existing.id IS NOT NULL THEN IF existing.submission_id<>sid THEN RAISE EXCEPTION 'DUPLICATE_BATCH'; END IF; RETURN jsonb_build_object('ok',true,'duplicate',true); END IF;
 v:=(p_payload->>'verified_views')::bigint; cv:=(p_payload->>'verified_conversions')::bigint;
 IF v IS NULL OR cv IS NULL OR v<s.verified_views OR cv<s.verified_conversions OR v>1000000000000 OR cv>1000000000000 OR length(trim(note))=0 THEN RAISE EXCEPTION 'INVALID_VERIFICATION'; END IF;
 dv:=v-s.verified_views; dc:=cv-s.verified_conversions; IF s.status='approved' AND dv=0 AND dc=0 THEN RETURN jsonb_build_object('ok',true,'duplicate',true); END IF;
 raw:=CASE WHEN c.payment_model IN ('CPM','Hybrid') THEN dv::numeric/1000*c.cpm_rate ELSE 0 END + CASE WHEN c.payment_model IN ('CPA','Hybrid') THEN dc::numeric*c.cpa_rate ELSE 0 END;
 SELECT coalesce(sum(amount),0) INTO prior FROM clipping_earnings WHERE submission_id=sid; SELECT coalesce(sum(amount),0) INTO total_reward FROM clipping_earnings WHERE campaign_id=cid; bal:=clipping_balance(cid);
 reward:=floor(greatest(0,least(raw,c.max_video_payout-prior,c.max_total_payout-total_reward,bal*0.9))*100)/100;
 gross:=ceil(reward/0.9*100)/100; fee:=gross-reward; IF gross>bal THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF;
 PERFORM id FROM profiles WHERE id=s.created_by FOR UPDATE;
 INSERT INTO clipping_view_logs(submission_id,campaign_id,user_id,batch_key,total_views,total_conversions,delta_views,delta_conversions,created_by,evidence) VALUES(sid,cid,s.created_by,batch,v,cv,dv,dc,u,note) RETURNING id INTO rid;
 INSERT INTO clipping_earnings(batch_id,submission_id,campaign_id,user_id,amount,platform_fee,gross_spend,created_by) VALUES(rid,sid,cid,s.created_by,reward,fee,gross,u);
 IF reward>0 THEN INSERT INTO clipping_budget_transactions(campaign_id,user_id,kind,amount,reference_id,created_by) VALUES(cid,s.created_by,'reward',reward,rid,u); END IF;
 IF fee>0 THEN INSERT INTO clipping_budget_transactions(campaign_id,user_id,kind,amount,reference_id,created_by) VALUES(cid,c.created_by,'fee',fee,rid,u); END IF;
 UPDATE clipping_submissions SET status='approved',review_note=note,verified_views=v,verified_conversions=cv,fraud_flag=coalesce((p_payload->>'fraud_flag')::boolean,fraud_flag),updated_at=now() WHERE id=sid;
 INSERT INTO clipping_admin_reviews(campaign_id,submission_id,action,note,created_by) VALUES(cid,sid,'approved',note,u);
 RETURN jsonb_build_object('ok',true,'reward',reward,'fee',fee,'gross',gross);
ELSIF p_action='review_funding' THEN
 IF NOT adm THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 rid:=(p_payload->>'request_id')::uuid; SELECT campaign_id INTO cid FROM clipping_funding_requests WHERE id=rid; SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE; SELECT * INTO f FROM clipping_funding_requests WHERE id=rid FOR UPDATE;
 IF f.id IS NULL OR f.status<>'pending' THEN RAISE EXCEPTION 'NOT_PENDING'; END IF;
 st:=p_payload->>'status'; IF st NOT IN ('approved','rejected') OR st IS NULL OR length(trim(note))=0 THEN RAISE EXCEPTION 'NOTE_REQUIRED'; END IF;
 IF st='approved' THEN
 IF f.kind='deposit' THEN IF c.status='completed' OR f.amount+clipping_balance(cid)>c.budget THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF;
 ELSE IF c.status<>'completed' OR f.amount>clipping_balance(cid) THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF; END IF;
 INSERT INTO clipping_budget_transactions(campaign_id,user_id,kind,amount,reference_id,created_by) VALUES(cid,f.user_id,f.kind,f.amount,rid,u);
 END IF;
 UPDATE clipping_funding_requests SET status=st,reviewed_by=u,review_note=note WHERE id=rid;
 INSERT INTO clipping_admin_reviews(campaign_id,funding_id,action,note,created_by) VALUES(cid,rid,f.kind||'_'||st,note,u); RETURN jsonb_build_object('ok',true);
ELSIF p_action='request_withdrawal' THEN
 SELECT * INTO prof FROM profiles WHERE id=u FOR UPDATE;
 amt:=(p_payload->>'amount')::numeric;
 SELECT coalesce(sum(amount),0) INTO bal FROM clipping_earnings WHERE user_id=u; SELECT coalesce(sum(amount),0) INTO prior FROM clipping_payouts WHERE user_id=u AND status IN ('pending','processing','paid');
 IF amt IS NULL OR amt<=0 OR amt<>round(amt,2) OR amt>bal-prior OR prof.bank_name='' OR prof.bank_account='' OR prof.account_holder='' THEN RAISE EXCEPTION 'INVALID_WITHDRAWAL'; END IF;
 INSERT INTO clipping_payouts(user_id,amount,bank_name,bank_account,account_holder,created_by) VALUES(u,amt,prof.bank_name,prof.bank_account,prof.account_holder,u) RETURNING id INTO rid;
 INSERT INTO clipping_budget_transactions(user_id,kind,amount,reference_id,created_by) VALUES(u,'withdrawal_reserve',amt,rid,u); RETURN jsonb_build_object('id',rid);
ELSIF p_action='review_withdrawal' THEN
 IF NOT adm THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 rid:=(p_payload->>'payout_id')::uuid; SELECT user_id INTO target FROM clipping_payouts WHERE id=rid; PERFORM id FROM profiles WHERE id=target FOR UPDATE; SELECT * INTO p FROM clipping_payouts WHERE id=rid FOR UPDATE;
 st:=p_payload->>'status'; IF p.id IS NULL OR p.status NOT IN ('pending','processing') OR st NOT IN ('processing','paid','rejected') OR st IS NULL OR p.status=st THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
 IF st IN ('rejected','paid') AND length(trim(note))=0 THEN RAISE EXCEPTION 'NOTE_REQUIRED'; END IF;
 UPDATE clipping_payouts SET status=st,reviewed_by=u,review_note=note,payment_reference=CASE WHEN st='paid' THEN note ELSE payment_reference END,paid_at=CASE WHEN st='paid' THEN now() ELSE NULL END WHERE id=rid;
 IF st IN ('paid','rejected') THEN INSERT INTO clipping_budget_transactions(user_id,kind,amount,reference_id,created_by) VALUES(p.user_id,CASE WHEN st='paid' THEN 'withdrawal_paid' ELSE 'withdrawal_release' END,p.amount,rid,u); END IF;
 INSERT INTO clipping_admin_reviews(payout_id,action,note,created_by) VALUES(rid,'withdrawal_'||st,note,u); RETURN jsonb_build_object('ok',true);
END IF;
RAISE EXCEPTION 'INVALID_ACTION';
END $$;
REVOKE ALL ON FUNCTION public.clipping_action(text,jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.clipping_action(text,jsonb) TO authenticated;

CREATE FUNCTION public.clipping_snapshot() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); adm boolean; result jsonb;
BEGIN IF u IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF; adm:=is_admin(u);
SELECT jsonb_build_object('user_id',u,'is_admin',adm,'roles',(SELECT coalesce(jsonb_agg(role),'[]'::jsonb) FROM clipping_user_roles WHERE user_id=u),'campaigns',(SELECT coalesce(jsonb_agg(to_jsonb(c)||jsonb_build_object('balance',clipping_balance(c.id),'joined',clipping_member(c.id),'member_count',(SELECT count(*) FROM clipping_campaign_members WHERE campaign_id=c.id),'total_reward',(SELECT coalesce(sum(amount),0) FROM clipping_earnings WHERE campaign_id=c.id),'total_fee',(SELECT coalesce(sum(platform_fee),0) FROM clipping_earnings WHERE campaign_id=c.id)) ORDER BY c.created_at DESC),'[]'::jsonb) FROM clipping_campaigns c WHERE c.created_by=u OR adm OR c.status='active' OR clipping_member(c.id)),'submissions',(SELECT coalesce(jsonb_agg(to_jsonb(s)||jsonb_build_object('clipper_name',(SELECT display_name FROM profiles WHERE id=s.created_by)) ORDER BY s.created_at DESC),'[]'::jsonb) FROM clipping_submissions s WHERE s.created_by=u OR adm OR clipping_owns(s.campaign_id)),'earnings',(SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.created_at DESC),'[]'::jsonb) FROM clipping_earnings e WHERE e.user_id=u OR adm OR clipping_owns(e.campaign_id)),'payouts',(SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.created_at DESC),'[]'::jsonb) FROM clipping_payouts p WHERE p.user_id=u OR adm),'funding',(SELECT coalesce(jsonb_agg(to_jsonb(f) ORDER BY f.created_at DESC),'[]'::jsonb) FROM clipping_funding_requests f WHERE f.user_id=u OR adm),'reviews',(SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.created_at DESC),'[]'::jsonb) FROM clipping_admin_reviews r WHERE adm OR clipping_owns(r.campaign_id) OR EXISTS(SELECT 1 FROM clipping_submissions s WHERE s.id=r.submission_id AND s.created_by=u) OR EXISTS(SELECT 1 FROM clipping_payouts p WHERE p.id=r.payout_id AND p.user_id=u) OR EXISTS(SELECT 1 FROM clipping_funding_requests f WHERE f.id=r.funding_id AND f.user_id=u)),'ledger',(SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.created_at DESC),'[]'::jsonb) FROM clipping_budget_transactions t WHERE t.user_id=u OR adm OR clipping_owns(t.campaign_id)),'profile',(SELECT jsonb_build_object('bank_name',bank_name,'bank_account',bank_account,'account_holder',account_holder) FROM profiles WHERE id=u),'available', (SELECT coalesce(sum(amount),0) FROM clipping_earnings WHERE user_id=u)-(SELECT coalesce(sum(amount),0) FROM clipping_payouts WHERE user_id=u AND status IN ('pending','processing','paid'))) INTO result;
RETURN result; END $$;
REVOKE ALL ON FUNCTION public.clipping_snapshot() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.clipping_snapshot() TO authenticated;

CREATE FUNCTION public.clipping_media_access(p_path text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT auth.uid() IS NOT NULL AND (split_part(p_path,'/',1)=auth.uid()::text OR is_admin(auth.uid()) OR EXISTS(SELECT 1 FROM clipping_campaigns c WHERE c.thumbnail_path=p_path AND (c.status='active' OR clipping_member(c.id)) OR c.source_path=p_path AND clipping_member(c.id)) OR EXISTS(SELECT 1 FROM clipping_submissions s WHERE s.evidence_path=p_path AND clipping_owns(s.campaign_id))) $$;
REVOKE ALL ON FUNCTION public.clipping_media_access(text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.clipping_media_access(text) TO authenticated;
CREATE POLICY clipping_media_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='clipping-media' AND (storage.foldername(name))[1]=auth.uid()::text AND lower(storage.extension(name)) IN ('jpg','jpeg','png','webp','mp4','webm','mov'));
CREATE POLICY clipping_media_read ON storage.objects FOR SELECT TO authenticated USING(bucket_id='clipping-media' AND clipping_media_access(name));