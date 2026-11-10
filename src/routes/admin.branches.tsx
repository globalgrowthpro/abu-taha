import { createFileRoute } from "@tanstack/react-router";
import { PageHead, tableCls } from "@/components/admin/ui";
import { branches } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/branches")({ component: () => {
  const { orders } = useStore();
  return (
    <>
      <PageHead title="الفروع" />
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className={tableCls}><thead><tr><th>الفرع</th><th>العنوان</th><th>المواعيد</th><th>الهاتف</th><th>الطلبات</th></tr></thead>
          <tbody>{branches.map((b) => <tr key={b.id}><td><div className="flex items-center gap-3"><img src={b.image} alt="" className="h-10 w-14 rounded-lg object-cover" /><b>{b.name}</b></div></td><td>{b.address}</td><td>{b.hours}</td><td dir="ltr" className="text-right">{b.phone}</td><td>{orders.filter((o) => o.branch === b.name).length}</td></tr>)}</tbody></table>
      </div>
    </>
  );
} });
