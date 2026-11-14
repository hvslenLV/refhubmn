import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/refhub";
import { workspaceOptions } from "@/lib/workspace.functions";
import { WorkspaceShell } from "@/components/refhub/workspace-shell";

export const Route = createFileRoute("/_authenticated/app/explore")({
  head: () => ({ meta: [
    { title: "Бүх кампанит ажил — RefHub" },
    { name: "description", content: "Бусад бизнесүүдийн идэвхтэй кампанит ажлуудыг үзэх." },
    { property: "og:title", content: "Бүх кампанит ажил — RefHub" },
    { property: "og:description", content: "Бусад бизнесүүдийн идэвхтэй кампанит ажлуудыг үзэх." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Explore,
});

function Explore() {
  const { data: ws } = useSuspenseQuery(workspaceOptions());
  const qc = useQueryClient(); const [busy, setBusy] = useState<string | null>(null);
  async function join(id: string) { setBusy(id); const { error } = await supabase.rpc("join_campaign", { p_campaign: id }); setBusy(null); if (error) { toast.error("Нэгдэж чадсангүй"); return; } toast.success("Амжилттай нэгдлээ! Холбоос тань \"Миний түншлэл\" хэсэгт байна."); qc.invalidateQueries({ queryKey: ["marketplace"] }); qc.invalidateQueries({ queryKey: ["workspace"] }); }
  const { data, isLoading, error } = useQuery({ queryKey: ["marketplace"], queryFn: async () => {
    const { data, error } = await supabase.rpc("campaign_marketplace"); if (error) throw error; return data ?? [];
  } });
  return <WorkspaceShell data={ws}><div className="space-y-6">
    <div><h1 className="text-2xl font-bold">Бүх кампанит ажил</h1><p className="text-sm text-muted-foreground">RefHub дээрх бизнесүүдийн идэвхтэй кампанит ажлууд.</p></div>
    {isLoading && <p className="text-sm text-muted-foreground">Ачаалж байна…</p>}
    {error && <p className="text-sm text-destructive">Ачаалж чадсангүй.</p>}
    {data && data.length === 0 && <p className="text-sm text-muted-foreground">Одоогоор идэвхтэй кампанит ажил алга.</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data?.map((c) => <div key={c.id} className="rounded-2xl border bg-card p-5 space-y-2">
        <p className="text-xs text-muted-foreground">{c.org_name}</p>
        <h2 className="font-semibold">{c.name}</h2>
        <p className="text-lg font-bold text-primary">{c.commission_type === "percent" ? `${Number(c.commission_value)}%` : money(Number(c.commission_value))} <span className="text-xs font-normal text-muted-foreground">шимтгэл</span></p>
        <p className="text-xs text-muted-foreground">Cookie: {c.cookie_days} хоног</p>
        <a href={c.dest_url} target="_blank" rel="noreferrer" className="block truncate text-sm text-primary underline">{c.dest_url}</a>
        {c.joined ? <Button variant="outline" disabled className="w-full">Нэгдсэн</Button> : <Button className="w-full" disabled={busy === c.id} onClick={() => join(c.id)}>Түншээр нэгдэх</Button>}
      </div>)}
    </div>
  </div></WorkspaceShell>;
}
