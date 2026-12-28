import type {
  F1RulebookEntry,
  RulebookChapterMeta,
} from "../types/regulation";

export const RULEBOOK_CHAPTERS: RulebookChapterMeta[] = [
  {
    id: "sporting",
    code: "CH.01",
    color: "#E10600",
    titleEn: "Sporting, Weekend & Race Control",
    titleKo: "경기 운영 · 주말 · 스타트 · 레이스 컨트롤",
    subtitleEn:
      "Weekend schedule, 107% qualifying, Parc Fermé, start/restart procedures, Safety Car, distance/clock limits, and tie-breakers.",
    subtitleKo:
      "주말 포맷, 107% 예선 룰, 파크 페르메, 스타트/재스타트, SC·VSC·레드플래그, 거리·시간 상한, 동점자 규정.",
  },
  {
    id: "driving",
    code: "CH.02",
    color: "#D97706",
    titleEn: "Driving Standards & Overtaking Rules",
    titleKo: "주행 매너 · 추월 · 방어 · 트랙 리미트",
    subtitleEn:
      "FIA Racing Guidelines covering track limits, corner ownership at the apex, one-move defending, and qualifying impeding.",
    subtitleKo:
      "FIA 공식 레이싱 가이드라인: 트랙 리미트, 에이펙스 코너 우선권, 1회 방어 이동, 코스 이탈 이득 반환, 예선 방해.",
  },
  {
    id: "pitTyre",
    code: "CH.03",
    color: "#9333EA",
    titleEn: "Pit Lane, Pit Stops & Tyre Rules",
    titleKo: "피트레인 · 피트스톱 · 타이어 규정",
    subtitleEn:
      "Pit speed limits, white-line entry/exit, unsafe releases, mandatory 2-compound dry rule, tyre blankets, and wet-start mandates.",
    subtitleKo:
      "피트레인 속도 제한, 출입구 백선, 언세이프 릴리즈, 드라이 2종 컴파운드 의무, 타이어 워머·내압 및 우천 규정.",
  },
  {
    id: "scrutineering",
    code: "CH.04",
    color: "#DC2626",
    titleEn: "Scrutineering & Auto-DSQ Checks",
    titleKo: "FIA 검차 · 실격 직결 기술 규정",
    subtitleEn:
      "Zero-tolerance post-session inspections: minimum weight, 1.0L fuel sample, 9.0mm plank wear, wing deflection, and fuel fingerprint.",
    subtitleKo:
      "단 1g·1mm 위반에도 예외 없이 즉시 실격(DSQ)되는 최소 중량, 1.0L 연료 샘플, 플랭크 마모, 윙 하중 검차 규정.",
  },
  {
    id: "technical",
    code: "CH.05",
    color: "#3671C6",
    titleEn: "Power Unit, Chassis, Aero & Safety Tech",
    titleKo: "파워유닛 · 섀시 · 액티브 에어로 · 안전 기술",
    subtitleEn:
      "2026 50/50 hybrid PU, annual hardware caps, 8-speed gearbox, Active Aero X/Z & Override, banned driver aids, and crash safety.",
    subtitleKo:
      "2026 50:50 하이브리드, PU·기어박스 연간 한도, 액티브 에어로·오버라이드, 전자보조 금지, 헤일로·20G 롤후프·탈출 테스트.",
  },
  {
    id: "financial",
    code: "CH.06",
    color: "#0891B2",
    titleEn: "Financial Cap, ATR, Licences & Appeals",
    titleKo: "재정 · 예산 상한 · ATR · 라이선스 · 항의",
    subtitleEn:
      "Team & PU Cost Caps, sliding-scale wind tunnel ATR, Super Licence 40-pt & 12-pt ban, curfew, TPC testing, and steward protests.",
    subtitleKo:
      "팀·PU 예산 상한제, 순위 역비례 풍동 할당(ATR), 슈퍼라이선스 취득·벌점 정지, 야간 커퓨, 테스트 제한, 항의·재심.",
  },
];

export const F1_COMPLETE_RULEBOOK: F1RulebookEntry[] = [
  // ===================== CH.01 SPORTING & RACE CONTROL =====================
  {
    id: "rule-weekend-format",
    chapter: "sporting",
    articleRef: "SR Art. 32–39",
    importance: "major",
    titleEn: "Standard vs Sprint Grand Prix Weekend Format",
    titleKo: "일반 주말 vs 스프린트 주말 포맷",
    keyRuleEn:
      "Standard: FP1–FP3 + Q1/Q2/Q3 + GP | Sprint (6/yr): FP1 + SQ + 100 km Sprint (Top 8 pts) + GP Quali + GP",
    keyRuleKo:
      "일반 주말: FP1~FP3 → 예선(Q1~Q3) → 본선 | 스프린트(연 6회): FP1 → SQ → 100km 스프린트(Top 8) → GP 예선 → 본선",
    detailEn:
      "Standard weekends run three **60-minute practice sessions** before 3-stage knockout Qualifying (**Q1 18m / Q2 15m / Q3 12m**). Sprint weekends cut practice to a single FP1, followed by Sprint Qualifying (**12m / 10m / 8m**, mandatory Medium–Medium–Soft tyres), a **100 km Saturday Sprint** awarding **8–7–6–5–4–3–2–1 pts**, and then full Grand Prix Qualifying.",
    detailKo:
      "일반 주말은 **60분 연습주행 3회(FP1~FP3)** 후 녹아웃 예선(**Q1 18분 · Q2 15분 · Q3 12분**)으로 그리드를 결정합니다. 스프린트 주말(연 6회)은 FP1 1회 후 스프린트 예선(**SQ1 12분·SQ2 10분·SQ3 8분**, 미디엄-미디엄-소프트 의무), **100km 스프린트 레이스(1~8위 8~1점)**, 그리고 본선 예선 순서로 진행됩니다.",
  },
  {
    id: "rule-107-percent",
    chapter: "sporting",
    articleRef: "SR Art. 39.4",
    importance: "standard",
    titleEn: "107% Qualifying Threshold Rule",
    titleKo: "퀄리파잉 107% 통과 규정",
    keyRuleEn: "Q1 lap must be within 107% of the fastest Q1 time to qualify automatically",
    keyRuleKo: "Q1 최속 랩타임의 107% 이내 기록을 세워야 결선 자동 출전 자격 부여",
    detailEn:
      "During dry Qualifying, any driver failing to set a Q1 time within **107% of the fastest Q1 lap** is excluded from starting the Grand Prix. Stewards may grant discretionary entry if the driver demonstrated representative pace in Free Practice or suffered an unavoidable incident.",
    detailKo:
      "마른 노면 예선(Q1)에서 **1위 기록의 107% 이내**에 들지 못한 드라이버는 원칙적으로 결선 출전이 불가합니다. 다만 연습주행(FP)에서 충분한 페이스를 입증했거나 우천·기계 고장 등 불가피한 사유가 인정되면 스튜어드 재량으로 최후미 출발을 허용합니다.",
  },
  {
    id: "rule-parc-ferme",
    chapter: "sporting",
    articleRef: "SR Art. 40",
    importance: "critical",
    alertTagEn: "PIT-LANE START",
    alertTagKo: "위반 시 피트레인 스타트",
    titleEn: "Parc Fermé (Locked Car Setup) Regulations",
    titleKo: "파크 페르메 (예선 후 차량 셋업 전면 봉인)",
    keyRuleEn: "Setup frozen from Qualifying exit until Race start — any unauthorized change forces a Pit-Lane Start",
    keyRuleKo: "예선(Q1) 출차 순간부터 본선 스타트까지 셋업 전면 동결 — 임의 변경 시 피트레인 출발 강제",
    detailEn:
      "Once a car leaves the pit lane for Qualifying, suspension geometry, ride height, brake cooling, and aerodynamic spec are **strictly locked**. Only minor front-wing flap angle adjustments, tyre changes, and like-for-like damaged part replacements (with FIA approval) are permitted. On Sprint weekends, Parc Fermé **briefly reopens between the Sprint and GP Qualifying**.",
    detailKo:
      "예선(Q1)에서 피트레인을 나서는 순간부터 본선 스타트까지 서스펜션·차고·공력 파츠·기어 셋업이 **전면 봉인**됩니다. 허용되는 작업은 프론트윙 플랩 미세 조정, 타이어 교체, FIA 승인 하의 동일 스펙 파손 교체뿐입니다. (스프린트 주말은 스프린트 종료~GP 예선 사이 일시 해제)",
    consequenceEn: "Breaking Parc Fermé or fitting different-spec parts = mandatory Pit-Lane Start.",
    consequenceKo: "파크 페르메 무단 변경 또는 다른 스펙 부품 장착 = 결선 피트레인 출발.",
  },
  {
    id: "rule-start-aborted",
    chapter: "sporting",
    articleRef: "SR Art. 44–48",
    importance: "critical",
    alertTagEn: "5–10s PENALTY",
    alertTagKo: "부정 출발 5~10초",
    titleEn: "Formation Lap, Grid Box, Jump Start & Aborted Start",
    titleKo: "포메이션 랩 · 그리드 정차 · 부정 출발 · 어보티드 스타트",
    keyRuleEn: "5 Red Lights → Random Lights Out (0.2–3s) | Moving early or missing grid box = 5–10s penalty",
    keyRuleKo: "적색등 5개 점등 후 무작위 소등 출발 | 조기 출발·그리드 박스 이탈 = 5~10초 페널티",
    detailEn:
      "After one Formation Lap, cars must stop **inside their painted grid box** (wheels behind the yellow line). Five red lights illuminate at 1-second intervals and extinguish randomly (**0.2–3.0 s**). Transponder-detected movement before lights out—even if the driver stops again—is a **Jump Start**. If a car stalls on the grid, flashing amber lights trigger an **Aborted Start**, adding an extra formation lap and **reducing race distance by 1 lap**.",
    detailKo:
      "1바퀴 포메이션 랩 후 모든 차량은 **그리드 박스 정지선(노란 선) 안쪽**에 정확히 정차해야 합니다. 적색등 5개가 1초 간격 점등 후 **0.2~3초 사이 무작위 소등**되는 순간 출발하며, 소등 전 미세하게라도 움직이거나 박스를 벗어나면 **5~10초 타임 페널티**가 부과됩니다. 그리드 이상으로 **어보티드 스타트**가 선언되면 추가 포메이션 랩을 돌며 **총 경기 랩수가 1랩 자동 차감**됩니다.",
  },
  {
    id: "rule-sc-vsc-red",
    chapter: "sporting",
    articleRef: "SR Art. 55–58",
    importance: "critical",
    alertTagEn: "RACE CHANGER",
    alertTagKo: "경기 판도 직결",
    titleEn: "Safety Car (SC), Virtual Safety Car (VSC) & Red Flag Restarts",
    titleKo: "세이프티 카(SC) · 버추얼 SC(VSC) · 레드플래그 재스타트",
    keyRuleEn: "No overtaking until SC Line 1 | VSC ~35% slower delta | Red Flag allows FREE tyre changes & repairs",
    keyRuleKo: "SC 라인 통과 전 추월 금지 | VSC 약 35% 감속 델타 유지 | 레드플래그 중 타이어 무상 교체·수리 허용",
    detailEn:
      "Under **SC**, overtaking is banned and the leader controls the pace once SC lights go out, with **no overtaking before Safety Car Line 1**. Lapped cars may be directed to unlap themselves. Under **VSC**, drivers must respect a **~35% slower dashboard delta** until a randomized green light **10–15 s** after 'VSC Ending'. Under a **Red Flag**, the race halts in the pit lane where teams can **repair cars and fit fresh tyres for free**; dry restarts default to a **Standing Start** (heavy rain uses a Rolling Start).",
    detailKo:
      "**세이프티 카(SC)** 출동 시 추월이 금지되며, SC 복귀 직전 선두 차량이 재스타트 속도를 제어하되 **SC 라인 1 통과 전까지 추월은 절대 금지**됩니다. **VSC** 중에는 대시보드 델타 타임(**약 35% 감속**)을 유지하며 종료 예고 후 **10~15초 내 무작위 시점**에 그린 플래그가 발령됩니다. **레드플래그** 중단 시 피트레인에서 **파손 수리 및 타이어 무상 교체**가 가능하며, 마른 노면 재개는 원칙적으로 **스탠딩 스타트**로 진행됩니다.",
  },
  {
    id: "rule-distance-clock",
    chapter: "sporting",
    articleRef: "SR Art. 5.4 & 6.5",
    importance: "critical",
    alertTagEn: "305km · 2H / 3H",
    alertTagKo: "거리 · 시간 상한",
    titleEn: "305 km Race Distance, 2-Hour / 3-Hour Clock & Shortened Points",
    titleKo: "305 km 거리 규칙 · 2시간/3시간 시간 상한 · 단축 레이스 배점",
    keyRuleEn: "Min laps > 305 km (Monaco 260 km) | Max 2h active racing / 3h total incl. Red Flags | 75%+ for full points",
    keyRuleKo: "최소 305 km 초과 랩수(모나코 260 km) | 실제 주행 최대 2시간 · 레드플래그 포함 총 3시간 상한 | 75% 이상 완주 시 풀 포인트",
    detailEn:
      "Every Grand Prix runs the smallest whole number of laps exceeding **305 km** (except **Monaco: 260 km**). Active racing cannot exceed **2 hours**, and the total event window including Red Flag stoppages is capped at **3 hours** (the checkered flag falls at the end of the lap after the clock hits zero). Full points require **75%+ distance**; **under 2 racing laps without SC/VSC awards 0 points**.",
    detailKo:
      "모든 그랑프리는 **305 km를 넘는 최소 랩수**로 진행됩니다(예외: **모나코 260 km**). 실제 주행은 최대 **2시간**, 레드플래그 중단 시간을 포함한 전체 경기 시간은 최대 **3시간**을 넘길 수 없으며, 시간 만료 시 해당 랩+1랩으로 경기를 종료합니다. 단축 종료 시 **SC/VSC 없이 2랩 미만은 0점**, 25%·50%·75% 구간별 차등 배점이 적용됩니다.",
  },
  {
    id: "rule-tiebreaker-orders",
    chapter: "sporting",
    articleRef: "SR Art. 7 & ISC",
    importance: "standard",
    titleEn: "Championship Tie-Breaker, Team Orders & Open Radio",
    titleKo: "챔피언십 동점자 타이브레이커 · 팀 오더 · 팀 라디오 공개",
    keyRuleEn: "Ties broken by GP Wins → 2nd places → 3rd places (Sprint wins excluded) | Team orders legal, race fixing banned",
    keyRuleKo: "동점 시 ① 그랑프리 우승 수 → ② 2위 수 → ③ 3위 수 순으로 결정 | 팀 오더 합법 · 고의 사고 조작 영구 제명",
    detailEn:
      "If drivers or constructors finish tied on points, the title goes to the one with the most **Grand Prix victories**, then 2nd places, 3rd places, and so on (Sprint victories do not count as GP wins). **Team orders** (swapping teammates) are legal, whereas deliberate crashes or match-fixing carry lifetime bans. All team-to-driver radio is **monitored live by the FIA and open to broadcast**.",
    detailKo:
      "시즌 종료 시 포인트가 같으면 **① 그랑프리 우승 횟수 → ② 2위 횟수 → ③ 3위 횟수** 순으로 순위를 가릅니다(스프린트 우승은 GP 우승에 미포함). 팀 동료 간 순위 양보(**팀 오더**)는 합법이나, 고의 충돌·승부 조작은 영구 제명 대상입니다. 모든 팀 라디오는 **FIA가 실시간 감청하며 중계에 전면 공개**됩니다.",
  },

  // ===================== CH.02 DRIVING STANDARDS & RACING RULES =====================
  {
    id: "rule-track-limits",
    chapter: "driving",
    articleRef: "SR Art. 33.3",
    importance: "critical",
    alertTagEn: "4TH = 5s PENALTY",
    alertTagKo: "4회차 5초 페널티",
    titleEn: "Track Limits (White Line Rule)",
    titleKo: "트랙 리미트 (백선 이탈 4회 페널티 규정)",
    keyRuleEn: "All 4 wheels beyond the white line = strike | 1–2 noted → 3rd Black & White warning → 4th +5s → 5th +10s",
    keyRuleKo: "네 바퀴 모두 백선(White Line) 완전 이탈 시 위반 | 3회 흑백기 경고 → 4회 5초 → 5회 10초 페널티",
    detailEn:
      "The **white line** defines the track edge—kerbs do not count. Crossing the white line with **all four tyres** deletes the lap in Qualifying. In the race, strikes accumulate: **3rd strike triggers the Black & White warning flag**, **4th strike adds +5 seconds**, and **5th strike adds +10 seconds** (resetting for another cycle after 5).",
    detailKo:
      "트랙 경계는 연석이 아닌 **흰색 선(White Line)**입니다. 차량의 **네 바퀴 모두 백선 바깥으로 완전히 벗어나면** 예선에서는 즉시 랩타임이 삭제됩니다. 결선에서는 위반이 누적되어 **3회째 흑백기 최종 경고**, **4회째 +5초 페널티**, **5회째 +10초 페널티**가 자동 부과됩니다.",
  },
  {
    id: "rule-corner-rights",
    chapter: "driving",
    articleRef: "FIA Driving Standards",
    importance: "critical",
    alertTagEn: "10s STANDARD",
    alertTagKo: "밀어내기 10초 기준",
    titleEn: "Overtaking, Corner Ownership (Apex) & Racing Room",
    titleKo: "추월 시 코너 우선권 (에이펙스) & 레이싱 룸 보장",
    keyRuleEn: "Inside pass: front axle alongside mirror at apex | Outside pass: front axle ahead at apex to claim exit room",
    keyRuleKo: "인사이드 추월: 에이펙스에서 프론트 액슬이 상대 미러 이상 | 아웃사이드 추월: 에이펙스에서 프론트 액슬이 앞서야 출구 공간 보장",
    detailEn:
      "Under the FIA Driving Standards Guidelines, an overtaking car on the **inside** earns the right to racing room if its **front axle is at least alongside the defending car's mirror at the apex** and it stays fully in control inside track limits. On the **outside**, the attacker must have its **front axle ahead at the apex** to demand space at the exit. Forcing a rival off track or causing a collision carries a **10-second standard penalty**.",
    detailKo:
      "FIA 주행 가이드라인에 따라 **인사이드 추월** 차량이 에이펙스에서 **앞차축이 상대 미러 이상 나란히** 있고 트랙 내에서 제어 가능하면 코너 권리를 얻습니다. **아웃사이드 추월**은 에이펙스에서 **앞차축이 상대보다 앞서야** 출구 공간(Racing Room)을 보장받습니다. 정당한 공간 없이 상대를 트랙 밖으로 밀어내거나 충돌을 유발하면 **10초 페널티**가 기본 부과됩니다.",
  },
  {
    id: "rule-one-move-braking",
    chapter: "driving",
    articleRef: "ISC App. L Ch. IV",
    importance: "critical",
    alertTagEn: "NO WEAVING",
    alertTagKo: "1회 방어 · 브레이킹 금지",
    titleEn: "One Defensive Move Rule & Ban on Moving Under Braking",
    titleKo: "직선 1회 방어 이동 원칙 & 브레이킹 중 진로 변경 금지",
    keyRuleEn: "Max 1 defensive move on a straight (leave 1 car width on return) | Weaving & moving under braking strictly banned",
    keyRuleKo: "직선 방어 이동은 단 1회만 허용 (복귀 시 차폭 1대 공간 확보) | 지그재그 위빙·브레이킹 중 진로 변경 엄격 금지",
    detailEn:
      "A defending driver may make **only ONE move off the racing line** to defend position on a straight. When returning toward the racing line for the corner, they must leave **at least one car's width** between their car and the track edge if a rival has any significant portion alongside. **Weaving to break the tow** and **erratic moving under braking** incur immediate warnings or time penalties.",
    detailKo:
      "방어 차량은 직선에서 **단 1회**만 레이싱 라인을 벗어나 방어할 수 있으며, 코너 진입을 위해 복귀할 때 상대 차량 일부라도 나란히 있으면 **최소 차폭 1대 이상의 공간**을 반드시 남겨야 합니다. 슬립스트림을 끊기 위한 **지그재그 위빙**과 **브레이킹 존 진입 후 진로 변경**은 대형 사고 위험으로 엄격히 금지됩니다.",
  },
  {
    id: "rule-leaving-advantage",
    chapter: "driving",
    articleRef: "SR Art. 33.3",
    importance: "major",
    titleEn: "Leaving the Track & Gaining a Lasting Advantage",
    titleKo: "코스 이탈 후 부당 이득 획득 (순위 반환 의무)",
    keyRuleEn: "Cut a chicane or overtake off-track → must give the place back voluntarily or face +5s / +10s",
    keyRuleKo: "트랙 밖으로 벗어나 추월·이득 획득 시 자발적으로 순위를 돌려주어야 하며 미이행 시 +5초~10초 페널티",
    detailEn:
      "If a driver leaves the circuit (e.g., cutting a chicane or running wide over tarmac run-off) to complete an overtake or defend a position, they must **voluntarily hand the position back** without waiting for Race Control. Failure to yield brings a **5-second or 10-second time penalty**.",
    detailKo:
      "시케인을 가로지르거나 아스팔트 런오프 구역으로 벗어나 추월하거나 순위를 방어한 경우, 레이스 컨트롤의 별도 지시를 기다리지 말고 **스스로 순위를 반환**해야 합니다. 반환하지 않으면 스튜어드 심의를 거쳐 **5초~10초 타임 페널티**가 부과됩니다.",
  },
  {
    id: "rule-impeding-delta",
    chapter: "driving",
    articleRef: "SR Art. 37.5",
    importance: "major",
    titleEn: "Qualifying Impeding (+3 Grid) & Maximum Lap Time Delta",
    titleKo: "예선 주행 방해 (+3그리드) & 쿨다운 최대 랩타임 규정",
    keyRuleEn: "Unnecessarily impeding a car on a flying lap = +3 grid drop | Must stay below FIA max lap delta",
    keyRuleKo: "예선 플라잉 랩 차량의 진로를 방해하면 +3그리드 강등 | 정체 방지용 FIA 최대 랩타임 준수 필수",
    detailEn:
      "Drivers on slow out-laps or cool-down laps must stay completely off the racing line for cars on push laps; unnecessary impeding almost always incurs a **+3 grid-place penalty**. To prevent dangerous pit-exit queuing and crawling in the final sector, drivers must also complete every non-flying lap **faster than the Race Director's maximum delta time**.",
    detailKo:
      "예선에서 천천히 도는 아웃랩·쿨다운 랩 차량이 전속 주행(플라잉 랩) 차량의 진로를 방해하면 관례상 **+3그리드 강등** 페널티를 받습니다. 또한 마지막 섹터 정체와 추돌을 막기 위해 피트 출구 정차 금지 및 레이스 디렉터가 지정한 **최대 랩타임(Delta) 이내 완주** 의무가 적용됩니다.",
  },

  // ===================== CH.03 PIT LANE & TYRE REGULATIONS =====================
  {
    id: "rule-pit-speed",
    chapter: "pitTyre",
    articleRef: "SR Art. 34.7",
    importance: "critical",
    alertTagEn: "80 / 60 KM/H",
    alertTagKo: "피트 제한속도",
    titleEn: "Pit Lane Speed Limit (80 km/h · Narrow Circuits 60 km/h)",
    titleKo: "피트레인 속도 제한 (80 km/h · 협소 서킷 60 km/h)",
    keyRuleEn: "Strict 80 km/h pit limit (60 km/h at Monaco, Singapore, Zandvoort, Melbourne) — even 0.1 km/h over is penalized",
    keyRuleKo: "원칙 80 km/h (모나코·싱가포르·잔드보르트·멜버른 60 km/h) — 단 0.1 km/h 초과도 자동 적발·처벌",
    detailEn:
      "Between the pit-entry and pit-exit speed-limit lines, cars must not exceed **80 km/h** (reduced to **60 km/h** on tight pit lanes like Monaco and Singapore). In practice/qualifying, teams pay **€100 per km/h over** (up to €1,000); in the race, speeding triggers a **5-second penalty** or **Drive-Through** for major breaches.",
    detailKo:
      "피트 입구~출구 제한선 구간에서는 **80 km/h** 이하(모나코·싱가포르·잔드보르트 등 협소 피트레인은 **60 km/h**)를 유지해야 합니다. 연습·예선 위반은 km/h당 100유로 벌금, 결선에서는 **5초 페널티** 또는 심각한 초과 시 **드라이브 스루 페널티**가 즉각 부과됩니다.",
  },
  {
    id: "rule-pit-white-line",
    chapter: "pitTyre",
    articleRef: "ISC App. L Ch. IV",
    importance: "major",
    titleEn: "Pit Entry & Pit Exit White Line Crossing Ban",
    titleKo: "피트 입구 · 출구 합류 백선 침범 금지",
    keyRuleEn: "No part of any tyre may cross the solid pit-exit blend line when rejoining the circuit",
    keyRuleKo: "피트 출구에서 트랙 합류 시 타이어가 실선(백선)을 넘어가면 즉시 +5초 페널티",
    detailEn:
      "When entering or exiting the pit lane, cars must remain strictly on their designated side of the **solid white line** separating pit traffic from 300 km/h racing-speed cars. Crossing the pit-exit blend line incurs an automatic **5-second time penalty**.",
    detailKo:
      "피트레인 진입 및 탈출 시 고속 주행 차량과의 충돌을 막기 위해 그어진 **실선(백선)**을 타이어가 넘어가서는 안 됩니다. 피트 출구 백선 침범은 통상 **5초 타임 페널티**로 처벌됩니다.",
  },
  {
    id: "rule-unsafe-release",
    chapter: "pitTyre",
    articleRef: "SR Art. 34.14",
    importance: "major",
    titleEn: "Unsafe Pit Release & Human-Controlled Pit Equipment",
    titleKo: "언세이프 릴리즈 (위험 출차) & 자동화 피트 장비 금지",
    keyRuleEn: "Releasing into the path of an oncoming pit-lane car = 5–10s penalty | Fully automated jack/gun release banned",
    keyRuleKo: "패스트 레인 주행 차량 앞으로 위험하게 출차 시 5~10초 페널티 | 휠건·잭 완전 자동 출차 신호 금지",
    detailEn:
      "Cars already in the pit-lane **fast lane** have absolute right of way. Releasing a car from a pit box into another driver's path—or with a **loose wheel**—results in a **5–10 second penalty** or heavy team fine. Additionally, FIA technical directives ban purely automated electronic sensors from triggering the green pit-release light without human verification.",
    detailKo:
      "피트레인 패스트 레인을 주행 중인 차량이 절대 우선권을 가집니다. 접근 차량 진로로 위험하게 출차하거나 휠 너트가 덜 조여진 채 출발(**언세이프 릴리즈**)하면 **5~10초 페널티** 또는 팀 벌금이 부과됩니다. 또한 휠 건·잭의 전자 자동 감지만으로 그린 라이트를 켜는 완전 자동화 출차 시스템은 금지됩니다.",
  },
  {
    id: "rule-two-compounds",
    chapter: "pitTyre",
    articleRef: "SR Art. 30.5",
    importance: "critical",
    alertTagEn: "DSQ IF IGNORED",
    alertTagKo: "미준수 시 실격",
    titleEn: "Mandatory 2-Compound Dry Tyre Rule & Weekend Allocation",
    titleKo: "드라이 레이스 2종 컴파운드 의무 사용 & 타이어 세트 할당",
    keyRuleEn: "Dry GP MUST use ≥ 2 different dry slick compounds (e.g. Medium + Hard) | 13 dry sets (Sprint: 12)",
    keyRuleKo: "마른 노면 결선에서 최소 2종류의 드라이 컴파운드 의무 사용(미준수 시 실격) | 일반 13세트 · 스프린트 12세트",
    detailEn:
      "Each driver receives **13 sets of dry slicks** on Standard weekends (**8 Soft / 3 Medium / 2 Hard**) or **12 sets** on Sprint weekends (**6 Soft / 4 Medium / 2 Hard**), plus **4 Intermediates** and **3 Full Wets**. In a dry Grand Prix, every driver **must run at least two different slick specifications** (exempt only if Intermediate or Wet tyres are used, or if the race is red-flagged and not restarted).",
    detailKo:
      "드라이버당 일반 주말 **드라이 13세트(소프트 8 · 미디엄 3 · 하드 2)**, 스프린트 주말 **12세트(소프트 6 · 미디엄 4 · 하드 2)**와 인터미디어트 4세트·풀 웨트 3세트가 지급됩니다. 비가 오지 않은 본선에서는 **반드시 서로 다른 2종류 이상의 드라이 타이어**를 장착해 주행해야 하며, 위반 시 실격 처리됩니다(웨트/인터미디어트 사용 시 면제).",
    consequenceEn: "Completing a dry race on only one compound (even via Red Flag timing mistake) = Disqualification.",
    consequenceKo: "드라이 레이스를 단일 컴파운드로만 완주 시 즉시 실격(DSQ).",
  },
  {
    id: "rule-tyre-pressure-blankets",
    chapter: "pitTyre",
    articleRef: "TR Art. 10.8 / Pirelli TD",
    importance: "major",
    titleEn: "Tyre Blanket Temperature (70°C) & Pirelli Minimum Pressure",
    titleKo: "타이어 워머 온도 제한 (70°C) & 피렐리 최소 공기압·캠버 규정",
    keyRuleEn: "Blankets capped at 70°C (max 2h) | Running below Pirelli's minimum starting pressure or beyond max camber is illegal",
    keyRuleKo: "타이어 워머 최대 70°C(2시간) 제한 | 피렐리 지정 최소 공기압 미달·최대 캠버 초과 시 검차 위반 실격",
    detailEn:
      "To improve sustainability and skill on out-laps, tyre blankets are capped at **70°C for up to 2 hours** (reduced from 100°C). Before every weekend, Pirelli issues mandatory **minimum starting pressures and maximum camber limits** monitored by FIA TPMS sensors to prevent high-speed tyre blowouts.",
    detailKo:
      "전력 절감과 아웃랩 드라이버 기량 변별을 위해 타이어 워머(블랭킷) 온도는 **최대 70°C (2시간 한도)**로 제한됩니다. 또한 고속 파열 사고를 막기 위해 피렐리가 서킷별로 지정하는 **최소 타이어 공기압과 최대 캠버 각도**를 FIA 실시간 센서로 상시 감시합니다.",
  },
  {
    id: "rule-wet-sc-start",
    chapter: "pitTyre",
    articleRef: "SR Art. 30.5 l",
    importance: "standard",
    titleEn: "Wet Weather Start & Full Wet Tyre Mandate",
    titleKo: "우천 세이프티 카 출발 시 풀 웨트 타이어 의무",
    keyRuleEn: "If a race starts behind the Safety Car due to heavy rain, all cars must start on Full Wet (Blue) tyres",
    keyRuleKo: "폭우로 세이프티 카 뒤에서 레이스를 시작할 경우 모든 차량은 풀 웨트(파란색) 타이어 장착 의무",
    detailEn:
      "Whenever wet conditions force the Race Director to start the Grand Prix (or resume after a Red Flag) behind the Safety Car, every car must be fitted with **Full Wet (Blue) tyres**—ensuring maximum water evacuation (~85 L/sec at 300 km/h) before drivers switch to Intermediates.",
    detailKo:
      "폭우로 인해 세이프티 카 뒤에서 출발(또는 레드플래그 재개)할 경우 모든 차량은 배수력이 가장 뛰어난 **풀 웨트(파란색) 타이어**를 의무 장착해야 합니다. 이후 노면이 마르면 드라이버 판단으로 인터미디어트나 슬릭으로 교체할 수 있습니다.",
  },

  // ===================== CH.04 SCRUTINEERING & AUTO-DSQ RULES =====================
  {
    id: "rule-min-weight",
    chapter: "scrutineering",
    articleRef: "TR Art. 4.1 & 4.6",
    importance: "critical",
    alertTagEn: "AUTO DSQ (1g UNDER)",
    alertTagKo: "1g 미달도 즉시 실격",
    titleEn: "Minimum Car Weight (768 kg) & Driver Minimum (82 kg)",
    titleKo: "차량 최소 중량 (2026: 768 kg) & 드라이버 최소 체중 (82 kg)",
    keyRuleEn: "2026 dry car + driver ≥ 768 kg (no fuel) | Driver + seat + kit ≥ 82 kg (ballast added if lighter)",
    keyRuleKo: "연료 제외 2026 차량+드라이버 최소 768 kg (1g 미달도 즉시 실격) | 드라이버+장비 최소 82 kg(미달 시 밸러스트 탑재)",
    detailEn:
      "Post-session weighbridges have **zero tolerance**: once fuel is drained, the car plus driver must meet the minimum weight (**768 kg in 2026**, down from 800 kg in 2025). Lighter drivers are not unfairly advantaged because driver + seat + helmet/HANS/suit must weigh at least **82 kg**, with lead ballast bolted beneath the seat to make up any shortfall.",
    detailKo:
      "세션 종료 후 연료를 모두 뺀 차량+드라이버 무게는 **2026년 기준 최소 768 kg** 이상이어야 하며, **단 1g이라도 모자라면 예외 없이 즉시 실격(DSQ)**됩니다. 또한 가벼운 드라이버가 유리하지 않도록 드라이버+시트+장비 최소 중량을 **82 kg**으로 규정하고, 미달분만큼 시트 아래 납 추(밸러스트)를 의무 탑재합니다.",
    consequenceEn: "Example: George Russell won on track at the 2024 Belgian GP, then was DSQ'd for being 1.5 kg underweight.",
    consequenceKo: "대표 사례: 2024 벨기에 GP 우승자 조지 러셀 — 경기 후 1.5 kg 미달로 우승 박탈·실격.",
  },
  {
    id: "rule-fuel-sample",
    chapter: "scrutineering",
    articleRef: "TR Art. 6.5.2",
    importance: "critical",
    alertTagEn: "AUTO DSQ (< 1.0 L)",
    alertTagKo: "1.0L 미달 즉시 실격",
    titleEn: "Mandatory 1.0-Litre Post-Session Fuel Sample",
    titleKo: "FIA 검차용 최소 1.0리터 연료 샘플 규정",
    keyRuleEn: "Car must return to pits under its own power and yield ≥ 1.0 L of fuel for FIA chemical testing",
    keyRuleKo: "예선·결선 종료 후 자력 복귀 및 최소 1.0리터 연료 샘플 추출 불가 시 즉시 실격(DSQ)",
    detailEn:
      "After Qualifying or the Grand Prix, FIA scrutineers must be able to pump at least **1.0 litre of fuel** directly from the car's tank to verify its chemical composition matches the pre-approved sample. Stopping on track during the cool-down lap to save fuel is forbidden unless force majeure is proven.",
    detailKo:
      "예선이나 결선이 끝난 뒤 FIA 검차관은 연료 성분 변조 여부를 검사하기 위해 차량 자체 펌프로 **최소 1.0리터의 연료 샘플**을 추출할 수 있어야 합니다. 연료를 아끼려 쿨다운 랩 도중 일부러 멈춰 세우는 행위도 금지됩니다.",
    consequenceEn: "Example: Sebastian Vettel lost P2 at the 2021 Hungarian GP when only 0.3 L could be extracted.",
    consequenceKo: "대표 사례: 2021 헝가리 GP 2위 세바스찬 베텔 — 0.3L만 추출되어 즉시 실격.",
  },
  {
    id: "rule-skid-plank",
    chapter: "scrutineering",
    articleRef: "TR Art. 3.5.9",
    importance: "critical",
    alertTagEn: "AUTO DSQ (< 9.0 mm)",
    alertTagKo: "9mm 미만 즉시 실격",
    titleEn: "Underfloor Skid Plank Thickness (10 mm → Min 9.0 mm)",
    titleKo: "언더플로어 스키드 플랭크 마모 한도 (10 mm → 최소 9.0 mm)",
    keyRuleEn: "10 mm reference plank beneath the floor must measure ≥ 9.0 mm after the race (max 1.0 mm wear allowed)",
    keyRuleKo: "차체 바닥 10 mm 스키드 플랭크가 레이스 후 9.0 mm 미만(1 mm 초과 마모)이면 즉시 실격(DSQ)",
    detailEn:
      "Introduced after 1994 to prevent teams running dangerously low ride heights for extreme ground-effect downforce, the **10 mm resin-composite plank** (with titanium skid blocks that create F1's iconic sparks) is measured at four FIA inspection holes after the race. Even **0.1 mm below 9.0 mm** results in automatic disqualification.",
    detailKo:
      "차고를 극단적으로 낮춰 과도한 다운포스를 얻는 위험을 막기 위해 1994년 도입된 규정입니다. 차체 바닥 중앙의 **10 mm 스키드 플랭크**(불꽃을 튀기는 티타늄 블록 포함)는 레이스 후 측정 홀 4곳에서 **최소 9.0 mm 이상** 남아 있어야 하며, **0.1 mm라도 미달 시 즉시 실격**됩니다.",
    consequenceEn: "Examples: Hamilton & Leclerc DSQ (2023 US GP), Hamilton DSQ (2025 Chinese GP).",
    consequenceKo: "대표 사례: 2023 미국 GP 해밀턴·르클레르 실격, 2025 중국 GP 해밀턴 실격.",
  },
  {
    id: "rule-wing-flex-gap",
    chapter: "scrutineering",
    articleRef: "TR Art. 3.15 & TD018",
    importance: "critical",
    alertTagEn: "QUALI / RACE DSQ",
    alertTagKo: "예선 삭제 · 실격",
    titleEn: "Aeroelastic Flexi-Wing Load Tests & Active-Aero Slot Limits",
    titleKo: "윙 유연성(플렉시 윙) 하중 테스트 & 가변 윙 개방 간격 검사",
    keyRuleEn: "Wings must pass static load-deflection rigs, onboard high-speed cameras & exact X/Z-mode gap gauges",
    keyRuleKo: "정적 하중 휨 테스트·고화질 온보드 감시 카메라·가변 윙 개방 간격(게이지) 위반 시 예선 삭제 또는 실격",
    detailEn:
      "Aside from officially permitted Active Aero (2026 X/Z-mode), bodywork must remain rigid under aerodynamic load. FIA tests front/rear wings with heavy static weights (front-wing flex tightened from **15 mm to 10 mm** in 2025), monitors live flexing via **4K onboard dot-tracking cameras**, and verifies rear-wing slot-gap tolerances with physical ball gauges.",
    detailKo:
      "공식 허용된 액티브 에어로(2026 X/Z 모드) 외에 모든 차체 윙은 고속 주행 중 인위적으로 휘어져서는 안 됩니다. FIA는 정적 하중 테스트(2025년 프론트윙 허용 휨 15mm→10mm 강화), **고화질 온보드 마커 추적 카메라**, 물리적 **개방 간격 게이지**로 검차하며, 0.2mm라도 기준을 넘기면 예선 기록 삭제 또는 실격 처분됩니다.",
    consequenceEn: "Examples: Hamilton Qualifying DSQ (2021 Brazil, 0.2 mm DRS gap), Haas Qualifying DSQ (2024 Monaco).",
    consequenceKo: "대표 사례: 2021 브라질 GP 해밀턴(0.2mm 초과)·2024 모나코 GP 하스 예선 실격.",
  },
  {
    id: "rule-fuel-flow-sustainable",
    chapter: "scrutineering",
    articleRef: "TR Art. 5.2 & 16",
    importance: "major",
    titleEn: "100% Sustainable Fuel & Energy Flow Cap (3,000 MJ/h)",
    titleKo: "2026 100% 지속가능 연료 & 에너지 유량 제한 (3,000 MJ/h)",
    keyRuleEn: "2026 switches from 100 kg/h mass flow to 3,000 MJ/h energy flow on 100% carbon-neutral fuel",
    keyRuleKo: "2026년부터 100% 탄소중립 지속가능 연료 의무화 및 질량 유량→에너지 유량(3,000 MJ/h) 실시간 센서 감시",
    detailEn:
      "Every drop of 2026 fuel must come from **100% advanced sustainable sources** (direct carbon capture, municipal waste, or non-food biomass) verified by FIA GC-MS fingerprinting. Rather than a 100 kg/h mass limit, dual FIA-homologated sensors strictly cap fuel **energy flow at 3,000 MJ/h** to guarantee parity across fuel chemistries.",
    detailKo:
      "2026년부터 모든 연료는 비식용 바이오매스·직접 탄소 포집 등으로 제조된 **100% 탄소중립 지속가능 연료**만 허용되며 FIA 화학 지문 대조를 거칩니다. 기존 100 kg/h 질량 유량 대신 연료 화학 조성에 상관없이 공정한 **에너지 유량 3,000 MJ/h 상한**이 적용됩니다.",
  },

  // ===================== CH.05 POWER UNIT, CHASSIS, AERO & SAFETY TECH =====================
  {
    id: "rule-2026-pu-architecture",
    chapter: "technical",
    articleRef: "TR Art. 5 (2026)",
    importance: "critical",
    alertTagEn: "2026 CORE SPEC",
    alertTagKo: "2026 핵심 규정",
    titleEn: "2026 50/50 Hybrid Power Unit (350 kW MGU-K · No MGU-H)",
    titleKo: "2026 50:50 하이브리드 파워유닛 (MGU-K 350 kW · MGU-H 폐지)",
    keyRuleEn: "1.6L V6 Turbo (~400 kW ICE) + 350 kW MGU-K electric motor = ~50/50 split | MGU-H permanently removed",
    keyRuleKo: "1.6L V6 터보 + MGU-K 350 kW(기존 3배) = 내연·전기 50:50 출력 비율 | 고가 MGU-H 완전 폐지",
    detailEn:
      "The 2026 Power Unit preserves the **1.6L 90° V6 single-turbo** base while eliminating the complex MGU-H to attract new OEMs (Audi, Ford, Honda). Electrical output nearly triples from **120 kW to 350 kW (~470 hp)**, with braking energy recovery doubled to **8.5 MJ per lap**.",
    detailKo:
      "1.6L 90도 V6 싱글 터보 기본 골격은 유지하되 신규 제조사(아우디·포드·혼다) 유치를 위해 고가의 **MGU-H를 완전 폐지**했습니다. 대신 MGU-K 전기 출력을 **120 kW에서 350 kW(약 470마력)**로 약 3배 높이고, 랩당 회생 에너지도 **8.5 MJ**로 2배 확대해 내연·전기 50:50 시대를 열었습니다.",
  },
  {
    id: "rule-pu-allocations",
    chapter: "technical",
    articleRef: "SR Art. 28.2",
    importance: "critical",
    alertTagEn: "+10 / +5 GRID",
    alertTagKo: "초과 시 +10/+5 그리드",
    titleEn: "Annual Power Unit Component Caps & Grid Penalties",
    titleKo: "파워유닛(PU) 연간 부품 할당 한도 & 초과 그리드 페널티",
    keyRuleEn: "ICE / TC / MGU-K (3–4/yr) · ES / CE (2/yr) · EX (8/yr) | 1st extra = +10 grid, next = +5, 15+ = Back of Grid",
    keyRuleKo: "ICE·TC·MGU-K(연 3~4개) · 배터리(ES)·제어장치(CE)(연 2개) · 배기(8개) | 첫 초과 +10, 추가 +5, 누적 15+ 최후미 출발",
    detailEn:
      "To curb engine-burning costs, every driver is restricted to a fixed pool of PU elements per season. Fitting a **first extra component** beyond the cap triggers a **+10 grid-place drop**, and **each subsequent unit** of that element adds **+5 places**. Accumulating **15 or more grid places** in one weekend automatically sends the car to the **back of the grid**.",
    detailKo:
      "엔진 교체 비용 폭증을 막기 위해 시즌당 사용 가능한 PU 부품 수가 엄격히 제한됩니다. 할당량을 넘긴 **첫 추가 부품은 +10그리드**, 같은 부품의 **이후 추가 교체는 +5그리드**가 강등되며, 한 주말에 **총 15그리드 이상 누적되면 자동으로 그리드 최후미 출발** 처리됩니다.",
  },
  {
    id: "rule-gearbox",
    chapter: "technical",
    articleRef: "TR Art. 9 & SR Art. 29",
    importance: "standard",
    titleEn: "8-Speed Gearbox, Fixed Ratios & Season Pool Limit",
    titleKo: "8단 기어박스 · 고정 기어비 & 연간 기어박스 할당",
    keyRuleEn: "8 forward + 1 reverse gears (ratios nominated for the season) | Exceeding annual gearbox pool = +5 grid drop",
    keyRuleKo: "전진 8단 + 후진 1단 (시즌 고정 기어비) | 기어박스 케이스·드라이브라인 연간 할당 초과 시 +5그리드 강등",
    detailEn:
      "F1 cars must use an **8-speed sequential semi-automatic gearbox** plus a functioning reverse gear, with gear ratios homologated before the season (no per-circuit ratio swaps). Exceeding the annual **gearbox case or driveline component pool** incurs a **+5 grid-place penalty**.",
    detailKo:
      "F1 머신은 **전진 8단 시퀀셜 반자동 기어박스 + 후진 1단**을 사용하며, 기어비는 시즌 개막 전 고정 등록해 서킷별 교체가 금지됩니다. 시즌당 지정된 기어박스 케이스 및 내부 드라이브라인 부품 할당을 초과하면 **+5그리드 페널티**가 부과됩니다.",
  },
  {
    id: "rule-active-aero-override",
    chapter: "technical",
    articleRef: "TR Art. 3 (2026)",
    importance: "critical",
    alertTagEn: "REPLACES DRS",
    alertTagKo: "DRS 대체 · 2026 신설",
    titleEn: "2026 Active Aerodynamics (X/Z-Mode) & Override Mode",
    titleKo: "2026 액티브 에어로 (X/Z 모드) & 전기 오버라이드 모드",
    keyRuleEn: "Z-Mode (corners) / X-Mode (straights) available to ALL cars | Override Mode gives extra 350 kW boost within 1.0s",
    keyRuleKo: "전 차량 코너 Z-모드 / 직선 X-모드 전환 가능 | 1초 이내 추격 차량에만 전기 오버라이드 부스트(350 kW 유지) 허용",
    detailEn:
      "Traditional rear-wing DRS is gone in 2026. Instead, **every driver** toggles movable front and rear wing flaps between **Z-Mode** (high downforce in corners) and **X-Mode** (low drag on designated straights) to optimize energy efficiency. Overtaking assistance now comes from **Manual Override Mode**: when trailing within **1.0 second**, the chasing car maintains full **350 kW electric deployment up to 337 km/h** while the lead car's electric power tapers off above 290 km/h.",
    detailKo:
      "기존 리어윙 DRS가 폐지되고 2026년부터는 **모든 차량**이 코너에서는 고다운포스 **Z-모드**, 지정 직선에서는 저항 최소화 **X-모드**로 전·후 윙을 가변 전환합니다. 추월 보조는 **오버라이드 모드**가 담당하며, 앞차와 **1.0초 이내**로 접근 시 선두 차량의 전기 출력이 290 km/h 이후 줄어드는 동안 추격 차량은 **337 km/h까지 350 kW 풀 전기 부스트**를 전개할 수 있습니다.",
  },
  {
    id: "rule-banned-driver-aids",
    chapter: "technical",
    articleRef: "TR Art. 8 & 10",
    importance: "major",
    titleEn: "Total Ban on Electronic Driver Aids & Standard FIA ECU",
    titleKo: "전자 주행보조 전면 금지 & FIA 표준 단일 ECU 의무",
    keyRuleEn: "ABS, Traction Control, Launch Control, Active Suspension, 4WD & Auto-Shifting strictly banned | Single FIA ECU",
    keyRuleKo: "ABS·트랙션 컨트롤·런치 컨트롤·액티브 서스펜션·4륜 구동·자동 변속 전면 금지 | 전 팀 FIA 표준 ECU 동일 사용",
    detailEn:
      "Formula 1 mandates pure driver skill: **ABS brakes, traction control, launch control, computer-controlled active suspension, 4-wheel drive, and automatic upshifts** are all banned. Every car runs an identical **FIA-supplied Standard Electronic Control Unit (SECU)** so FIA software engineers can audit every clutch, throttle, and brake map in real time.",
    detailKo:
      "드라이버의 순수 조종 실력을 지키기 위해 **ABS, 트랙션 컨트롤(TC), 런치 컨트롤, 액티브 서스펜션, 4륜 구동, 자동 변속**이 모두 금지됩니다. 편법 소프트웨어 탑재를 원천 차단하기 위해 전 팀은 **FIA 공식 표준 단일 ECU**를 의무 사용하며 실시간 데이터 감사를 받습니다.",
  },
  {
    id: "rule-crash-halo-safety",
    chapter: "technical",
    articleRef: "TR Art. 12–15",
    importance: "critical",
    alertTagEn: "LIFE-SAVING",
    alertTagKo: "생명 직결 안전",
    titleEn: "Carbon Survival Cell, 12-Tonne Halo, 20G Roll Hoop & 7-Sec Extraction",
    titleKo: "카본 서바이벌 셀 · 12톤 헤일로 · 20G 롤후프 · 7초 탈출 규정",
    keyRuleEn: "12-tonne Halo · 20G Roll Hoop (2026) · 2-stage nose · HANS · Fireproof kit · Driver must exit cockpit in ≤ 7 seconds",
    keyRuleKo: "12톤 티타늄 헤일로 · 20G 롤 후프(2026) · 2단계 노즈 · HANS · 방화수트 · 드라이버 7초 이내 자력 탈출 테스트 통과 필수",
    detailEn:
      "Every chassis must pass mandatory **FIA frontal, side, rear, and 20G roll-hoop crash tests** plus a **12-tonne titanium Halo** load test before racing. Drivers must wear FIA 8856-2018 multi-layer fireproof overalls, **HANS neck device**, **biometric pulse/oxygen gloves**, and pass a **cockpit egress test** (exit in **7 seconds**, replace steering wheel within **12 seconds total**).",
    detailKo:
      "모든 F1 섀시는 **12톤 하중 티타늄 헤일로**, **20G 롤 후프(2026 강화)**, 2단계 전면 충돌 노즈 및 전방위 충돌 테스트를 통과해야 합니다. 드라이버는 방화 수트·**HANS 목 보호대**·**생체 신호 장갑** 착용이 의무이며, 화재 대비 **7초 이내 콕핏 자력 탈출**(스티어링 휠 재장착 포함 총 12초) 테스트를 반드시 통과해야 합니다.",
  },

  // ===================== CH.06 FINANCIAL, ATR, LICENCES & APPEALS =====================
  {
    id: "rule-cost-cap",
    chapter: "financial",
    articleRef: "FR Art. 2–9",
    importance: "critical",
    alertTagEn: "PTS DEDUCTION / DSQ",
    alertTagKo: "초과 시 벌금·승점 삭감",
    titleEn: "Formula 1 Team Cost Cap (Financial Regulations)",
    titleKo: "팀 예산 상한제 (Cost Cap) & 초과 위반 제재",
    keyRuleEn: "Strict annual team spending cap (excludes drivers, top 3 executives & marketing) | ≥ 5% Material Breach = points deduction / DSQ",
    keyRuleKo: "팀 연간 운영비 엄격 제한 (드라이버·상위 임원 3인·마케팅 제외) | 5% 미만 경미 초과(벌금·ATR 감축) · 5% 이상 중대 초과(포인트 삭감·실격)",
    detailEn:
      "Every team's chassis development, manufacturing, and trackside operations are audited annually by the FIA Cost Cap Administration. **Exclusions** include driver salaries, the **top 3 highest-paid executives**, marketing, hospitality, maternity/paternity leave, and sustainability initiatives. A **Minor Overspend (< 5%)** brings fines and wind-tunnel cuts; a **Material Overspend (≥ 5%)** can deduct WDC/WCC points or exclude the team.",
    detailKo:
      "팀 간 자금력 격차를 줄이기 위해 섀시 개발·제조·운영비 전체가 FIA 연례 회계 감사를 받습니다. **제외 항목**은 드라이버 연봉, **최고 연봉 임원 3인**, 마케팅, 출산/육아 휴직, 탄소중립 투자 등입니다. **5% 미만 경미 초과** 시 벌금·풍동 시간 삭감(예: 2021 레드불), **5% 이상 중대 초과** 시 챔피언십 포인트 삭감·출전 정지·실격까지 가능합니다.",
  },
  {
    id: "rule-pu-cost-cap",
    chapter: "financial",
    articleRef: "PU FR (2026)",
    importance: "major",
    titleEn: "Power Unit Manufacturer Cost Cap (2026 Rules)",
    titleKo: "파워유닛(PU) 제조사 별도 예산 상한제 (2026 도입)",
    keyRuleEn: "Dedicated spending cap for PU manufacturers (Ferrari, Mercedes, Honda, Audi, Red Bull Ford) + customer price cap",
    keyRuleKo: "파워유닛 제조사(페라리·메르세데스·혼다·아우디·레드불 포드)에도 독립 예산 상한제 및 커스터머 공급가 상한 적용",
    detailEn:
      "Alongside the chassis Cost Cap, 2026 introduced a dedicated **Power Unit Financial Regulation** capping R&D and dyno expenditure for all five PU manufacturers, alongside a fixed ceiling on what manufacturers can charge customer teams per season.",
    detailKo:
      "섀시 예산 상한제와 별개로, 2026년부터는 5개 파워유닛 제조사의 엔진 R&D·다이노 테스트 비용을 통제하는 **PU 제조사 예산 상한제**와 커스터머 팀 대상 연간 엔진 공급 가격 상한이 함께 시행됩니다.",
  },
  {
    id: "rule-atr-handicap",
    chapter: "financial",
    articleRef: "SR App. 7 (ATR)",
    importance: "critical",
    alertTagEn: "70% ↔ 115% SCALE",
    alertTagKo: "순위 역비례 풍동 할당",
    titleEn: "Aerodynamic Testing Restrictions (ATR) Sliding Scale",
    titleKo: "순위 역비례 풍동 · CFD 공력 테스트 제한 (ATR 핸디캡)",
    keyRuleEn: "WCC 1st gets 70% wind-tunnel/CFD time → 7th gets 100% → 10th & 11th (new entry) get 115% (reset Jan 1 & Jun 30)",
    keyRuleKo: "WCC 1위 70% ~ 7위 100% ~ 10위·신규 11위 팀 115% 차등 배분 (매년 1월 1일·6월 30일 2회 재산정)",
    detailEn:
      "To promote closer grids, FIA restricts wind-tunnel runs and CFD computer simulations in **8-week periods (ATP)** inversely proportional to Constructors' standings: **1st = 70% (224 runs)**, stepping up **+5% per position** to **10th/11th = 115% (368 runs)**. Allocations reset twice yearly on **January 1** and **June 30**.",
    detailKo:
      "전력 평준화를 위해 8주 단위(ATP)로 허용되는 풍동 실험 횟수와 CFD 해석 건수를 컨스트럭터 순위에 반비례해 배분합니다. **1위 70%(224회)**부터 순위가 한 계단 내려갈 때마다 **+5%씩 증가**해 **10위·신규 11위 팀은 115%(368회)**를 받으며, 매년 **1월 1일과 6월 30일** 두 차례 순위를 기준으로 재산정됩니다.",
  },
  {
    id: "rule-super-licence",
    chapter: "financial",
    articleRef: "ISC App. L & SR Art. 4",
    importance: "critical",
    alertTagEn: "12 PTS = 1-RACE BAN",
    alertTagKo: "벌점 12점 = 출전 정지",
    titleEn: "FIA Super Licence (40 Points) & 12-Point Race Ban System",
    titleKo: "슈퍼라이선스 취득 (40점) & 누적 벌점 12점 1경기 출전 정지",
    keyRuleEn: "Entry: Age 18+, 40 FIA pts in 3 yrs, 300 km F1 test | Penalty: 12 penalty points in rolling 12 months = 1-race ban",
    keyRuleKo: "취득: 만 18세+ · 3년 내 FIA 40점 · F1 300 km 주행 | 벌점: 12개월 내 누적 12점 도달 시 다음 그랑프리 자동 출전 정지",
    detailEn:
      "To race in F1, drivers must be **18+** (special 17-year exemption possible), earn **40 Super Licence points over 3 seasons** in FIA junior series (e.g., F2 Top 3 = 40 pts), and complete **300 km in a representative F1 car**. Once racing, steward **penalty points** stay on the licence for **12 rolling months**—hitting **12 points** triggers an automatic **1-race suspension** (e.g., Kevin Magnussen at 2024 Azerbaijan GP).",
    detailKo:
      "F1 출전 자격인 **슈퍼라이선스**는 만 18세 이상(특별 예외 17세), 최근 3년간 F2·F3 등 하위 시리즈 **40점 이상**, F1 차량 **300 km 주행**을 충족해야 발급됩니다. 출전 후 스튜어드가 부과하는 **벌점은 12개월간 유지**되며, **누적 12점**에 도달하면 다음 그랑프리 **1경기 자동 출전 정지**가 발동됩니다(예: 2024년 케빈 마그누센).",
  },
  {
    id: "rule-rookie-curfew-tpc",
    chapter: "financial",
    articleRef: "SR Art. 10, 32.4 & 42",
    importance: "major",
    titleEn: "Rookie FP1 Mandate, Mechanic Curfew & TPC Testing Limits",
    titleKo: "루키 FP1 의무 출전 · 야간 정비 통금(커퓨) · 구형차 테스트(TPC) 제한",
    keyRuleEn: "4 rookie FP1s per team/yr | Overnight garage curfew (limited jokers) | Private testing banned (TPC ≥ 2 yrs old, race drivers ≤ 1,000 km)",
    keyRuleKo: "팀당 연 4회 루키 FP1 의무 | 야간 정비 통금(예외 초과 시 피트 스타트) | 현역차 사설 테스트 금지(2년 이상 구형차 TPC만 제한 허용)",
    detailEn:
      "Each constructor must field rookies (≤ 2 GP starts) in **2 FP1 sessions per car (4 per team)** annually. Overnight **curfew periods** bar mechanics from entering the garage (exceeding seasonal 'joker' exemptions forces a **Pit-Lane Start**). In-season private testing of current cars is banned; **TPC (Testing of Previous Cars, ≥ 2 years old)** is capped at **20 days/year** (and **1,000 km / 4 days** for active race drivers).",
    detailKo:
      "모든 팀은 시즌 중 **차량당 2회(팀당 총 4회)** 루키(GP 출전 2회 이하)를 FP1에 의무 투입해야 합니다. 미캐닉 과로 방지를 위해 목·금·토 야간 **정비 통금(커퓨)**이 적용되며 허용 조커 횟수를 넘기면 피트레인 스타트가 부과됩니다. 현역 머신 사설 테스트는 전면 금지되며 **2년 이상 지난 구형차(TPC)**만 제한 일수(현역 드라이버 연 1,000 km/4일 한도) 내 허용됩니다.",
  },
  {
    id: "rule-protest-review",
    chapter: "financial",
    articleRef: "ISC Art. 13–15",
    importance: "standard",
    titleEn: "Official Protests (30 min), Right of Review (96h) & Appeals",
    titleKo: "공식 항의 (30분) · 재심 청구 (96시간) · FIA 국제항소법원",
    keyRuleEn: "Protest within 30 min of provisional classification | Right of Review within 96h only with 'significant & new' evidence",
    keyRuleKo: "잠정 결과 발표 후 30분 이내 공식 항의 | 96시간(4일) 이내 '새롭고 중대한 증거' 제시 시 재심 청구 가능",
    detailEn:
      "Teams may lodge a formal **Protest** within **30 minutes** of provisional results (with a deposit fee). To reopen a closed steward ruling via **Right of Review**, a team has **96 hours** and must present a **significant, relevant, and new element** unavailable at the time of the original hearing. Further appeals go to the **FIA International Court of Appeal** (time penalties served in-race are non-appealable).",
    detailKo:
      "팀은 잠정 순위 발표 후 **30분 이내**에 공탁금과 함께 공식 항의(Protest)를 제기할 수 있습니다. 이미 내려진 스튜어드 판정을 뒤집는 **재심 청구(Right of Review)**는 **96시간(4일) 이내**에 당시 없었던 **'새롭고 중대한 증거'**를 제시해야만 심리가 열립니다(단, 레이스 중 내려진 타임 페널티는 항소 불가).",
  },
];
