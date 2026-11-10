import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Eye, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { inputCls, PageHead, StatusBadge, tableCls } from "@/components/admin/ui";
import { fmt, paymentLabels, sourceLabels, statusLabels, type Order, type OrderStatus } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/orders")({ component: Orders });

const tabs: (OrderStatus | "all")[] = ["all", "new", "confirmed", "preparing", "delivering", "done", "cancelled"];
const time = (iso: string) => { const d = new Date(iso); const today = new Date().toDateString() === d.toDateString(); return `${today ? "اليوم" : d.toLocaleDateString("ar-EG")} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`; };

function Orders() {
  const { orders, setOrderStatus } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const [q, setQ] = useState("");
  const [view, setView] = useState<Order | null>(null);
  const list = orders.filter((o) => (tab === "all" || o.status === tab) && (!q || o.id.includes(q) || o.customer.includes(q)));
  const current = view && orders.find((o) => o.id === view.id);
  return (
    <>
      <PageHead title="إدارة الطلبات" />
      <div className="mb-4 flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-card">
        {tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? "bg-gold-grad text-brown-deep" : "hover:bg-secondary"}`}>{t === "all" ? "كل الطلبات" : statusLabels[t]} ({t === "all" ? orders.length : orders.filter((o) => o.status === t).length})</button>)}
      </div>
      <div className="relative mb-4"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث برقم الطلب أو اسم العميل..." className={`${inputCls} w-full pl-10`} /><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /></div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className={tableCls}>
          <thead><tr><th>رقم الطلب</th><th>العميل</th><th>القيمة</th><th>طريقة الدفع</th><th>الفرع</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead>
          <tbody>{list.map((o) => (
            <tr key={o.id}><td className="font-bold">#{o.id}</td><td>{o.customer}</td><td className="font-bold">{fmt(o.total)} ج.م</td><td>{paymentLabels[o.payment]}</td><td>{o.branch}</td><td><StatusBadge s={o.status} /></td><td>{time(o.createdAt)}</td>
              <td><button aria-label={`عرض الطلب ${o.id}`} onClick={() => setView(o)} className="flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-secondary"><Eye className="h-4 w-4" /></button></td></tr>
          ))}</tbody>
        </table>
        {list.length === 0 && <p className="p-8 text-center text-muted-foreground">لا توجد طلبات</p>}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm"><button aria-label="السابق" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card"><ChevronRight className="h-4 w-4" /></button><span className="rounded-lg bg-gold-grad px-3 py-1.5 font-bold">1</span><button aria-label="التالي" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card"><ChevronLeft className="h-4 w-4" /></button></div>
        <Button variant="gold" className="h-11 px-6" onClick={() => toast("استخدم المتجر لإضافة طلب جديد أو سجّل طلباً هاتفياً من هنا قريباً")}><Plus /> إضافة طلب</Button>
      </div>
      {current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setView(null)}>
          <div role="dialog" aria-label={`تفاصيل الطلب ${current.id}`} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-card" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">طلب #{current.id}</h2><button aria-label="إغلاق" onClick={() => setView(null)}><X /></button></div>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-muted-foreground">العميل</dt><dd>{current.customer} — <span dir="ltr">{current.phone}</span></dd>
              <dt className="text-muted-foreground">العنوان</dt><dd>{current.governorate}، {current.area}، {current.address}</dd>
              <dt className="text-muted-foreground">الفرع</dt><dd>{current.branch}</dd>
              <dt className="text-muted-foreground">المصدر</dt><dd>{sourceLabels[current.source]}</dd>
              <dt className="text-muted-foreground">الدفع</dt><dd>{paymentLabels[current.payment]}</dd>
            </dl>
            <ul className="my-4 divide-y divide-border rounded-xl border border-border">{current.items.map((i, k) => <li key={k} className="flex justify-between p-2 text-sm"><span>{i.name} ({i.variant}) × {i.qty}</span><b>{fmt(i.unitPrice * i.qty)} ج.م</b></li>)}</ul>
            <p className="mb-4 flex justify-between font-extrabold"><span>الإجمالي</span><span>{fmt(current.total)} ج.م</span></p>
            <label className="mb-1 block text-sm font-bold">تغيير الحالة</label>
            <select value={current.status} onChange={(e) => { setOrderStatus(current.id, e.target.value as OrderStatus); toast.success("تم تحديث حالة الطلب"); }} className={`${inputCls} w-full rounded-xl`}>
              {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <h3 className="mb-2 mt-4 text-sm font-bold">سجل التغييرات</h3>
            <ul className="space-y-1 text-xs text-muted-foreground">{current.history.map((h, i) => <li key={i}>{new Date(h.at).toLocaleString("ar-EG")} — {statusLabels[h.status]} — بواسطة {h.by}</li>)}</ul>
          </div>
        </div>
      )}
    </>
  );
}
