import { accountSetupCallbackUrl } from "../../../lib/callback-url";
import { apiClient } from "../../../lib/api-client";
import { schoolListSchema, schoolMemberListSchema, schoolMemberSchema, schoolSchema, type SchoolApi } from "./types";

export const liveSchoolApi: SchoolApi = {
  list: (signal) => apiClient.get("schools", { schema: schoolListSchema, signal }),
  create: (input) => apiClient.post("schools", { body: input, schema: schoolSchema }),
  listMembers: (schoolId, signal) =>
    apiClient.get(`schools/${encodeURIComponent(schoolId)}/members`, { schema: schoolMemberListSchema, signal }),
  inviteMember: (schoolId, input) =>
    apiClient.post(`schools/${encodeURIComponent(schoolId)}/members/invite`, {
      body: { ...input, callbackUrl: accountSetupCallbackUrl() },
      schema: schoolMemberSchema,
    }),
};
