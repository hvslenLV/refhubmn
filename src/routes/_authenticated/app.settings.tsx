import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { workspaceOptions } from "@/lib/workspace.functions";
import { WorkspaceShell } from "@/components/refhub/workspace-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { head } from "@/lib/refhub";

export const Route = createFileRoute("/_authenticated/app/settings")({
  head: () => head("Тохиргоо", "Нэр болон шимтгэл хүлээн авах банкны дансаа оруулах."),
  component: Settings,
});

const FIELDS = [["display_name", "Нэр", "Таны нэр"], ["phone", "Утас", "99112233"], ["bank_name", "Банк", "Хаан банк"], ["bank_account", "Дансны дугаар", "5000123456"], ["account_holder", "Данс эзэмшигчийн нэр", "Б. Бат"]] as const;
type Form = Record<(typeof FIELDS)[number][0], string>;

function Settings() {
  const { data } = useSuspenseQuery(workspaceOptions());
  const qc = useQueryClient();
  const [f, setF] = useState<Form>({ display_name: "", phone: "", bank_name: "", bank_account: "", account_holder: "" });
  const [busy, setBusy] = useState(false);
  const prof = useQuery({ queryKey: ["my-profile"], queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data, error } = await supabase.from("profiles").select("display_name,phone,bank_name,bank_account,account_holder").eq("id", u.user!.id).single();
    if (error) throw error; return { ...data, id: u.user!.id };
  } });
  useEffect(() => { if (prof.data) setF({ display_name: prof.data.display_name ?? "", phone: prof.data.phone, bank_name: prof.data.bank_name, bank_account: prof.data.bank_account, account_holder: prof.data.account_holder }); }, [prof.data]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!prof.data) return; setBusy(true);
    const clean = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim().slice(0, 120)])) as Form;
    const { error } = await supabase.from("profiles").update(clean).eq("id", prof.data.id);
    setBusy(false);
    if (error) { toast.error("Хадгалж чадсангүй"); return; }
    toast.success("Хадгалагдлаа"); qc.invalidateQueries({ queryKey: ["workspace"] }); qc.invalidateQueries({ queryKey: ["my-profile"] });
  }
  return <WorkspaceShell data={data}>
    <div className="page-heading"><div><h1>Тохиргоо</h1><p>{data.role === "affiliate" ? "Шимтгэлээ хүлээн авах дансаа оруулна уу. Таны нэгдсэн бизнесүүд энэ дансанд шилжүүлнэ." : "Хувийн мэдээллээ шинэчилнэ үү."}</p></div></div>
    <form onSubmit={save} className="panel grid max-w-xl gap-4">
      <h2>Хувийн мэдээлэл ба данс</h2>
      {FIELDS.map(([k, label, ph]) => <label key={k} className="form-field">{label}<Input value={f[k]} maxLength={120} placeholder={ph} onChange={(e) => setF((p) => ({ ...p, [k]: e.target.value }))} /></label>)}
      <p className="text-xs text-muted-foreground">Дансны мэдээллийг зөвхөн таны нэгдсэн кампанит ажлын эзэд харна.</p>
      <Button disabled={busy || !prof.data}><Save />{busy ? "Хадгалж байна…" : "Хадгалах"}</Button>
    </form>
  </WorkspaceShell>;
}
