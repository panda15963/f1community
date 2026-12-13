import type { Circuit } from "../types/circuit";

export async function getCircuits(): Promise<Circuit[]> {
  // TODO: Replace with Supabase query against `circuits` table
  return [];
}

export async function getCircuitById(_id: string): Promise<Circuit | null> {
  void _id;
  // TODO: Replace with Supabase single-row query
  return null;
}
