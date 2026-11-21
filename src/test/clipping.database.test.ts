import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {beforeAll,afterAll,describe,it,expect} from 'vitest';

const db=new PGlite();
const advertiser='00000000-0000-4000-8000-000000000001';
const clipper='00000000-0000-4000-8000-000000000002';
const admin='00000000-0000-4000-8000-000000000003';
const outsider='00000000-0000-4000-8000-000000000004';
let campaign='';let video='';let funding='';
async function identity(id:string){await db.query(`SELECT set_config('request.jwt.claim.sub',$1,false)`,[id]);}
async function action(name:string,payload:Record<string,unknown>){const result=await db.query<{result:Record<string,unknown>}>(`SELECT public.clipping_action_secure($1,$2::jsonb) result`,[name,JSON.stringify(payload)]);const row=result.rows[0];if(!row)throw new Error('Missing result');return row.result;}
async function scalar(sql:string){const r=await db.query<{value:number}>(sql);const row=r.rows[0];if(!row)throw new Error('Missing scalar');return Number(row.value);}
const spec=()=>({title:'Isolated financial test',brand_name:'Test',source_url:'https://example.org/source',platforms:['youtube'],budget:1000000,payment_model:'CPM',cpm_rate:90000,cpa_rate:0,max_video_payout:900000,max_total_payout:900000,starts_at:new Date(Date.now()-86400000).toISOString(),ends_at:new Date(Date.now()+86400000).toISOString(),max_clippers:2});
const approval=(views=1000,batch='00000000-0000-4000-8000-000000000010')=>({submission_id:video,status:'approved',verified_views:views,verified_conversions:0,note:'Verified in isolated database only',batch_key:batch});

beforeAll(async()=>{
 await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
 CREATE SCHEMA auth; CREATE SCHEMA storage;
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 CREATE TABLE public.profiles(id uuid PRIMARY KEY,display_name text,bank_name text DEFAULT '',bank_account text DEFAULT '',account_holder text DEFAULT '');
 CREATE TABLE public.admin_users(user_id uuid PRIMARY KEY);
 CREATE FUNCTION public.is_admin(u uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$SELECT EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=u)$$;
 CREATE TABLE storage.objects(id uuid DEFAULT gen_random_uuid(),bucket_id text,name text);
 CREATE FUNCTION storage.foldername(text) RETURNS text[] LANGUAGE sql IMMUTABLE AS $$SELECT string_to_array($1,'/')$$;
 CREATE FUNCTION storage.extension(text) RETURNS text LANGUAGE sql IMMUTABLE AS $$SELECT reverse(split_part(reverse($1),'.',1))$$;
 GRANT USAGE ON SCHEMA public,auth,storage TO authenticated,anon;
 GRANT SELECT,INSERT ON storage.objects TO authenticated;
 ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
 INSERT INTO profiles(id,display_name,bank_name,bank_account,account_holder) VALUES ('${advertiser}','Advertiser','Test bank','100','Test advertiser'),('${clipper}','Clipper','Test bank','200','Test clipper'),('${admin}','Admin','','',''),('${outsider}','Outsider','','','');
 INSERT INTO admin_users VALUES('${admin}');`);
 for(const path of ['drizzle/migrations/0010_clipping_marketplace_finance.sql','drizzle/migrations/0011_clipping_harden_boundaries.sql'])await db.exec(readFileSync(path,'utf8'));
 await identity(advertiser);await action('enable_role',{role:'advertiser'});
 const result=await action('create_campaign',spec());campaign=String(result['id']);
 await action('campaign_status',{campaign_id:campaign,status:'pending_review'});
 funding=String((await action('request_funding',{campaign_id:campaign,kind:'deposit',amount:1000000,reference:'ISOLATED TEST'}))['id']);
 await identity(admin);await action('review_funding',{request_id:funding,status:'approved',note:'ISOLATED TEST'});
 await action('campaign_status',{campaign_id:campaign,status:'active'});
 await identity(clipper);await action('enable_role',{role:'clipper'});await action('join',{campaign_id:campaign});
 video=String((await action('submit_video',{campaign_id:campaign,platform:'youtube',video_url:'https://youtube.com/shorts/ABCDEFGHIJK',published_at:new Date(Date.now()-60000).toISOString(),claimed_views:900000}))['id']);
},30000);
afterAll(async()=>{await db.close();});

describe.sequential('Clipping actual PostgreSQL transactions (isolated; never production seeds)',()=>{
 it('deposit does not charge the 10% fee or create earnings',async()=>{expect(await scalar(`SELECT coalesce(sum(platform_fee),0) value FROM clipping_earnings`)).toBe(0);expect(await scalar(`SELECT clipping_balance('${campaign}') value`)).toBe(1000000);});
 it('claimed views generate no earnings before admin verification',async()=>{expect(await scalar('SELECT count(*) value FROM clipping_earnings')).toBe(0);});
 it('non-admin cannot approve views or grant themselves admin',async()=>{await identity(clipper);await expect(action('review_video',approval())).rejects.toThrow('FORBIDDEN');await expect(action('enable_role',{role:'admin'})).rejects.toThrow('INVALID_ROLE');});
 it('SQL rejects alternate URLs that could double-pay one video',async()=>{await expect(action('submit_video',{campaign_id:campaign,platform:'youtube',video_url:'https://youtube.com/shorts/ABCDEFGHIJK?x=1'})).rejects.toThrow('INVALID_VIDEO_URL');});
 it('advertiser cannot close outstanding work',async()=>{await identity(advertiser);await expect(action('campaign_status',{campaign_id:campaign,status:'completed'})).rejects.toThrow('ADMIN_CLOSURE_REQUIRED');});
 it('admin cannot close a campaign with unresolved submissions',async()=>{await identity(admin);await expect(action('campaign_status',{campaign_id:campaign,status:'completed'})).rejects.toThrow('UNSETTLED_SUBMISSIONS');});
 it('1000 verified views at 90000 CPM credits 90000 with 10000 fee',async()=>{await identity(admin);expect(await action('review_video',approval())).toMatchObject({reward:90000,fee:10000,gross:100000});expect(await scalar(`SELECT clipping_balance('${campaign}') value`)).toBe(900000);});
 it('same view batch cannot pay twice',async()=>{expect(await action('review_video',approval())).toMatchObject({duplicate:true});expect(await scalar('SELECT sum(amount) value FROM clipping_earnings')).toBe(90000);});
 it('same counters with a new batch cannot pay twice',async()=>{expect(await action('review_video',approval(1000,'00000000-0000-4000-8000-000000000011'))).toMatchObject({duplicate:true});expect(await scalar('SELECT count(*) value FROM clipping_earnings')).toBe(1);});
 it('withdrawal reservation prevents a second request spending the same earnings',async()=>{await identity(clipper);await action('request_withdrawal',{amount:90000});await expect(action('request_withdrawal',{amount:0.01})).rejects.toThrow('INVALID_WITHDRAWAL');});
 it('non-admin cannot mark bank payout as paid',async()=>{const rows=await db.query<{id:string}>('SELECT id FROM clipping_payouts');const p=rows.rows[0];if(!p)throw new Error('No payout');await expect(action('review_withdrawal',{payout_id:p.id,status:'paid',note:'Fake'})).rejects.toThrow('FORBIDDEN');});
 it('paid withdrawal cannot be paid twice or become rejected',async()=>{const rows=await db.query<{id:string}>('SELECT id FROM clipping_payouts');const p=rows.rows[0];if(!p)throw new Error('No payout');await identity(admin);await action('review_withdrawal',{payout_id:p.id,status:'paid',note:'ISOLATED TEST'});await expect(action('review_withdrawal',{payout_id:p.id,status:'paid',note:'Replay'})).rejects.toThrow('INVALID_TRANSITION');await expect(action('review_withdrawal',{payout_id:p.id,status:'rejected',note:'Replay'})).rejects.toThrow('INVALID_TRANSITION');});
 it('large verified counters never exceed video, campaign or gross budget caps',async()=>{await identity(admin);expect(await action('review_video',approval(1000000,'00000000-0000-4000-8000-000000000012'))).toMatchObject({reward:810000,fee:90000,gross:900000});expect(await scalar('SELECT sum(amount) value FROM clipping_earnings')).toBe(900000);expect(await scalar(`SELECT clipping_balance('${campaign}') value`)).toBe(0);});
 it('immutable earnings cannot be rewritten',async()=>{await expect(db.exec('UPDATE clipping_earnings SET amount=1')).rejects.toThrow('IMMUTABLE_LEDGER');});
 it('outsider cannot see bank data, submissions or membership-only source',async()=>{await identity(outsider);await db.exec('SET ROLE authenticated');try{const r=await db.query<{data:{campaigns:{source_url:string}[];payouts:unknown[];submissions:unknown[]}}>('SELECT clipping_snapshot() data');const d=r.rows[0]?.data;expect(d?.campaigns[0]?.source_url).toBe('');expect(d?.payouts).toEqual([]);expect(d?.submissions).toEqual([]);expect(await scalar('SELECT count(*) value FROM clipping_payouts')).toBe(0);await expect(db.query('SELECT source_url FROM clipping_campaigns')).rejects.toThrow('permission denied');await expect(db.query("SELECT clipping_action('enable_role','{\"role\":\"advertiser\"}')")).rejects.toThrow('permission denied');}finally{await db.exec('RESET ROLE');}});
 it('database rejects non-finite monetary payloads',async()=>{await identity(advertiser);await expect(action('create_campaign',{...spec(),budget:'NaN'})).rejects.toThrow('INVALID_AMOUNT');});
});