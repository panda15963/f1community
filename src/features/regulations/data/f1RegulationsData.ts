import type {
  EngineEraSpec,
  PointsEraSpec,
  RegulationCategory,
  RegulationDecade,
  RegulationMilestone,
  Spec2026Comparison,
} from "../types/regulation";

export const REGULATION_DECADES: Array<{
  id: RegulationDecade;
  labelEn: string;
  labelKo: string;
  range: string;
}> = [
  { id: "2020s", labelEn: "2020s", labelKo: "2020년대", range: "2020–2026" },
  { id: "2010s", labelEn: "2010s", labelKo: "2010년대", range: "2010–2019" },
  { id: "2000s", labelEn: "2000s", labelKo: "2000년대", range: "2000–2009" },
  { id: "1990s", labelEn: "1990s", labelKo: "1990년대", range: "1990–1999" },
  { id: "1980s", labelEn: "1980s", labelKo: "1980년대", range: "1980–1989" },
  { id: "1970s", labelEn: "1970s", labelKo: "1970년대", range: "1970–1979" },
  { id: "1960s", labelEn: "1960s", labelKo: "1960년대", range: "1960–1969" },
  { id: "1950s", labelEn: "1950s", labelKo: "1950년대", range: "1950–1959" },
];

export const REGULATION_CATEGORY_COLORS: Record<RegulationCategory, string> = {
  powerUnit: "#E10600",
  aero: "#3671C6",
  safety: "#16A34A",
  points: "#D97706",
  tiresPit: "#9333EA",
  sporting: "#0891B2",
};

export const F1_REGULATION_MILESTONES: RegulationMilestone[] = [
  // ===================== 2020s (2020–2026) =====================
  {
    id: "2026-power-unit-50-50",
    year: 2026,
    decade: "2020s",
    category: "powerUnit",
    impact: "revolutionary",
    titleEn: "2026 50/50 Hybrid Power Unit, MGU-H Scrapped & 100% Sustainable Fuel",
    titleKo: "2026 50:50 하이브리드 파워유닛 · MGU-H 폐지 · 100% 지속가능 연료",
    summaryEn:
      "The 1.6L V6 Turbo retains its core layout, but removes the costly MGU-H and triples MGU-K electrical output from 120 kW to 350 kW (~470 hp) for a near 50/50 ICE-electric split, running exclusively on 100% carbon-neutral sustainable fuel.",
    summaryKo:
      "1.6L V6 터보 기본 구조는 유지하되 고가의 MGU-H를 완전 폐지하고, MGU-K 전기 출력을 120 kW에서 350 kW(약 470마력)로 약 3배 확대해 내연기관·전기 50:50 비율을 구현했습니다. 또한 100% 탄소중립 지속가능 연료를 의무 사용합니다.",
    beforeEn: "120 kW MGU-K + MGU-H · E10 Fuel (~80/20 split)",
    beforeKo: "MGU-K 120 kW + MGU-H · E10 연료 (약 80:20)",
    afterEn: "350 kW MGU-K · No MGU-H · 100% Sustainable Fuel (~50/50)",
    afterKo: "MGU-K 350 kW · MGU-H 폐지 · 100% 지속가능 연료 (약 50:50)",
  },
  {
    id: "2026-active-aero-override",
    year: 2026,
    decade: "2020s",
    category: "aero",
    impact: "revolutionary",
    titleEn: "Active Aerodynamics (X/Z-Mode), DRS Replaced by Override Mode & Nimble Cars",
    titleKo: "액티브 에어로(X/Z 모드) 도입 · DRS 폐지 & 오버라이드 모드 · 차체 경량/소형화",
    summaryEn:
      "Cars shrink to 768 kg (-32 kg), 3,400 mm wheelbase (-200 mm), and 1,900 mm width (-100 mm). Movable front and rear wings switch between Z-Mode (high downforce corners) and X-Mode (low drag straights), while DRS is replaced by electrical Override Mode within 1 second.",
    summaryKo:
      "최소 중량 768kg(-32kg), 휠베이스 3,400mm(-200mm), 전폭 1,900mm(-100mm)로 민첩한 차체로 개편되었습니다. 전·후 윙 가변 액티브 에어로(코너 Z-모드 / 직선 X-모드)가 도입되고, 기존 DRS는 1초 이내 추격 시 전기 부스트를 주는 오버라이드 모드로 대체되었습니다.",
    beforeEn: "800 kg · 3,600 mm · 2,000 mm · Rear-wing DRS",
    beforeKo: "800 kg · 3,600 mm · 2,000 mm · 리어윙 DRS",
    afterEn: "768 kg · 3,400 mm · 1,900 mm · Active Aero + Override Mode",
    afterKo: "768 kg · 3,400 mm · 1,900 mm · 액티브 에어로 + 오버라이드 모드",
  },
  {
    id: "2026-tires-safety-grid",
    year: 2026,
    decade: "2020s",
    category: "safety",
    impact: "safety",
    titleEn: "Two-Stage Front Impact Structure, Stronger Roll Hoop & Narrower 18-inch Tyres",
    titleKo: "2단계 전면 충돌 구조·롤 후프 강화 및 슬림 18인치 타이어",
    summaryEn:
      "Front crash structures adopt a two-stage design to prevent secondary impact detachment, roll hoop load tests jump from 16G to 20G, side-intrusion protection around the cockpit and battery is doubled, and 18-inch tyres narrow by 25 mm (front) and 30 mm (rear).",
    summaryKo:
      "2차 충돌 시 노즈 파손을 막는 2단계 전면 충돌 구조, 롤 후프 하중 테스트 16G→20G 강화, 콕핏·배터리 측면 보호 강화가 적용되었으며, 18인치 타이어는 전륜 25mm·후륜 30mm 더 슬림해졌습니다.",
    beforeEn: "16G Roll Hoop · 305/405 mm Tyre Widths",
    beforeKo: "16G 롤 후프 기준 · 기존 18인치 광폭 타이어",
    afterEn: "20G Roll Hoop · Two-Stage Nose · -25/-30 mm Tyres",
    afterKo: "20G 롤 후프 · 2단계 노즈 · 전/후륜 -25/-30 mm 슬림화",
  },
  {
    id: "2026-11-teams-expansion",
    year: 2026,
    decade: "2020s",
    category: "sporting",
    impact: "major",
    titleEn: "11-Team Grid Expansion (Cadillac & Audi Works Entry)",
    titleKo: "11개 팀·22명 그리드 확대 (캐딜락 합류 · 아우디 워크스 출범)",
    summaryEn:
      "The 2026 regulations attracted Audi as a full works power unit manufacturer, Ford partnering with Red Bull Powertrains, Honda returning with Aston Martin, and Cadillac joining as the 11th constructor on the grid.",
    summaryKo:
      "2026 신규 파워유닛 규정을 계기로 아우디 워크스 팀 출범, 포드-레드불 파워트레인 합작, 혼다-애스턴마틴 복귀와 함께 캐딜락이 11번째 팀으로 합류해 22대 그리드가 완성되었습니다.",
    beforeEn: "10 Teams · 20 Drivers",
    beforeKo: "10개 팀 · 20명 드라이버",
    afterEn: "11 Teams · 22 Drivers · 5 PU Manufacturers",
    afterKo: "11개 팀 · 22명 드라이버 · 5개 파워유닛 제조사",
  },
  {
    id: "2025-fastest-lap-removed",
    year: 2025,
    decade: "2020s",
    category: "points",
    impact: "major",
    titleEn: "Fastest Lap Bonus Point Abolished",
    titleKo: "패스티스트 랩 보너스 1점 폐지",
    summaryEn:
      "After controversy over non-scoring cars pitting late purely to strip the fastest lap point from rival championship contenders, the FIA removed the 1-point fastest lap bonus ahead of 2025.",
    summaryKo:
      "포인트권 밖 드라이버가 경쟁 팀의 보너스 점수를 뺏기 위해 경기 막판 피트인하는 논란이 이어지자, FIA는 2025 시즌부터 패스티스트 랩 보너스 1점을 폐지했습니다.",
    beforeEn: "+1 Point for Fastest Lap (if finishing Top 10)",
    beforeKo: "Top 10 완주 시 패스티스트 랩 +1점",
    afterEn: "No Fastest Lap Bonus Point",
    afterKo: "패스티스트 랩 보너스 포인트 폐지",
  },
  {
    id: "2022-ground-effect-return",
    year: 2022,
    decade: "2020s",
    category: "aero",
    impact: "revolutionary",
    titleEn: "Return of Ground Effect Floors & 18-Inch Wheels",
    titleKo: "그라운드 이펙트(벤투리 터널) 부활 & 18인치 휠 도입",
    summaryEn:
      "To dramatically reduce turbulent 'dirty air' wake and improve wheel-to-wheel racing, F1 reintroduced underfloor venturi tunnels after 40 years, simplified over-body aero, and moved from 13-inch to 18-inch wheels.",
    summaryKo:
      "뒤따르는 차량의 난기류(더티 에어)를 줄이고 근접 추월을 늘리기 위해 40년 만에 차체 하부 벤투리 터널(그라운드 이펙트)을 부활시켰으며, 13인치에서 18인치 저편평비 타이어로 전환했습니다.",
    beforeEn: "Flat Floor · Complex Bargeboards · 13-inch Wheels",
    beforeKo: "플랫 플로어 · 복잡한 바지보드 · 13인치 휠",
    afterEn: "Venturi Tunnels · Wheel Covers · 18-inch Wheels",
    afterKo: "벤투리 터널 · 휠 커버 · 18인치 휠",
  },
  {
    id: "2021-cost-cap-sprint",
    year: 2021,
    decade: "2020s",
    category: "sporting",
    impact: "revolutionary",
    titleEn: "Financial Cost Cap, Aero Testing Handicap (ATR) & Sprint Format",
    titleKo: "예산 상한제(Cost Cap) · 공력 테스트 핸디캡(ATR) · 스프린트 도입",
    summaryEn:
      "F1 introduced its first-ever budget cap ($145M initial baseline, stepping down to $135M) paired with sliding-scale wind-tunnel/CFD restrictions favoring lower-placed teams, plus the debut of Saturday Sprint races.",
    summaryKo:
      "팀 간 자금력 격차를 줄이기 위해 F1 사상 첫 예산 상한제(Cost Cap)와 하위 팀에 더 많은 풍동·CFD 시간을 부여하는 ATR 핸디캡을 도입했고, 토요일 단거리 스프린트 레이스도 첫선을 보였습니다.",
    beforeEn: "Unlimited Team Spending ($400M+ Top Teams)",
    beforeKo: "팀 예산 무제한 (상위 팀 연 4억 달러 이상)",
    afterEn: "Strict Cost Cap + Sliding-Scale Wind Tunnel Allocation",
    afterKo: "예산 상한제 + 순위 역비례 풍동/CFD 할당",
  },

  // ===================== 2010s (2010–2019) =====================
  {
    id: "2019-fastest-lap-return",
    year: 2019,
    decade: "2010s",
    category: "points",
    impact: "major",
    titleEn: "Fastest Lap Point Returns After 60 Years",
    titleKo: "60년 만의 패스티스트 랩 보너스 포인트 부활",
    summaryEn:
      "For the first time since 1959, FIA awarded 1 extra championship point for the fastest race lap—provided the driver finished inside the top 10.",
    summaryKo:
      "1959년 폐지 이후 60년 만에 레이스 최고 랩타임 기록자에게 보너스 1점을 부여하는 제도가 부활했습니다(단, Top 10 완주 조건).",
  },
  {
    id: "2018-halo-mandatory",
    year: 2018,
    decade: "2010s",
    category: "safety",
    impact: "safety",
    titleEn: "Titanium Halo Cockpit Protection Mandated",
    titleKo: "티타늄 헤일로(Halo) 콕핏 보호 장치 의무화",
    summaryEn:
      "Capable of withstanding the weight of a London double-decker bus (~12 tonnes), the titanium Halo became mandatory across F1 and immediately proved life-saving in incidents including Leclerc (2018), Grosjean (2020), Hamilton (2021), and Zhou (2022).",
    summaryKo:
      "약 12톤(런던 2층 버스 무게)의 하중을 견디는 티타늄 헤일로 구조물이 의무화되었습니다. 그로장(2020 바레인)과 저우관위(2022 실버스톤) 등 치명적 사고에서 드라이버의 생명을 구한 현대 안전의 상징입니다.",
    beforeEn: "Open Cockpit Without Overhead Impact Ring",
    beforeKo: "오픈 콕핏 (상단 충격 보호 구조물 없음)",
    afterEn: "12-Tonne Rated Titanium Halo Frame",
    afterKo: "12톤 하중 지지 티타늄 헤일로 의무 장착",
  },
  {
    id: "2017-wide-cars-aero",
    year: 2017,
    decade: "2010s",
    category: "aero",
    impact: "major",
    titleEn: "Wider 2,000 mm Cars, Swept Wings & Fastest Lap Records",
    titleKo: "2,000mm 광폭 차체 & 광폭 타이어 (역대 최속 랩타임 시대)",
    summaryEn:
      "Cars widened from 1,800 mm to 2,000 mm with 25% wider tyres and much larger diffusers, slashing lap times by 3–5 seconds per lap and setting circuit records that stood for years.",
    summaryKo:
      "차체 폭을 1,800mm에서 2,000mm로 넓히고 타이어 폭을 25% 확대하면서 코너링 다운포스가 폭발적으로 증가해 랩타임이 3~5초 단축되었습니다.",
  },
  {
    id: "2015-vsc-introduced",
    year: 2015,
    decade: "2010s",
    category: "safety",
    impact: "safety",
    titleEn: "Virtual Safety Car (VSC) Introduced",
    titleKo: "버추얼 세이프티 카(VSC) 제도 도입",
    summaryEn:
      "Following Jules Bianchi's 2014 Suzuka accident, the FIA introduced the VSC protocol requiring all drivers to immediately cut speed by ~35% via dashboard delta times whenever track marshals operate near live asphalt.",
    summaryKo:
      "2014년 스즈카 줄스 비앙키 사고 이후, 트랙 내 마샬 작업 시 모든 차량이 대시보드 델타 타임에 맞춰 즉시 약 35% 감속하도록 강제하는 버추얼 세이프티 카(VSC)가 도입되었습니다.",
  },
  {
    id: "2014-v6-turbo-hybrid",
    year: 2014,
    decade: "2010s",
    category: "powerUnit",
    impact: "revolutionary",
    titleEn: "1.6L V6 Turbo-Hybrid Power Unit Era & Permanent Driver Numbers",
    titleKo: "1.6L V6 터보-하이브리드 시대 개막 & 영구 드라이버 등번호 도입",
    summaryEn:
      "Naturally aspirated V8s were replaced by 1.6L V6 turbo-hybrids combining ICE, MGU-K (120 kW), and MGU-H with a 100 kg/hr fuel flow limit, pushing thermal efficiency past 50%. Drivers also chose permanent career numbers (2–99, with #1 reserved for the champion).",
    summaryKo:
      "자연흡기 V8이 막을 내리고 내연기관 + MGU-K(120 kW) + MGU-H가 결합된 1.6L V6 터보-하이브리드와 연료 유량 제한(100 kg/h)이 도입되어 열효율 50%를 돌파했습니다. 같은 해 드라이버 개인 영구 등번호 제도도 시작되었습니다.",
    beforeEn: "2.4L NA V8 · 18,000 RPM · 60 kW KERS",
    beforeKo: "2.4L 자연흡기 V8 · 18,000 RPM · 60 kW KERS",
    afterEn: "1.6L V6 Turbo-Hybrid (MGU-K + MGU-H) · 100 kg/h Fuel Flow",
    afterKo: "1.6L V6 터보-하이브리드(MGU-K+H) · 연료 유량 100 kg/h",
  },
  {
    id: "2011-drs-pirelli",
    year: 2011,
    decade: "2010s",
    category: "aero",
    impact: "major",
    titleEn: "Drag Reduction System (DRS) & Pirelli High-Degradation Tyres",
    titleKo: "가변 리어윙 DRS 도입 & 피렐리 독점 타이어 체제",
    summaryEn:
      "Drivers trailing within 1.0 second at a detection point could flatten their rear wing flap inside designated DRS zones to boost straight-line speed by ~10–15 km/h. Pirelli replaced Bridgestone with multi-compound strategic tyres.",
    summaryKo:
      "앞차와 1초 이내로 접근 시 지정 구간에서 리어윙 플랩을 열어 직선 속도를 10~15 km/h 높이는 DRS가 도입되었고, 피렐리가 단독 타이어 공급사가 되어 다중 컴파운드 피트 전략 시대가 열렸습니다.",
  },
  {
    id: "2010-25-points-no-refuel",
    year: 2010,
    decade: "2010s",
    category: "points",
    impact: "revolutionary",
    titleEn: "25-Point System (Top 10) & Permanent In-Race Refuelling Ban",
    titleKo: "우승 25점제(Top 10) 도입 & 레이스 중 재급유 영구 금지",
    summaryEn:
      "Scoring expanded to the Top 10 on the modern 25–18–15–12–10–8–6–4–2–1 scale. Simultaneously, in-race refuelling was permanently banned for safety and efficiency, turning pit stops into 2-second tyre-change sprints.",
    summaryKo:
      "현재까지 이어지는 25–18–15–12–10–8–6–4–2–1(Top 10) 포인트 체계가 도입되었습니다. 동시에 안전과 연비를 위해 레이스 중 재급유가 영구 금지되면서 2초대 초고속 타이어 교체 피트스톱 시대가 열렸습니다.",
    beforeEn: "Top 8 (10–8–6–5–4–3–2–1) · Mid-Race Refuelling Allowed",
    beforeKo: "Top 8 (10–1점) · 레이스 중 재급유 허용",
    afterEn: "Top 10 (25–1) · Full-Race Fuel Tank · 2-Sec Pit Stops",
    afterKo: "Top 10 (25–1점) · 재급유 영구 금지 · 2초대 피트스톱",
  },

  // ===================== 2000s (2000–2009) =====================
  {
    id: "2009-slicks-kers-aero",
    year: 2009,
    decade: "2000s",
    category: "tiresPit",
    impact: "revolutionary",
    titleEn: "Slick Tyres Return, KERS Hybrid Debut & Clean Aero Reset",
    titleKo: "슬릭 타이어 11년 만의 복귀 · KERS 첫 도입 · 공력 리셋",
    summaryEn:
      "Grooved tyres were retired in favour of pure slicks, bodywork winglets were stripped away, and the 60 kW Kinetic Energy Recovery System (KERS) marked Formula 1's very first step into hybrid propulsion.",
    summaryKo:
      "11년간 사용된 그루브 타이어를 폐지하고 슬릭 타이어가 부활했으며, 차체 소형 윙렛을 대거 금지하고 60 kW KERS(운동에너지 회생장치)를 도입해 F1 하이브리드의 서막을 열었습니다.",
  },
  {
    id: "2006-v8-knockout-quali",
    year: 2006,
    decade: "2000s",
    category: "powerUnit",
    impact: "major",
    titleEn: "2.4L V8 Engines & Q1/Q2/Q3 Knockout Qualifying Format",
    titleKo: "2.4L V8 엔진 전환 & Q1/Q2/Q3 녹아웃 퀄리파잉 도입",
    summaryEn:
      "Screaming 3.0L V10s gave way to 2.4L 90-degree V8 engines (~750 hp) to curb speeds, while the 3-stage elimination qualifying format (Q1, Q2, Q3) debuted and remains the standard today.",
    summaryKo:
      "속도 억제를 위해 3.0L V10에서 2.4L 90도 V8 엔진으로 축소되었고, 현재까지 F1 주말의 핵심인 3단계 녹아웃 퀄리파잉(Q1·Q2·Q3) 방식이 처음 도입되었습니다.",
  },
  {
    id: "2005-no-tyre-change",
    year: 2005,
    decade: "2000s",
    category: "tiresPit",
    impact: "major",
    titleEn: "One-Season Tyre Change Ban (Full-Race Single Set)",
    titleKo: "레이스 중 타이어 교체 금지 (1년 한정 극단 규정)",
    summaryEn:
      "For 2005 only, drivers had to complete both qualifying and the entire Grand Prix on one set of tyres (unless punctured). Severe late-race failures (like Räikkönen at Nürburgring) prompted immediate reversal in 2006.",
    summaryKo:
      "2005년 한 해 동안 예선과 결선 전체를 타이어 1세트로 버텨야 하는 규정이 시행되었습니다. 레이스 후반 타이어 파손 사고 위험이 커져 2006년 즉시 폐지되었습니다.",
  },
  {
    id: "2003-hans-top8-points",
    year: 2003,
    decade: "2000s",
    category: "safety",
    impact: "safety",
    titleEn: "HANS Neck Device Mandated & Points Expanded to Top 8",
    titleKo: "HANS 목 보호 장치 의무화 & 포인트권 Top 8 확대",
    summaryEn:
      "The Head and Neck Support (HANS) carbon collar became mandatory to prevent fatal basilar skull fractures during frontal impacts. Points expanded from Top 6 to Top 8 (10–8–6–5–4–3–2–1).",
    summaryKo:
      "정면 충돌 시 치명적인 두개저 골절을 막는 HANS(Head and Neck Support) 장치가 의무화되었고, 차량 신뢰도 상승에 맞춰 포인트권이 6위에서 8위(10–8–6–5–4–3–2–1)로 확대되었습니다.",
  },

  // ===================== 1990s (1990–1999) =====================
  {
    id: "1998-grooved-tyres-narrow",
    year: 1998,
    decade: "1990s",
    category: "tiresPit",
    impact: "major",
    titleEn: "Grooved Tyres & Narrow-Track 1,800 mm Cars",
    titleKo: "그루브(홈) 타이어 도입 & 1,800mm 협폭 차체",
    summaryEn:
      "To cut mechanical cornering grip, slick tyres were replaced with grooved tyres (3 grooves front, 4 rear—updated to 4 all around in 1999) and maximum car width shrank from 2,000 mm to 1,800 mm.",
    summaryKo:
      "코너링 속도를 낮추기 위해 슬릭 타이어에 세로 홈을 판 그루브 타이어가 도입되었고, 차량 전폭이 2,000mm에서 1,800mm로 축소되었습니다.",
  },
  {
    id: "1995-30l-v10-era",
    year: 1995,
    decade: "1990s",
    category: "powerUnit",
    impact: "major",
    titleEn: "3.0-Litre Engine Limit & Iconic Screaming V10 Era",
    titleKo: "3.0L 배기량 제한 & 전설의 V10 시대 개막",
    summaryEn:
      "Following the 1994 safety crackdown, maximum displacement was cut from 3.5L to 3.0L. Manufacturers converged on ultra-high-revving 3.0L V10s (~19,000 RPM, 900+ hp)—still remembered as F1's loudest soundtrack.",
    summaryKo:
      "1994년 안전 개혁의 연장선으로 배기량이 3.5L에서 3.0L로 축소되었고, 2000년부터 10기통이 의무화되며 19,000 RPM을 넘나드는 전설의 V10 사운드 시대가 열렸습니다.",
  },
  {
    id: "1994-imola-safety-revolution",
    year: 1994,
    decade: "1990s",
    category: "safety",
    impact: "safety",
    titleEn: "Post-Imola Safety Revolution, Wooden Plank & Electronic Aids Ban",
    titleKo: "1994 이몰라 비극 이후 안전 대개혁 · 스키드 플랭크 · 전자보조 금지",
    summaryEn:
      "Active suspension, ABS, and traction control were banned before 1994. After the deaths of Roland Ratzenberger and Ayrton Senna at Imola, the FIA introduced emergency pit-lane speed limits, 10 mm wooden underfloor planks to raise ride height, higher cockpit sides, and strict crash testing.",
    summaryKo:
      "1994년 액티브 서스펜션·ABS·트랙션 컨트롤이 금지되었으며, 이몰라에서 롤란트 라첸베르거와 아일톤 세나가 숨진 뒤 FIA는 피트레인 속도 제한, 차체 최저지상고 강제용 10mm 나무 스키드 플랭크, 콕핏 측면 보호 강화 등 전면 안전 개혁을 단행했습니다.",
    beforeEn: "Active Suspension · No Pit Speed Limit · Low Ride Height",
    beforeKo: "액티브 서스펜션 · 피트레인 속도 무제한",
    afterEn: "Driver Aids Banned · Pit Speed Limit · 10 mm Skid Plank",
    afterKo: "전자 주행보조 금지 · 피트 속도 제한 · 10mm 스키드 플랭크",
  },
  {
    id: "1994-refuelling-returns",
    year: 1994,
    decade: "1990s",
    category: "tiresPit",
    impact: "major",
    titleEn: "In-Race Refuelling Reintroduced",
    titleKo: "레이스 중 피트 재급유 재도입",
    summaryEn:
      "High-pressure pressurized refuelling rigs returned to pit lanes (pumping 12 litres/sec), revolutionizing race strategy with multi-stop light-fuel stints until banned again in 2010.",
    summaryKo:
      "초당 12리터를 주입하는 고압 급유기가 재도입되어 연료량에 따른 다변화된 피트스톱 전략이 활성화되었으며, 2010년 영구 금지 전까지 이어졌습니다.",
  },
  {
    id: "1991-10-points-no-drops",
    year: 1991,
    decade: "1990s",
    category: "points",
    impact: "major",
    titleEn: "10 Points for a Win & Drop-Score System Abolished",
    titleKo: "우승 10점제 전환 & 드롭 스코어(최저 성적 제외) 폐지",
    summaryEn:
      "Race victories increased from 9 to 10 points (10–6–4–3–2–1) and for the first time since 1950, every single race counted toward the Drivers' Championship with no dropped scores.",
    summaryKo:
      "우승 포인트를 9점에서 10점으로 높여 우승 가치를 강화했고, 1950년부터 유지되던 일부 경기 성적만 합산하는 드롭 스코어 규정을 완전 폐지해 모든 라운드가 점수에 반영되도록 했습니다.",
  },

  // ===================== 1980s (1980–1989) =====================
  {
    id: "1989-turbo-ban",
    year: 1989,
    decade: "1980s",
    category: "powerUnit",
    impact: "revolutionary",
    titleEn: "Total Turbocharger Ban — Return to 3.5L Naturally Aspirated",
    titleKo: "터보차저 전면 금지 & 3.5L 자연흡기 시대로 복귀",
    summaryEn:
      "After qualifying-spec 1.5L turbos surpassed 1,300+ hp and spiraled in cost and danger, the FIA banned forced induction completely in 1989, ushering in the iconic 3.5L V8, V10, and V12 era.",
    summaryKo:
      "예선 기준 1,300~1,400마력까지 치솟은 1.5L 터보의 위험성과 비용 폭증을 막기 위해 1989년 터보를 전면 금지하고 3.5L 자연흡기(V8·V10·V12) 전용 체제로 전환했습니다.",
    beforeEn: "1.5L Turbo (Up to 1,400 hp Qualifying Trim)",
    beforeKo: "1.5L 터보 (예선 최대 1,400마력)",
    afterEn: "3.5L Naturally Aspirated Only (~650–750 hp)",
    afterKo: "3.5L 자연흡기 전용 (약 650~750마력)",
  },
  {
    id: "1983-flat-floor-ground-effect-ban",
    year: 1983,
    decade: "1980s",
    category: "aero",
    impact: "revolutionary",
    titleEn: "Ground Effect Outlawed — Mandatory Flat-Bottom Floors",
    titleKo: "그라운드 이펙트 금지 & 플랫 플로어(평평한 하부) 의무화",
    summaryEn:
      "Extreme cornering G-forces and sudden downforce loss from sliding skirt failures caused severe injuries and fatalities in 1982. The FIA mandated completely flat undersides between the axles for 1983.",
    summaryKo:
      "극단적인 코너링 중력과 스커트 파손 시 급격한 다운포스 상실로 치명적 사고가 속출하자, FIA는 1983년부터 전·후 차축 사이 차체 바닥을 완전히 평평하게 만드는 플랫 플로어를 의무화했습니다.",
  },
  {
    id: "1981-carbon-monocoque",
    year: 1981,
    decade: "1980s",
    category: "safety",
    impact: "safety",
    titleEn: "Carbon-Fibre Monocoque Survival Cell Debut (McLaren MP4/1)",
    titleKo: "카본 파이버 모노코크 서바이벌 셀 등장 (맥라렌 MP4/1)",
    summaryEn:
      "John Barnard's carbon-composite chassis revolutionized structural rigidity and crash survivability—proven when John Watson walked away unhurt from a violent Monza smash. Carbon survival cells soon became the universal F1 safety standard.",
    summaryKo:
      "맥라렌 MP4/1이 최초 도입한 카본 파이버 복합소재 모노코크는 가벼우면서도 강성이 압도적으로 높아 몬자 대형 사고에서 드라이버를 무사히 지켜냈으며, 이후 F1 안전 셀의 표준이 되었습니다.",
  },

  // ===================== 1970s (1970–1979) =====================
  {
    id: "1977-ground-effect-turbo",
    year: 1977,
    decade: "1970s",
    category: "aero",
    impact: "revolutionary",
    titleEn: "Twin Revolutions: Lotus Ground Effect & Renault's First 1.5L Turbo",
    titleKo: "이중 혁명: 로터스 그라운드 이펙트 & 르노 최초 1.5L 터보 엔진",
    summaryEn:
      "In one transformative season, Colin Chapman's Lotus 78 shaped sidepods as inverted wings to suck the car onto the tarmac, while Renault's RS01 debuted Formula 1's first 1.5L turbocharged engine.",
    summaryKo:
      "한 시즌에 두 가지 대혁명이 동시에 일어났습니다. 로터스 78은 사이드포드 하부를 역날개 형상으로 설계해 그라운드 이펙트를 열었고, 르노 RS01은 F1 사상 첫 1.5L 터보 엔진을 실전 투입했습니다.",
  },
  {
    id: "1975-fireproof-nomex-safety",
    year: 1975,
    decade: "1970s",
    category: "safety",
    impact: "safety",
    titleEn: "Strict Fire-Resistant Overalls (Nomex) & Deformable Fuel Cells",
    titleKo: "방화 레이싱 수트(노멕스) 기준 & 안전 연료 셀 의무화",
    summaryEn:
      "Driven by Jackie Stewart's relentless safety campaign, FIA tightened cockpit fire-protection standards, multi-layer Nomex suits, on-board extinguishers, and crash-resistant rubber bladder fuel tanks.",
    summaryKo:
      "재키 스튜어트의 안전 캠페인에 힘입어 다층 노멕스 방화복, 차량 내장 소화기, 충격 시 파열을 막는 특수 고무 안전 연료 셀 규정이 대폭 강화되었습니다.",
  },
  {
    id: "1971-slick-tyres-debut",
    year: 1971,
    decade: "1970s",
    category: "tiresPit",
    impact: "major",
    titleEn: "Treadless Slick Tyres Revolutionize Mechanical Grip",
    titleKo: "트레드 없는 슬릭 타이어 첫 도입",
    summaryEn:
      "Firestone and Goodyear introduced completely smooth, treadless slick tyres for dry running, maximizing rubber contact patch and immediately elevating cornering speeds across every circuit.",
    summaryKo:
      "마른 노면에서 접지 면적을 극대화하는 민무늬 슬릭 타이어가 처음 도입되며 F1의 기계적 그립과 코너링 속도가 비약적으로 상승했습니다.",
  },

  // ===================== 1960s (1960–1969) =====================
  {
    id: "1968-wings-aero-birth",
    year: 1968,
    decade: "1960s",
    category: "aero",
    impact: "revolutionary",
    titleEn: "Aerodynamic Wings Debut (1968) & High-Strut Wing Ban (1969)",
    titleKo: "공력 윙(스포일러) 첫 등장(1968) & 고공 지지대 윙 금지(1969)",
    summaryEn:
      "Lotus, Ferrari, and Brabham bolted inverted wings onto cars for downforce. After tall suspension-mounted wings collapsed violently at the 1969 Spanish GP, the FIA banned movable/high wings and mandated lower body-mounted aero.",
    summaryKo:
      "로터스·페라리 등이 다운포스를 얻기 위해 차체에 윙을 장착하기 시작했습니다. 1969년 스페인 GP에서 높이 솟은 윙 지지대가 붕괴하는 대형 사고가 발생하자, FIA는 즉각 가변·고공 윙을 금지하고 차체 고정식 저고도 윙만 허용했습니다.",
  },
  {
    id: "1966-30l-return-of-power",
    year: 1966,
    decade: "1960s",
    category: "powerUnit",
    impact: "major",
    titleEn: "3.0-Litre Naturally Aspirated / 1.5L Forced Induction ('Return of Power')",
    titleKo: "3.0L 자연흡기 / 1.5L 과급 규정 ('파워의 귀환')",
    summaryEn:
      "Engine capacity doubled from 1.5L to 3.0L NA (or 1.5L supercharged/turbocharged), giving birth to legendary powerplants like the Cosworth DFV V8 and paving the way for the turbo loophole a decade later.",
    summaryKo:
      "엔진 배기량이 1.5L에서 3.0L 자연흡기(또는 1.5L 과급)로 두 배 확대되며 전설적인 코스워스 DFV V8 엔진이 탄생했고, 훗날 1.5L 터보 혁명의 규정적 토대가 되었습니다.",
  },
  {
    id: "1961-15l-rollbar-9pts",
    year: 1961,
    decade: "1960s",
    category: "safety",
    impact: "safety",
    titleEn: "1.5L Engines, Mandatory Roll Bars, 450 kg Minimum Weight & 9-Point Win",
    titleKo: "1.5L 축소 · 롤바 & 450kg 최소중량 의무화 · 우승 9점제",
    summaryEn:
      "FIA cut engines to 1.5L NA to rein in speeds, introduced F1's first minimum car weight (450 kg), mandated roll-over bars behind the driver's head, and bumped race wins from 8 to 9 points (9–6–4–3–2–1).",
    summaryKo:
      "속도 억제를 위해 배기량을 1.5L로 축소하고, F1 사상 첫 최소 중량(450kg)과 전복 시 머리를 보호하는 롤바를 의무화했습니다. 같은 해 우승 포인트도 8점에서 9점으로 상향되었습니다.",
  },

  // ===================== 1950s (1950–1959) =====================
  {
    id: "1959-rear-engine-revolution",
    year: 1959,
    decade: "1950s",
    category: "aero",
    impact: "revolutionary",
    titleEn: "Mid/Rear-Engine Chassis Revolution (Cooper T51)",
    titleKo: "미드십(리어 엔진) 레이아웃 혁명 (쿠퍼 T51)",
    summaryEn:
      "Jack Brabham won the 1959 title in Cooper's nimble rear-engined T51, permanently ending the era of heavy front-engined grand prix cars and defining F1's chassis layout to this day.",
    summaryKo:
      "잭 브라밤이 엔진을 드라이버 등 뒤에 배치한 쿠퍼 T51로 우승을 차지하면서 무거운 프론트 엔진 시대가 막을 내렸고, 오늘날까지 이어지는 F1 미드십 차체 레이아웃의 표준이 확립되었습니다.",
  },
  {
    id: "1958-wcc-inaugurated",
    year: 1958,
    decade: "1950s",
    category: "points",
    impact: "major",
    titleEn: "World Constructors' Championship (WCC) Inaugurated & AvGas Fuel",
    titleKo: "컨스트럭터 챔피언십(WCC) 공식 신설 & 항공유(AvGas) 의무화",
    summaryEn:
      "Alongside the Drivers' title, the FIA launched the official International Cup for F1 Manufacturers (WCC)—won first by Vanwall—and replaced exotic alcohol-nitromethane fuel blends with commercial aviation gasoline.",
    summaryKo:
      "드라이버 타이틀에 더해 팀(제조사)의 기술력을 겨루는 컨스트럭터 챔피언십(WCC)이 공식 신설(초대 우승: 밴월)되었고, 위험한 알코올·니트로메탄 혼합 연료 대신 상용 항공유 사용이 의무화되었습니다.",
  },
  {
    id: "1954-25l-formula",
    year: 1954,
    decade: "1950s",
    category: "powerUnit",
    impact: "major",
    titleEn: "2.5-Litre Naturally Aspirated Formula",
    titleKo: "2.5L 자연흡기 규정 전환",
    summaryEn:
      "After running Formula 2 spec (2.0L) in 1952–53 due to manufacturer shortages, F1 standardized on 2.5L NA (or 750cc supercharged), sparking the iconic Fangio era with Mercedes W196 and Maserati 250F.",
    summaryKo:
      "제조사 부족으로 1952~53년 F2(2.0L) 규정을 임시 적용한 뒤, 1954년 2.5L 자연흡기(또는 750cc 슈퍼차저)로 정식 개편되며 메르세데스 W196·마세라티 250F의 판지오 전성기가 열렸습니다.",
  },
  {
    id: "1952-mandatory-helmets",
    year: 1952,
    decade: "1950s",
    category: "safety",
    impact: "safety",
    titleEn: "Crash Helmets Become Compulsory",
    titleKo: "드라이버 안전 헬멧 착용 최초 의무화",
    summaryEn:
      "In 1950–51 some drivers still raced in cloth caps. From 1952, rigid crash helmets (initially cork and leather shells) became mandatory for every World Championship start—the earliest step in F1 safety.",
    summaryKo:
      "초창기에는 천 모자만 쓰고 주행하던 드라이버도 있었으나, 1952년부터 코르크·가죽 기반 경질 헬멧 착용이 최초 의무화되며 F1 안전 규정의 첫발을 내디뎠습니다.",
  },
  {
    id: "1950-inaugural-f1-rules",
    year: 1950,
    decade: "1950s",
    category: "powerUnit",
    impact: "revolutionary",
    titleEn: "Inaugural 1950 FIA Formula 1 World Championship Rules",
    titleKo: "1950년 FIA 포뮬러 1 초대 공식 규정 출범",
    summaryEn:
      "The first World Championship launched at Silverstone with 4.5L naturally aspirated or 1.5L supercharged engines, no seatbelts, no roll bars, and points awarded to the Top 5 (8–6–4–3–2) plus 1 point for Fastest Lap (best 4 of 7 rounds counted).",
    summaryKo:
      "실버스톤에서 막을 올린 F1 초대 규정은 4.5L 자연흡기 또는 1.5L 슈퍼차저 엔진을 허용했으며, 안전벨트·롤바 규정이 없었습니다. 포인트는 1~5위(8–6–4–3–2점) + 패스티스트 랩 1점(7전 중 상위 4전 합산)으로 부여되었습니다.",
    afterEn: "4.5L NA / 1.5L Supercharged · Top 5 (8–2) + 1 FL",
    afterKo: "4.5L 자연흡기 / 1.5L 슈퍼차저 · 1~5위(8–2점) + FL 1점",
  },
];

export const ENGINE_EVOLUTION_SPECS: EngineEraSpec[] = [
  {
    id: "eng-1950",
    period: "1950–1951",
    architectureEn: "NA / Supercharged (L8, V12)",
    architectureKo: "자연흡기 / 슈퍼차저 (직렬 8 · V12)",
    displacement: "4.5L NA / 1.5L SC",
    peakOutput: "~425 hp",
    hybridSharePct: 0,
    highlightEn: "Alfa Romeo 158/159 1.5L supercharged dominance",
    highlightKo: "알파 로메오 158/159 1.5L 슈퍼차저 독주",
  },
  {
    id: "eng-1954",
    period: "1954–1960",
    architectureEn: "Naturally Aspirated (L4, L6, L8, V8)",
    architectureKo: "자연흡기 (L4 · L6 · L8 · V8)",
    displacement: "2.5L NA",
    peakOutput: "~290 hp",
    hybridSharePct: 0,
    highlightEn: "Mercedes W196 desmodromic valves & Cooper mid-engine shift",
    highlightKo: "메르세데스 W196 · 쿠퍼 미드십 혁명",
  },
  {
    id: "eng-1961",
    period: "1961–1965",
    architectureEn: "Compact Naturally Aspirated (V6, V8, Flat-12)",
    architectureKo: "소형 자연흡기 (V6 · V8 · 수평대향 12)",
    displacement: "1.5L NA",
    peakOutput: "~220 hp",
    hybridSharePct: 0,
    highlightEn: "Lightweight 450 kg chassis focus; Jim Clark & Lotus",
    highlightKo: "450kg 초경량 섀시 경쟁 · 짐 클라크와 로터스",
  },
  {
    id: "eng-1966",
    period: "1966–1986",
    architectureEn: "3.0L NA (Cosworth DFV) vs 1.5L Turbo",
    architectureKo: "3.0L 자연흡기(코스워스 DFV) vs 1.5L 터보",
    displacement: "3.0L NA / 1.5L Turbo",
    peakOutput: "450 → 1,400 hp",
    hybridSharePct: 0,
    highlightEn: "Renault debuts turbo (1977); qualifying turbos exceed 1,300+ hp",
    highlightKo: "1977년 르노 터보 첫 투입 · 예선 최대 1,400마력 괴물 시대",
  },
  {
    id: "eng-1989",
    period: "1989–1994",
    architectureEn: "Naturally Aspirated (V8, V10, V12)",
    architectureKo: "자연흡기 전용 (V8 · V10 · V12)",
    displacement: "3.5L NA",
    peakOutput: "~750–830 hp",
    hybridSharePct: 0,
    highlightEn: "Turbos banned; Honda V10/V12 & Renault V10 supremacy",
    highlightKo: "터보 전면 금지 · 혼다/르노 V10·V12 각축전",
  },
  {
    id: "eng-1995",
    period: "1995–2005",
    architectureEn: "High-Revving V10 (Mandatory from 2000)",
    architectureKo: "초고회전 V10 (2000년부터 10기통 의무화)",
    displacement: "3.0L V10",
    peakOutput: "~950 hp (19,000+ RPM)",
    hybridSharePct: 0,
    highlightEn: "Golden acoustic era; Ferrari & Schumacher five-in-a-row",
    highlightKo: "19,000+ RPM 전설의 사운드 · 페라리·슈마허 5연패",
  },
  {
    id: "eng-2006",
    period: "2006–2013",
    architectureEn: "90° V8 + 60 kW KERS (2009, 2011–13)",
    architectureKo: "90° V8 + 60 kW KERS (초기 하이브리드)",
    displacement: "2.4L V8",
    peakOutput: "~750 + 80 hp",
    hybridSharePct: 10,
    highlightEn: "Rev-limited to 18,000 RPM; first electrical KERS boost",
    highlightKo: "18,000 RPM 제한 · 최초 전기 회생장치 KERS 도입",
  },
  {
    id: "eng-2014",
    period: "2014–2025",
    architectureEn: "V6 Turbo-Hybrid (ICE + MGU-K 120 kW + MGU-H)",
    architectureKo: "V6 터보-하이브리드 (ICE + MGU-K 120 kW + MGU-H)",
    displacement: "1.6L V6 Turbo",
    peakOutput: "~1,000 hp",
    hybridSharePct: 18,
    highlightEn: "Over 50% thermal efficiency; 100 kg/hr fuel flow limit",
    highlightKo: "열효율 50% 돌파 · 연료 유량 100 kg/h 제한",
  },
  {
    id: "eng-2026",
    period: "2026–Present",
    architectureEn: "50/50 V6 Hybrid (ICE + MGU-K 350 kW, No MGU-H)",
    architectureKo: "50:50 V6 하이브리드 (MGU-K 350 kW · MGU-H 폐지)",
    displacement: "1.6L V6 Turbo",
    peakOutput: "~1,000+ hp (50/50)",
    hybridSharePct: 48,
    highlightEn: "MGU-K tripled to 350 kW · 100% sustainable fuel · Override Mode",
    highlightKo: "MGU-K 3배 증강(350 kW) · 100% 지속가능 연료 · 오버라이드 모드",
  },
];

export const POINTS_EVOLUTION_SPECS: PointsEraSpec[] = [
  {
    id: "pts-1950",
    period: "1950–1959",
    scale: "8 – 6 – 4 – 3 – 2",
    scoringPositions: 5,
    fastestLapEn: "+1 pt (any finisher)",
    fastestLapKo: "+1점 (완주자)",
    notesEn: "Only best 4–5 results counted; shared drives split points; WCC added in 1958.",
    notesKo: "상위 4~5경기만 합산(드롭 스코어), 차량 공유 시 점수 분배, 1958년 WCC 신설",
  },
  {
    id: "pts-1960",
    period: "1960",
    scale: "8 – 6 – 4 – 3 – 2 – 1",
    scoringPositions: 6,
    fastestLapEn: "Removed",
    fastestLapKo: "폐지",
    notesEn: "6th place added; fastest lap point dropped for the next 59 years.",
    notesKo: "6위까지 점수 확대, 패스티스트 랩 보너스 폐지",
  },
  {
    id: "pts-1961",
    period: "1961–1990",
    scale: "9 – 6 – 4 – 3 – 2 – 1",
    scoringPositions: 6,
    fastestLapEn: "None",
    fastestLapKo: "없음",
    notesEn: "Winner bumped to 9 pts; dropped-score rule persisted (e.g., best 11 of 16 in 1988).",
    notesKo: "우승 9점 상향 · 드롭 스코어 유지 (1988년 16전 중 상위 11전 합산 등)",
  },
  {
    id: "pts-1991",
    period: "1991–2002",
    scale: "10 – 6 – 4 – 3 – 2 – 1",
    scoringPositions: 6,
    fastestLapEn: "None",
    fastestLapKo: "없음",
    notesEn: "Winner raised to 10 pts; drop-score system abolished (all races count).",
    notesKo: "우승 10점 상향 · 드롭 스코어 완전 폐지(전 경기 합산)",
  },
  {
    id: "pts-2003",
    period: "2003–2009",
    scale: "10 – 8 – 6 – 5 – 4 – 3 – 2 – 1",
    scoringPositions: 8,
    fastestLapEn: "None",
    fastestLapKo: "없음",
    notesEn: "Expanded to Top 8 to reward higher modern car reliability.",
    notesKo: "차량 신뢰도 향상에 따라 Top 8으로 포인트권 확대",
  },
  {
    id: "pts-2010",
    period: "2010–2018",
    scale: "25 – 18 – 15 – 12 – 10 – 8 – 6 – 4 – 2 – 1",
    scoringPositions: 10,
    fastestLapEn: "None",
    fastestLapKo: "없음",
    notesEn: "Modern 25-point Top 10 scale introduced (2014 Abu Dhabi featured one-off double points).",
    notesKo: "현대 25점제(Top 10) 도입 (2014 아부다비 1회성 더블 포인트)",
  },
  {
    id: "pts-2019",
    period: "2019–2024",
    scale: "25 – 18 – 15 – 12 – 10 – 8 – 6 – 4 – 2 – 1",
    scoringPositions: 10,
    fastestLapEn: "+1 pt (Top 10 only)",
    fastestLapKo: "+1점 (Top 10 한정)",
    notesEn: "Fastest lap bonus revived; Sprint races added (2021: Top 3, 2022+: Top 8 8–1).",
    notesKo: "패스티스트 랩 부활 · 스프린트 도입 (2021 Top 3 → 2022+ Top 8 8~1점)",
  },
  {
    id: "pts-2025",
    period: "2025–2026",
    scale: "25 – 18 – 15 – 12 – 10 – 8 – 6 – 4 – 2 – 1",
    scoringPositions: 10,
    fastestLapEn: "Removed (2025+)",
    fastestLapKo: "폐지 (2025~)",
    notesEn: "Fastest lap point abolished; Sprint awards Top 8 (8–7–6–5–4–3–2–1).",
    notesKo: "패스티스트 랩 보너스 폐지 · 스프린트 Top 8 (8–7–6–5–4–3–2–1) 유지",
  },
];

export const SPEC_2026_COMPARISONS: Spec2026Comparison[] = [
  {
    id: "cmp-weight",
    category: "aero",
    metricEn: "Minimum Car Weight",
    metricKo: "차량 최소 중량",
    prev2025En: "800 kg",
    prev2025Ko: "800 kg",
    next2026En: "768 kg",
    next2026Ko: "768 kg",
    deltaBadge: "-32 kg",
  },
  {
    id: "cmp-wheelbase",
    category: "aero",
    metricEn: "Maximum Wheelbase",
    metricKo: "최대 휠베이스 (축거)",
    prev2025En: "3,600 mm",
    prev2025Ko: "3,600 mm",
    next2026En: "3,400 mm",
    next2026Ko: "3,400 mm",
    deltaBadge: "-200 mm",
  },
  {
    id: "cmp-width",
    category: "aero",
    metricEn: "Overall Car Width",
    metricKo: "차량 전폭",
    prev2025En: "2,000 mm",
    prev2025Ko: "2,000 mm",
    next2026En: "1,900 mm",
    next2026Ko: "1,900 mm",
    deltaBadge: "-100 mm",
  },
  {
    id: "cmp-mguk",
    category: "powerUnit",
    metricEn: "MGU-K Electrical Power",
    metricKo: "MGU-K 전기 모터 출력",
    prev2025En: "120 kW (~160 hp)",
    prev2025Ko: "120 kW (약 160마력)",
    next2026En: "350 kW (~470 hp)",
    next2026Ko: "350 kW (약 470마력)",
    deltaBadge: "+192%",
  },
  {
    id: "cmp-mguh",
    category: "powerUnit",
    metricEn: "MGU-H Heat Recovery",
    metricKo: "MGU-H 열에너지 회생장치",
    prev2025En: "Mandatory",
    prev2025Ko: "탑재 (고비용·복잡)",
    next2026En: "Removed",
    next2026Ko: "완전 폐지",
    deltaBadge: "SCRAPPED",
  },
  {
    id: "cmp-split",
    category: "powerUnit",
    metricEn: "ICE vs Electric Power Split",
    metricKo: "내연기관 : 전기 출력 비율",
    prev2025En: "~80% ICE / 20% Electric",
    prev2025Ko: "약 80% 내연 / 20% 전기",
    next2026En: "~50% ICE / 50% Electric",
    next2026Ko: "약 50% 내연 / 50% 전기",
    deltaBadge: "50 / 50",
  },
  {
    id: "cmp-overtake",
    category: "aero",
    metricEn: "Drag Reduction & Overtaking",
    metricKo: "공력 가변 & 추월 보조",
    prev2025En: "Rear-Wing DRS Only (< 1.0s)",
    prev2025Ko: "리어윙 DRS 단독 (1초 이내)",
    next2026En: "Active Aero (X/Z Mode) + Override Mode",
    next2026Ko: "전/후 액티브 에어로(X/Z) + 전기 오버라이드",
    deltaBadge: "ACTIVE AERO",
  },
  {
    id: "cmp-fuel",
    category: "powerUnit",
    metricEn: "Fuel Specification",
    metricKo: "공식 연료 규정",
    prev2025En: "E10 (10% Bio-Ethanol)",
    prev2025Ko: "E10 (바이오 에탄올 10%)",
    next2026En: "100% Advanced Sustainable Fuel",
    next2026Ko: "100% 탄소중립 지속가능 연료",
    deltaBadge: "NET ZERO",
  },
  {
    id: "cmp-tyres",
    category: "tiresPit",
    metricEn: "18-Inch Tyre Widths",
    metricKo: "18인치 타이어 트레드 폭",
    prev2025En: "305 mm Front / 405 mm Rear",
    prev2025Ko: "전륜 305 mm / 후륜 405 mm",
    next2026En: "280 mm Front / 375 mm Rear",
    next2026Ko: "전륜 280 mm / 후륜 375 mm",
    deltaBadge: "-25 / -30 mm",
  },
  {
    id: "cmp-safety",
    category: "safety",
    metricEn: "Roll Hoop & Front Crash Spec",
    metricKo: "롤 후프 & 전면 충돌 안전 기준",
    prev2025En: "16G Roll Hoop · Single-Stage Nose",
    prev2025Ko: "16G 롤 후프 · 단일 노즈",
    next2026En: "20G Roll Hoop · Two-Stage Impact Nose",
    next2026Ko: "20G 롤 후프 · 2단계 충격 흡수 노즈",
    deltaBadge: "+25% LOAD",
  },
];
