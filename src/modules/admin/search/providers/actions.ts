import { School } from "lucide-react";
import { ADMIN_ROUTES } from "../../navigation/paths";
import { filterAndSort } from "../match";
import type { SearchProvider, SearchResult } from "../types";

export const ACTIONS: SearchResult[] = [
  { id: "new-school", title: "Add a school", subtitle: "Create a new school record", icon: School, href: ADMIN_ROUTES.newSchool, keywords: ["new", "add", "create", "school"] },
];

export const actionsProvider: SearchProvider = {
  id: "actions",
  group: "Actions",
  search: (query) => filterAndSort(ACTIONS, query),
};
