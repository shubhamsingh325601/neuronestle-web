import { describe, expect, it, vi } from "vitest";
import { ErrorCode } from "../../../lib/api-errors";
import { emptyCreateSchoolForm, emptyInviteMemberForm, parseCreateSchoolForm, parseInviteMemberForm } from "./form";

const holder = vi.hoisted(() => ({ fetchImpl: undefined as undefined | typeof fetch }));
vi.mock("../../../lib/api-client", async () => {
  const actual = await vi.importActual<typeof import("../../../lib/api-client")>("../../../lib/api-client");
  return { apiClient: actual.createApiClient({ fetchImpl: (...args) => holder.fetchImpl!(...args) }) };
});
import { liveSchoolApi } from "./live";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const school = { id: "s1", name: "Riverside Primary School", createdAt: "2026-10-10T00:00:00.000Z", updatedAt: "2026-10-10T00:00:00.000Z" };
const member = { id: "sm1", userId: "u1", userName: "Jordan Lee", userEmail: "jordan.lee@example.com", role: "TEACHER_TA", createdAt: "2026-10-10T00:00:00.000Z" };

describe("liveSchoolApi", () => {
  it("lists schools from the plain array (no cursor envelope)", async () => {
    const fetchImpl = vi.fn(async () => json(200, [school]));
    holder.fetchImpl = fetchImpl;
    const rows = await liveSchoolApi.list();
    expect(rows).toEqual([school]);
    expect(String((fetchImpl.mock.calls[0] as unknown[])[0])).toContain("/schools");
  });

  it("rejects a row with an unknown shape", async () => {
    holder.fetchImpl = async () => json(200, [{ ...school, name: undefined }]);
    await expect(liveSchoolApi.list()).rejects.toMatchObject({ code: ErrorCode.BadResponse });
  });

  it("creates a school and parses the 201 row", async () => {
    const fetchImpl = vi.fn(async () => json(201, school));
    holder.fetchImpl = fetchImpl;
    const created = await liveSchoolApi.create({ name: "Riverside Primary School" });
    expect(created.name).toBe("Riverside Primary School");
    const init = (fetchImpl.mock.calls[0] as unknown[])[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ name: "Riverside Primary School" });
  });

  it("lists a school's members from the plain array", async () => {
    const fetchImpl = vi.fn(async () => json(200, [member]));
    holder.fetchImpl = fetchImpl;
    const rows = await liveSchoolApi.listMembers("s1");
    expect(rows).toEqual([member]);
    expect(String((fetchImpl.mock.calls[0] as unknown[])[0])).toContain("/schools/s1/members");
  });

  it("invites a member and surfaces ROLE_MISMATCH / ALREADY_A_MEMBER by code", async () => {
    const fetchImpl = vi.fn(async () => json(201, member));
    holder.fetchImpl = fetchImpl;
    const created = await liveSchoolApi.inviteMember("s1", { name: "Jordan Lee", email: "jordan.lee@example.com", role: "TEACHER_TA" });
    expect(created.role).toBe("TEACHER_TA");
    expect(String((fetchImpl.mock.calls[0] as unknown[])[0])).toContain("/schools/s1/members/invite");

    holder.fetchImpl = async () => json(409, { code: ErrorCode.RoleMismatch });
    await expect(
      liveSchoolApi.inviteMember("s1", { name: "x", email: "a@b.co", role: "TEACHER_TA" }),
    ).rejects.toMatchObject({ code: ErrorCode.RoleMismatch });

    holder.fetchImpl = async () => json(409, { code: ErrorCode.AlreadyAMember });
    await expect(
      liveSchoolApi.inviteMember("s1", { name: "x", email: "a@b.co", role: "TEACHER_TA" }),
    ).rejects.toMatchObject({ code: ErrorCode.AlreadyAMember });
  });
});

describe("parseCreateSchoolForm", () => {
  it("trims the name", () => {
    expect(parseCreateSchoolForm({ name: "  Riverside Primary School  " })).toEqual({
      ok: true,
      input: { name: "Riverside Primary School" },
    });
  });

  it("requires a non-blank name", () => {
    const result = parseCreateSchoolForm(emptyCreateSchoolForm);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.name).toMatch(/name/i);
  });
});

describe("parseInviteMemberForm", () => {
  const valid = { ...emptyInviteMemberForm, name: " Jordan Lee ", email: " jordan.lee@example.com ", role: "TEACHER_TA" };

  it("trims fields and accepts a valid role", () => {
    expect(parseInviteMemberForm(valid)).toEqual({
      ok: true,
      input: { name: "Jordan Lee", email: "jordan.lee@example.com", role: "TEACHER_TA" },
    });
  });

  it("reports required, email and role errors per field", () => {
    const result = parseInviteMemberForm(emptyInviteMemberForm);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toMatch(/name/i);
      expect(result.errors.email).toMatch(/email/i);
      expect(result.errors.role).toMatch(/role/i);
    }
  });

  it("rejects an email with no @ and a role that isn't school-scoped", () => {
    const result = parseInviteMemberForm({ ...valid, email: "nope", role: "CHILD" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.email).toMatch(/valid email/i);
      expect(result.errors.role).toMatch(/role/i);
    }
  });
});
