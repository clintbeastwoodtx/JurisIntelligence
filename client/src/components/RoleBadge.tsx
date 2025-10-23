import { Badge } from "@/components/ui/badge";

export type UserRole = "detective" | "officer" | "admin";

interface RoleBadgeProps {
  role: UserRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const roleConfig = {
    detective: {
      label: "Detective",
      className: "bg-chart-1 text-white border-0",
    },
    officer: {
      label: "Officer",
      className: "bg-chart-4 text-white border-0",
    },
    admin: {
      label: "Admin",
      className: "bg-chart-2 text-white border-0",
    },
  };

  const config = roleConfig[role];

  return (
    <Badge className={config.className} data-testid={`badge-role-${role}`}>
      {config.label}
    </Badge>
  );
}
