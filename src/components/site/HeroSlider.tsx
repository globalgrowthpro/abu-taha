import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { img } from "@/lib/images";

type Cta =
  | { kind: "products" }
  | { kind: "offers" }
  | { kind: "branches" }
  | { kind: "product"; id: string };

type Slide = {
  image: string;
  alt: string;
  title: [string, string];
  sub: [string, string];
  label: string;
  cta: string;
  link: Cta;
};

const slides: Slide[] = [
  {
    image: img.hero,
    alt: "تشكيلة حلويات أبو طه",
    title: ["طعم أصيل", "وجودة فاخرة"],
    sub: ["أشهى الحلويات الشرقية والغربية", "بأجود المكونات وبكل حب"],
    label: "الحلويات الشرقية والغربية",
    cta: "تسوق الآن",
    link: { kind: "products" },
  },
  {
    image: img.kunafaLarge,
    alt: "كنافة نابلسية بالجبنة والفستق",
    title: ["كنافة نابلسية", "بالجبنة والفستق"],
    sub: ["تُحضَّر طازجة يومياً", "وتُقدَّم ساخنة على مائدتك"],
    label: "كنافة نابلسية",
    cta: "اطلب الكنافة",
    link: { kind: "product", id: "kunafa-nabulsi" },
  },
  {
    image: img.giftBox,
    alt: "علبة هدايا حلويات أبو طه",
    title: ["عروض الموسم", "خصم 100 ج.م"],
    sub: ["استخدم الكود TAHA100", "للطلبات فوق 1000 ج.م"],
    label: "عروض الموسم",
    cta: "شاهد العروض",
    link: { kind: "offers" },
  },
  {
    image: img.store1,
    alt: "أحد فروع أبو طه للحلويات",
    title: ["فروع في القاهرة", "والجيزة"],
    sub: ["3 فروع في القاهرة وفرعان في الجيزة", "ونوصّلك لأقرب فرع"],
    label: "فروع أبو طه",
    cta: "شاهد الفروع",
    link: { kind: "branches" },
  },
];

function SlideCta({ slide }: { slide: Slide }) {
  const cls = "mt-6 h-12 px-12 text-lg";
  if (slide.link.kind === "product") {
    return (
      <Button asChild variant="gold" size="lg" className={cls}>
        <Link to="/products/$id" params={{ id: slide.link.id }}>{slide.cta}</Link>
      </Button>
    );
  }
  if (slide.link.kind === "offers") {
    return (
      <Button asChild variant="gold" size="lg" className={cls}>
        <Link to="/offers">{slide.cta}</Link>
      </Button>
    );
  }
  if (slide.link.kind === "branches") {
    return (
      <Button asChild variant="gold" size="lg" className={cls}>
        <Link to="/branches">{slide.cta}</Link>
      </Button>
    );
  }
  return (
    <Button asChild variant="gold" size="lg" className={cls}>
      <Link to="/products" search={{ q: undefined, cat: undefined }}>{slide.cta}</Link>
    </Button>
  );
}

export function HeroSlider() {
  const n = slides.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((d: number) => setI((p) => (p + d + n) % n), [n]);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((p) => (p + 1) % n), 6000);
    return () => clearInterval(t);
  }, [paused, n]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="أبرز ما قدّمه أبو طه"
      className="relative min-h-[340px] overflow-hidden bg-brown-deep md:min-h-[380px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => { const t = e.touches[0]; if (t) touchX.current = t.clientX; }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        const t = e.changedTouches[0];
        if (start == null || !t) return;
        const dx = t.clientX - start;
        if (Math.abs(dx) > 45) go(dx > 0 ? -1 : 1);
      }}
    >
      {slides.map((s, idx) => {
        const on = idx === i;
        return (
          <div
            key={s.label}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} من ${n}: ${s.label}`}
            aria-hidden={!on}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <img
              src={s.image}
              alt={s.alt}
              loading={idx === 0 ? "eager" : "lazy"}
              className="absolute inset-y-0 left-0 h-full w-full object-cover md:w-[65%]"
            />
            <div className="absolute inset-0 bg-hero-fade" />
            <div className="container-site relative flex h-full items-center py-10">
              {on && (
                <div className="max-w-md animate-hero-in text-center md:text-right">
                  <h1 className="text-4xl font-extrabold leading-tight text-gold-light md:text-6xl">
                    {s.title[0]}<br />{s.title[1]}
                  </h1>
                  <p className="mt-4 text-lg text-brown-foreground md:text-xl">
                    {s.sub[0]}<br />{s.sub[1]}
                  </p>
                  <SlideCta slide={s} />
                </div>
              )}
            </div>
          </div>
        );
      })}

      <button
        type="button"
        aria-label="الشريحة السابقة"
        onClick={() => go(-1)}
        className="absolute start-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-brown shadow-card transition hover:bg-card"
      >
        <ChevronRight />
      </button>
      <button
        type="button"
        aria-label="الشريحة التالية"
        onClick={() => go(1)}
        className="absolute end-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-brown shadow-card transition hover:bg-card"
      >
        <ChevronLeft />
      </button>

      <div className="container-site absolute inset-x-0 bottom-7 z-10 flex justify-center gap-1 md:justify-start">
        {slides.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            aria-label={`الانتقال إلى ${s.label}`}
            aria-current={idx === i}
            onClick={() => setI(idx)}
            className="flex h-11 w-6 items-center justify-center"
          >
            <span className={`h-2.5 rounded-full transition-all duration-300 ${idx === i ? "w-6 bg-gold" : "w-2.5 bg-brown-foreground/40 hover:bg-brown-foreground/70"}`} />
          </button>
        ))}
      </div>

      <div className="absolute -bottom-8 left-0 right-0 h-12 rounded-t-[50%] border-t-4 border-gold bg-background" />
    </section>
  );
}
