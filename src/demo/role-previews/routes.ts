export const roleRoutes = {
  admin: {
    base: "/test/admin", label: "Admin", workspace: "Management", user: "Rajendran S",
    views: [
      { id: "dashboard", label: "Dashboard" }, { id: "teams", label: "Teams" }, { id: "users", label: "Users & roles" },
      { id: "meta-ads", label: "Meta Ads" }, { id: "field-tracking", label: "Field tracking" },
    ],
  },
  sales: {
    base: "/test/sales-executive", label: "Sales Executive", workspace: "Team North", user: "Sathya M",
    views: [
      { id: "overview", label: "Team overview" }, { id: "lead-inbox", label: "Lead inbox" }, { id: "pipeline", label: "Pipeline" },
      { id: "quotations", label: "Quotations" }, { id: "add-lead", label: "Add lead" },
    ],
  },
  field: {
    base: "/test/field-executive", label: "Field Executive", workspace: "Erode", user: "Murugan G",
    views: [
      { id: "today", label: "Today" }, { id: "map", label: "Site map" }, { id: "new-lead", label: "New site lead" },
      { id: "visits", label: "My visits" }, { id: "profile", label: "Profile" },
    ],
  },
} as const;

export type PreviewRole = keyof typeof roleRoutes;
export function roleHref(role: PreviewRole, id: string) {
  const { base, views } = roleRoutes[role];
  return id === views[0].id ? base : `${base}/${id}`;
}
export function roleParams(role: PreviewRole) {
  return [ { view: [] as string[] }, ...roleRoutes[role].views.map(({id}) => ({view:[id]})) ];
}
export function roleView(role: PreviewRole, path: string[] | undefined) {
  const items = roleRoutes[role].views;
  return !path?.length ? items[0] : path.length === 1 ? items.find(({id}) => id === path[0]) : undefined;
}
