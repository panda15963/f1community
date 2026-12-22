export type GuideGlossaryCategory = "race" | "strategy" | "driving" | "tech";

export interface F1KeyMetric {
  id: string;
  color: string;
  labelEn: string;
  labelKo: string;
  value: string;
  subEn: string;
  subKo: string;
}

export interface PirelliTyreSpec {
  id: string;
  code: string;
  ringColor: string;
  nameEn: string;
  nameKo: string;
  surfaceEn: string;
  surfaceKo: string;
  gripLevel: number; // 1-5
  durabilityLevel: number; // 1-5
  summaryEn: string;
  summaryKo: string;
}

export interface GuideCardItem {
  id: string;
  badge: string;
  color: string;
  titleEn: string;
  titleKo: string;
  bodyEn: string;
  bodyKo: string;
}

export interface GlossaryTerm {
  id: string;
  category: GuideGlossaryCategory;
  termEn: string;
  termKo: string;
  descEn: string;
  descKo: string;
}

export const F1_KEY_METRICS: F1KeyMetric[] = [
  {
    id: "top-speed",
    color: "#E10600",
    labelEn: "TOP SPEED",
    labelKo: "최고 속도",
    value: "350+ km/h",
    subEn: "Over 370 km/h with tow at Monza / Baku",
    subKo: "몬자·바쿠 직선 슬립스트림 시 360~370 km/h",
  },
  {
    id: "accel",
    color: "#D97706",
    labelEn: "0 → 100 KM/H",
    labelKo: "제로백 가속",
    value: "~2.6 s",
    subEn: "0→200 km/h in under 5 seconds",
    subKo: "0→200 km/h 도달 5초 미만",
  },
  {
    id: "gforce",
    color: "#3671C6",
    labelEn: "CORNERING & BRAKING",
    labelKo: "코너링 · 제동 G",
    value: "5 – 6 G",
    subEn: "Drivers lose 2–3 kg in sweat per Grand Prix",
    subKo: "한 경기당 체중 2~3kg 감소하는 극한 체력",
  },
  {
    id: "pitstop",
    color: "#9333EA",
    labelEn: "PIT STOP",
    labelKo: "4바퀴 피트스톱",
    value: "~2.0 s",
    subEn: "20+ mechanics swap all 4 tyres in ~2 seconds",
    subKo: "20여 명의 크루가 2초 만에 타이어 4개 교체",
  },
  {
    id: "weight",
    color: "#0891B2",
    labelEn: "2026 MIN WEIGHT",
    labelKo: "2026 최소 중량",
    value: "768 kg",
    subEn: "Including driver · 32 kg lighter than 2025",
    subKo: "드라이버 포함 · 2025 대비 32kg 경량화",
  },
  {
    id: "grid",
    color: "#16A34A",
    labelEn: "2026 GRID",
    labelKo: "2026 참가 규모",
    value: "11 Teams · 22",
    subEn: "24 Grands Prix across 5 continents",
    subKo: "11개 팀 22명 드라이버 · 5대륙 24라운드",
  },
];

export const PIRELLI_TYRE_COMPOUNDS: PirelliTyreSpec[] = [
  {
    id: "soft",
    code: "S",
    ringColor: "#E10600",
    nameEn: "Soft",
    nameKo: "소프트 (Soft)",
    surfaceEn: "Dry Slick",
    surfaceKo: "마른 노면 (슬릭)",
    gripLevel: 5,
    durabilityLevel: 1,
    summaryEn:
      "Fastest warm-up and peak grip for qualifying laps and short sprints, but degrades quickly over long stints.",
    summaryKo:
      "예열이 가장 빠르고 접지력이 최강이라 예선 어택·단거리 스틴트에 최적이나 마모가 가장 빠릅니다.",
  },
  {
    id: "medium",
    code: "M",
    ringColor: "#F5C518",
    nameEn: "Medium",
    nameKo: "미디엄 (Medium)",
    surfaceEn: "Dry Slick",
    surfaceKo: "마른 노면 (슬릭)",
    gripLevel: 3,
    durabilityLevel: 3,
    summaryEn:
      "The all-rounder balancing pace and tyre life—most popular starting compound on Grand Prix Sundays.",
    summaryKo:
      "속도와 수명의 균형이 뛰어난 만능 타이어로, 일요일 결승 레이스 스타트에서 가장 널리 쓰입니다.",
  },
  {
    id: "hard",
    code: "H",
    ringColor: "#E4E4E7",
    nameEn: "Hard",
    nameKo: "하드 (Hard)",
    surfaceEn: "Dry Slick",
    surfaceKo: "마른 노면 (슬릭)",
    gripLevel: 2,
    durabilityLevel: 5,
    summaryEn:
      "Slowest to warm up with lower peak grip, but built to survive 30–40+ laps on high-abrasion circuits.",
    summaryKo:
      "예열에 시간이 걸리고 초기 그립은 낮지만, 내구성이 최강이라 30~40랩 이상 장기 주행에 필수입니다.",
  },
  {
    id: "inter",
    code: "I",
    ringColor: "#16A34A",
    nameEn: "Intermediate",
    nameKo: "인터미디어트 (Inter)",
    surfaceEn: "Light Rain / Damp",
    surfaceKo: "젖은 노면 · 약한 비",
    gripLevel: 4,
    durabilityLevel: 3,
    summaryEn:
      "Grooved tread disperses ~30 L/sec of water at 300 km/h. Used on drying tracks and light-to-moderate rain.",
    summaryKo:
      "시속 300km에서 초당 약 30L의 물을 배출합니다. 약한 비나 비 온 뒤 말라가는 트랙의 핵심 타이어입니다.",
  },
  {
    id: "wet",
    code: "W",
    ringColor: "#2563EB",
    nameEn: "Full Wet",
    nameKo: "풀 웨트 (Wet)",
    surfaceEn: "Heavy Rain",
    surfaceKo: "폭우 · 물웅덩이",
    gripLevel: 3,
    durabilityLevel: 4,
    summaryEn:
      "Deep grooves clear ~85 L/sec at 300 km/h to fight aquaplaning in heavy downpours.",
    summaryKo:
      "깊은 배수 홈으로 시속 300km에서 초당 약 85L를 배수해 폭우 속 수막현상(아쿠아플래닝)을 방지합니다.",
  },
];

export const PIT_STRATEGY_CONCEPTS: GuideCardItem[] = [
  {
    id: "undercut",
    badge: "UNDERCUT",
    color: "#E10600",
    titleEn: "Undercut (Pit Early)",
    titleKo: "언더컷 (먼저 피트인)",
    bodyEn:
      "Pitting 1–2 laps BEFORE the car ahead to get fresh, faster tyres and post blistering out-laps—jumping ahead when the rival pits next lap.",
    bodyKo:
      "앞차보다 1~2랩 먼저 피트인해 새 타이어로 압도적인 랩타임을 찍은 뒤, 다음 랩에 앞차가 피트인할 때 순위를 역전하는 가장 대표적인 전략입니다.",
  },
  {
    id: "overcut",
    badge: "OVERCUT",
    color: "#3671C6",
    titleEn: "Overcut (Stay Out Longer)",
    titleKo: "오버컷 (늦게 피트인)",
    bodyEn:
      "Staying out on lighter fuel in clean air while the rival gets stuck in traffic or struggles to warm up fresh hard tyres—effective at Monaco or low-deg tracks.",
    bodyKo:
      "상대가 먼저 피트인해 트래픽에 갇히거나 새 타이어 예열에 애먹는 사이, 가벼운 연료로 트랙에 더 남아 빠른 랩을 찍고 역전하는 전략입니다.",
  },
  {
    id: "free-stop",
    badge: "SC / VSC",
    color: "#D97706",
    titleEn: "Safety Car 'Free' Pit Stop",
    titleKo: "SC / VSC '공짜 피트스톱'",
    bodyEn:
      "Because all cars slow by ~35–40% under VSC or Safety Car, pitting costs ~11–13s instead of ~22–25s—often deciding race wins.",
    bodyKo:
      "세이프티 카·VSC 시 트랙 전체가 감속하므로 평소 22~25초 걸리는 피트 손실이 절반(약 11~13초)으로 줄어 우승 향방을 뒤집는 핵심 변수입니다.",
  },
  {
    id: "tyre-cliff",
    badge: "DEGRADATION",
    color: "#9333EA",
    titleEn: "Tyre Cliff & Thermal Deg",
    titleKo: "타이어 클리프 (급격한 성능 저하)",
    bodyEn:
      "When rubber wears down to the carcass or overheats, lap times suddenly drop by 2–3 seconds per lap—known as 'falling off the cliff'.",
    bodyKo:
      "고무층이 한계에 도달하거나 과열되면 랩타임이 갑자기 랩당 2~3초씩 뚝 떨어지는 현상(클리프)이 발생해 즉각 피트인이 필요합니다.",
  },
];

export const CAR_ANATOMY_PARTS: GuideCardItem[] = [
  {
    id: "front-wing",
    badge: "AERO · FRONT",
    color: "#3671C6",
    titleEn: "Front Wing & Nose",
    titleKo: "프론트 윙 & 노즈콘",
    bodyEn:
      "First part to meet clean air: generates front-end grip for turn-in and directs airflow cleanly around the front tyres toward the floor.",
    bodyKo:
      "주행풍을 가장 먼저 만나 앞바퀴 접지력을 만들고, 공기를 차체 하부 플로어와 사이드포드로 매끄럽게 유도하는 공력의 출발점입니다.",
  },
  {
    id: "halo",
    badge: "SAFETY",
    color: "#16A34A",
    titleEn: "Titanium Halo Cockpit Shield",
    titleKo: "티타늄 헤일로 (Halo)",
    bodyEn:
      "7 kg Grade-5 titanium structure rated for ~12 tonnes of load—protects the driver's head from airborne cars, tyres, and barriers.",
    bodyKo:
      "약 12톤 하중을 견디는 티타늄 보호 구조물로, 전복·파편·타이어 충돌로부터 드라이버 머리를 지키는 현대 F1 안전의 상징입니다.",
  },
  {
    id: "floor-diffuser",
    badge: "DOWNFORCE",
    color: "#E10600",
    titleEn: "Underfloor & Rear Diffuser",
    titleKo: "언더플로어 & 리어 디퓨저",
    bodyEn:
      "Produces over half of the car's total downforce by accelerating air beneath the chassis, creating low-pressure suction that glues the car to corners.",
    bodyKo:
      "차체 하부 공기를 가속·팽창시켜 저압 흡착력(다운포스)을 생성합니다. F1 전체 다운포스의 절반 이상을 담당하는 핵심 부위입니다.",
  },
  {
    id: "active-aero",
    badge: "2026 ACTIVE AERO",
    color: "#D97706",
    titleEn: "Movable Wings (X / Z-Mode)",
    titleKo: "2026 액티브 에어로 (X/Z 모드)",
    bodyEn:
      "Both front and rear wings dynamically switch between Z-Mode (high downforce for corners) and X-Mode (flat low-drag for straights).",
    bodyKo:
      "2026년부터 전·후 윙이 코너용 고다운포스(Z-모드)와 직선용 저저항(X-모드)으로 실시간 전환되어 최고속도와 효율을 동시에 잡습니다.",
  },
  {
    id: "power-unit",
    badge: "50:50 HYBRID",
    color: "#9333EA",
    titleEn: "1.6L V6 Turbo + 350 kW MGU-K",
    titleKo: "50:50 하이브리드 파워유닛",
    bodyEn:
      "Combines a 1.6L V6 turbo running 100% sustainable fuel with a 350 kW electric motor harvesting braking energy—plus electrical Override Mode for overtaking.",
    bodyKo:
      "100% 지속가능 연료 V6 터보 엔진과 제동 에너지를 회생하는 350kW 전기모터가 50:50으로 결합되며, 추격 시 전기 부스트(오버라이드 모드)를 제공합니다.",
  },
  {
    id: "steering-wheel",
    badge: "COCKPIT BRAIN",
    color: "#0891B2",
    titleEn: "Steering Wheel (20+ Controls)",
    titleKo: "F1 스티어링 휠 (20개+ 조작계)",
    bodyEn:
      "Controls gear shifts (paddles), pit-lane speed limiter, team radio, brake bias (front/rear), differential, battery deployment, and drink pump at 300 km/h.",
    bodyKo:
      "시속 300km 주행 중 기어 패들, 피트 속도 제한기(PIT), 팀 무전(RADIO), 브레이크 밸런스, 디퍼렌셜, 배터리 전개, 음료 펌프까지 모두 손가락으로 제어합니다.",
  },
];

type RawGlossary = readonly [
  id: string,
  category: GuideGlossaryCategory,
  termEn: string,
  termKo: string,
  descEn: string,
  descKo: string,
];

const RAW_GLOSSARY: readonly RawGlossary[] = [
  ["pole", "race", "Pole Position", "폴 포지션", "1st place on the starting grid, earned by setting the fastest lap in Q3 qualifying.", "예선 Q3에서 가장 빠른 랩타임을 기록해 결승 레이스 1번 그리드에서 출발하는 자리."],
  ["podium", "race", "Podium", "포디움 (시상대)", "Finishing in the top 3 (1st, 2nd, or 3rd) and standing on the post-race trophy stage.", "결승 레이스 1·2·3위로 완주해 시상대에 올라 트로피와 샴페인 세리머니를 하는 것."],
  ["grand-slam", "race", "Grand Slam (Chelem)", "그랜드 슬램", "Winning a race from pole position while leading every single lap and setting the fastest lap.", "폴 포지션·전 랩 선두·패스티스트 랩·우승을 한 경기에서 모두 달성하는 대기록."],
  ["lights-out", "race", "Lights Out", "라이츠 아웃", "Five red gantry lights illuminate one by one; the moment all five switch off, the race starts.", "스타트 신호등 빨간 불 5개가 차례로 켜진 뒤 한꺼번에 꺼지며 레이스가 시작되는 순간."],
  ["formation-lap", "race", "Formation Lap", "포메이션 랩", "One warm-up lap before the standing start to bring tyres, brakes, and clutch up to temperature.", "결승 출발 직전 타이어·브레이크·클러치 온도를 올리기 위해 대열을 이뤄 한 바퀴 도는 랩."],
  ["dnf-dns-dsq", "race", "DNF / DNS / DSQ", "DNF · DNS · DSQ", "Did Not Finish (retired), Did Not Start, and Disqualified (excluded for rule breach).", "DNF(리타이어·미완주), DNS(결승 미출발), DSQ(규정 위반으로 실격)."],
  ["backmarker", "race", "Backmarker", "백마커 (하위권 랩다운 차량)", "Slower cars running at the rear that are shown Blue Flags to yield to leaders lapping them.", "선두권에 1바퀴 이상 뒤처져 블루 플래그를 받고 진로를 양보해야 하는 하위권 차량."],
  ["box-box", "strategy", "Box, Box!", "박스, 박스! (피트인 지시)", "Engineer radio call telling the driver to enter the pit box at the end of the current lap.", "이번 랩 끝에 피트 박스로 들어오라는 레이스 엔지니어의 무전 지시 (독일어 Box에서 유래)."],
  ["stint", "strategy", "Stint", "스틴트 (주행 구간)", "The continuous block of laps a driver completes on a single set of tyres between pit stops.", "타이어 한 세트를 장착해 다음 피트스톱까지 연속으로 주행하는 구간."],
  ["undercut-term", "strategy", "Undercut", "언더컷", "Pitting earlier than a rival to gain track position using fresh-tyre pace on the out-lap.", "경쟁자보다 먼저 피트인해 새 타이어의 빠른 페이스로 순위를 뒤집는 전략."],
  ["overcut-term", "strategy", "Overcut", "오버컷", "Staying out longer than a rival who pitted, using clean air and light fuel to emerge ahead.", "상대가 먼저 피트인한 뒤 트랙에 더 남아 빠른 랩을 기록해 역전하는 전략."],
  ["delta", "strategy", "Delta Time", "델타 타임", "Time difference between current pace and a reference lap (or mandatory VSC/SC minimum time).", "기준 랩타임(또는 VSC/SC 의무 감속 기준 시간) 대비 현재 빠르기 차이."],
  ["parc-ferme", "strategy", "Parc Fermé", "파크 페르메 (셋업 봉인)", "FIA 'closed park' rules freezing car setup from Qualifying until the Grand Prix start.", "예선 시작부터 결승 출발까지 차량 셋업 변경을 금지하는 FIA 봉인 규정."],
  ["out-in-flying", "strategy", "Out / Flying / In Lap", "아웃 랩 · 플라잉 랩 · 인 랩", "Out-lap leaves pits to warm tyres, Flying-lap is full-speed timed push, In-lap returns to pits.", "피트 출차 예열(아웃 랩), 전속 기록 측정(플라잉 랩), 피트 복귀(인 랩)."],
  ["apex", "driving", "Apex", "에이펙스 (코너 정점)", "The innermost clipping point of a corner where the ideal racing line touches the inside kerb.", "코너 안쪽 연석에 가장 바짝 붙어 통과하는 이상적인 레이싱 라인의 정점."],
  ["slipstream", "driving", "Slipstream / Tow", "슬립스트림 (토우)", "Following closely behind a car on a straight to reduce air resistance and gain extra speed.", "직선에서 앞차 바로 뒤 저기압 영역을 따라가 공기저항을 줄여 가속하는 기술."],
  ["dirty-air", "driving", "Dirty Air", "더티 에어 (후방 난기류)", "Turbulent wake left by the car ahead that reduces front downforce and overheats tyres in corners.", "앞차가 남긴 거친 난기류로, 뒤차의 코너링 다운포스를 떨어뜨리고 타이어를 과열시킴."],
  ["lockup", "driving", "Lock-Up", "락업 (타이어 잠김)", "Braking too hard so a wheel stops rotating and slides, creating smoke and a flat-spot vibration.", "급제동 시 바퀴가 회전을 멈추고 미끄러져 연기가 나고 타이어 한쪽이 평평하게 깎이는 현상."],
  ["under-oversteer", "driving", "Understeer / Oversteer", "언더스티어 · 오버스티어", "Understeer: nose pushes wide (front lacks grip). Oversteer: rear steps out (tail slides).", "언더스티어(앞바퀴 그립 부족으로 코너 바깥으로 밀림), 오버스티어(뒷바퀴가 미끄러지며 스핀 위험)."],
  ["track-limits", "driving", "Track Limits", "트랙 리미트", "White lines marking circuit boundaries; all four wheels crossing outside triggers lap deletion or 5s penalty (4th strike).", "트랙 경계 흰 선 밖으로 네 바퀴가 모두 나가는 반칙 (예선 랩 삭제, 결승 4회 누적 시 5초 페널티)."],
  ["marbles", "driving", "Marbles", "마블 (고무 찌꺼기)", "Small rubber pellets shed off tyres onto the offline track edge—extremely slippery if driven over.", "타이어 마모로 레코드 라인 바깥에 쌓인 고무 조각들로, 밟으면 접지력이 급격히 떨어짐."],
  ["kerb", "driving", "Kerb (Curb)", "연석 (커브)", "Painted concrete strips bordering corners that drivers ride to straighten the racing line.", "코너 안팎 경계에 칠해진 요철 구조물로, 드라이버가 코너를 짧게 공략할 때 밟고 지나감."],
  ["downforce", "tech", "Downforce", "다운포스", "Aerodynamic vertical force pushing the car into the asphalt, enabling extreme cornering speeds.", "공기 흐름으로 차체를 노면에 강하게 눌러 고속 코너링 접지력을 만들어내는 힘."],
  ["override-mode", "tech", "Override Mode (2026)", "오버라이드 모드 (2026)", "Replaces DRS from 2026: gives a trailing car within 1s extra electrical power (350 kW up to 337 km/h) to overtake.", "2026년 DRS를 대체한 추월 시스템. 앞차와 1초 이내 시 추가 전기 출력으로 고속 추월 지원."],
  ["active-aero", "tech", "Active Aero (X / Z Mode)", "액티브 에어로 (X/Z 모드)", "2026 movable front and rear wing angles switching between cornering grip (Z) and straight-line speed (X).", "코너용 고다운포스(Z)와 직선용 저저항(X)으로 전·후 윙 각도를 전환하는 2026 가변 공력."],
  ["porpoising", "tech", "Porpoising", "포포이징 (바운싱)", "High-speed vertical bouncing caused by ground-effect underfloor airflow repeatedly stalling and reattaching.", "고속 주행 시 차체 하부 그라운드 이펙트 기류가 끊겼다 붙기를 반복하며 차가 상하로 튀는 현상."],
  ["graining", "tech", "Graining & Blistering", "그레이닝 · 블리스터링", "Graining: cold tyres tear surface rubber. Blistering: internal overheating causes rubber bubbles to burst.", "그레이닝(저온 주행 시 표면 찢김), 블리스터링(내부 과열로 고무에 물집이 생겨 터지는 손상)."],
  ["ers", "tech", "ERS / MGU-K", "ERS · MGU-K (에너지 회생)", "Energy Recovery System capturing kinetic braking energy into the battery for electric horsepower.", "제동 시 버려지는 운동에너지를 전기로 회생·저장해 가속 출력으로 쓰는 하이브리드 시스템."],
];

export const F1_GLOSSARY_TERMS: GlossaryTerm[] = RAW_GLOSSARY.map(
  ([id, category, termEn, termKo, descEn, descKo]) => ({
    id,
    category,
    termEn,
    termKo,
    descEn,
    descKo,
  })
);
