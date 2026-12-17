import type { UserRole } from "./api/types";

const LABELS: Record<UserRole, string> = {
  PARENT: "Parent",
  CLINICIAN: "Clinician",
  EXPERT: "Expert",
  ADMIN: "Admin",
  SENCO_ADMIN: "SENCo",
  TEACHER_TA: "Teacher/TA",
  COVER_STAFF: "Cover staff",
  CHILD: "Child",
  PRACTICE_LEAD: "Practice Lead",
  PLATFORM_ADMIN: "Platform admin",
};

export const roleLabel = (role: UserRole): string => LABELS[role];

// Naively appending "s" breaks for a mass noun ("Cover staff") and an irregular plural ("Child" -> "Children").
const PLURAL_OVERRIDES: Partial<Record<UserRole, string>> = { CHILD: "Children", COVER_STAFF: "Cover staff" };

/** The role-tab label on the Users directory, e.g. "Parents", "Cover staff", "Children". */
export const rolePluralLabel = (role: UserRole): string => PLURAL_OVERRIDES[role] ?? `${LABELS[role]}s`;
