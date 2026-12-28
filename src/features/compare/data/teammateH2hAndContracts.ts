export interface TeammateDuelRow {
  teamId: string;
  teamName: string;
  teamColor: string;
  driverA: { id: string; code: string; name: string };
  driverB: { id: string; code: string; name: string };
  qualiA: number;
  qualiB: number;
  raceA: number;
  raceB: number;
  pointsA: number;
  pointsB: number;
}

export interface DriverContractEntry {
  driverId: string;
  driverName: string;
  code: string;
  teamId: string;
  teamName: string;
  teamColor: string;
  contractUntil: "2026" | "2027" | "2028+" | "Multi-Year";
  status: "locked" | "expiring" | "rookie" | "new_team";
  noteKo: string;
  noteEn: string;
}

export const TEAMMATE_H2H_2026: TeammateDuelRow[] = [
  {
    teamId: "mclaren",
    teamName: "McLaren",
    teamColor: "#FF8000",
    driverA: { id: "norris", code: "NOR", name: "Lando Norris" },
    driverB: { id: "piastri", code: "PIA", name: "Oscar Piastri" },
    qualiA: 14,
    qualiB: 10,
    raceA: 13,
    raceB: 11,
    pointsA: 428,
    pointsB: 386,
  },
  {
    teamId: "ferrari",
    teamName: "Ferrari",
    teamColor: "#E8002D",
    driverA: { id: "leclerc", code: "LEC", name: "Charles Leclerc" },
    driverB: { id: "hamilton", code: "HAM", name: "Lewis Hamilton" },
    qualiA: 15,
    qualiB: 9,
    raceA: 13,
    raceB: 11,
    pointsA: 374,
    pointsB: 329,
  },
  {
    teamId: "red-bull",
    teamName: "Red Bull Racing",
    teamColor: "#3671C6",
    driverA: { id: "verstappen", code: "VER", name: "Max Verstappen" },
    driverB: { id: "hadjar", code: "HAD", name: "Isack Hadjar" },
    qualiA: 21,
    qualiB: 3,
    raceA: 20,
    raceB: 4,
    pointsA: 392,
    pointsB: 118,
  },
  {
    teamId: "mercedes",
    teamName: "Mercedes",
    teamColor: "#27F4D2",
    driverA: { id: "russell", code: "RUS", name: "George Russell" },
    driverB: { id: "antonelli", code: "ANT", name: "Kimi Antonelli" },
    qualiA: 16,
    qualiB: 8,
    raceA: 15,
    raceB: 9,
    pointsA: 284,
    pointsB: 196,
  },
  {
    teamId: "aston-martin",
    teamName: "Aston Martin",
    teamColor: "#229971",
    driverA: { id: "alonso", code: "ALO", name: "Fernando Alonso" },
    driverB: { id: "stroll", code: "STR", name: "Lance Stroll" },
    qualiA: 19,
    qualiB: 5,
    raceA: 18,
    raceB: 6,
    pointsA: 132,
    pointsB: 46,
  },
  {
    teamId: "williams",
    teamName: "Williams",
    teamColor: "#1868DB",
    driverA: { id: "sainz", code: "SAI", name: "Carlos Sainz" },
    driverB: { id: "albon", code: "ALB", name: "Alex Albon" },
    qualiA: 13,
    qualiB: 11,
    raceA: 14,
    raceB: 10,
    pointsA: 94,
    pointsB: 82,
  },
  {
    teamId: "alpine",
    teamName: "Alpine",
    teamColor: "#FF87BC",
    driverA: { id: "gasly", code: "GAS", name: "Pierre Gasly" },
    driverB: { id: "colapinto", code: "COL", name: "Franco Colapinto" },
    qualiA: 14,
    qualiB: 10,
    raceA: 13,
    raceB: 11,
    pointsA: 58,
    pointsB: 42,
  },
  {
    teamId: "haas",
    teamName: "Haas F1 Team",
    teamColor: "#B6BABD",
    driverA: { id: "ocon", code: "OCO", name: "Esteban Ocon" },
    driverB: { id: "bearman", code: "BEA", name: "Ollie Bearman" },
    qualiA: 11,
    qualiB: 13,
    raceA: 12,
    raceB: 12,
    pointsA: 52,
    pointsB: 56,
  },
  {
    teamId: "racing-bulls",
    teamName: "Racing Bulls",
    teamColor: "#6692FF",
    driverA: { id: "lawson", code: "LAW", name: "Liam Lawson" },
    driverB: { id: "lindblad", code: "LIN", name: "Arvid Lindblad" },
    qualiA: 15,
    qualiB: 9,
    raceA: 14,
    raceB: 10,
    pointsA: 48,
    pointsB: 31,
  },
  {
    teamId: "audi",
    teamName: "Audi F1 Team",
    teamColor: "#F50537",
    driverA: { id: "hulkenberg", code: "HUL", name: "Nico Hülkenberg" },
    driverB: { id: "bortoleto", code: "BOR", name: "Gabriel Bortoleto" },
    qualiA: 13,
    qualiB: 11,
    raceA: 12,
    raceB: 12,
    pointsA: 39,
    pointsB: 34,
  },
  {
    teamId: "cadillac",
    teamName: "Cadillac F1 Team",
    teamColor: "#C9A44C",
    driverA: { id: "perez", code: "PER", name: "Sergio Pérez" },
    driverB: { id: "bottas", code: "BOT", name: "Valtteri Bottas" },
    qualiA: 10,
    qualiB: 14,
    raceA: 13,
    raceB: 11,
    pointsA: 24,
    pointsB: 22,
  },
];

export const DRIVER_CONTRACTS_2026: DriverContractEntry[] = [
  { driverId: "norris", driverName: "Lando Norris", code: "NOR", teamId: "mclaren", teamName: "McLaren", teamColor: "#FF8000", contractUntil: "2028+", status: "locked", noteKo: "맥라렌 장기 핵심 계약 (2027 이후 다년)", noteEn: "Long-term McLaren franchise deal beyond 2027" },
  { driverId: "piastri", driverName: "Oscar Piastri", code: "PIA", teamId: "mclaren", teamName: "McLaren", teamColor: "#FF8000", contractUntil: "2028+", status: "locked", noteKo: "2028년 이후까지 장기 연장 완료", noteEn: "Extended multi-year beyond 2028" },
  { driverId: "leclerc", driverName: "Charles Leclerc", code: "LEC", teamId: "ferrari", teamName: "Ferrari", teamColor: "#E8002D", contractUntil: "2028+", status: "locked", noteKo: "페라리 장기 프랜차이즈 계약", noteEn: "Long-term Scuderia Ferrari commitment" },
  { driverId: "hamilton", driverName: "Lewis Hamilton", code: "HAM", teamId: "ferrari", teamName: "Ferrari", teamColor: "#E8002D", contractUntil: "2026", status: "expiring", noteKo: "2026년 기본 계약 만료 (+2027 옵션 보유)", noteEn: "Base deal ends 2026 with 2027 option" },
  { driverId: "verstappen", driverName: "Max Verstappen", code: "VER", teamId: "red-bull", teamName: "Red Bull Racing", teamColor: "#3671C6", contractUntil: "2028+", status: "locked", noteKo: "2028년 말까지 계약 (성적 조항 상시 관심)", noteEn: "Contracted through 2028 (performance clauses watched)" },
  { driverId: "hadjar", driverName: "Isack Hadjar", code: "HAD", teamId: "red-bull", teamName: "Red Bull Racing", teamColor: "#3671C6", contractUntil: "2027", status: "locked", noteKo: "레드불 시니어 팀 승격 · 2027년 평가 분기점", noteEn: "Promoted to senior Red Bull squad through 2027" },
  { driverId: "russell", driverName: "George Russell", code: "RUS", teamId: "mercedes", teamName: "Mercedes", teamColor: "#27F4D2", contractUntil: "2027", status: "locked", noteKo: "메르세데스 에이스 리드 드라이버 연장", noteEn: "Mercedes team leader extended through 2027" },
  { driverId: "antonelli", driverName: "Kimi Antonelli", code: "ANT", teamId: "mercedes", teamName: "Mercedes", teamColor: "#27F4D2", contractUntil: "2028+", status: "locked", noteKo: "메르세데스 육성 차세대 프랜차이즈", noteEn: "Long-term Mercedes junior cornerstone" },
  { driverId: "alonso", driverName: "Fernando Alonso", code: "ALO", teamId: "aston-martin", teamName: "Aston Martin", teamColor: "#229971", contractUntil: "2026", status: "expiring", noteKo: "2026 혼다-뉴이 프로젝트 후 은퇴·연장 결정 예정", noteEn: "Deciding future after 2026 Honda-Newey campaign" },
  { driverId: "stroll", driverName: "Lance Stroll", code: "STR", teamId: "aston-martin", teamName: "Aston Martin", teamColor: "#229971", contractUntil: "Multi-Year", status: "locked", noteKo: "애스턴마틴 롤링 다년 계약", noteEn: "Rolling multi-year Aston Martin seat" },
  { driverId: "sainz", driverName: "Carlos Sainz", code: "SAI", teamId: "williams", teamName: "Williams", teamColor: "#1868DB", contractUntil: "2026", status: "expiring", noteKo: "2026년 종료 + 상위 팀 이적 옵션 조항 주목", noteEn: "2026 expiry with top-team exit option" },
  { driverId: "albon", driverName: "Alex Albon", code: "ALB", teamId: "williams", teamName: "Williams", teamColor: "#1868DB", contractUntil: "2027", status: "locked", noteKo: "윌리엄스 핵심 리더 다년 계약", noteEn: "Multi-year Williams cornerstone" },
  { driverId: "gasly", driverName: "Pierre Gasly", code: "GAS", teamId: "alpine", teamName: "Alpine", teamColor: "#FF87BC", contractUntil: "2028+", status: "locked", noteKo: "알핀 메르세데스 PU 시대 리드 계약", noteEn: "Extended through Alpine's Mercedes-PU era" },
  { driverId: "colapinto", driverName: "Franco Colapinto", code: "COL", teamId: "alpine", teamName: "Alpine", teamColor: "#FF87BC", contractUntil: "2026", status: "expiring", noteKo: "2026 정규 시트 성과에 따른 재계약 심사", noteEn: "2026 full-season evaluation year" },
  { driverId: "ocon", driverName: "Esteban Ocon", code: "OCO", teamId: "haas", teamName: "Haas F1 Team", teamColor: "#B6BABD", contractUntil: "2026", status: "expiring", noteKo: "하스 다년 계약 2년 차 · 2027 시장 핵심 베테랑", noteEn: "Second year of Haas deal; key 2027 veteran" },
  { driverId: "bearman", driverName: "Ollie Bearman", code: "BEA", teamId: "haas", teamName: "Haas F1 Team", teamColor: "#B6BABD", contractUntil: "2027", status: "locked", noteKo: "페라리 아카데미 유망주 · 해밀턴 후계 1순위 거론", noteEn: "Ferrari Academy star eyed as future Scuderia seat" },
  { driverId: "lawson", driverName: "Liam Lawson", code: "LAW", teamId: "racing-bulls", teamName: "Racing Bulls", teamColor: "#6692FF", contractUntil: "2026", status: "expiring", noteKo: "레드불 패밀리 2027 라인업 경쟁", noteEn: "Competing within Red Bull 2027 seat shuffle" },
  { driverId: "lindblad", driverName: "Arvid Lindblad", code: "LIN", teamId: "racing-bulls", teamName: "Racing Bulls", teamColor: "#6692FF", contractUntil: "2027", status: "rookie", noteKo: "2026 신인 데뷔 · 레드불 차세대 초신성", noteEn: "2026 rookie debut; Red Bull junior prodigy" },
  { driverId: "hulkenberg", driverName: "Nico Hülkenberg", code: "HUL", teamId: "audi", teamName: "Audi F1 Team", teamColor: "#F50537", contractUntil: "2027", status: "new_team", noteKo: "아우디 워크스 초대 베테랑 개발 드라이버", noteEn: "Inaugural Audi works development leader" },
  { driverId: "bortoleto", driverName: "Gabriel Bortoleto", code: "BOR", teamId: "audi", teamName: "Audi F1 Team", teamColor: "#F50537", contractUntil: "2027", status: "new_team", noteKo: "F2 챔피언 출신 아우디 미래 에이스", noteEn: "F2 Champion leading Audi's long-term future" },
  { driverId: "perez", driverName: "Sergio Pérez", code: "PER", teamId: "cadillac", teamName: "Cadillac F1 Team", teamColor: "#C9A44C", contractUntil: "2027", status: "new_team", noteKo: "11번째 팀 캐딜락 창단 핵심 베테랑 합류", noteEn: "Experienced race winner anchoring Cadillac debut" },
  { driverId: "bottas", driverName: "Valtteri Bottas", code: "BOT", teamId: "cadillac", teamName: "Cadillac F1 Team", teamColor: "#C9A44C", contractUntil: "2027", status: "new_team", noteKo: "10승 베테랑 · 캐딜락 초기 셋업 리드", noteEn: "10-time GP winner guiding Cadillac's launch" },
];
