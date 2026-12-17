import { z } from "zod";

// GET /v1/admin/summary: fixed flat counts (backend get-summary DTO).
export const adminSummarySchema = z.object({
  activeParents: z.number().int().nonnegative(),
  deadJobs: z.number().int().nonnegative(),
});

export type AdminSummary = z.infer<typeof adminSummarySchema>;

export interface DashboardApi {
  getSummary(signal?: AbortSignal): Promise<AdminSummary>;
}
