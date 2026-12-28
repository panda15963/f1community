import type {
  F1MajorIncident,
  F1ToRoadTech,
} from "./f1HistoryData";

export interface F1ChronologyEvent {
  id: string;
  year: number;
  eraId: string;
  isLandmark?: boolean;
  titleKo: string;
  titleEn: string;
  detailKo: string;
  detailEn: string;
}

export interface AutoPowertrainStage {
  id: string;
  period: string;
  stageKo: string;
  stageEn: string;
  representativeKo: string;
  representativeEn: string;
  efficiencyNoteKo: string;
  efficiencyNoteEn: string;
  shareOrRoleKo: string;
  shareOrRoleEn: string;
}

export interface AutoBodyDesignStage {
  id: string;
  period: string;
  styleKo: string;
  styleEn: string;
  chassisKo: string;
  chassisEn: string;
  icons: string;
  highlightKo: string;
  highlightEn: string;
}

export interface AutoChronologyItem {
  id: string;
  year: number;
  category: "powertrain" | "safety" | "chassis" | "korea" | "future";
  isLandmark?: boolean;
  titleKo: string;
  titleEn: string;
  detailKo: string;
  detailEn: string;
}

export interface KoreanAutoMilestone {
  year: string;
  modelKo: string;
  modelEn: string;
  significanceKo: string;
  significanceEn: string;
}

/** 36 Chronological F1 History Milestones (1906–2026) */
export const F1_CHRONOLOGY_MILESTONES: F1ChronologyEvent[] = [
  {
    id: "f1-1906",
    year: 1906,
    eraId: "pre-1950",
    isLandmark: true,
    titleKo: "사상 최초의 그랑프리 — 1906 프랑스 그랑프리 (르망)",
    titleEn: "First Grand Prix Ever — 1906 French GP at Le Mans",
    detailKo: "르노 AK 90CV를 몰던 페렌츠 시스가 우승하며 '그랑프리(Grand Prix)' 모터스포츠가 탄생했습니다.",
    detailEn: "Ferenc Szisz won in a Renault AK 90CV, birthing Grand Prix racing.",
  },
  {
    id: "f1-1929",
    year: 1929,
    eraId: "pre-1950",
    titleKo: "모나코 그랑프리 창설 (최초의 도심 시가지 서킷)",
    titleEn: "Inaugural Monaco Grand Prix",
    detailKo: "앙토니 노게스가 몬테카를로 도심 공도를 막아 전설적인 모나코 GP를 열었습니다.",
    detailEn: "Antony Noghès launched motorsport's most iconic street race through Monte Carlo.",
  },
  {
    id: "f1-1934",
    year: 1934,
    eraId: "pre-1950",
    titleKo: "750kg 규정과 '실버 애로우(Silver Arrows)' 전설의 시작",
    titleEn: "750 kg Formula & Birth of the Silver Arrows",
    detailKo: "메르세데스-벤츠와 아우토 우니온이 무게 제한을 맞추려 흰 페인트를 벗겨낸 알루미늄 차체로 유럽을 제패했습니다.",
    detailEn: "Mercedes-Benz and Auto Union dominated 1930s Grand Prix racing with 600+ hp supercharged cars.",
  },
  {
    id: "f1-1946",
    year: 1946,
    eraId: "pre-1950",
    isLandmark: true,
    titleKo: "FIA '포뮬러 1' 공식 기술 규격 제정",
    titleEn: "FIA Codifies Formula One Technical Rules",
    detailKo: "제2차 세계대전 직후 FIA가 4.5L 자연흡기 / 1.5L 슈퍼차저 규정의 '포뮬러 1'을 확정했습니다.",
    detailEn: "Post-WWII FIA established the 4.5L NA / 1.5L supercharged Formula One standard.",
  },
  {
    id: "f1-1950",
    year: 1950,
    eraId: "1950s",
    isLandmark: true,
    titleKo: "1950년 5월 13일 실버스톤 — 초대 F1 월드 챔피언십 개막",
    titleEn: "13 May 1950 Silverstone — First World Championship GP",
    detailKo: "영국 국왕 조지 6세가 참관한 가운데 알파 로메오의 주세페 파리나가 역사적 첫 승과 초대 챔피언을 차지했습니다.",
    detailEn: "Alfa Romeo's Giuseppe Farina won the inaugural race and first Drivers' Championship.",
  },
  {
    id: "f1-1951",
    year: 1951,
    eraId: "1950s",
    titleKo: "스쿠데리아 페라리 F1 통산 첫 우승 (영국 GP)",
    titleEn: "Scuderia Ferrari's First F1 Victory",
    detailKo: "호세 프로일란 곤살레스가 실버스톤에서 알파 로메오의 무패를 깨고 페라리에 역사적 첫 승을 안겼습니다.",
    detailEn: "José Froilán González delivered Ferrari's maiden Grand Prix victory at Silverstone.",
  },
  {
    id: "f1-1954",
    year: 1954,
    eraId: "1950s",
    titleKo: "메르세데스 W196 복귀 & 판지오의 압도적 전성기",
    titleEn: "Mercedes-Benz W196 Returns & Fangio's Dominance",
    detailKo: "2.5L 규정 전환과 함께 복귀한 메르세데스가 데스모드로믹 밸브·직분사 기술로 판지오의 5회 우승 신화를 썼습니다.",
    detailEn: "Mercedes returned with fuel-injected W196 streamliners as Fangio marched toward 5 titles.",
  },
  {
    id: "f1-1958",
    year: 1958,
    eraId: "1950s",
    isLandmark: true,
    titleKo: "컨스트럭터 챔피언십(WCC) 공식 신설",
    titleEn: "World Constructors' Championship (WCC) Inaugurated",
    detailKo: "드라이버뿐 아니라 제조사 기술력을 겨루는 WCC가 도입되었고 영국 팀 반월(Vanwall)이 초대 우승을 차지했습니다.",
    detailEn: "Vanwall claimed the very first Constructors' Cup alongside the Drivers' title.",
  },
  {
    id: "f1-1959",
    year: 1959,
    eraId: "1950s",
    isLandmark: true,
    titleKo: "쿠퍼 T51 미드-리어 엔진 혁명 (잭 브라밤 우승)",
    titleEn: "Cooper T51 Mid-Engine Revolution",
    detailKo: "엔진을 운전석 뒤에 배치한 쿠퍼 T51이 챔피언에 오르며 모든 F1 머신이 미드십 구조로 전환되었습니다.",
    detailEn: "Jack Brabham's title in the rear-engined Cooper permanently ended front-engine F1 cars.",
  },
  {
    id: "f1-1962",
    year: 1962,
    eraId: "1960s",
    isLandmark: true,
    titleKo: "로터스 25 — F1 최초 알루미늄 모노코크 섀시",
    titleEn: "Lotus 25 — First Aluminium Monocoque Chassis",
    detailKo: "콜린 채프먼이 튜브 프레임을 버리고 항공기식 모노코크 차체를 도입해 강성과 경량화의 혁명을 열었습니다.",
    detailEn: "Colin Chapman replaced tubular spaceframes with a stressed-skin monocoque tub.",
  },
  {
    id: "f1-1966",
    year: 1966,
    eraId: "1960s",
    titleKo: "3.0L 자연흡기 '파워의 귀환' & 잭 브라밤 자가 제작 우승",
    titleEn: "3.0L 'Return of Power' & Brabham's Own-Car Title",
    detailKo: "배기량이 1.5L에서 3.0L로 확대되었고, 잭 브라밤은 자신의 이름을 건 팀의 머신으로 챔피언에 오른 유일한 인물이 되었습니다.",
    detailEn: "Engine capacity doubled to 3.0L as Jack Brabham won in a car bearing his own name.",
  },
  {
    id: "f1-1967",
    year: 1967,
    eraId: "1960s",
    isLandmark: true,
    titleKo: "포드 코스워스 DFV V8 엔진 데뷔 (통산 155승의 전설)",
    titleEn: "Ford Cosworth DFV V8 Debuts (155 GP Wins)",
    detailKo: "로터스 49에 탑재되어 데뷔전 우승을 거둔 코스워스 DFV는 16년간 F1의 표준 엔진으로 군림했습니다.",
    detailEn: "Cosworth's DFV won on debut in the Lotus 49 and went on to score 155 Grand Prix victories.",
  },
  {
    id: "f1-1968",
    year: 1968,
    eraId: "1960s",
    isLandmark: true,
    titleKo: "에어로 윙(다운포스) 첫 등장 & 상업 스폰서 리버리 개막",
    titleEn: "Aero Wings & Commercial Sponsorship Arrive",
    detailKo: "국가별 색상 대신 골드 리프 상업 스폰서 도색이 등장했고, 앞뒤 윙이 달리며 공기역학 경쟁이 시작되었습니다.",
    detailEn: "Gold Leaf Lotus ended national racing colours while inverted wings launched aero downforce.",
  },
  {
    id: "f1-1971",
    year: 1971,
    eraId: "1970s",
    titleKo: "민무늬 슬릭 타이어(Slick Tyres) 최초 도입",
    titleEn: "Treadless Slick Tyres Introduced",
    detailKo: "마른 노면 접지력을 극대화하는 트레드 없는 슬릭 타이어가 데뷔해 코너링 속도가 비약적으로 상승했습니다.",
    detailEn: "Smooth slick tyres maximized dry rubber contact patches across Formula One.",
  },
  {
    id: "f1-1974",
    year: 1974,
    eraId: "1970s",
    titleKo: "버니 에클스턴 FOCA 결성 — F1 글로벌 TV 상업화의 시작",
    titleEn: "Bernie Ecclestone & FOCA Commercialize F1",
    detailKo: "팀 연합(FOCA)이 중계권과 개최권 협상을 통합하며 F1이 전 세계 수억 명이 시청하는 글로벌 스포츠로 성장했습니다.",
    detailEn: "Collective TV and promoter rights turned F1 from a niche pursuit into a global broadcast giant.",
  },
  {
    id: "f1-1976",
    year: 1976,
    eraId: "1970s",
    isLandmark: true,
    titleKo: "니키 라우다 vs 제임스 헌트 — 42일 만의 기적과 후지 최종전",
    titleEn: "Lauda vs Hunt — 42-Day Comeback & Fuji Finale",
    detailKo: "화염 사고 후 42일 만에 복귀한 라우다와 폭우 속 후지에서 1점 차로 우승한 헌트의 드라마는 영화 《러시》로도 남았습니다.",
    detailEn: "Lauda's return 42 days after his Nürburgring fire set up Hunt's 1-point title triumph in Japan.",
  },
  {
    id: "f1-1977",
    year: 1977,
    eraId: "1970s",
    isLandmark: true,
    titleKo: "르노 RS01 최초 1.5L 터보차저 & 로터스 78 그라운드 이펙트",
    titleEn: "Renault RS01 First Turbo & Lotus 78 Ground Effect",
    detailKo: "터보차저와 벤투리 터널 그라운드 이펙트가 같은 해 실전 투입되며 F1 기술이 완전히 새로운 차원으로 도약했습니다.",
    detailEn: "Forced induction and underbody Venturi tunnels arrived in the same transformative year.",
  },
  {
    id: "f1-1981",
    year: 1981,
    eraId: "1980s",
    isLandmark: true,
    titleKo: "맥라렌 MP4/1 최초 카본 모노코크 & 제1차 콩코드 협정",
    titleEn: "McLaren MP4/1 Carbon Monocoque & First Concorde Agreement",
    detailKo: "존 버나드의 카본 파이버 섀시가 안전을 혁신했고, FIA·FOCA·팀 간 수익 분배 헌법인 콩코드 협정이 체결되었습니다.",
    detailEn: "Carbon-composite tubs transformed survival while the Concorde Agreement codified F1 governance.",
  },
  {
    id: "f1-1986",
    year: 1986,
    eraId: "1980s",
    titleKo: "1.5L 터보 출력 정점 — 예선 1,400~1,500마력 '괴물 엔진'",
    titleEn: "Peak Turbo Era — 1,400+ hp Qualifying Monsters",
    detailKo: "BMW M12/13·혼다·TAG 포르쉐 터보가 5.5바 부스트로 F1 역사상 가장 강력한 출력을 기록했습니다.",
    detailEn: "Qualifying-trim 1.5L turbo engines reached F1's highest peak horsepower in history.",
  },
  {
    id: "f1-1988",
    year: 1988,
    eraId: "1980s",
    isLandmark: true,
    titleKo: "맥라렌 MP4/4 16전 15승 & 세나 vs 프로스트 라이벌리",
    titleEn: "McLaren MP4/4 Wins 15/16 & Senna vs Prost",
    detailKo: "세나와 프로스트가 몬자를 제외한 전 경기를 휩쓸며 승률 93.8%의 전설을 썼습니다.",
    detailEn: "Senna and Prost won 15 of 16 races together before their iconic rivalry boiled over.",
  },
  {
    id: "f1-1989",
    year: 1989,
    eraId: "1980s",
    titleKo: "터보 전면 금지(3.5L 자연흡기) & 페라리 640 최초 패들 시프트",
    titleEn: "Turbo Ban & Ferrari 640 First Paddle-Shift Gearbox",
    detailKo: "터보가 금지되고 페라리가 스티어링 휠 뒤 반자동 패들 시프트로 데뷔전 우승을 거두며 수동 기어봉 시대가 저물었습니다.",
    detailEn: "Naturally aspirated 3.5L engines returned as Ferrari debuted semi-auto steering paddles.",
  },
  {
    id: "f1-1992",
    year: 1992,
    eraId: "1990s",
    titleKo: "윌리엄스 FW14B — 액티브 서스펜션 전자제어의 정점",
    titleEn: "Williams FW14B — Pinnacle of Active Suspension",
    detailKo: "에이드리언 뉴이·패트릭 헤드의 걸작 FW14B로 나이젤 만셀이 압도적 우승을 거뒀고, 1994년 전자 보조장치가 금지되었습니다.",
    detailEn: "Computer-controlled suspension, TC, and semi-auto systems dominated before the 1994 ban.",
  },
  {
    id: "f1-1994",
    year: 1994,
    eraId: "1990s",
    isLandmark: true,
    titleKo: "1994 이몰라 비극 이후 FIA 사상 최대 안전 대개혁",
    titleEn: "Post-Imola 1994 — Greatest Safety Reset in Motorsport",
    detailKo: "라첸베르거와 아일톤 세나의 희생 직후 피트 속도 제한·스키드 플랭크·콕핏 강화·서킷 개조로 20년 무사망을 달성했습니다.",
    detailEn: "Comprehensive chassis, circuit, and pit-lane reforms triggered 20 fatality-free GP years.",
  },
  {
    id: "f1-2000",
    year: 2000,
    eraId: "2000-2013",
    isLandmark: true,
    titleKo: "미하엘 슈마허 · 페라리 5연패 왕조 (2000–2004)",
    titleEn: "Michael Schumacher & Ferrari's 5-Year Dynasty (2000–2004)",
    detailKo: "21년 만의 페라리 드라이버 타이틀을 시작으로 슈마허가 5연패(통산 7회)와 F2004 랩레코드 전성기를 열었습니다.",
    detailEn: "Schumacher led Ferrari to five consecutive WDCs and six straight WCCs with screaming V10s.",
  },
  {
    id: "f1-2003",
    year: 2003,
    eraId: "2000-2013",
    titleKo: "HANS 목 보호장치 의무화 & 포인트권 Top 8 확대",
    titleEn: "Mandatory HANS Device & Top 8 Points",
    detailKo: "두개저 골절을 방지하는 HANS가 전 드라이버 의무 장착되었고 득점권이 6위에서 8위로 늘었습니다.",
    detailEn: "Head-and-neck carbon collars became compulsory across F1 alongside expanded scoring.",
  },
  {
    id: "f1-2006",
    year: 2006,
    eraId: "2000-2013",
    titleKo: "2.4L V8 엔진 전환 & Q1·Q2·Q3 녹아웃 예선 도입",
    titleEn: "2.4L V8 Era & Q1/Q2/Q3 Knockout Qualifying",
    detailKo: "현재까지 이어지는 3단계 녹아웃 퀄리파잉이 도입되었고 알론소가 르노 2연패를 달성했습니다.",
    detailEn: "Three-stage elimination qualifying debuted alongside 18,000+ RPM V8 powerplants.",
  },
  {
    id: "f1-2008",
    year: 2008,
    eraId: "2000-2013",
    titleKo: "싱가포르 F1 최초 야간전 & 브라질 최종 코너 1점 차 결말",
    titleEn: "First Night Race (Singapore) & Last-Corner Title Drama",
    detailKo: "싱가포르에서 역사상 첫 나이트 레이스가 열렸고, 브라질 최종전 마지막 랩에서 해밀턴이 1점 차 첫 우승을 차지했습니다.",
    detailEn: "F1 lit up Singapore at night before Hamilton clinched his first crown at Interlagos' final corner.",
  },
  {
    id: "f1-2009",
    year: 2009,
    eraId: "2000-2013",
    isLandmark: true,
    titleKo: "브라운 GP 1년 만의 기적 · KERS 하이브리드 · 슬릭 타이어 복귀",
    titleEn: "Brawn GP Fairytale, KERS Debut & Slicks Return",
    detailKo: "혼다 철수 팀을 1파운드에 인수한 브라운 GP가 더블 디퓨저로 더블 챔피언에 올랐고 KERS가 하이브리드 서막을 열었습니다.",
    detailEn: "Bought for £1, Brawn GP won both titles while KERS introduced hybrid energy recovery.",
  },
  {
    id: "f1-2010",
    year: 2010,
    eraId: "2000-2013",
    titleKo: "재급유 영구 금지 · 25점제 · 레드불-베텔 4연패(2010–2013)",
    titleEn: "Refuelling Banned, 25-Pt Scale & Red Bull 4-Peat",
    detailKo: "25점제(Top 10)와 2초대 피트스톱 시대가 열렸고, 2011년 DRS 도입과 함께 베텔이 최연소 챔피언 및 4연패를 달성했습니다.",
    detailEn: "Modern 25-point scoring, 2-second stops, DRS (2011), and Vettel's four straight crowns.",
  },
  {
    id: "f1-2014",
    year: 2014,
    eraId: "2014-2026",
    isLandmark: true,
    titleKo: "1.6L V6 터보 하이브리드 개막 & 메르세데스 8연패 시작",
    titleEn: "1.6L V6 Turbo-Hybrid & Mercedes 8-Peat Begins",
    detailKo: "열효율 50%를 돌파한 하이브리드 파워유닛이 도입되어 메르세데스가 2014–2021 8연속 WCC 신기록을 세웠습니다.",
    detailEn: "Mercedes mastered the V6 hybrid reset to win an unprecedented eight straight WCC titles.",
  },
  {
    id: "f1-2017",
    year: 2017,
    eraId: "2014-2026",
    titleKo: "리버티 미디어 인수 & 디지털·SNS 글로벌 팬덤 확장",
    titleEn: "Liberty Media Takeover & Digital Fan Boom",
    detailKo: "리버티 미디어가 F1을 인수해 유튜브·SNS·OTT 개방 전략을 펼쳤고, 2019년 넷플릭스 《본능의 질주》가 폭발적 인기를 끌었습니다.",
    detailEn: "Liberty Media opened F1 to digital media and Netflix's Drive to Survive, doubling global reach.",
  },
  {
    id: "f1-2018",
    year: 2018,
    eraId: "2014-2026",
    isLandmark: true,
    titleKo: "티타늄 헤일로(Halo) 의무화 — 현대 F1 안전의 결정판",
    titleEn: "Titanium Halo Mandated Across Formula One",
    detailKo: "12톤 하중을 견디는 헤일로가 르클레르(2018)·그로장(2020)·해밀턴(2021)·저우관위(2022)의 생명을 잇달아 지켜냈습니다.",
    detailEn: "The 12-tonne titanium cockpit structure repeatedly saved lives from its very first season.",
  },
  {
    id: "f1-2021",
    year: 2021,
    eraId: "2014-2026",
    isLandmark: true,
    titleKo: "예산 상한제(Cost Cap)·스프린트 도입 & 아부다비 최종 랩 대결",
    titleEn: "Cost Cap, Sprint Format & 2021 Abu Dhabi Finale",
    detailKo: "F1 사상 첫 팀 예산 상한제와 ATR 풍동 핸디캡이 시행되었고, 페르스타펜과 해밀턴이 동점으로 맞선 최종전에서 페르스타펜이 첫 우승을 차지했습니다.",
    detailEn: "Financial parity rules arrived alongside one of the closest title battles in F1 history.",
  },
  {
    id: "f1-2022",
    year: 2022,
    eraId: "2014-2026",
    titleKo: "40년 만의 그라운드 이펙트 부활 & 18인치 휠 시대",
    titleEn: "Ground Effect Returns & 18-Inch Wheels",
    detailKo: "더티 에어를 줄이기 위한 벤투리 터널 플로어와 18인치 저편평비 타이어가 도입되었습니다.",
    detailEn: "Underfloor Venturi tunnels and 18-inch Pirelli tyres ushered in closer wheel-to-wheel racing.",
  },
  {
    id: "f1-2023",
    year: 2023,
    eraId: "2014-2026",
    titleKo: "레드불 RB19 22전 21승(95.5%) · 페르스타펜 시즌 19승/10연승",
    titleEn: "Red Bull RB19 95.5% & Verstappen 19 Wins / 10 in a Row",
    detailKo: "단일 시즌 역대 최고 승률(95.5%)과 10연승 신기록이 쓰였고, 2024년 페르스타펜이 4연패를 달성했습니다.",
    detailEn: "Verstappen and the RB19 shattered single-season dominance records before his 4th straight crown.",
  },
  {
    id: "f1-2026",
    year: 2026,
    eraId: "2014-2026",
    isLandmark: true,
    titleKo: "2026 대개편: 50:50 하이브리드 · 액티브 에어로 · 100% 지속가능 연료 · 11팀",
    titleEn: "2026 Reset: 50/50 Hybrid, Active Aero, 100% Sustainable Fuel & 11 Teams",
    detailKo: "MGU-H 폐지·MGU-K 350kW, 가변 전/후 윙(X/Z 모드)과 오버라이드, 아우디 워크스·캐딜락 합류로 11팀 22대 체제가 출범했습니다.",
    detailEn: "Audi and Cadillac expand the grid to 11 teams under F1's boldest sustainability and aero reset.",
  },
];

/** 15 Additional Landmark Incidents to complete all major F1 accidents (merged with 21 existing = 36 total) */
export const F1_ADDITIONAL_INCIDENTS: F1MajorIncident[] = [
  {
    id: "1954-marimon",
    year: 1954,
    date: "1954-07-31",
    decade: "1950s",
    category: "fatality",
    titleKo: "1954 독일 GP 뉘르부르크링 — 오노프레 마리몬 (F1 GP 주말 최초 사망)",
    titleEn: "1954 German GP: Onofre Marimón (First F1 GP Weekend Fatality)",
    circuitKo: "독일 뉘르부르크링 노르트슐라이페",
    circuitEn: "Nürburgring Nordschleife",
    driversKo: "오노프레 마리몬 (마세라티 250F)",
    driversEn: "Onofre Marimón (Maserati 250F)",
    whatHappenedKo:
      "판지오의 애제자였던 아르헨티나 드라이버 마리몬이 뉘르부르크링 브라이트샤이트 내리막 구간에서 브레이크 고장으로 추정되는 이탈 후 경사면 아래로 추락하며 F1 월드 챔피언십 GP 주말 사상 첫 드라이버 사망 사고가 발생했습니다.",
    whatHappenedEn:
      "Fangio's protégé Onofre Marimón plunged down a steep embankment near Breidscheid during practice at the Nürburgring, becoming the first driver fatally injured during an F1 World Championship Grand Prix weekend.",
    safetyLegacyKo:
      "안전벨트·롤바·가드레일조차 없던 1950년대 공도 서킷의 극단적 위험성을 전 세계에 각인시켰습니다.",
    safetyLegacyEn:
      "Exposed the stark absence of barriers, roll bars, and harnesses on 1950s public road circuits.",
  },
  {
    id: "1968-clark-schlesser",
    year: 1968,
    date: "1968-04-07 & 07-07",
    decade: "1960s",
    category: "fatality",
    titleKo: "1968 짐 클라크(호켄하임 F2) & 조 슐레서(루앙 혼다 마그네슘 화재)",
    titleEn: "1968: Jim Clark (Hockenheim) & Jo Schlesser (Rouen Magnesium Fire)",
    circuitKo: "독일 호켄하임링 · 프랑스 루앙-레-제사르",
    circuitEn: "Hockenheimring · Rouen-Les-Essarts",
    driversKo: "짐 클라크 (로터스 F2) · 조 슐레서 (혼다 RA302)",
    driversEn: "Jim Clark (Lotus F2) · Jo Schlesser (Honda RA302)",
    whatHappenedKo:
      "2회 F1 챔피언 짐 클라크가 호켄하임 F2 경기 중 타이어 펑크로 숲속 나무에 충돌해 숨졌고, 석 달 뒤 프랑스 GP에서는 조 슐레서가 마그네슘 차체의 혼다 RA302로 전복·대형 화재가 발생해 목숨을 잃었습니다.",
    whatHappenedEn:
      "Double champion Jim Clark died after a tyre deflation sent his Lotus into trees at Hockenheim (F2). Three months later, Jo Schlesser perished in a violent magnesium-body Honda RA302 fire at Rouen.",
    safetyLegacyKo:
      "호켄하임 고속 구간에 시케인과 가드레일이 신설되었고, 마그네슘 합금 차체의 화재 위험성 경고와 함께 혼다가 1기 F1 워크스 철수를 결정했습니다.",
    safetyLegacyEn:
      "Hockenheim added chicanes and Armco barriers along tree-lined straights, while Schlesser's fire hastened bans on flammable magnesium chassis structures.",
  },
  {
    id: "1974-koinigg-1975-stommelen",
    year: 1975,
    date: "1974-10-06 & 1975-04-27",
    decade: "1970s",
    category: "turning_point",
    titleKo: "1974 코이니히 가드레일 사고 & 1975 스페인 몬주익 윙 파손 참사",
    titleEn: "1974 Koinigg Barrier Failure & 1975 Montjuïc Wing Collapse",
    circuitKo: "미국 왓킨스 글렌 · 스페인 바르셀로나 몬주익",
    circuitEn: "Watkins Glen · Montjuïc Park, Barcelona",
    driversKo: "헬무트 코이니히 사망(1974) / 롤프 슈토멜렌 윙 이탈·관중 4명 사망(1975)",
    driversEn: "Helmuth Koinigg killed (1974) / Rolf Stommelen crash killing 4 spectators (1975)",
    whatHappenedKo:
      "1974년 왓킨스 글렌에서 코이니히의 머신이 느슨하게 설치된 2단 가드레일 하단을 뚫고 들어가 사망했고, 1975년 바르셀로나 몬주익에서는 부실 가드레일 항의 속에 강행된 경기에서 슈토멜렌의 리어 윙이 부러져 관중석으로 날아가 4명이 숨졌습니다.",
    whatHappenedEn:
      "At Watkins Glen 1974, Koinigg's car sliced beneath poorly bolted Armco rails. At Montjuïc 1975—run despite driver protests over loose barriers—Stommelen's rear wing snapped, launching his car into spectators and killing four.",
    safetyLegacyKo:
      "스페인 GP가 최초로 75% 미만 단축 하프 포인트 종료되었고, 몬주익 시가지 서킷 영구 퇴출 및 FIA 가드레일 볼트 체결·사전 트랙 검수 권한이 강화되었습니다.",
    safetyLegacyEn:
      "Montjuïc was permanently dropped from F1, half-points were awarded for the first time, and mandatory pre-weekend FIA barrier inspections were enforced.",
  },
  {
    id: "1981-watson-monza",
    year: 1981,
    date: "1981-09-13",
    decade: "1980s",
    category: "survival",
    titleKo: "1981 이탈리아 GP 몬자 — 존 왓슨 카본 모노코크 최초 생존 증명",
    titleEn: "1981 Italian GP: John Watson Proves Carbon Monocoque Survival",
    circuitKo: "이탈리아 몬자 서킷 (레즈모)",
    circuitEn: "Autodromo Nazionale Monza",
    driversKo: "존 왓슨 (맥라렌 MP4/1) — 무사 생환",
    driversEn: "John Watson (McLaren MP4/1) — Walked away uninjured",
    whatHappenedKo:
      "F1 최초의 카본 파이버 모노코크 머신 MP4/1을 몰던 존 왓슨이 시속 230km로 레즈모 방호벽을 강타해 엔진·기어박스가 통째로 찢겨 나가고 불길이 치솟았으나, 카본 콕핏만 온전히 남아 왓슨이 걸어 나왔습니다.",
    whatHappenedEn:
      "Driving F1's first carbon-fibre chassis, John Watson smashed heavily at Lesmo—ripping the engine clean off in a ball of fire—yet stepped out of the intact carbon tub completely unhurt.",
    safetyLegacyKo:
      "카본 복합소재의 취성을 의심하던 모든 팀의 회의론을 단숨에 잠재웠으며, 이후 전 F1 팀이 카본 서바이벌 셀로 전면 전환하는 역사적 계기가 되었습니다.",
    safetyLegacyEn:
      "Silenced skeptics of carbon composites overnight and triggered universal adoption of carbon survival cells across Formula One.",
  },
  {
    id: "1989-berger-imola",
    year: 1989,
    date: "1989-04-23",
    decade: "1980s",
    category: "survival",
    titleKo: "1989 산마리노 GP — 게르하르트 베르거 탐부렐로 280km/h 화염 생환",
    titleEn: "1989 San Marino GP: Gerhard Berger's Tamburello Fireball",
    circuitKo: "이탈리아 이몰라 (탐부렐로 코너)",
    circuitEn: "Autodromo Enzo e Dino Ferrari (Tamburello)",
    driversKo: "게르하르트 베르거 (페라리 640) — 갈비뼈·손 화상 후 1경기 결장 복귀",
    driversEn: "Gerhard Berger (Ferrari 640) — Minor burns, returned after 1 race",
    whatHappenedKo:
      "5년 뒤 세나가 사고를 당한 바로 그 탐부렐로 코너에서 베르거의 프론트 윙이 파손되며 시속 280km로 콘크리트 벽에 직격, 연료 탱크가 터지며 16초간 거대한 화염에 휩싸였으나 '라이온스' 소방팀의 16초 초고속 진화로 생환했습니다.",
    whatHappenedEn:
      "At the very same Tamburello wall that would claim Senna five years later, a front-wing failure sent Berger straight in at 280 km/h; rapid 16-second response by Imola's fire crew saved his life.",
    safetyLegacyKo:
      "충돌 시 연료 탱크 파열을 막는 케블라 강화 안전 연료 셀 기준과 방화복 열차단 규격이 한 단계 더 격상되었습니다.",
    safetyLegacyEn:
      "Accelerated tougher puncture-resistant Kevlar fuel-bladder standards and rapid-response fire marshal benchmarks.",
  },
  {
    id: "1995-hakkinen-adelaide",
    year: 1995,
    date: "1995-11-10",
    decade: "1990s",
    category: "survival",
    titleKo: "1995 호주 GP 애들레이드 — 미카 하키넨 기적의 현장 응급 생환",
    titleEn: "1995 Australian GP: Mika Häkkinen's Trackside Lifesaving Rescue",
    circuitKo: "호주 애들레이드 시가지 서킷",
    circuitEn: "Adelaide Street Circuit",
    driversKo: "미카 하키넨 (맥라렌) — 두개골 골절 후 완치, 1998·1999 2회 챔피언",
    driversEn: "Mika Häkkinen (McLaren) — Full recovery, 1998–99 World Champion",
    whatHappenedKo:
      "예선 중 뒷타이어 펑크로 시속 200km 상태에서 타이어 벽에 측면 충돌한 하키넨은 기도가 막혀 생명이 위독했으나, FIA 메디컬 팀(시드 왓킨스·제롬 콕케인)이 현장에서 즉시 윤상갑상막 절개술을 시행해 목숨을 살렸습니다.",
    whatHappenedEn:
      "After a 200 km/h rear-puncture crash left Häkkinen with a skull fracture and blocked airway, Prof. Sid Watkins and trackside doctors performed an emergency cricothyrotomy on the spot, saving his life.",
    safetyLegacyKo:
      "1996년부터 드라이버 머리를 양옆과 뒤에서 감싸는 고밀도 에너지 흡수 콕핏 헤드레스트 패드가 전 머신에 의무화되었습니다.",
    safetyLegacyEn:
      "Directly prompted mandatory high-sided, energy-absorbing cockpit head protection padding from the 1996 season onward.",
  },
  {
    id: "1999-schumacher-silverstone",
    year: 1999,
    date: "1999-07-11",
    decade: "1990s",
    category: "survival",
    titleKo: "1999 영국 GP 실버스톤 — 미하엘 슈마허 브레이크 고장 정면충돌",
    titleEn: "1999 British GP: Michael Schumacher Silverstone Leg Fracture",
    circuitKo: "영국 실버스톤 서킷 (스토우 코너)",
    circuitEn: "Silverstone Circuit (Stowe Corner)",
    driversKo: "미하엘 슈마허 (페라리 F399) — 오른쪽 다리 골절, 6경기 결장",
    driversEn: "Michael Schumacher (Ferrari F399) — Broken right leg",
    whatHappenedKo:
      "1랩 스토우 코너에서 리어 브레이크 유압이 갑자기 상실되며 시속 107km로 타이어 방호벽을 정면 강타, 노즈콘이 압착되며 슈마허가 오른쪽 정강이·비골 골절상을 입었습니다.",
    whatHappenedEn:
      "Sudden rear brake failure sent Schumacher straight into the Stowe tyre barrier on lap 1, fracturing his right tibia and fibula and ending his 1999 title challenge.",
    safetyLegacyKo:
      "FIA 전면 충돌 테스트 속도와 다리 보호 구역(풋박스) 강성 기준이 상향되었고, 타이어 방호벽 내부 컨베이어 벨트 결속 방식이 표준화되었습니다.",
    safetyLegacyEn:
      "Raised FIA frontal footbox crash-test speeds and standardized tyre-barrier conveyor-belt energy absorption.",
  },
  {
    id: "2000-monza-marshal",
    year: 2000,
    date: "2000-09-10",
    decade: "2000s",
    category: "turning_point",
    titleKo: "2000 이탈리아 GP 몬자 — 마샬 파올로 기슬림베르티 사망",
    titleEn: "2000 Italian GP: Fire Marshal Paolo Gislimberti Fatality",
    circuitKo: "이탈리아 몬자 서킷 (로지아 시케인)",
    circuitEn: "Autodromo Nazionale Monza (Variante della Roggia)",
    driversKo: "프렌첸·바리첼로·트룰리 등 5중 추돌 (소방 마샬 1명 사망)",
    driversEn: "5-car lap-1 pileup (Volunteer fire marshal killed by detached wheel)",
    whatHappenedKo:
      "1랩 로지아 시케인 5중 추돌에서 1999년 도입된 단일 휠 테더가 끊어지며 날아간 바퀴가 펜스 너머 소방 마샬 파올로 기슬림베르티를 덮쳐 목숨을 잃었습니다.",
    whatHappenedEn:
      "During a 5-car lap-1 crash at the Roggia chicane, a wheel tore free from its single tether and fatally struck volunteer fire marshal Paolo Gislimberti behind the barrier.",
    safetyLegacyKo:
      "2001년 호주 GP 마샬 사고와 맞물려 바퀴당 2중(현 3중) 고강도 자일론 휠 테더와 마샬 대피 방호 구조가 의무화되었습니다.",
    safetyLegacyEn:
      "Combined with Melbourne 2001, mandated dual—and later triple—high-strength Zylon wheel tethers on every corner of an F1 car.",
  },
  {
    id: "2008-crashgate",
    year: 2008,
    date: "2008-09-28",
    decade: "2000s",
    category: "turning_point",
    titleKo: "2008 싱가포르 GP '크래시게이트' — 고의 충돌 승부조작 스캔들",
    titleEn: "2008 Singapore GP 'Crashgate' — Deliberate Crash Scandal",
    circuitKo: "싱가포르 마리나 베이 시가지 서킷",
    circuitEn: "Marina Bay Street Circuit",
    driversKo: "넬슨 피케 주니어 (르노 R28) · 팀 수뇌부 중징계",
    driversEn: "Nelson Piquet Jr. (Renault R28) & team leadership sanctioned",
    whatHappenedKo:
      "F1 최초의 야간전에서 르노 팀 수뇌부가 팀메이트 페르난도 알론소의 우승을 위해 피케 주니어에게 14랩 17코너에서 고의로 벽에 충돌해 세이프티 카를 유발하도록 지시한 사실이 2009년 폭로되었습니다.",
    whatHappenedEn:
      "At F1's inaugural night race, Renault instructed Nelson Piquet Jr. to deliberately crash on lap 14 to trigger a Safety Car that handed teammate Fernando Alonso victory—exposed in 2009.",
    safetyLegacyKo:
      "스포츠 무결성을 훼손하는 고의 사고에 대한 FIA 영구 제명·무관용 원칙이 확립되었고, 실시간 텔레메트리와 팀 라디오 감시 체계가 전면 강화되었습니다.",
    safetyLegacyEn:
      "Cemented FIA zero-tolerance sanctions for race manipulation and accelerated full live telemetry and team-radio auditing.",
  },
  {
    id: "2010-webber-valencia",
    year: 2010,
    date: "2010-06-27",
    decade: "2010s",
    category: "survival",
    titleKo: "2010 유럽 GP 발렌시아 — 마크 웨버 300km/h 공중 백플립 생존",
    titleEn: "2010 European GP: Mark Webber's 300 km/h Airborne Backflip",
    circuitKo: "스페인 발렌시아 시가지 서킷",
    circuitEn: "Valencia Street Circuit",
    driversKo: "마크 웨버 (레드불 RB6) & 헤이키 코발라이넨 — 전원 무사",
    driversEn: "Mark Webber (Red Bull RB6) & Heikki Kovalainen — Unharmed",
    whatHappenedKo:
      "9랩 고속 구간에서 코발라이넨을 추월하려다 뒷바퀴를 타고 올라탄 웨버의 레드불이 공중에서 완전히 180도 뒤집혀 광고판을 치고 아스팔트에 떨어진 뒤 타이어 벽에 충돌했으나 가벼운 찰과상조차 없이 걸어 나왔습니다.",
    whatHappenedEn:
      "Clipped Kovalainen's rear wheel at ~300 km/h, launching Webber's Red Bull into a full airborne backflip before landing upside down and slamming the tyre wall—yet he walked away completely unscathed.",
    safetyLegacyKo:
      "현대 롤 후프(Roll Hoop) 구조와 고속 뒤집힘 상황에서의 서바이벌 셀 보호 성능, 그리고 타이어 벽 충격 흡수 설계의 탁월함을 증명했습니다.",
    safetyLegacyEn:
      "Demonstrated the extraordinary strength of modern roll hoops, HANS restraints, and energy-absorbing tyre walls in inverted high-speed impacts.",
  },
  {
    id: "2012-spa-start",
    year: 2012,
    date: "2012-09-02",
    decade: "2010s",
    category: "turning_point",
    titleKo: "2012 벨기에 GP 스파 — 1코너 공중 추돌 & 그로장 1경기 출전 정지",
    titleEn: "2012 Belgian GP: Turn 1 Pileup & Grosjean Race Ban",
    circuitKo: "벨기에 스파-프랑코르샹 (라 수르스)",
    circuitEn: "Circuit de Spa-Francorchamps (La Source)",
    driversKo: "로맹 그로장 · 루이스 해밀턴 · 페르난도 알론소 · 세르히오 페레스",
    driversEn: "Romain Grosjean · Lewis Hamilton · Fernando Alonso · Sergio Pérez",
    whatHappenedKo:
      "스타트 직후 그로장이 해밀턴과 접촉하며 통제력을 잃고 페르난도 알론소의 페라리 콕핏 바로 코앞을 스치며 공중으로 날아올랐습니다. 단 몇 센티미터 차이로 치명상을 면한 아찔한 순간이었습니다.",
    whatHappenedEn:
      "At the start, Grosjean squeezed Hamilton, triggering an airborne crash that flew centimetres in front of Fernando Alonso's open helmet at La Source.",
    safetyLegacyKo:
      "그로장은 1994년 이후 18년 만에 1경기 출전 정지 징계를 받았고, 알론소 헬멧을 스친 장면은 FIA가 콕핏 전면 보호장치(헤일로) 개발과 '슈퍼라이선스 12점 벌점제(2014)'를 도입하는 결정적 촉매가 되었습니다.",
    safetyLegacyEn:
      "Grosjean received F1's first race ban since 1994, accelerating both the 2014 12-point Super Licence penalty system and open-cockpit head protection (Halo).",
  },
  {
    id: "2013-montreal-marshal",
    year: 2013,
    date: "2013-06-09",
    decade: "2010s",
    category: "turning_point",
    titleKo: "2013 캐나다 GP — 마샬 마크 로빈슨 회수 크레인 사고",
    titleEn: "2013 Canadian GP: Marshal Mark Robinson Recovery Crane Tragedy",
    circuitKo: "캐나다 몬트리올 질 빌뇌브 서킷",
    circuitEn: "Circuit Gilles Villeneuve, Montreal",
    driversKo: "마샬 마크 로빈슨 (경기 종료 후 차량 회수 중 사망)",
    driversEn: "Marshal Mark Robinson (Fatal crane accident during post-race recovery)",
    whatHappenedKo:
      "체커기 직후 에스테반 구티에레즈의 사고 차량을 회수하던 크레인 옆에서 무전기를 주우려다 미끄러진 38세 마샬 마크 로빈슨이 크레인 사각지대에 가려져 치여 숨졌습니다.",
    whatHappenedEn:
      "While helping recover Esteban Gutiérrez's stopped car after the checkered flag, 38-year-old marshal Mark Robinson tripped while retrieving his radio and was fatally struck in the crane operator's blind spot.",
    safetyLegacyKo:
      "전 세계 FIA 서킷의 크레인·회수 차량 작업 시 감시 요원(스팟터) 배치, 후방/측면 카메라 및 안전거리 프로토콜이 전면 개정되었습니다.",
    safetyLegacyEn:
      "Overhauled FIA recovery-vehicle blind-spot monitoring, dedicated spotter requirements, and marshal proximity rules worldwide.",
  },
  {
    id: "2016-alonso-melbourne",
    year: 2016,
    date: "2016-03-20",
    decade: "2010s",
    category: "survival",
    titleKo: "2016 호주 GP 멜버른 — 페르난도 알론소 46G 공중 회전 생존",
    titleEn: "2016 Australian GP: Fernando Alonso's 46G Barrel-Roll Survival",
    circuitKo: "호주 멜버른 앨버트 파크",
    circuitEn: "Albert Park Circuit, Melbourne",
    driversKo: "페르난도 알론소 (맥라렌 MP4-31) — 갈비뼈 골절 후 1경기 휴식 복귀",
    driversEn: "Fernando Alonso (McLaren MP4-31) — Cracked rib, walked out unaided",
    gForce: "46G",
    whatHappenedKo:
      "17랩 3코너 진입 시속 310km에서 구티에레즈 후미와 접촉한 알론소의 머신이 좌측 벽을 강타한 뒤 자갈밭에서 공중 두 바퀴를 돌며 산산조각 난 채 거꾸로 착지했으나 스스로 기어 나왔습니다.",
    whatHappenedEn:
      "Clipping Gutiérrez at 310 km/h into Turn 3, Alonso slammed the wall and barrel-rolled twice through the gravel trap at 46G—yet crawled out of the inverted wreckage under his own power.",
    safetyLegacyKo:
      "이 사고를 계기로 FIA는 모든 머신에 초당 400프레임으로 드라이버 머리와 콕핏 움직임을 기록하는 '고속 생체 안전 카메라'와 이어피스 가속도계 탑재를 의무화했습니다.",
    safetyLegacyEn:
      "Prompted mandatory 400 fps high-speed driver-facing safety cameras and biometric ear-mounted accelerometers to study head-impact physics.",
  },
  {
    id: "2021-verstappen-silverstone",
    year: 2021,
    date: "2021-07-18",
    decade: "2020s",
    category: "title_collision",
    titleKo: "2021 영국 GP 실버스톤 — 막스 페르스타펜 51G 콥스 코너 충돌",
    titleEn: "2021 British GP: Max Verstappen's 51G Copse Corner Impact",
    circuitKo: "영국 실버스톤 서킷 (콥스 코너)",
    circuitEn: "Silverstone Circuit (Copse Corner)",
    driversKo: "막스 페르스타펜 vs 루이스 해밀턴 (페르스타펜 51G 충돌 생존)",
    driversEn: "Max Verstappen vs Lewis Hamilton (Verstappen survives 51G impact)",
    gForce: "51G",
    whatHappenedKo:
      "2021 챔피언십 분수령이 된 1랩 콥스 코너(시속 290km)에서 해밀턴의 앞바퀴와 페르스타펜의 뒷바퀴가 접촉하며 페르스타펜이 51G 충격으로 타이어 방호벽을 정면 강타했습니다. 해밀턴은 10초 페널티를 받고도 우승했습니다.",
    whatHappenedEn:
      "On lap 1 at 290 km/h into Copse Corner, wheel-to-wheel contact with Hamilton launched Verstappen sideways into the tyre barrier at 51G; Hamilton recovered from a 10-second penalty to win.",
    safetyLegacyKo:
      "시속 290km·51G 측면 충돌에서도 골절 없이 다음 라운드에 출전할 수 있었던 현대 F1 측면 충돌 구조(SIS)와 테크프로(TecPro) 에너지 흡수 방벽의 진가를 입증했습니다.",
    safetyLegacyEn:
      "Validated modern side-impact structures (SIS), HANS, and high-energy tyre/TecPro barriers under extreme 51G cornering loads.",
  },
  {
    id: "2024-monaco-perez",
    year: 2024,
    date: "2024-05-26",
    decade: "2020s",
    category: "survival",
    titleKo: "2024 모나코 GP — 보 리바주 1랩 3중 대파 (페레스 섀시 완전 파괴·무사)",
    titleEn: "2024 Monaco GP: Beau Rivage Lap-1 Wreck (Pérez Unharmed)",
    circuitKo: "모나코 몬테카를로 (보 리바주 오르막)",
    circuitEn: "Circuit de Monaco (Beau Rivage)",
    driversKo: "세르히오 페레스 · 케빈 마그누센 · 니코 휠켄베르그 — 전원 무사",
    driversEn: "Sergio Pérez · Kevin Magnussen · Nico Hülkenberg — All unharmed",
    whatHappenedKo:
      "스타트 직후 보 리바주 오르막에서 마그누센과 접촉한 페레스의 레드불 RB20이 양쪽 방벽을 연달아 강타하며 네 바퀴·프론트·리어 파츠가 모두 뜯겨 나가고 카본 모노코크만 남았으나 페레스가 멀쩡히 걸어 나왔습니다.",
    whatHappenedEn:
      "Moments after the start up Beau Rivage, contact sent Pérez pinballing between Monaco's steel barriers, stripping away all four wheels and suspension while leaving his carbon survival cell completely intact.",
    safetyLegacyKo:
      "충격 에너지를 차체 외곽 파츠의 파손으로 모두 분산시키고 드라이버 공간만 완벽히 보존하는 최신 2020년대 F1 충돌 공학의 정점을 보여주었습니다.",
    safetyLegacyEn:
      "Showcased modern sacrificial crash structures shedding kinetic energy while keeping the driver's survival cell completely undisturbed.",
  },
];

/** 7-Stage Automobile Powertrain Evolution (1769–2026+) */
export const AUTO_POWERTRAIN_EVOLUTION: AutoPowertrainStage[] = [
  {
    id: "pt-steam",
    period: "1769–1900s",
    stageKo: "1세대 · 증기기관 (외연기관)",
    stageEn: "Gen 1 · Steam External Combustion",
    representativeKo: "퀴뇨 증기차(1769), 스탠리 스티머(1897)",
    representativeEn: "Cugnot Fardier (1769), Stanley Steamer (1897)",
    efficiencyNoteKo: "예열 20~30분 필요, 높은 초기 토크 · 무거운 보일러 한계",
    efficiencyNoteEn: "20–30 min boiler warm-up; strong torque but heavy & low thermal efficiency",
    shareOrRoleKo: "인류 최초 자력 주행 실현",
    shareOrRoleEn: "Humanity's first self-propelled road vehicles",
  },
  {
    id: "pt-early-ev",
    period: "1880s–1910s",
    stageKo: "2세대 · 초창기 전기차 & 가솔린 3파전",
    stageEn: "Gen 2 · Early EV vs Steam vs Petrol Battle",
    representativeKo: "베이커 일렉트릭, 로너-포르쉐(1900), 벤츠 모터바겐(1886)",
    representativeEn: "Baker Electric, Lohner-Porsche (1900), Benz Motorwagen (1886)",
    efficiencyNoteKo: "1900년 미국 차량의 약 1/3이 전기차였으나 1912년 전기 스타터 등장 후 가솔린 압승",
    efficiencyNoteEn: "EVs held ~1/3 US share in 1900 until Cadillac's 1912 electric starter sealed petrol's dominance",
    shareOrRoleKo: "도심 정숙성 EV vs 장거리 가솔린 경쟁",
    shareOrRoleEn: "Quiet urban EVs vs long-range petrol",
  },
  {
    id: "pt-mass-ice",
    period: "1908–1972",
    stageKo: "3세대 · 대량생산 자연흡기 가솔린 & 디젤",
    stageEn: "Gen 3 · Mass-Produced NA Petrol & Diesel",
    representativeKo: "포드 모델 T(1908), 메르세데스 260D(1936 최초 디젤 승용), V8 머슬카",
    representativeEn: "Ford Model T (1908), Mercedes 260D (1936), 1960s V8s",
    efficiencyNoteKo: "카뷰레터 방식 · 열효율 20~25% · 저가 석유 기반 대배기량 전성기",
    efficiencyNoteEn: "Carburetted engines (~20–25% thermal efficiency) fueled by cheap oil",
    shareOrRoleKo: "전 세계 마이카(대중화) 시대 완성",
    shareOrRoleEn: "Global mass motorization",
  },
  {
    id: "pt-efi-turbo",
    period: "1973–1996",
    stageKo: "4세대 · 전자연료분사(EFI) · 촉매변환 · 터보차저",
    stageEn: "Gen 4 · Electronic Fuel Injection, Catalysts & Turbos",
    representativeKo: "BMW 2002 터보(1973), 사브 99 터보, 아우디 콰트로, 현대 알파엔진(1991)",
    representativeEn: "BMW 2002 Turbo, Saab 99 Turbo, Bosch EFI & 3-way catalysts",
    efficiencyNoteKo: "오일쇼크·배기가스 규제 대응, ECU 전자제어 도입으로 열효율 30~35% 도약",
    efficiencyNoteEn: "Oil crisis & emissions rules drove ECU control, catalytic converters & ~35% efficiency",
    shareOrRoleKo: "고효율 · 친환경 내연기관 전환",
    shareOrRoleEn: "Computerized clean combustion",
  },
  {
    id: "pt-hybrid",
    period: "1997–Present",
    stageKo: "5세대 · 풀 하이브리드(HEV) & 플러그인(PHEV)",
    stageEn: "Gen 5 · Full Hybrid (HEV) & Plug-In Hybrid (PHEV)",
    representativeKo: "토요타 프리우스(1997), 현대 쏘나타/그랜저 HEV, F1 2014~2026 하이브리드",
    representativeEn: "Toyota Prius (1997), modern HEV/PHEV fleets & F1 50%+ thermal hybrids",
    efficiencyNoteKo: "회생제동 + 앳킨슨 사이클로 양산차 열효율 40%+, F1 파워유닛 50%+ 돌파",
    efficiencyNoteEn: "Regenerative braking & Atkinson cycle push road engines past 40% (F1 past 50%)",
    shareOrRoleKo: "내연기관과 전동화의 핵심 가교",
    shareOrRoleEn: "High-efficiency bridge to full electrification",
  },
  {
    id: "pt-bev",
    period: "2008–Present",
    stageKo: "6세대 · 배터리 전기차 (BEV) & 800V 초급속 시대",
    stageEn: "Gen 6 · Battery Electric Vehicles (BEV) & 800V Architecture",
    representativeKo: "테슬라 로드스터(2008)·모델 3, 포르쉐 타이칸(800V), 현대 아이오닉 5(E-GMP)",
    representativeEn: "Tesla Roadster/Model 3, Porsche Taycan, Hyundai IONIQ 5 (800V E-GMP)",
    efficiencyNoteKo: "모터 효율 90%+ · 주행 중 배출가스 0 · 18분 10→80% 초급속 충전 실현",
    efficiencyNoteEn: "90%+ drivetrain efficiency, zero tailpipe emissions & 18-min 10–80% 800V charging",
    shareOrRoleKo: "글로벌 신차 시장 주류 전동화",
    shareOrRoleEn: "Mainstream global electrification",
  },
  {
    id: "pt-future",
    period: "2026+",
    stageKo: "7세대 · 전고체 배터리 · 수소연료전지(FCEV) · 100% e-Fuel",
    stageEn: "Gen 7 · Solid-State EVs, Hydrogen FCEV & 100% e-Fuel",
    representativeKo: "현대 넥쏘/차세대 FCEV, 전고체 파일럿 EV, F1 2026 100% 지속가능 연료 머신",
    representativeEn: "Next-gen Solid-State EVs, Hydrogen FCEVs & F1 2026 100% Sustainable Fuel",
    efficiencyNoteKo: "화재 위험 낮춘 전고체(1,000km+) + 탄소포집 합성연료로 기존 내연차 탈탄소화",
    efficiencyNoteEn: "1,000 km+ solid-state packs alongside drop-in carbon-neutral fuels for legacy fleets",
    shareOrRoleKo: "다원적 탄소중립 모빌리티 공존",
    shareOrRoleEn: "Multi-pathway net-zero mobility",
  },
];

/** 7-Stage Automobile Body & Chassis Design Evolution */
export const AUTO_BODY_DESIGN_EVOLUTION: AutoBodyDesignStage[] = [
  {
    id: "body-carriage",
    period: "1886–1910s",
    styleKo: "마차형 (Horseless Carriage)",
    styleEn: "Horseless Carriage",
    chassisKo: "목재·강철 사다리 프레임 + 오픈 캐빈",
    chassisEn: "Wood/steel ladder frame + open cabin",
    icons: "Benz Motorwagen · Ford Model T",
    highlightKo: "말만 빠진 마차 형태에 수직 앞유리와 외부 흙받이(펜더)가 분리되어 있었습니다.",
    highlightEn: "Literally horse carriages with engines, external fenders, and exposed steering columns.",
  },
  {
    id: "body-artdeco",
    period: "1930s–1940s",
    styleKo: "유선형 · 아르데코 (Streamline Moderne)",
    styleEn: "Streamline Art Deco",
    chassisKo: "최초 강철 모노코크(유니바디) 등장",
    chassisEn: "First steel unibody (Traction Avant)",
    icons: "Chrysler Airflow · Citroën Traction Avant · VW Beetle",
    highlightKo: "풍동 실험이 자동차에 처음 도입되어 물방울형 유선형 차체와 매립형 헤드램프가 등장했습니다.",
    highlightEn: "Wind-tunnel testing arrived, introducing teardrop silhouettes and integrated headlamps.",
  },
  {
    id: "body-ponton",
    period: "1950s–1960s",
    styleKo: "폰툰(Ponton) · 3박스 세단 · 테일핀",
    styleEn: "Ponton, 3-Box Sedan & Jet-Age Tailfins",
    chassisKo: "유니바디 확산 + 크럼플 존(충격흡수 차체, 1959 벤츠)",
    chassisEn: "Unibody + Mercedes Crumple Zone (1959)",
    icons: "Mercedes 300SL · Cadillac Eldorado · Porsche 911 · Mini",
    highlightKo: "펜더가 차체에 완전히 통합된 현대적 3박스 세단이 정립되었고, 제트기 영감의 크롬·테일핀이 유행했습니다.",
    highlightEn: "Fenders merged flush into slab-sided 3-box bodies alongside jet-inspired tailfins.",
  },
  {
    id: "body-wedge",
    period: "1970s–1980s",
    styleKo: "웨지(쐐기형) · 직선 박시(Boxy) 디자인",
    styleEn: "Wedge & Origami Boxy Era",
    chassisKo: "전륜구동(FWD) 해치백 대세 + 범퍼 안전규정",
    chassisEn: "Transverse FWD hatchbacks + 5 mph bumpers",
    icons: "VW Golf Mk1 · Hyundai Pony · Lamborghini Countach · BMW E30",
    highlightKo: "조르제토 주지아로·마르첼로 간디니가 주도한 날카로운 직선·쐐기형 스타일과 실용 해치백이 세계를 휩쓸었습니다.",
    highlightEn: "Giugiaro and Gandini defined sharp creased lines, pop-up headlights, and practical hatchbacks.",
  },
  {
    id: "body-bio",
    period: "1990s–2000s",
    styleKo: "에어로 바이오디자인 · 공기저항 최소화",
    styleEn: "Aero Biodesign & Cab-Forward",
    chassisKo: "고장력 강판 · 알루미늄 스페이스프레임(아우디 A8)",
    chassisEn: "High-strength steel & aluminium spaceframes",
    icons: "Audi TT · McLaren F1 · Toyota Prius · Mazda RX-7 FD",
    highlightKo: "CAD/CFD 컴퓨터 설계로 모서리를 둥글게 다듬어 공기저항계수(Cd) 0.25~0.30 시대를 열었습니다.",
    highlightEn: "CAD/CFD sculpting smoothed edges dramatically, pushing production drag coefficients below 0.30.",
  },
  {
    id: "body-suv",
    period: "2010s",
    styleKo: "SUV · 크로스오버 대세 & 모듈러 플랫폼",
    styleEn: "SUV Crossover Boom & Modular Platforms",
    chassisKo: "초고장력 핫스탬핑 강판 + 통합 모듈러(MQB/TNGA/N3)",
    chassisEn: "Hot-stamped boron steel + modular architectures",
    icons: "Porsche Macan · Range Rover Evoque · Hyundai Palisade",
    highlightKo: "모노코크 기반 도심형 SUV·크로스오버가 세단을 추월해 글로벌 판매의 절반 이상을 차지했습니다.",
    highlightEn: "Unibody crossovers and SUVs overtook traditional sedans to claim over half of global sales.",
  },
  {
    id: "body-skateboard",
    period: "2020s–2026+",
    styleKo: "EV 스케이트보드 · 라운지 실내 · SDV",
    styleEn: "EV Skateboard, Lounge Cabins & SDV",
    chassisKo: "바닥 평탄 배터리 팩 + 기가캐스팅 + 액티브 에어로",
    chassisEn: "Flat battery skateboard + gigacasting + active aero",
    icons: "Hyundai IONIQ 5/6 · Tesla Model Y · Porsche Taycan · Rivian",
    highlightKo: "엔진룸이 사라져 축거가 극대화되고, 공기저항 Cd 0.20 이하·디지털 콕핏·OTA 업데이트가 표준이 되었습니다.",
    highlightEn: "Flat battery floors unlock lounge-like cabins, sub-0.21 Cd aerodynamics, and software-defined interiors.",
  },
];

/** 30 Searchable World & Korean Automobile History Landmarks (1769–2026) */
export const AUTO_CHRONOLOGY_MILESTONES: AutoChronologyItem[] = [
  { id: "auto-1769", year: 1769, category: "powertrain", isLandmark: true, titleKo: "니콜라 조제프 퀴뇨 — 인류 최초 자력 주행 증기차", titleEn: "Cugnot's Fardier — First Self-Propelled Vehicle", detailKo: "프랑스에서 증기 보일러로 앞바퀴를 구동한 최초의 자동차를 시연했습니다.", detailEn: "Demonstrated humanity's first self-propelled steam-powered road vehicle in Paris." },
  { id: "auto-1807", year: 1807, category: "powertrain", titleKo: "프랑수아 이자크 드 리바즈 — 최초 내연기관 특허", titleEn: "De Rivaz Internal Combustion Engine", detailKo: "수소·산소 혼합가스를 전기 스파크로 점화하는 최초의 내연기관 차량을 설계했습니다.", detailEn: "Patented the first spark-ignited hydrogen internal combustion engine carriage." },
  { id: "auto-1832", year: 1832, category: "powertrain", titleKo: "로버트 앤더슨 — 세계 최초 초기 전기차 시제품", titleEn: "Robert Anderson's Early Electric Carriage", detailKo: "스코틀랜드에서 비충전식 전지로 바퀴를 굴린 최초의 전기 마차를 제작했습니다.", detailEn: "Built the earliest crude battery-powered electric carriage in Scotland." },
  { id: "auto-1876", year: 1876, category: "powertrain", isLandmark: true, titleKo: "니콜라우스 오토 — 4행정 가솔린 사이클(Otto Cycle) 발명", titleEn: "Nikolaus Otto Invents the 4-Stroke Engine", detailKo: "흡입·압축·폭발·배기의 4행정 원리를 완성해 현대 엔진의 기초를 놓았습니다.", detailEn: "Created the four-stroke combustion cycle still powering modern ICE vehicles." },
  { id: "auto-1886", year: 1886, category: "powertrain", isLandmark: true, titleKo: "1886년 1월 29일 — 벤츠 페이턴트 모터바겐 (현대 자동차 탄생)", titleEn: "29 Jan 1886 — Benz Patent-Motorwagen", detailKo: "카를 벤츠가 가솔린 내연기관 자동차 특허(DRP 37435)를 출원했습니다.", detailEn: "Karl Benz patented the first practical petrol automobile — the car's official birthday." },
  { id: "auto-1888", year: 1888, category: "safety", isLandmark: true, titleKo: "베르타 벤츠 106km 장거리 완주 & 던롭 공기압 타이어 특허", titleEn: "Bertha Benz's 106 km Drive & Dunlop Pneumatic Tyre", detailKo: "베르타 벤츠가 브레이크 라이닝을 착안했고, 같은 해 존 던롭이 공기압 타이어 특허를 냈습니다.", detailEn: "Bertha Benz proved real-world motoring and invented brake linings; Dunlop patented pneumatic tyres." },
  { id: "auto-1892", year: 1892, category: "powertrain", titleKo: "루돌프 디젤 — 고압축 착화 디젤 엔진 특허", titleEn: "Rudolf Diesel Patents the Diesel Engine", detailKo: "점화플러그 없이 고압 압축열로 연료를 연소시켜 높은 열효율을 달성했습니다.", detailEn: "Compression-ignition diesel engines delivered dramatically higher thermal efficiency." },
  { id: "auto-1898", year: 1898, category: "chassis", titleKo: "루이 르노 — 구동축 직접 연결 변속기 발명", titleEn: "Louis Renault's Direct-Drive Transmission", detailKo: "체인 구동을 대체하는 프로펠러 샤프트·직결 기어박스를 발명해 후륜구동의 틀을 세웠습니다.", detailEn: "Replaced messy drive chains with a direct driveshaft and geared transmission." },
  { id: "auto-1900", year: 1900, category: "powertrain", titleKo: "페르디난트 포르쉐 — 세계 최초 하이브리드 '로너-포르쉐'", titleEn: "Lohner-Porsche — World's First Hybrid Car", detailKo: "가솔린 엔진이 발전기를 돌려 바퀴 내 인휠 전기모터를 구동한 역사상 첫 하이브리드였습니다.", detailEn: "Ferdinand Porsche's Semper Vivus combined petrol generators with electric wheel-hub motors." },
  { id: "auto-1908", year: 1908, category: "chassis", isLandmark: true, titleKo: "포드 모델 T & 1913년 컨베이어 대량생산 혁명", titleEn: "Ford Model T & Moving Assembly Line (1913)", detailKo: "조립 시간을 12시간에서 93분으로 단축해 1,500만 대를 판매하며 대중화를 완성했습니다.", detailEn: "Mass assembly cut build time to 93 minutes and sold over 15 million vehicles." },
  { id: "auto-1912", year: 1912, category: "safety", titleKo: "캐딜락 — 세계 최초 전기 셀프 스타터 양산", titleEn: "Cadillac Electric Self-Starter", detailKo: "팔 골절 사고가 잦던 수동 크랭크 시동을 끝내고 버튼·키 시동 시대를 열었습니다.", detailEn: "Eliminated dangerous hand-cranking and made petrol cars accessible to everyone." },
  { id: "auto-1922", year: 1922, category: "chassis", titleKo: "란치아 람다 — 세계 최초 양산 모노코크 & 독립 서스펜션", titleEn: "Lancia Lambda — First Unibody & Independent Front Suspension", detailKo: "프레임과 차체를 일체화하고 전륜 독립 현가장치를 최초 적용해 주행성을 혁신했습니다.", detailEn: "Pioneered load-bearing unibody structure and independent front suspension." },
  { id: "auto-1934", year: 1934, category: "chassis", titleKo: "시트로엥 트락시옹 아방 — 전륜구동·강철 모노코크 대중화", titleEn: "Citroën Traction Avant — Modern FWD Unibody", detailKo: "낮은 무게중심과 탁월한 코너링으로 현대 승용차 구조의 청사진을 제시했습니다.", detailEn: "Combined welded steel unibody, front-wheel drive, and rack-and-pinion steering." },
  { id: "auto-1940", year: 1940, category: "chassis", titleKo: "GM 올즈모빌 '하이드라마틱' — 세계 최초 양산 자동변속기", titleEn: "Oldsmobile Hydra-Matic — First Mass Automatic Gearbox", detailKo: "클러치 페달 없이 4단 유압 자동 변속을 구현해 운전 편의성을 획기적으로 높였습니다.", detailEn: "Introduced the first mass-produced fully automatic hydraulic transmission." },
  { id: "auto-1953", year: 1953, category: "safety", titleKo: "재규어 C-타입 르망 우승 — 디스크 브레이크의 승리", titleEn: "Jaguar C-Type Le Mans — Disc Brakes Arrive", detailKo: "드럼 브레이크의 열 페이드 한계를 깬 디스크 브레이크가 레이싱에서 증명돼 양산차로 퍼졌습니다.", detailEn: "Fade-resistant disc brakes dominated Le Mans and swiftly migrated to road cars." },
  { id: "auto-1955", year: 1955, category: "korea", isLandmark: true, titleKo: "한국 최초의 국산 자동차 '시발(始發)자동차' 탄생", titleEn: "Sibal — South Korea's First Domestic Automobile", detailKo: "국제차량제작 최무성 3형제가 드럼통 철판을 두드려 제작하며 한국 자동차 산업의 막을 올렸습니다.", detailEn: "Hand-built in Seoul, marking the birth of South Korea's automotive industry." },
  { id: "auto-1959", year: 1959, category: "safety", isLandmark: true, titleKo: "볼보 3점식 안전벨트 무료 개방 · 벤츠 크럼플 존 · 미니 출시", titleEn: "Volvo 3-Point Seatbelt, Mercedes Crumple Zone & Mini", detailKo: "1959년 한 해에 3점식 벨트(100만 명 이상 구조), 충격흡수 차체, 가로배치 FF 미니가 동시에 등장했습니다.", detailEn: "One landmark year brought the open-patent 3-point belt, crumple zones, and the transverse-FWD Mini." },
  { id: "auto-1966", year: 1966, category: "chassis", titleKo: "람보르기니 미우라 — 세계 최초 미드십 슈퍼카 탄생", titleEn: "Lamborghini Miura — First Mid-Engine Supercar", detailKo: "F1의 미드십 레이아웃을 양산 도로 차량에 이식해 현대 슈퍼카의 원형을 확립했습니다.", detailEn: "Brought Formula One's mid-engine layout to production road cars, defining the supercar." },
  { id: "auto-1973", year: 1973, category: "powertrain", titleKo: "제1차 오일쇼크 · 삼원촉매변환장치(배출가스 저감) 도입", titleEn: "1973 Oil Crisis & Catalytic Converters", detailKo: "유가 폭등과 환경 규제로 대배기량 시대가 저물고 고효율·저공해 엔진 기술이 급성장했습니다.", detailEn: "Sparked the global shift to fuel-efficient compact cars and emissions-cleaning catalysts." },
  { id: "auto-1975", year: 1975, category: "korea", isLandmark: true, titleKo: "현대 포니(Pony) — 한국 최초 독자 모델 양산 및 수출", titleEn: "Hyundai Pony — Korea's First Proprietary Car", detailKo: "주지아로 디자인과 독자 양산 체제로 한국을 아시아 2번째 고유모델 보유국으로 올려놓았습니다.", detailEn: "Styled by Giugiaro, launching South Korea as a global automobile exporter." },
  { id: "auto-1978", year: 1978, category: "safety", isLandmark: true, titleKo: "보쉬 · 메르세데스 S클래스 — 세계 최초 전자식 ABS 양산", titleEn: "Bosch / Mercedes-Benz Electronic ABS", detailKo: "급제동 시 바퀴 잠김을 막아 조향 능력을 유지하는 현대적 ABS가 양산차에 최초 적용되었습니다.", detailEn: "Prevented wheel lock-up under emergency braking, saving countless lives." },
  { id: "auto-1980", year: 1980, category: "chassis", titleKo: "아우디 콰트로(Quattro) — 승용 상시 4륜구동(AWD) 혁명", titleEn: "Audi Quattro — Road Car AWD Revolution", detailKo: "랠리를 평정한 상시 4륜구동을 일반 스포츠 쿠페·세단에 정착시켰습니다.", detailEn: "Proved all-wheel drive could elevate high-speed tarmac and rally grip alike." },
  { id: "auto-1981", year: 1981, category: "safety", titleKo: "양산 운전석 에어백(벤츠 W126) & F1 카본 모노코크(MP4/1)", titleEn: "Production Airbags (Mercedes) & F1 Carbon Monocoque", detailKo: "에어백·벨트 프리텐셔너 조합과 F1 카본 서바이벌 셀이 같은 해 자동차 안전을 한 단계 끌어올렸습니다.", detailEn: "Production driver airbags and F1 carbon survival tubs debuted in the same milestone year." },
  { id: "auto-1991", year: 1991, category: "korea", titleKo: "현대 '알파(α) 엔진' — 한국 최초 독자 설계 엔진·변속기 완성", titleEn: "Hyundai Alpha Engine — Korea's First In-House Engine", detailKo: "해외 기술 의존에서 벗어나 엔진·변속기 독자 개발에 성공하며 한국 자동차의 기술 자립을 이뤘습니다.", detailEn: "Ended reliance on licensed foreign engines and unlocked Korea's global R&D era." },
  { id: "auto-1995", year: 1995, category: "safety", isLandmark: true, titleKo: "보쉬 · 메르세데스 ESP(ESC) 차체자세제어장치 최초 양산", titleEn: "ESP Electronic Stability Control Debuts", detailKo: "각 바퀴를 개별 제동해 스핀을 방지하는 ESP는 안전벨트 이후 가장 많은 생명을 구한 기술로 평가됩니다.", detailEn: "Individual-wheel braking prevents skids — hailed as the biggest safety breakthrough since seatbelts." },
  { id: "auto-1997", year: 1997, category: "powertrain", isLandmark: true, titleKo: "토요타 프리우스 — 세계 최초 양산 풀 하이브리드(HEV)", titleEn: "Toyota Prius — First Mass-Market Full Hybrid", detailKo: "가솔린 엔진과 전기모터를 지능적으로 결합해 전동화 대중화의 문을 열었습니다.", detailEn: "Combined Atkinson-cycle petrol power and electric drive for mainstream fuel efficiency." },
  { id: "auto-2008", year: 2008, category: "powertrain", isLandmark: true, titleKo: "테슬라 로드스터 — 리튬이온 고성능 전기차 시대 개막", titleEn: "Tesla Roadster — Lithium-Ion EV Breakthrough", detailKo: "1회 충전 390km·제로백 3.9초로 전기차가 '느린 골프카트'라는 편견을 깨뜨렸습니다.", detailEn: "Proved lithium-ion EVs could deliver supercar acceleration and 390 km range." },
  { id: "auto-2015", year: 2015, category: "korea", titleKo: "제네시스 독립 출범 & ADAS(긴급제동·차선유지) 대중화", titleEn: "Genesis Launch & Mainstream ADAS Safety", detailKo: "한국 최초 글로벌 프리미엄 브랜드 제네시스가 출범했고, AEB·스마트 크루즈가 대중화되었습니다.", detailEn: "Korea entered the global luxury tier while AEB and adaptive cruise became mainstream." },
  { id: "auto-2021", year: 2021, category: "korea", isLandmark: true, titleKo: "현대차그룹 E-GMP 800V 초급속 EV(아이오닉 5) 글로벌 석권", titleEn: "Hyundai E-GMP 800V Architecture (IONIQ 5 / EV6)", detailKo: "18분 초급속 충전과 V2L 전력 공급을 대중차에 적용해 세계 올해의 자동차(WCOTY)를 연속 석권했습니다.", detailEn: "Brought 800V ultra-fast charging and V2L to mainstream EVs, sweeping World Car of the Year." },
  { id: "auto-2026", year: 2026, category: "future", isLandmark: true, titleKo: "2026+ SDV(소프트웨어 정의 차) · 자율주행 · 전고체 · 100% e-Fuel", titleEn: "2026+ Software-Defined Vehicles, L4 Autonomy & e-Fuels", detailKo: "OTA 기반 AI 모빌리티, 로보택시 상용화, 전고체 배터리, 그리고 F1 2026이 실증하는 100% 지속가능 연료 시대로 진입했습니다.", detailEn: "AI-driven SDVs, commercial robotaxis, solid-state batteries, and F1-proven carbon-neutral fuels converge." },
];

/** 7 Defining Milestones of Korean Automotive History (1955–2026) */
export const KOREAN_AUTO_MILESTONES: KoreanAutoMilestone[] = [
  {
    year: "1955",
    modelKo: "시발(始發)자동차",
    modelEn: "Sibal (Korea's First Car)",
    significanceKo: "전후 폐허 속에서 수제작으로 탄생한 대한민국 최초의 국산 자동차",
    significanceEn: "Hand-crafted post-war milestone marking the birth of Korean automaking",
  },
  {
    year: "1975",
    modelKo: "현대 포니 (Pony)",
    modelEn: "Hyundai Pony",
    significanceKo: "국내 최초 독자 설계 양산 모델 · 1976년 에콰도르 첫 해외 수출",
    significanceEn: "Korea's first proprietary model, initiating global vehicle exports in 1976",
  },
  {
    year: "1986",
    modelKo: "현대 엑셀 · 기아 프라이드",
    modelEn: "Hyundai Excel & Kia Pride",
    significanceKo: "북미 시장 본격 진출 및 국내 마이카(자가용) 대중화 시대 개막",
    significanceEn: "Entered North America and sparked South Korea's mass car-ownership boom",
  },
  {
    year: "1991",
    modelKo: "스쿠프 터보 · 알파(α) 엔진",
    modelEn: "Hyundai Alpha Engine",
    significanceKo: "대한민국 최초 독자 설계 가솔린 엔진·변속기 완성으로 기술 독립 달성",
    significanceEn: "First domestically engineered Korean engine & transmission, ending foreign licensing",
  },
  {
    year: "2013–2018",
    modelKo: "투싼 ix FCEV · 넥쏘(NEXO)",
    modelEn: "Tucson FCEV & NEXO",
    significanceKo: "세계 최초 수소전기차(FCEV) 양산 및 글로벌 수소 모빌리티 선도",
    significanceEn: "World's first mass-produced hydrogen fuel-cell SUV",
  },
  {
    year: "2015",
    modelKo: "제네시스 (GENESIS)",
    modelEn: "Genesis Luxury Brand",
    significanceKo: "한국 자동차 최초의 독립 글로벌 럭셔리 브랜드 출범 및 세계 시장 안착",
    significanceEn: "South Korea's first standalone global luxury marque",
  },
  {
    year: "2021–2026",
    modelKo: "E-GMP 800V (아이오닉 5/6 · EV6/9 · N)",
    modelEn: "E-GMP 800V EVs & N Performance",
    significanceKo: "글로벌 완성차 Top 3 도약, 800V 초급속 EV 및 고성능 전기차(아이오닉 5 N) 기술 선도",
    significanceEn: "Top-3 global automaker milestone led by 800V ultra-fast EVs and IONIQ 5 N",
  },
];

/** 4 Additional F1-to-Road Technology Transfers (bringing total to 12) */
export const EXTRA_F1_TO_ROAD_TECH: F1ToRoadTech[] = [
  {
    id: "disc-brakes",
    yearIntroduced: "1950s Racing → Road",
    nameKo: "디스크 브레이크 (Disc Brakes)",
    nameEn: "Disc Brakes",
    f1OriginKo: "1950년대 그랑프리·르망에서 드럼 브레이크 과열을 해결하기 위해 실전 도입",
    f1OriginEn: "Proven in 1950s Grand Prix & Le Mans racing to eliminate drum brake fade",
    roadImpactKo: "오늘날 전 세계 거의 모든 승용차의 기본 제동 시스템으로 정착",
    roadImpactEn: "Became the universal braking standard on virtually every modern road vehicle",
  },
  {
    id: "dual-clutch",
    yearIntroduced: "1980s–2000s F1 → Road",
    nameKo: "심리스 시프트 & 듀얼 클러치 (DCT)",
    nameEn: "Seamless-Shift & Dual-Clutch (DCT)",
    f1OriginKo: "0.05초 이하 동력 단절 없는 F1 초고속 기어 변속·전자 유압 제어 기술",
    f1OriginEn: "Sub-50 ms torque-uninterrupted electro-hydraulic shifting refined in F1",
    roadImpactKo: "포르쉐 PDK·현대 N DCT·페라리 F1 DCT 등 고성능·고효율 양산 변속기로 확산",
    roadImpactEn: "Translated into Porsche PDK, Ferrari F1 DCT, and Hyundai N wet dual-clutch gearboxes",
  },
  {
    id: "telemetry-ota",
    yearIntroduced: "1990s F1 → Road",
    nameKo: "실시간 텔레메트리 & 커넥티드 진단",
    nameEn: "Real-Time Telemetry & Connected Diagnostics",
    f1OriginKo: "수백 개 센서가 주행 중 1초당 수만 건의 데이터를 피트월로 실시간 무선 전송",
    f1OriginEn: "300+ onboard sensors streaming live mechanical health data to the pit wall",
    roadImpactKo: "현대 커넥티드카 원격 고장 진단, OTA 소프트웨어 업데이트, 배터리 열관리 예측으로 진화",
    roadImpactEn: "Powers modern connected-car remote diagnostics, predictive maintenance, and OTA updates",
  },
  {
    id: "crash-structures",
    yearIntroduced: "1985–2026 F1 → Road",
    nameKo: "단계적 충돌 흡수 구조 & 다점식 안전벨트",
    nameEn: "Multi-Stage Crash Structures & Crash Simulation",
    f1OriginKo: "FIA 다단계 충격 흡수 노즈·측면 충돌 구조(SIS)·6점식 벨트·FEA 충돌 시뮬레이션",
    f1OriginEn: "Multi-stage impact cones, side-impact structures, and FIA crash-test modeling",
    roadImpactKo: "양산차 초고장력 세이프티 케이지, 보행자·측면 충돌 보호 및 Euro NCAP 5성 설계 표준화",
    roadImpactEn: "Directly shaped modern high-strength passenger safety cells and 5-star crash structures",
  },
];
