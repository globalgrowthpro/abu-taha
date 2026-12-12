import { useState, type FormEvent } from "react";
import { Archive, Eye, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { inputCls } from "./ui";
import { categories, DELIVERY_FEE, paymentLabels, statusLabels, type Order } from "@/lib/data";
import { img } from "@/lib/images";
import { useStore } from "@/lib/store";
import { orderTotals, recordId, recordName, validateRecord, type RecordKind, type ShopRecord } from "@/lib/shop-records";

type Field = { key: string; label: string; type?: "number" | "date" | "url" | "textarea"; options?: { value: string; label: string }[]; optional?: boolean };
const options = (values: Record<string, string>) => Object.entries(values).map(([value, label]) => ({ value, label }));
const fields: Record<RecordKind, Field[]> = {
  products: [{ key: "name", label: "اسم المنتج" }, { key: "category", label: "القسم", options: categories.map((c) => ({ value: c.id, label: c.name })) }, { key: "price", label: "السعر", type: "number" }, { key: "stock", label: "الكمية", type: "number" }, { key: "minStock", label: "الحد الأدنى", type: "number" }, { key: "sku", label: "كود المخزون" }, { key: "unit", label: "الوحدة" }, { key: "description", label: "الوصف", type: "textarea" }, { key: "image", label: "رابط الصورة", type: "url" }],
  branches: [{ key: "name", label: "اسم الفرع" }, { key: "city", label: "المدينة", options: options({ cairo: "القاهرة", giza: "الجيزة" }) }, { key: "address", label: "العنوان" }, { key: "hours", label: "المواعيد" }, { key: "phone", label: "الهاتف" }, { key: "lat", label: "خط العرض", type: "number" }, { key: "lng", label: "خط الطول", type: "number" }, { key: "mapUrl", label: "رابط الخريطة", type: "url", optional: true }, { key: "image", label: "رابط الصورة", type: "url" }],
  coupons: [{ key: "code", label: "كود الكوبون" }, { key: "title", label: "العرض" }, { key: "description", label: "الوصف", type: "textarea" }, { key: "type", label: "نوع الخصم", options: options({ fixed: "مبلغ ثابت", percent: "نسبة مئوية" }) }, { key: "value", label: "قيمة الخصم", type: "number" }, { key: "minOrder", label: "الحد الأدنى للطلب", type: "number" }, { key: "expires", label: "ينتهي في", type: "date" }, { key: "image", label: "رابط الصورة", type: "url" }],
  customers: [{ key: "name", label: "اسم العميل" }, { key: "phone", label: "الهاتف" }, { key: "city", label: "المدينة" }, { key: "orders", label: "عدد الطلبات", type: "number" }, { key: "spent", label: "إجمالي الإنفاق", type: "number" }],
  orders: [{ key: "customer", label: "اسم العميل" }, { key: "phone", label: "الهاتف" }, { key: "governorate", label: "المحافظة" }, { key: "area", label: "المنطقة" }, { key: "address", label: "العنوان" }, { key: "branch", label: "الفرع" }, { key: "payment", label: "طريقة الدفع", options: options(paymentLabels) }, { key: "status", label: "الحالة", options: options(statusLabels) }, { key: "delivery", label: "رسوم التوصيل", type: "number" }, { key: "discount", label: "الخصم", type: "number" }],
};
const titles: Record<RecordKind, string> = { products: "منتج", branches: "فرع", coupons: "كوبون", customers: "عميل", orders: "طلب" };
function defaults(kind: RecordKind): ShopRecord {
  const id = crypto.randomUUID();
  const common = { id, name: "", image: img.mixed };
  const records = {
    products: { ...common, category: "eastern", group: "eastern", price: 1, stock: 0, minStock: 10, sku: `SW-${id.slice(0, 8)}`, unit: "1 كجم", description: "", gallery: [img.mixed], rating: 5, reviews: 0, tags: ["new"], visible: true, applicationVisible: true },
    branches: { ...common, image: img.store1, city: "cairo", address: "", hours: "", phone: "", lat: 30.0444, lng: 31.2357 },
    coupons: { code: "", title: "", description: "", type: "fixed", value: 1, minOrder: 0, expires: "", image: img.giftBox },
    customers: { id, name: "", phone: "", city: "", orders: 0, spent: 0 },
    orders: { id: `M-${id.slice(0, 8)}`, customer: "", phone: "", governorate: "", area: "", address: "", branch: "", payment: "cod", items: [], subtotal: 0, delivery: DELIVERY_FEE, discount: 0, total: DELIVERY_FEE, status: "new", source: "phone", createdAt: new Date().toISOString(), history: [] },
  };
  return records[kind] as ShopRecord;
}
function valueOf(record: ShopRecord, key: string): string { const value = Object.entries(record).find(([k]) => k === key)?.[1]; return value == null ? "" : String(value); }

function RecordEditor({ kind, record, create, close }: { kind: RecordKind; record: ShopRecord; create: boolean; close: () => void }) {
  const { cloud, products, branches } = useStore();
  const [items, setItems] = useState<Order["items"]>("items" in record ? record.items : []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const patch: Record<string, unknown> = Object.fromEntries(fields[kind].map((f) => [f.key, f.type === "number" ? Number(form.get(f.key)) : String(form.get(f.key) ?? "").trim()]));
    if (!create && kind === "coupons") patch["code"] = recordId(record);
    if (kind === "coupons") patch["code"] = String(patch["code"]).toUpperCase();
    if (kind === "branches" && !patch["mapUrl"]) delete patch["mapUrl"];
    if (kind === "products") {
      patch["group"] = ["western", "gateau"].includes(String(patch["category"])) ? "western" : "eastern";
      if ("gallery" in record && patch["image"] !== record.image) patch["gallery"] = [patch["image"], ...record.gallery.slice(1)];
    }
    if (kind === "orders" && "history" in record) {
      Object.assign(patch, { items, ...orderTotals(items, Number(patch["delivery"]), Number(patch["discount"])), history: [...record.history, ...(create || patch["status"] !== record.status ? [{ status: patch["status"], at: new Date().toISOString(), by: "مدير النظام" }] : [])] });
    }
    try {
      const valid = validateRecord(kind, { ...record, ...patch });
      setBusy(true); setError("");
      await cloud.saveRecord({ kind, record: valid, create });
      toast.success(create ? "تمت الإضافة" : "تم حفظ التغييرات"); close();
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر الحفظ"); } finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    {fields[kind].map((f) => {
      const opts = kind === "orders" && f.key === "branch" ? branches.map((b) => ({ value: b.name, label: b.name })) : f.options;
      return <label key={f.key} className={`grid gap-1 text-sm font-bold ${f.type === "textarea" ? "sm:col-span-2" : ""}`}><span>{f.label}{f.optional ? " (اختياري)" : ""}</span>
        {opts ? <select name={f.key} aria-label={f.label} defaultValue={valueOf(record, f.key)} required className={`${inputCls} w-full rounded-xl`}><option value="">اختر</option>{opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : f.type === "textarea" ? <textarea name={f.key} aria-label={f.label} defaultValue={valueOf(record, f.key)} required maxLength={200} className="min-h-20 rounded-xl border border-border bg-card p-3" /> : <input name={f.key} aria-label={f.label} type={f.type ?? "text"} step={f.type === "number" ? "any" : undefined} min={f.type === "number" && !["lat", "lng"].includes(f.key) ? 0 : undefined} maxLength={f.type ? undefined : 200} defaultValue={valueOf(record, f.key)} required={!f.optional} disabled={!create && f.key === "code"} className={`${inputCls} w-full rounded-xl`} />}
      </label>;
    })}
    {kind === "orders" && <fieldset className="space-y-3 rounded-xl border border-border p-3 sm:col-span-2"><legend className="px-2 font-bold">منتجات الطلب</legend>
      <select aria-label="إضافة منتج للطلب" className={`${inputCls} w-full rounded-xl`} value="" onChange={(e) => { const p = products.find((p) => p.id === e.target.value); if (p) setItems((list) => [...list, { productId: p.id, name: p.name, image: p.image, variant: p.unit, unitPrice: p.price, qty: 1 }]); }}><option value="">إضافة منتج للطلب</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      {items.map((i, index) => <div key={index} className="grid gap-2 rounded-xl bg-secondary p-3"><b>{i.name}</b><label>الكمية<input aria-label={`كمية البند ${index + 1}`} type="number" min={1} max={99} required value={i.qty} onChange={(e) => setItems((list) => list.map((item, n) => n === index ? { ...item, qty: Number(e.target.value) } : item))} className={`${inputCls} mx-2 w-20 rounded-xl`} /></label><Button type="button" variant="outline" onClick={() => setItems((list) => list.filter((_, n) => n !== index))}>إزالة البند {index + 1}</Button></div>)}
    </fieldset>}
    {error && <p role="alert" className="break-words text-sm text-destructive sm:col-span-2">{error}</p>}
    <div className="flex gap-2 sm:col-span-2"><Button type="submit" variant="gold" disabled={busy} className="h-11">{busy ? "جارٍ الحفظ..." : "حفظ"}</Button><Button type="button" variant="outline" disabled={busy} className="h-11" onClick={close}>إلغاء</Button></div>
  </form>;
}
function RecordDetails({ kind, record }: { kind: RecordKind; record: ShopRecord }) {
  return <><dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm"><dt className="text-muted-foreground">المعرّف</dt><dd className="break-words">{recordId(record)}</dd>{fields[kind].map((f) => <div key={f.key} className="contents"><dt className="text-muted-foreground">{f.label}</dt><dd className="break-words">{(f.options?.find((o) => o.value === valueOf(record, f.key))?.label ?? valueOf(record, f.key)) || "—"}</dd></div>)}</dl>{"items" in record && <div className="mt-4 space-y-2 border-t border-border pt-4">{record.items.map((i, n) => <p key={n}>{i.name} — {i.variant} × {i.qty} — {i.unitPrice * i.qty} ج.م</p>)}<p className="font-bold">الإجمالي: {record.total} ج.م</p></div>}</>;
}
export function CreateRecord({ kind }: { kind: RecordKind }) {
  const [record, setRecord] = useState<ShopRecord | null>(null);
  return <><Button variant="gold" className="h-11" onClick={() => setRecord(defaults(kind))}><Plus /> إضافة {titles[kind]}</Button><Dialog open={!!record} onOpenChange={(open) => { if (!open) setRecord(null); }}><DialogContent dir="rtl" className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl"><DialogTitle>إضافة {titles[kind]}</DialogTitle><DialogDescription>أدخل البيانات ثم احفظها في المتجر.</DialogDescription>{record && <RecordEditor kind={kind} record={record} create close={() => setRecord(null)} />}</DialogContent></Dialog></>;
}
export function RecordActions({ kind, record }: { kind: RecordKind; record: ShopRecord }) {
  const { cloud } = useStore();
  const [mode, setMode] = useState<"view" | "edit" | "archive" | null>(null);
  const [busy, setBusy] = useState(false);
  const name = recordName(record);
  return <><div className="flex items-center gap-1">
    <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={`عرض ${name}`} onClick={() => setMode("view")}><Eye /></Button>
    <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={`تعديل ${name}`} onClick={() => setMode("edit")}><Pencil /></Button>
    <Button variant="ghost" size="icon" className="h-11 w-11 text-destructive" aria-label={`حذف ${name}`} onClick={() => setMode("archive")}><Trash2 /></Button>
  </div><Dialog open={!!mode} onOpenChange={(open) => { if (!open && !busy) setMode(null); }}><DialogContent dir="rtl" className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl"><DialogTitle>{mode === "view" ? "تفاصيل" : mode === "edit" ? "تعديل" : "تأكيد الحذف"} {name}</DialogTitle><DialogDescription>{mode === "archive" ? "سيُنقل السجل إلى الأرشيف مع الاحتفاظ بالطلبات السابقة. يمكنك استعادته لاحقاً." : "بيانات السجل"}</DialogDescription>
    {mode === "view" && <RecordDetails kind={kind} record={record} />}
    {mode === "edit" && <RecordEditor kind={kind} record={record} create={false} close={() => setMode(null)} />}
    {mode === "archive" && <div className="flex gap-2"><Button variant="destructive" disabled={busy} className="h-11" onClick={async () => { setBusy(true); try { await cloud.saveRecord({ kind, record, archived: true }); toast.success("تم نقل السجل إلى الأرشيف"); setMode(null); } catch { /* mutation reports failure */ } finally { setBusy(false); } }}>تأكيد الحذف</Button><Button variant="outline" disabled={busy} className="h-11" onClick={() => setMode(null)}>إلغاء</Button></div>}
  </DialogContent></Dialog></>;
}
export function RecordArchive({ kind }: { kind: RecordKind }) {
  const { cloud } = useStore();
  const [open, setOpen] = useState(false);
  const list = cloud.records?.[kind].filter((r) => r.archived) ?? [];
  return <><Button variant="outline" className="mb-4 h-11" onClick={() => setOpen(true)}><Archive /> الأرشيف ({list.length})</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent dir="rtl" className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl"><DialogTitle>الأرشيف</DialogTitle><DialogDescription>استعادة السجلات المحذوفة دون فقدان تاريخها.</DialogDescription>{list.length ? list.map((r) => <div key={recordId(r)} className="flex items-center justify-between gap-3 border-b border-border py-3"><span className="min-w-0 break-words">{recordName(r)}</span><Button variant="outline" className="h-11 shrink-0" disabled={cloud.saving} aria-label={`استعادة ${recordName(r)}`} onClick={async () => { try { await cloud.saveRecord({ kind, record: r, archived: false }); toast.success("تمت الاستعادة"); } catch { /* mutation reports failure */ } }}><RotateCcw /> استعادة</Button></div>) : <p className="text-muted-foreground">الأرشيف فارغ</p>}</DialogContent></Dialog></>;
}
