import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { inventorySessions } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { OfflineCounter } from "@/components/offline-counter";
import { ChevronLeft } from "lucide-react";

export default async function CampoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const [sess] = await db.select().from(inventorySessions)
    .where(and(eq(inventorySessions.id, Number(id)), eq(inventorySessions.organizationId, s.orgId)));
  if (!sess) notFound();

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 py-2">
      <div>
        <Link href={`/inventario/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {sess.name}
        </Link>
        <h1 className="text-xl font-bold">Contagem de campo (offline)</h1>
        <p className="text-sm text-muted-foreground">Funciona sem internet — as leituras sincronizam quando reconectar.</p>
      </div>
      <OfflineCounter sessionId={sess.id} />
    </div>
  );
}
