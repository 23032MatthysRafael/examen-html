import { pgTable, uuid, text, integer, timestamp } from "drizzle-orm/pg-core";

export const catalogTable = pgTable("catalog_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),           
  subtitle: text("subtitle").notNull(),    
  category: text("category").notNull(),     
  rating: integer("rating").default(5).notNull(),      
  numericValue: integer("numeric_value").default(0).notNull(), 
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CatalogItem = typeof catalogTable.$inferSelect;
