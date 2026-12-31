"use client";

import Link from "next/link";
import { ADMIN_ROUTES } from "../../../navigation/paths";
import { useSchoolsQuery } from "../../schools/hooks/use-schools";

/** The school's name, found in the already-cached schools list (no GET schools/:id exists). */
export function SchoolLink({ schoolId }: { schoolId: string | null }) {
  const schools = useSchoolsQuery();
  if (!schoolId) return <span>—</span>;
  const school = schools.data?.find((s) => s.id === schoolId);
  return (
    <Link href={`${ADMIN_ROUTES.schools}/${encodeURIComponent(schoolId)}`} className="hover:underline">
      {school?.name ?? (schools.isError ? "View school" : "…")}
    </Link>
  );
}
