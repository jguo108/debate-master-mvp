import type { DebateRepository } from "./repository";
import { createMockRepository } from "./mock-repository";

/**
 * Single switch point for backend:
 * - Now: in-memory + localStorage mock
 * - Later: import createSupabaseRepository from './supabase-repository'
 *   and return it when env NEXT_PUBLIC_USE_SUPABASE === 'true'
 */
export function getDebateRepository(): DebateRepository {
  return createMockRepository();
}

export type { DebateRepository } from "./repository";
export * from "./types";
