import Link from "next/link";
import { formatDate } from "../../../lib/format";
import { timeValue, useSortedItems } from "../../../lib/sort";
import { ADMIN_ROUTES } from "../../../navigation/paths";
import { SortHeader } from "../../../ui/sort-header";
import type { School } from "../api/types";

const ACCESSORS = {
  name: (s: School) => s.name,
  added: (s: School) => timeValue(s.createdAt),
};

export function SchoolTable({ schools }: { schools: School[] }) {
  const { sorted, sort, toggle } = useSortedItems(schools, ACCESSORS);
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-[28rem] text-left text-sm">
        <caption className="sr-only">Schools</caption>
        <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <SortHeader label="Name" column="name" sort={sort} onSort={toggle} />
            <SortHeader label="Onboarded" column="added" sort={sort} onSort={toggle} />
          </tr>
        </thead>
        <tbody className="divide-y">
          {sorted.map((school) => (
            <tr key={school.id}>
              <th scope="row" className="px-4 py-3 font-medium">
                <Link href={`${ADMIN_ROUTES.schools}/${encodeURIComponent(school.id)}`} className="hover:underline">
                  {school.name}
                </Link>
              </th>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(school.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
