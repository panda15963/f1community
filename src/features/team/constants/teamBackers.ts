export type BackerType = "parent" | "investor" | "tech";

export interface TeamInvestor {
  id: string;
  name: string;
  type: BackerType;
  country: string;
  roleKo: string;
  roleEn: string;
  domain?: string;
  accentHex?: string;
  isPerson?: boolean;
}

export interface TeamSponsor {
  name: string;
  tier: "title" | "principal";
  sectorKo: string;
  sectorEn: string;
  domain: string;
  accentHex?: string;
}

export interface TeamBackerProfile {
  investors: TeamInvestor[];
  sponsors: TeamSponsor[];
}

/**
 * 2026 Formula 1 grid ownership, equity investors, and major commercial/title sponsors.
 */
export const TEAM_BACKERS_BY_ID: Record<string, TeamBackerProfile> = {
  mclaren: {
    investors: [
      {
        id: "mumtalakat",
        name: "Bahrain Mumtalakat Holding",
        type: "parent",
        country: "BHR",
        roleKo: "바레인 국부펀드 · 맥라렌 그룹 대주주",
        roleEn: "Bahrain Sovereign Wealth Fund · Majority Owner",
        domain: "mumtalakat.bh",
        accentHex: "#CE1126",
      },
      {
        id: "cyvn",
        name: "CYVN Holdings",
        type: "investor",
        country: "UAE",
        roleKo: "아부다비 전략 투자사 · 그룹 지분 투자",
        roleEn: "Abu Dhabi Investment Vehicle · Strategic Equity",
        domain: "cyvnholdings.com",
        accentHex: "#FF8000",
      },
      {
        id: "msp-sports",
        name: "MSP Sports Capital",
        type: "investor",
        country: "USA",
        roleKo: "미국 스포츠 사모펀드 · 레이싱 소수 지분",
        roleEn: "US Sports PE Fund · Racing Minority Stake",
        domain: "mspsportscapital.com",
        accentHex: "#2563EB",
      },
    ],
    sponsors: [
      { name: "Mastercard", tier: "title", sectorKo: "결제 · 금융", sectorEn: "Payments", domain: "mastercard.com", accentHex: "#EB001B" },
      { name: "OKX", tier: "principal", sectorKo: "디지털 자산", sectorEn: "Web3 / Exchange", domain: "okx.com", accentHex: "#111111" },
      { name: "Google Chrome", tier: "principal", sectorKo: "테크 · 소프트웨어", sectorEn: "Technology", domain: "google.com", accentHex: "#4285F4" },
      { name: "Cisco", tier: "principal", sectorKo: "네트워크", sectorEn: "Networking", domain: "cisco.com", accentHex: "#049FD9" },
      { name: "DP World", tier: "principal", sectorKo: "글로벌 물류", sectorEn: "Logistics", domain: "dpworld.com", accentHex: "#1E1464" },
      { name: "Dell Technologies", tier: "principal", sectorKo: "IT 인프라", sectorEn: "IT Hardware", domain: "dell.com", accentHex: "#007DB8" },
      { name: "Monster Energy", tier: "principal", sectorKo: "음료", sectorEn: "Beverage", domain: "monsterenergy.com", accentHex: "#84CC16" },
    ],
  },
  ferrari: {
    investors: [
      {
        id: "exor",
        name: "Exor N.V.",
        type: "parent",
        country: "NLD/ITA",
        roleKo: "아녤리 가문 지주사 · 최대 주주 (의결권 ~36%)",
        roleEn: "Agnelli Family Holding · Largest Shareholder (~36% voting)",
        domain: "exor.com",
        accentHex: "#1E3A8A",
      },
      {
        id: "piero-ferrari",
        name: "Piero Ferrari",
        type: "investor",
        country: "ITA",
        roleKo: "창립자 엔초 페라리 아들 · 핵심 개인 주주 (~10%)",
        roleEn: "Son of Enzo Ferrari · Key Shareholder (~10%)",
        domain: "ferrari.com",
        accentHex: "#E8002D",
        isPerson: true,
      },
      {
        id: "ferrari-nv",
        name: "Ferrari N.V. (NYSE: RACE)",
        type: "parent",
        country: "ITA",
        roleKo: "페라리 본사 상장 법인 · 팩토리 운영",
        roleEn: "Publicly Traded Parent · Works Team Operator",
        domain: "ferrari.com",
        accentHex: "#E8002D",
      },
    ],
    sponsors: [
      { name: "HP", tier: "title", sectorKo: "타이틀 · IT/컴퓨팅", sectorEn: "Title · Technology", domain: "hp.com", accentHex: "#0096D6" },
      { name: "Shell", tier: "principal", sectorKo: "연료 · 윤활유", sectorEn: "Energy & Fuel", domain: "shell.com", accentHex: "#FBCE07" },
      { name: "UniCredit", tier: "principal", sectorKo: "글로벌 은행", sectorEn: "Banking", domain: "unicreditgroup.eu", accentHex: "#E2001A" },
      { name: "IBM", tier: "principal", sectorKo: "AI · 클라우드", sectorEn: "AI & Cloud", domain: "ibm.com", accentHex: "#0F62FE" },
      { name: "PUMA", tier: "principal", sectorKo: "팀웨어", sectorEn: "Apparel", domain: "puma.com", accentHex: "#111111" },
      { name: "AWS", tier: "principal", sectorKo: "클라우드", sectorEn: "Cloud", domain: "aws.amazon.com", accentHex: "#FF9900" },
      { name: "Ray-Ban", tier: "principal", sectorKo: "아이웨어", sectorEn: "Eyewear", domain: "ray-ban.com", accentHex: "#D91C24" },
    ],
  },
  "red-bull": {
    investors: [
      {
        id: "red-bull-gmbh",
        name: "Red Bull GmbH",
        type: "parent",
        country: "AUT",
        roleKo: "오스트리아 모기업 · 100% 소유",
        roleEn: "Austrian Parent Company · 100% Ownership",
        domain: "redbull.com",
        accentHex: "#DB0A40",
      },
      {
        id: "ford",
        name: "Ford Motor Company",
        type: "tech",
        country: "USA",
        roleKo: "2026 파워유닛(RBPT) 전략·기술 파트너",
        roleEn: "2026 Powertrain Strategic & Technical Partner",
        domain: "ford.com",
        accentHex: "#003478",
      },
    ],
    sponsors: [
      { name: "Oracle", tier: "title", sectorKo: "타이틀 · 클라우드/데이터", sectorEn: "Title · Cloud & Data", domain: "oracle.com", accentHex: "#F80000" },
      { name: "TAG Heuer", tier: "principal", sectorKo: "워치메이킹", sectorEn: "Timepieces", domain: "tagheuer.com", accentHex: "#E10600" },
      { name: "ExxonMobil / Mobil 1", tier: "principal", sectorKo: "연료 · 윤활유", sectorEn: "Fuel & Lubricants", domain: "exxonmobil.com", accentHex: "#EF1B2D" },
      { name: "AT&T", tier: "principal", sectorKo: "통신", sectorEn: "Telecom", domain: "att.com", accentHex: "#00A8E0" },
      { name: "Visa", tier: "principal", sectorKo: "글로벌 결제", sectorEn: "Payments", domain: "visa.com", accentHex: "#1A1F71" },
      { name: "1Password", tier: "principal", sectorKo: "사이버보안", sectorEn: "Security", domain: "1password.com", accentHex: "#0094F5" },
      { name: "Gate.io", tier: "principal", sectorKo: "디지털 자산", sectorEn: "Crypto Exchange", domain: "gate.io", accentHex: "#2354E6" },
    ],
  },
  mercedes: {
    investors: [
      {
        id: "mercedes-benz",
        name: "Mercedes-Benz Group AG",
        type: "parent",
        country: "DEU",
        roleKo: "독일 완성차 모기업 · 33.3% 공동 소유",
        roleEn: "German Automaker · 33.3% Equal Owner",
        domain: "group.mercedes-benz.com",
        accentHex: "#27F4D2",
      },
      {
        id: "ineos",
        name: "INEOS",
        type: "investor",
        country: "GBR",
        roleKo: "영국 화학·스포츠 그룹 · 33.3% 공동 소유",
        roleEn: "UK Chemicals & Sports Group · 33.3% Equal Owner",
        domain: "ineos.com",
        accentHex: "#E10600",
      },
      {
        id: "toto-wolff",
        name: "Toto Wolff",
        type: "investor",
        country: "AUT",
        roleKo: "팀 대표 겸 CEO · 33.3% 공동 소유",
        roleEn: "Team Principal & CEO · 33.3% Equal Owner",
        domain: "mercedesamgf1.com",
        accentHex: "#27F4D2",
        isPerson: true,
      },
    ],
    sponsors: [
      { name: "PETRONAS", tier: "title", sectorKo: "타이틀 · 에너지/연료", sectorEn: "Title · Energy & Fuel", domain: "petronas.com", accentHex: "#00A19C" },
      { name: "adidas", tier: "principal", sectorKo: "팀웨어 · 스포츠", sectorEn: "Apparel", domain: "adidas.com", accentHex: "#111111" },
      { name: "CrowdStrike", tier: "principal", sectorKo: "사이버보안", sectorEn: "Cybersecurity", domain: "crowdstrike.com", accentHex: "#E01F3D" },
      { name: "SAP", tier: "principal", sectorKo: "엔터프라이즈 SW", sectorEn: "Enterprise Software", domain: "sap.com", accentHex: "#0FAAFF" },
      { name: "TeamViewer", tier: "principal", sectorKo: "원격 소프트웨어", sectorEn: "Remote Tech", domain: "teamviewer.com", accentHex: "#0E8EE9" },
      { name: "UBS", tier: "principal", sectorKo: "글로벌 금융", sectorEn: "Finance", domain: "ubs.com", accentHex: "#E60000" },
      { name: "WhatsApp", tier: "principal", sectorKo: "메시징 플랫폼", sectorEn: "Messaging", domain: "whatsapp.com", accentHex: "#25D366" },
    ],
  },
  "aston-martin": {
    investors: [
      {
        id: "lawrence-stroll",
        name: "Yew Tree Consortium (Lawrence Stroll)",
        type: "parent",
        country: "CAN/GBR",
        roleKo: "로렌스 스트롤 컨소시엄 · 지배 주주",
        roleEn: "Lawrence Stroll Consortium · Controlling Owner",
        domain: "astonmartinf1.com",
        accentHex: "#229971",
        isPerson: true,
      },
      {
        id: "arctos",
        name: "Arctos Partners",
        type: "investor",
        country: "USA",
        roleKo: "미국 스포츠 전문 사모펀드 · 소수 지분 투자",
        roleEn: "US Sports Private Equity · Minority Investor",
        domain: "arctospartners.com",
        accentHex: "#1E3A8A",
      },
      {
        id: "hps-accel",
        name: "HPS Investment Partners / Accel",
        type: "investor",
        country: "USA",
        roleKo: "글로벌 기관 투자사 · 전략 지분 참여",
        roleEn: "Global Institutional Investors · Equity Partners",
        domain: "accel.com",
        accentHex: "#4F46E5",
      },
    ],
    sponsors: [
      { name: "Aramco", tier: "title", sectorKo: "타이틀 · 글로벌 에너지", sectorEn: "Title · Energy", domain: "aramco.com", accentHex: "#00A3E0" },
      { name: "Honda", tier: "principal", sectorKo: "2026 팩토리 파워유닛", sectorEn: "2026 Works PU", domain: "honda.com", accentHex: "#CC0000" },
      { name: "Ma'aden", tier: "principal", sectorKo: "광업 · 소재", sectorEn: "Mining & Materials", domain: "maaden.com.sa", accentHex: "#B45309" },
      { name: "Valvoline", tier: "principal", sectorKo: "윤활유", sectorEn: "Lubricants", domain: "valvoline.com", accentHex: "#E10600" },
      { name: "Cognizant", tier: "principal", sectorKo: "IT 컨설팅", sectorEn: "IT Services", domain: "cognizant.com", accentHex: "#0033A0" },
      { name: "PUMA", tier: "principal", sectorKo: "팀웨어", sectorEn: "Apparel", domain: "puma.com", accentHex: "#111111" },
      { name: "Xerox", tier: "principal", sectorKo: "워크플레이스 테크", sectorEn: "Workplace Tech", domain: "xerox.com", accentHex: "#D92231" },
    ],
  },
  williams: {
    investors: [
      {
        id: "dorilton",
        name: "Dorilton Capital",
        type: "parent",
        country: "USA",
        roleKo: "미국 사모펀드(PE) · 100% 소유 및 장기 시설 투자",
        roleEn: "US Private Investment Firm · 100% Owner",
        domain: "doriltoncapital.com",
        accentHex: "#1868DB",
      },
    ],
    sponsors: [
      { name: "Atlassian", tier: "title", sectorKo: "타이틀 · 협업 소프트웨어", sectorEn: "Title · Software", domain: "atlassian.com", accentHex: "#0052CC" },
      { name: "Komatsu", tier: "principal", sectorKo: "중장비 · 엔지니어링", sectorEn: "Engineering", domain: "komatsu.com", accentHex: "#1D4ED8" },
      { name: "Santander", tier: "principal", sectorKo: "글로벌 은행", sectorEn: "Banking", domain: "santander.com", accentHex: "#EC0000" },
      { name: "Duracell", tier: "principal", sectorKo: "배터리", sectorEn: "Consumer Tech", domain: "duracell.com", accentHex: "#B45309" },
      { name: "Gulf Oil", tier: "principal", sectorKo: "에너지", sectorEn: "Energy", domain: "gulfoilltd.com", accentHex: "#F97316" },
      { name: "Kraken", tier: "principal", sectorKo: "디지털 자산", sectorEn: "Web3 / Crypto", domain: "kraken.com", accentHex: "#5741D9" },
      { name: "Keeper Security", tier: "principal", sectorKo: "보안", sectorEn: "Cybersecurity", domain: "keepersecurity.com", accentHex: "#FACC15" },
    ],
  },
  alpine: {
    investors: [
      {
        id: "renault-group",
        name: "Renault Group",
        type: "parent",
        country: "FRA",
        roleKo: "프랑스 완성차 모기업 · 최대 주주 (~76%)",
        roleEn: "French Automaker Parent · Majority Owner (~76%)",
        domain: "renaultgroup.com",
        accentHex: "#FFCC00",
      },
      {
        id: "otro-redbird",
        name: "Otro Capital · RedBird · Maximum Effort",
        type: "investor",
        country: "USA",
        roleKo: "미국 투자 컨소시엄 (라이언 레이놀즈·마홈스 등 참여, ~24%)",
        roleEn: "US Investor Group (incl. Ryan Reynolds & Patrick Mahomes, ~24%)",
        domain: "redbirdcap.com",
        accentHex: "#FF87BC",
        isPerson: true,
      },
    ],
    sponsors: [
      { name: "BWT", tier: "title", sectorKo: "타이틀 · 수처리 기술", sectorEn: "Title · Water Tech", domain: "bwt.com", accentHex: "#EC4899" },
      { name: "Eni", tier: "principal", sectorKo: "에너지 · 연료", sectorEn: "Energy", domain: "eni.com", accentHex: "#EAB308" },
      { name: "MSC Cruises", tier: "principal", sectorKo: "크루즈 · 해운", sectorEn: "Cruises & Travel", domain: "msccruises.com", accentHex: "#1D3C6A" },
      { name: "Mercado Libre", tier: "principal", sectorKo: "이커머스", sectorEn: "E-Commerce", domain: "mercadolibre.com", accentHex: "#FACC15" },
      { name: "Microsoft", tier: "principal", sectorKo: "클라우드 · AI", sectorEn: "Cloud & AI", domain: "microsoft.com", accentHex: "#00A4EF" },
      { name: "Qatar Airways", tier: "principal", sectorKo: "항공", sectorEn: "Aviation", domain: "qatarairways.com", accentHex: "#7A1D3B" },
      { name: "Castore", tier: "principal", sectorKo: "팀웨어", sectorEn: "Apparel", domain: "castore.com", accentHex: "#374151" },
    ],
  },
  "racing-bulls": {
    investors: [
      {
        id: "red-bull-gmbh",
        name: "Red Bull GmbH",
        type: "parent",
        country: "AUT",
        roleKo: "오스트리아 레드불 본사 · 100% 소유",
        roleEn: "Red Bull Parent Company · 100% Ownership",
        domain: "redbull.com",
        accentHex: "#DB0A40",
      },
      {
        id: "ford",
        name: "Ford Motor Company",
        type: "tech",
        country: "USA",
        roleKo: "2026 파워유닛(RBPT) 기술 파트너",
        roleEn: "2026 Powertrain Technical Partner",
        domain: "ford.com",
        accentHex: "#003478",
      },
    ],
    sponsors: [
      { name: "Visa", tier: "title", sectorKo: "타이틀 · 글로벌 결제", sectorEn: "Title · Payments", domain: "visa.com", accentHex: "#1A1F71" },
      { name: "Cash App", tier: "title", sectorKo: "타이틀 · 핀테크", sectorEn: "Title · Fintech", domain: "cash.app", accentHex: "#00D632" },
      { name: "TUDOR", tier: "principal", sectorKo: "워치메이킹", sectorEn: "Timepieces", domain: "tudorwatch.com", accentHex: "#DC2626" },
      { name: "HUGO", tier: "principal", sectorKo: "패션 · 팀웨어", sectorEn: "Fashion & Apparel", domain: "hugoboss.com", accentHex: "#E10600" },
      { name: "XMTrading", tier: "principal", sectorKo: "금융 트레이딩", sectorEn: "Trading", domain: "xm.com", accentHex: "#111827" },
      { name: "Epicor", tier: "principal", sectorKo: "엔터프라이즈 SW", sectorEn: "Enterprise SW", domain: "epicor.com", accentHex: "#0284C7" },
    ],
  },
  haas: {
    investors: [
      {
        id: "gene-haas",
        name: "Haas Automation (Gene Haas)",
        type: "parent",
        country: "USA",
        roleKo: "미국 CNC 공작기계 기업 · 100% 단독 오너",
        roleEn: "US CNC Machine Manufacturer · 100% Owner",
        domain: "haascnc.com",
        accentHex: "#DC2626",
        isPerson: true,
      },
      {
        id: "toyota-tgr",
        name: "TOYOTA GAZOO Racing (TGR)",
        type: "tech",
        country: "JPN",
        roleKo: "토요타 기술·시뮬레이터·인력 전략 제휴 파트너",
        roleEn: "Toyota Technical & Engineering Strategic Partner",
        domain: "toyotagazooracing.com",
        accentHex: "#EB0A1E",
      },
    ],
    sponsors: [
      { name: "MoneyGram", tier: "title", sectorKo: "타이틀 · 글로벌 송금", sectorEn: "Title · Fintech", domain: "moneygram.com", accentHex: "#FF5E00" },
      { name: "Haas Automation", tier: "principal", sectorKo: "공작기계 · 제조", sectorEn: "Manufacturing", domain: "haascnc.com", accentHex: "#DC2626" },
      { name: "TOYOTA GAZOO Racing", tier: "principal", sectorKo: "모터스포츠 기술", sectorEn: "Technical Partner", domain: "toyotagazooracing.com", accentHex: "#EB0A1E" },
      { name: "OakBerry", tier: "principal", sectorKo: "푸드 · 음료", sectorEn: "Food & Beverage", domain: "oakberry.com", accentHex: "#7E22CE" },
      { name: "Orion180", tier: "principal", sectorKo: "보험 · 핀테크", sectorEn: "Insurance", domain: "orion180.com", accentHex: "#0EA5E9" },
      { name: "CommScope", tier: "principal", sectorKo: "네트워크 인프라", sectorEn: "Networking", domain: "commscope.com", accentHex: "#2563EB" },
    ],
  },
  audi: {
    investors: [
      {
        id: "audi-ag",
        name: "Audi AG (Volkswagen Group)",
        type: "parent",
        country: "DEU",
        roleKo: "독일 아우디 본사 · 자우버 인수 지배 주주",
        roleEn: "Audi AG (VW Group) · Majority Works Owner",
        domain: "audi.com",
        accentHex: "#F50537",
      },
      {
        id: "qia",
        name: "Qatar Investment Authority (QIA)",
        type: "investor",
        country: "QAT",
        roleKo: "카타르 국부펀드 · 약 30% 소수 지분 투자",
        roleEn: "Qatar Sovereign Wealth Fund · ~30% Minority Stake",
        domain: "qia.qa",
        accentHex: "#7A1D3B",
      },
    ],
    sponsors: [
      { name: "Revolut", tier: "title", sectorKo: "타이틀 · 글로벌 핀테크", sectorEn: "Title · Fintech", domain: "revolut.com", accentHex: "#191C1F" },
      { name: "bp / Castrol", tier: "principal", sectorKo: "지속가능 연료 · 윤활유", sectorEn: "Fuel & Lubricants", domain: "bp.com", accentHex: "#16A34A" },
      { name: "adidas", tier: "principal", sectorKo: "팀웨어 · 스포츠", sectorEn: "Apparel", domain: "adidas.com", accentHex: "#111111" },
      { name: "Visit Qatar", tier: "principal", sectorKo: "관광 · 호스피탈리티", sectorEn: "Tourism", domain: "visitqatar.com", accentHex: "#7A1D3B" },
      { name: "Audi Sport", tier: "principal", sectorKo: "모터스포츠", sectorEn: "Motorsport", domain: "audi.com", accentHex: "#F50537" },
    ],
  },
  cadillac: {
    investors: [
      {
        id: "mark-walter",
        name: "TWG Global (Mark Walter)",
        type: "parent",
        country: "USA",
        roleKo: "미국 스포츠 투자 지주사 · 팀 운영 및 자본 주관",
        roleEn: "US Sports Investment Holding · Lead Operator & Backer",
        domain: "twgglobal.com",
        accentHex: "#C9A44C",
        isPerson: true,
      },
      {
        id: "general-motors",
        name: "General Motors (GM / Cadillac)",
        type: "parent",
        country: "USA",
        roleKo: "미국 완성차 그룹 · 공동 지분 및 팩토리 파트너",
        roleEn: "US Automaker · Co-Owner & Works Partner",
        domain: "gm.com",
        accentHex: "#0170CE",
      },
    ],
    sponsors: [
      { name: "Cadillac", tier: "title", sectorKo: "타이틀 · 럭셔리 자동차", sectorEn: "Title · Automotive", domain: "cadillac.com", accentHex: "#C9A44C" },
      { name: "General Motors", tier: "principal", sectorKo: "글로벌 완성차", sectorEn: "Automotive Group", domain: "gm.com", accentHex: "#0170CE" },
      { name: "TWG Motorsports", tier: "principal", sectorKo: "모터스포츠 자본", sectorEn: "Motorsport Group", domain: "twgglobal.com", accentHex: "#1F2937" },
      { name: "Ferrari PU", tier: "principal", sectorKo: "초기 파워유닛 공급", sectorEn: "Customer Power Unit", domain: "ferrari.com", accentHex: "#E8002D" },
    ],
  },
};

export function getTeamBackers(teamId: string): TeamBackerProfile | null {
  return TEAM_BACKERS_BY_ID[teamId] ?? null;
}
