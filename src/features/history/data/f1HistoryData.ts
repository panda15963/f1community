export interface F1HistoryEra {
  id: string;
  period: string;
  badgeKo: string;
  badgeEn: string;
  titleKo: string;
  titleEn: string;
  summaryKo: string;
  summaryEn: string;
  legendsKo: string;
  legendsEn: string;
  iconicCars: string;
  turningPointsKo: string[];
  turningPointsEn: string[];
  accentHex: string;
}

export interface F1FatalityDecadeStat {
  decade: string;
  gpWeekends: number;
  indyAndOther: number;
  safetyShiftKo: string;
  safetyShiftEn: string;
}

export type IncidentCategory =
  | "fatality"
  | "survival"
  | "title_collision"
  | "turning_point";

export interface F1MajorIncident {
  id: string;
  year: number;
  date: string;
  decade: string;
  category: IncidentCategory;
  titleKo: string;
  titleEn: string;
  circuitKo: string;
  circuitEn: string;
  driversKo: string;
  driversEn: string;
  gForce?: string;
  whatHappenedKo: string;
  whatHappenedEn: string;
  safetyLegacyKo: string;
  safetyLegacyEn: string;
}

export type MemorialEventType = "gp" | "indy500" | "test" | "non_champ";

/**
 * Compact tuple for the historical F1 driver fatality memorial roll (1952–2015).
 * [year, date, driver, constructor, circuit, eventType]
 */
export type MemorialEntryTuple = readonly [
  number,
  string,
  string,
  string,
  string,
  MemorialEventType,
];

export interface AutoHistoryEra {
  id: string;
  period: string;
  badgeKo: string;
  badgeEn: string;
  titleKo: string;
  titleEn: string;
  summaryKo: string;
  summaryEn: string;
  pioneersKo: string;
  pioneersEn: string;
  landmarksKo: string[];
  landmarksEn: string[];
  accentHex: string;
}

export interface F1ToRoadTech {
  id: string;
  yearIntroduced: string;
  nameKo: string;
  nameEn: string;
  f1OriginKo: string;
  f1OriginEn: string;
  roadImpactKo: string;
  roadImpactEn: string;
}

export const F1_HISTORY_ERAS: F1HistoryEra[] = [
  {
    id: "pre-1950",
    period: "1906–1949",
    badgeKo: "그랑프리 태동기",
    badgeEn: "Pre-Championship Origins",
    titleKo: "최초의 그랑프리에서 포뮬러 1 규정 탄생까지",
    titleEn: "From the First Grand Prix to the Formula One Rulebook",
    summaryKo:
      "1906년 프랑스 르망에서 열린 '프랑스 그랑프리'가 그랑프리 모터스포츠의 출발점이었습니다. 1930년대 메르세데스-벤츠와 아우토 우니온의 '실버 애로우'가 유럽을 지배했고, 제2차 세계대전 직후인 1946년 FIA가 배기량 규격 '포뮬러 A(후일 포뮬러 1)'를 제정하면서 현대 F1의 틀이 완성되었습니다.",
    summaryEn:
      "Grand Prix racing began in 1906 at Le Mans with the French Grand Prix. During the 1930s, Germany's Mercedes-Benz and Auto Union 'Silver Arrows' dominated Europe. Immediately after WWII in 1946, the FIA codified Formula A—soon renamed Formula One—laying the foundation for the World Championship.",
    legendsKo: "타치오 누볼라리, 루돌프 카라치올라, 베른트 로제마이어",
    legendsEn: "Tazio Nuvolari, Rudolf Caracciola, Bernd Rosemeyer",
    iconicCars: "Renault AK 90CV · Alfa Romeo P3 · Mercedes W125 · Auto Union Type C",
    turningPointsKo: [
      "1904년 AIACR(현 FIA) 창설 및 1906년 최초의 프랑스 그랑프리 개최",
      "1930년대 600마력대 슈퍼차저 '실버 애로우' 시대",
      "1946년 FIA '포뮬러 1' 단일 기술 규격 공식 채택",
    ],
    turningPointsEn: [
      "1904 founding of AIACR (later FIA) and the inaugural 1906 French Grand Prix",
      "1930s 600+ hp supercharged Silver Arrows engineering arms race",
      "1946 FIA codification of Formula One regulations ahead of the 1950 championship",
    ],
    accentHex: "#64748B",
  },
  {
    id: "1950s",
    period: "1950–1959",
    badgeKo: "초창기 프론트 엔진 시대",
    badgeEn: "Front-Engine Pioneers",
    titleKo: "실버스톤 개막전, 판지오 5회 제패 & 리어 엔진의 등장",
    titleEn: "Silverstone 1950, Fangio's Five Titles & Rear-Engine Dawn",
    summaryKo:
      "1950년 5월 13일 영국 실버스톤에서 사상 첫 F1 월드 챔피언십이 열렸고 알파 로메오의 주세페 파리나가 초대 챔피언에 올랐습니다. 1950년대는 4개 팀을 옮겨 다니며 5회 우승한 후안 마누엘 판지오의 시대였으며, 1959년 쿠퍼 T51이 미드-리어 엔진으로 챔피언에 오르며 자동차 설계 패러다임을 바꿨습니다.",
    summaryEn:
      "The inaugural FIA Formula One World Championship launched at Silverstone on 13 May 1950, won by Alfa Romeo's Giuseppe Farina. Juan Manuel Fangio defined the decade with five titles across four constructors, before Cooper's rear-engined T51 revolutionized chassis layout in 1959.",
    legendsKo: "후안 마누엘 판지오, 알베르토 아스카리, 스털링 모스, 잭 브라밤",
    legendsEn: "Juan Manuel Fangio, Alberto Ascari, Stirling Moss, Jack Brabham",
    iconicCars: "Alfa Romeo 158 · Ferrari 500 · Maserati 250F · Mercedes W196 · Cooper T51",
    turningPointsKo: [
      "1950년 5월 13일 실버스톤 첫 F1 월드 챔피언십 개막",
      "1958년 컨스트럭터 챔피언십(WCC) 신설 — 반월(Vanwall) 초대 우승",
      "1959년 쿠퍼의 리어 엔진 머신 우승으로 프론트 엔진 시대 종말 예고",
    ],
    turningPointsEn: [
      "13 May 1950 inaugural World Championship race at Silverstone",
      "1958 introduction of the Constructors' Championship (won by Vanwall)",
      "1959 rear-engined Cooper T51 title sparks the mid-engine revolution",
    ],
    accentHex: "#B91C1C",
  },
  {
    id: "1960s",
    period: "1960–1969",
    badgeKo: "모노코크 · 윙 · 스폰서 혁명",
    badgeEn: "Monocoque, Wings & Sponsorship",
    titleKo: "로터스 모노코크, 코스워스 DFV, 다운포스의 탄생",
    titleEn: "Lotus Monocoque, Cosworth DFV & Birth of Aero Downforce",
    summaryKo:
      "콜린 채프먼의 로터스 25(1962)가 항공기 기술을 응용한 알루미늄 모노코크 섀시를 도입해 강성과 경량화의 새 기준을 세웠습니다. 1967년 전설의 V8 엔진 코스워스 DFV가 데뷔했고, 1968년에는 최초의 상업 스폰서 리버리와 앞뒤 에어로 윙이 등장해 현대 F1 머신의 원형이 완성되었습니다.",
    summaryEn:
      "Colin Chapman's 1962 Lotus 25 introduced the aircraft-inspired aluminium monocoque chassis. The legendary Ford Cosworth DFV V8 debuted in 1967, and 1968 brought both commercial sponsorship liveries and aerodynamic wings—creating the template of modern Formula One.",
    legendsKo: "짐 클라크, 그레이엄 힐, 존 서티스, 재키 스튜어트, 콜린 채프먼",
    legendsEn: "Jim Clark, Graham Hill, John Surtees, Jackie Stewart, Colin Chapman",
    iconicCars: "Lotus 25 · Lotus 49 · Ferrari 156 'Sharknose' · Matra MS80",
    turningPointsKo: [
      "1962년 로터스 25 최초의 알루미늄 모노코크 섀시 실전 투입",
      "1967년 포드 코스워스 DFV V8 데뷔 — 통산 155승의 전설",
      "1968년 최초의 상업 스폰서(골드 리프 로터스) 및 프론트·리어 윙 등장",
    ],
    turningPointsEn: [
      "1962 Lotus 25 introduces the stressed-skin aluminium monocoque",
      "1967 Ford Cosworth DFV debuts—going on to win 155 Grands Prix",
      "1968 first commercial title livery (Gold Leaf Lotus) and front/rear wings",
    ],
    accentHex: "#15803D",
  },
  {
    id: "1970s",
    period: "1970–1979",
    badgeKo: "그라운드 이펙트 · 안전 투쟁",
    badgeEn: "Ground Effect & Safety Crusade",
    titleKo: "라우다 vs 헌트, 그라운드 이펙트, 터보의 서막",
    titleEn: "Lauda vs Hunt, Ground Effect & First Turbochargers",
    summaryKo:
      "재키 스튜어트와 시드 왓킨스 교수가 주도한 안전 투쟁이 시작된 동시에, 기술적으로는 티렐 P34 6륜차(1976), 르노 RS01 최초 터보차저(1977), 로터스 78·79 그라운드 이펙트(벤투리 터널) 등 창의적 혁신이 폭발했습니다. 1976년 니키 라우다와 제임스 헌트의 치열한 대결은 F1 역사상 최고의 드라마로 남았습니다.",
    summaryEn:
      "While Jackie Stewart and Prof. Sid Watkins led the crusade for driver safety, engineering creativity exploded: Tyrrell's six-wheeled P34 (1976), Renault's pioneering turbocharged RS01 (1977), and Lotus's ground-effect 78/79. The 1976 Niki Lauda vs James Hunt battle remains motorsport folklore.",
    legendsKo: "니키 라우다, 제임스 헌트, 에메르송 피티팔디, 마리오 안드레티, 질 빌뇌브",
    legendsEn: "Niki Lauda, James Hunt, Emerson Fittipaldi, Mario Andretti, Gilles Villeneuve",
    iconicCars: "Lotus 72 · Ferrari 312T · Tyrrell P34 · Renault RS01 · Lotus 79",
    turningPointsKo: [
      "1976년 니키 라우다 뉘르부르크링 생환 및 42일 만의 기적적 복귀",
      "1977년 르노 RS01 1.5L V6 터보 데뷔 — 터보 시대의 개막",
      "1978년 로터스 79 벤투리 터널 그라운드 이펙트 완성 & 압도적 우승",
    ],
    turningPointsEn: [
      "1976 Niki Lauda survives Nürburgring inferno and returns 42 days later",
      "1977 Renault RS01 debuts the 1.5L V6 turbocharger in Formula One",
      "1978 Lotus 79 perfects Venturi-tunnel ground effect aerodynamics",
    ],
    accentHex: "#D97706",
  },
  {
    id: "1980s",
    period: "1980–1989",
    badgeKo: "1,500마력 터보 & 전설의 라이벌",
    badgeEn: "1,500hp Turbo & Senna vs Prost",
    titleKo: "카본 모노코크, 터보 괴물 머신 & 세나 vs 프로스트",
    titleEn: "Carbon Monocoque, Turbo Monsters & Senna vs Prost",
    summaryKo:
      "1981년 맥라렌 MP4/1이 세계 최초로 카본 파이버 복합소재 모노코크를 도입해 드라이버 생존율을 비약적으로 끌어올렸습니다. 1.5L 터보 엔진은 예선에서 1,400~1,500마력까지 치솟았고, 1988~1989년 맥라렌-혼다의 아일톤 세나와 알랭 프로스트가 펼친 세기의 라이벌전은 전 세계를 열광시켰습니다.",
    summaryEn:
      "McLaren's 1981 MP4/1 pioneered the carbon-fibre monocoque, transforming crash survival. Qualifying turbo engines exceeded 1,400 hp before turbos were banned for 1989, while Ayrton Senna and Alain Prost's fierce McLaren-Honda rivalry captivated the globe.",
    legendsKo: "아일톤 세나, 알랭 프로스트, 넬슨 피케, 나이젤 만셀, 니키 라우다",
    legendsEn: "Ayrton Senna, Alain Prost, Nelson Piquet, Nigel Mansell, Niki Lauda",
    iconicCars: "McLaren MP4/1 · Brabham BT52 · Williams FW11 · McLaren MP4/4",
    turningPointsKo: [
      "1981년 맥라렌 MP4/1 최초의 카본 파이버 모노코크 섀시 도입",
      "1988년 맥라렌 MP4/4 시즌 16전 15승(승률 93.8%) 대기록",
      "1989년 페라리 640 최초 세미오토 패들 시프트 변속기 실전 우승",
    ],
    turningPointsEn: [
      "1981 McLaren MP4/1 introduces the carbon-fibre composite monocoque",
      "1988 McLaren MP4/4 wins 15 of 16 Grands Prix (93.8% win rate)",
      "1989 Ferrari 640 debuts the semi-automatic paddle-shift gearbox",
    ],
    accentHex: "#E10600",
  },
  {
    id: "1990s",
    period: "1990–1999",
    badgeKo: "전자제어 · 이몰라 비극 · 안전 개혁",
    badgeEn: "Active Tech, Imola 1994 & Safety Reset",
    titleKo: "액티브 서스펜션, 1994 이몰라 대개혁 & 슈마허의 부상",
    titleEn: "Active Suspension, Imola 1994 Safety Revolution & Schumacher",
    summaryKo:
      "1992~1993년 윌리엄스 FW14B·FW15C가 액티브 서스펜션·트랙션 컨트롤로 전자제어의 정점을 찍은 뒤 1994년 전자 보조장치가 전면 금지되었습니다. 같은 해 이몰라에서 라첸베르거와 세나가 세상을 떠나며 F1 역사상 최대 규모의 안전 개혁이 단행되었고, 미하엘 슈마허와 미카 하키넨의 시대가 열렸습니다.",
    summaryEn:
      "Williams' FW14B and FW15C reached the pinnacle of active suspension and driver aids before the 1994 ban. The tragic 1994 Imola weekend sparked the deepest safety overhaul in motorsport history, ushering in the era of Michael Schumacher and Mika Häkkinen.",
    legendsKo: "미하엘 슈마허, 아일톤 세나, 데이먼 힐, 자크 빌뇌브, 미카 하키넨",
    legendsEn: "Michael Schumacher, Ayrton Senna, Damon Hill, Jacques Villeneuve, Mika Häkkinen",
    iconicCars: "Williams FW14B · Benetton B194 · Williams FW18 · McLaren MP4/13",
    turningPointsKo: [
      "1992년 윌리엄스 FW14B 액티브 서스펜션으로 압도적 시즌 제패",
      "1994년 이몰라 비극 이후 피트 속도 제한·서킷 개조·충돌 테스트 대폭 강화",
      "1998년 그루브 타이어 도입 및 미카 하키넨-맥라렌 2연패",
    ],
    turningPointsEn: [
      "1992 Williams FW14B dominates with computerized active suspension",
      "1994 post-Imola safety revolution: pit speed limits, chassis tests, track redesigns",
      "1998 grooved tyres introduced as Mika Häkkinen captures back-to-back titles",
    ],
    accentHex: "#2563EB",
  },
  {
    id: "2000-2013",
    period: "2000–2013",
    badgeKo: "V10 · V8 황금기 & 왕조의 시대",
    badgeEn: "V10/V8 Screamers & Dynasties",
    titleKo: "페라리 5연패, 브라운 GP 동화 & 레드불 4연패",
    titleEn: "Ferrari's 5-Peat, Brawn GP Fairytale & Red Bull's 4-Peat",
    summaryKo:
      "19,000~20,000 RPM을 울부짖던 자연흡기 V10·V8 엔진의 황금기였습니다. 미하엘 슈마허와 페라리의 5연패(2000~2004), 페르난도 알론소의 르노 2연패, 2008년 루이스 해밀턴의 극적 첫 우승, 2009년 브라운 GP의 기적과 KERS 도입, 세바스찬 베텔과 레드불의 4연패(2010~2013)까지 굵직한 서사가 이어졌습니다.",
    summaryEn:
      "The screaming 19,000+ RPM V10 and V8 era delivered iconic dynasties and drama: Michael Schumacher's five straight Ferrari titles (2000–2004), Fernando Alonso's Renault triumphs, Lewis Hamilton's last-corner 2008 crown, Brawn GP's 2009 fairytale, and Sebastian Vettel's four straight Red Bull championships.",
    legendsKo: "미하엘 슈마허, 페르난도 알론소, 키미 라이코넨, 루이스 해밀턴, 세바스찬 베텔",
    legendsEn: "Michael Schumacher, Fernando Alonso, Kimi Räikkönen, Lewis Hamilton, Sebastian Vettel",
    iconicCars: "Ferrari F2004 · Renault R25 · Brawn BGP 001 · Red Bull RB7/RB9",
    turningPointsKo: [
      "2003년 HANS(머리·목 보호장치) 전면 의무화",
      "2009년 KERS(운동에너지 회수장치) 첫 도입 & 브라운 GP 더블 디퓨저 기적",
      "2011년 DRS(가변 리어 윙) 및 피렐리 단독 타이어 공급 시작",
    ],
    turningPointsEn: [
      "2003 mandatory HANS head-and-neck restraint across the grid",
      "2009 KERS hybrid energy recovery debuts alongside Brawn GP's double-diffuser title",
      "2011 DRS overtaking aid and Pirelli single-tyre era begin",
    ],
    accentHex: "#7C3AED",
  },
  {
    id: "2014-2026",
    period: "2014–2026",
    badgeKo: "하이브리드 · 글로벌 붐 · 2026 대개편",
    badgeEn: "Turbo-Hybrid, Global Boom & 2026 Reset",
    titleKo: "메르세데스 8연패, 헤일로 도입, 페르스타펜 & 2026 새 시대",
    titleEn: "Mercedes Dominance, Halo Era, Verstappen & the 2026 Reset",
    summaryKo:
      "2014년 열효율 50%를 돌파한 1.6L V6 터보 하이브리드 파워유닛이 도입되며 메르세데스 8연패와 해밀턴 통산 7회 우승(100승 돌파) 시대가 열렸습니다. 2018년 헤일로(Halo) 의무화, 넷플릭스 《본능의 질주》 글로벌 흥행, 막스 페르스타펜의 4연패를 거쳐 2026년에는 액티브 에어로·50/50 전동화·100% 지속가능 연료·11개 팀(아우디·캐딜락 합류) 체제로 도약했습니다.",
    summaryEn:
      "The 1.6L V6 turbo-hybrid era pushed thermal efficiency past 50%, powering Mercedes to eight straight Constructors' crowns and Lewis Hamilton to seven titles. The 2018 Halo saved multiple lives, Drive to Survive sparked a global boom, Max Verstappen surged to four titles, and 2026 launched Active Aero, 50/50 electric power, 100% sustainable fuel, and an 11-team grid with Audi and Cadillac.",
    legendsKo: "루이스 해밀턴, 막스 페르스타펜, 니코 로즈베르그, 샤를 르클레르, 랜도 노리스",
    legendsEn: "Lewis Hamilton, Max Verstappen, Nico Rosberg, Charles Leclerc, Lando Norris",
    iconicCars: "Mercedes W11 · Red Bull RB19 · McLaren MCL38 · 2026 Active-Aero Cars",
    turningPointsKo: [
      "2018년 티타늄 콕핏 보호장치 '헤일로(Halo)' 전면 의무화",
      "2021년 예산 상한제(Cost Cap) 및 순위 역비례 풍동 할당(ATR) 시행",
      "2026년 MGU-H 폐지·MGU-K 350kW·액티브 에어로·지속가능 연료 & 11개 팀 체제",
    ],
    turningPointsEn: [
      "2018 mandatory titanium Halo cockpit protection saves multiple drivers",
      "2021 Cost Cap and sliding-scale Aero Testing Restrictions reshape competitiveness",
      "2026 50/50 hybrid power, Active Aero, 100% sustainable fuels & 11-team grid",
    ],
    accentHex: "#0EA5E9",
  },
];

export const F1_MAJOR_INCIDENTS: F1MajorIncident[] = [
  {
    id: "1955-lemans",
    year: 1955,
    date: "1955-06-11",
    decade: "1950s",
    category: "turning_point",
    titleKo: "1955 르망 24시 대참사 (모터스포츠 최대 비극)",
    titleEn: "1955 Le Mans Disaster (Motorsport's Darkest Day)",
    circuitKo: "프랑스 사르트 서킷 (르망)",
    circuitEn: "Circuit de la Sarthe, Le Mans",
    driversKo: "피에르 르베 (메르세데스 300 SLR) 및 관중 83명 사망",
    driversEn: "Pierre Levegh (Mercedes 300 SLR) & 83 spectators killed",
    whatHappenedKo:
      "F1 경기는 아니었으나 당시 F1 챔피언십과 직결된 사건입니다. 피트 진입 과정의 연쇄 회피 중 피에르 르베의 머신이 공중으로 솟아올라 관중석으로 추락·폭발하며 모터스포츠 역사상 최악의 참사가 발생했습니다.",
    whatHappenedEn:
      "Though a sports car race, its shockwaves reshaped Formula One immediately. Following an abrupt pit-entry swerve, Pierre Levegh's Mercedes launched into the main grandstand, killing the driver and 83 spectators.",
    safetyLegacyKo:
      "메르세데스-벤츠가 1955년 말 모터스포츠에서 전면 철수(F1 2010년 복귀까지 공백)했고, 스위스는 서킷 레이스를 법으로 금지했습니다. 피트 레인과 본 트랙 분리, 관중석 방호벽 개념이 처음 정립되었습니다.",
    safetyLegacyEn:
      "Mercedes withdrew from motorsport for decades, Switzerland banned circuit racing, and the disaster forced the separation of pit lanes from racing tracks plus dedicated spectator protection barriers.",
  },
  {
    id: "1955-ascari",
    year: 1955,
    date: "1955-05-26",
    decade: "1950s",
    category: "fatality",
    titleKo: "알베르토 아스카리 몬자 테스트 사고",
    titleEn: "Alberto Ascari Fatal Monza Testing Crash",
    circuitKo: "이탈리아 몬자 서킷",
    circuitEn: "Autodromo Nazionale Monza",
    driversKo: "알베르토 아스카리 (2회 F1 월드 챔피언)",
    driversEn: "Alberto Ascari (2x F1 World Champion)",
    whatHappenedKo:
      "모나코 GP에서 항구 바다로 추락하고도 극적으로 생존한 지 불과 나흘 뒤, 아스카리는 몬자에서 페라리 스포츠카를 비공식 테스트하다 고속 좌코너(비알로네)에서 전복 사고로 세상을 떠났습니다.",
    whatHappenedEn:
      "Just four days after miraculously surviving plunging into Monaco's harbour, double champion Alberto Ascari suffered a fatal crash while informally testing a Ferrari sports car at Monza's fast Vialone corner.",
    safetyLegacyKo:
      "이 비극적 코너는 이후 저속 시케인으로 개조되어 그를 기리는 '바리안테 아스카리(Variante Ascari)'로 명명되었습니다.",
    safetyLegacyEn:
      "The fast curve was later replaced with a chicane named 'Variante Ascari' in his memory, highlighting the hazards of unmonitored private testing.",
  },
  {
    id: "1958-tragic-season",
    year: 1958,
    date: "1958-07~10",
    decade: "1950s",
    category: "fatality",
    titleKo: "1958 시즌 톱 드라이버 3인의 연쇄 비극",
    titleEn: "1958 Season: Three Top Drivers Lost in Four Months",
    circuitKo: "프랑스 랭스 · 독일 뉘르부르크링 · 모로코 카사블랑카",
    circuitEn: "Reims · Nürburgring · Ain-Diab (Morocco)",
    driversKo: "루이지 무소 · 피터 콜린스 · 스튜어트 루이스-에반스",
    driversEn: "Luigi Musso · Peter Collins · Stuart Lewis-Evans",
    whatHappenedKo:
      "1958년 단 한 시즌 동안 페라리의 루이지 무소(프랑스 GP)와 피터 콜린스(독일 GP), 반월의 스튜어트 루이스-에반스(모로코 GP 엔진 고장 후 화재)가 연달아 목숨을 잃었습니다.",
    whatHappenedEn:
      "Within a single championship season, Ferrari lost Luigi Musso (French GP) and Peter Collins (German GP), while Vanwall's Stuart Lewis-Evans succumbed to severe burns after an engine seizure in Morocco.",
    safetyLegacyKo:
      "루이스-에반스의 화재 사고를 계기로 내화성 레이싱 슈트 연구가 시작되었으며, 1958년 챔피언 마이크 호손이 동료들의 죽음에 충격을 받고 곧바로 은퇴하는 계기가 되었습니다.",
    safetyLegacyEn:
      "Lewis-Evans's fire accelerated early flame-retardant racewear efforts, and the toll prompted 1958 champion Mike Hawthorn to retire immediately at season's end.",
  },
  {
    id: "1960-spa",
    year: 1960,
    date: "1960-06-19",
    decade: "1960s",
    category: "fatality",
    titleKo: "1960 벨기에 GP 스파 — 하루 2명의 드라이버 사망",
    titleEn: "1960 Belgian GP at Spa: Two Fatalities in One Race",
    circuitKo: "벨기에 구 스파-프랑코르샹 (14.1km)",
    circuitEn: "Old Spa-Francorchamps (14.1 km)",
    driversKo: "크리스 브리스토 · 앨런 스테이시 (예선 스털링 모스·마이크 테일러 중상)",
    driversEn: "Chris Bristow · Alan Stacey (Moss & Taylor seriously injured in practice)",
    whatHappenedKo:
      "14km 초고속 공도 서킷이었던 구 스파에서 예선 중 스털링 모스와 마이크 테일러가 중상을 입었고, 결선 19랩에서 크리스 브리스토가 버네빌 코너 사고로, 24랩에서는 앨런 스테이시가 얼굴에 새가 부딪혀 제어력을 잃고 사망했습니다.",
    whatHappenedEn:
      "On the ultra-fast 14 km old Spa road circuit, Stirling Moss and Mike Taylor suffered grave practice crashes before race day claimed Chris Bristow on lap 19 and Alan Stacey on lap 24 after a bird strike.",
    safetyLegacyKo:
      "오픈 페이스 헬멧의 치명적 위험성이 드러나며 풀페이스 헬멧과 고강도 바이저의 필요성이 대두되었고, 초고속 구 스파 서킷 안전성 논란의 출발점이 되었습니다.",
    safetyLegacyEn:
      "Stacey's fatal bird strike exposed the vulnerability of open-face helmets, driving the shift to full-face visors and fueling long-running safety campaigns against the old Spa layout.",
  },
  {
    id: "1961-vontrips",
    year: 1961,
    date: "1961-09-10",
    decade: "1960s",
    category: "fatality",
    titleKo: "1961 이탈리아 GP 몬자 — 볼프강 폰 트립스 & 관중 15명 사망",
    titleEn: "1961 Italian GP: Wolfgang von Trips & 15 Spectators Killed",
    circuitKo: "이탈리아 몬자 서킷 (파라볼리카 진입부)",
    circuitEn: "Autodromo Nazionale Monza",
    driversKo: "볼프강 폰 트립스 (페라리) 및 관중 15명",
    driversEn: "Wolfgang von Trips (Ferrari) & 15 spectators",
    whatHappenedKo:
      "당시 챔피언십 선두였던 폰 트립스가 2랩 파라볼리카 직전 브레이킹 구간에서 짐 클라크의 로터스와 접촉한 뒤 제방을 타고 넘어 관중석 철망으로 돌진했습니다. 폰 트립스와 관중 15명이 사망한 F1 경기 사상 최악의 관중 참사였습니다.",
    whatHappenedEn:
      "Championship leader Wolfgang von Trips collided with Jim Clark approaching Monza's Parabolica on lap 2, launching his Ferrari up an embankment into a crowded fence and killing von Trips plus 15 spectators—the deadliest spectator tragedy in F1 history.",
    safetyLegacyKo:
      "관중석을 트랙에서 멀리 이격하고 고강도 캐치 펜스와 방호벽을 설치하는 서킷 관중 안전 규정의 시초가 되었으며, 몬자의 오벌 뱅크 코스 사용이 1961년을 끝으로 폐지되었습니다.",
    safetyLegacyEn:
      "Monza permanently retired its high-speed banked oval from F1, and the tragedy drove strict spectator setback distances and reinforced catch-fencing standards.",
  },
  {
    id: "1967-bandini",
    year: 1967,
    date: "1967-05-07",
    decade: "1960s",
    category: "fatality",
    titleKo: "1967 모나코 GP — 로렌초 반디니 시케인 화재 사고",
    titleEn: "1967 Monaco GP: Lorenzo Bandini Chicane Fire",
    circuitKo: "모나코 몬테카를로 서킷",
    circuitEn: "Circuit de Monaco",
    driversKo: "로렌초 반디니 (페라리 312)",
    driversEn: "Lorenzo Bandini (Ferrari 312)",
    whatHappenedKo:
      "82랩째 항구 시케인에서 반디니의 페라리가 방호용 짚단(Hay bales)과 전신주에 충돌해 전복되며 연료탱크가 폭발했습니다. 짚단에 불이 옮겨붙어 구조가 지연되었고 반디니는 사흘 뒤 화상으로 숨졌습니다.",
    whatHappenedEn:
      "On lap 82 at the harbour chicane, Bandini clipped the barrier, flipped into straw bales, and his Ferrari erupted in flames. Burning straw hampered rescue efforts and he died three days later.",
    safetyLegacyKo:
      "전 세계 서킷에서 가연성 짚단(Hay bales) 사용이 전면 금지되고 강철 가드레일(Armco)로 대체되었으며, 모나코 레이스 거리가 100랩에서 80랩(현 78랩)으로 단축되었습니다.",
    safetyLegacyEn:
      "Flammable hay bales were banned worldwide in favour of steel Armco barriers, fuel-cell regulations tightened, and the Monaco GP distance was shortened.",
  },
  {
    id: "1970-courage-rindt",
    year: 1970,
    date: "1970-06-21 & 09-05",
    decade: "1970s",
    category: "fatality",
    titleKo: "1970 피어스 커리지 화재 & 요헨 린트(유일한 사후 챔피언)",
    titleEn: "1970: Piers Courage Fire & Jochen Rindt (Posthumous Champion)",
    circuitKo: "네덜란드 잔드보르트 · 이탈리아 몬자",
    circuitEn: "Zandvoort · Monza",
    driversKo: "피어스 커리지 (데 토마소) · 요헨 린트 (로터스 72)",
    driversEn: "Piers Courage (De Tomaso) · Jochen Rindt (Lotus 72)",
    whatHappenedKo:
      "잔드보르트에서 피어스 커리지의 마그네슘 섀시가 충돌 후 진화 불가능한 백색 화염에 휩싸여 사망했습니다. 두 달 뒤 몬자 예선에서는 시즌 선두 요헨 린트가 프론트 브레이크 샤프트 파손으로 가드레일 아래로 미끄러져 들어가 숨졌습니다.",
    whatHappenedEn:
      "At Zandvoort, Piers Courage perished when his magnesium-chassis car ignited violently. Months later at Monza qualifying, championship leader Jochen Rindt died after a brake shaft failure sent his Lotus 72 under an improperly anchored Armco rail.",
    safetyLegacyKo:
      "린트는 남은 경기에서 아무도 점수를 넘지 못해 F1 역사상 유일한 사후 월드 챔피언이 되었습니다. 이후 마그네슘 섀시가 금지되고, 6점식 안전벨트(가랑이 스트랩 포함)와 하단 보강 가드레일이 의무화되었습니다.",
    safetyLegacyEn:
      "Rindt became F1's only posthumous World Champion. Magnesium chassis construction was outlawed, six-point harnesses (including crotch straps to prevent submarining) became standard, and Armco rail anchoring was overhauled.",
  },
  {
    id: "1973-williamson-cevert",
    year: 1973,
    date: "1973-07-29 & 10-06",
    decade: "1970s",
    category: "fatality",
    titleKo: "1973 로저 윌리엄슨(잔드보르트) & 프랑수아 세베르(왓킨스 글렌)",
    titleEn: "1973: Roger Williamson (Zandvoort) & François Cevert (Watkins Glen)",
    circuitKo: "네덜란드 잔드보르트 · 미국 왓킨스 글렌",
    circuitEn: "Zandvoort · Watkins Glen",
    driversKo: "로저 윌리엄슨 (마치) · 프랑수아 세베르 (티렐)",
    driversEn: "Roger Williamson (March) · François Cevert (Tyrrell)",
    whatHappenedKo:
      "잔드보르트에서 윌리엄슨의 차가 뒤집혀 불타올랐으나 방화복 없는 마샬들이 접근하지 못해 동료 데이비드 퍼리가 홀로 구조하려다 실패한 참사가 생중계되었습니다. 시즌 최종전 왓킨스 글렌 예선에서는 프랑수아 세베르가 에스(Esses) 고속 코너 가드레일 충돌로 사망했습니다.",
    whatHappenedEn:
      "At Zandvoort, unequipped marshals could not assist David Purley as he desperately tried to flip Roger Williamson's burning car on live TV. At the Watkins Glen finale, rising star François Cevert suffered a fatal barrier impact in qualifying.",
    safetyLegacyKo:
      "마샬 전원 방화복 착용·전문 소화 장비 배치·화재 시 즉각적 레이스 중단 프로토콜이 도입되었고, 세베르의 팀메이트 재키 스튜어트는 100번째 GP 출전을 포기하고 은퇴하며 평생 안전 운동에 헌신했습니다.",
    safetyLegacyEn:
      "Race marshals were mandated to wear fireproof gear with proper fire-fighting training, red-flag rescue protocols tightened, and Jackie Stewart withdrew from his 100th start to campaign tirelessly for safety.",
  },
  {
    id: "1976-lauda",
    year: 1976,
    date: "1976-08-01",
    decade: "1970s",
    category: "survival",
    titleKo: "1976 독일 GP — 니키 라우다 뉘르부르크링 화염 속 기적적 생환",
    titleEn: "1976 German GP: Niki Lauda's Miraculous Nürburgring Survival",
    circuitKo: "독일 뉘르부르크링 노르트슐라이페 (22.8km)",
    circuitEn: "Nürburgring Nordschleife (22.8 km)",
    driversKo: "니키 라우다 (페라리 312T2) — 생존, 42일 만에 복귀",
    driversEn: "Niki Lauda (Ferrari 312T2) — Survived, returned 42 days later",
    whatHappenedKo:
      "경기 전 안전을 이유로 보이콧을 제안했던 라우다의 페라리가 2랩 베르크베르크 코너에서 벽에 충돌해 화염에 휩싸였고 뒤따르던 차와 2차 충돌했습니다. 동료 드라이버 4명(메르차리오·에드워즈·에르틀·룽거)이 불길 속에서 40초 만에 그를 끌어내 목숨을 구했습니다.",
    whatHappenedEn:
      "After failing to win a pre-race safety boycott vote, Lauda crashed at Bergwerk on lap 2, erupting into flames and getting struck by another car. Four rival drivers pulled him from the 800°C blaze, saving his life; he miraculously returned just 42 days later at Monza.",
    safetyLegacyKo:
      "22.8km 구 뉘르부르크링(그린 헬)은 이 경기를 끝으로 F1 캘린더에서 영구 퇴출되었고, 현대적 트랙 메디컬 시스템과 방염 슈트·헬멧 성능 기준이 대폭 격상되었습니다.",
    safetyLegacyEn:
      "The 22.8 km Nordschleife never hosted Formula One again. The crash accelerated modern trackside medical response, mandatory fireproof balaclavas, and tighter helmet retention standards.",
  },
  {
    id: "1977-pryce",
    year: 1977,
    date: "1977-03-05",
    decade: "1970s",
    category: "fatality",
    titleKo: "1977 남아공 GP 키알라미 — 톰 프라이스 & 마샬 충돌 비극",
    titleEn: "1977 South African GP: Tom Pryce & Marshal Collision",
    circuitKo: "남아프리카공화국 키알라미 서킷",
    circuitEn: "Kyalami Grand Prix Circuit",
    driversKo: "톰 프라이스 (섀도우) & 마샬 프레데릭 얀센 판 뷔렌 사망",
    driversEn: "Tom Pryce (Shadow) & Marshal Frederik Jansen van Vuuren killed",
    whatHappenedKo:
      "반대편 차 화재를 진압하려 소화기를 들고 메인 스트레이트를 무단 횡단하던 19세 마샬과 시속 270km로 블라인드 언덕을 넘어온 톰 프라이스의 머신이 정면충돌해 두 사람 모두 현장에서 목숨을 잃었습니다.",
    whatHappenedEn:
      "While crossing the main straight with a heavy fire extinguisher toward a stopped car, a 19-year-old marshal was struck at 270 km/h by Tom Pryce cresting a blind rise; both were killed instantly.",
    safetyLegacyKo:
      "레이스 중 트랙 무단 횡단이 엄격히 금지되고, 트랙 양측 모두에 마샬 포스트와 소화 장비를 독립 배치하는 국제 표준 규정이 확립되었습니다.",
    safetyLegacyEn:
      "Crossing a live track was strictly prohibited, and marshals plus fire-fighting equipment were mandated on both sides of circuits with strict race-control authorization.",
  },
  {
    id: "1978-peterson",
    year: 1978,
    date: "1978-09-10",
    decade: "1970s",
    category: "fatality",
    titleKo: "1978 이탈리아 GP 몬자 — 로니 페테르손 스타트 대추돌",
    titleEn: "1978 Italian GP: Ronnie Peterson Monza Start Pileup",
    circuitKo: "이탈리아 몬자 서킷",
    circuitEn: "Autodromo Nazionale Monza",
    driversKo: "로니 페테르손 (로터스 78)",
    driversEn: "Ronnie Peterson (Lotus 78)",
    whatHappenedKo:
      "후미 그리드가 정지하기도 전에 스타트 신호가 켜지며 10대가 얽히는 대추돌이 발생했습니다. 페테르손의 로터스가 화염에 휩싸였으나 구조되었고 다리 골절 수술 후 지방색전증 합병증으로 다음 날 사망했습니다.",
    whatHappenedEn:
      "A premature start signal triggered a 10-car first-corner pileup. Peterson was pulled from his burning Lotus with severe leg fractures but tragically died the next morning from a fat embolism following surgery.",
    safetyLegacyKo:
      "시드 왓킨스 교수가 FIA 초대 전임 메디컬 델리게이트로 임명되었고, 매 경기 스타트 첫 랩에서 모든 머신의 뒤를 따르는 'FIA 메디컬 카' 제도가 탄생했습니다.",
    safetyLegacyEn:
      "Prof. Sid Watkins was appointed F1's first permanent Medical Delegate, and the FIA Medical Car following the pack on lap one—plus dedicated circuit medical centres—became permanent fixtures.",
  },
  {
    id: "1982-villeneuve-paletti",
    year: 1982,
    date: "1982-05-08 & 06-13",
    decade: "1980s",
    category: "fatality",
    titleKo: "1982 질 빌뇌브(졸더) & 리카르도 팔레티(몬트리올)",
    titleEn: "1982: Gilles Villeneuve (Zolder) & Riccardo Paletti (Montreal)",
    circuitKo: "벨기에 졸더 · 캐나다 몬트리올",
    circuitEn: "Circuit Zolder · Circuit Gilles Villeneuve",
    driversKo: "질 빌뇌브 (페라리 126C2) · 리카르도 팔레티 (오셀라)",
    driversEn: "Gilles Villeneuve (Ferrari 126C2) · Riccardo Paletti (Osella)",
    whatHappenedKo:
      "벨기에 GP 예선 종료 직전 질 빌뇌브가 앞서가던 요헨 마스의 뒷바퀴를 타고 공중으로 솟아올라 차체에서 시트째 튕겨 나가며 사망했습니다. 한 달 뒤 캐나다 GP에서는 스타트 그리드에 멈춰 선 디디에 피로니의 페라리를 신인 팔레티가 시속 180km로 추돌해 숨졌습니다.",
    whatHappenedEn:
      "In Zolder qualifying, Gilles Villeneuve clipped Jochen Mass's rear wheel, launching his Ferrari into violent somersaults that tore him free with his seat. Five weeks later in Montreal, rookie Riccardo Paletti struck Didier Pironi's stalled Ferrari at 180 km/h off the grid.",
    safetyLegacyKo:
      "알루미늄 허니콤 섀시의 한계가 드러나며 카본 파이버 모노코크 전환이 가속되었고, 1985년 FIA 최초의 의무 전면 충돌 테스트와 1988년 드라이버 발 위치를 프론트 액슬 뒤로 옮기는 규정이 도입되었습니다.",
    safetyLegacyEn:
      "The crashes accelerated the industry-wide move to carbon-fibre survival cells, introduced mandatory FIA frontal crash tests (1985), and moved drivers' feet behind the front axle line (1988).",
  },
  {
    id: "1986-deangelis",
    year: 1986,
    date: "1986-05-14",
    decade: "1980s",
    category: "fatality",
    titleKo: "1986 엘리오 데 안젤리스 폴 리카르 테스트 사고",
    titleEn: "1986: Elio de Angelis Paul Ricard Testing Tragedy",
    circuitKo: "프랑스 폴 리카르 서킷",
    circuitEn: "Circuit Paul Ricard",
    driversKo: "엘리오 데 안젤리스 (브라밤 BT55)",
    driversEn: "Elio de Angelis (Brabham BT55)",
    whatHappenedKo:
      "프라이빗 테스트 도중 고속 S커브에서 리어 윙이 이탈하며 차체가 전복·화재가 발생했습니다. 테스트 세션이라 마샬과 의료 헬기가 배치되지 않아 구조가 8분 이상 지연되었고 연기 흡입으로 목숨을 잃었습니다.",
    whatHappenedEn:
      "During private testing, a rear-wing failure sent de Angelis's Brabham over the barriers and upside down in flames. With minimal track marshals and a 30-minute helicopter delay, he succumbed to smoke inhalation.",
    safetyLegacyKo:
      "이후 모든 공식·비공식 F1 테스트에서도 그랑프리 주말과 동일한 수준의 마샬·소방대·의료 헬기 상시 배치가 의무화되었으며, 1986년부터 1994년까지 8년간 F1 무사망 기록의 토대가 되었습니다.",
    safetyLegacyEn:
      "FIA mandated full Grand Prix–grade marshalling, fire rescue, and medical helicopter coverage for all F1 testing sessions, helping usher in an eight-year fatality-free span until 1994.",
  },
  {
    id: "1989-1990-suzuka",
    year: 1989,
    date: "1989-10-22 & 1990-10-21",
    decade: "1980s",
    category: "title_collision",
    titleKo: "1989·1990 일본 GP 스즈카 — 세나 vs 프로스트 세기의 충돌",
    titleEn: "1989 & 1990 Japanese GP: Senna vs Prost Suzuka Collisions",
    circuitKo: "일본 스즈카 서킷",
    circuitEn: "Suzuka International Racing Course",
    driversKo: "아일톤 세나 vs 알랭 프로스트",
    driversEn: "Ayrton Senna vs Alain Prost",
    whatHappenedKo:
      "1989년 맥라렌 팀메이트였던 두 선수가 스즈카 최종 시케인에서 충돌해 프로스트가 리타이어하고 세나가 복귀 우승했으나 시케인 미통과 실격으로 프로스트가 챔피언이 되었습니다. 1년 뒤 1990년 스즈카 1코너에서는 폴 포지션 위치 논란 끝에 세나가 페라리의 프로스트와 스타트 직후 충돌하며 타이틀을 확정지었습니다.",
    whatHappenedEn:
      "In 1989, McLaren teammates collided at Suzuka's chicane; Senna's subsequent disqualification handed Prost the crown. One year later, angry over pole-position placement, Senna collided with Ferrari's Prost at Turn 1 to clinch the 1990 championship.",
    safetyLegacyKo:
      "고의 충돌과 스포츠맨십에 대한 FIA 스튜어드 심사 기준이 강화되는 계기가 되었고, F1 역사상 가장 치열했던 라이벌리로 기록되었습니다.",
    safetyLegacyEn:
      "The twin flashpoints reshaped FIA stewarding scrutiny around deliberate collisions and cemented motorsport's most famous rivalry.",
  },
  {
    id: "1994-imola",
    year: 1994,
    date: "1994-04-29 ~ 05-01",
    decade: "1990s",
    category: "fatality",
    titleKo: "1994 산마리노 GP 이몰라 '검은 주말' — 라첸베르거 & 아일톤 세나",
    titleEn: "1994 San Marino GP 'Black Weekend': Ratzenberger & Ayrton Senna",
    circuitKo: "이탈리아 이몰라 엔초 에 디노 페라리 서킷",
    circuitEn: "Autodromo Enzo e Dino Ferrari (Imola)",
    driversKo: "롤란드 라첸베르거 (심텍) · 아일톤 세나 (윌리엄스) 사망 / 바리첼로 중상",
    driversEn: "Roland Ratzenberger (Simtek) · Ayrton Senna (Williams) killed / Barrichello injured",
    whatHappenedKo:
      "금요일 루벤스 바리첼로의 대형 추돌, 토요일 예선 빌뇌브 커브에서 롤란드 라첸베르거의 프론트 윙 파손 사망(314km/h 충돌), 그리고 일요일 결선 7랩 탐부렐로 코너에서 3회 챔피언 아일톤 세나가 콘크리트 벽에 충돌해 사망하며 전 세계가 충격에 빠졌습니다.",
    whatHappenedEn:
      "After Rubens Barrichello's violent Friday crash, Roland Ratzenberger died in Saturday qualifying at 314 km/h following a front-wing failure. On Sunday lap 7, three-time champion Ayrton Senna fatally struck the concrete wall at Tamburello—sending shockwaves worldwide.",
    safetyLegacyKo:
      "F1 역사상 최대의 안전 대개혁이 즉각 시작되었습니다: 피트레인 속도 제한, 탐부렐로·오루즈 등 고속 코너 시케인화, 콕핏 측면 보호벽 대폭 상향, 헤드레스트 패드, 고강도 충돌 테스트, 휠 테더, GPDA(드라이버 협회) 재결성, 그리고 HANS 개발 착수. 이후 20년간 GP 주말 사망자 0명을 달성했습니다.",
    safetyLegacyEn:
      "Triggered the largest safety revolution in F1 history: pit-lane speed limits, circuit reprofiling, higher cockpit sides, energy-absorbing headrests, stricter crash tests, wheel tethers, GPDA revival, and HANS research—leading to 20 years without a Grand Prix fatality.",
  },
  {
    id: "1994-1997-schumacher",
    year: 1997,
    date: "1994-11-13 & 1997-10-26",
    decade: "1990s",
    category: "title_collision",
    titleKo: "1994 애들레이드 & 1997 헤레스 — 슈마허의 타이틀 결정 충돌",
    titleEn: "1994 Adelaide & 1997 Jerez: Schumacher Title-Deciding Collisions",
    circuitKo: "호주 애들레이드 · 스페인 헤레스",
    circuitEn: "Adelaide Street Circuit · Circuito de Jerez",
    driversKo: "미하엘 슈마허 vs 데이먼 힐(1994) / 자크 빌뇌브(1997)",
    driversEn: "Michael Schumacher vs Damon Hill (1994) / Jacques Villeneuve (1997)",
    whatHappenedKo:
      "1994년 최종전 애들레이드에서 벽을 스친 슈마허가 추월하던 데이먼 힐과 충돌해 두 차 모두 리타이어하며 1점 차로 첫 우승을 거뒀습니다. 1997년 헤레스 최종전에서도 추월하던 자크 빌뇌브 측면을 들이받았으나 이번엔 빌뇌브가 완주해 챔피언에 올랐습니다.",
    whatHappenedEn:
      "In the 1994 Adelaide finale, Schumacher collided with Damon Hill after brushing a wall, taking both out to seal the title by one point. In 1997 at Jerez, he turned into Jacques Villeneuve during a decisive pass—but Villeneuve survived to win the championship.",
    safetyLegacyKo:
      "FIA는 1997년 헤레스 충돌을 고의적 행위로 판정해 슈마허의 1997 시즌 드라이버 챔피언십 순위(2위)를 전격 실격·박탈하는 F1 역사상 초유의 징계를 내렸습니다.",
    safetyLegacyEn:
      "FIA ruled the 1997 Jerez move deliberate and stripped Schumacher of his entire 1997 Championship runner-up classification—an unprecedented deterrent against intentional crashes.",
  },
  {
    id: "1998-spa-pileup",
    year: 1998,
    date: "1998-08-30",
    decade: "1990s",
    category: "survival",
    titleKo: "1998 벨기에 GP 스파 — F1 역대 최대 13중 대추돌 (전원 무사)",
    titleEn: "1998 Belgian GP: Largest 13-Car Pileup in F1 History",
    circuitKo: "벨기에 스파-프랑코르샹",
    circuitEn: "Circuit de Spa-Francorchamps",
    driversKo: "데이비드 쿨사드 외 13대 연쇄 추돌 — 부상자 0명",
    driversEn: "David Coulthard & 12 others — Zero injuries",
    whatHappenedKo:
      "폭우 속 스타트 직후 1코너 라 수르스 출구에서 데이비드 쿨사드가 스핀하며 시야 제로 상태에서 뒤따르던 머신 13대가 연쇄 충돌했습니다. 바퀴와 카본 파편이 빗발치듯 날아다녔으나 전원이 걸어 나왔습니다.",
    whatHappenedEn:
      "In torrential rain immediately after the start, David Coulthard spun off the barrier into the blind spray, sparking a 13-car chain-reaction crash with wheels and bodywork flying everywhere—yet every driver walked away unharmed.",
    safetyLegacyKo:
      "1994년 이후 강화된 카본 서바이벌 셀의 위력을 입증했으며, 이 사고로 바퀴 이탈 비산의 위험성이 부각되어 1999년부터 '휠 테더(Wheel Tether, 바퀴 고정 케이블)'가 의무화되었습니다.",
    safetyLegacyEn:
      "Proved the strength of post-1994 carbon survival cells while exposing the hazard of detached flying wheels—directly leading to mandatory wheel tethers from 1999.",
  },
  {
    id: "2001-beveridge",
    year: 2001,
    date: "2001-03-04",
    decade: "2000s",
    category: "turning_point",
    titleKo: "2001 호주 GP — 이탈 바퀴에 의한 마샬 그레이엄 베버리지 사망",
    titleEn: "2001 Australian GP: Marshal Graham Beveridge Fatality",
    circuitKo: "호주 멜버른 앨버트 파크",
    circuitEn: "Albert Park Circuit, Melbourne",
    driversKo: "자크 빌뇌브 & 랄프 슈마허 충돌 (마샬 그레이엄 베버리지 사망)",
    driversEn: "Jacques Villeneuve & Ralf Schumacher crash (Marshal Graham Beveridge killed)",
    whatHappenedKo:
      "5랩 3코너 브레이킹 구간에서 빌뇌브가 랄프 슈마허 후미를 타고 날아올라 펜스에 충돌하면서 이탈한 바퀴가 철망 틈새를 통과해 트랙 옆 마샬 그레이엄 베버리지를 덮쳤습니다.",
    whatHappenedEn:
      "On lap 5, Villeneuve launched over the back of Ralf Schumacher into the catch fence; a detached wheel passed through a small gap in the fencing and fatally struck volunteer marshal Graham Beveridge.",
    safetyLegacyKo:
      "휠 테더를 바퀴당 2개(현재 3개, 각 수 톤 인장강도)로 이중화하고, 전 세계 서킷 펜스의 사진 촬영 구멍·틈새 규격과 마샬 보호 구역 기준이 대폭 강화되었습니다.",
    safetyLegacyEn:
      "Wheel tethers were doubled (later tripled to multi-tonne Zylon cables) and catch-fence aperture openings worldwide were strictly shrunk to protect marshals and spectators.",
  },
  {
    id: "2007-kubica",
    year: 2007,
    date: "2007-06-10",
    decade: "2000s",
    category: "survival",
    titleKo: "2007 캐나다 GP — 로버트 쿠비차 75G 벽 충돌 기적적 생존",
    titleEn: "2007 Canadian GP: Robert Kubica's 75G Crash Survival",
    circuitKo: "캐나다 몬트리올 질 빌뇌브 서킷",
    circuitEn: "Circuit Gilles Villeneuve, Montreal",
    driversKo: "로버트 쿠비차 (BMW 자우버) — 가벼운 뇌진탕·발목 염좌만",
    driversEn: "Robert Kubica (BMW Sauber) — Sprained ankle & mild concussion only",
    gForce: "75G",
    whatHappenedKo:
      "27랩 헤어핀 직전 시속 300km에서 야르노 트룰리와 접촉해 공중으로 뜬 쿠비차의 머신이 콘크리트 벽을 정면 강타한 뒤 트랙을 가로질러 수차례 구르며 차체 앞부분이 완전히 산산조각 났습니다.",
    whatHappenedEn:
      "At 300 km/h approaching the Montreal hairpin, Kubica clipped Jarno Trulli, launched nose-first into a concrete wall at 75G, and barrel-rolled across the track, destroying everything except his survival cell.",
    safetyLegacyKo:
      "최대 75G의 치명적 충격에서 카본 파이버 서바이벌 셀과 HANS(2003 의무화)가 드라이버의 생명과 척추를 완벽히 지켜낸 현대 F1 안전 공학의 상징적 사례가 되었고, 쿠비차는 1년 뒤 바로 그 몬트리올에서 생애 첫 우승을 차지했습니다.",
    safetyLegacyEn:
      "A landmark proof of carbon survival cells and mandatory HANS devices protecting against 75G impacts—Kubica returned to win his maiden Grand Prix at the very same Montreal circuit one year later.",
  },
  {
    id: "2009-massa",
    year: 2009,
    date: "2009-07-25",
    decade: "2000s",
    category: "survival",
    titleKo: "2009 헝가리 GP — 펠리페 마사 서스펜션 스프링 헬멧 직격",
    titleEn: "2009 Hungarian GP: Felipe Massa Struck by Suspension Spring",
    circuitKo: "헝가리 헝가로링",
    circuitEn: "Hungaroring, Budapest",
    driversKo: "펠리페 마사 (페라리) — 두개골 골절 후 완치 복귀",
    driversEn: "Felipe Massa (Ferrari) — Skull fracture, full recovery",
    whatHappenedKo:
      "예선 Q2 도중 앞서 달리던 루벤스 바리첼로의 브라운 GP 머신에서 떨어져 나온 800g 강철 서스펜션 스프링이 시속 260km로 달리던 마사의 헬멧 바이저 상단을 직격해 의식을 잃고 타이어 벽에 충돌했습니다.",
    whatHappenedEn:
      "During Q2 qualifying, an 800g steel suspension spring detached from Rubens Barrichello's car and struck Felipe Massa's helmet above the visor at 260 km/h, knocking him unconscious before hitting the tyre barrier.",
    safetyLegacyKo:
      "헬멧 바이저 상단에 방탄 소재 자일론(Zylon) 강화 스트립이 즉시 의무화되었고, 2011년부터 '개방형 콕핏 머리 보호장치(훗날 헤일로)'에 대한 FIA 공식 연구 프로젝트가 시작되었습니다.",
    safetyLegacyEn:
      "A bulletproof Zylon visor strip was immediately mandated on all F1 helmets, and the FIA launched its formal open-cockpit frontal head protection research that eventually produced the Halo.",
  },
  {
    id: "2014-bianchi",
    year: 2014,
    date: "2014-10-05 (2015-07-17 사망)",
    decade: "2010s",
    category: "fatality",
    titleKo: "2014 일본 GP 스즈카 — 쥘 비앙키 (21세기 유일 GP 주말 사망)",
    titleEn: "2014 Japanese GP: Jules Bianchi (Only 21st-Century GP Fatality)",
    circuitKo: "일본 스즈카 서킷 (던롭 커브)",
    circuitEn: "Suzuka International Racing Course",
    driversKo: "쥘 비앙키 (마루시아) — 2015년 7월 17일 영면",
    driversEn: "Jules Bianchi (Marussia) — Passed away 17 July 2015",
    gForce: "254G (피크)",
    whatHappenedKo:
      "태풍 판폰의 폭우 속에서 아드리안 수틸의 사고 차량을 회수하던 6.8톤 트랙터 크레인 밑으로 쥘 비앙키의 머신이 수막현상으로 미끄러져 충돌했습니다. 9개월간의 투병 끝에 2015년 7월 세상을 떠나며 1994년 세나 이후 20년 만의 F1 GP 사망자가 되었습니다.",
    whatHappenedEn:
      "In typhoon-soaked conditions at Suzuka, Jules Bianchi aquaplaned off at Dunlop Curve and slid underneath a 6.8-tonne recovery crane retrieving Adrian Sutil's car. He passed away in July 2015—the first F1 driver lost from a GP crash since Ayrton Senna.",
    safetyLegacyKo:
      "즉시 '가상 세이프티 카(VSC)'가 도입되어 더블 옐로우 구간의 속도를 강제 제한하게 되었고, 트랙 복구 차량 진입 시 세이프티 카 출동 의무화, 그리고 2018년 티타늄 '헤일로(Halo)' 전면 도입의 결정적 계기가 되었습니다. 그의 등번호 17번은 F1 사상 최초로 영구 결번되었습니다.",
    safetyLegacyEn:
      "Directly triggered the Virtual Safety Car (VSC), strict restrictions on recovery vehicles on live tracks, and the 2018 titanium Halo. Bianchi's car number #17 was permanently retired across Formula One.",
  },
  {
    id: "2018-spa-halo",
    year: 2018,
    date: "2018-08-26",
    decade: "2010s",
    category: "survival",
    titleKo: "2018 벨기에 GP 스파 — 헤일로(Halo) 최초의 실전 생명 구조",
    titleEn: "2018 Belgian GP: First Life-Saving Test of the Halo",
    circuitKo: "벨기에 스파-프랑코르샹",
    circuitEn: "Circuit de Spa-Francorchamps",
    driversKo: "샤를 르클레르 · 페르난도 알론소 · 니코 휠켄베르그 — 전원 무사",
    driversEn: "Charles Leclerc · Fernando Alonso · Nico Hülkenberg — All unharmed",
    whatHappenedKo:
      "헤일로가 처음 도입된 2018 시즌, 스타트 1코너에서 휠켄베르그에 추돌당한 알론소의 맥라렌이 공중으로 솟구쳐 샤를 르클레르의 자우버 콕핏 위를 그대로 덮쳤습니다.",
    whatHappenedEn:
      "In the Halo's debut season, Nico Hülkenberg locked up into Turn 1, launching Fernando Alonso's McLaren airborne straight over Charles Leclerc's Sauber cockpit.",
    safetyLegacyKo:
      "알론소의 프론트 윙과 타이어가 르클레르의 머리 대신 헤일로 티타늄 바에 선명한 자국을 남기며 튕겨 나갔습니다. 도입 당시 디자인 논란이 일던 헤일로의 가치를 단 한 번에 전 세계에 증명했습니다.",
    safetyLegacyEn:
      "Alonso's front-right wheel left deep tyre marks across Leclerc's Halo instead of his helmet—silencing all critics of the Halo overnight.",
  },
  {
    id: "2020-grosjean",
    year: 2020,
    date: "2020-11-29",
    decade: "2020s",
    category: "survival",
    titleKo: "2020 바레인 GP — 로맹 그로장 67G 화염 속 28초 기적의 탈출",
    titleEn: "2020 Bahrain GP: Romain Grosjean's 67G Fireball Escape",
    circuitKo: "바레인 인터내셔널 서킷",
    circuitEn: "Bahrain International Circuit",
    driversKo: "로맹 그로장 (하스 VF-20) — 양손 경미한 화상만으로 생환",
    driversEn: "Romain Grosjean (Haas VF-20) — Minor hand burns only",
    gForce: "67G",
    whatHappenedKo:
      "스타트 1랩 3코너 직후 시속 192km·67G 충격으로 강철 가드레일을 뚫고 들어가며 차체가 두 동강 나고 연료가 폭발해 거대한 불기둥이 솟구쳤습니다. 그로장은 불길 속에서 28초 만에 스스로 탈출해 FIA 메디컬 카 팀(이언 로버츠 박사·앨런 판 데르 메르베)의 도움으로 구조되었습니다.",
    whatHappenedEn:
      "On lap 1 at 192 km/h and 67G, Grosjean pierced an Armco barrier, splitting his Haas in two inside a massive fireball. He climbed out unaided after 28 seconds into the waiting arms of the FIA Medical Car crew.",
    safetyLegacyKo:
      "헤일로가 가드레일 상단 철판을 가르고 그로장의 머리를 지켜냈습니다. 이후 FIA는 레이싱 글러브의 방염 지속 시간을 5초 이상 늘리고, 연료 셀 보호 격벽과 서바이벌 셀-엔진 결합부 파단 기준을 추가 강화했습니다.",
    safetyLegacyEn:
      "The Halo literally split the steel barrier away from Grosjean's head. FIA subsequently upgraded fireproof glove heat-transfer limits, fuel-cell bulkhead design, and barrier placement angles.",
  },
  {
    id: "2021-monza-2022-zhou",
    year: 2022,
    date: "2021-09-12 & 2022-07-03",
    decade: "2020s",
    category: "survival",
    titleKo: "2021 몬자(해밀턴) & 2022 실버스톤(저우관위) — 헤일로 & 롤 후프 진화",
    titleEn: "2021 Monza (Hamilton) & 2022 Silverstone (Zhou): Halo & Roll Hoop Upgrades",
    circuitKo: "이탈리아 몬자 · 영국 실버스톤",
    circuitEn: "Monza · Silverstone Circuit",
    driversKo: "루이스 해밀턴 & 막스 페르스타펜(2021) / 저우관위(2022) — 무사 생존",
    driversEn: "Lewis Hamilton & Max Verstappen (2021) / Zhou Guanyu (2022) — Unharmed",
    whatHappenedKo:
      "2021 몬자 1번 시케인에서 페르스타펜의 레드불이 해밀턴의 머신 위로 올라타며 리어 타이어가 해밀턴 헬멧을 누를 뻔했으나 헤일로가 하중을 받아냈습니다. 2022 실버스톤 스타트에서는 저우관위의 알파 로메오가 뒤집힌 채 160m를 미끄러져 타이어 방호벽을 넘어 관중석 철망 사이에 끼었으나 무사히 구조되었습니다.",
    whatHappenedEn:
      "At Monza 2021, Verstappen's Red Bull mounted Hamilton's Mercedes with the Halo absorbing the rear tyre impact. At Silverstone 2022, Zhou Guanyu skidded upside down for 160 metres and vaulted the tyre barrier into the catch fence—walking away unscathed.",
    safetyLegacyKo:
      "저우관위 사고에서 롤 후프(머리 위 지지대)가 파손되었음에도 헤일로가 끝까지 버텨주었습니다. FIA는 즉시 2023~2024 규정에서 롤 후프의 전방·수직 하중 테스트 기준을 대폭 상향했습니다.",
    safetyLegacyEn:
      "Even after Zhou's roll hoop sheared off, the Halo preserved his survival space—prompting immediate FIA roll-hoop structural strength upgrades for 2023 and 2024.",
  },
];

/**
 * Complete chronological memorial roll of F1 driver fatalities (1952–2015)
 * across World Championship GP weekends, 1950–1960 Championship Indy 500s,
 * official/private F1 testing, and non-championship Formula One races.
 */
export const F1_MEMORIAL_ROLL: readonly MemorialEntryTuple[] = [
  [1952, "1952-06-18", "Cameron Earl", "ERA", "MIRA Proving Ground", "test"],
  [1953, "1953-05-15", "Chet Miller", "Kurtis Kraft", "Indianapolis Motor Speedway", "indy500"],
  [1953, "1953-05-30", "Carl Scarborough", "Kurtis Kraft", "Indianapolis Motor Speedway", "indy500"],
  [1953, "1953-09-18", "Charles de Tornaco", "Ferrari", "Modena Autodrome", "non_champ"],
  [1954, "1954-07-31", "Onofre Marimón", "Maserati", "Nürburgring", "gp"],
  [1955, "1955-05-16", "Manny Ayulo", "Kuzma", "Indianapolis Motor Speedway", "indy500"],
  [1955, "1955-05-26", "Alberto Ascari", "Ferrari", "Monza", "test"],
  [1955, "1955-05-30", "Bill Vukovich", "Kurtis Kraft", "Indianapolis Motor Speedway", "indy500"],
  [1957, "1957-03-14", "Eugenio Castellotti", "Ferrari", "Modena Autodrome", "test"],
  [1957, "1957-05-15", "Keith Andrews", "Kurtis Kraft", "Indianapolis Motor Speedway", "indy500"],
  [1958, "1958-05-30", "Pat O'Connor", "Kurtis Kraft", "Indianapolis Motor Speedway", "indy500"],
  [1958, "1958-07-06", "Luigi Musso", "Ferrari", "Reims-Gueux", "gp"],
  [1958, "1958-08-03", "Peter Collins", "Ferrari", "Nürburgring", "gp"],
  [1958, "1958-10-19", "Stuart Lewis-Evans", "Vanwall", "Ain-Diab (Morocco)", "gp"],
  [1959, "1959-05-17", "Jerry Unser Jr.", "Kuzma", "Indianapolis Motor Speedway", "indy500"],
  [1959, "1959-05-19", "Bob Cortner", "Cornis", "Indianapolis Motor Speedway", "indy500"],
  [1959, "1959-08-01", "Ivor Bueb", "Cooper", "Charade", "non_champ"],
  [1960, "1960-05-13", "Harry Schell", "Cooper", "Silverstone", "non_champ"],
  [1960, "1960-06-19", "Chris Bristow", "Cooper", "Spa-Francorchamps", "gp"],
  [1960, "1960-06-19", "Alan Stacey", "Lotus", "Spa-Francorchamps", "gp"],
  [1961, "1961-06-01", "Shane Summers", "Cooper", "Brands Hatch", "non_champ"],
  [1961, "1961-06-15", "Giulio Cabianca", "Cooper", "Modena Autodrome", "test"],
  [1961, "1961-09-10", "Wolfgang von Trips", "Ferrari", "Monza", "gp"],
  [1962, "1962-11-01", "Ricardo Rodríguez", "Lotus", "Magdalena Mixhuca (Mexico)", "non_champ"],
  [1962, "1962-12-21", "Gary Hocking", "Lotus", "Westmead (South Africa)", "non_champ"],
  [1964, "1964-08-02", "Carel Godin de Beaufort", "Porsche", "Nürburgring", "gp"],
  [1966, "1966-08-07", "John Taylor", "Brabham", "Nürburgring", "gp"],
  [1967, "1967-05-07", "Lorenzo Bandini", "Ferrari", "Monaco", "gp"],
  [1967, "1967-08-14", "Bob Anderson", "Brabham", "Silverstone", "test"],
  [1968, "1968-05-07", "Mike Spence", "Lotus", "Indianapolis Motor Speedway", "test"],
  [1968, "1968-07-07", "Jo Schlesser", "Honda", "Rouen-Les-Essarts", "gp"],
  [1969, "1969-08-01", "Gerhard Mitter", "BMW (F2 class)", "Nürburgring", "gp"],
  [1970, "1970-06-02", "Bruce McLaren", "McLaren (Can-Am test)", "Goodwood", "test"],
  [1970, "1970-06-21", "Piers Courage", "De Tomaso", "Zandvoort", "gp"],
  [1970, "1970-09-05", "Jochen Rindt", "Lotus", "Monza", "gp"],
  [1971, "1971-10-24", "Jo Siffert", "BRM", "Brands Hatch", "non_champ"],
  [1973, "1973-07-29", "Roger Williamson", "March", "Zandvoort", "gp"],
  [1973, "1973-10-06", "François Cevert", "Tyrrell", "Watkins Glen", "gp"],
  [1974, "1974-03-22", "Peter Revson", "Shadow", "Kyalami", "test"],
  [1974, "1974-10-06", "Helmuth Koinigg", "Surtees", "Watkins Glen", "gp"],
  [1975, "1975-08-19", "Mark Donohue", "March", "Österreichring", "gp"],
  [1977, "1977-03-05", "Tom Pryce", "Shadow", "Kyalami", "gp"],
  [1977, "1977-08-29", "Brian McGuire", "McGuire-Williams", "Brands Hatch", "non_champ"],
  [1978, "1978-09-10", "Ronnie Peterson", "Lotus", "Monza", "gp"],
  [1980, "1980-08-01", "Patrick Depailler", "Alfa Romeo", "Hockenheimring", "test"],
  [1982, "1982-05-08", "Gilles Villeneuve", "Ferrari", "Zolder", "gp"],
  [1982, "1982-06-13", "Riccardo Paletti", "Osella", "Montreal", "gp"],
  [1986, "1986-05-14", "Elio de Angelis", "Brabham", "Paul Ricard", "test"],
  [1994, "1994-04-30", "Roland Ratzenberger", "Simtek", "Imola", "gp"],
  [1994, "1994-05-01", "Ayrton Senna", "Williams", "Imola", "gp"],
  [2013, "2013-10-11", "María de Villota", "Marussia (2012 test sequelae)", "Duxford Airfield", "test"],
  [2015, "2014-10-05", "Jules Bianchi", "Marussia (died 2015-07-17)", "Suzuka", "gp"],
];

const FATALITY_DECADE_META: ReadonlyArray<{
  decade: string;
  startYear: number;
  endYear: number;
  safetyShiftKo: string;
  safetyShiftEn: string;
}> = [
  {
    decade: "1950s",
    startYear: 1950,
    endYear: 1959,
    safetyShiftKo: "안전벨트·롤바 부재, 천·가죽 헬멧 시대 (인디 500 8명 포함)",
    safetyShiftEn: "No seatbelts or rollbars; cotton/leather helmets (incl. 8 Indy 500)",
  },
  {
    decade: "1960s",
    startYear: 1960,
    endYear: 1969,
    safetyShiftKo: "모노코크 보급, 방염 슈트·풀페이스 헬멧·6점식 벨트 도입 시작",
    safetyShiftEn: "Monocoques arrive; fireproof suits, full-face helmets & 6-point belts begin",
  },
  {
    decade: "1970s",
    startYear: 1970,
    endYear: 1979,
    safetyShiftKo: "안전 연료탱크, 가드레일·런오프 확충, FIA 전임 의료팀 창설",
    safetyShiftEn: "Safety fuel cells, Armco barriers, run-offs & FIA Medical Car established",
  },
  {
    decade: "1980s",
    startYear: 1980,
    endYear: 1989,
    safetyShiftKo: "카본 파이버 서바이벌 셀 & FIA 의무 충돌 테스트 도입",
    safetyShiftEn: "Carbon-fibre survival cells & mandatory FIA frontal crash tests",
  },
  {
    decade: "1990s",
    startYear: 1990,
    endYear: 1999,
    safetyShiftKo: "1994 이몰라 이후 피트 속도 제한·측면 보호벽·서킷 대개조",
    safetyShiftEn: "Post-Imola 1994 overhaul: pit limits, higher cockpit sides, track reprofiling",
  },
  {
    decade: "2000s",
    startYear: 2000,
    endYear: 2009,
    safetyShiftKo: "드라이버 사망 0명 — HANS(2003), 휠 테더, 75G 생존 증명",
    safetyShiftEn: "Zero driver fatalities — HANS (2003), wheel tethers & 75G crash survival",
  },
  {
    decade: "2010s",
    startYear: 2010,
    endYear: 2019,
    safetyShiftKo: "2014 스즈카 이후 VSC 도입 & 2018 티타늄 헤일로(Halo) 의무화",
    safetyShiftEn: "Post-Suzuka 2014 VSC & 2018 mandatory titanium Halo cockpit protection",
  },
  {
    decade: "2020s",
    startYear: 2020,
    endYear: 2029,
    safetyShiftKo: "드라이버 사망 0명 — 67G 화염 탈출·헤일로 다중 구조·롤 후프 강화",
    safetyShiftEn: "Zero driver fatalities — 67G fireball escape, multiple Halo saves & stronger roll hoops",
  },
];

/** Derived directly from F1_MEMORIAL_ROLL so decade totals always stay in exact sync */
export const F1_FATALITY_DECADES: F1FatalityDecadeStat[] =
  FATALITY_DECADE_META.map((meta) => {
    let gpWeekends = 0;
    let indyAndOther = 0;
    for (const [year, , , , , eventType] of F1_MEMORIAL_ROLL) {
      if (year >= meta.startYear && year <= meta.endYear) {
        if (eventType === "gp") gpWeekends += 1;
        else indyAndOther += 1;
      }
    }
    return {
      decade: meta.decade,
      gpWeekends,
      indyAndOther,
      safetyShiftKo: meta.safetyShiftKo,
      safetyShiftEn: meta.safetyShiftEn,
    };
  });

export const AUTO_HISTORY_ERAS: AutoHistoryEra[] = [
  {
    id: "steam-ic-dawn",
    period: "1769–1885",
    badgeKo: "증기차 & 내연기관의 여명",
    badgeEn: "Steam & Internal Combustion Dawn",
    titleKo: "말 없는 마차의 꿈 — 퀴뇨 증기차와 오토 4행정 엔진",
    titleEn: "The Horseless Carriage: Cugnot's Steam Fardier & Otto's 4-Stroke",
    summaryKo:
      "1769년 프랑스 군사 기술자 니콜라 조제프 퀴뇨가 인류 최초의 자력 주행 증기 자동차를 제작했습니다. 이후 1876년 니콜라우스 오토가 현대 가솔린 엔진의 원리인 4행정 사이클(흡입-압축-폭발-배기)을 발명하고, 1885년 다임러와 마이바흐가 고속 가솔린 엔진을 개발하며 자동차 시대의 문이 열렸습니다.",
    summaryEn:
      "In 1769, French engineer Nicolas-Joseph Cugnot built the first self-propelled steam vehicle. A century later, Nikolaus Otto invented the four-stroke combustion cycle (1876), and Gottlieb Daimler with Wilhelm Maybach built the first high-speed petrol engine (1885).",
    pioneersKo: "니콜라 조제프 퀴뇨, 니콜라우스 오토, 고틀리프 다임러, 빌헬름 마이바흐",
    pioneersEn: "Nicolas-Joseph Cugnot, Nikolaus Otto, Gottlieb Daimler, Wilhelm Maybach",
    landmarksKo: [
      "1769년 퀴뇨의 '파르디에 아 바푀르' — 인류 최초 자력 주행차 (시속 약 4km)",
      "1876년 니콜라우스 오토, 4행정 내연기관(Otto Cycle) 완성",
      "1885년 다임러 '라이트바겐' — 세계 최초 가솔린 이륜차",
    ],
    landmarksEn: [
      "1769 Cugnot's steam fardier — humanity's first self-propelled vehicle (~4 km/h)",
      "1876 Nikolaus Otto perfects the four-stroke internal combustion cycle",
      "1885 Daimler Reitwagen — first petrol-powered motorcycle",
    ],
    accentHex: "#64748B",
  },
  {
    id: "1886-benz",
    period: "1886–1907",
    badgeKo: "현대 자동차의 탄생",
    badgeEn: "Birth of the Modern Automobile",
    titleKo: "1886 벤츠 페이턴트 모터바겐 & 베르타 벤츠의 106km 질주",
    titleEn: "1886 Benz Patent-Motorwagen & Bertha Benz's 106 km Journey",
    summaryKo:
      "1886년 1월 29일 독일의 카를 벤츠가 세계 최초의 내연기관 자동차 '벤츠 페이턴트 모터바겐' 특허(DRP 37435)를 출원했습니다. 1888년 아내 베르타 벤츠는 두 아들과 함께 106km 장거리 주행에 성공해 자동차의 실용성을 증명했고, 도중 구두수선공에게 가죽을 덧대게 해 세계 최초의 브레이크 라이닝을 탄생시켰습니다.",
    summaryEn:
      "On 29 January 1886, Karl Benz patented the Benz Patent-Motorwagen—widely recognized as the birth certificate of the automobile. In 1888, Bertha Benz drove it 106 km to prove its practicality, inventing brake linings along the way.",
    pioneersKo: "카를 벤츠, 베르타 벤츠, 루돌프 디젤, 페르디난트 포르쉐",
    pioneersEn: "Karl Benz, Bertha Benz, Rudolf Diesel, Ferdinand Porsche",
    landmarksKo: [
      "1886년 1월 29일 벤츠 페이턴트 모터바겐 특허 — 현대 자동차의 공식 생일",
      "1892년 루돌프 디젤, 고압축 착화 디젤 엔진 특허 출원",
      "1900년 로너-포르쉐 '믹스테' — 세계 최초의 가솔린-전기 하이브리드 차량",
    ],
    landmarksEn: [
      "29 Jan 1886 Benz Patent-Motorwagen — official birth of the modern car",
      "1892 Rudolf Diesel patents the compression-ignition diesel engine",
      "1900 Lohner-Porsche Semper Vivus — world's first petrol-electric hybrid",
    ],
    accentHex: "#B45309",
  },
  {
    id: "1908-1949",
    period: "1908–1949",
    badgeKo: "대량생산 · 대중화 시대",
    badgeEn: "Mass Production & Streamlining",
    titleKo: "포드 모델 T 컨베이어 혁명, 모노코크 & 유선형 차체",
    titleEn: "Ford Model T Assembly Line, Unibody & Art Deco Aerodynamics",
    summaryKo:
      "1908년 헨리 포드가 출시한 '모델 T'와 1913년 도입된 이동식 조립 컨베이어 벨트는 생산 시간을 12시간에서 93분으로 단축하며 자동차를 부유층의 사치품에서 대중의 이동수단으로 바꿨습니다. 1934년 시트로엥 트락시옹 아방은 전륜구동·모노코크 차체의 표준을 열었습니다.",
    summaryEn:
      "Henry Ford's 1908 Model T and 1913 moving assembly line slashed build times from 12 hours to 93 minutes, putting the world on wheels. By the 1930s, hydraulic brakes, aerodynamics, and Citroën's 1934 Traction Avant unibody FWD layout modernized car engineering.",
    pioneersKo: "헨리 포드, 앙드레 시트로엥, 엔초 페라리, 페르디난트 포르쉐",
    pioneersEn: "Henry Ford, André Citroën, Enzo Ferrari, Ferdinand Porsche",
    landmarksKo: [
      "1908~1927년 포드 모델 T 1,500만 대 판매 — 자동차 대중화 완성",
      "1912년 캐딜락 전기 셀프 스타터 최초 양산 (수동 크랭크 시동 종식)",
      "1934년 시트로엥 트락시옹 아방 — 강철 모노코크 + 전륜구동 선구자",
    ],
    landmarksEn: [
      "1908–1927 Ford Model T sells 15+ million units via assembly-line production",
      "1912 Cadillac introduces electric self-starter, ending dangerous hand-cranks",
      "1934 Citroën Traction Avant pioneers steel unibody construction + FWD",
    ],
    accentHex: "#0F766E",
  },
  {
    id: "1950-1969",
    period: "1950–1969",
    badgeKo: "안전의 시작 & 스포츠카 황금기",
    badgeEn: "Safety Birth & Golden GT Era",
    titleKo: "3점식 안전벨트 무료 개방, 디스크 브레이크 & 아이콘의 탄생",
    titleEn: "3-Point Seatbelt Open Patent, Disc Brakes & Iconic Sports Cars",
    summaryKo:
      "1959년 볼보 엔지니어 닐스 볼린이 발명한 '3점식 안전벨트'는 인류의 안전을 위해 특허를 무료 개방해 오늘날까지 100만 명 이상의 생명을 구했습니다. 1953년 르망에서 검증된 디스크 브레이크가 양산차로 퍼졌고, 포르쉐 911(1963)·포드 머스탱(1964)·미니(1959) 등 영원한 아이콘들이 탄생했습니다.",
    summaryEn:
      "In 1959, Volvo engineer Nils Bohlin invented the three-point seatbelt and Volvo left the patent open to all automakers, saving over a million lives. Le Mans-proven disc brakes reached production cars alongside legends like the Mini (1959), Porsche 911 (1963), and Ford Mustang (1964).",
    pioneersKo: "닐스 볼린(볼보), 알렉 이시고니스(미니), 페루치오 람보르기니",
    pioneersEn: "Nils Bohlin (Volvo), Alec Issigonis (Mini), Ferruccio Lamborghini",
    landmarksKo: [
      "1955년 한국 최초 국산 자동차 '시발(始發)자동차' 탄생",
      "1959년 볼보 3점식 안전벨트 발명 & 전 세계 특허 무료 개방",
      "1959년 미니(가로배치 전륜구동) · 1963년 포르쉐 911 · 1966년 람보르기니 미우라(최초 미드십 슈퍼카)",
    ],
    landmarksEn: [
      "1955 Sibal — South Korea's first domestically built automobile",
      "1959 Volvo invents the 3-point seatbelt and opens the patent for all humanity",
      "1959 Mini (transverse FWD), 1963 Porsche 911 & 1966 Lamborghini Miura (first mid-engine supercar)",
    ],
    accentHex: "#DC2626",
  },
  {
    id: "1970-1989",
    period: "1970–1989",
    badgeKo: "오일쇼크 · 전자제어 · ABS · 4WD",
    badgeEn: "Oil Crisis, Electronics, ABS & AWD",
    titleKo: "연비·배출가스 혁명, ABS·에어백 보급 & 한국 독자모델 포니",
    titleEn: "Fuel Efficiency, Bosch ABS, Airbags & Korean Auto Rise",
    summaryKo:
      "1973·1979년 두 차례 오일쇼크는 자동차 산업을 대배기량에서 고효율 소형차·전자 연료분사(EFI)·터보차저로 전환시켰습니다. 1978년 보쉬·메르세데스가 양산 ABS를 선보였고, 1980년 아우디 콰트로가 승용 상시 4륜구동 시대를 열었습니다. 한국에서는 1975년 현대 포니가 최초 독자 모델로 데뷔했습니다.",
    summaryEn:
      "The 1973 and 1979 oil crises shifted automakers toward compact FWD cars, electronic fuel injection, and catalytic converters. Bosch and Mercedes introduced electronic ABS in 1978, Audi Quattro pioneered AWD performance in 1980, and Hyundai launched South Korea's first proprietary model, the Pony, in 1975.",
    pioneersKo: "조르제토 주지아로, 페르디난트 피에히, 정세영(현대자동차)",
    pioneersEn: "Giorgetto Giugiaro, Ferdinand Piëch, Chung Se-yung (Hyundai)",
    landmarksKo: [
      "1975년 현대 '포니' 출시 — 한국 최초 독자 설계 양산차 & 해외 수출 시작",
      "1978년 메르세데스 S클래스(W116) 세계 최초 전자식 ABS 양산 적용",
      "1980년 아우디 콰트로(AWD 혁명) · 1981년 메르세데스 에어백 양산 도입",
    ],
    landmarksEn: [
      "1975 Hyundai Pony — Korea's first proprietary production car and global export",
      "1978 Mercedes-Benz S-Class debuts modern electronic Bosch ABS",
      "1980 Audi Quattro AWD revolution & 1981 production driver airbags",
    ],
    accentHex: "#2563EB",
  },
  {
    id: "1990-2009",
    period: "1990–2009",
    badgeKo: "하이브리드 · ESP · 디지털 전환",
    badgeEn: "Hybrids, ESP & Digital Chassis",
    titleKo: "ESP 자세제어, 토요타 프리우스 하이브리드 & 테슬라 로드스터",
    titleEn: "ESP Stability Control, Toyota Prius Hybrid & Tesla Roadster",
    summaryKo:
      "자동차가 기계에서 컴퓨터로 진화한 시기입니다. 1995년 보쉬·메르세데스의 ESP(차체자세제어장치)가 미끄럼 사고를 획기적으로 줄였고, 1997년 토요타 프리우스가 세계 최초 양산 하이브리드 시대를 열었습니다. 2008년 테슬라 로드스터는 리튬이온 배터리로 스포츠카 성능이 가능함을 증명했습니다.",
    summaryEn:
      "Cars evolved from mechanical machines into networked computers. Electronic Stability Control (ESP, 1995) drastically cut skidding fatalities, the 1997 Toyota Prius launched mass-market hybrids, and the 2008 Tesla Roadster proved lithium-ion EVs could deliver sports-car pace.",
    pioneersKo: "우치야마다 다케시(프리우스), 마틴 에버하드 · 일론 머스크(테슬라)",
    pioneersEn: "Takeshi Uchiyamada (Prius), Martin Eberhard & Elon Musk (Tesla)",
    landmarksKo: [
      "1995년 보쉬·메르세데스 ESP(ESC) 최초 양산 — 안전벨트 이후 최대 안전 혁신",
      "1997년 토요타 프리우스 세계 최초 양산 풀 하이브리드 출시",
      "2008년 테슬라 로드스터 — 1회 충전 390km 리튬이온 EV의 가능성 입증",
    ],
    landmarksEn: [
      "1995 Bosch/Mercedes ESP stability control — biggest safety leap since seatbelts",
      "1997 Toyota Prius launches the global mass-market hybrid era",
      "2008 Tesla Roadster proves long-range lithium-ion electric performance",
    ],
    accentHex: "#7C3AED",
  },
  {
    id: "2010-2026",
    period: "2010–2026+",
    badgeKo: "전기차(EV) · 자율주행 · SDV",
    badgeEn: "EVs, Autonomous Driving & SDV",
    titleKo: "전동화 대중화, 800V 초급속 충전, 자율주행 & e-Fuel 공존",
    titleEn: "Mass EVs, 800V Fast Charging, Autonomy & Software-Defined Vehicles",
    summaryKo:
      "2010년대 이후 테슬라·현대차그룹(E-GMP 800V)·BYD·유럽 제조사들이 전기차 대중화를 이끌었습니다. 차량은 OTA로 기능이 계속 업데이트되는 '소프트웨어 정의 자동차(SDV)'로 변모했고, ADAS·자율주행과 더불어 F1 2026 규정이 선도하는 탄소중립 합성연료(e-Fuel)와 전고체 배터리 기술이 차세대 모빌리티를 열고 있습니다.",
    summaryEn:
      "Mass-market EVs led by Tesla, Hyundai Motor Group's 800V E-GMP, BYD, and legacy OEMs transformed global mobility. Cars became Software-Defined Vehicles (SDVs) with OTA updates and ADAS/autonomy, while solid-state batteries and carbon-neutral e-Fuels—championed by F1's 2026 rules—chart the path ahead.",
    pioneersKo: "글로벌 EV·배터리·자율주행·e-Fuel 엔지니어 세대",
    pioneersEn: "Global EV, Battery, Autonomy & Sustainable-Fuel Engineers",
    landmarksKo: [
      "2012~2020년대 테슬라 모델 S·3 및 현대 아이오닉 5(800V 초급속 충전) EV 대중화",
      "ADAS(긴급제동·차선유지) 의무화 및 로보택시(L4) 상용화 시험 확대",
      "OTA 기반 소프트웨어 정의 자동차(SDV) · 전고체 배터리 · F1 2026 100% 지속가능 연료",
    ],
    landmarksEn: [
      "2012–2020s mass EV adoption (Tesla Model S/3, Hyundai 800V E-GMP, BYD)",
      "Mandatory ADAS safety suites (AEB, LKA) and commercial L4 robotaxi rollouts",
      "OTA Software-Defined Vehicles, solid-state batteries & F1 2026 100% sustainable fuels",
    ],
    accentHex: "#0EA5E9",
  },
];

export const F1_TO_ROAD_TECH: F1ToRoadTech[] = [
  {
    id: "carbon-chassis",
    yearIntroduced: "1981 F1 → Road",
    nameKo: "카본 파이버 모노코크",
    nameEn: "Carbon-Fibre Monocoque",
    f1OriginKo: "1981년 맥라렌 MP4/1에서 최초 도입된 초경량·초고강도 복합소재 섀시",
    f1OriginEn: "Pioneered on the 1981 McLaren MP4/1 for ultra-lightweight crash strength",
    roadImpactKo: "맥라렌 F1·BMW i3·페라리·람보르기니 등 현대 슈퍼카와 경량 EV 차체로 확산",
    roadImpactEn: "Adopted across modern supercars and lightweight EV tubs (McLaren, Ferrari, BMW i3)",
  },
  {
    id: "paddle-shift",
    yearIntroduced: "1989 F1 → Road",
    nameKo: "스티어링 휠 패들 시프트",
    nameEn: "Steering-Wheel Paddle Shifters",
    f1OriginKo: "1989년 페라리 640(존 버나드 설계)에서 핸들에서 손을 떼지 않고 변속하도록 개발",
    f1OriginEn: "Created for the 1989 Ferrari 640 so drivers never took hands off the wheel",
    roadImpactKo: "오늘날 스포츠카는 물론 일반 세단·SUV·전기차(회생제동 패들)의 기본 사양",
    roadImpactEn: "Now standard across sports cars, everyday sedans, SUVs, and EV regen paddles",
  },
  {
    id: "kers-hybrid",
    yearIntroduced: "2009 F1 → Road",
    nameKo: "에너지 회수(KERS/MGU-K) & 하이브리드",
    nameEn: "Energy Recovery (KERS / MGU-K)",
    f1OriginKo: "2009년 KERS와 2014~2026년 MGU-K로 브레이킹 에너지를 전기로 저장·재사용",
    f1OriginEn: "2009 KERS and 2014–2026 MGU-K harvest braking energy into high-output electric boost",
    roadImpactKo: "양산 하이브리드·전기차의 고효율 회생제동, SiC 인버터, 배터리 열관리 기술 가속",
    roadImpactEn: "Accelerated road hybrid/EV regenerative braking, SiC inverters, and battery cooling",
  },
  {
    id: "active-suspension",
    yearIntroduced: "1987 F1 → Road",
    nameKo: "액티브 · 전자제어 서스펜션",
    nameEn: "Active & Adaptive Suspension",
    f1OriginKo: "로터스 99T(1987)·윌리엄스 FW14B(1992)의 컴퓨터 실시간 차고·감쇠력 제어",
    f1OriginEn: "Computer-controlled ride height and damping on Lotus 99T and Williams FW14B",
    roadImpactKo: "프리미엄 세단·SUV의 전자제어 에어서스펜션 및 노면 프리뷰 서스펜션으로 진화",
    roadImpactEn: "Evolved into modern road-scanning adaptive dampers and air suspension systems",
  },
  {
    id: "ceramic-brakes",
    yearIntroduced: "1970s F1 → Road",
    nameKo: "카본-세라믹 브레이크",
    nameEn: "Carbon-Ceramic Brakes",
    f1OriginKo: "1,000℃ 극한 제동에서도 페이드 없는 브라밤·F1 카본 디스크 기술",
    f1OriginEn: "Fade-free 1,000°C carbon-carbon brake discs developed for F1 braking zones",
    roadImpactKo: "포르쉐·페라리·AMG 등 고성능 양산차의 경량·장수명 카본-세라믹 브레이크로 정착",
    roadImpactEn: "Translated into lightweight, fade-resistant carbon-ceramic brakes on performance cars",
  },
  {
    id: "aero-diffuser",
    yearIntroduced: "1978 F1 → Road",
    nameKo: "언더바디 디퓨저 & 액티브 에어로",
    nameEn: "Underbody Diffusers & Active Aero",
    f1OriginKo: "로터스 79 그라운드 이펙트, 2011 DRS, 2026 액티브 에어로(저항/다운포스 가변)",
    f1OriginEn: "Lotus 79 ground effect, 2011 DRS, and 2026 dual-mode Active Aero",
    roadImpactKo: "전기차 주행거리 극대화를 위한 액티브 에어 플랩·평탄화 언더바디·리어 디퓨저",
    roadImpactEn: "Directly used in EV flat floors, active grille shutters, and rear diffusers for range",
  },
  {
    id: "thermal-efficiency",
    yearIntroduced: "2014 F1 → Road",
    nameKo: "초고효율 다운사이징 터보 & 프리챔버 점화",
    nameEn: "50%+ Thermal Efficiency & Pre-Chamber Ignition",
    f1OriginKo: "2014~2026 1.6L V6 파워유닛이 내연기관 역사상 최초로 열효율 50% 돌파",
    f1OriginEn: "F1 1.6L V6 power units broke the 50% thermal efficiency barrier for the first time",
    roadImpactKo: "마세라티 네투노(프리챔버 점화) 및 양산 소형 고효율 하이브리드 엔진으로 전이",
    roadImpactEn: "Transferred to road pre-chamber ignition engines (e.g. Maserati Nettuno) and lean hybrids",
  },
  {
    id: "sustainable-fuel",
    yearIntroduced: "2026 F1 → Road",
    nameKo: "100% 지속가능 합성연료 (e-Fuel)",
    nameEn: "100% Advanced Sustainable e-Fuel",
    f1OriginKo: "2026 F1 전 머신이 대기 중 포집 탄소·바이오 폐기물 기반 드롭인 연료 100% 사용",
    f1OriginEn: "Every 2026 F1 car runs on 100% drop-in advanced sustainable fuel from non-food/captured carbon",
    roadImpactKo: "전 세계 14억 대 기존 내연기관 차량과 항공·해운의 탈탄소화를 위한 실증 무대",
    roadImpactEn: "Proving drop-in carbon-neutral fuels for the world's 1.4 billion existing ICE vehicles",
  },
];
