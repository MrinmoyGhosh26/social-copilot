import { pgTable, serial, text, timestamp, varchar, integer, boolean, pgEnum, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const platformEnum = pgEnum("platform", [
  "twitter",
  "facebook",
  "instagram",
  "linkedin",
  "pinterest",
  "tiktok",
  "youtube",
  "reddit",
  "threads",
  "discord",
  "slack",
]);

export const postStatusEnum = pgEnum("post_status", [
  "draft",
  "scheduled",
  "published",
  "failed",
]);

export const targetStatusEnum = pgEnum("target_status", [
  "pending",
  "published",
  "failed",
]);

export const mediaTypeEnum = pgEnum("media_type", [
  "image",
  "video",
  "gif",
]);

export const jobStatusEnum = pgEnum("job_status", [
  "pending",
  "completed",
  "failed",
]);

export const triggerTypeEnum = pgEnum("trigger_type", [
  "keyword",
  "ai",
]);

export const subscriptionPlanEnum = pgEnum("subscription_plan", [
  "free",
  "pro",
  "business",
]);

// Tables
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: varchar("clerk_id", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }),
  avatarUrl: text("avatar_url"),
  timezone: varchar("timezone", { length: 100 }).default("UTC").notNull(),
  notifyOnFailure: boolean("notify_on_failure").default(true).notNull(),
  notifyOnPublish: boolean("notify_on_publish").default(false).notNull(),
  notifyWeeklyDigest: boolean("notify_weekly_digest").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const connectedAccounts = pgTable("connected_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  platform: platformEnum("platform").notNull(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: timestamp("token_expires_at"),
  platformUserId: varchar("platform_user_id", { length: 255 }).notNull(),
  platformUsername: varchar("platform_username", { length: 255 }),
  needsReauth: boolean("needs_reauth").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  content: text("content").notNull(),
  status: postStatusEnum("status").default("draft").notNull(),
  scheduledAt: timestamp("scheduled_at"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const postTargets = pgTable("post_targets", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id")
    .references(() => posts.id, { onDelete: "cascade" })
    .notNull(),
  platform: platformEnum("platform").notNull(),
  status: targetStatusEnum("status").default("pending").notNull(),
  platformPostId: varchar("platform_post_id", { length: 255 }),
  errorMessage: text("error_message"),
  publishedAt: timestamp("published_at"),
  impressions: integer("impressions").default(0).notNull(),
  likes: integer("likes").default(0).notNull(),
  comments: integer("comments").default(0).notNull(),
  shares: integer("shares").default(0).notNull(),
  reach: integer("reach").default(0).notNull(),
  lastMetricsSync: timestamp("last_metrics_sync"),
});

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  imagekitFileId: varchar("imagekit_file_id", { length: 255 }).notNull(),
  url: text("url").notNull(),
  type: mediaTypeEnum("type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const scheduledJobs = pgTable("scheduled_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id")
    .references(() => posts.id, { onDelete: "cascade" })
    .notNull(),
  bullmqJobId: varchar("bullmq_job_id", { length: 255 }).notNull(),
  status: jobStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const autoReplyRules = pgTable("auto_reply_rules", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  connectedAccountId: uuid("connected_account_id")
    .references(() => connectedAccounts.id, { onDelete: "cascade" })
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  triggerType: triggerTypeEnum("trigger_type").notNull(),
  keywords: text("keywords").array(), // Text array for keywords
  replyTemplate: text("reply_template").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  clerkSubscriptionId: varchar("clerk_subscription_id", { length: 255 }).unique(),
  plan: subscriptionPlanEnum("plan").default("free").notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  connectedAccounts: many(connectedAccounts),
  posts: many(posts),
  subscriptions: many(subscriptions),
  autoReplyRules: many(autoReplyRules),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  user: one(users, { fields: [posts.userId], references: [users.id] }),
  targets: many(postTargets),
  mediaAssets: many(mediaAssets),
}));

export const postTargetsRelations = relations(postTargets, ({ one }) => ({
  post: one(posts, { fields: [postTargets.postId], references: [posts.id] }),
}));

export const connectedAccountsRelations = relations(connectedAccounts, ({ one, many }) => ({
  user: one(users, { fields: [connectedAccounts.userId], references: [users.id] }),
  autoReplyRules: many(autoReplyRules),
}));

export const autoReplyRulesRelations = relations(autoReplyRules, ({ one }) => ({
  user: one(users, { fields: [autoReplyRules.userId], references: [users.id] }),
  connectedAccount: one(connectedAccounts, { 
    fields: [autoReplyRules.connectedAccountId], 
    references: [connectedAccounts.id] 
  }),
}));

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
  post: one(posts, { fields: [mediaAssets.postId], references: [posts.id] }),
  user: one(users, { fields: [mediaAssets.userId], references: [users.id] }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
}));

export const scheduledJobsRelations = relations(scheduledJobs, ({ one }) => ({
  post: one(posts, { fields: [scheduledJobs.postId], references: [posts.id] }),
}));
