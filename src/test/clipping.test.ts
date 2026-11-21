import {describe,it,expect} from 'vitest';
import {grossPreview,rewardPreview,normalizeVideoUrl,clipCampaignSchema} from '@/lib/clipping';
describe('Clipping financial rules',()=>{
 it('splits actual 100000 spend into 90000 reward and 10000 fee',()=>expect(grossPreview(90000)).toEqual({reward:90000,fee:10000,gross:100000}));
 it('splits a fully spent 1000000 budget into 900000 reward and 100000 fee',()=>expect(grossPreview(900000)).toEqual({reward:900000,fee:100000,gross:1000000}));
 it('does not charge any fee for zero allocated reward',()=>expect(grossPreview(0)).toEqual({reward:0,fee:0,gross:0}));
 it('calculates CPM from verified views per 1000',()=>expect(rewardPreview('CPM',10000,5,1000,500)).toBe(10000));
 it('calculates CPA only from verified conversions',()=>expect(rewardPreview('CPA',10000,5,1000,500)).toBe(2500));
 it('calculates Hybrid as CPM plus CPA',()=>expect(rewardPreview('Hybrid',10000,5,1000,500)).toBe(12500));
});
describe('Clipping duplicate and input protection',()=>{
 it('canonicalizes tracking parameters and host variants to one TikTok URL',()=>expect(normalizeVideoUrl('https://www.tiktok.com/@creator/video/123456/?ref=x','tiktok')).toBe('https://tiktok.com/@creator/video/123456'));
 it('canonicalizes YouTube short and watch URLs to the same video',()=>expect(normalizeVideoUrl('https://www.youtube.com/watch?v=abcdefghijk&ref=test','youtube')).toBe(normalizeVideoUrl('https://youtu.be/abcdefghijk','youtube')));
 it('rejects a fake platform host',()=>expect(()=>normalizeVideoUrl('https://tiktok.com.attacker.example/@u/video/123','tiktok')).toThrow());
 it('rejects a mismatched platform',()=>expect(()=>normalizeVideoUrl('https://instagram.com/reel/abc','tiktok')).toThrow());
 it('rejects script URLs',()=>expect(()=>normalizeVideoUrl('javascript:alert(1)','tiktok')).toThrow());
 const valid={title:'Test',brand_name:'Test',description:'',thumbnail_path:'',source_path:'',source_url:'https://example.com/video',instructions:'',hashtags:'',forbidden_content:'',platforms:['tiktok'],budget:1000000,payment_model:'CPM',cpm_rate:1000,cpa_rate:0,max_video_payout:100000,max_total_payout:900000,starts_at:'2026-11-21T00:00:00.000Z',ends_at:'2026-12-21T00:00:00.000Z',max_clippers:100};
 it('rejects reward pool above 90 percent of budget',()=>expect(clipCampaignSchema.safeParse({...valid,max_total_payout:900001}).success).toBe(false));
 it('rejects per-video cap above total campaign cap',()=>expect(clipCampaignSchema.safeParse({...valid,max_video_payout:900001}).success).toBe(false));
 it('rejects end date before start date',()=>expect(clipCampaignSchema.safeParse({...valid,ends_at:'2026-11-20T00:00:00.000Z'}).success).toBe(false));
});