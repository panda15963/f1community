import type {
  AtrAllocationRow,
  BannedInnovationItem,
  F1FlagRule,
  F1PenaltyRule,
  PuComponentAllocation,
  ShortenedRacePointsRule,
} from "../types/regulation";

export const F1_FLAG_RULES: F1FlagRule[] = [
  {
    id: "flag-green",
    nameEn: "Green Flag",
    nameKo: "그린 플래그 (녹색기)",
    pattern: "green",
    meaningEn: "Track is completely clear ahead.",
    meaningKo: "전방 트랙의 위험 상황이 해제되어 정상 주행 가능.",
    driverActionEn: "Full racing speed and overtaking permitted again.",
    driverActionKo: "전속 주행 및 추월 재개 허용.",
  },
  {
    id: "flag-yellow",
    nameEn: "Yellow / Double Yellow",
    nameKo: "옐로우 / 더블 옐로우 (황색기)",
    pattern: "yellow",
    isCritical: true,
    meaningEn: "Hazard on or beside the track (car stopped, debris, marshals).",
    meaningKo: "트랙 위 또는 주변에 위험 요소(정차 차량·파편·마샬) 발생.",
    driverActionEn:
      "Single: reduce speed, NO overtaking. Double: slow significantly & be ready to stop (Quali lap auto-deleted).",
    driverActionKo:
      "싱글: 감속·추월 절대 금지. 더블: 대폭 감속 및 즉시 정지 대비(예선 랩타임 자동 삭제 · 위반 시 +5그리드/스톱앤고).",
  },
  {
    id: "flag-red",
    nameEn: "Red Flag",
    nameKo: "레드 플래그 (적색기)",
    pattern: "red",
    isCritical: true,
    meaningEn: "Session or race suspended due to severe crash or extreme weather.",
    meaningKo: "대형 사고·방벽 파손·악천후 등으로 세션 또는 레이스 즉시 중단.",
    driverActionEn:
      "Return slowly to pit lane immediately. Teams may repair cars and fit FRESH TYRES FOR FREE before restart.",
    driverActionKo:
      "즉시 감속해 피트레인 복귀. 중단 중 파손 수리 및 타이어 무상 교체 허용.",
  },
  {
    id: "flag-yellow-red",
    nameEn: "Yellow & Red Striped Flag",
    nameKo: "황적 줄무늬기 (미끄러운 노면)",
    pattern: "yellowRed",
    meaningEn: "Deterioration of adhesion ahead (oil spill, coolant, standing water, or gravel).",
    meaningKo: "전방 노면에 오일·냉각수·빗물 고임·자갈 등으로 급격한 접지력 저하 발생.",
    driverActionEn:
      "Exercise extreme caution on the affected line; no overtaking ban, purely an urgent surface grip warning.",
    driverActionKo:
      "추월 금지는 아니나 스핀 위험 구간이므로 주행 라인 및 브레이킹 각별 주의.",
  },
  {
    id: "flag-white",
    nameEn: "White Flag",
    nameKo: "화이트 플래그 (백색기)",
    pattern: "white",
    meaningEn: "A much slower vehicle is on the track ahead (limping F1 car, medical/recovery vehicle).",
    meaningKo: "전방 트랙에 현저히 느린 차량(고장 차량·구급차·작업 차량)이 주행 중.",
    driverActionEn:
      "Stay alert for massive closing-speed differences and pass safely.",
    driverActionKo:
      "극심한 속도 차이에 대비해 추돌하지 않도록 주의하며 안전하게 추월.",
  },
  {
    id: "flag-blue",
    nameEn: "Blue Flag",
    nameKo: "블루 플래그 (청색기)",
    pattern: "blue",
    isCritical: true,
    meaningEn: "A faster car is about to lap you (or on a hot lap in practice).",
    meaningKo: "선두권 빠른 차량이 1바퀴 추월(랩다운) 직전임을 알림.",
    driverActionEn:
      "MUST yield within 3 marshal posts; ignoring triggers a 5-second penalty.",
    driverActionKo:
      "3개 마샬 포스트 이내에 진로를 반드시 양보해야 하며, 불응 시 5초 페널티 부과.",
  },
  {
    id: "flag-black-white",
    nameEn: "Black & White Flag",
    nameKo: "블랙 & 화이트 플래그 (흑백기)",
    pattern: "blackWhite",
    meaningEn: "Official unsportsmanlike conduct warning (like a yellow card in football).",
    meaningKo: "비신사적 주행에 대한 공식 최종 경고 (축구의 옐로카드).",
    driverActionEn:
      "Issued for moving under braking, weaving, or 3rd track-limit strike; next violation brings a penalty.",
    driverActionKo:
      "브레이킹 중 진로 변경·트랙 리미트 3회 위반 등에 발령. 추가 위반 시 즉시 페널티.",
  },
  {
    id: "flag-black-orange",
    nameEn: "Black & Orange ('Meatball')",
    nameKo: "블랙 & 오렌지 (미트볼 플래그)",
    pattern: "blackOrange",
    meaningEn: "Car has dangerous mechanical damage (loose wing, leaking oil).",
    meaningKo: "차량에 위험한 파손(프론트윙 탈락 위험·오일 누출 등) 발생.",
    driverActionEn:
      "Must pit immediately for repairs and cannot rejoin until cleared by scrutineers.",
    driverActionKo:
      "즉시 피트인해 수리해야 하며, FIA 검차 통과 전까지 트랙 복귀 불가.",
  },
  {
    id: "flag-black",
    nameEn: "Black Flag",
    nameKo: "블랙 플래그 (흑색기)",
    pattern: "black",
    isCritical: true,
    meaningEn: "Immediate disqualification from the session or Grand Prix.",
    meaningKo: "해당 세션 또는 그랑프리 즉시 실격(DSQ).",
    driverActionEn:
      "Driver MUST return to the garage immediately and retire from the event.",
    driverActionKo:
      "드라이버는 즉시 피트 개러지로 복귀해 레이스를 종료해야 함 (모든 기록 박탈).",
  },
  {
    id: "flag-checkered",
    nameEn: "Checkered Flag",
    nameKo: "체커드 플래그 (체커기)",
    pattern: "checkered",
    meaningEn: "Official end of practice, qualifying, Sprint, or the Grand Prix.",
    meaningKo: "연습 주행·예선·스프린트·본선 레이스의 공식 종료.",
    driverActionEn:
      "Cars complete a cool-down lap and proceed directly into Parc Fermé.",
    driverActionKo:
      "쿨다운 랩 주행 후 피트레인 파크 페르메(봉인 구역)로 입차.",
  },
];

export const F1_PENALTY_RULES: F1PenaltyRule[] = [
  {
    id: "pen-5s",
    nameEn: "5-Second Time Penalty",
    nameKo: "5초 타임 페널티",
    severity: "minor",
    executionEn:
      "Served stationary before mechanics touch the car at next pit stop, or added to race time.",
    executionKo:
      "다음 피트스톱 시 미캐닉이 차를 만지기 전 5초 대기, 피트인이 없으면 최종 기록에 +5초 합산.",
    commonTriggersEn:
      "4th track-limit violation, false start, pit-lane speeding, leaving track & gaining advantage.",
    commonTriggersKo:
      "트랙 리미트 4회 위반, 부정 출발, 피트레인 과속, 코스 이탈 후 이득 획득.",
  },
  {
    id: "pen-10s",
    nameEn: "10-Second Time Penalty",
    nameKo: "10초 타임 페널티",
    severity: "major",
    executionEn:
      "Standard FIA steward baseline since 2024 for collisions; served at pit stop or added post-race.",
    executionKo:
      "2024년부터 충돌 유발의 표준 기준 페널티. 피트스톱 10초 정지 또는 완주 기록에 +10초 합산.",
    commonTriggersEn:
      "Causing a collision, forcing another driver off track, unsafe pit release, 5th track-limit strike.",
    commonTriggersKo:
      "충돌 유발, 상대 차량 트랙 밖으로 밀어냄, 위험한 피트 출차(언세이프 릴리즈), 트랙 리미트 5회.",
  },
  {
    id: "pen-drive-through",
    nameEn: "Drive-Through Penalty",
    nameKo: "드라이브 스루 페널티",
    severity: "major",
    executionEn:
      "Must enter pit lane at speed limit (80 km/h) and exit without stopping (~20–25s lost) within 2 laps.",
    executionKo:
      "통보 후 2랩 이내에 피트레인을 정지 없이 제한속도(80km/h)로 통과해야 함 (약 20~25초 손실).",
    commonTriggersEn:
      "Severe pit-lane speeding, failing to respect double yellow flags or Safety Car delta.",
    commonTriggersKo:
      "심각한 피트레인 과속, 더블 옐로우·세이프티 카 델타 속도 위반.",
  },
  {
    id: "pen-stop-go",
    nameEn: "10-Second Stop & Go",
    nameKo: "10초 스톱 앤 고 페널티",
    severity: "severe",
    executionEn:
      "Must stop in pit box for 10 seconds with zero work permitted on the car (~30–35s lost).",
    executionKo:
      "피트 박스에 10초간 완전 정지하며 차량 작업(타이어 교체 등) 일절 금지 (약 30~35초 손실).",
    commonTriggersEn:
      "Dangerous driving, ignoring penalties, severe Safety Car / red-flag infringement.",
    commonTriggersKo:
      "극도로 위험한 주행, 페널티 미이행, 중대한 세이프티 카·레드플래그 규정 위반.",
  },
  {
    id: "pen-grid-drop",
    nameEn: "Grid Drop / Pit-Lane Start",
    nameKo: "그리드 강등 / 피트레인 스타트",
    severity: "major",
    executionEn:
      "3, 5, or 10+ grid places dropped at next race; Parc Fermé breach forces a pit-lane start.",
    executionKo:
      "3·5·10그리드 이상 강등. 예선 후 파크 페르메 셋업 임의 변경 시 피트레인 출발.",
    commonTriggersEn:
      "Impeding in qualifying (+3), exceeding PU allocation (+10/+5), breaching Parc Fermé.",
    commonTriggersKo:
      "예선 주행 방해(+3), 파워유닛 부품 한도 초과(+10/+5), 파크 페르메 규정 위반.",
  },
  {
    id: "pen-super-licence",
    nameEn: "Super Licence Penalty Points",
    nameKo: "슈퍼라이선스 벌점 (12점 출전 정지)",
    severity: "severe",
    executionEn:
      "Points stay on licence for a rolling 12 months. Reaching 12 points triggers an automatic 1-race ban.",
    executionKo:
      "부과된 벌점은 12개월간 유지되며, 누적 12점 도달 시 다음 그랑프리 1경기 자동 출전 정지.",
    commonTriggersEn:
      "1–3 points attached to collisions, ignoring flags, or dangerous conduct (e.g., Kevin Magnussen 2024).",
    commonTriggersKo:
      "충돌 유발·깃발 무시·위험 주행 시 1~3점 병과 (예: 2024년 케빈 마그누센 1경기 출장 정지).",
  },
];

export const SHORTENED_RACE_POINTS_RULES: ShortenedRacePointsRule[] = [
  {
    id: "sr-under-2",
    distanceEn: "Under 2 racing laps (no SC/VSC)",
    distanceKo: "정상 주행 2랩 미만 (SC/VSC 제외)",
    scale: "0 pts (No Points Awarded)",
    noteEn: "Introduced after the controversial 2021 Belgian GP rain washout.",
    noteKo: "2021년 벨기에 GP 폭우 논란 이후 신설 — 정상 레이싱 2랩 미만은 점수 미지급.",
  },
  {
    id: "sr-25",
    distanceEn: "2 laps to < 25% race distance",
    distanceKo: "2랩 이상 ~ 25% 미만 완주",
    scale: "6 – 4 – 3 – 2 – 1 (Top 5)",
    noteEn: "Top 5 finishers score reduced quarter-tier points.",
    noteKo: "상위 5명에게 축소 배점 지급.",
  },
  {
    id: "sr-50",
    distanceEn: "25% to < 50% race distance",
    distanceKo: "25% 이상 ~ 50% 미만 완주",
    scale: "13 – 10 – 8 – 6 – 5 – 4 – 3 – 2 – 1 (Top 9)",
    noteEn: "Top 9 finishers score half-tier points.",
    noteKo: "상위 9명에게 절반 수준 배점 지급.",
  },
  {
    id: "sr-75",
    distanceEn: "50% to < 75% race distance",
    distanceKo: "50% 이상 ~ 75% 미만 완주",
    scale: "19 – 14 – 12 – 10 – 8 – 6 – 4 – 2 – 1 (Top 10)",
    noteEn: "Top 10 finishers score three-quarter points.",
    noteKo: "상위 10명에게 약 75% 배점 지급.",
  },
  {
    id: "sr-full",
    distanceEn: "75% or more race distance",
    distanceKo: "75% 이상 완주",
    scale: "25 – 18 – 15 – 12 – 10 – 8 – 6 – 4 – 2 – 1 (Full)",
    noteEn: "Full World Championship points awarded.",
    noteKo: "정규 그랑프리 100% 풀 포인트 지급.",
  },
];

export const PU_COMPONENT_ALLOCATIONS: PuComponentAllocation[] = [
  {
    id: "pu-ice",
    componentEn: "Internal Combustion Engine (ICE)",
    componentKo: "내연기관 엔진 (ICE)",
    seasonLimit: "3–4 / season",
    firstExtraPenalty: "+10 Grid",
    subsequentPenalty: "+5 Grid",
  },
  {
    id: "pu-tc",
    componentEn: "Turbocharger (TC)",
    componentKo: "터보차저 (TC)",
    seasonLimit: "3–4 / season",
    firstExtraPenalty: "+10 Grid",
    subsequentPenalty: "+5 Grid",
  },
  {
    id: "pu-mguk",
    componentEn: "MGU-K (350 kW in 2026)",
    componentKo: "MGU-K 운동에너지 회생 모터 (2026 350 kW)",
    seasonLimit: "3–4 / season",
    firstExtraPenalty: "+10 Grid",
    subsequentPenalty: "+5 Grid",
  },
  {
    id: "pu-es",
    componentEn: "Energy Store (Battery / ES)",
    componentKo: "에너지 저장 배터리 (ES)",
    seasonLimit: "2 / season",
    firstExtraPenalty: "+10 Grid",
    subsequentPenalty: "+5 Grid",
  },
  {
    id: "pu-ce",
    componentEn: "Control Electronics (CE)",
    componentKo: "제어 전자장치 (CE)",
    seasonLimit: "2 / season",
    firstExtraPenalty: "+10 Grid",
    subsequentPenalty: "+5 Grid",
  },
  {
    id: "pu-ex",
    componentEn: "Exhaust System (EX)",
    componentKo: "배기 시스템 (EX)",
    seasonLimit: "8 / season",
    firstExtraPenalty: "+10 Grid",
    subsequentPenalty: "+5 Grid",
  },
];

const ATR_ORDINAL = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"] as const;

export const ATR_ALLOCATION_SCALE: AtrAllocationRow[] = [
  ...ATR_ORDINAL.map((ord, idx): AtrAllocationRow => {
    const pos = idx + 1;
    const allocationPct = 65 + pos * 5; // P1=70% .. P10=115%
    return {
      id: `atr-${pos}`,
      wccPosEn: pos === 1 ? "1st (WCC Champion)" : pos === 7 ? "7th (Baseline)" : ord,
      wccPosKo: pos === 1 ? "1위 (WCC 챔피언)" : pos === 7 ? "7위 (기준 100%)" : `${pos}위`,
      allocationPct,
      windTunnelRuns: Math.round((320 * allocationPct) / 100),
      cfdGeometries: Math.round((2000 * allocationPct) / 100),
      ...(pos === 1 ? { noteEn: "Lowest allowance", noteKo: "최소 할당" } : {}),
      ...(pos === 7 ? { noteEn: "FIA 100% baseline", noteKo: "FIA 기준치" } : {}),
      ...(pos === 10 ? { noteEn: "Maximum cap", noteKo: "최대 할당" } : {}),
    };
  }),
  {
    id: "atr-11",
    wccPosEn: "11th / New Entry (2026)",
    wccPosKo: "11위 / 신규 팀 (2026)",
    allocationPct: 115,
    windTunnelRuns: 368,
    cfdGeometries: 2300,
    noteEn: "Same 115% cap as 10th",
    noteKo: "10위와 동일 상한 (115%)",
  },
];

export const BANNED_INNOVATIONS: BannedInnovationItem[] = [
  {
    id: "ban-tyrrell-p34",
    yearsActive: "1976–1977",
    bannedYear: 1983,
    pioneerTeam: "Tyrrell (P34)",
    teamColor: "#1E5BC6",
    nameEn: "Six-Wheeled F1 Car",
    nameKo: "6륜 F1 머신 (티렐 P34)",
    howItWorkedEn:
      "Replaced two large front wheels with four tiny 10-inch steerable wheels to reduce frontal aerodynamic drag while increasing front braking contact patch. Won the 1976 Swedish GP.",
    howItWorkedKo:
      "전륜을 작은 10인치 바퀴 4개로 교체해 공기저항을 줄이고 제동 접지력을 높여 1976년 스웨덴 GP 우승까지 거뒀습니다.",
    whyBannedEn:
      "Williams tested a 6-wheel 4WD prototype in 1982; FIA stepped in for 1983 mandating strictly 4 wheels (2 driven).",
    whyBannedKo:
      "1982년 윌리엄스까지 6륜 4WD를 테스트하자 FIA가 1983년부터 '바퀴 4개·2륜 구동' 규정을 명문화하며 금지했습니다.",
  },
  {
    id: "ban-brabham-fan",
    yearsActive: "1978 (1 Race)",
    bannedYear: 1978,
    pioneerTeam: "Brabham (BT46B)",
    teamColor: "#007A5E",
    nameEn: "The 'Fan Car' Vacuum Downforce",
    nameKo: "브라밤 BT46B '팬 카' (진공 흡착)",
    howItWorkedEn:
      "Gordon Murray mounted a massive rear fan claimed to cool the radiator, while actually sucking air from beneath sealed side-skirts to glue the car to the track—Niki Lauda crushed the 1978 Swedish GP by 34 seconds.",
    howItWorkedKo:
      "고든 머리가 냉각용이라 주장한 대형 후방 팬으로 차체 하부 공기를 강제 배출해 엄청난 진공 다운포스를 생성, 니키 라우다가 34초 차로 압승했습니다.",
    whyBannedEn:
      "Ruled an illegal movable aerodynamic device; fan threw stones at following cars and was withdrawn after its lone victory.",
    whyBannedKo:
      "가변 공력 장치 규정 위반 및 뒤차로 자갈이 튀는 안전 우려로 단 1경기 우승 후 즉각 퇴출·금지되었습니다.",
  },
  {
    id: "ban-active-suspension",
    yearsActive: "1987–1993",
    bannedYear: 1994,
    pioneerTeam: "Williams (FW14B / FW15C)",
    teamColor: "#1868DB",
    nameEn: "Computerized Active Suspension",
    nameKo: "전자식 액티브 서스펜션",
    howItWorkedEn:
      "Hydraulic actuators controlled by onboard computers adjusted ride height millisecond-by-millisecond, keeping the aero floor perfectly level through every bump and corner.",
    howItWorkedKo:
      "온보드 컴퓨터와 유압 액추에이터가 노면 요철과 코너링에 맞춰 차고를 실시간 제어해 다운포스를 항상 최대로 유지했습니다.",
    whyBannedEn:
      "Outlawed ahead of 1994 alongside traction control and ABS to restore driver skill and curb runaway electronic costs.",
    whyBannedKo:
      "드라이버 기량보다 전자장비 의존도가 과도해지고 개발비가 폭증해 1994년 트랙션 컨트롤·ABS와 함께 전면 금지되었습니다.",
  },
  {
    id: "ban-fiddle-brake",
    yearsActive: "1997–1998",
    bannedYear: 1998,
    pioneerTeam: "McLaren (MP4/12 · MP4/13)",
    teamColor: "#FF8000",
    nameEn: "Third 'Fiddle Brake' Pedal",
    nameKo: "맥라렌 3번째 페달 '피들 브레이크'",
    howItWorkedEn:
      "An extra pedal let drivers brake just one rear wheel independently in mid-corner, acting like torque-vectoring to rotate the nose sharply and eliminate understeer.",
    howItWorkedKo:
      "코너 진입 시 좌/우 한쪽 뒷바퀴만 개별 제동하는 3번째 페달로 차체 회전력을 극대화해 언더스티어를 제거했습니다.",
    whyBannedEn:
      "Photographed inside the cockpit and protested by Ferrari; banned in 1998 as an illegal four-wheel steering effect.",
    whyBannedKo:
      "콕핏 사진이 포착된 뒤 페라리의 항의로 4륜 조향 효과(규정 위반) 판정을 받아 1998년 시즌 도중 금지되었습니다.",
  },
  {
    id: "ban-mass-damper",
    yearsActive: "2005–2006",
    bannedYear: 2006,
    pioneerTeam: "Renault (R25 / R26)",
    teamColor: "#FFD800",
    nameEn: "Tuned Mass Damper",
    nameKo: "르노 튜닝 매스 댐퍼",
    howItWorkedEn:
      "A 9 kg spring-suspended tungsten weight inside the nose cone counteracted vertical oscillations over kerbs, stabilizing front wing airflow and tyre contact.",
    howItWorkedKo:
      "노즈콘 내부에 스프링으로 매단 9kg 텅스텐 추를 넣어 연석 통과 시 차체 상하 진동을 상쇄하고 프론트 그립을 안정화했습니다.",
    whyBannedEn:
      "FIA ruled the moving internal weight influenced aerodynamics and classified it as a banned movable aerodynamic device mid-2006.",
    whyBannedKo:
      "2006년 시즌 중반 FIA가 내부 이동 추도 공력에 영향을 미치는 '가변 공력 장치'로 판단해 금지했습니다.",
  },
  {
    id: "ban-double-diffuser",
    yearsActive: "2009–2010",
    bannedYear: 2011,
    pioneerTeam: "Brawn GP (BGP 001)",
    teamColor: "#B5E61D",
    nameEn: "Double-Decker Diffuser",
    nameKo: "브라운 GP 더블 디퓨저",
    howItWorkedEn:
      "Exploited a loophole in 2009 floor cut-out wording to channel extra airflow into an upper second diffuser deck, creating massive rear downforce and powering Brawn GP's fairy-tale title.",
    howItWorkedKo:
      "2009년 플로어 규정 문구의 허점을 파고들어 2층 구조 디퓨저로 막대한 리어 다운포스를 얻어 브라운 GP의 기적적 우승을 이끌었습니다.",
    whyBannedEn:
      "By 2010 every team copied it, increasing wake turbulence; FIA closed the floor loophole for 2011.",
    whyBannedKo:
      "2010년 전 팀이 모방하면서 후방 난기류가 다시 커지자 FIA가 2011년 규정 문구를 막아 폐지했습니다.",
  },
  {
    id: "ban-f-duct",
    yearsActive: "2010",
    bannedYear: 2011,
    pioneerTeam: "McLaren (MP4-25)",
    teamColor: "#FF8000",
    nameEn: "Driver-Operated F-Duct",
    nameKo: "맥라렌 F-덕트 (무릎/팔 실속 장치)",
    howItWorkedEn:
      "Drivers blocked a cockpit intake hole with their knee or forearm on straights, routing air to stall the rear wing for +10 km/h top speed—an analog precursor to DRS.",
    howItWorkedKo:
      "직선 구간에서 드라이버가 무릎이나 팔로 콕핏 공기 구멍을 막아 리어윙을 실속시켜 최고속도를 약 10km/h 끌어올린 수동식 DRS의 원조였습니다.",
    whyBannedEn:
      "Dangerous because drivers were taking hands off the steering wheel at 300 km/h; banned for 2011 and replaced by official DRS.",
    whyBannedKo:
      "시속 300km에서 한 손을 핸들에서 떼고 조작하는 안전 문제로 2011년 금지되고 공식 DRS가 대신 도입되었습니다.",
  },
  {
    id: "ban-blown-diffuser",
    yearsActive: "2010–2011",
    bannedYear: 2012,
    pioneerTeam: "Red Bull Racing (RB7)",
    teamColor: "#3671C6",
    nameEn: "Off-Throttle Exhaust-Blown Diffuser",
    nameKo: "오프-스로틀 블로운 디퓨저",
    howItWorkedEn:
      "Engine maps kept firing fuel even when drivers lifted off the throttle, blasting hot exhaust gases continuously into the diffuser to seal floor downforce mid-corner.",
    howItWorkedKo:
      "코너에서 가속 페달을 떼도 엔진이 배기가스를 계속 분사하도록 매핑해 디퓨저 하부 다운포스를 유지했습니다.",
    whyBannedEn:
      "Restricted via strict periscope exhaust exit positions and engine-mapping rules from 2012 onwards.",
    whyBannedKo:
      "2012년부터 배기관 출구 위치 강제 상향 및 오프-스로틀 연료 분사 금지 규정으로 폐지되었습니다.",
  },
  {
    id: "ban-fric",
    yearsActive: "2011–2014",
    bannedYear: 2014,
    pioneerTeam: "Mercedes & Lotus",
    teamColor: "#27F4D2",
    nameEn: "FRIC Interconnected Suspension",
    nameKo: "FRIC 전·후 연동 유압 서스펜션",
    howItWorkedEn:
      "Hydraulically linked front and rear suspension without electronics to eliminate nose-dive under braking and maintain a flat aerodynamic platform.",
    howItWorkedKo:
      "전자장치 없이 유압 라인으로 전·후 서스펜션을 연결해 급제동 시 노즈 다이브를 억제하고 차체 공력 플랫폼을 수평 유지했습니다.",
    whyBannedEn:
      "Banned mid-2014 as an indirect movable aerodynamic stability system.",
    whyBannedKo:
      "2014년 시즌 도중 FIA가 공력 안정성을 인위적으로 조절하는 가변 공력 보조 장치로 판단해 금지했습니다.",
  },
  {
    id: "ban-mercedes-das",
    yearsActive: "2020",
    bannedYear: 2021,
    pioneerTeam: "Mercedes (W11)",
    teamColor: "#27F4D2",
    nameEn: "DAS (Dual-Axis Steering)",
    nameKo: "메르세데스 DAS (이중축 스티어링)",
    howItWorkedEn:
      "Drivers pulled and pushed the steering wheel along the column on straights to change front-wheel toe angle on the fly—warming tyres under Safety Car and reducing drag on straights.",
    howItWorkedKo:
      "직선에서 스티어링 휠을 앞뒤로 당기거나 밀어 전륜 토(Toe) 각도를 실시간 조절해 직선 저항 감소 및 타이어 예열에 활용했습니다.",
    whyBannedEn:
      "Declared legal for 2020 only, then explicitly outlawed from 2021 to prevent an expensive steering arms race.",
    whyBannedKo:
      "2020년 한 시즌만 합법 인정 후, 타 팀의 개발 비용 폭증을 막기 위해 2021년부터 스티어링 축 이동을 명시 금지했습니다.",
  },
  {
    id: "ban-flexi-wings",
    yearsActive: "2024–2025",
    bannedYear: 2025,
    pioneerTeam: "Grid-Wide Aeroelasticity",
    teamColor: "#FF8000",
    nameEn: "Aeroelastic 'Mini-DRS' Flexi-Wings",
    nameKo: "플렉시 윙 ('미니 DRS' 유연 날개)",
    howItWorkedEn:
      "Carbon layups flexed smoothly under high aerodynamic load on straights—opening tiny slot gaps on rear wings ('Mini-DRS') and flattening front wing tips to shed drag while passing static FIA tests.",
    howItWorkedKo:
      "정적 하중 테스트는 통과하면서도 고속 주행 시 카본 날개가 휘어져 리어윙 틈새가 열리거나('미니 DRS') 프론트윙이 낮아져 직선 저항을 줄였습니다.",
    whyBannedEn:
      "FIA tightened rear-wing slot-gap tolerances, added high-definition onboard wing-flex cameras, and reduced allowed front-wing deflection from 15 mm to 10 mm in 2025 before 2026 official Active Aero.",
    whyBannedKo:
      "2025년부터 리어윙 틈새 허용치 축소·고화질 온보드 윙 감시 카메라·프론트윙 휨 한계 15mm→10mm 강화로 단속되었고, 2026년 공식 액티브 에어로로 흡수되었습니다.",
  },
];
