import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

// Only the edges that need a server or a signed-in session are replaced.
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<object>()),
  useServerFn: () => vi.fn(),
}));
vi.mock("@/lib/wire.functions", () => ({
  startWirePayment: vi.fn(),
  confirmWirePayment: vi.fn(),
  submitManualPayment: vi.fn(),
}));
vi.mock("@/lib/workspace.functions", () => ({
  workspaceOptions: () => ({
    queryKey: ["workspace"],
    queryFn: async () => ({ org: { id: "o", name: "Салон", plan: "Free" }, campaigns: [] }),
  }),
}));
vi.mock("@/components/refhub/workspace-shell", () => ({
  WorkspaceShell: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ order: async () => ({ data: [], error: null }) }) }),
    auth: {
      getUser: async () => ({ data: { user: null } }),
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
  },
}));

import { CampaignDialog } from "@/components/refhub/campaign-dialog";
import { TrackingSnippet } from "@/components/refhub/tracking-snippet";
import { PLAN_REFUND_RULE, type Campaign } from "@/lib/refhub";
import { Route as BillingRoute } from "@/routes/_authenticated/app.billing";
import { Route as GuideRoute } from "@/routes/guide";

function show(Page: ComponentType) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Page /> }),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router as never} />
    </QueryClientProvider>,
  );
}
const before = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("Plan refund rule", () => {
  it("is shown before either way of paying on the billing page", async () => {
    show(BillingRoute.options.component as ComponentType);
    const rule = await screen.findByText(PLAN_REFUND_RULE);
    expect(before(rule, screen.getByRole("button", { name: /QPay/ }))).toBe(true);
    expect(before(rule, screen.getByRole("button", { name: /төлсөн, баталгаажуулах/ }))).toBe(true);
  });

  it("is listed in the public rules and does not cover unused Clipping budget", async () => {
    show(GuideRoute.options.component as ComponentType);
    fireEvent.mouseDown(await screen.findByRole("tab", { name: "Дүрэм" }), { button: 0 });
    const section = (
      await screen.findByRole("heading", { name: /Багцын төлбөрийн буцаалт/ })
    ).closest("section");
    expect(section).toHaveTextContent(PLAN_REFUND_RULE);
    expect(section).toHaveTextContent(/Clipping-ийн зарцуулагдаагүй төсөв/);
  });
});

describe("Choosing the right product", () => {
  it("tells a business that only needs views it can use Clipping without a plan, before the plan prices", async () => {
    show(BillingRoute.options.component as ComponentType);
    const link = await screen.findByRole("link", { name: /Clipping нээх/ });
    expect(link).toHaveAttribute("href", "/app/clipping");
    expect(screen.getByText(/Багц худалдаж авах шаардлагагүй/)).toBeInTheDocument();
    expect(before(link, screen.getByRole("heading", { name: /Багцаа сонгоно уу/ }))).toBe(true);
  });

  it("tells a business without a website what link to use when creating a campaign", async () => {
    show(() => <CampaignDialog orgId="o" />);
    fireEvent.click(await screen.findByRole("button", { name: /Шинэ кампанит ажил/ }));
    expect(
      await screen.findByText(/Сайтгүй бол Instagram эсвэл Facebook хуудасныхаа холбоосыг/),
    ).toBeInTheDocument();
  });

  it("answers the Instagram-only question in the guide", async () => {
    show(GuideRoute.options.component as ComponentType);
    expect(
      await screen.findByText("Сайтгүй, зөвхөн Instagram эсвэл Facebook хуудастай бол яах вэ?"),
    ).toBeInTheDocument();
  });

  it("tells Shopify shops that sales are entered by hand", async () => {
    show(() => <TrackingSnippet campaign={{ cookie_days: 30, tracking_key: "k" } as Campaign} />);
    expect(
      await screen.findByText(/Shopify дээр борлуулалт автоматаар бүртгэгдэхгүй/),
    ).toBeInTheDocument();
  });
});
