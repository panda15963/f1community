import { CURRENT_F1_SEASON, NEXT_F1_SEASON } from "@/lib/constants/f1";
import type { Race } from "../types/race";

export const FIRST_F1_CALENDAR_SEASON = 1950;
export const LAST_F1_CALENDAR_SEASON = NEXT_F1_SEASON;

export type CalendarDecadeId =
  | "2020s"
  | "2010s"
  | "2000s"
  | "1990s"
  | "1980s"
  | "1970s"
  | "1960s"
  | "1950s";

export interface CalendarDecadeDefinition {
  id: CalendarDecadeId;
  labelEn: string;
  labelKo: string;
  rangeLabel: string;
  startYear: number;
  endYear: number;
  eraNoteEn: string;
  eraNoteKo: string;
  years: number[];
}

export interface HistoricalCalendarSeason {
  season: number;
  decade: CalendarDecadeId;
  rounds: number;
  openerGpEn: string;
  openerGpKo: string;
  openerDate: string;
  finaleGpEn: string;
  finaleGpKo: string;
  finaleDate: string;
  highlightEn?: string;
  highlightKo?: string;
}

export function getCalendarDecadeForYear(year: number): CalendarDecadeId {
  const bucket = Math.floor(year / 10) * 10;
  if (bucket >= 2020) return "2020s";
  if (bucket >= 2010) return "2010s";
  if (bucket >= 2000) return "2000s";
  if (bucket >= 1990) return "1990s";
  if (bucket >= 1980) return "1980s";
  if (bucket >= 1970) return "1970s";
  if (bucket >= 1960) return "1960s";
  return "1950s";
}

function rangeDesc(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, i) => end - i);
}

const RAW_DECADES: ReadonlyArray<
  readonly [CalendarDecadeId, number, number, string, string]
> = [
  ["2020s", 2020, NEXT_F1_SEASON, "Record 24-Round Global Tours, Street Circuits & 2026/2027 Era", "역대 최다 24라운드 글로벌 투어 · 마드리드/포르티망/이스탄불"],
  ["2010s", 2010, 2019, "20–21 Round Seasons · Korea, India, Austin, Sochi & Baku", "20~21라운드 확대 · 코리아 GP(영암)·오스틴·바쿠 합류"],
  ["2000s", 2000, 2009, "Middle East & Asia Expansion · Bahrain, China, Singapore Night Race & Abu Dhabi", "중동·아시아 확장 · 바레인·중국·싱가포르 야간 레이스·아부다비 개막"],
  ["1990s", 1990, 1999, "16–17 Round Classic Era · Melbourne Debut & Malaysia Opens Asia", "16~17라운드 클래식 체제 · 멜버른 개막전 정착 · 말레이시아 첫 개최"],
  ["1980s", 1980, 1989, "16-Round Standard · Adelaide, Hungaroring & Suzuka Finale Era", "16라운드 표준화 · 헝가로링(철의 장막 최초)·스즈카 합류"],
  ["1970s", 1970, 1979, "South American Winter Openers & First Japanese GP (Fuji 1976)", "남미 개막전 시대 · 아시아 최초 F1 일본 GP(1976 후지) 개최"],
  ["1960s", 1960, 1969, "9–12 Round European & Global Tours · South Africa, Mexico & Canada", "9~12라운드 확장 · 남아공·멕시코·캐나다 등 비유럽 투어 시작"],
  ["1950s", 1950, 1959, "Inaugural 7-Round Championship (1950) & Indy 500 Championship Decade", "1950년 실버스톤 초대 개막전(7라운드) · 인디 500 포함 초창기 시대"],
];

export const CALENDAR_DECADES: CalendarDecadeDefinition[] = RAW_DECADES.map(
  ([id, startYear, endYear, eraNoteEn, eraNoteKo]) => ({
    id,
    labelEn: id,
    labelKo: `${startYear}년대`,
    rangeLabel: `${startYear} – ${endYear}`,
    startYear,
    endYear,
    eraNoteEn,
    eraNoteKo,
    years: rangeDesc(startYear, endYear),
  })
);

type RawSeasonTuple = readonly [
  season: number,
  rounds: number,
  openerGpEn: string,
  openerGpKo: string,
  openerDate: string,
  finaleGpEn: string,
  finaleGpKo: string,
  finaleDate: string,
  highlightEn?: string,
  highlightKo?: string,
];

/** Complete 1950–2027 FIA Formula One World Championship calendar archive (78 seasons). */
const RAW_CALENDAR_SEASONS: readonly RawSeasonTuple[] = [
  // 2020s (2020–2027)
  [2027, 24, "Bahrain GP", "바레인 GP", "2027-03-14", "Abu Dhabi GP", "아부다비 GP", "2027-12-12", "Next Season · Portimão & Istanbul Park return to the 24-race calendar", "2027 다음 시즌 · 포르투갈(포르티망)·튀르키예(이스탄불) 복귀"],
  [2026, 24, "Australian GP", "호주 GP", "2026-03-08", "Abu Dhabi GP", "아부다비 GP", "2026-12-06", "2026 New Regs Era · Madrid Street Circuit debut & 11-team grid", "2026 규정 대개편 · 마드리드 시가지 서킷 첫 개최 & 11개 팀 체제"],
  [2025, 24, "Australian GP", "호주 GP", "2025-03-16", "Abu Dhabi GP", "아부다비 GP", "2025-12-07", "75th Anniversary Season · Melbourne returns as season opener", "F1 출범 75주년 시즌 · 멜버른 개막전 복귀"],
  [2024, 24, "Bahrain GP", "바레인 GP", "2024-03-02", "Abu Dhabi GP", "아부다비 GP", "2024-12-08", "First 24-race season in F1 history · China returns after 5 years", "F1 사상 최초 24라운드 체제 · 중국 GP 5년 만에 복귀"],
  [2023, 22, "Bahrain GP", "바레인 GP", "2023-03-05", "Abu Dhabi GP", "아부다비 GP", "2023-11-26", "Las Vegas Strip night race debut (Imola cancelled due to flooding)", "라스베이거스 스트립 야간 레이스 첫 개최 (이몰라 홍수 취소)"],
  [2022, 22, "Bahrain GP", "바레인 GP", "2022-03-20", "Abu Dhabi GP", "아부다비 GP", "2022-11-20", "Miami GP debut & Ground Effect era begins", "마이애미 GP 신설 · 그라운드 이펙트 시대 개막"],
  [2021, 22, "Bahrain GP", "바레인 GP", "2021-03-28", "Abu Dhabi GP", "아부다비 GP", "2021-12-12", "Qatar & Saudi Arabia debuts · First Sprint weekends · Zandvoort returns", "카타르·사우디 첫 개최 · 스프린트 최초 도입 · 잔드보르트 복귀"],
  [2020, 17, "Austrian GP", "오스트리아 GP", "2020-07-05", "Abu Dhabi GP", "아부다비 GP", "2020-12-13", "COVID-19 revised calendar · Mugello, Portimão, Imola, Nürburgring & Sakhir Outer", "코로나19 재편 17라운드 · 무젤로·포르티망·이몰라·사키르 아우터 특별 개최"],
  // 2010s (2010–2019)
  [2019, 21, "Australian GP", "호주 GP", "2019-03-17", "Abu Dhabi GP", "아부다비 GP", "2019-12-01", "1,000th World Championship Grand Prix held in Shanghai (R03)", "상하이에서 F1 통산 1,000번째 그랑프리 개최"],
  [2018, 21, "Australian GP", "호주 GP", "2018-03-25", "Abu Dhabi GP", "아부다비 GP", "2018-11-25", "French GP (Paul Ricard) returns · First ever F1 triple-header", "프랑스 GP(폴 리카르) 복귀 · F1 최초 3연속 주말(트리플 헤더)"],
  [2017, 20, "Australian GP", "호주 GP", "2017-03-26", "Abu Dhabi GP", "아부다비 GP", "2017-11-26", "Final Malaysian GP at Sepang · Azerbaijan GP named officially", "말레이시아 세팡 마지막 개최 · 아제르바이잔 GP 공식 명칭"],
  [2016, 21, "Australian GP", "호주 GP", "2016-03-20", "Abu Dhabi GP", "아부다비 GP", "2016-11-27", "First 21-race season · Baku City Circuit debuts as European GP", "최초 21라운드 돌파 · 바쿠 시가지 서킷 첫 개최"],
  [2015, 19, "Australian GP", "호주 GP", "2015-03-15", "Abu Dhabi GP", "아부다비 GP", "2015-11-29", "Mexican GP returns to Mexico City after 23 years", "멕시코 GP 23년 만에 부활"],
  [2014, 19, "Australian GP", "호주 GP", "2014-03-16", "Abu Dhabi GP", "아부다비 GP", "2014-11-23", "Sochi Russian GP debut · Red Bull Ring Austria returns · Double-points finale", "러시아 소치 첫 개최 · 오스트리아 복귀 · 아부다비 최종전 2배 포인트"],
  [2013, 19, "Australian GP", "호주 GP", "2013-03-17", "Brazilian GP", "브라질 GP", "2013-11-24", "Final Korean GP (Yeongam) & Indian GP", "영암 코리아 GP·인도 GP 마지막 개최"],
  [2012, 20, "Australian GP", "호주 GP", "2012-03-18", "Brazilian GP", "브라질 GP", "2012-11-25", "First 20-race season · Circuit of the Americas (Austin) debuts", "사상 최초 20라운드 · 미국 오스틴(COTA) 서킷 첫 개최"],
  [2011, 19, "Australian GP", "호주 GP", "2011-03-27", "Brazilian GP", "브라질 GP", "2011-11-27", "Inaugural Indian GP (Buddh) · Bahrain opener cancelled", "인도 GP 첫 개최 · 바레인 개막전 취소로 19라운드 진행"],
  [2010, 19, "Bahrain GP", "바레인 GP", "2010-03-14", "Abu Dhabi GP", "아부다비 GP", "2010-11-14", "Inaugural Korean Grand Prix at Yeongam · Canada returns", "대한민국 영암 코리아 그랑프리 사상 첫 개최 · 캐나다 복귀"],
  // 2000s (2000–2009)
  [2009, 17, "Australian GP", "호주 GP", "2009-03-29", "Abu Dhabi GP", "아부다비 GP", "2009-11-01", "Inaugural Abu Dhabi GP twilight finale at Yas Marina", "야스 마리나 아부다비 GP 황혼 최종전 첫 개최"],
  [2008, 18, "Australian GP", "호주 GP", "2008-03-16", "Brazilian GP", "브라질 GP", "2008-11-02", "First-ever F1 night race at Singapore Marina Bay · Valencia street debut", "F1 역사상 최초 야간 레이스(싱가포르 마리나 베이) · 발렌시아 첫 개최"],
  [2007, 17, "Australian GP", "호주 GP", "2007-03-18", "Brazilian GP", "브라질 GP", "2007-10-21", "Fuji Speedway returns to host Japanese GP after 30 years", "후지 스피드웨이 30년 만에 일본 GP 개최"],
  [2006, 18, "Bahrain GP", "바레인 GP", "2006-03-12", "Brazilian GP", "브라질 GP", "2006-10-22", "Bahrain hosts season opener for the first time", "바레인 사상 첫 개막전 개최"],
  [2005, 19, "Australian GP", "호주 GP", "2005-03-06", "Chinese GP", "중국 GP", "2005-10-16", "Inaugural Turkish GP (Istanbul Park) · Record 19 rounds", "튀르키예 이스탄불 파크 첫 개최 · 당시 최다 19라운드"],
  [2004, 18, "Australian GP", "호주 GP", "2004-03-07", "Brazilian GP", "브라질 GP", "2004-10-24", "First Middle East GP (Bahrain) & inaugural Chinese GP (Shanghai)", "중동 최초 바레인 GP & 중국 상하이 GP 동시 출범"],
  [2003, 16, "Australian GP", "호주 GP", "2003-03-09", "Japanese GP", "일본 GP", "2003-10-12", "Spa-Francorchamps absent for one year over tobacco legislation", "담배 광고 규제로 스파-프랑코르샹 1년 제외 (16라운드)"],
  [2002, 17, "Australian GP", "호주 GP", "2002-03-03", "Japanese GP", "일본 GP", "2002-10-13", "Redesigned shorter Hockenheimring debuts", "신형 호켄하임링 레이아웃 첫 적용"],
  [2001, 17, "Australian GP", "호주 GP", "2001-03-04", "Japanese GP", "일본 GP", "2001-10-14", "Malaysia moves to March · Suzuka hosts season finale", "말레이시아 3월 이동 · 스즈카 시즌 최종전"],
  [2000, 17, "Australian GP", "호주 GP", "2000-03-12", "Malaysian GP", "말레이시아 GP", "2000-10-22", "United States GP returns to Indianapolis Motor Speedway", "인디애나폴리스 미국 GP 9년 만에 부활"],
  // 1990s (1990–1999)
  [1999, 16, "Australian GP", "호주 GP", "1999-03-07", "Japanese GP", "일본 GP", "1999-10-31", "Inaugural Malaysian GP at Sepang — first Tilke-designed F1 track", "말레이시아 세팡 첫 개최 (헤르만 틸케 시대 개막)"],
  [1998, 16, "Australian GP", "호주 GP", "1998-03-08", "Japanese GP", "일본 GP", "1998-11-01", "Final Argentine GP at Buenos Aires", "아르헨티나 GP 마지막 개최"],
  [1997, 17, "Australian GP", "호주 GP", "1997-03-09", "European GP (Jerez)", "유럽 GP (헤레스)", "1997-10-26", "A1-Ring Austria returns · Dramatic Jerez title decider", "오스트리아 A1-링 복귀 · 헤레스 최종전 타이틀 결전"],
  [1996, 16, "Australian GP", "호주 GP", "1996-03-10", "Japanese GP", "일본 GP", "1996-10-13", "Albert Park Melbourne debuts as traditional season opener", "멜버른 앨버트 파크 개막전 첫 개최"],
  [1995, 17, "Brazilian GP", "브라질 GP", "1995-03-26", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1995-11-12", "Final Adelaide Australian GP · Pacific GP at Aida & Argentina returns", "애들레이드 마지막 호주 GP · 태평양 GP(아이다) 개최"],
  [1994, 16, "Brazilian GP", "브라질 GP", "1994-03-27", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1994-11-13", "Pacific GP debuts in Japan · Tragic Imola weekend reshapes F1 safety", "일본 아이다 태평양 GP 첫 개최 · 이몰라 비극 이후 안전 대개편"],
  [1993, 16, "South African GP", "남아공 GP", "1993-03-14", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1993-11-07", "Donington Park European GP (Senna's Lap of the Gods) · Last Kyalami race", "도닝턴 파크 유럽 GP(세나 전설의 1랩) · 남아공 마지막 개최"],
  [1992, 16, "South African GP", "남아공 GP", "1992-03-01", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1992-11-08", "Kyalami returns · Circuit de Catalunya hosts Spanish GP", "남아공 킬라미 복귀 · 바르셀로나 카탈루냐 정착"],
  [1991, 16, "United States GP (Phoenix)", "미국 GP (피닉스)", "1991-03-10", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1991-11-03", "Barcelona-Catalunya & Magny-Cours debut on calendar", "바르셀로나-카탈루냐·마니쿠르 서킷 첫 개최"],
  [1990, 16, "United States GP (Phoenix)", "미국 GP (피닉스)", "1990-03-11", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1990-11-04", "Interlagos returns as home of the Brazilian GP", "인터라고스 브라질 GP 복귀"],
  // 1980s (1980–1989)
  [1989, 16, "Brazilian GP", "브라질 GP", "1989-03-26", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1989-11-05", "Phoenix street circuit replaces Detroit · Iconic Suzuka Prost–Senna clash", "피닉스 시가지 첫 개최 · 스즈카 프로스트-세나 격돌"],
  [1988, 16, "Brazilian GP", "브라질 GP", "1988-04-03", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1988-11-13", "McLaren MP4/4 wins 15 of 16 rounds across the calendar", "맥라렌 MP4/4 16전 15승 전설의 시즌"],
  [1987, 16, "Brazilian GP", "브라질 GP", "1987-04-12", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1987-11-15", "Suzuka Circuit debuts as home of the Japanese GP", "스즈카 서킷 F1 일본 GP 사상 첫 개최"],
  [1986, 16, "Brazilian GP", "브라질 GP", "1986-03-23", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1986-10-26", "First F1 race behind the Iron Curtain (Hungary) · Jerez & Mexico return", "동구권 최초 헝가리 GP(헝가로링) 개최 · 헤레스·멕시코 합류"],
  [1985, 16, "Brazilian GP", "브라질 GP", "1985-04-07", "Australian GP (Adelaide)", "호주 GP (애들레이드)", "1985-11-03", "Inaugural Australian Grand Prix at Adelaide street circuit", "애들레이드 호주 그랑프리 사상 첫 개최"],
  [1984, 16, "Brazilian GP", "브라질 GP", "1984-03-25", "Portuguese GP (Estoril)", "포르투갈 GP (에스토릴)", "1984-10-21", "Estoril Portugal & new Nürburgring GP track debut · One-off Dallas GP", "에스토릴·신형 뉘르부르크링 첫 개최 · 댈러스 GP 단발 개최"],
  [1983, 15, "Brazilian GP", "브라질 GP", "1983-03-13", "South African GP", "남아공 GP", "1983-10-15", "Modern Spa-Francorchamps debuts · Brands Hatch hosts European GP", "현대 레이아웃 스파-프랑코르샹 첫 개최"],
  [1982, 16, "South African GP", "남아공 GP", "1982-01-23", "Caesars Palace GP (Las Vegas)", "시저스 팰리스 GP (라스베이거스)", "1982-09-25", "Three US races in one season (Long Beach, Detroit, Las Vegas)", "한 시즌 미국 3개 GP 개최 (롱비치·디트로이트·라스베이거스)"],
  [1981, 15, "US West GP (Long Beach)", "미국 서부 GP (롱비치)", "1981-03-15", "Caesars Palace GP (Las Vegas)", "시저스 팰리스 GP (라스베이거스)", "1981-10-17", "Inaugural San Marino GP (Imola) & Las Vegas Caesars Palace finale", "산마리노 GP(이몰라) 첫 개최 · 라스베이거스 최종전"],
  [1980, 14, "Argentine GP", "아르헨티나 GP", "1980-01-13", "United States GP (Watkins Glen)", "미국 GP (왓킨스 글렌)", "1980-10-05", "Imola hosts Italian GP · Final Watkins Glen US GP", "이몰라 첫 F1 개최 · 왓킨스 글렌 마지막 미국 GP"],
  // 1970s (1970–1979)
  [1979, 15, "Argentine GP", "아르헨티나 GP", "1979-01-21", "United States GP", "미국 GP", "1979-10-07", "Dijon-Prenois hosts legendary Villeneuve vs Arnoux battle", "디종-프르누아 전설의 빌뇌브 vs 아르누 배틀"],
  [1978, 16, "Argentine GP", "아르헨티나 GP", "1978-01-15", "Canadian GP (Montreal)", "캐나다 GP (몬트리올)", "1978-10-08", "Montreal Île Notre-Dame (Gilles Villeneuve) debuts as season finale", "몬트리올 서킷(현 질 빌뇌브) 첫 개최 · 최종전 우승"],
  [1977, 17, "Argentine GP", "아르헨티나 GP", "1977-01-09", "Japanese GP (Fuji)", "일본 GP (후지)", "1977-10-23", "First 17-race season · Hockenheim takes over German GP", "최초 17라운드 도달 · 호켄하임 독일 GP 체제 전환"],
  [1976, 16, "Brazilian GP", "브라질 GP", "1976-01-25", "Japanese GP (Fuji)", "일본 GP (후지)", "1976-10-24", "First-ever Asian F1 GP (Fuji) · Final Nürburgring Nordschleife race", "아시아 최초 일본 GP(후지) 최종전 · 노르트슐라이페 마지막 개최"],
  [1975, 14, "Argentine GP", "아르헨티나 GP", "1975-01-12", "United States GP", "미국 GP", "1975-10-05", "Final Montjuïc Spanish GP · Watkins Glen finale", "몬주익 스페인 GP 마지막 개최"],
  [1974, 15, "Argentine GP", "아르헨티나 GP", "1974-01-13", "United States GP", "미국 GP", "1974-10-06", "Dijon-Prenois joins French GP rotation", "디종-프르누아 프랑스 GP 합류"],
  [1973, 15, "Argentine GP", "아르헨티나 GP", "1973-01-28", "United States GP", "미국 GP", "1973-10-07", "Inaugural Brazilian GP (Interlagos) & Swedish GP (Anderstorp)", "브라질 GP(인터라고스)·스웨덴 GP 첫 개최"],
  [1972, 12, "Argentine GP", "아르헨티나 GP", "1972-01-23", "United States GP", "미국 GP", "1972-10-08", "Argentina returns as January opener · Nivelles hosts Belgian GP", "아르헨티나 1월 개막전 복귀"],
  [1971, 11, "South African GP", "남아공 GP", "1971-03-06", "United States GP", "미국 GP", "1971-10-03", "Paul Ricard debuts in France", "폴 리카르 서킷 프랑스 GP 첫 개최"],
  [1970, 13, "South African GP", "남아공 GP", "1970-03-07", "Mexican GP", "멕시코 GP", "1970-10-25", "Österreichring (Austria) & Hockenheim debut · Last classic 14 km Spa race", "외스터라이히링·호켄하임 첫 개최 · 구 14km 스파 마지막 경기"],
  // 1960s (1960–1969)
  [1969, 11, "South African GP", "남아공 GP", "1969-03-01", "Mexican GP", "멕시코 GP", "1969-10-19", "Montjuïc Park hosts Spanish GP · Spa boycotted over safety", "바르셀로나 몬주익 개최 · 안전 문제로 스파 보이콧"],
  [1968, 12, "South African GP", "남아공 GP", "1968-01-01", "Mexican GP", "멕시코 GP", "1968-11-03", "New Year's Day opener at Kyalami · Jarama Spanish GP joins", "1월 1일 새해 개막전(남아공) · 스페인 하라마 합류"],
  [1967, 11, "South African GP", "남아공 GP", "1967-01-02", "Mexican GP", "멕시코 GP", "1967-10-22", "Inaugural Canadian GP (Mosport) & Kyalami debuts", "캐나다 GP(모스포트)·남아공 킬라미 첫 개최"],
  [1966, 9, "Monaco GP", "모나코 GP", "1966-05-22", "Mexican GP", "멕시코 GP", "1966-10-23", "Return to 3.0L engine era opens at Monaco", "3.0L 엔진 시대 개막 · 모나코 개막전"],
  [1965, 10, "South African GP", "남아공 GP", "1965-01-01", "Mexican GP", "멕시코 GP", "1965-10-24", "New Year's Day East London opener · Honda's first win in Mexico", "새해 첫날 남아공 개막전 · 혼다 멕시코 최종전 첫 우승"],
  [1964, 10, "Monaco GP", "모나코 GP", "1964-05-10", "Mexican GP", "멕시코 GP", "1964-10-25", "Inaugural Austrian GP (Zeltweg Airfield) & Brands Hatch debut", "오스트리아 GP(첼트베크 비행장)·브랜즈 해치 첫 개최"],
  [1963, 10, "Monaco GP", "모나코 GP", "1963-05-26", "South African GP", "남아공 GP", "1963-12-28", "Inaugural Mexican GP · December finale in South Africa", "멕시코 GP 첫 개최 · 12월 남아공 최종전"],
  [1962, 9, "Dutch GP (Zandvoort)", "네덜란드 GP (잔드보르트)", "1962-05-20", "South African GP", "남아공 GP", "1962-12-29", "Inaugural South African GP decides championship in late December", "남아공 GP 첫 개최 (12월 29일 연말 최종전)"],
  [1961, 8, "Monaco GP", "모나코 GP", "1961-05-14", "United States GP (Watkins Glen)", "미국 GP (왓킨스 글렌)", "1961-10-08", "Indy 500 dropped · Watkins Glen debuts as US GP home", "인디 500 제외 · 왓킨스 글렌 미국 GP 시대 개막"],
  [1960, 10, "Argentine GP", "아르헨티나 GP", "1960-02-07", "United States GP (Riverside)", "미국 GP (리버사이드)", "1960-11-20", "Final year with Indianapolis 500 on the F1 World Championship calendar", "인디애나폴리스 500이 F1 월드 챔피언십에 포함된 마지막 해"],
  // 1950s (1950–1959)
  [1959, 9, "Monaco GP", "모나코 GP", "1959-05-10", "United States GP (Sebring)", "미국 GP (세브링)", "1959-12-12", "First-ever United States GP (Sebring) · AVUS hosts German GP", "최초의 미국 그랑프리(세브링) 개최 · 아부스 고속 뱅크 개최"],
  [1958, 11, "Argentine GP", "아르헨티나 GP", "1958-01-19", "Moroccan GP (Casablanca)", "모로코 GP (카사블랑카)", "1958-10-19", "First WCC season · Inaugural Portuguese GP & lone Moroccan GP", "컨스트럭터 챔피언십 신설 · 포르투갈·모로코(아프리카 최초) 개최"],
  [1957, 8, "Argentine GP", "아르헨티나 GP", "1957-01-13", "Italian GP (Monza)", "이탈리아 GP (몬자)", "1957-09-08", "25.8 km Pescara GP — longest circuit in Formula 1 history", "역대 최장 25.8km 페스카라 GP 개최"],
  [1956, 8, "Argentine GP", "아르헨티나 GP", "1956-01-22", "Italian GP (Monza)", "이탈리아 GP (몬자)", "1956-09-02", "Monza combined road + banking layout hosts dramatic title finale", "몬자 복합 오벌 코스 최종전"],
  [1955, 7, "Argentine GP", "아르헨티나 GP", "1955-01-16", "Italian GP (Monza)", "이탈리아 GP (몬자)", "1955-09-11", "Shortened to 7 rounds after Le Mans disaster cancels France, Germany & Switzerland", "르망 참사 여파로 프랑스·독일·스위스 취소 (7라운드 단축)"],
  [1954, 9, "Argentine GP", "아르헨티나 GP", "1954-01-17", "Spanish GP (Pedralbes)", "스페인 GP (페드랄베스)", "1954-10-24", "2.5L era begins · Final Swiss GP at Bremgarten", "2.5L 자연흡기 시대 개막 · 스위스 GP 마지막 개최"],
  [1953, 9, "Argentine GP", "아르헨티나 GP", "1953-01-18", "Italian GP (Monza)", "이탈리아 GP (몬자)", "1953-09-13", "Inaugural Argentine GP — first World Championship F1 race in South America", "남미 최초 아르헨티나 GP 개막전 개최"],
  [1952, 8, "Swiss GP (Bremgarten)", "스위스 GP (브렘가르텐)", "1952-05-18", "Italian GP (Monza)", "이탈리아 GP (몬자)", "1952-09-07", "Inaugural Dutch GP (Zandvoort) · Run to Formula 2 technical rules", "네덜란드 잔드보르트 첫 개최 · F2 규정으로 운영"],
  [1951, 8, "Swiss GP (Bremgarten)", "스위스 GP (브렘가르텐)", "1951-05-27", "Spanish GP (Pedralbes)", "스페인 GP (페드랄베스)", "1951-10-28", "Inaugural German GP (Nürburgring) & Spanish GP · Fangio's 1st title", "독일 뉘르부르크링·스페인 GP 첫 개최 · 판지오 첫 우승"],
  [1950, 7, "British GP (Silverstone)", "영국 GP (실버스톤)", "1950-05-13", "Italian GP (Monza)", "이탈리아 GP (몬자)", "1950-09-03", "Inaugural FIA Formula One World Championship (6 European GPs + Indy 500)", "F1 월드 챔피언십 역사적 출범 · 실버스톤 초대 개막전(유럽 6전 + 인디 500)"],
];

export const F1_CALENDAR_SEASONS: HistoricalCalendarSeason[] =
  RAW_CALENDAR_SEASONS.map(
    ([
      season,
      rounds,
      openerGpEn,
      openerGpKo,
      openerDate,
      finaleGpEn,
      finaleGpKo,
      finaleDate,
      highlightEn,
      highlightKo,
    ]) => ({
      season,
      decade: getCalendarDecadeForYear(season),
      rounds,
      openerGpEn,
      openerGpKo,
      openerDate,
      finaleGpEn,
      finaleGpKo,
      finaleDate,
      highlightEn,
      highlightKo,
    })
  );

type RawRaceTuple = readonly [
  id: string,
  round: number,
  name: string,
  circuitId: string,
  circuitName: string,
  country: string,
  raceDate: string,
];

const RAW_2026_RACES: readonly RawRaceTuple[] = [
  ["r01-australia", 1, "Australian Grand Prix", "albert-park", "Albert Park Circuit", "Australia", "2026-03-08"],
  ["2026-r02-china", 2, "Chinese Grand Prix", "shanghai", "Shanghai International Circuit", "China", "2026-03-15"],
  ["r03-japan", 3, "Japanese Grand Prix", "suzuka", "Suzuka International Racing Course", "Japan", "2026-03-29"],
  ["2026-r04-bahrain", 4, "Bahrain Grand Prix", "bahrain", "Bahrain International Circuit", "Bahrain", "2026-04-12"],
  ["2026-r05-saudi", 5, "Saudi Arabian Grand Prix", "jeddah", "Jeddah Corniche Circuit", "Saudi Arabia", "2026-04-19"],
  ["2026-r06-miami", 6, "Miami Grand Prix", "miami", "Miami International Autodrome", "United States", "2026-05-03"],
  ["2026-r07-canada", 7, "Canadian Grand Prix", "montreal", "Circuit Gilles Villeneuve", "Canada", "2026-05-24"],
  ["r08-monaco", 8, "Monaco Grand Prix", "monaco", "Circuit de Monaco", "Monaco", "2026-06-07"],
  ["2026-r09-barcelona", 9, "Barcelona-Catalunya Grand Prix", "barcelona", "Circuit de Barcelona-Catalunya", "Spain", "2026-06-14"],
  ["2026-r10-austria", 10, "Austrian Grand Prix", "spielberg", "Red Bull Ring", "Austria", "2026-06-28"],
  ["r11-britain", 11, "British Grand Prix", "silverstone", "Silverstone Circuit", "United Kingdom", "2026-07-05"],
  ["r12-belgium", 12, "Belgian Grand Prix", "spa", "Circuit de Spa-Francorchamps", "Belgium", "2026-07-19"],
  ["2026-r13-hungary", 13, "Hungarian Grand Prix", "hungaroring", "Hungaroring", "Hungary", "2026-07-26"],
  ["2026-r14-netherlands", 14, "Dutch Grand Prix", "zandvoort", "Circuit Zandvoort", "Netherlands", "2026-08-23"],
  ["r15-italy", 15, "Italian Grand Prix", "monza", "Autodromo Nazionale Monza", "Italy", "2026-09-06"],
  ["2026-r16-spain", 16, "Spanish Grand Prix", "madrid", "Madrid Street Circuit", "Spain", "2026-09-13"],
  ["2026-r17-azerbaijan", 17, "Azerbaijan Grand Prix", "baku", "Baku City Circuit", "Azerbaijan", "2026-09-26"],
  ["2026-r18-singapore", 18, "Singapore Grand Prix", "singapore", "Marina Bay Street Circuit", "Singapore", "2026-10-11"],
  ["2026-r19-usa", 19, "United States Grand Prix", "cota", "Circuit of the Americas", "United States", "2026-10-25"],
  ["2026-r20-mexico", 20, "Mexico City Grand Prix", "mexico-city", "Autódromo Hermanos Rodríguez", "Mexico", "2026-11-01"],
  ["r21-brazil", 21, "São Paulo Grand Prix", "interlagos", "Autódromo José Carlos Pace", "Brazil", "2026-11-08"],
  ["r22-las-vegas", 22, "Las Vegas Grand Prix", "las-vegas", "Las Vegas Strip Circuit", "United States", "2026-11-21"],
  ["r23-qatar", 23, "Qatar Grand Prix", "lusail", "Lusail International Circuit", "Qatar", "2026-11-29"],
  ["r24-abu-dhabi", 24, "Abu Dhabi Grand Prix", "yas-marina", "Yas Marina Circuit", "United Arab Emirates", "2026-12-06"],
];

/** Official 24-round 2026 FIA Formula One World Championship calendar (single source of truth). */
export const FULL_2026_CALENDAR_RACES: Race[] = RAW_2026_RACES.map(
  ([id, round, name, circuitId, circuitName, country, raceDate]) => ({
    id,
    season: CURRENT_F1_SEASON,
    round,
    name,
    circuitId,
    circuitName,
    country,
    raceDate,
    status: "completed",
  })
);

export function getCalendarSeasonsByDecade(
  decade: CalendarDecadeId
): HistoricalCalendarSeason[] {
  return F1_CALENDAR_SEASONS.filter((row) => row.decade === decade);
}

export function getCalendarSummaryByYear(
  year: number
): HistoricalCalendarSeason | undefined {
  return F1_CALENDAR_SEASONS.find((row) => row.season === year);
}
