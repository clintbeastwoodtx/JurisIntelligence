import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertProjectSchema,
  insertAiQuerySchema,
  insertProjectTemplateSchema,
} from "@shared/schema";
import { z } from "zod";

// LM Studio configuration
const LM_STUDIO_URL = process.env.LM_STUDIO_URL || "http://localhost:1234/v1/chat/completions";

// Prompt templates for different AI question types
const PROMPT_TEMPLATES = {
  general: (query: string) => `You are a helpful AI assistant for law enforcement professionals. Please answer the following question:\n\n${query}`,
  
  policy: (query: string) => `You are an expert on law enforcement policies and procedures. Please provide detailed guidance on the following policy question:\n\n${query}\n\nProvide a comprehensive answer that includes relevant policies, procedures, and best practices.`,
  
  law: (query: string) => `You are a legal expert specializing in criminal law and law enforcement regulations. Please answer the following legal question:\n\n${query}\n\nCite relevant statutes, case law, or legal principles where applicable.`,
  
  scenario: (query: string) => `You are an experienced law enforcement advisor analyzing tactical scenarios. Please analyze the following scenario and provide recommendations:\n\n${query}\n\nProvide a detailed analysis including:
1. Situation assessment
2. Potential risks and considerations
3. Recommended course of action
4. Legal and policy implications`,
};

// Helper to check user role
function hasRole(req: any, allowedRoles: string[]) {
  return req.user && allowedRoles.includes(req.user.role);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Project routes
  app.get("/api/projects", isAuthenticated, async (req: any, res) => {
    try {
      const { type, status, search } = req.query;
      const projects = await storage.getAllProjects({
        type: type as string | undefined,
        status: status as string | undefined,
        search: search as string | undefined,
      });
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", isAuthenticated, async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user has permission (detective or admin)
      if (user?.role !== "detective" && user?.role !== "admin") {
        return res.status(403).json({ message: "Only detectives and admins can create projects" });
      }

      const validatedData = insertProjectSchema.parse({
        ...req.body,
        createdBy: userId,
      });

      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.patch("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user has permission
      if (user?.role !== "detective" && user?.role !== "admin") {
        return res.status(403).json({ message: "Only detectives and admins can update projects" });
      }

      const validatedData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, validatedData);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Only admins can delete projects
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Only admins can delete projects" });
      }

      const success = await storage.deleteProject(req.params.id);
      
      if (!success) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // AI Query routes
  app.post("/api/ai/query", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { questionType, query } = req.body;

      if (!questionType || !query) {
        return res.status(400).json({ message: "questionType and query are required" });
      }

      // Get the appropriate prompt template
      const promptTemplate = PROMPT_TEMPLATES[questionType as keyof typeof PROMPT_TEMPLATES];
      if (!promptTemplate) {
        return res.status(400).json({ message: "Invalid question type" });
      }

      const systemPrompt = promptTemplate(query);

      try {
        // Call LM Studio API
        const response = await fetch(LM_STUDIO_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "local-model", // LM Studio will use whatever model is loaded
            messages: [
              {
                role: "system",
                content: "You are a helpful AI assistant for law enforcement professionals.",
              },
              {
                role: "user",
                content: systemPrompt,
              },
            ],
            temperature: 0.7,
            max_tokens: 2000,
          }),
        });

        if (!response.ok) {
          throw new Error(`LM Studio API returned ${response.status}`);
        }

        const data = await response.json();
        const aiResponse = data.choices?.[0]?.message?.content || "No response from AI";

        // Save query to database
        await storage.createAiQuery({
          userId,
          questionType,
          query,
          response: aiResponse,
        });

        res.json({ response: aiResponse });
      } catch (aiError) {
        console.error("LM Studio API error:", aiError);
        
        // Return a fallback response if LM Studio is not available
        const fallbackResponse = `LM Studio is not currently connected. This is where the AI response would appear based on your ${questionType} question.\n\nTo enable AI responses, please:\n1. Install and run LM Studio on your local machine\n2. Load a language model in LM Studio\n3. Start the local server in LM Studio\n4. Set the LM_STUDIO_URL environment variable to point to your LM Studio instance (default: http://localhost:1234/v1/chat/completions)`;
        
        res.json({ response: fallbackResponse, isError: true });
      }
    } catch (error) {
      console.error("Error processing AI query:", error);
      res.status(500).json({ message: "Failed to process AI query" });
    }
  });

  app.get("/api/ai/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const history = await storage.getAiQueriesByUser(userId, limit);
      res.json(history);
    } catch (error) {
      console.error("Error fetching AI history:", error);
      res.status(500).json({ message: "Failed to fetch AI history" });
    }
  });

  // Project Template routes
  app.get("/api/templates/:projectType", isAuthenticated, async (req, res) => {
    try {
      const template = await storage.getProjectTemplate(req.params.projectType);
      res.json(template || null);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Failed to fetch template" });
    }
  });

  app.put("/api/templates", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Only admins can modify templates
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Only admins can modify templates" });
      }

      const validatedData = insertProjectTemplateSchema.parse(req.body);
      const template = await storage.upsertProjectTemplate(validatedData);
      res.json(template);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error upserting template:", error);
      res.status(500).json({ message: "Failed to upsert template" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
