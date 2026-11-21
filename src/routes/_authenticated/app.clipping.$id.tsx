import {createFileRoute} from '@tanstack/react-router';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions} from '@/lib/clipping.functions';
import {ClippingDetail} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/$id')({head:()=>head('Clipping ажлын дэлгэрэнгүй','Богино видеоны заавар, урамшууллын нөхцөл, төсөв болон шалгалтын мэдээлэл.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:()=> <ClippingDetail id={Route.useParams().id}/>});
