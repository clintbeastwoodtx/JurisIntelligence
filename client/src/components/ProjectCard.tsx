import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Archive, Clock, Users } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export type ProjectType = "case" | "intelligence" | "operation";
export type ProjectStatus = "active" | "pending" | "closed";

interface ProjectCardProps {
  id: string;
  title: string;
  type: ProjectType;
  status: ProjectStatus;
  assignedOfficers: string[];
  createdDate: string;
  priority?: "low" | "medium" | "high";
  description?: string;
}

export function ProjectCard({
  id,
  title,
  type,
  status,
  assignedOfficers,
  createdDate,
  priority = "medium",
  description,
}: ProjectCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [, setLocation] = useLocation();

  const typeConfig = {
    case: {
      label: "Case",
      color: "bg-chart-1 text-white border-0",
      borderColor: "border-l-chart-1",
    },
    intelligence: {
      label: "Intelligence",
      color: "bg-chart-2 text-white border-0",
      borderColor: "border-l-chart-2",
    },
    operation: {
      label: "Operation",
      color: "bg-chart-3 text-white border-0",
      borderColor: "border-l-chart-3",
    },
  };

  const statusConfig = {
    active: { color: "bg-chart-4", label: "Active" },
    pending: { color: "bg-chart-5", label: "Pending" },
    closed: { color: "bg-muted-foreground", label: "Closed" },
  };

  const priorityConfig = {
    low: "text-muted-foreground",
    medium: "text-chart-5",
    high: "text-destructive",
  };

  return (
    <Card
      className={`hover-elevate border-l-4 ${typeConfig[type].borderColor} overflow-visible`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-project-${id}`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className={typeConfig[type].color} data-testid={`badge-type-${type}`}>
                {typeConfig[type].label}
              </Badge>
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${statusConfig[status].color}`} />
                <span className="text-sm text-muted-foreground">{statusConfig[status].label}</span>
              </div>
            </div>
            <h3 className="text-lg font-semibold mb-1 truncate" data-testid={`text-title-${id}`}>
              {title}
            </h3>
            <p className="text-sm font-mono text-muted-foreground mb-2" data-testid={`text-id-${id}`}>
              {id}
            </p>
            {description && (
              <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
            )}
          </div>
          <div className={`text-xs font-medium ${priorityConfig[priority]}`}>
            {priority.toUpperCase()}
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{createdDate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>{assignedOfficers.length} assigned</span>
          </div>
        </div>

        <div
          className={`flex gap-2 transition-opacity duration-200 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => setLocation(`/projects/${id}`)}
            data-testid={`button-view-${id}`}
          >
            <Eye className="w-4 h-4 mr-1.5" />
            View
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => console.log("Edit project:", id)}
            data-testid={`button-edit-${id}`}
          >
            <Edit className="w-4 h-4 mr-1.5" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => console.log("Archive project:", id)}
            data-testid={`button-archive-${id}`}
          >
            <Archive className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
