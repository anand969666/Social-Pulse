import { pgTable, serial, varchar, text, integer, bigint, timestamp, boolean, jsonb, real } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("user"), // user | admin
  avatarUrl: text("avatar_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const socialProfiles = pgTable("social_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  platform: varchar("platform", { length: 30 }).notNull(), // instagram, youtube, tiktok, twitter, linkedin, facebook
  profileUrl: text("profile_url").notNull(),
  username: varchar("username", { length: 255 }),
  displayName: varchar("display_name", { length: 255 }),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  isVerified: boolean("is_verified").default(false),
  isPrivate: boolean("is_private").default(false),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const profileStatistics = pgTable("profile_statistics", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => socialProfiles.id),
  followers: bigint("followers", { mode: "number" }),
  following: bigint("following", { mode: "number" }),
  totalPosts: integer("total_posts"),
  totalViews: bigint("total_views", { mode: "number" }),
  avgLikes: real("avg_likes"),
  avgComments: real("avg_comments"),
  avgViews: real("avg_views"),
  engagementRate: real("engagement_rate"),
  growthRate: real("growth_rate"),
  snapshotDate: timestamp("snapshot_date").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const postStatistics = pgTable("post_statistics", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => socialProfiles.id),
  platformPostId: varchar("platform_post_id", { length: 255 }),
  title: text("title"),
  url: text("url"),
  thumbnailUrl: text("thumbnail_url"),
  publishedAt: timestamp("published_at"),
  likes: bigint("likes", { mode: "number" }).default(0),
  comments: bigint("comments", { mode: "number" }).default(0),
  views: bigint("views", { mode: "number" }).default(0),
  shares: bigint("shares", { mode: "number" }).default(0),
  engagementRate: real("engagement_rate"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const analysisHistory = pgTable("analysis_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  profileId: integer("profile_id").references(() => socialProfiles.id),
  platform: varchar("platform", { length: 30 }).notNull(),
  profileUrl: text("profile_url").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("completed"), // completed | partial | failed | demo
  isDemo: boolean("is_demo").notNull().default(false),
  summary: jsonb("summary"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  analysisId: integer("analysis_id").references(() => analysisHistory.id),
  title: varchar("title", { length: 255 }).notNull(),
  format: varchar("format", { length: 20 }).notNull().default("pdf"), // pdf | csv | print
  data: jsonb("data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const appSettings = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  description: text("description"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
