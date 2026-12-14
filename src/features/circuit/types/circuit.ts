export interface Circuit {
  id: string;
  name: string;
  country: string;
  city: string;
  lengthKm: number;
  laps: number;
  lapRecord?: string;
  latitude?: number;
  longitude?: number;
}
