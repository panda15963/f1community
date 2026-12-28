export type DriverRecordCategory =
  | "titles"
  | "wins"
  | "poles"
  | "podiums"
  | "fastestLaps"
  | "starts";

export interface AllTimeLeaderEntry {
  rank: number;
  name: string;
  nationality: string;
  value: number;
  valueLabel?: string;
  accentColor: string;
  eraNoteKo: string;
  eraNoteEn: string;
  active?: boolean;
}

export interface MilestoneRecordItem {
  id: string;
  categoryKo: string;
  categoryEn: string;
  accentColor: string;
  titleKo: string;
  titleEn: string;
  recordValue: string;
  holderKo: string;
  holderEn: string;
  detailKo: string;
  detailEn: string;
}

const C = {
  ferrari: "#E8002D",
  mercedes: "#27F4D2",
  redBull: "#3671C6",
  mclaren: "#FF8000",
  williams: "#1868DB",
  lotus: "#FFB800",
  aston: "#229971",
  renault: "#EAB308",
  brabham: "#007A5E",
  tyrrell: "#1E5BC6",
  benetton: "#00A0DC",
  cooper: "#005A32",
  audi: "#F50537",
  cadillac: "#C9A44C",
} as const;

export const ALL_TIME_DRIVER_RECORDS: Record<
  DriverRecordCategory,
  AllTimeLeaderEntry[]
> = {
  titles: [
    { rank: 1, name: "Michael Schumacher", nationality: "GER", value: 7, accentColor: C.ferrari, eraNoteKo: "1994–95 · 2000–04 (5연패)", eraNoteEn: "1994–95, 2000–04 (5 straight)" },
    { rank: 1, name: "Lewis Hamilton", nationality: "GBR", value: 7, accentColor: C.mercedes, eraNoteKo: "2008 · 2014–15 · 2017–20", eraNoteEn: "2008, 2014–15, 2017–20", active: true },
    { rank: 3, name: "Juan Manuel Fangio", nationality: "ARG", value: 5, accentColor: C.ferrari, eraNoteKo: "1951 · 1954–57 (4개 팀 우승)", eraNoteEn: "1951, 1954–57 (4 different teams)" },
    { rank: 4, name: "Alain Prost", nationality: "FRA", value: 4, accentColor: C.mclaren, eraNoteKo: "1985–86 · 1989 · 1993", eraNoteEn: "1985–86, 1989, 1993" },
    { rank: 4, name: "Sebastian Vettel", nationality: "GER", value: 4, accentColor: C.redBull, eraNoteKo: "2010–13 (레드불 4연패)", eraNoteEn: "2010–13 (4 straight with Red Bull)" },
    { rank: 4, name: "Max Verstappen", nationality: "NED", value: 4, accentColor: C.redBull, eraNoteKo: "2021–24 (레드불 4연패)", eraNoteEn: "2021–24 (4 straight with Red Bull)", active: true },
    { rank: 7, name: "Ayrton Senna", nationality: "BRA", value: 3, accentColor: C.mclaren, eraNoteKo: "1988 · 1990 · 1991 (맥라렌)", eraNoteEn: "1988, 1990, 1991 (McLaren)" },
    { rank: 7, name: "Niki Lauda", nationality: "AUT", value: 3, accentColor: C.ferrari, eraNoteKo: "1975 · 1977 · 1984", eraNoteEn: "1975, 1977, 1984" },
    { rank: 7, name: "Jackie Stewart", nationality: "GBR", value: 3, accentColor: C.tyrrell, eraNoteKo: "1969 · 1971 · 1973", eraNoteEn: "1969, 1971, 1973" },
    { rank: 7, name: "Jack Brabham / Nelson Piquet", nationality: "AUS / BRA", value: 3, accentColor: C.brabham, eraNoteKo: "브라밤 59·60·66 / 피케 81·83·87", eraNoteEn: "Brabham 59·60·66 / Piquet 81·83·87" },
  ],
  wins: [
    { rank: 1, name: "Lewis Hamilton", nationality: "GBR", value: 105, valueLabel: "105+", accentColor: C.ferrari, eraNoteKo: "F1 최초 통산 100승 돌파", eraNoteEn: "First driver past 100 GP wins", active: true },
    { rank: 2, name: "Michael Schumacher", nationality: "GER", value: 91, accentColor: C.ferrari, eraNoteKo: "페라리 72승 · 베네통 19승", eraNoteEn: "72 with Ferrari, 19 with Benetton" },
    { rank: 3, name: "Max Verstappen", nationality: "NED", value: 67, valueLabel: "67+", accentColor: C.redBull, eraNoteKo: "2023 단일 시즌 19승 신기록", eraNoteEn: "Record 19 wins in 2023 season", active: true },
    { rank: 4, name: "Sebastian Vettel", nationality: "GER", value: 53, accentColor: C.redBull, eraNoteKo: "레드불 38승 · 페라리 14승 · 토로로소 1승", eraNoteEn: "Red Bull 38, Ferrari 14, Toro Rosso 1" },
    { rank: 5, name: "Alain Prost", nationality: "FRA", value: 51, accentColor: C.mclaren, eraNoteKo: "맥라렌 30승 · 르노 9승 · 윌리엄스 7승 · 페라리 5승", eraNoteEn: "McLaren 30, Renault 9, Williams 7, Ferrari 5" },
    { rank: 6, name: "Ayrton Senna", nationality: "BRA", value: 41, accentColor: C.mclaren, eraNoteKo: "모나코 최다 6승의 황제", eraNoteEn: "All-time Monaco king with 6 wins" },
    { rank: 7, name: "Fernando Alonso", nationality: "ESP", value: 32, accentColor: C.aston, eraNoteKo: "르노 17승 · 페라리 11승 · 맥라렌 4승", eraNoteEn: "Renault 17, Ferrari 11, McLaren 4", active: true },
    { rank: 8, name: "Nigel Mansell", nationality: "GBR", value: 31, accentColor: C.williams, eraNoteKo: "윌리엄스 28승 · 페라리 3승", eraNoteEn: "Williams 28, Ferrari 3" },
    { rank: 9, name: "Jackie Stewart", nationality: "GBR", value: 27, accentColor: C.tyrrell, eraNoteKo: "99전 27승 (승률 27.3%)", eraNoteEn: "27 wins from just 99 starts (27.3%)" },
    { rank: 10, name: "Jim Clark / Niki Lauda", nationality: "GBR / AUT", value: 25, accentColor: C.lotus, eraNoteKo: "클라크 72전 25승 / 라우다 171전 25승", eraNoteEn: "Clark 25 in 72 starts / Lauda 25 in 171" },
  ],
  poles: [
    { rank: 1, name: "Lewis Hamilton", nationality: "GBR", value: 104, accentColor: C.mercedes, eraNoteKo: "F1 사상 유일 통산 100폴 돌파", eraNoteEn: "Only driver past 100 pole positions", active: true },
    { rank: 2, name: "Michael Schumacher", nationality: "GER", value: 68, accentColor: C.ferrari, eraNoteKo: "페라리 58폴 · 베네통 10폴", eraNoteEn: "58 Ferrari, 10 Benetton" },
    { rank: 3, name: "Ayrton Senna", nationality: "BRA", value: 65, accentColor: C.mclaren, eraNoteKo: "161전 65폴 (폴 비율 40.4%)", eraNoteEn: "65 poles in 161 starts (40.4%)" },
    { rank: 4, name: "Sebastian Vettel", nationality: "GER", value: 57, accentColor: C.redBull, eraNoteKo: "2011 단일 시즌 15폴 역대 최다", eraNoteEn: "Record 15 poles in a single season (2011)" },
    { rank: 5, name: "Max Verstappen", nationality: "NED", value: 44, valueLabel: "44+", accentColor: C.redBull, eraNoteKo: "2023–24 8연속 폴(세나 타이)", eraNoteEn: "Tied Senna's 8 consecutive poles", active: true },
    { rank: 6, name: "Jim Clark", nationality: "GBR", value: 33, accentColor: C.lotus, eraNoteKo: "72전 33폴 (폴 비율 45.8%)", eraNoteEn: "33 poles in 72 starts (45.8%)" },
    { rank: 6, name: "Alain Prost", nationality: "FRA", value: 33, accentColor: C.williams, eraNoteKo: "1993 윌리엄스 단일 시즌 13폴", eraNoteEn: "13 poles in 1993 title campaign" },
    { rank: 8, name: "Nigel Mansell", nationality: "GBR", value: 32, accentColor: C.williams, eraNoteKo: "1992 16전 중 14폴 (87.5%)", eraNoteEn: "14 poles in 16 races in 1992 (87.5%)" },
    { rank: 9, name: "Nico Rosberg", nationality: "GER", value: 30, accentColor: C.mercedes, eraNoteKo: "메르세데스 하이브리드 예선 스페셜리스트", eraNoteEn: "Mercedes hybrid-era qualifying star" },
    { rank: 10, name: "Juan Manuel Fangio", nationality: "ARG", value: 29, accentColor: C.ferrari, eraNoteKo: "51전 29폴 (역대 최고 56.9%!)", eraNoteEn: "29 poles in 51 starts (all-time 56.9%!)" },
  ],
  podiums: [
    { rank: 1, name: "Lewis Hamilton", nationality: "GBR", value: 202, valueLabel: "202+", accentColor: C.mercedes, eraNoteKo: "F1 사상 최초 통산 200포디움", eraNoteEn: "First driver to reach 200 podiums", active: true },
    { rank: 2, name: "Michael Schumacher", nationality: "GER", value: 155, accentColor: C.ferrari, eraNoteKo: "2002 시즌 전 경기(17/17) 포디움 100%", eraNoteEn: "100% podium rate in 2002 (17/17)" },
    { rank: 3, name: "Sebastian Vettel", nationality: "GER", value: 122, accentColor: C.redBull, eraNoteKo: "레드불·페라리·애스턴마틴 통산", eraNoteEn: "Red Bull, Ferrari & Aston Martin" },
    { rank: 4, name: "Max Verstappen", nationality: "NED", value: 116, valueLabel: "116+", accentColor: C.redBull, eraNoteKo: "2023 단일 시즌 21포디움 신기록", eraNoteEn: "Record 21 podiums in 2023 season", active: true },
    { rank: 5, name: "Alain Prost", nationality: "FRA", value: 106, accentColor: C.mclaren, eraNoteKo: "통산 출전의 53.3% 포디움", eraNoteEn: "Podium in 53.3% of all starts" },
    { rank: 5, name: "Fernando Alonso", nationality: "ESP", value: 106, accentColor: C.aston, eraNoteKo: "2003~2023 20년 넘는 포디움 커리어", eraNoteEn: "20+ year span of F1 podiums", active: true },
    { rank: 7, name: "Kimi Räikkönen", nationality: "FIN", value: 103, accentColor: C.ferrari, eraNoteKo: "맥라렌·페라리·로터스 통산 103회", eraNoteEn: "103 podiums across McLaren, Ferrari, Lotus" },
    { rank: 8, name: "Ayrton Senna", nationality: "BRA", value: 80, accentColor: C.mclaren, eraNoteKo: "161전 80포디움 (49.7%)", eraNoteEn: "80 podiums in 161 starts (49.7%)" },
    { rank: 9, name: "Rubens Barrichello", nationality: "BRA", value: 68, accentColor: C.ferrari, eraNoteKo: "페라리·브라운 GP 핵심 포디움 기록", eraNoteEn: "Key Ferrari & Brawn GP podium scorer" },
    { rank: 10, name: "Valtteri Bottas", nationality: "FIN", value: 67, accentColor: C.mercedes, eraNoteKo: "메르세데스 5연속 WCC 공신", eraNoteEn: "Pillar of Mercedes' 5 straight WCCs", active: true },
  ],
  fastestLaps: [
    { rank: 1, name: "Michael Schumacher", nationality: "GER", value: 77, accentColor: C.ferrari, eraNoteKo: "역대 최다 패스티스트 랩 기록 보유", eraNoteEn: "All-time F1 fastest laps record holder" },
    { rank: 2, name: "Lewis Hamilton", nationality: "GBR", value: 67, valueLabel: "67+", accentColor: C.mercedes, eraNoteKo: "현역 최다 패스티스트 랩", eraNoteEn: "Most fastest laps among active drivers", active: true },
    { rank: 3, name: "Kimi Räikkönen", nationality: "FIN", value: 46, accentColor: C.ferrari, eraNoteKo: "2005·2008 단일 시즌 10회 기록", eraNoteEn: "10 fastest laps in both 2005 & 2008" },
    { rank: 4, name: "Alain Prost", nationality: "FRA", value: 41, accentColor: C.mclaren, eraNoteKo: "레이스 페이스 관리의 대명사", eraNoteEn: "Master of race-distance pace" },
    { rank: 5, name: "Sebastian Vettel", nationality: "GER", value: 38, accentColor: C.redBull, eraNoteKo: "레드불·페라리 통산 38회", eraNoteEn: "38 across Red Bull & Ferrari" },
    { rank: 6, name: "Max Verstappen", nationality: "NED", value: 36, valueLabel: "36+", accentColor: C.redBull, eraNoteKo: "2023 단일 시즌 9회 기록", eraNoteEn: "9 fastest laps in 2023 campaign", active: true },
    { rank: 7, name: "Nigel Mansell", nationality: "GBR", value: 30, accentColor: C.williams, eraNoteKo: "1992 시즌 8회 패스티스트 랩", eraNoteEn: "8 fastest laps in 1992 season" },
    { rank: 8, name: "Jim Clark", nationality: "GBR", value: 28, accentColor: C.lotus, eraNoteKo: "72전 28회 (38.9% 경이적 비율)", eraNoteEn: "28 in 72 starts (38.9% rate)" },
    { rank: 9, name: "Mika Häkkinen", nationality: "FIN", value: 25, accentColor: C.mclaren, eraNoteKo: "맥라렌 2연패(1998–99) 주역", eraNoteEn: "McLaren back-to-back champion" },
    { rank: 10, name: "Niki Lauda", nationality: "AUT", value: 24, accentColor: C.ferrari, eraNoteKo: "페라리·브라밤·맥라렌 통산", eraNoteEn: "Across Ferrari, Brabham & McLaren" },
  ],
  starts: [
    { rank: 1, name: "Fernando Alonso", nationality: "ESP", value: 425, valueLabel: "425+", accentColor: C.aston, eraNoteKo: "F1 사상 최초 400GP 출전 돌파", eraNoteEn: "First driver past 400 GP starts", active: true },
    { rank: 2, name: "Lewis Hamilton", nationality: "GBR", value: 380, valueLabel: "380+", accentColor: C.ferrari, eraNoteKo: "2007 데뷔 이래 20번째 시즌", eraNoteEn: "20th F1 season since 2007 debut", active: true },
    { rank: 3, name: "Kimi Räikkönen", nationality: "FIN", value: 349, accentColor: C.ferrari, eraNoteKo: "2001–2021 아이스맨 커리어", eraNoteEn: "2001–2021 'Iceman' career" },
    { rank: 4, name: "Rubens Barrichello", nationality: "BRA", value: 322, accentColor: C.ferrari, eraNoteKo: "1993–2011 19시즌 연속 출전", eraNoteEn: "19 straight seasons (1993–2011)" },
    { rank: 5, name: "Jenson Button", nationality: "GBR", value: 306, accentColor: C.mclaren, eraNoteKo: "2009 브라운 GP 챔피언", eraNoteEn: "2009 Brawn GP World Champion" },
    { rank: 5, name: "Michael Schumacher", nationality: "GER", value: 306, accentColor: C.ferrari, eraNoteKo: "1991–2006 · 2010–2012", eraNoteEn: "1991–2006 & 2010–2012" },
    { rank: 7, name: "Sebastian Vettel", nationality: "GER", value: 299, accentColor: C.redBull, eraNoteKo: "2007–2022 4회 챔피언", eraNoteEn: "4x Champion (2007–2022)" },
    { rank: 8, name: "Sergio Pérez", nationality: "MEX", value: 281, valueLabel: "281+", accentColor: C.cadillac, eraNoteKo: "2026 캐딜락 F1 합류 베테랑", eraNoteEn: "Veteran joining Cadillac F1 in 2026", active: true },
    { rank: 9, name: "Nico Hülkenberg", nationality: "GER", value: 250, valueLabel: "250+", accentColor: C.audi, eraNoteKo: "2026 아우디 팩토리 팀 리더", eraNoteEn: "Audi factory team veteran in 2026", active: true },
    { rank: 10, name: "Valtteri Bottas", nationality: "FIN", value: 246, valueLabel: "246+", accentColor: C.cadillac, eraNoteKo: "2026 캐딜락 F1 베테랑 듀오", eraNoteEn: "Cadillac F1 veteran lineup in 2026", active: true },
  ],
};

export const ALL_TIME_CONSTRUCTOR_TITLES: AllTimeLeaderEntry[] = [
  { rank: 1, name: "Ferrari", nationality: "ITA", value: 16, accentColor: C.ferrari, eraNoteKo: "1961~2008 · 역대 최다 WCC", eraNoteEn: "1961–2008 · All-time WCC leader", active: true },
  { rank: 2, name: "McLaren", nationality: "GBR", value: 10, accentColor: C.mclaren, eraNoteKo: "1974~2026 · 최근 연속 제패", eraNoteEn: "1974–2026 · Back on top", active: true },
  { rank: 3, name: "Williams", nationality: "GBR", value: 9, accentColor: C.williams, eraNoteKo: "1980~1997 황금 왕조", eraNoteEn: "1980–1997 engineering dynasty", active: true },
  { rank: 4, name: "Mercedes", nationality: "GER", value: 8, accentColor: C.mercedes, eraNoteKo: "2014–2021 역대 최다 8연패", eraNoteEn: "Record 8 consecutive WCCs (2014–2021)", active: true },
  { rank: 5, name: "Team Lotus", nationality: "GBR", value: 7, accentColor: C.lotus, eraNoteKo: "1963~1978 콜린 채프먼 혁신", eraNoteEn: "1963–1978 Colin Chapman era" },
  { rank: 6, name: "Red Bull Racing", nationality: "AUT", value: 6, accentColor: C.redBull, eraNoteKo: "2010–13 · 2022–23", eraNoteEn: "2010–13 & 2022–23", active: true },
  { rank: 7, name: "Cooper", nationality: "GBR", value: 2, accentColor: C.cooper, eraNoteKo: "1959–1960 미드십 혁명", eraNoteEn: "1959–1960 rear-engine pioneers" },
  { rank: 7, name: "Brabham", nationality: "GBR", value: 2, accentColor: C.brabham, eraNoteKo: "1966–1967 자가 제작 챔피언", eraNoteEn: "1966–1967 owner-driver glory" },
  { rank: 7, name: "Renault", nationality: "FRA", value: 2, accentColor: C.renault, eraNoteKo: "2005–2006 알론소 2연패", eraNoteEn: "2005–2006 Alonso era" },
];

export const ALL_TIME_CONSTRUCTOR_WINS: AllTimeLeaderEntry[] = [
  { rank: 1, name: "Ferrari", nationality: "ITA", value: 248, valueLabel: "248+", accentColor: C.ferrari, eraNoteKo: "1950년부터 모든 시즌 참가 유일 팀", eraNoteEn: "Only team in every season since 1950", active: true },
  { rank: 2, name: "McLaren", nationality: "GBR", value: 195, valueLabel: "195+", accentColor: C.mclaren, eraNoteKo: "200승 고지 눈앞의 명가", eraNoteEn: "Approaching 200 Grand Prix victories", active: true },
  { rank: 3, name: "Mercedes", nationality: "GER", value: 129, valueLabel: "129+", accentColor: C.mercedes, eraNoteKo: "하이브리드 시대 압도적 승률", eraNoteEn: "Dominant hybrid-era win rate", active: true },
  { rank: 4, name: "Red Bull Racing", nationality: "AUT", value: 124, valueLabel: "124+", accentColor: C.redBull, eraNoteKo: "2005 창단 후 초고속 120승 돌파", eraNoteEn: "120+ wins since 2005 debut", active: true },
  { rank: 5, name: "Williams", nationality: "GBR", value: 114, accentColor: C.williams, eraNoteKo: "1980~90년대 공력·액티브 제패", eraNoteEn: "1980s–90s technical powerhouse", active: true },
  { rank: 6, name: "Team Lotus", nationality: "GBR", value: 79, accentColor: C.lotus, eraNoteKo: "모노코크·그라운드 이펙트 원조", eraNoteEn: "Monocoque & ground-effect pioneers" },
  { rank: 7, name: "Brabham", nationality: "GBR", value: 35, accentColor: C.brabham, eraNoteKo: "1962–1992", eraNoteEn: "1962–1992" },
  { rank: 7, name: "Renault", nationality: "FRA", value: 35, accentColor: C.renault, eraNoteKo: "F1 최초 터보차저 도입 팀", eraNoteEn: "First turbocharger pioneer in F1" },
  { rank: 9, name: "Benetton", nationality: "GBR / ITA", value: 27, accentColor: C.benetton, eraNoteKo: "슈마허 초기 2연패(1994–95)", eraNoteEn: "Schumacher's first two titles" },
  { rank: 10, name: "Tyrrell", nationality: "GBR", value: 23, accentColor: C.tyrrell, eraNoteKo: "재키 스튜어트 & 6륜차 P34", eraNoteEn: "Jackie Stewart & 6-wheeled P34" },
];

export const F1_MILESTONE_RECORDS: MilestoneRecordItem[] = [
  {
    id: "youngest-start",
    categoryKo: "최연소 데뷔",
    categoryEn: "YOUNGEST START",
    accentColor: C.redBull,
    titleKo: "역대 최연소 F1 그랑프리 데뷔",
    titleEn: "Youngest F1 Race Starter",
    recordValue: "17세 166일",
    holderKo: "막스 페르스타펜 (2015 호주 GP · 토로 로소)",
    holderEn: "Max Verstappen (2015 Australian GP · Toro Rosso)",
    detailKo: "이후 FIA가 만 18세 이상 슈퍼라이선스 연령 제한을 신설해 사실상 영구 불멸의 기록이 되었습니다.",
    detailEn: "FIA subsequently introduced the age-18 Super Licence rule, making this record virtually unbreakable.",
  },
  {
    id: "youngest-winner",
    categoryKo: "최연소 우승",
    categoryEn: "YOUNGEST WINNER",
    accentColor: C.redBull,
    titleKo: "역대 최연소 그랑프리 우승",
    titleEn: "Youngest Grand Prix Winner",
    recordValue: "18세 228일",
    holderKo: "막스 페르스타펜 (2016 스페인 GP · 레드불)",
    holderEn: "Max Verstappen (2016 Spanish GP · Red Bull)",
    detailKo: "레드불 승격 데뷔전에서 메르세데스 동반 리타이어 이후 키미 라이코넨을 끝까지 막아내며 첫 우승을 차지했습니다.",
    detailEn: "Won on his Red Bull debut in Barcelona, holding off Kimi Räikkönen on worn tyres.",
  },
  {
    id: "youngest-wdc",
    categoryKo: "최연소 챔피언",
    categoryEn: "YOUNGEST WDC",
    accentColor: C.redBull,
    titleKo: "역대 최연소 F1 월드 챔피언",
    titleEn: "Youngest World Champion",
    recordValue: "23세 134일",
    holderKo: "세바스찬 베텔 (2010 아부다비 GP · 레드불)",
    holderEn: "Sebastian Vettel (2010 Abu Dhabi GP · Red Bull)",
    detailKo: "2010년 최종전에서 알론소·웨버·해밀턴과의 4파전을 뒤집고 시즌 처음이자 마지막으로 1위에 올라 챔피언이 되었습니다.",
    detailEn: "Led the 2010 standings for the very first time after the Abu Dhabi finale to beat Alonso, Webber & Hamilton.",
  },
  {
    id: "oldest-wdc",
    categoryKo: "최고령 챔피언",
    categoryEn: "OLDEST WDC",
    accentColor: C.ferrari,
    titleKo: "역대 최고령 F1 월드 챔피언",
    titleEn: "Oldest World Champion",
    recordValue: "46세 41일",
    holderKo: "후안 마누엘 판지오 (1957 · 마세라티 250F)",
    holderEn: "Juan Manuel Fangio (1957 · Maserati 250F)",
    detailKo: "1957년 뉘르부르크링에서 48초 격차를 뒤집고 5번째 월드 타이틀을 거머쥔 전설의 기록입니다.",
    detailEn: "Capped his fifth title at age 46 with the legendary 1957 Nürburgring comeback drive.",
  },
  {
    id: "season-wins",
    categoryKo: "단일 시즌 최다승",
    categoryEn: "SEASON WINS",
    accentColor: C.redBull,
    titleKo: "단일 시즌 최다 우승 & 최다 포인트",
    titleEn: "Most Wins & Points in a Single Season",
    recordValue: "19승 / 22전 (86.4%)",
    holderKo: "막스 페르스타펜 (2023 · 575 pts · 1,003랩 선두)",
    holderEn: "Max Verstappen (2023 · 575 pts · 1,003 laps led)",
    detailKo: "한 시즌 1,000랩 이상 선두 주행, 21회 포디움, 2위와 290점 격차 등 단일 시즌 모든 지표를 갈아치웠습니다.",
    detailEn: "First driver to lead 1,000+ laps in one season, scoring 575 points and 21 podiums.",
  },
  {
    id: "consecutive-wins",
    categoryKo: "최다 연승",
    categoryEn: "WIN STREAK",
    accentColor: C.redBull,
    titleKo: "역대 최다 연속 그랑프리 우승",
    titleEn: "Most Consecutive GP Wins",
    recordValue: "10연승",
    holderKo: "막스 페르스타펜 (2023 마이애미 ~ 이탈리아 GP)",
    holderEn: "Max Verstappen (2023 Miami to Italian GP)",
    detailKo: "세바스찬 베텔이 2013년 세운 9연승 기록을 10년 만에 경신했습니다.",
    detailEn: "Broke Sebastian Vettel's 2013 nine-race winning streak at Monza.",
  },
  {
    id: "team-dominance",
    categoryKo: "팀 시즌 승률",
    categoryEn: "TEAM WIN RATE",
    accentColor: C.mclaren,
    titleKo: "단일 시즌 최고 컨스트럭터 승률",
    titleEn: "Highest Constructor Season Win Rate",
    recordValue: "95.5% (21/22승)",
    holderKo: "레드불 RB19 (2023) · 2위 맥라렌 MP4/4 (1988, 93.8%)",
    holderEn: "Red Bull RB19 (2023) · #2 McLaren MP4/4 (1988, 93.8%)",
    detailKo: "2023 레드불은 싱가포르 GP 단 1경기를 제외한 21전을 쓸어 담았고, 1988 맥라렌은 16전 15승을 기록했습니다.",
    detailEn: "Red Bull won 21 of 22 races in 2023 (missing only Singapore), edging McLaren's 15/16 in 1988.",
  },
  {
    id: "consecutive-wcc",
    categoryKo: "팀 최다 연패",
    categoryEn: "WCC DYNASTY",
    accentColor: C.mercedes,
    titleKo: "역대 최다 연속 컨스트럭터 챔피언십",
    titleEn: "Most Consecutive Constructors' Titles",
    recordValue: "8연패 (2014–2021)",
    holderKo: "메르세데스-AMG 페트로나스 F1 팀",
    holderEn: "Mercedes-AMG PETRONAS F1 Team",
    detailKo: "터보-하이브리드 시대 개막과 함께 8년 연속 WCC를 차지하며 페라리의 6연패(1999–2004) 기록을 넘어섰습니다.",
    detailEn: "Surpassed Ferrari's six-in-a-row (1999–2004) with eight unbroken hybrid-era titles.",
  },
  {
    id: "grand-slams",
    categoryKo: "그랜드 슬램",
    categoryEn: "GRAND SLAMS",
    accentColor: C.lotus,
    titleKo: "역대 최다 그랜드 슬램 (폴·전랩선두·FL·우승)",
    titleEn: "Most Career Grand Slams",
    recordValue: "8회",
    holderKo: "짐 클라크 (로터스) · 2위 해밀턴(6) · 페르스타펜(5+)",
    holderEn: "Jim Clark (Lotus) · #2 Hamilton (6) · Verstappen (5+)",
    detailKo: "1960년대 단 72경기 출전 만에 폴 포지션·전 랩 선두·패스티스트 랩·우승을 8번이나 독식했습니다.",
    detailEn: "Achieved 8 complete weekend sweeps in just 72 career starts during the 1960s.",
  },
  {
    id: "fastest-pitstop",
    categoryKo: "최속 피트스톱",
    categoryEn: "FASTEST PIT STOP",
    accentColor: C.mclaren,
    titleKo: "F1 공식 역대 최단 시간 피트스톱",
    titleEn: "Fastest Official F1 Pit Stop",
    recordValue: "1.80초",
    holderKo: "맥라렌 피트 크루 (2023 카타르 GP · 랜도 노리스)",
    holderEn: "McLaren Pit Crew (2023 Qatar GP · Lando Norris)",
    detailKo: "레드불이 2019 브라질 GP에서 세운 1.82초 세계 기록을 0.02초 단축하며 기네스 기록을 경신했습니다.",
    detailEn: "Beat Red Bull's 1.82s benchmark (2019 Brazil) by 0.02s for all four tyres swapped.",
  },
  {
    id: "top-speed",
    categoryKo: "최고 속도",
    categoryEn: "OFFICIAL TOP SPEED",
    accentColor: C.williams,
    titleKo: "F1 공식 레이스 최고 속도",
    titleEn: "Highest Official Race Speed",
    recordValue: "372.5 km/h",
    holderKo: "발테리 보타스 (2016 멕시코 GP · 윌리엄스-메르세데스)",
    holderEn: "Valtteri Bottas (2016 Mexican GP · Williams-Mercedes)",
    detailKo: "해발 2,200m 멕시코시티의 희박한 공기와 슬립스트림이 결합해 시속 372.5km를 공식 계측했습니다.",
    detailEn: "Thin air at 2,200m altitude in Mexico City plus slipstream produced 372.5 km/h in race trim.",
  },
  {
    id: "longest-shortest",
    categoryKo: "최장 · 최단 경기",
    categoryEn: "LONGEST / SHORTEST",
    accentColor: "#0891B2",
    titleKo: "역대 최장 & 최단 그랑프리",
    titleEn: "Longest & Shortest Grands Prix",
    recordValue: "4h 04m vs 3m 27s",
    holderKo: "최장: 2011 캐나다 GP (버튼 역전승) / 최단: 2021 벨기에 GP",
    holderEn: "Longest: 2011 Canada (Button) / Shortest: 2021 Belgium (1 lap)",
    detailKo: "2011 캐나다는 폭우 적기 중단 포함 4시간 4분 39초, 2021 스파는 폭우로 SC 뒤 1랩만 돌아 역대 최단 경기가 됐습니다.",
    detailEn: "2011 Canada ran 4h 04m 39s through rain delays; 2021 Spa ran 1 lap behind the Safety Car (triggering new shortened-race point rules).",
  },
];
