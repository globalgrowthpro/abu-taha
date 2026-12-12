import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { PageHead, StockBadge, tableCls } from "@/components/admin/ui";
import { categories, fmt, isProductApplicationVisible, isProductVisible } from "@/lib/data";
import { CreateRecord, RecordActions, RecordArchive } from "@/components/admin/RecordControls";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/products")({
  head: () => ({ meta: [
    { title: "إدارة المنتجات | أبو طه" },
    { name: "description", content: "إدارة منتجات أبو طه وأسعارها وظهورها في المتجر." },
    { property: "og:title", content: "إدارة المنتجات | أبو طه" },
    { property: "og:description", content: "إدارة المنتجات وأسعارها وظهورها في المتجر." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminProducts,
});

function AdminProducts() {
  const { products, updateProduct, cloud } = useStore();
  return (
    <>
      <PageHead title="إدارة المنتجات"><CreateRecord kind="products" /></PageHead>
      <p className="mb-4 text-sm text-muted-foreground">الظهور في التطبيق مستقل عن المتجر. يُحفظ هذا الإعداد لتطبيق مستقبلي، ولن يؤثر على تطبيق منفصل حتى يتم ربطه.</p>
      <RecordArchive kind="products" />
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className={tableCls}>
          <thead><tr><th>المنتج</th><th>القسم</th><th>السعر (ج.م)</th><th>الكمية</th><th>الحالة</th><th>الظهور في المتجر</th><th>الظهور في التطبيق</th><th>الإجراءات</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id}><td><div className="flex items-center gap-3"><img src={p.image} alt="" className="h-11 w-14 rounded-lg object-cover" /><b>{p.name}</b></div></td><td>{categories.find((c) => c.id === p.category)?.name}</td>
              <td><input type="number" min={1} aria-label={`سعر ${p.name}`} key={p.price} defaultValue={p.price} onBlur={async (e) => { const v = Number(e.target.value); if (v > 0 && v !== p.price) { try { await updateProduct(p.id, { price: v }); toast.success(`تم تحديث سعر ${p.name} إلى ${fmt(v)} ج.م`); } catch { /* reported by mutation */ } } }} className="h-9 w-24 rounded-lg border border-border px-2 font-bold" /></td>
              <td>{p.stock}</td><td><StockBadge stock={p.stock} min={p.minStock} /></td>
              <td><div className="flex min-h-11 items-center gap-3"><Switch dir="ltr" aria-label={`إظهار ${p.name} في المتجر`} disabled={cloud.saving} checked={isProductVisible(p)} onCheckedChange={async (visible) => { try { await updateProduct(p.id, { visible }); toast.success(visible ? `تم إظهار ${p.name} في المتجر` : `تم إخفاء ${p.name} من المتجر`); } catch { /* reported by mutation */ } }} /><span className={`whitespace-nowrap text-xs font-bold ${isProductVisible(p) ? "text-success" : "text-muted-foreground"}`}>{isProductVisible(p) ? "ظاهر" : "مخفي"}</span></div></td>
              <td><div className="flex min-h-11 items-center gap-3"><Switch dir="ltr" aria-label={`إظهار ${p.name} في التطبيق`} disabled={cloud.saving} checked={isProductApplicationVisible(p)} onCheckedChange={async (applicationVisible) => { try { await updateProduct(p.id, { applicationVisible }); toast.success(`تم حفظ إعداد ${p.name}: ${applicationVisible ? "ظاهر" : "مخفي"} في التطبيق المستقبلي`); } catch { /* reported by mutation */ } }} /><span className={`whitespace-nowrap text-xs font-bold ${isProductApplicationVisible(p) ? "text-success" : "text-muted-foreground"}`}>{isProductApplicationVisible(p) ? "ظاهر" : "مخفي"}</span></div></td><td><RecordActions kind="products" record={p} /></td></tr>
          ))}</tbody>
        </table>
      </div>
      {!products.length && <p className="p-8 text-center text-muted-foreground">لا توجد منتجات</p>}
    </>
  );
}
