import { SEED_CIRCUITS } from "@/lib/data/f1SeedData";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import type { Circuit } from "../types/circuit";

type CircuitRow = Database["public"]["Tables"]["circuits"]["Row"];

function mapCircuitRow(row: CircuitRow): Circuit {
  return {
    id: row.id,
    name: row.name,
    country: row.country,
    city: row.city,
    lengthKm: Number(row.length_km),
    laps: row.laps,
    lapRecord: row.lap_record ?? undefined,
    latitude: row.latitude !== null ? Number(row.latitude) : undefined,
    longitude: row.longitude !== null ? Number(row.longitude) : undefined,
  };
}

export async function getCircuits(): Promise<Circuit[]> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("circuits")
      .select("*")
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map(mapCircuitRow);
    }
  }

  return SEED_CIRCUITS;
}

export async function getCircuitById(id: string): Promise<Circuit | null> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("circuits")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapCircuitRow(data);
    }
  }

  return SEED_CIRCUITS.find((circuit) => circuit.id === id) ?? null;
}
