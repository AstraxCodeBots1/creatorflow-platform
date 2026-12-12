import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { creations, posts } from "@/db/schema";
import type { CreationContent, CreationDTO, CreationType, PlatformId, PostDTO, PostStatus } from "@/lib/domain";

type CreationRow = typeof creations.$inferSelect;
type PostRow = typeof posts.$inferSelect;

export function toCreationDTO(r: CreationRow): CreationDTO {
  return {
    id: r.id,
    type: r.type as CreationType,
    title: r.title,
    platform: r.platform as PlatformId,
    category: r.category,
    content: r.content as CreationContent,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export function toPostDTO(r: PostRow): PostDTO {
  return {
    id: r.id,
    title: r.title,
    platform: r.platform as PlatformId,
    status: r.status as PostStatus,
    scheduledDate: r.scheduledDate,
    notes: r.notes,
    creationId: r.creationId,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

// Plafonds de sécurité : évite de charger des volumes illimités dans une page.
export async function listCreations(userId: string, limit = 500): Promise<CreationDTO[]> {
  const rows = await db
    .select()
    .from(creations)
    .where(eq(creations.userId, userId))
    .orderBy(desc(creations.createdAt))
    .limit(limit);
  return rows.map(toCreationDTO);
}

export async function listPosts(userId: string, limit = 1000): Promise<PostDTO[]> {
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt))
    .limit(limit);
  return rows.map(toPostDTO);
}
