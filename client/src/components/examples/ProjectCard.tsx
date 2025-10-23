import { ProjectCard } from "../ProjectCard";

export default function ProjectCardExample() {
  return (
    <div className="p-4 max-w-md">
      <ProjectCard
        id="CASE-2024-001"
        title="Downtown Robbery Investigation"
        type="case"
        status="active"
        assignedOfficers={["Det. Smith", "Off. Johnson"]}
        createdDate="2024-01-15"
        priority="high"
        description="Investigation into a series of robberies in the downtown area"
      />
    </div>
  );
}
