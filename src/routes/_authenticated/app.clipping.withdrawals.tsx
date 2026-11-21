import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingWithdrawals} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/withdrawals')({head:()=>head('Clipping татан авалт','Батлагдсан орлогоос банкны данс руу татан авах хүсэлт ба түүх.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingWithdrawals});
