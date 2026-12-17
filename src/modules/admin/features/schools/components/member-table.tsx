import { formatDate } from "../../../lib/format";
import { timeValue, useSortedItems } from "../../../lib/sort";
import { Badge } from "../../../ui/badge";
import { SortHeader } from "../../../ui/sort-header";
import { roleLabel } from "../../users/role-label";
import type { SchoolMember } from "../api/types";

const ACCESSORS = {
  name: (m: SchoolMember) => m.userName,
  email: (m: SchoolMember) => m.userEmail,
  role: (m: SchoolMember) => roleLabel(m.role),
  joined: (m: SchoolMember) => timeValue(m.createdAt),
};

export function MemberTable({ members }: { members: SchoolMember[] }) {
  const { sorted, sort, toggle } = useSortedItems(members, ACCESSORS);
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">School staff</caption>
        <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <SortHeader label="Name" column="name" sort={sort} onSort={toggle} />
            <SortHeader label="Email" column="email" sort={sort} onSort={toggle} />
            <SortHeader label="Role" column="role" sort={sort} onSort={toggle} />
            <SortHeader label="Joined" column="joined" sort={sort} onSort={toggle} />
          </tr>
        </thead>
        <tbody className="divide-y">
          {sorted.map((member) => (
            <tr key={member.id}>
              <th scope="row" className="px-4 py-3 font-medium">
                {member.userName}
              </th>
              <td className="px-4 py-3 text-muted-foreground">{member.userEmail}</td>
              <td className="px-4 py-3">
                <Badge tone="outline">{roleLabel(member.role)}</Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(member.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
