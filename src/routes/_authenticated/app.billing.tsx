import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient,useSuspenseQuery} from '@tanstack/react-query';
import {useState} from 'react';
import {Send} from 'lucide-react';
import {toast} from 'sonner';
import {workspaceOptions} from '@/lib/workspace.functions';
import {WorkspaceShell} from '@/components/refhub/workspace-shell';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {supabase} from '@/integrations/supabase/client';
import {head,money,PLANS} from '@/lib/refhub';
export const Route=createFileRoute('/_authenticated/app/billing')({head:()=>head('Багц ба төлбөр','RefHub багцаа банкны шилжүүлгээр идэвхжүүлээрэй.'),component:Billing});
const STATUS:Record<string,string>={pending:'Хүлээгдэж буй',approved:'Баталгаажсан',rejected:'Татгалзсан'};
function Billing(){const{data}=useSuspenseQuery(workspaceOptions());const qc=useQueryClient();const[plan,setPlan]=useState('Starter');const[note,setNote]=useState('');const[busy,setBusy]=useState(false);
const reqs=useQuery({queryKey:['payment-requests'],queryFn:async()=>{const{data,error}=await supabase.from('payment_requests').select('*').order('created_at',{ascending:false});if(error)throw error;return data;}});
const pending=reqs.data?.some(r=>r.status==='pending');const price=PLANS.find(p=>p.name===plan)?.price??0;
async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);const{error}=await supabase.rpc('submit_payment',{p_plan:plan,p_note:note});if(error)toast.error('Илгээж чадсангүй. Хүлээгдэж буй хүсэлт байгаа эсэхийг шалгана уу.');else{toast.success('Төлбөрийн мэдээлэл илгээгдлээ. Админ шалгаад баталгаажуулна.');setNote('');await qc.invalidateQueries({queryKey:['payment-requests']});}setBusy(false);}
return <WorkspaceShell data={data}><div className="page-heading"><div><h1>Багц ба төлбөр</h1><p>Одоогийн багц: <strong className="text-primary">{data.org?.plan||'Free'}</strong></p></div></div>
<section className="data-section"><h2>Банкны шилжүүлгээр төлөх</h2><ol className="mb-6 list-decimal space-y-1 pl-5 text-sm text-muted-foreground"><li>Доорх дансанд сонгосон багцын үнийг шилжүүлнэ.</li><li>Гүйлгээний утга дээр бүртгэлтэй имэйлээ бичнэ.</li><li>Шилжүүлсний дараа энэ маягтыг илгээнэ. Админ шалгаад багцыг идэвхжүүлнэ.</li></ol>
<div className="mb-6 rounded-lg border bg-accent p-4 text-sm"><p>Банк: <strong>Хаан банк</strong></p><p>Данс: <strong>0000000000</strong></p><p>Хүлээн авагч: <strong>RefHub</strong></p></div>
<form onSubmit={submit} className="grid max-w-md gap-4"><label className="form-field">Багц<select className="form-select" value={plan} onChange={e=>setPlan(e.target.value)}><option value="Starter">Starter — {money(49000)}</option><option value="Growth">Growth — {money(149000)}</option></select></label><label className="form-field">Гүйлгээний утга / тайлбар<Input value={note} maxLength={300} onChange={e=>setNote(e.target.value)} placeholder="Жишээ: name@example.com, 11/15"/></label><p className="text-sm">Шилжүүлэх дүн: <strong>{money(price)}</strong></p><Button disabled={busy||pending} type="submit"><Send/>{pending?'Хүсэлт шалгагдаж байна':'Төлсөн, баталгаажуулах'}</Button></form></section>
<section className="data-section"><h2>Миний хүсэлтүүд</h2><div className="table-wrap"><table className="data-table"><thead><tr><th>Огноо</th><th>Багц</th><th>Дүн</th><th>Төлөв</th></tr></thead><tbody>{reqs.data?.map(r=><tr key={r.id}><td>{r.created_at.slice(0,10)}</td><td>{r.plan}</td><td>{money(r.amount)}</td><td><span className={`status ${r.status}`}>{STATUS[r.status]}</span></td></tr>)}{!reqs.data?.length&&<tr><td colSpan={4}><div className="empty-state">Хүсэлт байхгүй байна.</div></td></tr>}</tbody></table></div></section></WorkspaceShell>}
