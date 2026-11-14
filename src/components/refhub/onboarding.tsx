import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, PlayCircle, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_COOKIE_DAYS, money } from "@/lib/refhub";

const KEY = "refhub-campaign-draft";
type Draft = { name: string; url: string; type: "percent" | "fixed"; value: number; days: number };
const empty: Draft = { name: "", url: "", type: "percent", value: 10, days: DEFAULT_COOKIE_DAYS };
const slugify = (s: string) => (s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "campaign") + "-" + Math.random().toString(36).slice(2, 6);

export function Onboarding({ orgId, plan }: { orgId: string; plan?: string | undefined }) {
  const [step, setStep] = useState(1);
  const [d, setD] = useState<Draft>(empty);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const paid = (plan || "Free") !== "Free";
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) setD({ ...empty, ...JSON.parse(s) }); } catch { /* ignore */ } }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(d)); }, [d]);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const ok1 = d.name.trim().length > 1 && /^https?:\/\/.+\..+/.test(d.url);
  const ok2 = d.value > 0 && (d.type === "fixed" || d.value <= 100) && d.days >= 1 && d.days <= 365;
  async function create() {
    setBusy(true);
    const { error } = await supabase.from("campaigns").insert({ org_id: orgId, name: d.name.trim(), slug: slugify(d.name), dest_url: d.url, commission_type: d.type, commission_value: d.value, cookie_days: d.days });
    setBusy(false);
    if (error) { toast.error(error.message.includes("PLAN") ? "Төлбөртэй багц шаардлагатай." : "Үүсгэж чадсангүй."); return; }
    localStorage.removeItem(KEY); toast.success("Анхны кампанит ажил тань бэлэн боллоо!");
    qc.invalidateQueries({ queryKey: ["workspace"] });
  }
  return <section className="onboard">
    <div className="onboard-head"><div><span className="plan-badge">Эхлэх — 3 алхам</span><h2>Анхны кампанит ажлаа 1 минутад үүсгээрэй</h2><p>Эсвэл эхлээд бэлэн жишээг туршаад, систем хэрхэн ажилладгийг хараарай.</p></div>
      <Button variant="outline" asChild><Link to="/app/demo"><PlayCircle />Жишээг туршиж үзэх</Link></Button></div>
    <ol className="onboard-steps">{["Мэдээлэл", "Шимтгэл", "Эхлүүлэх"].map((t, i) => <li key={t} data-state={step > i + 1 ? "done" : step === i + 1 ? "on" : ""}><i>{step > i + 1 ? <Check size={14} /> : i + 1}</i>{t}</li>)}</ol>
    <div className="panel">
      {step === 1 && <div className="grid gap-4">
        <label className="form-field">Кампанит ажлын нэр<Input value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="Жишээ: Намрын хямдрал" /></label>
        <label className="form-field">Дэлгүүрийн холбоос<Input type="url" value={d.url} onChange={(e) => set("url", e.target.value)} placeholder="https://shop.mn" /></label>
      </div>}
      {step === 2 && <div className="grid gap-4">
        <div className="plan-pick">{(["percent", "fixed"] as const).map((t) => <button type="button" key={t} data-on={d.type === t} onClick={() => set("type", t)}><span>{t === "percent" ? "Хувиар" : "Тогтмол дүн"}</span><strong>{t === "percent" ? "%" : "₮"}</strong><span>{t === "percent" ? "Борлуулалтын дүнгээс" : "Борлуулалт бүрээс"}</span></button>)}</div>
        <div className="grid grid-cols-2 gap-4"><label className="form-field">Шимтгэл ({d.type === "percent" ? "%" : "₮"})<Input type="number" min={0} value={d.value} onChange={(e) => set("value", Number(e.target.value))} /></label>
          <label className="form-field">Холбоос хүчинтэй (хоног)<Input type="number" min={1} max={365} value={d.days} onChange={(e) => set("days", Number(e.target.value))} /></label></div>
        <p className="text-sm text-muted-foreground">Жишээ: 100,000₮-ийн борлуулалт бүрээс түнш <strong className="text-primary">{money(d.type === "percent" ? (100000 * d.value) / 100 : d.value)}</strong> авна.</p>
      </div>}
      {step === 3 && <div className="grid gap-3 text-sm">
        <p><span className="text-muted-foreground">Нэр:</span> <strong>{d.name}</strong></p>
        <p><span className="text-muted-foreground">Холбоос:</span> <strong>{d.url}</strong></p>
        <p><span className="text-muted-foreground">Шимтгэл:</span> <strong>{d.type === "percent" ? `${d.value}%` : money(d.value)}</strong>, {d.days} хоног</p>
        {!paid && <p className="rounded-lg bg-accent p-3">Кампанит ажил эхлүүлэхэд Starter эсвэл Growth багц шаардлагатай. Таны оруулсан мэдээлэл хадгалагдсан тул багцаа идэвхжүүлээд буцаж ирэхэд шууд эхлүүлнэ.</p>}
      </div>}
      <div className="mt-6 flex justify-between gap-3">
        <Button variant="ghost" disabled={step === 1} onClick={() => setStep(step - 1)}><ArrowLeft />Буцах</Button>
        {step < 3 ? <Button disabled={step === 1 ? !ok1 : !ok2} onClick={() => setStep(step + 1)}>Дараах<ArrowRight /></Button>
          : paid ? <Button disabled={busy} onClick={create}><Rocket />{busy ? "Үүсгэж байна…" : "Кампанит ажил эхлүүлэх"}</Button>
          : <Button asChild><Link to="/app/billing">Багц идэвхжүүлэх<ArrowRight /></Link></Button>}
      </div>
    </div>
  </section>;
}
