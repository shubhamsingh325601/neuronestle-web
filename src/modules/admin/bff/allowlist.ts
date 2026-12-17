// What the browser may reach through /api/backend/[...path] (plan 0001 §16, §17). Anything not listed is
// refused before a request leaves the server, so the BFF cannot be used as an open proxy to the backend
// (auth routes, the jobs runner, media upload and the post-v1 admin plan writes are deliberately absent).
// Paths are relative to /v1. `:id` matches one opaque id segment. The backend still enforces ADMIN on every call.

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

const RULES: ReadonlyArray<readonly [Method, string]> = [
  ["GET", "health"],
  ["GET", "admin/summary"],

  ["GET", "users/me"],
  ["GET", "users"],
  ["GET", "users/:id"],
  ["POST", "users/:id/suspend"],
  ["POST", "users/:id/reactivate"],

  ["GET", "children"],
  ["GET", "children/:id"],

  // Schools (NeuroNestle M1.2/M1.3, docs/plans/0001-admin-app.md M12). No GET schools/:id (not built by
  // the backend yet): the detail page reads the row it already has from the GET schools list.
  ["GET", "schools"],
  ["POST", "schools"],
  ["GET", "schools/:id/members"],
  ["POST", "schools/:id/members/invite"],
];

const ID_SEGMENT = /^[A-Za-z0-9_-]{1,64}$/;

const compiled = RULES.map(([method, pattern]) => ({ method, parts: pattern.split("/") }));

/** True when `method` + the already-split, still-encoded path segments match an allowlist rule. */
export function isAllowed(method: string, segments: readonly string[]): boolean {
  const verb = method.toUpperCase();
  return compiled.some(
    (rule) =>
      rule.method === verb &&
      rule.parts.length === segments.length &&
      rule.parts.every((part, index) => (part === ":id" ? ID_SEGMENT.test(segments[index]) : part === segments[index])),
  );
}
