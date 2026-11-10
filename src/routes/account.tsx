import { createFileRoute, Link } from "@tanstack/react-router";
import { Package, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/site/Shared";
import { statusLabels } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "حسابي وطلباتي | أبو طه للحلويات" },
      { name: "description", content: "تابع طلباتك وأعد الطلب بسهولة من أبو طه للحلويات." },
      { property: "og:title", content: "حسابي | أبو طه" },
      { property: "og:description", content: "طلباتك وعناوينك ومفضلتك." },
    ],
  }),
  component: Account,
});

function Account() {
  const { orders, products, addToCart } = useStore();
  const mine = orders.filter((o) => o.history[0]?.by === "العميل");
  const reorder = (id: string) => {
    const o = orders.find((x) => x.id === id)!;
    let skipped = 0;
    o.items.forEach((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (!p || p.stock <= 0) { skipped++; return; }
      addToCart({ ...i, unitPrice: i.variant === p.unit ? p.price : i.unitPrice });
    });
    toast[skipped ? "warning" : "success"](skipped ? `تمت إضافة المتاح فقط — ${skipped} منتج غير متوفر حالياً` : "تمت إضافة الطلب إلى السلة بالأسعار الحالية");
  };
  return (
    <div className="container-site py-10">
      <h1 className="mb-6 text-3xl font-extrabold">طلباتي</h1>
      {mine.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-card"><Package className="mx-auto h-12 w-12 text-gold" /><p className="mt-3 text-muted-foreground">لا توجد طلبات بعد.</p></div>
      ) : (
        <ul className="space-y-4">{mine.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex-1"><b className="text-lg">طلب #{o.id}</b><div className="text-sm text-muted-foreground">{new Date(o.createdAt).toLocaleString("ar-EG")} — {o.items.length} منتج</div></div>
            <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-brown">{statusLabels[o.status]}</span>
            <Price value={o.total} />
            <Button asChild variant="cream" size="sm" className="h-10"><Link to="/orders/$id" params={{ id: o.id }}>تتبع</Link></Button>
            <Button variant="gold" size="sm" className="h-10" onClick={() => reorder(o.id)}><RotateCcw /> إعادة الطلب</Button>
          </li>
        ))}</ul>
      )}
    </div>
  );
}
