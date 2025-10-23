import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield, Sparkles, FolderOpen, Lock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full p-8 overflow-visible">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <Shield className="w-20 h-20 text-primary" />
          </div>
          
          <div>
            <h1 className="text-4xl font-bold mb-3">Law Enforcement Platform</h1>
            <p className="text-lg text-muted-foreground">
              Secure case management and AI-powered intelligence analysis
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-6">
            <div className="space-y-2">
              <FolderOpen className="w-8 h-8 text-chart-1 mx-auto" />
              <h3 className="font-semibold">Case Management</h3>
              <p className="text-sm text-muted-foreground">
                Organize cases, intelligence, and operations
              </p>
            </div>
            <div className="space-y-2">
              <Sparkles className="w-8 h-8 text-chart-2 mx-auto" />
              <h3 className="font-semibold">AI Assistant</h3>
              <p className="text-sm text-muted-foreground">
                AI-powered analysis via LM Studio
              </p>
            </div>
            <div className="space-y-2">
              <Lock className="w-8 h-8 text-chart-4 mx-auto" />
              <h3 className="font-semibold">Secure Access</h3>
              <p className="text-sm text-muted-foreground">
                Role-based permissions and authentication
              </p>
            </div>
          </div>

          <div className="pt-4">
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Sign In to Continue
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
