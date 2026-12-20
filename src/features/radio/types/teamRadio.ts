export interface RadioSession {
  sessionKey: number;
  meetingKey: number;
  meetingName: string;
  sessionName: string;
  sessionType: string;
  countryName: string;
  circuitShortName: string;
  year: number;
  dateStart: string;
}

export interface RadioDriver {
  driverNumber: number;
  code: string;
  fullName: string;
  teamName: string;
  teamColor: string;
  headshotUrl: string | null;
}

export interface TeamRadioClip {
  id: string;
  sessionKey: number;
  driverNumber: number;
  date: string;
  recordingUrl: string;
  driverCode: string;
  driverName: string;
  teamName: string;
  teamColor: string;
  headshotUrl: string | null;
}

export interface TeamRadioPayload {
  year: number;
  availableYears: number[];
  sessions: RadioSession[];
  activeSession: RadioSession | null;
  drivers: RadioDriver[];
  clips: TeamRadioClip[];
  fetchedAt: string;
  source: "openf1" | "unavailable";
  error?: string;
}
