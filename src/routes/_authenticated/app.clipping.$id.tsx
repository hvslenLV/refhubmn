import {useEffect} from 'react';
import {createFileRoute} from '@tanstack/react-router';
import {useServerFn} from '@tanstack/react-start';
import {useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {head} from '@/lib/refhub';
import {workspaceOptions} from '@/lib/workspace.functions';
import {clippingOptions,confirmClippingTopup} from '@/lib/clipping.functions';
import {ClippingDetail} from '@/components/clipping/views';
export const Route=createFileRoute('/_authenticated/app/clipping/$id')({head:()=>head('Clipping ажлын дэлгэрэнгүй','Богино видеоны заавар, урамшууллын нөхцөл, төсөв болон шалгалтын мэдээлэл.'),loader:({context})=>Promise.all([context.queryClient.ensureQueryData(workspaceOptions()),context.queryClient.ensureQueryData(clippingOptions())]),component:Detail});
function Detail(){const{id}=Route.useParams();const confirm=useServerFn(confirmClippingTopup);const qc=useQueryClient();useEffect(()=>{const t=new URLSearchParams(window.location.search).get('topup');if(!t)return;window.history.replaceState(null,'',window.location.pathname);confirm({data:{id:t}}).then(r=>{if(r.paid){toast.success('Төлбөр баталгаажиж, төсөв нэмэгдлээ.');qc.invalidateQueries({queryKey:['clipping']});}else toast.message('Төлбөр хүлээгдэж байна. Төлөгдмөгц төсөв автоматаар нэмэгдэнэ.');}).catch(()=>toast.error('Төлбөрийг шалгаж чадсангүй.'));},[]);return <ClippingDetail id={id}/>;}
