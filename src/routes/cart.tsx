import { createFileRoute, Link } from "@tanstack/react-router";
import { Banknote, Check, CheckCircle2, CreditCard, Lock, MapPin, ShoppingBag, Trash2, User, Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Price, QtyStepper } from "@/components/site/Shared";
import { applyCoupon, branches, DELIVERY_FEE, type Order } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "السلة وإتمام الطلب | أبو طه للحلويات" },
      { name: "description", content: "راجع سلتك وأكمل طلبك من أبو طه للحلويات بخطوات بسيطة." },
      { property: "og:title", content: "إتمام الطلب | أبو طه" },
      { property: "og:description", content: "أكمل طلبك من أبو طه بخطوات بسيطة." },
    ],
  }),
  component: CartPage,
});

const steps = ["السلة", "بيانات الطلب", "الدفع", "تأكيد الطلب"];
const field = "h-11 w-full rounded-xl border border-border bg-card px-4 text-sm outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive";

function CartPage() {
  const { cart, setQty, removeFromCart, placeOrder } = useStore();
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponErr, setCouponErr] = useState("");
  const [payment, setPayment] = useState<Order["payment"]>("cod");
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "email" | "governorate" | "area" | "address", string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);
  const discount = coupon ? applyCoupon(coupon.code, subtotal) : null;
  const disc = discount && discount.ok ? discount.discount : 0;
  const delivery = cart.length ? DELIVERY_FEE : 0;
  const total = subtotal + delivery - disc;

  const tryCoupon = () => {
    const r = applyCoupon(code, subtotal);
    if (r.ok) { setCoupon({ code: r.coupon.code, discount: r.discount }); setCouponErr(""); } else { setCoupon(null); setCouponErr(r.error); }
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const errs: Partial<Record<"name" | "phone" | "email" | "governorate" | "area" | "address", string>> = {};
    if (v("name").length < 3) errs.name = "يرجى إدخال الاسم بالكامل";
    if (!/^\+?[0-9\s]{10,15}$/.test(v("phone"))) errs.phone = "رقم الهاتف غير صحيح";
    if (v("email") && !/^\S+@\S+\.\S+$/.test(v("email"))) errs.email = "البريد الإلكتروني غير صحيح";
    if (!v("governorate")) errs.governorate = "اختر المحافظة";
    if (!v("area")) errs.area = "اختر المنطقة";
    if (v("address").length < 5) errs.address = "يرجى إدخال العنوان بالتفصيل";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    setStep(2);
    setTimeout(() => {
      const o = placeOrder({
        customer: v("name"), phone: v("phone"), email: v("email"), governorate: v("governorate"), area: v("area"), address: v("address"),
        branch: branches.find((b) => b.id === v("branch"))?.name ?? "", payment,
        items: cart.map(({ key: _k, ...c }) => c), subtotal, delivery, discount: disc, total, source: "website",
      });
      setOrder(o); setStep(3); setSubmitting(false);
      window.scrollTo({ top: 0 });
    }, 700);
  };

  if (step === 3 && order) {
    return (
      <div className="container-site py-8"><Stepper step={4} />
        <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
          <h1 className="mt-4 text-2xl font-extrabold">تم تأكيد طلبك بنجاح</h1>
          <p className="mt-2 text-muted-foreground">رقم الطلب</p>
          <p className="text-3xl font-extrabold text-gold">#{order.id}</p>
          <p className="mt-2 text-sm">الحالة: <b>جديد</b> — سنتواصل معك قريباً لتأكيد الطلب.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="brown" className="h-11 flex-1"><Link to="/orders/$id" params={{ id: order.id }}>تتبع الطلب</Link></Button>
            <Button asChild variant="cream" className="h-11 flex-1"><Link to="/products" search={{ q: undefined, cat: undefined }}>متابعة التسوق</Link></Button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart.length) {
    return (
      <div className="container-site py-8"><Stepper step={1} />
        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-10 text-center shadow-card">
          <ShoppingBag className="mx-auto h-14 w-14 text-gold" />
          <h1 className="mt-4 text-xl font-extrabold">سلتك فارغة</h1>
          <p className="mt-1 text-muted-foreground">أضف بعض الحلويات اللذيذة للبدء.</p>
          <Button asChild variant="gold" className="mt-5 h-11 px-8"><Link to="/products" search={{ q: undefined, cat: undefined }}>تسوق الآن</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-site py-8">
      <Stepper step={step + 1} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          {step === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h2 className="mb-4 text-xl font-extrabold">سلة التسوق</h2>
              <ul className="divide-y divide-border">
                {cart.map((c) => (
                  <li key={c.key} className="flex flex-wrap items-center gap-4 py-4">
                    <img src={c.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                    <div className="min-w-32 flex-1"><div className="font-extrabold">{c.name}</div><div className="text-sm text-muted-foreground">{c.variant}</div><Price value={c.unitPrice} className="text-sm" /></div>
                    <QtyStepper value={c.qty} onChange={(n) => setQty(c.key, n)} />
                    <Price value={c.unitPrice * c.qty} className="w-24 text-left" />
                    <button aria-label={`حذف ${c.name}`} onClick={() => removeFromCart(c.key)} className="flex h-11 w-11 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"><Trash2 className="h-5 w-5" /></button>
                  </li>
                ))}
              </ul>
              <Button variant="brown" className="mt-4 h-12 w-full text-base" onClick={() => setStep(1)}>متابعة إلى بيانات الطلب</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <Card icon={<User />} title="بيانات العميل">
                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="الاسم بالكامل" err={errors.name}><input name="name" placeholder="أدخل اسمك بالكامل" aria-invalid={!!errors.name} className={field} /></F>
                  <F label="رقم الهاتف" err={errors.phone}><input name="phone" type="tel" dir="ltr" placeholder="+20 100 000 0000" aria-invalid={!!errors.phone} className={`${field} text-right`} /></F>
                  <F label="البريد الإلكتروني (اختياري)" err={errors.email} full><input name="email" type="email" dir="ltr" placeholder="example@email.com" aria-invalid={!!errors.email} className={`${field} text-right`} /></F>
                </div>
              </Card>
              <Card icon={<MapPin />} title="بيانات التوصيل">
                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="المحافظة" err={errors.governorate}><select name="governorate" aria-invalid={!!errors.governorate} className={field} defaultValue=""><option value="" disabled>اختر المحافظة</option><option>القاهرة</option><option>الجيزة</option></select></F>
                  <F label="المنطقة" err={errors.area}><select name="area" aria-invalid={!!errors.area} className={field} defaultValue=""><option value="" disabled>اختر المنطقة</option>{["التحرير", "مدينة نصر", "مصر الجديدة", "الدقي", "المهندسين", "الهرم"].map((a) => <option key={a}>{a}</option>)}</select></F>
                  <F label="العنوان بالتفصيل" err={errors.address} full><input name="address" placeholder="الشارع، رقم المبنى، الدور، الشقة" aria-invalid={!!errors.address} className={field} /></F>
                  <F label="الفرع"><select name="branch" className={field}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
                  <F label="موعد التوصيل"><select name="slot" className={field}><option>في أقرب وقت</option><option>12:00 - 3:00 م</option><option>3:00 - 6:00 م</option><option>6:00 - 9:00 م</option></select></F>
                  <F label="ملاحظات إضافية (اختياري)" full><textarea name="notes" rows={3} placeholder="أي ملاحظات خاصة بالطلب أو التوصيل" className={`${field} h-auto py-3`} /></F>
                </div>
              </Card>
              <Card icon={<CreditCard />} title="طريقة الدفع">
                <div className="grid gap-3 sm:grid-cols-3">
                  {([["cod", "الدفع عند الاستلام", "ادفع نقداً عند استلام الطلب", Banknote], ["card", "بطاقة بنكية", "Visa / Mastercard", CreditCard], ["wallet", "محفظة إلكترونية", "فودافون كاش، أورانج كاش...", Wallet]] as const).map(([id, t, s, I]) => (
                    <label key={id} className={`relative flex cursor-pointer flex-col items-center rounded-xl border-2 p-4 text-center ${payment === id ? "border-gold bg-secondary" : "border-border bg-card"}`}>
                      <input type="radio" name="payment" className="sr-only" checked={payment === id} onChange={() => setPayment(id)} />
                      {payment === id && <Check className="absolute right-2 top-2 h-5 w-5 rounded-full bg-gold p-0.5 text-brown-deep" />}
                      <I className="h-8 w-8 text-gold" /><b className="mt-2">{t}</b><span className="text-xs text-muted-foreground">{s}</span>
                    </label>
                  ))}
                </div>
                {payment !== "cod" && <p className="mt-3 text-xs text-muted-foreground">سيتم تحويلك لبوابة الدفع الآمنة — لا نقوم بتخزين بيانات البطاقة.</p>}
              </Card>
              <Button type="submit" variant="brown" disabled={submitting} className="h-14 w-full text-lg"><Lock /> {submitting ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}</Button>
              <button type="button" onClick={() => setStep(0)} className="w-full text-sm text-muted-foreground underline">العودة إلى السلة</button>
            </form>
          )}
        </div>
        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-card lg:sticky lg:top-32">
          <h2 className="mb-3 text-xl font-extrabold">ملخص الطلب</h2>
          <ul className="space-y-3">{cart.map((c) => (
            <li key={c.key} className="flex items-center gap-3"><img src={c.image} alt="" className="h-14 w-14 rounded-lg object-cover" /><div className="flex-1 text-sm"><b>{c.name}</b><div className="text-muted-foreground">{c.variant}</div><div className="text-muted-foreground">الكمية: {c.qty}</div></div><Price value={c.unitPrice * c.qty} className="text-sm" /></li>
          ))}</ul>
          <div className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="كود الخصم" aria-label="كود الخصم" dir="ltr" className={`${field} text-right`} />
            <Button type="button" variant="cream" className="h-11 rounded-xl" onClick={tryCoupon}>تطبيق</Button>
          </div>
          {couponErr && <p role="alert" className="mt-1 text-xs text-destructive">⚠ {couponErr}</p>}
          {disc > 0 && <p className="mt-1 text-xs text-success">✓ تم تطبيق الكود {coupon?.code}</p>}
          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <Row k="المجموع الفرعي" v={subtotal} />
            <Row k="رسوم التوصيل" v={delivery} />
            {disc > 0 && <Row k="الخصم" v={-disc} />}
            <div className="flex justify-between border-t border-border pt-3 text-lg font-extrabold"><dt>الإجمالي</dt><dd><Price value={total} /></dd></div>
          </dl>
          <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><Lock className="h-3 w-3" />جميع بياناتك محمية ومشفرة</p>
        </aside>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: number }) { return <div className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd className="font-bold">{v.toLocaleString("en-US")} ج.م</dd></div>; }
function Card({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-border bg-card p-5 shadow-card"><h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold"><span className="text-gold [&_svg]:h-5 [&_svg]:w-5">{icon}</span>{title}</h2>{children}</section>;
}
function F({ label, err, full, children }: { label: string; err?: string | undefined; full?: boolean; children: React.ReactNode }) {
  return <label className={`block ${full ? "sm:col-span-2" : ""}`}><span className="mb-1.5 block text-sm font-bold">{label}</span>{children}{err && <span role="alert" className="mt-1 block text-xs text-destructive">⚠ {err}</span>}</label>;
}
function Stepper({ step }: { step: number }) {
  return (
    <ol className="mx-auto flex max-w-3xl items-center" aria-label="مراحل الطلب">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <span className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${i + 1 <= step ? "bg-gold-grad text-brown-deep" : "border border-border bg-card text-muted-foreground"}`}>{i + 1 < step ? <Check className="h-5 w-5" /> : i + 1}</span>
            <span className={`whitespace-nowrap text-xs font-bold md:text-sm ${i + 1 <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
          </div>
          {i < steps.length - 1 && <span className={`mx-2 mb-5 h-0.5 flex-1 ${i + 1 < step ? "bg-gold" : "bg-border"}`} />}
        </li>
      ))}
    </ol>
  );
}
