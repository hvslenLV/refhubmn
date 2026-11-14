import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Affiliate } from "@/lib/refhub";

export function SaleDialog({ affiliates }: { affiliates: Affiliate[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true);
    const { error } = await supabase.rpc("add_manual_conversion", { p_affiliate: String(f.get("aff")), p_order: String(f.get("order")), p_revenue: Number(f.get("amount")) });
    setBusy(false);
    if (error) { toast.error(error.message.includes("DUPLICATE") ? "Энэ захиалгын дугаар аль хэдийн бүртгэгдсэн байна." : "Бүртгэж чадсангүй."); return; }
    toast.success("Борлуулалт бүртгэгдлээ. Баталгаажуулахад түншид шимтгэл бодогдоно."); setOpen(false);
    qc.invalidateQueries({ queryKey: ["workspace"] });
  }
  return <>
    <Button variant="outline" disabled={!affiliates.length} onClick={() => setOpen(true)}><Receipt />Борлуулалт бүртгэх</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent>
      <DialogHeader><DialogTitle>Борлуулалт гараар бүртгэх</DialogTitle><DialogDescription>Дэлгүүр холбогдоогүй бол түншийн авчирсан борлуулалтыг энд оруулна.</DialogDescription></DialogHeader>
      <form className="grid gap-4" onSubmit={submit}>
        <label className="form-field">Түнш<select name="aff" required className="form-select">{affiliates.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.code})</option>)}</select></label>
        <label className="form-field">Захиалгын дугаар<Input name="order" required maxLength={100} placeholder="#1024" /></label>
        <label className="form-field">Борлуулалтын дүн (₮)<Input name="amount" type="number" required min={1} placeholder="100000" /></label>
        <Button disabled={busy}>{busy ? "Бүртгэж байна…" : "Бүртгэх"}</Button>
      </form>
    </DialogContent></Dialog>
  </>;
}
