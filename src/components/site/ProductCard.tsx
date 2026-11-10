import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Price, QtyStepper } from "./Shared";

export function ProductCard({ p, withQty = false }: { p: Product; withQty?: boolean }) {
  const { addToCart, favorites, toggleFavorite } = useStore();
  const [qty, setQty] = useState(1);
  const fav = favorites.includes(p.id);
  const out = p.stock <= 0;
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="relative aspect-[5/3] overflow-hidden">
        <Link to="/products/$id" params={{ id: p.id }}>
          <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </Link>
        <button onClick={() => toggleFavorite(p.id)} aria-label={fav ? "إزالة من المفضلة" : "إضافة للمفضلة"} aria-pressed={fav}
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-brown shadow">
          <Heart className={`h-5 w-5 ${fav ? "fill-destructive text-destructive" : ""}`} />
        </button>
        {out && <span className="absolute bottom-2 right-2 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground">نفد المخزون</span>}
      </div>
      <div className="flex flex-1 flex-col items-center gap-1 p-3 text-center">
        <Link to="/products/$id" params={{ id: p.id }} className="text-lg font-extrabold hover:text-gold">{p.name}</Link>
        <span className="text-sm text-muted-foreground">{p.unit}</span>
        <Price value={p.price} className="text-xl" />
        {withQty && <QtyStepper value={qty} onChange={setQty} />}
        <Button variant="gold" size="sm" className="mt-2 w-4/5" disabled={out}
          onClick={() => { addToCart({ productId: p.id, name: p.name, image: p.image, variant: p.unit, unitPrice: p.price, qty }); toast.success(`تمت إضافة ${p.name} إلى السلة`); setQty(1); }}>
          <ShoppingCart /> {out ? "غير متوفر" : "أضف إلى السلة"}
        </Button>
      </div>
    </div>
  );
}
