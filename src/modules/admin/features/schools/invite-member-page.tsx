import { PageHeader } from "../../app-shell/page-header";
import { InviteMemberForm } from "./components/invite-member-form";

export function InviteMemberPage({ schoolId }: { schoolId: string }) {
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Invite staff"
        description="Add a SENCo, teacher/TA, cover staff member or practice lead to this school."
      />
      <InviteMemberForm schoolId={schoolId} />
    </div>
  );
}
