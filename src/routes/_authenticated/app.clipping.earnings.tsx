import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingEarnings} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/earnings')({head:()=>head('Clipping орлого','Батлагдсан урамшуулал болон өөрчлөгдөшгүй санхүүгийн хөдөлгөөн.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingEarnings});
