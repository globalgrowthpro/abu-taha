import { createFileRoute } from "@tanstack/react-router";
import { PageHead, tableCls } from "@/components/admin/ui";
import { coupons, fmt } from "@/lib/data";

export const Route = createFileRoute("/admin/offers")({ component: () => (
  <>
    <PageHead title="العروض والكوبونات" />
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
      <table className={tableCls}><thead><tr><th>الكود</th><th>العرض</th><th>الخصم</th><th>الحد الأدنى</th><th>ينتهي في</th><th>الحالة</th></tr></thead>
        <tbody>{coupons.map((c) => { const active = new Date(c.expires) >= new Date(); return <tr key={c.code}><td dir="ltr" className="text-right font-bold">{c.code}</td><td>{c.title}</td><td>{c.type === "percent" ? `${c.value}%` : `${fmt(c.value)} ج.م`}</td><td>{fmt(c.minOrder)} ج.م</td><td>{new Date(c.expires).toLocaleDateString("ar-EG")}</td><td><span className={`rounded-full px-3 py-1 text-xs font-bold ${active ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{active ? "✓ فعّال" : "✕ منتهي"}</span></td></tr>; })}</tbody></table>
    </div>
  </>
) });
