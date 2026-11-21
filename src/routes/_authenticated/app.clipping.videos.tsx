import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingVideos} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/videos')({head:()=>head('Миний Clipping видеонууд','Илгээсэн видео, шалгалтын төлөв болон засварын тайлбар.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingVideos});
