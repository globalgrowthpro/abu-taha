import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CategoryStrip, FeaturesStrip, SectionTitle } from "@/components/site/Shared";
import { ProductCard } from "@/components/site/ProductCard";
import { img } from "@/lib/images";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "أبو طه للحلويات | حلويات شرقية وغربية فاخرة" },
      { name: "description", content: "اطلب أشهى البقلاوة والكنافة والبسبوسة والجاتوه من أبو طه، مع توصيل سريع في القاهرة والجيزة." },
      { property: "og:title", content: "أبو طه للحلويات | طعم أصيل وجودة فاخرة" },
      { property: "og:description", content: "حلويات شرقية وغربية بأجود المكونات وتوصيل سريع." },
    ],
  }),
  component: Index,
});

function Index() {
  const { products } = useStore();
  const best = products.filter((p) => p.group === "eastern").slice(0, 4);
  return (
    <>
      <section className="relative overflow-hidden bg-brown-deep">
        <img src={img.hero} alt="تشكيلة حلويات أبو طه" className="absolute inset-y-0 left-0 h-full w-full object-cover md:w-[65%]" />
        <div className="absolute inset-0 bg-hero-fade" />
        <div className="container-site relative flex min-h-[340px] items-center py-10 md:min-h-[380px]">
          <div className="max-w-md text-center md:text-right">
            <h1 className="text-4xl font-extrabold leading-tight text-gold-light md:text-6xl">طعم أصيل<br />وجودة فاخرة</h1>
            <p className="mt-4 text-lg text-brown-foreground md:text-xl">أشهى الحلويات الشرقية والغربية<br />بأجود المكونات وبكل حب</p>
            <Button asChild variant="gold" size="lg" className="mt-6 h-12 px-12 text-lg">
              <Link to="/products" search={{ q: undefined, cat: undefined }}>تسوق الآن</Link>
            </Button>
          </div>
        </div>
        <div className="absolute -bottom-8 left-0 right-0 h-12 rounded-t-[50%] border-t-4 border-gold bg-background" />
      </section>
      <CategoryStrip />
      <section className="container-site">
        <SectionTitle>الأكثر طلباً</SectionTitle>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {best.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>
      <section className="container-site mt-10">
        <div className="relative overflow-hidden rounded-3xl border border-gold/40 bg-brown-deep">
          <img src={img.giftBox} alt="" className="absolute inset-y-0 left-0 h-full w-1/2 object-cover opacity-90" />
          <div className="absolute inset-0 bg-hero-fade" />
          <div className="relative p-8 md:p-10">
            <span className="rounded-full bg-gold-grad px-3 py-1 text-sm font-bold text-brown-deep">عروض الموسم</span>
            <h2 className="mt-3 text-3xl font-extrabold text-gold-light">خصم 100 ج.م على طلبك</h2>
            <p className="mt-1 text-brown-foreground">استخدم الكود TAHA100 للطلبات فوق 1000 ج.م</p>
            <Button asChild variant="gold" className="mt-5 h-11 px-8"><Link to="/offers">شاهد العروض</Link></Button>
          </div>
        </div>
      </section>
      <FeaturesStrip />
    </>
  );
}
