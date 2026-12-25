import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient,useSuspenseQuery} from '@tanstack/react-query';
import {useEffect,useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {startWirePayment,confirmWirePayment,submitManualPayment} from '@/lib/wire.functions';
import {Send} from 'lucide-react';
import {toast} from 'sonner';
import {workspaceOptions} from '@/lib/workspace.functions';
import {WorkspaceShell} from '@/components/refhub/workspace-shell';
import {PlanFit,PlanRefundNotice} from '@/components/refhub/plan-guidance';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {supabase} from '@/integrations/supabase/client';
import {head,money,PLANS,CAMPAIGN_LIMIT} from '@/lib/refhub';
export const Route=createFileRoute('/_authenticated/app/billing')({head:()=>head('Багц ба төлбөр','RefHub багцаа банкны шилжүүлгээр идэвхжүүлээрэй.'),component:Billing});
const STATUS:Record<string,string>={pending:'Хүлээгдэж буй',approved:'Баталгаажсан',rejected:'Татгалзсан'};
function Billing(){const{data}=useSuspenseQuery(workspaceOptions());const qc=useQueryClient();const[plan,setPlan]=useState('Starter');const[note,setNote]=useState('');const[busy,setBusy]=useState(false);
const reqs=useQuery({queryKey:['payment-requests'],queryFn:async()=>{const{data,error}=await supabase.from('payment_requests').select('*').order('created_at',{ascending:false});if(error)throw error;return data;}});
const pending=reqs.data?.some(r=>r.status==='pending');const price=PLANS.find(p=>p.name===plan)?.price??0;
const startWire=useServerFn(startWirePayment);const submitManual=useServerFn(submitManualPayment);const confirmWire=useServerFn(confirmWirePayment);
useEffect(()=>{const id=new URLSearchParams(window.location.search).get('paid');if(!id)return;confirmWire({data:{id}}).then(r=>{if(r.paid){toast.success('Төлбөр амжилттай. Багц идэвхжлээ.');qc.invalidateQueries();}else toast.message('Төлбөр баталгаажихыг хүлээж байна…');}).catch(()=>{});},[]);
async function payWire(){setBusy(true);try{const r=await startWire({data:{plan,origin:window.location.origin}});window.location.href=r.url;}catch{toast.error('Онлайн төлбөр эхлүүлж чадсангүй. Хүлээгдэж буй хүсэлт байгаа эсэхийг шалгана уу.');setBusy(false);}}
async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);const error=await submitManual({data:{plan,note}}).then(()=>null,e=>e);if(error)toast.error('Илгээж чадсангүй. Хүлээгдэж буй хүсэлт байгаа эсэхийг шалгана уу.');else{toast.success('Төлбөрийн мэдээлэл илгээгдлээ. Админ шалгаад баталгаажуулна.');setNote('');await qc.invalidateQueries({queryKey:['payment-requests']});}setBusy(false);}
return <WorkspaceShell data={data}><div className="page-heading"><div><h1>Багц ба төлбөр</h1><p>Банкны шилжүүлгээр багцаа идэвхжүүлээрэй.</p></div><span className="plan-badge">Одоогийн багц: {data.org?.plan||'Free'}</span></div>
<section className="panel mb-6"><h2>Кампанит ажлын хязгаар</h2><p className="text-sm text-muted-foreground">Таны багц: <strong className="text-primary">{(data.org?.plan||'Free')}</strong> — ашигласан <strong>{data.campaigns.length}</strong> / {CAMPAIGN_LIMIT[(data.org?.plan||'Free')]===Infinity?'Хязгааргүй':CAMPAIGN_LIMIT[(data.org?.plan||'Free')]??0} кампанит ажил</p></section>
<PlanFit/>
<div className="plan-compare mb-6">{PLANS.map(p=><article key={p.name} className="panel" data-current={(data.org?.plan||'Free')===p.name}><span className="plan-badge">{p.name}</span><strong className="mt-3 block text-2xl font-extrabold">{money(p.price)}<small className="text-xs font-normal text-muted-foreground"> / сар</small></strong><p className="mb-3 text-xs text-muted-foreground">{p.subtitle}</p><ul className="grid gap-2 text-sm">{p.features.map(f=><li key={f}>• {f}</li>)}</ul></article>)}</div>
<div className="billing-grid"><section className="panel"><h2>1. Багцаа сонгоно уу</h2><div className="plan-pick">{[['Starter',49000],['Growth',149000]].map(([n,p])=><button type="button" key={n} data-on={plan===n} onClick={()=>setPlan(n as string)}><span>{n}</span><strong>{money(p as number)}</strong><span>сард</span></button>)}</div>
<PlanRefundNotice/><Button type="button" size="lg" className="mt-4 w-full" disabled={busy||pending} onClick={payWire}>QPay / банкны аппаар {money(price)} төлөх</Button><p className="mt-2 text-xs text-muted-foreground">Төлөгдмөгц багц автоматаар идэвхжинэ. Эсвэл доорх дансаар шилжүүлж болно.</p><form onSubmit={submit} className="mt-6 grid gap-4"><label className="form-field">Гүйлгээний утга / тайлбар<Input value={note} maxLength={300} onChange={e=>setNote(e.target.value)} placeholder="Жишээ: name@example.com, 11/15"/></label><Button disabled={busy||pending} type="submit" size="lg"><Send/>{pending?'Хүсэлт шалгагдаж байна':`${money(price)} төлсөн, баталгаажуулах`}</Button></form></section>
<section className="panel"><h2>2. Дансанд шилжүүлнэ</h2><div className="bank-card"><div><small>Банк</small><b>Хаан банк</b></div><div><small>Дансны дугаар</small><b>5404840683</b></div><div><small>Хүлээн авагч</small><b>RefHub</b></div><div><small>Дүн</small><b>{money(price)}</b></div></div><ol className="steps"><li>Сонгосон багцын үнийг дээрх дансанд шилжүүлнэ.</li><li>Гүйлгээний утга дээр бүртгэлтэй имэйлээ бичнэ.</li><li>Маягтыг илгээхэд админ шалгаад багцыг идэвхжүүлнэ.</li></ol></section></div>
<section className="data-section"><h2>Миний хүсэлтүүд</h2><div className="table-wrap"><table className="data-table"><thead><tr><th>Огноо</th><th>Багц</th><th>Дүн</th><th>Төлөв</th></tr></thead><tbody>{reqs.data?.map(r=><tr key={r.id}><td>{r.created_at.slice(0,10)}</td><td>{r.plan}</td><td>{money(r.amount)}</td><td><span className={`status ${r.status}`}>{STATUS[r.status]}</span></td></tr>)}{!reqs.data?.length&&<tr><td colSpan={4}><div className="empty-state">Хүсэлт байхгүй байна.</div></td></tr>}</tbody></table></div></section></WorkspaceShell>}
