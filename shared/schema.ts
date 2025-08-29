import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const presentations = pgTable("presentations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  guidance: text("guidance"),
  llmProvider: text("llm_provider").notNull(),
  model: text("model").notNull(),
  slides: jsonb("slides").notNull(),
  templateMetadata: jsonb("template_metadata"),
  templateBuffer: jsonb("template_buffer"),
  generatedAt: timestamp("generated_at").defaultNow(),
  slideCount: integer("slide_count").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPresentationSchema = createInsertSchema(presentations).omit({
  id: true,
  generatedAt: true,
});

export const generatePresentationSchema = z.object({
  content: z.string().min(1, "Content is required"),
  guidance: z.string().optional(),
  llmProvider: z.enum(["openai", "anthropic", "google"]),
  model: z.string(),
  apiKey: z.string().min(1, "API key is required"),
  templateFile: z.any().optional(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Presentation = typeof presentations.$inferSelect;
export type InsertPresentation = z.infer<typeof insertPresentationSchema>;
export type GeneratePresentationRequest = z.infer<typeof generatePresentationSchema>;

export interface SlideData {
  id: string;
  title: string;
  content: string;
  layout: string;
  order: number;
}

export interface TemplateMetadata {
  colors: string[];
  fonts: string[];
  layouts: string[];
  images: { name: string; data: string }[];
}

export interface GenerationProgress {
  step: string;
  progress: number;
  message: string;
}
