import { createFileRoute } from "@tanstack/react-router";
import { PageHead, Panel, tableCls } from "@/components/admin/ui";
import { DELIVERY_FEE } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { roleLabels } from "./admin";

export const Route = createFileRoute("/admin/settings")({ head: () => ({ meta: [
  { title: "الإعدادات | لوحة إدارة أبو طه" },
  { name: "description", content: "إعدادات متجر أبو طه والمستخدمون والصلاحيات وسجل العمليات." },
  { property: "og:title", content: "الإعدادات | لوحة إدارة أبو طه" },
  { property: "og:description", content: "إعدادات المتجر والمستخدمون والصلاحيات وسجل العمليات." },
  { property: "og:type", content: "website" },
  { name: "twitter:card", content: "summary" },
]}), component: () => {
  const { audit } = useStore();
  return (
    <>
      <PageHead title="الإعدادات" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="المستخدمون والصلاحيات" className="min-w-0">
          <table className={cn(tableCls, "min-w-0 table-fixed [&_th]:text-start [&_td]:align-top [&_td]:break-words [&_td]:leading-6")}><colgroup><col className="w-2/5" /><col className="w-3/5" /></colgroup><thead><tr><th scope="col">الصلاحية</th><th scope="col">الوصول</th></tr></thead><tbody>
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
