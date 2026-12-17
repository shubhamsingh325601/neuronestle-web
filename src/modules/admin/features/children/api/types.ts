import { z } from "zod";
import { cursorPageSchema, type CursorPage } from "../../../lib/pagination";

// Contract: docs/api-1.json (ChildDto, ListChildrenResponseDto).

export const childSchema = z.object({
  id: z.string(),
  parentId: z.string(),
  name: z.string(),
  dateOfBirth: z.string(),
  preferredName: z.string().nullable(),
  gender: z.string().nullable(),
  primaryLanguage: z.string().nullable(),
  accommodations: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Child = z.infer<typeof childSchema>;

export const childPageSchema = cursorPageSchema(childSchema);

export interface ChildApi {
  list(params: { cursor?: string; limit?: number }, signal?: AbortSignal): Promise<CursorPage<Child>>;
  get(id: string, signal?: AbortSignal): Promise<Child>;
}
