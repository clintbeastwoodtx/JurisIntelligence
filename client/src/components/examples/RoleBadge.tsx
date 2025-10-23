import { RoleBadge } from "../RoleBadge";

export default function RoleBadgeExample() {
  return (
    <div className="p-4 flex gap-2">
      <RoleBadge role="detective" />
      <RoleBadge role="officer" />
      <RoleBadge role="admin" />
    </div>
  );
}
