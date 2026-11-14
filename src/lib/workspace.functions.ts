import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { queryOptions } from '@tanstack/react-query';
import type { WorkspaceData } from './refhub';
export const getWorkspace=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{ const onboard=await context.supabase.rpc('onboard_account',{}); if(onboard.error) throw new Error('Бүртгэлийг шинэчилж чадсангүй'); const {data,error}=await context.supabase.rpc('workspace_stats'); if(error) throw new Error('Мэдээллийг ачаалж чадсангүй'); return data as unknown as WorkspaceData; });
export const workspaceOptions=()=>queryOptions({queryKey:['workspace'],queryFn:()=>getWorkspace(),staleTime:30000});
