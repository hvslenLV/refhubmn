import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Compass, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { head, money } from "@/lib/refhub";
import { workspaceOptions } from "@/lib/workspace.functions";
import { WorkspaceShell } from "@/components/refhub/workspace-shell";

export const Route = createFileRoute("/_authenticated/app/explore")({
  head: () => head("Бүх кампанит ажил", "RefHub дээрх бизнесүүдийн идэвхтэй кампанит ажлуудад түншээр нэгдээрэй."),
  component: Explore,
});

function Explore() {
  const { data: ws } = useSuspenseQuery(workspaceOptions());
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const { data, isLoading, error } = useQuery({ queryKey: ["marketplace"], queryFn: async () => {
    const { data, error } = await supabase.rpc("campaign_marketplace"); if (error) throw error; return data ?? [];
  } });
  async function join(id: string) {
    setBusy(id);
    const { error } = await supabase.rpc("join_campaign", { p_campaign: id });
    setBusy(null);
    if (error) { toast.error("Нэгдэж чадсангүй"); return; }
    toast.success("Амжилттай нэгдлээ! Холбоос тань «Миний түншлэл» хэсэгт байна.");
    qc.invalidateQueries({ queryKey: ["marketplace"] }); qc.invalidateQueries({ queryKey: ["workspace"] });
  }
  return <WorkspaceShell data={ws}>
    <div className="page-heading"><div><h1>Бүх кампанит ажил</h1><p>Бизнесүүдийн зарласан түншлэлд нэгдэж, борлуулалт бүрээс шимтгэл аваарай.</p></div></div>
    {isLoading && <div className="empty-state">Ачаалж байна…</div>}
    {error && <div className="empty-state">Ачаалж чадсангүй.</div>}
    {data && data.length === 0 && <div className="empty-state"><Compass size={35} />Одоогоор идэвхтэй кампанит ажил алга.</div>}
    <div className="camp-grid">
      {data?.map((c) => <article key={c.id} className="camp-card">
        <div className="camp-org"><i>{(c.org_name || "Б").charAt(0)}</i>{c.org_name}</div>
        <h3>{c.name}</h3>
        <div className="camp-rate"><strong>{c.commission_type === "percent" ? `${Number(c.commission_value)}%` : money(Number(c.commission_value))}</strong><span>{c.cookie_days} хоногийн cookie</span></div>
        <a href={c.dest_url} target="_blank" rel="noreferrer" className="camp-link flex items-center gap-1"><ExternalLink size={13} />{c.dest_url}</a>
        {c.joined ? <Button variant="outline" disabled className="mt-auto w-full"><Check />Нэгдсэн</Button> : <Button className="mt-auto w-full" disabled={busy === c.id} onClick={() => join(c.id)}>Түншээр нэгдэх</Button>}
      </article>)}
    </div>
  </WorkspaceShell>;
}
