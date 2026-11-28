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
const spec=()=>({title:'Isolated financial test',brand_name:'Test',source_url:'https://example.org/source',platforms:['youtube'],budget:1000000,payment_model:'CPM',cpm_rate:90000,cpa_rate:0,max_video_payout:900000,max_total_payout:900000,starts_at:new Date(Date.now()-86400000).toISOString(),ends_at:new Date(Date.now()+86400000).toISOString(),max_clippers:2,min_views:2000,cpm_rate:1000});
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
 for(const path of ['drizzle/migrations/0010_clipping_marketplace_finance.sql','drizzle/migrations/0011_clipping_harden_boundaries.sql','drizzle/migrations/0017_clipping_min_views.sql'])await db.exec(readFileSync(path,'utf8'));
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

describe.sequential('Clipping minimum view threshold (isolated PGlite)',()=>{
 it('stores the threshold chosen by the business',async()=>{expect(await scalar(`SELECT min_views value FROM clipping_campaigns WHERE id='${campaign}'`)).toBe(2000);});
 it('1500 verified views under a 2000 threshold earn nothing',async()=>{await identity(admin);expect(await action('review_video',approval(1500))).toMatchObject({reward:0});});
 it('crossing the threshold pays for all 3000 views at 1000 per 1000 views',async()=>{expect(await action('review_video',approval(3000,'00000000-0000-4000-8000-000000000011'))).toMatchObject({reward:3000});});
});
