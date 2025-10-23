import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatCard } from "@/components/StatCard";
import { ProjectCard, ProjectType, ProjectStatus } from "@/components/ProjectCard";
import { FolderOpen, Shield, Briefcase, Sparkles, Plus, Search } from "lucide-react";
import type { Project } from "@shared/schema";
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

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects", { type: filterType !== "all" ? filterType : undefined, status: filterStatus !== "all" ? filterStatus : undefined, search: searchQuery || undefined }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterType !== "all") params.set("type", filterType);
      if (filterStatus !== "all") params.set("status", filterStatus);
      if (searchQuery) params.set("search", searchQuery);
      
      const response = await fetch(`/api/projects?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch projects");
      }
      return response.json();
    },
  });

  // Calculate stats
  const activeCases = projects.filter(p => p.type === "case" && p.status === "active").length;
  const activeIntel = projects.filter(p => p.type === "intelligence" && p.status === "active").length;
  const activeOps = projects.filter(p => p.type === "operation" && p.status === "active").length;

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
          value={activeCases}
          icon={FolderOpen}
          iconColor="text-chart-1"
        />
        <StatCard
          title="Intelligence Reports"
          value={activeIntel}
          icon={Shield}
          iconColor="text-chart-2"
        />
        <StatCard
          title="Active Operations"
          value={activeOps}
          icon={Briefcase}
          iconColor="text-chart-3"
        />
        <StatCard
          title="Total Projects"
          value={projects.length}
          icon={Sparkles}
          iconColor="text-chart-4"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-2xl font-semibold">Projects</h2>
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

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No projects found. Create your first project to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.projectNumber}
                title={project.title}
                type={project.type}
                status={project.status}
                assignedOfficers={project.assignedOfficers}
                createdDate={new Date(project.createdAt).toLocaleDateString()}
                priority={project.priority}
                description={project.description || undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
