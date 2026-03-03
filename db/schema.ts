import { pgTable, uuid, varchar, text, integer, timestamp } from 'drizzle-orm/pg-core';

/**
 * Links Table
 * Stores shortened links with basic click tracking
 */
export const linksTable = pgTable('links', {
  id: uuid('id').primaryKey().defaultRandom(),
  shortCode: varchar('short_code', { length: 10 }).notNull().unique(),
  originalUrl: text('original_url').notNull(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  clicks: integer('clicks').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Type inference for TypeScript
export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
