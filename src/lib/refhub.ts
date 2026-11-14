import type { Database } from '@/integrations/supabase/types';
export type Campaign = Database['public']['Tables']['campaigns']['Row'];
export type Affiliate = Database['public']['Tables']['affiliates']['Row'] & {clicks:number; conversions:number; earnings:number; paid?:number; campaign_name?:string};
export type Conversion = Database['public']['Tables']['conversions']['Row'] & {affiliate_name:string; campaign_id:string};
export type Payout = Database['public']['Tables']['payouts']['Row'] & {affiliate_name:string};
export interface WorkspaceData { role:'brand'|'affiliate'; profile:{display_name:string}; org:{id:string;name:string;plan?:string}|null; campaigns:Campaign[]; affiliates:Affiliate[]; conversions:Conversion[]; payouts:Payout[]; totals:{clicks:number; conversions:number; revenue:number; commission:number}; daily:{date:string;clicks:number;conversions:number}[] }
export const money = (value:number) => `${new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(value)}₮`;
export const number = (value:number) => new Intl.NumberFormat('en-US').format(value);
export const PLANS = [{name:'Free',price:0,subtitle:'Анхны алхмаа хийгээрэй',features:['Кампанит ажил үүсгэх','Түншийн холбоос','Үндсэн тайлан']},{name:'Starter',price:49000,subtitle:'Өсөж буй бизнесүүдэд',features:['Кампанит ажлын удирдлага','Түншийн дэлгэрэнгүй тайлан','Төлбөрийн тооцоо','CSV тайлан татах']},{name:'Growth',price:149000,subtitle:'Илүү том зорилгод тань',features:['Starter-ийн бүх боломж','Борлуулалтын хяналт','Түншийн хувийн портал','Нэгдсэн гүйцэтгэлийн тайлан']}];
export const DEFAULT_COOKIE_DAYS=30;
export function referralDestination(dest:string,code:string) { const url=new URL(dest); url.searchParams.append('ref',code); return url.toString(); }
export function commission(revenue:number,type:'percent'|'fixed',value:number) { return type==='percent'?Math.round(revenue*value)/100:value; }
export function periodStart(previous=false,now=new Date()) { return `${new Date(now.getFullYear(),now.getMonth()-(previous?1:0),1).getFullYear()}-${String(new Date(now.getFullYear(),now.getMonth()-(previous?1:0),1).getMonth()+1).padStart(2,'0')}-01`; }
export function csvCell(value:unknown) { let s=String(value??''); if(/^[=+@\-]/.test(s)) s=`'${s}`; return `"${s.replaceAll('"','""')}"`; }
export function head(title:string,description:string) {return {meta:[{title:`${title} | RefHub`},{name:'description',content:description},{property:'og:title',content:`${title} | RefHub`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}
export async function copyText(value:string) { const {toast}=await import('sonner'); try {await navigator.clipboard.writeText(value); toast.success('Хуулагдлаа');} catch {toast.error('Хуулж чадсангүй. Дахин оролдоно уу.');} }
