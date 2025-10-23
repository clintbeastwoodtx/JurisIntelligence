import {
  type User,
  type UpsertUser,
  type InsertUser,
  type Project,
  type InsertProject,
  type AiQuery,
  type InsertAiQuery,
  type ProjectTemplate,
  type InsertProjectTemplate,
  users,
  projects,
  aiQueries,
  projectTemplates,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: InsertUser): Promise<User>;
  
  // Project methods
  getProject(id: string): Promise<Project | undefined>;
  getProjectsByType(type: string): Promise<Project[]>;
  getAllProjects(filters?: {
    type?: string;
    status?: string;
    search?: string;
  }): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  
  // AI Query methods
  createAiQuery(query: InsertAiQuery): Promise<AiQuery>;
  getAiQueriesByUser(userId: string, limit?: number): Promise<AiQuery[]>;
  
  // Project Template methods
  getProjectTemplate(projectType: string): Promise<ProjectTemplate | undefined>;
  upsertProjectTemplate(template: InsertProjectTemplate): Promise<ProjectTemplate>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getProject(id: string): Promise<Project | undefined> {
    const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    return result[0];
  }

  async getProjectsByType(type: string): Promise<Project[]> {
    return db.select().from(projects).where(eq(projects.type, type as any)).orderBy(desc(projects.createdAt));
  }

  async getAllProjects(filters?: {
    type?: string;
    status?: string;
    search?: string;
  }): Promise<Project[]> {
    let query = db.select().from(projects);
    
    const conditions = [];
    
    if (filters?.type) {
      conditions.push(eq(projects.type, filters.type as any));
    }
    
    if (filters?.status) {
      conditions.push(eq(projects.status, filters.status as any));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          ilike(projects.title, `%${filters.search}%`),
          ilike(projects.projectNumber, `%${filters.search}%`),
          ilike(projects.description, `%${filters.search}%`)
        )
      );
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }
    
    return query.orderBy(desc(projects.createdAt));
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const year = new Date().getFullYear();
    const typePrefix = insertProject.type.toUpperCase().slice(0, 4);
    const count = await db.select().from(projects).where(eq(projects.type, insertProject.type));
    const projectNumber = `${typePrefix}-${year}-${String(count.length + 1).padStart(3, '0')}`;
    
    const result = await db
      .insert(projects)
      .values({
        ...insertProject,
        projectNumber,
      })
      .returning();
    return result[0];
  }

  async updateProject(id: string, updateData: Partial<InsertProject>): Promise<Project | undefined> {
    const result = await db
      .update(projects)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();
    return result[0];
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id)).returning();
    return result.length > 0;
  }

  async createAiQuery(insertQuery: InsertAiQuery): Promise<AiQuery> {
    const result = await db.insert(aiQueries).values(insertQuery).returning();
    return result[0];
  }

  async getAiQueriesByUser(userId: string, limit = 50): Promise<AiQuery[]> {
    return db
      .select()
      .from(aiQueries)
      .where(eq(aiQueries.userId, userId))
      .orderBy(desc(aiQueries.createdAt))
      .limit(limit);
  }

  async getProjectTemplate(projectType: string): Promise<ProjectTemplate | undefined> {
    const result = await db
      .select()
      .from(projectTemplates)
      .where(eq(projectTemplates.projectType, projectType as any))
      .limit(1);
    return result[0];
  }

  async upsertProjectTemplate(template: InsertProjectTemplate): Promise<ProjectTemplate> {
    const existing = await this.getProjectTemplate(template.projectType);
    
    if (existing) {
      const result = await db
        .update(projectTemplates)
        .set({
          templateFields: template.templateFields,
          updatedAt: new Date(),
        })
        .where(eq(projectTemplates.projectType, template.projectType as any))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(projectTemplates).values(template).returning();
      return result[0];
    }
  }
}

export const storage = new DbStorage();
