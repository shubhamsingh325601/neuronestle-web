import { PageHeader } from "../../app-shell/page-header";
import { CreateSchoolForm } from "./components/create-school-form";

export function NewSchoolPage() {
  return (
    <div className="grid gap-6">
      <PageHeader title="New school" description="Onboard a school so its SENCo can add staff and children." />
      <CreateSchoolForm />
    </div>
  );
}
