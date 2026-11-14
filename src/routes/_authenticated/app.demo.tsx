import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { workspaceOptions } from "@/lib/workspace.functions";
import { WorkspaceShell } from "@/components/refhub/workspace-shell";
import { Stats } from "@/components/refhub/stats";
import { Button } from "@/components/ui/button";
import { head, money } from "@/lib/refhub";

export const Route = createFileRoute("/_authenticated/app/demo")({
  head: () => head("Жишээ кампанит ажил", "RefHub хэрхэн ажилладгийг бэлэн жишээ өгөгдлөөр туршиж үзээрэй."),
  component: Demo,
});

const PARTNERS = [
  { name: "Сараа (Instagram)", code: "SARAA1", clicks: 412, sales: 18, earned: 162000 },
  { name: "Бат-Эрдэнэ (TikTok)", code: "BATAA7", clicks: 287, sales: 11, earned: 99000 },
  { name: "Номин (Facebook групп)", code: "NOMIN3", clicks: 156, sales: 6, earned: 54000 },
];
const START = [
  { id: 1, order: "#10482", partner: "Сараа", amount: 120000, status: "pending" },
  { id: 2, order: "#10479", partner: "Бат-Эрдэнэ", amount: 85000, status: "pending" },
  { id: 3, order: "#10471", partner: "Номин", amount: 64000, status: "approved" },
];
const ST: Record<string, string> = { pending: "Хүлээгдэж буй", approved: "Баталгаажсан", rejected: "Татгалзсан" };

function Demo() {
  const { data } = useSuspenseQuery(workspaceOptions());
  const [rows, setRows] = useState(START);
  const setStatus = (id: number, status: string) => setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
  return <WorkspaceShell data={data}>
    <div className="demo-banner">Энэ бол жишээ өгөгдөл — юу ч хадгалагдахгүй. Товчнуудыг дарж туршаарай.</div>
    <div className="page-heading"><div><h1>«Намрын хямдрал» — жишээ</h1><p>shop.mn · 10% шимтгэл · 30 хоногийн холбоос</p></div>
      <Button asChild><Link to="/app">Өөрийнхөө кампанит ажлыг үүсгэх<ArrowRight /></Link></Button></div>
    <Stats totals={{ clicks: 855, conversions: 35, revenue: 3150000, commission: 315000 }} />
    <section className="data-section"><h2>1. Түншүүд өөрсдийн холбоосоор хуваалцана</h2>
      <div className="camp-grid">{PARTNERS.map((p) => <article key={p.code} className="camp-card"><h3>{p.name}</h3><p className="camp-link">refhub.mn/r/{p.code}</p>
        <div className="grid grid-cols-3 gap-2 text-sm"><span>Даралт<strong className="block text-lg">{p.clicks}</strong></span><span>Борлуулалт<strong className="block text-lg">{p.sales}</strong></span><span>Шимтгэл<strong className="block">{money(p.earned)}</strong></span></div></article>)}</div></section>
    <section className="data-section"><h2>2. Ирсэн борлуулалтыг батална</h2>
      <div className="table-wrap"><table className="data-table"><thead><tr><th>Захиалга</th><th>Түнш</th><th>Дүн</th><th>Шимтгэл</th><th>Төлөв</th><th></th></tr></thead><tbody>
        {rows.map((r) => <tr key={r.id}><td>{r.order}</td><td>{r.partner}</td><td>{money(r.amount)}</td><td>{money(r.amount * 0.1)}</td><td><span className={`status ${r.status}`}>{ST[r.status]}</span></td>
          <td>{r.status === "pending" && <div className="flex gap-2"><Button size="sm" onClick={() => setStatus(r.id, "approved")}><Check />Батлах</Button><Button size="sm" variant="outline" onClick={() => setStatus(r.id, "rejected")}><X />Татгалзах</Button></div>}</td></tr>)}
      </tbody></table></div></section>
    <section className="data-section"><h2>3. Сарын эцэст шимтгэлийг нэг товчоор тооцоолно</h2>
      <div className="panel flex flex-wrap items-center justify-between gap-4"><p className="text-sm">Энэ сард түншүүдэд төлөх: <strong className="text-xl text-primary">{money(rows.filter((r) => r.status === "approved").reduce((t, r) => t + r.amount * 0.1, 0) + 315000)}</strong></p>
        <Button asChild><Link to="/app">Эхлэх<ArrowRight /></Link></Button></div></section>
  </WorkspaceShell>;
}
