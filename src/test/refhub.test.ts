import {describe,it,expect} from 'vitest';import {PLANS,DEFAULT_COOKIE_DAYS,money,commission,referralDestination,periodStart,csvCell} from '@/lib/refhub';
describe('RefHub business rules',()=>{it('advertises Free at zero tugrik',()=>expect(PLANS[0]?.price).toBe(0));it('advertises Starter at 49000 tugrik',()=>expect(PLANS[1]?.price).toBe(49000));it('advertises Growth at 149000 tugrik',()=>expect(PLANS[2]?.price).toBe(149000));it('defaults cookie attribution to 30 days',()=>expect(DEFAULT_COOKIE_DAYS).toBe(30));it('formats tugrik with thousands separators',()=>expect(money(149000)).toBe('149,000₮'));it('calculates percentage commission',()=>expect(commission(100000,'percent',10)).toBe(10000));it('calculates fixed commission',()=>expect(commission(100000,'fixed',5000)).toBe(5000));it('appends referral code to an existing query',()=>expect(referralDestination('https://shop.mn/?item=1','ABC123')).toBe('https://shop.mn/?item=1&ref=ABC123'));it('adds referral code before fragments',()=>expect(referralDestination('https://shop.mn/#buy','ABC123')).toBe('https://shop.mn/?ref=ABC123#buy'));it('last month works across the year boundary',()=>expect(periodStart(true,new Date(2026,0,15))).toBe('2025-12-01'));it('neutralizes spreadsheet formulas',()=>expect(csvCell('=1+1')).toBe('"\'=1+1"'));});

import { canCreateCampaign } from '@/lib/refhub';
describe('campaign plan limits', () => {
  it('Free cannot start a campaign', () => expect(canCreateCampaign('Free', 0)).toBe(false));
  it('Starter allows up to 3 campaigns', () => { expect(canCreateCampaign('Starter', 2)).toBe(true); expect(canCreateCampaign('Starter', 3)).toBe(false); });
  it('Growth is unlimited', () => expect(canCreateCampaign('Growth', 500)).toBe(true));
});
