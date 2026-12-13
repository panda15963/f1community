import type { Driver } from "../types/driver";

export async function getDrivers(): Promise<Driver[]> {
  // TODO: Replace with Supabase query against `drivers` table
  return [];
}

export async function getDriverById(_id: string): Promise<Driver | null> {
  void _id;
  // TODO: Replace with Supabase single-row query
  return null;
}
