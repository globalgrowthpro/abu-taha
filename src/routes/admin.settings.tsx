import { createFileRoute } from "@tanstack/react-router";
import { PageHead, Panel, tableCls } from "@/components/admin/ui";
import { DELIVERY_FEE } from "@/lib/data";
import { useStore } from "@/lib/store";
import { roleLabels } from "./admin";

export const Route = createFileRoute("/admin/settings")({ component: () => {
  const { audit } = useStore();
  return (
    <>
      <PageHead title="الإعدادات" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="المستخدمون والصلاحيات">
          <table className={tableCls}><thead><tr><th>الصلاحية</th><th>الوصول</th></tr></thead><tbody>
            <tr><td className="font-bold">{roleLabels.gm}</td><td>كل الأقسام</td></tr>
            <tr><td className="font-bold">{roleLabels.branch}</td><td>الطلبات، المخزون، العملاء، التقارير لفرعه</td></tr>
            <tr><td className="font-bold">{roleLabels.orders}</td><td>الطلبات والعملاء</td></tr>
            <tr><td className="font-bold">{roleLabels.content}</td><td>المنتجات والعروض</td></tr>
          </tbody></table>
        </Panel>
        <Panel title="إعدادات المتجر"><p className="text-sm">رسوم التوصيل: <b>{DELIVERY_FEE} ج.م</b></p><p className="mt-2 text-sm">العملة: <b>جنيه مصري (ج.م)</b></p></Panel>
        <Panel title="سجل العمليات الحساسة" className="lg:col-span-2">
          <ul className="space-y-1 text-sm">{audit.length ? audit.slice(0, 30).map((a, i) => <li key={i}>{new Date(a.at).toLocaleString("ar-EG")} — {a.action} — {a.by}</li>) : <li className="text-muted-foreground">لا توجد عمليات مسجلة بعد</li>}</ul>
        </Panel>
      </div>
    </>
  );
} });
