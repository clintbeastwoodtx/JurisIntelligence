import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatCard } from "@/components/StatCard";
import { ProjectCard, ProjectType, ProjectStatus } from "@/components/ProjectCard";
import { FolderOpen, Shield, Briefcase, Sparkles, Plus, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DashboardProps {
  onCreateProject: () => void;
}

export default function Dashboard({ onCreateProject }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<ProjectType | "all">("all");
  const [filterStatus, setFilterStatus] = useState<ProjectStatus | "all">("all");

  const mockProjects = [
    {
      id: "CASE-2024-089",
      title: "Downtown Robbery Investigation",
      type: "case" as ProjectType,
      status: "active" as ProjectStatus,
      assignedOfficers: ["Det. Smith", "Off. Johnson"],
      createdDate: "2024-01-15",
      priority: "high" as const,
      description: "Investigation into a series of robberies in the downtown business district",
    },
    {
      id: "INTEL-2024-042",
      title: "Organized Crime Network Analysis",
      type: "intelligence" as ProjectType,
      status: "active" as ProjectStatus,
      assignedOfficers: ["Det. Anderson", "Det. Martinez", "Off. Chen"],
      createdDate: "2024-01-10",
      priority: "high" as const,
      description: "Intelligence gathering on suspected organized crime operations",
    },
    {
      id: "OP-2024-013",
      title: "Operation Safe Streets",
      type: "operation" as ProjectType,
      status: "pending" as ProjectStatus,
      assignedOfficers: ["Sgt. Williams", "Det. Thompson"],
      createdDate: "2024-01-08",
      priority: "medium" as const,
      description: "Coordinated effort to reduce street crime in high-risk areas",
    },
    {
      id: "CASE-2024-076",
      title: "Vehicle Theft Ring",
      type: "case" as ProjectType,
      status: "active" as ProjectStatus,
      assignedOfficers: ["Det. Davis"],
      createdDate: "2024-01-05",
      priority: "medium" as const,
      description: "Investigation into organized vehicle theft operations",
    },
    {
      id: "INTEL-2024-038",
      title: "Cybercrime Threat Assessment",
      type: "intelligence" as ProjectType,
      status: "closed" as ProjectStatus,
      assignedOfficers: ["Det. Lee", "Tech. Wilson"],
      createdDate: "2023-12-20",
      priority: "low" as const,
    },
    {
      id: "OP-2024-009",
      title: "Community Outreach Initiative",
      type: "operation" as ProjectType,
      status: "active" as ProjectStatus,
      assignedOfficers: ["Off. Garcia", "Off. Brown"],
      createdDate: "2023-12-15",
      priority: "low" as const,
    },
  ];

  const filteredProjects = mockProjects.filter((project) => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || project.type === filterType;
    const matchesStatus = filterStatus === "all" || project.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Cases"
          value={24}
          icon={FolderOpen}
          trend={{ value: 12, label: "from last month" }}
          iconColor="text-chart-1"
        />
        <StatCard
          title="Intelligence Reports"
          value={18}
          icon={Shield}
          trend={{ value: -5, label: "from last month" }}
          iconColor="text-chart-2"
        />
        <StatCard
          title="Active Operations"
          value={7}
          icon={Briefcase}
          trend={{ value: 3, label: "from last month" }}
          iconColor="text-chart-3"
        />
        <StatCard
          title="AI Queries Today"
          value={142}
          icon={Sparkles}
          iconColor="text-chart-4"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-2xl font-semibold">Recent Projects</h2>
          <Button onClick={onCreateProject} data-testid="button-create-project">
            <Plus className="w-4 h-4 mr-2" />
            Create Project
          </Button>
        </div>

        <div className="flex gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
          <Select value={filterType} onValueChange={(v) => setFilterType(v as ProjectType | "all")}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="case">Cases</SelectItem>
              <SelectItem value="intelligence">Intelligence</SelectItem>
              <SelectItem value="operation">Operations</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as ProjectStatus | "all")}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No projects found matching your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} {...project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
