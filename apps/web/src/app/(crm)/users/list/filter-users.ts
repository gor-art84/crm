import type { Role } from "@/generated/graphql";
import { ROLE_LABELS } from "@/shared/model/roles";

export type UsersFiltersType = {
  q: string;
  role: Role | "";
  status: "" | "active" | "inactive" | "archived";
};

export const parseUsersFilters = (params: URLSearchParams): UsersFiltersType => {
  const q = params.get("q") ?? "";
  const roleParam = params.get("role");
  const role = roleParam && roleParam in ROLE_LABELS ? (roleParam as Role) : "";
  const statusParam = params.get("status");
  const status =
    statusParam === "active" || statusParam === "inactive" || statusParam === "archived"
      ? statusParam
      : "";
  return { q, role, status };
};

export const usersFiltersToSearchParams = (filters: UsersFiltersType): URLSearchParams => {
  const params = new URLSearchParams();
  const q = filters.q.trim();
  if (q) params.set("q", q);
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  return params;
};
