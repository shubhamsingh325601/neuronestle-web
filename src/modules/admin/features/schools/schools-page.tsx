"use client";

import Link from "next/link";
import { Plus, School as SchoolIcon } from "lucide-react";
import { PageHeader } from "../../app-shell/page-header";
import { EmptyState, ErrorState, LoadingState } from "../../app-shell/states";
import { describeError } from "../../lib/describe-error";
import { ADMIN_ROUTES } from "../../navigation/paths";
import { Button } from "../../ui/button";
import { SchoolTable } from "./components/school-table";
import { useSchoolsQuery } from "./hooks/use-schools";

export function SchoolsPage() {
  const query = useSchoolsQuery();

  const newSchool = (
    <Button asChild>
      <Link href={ADMIN_ROUTES.newSchool}>
        <Plus aria-hidden="true" /> New school
      </Link>
    </Button>
  );

  return (
    <div className="grid gap-6">
      <PageHeader title="Schools" description="Onboard schools and manage each one's staff roster." actions={newSchool} />

      <div aria-live="polite" aria-busy={query.isPending}>
        {query.isPending ? (
          <LoadingState label="Loading schools" />
        ) : query.isError ? (
          <ErrorState {...describeError(query.error, "schools")} onRetry={() => void query.refetch()} />
        ) : query.data.length === 0 ? (
          <EmptyState
            icon={SchoolIcon}
            title="No schools yet"
            description="Onboard your first school to get started."
            action={newSchool}
          />
        ) : (
          <SchoolTable schools={query.data} />
        )}
      </div>
    </div>
  );
}
