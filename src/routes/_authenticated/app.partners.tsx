import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Trophy, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { workspaceOptions } from "@/lib/workspace.functions";
import { WorkspaceShell } from "@/components/refhub/workspace-shell";
import { head, money, number } from "@/lib/refhub";
import { SaleDialog } from "@/components/refhub/sale-dialog";

export const Route = createFileRoute("/_authenticated/app/partners")({
  head: () => head("Түншүүд", "Аль түнш хэдэн даралт, борлуулалт авчирч, хэдэн төгрөгийн шимтгэл олсныг харах."),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: Partners,
});

function Partners() {
  const { data } = useSuspenseQuery(workspaceOptions());
  const accounts = useQuery({ queryKey: ["partner-accounts"], queryFn: async () => {
    const { data, error } = await supabase.rpc("org_partner_accounts"); if (error) throw error; return data ?? [];
  } });
  const bank = new Map((accounts.data ?? []).map((a) => [a.affiliate_id, a]));
  const camp = new Map(data.campaigns.map((c) => [c.id, c.name]));
  const revenue = (id: string) => data.conversions.filter((c) => c.affiliate_id === id && c.status === "approved").reduce((t, c) => t + Number(c.revenue), 0);
  const rows = [...data.affiliates].sort((a, b) => Number(b.earnings) - Number(a.earnings));
  return <WorkspaceShell data={data}>
    <div className="page-heading"><div><h1>Түншүүд</h1><p>Хэн хэдэн хүн авчирч, хэдэн төгрөгийн борлуулалт хийснийг эндээс харна.</p></div><SaleDialog affiliates={data.affiliates} /></div>
    {!rows.length ? <div className="empty-state"><Users size={35} />Одоогоор түнш алга. Кампанит ажилдаа түнш нэмэх эсвэл тэднийг «Бүх кампанит ажил» хэсгээс нэгдэхийг урина уу.</div> :
    <div className="table-wrap"><table className="data-table"><thead><tr><th>#</th><th>Түнш</th><th>Кампанит ажил</th><th>Даралт</th><th>Борлуулалт</th><th>Авчирсан орлого</th><th>Шимтгэл</th><th>Данс</th></tr></thead><tbody>
      {rows.map((a, i) => { const b = bank.get(a.id); return <tr key={a.id}>
        <td>{i === 0 ? <Trophy size={16} className="text-primary" /> : i + 1}</td>
        <td className="font-semibold">{a.name}<p className="text-xs font-normal text-muted-foreground">{a.email || a.code}</p></td>
        <td>{camp.get(a.campaign_id) ?? "—"}</td>
        <td>{number(Number(a.clicks))}</td><td>{number(Number(a.conversions))}</td>
        <td>{money(revenue(a.id))}</td><td className="font-semibold text-primary">{money(Number(a.earnings))}</td>
        <td className="text-xs">{b?.bank_account ? <>{b.bank_name} · <strong>{b.bank_account}</strong><p className="text-muted-foreground">{b.account_holder}{b.phone ? ` · ${b.phone}` : ""}</p></> : <span className="text-muted-foreground">{a.payout_note || "Данс оруулаагүй"}</span>}</td>
      </tr>; })}
    </tbody></table></div>}
  </WorkspaceShell>;
}
