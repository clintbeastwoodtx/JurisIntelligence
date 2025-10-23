import { useState } from "react";
import { AIAssistant } from "../AIAssistant";
import { Button } from "@/components/ui/button";

export default function AIAssistantExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open AI Assistant</Button>
      <AIAssistant open={open} onOpenChange={setOpen} />
    </div>
  );
}
