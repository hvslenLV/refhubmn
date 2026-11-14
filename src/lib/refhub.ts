import type { Database } from '@/integrations/supabase/types';
export type Campaign = Database['public']['Tables']['campaigns']['Row'];
export type Affiliate = Database['public']['Tables']['affiliates']['Row'] & {clicks:number; conversions:number; earnings:number; paid?:number; campaign_name?:string};
export type Conversion = Database['public']['Tables']['conversions']['Row'] & {affiliate_name:string; campaign_id:string};
export type Payout = Database['public']['Tables']['payouts']['Row'] & {affiliate_name:string};
export interface WorkspaceData { role:'brand'|'affiliate'; profile:{display_name:string}; org:{id:string;name:string;plan?:string}|null; campaigns:Campaign[]; affiliates:Affiliate[]; conversions:Conversion[]; payouts:Payout[]; totals:{clicks:number; conversions:number; revenue:number; commission:number}; daily:{date:string;clicks:number;conversions:number}[] }
export const money = (value:number) => `${new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(value)}₮`;
export const number = (value:number) => new Intl.NumberFormat('en-US').format(value);
export const PLANS = [{name:'Free',price:0,subtitle:'Түншүүдэд үргэлж үнэгүй',features:['Кампанит ажилд түншээр нэгдэх','Өөрийн referral холбоос','Даралт, борлуулалт, шимтгэлийн тайлан','Кампанит ажил эхлүүлэх боломжгүй']},{name:'Starter',price:49000,subtitle:'Жижиг бизнесүүдэд',features:['3 хүртэл кампанит ажил','Хязгааргүй түнш','Борлуулалт батлах / татгалзах','Сарын төлбөрийн тооцоо, CSV']},{name:'Growth',price:149000,subtitle:'Өсөж буй бизнесүүдэд',features:['Хязгааргүй кампанит ажил','Starter-ийн бүх боломж','Дэлгүүрийн автомат борлуулалт хянах','Түншийн хувийн портал']}];
export const CAMPAIGN_LIMIT:Record<string,number>={Free:0,Starter:3,Growth:Infinity};
export const canCreateCampaign=(plan:string|undefined|null,count:number)=>count<(CAMPAIGN_LIMIT[plan||'Free']??0);
export const DEFAULT_COOKIE_DAYS=30;
export function referralDestination(dest:string,code:string) { const url=new URL(dest); url.searchParams.append('ref',code); return url.toString(); }
export function commission(revenue:number,type:'percent'|'fixed',value:number) { return type==='percent'?Math.round(revenue*value)/100:value; }
export function periodStart(previous=false,now=new Date()) { return `${new Date(now.getFullYear(),now.getMonth()-(previous?1:0),1).getFullYear()}-${String(new Date(now.getFullYear(),now.getMonth()-(previous?1:0),1).getMonth()+1).padStart(2,'0')}-01`; }
export function csvCell(value:unknown) { let s=String(value??''); if(/^[=+@\-]/.test(s)) s=`'${s}`; return `"${s.replaceAll('"','""')}"`; }
export function head(title:string,description:string) {return {meta:[{title:`${title} | RefHub`},{name:'description',content:description},{property:'og:title',content:`${title} | RefHub`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},{property:'og:image',content:'https://refhubmn.lovable.app/og-image.png'},{name:'twitter:image',content:'https://refhubmn.lovable.app/og-image.png'}]};}
export async function copyText(value:string) { const {toast}=await import('sonner'); try {await navigator.clipboard.writeText(value); toast.success('Хуулагдлаа');} catch {toast.error('Хуулж чадсангүй. Дахин оролдоно уу.');} }
