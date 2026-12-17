import { ErrorCode } from "@/modules/admin/lib/api-errors";
import type {
  CreateSchoolInput,
  InviteSchoolMemberInput,
  School,
  SchoolApi,
  SchoolMember,
} from "@/modules/admin/features/schools/api/types";
import { delay, MOCK_LATENCY_MS, mockError } from "./_factory";

// TEMPORARY sample schools (docs/plans/0001-admin-app.md M12). Shown only when the data-source flags
// select mock data for Schools. Created schools/members live in memory until the page reloads.
const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

const seedSchools = (): School[] => [
  { id: "s-1", name: "Riverside Primary School", createdAt: ago(60), updatedAt: ago(60) },
  { id: "s-2", name: "Oakwood Primary", createdAt: ago(10), updatedAt: ago(10) },
];

const seedMembers = (): Record<string, SchoolMember[]> => ({
  "s-1": [
    { id: "sm-1", userId: "u-1", userName: "Priya Sharma", userEmail: "priya.sharma@example.com", role: "SENCO_ADMIN", createdAt: ago(60) },
    { id: "sm-2", userId: "u-2", userName: "Jordan Lee", userEmail: "jordan.lee@example.com", role: "TEACHER_TA", createdAt: ago(55) },
  ],
  "s-2": [],
});

let schools = seedSchools();
let membersBySchool = seedMembers();
let nextSchoolId = schools.length + 1;
let nextMemberId = Object.values(membersBySchool).flat().length + 1;
let nextUserId = 100;

const notFound = () => mockError(404, "SCHOOL_NOT_FOUND", "No school with that id.");

export const mockSchoolApi: SchoolApi = {
  async list(signal) {
    await delay(MOCK_LATENCY_MS, signal);
    return schools;
  },

  async create(input: CreateSchoolInput): Promise<School> {
    await delay(MOCK_LATENCY_MS);
    const now = new Date().toISOString();
    const row: School = { id: `s-${nextSchoolId++}`, name: input.name, createdAt: now, updatedAt: now };
    schools = [row, ...schools];
    membersBySchool[row.id] = [];
    return row;
  },

  async listMembers(schoolId, signal) {
    await delay(MOCK_LATENCY_MS, signal);
    if (!schools.some((s) => s.id === schoolId)) throw notFound();
    return membersBySchool[schoolId] ?? [];
  },

  async inviteMember(schoolId, input: InviteSchoolMemberInput): Promise<SchoolMember> {
    await delay(MOCK_LATENCY_MS);
    if (!schools.some((s) => s.id === schoolId)) throw notFound();

    const existing = Object.values(membersBySchool)
      .flat()
      .find((m) => m.userEmail.toLowerCase() === input.email.trim().toLowerCase());
    if (existing && existing.role !== input.role) {
      throw mockError(409, ErrorCode.RoleMismatch, "An account with this email already exists with a different role.");
    }

    const roster = membersBySchool[schoolId] ?? (membersBySchool[schoolId] = []);
    const email = input.email.trim().toLowerCase();
    if (roster.some((m) => m.userEmail.toLowerCase() === email && m.role === input.role)) {
      throw mockError(409, ErrorCode.AlreadyAMember, "This person already holds that role at this school.");
    }

    const member: SchoolMember = {
      id: `sm-${nextMemberId++}`,
      userId: existing?.userId ?? `u-${nextUserId++}`,
      userName: input.name,
      userEmail: email,
      role: input.role,
      createdAt: new Date().toISOString(),
    };
    roster.push(member);
    return member;
  },
};

/** Test hook: restore the sample rows. */
export function resetMockSchools(): void {
  schools = seedSchools();
  membersBySchool = seedMembers();
  nextSchoolId = schools.length + 1;
  nextMemberId = Object.values(membersBySchool).flat().length + 1;
  nextUserId = 100;
}
