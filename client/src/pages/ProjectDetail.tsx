import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Edit, Save, X, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { Project } from "@shared/schema";
import { useState } from "react";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedProject, setEditedProject] = useState<Partial<Project>>({});

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: [`/api/projects/${id}`],
    enabled: !!id,
  });

  useEffect(() => {
    if (!isLoading && !project) {
      toast({
        title: "Not Found",
        description: "Project not found",
        variant: "destructive",
      });
      setLocation("/");
    }
  }, [project, isLoading, toast, setLocation]);

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<Project>) => {
      const response = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update project");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}`] });
      toast({
        title: "Success",
        description: "Project updated successfully",
      });
      setIsEditing(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete project");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Success",
        description: "Project deleted successfully",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const canEdit = user?.role === "detective" || user?.role === "admin";
  const canDelete = user?.role === "admin";

  const typeConfig = {
    case: { label: "Case", color: "bg-chart-1 text-white border-0" },
    intelligence: { label: "Intelligence", color: "bg-chart-2 text-white border-0" },
    operation: { label: "Operation", color: "bg-chart-3 text-white border-0" },
  };

  const statusConfig = {
    active: { color: "bg-chart-4", label: "Active" },
    pending: { color: "bg-chart-5", label: "Pending" },
    closed: { color: "bg-muted-foreground", label: "Closed" },
  };

  const handleSave = () => {
    updateMutation.mutate(editedProject);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedProject({});
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex gap-2">
          {canEdit && !isEditing && (
            <Button
              variant="outline"
              onClick={() => {
                setIsEditing(true);
                setEditedProject(project);
              }}
              data-testid="button-edit-project"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          {isEditing && (
            <>
              <Button
                variant="outline"
                onClick={handleCancel}
                data-testid="button-cancel-edit"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                data-testid="button-save-project"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </>
          )}
          {canDelete && !isEditing && (
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isPending}
              data-testid="button-delete-project"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <Card className="p-6 overflow-visible">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <Badge className={typeConfig[project.type].color}>
                {typeConfig[project.type].label}
              </Badge>
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${statusConfig[project.status].color}`} />
                <span className="text-sm text-muted-foreground">{statusConfig[project.status].label}</span>
              </div>
              <Badge variant="outline" className="text-xs">
                {project.priority.toUpperCase()}
              </Badge>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={editedProject.title || ""}
                    onChange={(e) => setEditedProject({ ...editedProject, title: e.target.value })}
                    data-testid="input-edit-title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={editedProject.description || ""}
                    onChange={(e) => setEditedProject({ ...editedProject, description: e.target.value })}
                    className="min-h-[100px]"
                    data-testid="input-edit-description"
                  />
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold mb-2" data-testid="text-project-title">{project.title}</h1>
                <p className="text-sm font-mono text-muted-foreground mb-4" data-testid="text-project-number">
                  {project.projectNumber}
                </p>
                {project.description && (
                  <p className="text-muted-foreground">{project.description}</p>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Status</Label>
              {isEditing ? (
                <Select
                  value={editedProject.status || project.status}
                  onValueChange={(value) => setEditedProject({ ...editedProject, status: value as any })}
                >
                  <SelectTrigger data-testid="select-edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm">{statusConfig[project.status].label}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              {isEditing ? (
                <Select
                  value={editedProject.priority || project.priority}
                  onValueChange={(value) => setEditedProject({ ...editedProject, priority: value as any })}
                >
                  <SelectTrigger data-testid="select-edit-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm capitalize">{project.priority}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Created</Label>
              <p className="text-sm">{new Date(project.createdAt).toLocaleString()}</p>
            </div>

            <div className="space-y-2">
              <Label>Last Updated</Label>
              <p className="text-sm">{new Date(project.updatedAt).toLocaleString()}</p>
            </div>
          </div>

          {project.assignedOfficers && project.assignedOfficers.length > 0 && (
            <div className="space-y-2">
              <Label>Assigned Officers</Label>
              <div className="flex gap-2 flex-wrap">
                {project.assignedOfficers.map((officer, idx) => (
                  <Badge key={idx} variant="secondary">
                    {officer}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="custom-fields">Custom Fields</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card className="p-6 overflow-visible">
            <h3 className="text-lg font-semibold mb-4">Project Information</h3>
            <div className="space-y-4">
              <div>
                <Label>Project Type</Label>
                <p className="text-sm mt-1">{typeConfig[project.type].label}</p>
              </div>
              <div>
                <Label>Project ID</Label>
                <p className="text-sm mt-1 font-mono">{project.id}</p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="custom-fields">
          <Card className="p-6 overflow-visible">
            <h3 className="text-lg font-semibold mb-4">Custom Fields</h3>
            <p className="text-sm text-muted-foreground">
              Custom field system configured and ready for use. Administrators can customize fields for each project type in the settings.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card className="p-6 overflow-visible">
            <h3 className="text-lg font-semibold mb-4">Activity Log</h3>
            <div className="space-y-3">
              <div className="flex gap-3 text-sm">
                <span className="text-muted-foreground">{new Date(project.createdAt).toLocaleString()}</span>
                <span>Project created</span>
              </div>
              {project.updatedAt !== project.createdAt && (
                <div className="flex gap-3 text-sm">
                  <span className="text-muted-foreground">{new Date(project.updatedAt).toLocaleString()}</span>
                  <span>Project updated</span>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
