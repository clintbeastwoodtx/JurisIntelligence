import { StatCard } from "../StatCard";
import { FolderOpen } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <StatCard
        title="Active Cases"
        value={24}
        icon={FolderOpen}
        trend={{ value: 12, label: "from last month" }}
      />
    </div>
  );
}
