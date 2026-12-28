export type RegulationCategory =
  | "powerUnit"
  | "aero"
  | "safety"
  | "points"
  | "tiresPit"
  | "sporting";

export type RegulationDecade =
  | "2020s"
  | "2010s"
  | "2000s"
  | "1990s"
  | "1980s"
  | "1970s"
  | "1960s"
  | "1950s";

export type RegulationImpact = "revolutionary" | "major" | "safety";

export interface RegulationMilestone {
  id: string;
  year: number;
  decade: RegulationDecade;
  category: RegulationCategory;
  impact: RegulationImpact;
  titleEn: string;
  titleKo: string;
  summaryEn: string;
  summaryKo: string;
  beforeEn?: string;
  beforeKo?: string;
  afterEn?: string;
  afterKo?: string;
}

export interface EngineEraSpec {
  id: string;
  period: string;
  architectureEn: string;
  architectureKo: string;
  displacement: string;
  peakOutput: string;
  hybridSharePct: number;
  highlightEn: string;
  highlightKo: string;
}

export interface PointsEraSpec {
  id: string;
  period: string;
  scale: string;
  scoringPositions: number;
  fastestLapEn: string;
  fastestLapKo: string;
  notesEn: string;
  notesKo: string;
}

export interface Spec2026Comparison {
  id: string;
  category: RegulationCategory;
  metricEn: string;
  metricKo: string;
  prev2025En: string;
  prev2025Ko: string;
  next2026En: string;
  next2026Ko: string;
  deltaBadge: string;
}

export interface F1FlagRule {
  id: string;
  nameEn: string;
  nameKo: string;
  /** Visual pattern rendered as an authentic mini flag swatch */
  pattern:
    | "green"
    | "yellow"
    | "red"
    | "yellowRed"
    | "white"
    | "blue"
    | "black"
    | "blackOrange"
    | "blackWhite"
    | "checkered";
  /** Marks high-impact flags (e.g. Red, Yellow, Blue, Black) for visual emphasis */
  isCritical?: boolean;
  meaningEn: string;
  meaningKo: string;
  driverActionEn: string;
  driverActionKo: string;
}

export type RulebookChapterId =
  | "sporting"
  | "driving"
  | "pitTyre"
  | "scrutineering"
  | "technical"
  | "financial";

export type RuleImportance = "critical" | "major" | "standard";

export interface RulebookChapterMeta {
  id: RulebookChapterId;
  code: string;
  color: string;
  titleEn: string;
  titleKo: string;
  subtitleEn: string;
  subtitleKo: string;
}

export interface F1RulebookEntry {
  id: string;
  chapter: RulebookChapterId;
  articleRef: string;
  importance: RuleImportance;
  /** Optional high-alert tag such as DSQ, RACE BAN, MANDATORY */
  alertTagEn?: string;
  alertTagKo?: string;
  titleEn: string;
  titleKo: string;
  /** Single-line golden rule shown in an emphasized callout strip */
  keyRuleEn: string;
  keyRuleKo: string;
  /** Detailed description supporting **bold** markers for key numbers/clauses */
  detailEn: string;
  detailKo: string;
  /** Real-world example or steward consequence */
  consequenceEn?: string;
  consequenceKo?: string;
}

export interface F1PenaltyRule {
  id: string;
  nameEn: string;
  nameKo: string;
  severity: "minor" | "major" | "severe";
  executionEn: string;
  executionKo: string;
  commonTriggersEn: string;
  commonTriggersKo: string;
}

export interface ShortenedRacePointsRule {
  id: string;
  distanceEn: string;
  distanceKo: string;
  scale: string;
  noteEn: string;
  noteKo: string;
}

export interface PuComponentAllocation {
  id: string;
  componentEn: string;
  componentKo: string;
  seasonLimit: string;
  firstExtraPenalty: string;
  subsequentPenalty: string;
}

export interface AtrAllocationRow {
  id: string;
  wccPosEn: string;
  wccPosKo: string;
  allocationPct: number;
  windTunnelRuns: number;
  cfdGeometries: number;
  noteEn?: string;
  noteKo?: string;
}

export interface BannedInnovationItem {
  id: string;
  yearsActive: string;
  bannedYear: number;
  pioneerTeam: string;
  teamColor: string;
  nameEn: string;
  nameKo: string;
  howItWorkedEn: string;
  howItWorkedKo: string;
  whyBannedEn: string;
  whyBannedKo: string;
}
