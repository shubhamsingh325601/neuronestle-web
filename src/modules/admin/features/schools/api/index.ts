import { isMockFeature } from "../../../config/data-source";
import { liveSchoolApi } from "./live";
import type { SchoolApi } from "./types";

export async function getSchoolApi(): Promise<SchoolApi> {
  // The literal env test must stay inline: the bundler folds it to false in a live build and drops the import.
  if (process.env.NEXT_PUBLIC_ADMIN_DATA_SOURCE === "mock" || process.env.NEXT_PUBLIC_ADMIN_MOCK_FEATURES) {
    if (isMockFeature("schools")) return (await import("@/mocks/admin/schools")).mockSchoolApi;
  }
  return liveSchoolApi;
}
