import { z } from "zod";
import { cursorPageSchema, type CursorPage } from "../../../lib/pagination";

// Contract: docs/api-1.json (ChildDto, ListChildrenResponseDto).

export const childSchema = z.object({
  id: z.string(),
  // Null for a school-created child (NeuroNestle schools): no parent account is linked yet, only a
  // school-staff-managed profile (CreateSchoolChildService). `schoolId` is the other side of that.
  parentId: z.string().nullable(),
  schoolId: z.string().nullable(),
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
