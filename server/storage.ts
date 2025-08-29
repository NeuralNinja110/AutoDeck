import { type User, type InsertUser, type Presentation, type InsertPresentation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createPresentation(presentation: InsertPresentation): Promise<Presentation>;
  getPresentation(id: string): Promise<Presentation | undefined>;
  getUserPresentations(userId?: string): Promise<Presentation[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private presentations: Map<string, Presentation>;
  private generatedFiles: Map<string, { pptxBuffer: Buffer; pdfBuffer: Buffer }>;

  constructor() {
    this.users = new Map();
    this.presentations = new Map();
    this.generatedFiles = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createPresentation(insertPresentation: InsertPresentation): Promise<Presentation> {
    const id = randomUUID();
    const presentation: Presentation = {
      id,
      title: insertPresentation.title,
      content: insertPresentation.content,
      guidance: insertPresentation.guidance || null,
      llmProvider: insertPresentation.llmProvider,
      model: insertPresentation.model,
      slides: insertPresentation.slides,
      templateMetadata: insertPresentation.templateMetadata || null,
      templateBuffer: null,
      generatedAt: new Date(),
      slideCount: insertPresentation.slideCount,
    };
    this.presentations.set(id, presentation);
    return presentation;
  }

  async getPresentation(id: string): Promise<Presentation | undefined> {
    return this.presentations.get(id);
  }

  async getUserPresentations(userId?: string): Promise<Presentation[]> {
    return Array.from(this.presentations.values());
  }

  storeGeneratedFiles(presentationId: string, files: { pptxBuffer: Buffer; pdfBuffer: Buffer }) {
    this.generatedFiles.set(presentationId, files);
  }

  getGeneratedFiles(presentationId: string): { pptxBuffer: Buffer; pdfBuffer: Buffer } | undefined {
    return this.generatedFiles.get(presentationId);
  }
}

export const storage = new MemStorage();
