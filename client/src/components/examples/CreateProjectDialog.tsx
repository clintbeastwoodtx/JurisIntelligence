import { useState } from "react";
import { CreateProjectDialog } from "../CreateProjectDialog";
import { Button } from "@/components/ui/button";

export default function CreateProjectDialogExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Create Project</Button>
      <CreateProjectDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
