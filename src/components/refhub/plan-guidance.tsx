import { Link } from "@tanstack/react-router";
import { ArrowRight, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAN_REFUND_RULE } from "@/lib/refhub";

/** Shown above the plans so a business picks the right product before it pays. */
export function PlanFit() {
  return (
    <section className="panel mb-6">
      <h2>Танд аль нь хэрэгтэй вэ?</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="font-bold">Үзэлт, таниулалт хэрэгтэй</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Clipping сонгоно. Багц худалдаж авах шаардлагагүй, зөвхөн урамшууллын төсвөө байршуулна.
          </p>
          <Button variant="outline" size="sm" className="mt-3" asChild>
            <Link to="/app/clipping">
              Clipping нээх
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div>
          <h3 className="font-bold">Түншээр худалдан авагч авчруулах</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Starter эсвэл Growth багц хэрэгтэй. Сайтгүй бол Instagram эсвэл Facebook хуудасныхаа
            холбоосоор эхэлж, борлуулалтаа гараар бүртгэнэ.
          </p>
        </div>
      </div>
    </section>
  );
}

export function PlanRefundNotice() {
  return (
    <p className="mt-6 flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm leading-6">
      <CircleAlert size={18} className="mt-0.5 shrink-0 text-warning" />
      <span>{PLAN_REFUND_RULE}</span>
    </p>
  );
}
