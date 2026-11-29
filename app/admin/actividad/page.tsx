import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, tableWrapClass } from "@/components/admin-ui";
import { AuditList } from "@/components/audit-list";
import { Skeleton } from "@/components/ui";
import { listAuditLog } from "@/lib/admin/audit";

export const metadata: Metadata = { title: "Actividad" };

export default function ActivityPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Actividad" description="Los últimos cambios hechos desde la administración: subastas, lotes, fotos y postores." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Activity />
      </Suspense>
    </div>
  );
}

async function Activity() {
  return (
    <div className={`@container ${tableWrapClass}`}>
      <AuditList entries={await listAuditLog()} />
    </div>
  );
}
