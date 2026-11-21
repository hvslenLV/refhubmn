import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingMarketplace} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/')({head:()=>head('Clipping кампанит ажил','Богино видео бүтээх кампанит ажилд нэгдэж, батлагдсан үр дүнгээр орлого олоорой.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:ClippingMarketplace});
