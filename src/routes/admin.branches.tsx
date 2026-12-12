import { createFileRoute } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHead, tableCls } from "@/components/admin/ui";
import { CreateRecord, RecordActions, RecordArchive } from "@/components/admin/RecordControls";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/branches")({
  head: () => ({ meta: [
    { title: "إدارة الفروع | أبو طه" },
    { name: "description", content: "عناوين فروع أبو طه ومواعيدها وأرقام التواصل وروابط الخرائط." },
    { property: "og:title", content: "إدارة الفروع | أبو طه" },
    { property: "og:description", content: "عناوين الفروع ومواعيدها وأرقام التواصل وروابط الخرائط." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => {
  const { orders, branches } = useStore();
  return (
    <>
      <PageHead title="الفروع"><CreateRecord kind="branches" /></PageHead>
      <RecordArchive kind="branches" />
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className={tableCls}><thead><tr><th>الفرع</th><th>العنوان</th><th>المواعيد</th><th>الهاتف</th><th>رابط الخريطة</th><th>الطلبات</th><th>الإجراءات</th></tr></thead>
          <tbody>{branches.map((b) => <tr key={b.id}><td><div className="flex items-center gap-3"><img src={b.image} alt="" className="h-10 w-14 rounded-lg object-cover" /><b>{b.name}</b></div></td><td>{b.address}</td><td>{b.hours}</td><td dir="ltr" className="text-right">{b.phone}</td><td><Button asChild variant="outline" size="sm" className="h-11 whitespace-nowrap"><a href={b.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`} target="_blank" rel="noopener noreferrer" aria-label={`فتح خريطة ${b.name}`}><MapPin aria-hidden="true" /> فتح الخريطة</a></Button></td><td>{orders.filter((o) => o.branch === b.name).length}</td><td><RecordActions kind="branches" record={b} /></td></tr>)}</tbody></table>
      </div>
      {!branches.length && <p className="p-8 text-center text-muted-foreground">لا توجد فروع</p>}
    </>
  );
} });
