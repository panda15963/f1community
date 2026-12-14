import { SEED_DRIVERS } from "@/lib/data/f1SeedData";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import type { Driver } from "../types/driver";

type DriverRow = Database["public"]["Tables"]["drivers"]["Row"];

function mapDriverRow(row: DriverRow): Driver {
  return {
    id: row.id,
    number: row.number,
    code: row.code,
    name: row.name,
    nationality: row.nationality,
    teamId: row.team_id,
    teamName: row.team_name,
    points: row.points,
    imageUrl: row.image_url ?? undefined,
  };
}

export async function getDrivers(): Promise<Driver[]> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .order("points", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map(mapDriverRow);
    }
  }

  return [...SEED_DRIVERS].sort((a, b) => b.points - a.points);
}

export async function getDriverById(id: string): Promise<Driver | null> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapDriverRow(data);
    }
  }

  return SEED_DRIVERS.find((driver) => driver.id === id) ?? null;
}
