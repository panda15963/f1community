export interface DriverDetailProfile {
  birthDate: string;
  birthPlaceKo: string;
  birthPlaceEn: string;
  heightCm: number;
  debutYear: number;
  worldTitles: number;
  gpWins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  drivingStyleKo: string;
  drivingStyleEn: string;
  bioKo: string;
  bioEn: string;
  highlightsKo: string[];
  highlightsEn: string[];
}

export const DRIVER_DETAILS_BY_ID: Record<string, DriverDetailProfile> = {
  norris: {
    birthDate: "1999-11-13",
    birthPlaceKo: "영국 브리스톨",
    birthPlaceEn: "Bristol, United Kingdom",
    heightCm: 170,
    debutYear: 2019,
    worldTitles: 1,
    gpWins: 11,
    podiums: 44,
    poles: 16,
    fastestLaps: 18,
    drivingStyleKo: "정교한 프론트 엔드 컨트롤과 후반 스틴트 타이어 보존 능력이 뛰어난 올라운더",
    drivingStyleEn: "Precise front-end rotation paired with exceptional late-stint tire conservation",
    bioKo:
      "맥라렌 아카데미 출신으로 2019년 데뷔 이후 팀의 재건을 이끌며 2025 시즌 생애 첫 월드 챔피언에 올라 2026년 카넘버 #1을 달고 타이틀 방어에 나섭니다.",
    bioEn:
      "A McLaren academy graduate who spearheaded the team's resurgence since 2019, Norris captured his maiden World Championship in 2025 and carries car #1 into the 2026 era.",
    highlightsKo: [
      "2025 F1 월드 드라이버 챔피언 (카넘버 #1 획득)",
      "2024~2025 맥라렌 2년 연속 컨스트럭터 타이틀 주역",
      "2024 마이애미 GP 첫 우승 이후 최정상급 레이스 페이스 입증",
    ],
    highlightsEn: [
      "2025 Formula 1 World Drivers' Champion (car #1)",
      "Key architect of McLaren's back-to-back 2024–2025 Constructors' titles",
      "Transformed from maiden 2024 Miami GP winner into a relentless title contender",
    ],
  },
  piastri: {
    birthDate: "2001-04-06",
    birthPlaceKo: "호주 멜버른",
    birthPlaceEn: "Melbourne, Australia",
    heightCm: 178,
    debutYear: 2023,
    worldTitles: 0,
    gpWins: 9,
    podiums: 26,
    poles: 6,
    fastestLaps: 9,
    drivingStyleKo: "극도의 침착함과 과감한 아웃사이드 추월이 돋보이는 냉철한 레이서",
    drivingStyleEn: "Ice-cold composure under pressure with decisive late-braking overtakes",
    bioKo:
      "포뮬러 르노·F3·F2를 3년 연속 루키 시즌에 제패한 초신성 출신으로, 2025년 타이틀 경쟁을 펼치며 맥라렌의 황금 듀오를 완성했습니다.",
    bioEn:
      "After winning Formula Renault, F3, and F2 in consecutive rookie seasons, Piastri swiftly matured into a front-running Grand Prix winner and fierce title challenger at McLaren.",
    highlightsKo: [
      "F3(2020)·F2(2021) 연속 루키 시즌 챔피언 달성",
      "2024 헝가리 GP 첫 우승 및 2025 시즌 다승 타이틀 경쟁",
      "압박 상황에서도 흔들리지 않는 일관된 레이스 매니지먼트",
    ],
    highlightsEn: [
      "Consecutive rookie-year F3 (2020) and F2 (2021) champion",
      "Maiden win at the 2024 Hungarian GP followed by a multi-win 2025 title fight",
      "Renowned for unflappable radio calm and crisp wheel-to-wheel racecraft",
    ],
  },
  leclerc: {
    birthDate: "1997-10-16",
    birthPlaceKo: "모나코 몬테카를로",
    birthPlaceEn: "Monte Carlo, Monaco",
    heightCm: 180,
    debutYear: 2018,
    worldTitles: 0,
    gpWins: 8,
    podiums: 50,
    poles: 27,
    fastestLaps: 11,
    drivingStyleKo: "트레일 브레이킹과 리어 슬립 제어에 기반한 그리드 최강급 예선 원랩 스페셜리스트",
    drivingStyleEn: "Explosive one-lap qualifying pace built on fearless trail-braking and rear-end control",
    bioKo:
      "페라리 드라이버 아카데미가 배출한 '일 프레데스티나토(운명지어진 자)'로, 홈 그랑프리 모나코와 몬차 우승을 거머쥐며 마라넬로의 심장으로 자리 잡았습니다.",
    bioEn:
      "Ferrari's homegrown 'Il Predestinato,' Leclerc won the hearts of the Tifosi with iconic victories in Monaco and Monza and stands among F1's finest modern qualifiers.",
    highlightsKo: [
      "2024 모나코 GP 홈 우승 및 몬차 이탈리아 GP 2회 우승",
      "통산 27회 폴 포지션으로 현역 최상위권 예선 기록 보유",
      "2022 시즌 F1 월드 챔피언십 종합 2위",
    ],
    highlightsEn: [
      "Emotional 2024 home triumph in Monaco and two-time Italian GP winner at Monza",
      "27 career pole positions, among the highest qualifying strike rates on the grid",
      "2022 Formula 1 World Championship runner-up",
    ],
  },
  hamilton: {
    birthDate: "1985-01-07",
    birthPlaceKo: "영국 스티버니지",
    birthPlaceEn: "Stevenage, United Kingdom",
    heightCm: 174,
    debutYear: 2007,
    worldTitles: 7,
    gpWins: 105,
    podiums: 202,
    poles: 104,
    fastestLaps: 68,
    drivingStyleKo: "극한의 레이트 브레이킹, 우천 지배력, 장거리 스틴트 페이스 조율의 교과서",
    drivingStyleEn: "Masterful late braking, supreme wet-weather feel, and relentless stint execution",
    bioKo:
      "통산 7회 월드 챔피언, 105승, 104폴 포지션이라는 전무후무한 대기록을 세운 F1의 살아있는 전설입니다. 페라리 붉은 수트를 입고 8번째 타이틀에 도전합니다.",
    bioEn:
      "A seven-time World Champion and all-time leader in wins (105) and poles (104), Hamilton wears Ferrari red in pursuit of a historic eighth championship in the new 2026 era.",
    highlightsKo: [
      "F1 통산 최다 우승(105승)·최다 폴(104회)·최다 포디움(202회)",
      "실버스톤 영국 GP 통산 9회 우승 (단일 서킷 최다 기록)",
      "2025 페라리 합류 후 2026 신규 규정에서 8번째 타이틀 도전",
    ],
    highlightsEn: [
      "All-time F1 record holder for wins (105), poles (104), and podiums (202)",
      "Nine-time British GP winner at Silverstone—the most at any single circuit",
      "Targeting a record-breaking eighth World Title with Scuderia Ferrari",
    ],
  },
  verstappen: {
    birthDate: "1997-09-30",
    birthPlaceKo: "벨기에 하셀트",
    birthPlaceEn: "Hasselt, Belgium",
    heightCm: 181,
    debutYear: 2015,
    worldTitles: 4,
    gpWins: 71,
    podiums: 127,
    poles: 48,
    fastestLaps: 36,
    drivingStyleKo: "날카로운 프론트 그립을 극한까지 몰아붙이는 무결점 레이스 페이스와 공격적 방어",
    drivingStyleEn: "Pinpoint front-end commitment, relentless metronomic race pace, and fearless combat",
    bioKo:
      "만 17세 최연소 F1 데뷔와 18세 최연소 우승 기록을 시작으로 2021~2024년 4년 연속 월드 챔피언에 등극한 세대의 아이콘입니다. 2026년 레드불 포드 PU 시대를 이끕니다.",
    bioEn:
      "From F1's youngest-ever starter and winner to a four-time consecutive World Champion (2021–2024), Verstappen spearheads Red Bull's new Ford power unit chapter in 2026.",
    highlightsKo: [
      "2021~2024 F1 4년 연속 월드 드라이버 챔피언",
      "2023 단일 시즌 19승 및 10연승 대기록 수립",
      "F1 역대 최연소 출전(17세)·최연소 우승(18세) 기록 보유",
    ],
    highlightsEn: [
      "Four-time consecutive F1 World Champion (2021–2024)",
      "Set all-time single-season records with 19 wins and 10 straight victories in 2023",
      "Youngest F1 starter (17) and youngest Grand Prix winner (18) in history",
    ],
  },
  hadjar: {
    birthDate: "2004-09-28",
    birthPlaceKo: "프랑스 파리",
    birthPlaceEn: "Paris, France",
    heightCm: 167,
    debutYear: 2025,
    worldTitles: 0,
    gpWins: 0,
    podiums: 1,
    poles: 0,
    fastestLaps: 0,
    drivingStyleKo: "폭발적인 코너 진입 공격성과 거침없는 오버테이킹 본능의 영건",
    drivingStyleEn: "Explosive corner-entry commitment and fearless overtaking instincts",
    bioKo:
      "2024 F2 준우승 후 2025년 레이싱 불스에서 인상적인 루키 시즌과 첫 포디움을 기록하며 단 1년 만에 레드불 본팀 시트로 고속 승격했습니다.",
    bioEn:
      "After finishing F2 runner-up in 2024, Hadjar impressed immediately as a 2025 Racing Bulls rookie—scoring a maiden podium—to earn a rapid promotion to Red Bull Racing.",
    highlightsKo: [
      "2025 루키 시즌 포디움 달성 및 레드불 레이싱 고속 승격",
      "2024 FIA 포뮬러 2 종합 2위 (시즌 최다 4승)",
      "레드불 주니어 프로그램 핵심 유망주 출신",
    ],
    highlightsEn: [
      "Earned rapid promotion to Red Bull Racing after a breakout 2025 rookie campaign",
      "2024 FIA Formula 2 Championship runner-up with four feature wins",
      "Standout graduate of the Red Bull Junior Team pipeline",
    ],
  },
  russell: {
    birthDate: "1998-02-15",
    birthPlaceKo: "영국 킹스린",
    birthPlaceEn: "King's Lynn, United Kingdom",
    heightCm: 185,
    debutYear: 2019,
    worldTitles: 0,
    gpWins: 5,
    podiums: 24,
    poles: 7,
    fastestLaps: 11,
    drivingStyleKo: "정밀한 예선 랩 빌드업과 전략적 판단력이 돋보이는 테크니컬 리더",
    drivingStyleEn: "Surgical qualifying execution combined with sharp tactical race awareness",
    bioKo:
      "GP3·F2 연속 우승 후 윌리엄스를 거쳐 메르세데스의 확실한 팀 리더로 자리매김했습니다. GPDA 이사로도 활동하며 2026 신규 규정에서 첫 챔피언십을 정조준합니다.",
    bioEn:
      "A back-to-back GP3 and F2 champion who rose through Williams to lead Mercedes, Russell combines qualifying speed with strategic leadership in pursuit of his first title.",
    highlightsKo: [
      "2022 상파울루 GP 첫 우승 포함 통산 5승·24포디움",
      "2025년부터 메르세데스 팩토리 팀의 에이스 리더 역할 수행",
      "GP3(2017)·F2(2018) 연속 루키 시즌 챔피언",
    ],
    highlightsEn: [
      "Five-time Grand Prix winner starting with the 2022 São Paulo GP",
      "Established team leader of the Mercedes-AMG Petronas works squad",
      "Back-to-back rookie champion in GP3 (2017) and Formula 2 (2018)",
    ],
  },
  antonelli: {
    birthDate: "2006-08-25",
    birthPlaceKo: "이탈리아 볼로냐",
    birthPlaceEn: "Bologna, Italy",
    heightCm: 172,
    debutYear: 2025,
    worldTitles: 0,
    gpWins: 0,
    podiums: 3,
    poles: 0,
    fastestLaps: 3,
    drivingStyleKo: "높은 코너 미니멈 스피드와 빠른 트랙 적응력을 지닌 천재형 스피드스터",
    drivingStyleEn: "Natural high minimum corner speed and rapid adaptation to changing grip",
    bioKo:
      "카트와 F4·FRECA를 휩쓴 뒤 F3를 건너뛰고 F2를 거쳐 만 18세에 메르세데스 워크스 시트를 꿰찬 이탈리아의 차세대 슈퍼스타입니다.",
    bioEn:
      "Skipping F3 after dominating karting, F4, and FRECA, the Italian prodigy stepped straight into a Mercedes works seat at 18 and quickly proved his front-running speed.",
    highlightsKo: [
      "2025 루키 시즌 포디움 3회 및 패스티스트 랩 3회 기록",
      "이탈리아·ADAC F4 및 FRECA 유럽 포뮬러 연속 제패",
      "메르세데스 주니어 프로그램이 10대부터 육성한 핵심 에이스",
    ],
    highlightsEn: [
      "Scored three podiums and three fastest laps in his 2025 rookie season",
      "Dominant champion across Italian F4, ADAC F4, and FRECA",
      "Flagship prodigy developed through Mercedes' junior academy from age 12",
    ],
  },
  alonso: {
    birthDate: "1981-07-29",
    birthPlaceKo: "스페인 오비에도",
    birthPlaceEn: "Oviedo, Spain",
    heightCm: 171,
    debutYear: 2001,
    worldTitles: 2,
    gpWins: 32,
    podiums: 106,
    poles: 22,
    fastestLaps: 26,
    drivingStyleKo: "타이어·연료·트랙 컨디션을 완벽히 읽어내는 백전노장의 레이스 크래프트",
    drivingStyleEn: "Unmatched race intelligence, adaptive cornering lines, and relentless defensive craft",
    bioKo:
      "400경기 이상 출전한 F1 역대 최다 출전 기록 보유자이자 2회 월드 챔피언입니다. 2026년 아드리안 뉴이와 혼다가 결합한 애스턴 마틴에서 마지막 대도전에 나섭니다.",
    bioEn:
      "F1's most experienced driver with over 400 Grand Prix starts and two World Championships, Alonso unites with Adrian Newey and Honda at Aston Martin for an ambitious 2026 charge.",
    highlightsKo: [
      "2005·2006 F1 2년 연속 월드 챔피언 (르노)",
      "F1 역대 최다 그랑프리 출전 기록 보유 및 106회 포디움",
      "르망 24시 2회 우승 및 FIA WEC 월드 챔피언 달성",
    ],
    highlightsEn: [
      "Back-to-back Formula 1 World Champion in 2005 and 2006",
      "All-time F1 race starts record holder with 32 wins and 106 podiums",
      "Two-time 24 Hours of Le Mans winner and FIA WEC World Champion",
    ],
  },
  stroll: {
    birthDate: "1998-10-29",
    birthPlaceKo: "캐나다 몬트리올",
    birthPlaceEn: "Montreal, Canada",
    heightCm: 182,
    debutYear: 2017,
    worldTitles: 0,
    gpWins: 0,
    podiums: 3,
    poles: 1,
    fastestLaps: 0,
    drivingStyleKo: "오프닝 랩 스타트 감각과 우천 노면에서의 과감한 그립 탐색이 강점",
    drivingStyleEn: "Strong opening-lap starts and confident grip finding in treacherous wet conditions",
    bioKo:
      "2016 유럽 F3 챔피언으로 2017년 만 18세에 F1 데뷔해 최연소 루키 포디움을 기록했으며, 애스턴 마틴의 실버스톤 성장 여정을 처음부터 함께하고 있습니다.",
    bioEn:
      "The 2016 European F3 champion who claimed a rookie podium in Baku at age 18, Stroll brings nine seasons of experience into Aston Martin's 2026 Honda works era.",
    highlightsKo: [
      "2020 터키 GP 우천 예선 생애 첫 폴 포지션 획득",
      "2017 아제르바이잔 GP 최연소 루키 포디움 포함 통산 3포디움",
      "2016 FIA 유럽 포뮬러 3 압도적 우승",
    ],
    highlightsEn: [
      "Stunning wet-weather pole position at the 2020 Turkish Grand Prix",
      "Three career podiums including a historic rookie podium in Baku (2017)",
      "Dominant 2016 FIA European Formula 3 Champion",
    ],
  },
  sainz: {
    birthDate: "1994-09-01",
    birthPlaceKo: "스페인 마드리드",
    birthPlaceEn: "Madrid, Spain",
    heightCm: 178,
    debutYear: 2015,
    worldTitles: 0,
    gpWins: 4,
    podiums: 29,
    poles: 6,
    fastestLaps: 4,
    drivingStyleKo: "데이터 분석 기반의 정교한 셋업 피드백과 '스무스 오퍼레이터'식 일관된 페이스",
    drivingStyleEn: "Analytical setup feedback, tactical awareness, and 'Smooth Operator' consistency",
    bioKo:
      "토로 로소·르노·맥라렌·페라리를 거치며 가는 팀마다 경쟁력을 끌어올린 검증된 우승 드라이버입니다. 윌리엄스 재건 프로젝트의 핵심 기둥으로 활약 중입니다.",
    bioEn:
      "A four-time Grand Prix winner who elevated every team he joined—from McLaren to Ferrari—Sainz brings championship-grade technical feedback to lead Williams' resurgence.",
    highlightsKo: [
      "실버스톤·싱가포르·멜버른·멕시코시티 통산 4승 기록",
      "2025 윌리엄스 합류 후 포디움 복귀로 팀 상승세 견인",
      "전략 판단력과 차량 개발 피드백에서 그리드 최고 수준 평가",
    ],
    highlightsEn: [
      "Four Grand Prix victories across Silverstone, Singapore, Melbourne, and Mexico City",
      "Delivered landmark podium form after joining Williams' rebuild",
      "Widely praised for strategic race calls and technical development insight",
    ],
  },
  albon: {
    birthDate: "1996-03-23",
    birthPlaceKo: "영국 런던 (태국 국적)",
    birthPlaceEn: "London, UK (Thai nationality)",
    heightCm: 186,
    debutYear: 2019,
    worldTitles: 0,
    gpWins: 0,
    podiums: 2,
    poles: 0,
    fastestLaps: 1,
    drivingStyleKo: "부드러운 스티어링 인풋으로 원스톱 전략을 성공시키는 타이어 마술사",
    drivingStyleEn: "Gentle steering inputs that unlock long one-stop stints and resolute defending",
    bioKo:
      "레드불에서 2차례 포디움을 기록한 뒤 2022년 윌리엄스에 합류해 수년간 팀의 에이스로 활약하며 그로브 팩토리의 부활 기반을 닦았습니다.",
    bioEn:
      "A two-time F1 podium finisher with Red Bull who became Williams' talisman from 2022 onward, Albon has anchored Grove's climb back toward the front of the midfield.",
    highlightsKo: [
      "2020 토스카나·바레인 GP 통산 2회 포디움 달성",
      "윌리엄스 부활기의 핵심 포인트 스코어러이자 팀 리더",
      "긴 스틴트 타이어 관리와 수비 드라이빙의 강자",
    ],
    highlightsEn: [
      "Two career F1 podiums at Mugello and Bahrain in 2020",
      "Long-time points anchor and cultural leader of Williams' rebuild",
      "Standout tire-preservation specialist in extended race stints",
    ],
  },
  gasly: {
    birthDate: "1996-02-07",
    birthPlaceKo: "프랑스 루앙",
    birthPlaceEn: "Rouen, France",
    heightCm: 177,
    debutYear: 2017,
    worldTitles: 0,
    gpWins: 1,
    podiums: 5,
    poles: 0,
    fastestLaps: 3,
    drivingStyleKo: "날카로운 예선 퍼포먼스와 혼전 레이스에서 기회를 포착하는 승부사 기질",
    drivingStyleEn: "Sharp qualifying punch paired with opportunistic racecraft in chaotic Grands Prix",
    bioKo:
      "2020 몬차 이탈리아 GP에서 기적의 우승을 일궈낸 프랑스 드라이버로, 알핀의 에이스로서 2026년 메르세데스 파워유닛 전환기를 진두지휘합니다.",
    bioEn:
      "Winner of the unforgettable 2020 Italian Grand Prix at Monza, Gasly leads Alpine into its new Mercedes-powered chapter with veteran speed and composure.",
    highlightsKo: [
      "2020 이탈리아 GP(몬차) 감격의 F1 첫 우승",
      "2024 상파울루 GP 우천 더블 포디움 등 통산 5회 포디움",
      "2016 GP2 시리즈 챔피언 및 슈퍼포뮬러 종합 2위",
    ],
    highlightsEn: [
      "Memorable maiden F1 victory at the 2020 Italian Grand Prix",
      "Five career podiums including Alpine's heroic 2024 wet São Paulo charge",
      "2016 GP2 Series Champion",
    ],
  },
  colapinto: {
    birthDate: "2003-05-27",
    birthPlaceKo: "아르헨티나 필라르",
    birthPlaceEn: "Pilar, Argentina",
    heightCm: 174,
    debutYear: 2024,
    worldTitles: 0,
    gpWins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    drivingStyleKo: "과감한 시가지 서킷 적응력과 공격적인 배틀을 즐기는 남미형 파이터",
    drivingStyleEn: "Brave street-circuit commitment and fearless wheel-to-wheel fighting spirit",
    bioKo:
      "23년 만에 아르헨티나 국적 드라이버로 F1에 등장해 데뷔 직후 포인트 피니시로 강렬한 인상을 남겼고, 알핀 정규 시트로 2026 풀시즌에 나섭니다.",
    bioEn:
      "Argentina's first F1 racer in 23 years, Colapinto turned heads with instant points finishes in his 2024 cameo and now takes on a full 2026 campaign with Alpine.",
    highlightsKo: [
      "2024 아제르바이잔 GP 8위로 데뷔 2경기 만에 포인트 획득",
      "2001년 가스톤 마자카네 이후 첫 아르헨티나 F1 드라이버",
      "스페인 F4 챔피언 및 F3·F2 우승 경력 보유",
    ],
    highlightsEn: [
      "Scored points in just his second Grand Prix start (8th in Baku 2024)",
      "First Argentine Formula 1 driver since 2001",
      "Spanish F4 champion and multiple race winner in F3 and F2",
    ],
  },
  lawson: {
    birthDate: "2002-02-11",
    birthPlaceKo: "뉴질랜드 헤이스팅스",
    birthPlaceEn: "Hastings, New Zealand",
    heightCm: 174,
    debutYear: 2023,
    worldTitles: 0,
    gpWins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    drivingStyleKo: "타협 없는 휠투휠 배틀과 낯선 서킷에서도 즉각 페이스를 끌어내는 적응력",
    drivingStyleEn: "Uncompromising wheel-to-wheel aggression and instant speed on unfamiliar circuits",
    bioKo:
      "DTM과 일본 슈퍼포뮬러에서 검증된 실전 감각을 바탕으로 F1 대체 출전마다 포인트를 따내며 존재감을 각인시켰고, 2026년 레이싱 불스의 리더로 나섭니다.",
    bioEn:
      "Forged in DTM and Japan's Super Formula before impressing in multiple F1 substitute stints, Lawson anchors Racing Bulls in 2026 as the team's experienced benchmark.",
    highlightsKo: [
      "2023 싱가포르 GP 등 대체 출전 무대에서 즉각 포인트 획득",
      "2023 일본 슈퍼포뮬러 루키 시즌 종합 2위",
      "2021 DTM 최연소 우승자 및 종합 2위",
    ],
    highlightsEn: [
      "Scored points immediately during substitute appearances including Singapore 2023",
      "2023 Japanese Super Formula Championship runner-up as a rookie",
      "Youngest-ever DTM race winner and 2021 championship runner-up",
    ],
  },
  lindblad: {
    birthDate: "2007-08-08",
    birthPlaceKo: "영국 버지니아 워터",
    birthPlaceEn: "Virginia Water, United Kingdom",
    heightCm: 175,
    debutYear: 2026,
    worldTitles: 0,
    gpWins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    drivingStyleKo: "예리한 예선 페이스와 압도적 추월 본능을 지닌 2026 그리드 최연소 루키",
    drivingStyleEn: "Electric raw pace and decisive racecraft as the youngest rookie on the 2026 grid",
    bioKo:
      "레드불 주니어 팀이 차세대 프랜차이즈 스타로 점찍은 2007년생 초신성입니다. 마카오 F4·F3·F2를 초고속으로 통과해 만 18세에 F1 데뷔 무대를 밟습니다.",
    bioEn:
      "Red Bull's next-generation jewel born in 2007, Lindblad rocketed through F4, F3, and F2 at lightning speed to make his Formula 1 debut at just 18 years old.",
    highlightsKo: [
      "2026 F1 그리드 최연소 정규 루키 드라이버",
      "2025 포뮬러 레지널 오세아니아 챔피언 및 F2 우승",
      "2024 FIA F3 실버스톤 스프린트·피처 더블 우승 (최연소 기록)",
    ],
    highlightsEn: [
      "Youngest full-time rookie on the 2026 Formula 1 grid",
      "2025 Formula Regional Oceania Champion and F2 race winner",
      "Swept both Silverstone races in FIA F3 as the series' youngest winner",
    ],
  },
  ocon: {
    birthDate: "1996-09-17",
    birthPlaceKo: "프랑스 에브뢰",
    birthPlaceEn: "Évreux, France",
    heightCm: 186,
    debutYear: 2016,
    worldTitles: 0,
    gpWins: 1,
    podiums: 4,
    poles: 0,
    fastestLaps: 1,
    drivingStyleKo: "강인한 방어전과 극한 우천 상황에서 빛나는 끈질긴 레이스 운영",
    drivingStyleEn: "Tenacious defensive racecraft and standout composure in chaotic wet Grands Prix",
    bioKo:
      "2021 헝가리 GP 우승과 모나코·상파울루 포디움을 거머쥔 베테랑으로, 하스 F1 팀의 에이스로서 올리버 베어먼과 함께 중위권 도약을 이끌고 있습니다.",
    bioEn:
      "The 2021 Hungarian GP winner and four-time podium finisher leads Haas F1 Team with battle-hardened experience alongside rising star Oliver Bearman.",
    highlightsKo: [
      "2021 헝가리 GP F1 커리어 첫 우승 달성",
      "2023 모나코 GP 3위·2024 상파울루 GP 우천 2위 포디움",
      "2014 유럽 F3(베르스타펜 제치고 우승) 및 2015 GP3 챔피언",
    ],
    highlightsEn: [
      "Breakthrough Formula 1 victory at the 2021 Hungarian Grand Prix",
      "Standout podiums in Monaco (2023) and a wet São Paulo GP (2024)",
      "2014 European F3 and 2015 GP3 Series Champion",
    ],
  },
  bearman: {
    birthDate: "2005-05-08",
    birthPlaceKo: "영국 첼름스퍼드",
    birthPlaceEn: "Chelmsford, United Kingdom",
    heightCm: 184,
    debutYear: 2024,
    worldTitles: 0,
    gpWins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    drivingStyleKo: "초고속 시가지 서킷에서도 주눅 들지 않는 정교한 어택과 빠른 학습 곡선",
    drivingStyleEn: "Fearless commitment on high-speed street tracks paired with rapid learning",
    bioKo:
      "2024 사우디 GP에서 페라리 대체 출전으로 데뷔전 7위를 기록하며 전 세계의 시선을 사로잡은 페라리 아카데미 출신의 영국 차세대 주자입니다.",
    bioEn:
      "A Ferrari Driver Academy graduate who stunned the paddock with P7 on his short-notice Ferrari debut in Jeddah 2024, Bearman is a cornerstone of Haas's future.",
    highlightsKo: [
      "2024 사우디 GP 만 18세 페라리 데뷔전 7위 (페라리 최연소 출전자)",
      "2024 바쿠 하스 대체 출전까지 두 팀 소속으로 연속 데뷔 포인트",
      "2021 이탈리아·ADAC F4 동시 석권",
    ],
    highlightsEn: [
      "Finished 7th on his short-notice Ferrari debut in Jeddah 2024 at age 18",
      "Scored points in his first two starts for two different constructors (Ferrari & Haas)",
      "Winner of both Italian F4 and ADAC F4 titles in 2021",
    ],
  },
  hulkenberg: {
    birthDate: "1987-08-19",
    birthPlaceKo: "독일 에머리히 암 라인",
    birthPlaceEn: "Emmerich am Rhein, Germany",
    heightCm: 184,
    debutYear: 2010,
    worldTitles: 0,
    gpWins: 0,
    podiums: 1,
    poles: 1,
    fastestLaps: 2,
    drivingStyleKo: "중위권 머신으로 Q3를 밥 먹듯 진출하는 예선 집중력과 노련한 개발 피드백",
    drivingStyleEn: "Relentless Q3 qualifying giant-killing and veteran chassis-development feedback",
    bioKo:
      "2015 르망 24시 우승자이자 F1 최고의 예선 전문가 중 한 명으로, 2025년 염원의 F1 첫 포디움을 달성한 뒤 독일 팩토리 아우디의 원년 에이스로 합류했습니다.",
    bioEn:
      "A 2015 Le Mans 24 Hours winner and acclaimed qualifying specialist, Hülkenberg finally claimed his long-awaited maiden F1 podium in 2025 before spearheading Audi's 2026 factory debut.",
    highlightsKo: [
      "2025 시즌 마침내 염원의 F1 커리어 첫 포디움 달성",
      "2015 르망 24시 포르쉐 팩토리 팀 종합 우승",
      "2010 브라질 GP 루키 시즌 폴 포지션 및 아우디 워크스 초대 에이스",
    ],
    highlightsEn: [
      "Finally secured his celebrated maiden Formula 1 podium in 2025",
      "2015 24 Hours of Le Mans overall winner with Porsche",
      "2010 Brazilian GP rookie polesitter and Audi's inaugural German works leader",
    ],
  },
  bortoleto: {
    birthDate: "2004-10-14",
    birthPlaceKo: "브라질 상파울루",
    birthPlaceEn: "São Paulo, Brazil",
    heightCm: 175,
    debutYear: 2025,
    worldTitles: 0,
    gpWins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    drivingStyleKo: "긴 시즌을 안정적으로 완주하며 결정적 순간에 승부수를 띄우는 영리한 레이서",
    drivingStyleEn: "Intelligent championship pacing paired with bold decisive overtakes",
    bioKo:
      "F3(2023)와 F2(2024)를 연속 루키 시즌에 석권하며 브라질 F1의 부활을 알린 초신성입니다. 자우버에서 데뷔한 뒤 아우디 워크스 팀의 미래를 책임집니다.",
    bioEn:
      "Reviving Brazil's F1 heritage after winning F3 (2023) and F2 (2024) back-to-back as a rookie, Bortoleto transitions with Hinwil into Audi's factory era.",
    highlightsKo: [
      "FIA F3(2023)·FIA F2(2024) 연속 루키 시즌 챔피언 (피아스트리 이후 최초)",
      "2024 F2 몬차 피처 레이스 최후미(22위) 출발 대역전 우승",
      "2017 펠리페 마사 이후 첫 브라질 풀타임 정규 F1 드라이버",
    ],
    highlightsEn: [
      "Back-to-back rookie champion in FIA F3 (2023) and FIA F2 (2024)",
      "Famous last-to-first (P22 to P1) victory at Monza in F2 2024",
      "Brazil's first full-time F1 driver since Felipe Massa in 2017",
    ],
  },
  perez: {
    birthDate: "1990-01-26",
    birthPlaceKo: "멕시코 과달라하라",
    birthPlaceEn: "Guadalajara, Mexico",
    heightCm: 173,
    debutYear: 2011,
    worldTitles: 0,
    gpWins: 6,
    podiums: 39,
    poles: 3,
    fastestLaps: 12,
    drivingStyleKo: "리어 타이어 수명을 극한까지 늘리는 '타이어 위스퍼러'이자 시가지 서킷의 강자",
    drivingStyleEn: "Famed 'tire whisperer' renowned for rear-tire preservation and street-circuit mastery",
    bioKo:
      "모나코·바쿠·싱가포르·제다 등 난코스 시가지 서킷에서 유독 강한 '시가지의 왕'입니다. 2026년 신규 팀 캐딜락의 초대 에이스로 F1 그리드에 화려하게 복귀했습니다.",
    bioEn:
      "The 'King of the Streets' with victories in Monaco, Baku, Singapore, and Jeddah, Pérez returns to Formula 1 in 2026 to spearhead Cadillac's maiden campaign.",
    highlightsKo: [
      "통산 6승·39포디움 (모나코·바쿠 2회·싱가포르·제다·사키르 우승)",
      "2023 F1 월드 드라이버 챔피언십 종합 2위",
      "캐딜락 F1 팀 창단 원년 핵심 개발 드라이버",
    ],
    highlightsEn: [
      "Six-time Grand Prix winner including Monaco, Singapore, Jeddah, and twice in Baku",
      "2023 Formula 1 World Drivers' Championship runner-up",
      "Marquee veteran spearheading Cadillac's inaugural 2026 season",
    ],
  },
  bottas: {
    birthDate: "1989-08-28",
    birthPlaceKo: "핀란드 나스톨라",
    birthPlaceEn: "Nastola, Finland",
    heightCm: 173,
    debutYear: 2013,
    worldTitles: 0,
    gpWins: 10,
    podiums: 67,
    poles: 20,
    fastestLaps: 19,
    drivingStyleKo: "매끄러운 코너링과 103경기 연속 Q3 진출 기록이 말해주는 예선 안정감",
    drivingStyleEn: "Smooth cornering precision backed by a historic 103-race Q3 qualifying streak",
    bioKo:
      "메르세데스 시절 5년 연속 컨스트럭터 타이틀을 합작하며 10승·20폴·67포디움을 쌓은 핀란드 베테랑입니다. 페레즈와 함께 신생 캐딜락의 기틀을 다집니다.",
    bioEn:
      "A 10-time Grand Prix winner and 20-time polesitter who helped Mercedes secure five straight Constructors' titles, Bottas pairs with Pérez to build Cadillac from the ground up.",
    highlightsKo: [
      "통산 10승·20폴 포지션·67포디움 달성",
      "2019·2020 F1 월드 드라이버 챔피언십 2년 연속 종합 2위",
      "메르세데스 시절 103경기 연속 Q3 진출 대기록 보유",
    ],
    highlightsEn: [
      "10 Grand Prix victories, 20 pole positions, and 67 podium finishes",
      "Back-to-back F1 World Championship runner-up in 2019 and 2020",
      "Held an extraordinary 103-consecutive-race Q3 streak with Mercedes",
    ],
  },
};

export function getDriverDetail(driverId: string): DriverDetailProfile | null {
  return DRIVER_DETAILS_BY_ID[driverId] ?? null;
}
