import { prisma } from './prisma';

export async function audit(actorId: string | null | undefined, action: string, entity: string, entityId?: string, before?: unknown, after?: unknown) {
  await prisma.auditLog.create({ data: { actorId: actorId ?? undefined, action, entity, entityId, before: before === undefined ? undefined : JSON.stringify(before), after: after === undefined ? undefined : JSON.stringify(after) } });
}
