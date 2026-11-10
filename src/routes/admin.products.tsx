import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { inputCls, PageHead, StockBadge, tableCls } from "@/components/admin/ui";
import { categories, fmt, type CategoryId } from "@/lib/data";
import { img } from "@/lib/images";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/products")({ component: AdminProducts });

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
          <thead><tr><th>المنتج</th><th>القسم</th><th>السعر (ج.م)</th><th>الكمية</th><th>الحالة</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id}><td><div className="flex items-center gap-3"><img src={p.image} alt="" className="h-11 w-14 rounded-lg object-cover" /><b>{p.name}</b></div></td><td>{categories.find((c) => c.id === p.category)?.name}</td>
              <td><input type="number" min={1} aria-label={`سعر ${p.name}`} defaultValue={p.price} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== p.price) { updateProduct(p.id, { price: v }); toast.success(`تم تحديث سعر ${p.name} إلى ${fmt(v)} ج.م`); } }} className="h-9 w-24 rounded-lg border border-border px-2 font-bold" /></td>
              <td>{p.stock}</td><td><StockBadge stock={p.stock} min={p.minStock} /></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
