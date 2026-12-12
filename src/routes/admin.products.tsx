import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { inputCls, PageHead, StockBadge, tableCls } from "@/components/admin/ui";
import { categories, fmt, isProductApplicationVisible, isProductVisible, type CategoryId } from "@/lib/data";
import { img } from "@/lib/images";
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
  const { products, updateProduct, addProduct } = useStore();
  const [adding, setAdding] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim(); const price = Number(f.get("price")); const category = String(f.get("category")) as CategoryId;
    if (!name || !(price > 0)) { toast.error("أدخل اسم المنتج وسعراً صحيحاً"); return; }
    const western = ["western", "gateau"].includes(category);
    addProduct({ id: `p-${Date.now()}`, name, price, category, group: western ? "western" : "eastern", unit: western ? "قطعة" : "1 كجم", image: categories.find((c) => c.id === category)?.image ?? img.mixed, gallery: [categories.find((c) => c.id === category)?.image ?? img.mixed], description: String(f.get("desc") || name), rating: 5, reviews: 0, tags: ["new"], stock: Number(f.get("stock")) || 0, minStock: 10, sku: `SW-${100 + products.length}` });
    toast.success("تمت إضافة المنتج"); setAdding(false);
  };
  return (
    <>
      <PageHead title="إدارة المنتجات"><Button variant="gold" className="h-11 px-6" onClick={() => setAdding(!adding)}><Plus /> إضافة منتج</Button></PageHead>
      <p className="mb-4 text-sm text-muted-foreground">الظهور في التطبيق مستقل عن المتجر. يُحفظ هذا الإعداد لتطبيق مستقبلي، ولن يؤثر على تطبيق منفصل حتى يتم ربطه.</p>
      {adding && (
        <form onSubmit={submit} className="mb-5 grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-card md:grid-cols-5">
          <input name="name" placeholder="اسم المنتج" aria-label="اسم المنتج" className={`${inputCls} rounded-xl md:col-span-2`} />
          <input name="price" type="number" placeholder="السعر" aria-label="السعر" className={`${inputCls} rounded-xl`} />
          <input name="stock" type="number" placeholder="الكمية" aria-label="الكمية" className={`${inputCls} rounded-xl`} />
          <select name="category" aria-label="القسم" className={`${inputCls} rounded-xl`}>{categories.filter((c) => c.id !== "offers").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input name="desc" placeholder="الوصف" aria-label="الوصف" className={`${inputCls} rounded-xl md:col-span-4`} />
          <Button type="submit" variant="brown" className="h-10">حفظ</Button>
        </form>
      )}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className={tableCls}>
          <thead><tr><th>المنتج</th><th>القسم</th><th>السعر (ج.م)</th><th>الكمية</th><th>الحالة</th><th>الظهور في المتجر</th><th>الظهور في التطبيق</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id}><td><div className="flex items-center gap-3"><img src={p.image} alt="" className="h-11 w-14 rounded-lg object-cover" /><b>{p.name}</b></div></td><td>{categories.find((c) => c.id === p.category)?.name}</td>
              <td><input type="number" min={1} aria-label={`سعر ${p.name}`} defaultValue={p.price} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== p.price) { updateProduct(p.id, { price: v }); toast.success(`تم تحديث سعر ${p.name} إلى ${fmt(v)} ج.م`); } }} className="h-9 w-24 rounded-lg border border-border px-2 font-bold" /></td>
              <td>{p.stock}</td><td><StockBadge stock={p.stock} min={p.minStock} /></td>
              <td><div className="flex min-h-11 items-center gap-3"><Switch dir="ltr" aria-label={`إظهار ${p.name} في المتجر`} checked={isProductVisible(p)} onCheckedChange={(visible) => { updateProduct(p.id, { visible }); toast.success(visible ? `تم إظهار ${p.name} في المتجر` : `تم إخفاء ${p.name} من المتجر`); }} /><span className={`whitespace-nowrap text-xs font-bold ${isProductVisible(p) ? "text-success" : "text-muted-foreground"}`}>{isProductVisible(p) ? "ظاهر" : "مخفي"}</span></div></td>
              <td><div className="flex min-h-11 items-center gap-3"><Switch dir="ltr" aria-label={`إظهار ${p.name} في التطبيق`} checked={isProductApplicationVisible(p)} onCheckedChange={(applicationVisible) => { updateProduct(p.id, { applicationVisible }); toast.success(`تم حفظ إعداد ${p.name}: ${applicationVisible ? "ظاهر" : "مخفي"} في التطبيق المستقبلي`); }} /><span className={`whitespace-nowrap text-xs font-bold ${isProductApplicationVisible(p) ? "text-success" : "text-muted-foreground"}`}>{isProductApplicationVisible(p) ? "ظاهر" : "مخفي"}</span></div></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
