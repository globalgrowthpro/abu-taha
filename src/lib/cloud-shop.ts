import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { recordId, validateRecord, type RecordKind, type ShopRecord, type StoredRecord } from "./shop-records";

const tables = { products: "shop_products", branches: "shop_branches", coupons: "shop_coupons", customers: "shop_customers", orders: "shop_orders" } as const;
export function useCloudShop() {
  const client = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setReady(true); } });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      void client.cancelQueries({ queryKey: ["shop"] });
      client.removeQueries({ queryKey: ["shop"] });
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [client]);
  const roles = useQuery({ queryKey: ["shop", "roles", user?.id], enabled: ready && !!user, queryFn: async () => {
    const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", user!.id);
    if (error) throw error;
    return data.map((r) => r.role);
  } });
  const isAdmin = roles.data?.includes("gm") ?? false;
  const records = useQuery({ queryKey: ["shop", "records", user?.id, isAdmin], enabled: ready && (!user || roles.isSuccess), queryFn: async () => {
    const read = async (kind: RecordKind): Promise<StoredRecord[]> => {
      if (!isAdmin && (kind === "orders" || kind === "customers")) return [];
      const { data, error } = await supabase.from(tables[kind]).select("payload,archived").order("id");
      if (error) throw error;
      return data.map((r) => ({ ...(r.payload as unknown as ShopRecord), archived: r.archived }));
    };
    const [products, branches, coupons, customers, orders] = await Promise.all([read("products"), read("branches"), read("coupons"), read("customers"), read("orders")]);
    return { products, branches, coupons, customers, orders };
  } });
  const audit = useQuery({ queryKey: ["shop", "audit", user?.id], enabled: isAdmin, queryFn: async () => {
    const { data, error } = await supabase.from("shop_audit").select("id,created_at,entity,record_id,action").order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  } });
  const mutation = useMutation({ mutationFn: async (change: { kind: RecordKind; record: ShopRecord; create?: boolean; archived?: boolean }) => {
    if (!isAdmin) throw new Error("يجب تسجيل الدخول بحساب مدير معتمد");
    const valid = validateRecord(change.kind, change.record);
    const row = { id: recordId(valid), payload: JSON.parse(JSON.stringify(valid)) as NonNullable<Json>, archived: change.archived ?? false };
    const request = change.create ? supabase.from(tables[change.kind]).insert(row) : supabase.from(tables[change.kind]).update({ payload: row.payload, archived: row.archived }).eq("id", row.id);
    const { data, error } = await request.select("id").single();
    if (error || !data) throw new Error(error?.code === "23505" ? "الكود أو المعرّف موجود بالفعل" : "تعذر حفظ التغيير. تحقق من صلاحياتك وحاول مجدداً.");
  }, onSuccess: async () => { await client.invalidateQueries({ queryKey: ["shop"] }); }, onError: (e) => toast.error(e.message) });
  return { user, isAdmin, ready: ready && (!user || !roles.isPending), records: records.data, loading: records.isPending, error: records.error ?? roles.error, audit: audit.data ?? [], saveRecord: mutation.mutateAsync, saving: mutation.isPending, retry: () => client.invalidateQueries({ queryKey: ["shop"] }) };
}
