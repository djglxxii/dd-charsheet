import type { SessionState } from "@/domain/models/session";
import { createDefaultSessionState } from "@/domain/models/session";
import { db } from "@/lib/db";

export async function getSession(
  characterId: string
): Promise<SessionState | undefined> {
  return db.sessions.get(characterId);
}

export async function saveSession(session: SessionState): Promise<void> {
  await db.sessions.put({ ...session, updatedAt: Date.now() });
}

export async function deleteSession(characterId: string): Promise<void> {
  await db.sessions.delete(characterId);
}

export function createDefaultSession(
  characterId: string,
  maxHp: number
): SessionState {
  return createDefaultSessionState(characterId, maxHp);
}
