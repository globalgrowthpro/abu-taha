import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { inputCls, PageHead, StatusBadge, tableCls } from "@/components/admin/ui";
import { CreateRecord, RecordActions, RecordArchive } from "@/components/admin/RecordControls";
import { fmt, paymentLabels, statusLabels, type OrderStatus } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/orders")({ head: () => ({ meta: [
  { title: "إدارة الطلبات | أبو طه" },
  { name: "description", content: "إضافة وعرض وتعديل وأرشفة طلبات أبو طه." },
  { property: "og:title", content: "إدارة الطلبات | أبو طه" },
  { property: "og:description", content: "إضافة وعرض وتعديل وأرشفة الطلبات." },
  { property: "og:type", content: "website" },
  { name: "twitter:card", content: "summary" },
] }), component: Orders });
const tabs: (OrderStatus | "all")[] = ["all", "new", "confirmed", "preparing", "delivering", "done", "cancelled"];
const time = (iso: string) => new Date(iso).toLocaleString("ar-EG");
function Orders() {
  const { orders } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const [q, setQ] = useState("");
  const list = orders.filter((o) => (tab === "all" || o.status === tab) && (!q || o.id.includes(q) || o.customer.includes(q)));
  return <>
    <PageHead title="إدارة الطلبات"><CreateRecord kind="orders" /></PageHead>
    <RecordArchive kind="orders" />
    <div className="mb-4 flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-card">{tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? "bg-gold-grad text-brown-deep" : "hover:bg-secondary"}`}>{t === "all" ? "كل الطلبات" : statusLabels[t]} ({t === "all" ? orders.length : orders.filter((o) => o.status === t).length})</button>)}</div>
    <div className="relative mb-4"><input aria-label="بحث الطلبات" value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث برقم الطلب أو اسم العميل..." className={`${inputCls} w-full pl-10`} /><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /></div>
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card"><table className={tableCls}><thead><tr><th>رقم الطلب</th><th>العميل</th><th>القيمة</th><th>طريقة الدفع</th><th>الفرع</th><th>الحالة</th><th>التاريخ</th><th>الإجراءات</th></tr></thead><tbody>{list.map((o) => <tr key={o.id}><td className="font-bold">#{o.id}</td><td>{o.customer}</td><td className="font-bold">{fmt(o.total)} ج.م</td><td>{paymentLabels[o.payment]}</td><td>{o.branch}</td><td><StatusBadge s={o.status} /></td><td suppressHydrationWarning>{time(o.createdAt)}</td><td><RecordActions kind="orders" record={o} /></td></tr>)}</tbody></table>{!list.length && <p className="p-8 text-center text-muted-foreground">لا توجد طلبات</p>}</div>
  </>;
}
