import type { AdminSummary, DashboardApi } from "@/modules/admin/features/dashboard/api/types";
import { MOCK_LATENCY_MS, delay } from "./_factory";

// TEMPORARY sample numbers (plan 0001 §18). Shown only when the data-source flags select mock data for the
// Dashboard; the MockDataChip is lit whenever that is so.
let summary: AdminSummary = {
  activeParents: 48,
  deadJobs: 0,
};

export const mockDashboardApi: DashboardApi = {
  async getSummary(signal) {
    await delay(MOCK_LATENCY_MS, signal);
    return { ...summary };
  },
};

/** Test hook: replace the sample numbers. */
export function setMockSummary(next: AdminSummary): void {
  summary = next;
}
