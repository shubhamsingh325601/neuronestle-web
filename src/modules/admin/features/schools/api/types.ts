import { z } from "zod";

// Contract: ../neuro-nest-backend src/modules/schools (NeuroNestle M1.2/M1.3, docs/rbac.md). Unlike every
// other admin list, `GET /schools` and `GET /schools/{id}/members` are plain arrays, not the cursor
// envelope: a school's roster, and the platform's school count, are both bounded by business rule.

export const schoolSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type School = z.infer<typeof schoolSchema>;

export const schoolListSchema = z.array(schoolSchema);

// Staff roles a school member can be invited as (backend INVITABLE_SCHOOL_ROLES). CHILD is school-scoped
// too, but has no account/login flow yet, so it is not offered here.
export const SCHOOL_STAFF_ROLES = ["SENCO_ADMIN", "TEACHER_TA", "COVER_STAFF", "PRACTICE_LEAD"] as const;
export type SchoolStaffRole = (typeof SCHOOL_STAFF_ROLES)[number];

export const schoolMemberSchema = z.object({
  id: z.string(),
  userId: z.string(),
  userName: z.string(),
  userEmail: z.string(),
  role: z.enum(SCHOOL_STAFF_ROLES),
  createdAt: z.string(),
});
export type SchoolMember = z.infer<typeof schoolMemberSchema>;

export const schoolMemberListSchema = z.array(schoolMemberSchema);

export const SCHOOL_NAME_MAX = 160;

export interface CreateSchoolInput {
  name: string;
}

export interface InviteSchoolMemberInput {
  name: string;
  email: string;
  role: SchoolStaffRole;
}

export interface SchoolApi {
  list(signal?: AbortSignal): Promise<School[]>;
  create(input: CreateSchoolInput): Promise<School>;
  listMembers(schoolId: string, signal?: AbortSignal): Promise<SchoolMember[]>;
  inviteMember(schoolId: string, input: InviteSchoolMemberInput): Promise<SchoolMember>;
}
