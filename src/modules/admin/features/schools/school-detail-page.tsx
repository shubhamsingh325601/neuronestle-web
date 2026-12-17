"use client";

import Link from "next/link";
import { ArrowLeft, UserPlus, Users } from "lucide-react";
import { PageHeader } from "../../app-shell/page-header";
import { EmptyState, ErrorState, LoadingState } from "../../app-shell/states";
import { describeError } from "../../lib/describe-error";
import { formatDate } from "../../lib/format";
import { ADMIN_ROUTES } from "../../navigation/paths";
import { Button } from "../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { MemberTable } from "./components/member-table";
import { useSchoolMembersQuery, useSchoolsQuery } from "./hooks/use-schools";

export function SchoolDetailPage({ id }: { id: string }) {
  // No GET /schools/{id} exists yet (docs/plans/0001-admin-app.md M12): the row comes from the same
  // GET /schools list every other page of this feature already caches.
  const schools = useSchoolsQuery();
  const members = useSchoolMembersQuery(id);

  const back = (
    <Button variant="ghost" asChild>
      <Link href={ADMIN_ROUTES.schools}>
        <ArrowLeft aria-hidden="true" /> All schools
      </Link>
    </Button>
  );

  if (schools.isPending) return <LoadingState label="Loading school" />;
  if (schools.isError) {
    return (
      <div className="grid gap-6">
        <div>{back}</div>
        <ErrorState {...describeError(schools.error, "this school")} onRetry={() => void schools.refetch()} />
      </div>
    );
  }

  const school = schools.data.find((row) => row.id === id);
  if (!school) {
    return (
      <div className="grid gap-6">
        <div>{back}</div>
        <ErrorState title="School not found" description="It may have been removed, or the link is wrong." />
      </div>
    );
  }

  const inviteMember = (
    <Button asChild>
      <Link href={`${ADMIN_ROUTES.schools}/${encodeURIComponent(id)}/invite`}>
        <UserPlus aria-hidden="true" /> Invite staff
      </Link>
    </Button>
  );

  return (
    <div className="grid gap-6">
      <div>{back}</div>
      <PageHeader title={school.name} description={`Onboarded ${formatDate(school.createdAt)}`} actions={inviteMember} />

      <Card>
        <CardHeader>
          <CardTitle>Staff</CardTitle>
        </CardHeader>
        <CardContent>
          <div aria-live="polite" aria-busy={members.isPending}>
            {members.isPending ? (
              <LoadingState label="Loading staff" rows={2} />
            ) : members.isError ? (
              <ErrorState {...describeError(members.error, "this school's staff")} onRetry={() => void members.refetch()} />
            ) : members.data.length === 0 ? (
              <EmptyState icon={Users} title="No staff yet" description="Invite a SENCo, teacher, cover staff or practice lead." action={inviteMember} />
            ) : (
              <MemberTable members={members.data} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
