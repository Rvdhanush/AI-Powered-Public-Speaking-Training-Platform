import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "z";

// For local development, we'll use a simplified schema that works with both databases
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  level: integer("level").default(1),
  totalGamesCompleted: integer("total_games_completed").default(0),
  averageResponseRate: real("average_response_rate").default(0),
  averageResponseTime: real("average_response_time").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const gameSessions = pgTable("game_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // Remove foreign key for compatibility
  gameType: varchar("game_type").notNull(), // Remove enum for compatibility
  difficulty: varchar("difficulty").notNull(),
  settings: json("settings").$type<Record<string, any>>().notNull(),
  startedAt: timestamp("started_at").default(sql`now()`),
  completedAt: timestamp("completed_at"),
  status: varchar("status").default("setup"), // Remove enum for compatibility
});

export const gameResults = pgTable("game_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(), // Remove foreign key for compatibility
  gameType: varchar("game_type").notNull(), // Remove enum for compatibility
  score: integer("score").notNull(),
  responseRate: real("response_rate"),
  averageResponseTime: real("average_response_time"),
  energyVariationScore: real("energy_variation_score"),
  topicCoherenceScore: real("topic_coherence_score"),
  wordsIntegrated: integer("words_integrated"),
  totalWords: integer("total_words"),
  feedback: json("feedback").$type<Record<string, any>>().notNull(),
  audioAnalysis: json("audio_analysis").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const promptResponses = pgTable("prompt_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(), // Remove foreign key for compatibility
  promptIndex: integer("prompt_index").notNull(),
  promptText: text("prompt_text").notNull(),
  responseText: text("response_text"),
  responseTime: real("response_time"),
  wasSpoken: boolean("was_spoken").default(false),
  energyLevel: integer("energy_level"),
  confidenceScore: real("confidence_score"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const distractionWords = pgTable("distraction_words", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(), // Remove foreign key for compatibility
  word: text("word").notNull(),
  wordIndex: integer("word_index").notNull(),
  wasIntegrated: boolean("was_integrated").default(false),
  integrationTime: real("integration_time"),
  integrationQuality: real("integration_quality"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameSessionSchema = createInsertSchema(gameSessions).pick({
  gameType: true,
  difficulty: true,
  settings: true,
});

export const insertGameResultSchema = createInsertSchema(gameResults).pick({
  sessionId: true,
  gameType: true,
  score: true,
  responseRate: true,
  averageResponseTime: true,
  energyVariationScore: true,
  topicCoherenceScore: true,
  wordsIntegrated: true,
  totalWords: true,
  feedback: true,
  audioAnalysis: true,
});

export const insertPromptResponseSchema = createInsertSchema(promptResponses).pick({
  sessionId: true,
  promptIndex: true,
  promptText: true,
  responseText: true,
  responseTime: true,
  wasSpoken: true,
  energyLevel: true,
  confidenceScore: true,
});

export const insertDistractionWordSchema = createInsertSchema(distractionWords).pick({
  sessionId: true,
  word: true,
  wordIndex: true,
  wasIntegrated: true,
  integrationTime: true,
  integrationQuality: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type GameSession = typeof gameSessions.$inferSelect;
export type InsertGameResult = z.infer<typeof insertGameResultSchema>;
export type GameResult = typeof gameResults.$inferSelect;
export type InsertPromptResponse = z.infer<typeof insertPromptResponseSchema>;
export type PromptResponse = typeof promptResponses.$inferSelect;
export type InsertDistractionWord = z.infer<typeof insertDistractionWordSchema>;
export type DistractionWord = typeof distractionWords.$inferSelect;
