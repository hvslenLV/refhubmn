ALTER TABLE public.clipping_campaigns ADD COLUMN min_views bigint NOT NULL DEFAULT 0 CHECK (min_views >= 0 AND min_views <= 1000000000);
GRANT SELECT(min_views) ON public.clipping_campaigns TO authenticated;
DO $mig$
DECLARE d text; n text;
BEGIN
 d := pg_get_functiondef('public.clipping_action(text,jsonb)'::regprocedure);
 n := replace(d, ',max_clippers)', ',max_clippers,min_views)');
 n := replace(n, '(p_payload->>''max_clippers'')::integer) RETURNING', '(p_payload->>''max_clippers'')::integer,coalesce((p_payload->>''min_views'')::bigint,0)) RETURNING');
 n := replace(n, 'max_clippers=(p_payload->>''max_clippers'')::integer,', 'max_clippers=(p_payload->>''max_clippers'')::integer,min_views=coalesce((p_payload->>''min_views'')::bigint,0),');
 n := replace(n, 'dv::numeric/1000*c.cpm_rate', '((CASE WHEN v>=c.min_views THEN v ELSE 0 END)-(CASE WHEN s.verified_views>=c.min_views THEN s.verified_views ELSE 0 END))::numeric/1000*c.cpm_rate');
 IF n = d OR position('min_views)' in n) = 0 OR position('s.verified_views>=c.min_views' in n) = 0 THEN RAISE EXCEPTION 'clipping_action patch failed'; END IF;
 EXECUTE n;
END $mig$;