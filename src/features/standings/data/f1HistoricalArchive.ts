import type {
  DecadeDefinition,
  DecadeId,
  HistoricalSeasonSummary,
} from "../types/standings";

const COLOR = {
  alfaRomeo: "#900000",
  ferrari: "#E8002D",
  maserati: "#B81D24",
  mercedes: "#27F4D2",
  vanwall: "#1E5631",
  cooper: "#005A32",
  brm: "#0B4F3A",
  lotus: "#FFB800",
  brabham: "#007A5E",
  matra: "#0055A4",
  tyrrell: "#1E5BC6",
  mclaren: "#FF8000",
  williams: "#1868DB",
  benetton: "#00A0DC",
  renault: "#FFD800",
  brawn: "#B5E61D",
  redBull: "#3671C6",
} as const;

function rangeDesc(start: number, end: number): number[] {
  const result: number[] = [];
  for (let year = end; year >= start; year -= 1) {
    result.push(year);
  }
  return result;
}

export const F1_DECADES: DecadeDefinition[] = [
  {
    id: "2020s",
    labelEn: "2020s",
    labelKo: "2020년대",
    rangeLabel: "2020 – 2026",
    startYear: 2020,
    endYear: 2026,
    eraTitleEn: "Ground Effect & 2026 New Regulations",
    eraTitleKo: "그라운드 이펙트 · 2026 신규 규정 시대",
    years: rangeDesc(2020, 2026),
  },
  {
    id: "2010s",
    labelEn: "2010s",
    labelKo: "2010년대",
    rangeLabel: "2010 – 2019",
    startYear: 2010,
    endYear: 2019,
    eraTitleEn: "V8 Blown Diffuser & Turbo-Hybrid Dynasty",
    eraTitleKo: "레드불 4연패 · 메르세데스 하이브리드 왕조",
    years: rangeDesc(2010, 2019),
  },
  {
    id: "2000s",
    labelEn: "2000s",
    labelKo: "2000년대",
    rangeLabel: "2000 – 2009",
    startYear: 2000,
    endYear: 2009,
    eraTitleEn: "Ferrari Golden Era & Screaming V10 / V8",
    eraTitleKo: "슈마허·페라리 황금기 · V10/V8 시대",
    years: rangeDesc(2000, 2009),
  },
  {
    id: "1990s",
    labelEn: "1990s",
    labelKo: "1990년대",
    rangeLabel: "1990 – 1999",
    startYear: 1990,
    endYear: 1999,
    eraTitleEn: "Active Suspension, Williams & Rise of Schumacher",
    eraTitleKo: "윌리엄스 전성기 · 슈마허와 해키넨의 시대",
    years: rangeDesc(1990, 1999),
  },
  {
    id: "1980s",
    labelEn: "1980s",
    labelKo: "1980년대",
    rangeLabel: "1980 – 1989",
    startYear: 1980,
    endYear: 1989,
    eraTitleEn: "1,000+ HP Turbo Era & Prost vs Senna",
    eraTitleKo: "괴물 터보 시대 · 프로스트 vs 세나 라이벌리",
    years: rangeDesc(1980, 1989),
  },
  {
    id: "1970s",
    labelEn: "1970s",
    labelKo: "1970년대",
    rangeLabel: "1970 – 1979",
    startYear: 1970,
    endYear: 1979,
    eraTitleEn: "Aerodynamics, Lauda vs Hunt & Ground Effect",
    eraTitleKo: "공력 혁명 · 라우다 vs 헌트 · 초기 그라운드 이펙트",
    years: rangeDesc(1970, 1979),
  },
  {
    id: "1960s",
    labelEn: "1960s",
    labelKo: "1960년대",
    rangeLabel: "1960 – 1969",
    startYear: 1960,
    endYear: 1969,
    eraTitleEn: "Rear-Engine Revolution, Jim Clark & Lotus",
    eraTitleKo: "미드십 혁명 · 짐 클라크와 로터스의 시대",
    years: rangeDesc(1960, 1969),
  },
  {
    id: "1950s",
    labelEn: "1950s",
    labelKo: "1950년대",
    rangeLabel: "1950 – 1959",
    startYear: 1950,
    endYear: 1959,
    eraTitleEn: "Birth of Formula 1 & Fangio's Five Titles",
    eraTitleKo: "F1 월드 챔피언십 출범 · 판지오 5회 우승 시대",
    years: rangeDesc(1950, 1959),
  },
];

export const F1_HISTORICAL_SEASONS: HistoricalSeasonSummary[] = [
  // 2020s
  { season: 2026, decade: "2020s", wdcDriver: "Lando Norris", wdcNationality: "GBR", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 398, wdcWins: 3, wccTeam: "McLaren", wccTeamColor: COLOR.mclaren, wccPoints: 722 },
  { season: 2025, decade: "2020s", wdcDriver: "Lando Norris", wdcNationality: "GBR", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 423, wdcWins: 7, wccTeam: "McLaren-Mercedes", wccTeamColor: COLOR.mclaren, wccPoints: 833 },
  { season: 2024, decade: "2020s", wdcDriver: "Max Verstappen", wdcNationality: "NED", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 429, wdcWins: 9, wccTeam: "McLaren-Mercedes", wccTeamColor: COLOR.mclaren, wccPoints: 666 },
  { season: 2023, decade: "2020s", wdcDriver: "Max Verstappen", wdcNationality: "NED", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 575, wdcWins: 19, wccTeam: "Red Bull Racing-Honda RBPT", wccTeamColor: COLOR.redBull, wccPoints: 860 },
  { season: 2022, decade: "2020s", wdcDriver: "Max Verstappen", wdcNationality: "NED", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 454, wdcWins: 15, wccTeam: "Red Bull Racing-RBPT", wccTeamColor: COLOR.redBull, wccPoints: 759 },
  { season: 2021, decade: "2020s", wdcDriver: "Max Verstappen", wdcNationality: "NED", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 395.5, wdcWins: 10, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 613.5 },
  { season: 2020, decade: "2020s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 347, wdcWins: 11, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 573 },

  // 2010s
  { season: 2019, decade: "2010s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 413, wdcWins: 11, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 739 },
  { season: 2018, decade: "2010s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 408, wdcWins: 11, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 655 },
  { season: 2017, decade: "2010s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 363, wdcWins: 9, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 668 },
  { season: 2016, decade: "2010s", wdcDriver: "Nico Rosberg", wdcNationality: "GER", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 385, wdcWins: 9, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 765 },
  { season: 2015, decade: "2010s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 381, wdcWins: 10, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 703 },
  { season: 2014, decade: "2010s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 384, wdcWins: 11, wccTeam: "Mercedes", wccTeamColor: COLOR.mercedes, wccPoints: 701 },
  { season: 2013, decade: "2010s", wdcDriver: "Sebastian Vettel", wdcNationality: "GER", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 397, wdcWins: 13, wccTeam: "Red Bull Racing-Renault", wccTeamColor: COLOR.redBull, wccPoints: 596 },
  { season: 2012, decade: "2010s", wdcDriver: "Sebastian Vettel", wdcNationality: "GER", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 281, wdcWins: 5, wccTeam: "Red Bull Racing-Renault", wccTeamColor: COLOR.redBull, wccPoints: 460 },
  { season: 2011, decade: "2010s", wdcDriver: "Sebastian Vettel", wdcNationality: "GER", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 392, wdcWins: 11, wccTeam: "Red Bull Racing-Renault", wccTeamColor: COLOR.redBull, wccPoints: 650 },
  { season: 2010, decade: "2010s", wdcDriver: "Sebastian Vettel", wdcNationality: "GER", wdcTeam: "Red Bull Racing", wdcTeamColor: COLOR.redBull, wdcPoints: 256, wdcWins: 5, wccTeam: "Red Bull Racing-Renault", wccTeamColor: COLOR.redBull, wccPoints: 498 },

  // 2000s
  { season: 2009, decade: "2000s", wdcDriver: "Jenson Button", wdcNationality: "GBR", wdcTeam: "Brawn GP", wdcTeamColor: COLOR.brawn, wdcPoints: 95, wdcWins: 6, wccTeam: "Brawn-Mercedes", wccTeamColor: COLOR.brawn, wccPoints: 172 },
  { season: 2008, decade: "2000s", wdcDriver: "Lewis Hamilton", wdcNationality: "GBR", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 98, wdcWins: 5, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 172 },
  { season: 2007, decade: "2000s", wdcDriver: "Kimi Räikkönen", wdcNationality: "FIN", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 110, wdcWins: 6, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 204 },
  { season: 2006, decade: "2000s", wdcDriver: "Fernando Alonso", wdcNationality: "ESP", wdcTeam: "Renault", wdcTeamColor: COLOR.renault, wdcPoints: 134, wdcWins: 7, wccTeam: "Renault", wccTeamColor: COLOR.renault, wccPoints: 206 },
  { season: 2005, decade: "2000s", wdcDriver: "Fernando Alonso", wdcNationality: "ESP", wdcTeam: "Renault", wdcTeamColor: COLOR.renault, wdcPoints: 133, wdcWins: 7, wccTeam: "Renault", wccTeamColor: COLOR.renault, wccPoints: 191 },
  { season: 2004, decade: "2000s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 148, wdcWins: 13, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 262 },
  { season: 2003, decade: "2000s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 93, wdcWins: 6, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 158 },
  { season: 2002, decade: "2000s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 144, wdcWins: 11, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 221 },
  { season: 2001, decade: "2000s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 123, wdcWins: 9, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 179 },
  { season: 2000, decade: "2000s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 108, wdcWins: 9, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 170 },

  // 1990s
  { season: 1999, decade: "1990s", wdcDriver: "Mika Häkkinen", wdcNationality: "FIN", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 76, wdcWins: 5, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 128 },
  { season: 1998, decade: "1990s", wdcDriver: "Mika Häkkinen", wdcNationality: "FIN", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 100, wdcWins: 8, wccTeam: "McLaren-Mercedes", wccTeamColor: COLOR.mclaren, wccPoints: 156 },
  { season: 1997, decade: "1990s", wdcDriver: "Jacques Villeneuve", wdcNationality: "CAN", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 81, wdcWins: 7, wccTeam: "Williams-Renault", wccTeamColor: COLOR.williams, wccPoints: 123 },
  { season: 1996, decade: "1990s", wdcDriver: "Damon Hill", wdcNationality: "GBR", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 97, wdcWins: 8, wccTeam: "Williams-Renault", wccTeamColor: COLOR.williams, wccPoints: 175 },
  { season: 1995, decade: "1990s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Benetton", wdcTeamColor: COLOR.benetton, wdcPoints: 102, wdcWins: 9, wccTeam: "Benetton-Renault", wccTeamColor: COLOR.benetton, wccPoints: 137 },
  { season: 1994, decade: "1990s", wdcDriver: "Michael Schumacher", wdcNationality: "GER", wdcTeam: "Benetton", wdcTeamColor: COLOR.benetton, wdcPoints: 92, wdcWins: 8, wccTeam: "Williams-Renault", wccTeamColor: COLOR.williams, wccPoints: 118 },
  { season: 1993, decade: "1990s", wdcDriver: "Alain Prost", wdcNationality: "FRA", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 99, wdcWins: 7, wccTeam: "Williams-Renault", wccTeamColor: COLOR.williams, wccPoints: 168 },
  { season: 1992, decade: "1990s", wdcDriver: "Nigel Mansell", wdcNationality: "GBR", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 108, wdcWins: 9, wccTeam: "Williams-Renault", wccTeamColor: COLOR.williams, wccPoints: 164 },
  { season: 1991, decade: "1990s", wdcDriver: "Ayrton Senna", wdcNationality: "BRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 96, wdcWins: 7, wccTeam: "McLaren-Honda", wccTeamColor: COLOR.mclaren, wccPoints: 139 },
  { season: 1990, decade: "1990s", wdcDriver: "Ayrton Senna", wdcNationality: "BRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 78, wdcWins: 6, wccTeam: "McLaren-Honda", wccTeamColor: COLOR.mclaren, wccPoints: 121 },

  // 1980s
  { season: 1989, decade: "1980s", wdcDriver: "Alain Prost", wdcNationality: "FRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 76, wdcWins: 4, wccTeam: "McLaren-Honda", wccTeamColor: COLOR.mclaren, wccPoints: 141 },
  { season: 1988, decade: "1980s", wdcDriver: "Ayrton Senna", wdcNationality: "BRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 90, wdcWins: 8, wccTeam: "McLaren-Honda", wccTeamColor: COLOR.mclaren, wccPoints: 199 },
  { season: 1987, decade: "1980s", wdcDriver: "Nelson Piquet", wdcNationality: "BRA", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 73, wdcWins: 3, wccTeam: "Williams-Honda", wccTeamColor: COLOR.williams, wccPoints: 137 },
  { season: 1986, decade: "1980s", wdcDriver: "Alain Prost", wdcNationality: "FRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 72, wdcWins: 4, wccTeam: "Williams-Honda", wccTeamColor: COLOR.williams, wccPoints: 141 },
  { season: 1985, decade: "1980s", wdcDriver: "Alain Prost", wdcNationality: "FRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 73, wdcWins: 5, wccTeam: "McLaren-TAG", wccTeamColor: COLOR.mclaren, wccPoints: 90 },
  { season: 1984, decade: "1980s", wdcDriver: "Niki Lauda", wdcNationality: "AUT", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 72, wdcWins: 5, wccTeam: "McLaren-TAG", wccTeamColor: COLOR.mclaren, wccPoints: 143.5 },
  { season: 1983, decade: "1980s", wdcDriver: "Nelson Piquet", wdcNationality: "BRA", wdcTeam: "Brabham", wdcTeamColor: COLOR.brabham, wdcPoints: 59, wdcWins: 3, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 89 },
  { season: 1982, decade: "1980s", wdcDriver: "Keke Rosberg", wdcNationality: "FIN", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 44, wdcWins: 1, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 83 },
  { season: 1981, decade: "1980s", wdcDriver: "Nelson Piquet", wdcNationality: "BRA", wdcTeam: "Brabham", wdcTeamColor: COLOR.brabham, wdcPoints: 50, wdcWins: 3, wccTeam: "Williams-Ford", wccTeamColor: COLOR.williams, wccPoints: 95 },
  { season: 1980, decade: "1980s", wdcDriver: "Alan Jones", wdcNationality: "AUS", wdcTeam: "Williams", wdcTeamColor: COLOR.williams, wdcPoints: 67, wdcWins: 5, wccTeam: "Williams-Ford", wccTeamColor: COLOR.williams, wccPoints: 120 },

  // 1970s
  { season: 1979, decade: "1970s", wdcDriver: "Jody Scheckter", wdcNationality: "RSA", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 51, wdcWins: 3, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 113 },
  { season: 1978, decade: "1970s", wdcDriver: "Mario Andretti", wdcNationality: "USA", wdcTeam: "Lotus", wdcTeamColor: COLOR.lotus, wdcPoints: 64, wdcWins: 6, wccTeam: "Lotus-Ford", wccTeamColor: COLOR.lotus, wccPoints: 86 },
  { season: 1977, decade: "1970s", wdcDriver: "Niki Lauda", wdcNationality: "AUT", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 72, wdcWins: 3, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 95 },
  { season: 1976, decade: "1970s", wdcDriver: "James Hunt", wdcNationality: "GBR", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 69, wdcWins: 6, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 83 },
  { season: 1975, decade: "1970s", wdcDriver: "Niki Lauda", wdcNationality: "AUT", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 64.5, wdcWins: 5, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 72.5 },
  { season: 1974, decade: "1970s", wdcDriver: "Emerson Fittipaldi", wdcNationality: "BRA", wdcTeam: "McLaren", wdcTeamColor: COLOR.mclaren, wdcPoints: 55, wdcWins: 3, wccTeam: "McLaren-Ford", wccTeamColor: COLOR.mclaren, wccPoints: 73 },
  { season: 1973, decade: "1970s", wdcDriver: "Jackie Stewart", wdcNationality: "GBR", wdcTeam: "Tyrrell", wdcTeamColor: COLOR.tyrrell, wdcPoints: 71, wdcWins: 5, wccTeam: "Lotus-Ford", wccTeamColor: COLOR.lotus, wccPoints: 92 },
  { season: 1972, decade: "1970s", wdcDriver: "Emerson Fittipaldi", wdcNationality: "BRA", wdcTeam: "Lotus", wdcTeamColor: COLOR.lotus, wdcPoints: 61, wdcWins: 5, wccTeam: "Lotus-Ford", wccTeamColor: COLOR.lotus, wccPoints: 61 },
  { season: 1971, decade: "1970s", wdcDriver: "Jackie Stewart", wdcNationality: "GBR", wdcTeam: "Tyrrell", wdcTeamColor: COLOR.tyrrell, wdcPoints: 62, wdcWins: 6, wccTeam: "Tyrrell-Ford", wccTeamColor: COLOR.tyrrell, wccPoints: 73 },
  { season: 1970, decade: "1970s", wdcDriver: "Jochen Rindt", wdcNationality: "AUT", wdcTeam: "Lotus", wdcTeamColor: COLOR.lotus, wdcPoints: 45, wdcWins: 5, wccTeam: "Lotus-Ford", wccTeamColor: COLOR.lotus, wccPoints: 59 },

  // 1960s
  { season: 1969, decade: "1960s", wdcDriver: "Jackie Stewart", wdcNationality: "GBR", wdcTeam: "Matra", wdcTeamColor: COLOR.matra, wdcPoints: 63, wdcWins: 6, wccTeam: "Matra-Ford", wccTeamColor: COLOR.matra, wccPoints: 66 },
  { season: 1968, decade: "1960s", wdcDriver: "Graham Hill", wdcNationality: "GBR", wdcTeam: "Lotus", wdcTeamColor: COLOR.lotus, wdcPoints: 48, wdcWins: 3, wccTeam: "Lotus-Ford", wccTeamColor: COLOR.lotus, wccPoints: 62 },
  { season: 1967, decade: "1960s", wdcDriver: "Denny Hulme", wdcNationality: "NZL", wdcTeam: "Brabham", wdcTeamColor: COLOR.brabham, wdcPoints: 51, wdcWins: 2, wccTeam: "Brabham-Repco", wccTeamColor: COLOR.brabham, wccPoints: 63 },
  { season: 1966, decade: "1960s", wdcDriver: "Jack Brabham", wdcNationality: "AUS", wdcTeam: "Brabham", wdcTeamColor: COLOR.brabham, wdcPoints: 42, wdcWins: 4, wccTeam: "Brabham-Repco", wccTeamColor: COLOR.brabham, wccPoints: 42 },
  { season: 1965, decade: "1960s", wdcDriver: "Jim Clark", wdcNationality: "GBR", wdcTeam: "Lotus", wdcTeamColor: COLOR.lotus, wdcPoints: 54, wdcWins: 6, wccTeam: "Lotus-Climax", wccTeamColor: COLOR.lotus, wccPoints: 54 },
  { season: 1964, decade: "1960s", wdcDriver: "John Surtees", wdcNationality: "GBR", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 40, wdcWins: 2, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 45 },
  { season: 1963, decade: "1960s", wdcDriver: "Jim Clark", wdcNationality: "GBR", wdcTeam: "Lotus", wdcTeamColor: COLOR.lotus, wdcPoints: 54, wdcWins: 7, wccTeam: "Lotus-Climax", wccTeamColor: COLOR.lotus, wccPoints: 54 },
  { season: 1962, decade: "1960s", wdcDriver: "Graham Hill", wdcNationality: "GBR", wdcTeam: "BRM", wdcTeamColor: COLOR.brm, wdcPoints: 42, wdcWins: 4, wccTeam: "BRM", wccTeamColor: COLOR.brm, wccPoints: 42 },
  { season: 1961, decade: "1960s", wdcDriver: "Phil Hill", wdcNationality: "USA", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 34, wdcWins: 2, wccTeam: "Ferrari", wccTeamColor: COLOR.ferrari, wccPoints: 45 },
  { season: 1960, decade: "1960s", wdcDriver: "Jack Brabham", wdcNationality: "AUS", wdcTeam: "Cooper", wdcTeamColor: COLOR.cooper, wdcPoints: 43, wdcWins: 5, wccTeam: "Cooper-Climax", wccTeamColor: COLOR.cooper, wccPoints: 48 },

  // 1950s (WCC began in 1958)
  { season: 1959, decade: "1950s", wdcDriver: "Jack Brabham", wdcNationality: "AUS", wdcTeam: "Cooper", wdcTeamColor: COLOR.cooper, wdcPoints: 31, wdcWins: 2, wccTeam: "Cooper-Climax", wccTeamColor: COLOR.cooper, wccPoints: 40 },
  { season: 1958, decade: "1950s", wdcDriver: "Mike Hawthorn", wdcNationality: "GBR", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 42, wdcWins: 1, wccTeam: "Vanwall", wccTeamColor: COLOR.vanwall, wccPoints: 48 },
  { season: 1957, decade: "1950s", wdcDriver: "Juan Manuel Fangio", wdcNationality: "ARG", wdcTeam: "Maserati", wdcTeamColor: COLOR.maserati, wdcPoints: 40, wdcWins: 4, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1956, decade: "1950s", wdcDriver: "Juan Manuel Fangio", wdcNationality: "ARG", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 30, wdcWins: 3, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1955, decade: "1950s", wdcDriver: "Juan Manuel Fangio", wdcNationality: "ARG", wdcTeam: "Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 40, wdcWins: 4, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1954, decade: "1950s", wdcDriver: "Juan Manuel Fangio", wdcNationality: "ARG", wdcTeam: "Maserati / Mercedes", wdcTeamColor: COLOR.mercedes, wdcPoints: 42, wdcWins: 6, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1953, decade: "1950s", wdcDriver: "Alberto Ascari", wdcNationality: "ITA", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 34.5, wdcWins: 5, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1952, decade: "1950s", wdcDriver: "Alberto Ascari", wdcNationality: "ITA", wdcTeam: "Ferrari", wdcTeamColor: COLOR.ferrari, wdcPoints: 36, wdcWins: 6, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1951, decade: "1950s", wdcDriver: "Juan Manuel Fangio", wdcNationality: "ARG", wdcTeam: "Alfa Romeo", wdcTeamColor: COLOR.alfaRomeo, wdcPoints: 31, wdcWins: 3, wccTeam: null, wccTeamColor: null, wccPoints: null },
  { season: 1950, decade: "1950s", wdcDriver: "Giuseppe Farina", wdcNationality: "ITA", wdcTeam: "Alfa Romeo", wdcTeamColor: COLOR.alfaRomeo, wdcPoints: 30, wdcWins: 3, wccTeam: null, wccTeamColor: null, wccPoints: null },
];

export function getDecadeForYear(year: number): DecadeId {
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

export function getHistoryByDecade(decade: DecadeId): HistoricalSeasonSummary[] {
  return F1_HISTORICAL_SEASONS.filter((row) => row.decade === decade);
}

export function getHistoryByYear(
  year: number
): HistoricalSeasonSummary | undefined {
  return F1_HISTORICAL_SEASONS.find((row) => row.season === year);
}

function normalizeTeamGroupName(team: string): string {
  const lower = team.toLowerCase();
  if (lower.includes("mclaren")) return "McLaren";
  if (lower.includes("ferrari")) return "Ferrari";
  if (lower.includes("red bull")) return "Red Bull Racing";
  if (lower.includes("mercedes")) return "Mercedes";
  if (lower.includes("williams")) return "Williams";
  if (lower.includes("lotus")) return "Lotus";
  if (lower.includes("brabham")) return "Brabham";
  if (lower.includes("cooper")) return "Cooper";
  if (lower.includes("renault")) return "Renault";
  if (lower.includes("benetton")) return "Benetton";
  if (lower.includes("brawn")) return "Brawn GP";
  if (lower.includes("tyrrell")) return "Tyrrell";
  if (lower.includes("matra")) return "Matra";
  if (lower.includes("brm")) return "BRM";
  if (lower.includes("vanwall")) return "Vanwall";
  return team;
}

export interface DecadeTopStats {
  seasonCount: number;
  topDriver: { name: string; titles: number } | null;
  topConstructor: { name: string; titles: number } | null;
}

export function getDecadeTopStats(decade: DecadeId): DecadeTopStats {
  const rows = getHistoryByDecade(decade);
  const driverCounts = new Map<string, number>();
  const teamCounts = new Map<string, number>();

  for (const row of rows) {
    driverCounts.set(row.wdcDriver, (driverCounts.get(row.wdcDriver) ?? 0) + 1);
    if (row.wccTeam) {
      const normalized = normalizeTeamGroupName(row.wccTeam);
      teamCounts.set(normalized, (teamCounts.get(normalized) ?? 0) + 1);
    }
  }

  let topDriver: { name: string; titles: number } | null = null;
  for (const [name, titles] of driverCounts.entries()) {
    if (!topDriver || titles > topDriver.titles) {
      topDriver = { name, titles };
    }
  }

  let topConstructor: { name: string; titles: number } | null = null;
  for (const [name, titles] of teamCounts.entries()) {
    if (!topConstructor || titles > topConstructor.titles) {
      topConstructor = { name, titles };
    }
  }

  return {
    seasonCount: rows.length,
    topDriver,
    topConstructor,
  };
}
