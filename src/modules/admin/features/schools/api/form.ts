import { z } from "zod";
import { SCHOOL_NAME_MAX, SCHOOL_STAFF_ROLES, type CreateSchoolInput, type InviteSchoolMemberInput } from "./types";

// Same rules as the backend DTOs (CreateSchoolDto, InviteSchoolMemberDto), so most mistakes are caught
// before the request.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MEMBER_LIMITS = { name: 120, email: 254 } as const;

export const createSchoolFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the school's name.")
    .max(SCHOOL_NAME_MAX, `Name must be ${SCHOOL_NAME_MAX} characters or fewer.`),
});
export type CreateSchoolFormValues = z.input<typeof createSchoolFormSchema>;
export type CreateSchoolFieldErrors = Partial<Record<keyof CreateSchoolFormValues, string>>;
export const emptyCreateSchoolForm: CreateSchoolFormValues = { name: "" };

export type CreateSchoolParse =
  | { ok: true; input: CreateSchoolInput }
  | { ok: false; errors: CreateSchoolFieldErrors };

export function parseCreateSchoolForm(values: CreateSchoolFormValues): CreateSchoolParse {
  const result = createSchoolFormSchema.safeParse(values);
  if (!result.success) {
    const errors: CreateSchoolFieldErrors = {};
    for (const issue of result.error.issues) errors.name ??= issue.message;
    return { ok: false, errors };
  }
  return { ok: true, input: result.data };
}

/** The role field starts blank (no role pre-selected), so it is plain `string` rather than the enum itself. */
export interface InviteMemberFormValues {
  name: string;
  email: string;
  role: string;
}
export type InviteMemberFieldErrors = Partial<Record<keyof InviteMemberFormValues, string>>;
export const emptyInviteMemberForm: InviteMemberFormValues = { name: "", email: "", role: "" };

const isSchoolStaffRole = (value: string): value is (typeof SCHOOL_STAFF_ROLES)[number] =>
  (SCHOOL_STAFF_ROLES as readonly string[]).includes(value);

export const inviteMemberFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter their name.")
    .max(MEMBER_LIMITS.name, `Name must be ${MEMBER_LIMITS.name} characters or fewer.`),
  email: z
    .string()
    .trim()
    .min(1, "Enter an email address.")
    .max(MEMBER_LIMITS.email, `Email must be ${MEMBER_LIMITS.email} characters or fewer.`)
    .refine((value) => EMAIL_PATTERN.test(value), "Enter a valid email address."),
  role: z.string().refine(isSchoolStaffRole, "Choose a role."),
});

export type InviteMemberParse =
  | { ok: true; input: InviteSchoolMemberInput }
  | { ok: false; errors: InviteMemberFieldErrors };

export function parseInviteMemberForm(values: InviteMemberFormValues): InviteMemberParse {
  const result = inviteMemberFormSchema.safeParse(values);
  if (!result.success) {
    const errors: InviteMemberFieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof InviteMemberFormValues;
      errors[key] ??= issue.message;
    }
    return { ok: false, errors };
  }
  return { ok: true, input: result.data };
}
