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

export interface BroadcastGraphicTip {
  id: string;
  swatchColor: string;
  code: string;
  titleEn: string;
  titleKo: string;
  descEn: string;
  descKo: string;
}

export interface QuickFlagItem {
  id: string;
  color: string;
  secondaryColor?: string;
  nameEn: string;
  nameKo: string;
  meaningEn: string;
  meaningKo: string;
}

export interface CareerLadderStep {
  step: string;
  ageRange: string;
  color: string;
  titleEn: string;
  titleKo: string;
  descEn: string;
  descKo: string;
}

export interface PirelliRangeSpec {
  code: string;
  feelEn: string;
  feelKo: string;
  exampleEn: string;
  exampleKo: string;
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

export const PIRELLI_C_SPECTRUM: PirelliRangeSpec[] = [
  {
    code: "C1",
    feelEn: "Hardest",
    feelKo: "가장 단단함",
    exampleEn: "Silverstone · Suzuka",
    exampleKo: "실버스톤 · 스즈카",
  },
  {
    code: "C2",
    feelEn: "Hard",
    feelKo: "단단함",
    exampleEn: "Bahrain · Barcelona",
    exampleKo: "바레인 · 바르셀로나",
  },
  {
    code: "C3",
    feelEn: "Balanced",
    feelKo: "표준 중간",
    exampleEn: "Almost every circuit",
    exampleKo: "대부분 서킷 공통",
  },
  {
    code: "C4",
    feelEn: "Soft",
    feelKo: "부드러움",
    exampleEn: "Singapore · Baku",
    exampleKo: "싱가포르 · 바쿠",
  },
  {
    code: "C5",
    feelEn: "Very Soft",
    feelKo: "매우 부드러움",
    exampleEn: "Monaco · Las Vegas",
    exampleKo: "모나코 · 라스베이거스",
  },
  {
    code: "C6",
    feelEn: "Ultra Street",
    feelKo: "초저마모 시가지",
    exampleEn: "Tight street tracks",
    exampleKo: "저속 시가지 특화",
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
  {
    id: "double-stack",
    badge: "DOUBLE STACK",
    color: "#0891B2",
    titleEn: "Double Stack Pit Stop",
    titleKo: "더블 스택 (팀 2대 연속 피트인)",
    bodyEn:
      "Bringing both team cars into the single pit box back-to-back on the same lap (usually under a Safety Car). A flawless 2s stop saves both; a fumble traps the second car behind.",
    bodyKo:
      "세이프티 카 출동 시 한 팀의 머신 2대를 같은 랩에 줄지어 연속 피트인시키는 고난도 작전입니다. 앞차 교체가 1초만 지연돼도 뒤차가 그대로 손해를 봅니다.",
  },
  {
    id: "lift-coast",
    badge: "MANAGEMENT",
    color: "#16A34A",
    titleEn: "Lift & Coast (Fuel / Brake / Energy)",
    titleKo: "리프트 앤 코스트 (연료·브레이크·배터리 관리)",
    bodyEn:
      "Lifting off the throttle 50–100m before the braking zone to coast, saving fuel, cooling 1,000°C brakes, and harvesting extra MGU-K battery charge.",
    bodyKo:
      "브레이킹 포인트 50~100m 전 미리 액셀에서 발을 떼 관성 주행하는 기술로, 110kg 제한 연료·1,000℃ 브레이크 온도·전기 배터리를 동시에 관리합니다.",
  },
];

export const BROADCAST_GRAPHIC_TIPS: BroadcastGraphicTip[] = [
  {
    id: "purple-sector",
    swatchColor: "#9333EA",
    code: "PURPLE",
    titleEn: "Purple Sector / Lap",
    titleKo: "보라색 기록 (세션 전체 1위)",
    descEn:
      "The single fastest time set by ANY driver in that sector or full lap across the entire session.",
    descKo:
      "현재 세션에 참가한 22명 전체 드라이버 중 가장 빠른 기록을 세웠을 때 표시됩니다.",
  },
  {
    id: "green-sector",
    swatchColor: "#16A34A",
    code: "GREEN",
    titleEn: "Green Sector / Lap",
    titleKo: "초록색 기록 (개인 최고 기록)",
    descEn:
      "That driver's own personal best time so far in the session, though not the overall fastest.",
    descKo:
      "전체 1위는 아니지만 해당 드라이버 본인의 이번 세션 개인 최고 기록을 경신했을 때 뜹니다.",
  },
  {
    id: "yellow-sector",
    swatchColor: "#EAB308",
    code: "YELLOW",
    titleEn: "Yellow Sector",
    titleKo: "노란색 기록 (이전보다 느림)",
    descEn:
      "Slower than the driver's previous personal best—often due to traffic, tyre wear, or a mistake.",
    descKo:
      "본인의 기존 최고 기록보다 느리게 통과했을 때(트래픽, 타이어 저하, 실수 등) 표시됩니다.",
  },
  {
    id: "interval-leader",
    swatchColor: "#E10600",
    code: "INT / LDR",
    titleEn: "Interval vs Leader Gap",
    titleKo: "Interval(앞차 간격) vs Leader(1위 격차)",
    descEn:
      "Interval shows seconds to the car directly ahead (under 1.0s = overtaking/Override range). Leader shows total gap to P1.",
    descKo:
      "Interval은 바로 앞차와의 초 차이(1.0초 이내면 추월·오버라이드 사정권!), Leader는 1위와의 누적 격차입니다.",
  },
  {
    id: "t-cam",
    swatchColor: "#FACC15",
    code: "T-CAM",
    titleEn: "Black vs Neon-Yellow T-Cam",
    titleKo: "T-캠 색상으로 같은 팀 2명 구별하기",
    descEn:
      "Look at the T-shaped camera atop the airbox: one teammate runs a Black T-cam and the other runs Bright Yellow so viewers can tell identical cars apart instantly.",
    descKo:
      "차체 맨 위 T자 카메라가 한 명은 검정, 다른 한 명은 형광 노랑입니다. 똑같은 팀 머신 2대를 중계에서 1초 만에 구별하는 핵심 팁입니다.",
  },
  {
    id: "pit-out-tag",
    swatchColor: "#0891B2",
    code: "IN PIT",
    titleEn: "IN PIT / OUT / Tyre Letter",
    titleKo: "타이어 글자(S/M/H) · IN PIT · OUT",
    descEn:
      "The colored letter beside each name shows current tyres. 'IN PIT' means servicing; 'OUT' means retired (DNF).",
    descKo:
      "드라이버 이름 옆 S·M·H·I·W로 현재 장착 타이어를, IN PIT(피트 작업 중)과 OUT(리타이어)으로 차량 상태를 즉시 파악합니다.",
  },
];

export const QUICK_FLAGS: QuickFlagItem[] = [
  {
    id: "green",
    color: "#16A34A",
    nameEn: "Green Flag",
    nameKo: "그린 플래그",
    meaningEn: "Track clear—full racing speed and overtaking resumed.",
    meaningKo: "위험 해제 · 정상 레이스 속도 및 추월 허용.",
  },
  {
    id: "yellow",
    color: "#EAB308",
    nameEn: "Yellow / Double Yellow",
    nameKo: "옐로우 (싱글 / 더블)",
    meaningEn: "Hazard ahead—NO overtaking. Double yellow = be prepared to stop.",
    meaningKo: "전방 사고·위험! 추월 절대 금지. 더블 옐로우는 즉시 정차 준비.",
  },
  {
    id: "red",
    color: "#E10600",
    nameEn: "Red Flag",
    nameKo: "레드 플래그 (경기 중단)",
    meaningEn: "Session halted immediately; all cars return to pit lane (free tyre change allowed).",
    meaningKo: "대형 사고·폭우로 경기 즉시 중단. 전원 피트 복귀(타이어 무상 교체 가능).",
  },
  {
    id: "blue",
    color: "#2563EB",
    nameEn: "Blue Flag",
    nameKo: "블루 플래그 (진로 양보)",
    meaningEn: "Shown to lapped backmarkers—must let faster leaders pass within 3 flag posts.",
    meaningKo: "한 바퀴 뒤처진 차량에게 선두권이 접근 중이니 3개 포스트 내 양보하라는 지시.",
  },
  {
    id: "chequered",
    color: "#18181B",
    secondaryColor: "#F4F4F5",
    nameEn: "Chequered Flag",
    nameKo: "체커드 플래그 (완주)",
    meaningEn: "Official end of the practice, qualifying session, or Grand Prix race.",
    meaningKo: "연습·예선·결승 레이스 공식 종료 신호.",
  },
];

export const TEAM_ROLES_BREAKDOWN: GuideCardItem[] = [
  {
    id: "team-principal",
    badge: "LEADERSHIP",
    color: "#E10600",
    titleEn: "Team Principal (TP)",
    titleKo: "팀 프린시펄 (총감독)",
    bodyEn:
      "The CEO and face of the team on the pit wall—manages 800–1,000 staff, driver lineups, FIA politics, sponsors, and $135M+ budget cap priorities.",
    bodyKo:
      "800~1,000명 규모의 팀 전체를 총괄하는 CEO 겸 감독입니다. 드라이버 영입, 스폰서, FIA 규정 협상, 예산 상한제 배분을 결정합니다.",
  },
  {
    id: "race-engineer",
    badge: "RADIO VOICE",
    color: "#3671C6",
    titleEn: "Race Engineer",
    titleKo: "레이스 엔지니어 (드라이버 전담 무전)",
    bodyEn:
      "Each driver's sole radio voice during a race—translates live telemetry, tyre temps, rival gaps, and strategy calls into calm instructions at 320 km/h.",
    bodyKo:
      "드라이버 1명당 1명씩 배정되어 경기 중 유일하게 무전으로 대화하는 파트너입니다. 320km/h 주행 중 실시간 격차·타이어 온도·모드 변경을 안내합니다.",
  },
  {
    id: "chief-strategist",
    badge: "PIT WALL",
    color: "#D97706",
    titleEn: "Head of Race Strategy",
    titleKo: "수석 전략가 & 팩토리 오퍼레이션 룸",
    bodyEn:
      "Runs millions of Monte Carlo simulations with the home factory Ops Room to call exact undercut laps, Safety Car pit windows, and weather radar gambles.",
    bodyKo:
      "본사 공장의 오퍼레이션 룸과 실시간 통신하며 수백만 건의 시뮬레이션으로 언더컷 타이밍, 기상 레이더, SC 피트인 여부를 밀리초 단위로 판단합니다.",
  },
  {
    id: "pit-crew",
    badge: "20+ CREW · 2.0s",
    color: "#9333EA",
    titleEn: "Pit Crew (20+ Mechanics)",
    titleKo: "피트 크루 20명 (2초의 오케스트라)",
    bodyEn:
      "3 mechanics per wheel (1 wheel-gunner + 1 tyre-off + 1 tyre-on = 12), Front & Rear Jack operators (2+2 backups), 2 side stabilizers, front-wing adjusters, and the traffic-light release controller.",
    bodyKo:
      "바퀴당 3명(휠건 1·탈거 1·장착 1 = 12명) + 앞뒤 잭(리프트) 담당 + 차체 좌우 고정 2명 + 프론트 윙 조정 + 출차 신호 제어까지 20여 명이 2초 안에 호흡을 맞춥니다.",
  },
];

export const DRIVER_CAREER_LADDER: CareerLadderStep[] = [
  {
    step: "01",
    ageRange: "Age 5–14",
    color: "#16A34A",
    titleEn: "Karting",
    titleKo: "카트 (Karting)",
    descEn:
      "Almost every F1 driver starts in go-karts by age 6–8, learning pure racecraft, overtaking instincts, and wet-weather feel.",
    descKo:
      "현역 F1 드라이버 전원이 만 5~8세에 카트로 입문해 순수한 추월 감각, 레코드 라인, 빗길 주행 본능을 익힙니다.",
  },
  {
    step: "02",
    ageRange: "Age 15–17",
    color: "#0891B2",
    titleEn: "Formula 4 (F4)",
    titleKo: "포뮬러 4 (F4)",
    descEn:
      "First step into open-wheel single-seaters with wings and Halo—regional national championships across Europe, Asia, and the Americas.",
    descKo:
      "처음으로 윙과 헤일로가 달린 오픈휠 머신에 올라타는 입문 무대로, 이탈리아·영국·일본 등 지역 리그에서 경쟁합니다.",
  },
  {
    step: "03",
    ageRange: "Age 17–19",
    color: "#3671C6",
    titleEn: "FIA Formula 3 (F3)",
    titleKo: "FIA 포뮬러 3 (F3)",
    descEn:
      "30 identical spec cars racing on F1 Grand Prix support weekends—proves raw speed in huge packs on real F1 tracks.",
    descKo:
      "30대의 동일 스펙 머신이 실제 F1 그랑프리 서포트 레이스로 함께 투어하며 치열한 혼전 속 순수 스피드를 증명합니다.",
  },
  {
    step: "04",
    ageRange: "Age 19–22",
    color: "#D97706",
    titleEn: "FIA Formula 2 (F2)",
    titleKo: "FIA 포뮬러 2 (F2)",
    descEn:
      "Final stepping stone (~620 hp turbo, mandatory pit stops, Pirelli tyres). Winning F2 grants 40 Super Licence points—and bars returning to F2.",
    descKo:
      "F1 직전 최종 관문(620마력 터보·의무 피트스톱). F2 우승 시 슈퍼라이선스 40점을 즉시 확보하며 다시는 F2로 내려갈 수 없습니다.",
  },
  {
    step: "05",
    ageRange: "40 Pts · 18+",
    color: "#E10600",
    titleEn: "FIA Super Licence → F1",
    titleKo: "슈퍼라이선스 40점 → F1 데뷔",
    descEn:
      "Requires age 18+, 40 FIA points earned over 3 seasons, and 300 km of F1 testing. Only 22 seats exist on the entire planet.",
    descKo:
      "만 18세 이상, 최근 3년 내 FIA 포인트 40점 누적, F1 테스트 300km 주행을 통과해야 전 세계 단 22개뿐인 F1 시트에 도전할 수 있습니다.",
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
  {
    id: "carbon-brakes",
    badge: "1,000℃ · 6G",
    color: "#DC2626",
    titleEn: "Carbon-Carbon Brakes & 8-Speed Gearbox",
    titleKo: "카본 브레이크 (1,000℃) & 8단 시퀀셜 변속기",
    bodyEn:
      "Carbon discs glow red-hot up to 1,000°C to decelerate from 330→80 km/h in ~2 seconds with ~150 kg pedal force. Seamless 8-speed gearboxes shift in under 0.05s.",
    bodyKo:
      "최대 1,000℃로 달궈지는 카본 디스크가 150kg 페달 답력으로 시속 330→80km를 2초 만에 감속하며, 8단 시퀀셜 기어박스는 0.05초 미만으로 변속합니다.",
  },
  {
    id: "no-refuelling",
    badge: "NO REFUELLING",
    color: "#4F46E5",
    titleEn: "Single Fuel Load (No Pit Refuelling)",
    titleKo: "중간 재급유 금지 (단일 연료 완주)",
    bodyEn:
      "Refuelling during pit stops was banned after 2009 for safety. Every car starts heavy with all the sustainable fuel needed for 305 km and gets ~3s faster per lap as fuel burns off.",
    bodyKo:
      "2010년부터 안전상 경기 중 재급유가 금지되었습니다. 305km 완주용 연료를 출발 시 모두 싣고 달리며, 연료가 줄어 차가 가벼워질수록 후반 랩타임이 3초 이상 빨라집니다.",
  },
  {
    id: "survival-cell",
    badge: "MONOCOQUE",
    color: "#0F766E",
    titleEn: "Carbon Survival Cell & Crash Structures",
    titleKo: "카본 서바이벌 셀 (생존 캡슐)",
    bodyEn:
      "Ultra-stiff carbon-Kevlar cockpit tub surrounded by sacrificial crumple cones (nose, sidepods, rear) engineered to absorb 60–75G crashes while keeping the driver intact.",
    bodyKo:
      "초고강도 카본-케블라 콕핏 캡슐 주변에 노즈·측면·후방 충격 흡수 구조물을 배치해 60~75G 대형 충돌에서도 드라이버 생존 공간을 온전히 지켜냅니다.",
  },
];

export const DRIVER_GEAR_ITEMS: GuideCardItem[] = [
  {
    id: "fireproof-suit",
    badge: "800℃ NOMEX",
    color: "#E10600",
    titleEn: "Fireproof Suit, Underwear & Gloves",
    titleKo: "방염 노멕스 슈트 · 내의 · 글러브",
    bodyEn:
      "Multi-layer Nomex overalls, balaclava, socks, and gloves withstand 800°C flames for 20+ seconds—with built-in biometric sensors monitoring heart rate and oxygen.",
    bodyKo:
      "다중 노멕스 소재 슈트·내의·글러브가 800℃ 화염을 20초 이상 버텨내며, 글러브 내부 생체 센서가 충돌 시 심박·혈중산소를 의료팀에 실시간 전송합니다.",
  },
  {
    id: "helmet",
    badge: "1.25 KG CARBON",
    color: "#3671C6",
    titleEn: "Carbon Helmet & Zylon Visor",
    titleKo: "카본 헬멧 & 방탄 자일론 바이저",
    bodyEn:
      "Weighs just ~1.25 kg yet survives a 225 g metal projectile fired at 250 km/h. Drivers tear off clear plastic visor strips during the race to remove oil and bugs.",
    bodyKo:
      "무게 1.25kg 초경량이지만 시속 250km 금속 파편 충격을 견딥니다. 주행 중 기름·벌레가 묻으면 얇은 보호 필름(티어오프)을 한 장씩 떼어내 시야를 확보합니다.",
  },
  {
    id: "hans-device",
    badge: "NECK SAFETY",
    color: "#16A34A",
    titleEn: "HANS (Head & Neck Support)",
    titleKo: "HANS (머리·경추 보호장치)",
    bodyEn:
      "Carbon collar resting on the shoulders tethered to the helmet; prevents fatal whiplash and basilar skull fractures during high-G frontal impacts.",
    bodyKo:
      "어깨에 고정된 카본 프레임과 헬멧을 끈으로 연결해 정면 충돌 시 머리가 앞으로 과도하게 꺾이며 발생하는 치명적 경추·두개저 골절을 막습니다.",
  },
  {
    id: "driver-fitness",
    badge: "5G FITNESS",
    color: "#D97706",
    titleEn: "Extreme Fitness & Drink System",
    titleKo: "극한 체력 · 목 근력 & 드링크 튜브",
    bodyEn:
      "Cockpit heat hits 50–60°C and heart rate averages 160–180 bpm for 90 minutes. Drivers train neck muscles against 40 kg loads and sip warm electrolyte fluid via a steering-wheel button.",
    bodyKo:
      "콕핏 내부 50~60℃, 평균 심박 160~180bpm 상태로 90분을 버팁니다. 5G 횡가속도를 견디기 위해 40kg 하중 목 근력 훈련을 하며 핸들 버튼으로 전해질 음료를 섭취합니다.",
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
  ["safety-car", "race", "Safety Car (SC) / VSC", "세이프티 카 · 가상 세이프티 카", "SC physically leads the pack to bunch cars during crashes; VSC enforces a ~35% speed cut electronically without bunching.", "SC는 실제 차량이 출동해 대열을 모으며 감속, VSC는 대열 간격을 유지한 채 전자적으로 약 35% 감속시키는 제도."],
  ["standing-rolling", "race", "Standing vs Rolling Start", "스탠딩 스타트 · 롤링 스타트", "Standing start launches from stationary grid boxes; rolling start begins single-file behind the Safety Car (usually in heavy rain).", "스탠딩 스타트는 그리드 정지 상태에서 출발, 롤링 스타트는 폭우 등에서 세이프티 카 뒤로 주행 중 재출발하는 방식."],
  ["silly-season", "race", "Silly Season", "실리 시즌 (이적 시장)", "Mid-to-late summer period filled with rumours and announcements of driver transfers for next year.", "여름 휴식기 전후로 다음 시즌 드라이버 이적 루머와 계약 발표가 쏟아지는 시기."],
  ["stewards", "race", "FIA Stewards", "FIA 스튜어드 (심판위원)", "Panel of four race officials (including a former F1 driver) who investigate collisions and hand out penalties.", "전직 F1 드라이버를 포함한 4명의 심판단으로, 충돌·트랙 리미트·규정 위반을 조사하고 페널티를 결정함."],
  ["fastest-lap", "race", "Fastest Lap", "패스티스트 랩", "The single quickest race lap recorded during the Grand Prix (shown in purple on TV graphics).", "결승 레이스 중 기록된 가장 빠른 단일 랩타임(TV 중계에서 보라색 시계 아이콘으로 표시)."],
  ["box-box", "strategy", "Box, Box!", "박스, 박스! (피트인 지시)", "Engineer radio call telling the driver to enter the pit box at the end of the current lap.", "이번 랩 끝에 피트 박스로 들어오라는 레이스 엔지니어의 무전 지시 (독일어 Box에서 유래)."],
  ["stint", "strategy", "Stint", "스틴트 (주행 구간)", "The continuous block of laps a driver completes on a single set of tyres between pit stops.", "타이어 한 세트를 장착해 다음 피트스톱까지 연속으로 주행하는 구간."],
  ["undercut-term", "strategy", "Undercut", "언더컷", "Pitting earlier than a rival to gain track position using fresh-tyre pace on the out-lap.", "경쟁자보다 먼저 피트인해 새 타이어의 빠른 페이스로 순위를 뒤집는 전략."],
  ["overcut-term", "strategy", "Overcut", "오버컷", "Staying out longer than a rival who pitted, using clean air and light fuel to emerge ahead.", "상대가 먼저 피트인한 뒤 트랙에 더 남아 빠른 랩을 기록해 역전하는 전략."],
  ["double-stack-term", "strategy", "Double Stack", "더블 스택", "Pitting both cars from the same team consecutively on the very same lap.", "한 팀의 두 머신을 같은 랩에 연달아 피트인시켜 교체하는 고난도 피트 전략."],
  ["team-orders", "strategy", "Team Orders", "팀 오더 (순위 양보 지시)", "Instruction from the pit wall asking teammates to swap positions or hold station to maximize team points.", "팀 전체 포인트 극대화나 전략을 위해 같은 팀 동료 간 순위 양보 또는 추월 금지를 지시하는 것."],
  ["delta", "strategy", "Delta Time", "델타 타임", "Time difference between current pace and a reference lap (or mandatory VSC/SC minimum time).", "기준 랩타임(또는 VSC/SC 의무 감속 기준 시간) 대비 현재 빠르기 차이."],
  ["parc-ferme", "strategy", "Parc Fermé", "파크 페르메 (셋업 봉인)", "FIA 'closed park' rules freezing car setup from Qualifying until the Grand Prix start.", "예선 시작부터 결승 출발까지 차량 셋업 변경을 금지하는 FIA 봉인 규정."],
  ["out-in-flying", "strategy", "Out / Flying / In Lap", "아웃 랩 · 플라잉 랩 · 인 랩", "Out-lap leaves pits to warm tyres, Flying-lap is full-speed timed push, In-lap returns to pits.", "피트 출차 예열(아웃 랩), 전속 기록 측정(플라잉 랩), 피트 복귀(인 랩)."],
  ["lico", "strategy", "Lift & Coast (LiCo)", "리프트 앤 코스트", "Easing off the throttle before braking zones to save fuel, cool brakes, or recharge the battery.", "브레이킹 직전 미리 액셀을 떼어 연료·브레이크 열·배터리 잔량을 아끼는 주행 전략."],
  ["apex", "driving", "Apex", "에이펙스 (코너 정점)", "The innermost clipping point of a corner where the ideal racing line touches the inside kerb.", "코너 안쪽 연석에 가장 바짝 붙어 통과하는 이상적인 레이싱 라인의 정점."],
  ["slipstream", "driving", "Slipstream / Tow", "슬립스트림 (토우)", "Following closely behind a car on a straight to reduce air resistance and gain extra speed.", "직선에서 앞차 바로 뒤 저기압 영역을 따라가 공기저항을 줄여 가속하는 기술."],
  ["clean-air", "driving", "Clean Air", "클린 에어 (깨끗한 기류)", "Undisturbed airflow enjoyed by a car running in front with no traffic ahead—best for downforce and cooling.", "앞차 방해 없이 맑은 공기를 그대로 받아 최대 다운포스와 냉각 효율을 얻는 선두 주행 상태."],
  ["dirty-air", "driving", "Dirty Air", "더티 에어 (후방 난기류)", "Turbulent wake left by the car ahead that reduces front downforce and overheats tyres in corners.", "앞차가 남긴 거친 난기류로, 뒤차의 코너링 다운포스를 떨어뜨리고 타이어를 과열시킴."],
  ["divebomb", "driving", "Divebomb", "다이브밤 (늦은 브레이킹 추월)", "Braking much later than the car ahead from far back to lunge up the inside of a corner.", "먼 거리에서 극단적으로 늦게 브레이크를 밟아 앞차의 코너 안쪽으로 과감히 파고드는 추월."],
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
  ["brake-bias", "tech", "Brake Bias", "브레이크 밸런스 (바이어스)", "Front-to-rear braking force split adjusted corner-by-corner from the steering wheel to prevent lock-ups.", "앞·뒤 바퀴 제동력 배분 비율로, 드라이버가 코너마다 핸들로 조절해 타이어 잠김을 방지함."],
  ["t-cam-term", "tech", "T-Cam", "T-캠 (상단 온보드 카메라)", "T-shaped broadcast camera mounted above the airbox—black on one team car and neon yellow on the teammate's.", "에어박스 위 T자 중계 카메라. 같은 팀 두 드라이버를 검정·형광노랑 색으로 구분하게 해줌."],
  ["works-customer", "tech", "Works vs Customer Team", "워크스 팀 · 커스터머 팀", "Works (factory) teams build their own engine and chassis; Customer teams purchase power units from another manufacturer.", "자체 엔진과 섀시를 모두 만드는 팩토리 팀(워크스)과 타사 엔진을 공급받는 팀(커스터머)의 구분."],
  ["cost-cap", "tech", "Cost Cap", "예산 상한제 (코스트 캡)", "Annual FIA spending limit restricting team budgets so smaller teams can compete fairly with giants.", "강팀의 무제한 지출을 막고 중하위권 팀과 공정하게 경쟁하도록 정한 FIA 연간 지출 상한 규정."],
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
