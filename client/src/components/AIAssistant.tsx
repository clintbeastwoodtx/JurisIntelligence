import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export type QuestionType = "general" | "policy" | "law" | "scenario";

interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  isError?: boolean;
}

interface AIAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIAssistant({ open, onOpenChange }: AIAssistantProps) {
  const [activeTab, setActiveTab] = useState<QuestionType>("general");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();

  const aiMutation = useMutation({
    mutationFn: async (data: { questionType: QuestionType; query: string }) => {
      const response = await fetch("/api/ai/query", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to get AI response");
      }
      return response.json() as Promise<{ response: string; isError?: boolean }>;
    },
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        type: "assistant",
        content: data.response,
        timestamp: new Date(),
        isError: data.isError,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to get AI response",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async () => {
    if (!query.trim() || aiMutation.isPending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentQuery = query;
    setQuery("");

    await aiMutation.mutateAsync({
      questionType: activeTab,
      query: currentQuery,
    });
  };

  const tabConfig = {
    general: {
      label: "General AI",
      placeholder: "Ask any question to the AI assistant...",
      description: "General purpose AI assistance",
    },
    policy: {
      label: "Policy",
      placeholder: "Ask about department policies and procedures...",
      description: "Department policy inquiries",
    },
    law: {
      label: "Law",
      placeholder: "Ask about legal statutes and regulations...",
      description: "Legal reference and guidance",
    },
    scenario: {
      label: "Scenario",
      placeholder: "Describe a scenario for AI analysis...",
      description: "Scenario analysis and recommendations",
    },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0" data-testid="dialog-ai-assistant">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Assistant
          </DialogTitle>
          <DialogDescription>
            Ask questions and get AI-powered assistance via LM Studio
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as QuestionType)} className="flex-1 flex flex-col px-6">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            {Object.entries(tabConfig).map(([key, config]) => (
              <TabsTrigger
                key={key}
                value={key}
                data-testid={`tab-${key}`}
              >
                {config.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.entries(tabConfig).map(([key, config]) => (
            <TabsContent key={key} value={key} className="flex-1 flex flex-col gap-4 mt-0">
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="text-sm">{config.description}</p>
                      <p className="text-xs mt-2">Start by asking a question below</p>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                        data-testid={`message-${message.type}-${message.id}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-md p-4 ${
                            message.type === "user"
                              ? "bg-primary text-primary-foreground"
                              : message.isError
                              ? "bg-muted border border-chart-5"
                              : "bg-muted"
                          }`}
                        >
                          {message.isError && (
                            <div className="flex items-center gap-2 mb-2 text-chart-5">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-xs font-medium">LM Studio Not Connected</span>
                            </div>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          <p className="text-xs mt-2 opacity-70">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  {aiMutation.isPending && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-md p-4 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">AI is thinking...</span>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="flex gap-2 pb-6">
                <Textarea
                  placeholder={config.placeholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  className="resize-none min-h-[80px]"
                  data-testid={`input-query-${key}`}
                />
                <Button
                  onClick={handleSubmit}
                  disabled={!query.trim() || aiMutation.isPending}
                  className="self-end"
                  data-testid={`button-submit-${key}`}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
