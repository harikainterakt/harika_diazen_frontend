import { pgTable, text, serial, integer, boolean, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const molecules = pgTable("molecules", {
  id: serial("id").primaryKey(),
  smiles: text("smiles").notNull(),
  name: text("name"),
  molecularWeight: real("molecular_weight"),
  logP: real("log_p"),
  tpsa: real("tpsa"),
  hbd: integer("hbd"),
  hba: integer("hba"),
  score: real("score"),
  properties: jsonb("properties"),
});

export const optimizationConfigs = pgTable("optimization_configs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  seedSmiles: text("seed_smiles").notNull(),
  model: text("model").notNull(),
  numMolecules: integer("num_molecules").notNull(),
  objectives: jsonb("objectives").notNull(),
  advancedOptions: jsonb("advanced_options"),
});

export const generationResults = pgTable("generation_results", {
  id: serial("id").primaryKey(),
  configId: integer("config_id").references(() => optimizationConfigs.id),
  molecules: jsonb("molecules").notNull(),
  status: text("status").notNull(),
  progress: real("progress"),
  createdAt: text("created_at"),
});

export const dockingTargets = pgTable("docking_targets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  pdbId: text("pdb_id").notNull(),
  description: text("description"),
  targetType: text("target_type").notNull(), // 'kinase', 'protease', 'receptor', etc.
  bindingSite: jsonb("binding_site"), // coordinates for binding site
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

export const dockingResults = pgTable("docking_results", {
  id: serial("id").primaryKey(),
  moleculeId: integer("molecule_id").references(() => molecules.id),
  targetId: integer("target_id").references(() => dockingTargets.id),
  dockingScore: real("docking_score").notNull(), // kcal/mol
  bindingAffinity: real("binding_affinity"), // nM
  poseRmsd: real("pose_rmsd"),
  interactions: jsonb("interactions").default([]),
  poseData: text("pose_data"), // SDF format
  backend: text("backend").notNull(), // 'vina', 'glide', 'rdock'
  confidence: text("confidence"), // 'high', 'medium', 'low'
  createdAt: timestamp("created_at").defaultNow()
});

export const customProperties = pgTable("custom_properties", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'custom', 'structural', 'admet', etc.
  unit: text("unit"),
  hasRange: boolean("has_range").notNull().default(false),
  rangeMin: real("range_min"),
  rangeMax: real("range_max"),
  rangeStep: real("range_step"),
  calculationType: text("calculation_type"), // 'backend', 'model', 'manual'
  calculationConfig: jsonb("calculation_config"), // config for backend calculation
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertMoleculeSchema = createInsertSchema(molecules).omit({
  id: true,
});

export const insertOptimizationConfigSchema = createInsertSchema(optimizationConfigs).omit({
  id: true,
});

export const insertGenerationResultSchema = createInsertSchema(generationResults).omit({
  id: true,
});

export const insertDockingTargetSchema = createInsertSchema(dockingTargets).omit({
  id: true,
  createdAt: true,
});

export const insertDockingResultSchema = createInsertSchema(dockingResults).omit({
  id: true,
  createdAt: true,
});

export const insertCustomPropertySchema = createInsertSchema(customProperties).omit({
  id: true,
  createdAt: true,
});

export type InsertMolecule = z.infer<typeof insertMoleculeSchema>;
export type Molecule = typeof molecules.$inferSelect;

export type InsertOptimizationConfig = z.infer<typeof insertOptimizationConfigSchema>;
export type OptimizationConfig = typeof optimizationConfigs.$inferSelect;

export type InsertGenerationResult = z.infer<typeof insertGenerationResultSchema>;
export type GenerationResult = typeof generationResults.$inferSelect;

export type InsertDockingTarget = z.infer<typeof insertDockingTargetSchema>;
export type DockingTarget = typeof dockingTargets.$inferSelect;

export type InsertDockingResult = z.infer<typeof insertDockingResultSchema>;
export type DockingResult = typeof dockingResults.$inferSelect;

export type InsertCustomProperty = z.infer<typeof insertCustomPropertySchema>;
export type CustomProperty = typeof customProperties.$inferSelect;
