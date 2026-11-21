import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingAdmin} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/admin')({head:()=>head('Clipping админ хяналт','Кампанит ажил, видео, төсөв, сэжигтэй үр дүн болон таталтын шалгалт.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingAdmin});
