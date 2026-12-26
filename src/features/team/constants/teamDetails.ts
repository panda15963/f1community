export interface TeamDetailProfile {
  founded: number;
  f1DebutKo: string;
  f1DebutEn: string;
  chassis2026: string;
  technicalDirector: string;
  wccTitles: number;
  wdcTitles: number;
  gpWins: number;
  polePositions: number;
  bioKo: string;
  bioEn: string;
  outlook2026Ko: string;
  outlook2026En: string;
  strengthsKo: string[];
  strengthsEn: string[];
}

export const TEAM_DETAILS_BY_ID: Record<string, TeamDetailProfile> = {
  mclaren: {
    founded: 1963,
    f1DebutKo: "1966 모나코 GP",
    f1DebutEn: "1966 Monaco GP",
    chassis2026: "MCL40",
    technicalDirector: "Rob Marshall / Peter Prodromou",
    wccTitles: 10,
    wdcTitles: 13,
    gpWins: 203,
    polePositions: 177,
    bioKo:
      "브루스 맥라렌이 창립한 영국 워킹 기반의 명문 컨스트럭터입니다. 최근 2년 연속 컨스트럭터 타이틀과 2025 드라이버 챔피언십을 석권하며 현대 F1의 최강자로 군림하고 있습니다.",
    bioEn:
      "Founded by Bruce McLaren in Woking, UK, McLaren is one of Formula 1's most storied constructors. Back-to-back Constructors' titles and the 2025 Drivers' crown put them at the summit of modern F1.",
    outlook2026Ko:
      "메르세데스 신형 하이브리드 파워유닛과 최상급 에어로 개발력을 결합해 2026 신규 규정에서도 타이틀 방어의 가장 유력한 후보로 꼽힙니다.",
    outlook2026En:
      "Combining Mercedes' next-generation hybrid power unit with class-leading aerodynamic efficiency, McLaren enter the 2026 regulation reset as prime title defenders.",
    strengthsKo: ["고속 코너 에어로 밸런스", "타이어 온도 관리", "민첩한 업그레이드 개발"],
    strengthsEn: ["High-speed aero balance", "Tire thermal management", "Rapid in-season upgrades"],
  },
  ferrari: {
    founded: 1929,
    f1DebutKo: "1950 모나코 GP",
    f1DebutEn: "1950 Monaco GP",
    chassis2026: "SF-26",
    technicalDirector: "Loïc Serra",
    wccTitles: 16,
    wdcTitles: 15,
    gpWins: 248,
    polePositions: 254,
    bioKo:
      "1950년 F1 출범 이후 단 한 시즌도 빠지지 않고 출전한 유일한 팀이자, 통산 최다 우승·최다 컨스트럭터 타이틀을 보유한 마라넬로의 상징입니다.",
    bioEn:
      "The only constructor to compete in every Formula 1 World Championship since 1950, Scuderia Ferrari holds the all-time records for Grand Prix victories and Constructors' titles.",
    outlook2026Ko:
      "샤를 르클레르와 루이스 해밀턴의 드림 라인업, 자체 개발 2026 파워유닛과 액티브 에어로 패키지로 2008년 이후 첫 컨스트럭터 타이틀 탈환을 노립니다.",
    outlook2026En:
      "With Charles Leclerc and Lewis Hamilton spearheading an all-new in-house 2026 power unit and active-aero package, Maranello targets its first Constructors' crown since 2008.",
    strengthsKo: ["자체 섀시·PU 수직 통합", "예선 원랩 폭발력", "최강의 드라이버 듀오"],
    strengthsEn: ["Full chassis-PU integration", "One-lap qualifying pace", "Superstar driver pairing"],
  },
  "red-bull": {
    founded: 2005,
    f1DebutKo: "2005 호주 GP",
    f1DebutEn: "2005 Australian GP",
    chassis2026: "RB22",
    technicalDirector: "Pierre Waché",
    wccTitles: 6,
    wdcTitles: 8,
    gpWins: 130,
    polePositions: 111,
    bioKo:
      "재규어 레이싱 인수로 탄생한 밀턴 케인즈의 강호로, 과감한 공력 혁신과 공격적인 레이스 전략, 세계 최정상급 피트스톱 실행력으로 두 차례의 왕조를 세웠습니다.",
    bioEn:
      "Born from the acquisition of Jaguar Racing in Milton Keynes, Red Bull Racing built two championship dynasties on bold aerodynamics, aggressive race strategy, and benchmark pit stops.",
    outlook2026Ko:
      "포드와 공동 개발한 자체 첫 파워유닛(Red Bull Ford Powertrains) 데뷔 시즌입니다. 막스 베르스타펜의 압도적 기량과 신예 이삭 하자르의 패기가 결합됩니다.",
    outlook2026En:
      "2026 marks the debut of Red Bull Ford Powertrains, the team's first in-house power unit, pairing four-time champion Max Verstappen with rising talent Isack Hadjar.",
    strengthsKo: ["업계 최속 피트스톱", "공격적 레이스 전략", "베르스타펜 중심의 개발력"],
    strengthsEn: ["Benchmark pit stops", "Decisive race strategy", "Verstappen-led development"],
  },
  mercedes: {
    founded: 1954,
    f1DebutKo: "1954 프랑스 GP",
    f1DebutEn: "1954 French GP",
    chassis2026: "F1 W17",
    technicalDirector: "James Allison",
    wccTitles: 8,
    wdcTitles: 9,
    gpWins: 131,
    polePositions: 143,
    bioKo:
      "브랙클리 섀시 본부와 브릭스워스 HPP 엔진 본부를 양축으로, 2014~2021년 F1 역사상 전무후무한 8년 연속 컨스트럭터 타이틀을 달성한 실버 애로우즈입니다.",
    bioEn:
      "Anchored by its Brackley chassis headquarters and Brixworth HPP engine division, the Silver Arrows won an unprecedented eight consecutive Constructors' titles from 2014 to 2021.",
    outlook2026Ko:
      "2026년 전기 출력 비중이 50%로 확대되는 신형 하이브리드 엔진 규정에서 브릭스워스의 전동화 기술력이 다시 한 번 판도를 뒤흔들 핵심 변수로 평가받습니다.",
    outlook2026En:
      "With 2026 regulations elevating electrical power to a 50/50 split, Brixworth's hybrid engineering makes Mercedes a formidable threat with George Russell and Kimi Antonelli.",
    strengthsKo: ["브릭스워스 하이브리드 PU 기술", "체계적인 엔지니어링 프로세스", "세대교체 라인업 완성"],
    strengthsEn: ["Brixworth hybrid PU expertise", "Methodical engineering depth", "Balanced veteran-prodigy duo"],
  },
  "aston-martin": {
    founded: 2021,
    f1DebutKo: "1959 네덜란드 GP (현 체제 2021)",
    f1DebutEn: "1959 Dutch GP (Modern era 2021)",
    chassis2026: "AMR26",
    technicalDirector: "Adrian Newey / Enrico Cardile",
    wccTitles: 0,
    wdcTitles: 0,
    gpWins: 0,
    polePositions: 0,
    bioKo:
      "실버스톤에 최첨단 AMR 테크놀로지 캠퍼스와 전용 풍동 시설을 완공하며 팩토리 수준의 챔피언십 컨텐더로 도약 중인 영국의 럭셔리 워크스 팀입니다.",
    bioEn:
      "Backed by a state-of-the-art Silverstone AMR Technology Campus and brand-new wind tunnel, Aston Martin is transforming into a full-fledged works championship contender.",
    outlook2026Ko:
      "혼다와의 독점 워크스 파워유닛 파트너십과 전설적인 설계자 아드리안 뉴이의 첫 작품 AMR26이 공개되는 해로, 2026년 최대의 다크호스입니다.",
    outlook2026En:
      "Featuring an exclusive Honda works power unit partnership and Adrian Newey's first full Aston Martin chassis, the AMR26 is one of 2026's most anticipated packages.",
    strengthsKo: ["아드리안 뉴이 설계 총괄", "혼다 독점 워크스 PU", "최신 실버스톤 캠퍼스·풍동"],
    strengthsEn: ["Adrian Newey design leadership", "Exclusive Honda works PU", "Brand-new Silverstone wind tunnel"],
  },
  williams: {
    founded: 1977,
    f1DebutKo: "1977 스페인 GP",
    f1DebutEn: "1977 Spanish GP",
    chassis2026: "FW48",
    technicalDirector: "Pat Fry",
    wccTitles: 9,
    wdcTitles: 7,
    gpWins: 114,
    polePositions: 128,
    bioKo:
      "프랭크 윌리엄스 경과 패트릭 헤드가 세운 그로브의 전설적인 독립 컨스트럭터입니다. 9회의 컨스트럭터 타이틀을 보유하며 제임스 바울스 체제 아래 전면 현대화를 추진 중입니다.",
    bioEn:
      "Founded by Sir Frank Williams and Patrick Head in Grove, Williams holds nine Constructors' titles and is undergoing a deep technical modernization under James Vowles.",
    outlook2026Ko:
      "카를로스 사인츠와 알렉스 알본이라는 중위권 최강급 라인업에 메르세데스 신형 PU를 얹어 상위권 복귀의 분수령을 맞았습니다.",
    outlook2026En:
      "Armed with Mercedes' 2026 power unit and a proven race-winning duo in Carlos Sainz and Alex Albon, Williams aims to spearhead the midfield battle and threaten podiums.",
    strengthsKo: ["직선 최고속도 효율", "검증된 베테랑 드라이버 조합", "디지털·시뮬레이션 인프라 혁신"],
    strengthsEn: ["Straight-line aero efficiency", "Experienced driver lineup", "Modernized simulation infrastructure"],
  },
  alpine: {
    founded: 1981,
    f1DebutKo: "1981 (톨먼·베네통·르노 계보)",
    f1DebutEn: "1981 (Toleman/Benetton/Renault lineage)",
    chassis2026: "A526",
    technicalDirector: "David Sanchez",
    wccTitles: 2,
    wdcTitles: 2,
    gpWins: 21,
    polePositions: 20,
    bioKo:
      "영국 엔스톤 팩토리의 유구한 챔피언십 DNA(베네통·르노 시절 포함)를 잇는 르노 그룹 산하의 프랑스 스포츠카 브랜드 F1 팀입니다.",
    bioEn:
      "Carrying the Enstone factory's championship heritage from the Benetton and Renault eras, Alpine represents Renault Group's flagship motorsport brand in Formula 1.",
    outlook2026Ko:
      "2026년부터 비리-샤티용 자체 엔진 대신 메르세데스 커스터머 파워유닛·기어박스를 채택하는 대담한 전환을 단행해 엔스톤 섀시 역량에 집중합니다.",
    outlook2026En:
      "Transitioning to Mercedes customer power units and gearboxes for 2026 allows Enstone to focus full resources on chassis competitiveness for Pierre Gasly and Franco Colapinto.",
    strengthsKo: ["엔스톤 섀시·에어로 노하우", "메르세데스 PU 전환 효과", "우천·변동성 레이스 강점"],
    strengthsEn: ["Enstone chassis heritage", "Mercedes PU switch boost", "Strong mixed-weather execution"],
  },
  "racing-bulls": {
    founded: 2006,
    f1DebutKo: "2006 바레인 GP (토로 로소 계보)",
    f1DebutEn: "2006 Bahrain GP (Toro Rosso lineage)",
    chassis2026: "VCARB 03",
    technicalDirector: "Tim Goss / Jody Egginton",
    wccTitles: 0,
    wdcTitles: 0,
    gpWins: 2,
    polePositions: 1,
    bioKo:
      "이탈리아 파엔차(구 미나르디·토로 로소·알파타우리)에 기반을 두고 레드불 주니어 드라이버들의 산실이자 날카로운 중위권 경쟁자로 활약하는 팀입니다.",
    bioEn:
      "Based in Faenza, Italy with roots in Minardi and Toro Rosso, Racing Bulls serves as both Red Bull's premier talent incubator and a sharp midfield points contender.",
    outlook2026Ko:
      "레드불 포드 파워트레인과 밀턴 케인즈 에어로 캠퍼스와의 시너지를 활용해 리암 로슨과 18세 초신성 아비드 린드블라드의 성장을 이끕니다.",
    outlook2026En:
      "Leveraging Red Bull Ford Powertrains and its expanded UK aero base, Racing Bulls pairs Liam Lawson's racecraft with teenage prodigy Arvid Lindblad's debut campaign.",
    strengthsKo: ["레드불 기술 시너지", "저속·테크니컬 서킷 기민성", "주니어 육성 파이프라인"],
    strengthsEn: ["Red Bull technical synergy", "Low-speed circuit agility", "Proven talent development"],
  },
  haas: {
    founded: 2016,
    f1DebutKo: "2016 호주 GP",
    f1DebutEn: "2016 Australian GP",
    chassis2026: "VF-26",
    technicalDirector: "Andrea De Zordo",
    wccTitles: 0,
    wdcTitles: 0,
    gpWins: 0,
    polePositions: 1,
    bioKo:
      "미국 노스캐롤라이나 카나폴리스에 본사를 두고 영국 밴버리·이탈리아 마라넬로 거점을 연계 운영하는 효율 중심의 미국 컨스트럭터입니다.",
    bioEn:
      "Headquartered in Kannapolis, North Carolina with engineering hubs in Banbury and Maranello, Haas F1 Team operates Formula 1's leanest modern business model.",
    outlook2026Ko:
      "토요타 가주 레이싱(TGR)과의 타이틀·기술 파트너십 확대 및 페라리 2026 PU를 바탕으로 에스테반 오콘과 올리버 베어먼이 안정적인 포인트 피니시를 노립니다.",
    outlook2026En:
      "Strengthened by an expanded Toyota Gazoo Racing technical alliance and Ferrari's 2026 power unit, Esteban Ocon and Oliver Bearman target consistent midfield points.",
    strengthsKo: ["페라리 PU·토요타 기술 협력", "초슬림 고효율 운영 구조", "노련미+신예 조화"],
    strengthsEn: ["Ferrari PU & Toyota alliance", "High-efficiency lean model", "Veteran-rookie synergy"],
  },
  audi: {
    founded: 2026,
    f1DebutKo: "2026 호주 GP (자우버 1993 계보 승계)",
    f1DebutEn: "2026 Australian GP (Sauber 1993 lineage)",
    chassis2026: "R26",
    technicalDirector: "James Key",
    wccTitles: 0,
    wdcTitles: 0,
    gpWins: 1,
    polePositions: 1,
    bioKo:
      "스위스 힌빌의 자우버 모터스포츠를 100% 인수하고 독일 노이부르크 엔진 팩토리를 신설해 2026년 공식 출범한 아우디의 풀 팩토리 워크스 팀입니다.",
    bioEn:
      "Born from the full acquisition of Hinwil's Sauber Motorsport and a dedicated Neuburg power unit campus, Audi enters 2026 as a full German factory works constructor.",
    outlook2026Ko:
      "마티아 비노토·조나단 휘틀리 지휘 아래 자체 개발 첫 F1 하이브리드 PU를 트랙에 올립니다. 니코 휠켄베르크의 개발 경험과 가브리엘 보르톨레토의 잠재력에 기대를 겁니다.",
    outlook2026En:
      "Led by Mattia Binotto and Jonathan Wheatley, Audi debuts its maiden F1 power unit with veteran developer Nico Hülkenberg alongside reigning junior champion Gabriel Bortoleto.",
    strengthsKo: ["독일·스위스 풀 워크스 체제", "비노토·휘틀리 경영진", "힌빌 풍동·노이부르크 PU 통합"],
    strengthsEn: ["Full German-Swiss works setup", "Championship-caliber leadership", "Integrated Hinwil-Neuburg ops"],
  },
  cadillac: {
    founded: 2026,
    f1DebutKo: "2026 호주 GP",
    f1DebutEn: "2026 Australian GP",
    chassis2026: "MAC-26",
    technicalDirector: "Nick Chester",
    wccTitles: 0,
    wdcTitles: 0,
    gpWins: 0,
    polePositions: 0,
    bioKo:
      "제너럴 모터스(GM)와 TWG 모터스포츠가 합작해 10년 만에 F1 그리드의 11번째 팀으로 합류한 미국 대표 럭셔리 워크스 프로젝트입니다.",
    bioEn:
      "Backed by General Motors and TWG Motorsports, Cadillac joins the 2026 grid as Formula 1's 11th constructor—the first all-new entry in a decade.",
    outlook2026Ko:
      "초기 시즌에는 페라리 파워유닛을 사용해 안정성을 확보하고, 총 16승을 합작한 베테랑 세르히오 페레즈·발테리 보타스 조합으로 빠르게 데이터와 경쟁력을 축적합니다.",
    outlook2026En:
      "Running Ferrari customer power ahead of GM's future works engine, Cadillac leans on seasoned race winners Sergio Pérez and Valtteri Bottas to fast-track chassis development.",
    strengthsKo: ["GM·TWG 막강한 자본력", "도합 16승 베테랑 드라이버 듀오", "영국·미국 듀얼 R&D 거점"],
    strengthsEn: ["GM & TWG industrial backing", "16-win veteran driver pairing", "Dual US-UK engineering bases"],
  },
};

export function getTeamDetail(teamId: string): TeamDetailProfile | null {
  return TEAM_DETAILS_BY_ID[teamId] ?? null;
}
