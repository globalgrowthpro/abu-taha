import { createFileRoute } from "@tanstack/react-router";
import { PageHead, tableCls } from "@/components/admin/ui";
import { customers, fmt } from "@/lib/data";

export const Route = createFileRoute("/admin/customers")({ component: () => (
  <>
    <PageHead title="العملاء" />
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
      <table className={tableCls}><thead><tr><th>العميل</th><th>الهاتف</th><th>المدينة</th><th>عدد الطلبات</th><th>إجمالي الإنفاق</th></tr></thead>
        <tbody>{customers.map((c) => <tr key={c.id}><td className="font-bold">{c.name}</td><td dir="ltr" className="text-right">{c.phone}</td><td>{c.city}</td><td>{c.orders}</td><td className="font-bold">{fmt(c.spent)} ج.م</td></tr>)}</tbody></table>
    </div>
  </>
) });
