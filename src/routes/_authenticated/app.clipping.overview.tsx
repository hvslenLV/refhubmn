import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingOverview} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/overview')({head:()=>head('Миний Clipping','Нэгдсэн ажлууд, видеоны үзэлт болон батлагдсан орлогоо хянаарай.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingOverview});
