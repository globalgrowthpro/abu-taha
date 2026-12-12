import { createFileRoute } from "@tanstack/react-router";
import { PageHead, tableCls } from "@/components/admin/ui";
import { fmt } from "@/lib/data";

import { useStore } from "@/lib/store";
import { CreateRecord, RecordActions, RecordArchive } from "@/components/admin/RecordControls";

export const Route = createFileRoute("/admin/customers")({ head: () => ({ meta: [
  { title: "العملاء | إدارة أبو طه" },
  { name: "description", content: "إضافة وعرض وتعديل وأرشفة العملاء في متجر أبو طه." },
  { property: "og:title", content: "العملاء | إدارة أبو طه" },
  { property: "og:description", content: "إدارة العملاء في متجر أبو طه." },
  { property: "og:type", content: "website" },
  { name: "twitter:card", content: "summary" },
] }), component: () => {
  const { customers } = useStore();
  return (
  <>
    <PageHead title="العملاء"><CreateRecord kind="customers" /></PageHead>
    <RecordArchive kind="customers" />
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
      <table className={tableCls}><thead><tr><th>العميل</th><th>الهاتف</th><th>المدينة</th><th>عدد الطلبات</th><th>إجمالي الإنفاق</th><th>الإجراءات</th></tr></thead>
        <tbody>{customers.map((c) => <tr key={c.id}><td className="font-bold">{c.name}</td><td dir="ltr" className="text-right">{c.phone}</td><td>{c.city}</td><td>{c.orders}</td><td className="font-bold">{fmt(c.spent)} ج.م</td><td><RecordActions kind="customers" record={c} /></td></tr>)}</tbody></table>
    </div>
    {!customers.length && <p className="p-8 text-center text-muted-foreground">لا توجد سجلات</p>}
  </>
); } });
