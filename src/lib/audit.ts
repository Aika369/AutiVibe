import type { Db } from "@/db/client";
import { auditLog } from "@/db/schema";
import { newId } from "./ids";

export async function audit(
  db: Db,
  actorId: string | null,
  action: string,
  entity: string,
  entityId?: string | null,
  meta?: Record<string, unknown>,
): Promise<void> {
  await db.insert(auditLog).values({ id: newId(), actorId, action, entity, entityId: entityId ?? null, meta: meta ?? null });
}
