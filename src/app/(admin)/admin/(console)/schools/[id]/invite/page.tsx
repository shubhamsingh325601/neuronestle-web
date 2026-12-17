import { InviteMemberPage } from "@/modules/admin/features/schools/invite-member-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InviteMemberPage schoolId={id} />;
}
