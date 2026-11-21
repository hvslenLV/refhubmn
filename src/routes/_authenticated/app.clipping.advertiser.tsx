import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingAdvertiser} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/advertiser')({head:()=>head('Clipping зарлагчийн самбар','Өөрийн Clipping ажил, төсөв болон батлагдсан гүйцэтгэлийн тайлан.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingAdvertiser});
