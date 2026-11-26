import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, BookOpen, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type Step = { title: string; text: string; to: string; cta: string };
const BRAND: Step[] = [
  { title: "Ажлын төрлөө сонгох", text: "Борлуулалтын түншлэл эхлүүлэх бол багцаа идэвхжүүлнэ. Богино видео хийлгэх бол Clipping хэсэгт зарлагчаар оролцоно.", to: "/guide", cta: "Дэлгэрэнгүй заавар" },
  { title: "Кампанит ажил үүсгэх", text: "Дэлгүүрийнхээ линк болон түншид өгөх шимтгэлээ (хувь эсвэл тогтмол дүн) тохируулна.", to: "/app/campaigns", cta: "Кампанит ажил" },
  { title: "Үр дүнгээ баталгаажуулах", text: "Даралт бол борлуулалт биш. Төлөгдсөн захиалгаа холболтоор эсвэл гараар бүртгэж, шалган батална.", to: "/app/partners", cta: "Түншүүд" },
];
const PARTNER: Step[] = [
  { title: "Дансаа тохируулах", text: "«Тохиргоо» хэсэгт банк, дансны дугаар, эзэмшигчийн нэрээ хадгална. Шимтгэл тань энэ данс руу орно.", to: "/app/settings", cta: "Данс оруулах" },
  { title: "Ажилд нэгдэх", text: "Кампанит ажил сонгож өөрийн линкээ хуваалцана, эсвэл Clipping-ээс видео хийж оруулна.", to: "/app/explore", cta: "Ажил хайх" },
  { title: "Орлогоо шалгах", text: "Түншийн шимтгэлийг байгууллага баталж тооцоо хийнэ. Clipping-ийн батлагдсан орлогоос тусдаа татан авах хүсэлт илгээнэ.", to: "/guide", cta: "Мөнгө авах заавар" },
];

export function StartGuide({ role }: { role: string }) {
  const key = `refhub-guide-v2-hidden-${role}`;
  const [hidden, setHidden] = useState(true);
  useEffect(() => { setHidden(localStorage.getItem(key) === "1"); }, [key]);
  if (hidden) return null;
  const steps = role === "affiliate" ? PARTNER : BRAND;
  return <section className="mb-6 border-y bg-accent/40 py-5 sm:py-6">
    <div className="flex items-start justify-between gap-3">
      <div><span className="plan-badge">Эхлэх заавар</span><h2 className="mt-2 text-lg font-bold">{role === "affiliate" ? "3 алхамд орлого олж эхлээрэй" : "3 алхамд борлуулалтаа өсгөөрэй"}</h2></div>
      <Button size="icon" variant="ghost" aria-label="Зааврыг хаах" onClick={() => { localStorage.setItem(key, "1"); setHidden(true); }}><X /></Button>
    </div>
    <ol className="mt-4 grid gap-5 md:grid-cols-3">{steps.map((s, i) => <li key={s.title} className="flex flex-col p-2">
      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
      <h3 className="mt-3 font-semibold">{s.title}</h3>
      <p className="mt-1 flex-1 text-sm text-muted-foreground">{s.text}</p>
      <Button size="sm" variant="outline" className="mt-3 self-start" asChild><Link to={s.to}>{s.cta}</Link></Button>
    </li>)}</ol>
    <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4"><ShieldCheck size={18} className="text-success"/><p className="flex-1 text-sm text-muted-foreground">Эхлэхээс өмнө төлбөр, баталгаажуулалт, оролцох дүрмээ уншаарай.</p><Button variant="outline" asChild><Link to="/guide"><BookOpen/>Гарын авлага ба дүрэм</Link></Button></div>
  </section>;
}
