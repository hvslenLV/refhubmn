REVOKE SELECT ON public.clipping_campaigns FROM authenticated;
GRANT SELECT(id,created_by,title,brand_name,description,thumbnail_path,instructions,hashtags,forbidden_content,platforms,budget,payment_model,cpm_rate,cpa_rate,max_video_payout,max_total_payout,starts_at,ends_at,max_clippers,status,review_note,created_at,updated_at) ON public.clipping_campaigns TO authenticated;
REVOKE EXECUTE ON FUNCTION public.clipping_action(text,jsonb) FROM authenticated;
CREATE FUNCTION public.clipping_action_secure(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); cid uuid; target uuid; c clipping_campaigns; f clipping_funding_requests; amt numeric; url text; key text;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;
 IF jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>50000 THEN RAISE EXCEPTION 'INVALID_PAYLOAD'; END IF;
 FOREACH key IN ARRAY ARRAY['amount','budget','cpm_rate','cpa_rate','max_video_payout','max_total_payout'] LOOP
 IF p_payload ? key THEN amt:=(p_payload->>key)::numeric; IF amt IS NULL OR amt::text IN ('NaN','Infinity','-Infinity') OR amt<>round(amt,2) OR amt<0 OR amt>1000000000000 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF; END IF;
 END LOOP;
 IF p_action='submit_video' THEN
 url:=p_payload->>'video_url';
 IF url IS NULL OR NOT ((p_payload->>'platform'='tiktok' AND url ~ '^https://tiktok[.]com/@[^/?#]+/video/[0-9]+$') OR (p_payload->>'platform'='instagram' AND url ~ '^https://instagram[.]com/reel/[A-Za-z0-9_-]+$') OR (p_payload->>'platform'='youtube' AND url ~ '^https://youtube[.]com/shorts/[A-Za-z0-9_-]{11}$')) THEN RAISE EXCEPTION 'INVALID_VIDEO_URL'; END IF;
 END IF;
 IF p_action='campaign_status' AND p_payload->>'status'='completed' THEN
 IF NOT is_admin(u) THEN RAISE EXCEPTION 'ADMIN_CLOSURE_REQUIRED'; END IF;
 cid:=(p_payload->>'campaign_id')::uuid; SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE;
 IF EXISTS(SELECT 1 FROM clipping_submissions WHERE campaign_id=cid AND status IN ('pending','under_review','needs_correction')) THEN RAISE EXCEPTION 'UNSETTLED_SUBMISSIONS'; END IF;
 END IF;
 IF p_action='reuse_budget' THEN
 cid:=(p_payload->>'campaign_id')::uuid; target:=(p_payload->>'target_id')::uuid;
 PERFORM id FROM clipping_campaigns WHERE id IN(cid,target) ORDER BY id FOR UPDATE;
 amt:=(p_payload->>'amount')::numeric;
 IF amt+coalesce((SELECT sum(amount) FROM clipping_budget_transactions WHERE campaign_id=target AND kind IN ('deposit','transfer_in')),0)>(SELECT budget FROM clipping_campaigns WHERE id=target) THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF;
 END IF;
 IF p_action='review_funding' THEN
 IF NOT is_admin(u) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 SELECT campaign_id INTO cid FROM clipping_funding_requests WHERE id=(p_payload->>'request_id')::uuid;
 SELECT * INTO c FROM clipping_campaigns WHERE id=cid FOR UPDATE;
 SELECT * INTO f FROM clipping_funding_requests WHERE id=(p_payload->>'request_id')::uuid FOR UPDATE;
 IF p_payload->>'status'='approved' AND f.kind='deposit' AND f.amount+coalesce((SELECT sum(amount) FROM clipping_budget_transactions WHERE campaign_id=cid AND kind IN ('deposit','transfer_in')),0)>c.budget THEN RAISE EXCEPTION 'BUDGET_LIMIT'; END IF;
 END IF;
 IF p_action IN ('create_campaign','update_campaign') THEN
 FOREACH key IN ARRAY ARRAY['thumbnail_path','source_path'] LOOP
 IF coalesce(p_payload->>key,'')<>'' AND (split_part(p_payload->>key,'/',1)<>u::text OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='clipping-media' AND name=p_payload->>key)) THEN RAISE EXCEPTION 'INVALID_FILE'; END IF;
 END LOOP;
 ELSIF p_action='submit_video' AND coalesce(p_payload->>'evidence_path','')<>'' THEN
 IF split_part(p_payload->>'evidence_path','/',1)<>u::text OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='clipping-media' AND name=p_payload->>'evidence_path') THEN RAISE EXCEPTION 'INVALID_FILE'; END IF;
 END IF;
 RETURN clipping_action(p_action,p_payload);
END $$;
REVOKE ALL ON FUNCTION public.clipping_action_secure(text,jsonb) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.clipping_action_secure(text,jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.clipping_snapshot() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); adm boolean; result jsonb;
BEGIN IF u IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF; adm:=is_admin(u);
SELECT jsonb_build_object('user_id',u,'is_admin',adm,'roles',(SELECT coalesce(jsonb_agg(role),'[]'::jsonb) FROM clipping_user_roles WHERE user_id=u),'campaigns',(SELECT coalesce(jsonb_agg((to_jsonb(c)-'source_url'-'source_path')||jsonb_build_object('source_url',CASE WHEN c.created_by=u OR adm OR clipping_member(c.id) THEN c.source_url ELSE '' END,'source_path',CASE WHEN c.created_by=u OR adm OR clipping_member(c.id) THEN c.source_path ELSE '' END,'balance',clipping_balance(c.id),'joined',clipping_member(c.id),'member_count',(SELECT count(*) FROM clipping_campaign_members WHERE campaign_id=c.id),'total_reward',(SELECT coalesce(sum(amount),0) FROM clipping_earnings WHERE campaign_id=c.id),'total_fee',(SELECT coalesce(sum(platform_fee),0) FROM clipping_earnings WHERE campaign_id=c.id)) ORDER BY c.created_at DESC),'[]'::jsonb) FROM clipping_campaigns c WHERE c.created_by=u OR adm OR c.status='active' OR clipping_member(c.id)),'submissions',(SELECT coalesce(jsonb_agg(to_jsonb(s)||jsonb_build_object('clipper_name',(SELECT display_name FROM profiles WHERE id=s.created_by)) ORDER BY s.created_at DESC),'[]'::jsonb) FROM clipping_submissions s WHERE s.created_by=u OR adm OR clipping_owns(s.campaign_id)),'earnings',(SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.created_at DESC),'[]'::jsonb) FROM clipping_earnings e WHERE e.user_id=u OR adm OR clipping_owns(e.campaign_id)),'payouts',(SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.created_at DESC),'[]'::jsonb) FROM clipping_payouts p WHERE p.user_id=u OR adm),'funding',(SELECT coalesce(jsonb_agg(to_jsonb(f) ORDER BY f.created_at DESC),'[]'::jsonb) FROM clipping_funding_requests f WHERE f.user_id=u OR adm),'reviews',(SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.created_at DESC),'[]'::jsonb) FROM clipping_admin_reviews r WHERE adm OR clipping_owns(r.campaign_id) OR EXISTS(SELECT 1 FROM clipping_submissions s WHERE s.id=r.submission_id AND s.created_by=u) OR EXISTS(SELECT 1 FROM clipping_payouts p WHERE p.id=r.payout_id AND p.user_id=u) OR EXISTS(SELECT 1 FROM clipping_funding_requests f WHERE f.id=r.funding_id AND f.user_id=u)),'ledger',(SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.created_at DESC),'[]'::jsonb) FROM clipping_budget_transactions t WHERE t.user_id=u OR adm OR clipping_owns(t.campaign_id)),'profile',(SELECT jsonb_build_object('bank_name',bank_name,'bank_account',bank_account,'account_holder',account_holder) FROM profiles WHERE id=u),'available',(SELECT coalesce(sum(amount),0) FROM clipping_earnings WHERE user_id=u)-(SELECT coalesce(sum(amount),0) FROM clipping_payouts WHERE user_id=u AND status IN ('pending','processing','paid'))) INTO result;
RETURN result; END $$;
COMMENT ON FUNCTION public.clipping_action(text,jsonb) IS 'Internal implementation only. Authenticated callers must use clipping_action_secure.';