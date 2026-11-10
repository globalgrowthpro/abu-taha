import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { inputCls, PageHead, StockBadge, tableCls } from "@/components/admin/ui";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/inventory")({ component: Inventory });

function Inventory() {
  const { products, updateProduct, audit } = useStore();
  const [tab, setTab] = useState<"stock" | "alerts" | "moves">("stock");
  const [q, setQ] = useState("");
  const alerts = products.filter((p) => p.stock < p.minStock);
  const list = (tab === "alerts" ? alerts : products).filter((p) => !q || p.name.includes(q) || p.sku.includes(q));
  return (
    <>
      <PageHead title="إدارة المخزون" />
      <div className="mb-4 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-card p-2 shadow-card">
        {([["stock", "الأرصدة الحالية"], ["alerts", `تنبيهات المخزون (${alerts.length})`], ["moves", "حركة المخزون"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-xl py-2.5 text-sm font-bold ${tab === k ? "bg-gold-grad text-brown-deep" : "hover:bg-secondary"} ${k === "alerts" && tab !== k ? "text-destructive" : ""}`}>{l}</button>
        ))}
      </div>
      {tab === "moves" ? (
        <ul className="space-y-2 rounded-2xl border border-border bg-card p-5 text-sm shadow-card">{audit.length ? audit.map((a, i) => <li key={i}>{new Date(a.at).toLocaleString("ar-EG")} — {a.action} — {a.by}</li>) : <li className="text-muted-foreground">لا توجد حركات بعد</li>}</ul>
      ) : <>
        <div className="relative mb-4"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث عن منتج..." className={`${inputCls} w-full pl-10`} /><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /></div>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
          <table className={tableCls}>
            <thead><tr><th>المنتج</th><th>الكود</th><th>الرصيد الحالي</th><th>الحد الأدنى</th><th>الحالة</th></tr></thead>
            <tbody>{list.map((p) => (
              <tr key={p.id}><td><div className="flex items-center gap-3"><img src={p.image} alt="" className="h-11 w-14 rounded-lg object-cover" /><b>{p.name}</b></div></td><td dir="ltr" className="text-right">{p.sku}</td>
                <td><input type="number" min={0} aria-label={`رصيد ${p.name}`} value={p.stock} onChange={(e) => updateProduct(p.id, { stock: Math.max(0, Number(e.target.value)) })} className="h-9 w-20 rounded-lg border border-border px-2 font-bold" /> <span className="text-muted-foreground">{p.unit === "قطعة" ? "قطعة" : "كيلو"}</span></td>
                <td>{p.minStock}</td><td><StockBadge stock={p.stock} min={p.minStock} /></td></tr>
            ))}</tbody>
          </table>
        </div>
      </>}
    </>
  );
}
