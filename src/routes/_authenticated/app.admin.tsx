import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient,useSuspenseQuery} from '@tanstack/react-query';
import {useState} from 'react';
import {Check,X} from 'lucide-react';
import {toast} from 'sonner';
import {workspaceOptions} from '@/lib/workspace.functions';
import {WorkspaceShell} from '@/components/refhub/workspace-shell';
import {Button} from '@/components/ui/button';
import {supabase} from '@/integrations/supabase/client';
import {head,money} from '@/lib/refhub';
export const Route=createFileRoute('/_authenticated/app/admin')({head:()=>head('Админ','Төлбөрийн хүсэлтүүдийг шалгах.'),component:Admin});
const STATUS:Record<string,string>={pending:'Хүлээгдэж буй',approved:'Баталгаажсан',rejected:'Татгалзсан'};
interface Req{id:string;plan:string;amount:number;payer_note:string;status:string;created_at:string;org_name:string;email:string|null}
function Admin(){const{data}=useSuspenseQuery(workspaceOptions());const qc=useQueryClient();const[busy,setBusy]=useState('');
const list=useQuery({queryKey:['admin-payments'],queryFn:async()=>{const{data,error}=await supabase.rpc('admin_payment_list');if(error)throw error;return data as unknown as Req[];},retry:false});
async function review(id:string,status:'approved'|'rejected'){if(!window.confirm(status==='approved'?'Төлбөрийг баталгаажуулж багцыг идэвхжүүлэх үү?':'Хүсэлтийг татгалзах уу?'))return;setBusy(id);const{error}=await supabase.rpc('review_payment',{p_id:id,p_status:status});if(error)toast.error('Үйлдэл амжилтгүй');else{toast.success(status==='approved'?'Баталгаажлаа':'Татгалзлаа');await qc.invalidateQueries({queryKey:['admin-payments']});}setBusy('');}
if(list.isError)return <WorkspaceShell data={data}><div className="empty-state">Энэ хуудсыг зөвхөн админ харна.</div></WorkspaceShell>;
return <WorkspaceShell data={data}><div className="page-heading"><div><h1>Төлбөрийн хүсэлтүүд</h1><p>Банкны хуулгатай тулгаж баталгаажуулна уу.</p></div></div><div className="admin-stats"><div>Хүлээгдэж буй<strong>{list.data?.filter(r=>r.status==='pending').length??0}</strong></div><div>Баталгаажсан<strong>{list.data?.filter(r=>r.status==='approved').length??0}</strong></div><div>Нийт орлого<strong>{money(list.data?.filter(r=>r.status==='approved').reduce((t,r)=>t+Number(r.amount),0)??0)}</strong></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Огноо</th><th>Бизнес</th><th>Багц</th><th>Дүн</th><th>Гүйлгээний утга</th><th>Төлөв</th><th>Үйлдэл</th></tr></thead><tbody>{list.data?.map(r=><tr key={r.id}><td>{r.created_at.slice(0,10)}</td><td className="font-semibold">{r.org_name}<p className="text-xs font-normal text-muted-foreground">{r.email}</p></td><td>{r.plan}</td><td>{money(r.amount)}</td><td className="max-w-48 break-words text-sm">{r.payer_note||'—'}</td><td><span className={`status ${r.status}`}>{STATUS[r.status]}</span></td><td>{r.status==='pending'&&<div className="flex gap-2"><Button size="sm" disabled={busy===r.id} onClick={()=>review(r.id,'approved')}><Check/>Батлах</Button><Button size="sm" variant="outline" disabled={busy===r.id} onClick={()=>review(r.id,'rejected')}><X/>Татгалзах</Button></div>}</td></tr>)}{!list.data?.length&&<tr><td colSpan={7}><div className="empty-state">{list.isLoading?'Ачаалж байна…':'Хүсэлт байхгүй байна.'}</div></td></tr>}</tbody></table></div></WorkspaceShell>}
