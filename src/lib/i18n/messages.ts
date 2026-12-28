export type Locale = "en" | "ko";

export const DEFAULT_LOCALE: Locale = "en";

export const SUPPORTED_LOCALES: { code: Locale; label: string; shortLabel: string }[] = [
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "ko", label: "한국어", shortLabel: "KO" },
];

export interface Messages {
  site: {
    name: string;
    subtitle: string;
    description: string;
    unofficialNotice: string;
    copyright: string;
  };
  nav: {
    home: string;
    community: string;
    races: string;
    standings: string;
    regulations: string;
    guide: string;
    history: string;
    drivers: string;
    teams: string;
    circuits: string;
    compare: string;
    simulator: string;
    predictions: string;
    live: string;
    fantasy: string;
    arcade: string;
    radio: string;
    lounge: string;
    pricing: string;
    profile: string;
    admin: string;
    login: string;
    signup: string;
    mainMenuLabel: string;
    openMenu: string;
    closeMenu: string;
    account: string;
    groups: {
      racing: string;
      grid: string;
      fanZone: string;
    };
    descriptions: {
      races: string;
      standings: string;
      regulations: string;
      guide: string;
      history: string;
      circuits: string;
      drivers: string;
      teams: string;
      compare: string;
      simulator: string;
      predictions: string;
      live: string;
      fantasy: string;
      arcade: string;
      radio: string;
      lounge: string;
    };
  };
  auth: {
    eyebrow: string;
    loginTab: string;
    signupTab: string;
    forgotTitle: string;
    loginSubtitle: string;
    signupSubtitle: string;
    forgotSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    nicknameLabel: string;
    nicknamePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitLogin: string;
    submitSignup: string;
    submitForgot: string;
    forgotLink: string;
    backToLogin: string;
    noAccount: string;
    hasAccount: string;
    closeModal: string;
    invalidEmail: string;
    invalidPassword: string;
    invalidNickname: string;
    loginSuccess: string;
    signupSuccess: string;
    forgotSuccess: string;
    signOut: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    passwordMismatch: string;
    favoriteTeamLabel: string;
    favoriteTeamOptional: string;
    checkNickname: string;
    nicknameChecking: string;
    nicknameAvailable: string;
    nicknameTaken: string;
    nicknameCheckRequired: string;
    termsAgree: string;
    termsRequired: string;
    strengthWeak: string;
    strengthMedium: string;
    strengthStrong: string;
    showPassword: string;
    hidePassword: string;
    verifyTitle: string;
    verifySubtitle: string;
    verifyHint: string;
    resendEmail: string;
    resendCooldown: string;
    resendSent: string;
    resetTitle: string;
    resetSubtitle: string;
    newPasswordLabel: string;
    submitReset: string;
    resetSuccess: string;
    rememberEmail: string;
    orContinueWith: string;
    continueWithGoogle: string;
    continueWithKakao: string;
    orWeb3Wallet: string;
    continueWithEthereum: string;
    continueWithSolana: string;
    walletConnecting: string;
    errorWalletNotFoundEth: string;
    errorWalletNotFoundSol: string;
    errorWalletRejected: string;
    errorWalletDisabled: string;
    errorInvalidCredentials: string;
    errorEmailNotConfirmed: string;
    errorAlreadyRegistered: string;
    errorRateLimit: string;
    verifiedBanner: string;
    accountLinkedBanner: string;
    signedInAs: string;
    otpLabel: string;
    otpPlaceholder: string;
    verifyCodeButton: string;
    otpInvalid: string;
    verifiedPageTitle: string;
    verifiedPageDesc: string;
    closeTabButton: string;
    continueHere: string;
    avatarUrlLabel: string;
    avatarUrlPlaceholder: string;
    avatarUploadButton: string;
    avatarUploading: string;
    avatarReset: string;
    avatarInvalidType: string;
    avatarTooLarge: string;
    idleWarningTitle: string;
    idleWarningBody: string;
    idleExtendButton: string;
    idleSignOutNow: string;
    idleExpiredTitle: string;
    idleExpiredBody: string;
    idleSignInAgain: string;
    passwordLeaked: string;
  };
  pwa: {
    offlineEyebrow: string;
    offlineTitle: string;
    offlineDescription: string;
    offlineBanner: string;
    retryConnection: string;
    installTitle: string;
    installSubtitle: string;
    iosInstallHint: string;
    browserInstallHint: string;
    inAppInstallHint: string;
    alreadyInstalledHint: string;
    apkDownloadButton: string;
    apkInstallHint: string;
    installButton: string;
    dismiss: string;
    pushEnable: string;
    pushEnabled: string;
    pushDenied: string;
    pushWelcomeTitle: string;
    pushWelcomeBody: string;
  };
  theme: {
    label: string;
    system: string;
    light: string;
    dark: string;
  };
  ticker: {
    nextGp: string;
    lightsOut: string;
    season: string;
    roundShort: string;
  };
  home: {
    heroBadge: string;
    heroRoundMeta: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroTitleSuffix: string;
    heroDescription: string;
    sessionPractice: string;
    sessionPracticeValue: string;
    sessionQualifying: string;
    sessionQualifyingValue: string;
    sessionRace: string;
    sessionRaceValue: string;
    ctaJoinDiscussion: string;
    ctaViewSchedule: string;
    trendingTitle: string;
    viewAll: string;
    standingsEyebrow: string;
    standingsTitle: string;
    tabDrivers: string;
    tabConstructors: string;
    pts: string;
    hubTitle: string;
    hubCards: {
      racesEyebrow: string;
      racesTitle: string;
      racesDesc: string;
      driversEyebrow: string;
      driversTitle: string;
      driversDesc: string;
      teamsEyebrow: string;
      teamsTitle: string;
      teamsDesc: string;
      circuitsEyebrow: string;
      circuitsTitle: string;
      circuitsDesc: string;
    };
  };
  community: {
    eyebrow: string;
    title: string;
    description: string;
    newPost: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortLatest: string;
    sortPopular: string;
    allCategories: string;
    categories: {
      general: string;
      race: string;
      news: string;
      tech: string;
    };
    views: string;
    likes: string;
    comments: string;
    hotBadge: string;
    emptyTitle: string;
    emptyDesc: string;
    pollEyebrow: string;
    pollTitle: string;
    pollVoted: string;
    pollPrompt: string;
    trendingTags: string;
  };
  races: {
    eyebrow: string;
    title: string;
    description: string;
    nextRaceBadge: string;
    round: string;
    status: {
      upcoming: string;
      live: string;
      completed: string;
    };
    filterAll: string;
    filterUpcoming: string;
    filterCompleted: string;
    trackLength: string;
    raceLaps: string;
    lapRecord: string;
    startFinish: string;
    emptyTitle: string;
    emptyDesc: string;
    seasonTabUpcoming: string;
    seasonTabArchive: string;
    seasonCompleteBanner: string;
    viewCalendar: string;
    viewList: string;
    calendarLegendPractice: string;
    calendarLegendQuali: string;
    calendarLegendRace: string;
    calendarLegendTesting: string;
    calendarNoRacesTitle: string;
    calendarNoRacesDesc: string;
    calendarJumpNext: string;
    calendarMonthRaces: string;
    calendarViewDetail: string;
    archivePageTitle: string;
    seasonJumpLabel: string;
    decadeSelectorTitle: string;
    viewAllDecades: string;
    viewingAllDecades: string;
    pickYearLabel: string;
    viewArchive: string;
    colSeason: string;
    colRounds: string;
    colOpener: string;
    colFinale: string;
    colMilestone: string;
    colAction: string;
    openSeasonCalendar: string;
    loadingSeasonCalendar: string;
    archiveLoadError: string;
    archiveFallbackNotice: string;
    sourceJolpica: string;
    sourceOfficialNext: string;
    sourceOfficialCurrent: string;
    sourceArchiveFallback: string;
  };
  drivers: {
    eyebrow: string;
    title: string;
    description: string;
    searchPlaceholder: string;
    allTeams: string;
    points: string;
    position: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  teams: {
    eyebrow: string;
    title: string;
    description: string;
    base: string;
    teamPrincipal: string;
    powerUnit: string;
    points: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  circuits: {
    eyebrow: string;
    title: string;
    description: string;
    length: string;
    laps: string;
    raceDistance: string;
    lapRecord: string;
    emptyTitle: string;
    emptyDesc: string;
    mapEyebrow: string;
    mapTitle: string;
    viewGlobal: string;
    viewEurope: string;
    viewGoogleMaps: string;
    mapTypeSatellite: string;
    mapTypeStandard: string;
    coordinates: string;
    openGoogleMaps: string;
    selectPinHint: string;
  };
  profile: {
    eyebrow: string;
    title: string;
    description: string;
    nicknameLabel: string;
    flairTitle: string;
    flairSubtitle: string;
    noFlair: string;
    saveProfile: string;
    saved: string;
    signInPrompt: string;
    guestNotice: string;
    linkedAccountsTitle: string;
    linkedAccountsSubtitle: string;
    connectedBadge: string;
    notConnectedBadge: string;
    linkAccountButton: string;
    passwordSectionTitle: string;
    passwordSectionHint: string;
    setPasswordButton: string;
    passwordSaved: string;
  };
  predictions: {
    eyebrow: string;
    title: string;
    description: string;
    polePosition: string;
    winnerP1: string;
    secondP2: string;
    thirdP3: string;
    fastestLap: string;
    submitPrediction: string;
    savedMessage: string;
    scoringTitle: string;
    leaderboardTitle: string;
    rank: string;
    player: string;
    points: string;
    selectDriver: string;
  };
  liveChat: {
    eyebrow: string;
    title: string;
    placeholder: string;
    send: string;
    liveBadge: string;
    realtimeHint: string;
    empty: string;
  };
  postDetail: {
    backToCommunity: string;
    pinnedBadge: string;
    commentsTitle: string;
    commentPlaceholder: string;
    postComment: string;
    deleteComment: string;
    noCommentsTitle: string;
    noCommentsDesc: string;
    signInToComment: string;
  };
  detail: {
    backToDrivers: string;
    backToTeams: string;
    backToRaces: string;
    seasonProgression: string;
    headToHead: string;
    qualifyingBattle: string;
    raceBattle: string;
    teamDrivers: string;
    weekendSchedule: string;
    localTimeNote: string;
    exportCalendar: string;
    liveApiTitle: string;
    liveApiSync: string;
    liveApiSyncing: string;
  };
  admin: {
    eyebrow: string;
    title: string;
    description: string;
    restrictedTitle: string;
    restrictedDesc: string;
    restrictedSessionNote: string;
    backToSite: string;
    devPreviewNote: string;
    tabOverview: string;
    tabMembers: string;
    tabPayments: string;
    tabModeration: string;
    tabPredictions: string;
    tabStandings: string;
    tabLogs: string;
    pinPost: string;
    unpinPost: string;
    deletePost: string;
    updateStatus: string;
    syncExternalApi: string;
  };
  radio: {
    eyebrow: string;
    hubTitle: string;
    hubDescription: string;
    tabTeam: string;
    tabLive: string;
    title: string;
    description: string;
    refresh: string;
    loading: string;
    retry: string;
    seasonLabel: string;
    sessionLabel: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortChrono: string;
    allDrivers: string;
    feedTitle: string;
    play: string;
    pause: string;
    prevClip: string;
    nextClip: string;
    autoNext: string;
    selectHint: string;
    noClipsTitle: string;
    noClipsDesc: string;
    liveDirectoryTitle: string;
    liveSearchPlaceholder: string;
    liveNoStations: string;
  };
  spotify: {
    buttonLabel: string;
    eyebrow: string;
    title: string;
    tabCurated: string;
    tabCustom: string;
    tabAccount: string;
    customPlaceholder: string;
    customLoad: string;
    customInvalid: string;
    recentLinks: string;
    connectButton: string;
    disconnectButton: string;
    connectedAs: string;
    myPlaylists: string;
    noPlaylists: string;
    unconfiguredNotice: string;
    sdkTitle: string;
    sdkReady: string;
    sdkConnecting: string;
    sdkPlaySelected: string;
    sdkPremiumOnly: string;
    minimize: string;
    expand: string;
    close: string;
    embeddedInPost: string;
    radioLive: string;
    chooseList: string;
    audioUnlockHint: string;
    volumeLabel: string;
    filterAll: string;
    filterTracks: string;
    filterPlaylists: string;
    filterPodcasts: string;
    searchPlaceholder: string;
    loadMore: string;
    loadingMore: string;
    noResults: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    signInButton: string;
  };
  pricing: {
    eyebrow: string;
    title: string;
    description: string;
    monthly: string;
    yearly: string;
    saveBadge: string;
    perMonth: string;
    billedYearly: string;
    currentPlan: string;
    mostPopular: string;
    vipTier: string;
    selectPlan: string;
    switchPlan: string;
    signInToUpgrade: string;
    updating: string;
    updatedSuccess: string;
    previewModeNote: string;
    confirmTitle: string;
    confirmBody: string;
    confirmButton: string;
    cancelButton: string;
    compareTitle: string;
    compareFeature: string;
    faqTitle: string;
    managePlanCta: string;
    currentMembershipLabel: string;
    homeBannerTitle: string;
    homeBannerDesc: string;
    homeBannerPriceHint: string;
    homeBannerCta: string;
    homeBannerPerks: [string, string, string];
  };
  standings: {
    eyebrow: string;
    title: string;
    archivePageTitle: string;
    description: string;
    seasonLabel: string;
    decadeSelectorTitle: string;
    viewAllDecades: string;
    viewingAllDecades: string;
    pickYearLabel: string;
    tabDecadeArchive: string;
    tabDrivers: string;
    tabConstructors: string;
    tabRaceResults: string;
    sourceLive: string;
    sourceArchive: string;
    sourceHistorical: string;
    colSeason: string;
    colWdcChampion: string;
    colWccChampion: string;
    colSeasonDetail: string;
    colPos: string;
    colDriver: string;
    colTeam: string;
    colNationality: string;
    colWins: string;
    colPoints: string;
    colRound: string;
    colGrandPrix: string;
    colDate: string;
    colWinner: string;
    colLaps: string;
    colTime: string;
    gapLeader: string;
    loadingSeason: string;
    loadError: string;
    emptyResults: string;
    viewFullStandings: string;
    preWccBadge: string;
    preWccNotice: string;
    inspectSeason: string;
    historicalSummaryNote: string;
  };
  regulations: {
    eyebrow: string;
    title: string;
    description: string;
    milestoneCountSuffix: string;
    kpiEngineEras: string;
    tabRulebook: string;
    tabTimeline: string;
    tab2026Reset: string;
    tabFlagsPenalties: string;
    tabWeekendRace: string;
    tabEngines: string;
    tabPointsSafety: string;
    tabBannedTech: string;
    filterDecade: string;
    filterCategory: string;
    filterAll: string;
    searchPlaceholder: string;
    emptySearch: string;
    beforeLabel: string;
    afterLabel: string;
    categories: {
      powerUnit: string;
      aero: string;
      safety: string;
      points: string;
      tiresPit: string;
      sporting: string;
    };
    impacts: {
      revolutionary: string;
      major: string;
      safety: string;
    };
    compare2026Title: string;
    compare2026Subtitle: string;
    colItem: string;
    col2025: string;
    col2026: string;
    colDelta: string;
    engineTableTitle: string;
    engineTableSubtitle: string;
    colPeriod: string;
    colArchitecture: string;
    colDisplacement: string;
    colOutput: string;
    colElectricRatio: string;
    colHighlight: string;
    pointsTableTitle: string;
    pointsTableSubtitle: string;
    colPositions: string;
    colScale: string;
    colFastestLap: string;
    colNotes: string;
    safetySectionTitle: string;
    flagsSectionTitle: string;
    penaltiesTableTitle: string;
    penaltiesTableSubtitle: string;
    colPenalty: string;
    colSeverity: string;
    colExecution: string;
    colTriggers: string;
    shortenedRaceTitle: string;
    shortenedRaceSubtitle: string;
    colDistance: string;
    puLimitTitle: string;
    puLimitSubtitle: string;
    colComponent: string;
    colSeasonLimit: string;
    colFirstExtra: string;
    colNextExtra: string;
    atrTitle: string;
    atrSubtitle: string;
    colWccPos: string;
    colAtrPct: string;
    colWindTunnelRuns: string;
    colCfdItems: string;
    bannedTechIntro: string;
    whyBannedLabel: string;
  };
  guide: {
    eyebrow: string;
    title: string;
    description: string;
    kpiTyres: string;
    kpiTerms: string;
    tabOverview: string;
    tabTyres: string;
    tabGlossary: string;
    weekendFlowTitle: string;
    tyresSectionTitle: string;
    strategySectionTitle: string;
    filterAll: string;
    glossarySearchPlaceholder: string;
    glossaryEmpty: string;
    glossaryCategories: {
      race: string;
      strategy: string;
      driving: string;
      tech: string;
    };
    exploreNextTitle: string;
  };
}

export const messages: Record<Locale, Messages> = {
  en: {
    site: {
      name: "F1 Community",
      subtitle: "PADDOCK HUB",
      description:
        "Formula 1 fan community, race calendar, live standings, drivers, constructors, and circuit telemetry hub.",
      unofficialNotice: "Unofficial Formula 1 Fan Community",
      copyright: "All rights reserved.",
    },
    nav: {
      home: "Home",
      community: "Community",
      races: "Schedule",
      standings: "Standings",
      regulations: "Regulations",
      guide: "F1 Guide",
      history: "History & Safety",
      drivers: "Drivers",
      teams: "Teams",
      circuits: "Circuits",
      compare: "1v1 Compare",
      simulator: "Title Simulator",
      predictions: "Predictions",
      live: "Live Watch Party",
      fantasy: "F1 Fantasy",
      arcade: "Arcade & Quiz",
      radio: "Radio",
      lounge: "Paddock Lounge",
      pricing: "Membership",
      profile: "My Paddock",
      admin: "Admin",
      login: "Sign In",
      signup: "Join",
      mainMenuLabel: "Main Navigation",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      account: "Sign In",
      groups: {
        racing: "Racing",
        grid: "Grid",
        fanZone: "Fan Zone",
      },
      descriptions: {
        races: "1950–2027 F1 calendar & race schedule",
        standings: "1950–2026 decade archive & WDC/WCC",
        regulations: "1950–2026 FIA rules & 2026 reset",
        guide: "F1 101 basics, tyres, strategy & glossary",
        history: "F1 history, all accidents & auto heritage",
        circuits: "Global tracks & interactive map",
        drivers: "Official 2026 22-driver lineup",
        teams: "2026 constructors & 11 team cars",
        compare: "Head-to-head radar, teammate H2H & 2026–2028 contracts",
        simulator: "2026 WDC & WCC points permutation calculator",
        predictions: "Grand Prix podium predictions",
        live: "Live 22-car timing tower, tyres, Race Control & chat",
        fantasy: "$100M 5-driver + 2-team fantasy builder & league",
        arcade: "Lights Out ms reaction test & 20-question F1 quiz",
        radio: "Live F1 & worldwide radio streams",
        lounge: "Multi-room team chat, 1:1 DMs & live polls",
      },
    },
    auth: {
      eyebrow: "PADDOCK ACCESS",
      loginTab: "Sign In",
      signupTab: "Join",
      forgotTitle: "Reset Password",
      loginSubtitle: "Sign in to join race discussions, polls, and telemetry threads.",
      signupSubtitle: "Create your F1 Community paddock pass in seconds.",
      forgotSubtitle: "Enter your account email and we will send a reset link.",
      emailLabel: "Email",
      emailPlaceholder: "you@example.com",
      nicknameLabel: "Display Name",
      nicknamePlaceholder: "e.g. PitWallKR",
      passwordLabel: "Password",
      passwordPlaceholder: "At least 8 characters",
      submitLogin: "Sign In",
      submitSignup: "Create Account",
      submitForgot: "Send Reset Link",
      forgotLink: "Forgot password?",
      backToLogin: "Back to Sign In",
      noAccount: "New to F1 Community?",
      hasAccount: "Already have an account?",
      closeModal: "Close modal",
      invalidEmail: "Please enter a valid email address.",
      invalidPassword: "Password must be at least 8 characters.",
      invalidNickname: "Display name must be at least 2 characters.",
      loginSuccess: "Signed in successfully.",
      signupSuccess: "Account created successfully.",
      forgotSuccess: "Password reset link sent to your email.",
      signOut: "Sign Out",
      confirmPasswordLabel: "Confirm Password",
      confirmPasswordPlaceholder: "Re-enter your password",
      passwordMismatch: "Passwords do not match.",
      favoriteTeamLabel: "Favorite F1 Team (Optional)",
      favoriteTeamOptional: "Choose later",
      checkNickname: "Check",
      nicknameChecking: "Checking...",
      nicknameAvailable: "Nickname is available!",
      nicknameTaken: "This nickname is already taken.",
      nicknameCheckRequired: "Please check nickname availability first.",
      termsAgree: "I agree to the Community Guidelines & Privacy Policy.",
      termsRequired: "Please agree to the terms to create an account.",
      strengthWeak: "Weak",
      strengthMedium: "Medium",
      strengthStrong: "Strong",
      showPassword: "Show password",
      hidePassword: "Hide password",
      verifyTitle: "Check Your Inbox",
      verifySubtitle: "We sent a verification link to your email address.",
      verifyHint: "Click the link in your email to activate your Paddock Pass, then sign in.",
      resendEmail: "Resend Verification Email",
      resendCooldown: "Resend available in",
      resendSent: "Verification email resent!",
      resetTitle: "Set New Password",
      resetSubtitle: "Choose a new password with at least 8 characters.",
      newPasswordLabel: "New Password",
      submitReset: "Update Password",
      resetSuccess: "Password updated! You can now sign in with your new password.",
      rememberEmail: "Remember my email (30 days)",
      orContinueWith: "OR CONTINUE WITH",
      continueWithGoogle: "Continue with Google",
      continueWithKakao: "Continue with Kakao",
      orWeb3Wallet: "OR CRYPTO WALLET",
      continueWithEthereum: "Ethereum",
      continueWithSolana: "Solana",
      walletConnecting: "Signing...",
      errorWalletNotFoundEth:
        "No Ethereum wallet detected. Please install MetaMask or an EVM-compatible browser wallet.",
      errorWalletNotFoundSol:
        "No Solana wallet detected. Please install Phantom, Solflare, or Brave Wallet.",
      errorWalletRejected: "Wallet connection or signature request was cancelled.",
      errorWalletDisabled:
        "Web3 wallet login is not enabled on Supabase yet. Enable Ethereum/Solana under Authentication > Providers > Web3.",
      errorInvalidCredentials: "Incorrect email or password. Please try again.",
      errorEmailNotConfirmed: "Your email is not verified yet. Check your inbox or resend the link below.",
      errorAlreadyRegistered:
        "This email is already registered. Sign in with Google/social login, or use 'Forgot password' to set an email password for the same account.",
      errorRateLimit: "Too many attempts. Please wait a moment and try again.",
      verifiedBanner: "Email verified! Welcome to the F1 Community Paddock.",
      accountLinkedBanner:
        "Your existing account and social login have been linked into one account.",
      signedInAs: "Signed in as",
      otpLabel: "6-Digit Verification Code",
      otpPlaceholder: "Enter 6-digit code from email",
      verifyCodeButton: "Verify & Sign In",
      otpInvalid: "Please enter the 6-digit code from your email.",
      verifiedPageTitle: "Verification Complete",
      verifiedPageDesc:
        "Your original F1 Community tab has been signed in automatically. You may safely close this tab.",
      closeTabButton: "Close This Tab",
      continueHere: "Continue in this tab",
      avatarUrlLabel: "Profile Photo (Optional)",
      avatarUrlPlaceholder: "https://... (blank = F1 logo)",
      avatarUploadButton: "Choose Photo",
      avatarUploading: "Uploading...",
      avatarReset: "Default",
      avatarInvalidType: "Please select an image file (JPG, PNG, WebP, GIF).",
      avatarTooLarge: "Image must be 5MB or smaller.",
      idleWarningTitle: "Session Expiring Soon",
      idleWarningBody:
        "No activity detected for 29 minutes. You will be automatically signed out in",
      idleExtendButton: "Stay Signed In",
      idleSignOutNow: "Sign Out",
      idleExpiredTitle: "Signed Out Due to Inactivity",
      idleExpiredBody:
        "For your security, you were automatically signed out after 30 minutes of inactivity.",
      idleSignInAgain: "Sign In Again",
      passwordLeaked:
        "This password has appeared in a known data breach. Please choose a stronger, unique password.",
    },
    pwa: {
      offlineEyebrow: "PIT WALL SIGNAL LOST",
      offlineTitle: "You are currently offline",
      offlineDescription:
        "Cached pages remain available. Reconnect to load live race telemetry and community threads.",
      offlineBanner: "Offline mode — Showing cached content",
      retryConnection: "Reconnect",
      installTitle: "Install F1 Community App",
      installSubtitle: "Add to your home screen for full-screen app mode & race alerts.",
      iosInstallHint: "Tap Share (□↑), then select 'Add to Home Screen'.",
      browserInstallHint: "Open browser menu (⋮) and tap 'Install app' or 'Add to Home screen'.",
      inAppInstallHint: "Opened in an in-app browser tab. Tap the top-right ⋮ menu → 'Open in Chrome / Safari' first to install the app.",
      alreadyInstalledHint: "If you see an ✕ bar at the top (in-app preview), tap 'Open in Chrome' below or ⋮ → 'Open in Chrome' to install. (If launched from your home screen, it's already installed.)",
      apkDownloadButton: "Download Android App (.apk)",
      apkInstallHint: "After downloading, tap F1Community.apk in your notifications to install (enable 'Install unknown apps' once).",
      installButton: "Install App",
      dismiss: "Dismiss",
      pushEnable: "Enable race alerts",
      pushEnabled: "Race alerts enabled",
      pushDenied: "Notifications blocked in browser",
      pushWelcomeTitle: "F1 Community Race Alerts Active",
      pushWelcomeBody: "Lights out! You will now receive Grand Prix & paddock alerts.",
    },
    theme: {
      label: "Theme",
      system: "System",
      light: "Light",
      dark: "Dark",
    },
    ticker: {
      nextGp: "2027 OPENER",
      lightsOut: "LIGHTS OUT",
      season: "OFF-SEASON",
      roundShort: "R",
    },
    home: {
      heroBadge: "OFF-SEASON · ROAD TO 2027",
      heroRoundMeta: "2027 ROUND 1 · BAHRAIN INTERNATIONAL CIRCUIT",
      heroTitlePrefix: "2026 Season Complete — Countdown to ",
      heroTitleHighlight: "2027 Bahrain Opener",
      heroTitleSuffix: "",
      heroDescription:
        "The 2026 championship has wrapped up in Abu Dhabi. Review final WDC & WCC standings, follow winter testing in Sakhir, and lock in early predictions for the 2027 season opener.",
      sessionPractice: "2026 SEASON",
      sessionPracticeValue: "COMPLETED",
      sessionQualifying: "WINTER TEST",
      sessionQualifyingValue: "FEB 24–27",
      sessionRace: "2027 R1 BAHRAIN",
      sessionRaceValue: "MAR 14",
      ctaJoinDiscussion: "Off-Season Talk",
      ctaViewSchedule: "2027 Calendar",
      trendingTitle: "Trending in Paddock",
      viewAll: "View all",
      standingsEyebrow: "2026 FINAL CHAMPIONSHIP",
      standingsTitle: "2026 Final Standings",
      tabDrivers: "Drivers (WDC)",
      tabConstructors: "Constructors (WCC)",
      pts: "PTS",
      hubTitle: "F1 Data Hub",
      hubCards: {
        racesEyebrow: "2027 · 24 ROUNDS",
        racesTitle: "Race Calendar",
        racesDesc: "2027 season schedule, Bahrain opener countdown & 2026 archive",
        driversEyebrow: "2026 FINAL GRID",
        driversTitle: "Drivers Lineup",
        driversDesc: "Driver profiles, racing numbers & 2026 final WDC points",
        teamsEyebrow: "CONSTRUCTORS",
        teamsTitle: "F1 Teams",
        teamsDesc: "Team headquarters, power units & constructor liveries",
        circuitsEyebrow: "TRACK SPECS",
        circuitsTitle: "Circuits Guide",
        circuitsDesc: "Track lengths, race laps & official lap records",
      },
    },
    community: {
      eyebrow: "PADDOCK CLUB",
      title: "Community",
      description:
        "Debate race strategy, unpack technical upgrades, and share the latest Formula 1 news.",
      newPost: "New Post",
      searchPlaceholder: "Search discussions, drivers, strategy...",
      sortLabel: "Sort",
      sortLatest: "Latest",
      sortPopular: "Most Liked",
      allCategories: "All",
      categories: {
        general: "General",
        race: "Race Debate",
        news: "News",
        tech: "Tech & Strategy",
      },
      views: "Views",
      likes: "Likes",
      comments: "Comments",
      hotBadge: "HOT",
      emptyTitle: "No discussions found",
      emptyDesc: "Try clearing filters or start the first Formula 1 thread.",
      pollEyebrow: "2027 OPENER POLL",
      pollTitle: "2027 Bahrain GP Winner Prediction",
      pollVoted: "Vote recorded! Thank you for participating.",
      pollPrompt: "1,284 votes · Click a driver to vote",
      trendingTags: "Trending Topics",
    },
    races: {
      eyebrow: "FIA FORMULA 1 WORLD CHAMPIONSHIP",
      title: "Race Calendar",
      description:
        "Browse every Formula 1 calendar from the inaugural 1950 World Championship to the upcoming 2027 24-round schedule.",
      nextRaceBadge: "NEXT RACE",
      round: "ROUND",
      status: {
        upcoming: "Upcoming",
        live: "Live",
        completed: "Completed",
      },
      filterAll: "All Rounds",
      filterUpcoming: "Upcoming",
      filterCompleted: "Completed",
      trackLength: "Circuit Length",
      raceLaps: "Laps",
      lapRecord: "Lap Record",
      startFinish: "START / FINISH",
      emptyTitle: "No races scheduled",
      emptyDesc: "Season Grand Prix rounds will appear here once synced.",
      seasonTabUpcoming: "2027 Season (Upcoming)",
      seasonTabArchive: "2026 Season (Completed)",
      seasonCompleteBanner:
        "All 2026 Grand Prix rounds have concluded. Switch to the 2027 calendar to follow the upcoming season opener in Bahrain.",
      viewCalendar: "Calendar",
      viewList: "List",
      calendarLegendPractice: "Practice",
      calendarLegendQuali: "Qualifying",
      calendarLegendRace: "Race Day",
      calendarLegendTesting: "Pre-Season Test",
      calendarNoRacesTitle: "No Grand Prix this month",
      calendarNoRacesDesc:
        "Off-season or summer break — pick any month marked with a red dot to inspect its race weekends.",
      calendarJumpNext: "Jump to Next Race",
      calendarMonthRaces: "Grands Prix This Month",
      calendarViewDetail: "Weekend Details",
      archivePageTitle: "F1 Calendar Archive (1950–2027)",
      seasonJumpLabel: "Jump to Season",
      decadeSelectorTitle: "Explore by 10-Year Era (1950s – 2020s)",
      viewAllDecades: "View All 8 Decades",
      viewingAllDecades: "Showing All 8 Decades",
      pickYearLabel: "Season",
      viewArchive: "1950–2027 Archive",
      colSeason: "Season",
      colRounds: "Rounds",
      colOpener: "Season Opener",
      colFinale: "Season Finale",
      colMilestone: "Calendar Milestone",
      colAction: "Calendar",
      openSeasonCalendar: "Open",
      loadingSeasonCalendar: "Loading season calendar...",
      archiveLoadError:
        "Unable to load the selected season calendar right now. Please try again.",
      archiveFallbackNotice:
        "External full-season schedule feed is temporarily unavailable — showing verified opener & finale summary from the built-in 1950–2027 archive.",
      sourceJolpica: "JOLPICA F1 ARCHIVE",
      sourceOfficialNext: "2027 OFFICIAL CALENDAR",
      sourceOfficialCurrent: "2026 OFFICIAL CALENDAR",
      sourceArchiveFallback: "BUILT-IN ARCHIVE SUMMARY",
    },
    drivers: {
      eyebrow: "2026 STARTING GRID",
      title: "F1 Drivers",
      description:
        "Explore the Formula 1 driver grid, team colors, racing numbers, and championship points.",
      searchPlaceholder: "Search driver name or 3-letter code...",
      allTeams: "All Teams",
      points: "PTS",
      position: "POS",
      emptyTitle: "No drivers found",
      emptyDesc: "Driver standings will appear here once synced.",
    },
    teams: {
      eyebrow: "2026 CONSTRUCTORS",
      title: "Constructor Teams",
      description:
        "Factory bases, team principals, power unit suppliers, and constructor standings.",
      base: "Base",
      teamPrincipal: "Team Principal",
      powerUnit: "Power Unit",
      points: "PTS",
      emptyTitle: "No teams found",
      emptyDesc: "Constructor data will appear here once synced.",
    },
    circuits: {
      eyebrow: "WORLD CIRCUITS",
      title: "F1 Circuits",
      description:
        "Technical specifications, track lengths, race distances, and lap records around the globe.",
      length: "Track Length",
      laps: "Race Laps",
      raceDistance: "Race Distance",
      lapRecord: "Lap Record",
      emptyTitle: "No circuits found",
      emptyDesc: "Circuit specifications will appear here once synced.",
      mapEyebrow: "GLOBAL TELEMETRY MAP",
      mapTitle: "Circuit Locations",
      viewGlobal: "World",
      viewEurope: "Europe",
      viewGoogleMaps: "Google Maps",
      mapTypeSatellite: "Satellite",
      mapTypeStandard: "Map",
      coordinates: "GPS Coordinates",
      openGoogleMaps: "Open in Google Maps",
      selectPinHint: "Click any pin or card to inspect track specs",
    },
    profile: {
      eyebrow: "MY PADDOCK PASS",
      title: "Driver Profile & Team Flair",
      description:
        "Choose your favorite F1 constructor to display a team color flair badge beside your name across the community.",
      nicknameLabel: "Display Name",
      flairTitle: "Select Constructor Flair",
      flairSubtitle: "Your chosen team badge appears in posts, comments, live chat, and predictions.",
      noFlair: "No Flair",
      saveProfile: "Save Profile",
      saved: "Profile & Team Flair saved!",
      signInPrompt: "Sign in to sync your flair across devices",
      guestNotice: "Guest preview mode — your Team Flair is saved locally on this device.",
      linkedAccountsTitle: "Connected Login Methods",
      linkedAccountsSubtitle:
        "Link social accounts or set an email password so you can sign in to this same account using any method.",
      connectedBadge: "CONNECTED",
      notConnectedBadge: "NOT LINKED",
      linkAccountButton: "Link",
      passwordSectionTitle: "Set / Update Email Password",
      passwordSectionHint:
        "If you signed up via Google/Kakao, setting a password here lets you sign in with email & password too.",
      setPasswordButton: "Save Password",
      passwordSaved: "Email password updated! You can now sign in with email & password as well.",
    },
    predictions: {
      eyebrow: "RACE WEEKEND GAME",
      title: "Grand Prix Predictions",
      description:
        "Lock in your Pole Position, Podium (P1–P3), and Fastest Lap before qualifying to climb the season leaderboard.",
      polePosition: "Pole Position (+10 PTS)",
      winnerP1: "Race Winner P1 (+25 PTS)",
      secondP2: "2nd Place P2 (+18 PTS)",
      thirdP3: "3rd Place P3 (+15 PTS)",
      fastestLap: "Fastest Lap (+10 PTS)",
      submitPrediction: "Lock In Prediction",
      savedMessage: "Prediction locked in for this Grand Prix!",
      scoringTitle: "Scoring System",
      leaderboardTitle: "Season Prediction Leaderboard",
      rank: "POS",
      player: "PLAYER",
      points: "PTS",
      selectDriver: "Select driver",
    },
    liveChat: {
      eyebrow: "REALTIME PIT WALL",
      title: "Race Weekend Live Chat",
      placeholder: "Drop a live pit-wall reaction...",
      send: "Send",
      liveBadge: "LIVE",
      realtimeHint: "Powered by Supabase Realtime",
      empty: "Be the first to react in the live pit wall!",
    },
    postDetail: {
      backToCommunity: "Back to Community",
      pinnedBadge: "PINNED",
      commentsTitle: "Comments",
      commentPlaceholder: "Share your thoughts on this thread...",
      postComment: "Post Comment",
      deleteComment: "Delete",
      noCommentsTitle: "No comments yet",
      noCommentsDesc: "Be the first fan to join the discussion.",
      signInToComment: "Sign in to post comments synced to your profile.",
    },
    detail: {
      backToDrivers: "Back to Drivers",
      backToTeams: "Back to Teams",
      backToRaces: "Back to Schedule",
      seasonProgression: "Season Points Progression",
      headToHead: "Teammate Head-to-Head",
      qualifyingBattle: "Qualifying",
      raceBattle: "Grand Prix Finish",
      teamDrivers: "2026 Constructor Lineup",
      weekendSchedule: "Weekend Session Timetable",
      localTimeNote: "Automatically converted to your local timezone",
      exportCalendar: "Add to Calendar (.ics)",
      liveApiTitle: "Live OpenF1 / Jolpica Sync",
      liveApiSync: "Check Live F1 API",
      liveApiSyncing: "Syncing...",
    },
    admin: {
      eyebrow: "RACE CONTROL",
      title: "Admin Dashboard",
      description:
        "Owner Race Control console for member management, moderation, prediction scoring, standings, and live F1 API sync.",
      restrictedTitle: "Admin Access Required",
      restrictedDesc:
        "This Race Control console is strictly restricted to the site owner account.",
      restrictedSessionNote:
        "If you were automatically signed out due to inactivity, sign in again with the owner account to resume.",
      backToSite: "Back to Home",
      devPreviewNote:
        "Supabase env vars are not configured yet — showing local preview mode.",
      tabOverview: "Overview",
      tabMembers: "Members & Plans",
      tabPayments: "Payments & Revenue",
      tabModeration: "Community & Chat",
      tabPredictions: "Prediction Scoring",
      tabStandings: "F1 Data & Standings",
      tabLogs: "Audit Logs",
      pinPost: "Pin",
      unpinPost: "Unpin",
      deletePost: "Delete",
      updateStatus: "Status",
      syncExternalApi: "Test Live F1 API Sync",
    },
    radio: {
      eyebrow: "PADDOCK RADIO HUB",
      hubTitle: "F1 & Live Radio",
      hubDescription:
        "Switch between real OpenF1 driver-engineer team radio transmissions and live global & Korean internet radio stations.",
      tabTeam: "F1 Team Radio",
      tabLive: "Live Radio",
      title: "F1 Team Radio",
      description:
        "Listen to real Formula 1 driver and race engineer radio transmissions by season, session, and driver via OpenF1.",
      refresh: "Refresh",
      loading: "Loading...",
      retry: "Retry",
      seasonLabel: "Season",
      sessionLabel: "Grand Prix Session",
      searchPlaceholder: "Search driver or team...",
      sortNewest: "Newest First",
      sortChrono: "Chronological",
      allDrivers: "ALL",
      feedTitle: "Radio Transmissions",
      play: "Play radio clip",
      pause: "Pause radio clip",
      prevClip: "Previous clip",
      nextClip: "Next clip",
      autoNext: "Auto Next",
      selectHint: "Choose a session and tap any transmission to listen.",
      noClipsTitle: "No team radio clips available",
      noClipsDesc:
        "Try selecting another Grand Prix session, season year, or clearing your driver filter.",
      liveDirectoryTitle: "Live Radio Stations",
      liveSearchPlaceholder: "Search FM / web stations (e.g. KBS, MBC, Jazz, Pop)...",
      liveNoStations: "No radio stations found",
    },
    spotify: {
      buttonLabel: "Spotify Music",
      eyebrow: "PADDOCK AUDIO",
      title: "Spotify F1 Player",
      tabCurated: "F1 Radio",
      tabCustom: "Custom URL",
      tabAccount: "My Spotify",
      customPlaceholder: "Paste Spotify track, album, or playlist URL...",
      customLoad: "Play",
      customInvalid: "Please enter a valid open.spotify.com link or spotify: URI.",
      recentLinks: "Recent Links",
      connectButton: "Connect Spotify Account",
      disconnectButton: "Disconnect",
      connectedAs: "Connected as",
      myPlaylists: "My Playlists",
      noPlaylists: "No playlists found on your account.",
      unconfiguredNotice:
        "Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local to enable OAuth playlists & Web Playback SDK.",
      sdkTitle: "Web Playback SDK",
      sdkReady: "Player Ready",
      sdkConnecting: "Connecting SDK...",
      sdkPlaySelected: "Play via SDK",
      sdkPremiumOnly: "Full Web Playback SDK controls require Spotify Premium.",
      minimize: "Minimize",
      expand: "Expand",
      close: "Close",
      embeddedInPost: "Attached Spotify Audio",
      radioLive: "F1 RADIO",
      chooseList: "Playlists",
      audioUnlockHint:
        "Click ▶ inside the Spotify player once to unlock browser audio.",
      volumeLabel: "Volume",
      filterAll: "All",
      filterTracks: "Tracks",
      filterPlaylists: "Playlists",
      filterPodcasts: "Podcasts",
      searchPlaceholder: "Search F1 tracks, playlists, podcasts...",
      loadMore: "Load More",
      loadingMore: "Loading...",
      noResults: "No matching F1 audio found.",
      signInRequiredTitle: "Sign in to enable My Spotify",
      signInRequiredBody:
        "Sign in to your F1 Community account to automatically sync your Spotify playlists and Web Playback SDK.",
      signInButton: "Sign In",
    },
    pricing: {
      eyebrow: "PADDOCK PASS MEMBERSHIP",
      title: "Choose Your Grid Tier",
      description:
        "Unlock PRO & VIP paddock badges, priority race alerts, ad-free telemetry, and exclusive Formula 1 community perks.",
      monthly: "Monthly",
      yearly: "Yearly",
      saveBadge: "SAVE 20%",
      perMonth: "/ mo",
      billedYearly: "Billed annually",
      currentPlan: "Current Plan",
      mostPopular: "MOST POPULAR",
      vipTier: "VIP ACCESS",
      selectPlan: "Choose Plan",
      switchPlan: "Switch to Plan",
      signInToUpgrade: "Sign In to Upgrade",
      updating: "Activating...",
      updatedSuccess: "Your membership plan has been updated!",
      previewModeNote:
        "Preview Mode — No credit card is charged yet. Your selected tier & badge activate immediately.",
      confirmTitle: "Confirm Membership Plan",
      confirmBody:
        "Switch your Paddock Pass membership to the selected tier? Your profile badge will update across the community immediately.",
      confirmButton: "Activate Plan",
      cancelButton: "Cancel",
      compareTitle: "Compare Membership Perks",
      compareFeature: "Feature",
      faqTitle: "Frequently Asked Questions",
      managePlanCta: "Manage / Upgrade Plan",
      currentMembershipLabel: "Active Membership",
      homeBannerTitle: "Unlock Pit Wall Pro & Paddock Club VIP",
      homeBannerDesc:
        "Stand out with a PRO/VIP badge beside your name, enjoy an ad-free paddock, and receive priority lights-out race alerts.",
      homeBannerPriceHint: "From $3.99/mo · Save 20% with yearly billing",
      homeBannerCta: "Explore Plans",
      homeBannerPerks: [
        "PRO & VIP Badges",
        "Ad-Free Paddock",
        "Priority Race Alerts",
      ],
    },
    standings: {
      eyebrow: "FIA FORMULA 1 WORLD CHAMPIONSHIP",
      title: "Standings & Results",
      archivePageTitle: "F1 Standings & Decade Archive (1950–2026)",
      description:
        "Browse every Formula 1 era by decade from 1950 to 2026, plus season-by-season WDC, WCC, and Grand Prix results.",
      seasonLabel: "Jump to Season",
      decadeSelectorTitle: "Explore by 10-Year Era (1950s – 2020s)",
      viewAllDecades: "View All 8 Decades",
      viewingAllDecades: "Showing All 8 Decades",
      pickYearLabel: "Season",
      tabDecadeArchive: "Decade Archive",
      tabDrivers: "Drivers (WDC)",
      tabConstructors: "Constructors (WCC)",
      tabRaceResults: "Race Results",
      sourceLive: "JOLPICA F1 ARCHIVE",
      sourceArchive: "2026 OFFICIAL ARCHIVE",
      sourceHistorical: "OFFICIAL CHAMPION ARCHIVE",
      colSeason: "Year",
      colWdcChampion: "Drivers' Champion (WDC)",
      colWccChampion: "Constructors' Champion (WCC)",
      colSeasonDetail: "Details",
      colPos: "Pos",
      colDriver: "Driver",
      colTeam: "Team",
      colNationality: "Nationality",
      colWins: "Wins",
      colPoints: "Points",
      colRound: "Rd",
      colGrandPrix: "Grand Prix",
      colDate: "Date",
      colWinner: "Winner",
      colLaps: "Laps",
      colTime: "Time",
      gapLeader: "LEADER",
      loadingSeason: "Loading season telemetry...",
      loadError: "Unable to load standings for the selected season. Please try again.",
      emptyResults: "No official results recorded for this season yet.",
      viewFullStandings: "Full Standings",
      preWccBadge: "Pre-WCC (1950–1957)",
      preWccNotice:
        "The FIA World Constructors' Championship (WCC) was officially introduced in 1958. Seasons from 1950 to 1957 awarded the Drivers' Championship only.",
      inspectSeason: "Season",
      historicalSummaryNote:
        "Showing the verified FIA World Champion summary from the built-in 1950–2026 archive (live full-grid external feed is temporarily unavailable for this season).",
    },
    regulations: {
      eyebrow: "FIA FORMULA 1 COMPLETE RULEBOOK & ARCHIVE",
      title: "F1 Complete Regulations & History (1950–2026)",
      description:
        "Every official FIA Formula 1 regulation — sporting, driving standards, pit & tyres, auto-DSQ scrutineering, technical, and financial rules with critical highlights — plus the full 1950–2026 rulebook history.",
      milestoneCountSuffix: "MILESTONES",
      kpiEngineEras: "Engine Eras",
      tabRulebook: "Complete Rulebook",
      tabTimeline: "1950–2026 Timeline",
      tab2026Reset: "2026 Reset (vs 2025)",
      tabFlagsPenalties: "Flags & Penalties",
      tabWeekendRace: "Weekend & Race Rules",
      tabEngines: "Engine Evolution",
      tabPointsSafety: "Points & Safety",
      tabBannedTech: "Banned Tech",
      filterDecade: "Era",
      filterCategory: "Category",
      filterAll: "All",
      searchPlaceholder: "Search Halo, Turbo, DRS, 2026, 1994...",
      emptySearch: "No regulation milestones match your current filter.",
      beforeLabel: "Before",
      afterLabel: "New Rule",
      categories: {
        powerUnit: "Power Unit",
        aero: "Aero & Chassis",
        safety: "Safety",
        points: "Points System",
        tiresPit: "Tyres & Pit",
        sporting: "Sporting & Cap",
      },
      impacts: {
        revolutionary: "REVOLUTIONARY",
        major: "MAJOR RULE",
        safety: "SAFETY MILESTONE",
      },
      compare2026Title: "2025 vs 2026 FIA Regulation Reset",
      compare2026Subtitle:
        "Side-by-side breakdown of the biggest technical overhaul in modern Formula 1 history.",
      colItem: "Regulation Area",
      col2025: "2025 Spec",
      col2026: "2026 Spec",
      colDelta: "Change",
      engineTableTitle: "Formula 1 Engine & Power Unit Evolution (1950–2026)",
      engineTableSubtitle:
        "From 4.5L naturally aspirated monsters and 1,400 hp 1980s turbos to 2026 50/50 sustainable hybrids.",
      colPeriod: "Era",
      colArchitecture: "Architecture",
      colDisplacement: "Displacement",
      colOutput: "Peak Output",
      colElectricRatio: "Electric Share",
      colHighlight: "Key Era Highlight",
      pointsTableTitle: "Championship Points System History (1950–2026)",
      pointsTableSubtitle:
        "How FIA scoring evolved from Top 5 with dropped scores to today's Top 10 & Sprint format.",
      colPositions: "Scoring",
      colScale: "Points Scale (1st → Last)",
      colFastestLap: "Fastest Lap",
      colNotes: "Key Sporting Notes",
      safetySectionTitle: "FIA Safety Revolution Timeline (1952–2026)",
      flagsSectionTitle: "All 10 Official FIA Track Flags & Signals",
      penaltiesTableTitle: "FIA Steward Penalties & Super Licence Points",
      penaltiesTableSubtitle:
        "How race-day infringements, track limits, and the 12-point Super Licence ban work.",
      colPenalty: "Penalty",
      colSeverity: "Level",
      colExecution: "How It Is Served",
      colTriggers: "Common Infringements",
      shortenedRaceTitle: "Shortened Grand Prix Reduced Points Scale",
      shortenedRaceSubtitle:
        "Reformed after the 2021 Belgian GP: full points require 75%+ distance and at least 2 racing laps without SC/VSC.",
      colDistance: "Completed Race Distance",
      puLimitTitle: "Season Power Unit Component Limits & Grid Penalties",
      puLimitSubtitle:
        "Exceeding annual hardware caps triggers +10 grid places for the first extra unit, +5 for subsequent units (15+ places = back of grid).",
      colComponent: "Power Unit Element",
      colSeasonLimit: "Season Allocation",
      colFirstExtra: "1st Extra Unit",
      colNextExtra: "Additional Units",
      atrTitle: "Aerodynamic Testing Restrictions (ATR) Sliding Scale",
      atrSubtitle:
        "Wind tunnel runs and CFD simulations per 8-week ATP period scale inversely with Constructors' Championship standings (reset Jan 1 & Jun 30).",
      colWccPos: "WCC Standing",
      colAtrPct: "ATR Allocation",
      colWindTunnelRuns: "Wind Tunnel / ATP",
      colCfdItems: "CFD Geometries / ATP",
      bannedTechIntro:
        "Formula 1 engineering thrives on reading between the lines of the rulebook. Here are the most legendary loopholes and innovations that reshaped F1 before the FIA stepped in to ban them.",
      whyBannedLabel: "Why FIA Banned It",
    },
    guide: {
      eyebrow: "FORMULA 1 STARTER GUIDE",
      title: "F1 Basics & Fan Guide",
      description:
        "Everything you need to enjoy Formula 1—from how Grand Prix weekends, knockout qualifying, and Pirelli tyres work to pit strategy, 2026 car tech, and essential paddock terms.",
      kpiTyres: "Pirelli Tyres",
      kpiTerms: "Key Terms",
      tabOverview: "F1 Overview",
      tabTyres: "Tyres & Strategy",
      tabGlossary: "F1 Glossary",
      weekendFlowTitle: "How a Grand Prix Weekend & Qualifying Work",
      tyresSectionTitle: "Pirelli 5-Colour Tyre Compound Guide",
      strategySectionTitle: "Essential Race & Pit-Stop Strategies",
      filterAll: "All",
      glossarySearchPlaceholder: "Search Undercut, Apex, Box Box, DRS...",
      glossaryEmpty: "No F1 terms match your search.",
      glossaryCategories: {
        race: "Race & Scoring",
        strategy: "Strategy & Pit",
        driving: "Driving & Track",
        tech: "Car & Tech",
      },
      exploreNextTitle: "Continue Exploring F1 Community",
    },
  },
  ko: {
    site: {
      name: "F1 Community",
      subtitle: "패독 허브",
      description:
        "Formula 1 팬들을 위한 커뮤니티, 레이스 일정, 실시간 순위, 드라이버·팀·서킷 정보 허브",
      unofficialNotice: "비공식 Formula 1 팬 커뮤니티",
      copyright: "All rights reserved.",
    },
    nav: {
      home: "홈",
      community: "커뮤니티",
      races: "레이스",
      standings: "순위 · 기록",
      regulations: "규정 · 변천사",
      guide: "F1 입문 가이드",
      history: "역사 · 사고 · 자동차",
      drivers: "드라이버",
      teams: "팀",
      circuits: "서킷",
      compare: "1:1 비교 · 이적",
      simulator: "우승 시뮬레이터",
      predictions: "승부 예측",
      live: "라이브 워치 파티",
      fantasy: "F1 판타지",
      arcade: "스타트 게임 · 퀴즈",
      radio: "라디오",
      lounge: "패독 라운지",
      pricing: "멤버십",
      profile: "마이페이지",
      admin: "관리자",
      login: "로그인",
      signup: "회원가입",
      mainMenuLabel: "주 메뉴",
      openMenu: "메뉴 열기",
      closeMenu: "메뉴 닫기",
      account: "로그인",
      groups: {
        racing: "레이싱",
        grid: "그리드",
        fanZone: "팬 존",
      },
      descriptions: {
        races: "1950–2027 역대 캘린더 · 월간 일정",
        standings: "1950–2026 10년별 기록 · WDC/WCC",
        regulations: "1950–2026 FIA 규정 변천사 · 2026 대개편",
        guide: "F1 기본 정보 · 타이어 · 전략 · 용어 사전",
        history: "F1 역사 · 역대 모든 사고 · 자동차 변천사",
        circuits: "전세계 F1 서킷 · 구글 지도",
        drivers: "2026 공식 드라이버 22명 프로필",
        teams: "2026 컨스트럭터 11개 팀 · 차량",
        compare: "1:1 레이더 · 팀메이트 H2H · 2026–2028 계약/이적 시장",
        simulator: "2026 월드 챔피언 경우의 수 계산기",
        predictions: "그랑프리 포디움 승부 예측",
        live: "실시간 22대 타이밍 타워 · 타이어 · 워치 파티 채팅",
        fantasy: "$100M 샐러리 캡 드라이버 5 + 팀 2 판타지 리그",
        arcade: "라이츠 아웃 스타트 반응속도(ms) & F1 20문 퀴즈",
        radio: "실시간 F1 · 글로벌 라디오",
        lounge: "팀별 멀티 채팅방 · 1:1 DM · 실시간 팬 투표",
      },
    },
    auth: {
      eyebrow: "패독 액세스",
      loginTab: "로그인",
      signupTab: "회원가입",
      forgotTitle: "비밀번호 재설정",
      loginSubtitle: "레이스 토론, 실시간 투표, 텔레메트리 분석에 참여하세요.",
      signupSubtitle: "F1 Community 계정을 만들고 패독에 합류하세요.",
      forgotSubtitle: "가입한 이메일을 입력하시면 재설정 링크를 보내드립니다.",
      emailLabel: "이메일",
      emailPlaceholder: "you@example.com",
      nicknameLabel: "닉네임",
      nicknamePlaceholder: "예: PitWallKR",
      passwordLabel: "비밀번호",
      passwordPlaceholder: "8자 이상 입력",
      submitLogin: "로그인",
      submitSignup: "회원가입 완료",
      submitForgot: "재설정 링크 보내기",
      forgotLink: "비밀번호 찾기",
      backToLogin: "로그인으로 돌아가기",
      noAccount: "아직 계정이 없으신가요?",
      hasAccount: "이미 계정이 있으신가요?",
      closeModal: "닫기",
      invalidEmail: "올바른 이메일 주소를 입력해 주세요.",
      invalidPassword: "비밀번호는 8자 이상이어야 합니다.",
      invalidNickname: "닉네임은 2자 이상 입력해 주세요.",
      loginSuccess: "로그인되었습니다.",
      signupSuccess: "회원가입이 완료되었습니다.",
      forgotSuccess: "비밀번호 재설정 안내 메일을 발송했습니다.",
      signOut: "로그아웃",
      confirmPasswordLabel: "비밀번호 확인",
      confirmPasswordPlaceholder: "비밀번호를 한 번 더 입력",
      passwordMismatch: "비밀번호가 일치하지 않습니다.",
      favoriteTeamLabel: "응원하는 F1 팀 (선택)",
      favoriteTeamOptional: "나중에 선택하기",
      checkNickname: "중복확인",
      nicknameChecking: "확인 중...",
      nicknameAvailable: "사용 가능한 닉네임입니다!",
      nicknameTaken: "이미 사용 중인 닉네임입니다.",
      nicknameCheckRequired: "닉네임 중복확인을 먼저 진행해 주세요.",
      termsAgree: "커뮤니티 이용약관 및 개인정보 처리방침에 동의합니다.",
      termsRequired: "회원가입을 위해 약관에 동의해 주세요.",
      strengthWeak: "약함",
      strengthMedium: "보통",
      strengthStrong: "강함",
      showPassword: "비밀번호 보기",
      hidePassword: "비밀번호 숨기기",
      verifyTitle: "이메일 인증을 완료해 주세요",
      verifySubtitle: "입력하신 이메일로 인증 링크를 보냈습니다.",
      verifyHint: "메일함(스팸함 포함)에서 인증 링크를 클릭하면 계정이 활성화됩니다.",
      resendEmail: "인증 메일 다시 보내기",
      resendCooldown: "재발송 대기",
      resendSent: "인증 메일을 다시 발송했습니다!",
      resetTitle: "새 비밀번호 설정",
      resetSubtitle: "8자 이상의 새로운 비밀번호를 입력해 주세요.",
      newPasswordLabel: "새 비밀번호",
      submitReset: "비밀번호 변경",
      resetSuccess: "비밀번호가 변경되었습니다! 새 비밀번호로 로그인해 주세요.",
      rememberEmail: "이메일 기억하기 (30일)",
      orContinueWith: "또는 소셜 계정으로 계속하기",
      continueWithGoogle: "Google로 계속하기",
      continueWithKakao: "카카오로 계속하기",
      orWeb3Wallet: "또는 암호화폐 지갑 로그인",
      continueWithEthereum: "Ethereum",
      continueWithSolana: "Solana",
      walletConnecting: "서명 중...",
      errorWalletNotFoundEth:
        "이더리움 지갑이 감지되지 않았습니다. MetaMask 등 브라우저 확장 지갑을 설치한 뒤 다시 시도해 주세요.",
      errorWalletNotFoundSol:
        "솔라나 지갑이 감지되지 않았습니다. Phantom, Solflare 등 브라우저 확장 지갑을 설치한 뒤 다시 시도해 주세요.",
      errorWalletRejected: "지갑 연결 또는 서명이 취소되었습니다.",
      errorWalletDisabled:
        "Supabase 프로젝트에서 Web3 지갑 로그인이 아직 활성화되지 않았습니다. Authentication > Providers > Web3에서 Ethereum/Solana를 켜 주세요.",
      errorInvalidCredentials: "이메일 또는 비밀번호가 올바르지 않습니다.",
      errorEmailNotConfirmed: "이메일 인증이 아직 완료되지 않았습니다. 메일함을 확인하거나 아래에서 재발송해 주세요.",
      errorAlreadyRegistered:
        "이미 가입된 이메일입니다. Google/카카오 소셜 로그인을 이용하거나, 이메일 비밀번호 로그인을 원하시면 '비밀번호 찾기'에서 비밀번호를 설정해 같은 계정으로 통합해 주세요.",
      errorRateLimit: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
      verifiedBanner: "이메일 인증이 완료되었습니다! F1 Community 패독에 오신 것을 환영합니다.",
      accountLinkedBanner:
        "기존 계정과 소셜 로그인이 하나의 계정으로 안전하게 연결되었습니다.",
      signedInAs: "로그인 계정",
      otpLabel: "6자리 이메일 인증 코드",
      otpPlaceholder: "메일에 적힌 6자리 숫자 입력",
      verifyCodeButton: "코드 인증 후 바로 로그인",
      otpInvalid: "이메일에 적힌 6자리 인증 코드를 입력해 주세요.",
      verifiedPageTitle: "이메일 인증 완료",
      verifiedPageDesc:
        "원래 열려 있던 F1 Community 탭에 자동으로 로그인되었습니다. 이 탭은 닫으셔도 됩니다.",
      closeTabButton: "이 탭 닫기",
      continueHere: "이 탭에서 계속하기",
      avatarUrlLabel: "프로필 사진 (선택)",
      avatarUrlPlaceholder: "https://... (미입력 시 F1 로고)",
      avatarUploadButton: "사진 선택",
      avatarUploading: "업로드 중...",
      avatarReset: "기본",
      avatarInvalidType: "이미지 파일(JPG, PNG, WebP, GIF)만 선택할 수 있습니다.",
      avatarTooLarge: "이미지는 5MB 이하만 업로드할 수 있습니다.",
      idleWarningTitle: "자동 로그아웃 안내",
      idleWarningBody:
        "29분간 활동이 없어 곧 자동으로 로그아웃됩니다. 남은 시간:",
      idleExtendButton: "로그인 연장",
      idleSignOutNow: "지금 로그아웃",
      idleExpiredTitle: "자동 로그아웃 되었습니다",
      idleExpiredBody:
        "계정 보안을 위해 30분간 활동이 없어 자동으로 로그아웃되었습니다.",
      idleSignInAgain: "다시 로그인",
      passwordLeaked:
        "유출 이력이 있는 비밀번호입니다. 보안을 위해 다른 안전한 비밀번호를 입력해 주세요.",
    },
    pwa: {
      offlineEyebrow: "네트워크 연결 끊김",
      offlineTitle: "현재 오프라인 상태입니다",
      offlineDescription:
        "캐시된 화면은 계속 볼 수 있습니다. 실시간 레이스 정보와 커뮤니티를 보려면 연결을 확인해 주세요.",
      offlineBanner: "오프라인 모드 — 캐시된 콘텐츠 표시 중",
      retryConnection: "다시 연결",
      installTitle: "F1 Community 앱 설치",
      installSubtitle: "홈 화면에 추가해 전체화면 앱과 레이스 알림을 받아보세요.",
      iosInstallHint: "Safari 공유 버튼(□↑) → 아래로 내려 '홈 화면에 추가'를 누르세요.",
      browserInstallHint: "브라우저 메뉴(⋮ 또는 ≡)에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하세요.",
      inAppInstallHint: "현재 앱 내 브라우저(미리보기 창)로 열려 있습니다. 우측 상단 ⋮ 메뉴 → 'Chrome(또는 외부 브라우저)에서 열기'를 누른 뒤 설치해 주세요.",
      alreadyInstalledHint: "상단에 ✕가 보이는 미리보기 창에서는 바로 설치되지 않습니다. 아래 'Chrome 브라우저로 열기' 또는 우측 상단 ⋮ → 'Chrome에서 열기' 후 설치해 주세요. (홈 화면 아이콘으로 실행했다면 이미 설치 완료된 상태입니다.)",
      apkDownloadButton: "Android 앱 (.apk) 바로 다운로드",
      apkInstallHint: "다운로드 후 상단 알림창 또는 내 파일에서 F1Community.apk를 눌러 설치하세요 (최초 1회 '출처를 알 수 없는 앱 허용' 필요).",
      installButton: "앱 설치",
      dismiss: "닫기",
      pushEnable: "레이스 푸시 알림 켜기",
      pushEnabled: "레이스 알림 활성화됨",
      pushDenied: "브라우저에서 알림이 차단됨",
      pushWelcomeTitle: "F1 Community 알림이 활성화되었습니다",
      pushWelcomeBody: "그랑프리 시작과 주요 패독 소식을 가장 먼저 알려드릴게요!",
    },
    theme: {
      label: "테마",
      system: "시스템",
      light: "화이트",
      dark: "다크",
    },
    ticker: {
      nextGp: "2027 개막전",
      lightsOut: "스타트까지",
      season: "오프시즌",
      roundShort: "R",
    },
    home: {
      heroBadge: "오프시즌 · 2027 시즌 대기",
      heroRoundMeta: "2027 ROUND 1 · 바레인 인터내셔널 서킷",
      heroTitlePrefix: "2026 시즌 종료 — ",
      heroTitleHighlight: "2027 바레인 개막전",
      heroTitleSuffix: " 카운트다운",
      heroDescription:
        "2026 시즌의 모든 그랑프리가 막을 내렸습니다. 2026 최종 드라이버·컨스트럭터 순위를 확인하고, 2월 프리시즌 테스트와 2027 바레인 개막전을 함께 기다려보세요.",
      sessionPractice: "2026 시즌",
      sessionPracticeValue: "경기 종료",
      sessionQualifying: "프리시즌 테스트",
      sessionQualifyingValue: "2월 24–27일",
      sessionRace: "2027 R1 바레인",
      sessionRaceValue: "3월 14일",
      ctaJoinDiscussion: "오프시즌 토론방",
      ctaViewSchedule: "2027 일정 보기",
      trendingTitle: "실시간 인기 게시글",
      viewAll: "전체보기",
      standingsEyebrow: "2026 최종 챔피언십",
      standingsTitle: "2026 시즌 최종 순위",
      tabDrivers: "드라이버 (WDC)",
      tabConstructors: "컨스트럭터 (WCC)",
      pts: "PTS",
      hubTitle: "F1 데이터 허브",
      hubCards: {
        racesEyebrow: "2027 · 24 라운드",
        racesTitle: "레이스 캘린더",
        racesDesc: "2027 시즌 전체 일정, 바레인 개막전 및 2026 아카이브",
        driversEyebrow: "2026 최종 그리드",
        driversTitle: "드라이버 라인업",
        driversDesc: "드라이버 프로필, 레이싱 넘버 및 2026 최종 포인트",
        teamsEyebrow: "컨스트럭터",
        teamsTitle: "F1 팀",
        teamsDesc: "팀 거점, 파워유닛, 팀 대표 및 리버리 정보",
        circuitsEyebrow: "트랙 스펙",
        circuitsTitle: "서킷 가이드",
        circuitsDesc: "트랙 길이, 레이스 랩 수 및 공식 랩 레코드",
      },
    },
    community: {
      eyebrow: "패독 클럽",
      title: "커뮤니티",
      description:
        "레이스 전략 토론, 테크니컬 업그레이드 분석, 최신 F1 뉴스를 팬들과 함께 나누세요.",
      newPost: "새 글 작성",
      searchPlaceholder: "게시글, 드라이버, 전략 검색...",
      sortLabel: "정렬",
      sortLatest: "최신순",
      sortPopular: "인기순",
      allCategories: "전체",
      categories: {
        general: "자유",
        race: "레이스 토론",
        news: "뉴스",
        tech: "테크/전략",
      },
      views: "조회",
      likes: "좋아요",
      comments: "댓글",
      hotBadge: "인기",
      emptyTitle: "등록된 게시글이 없습니다",
      emptyDesc: "필터를 변경하거나 첫 번째 F1 커뮤니티 글을 작성해 보세요.",
      pollEyebrow: "2027 개막전 투표",
      pollTitle: "2027 바레인 GP 우승자 예측",
      pollVoted: "투표가 반영되었습니다! 참여해 주셔서 감사합니다.",
      pollPrompt: "1,284명 참여 · 드라이버를 클릭해 투표하세요",
      trendingTags: "인기 토픽",
    },
    races: {
      eyebrow: "FIA FORMULA 1 월드 챔피언십",
      title: "레이스 일정",
      description:
        "1950년 초대 시즌부터 2027년 내년 24라운드까지, F1 역대 78개 시즌 그랑프리 캘린더와 월간 일정을 한눈에 확인하세요.",
      nextRaceBadge: "다음 레이스",
      round: "ROUND",
      status: {
        upcoming: "진행 예정",
        live: "라이브",
        completed: "종료",
      },
      filterAll: "전체 라운드",
      filterUpcoming: "진행 예정",
      filterCompleted: "종료됨",
      trackLength: "트랙 길이",
      raceLaps: "레이스 랩",
      lapRecord: "랩 레코드",
      startFinish: "스타트 / 피니시",
      emptyTitle: "등록된 레이스 일정이 없습니다",
      emptyDesc: "시즌 그랑프리 일정이 연동되면 이곳에 표시됩니다.",
      seasonTabUpcoming: "2027 시즌 (예정)",
      seasonTabArchive: "2026 시즌 (종료)",
      seasonCompleteBanner:
        "2026 시즌의 모든 경기가 종료되었습니다. 2027 시즌 탭에서 내년 바레인 개막전 일정을 확인해 보세요.",
      viewCalendar: "캘린더",
      viewList: "목록",
      calendarLegendPractice: "프랙티스",
      calendarLegendQuali: "퀄리파잉",
      calendarLegendRace: "결승 레이스",
      calendarLegendTesting: "프리시즌 테스트",
      calendarNoRacesTitle: "이달 예정된 그랑프리가 없습니다",
      calendarNoRacesDesc:
        "오프시즌 또는 서머 브레이크 기간입니다. 상단에서 빨간 점이 표시된 달을 선택해 보세요.",
      calendarJumpNext: "다음 레이스 달로 이동",
      calendarMonthRaces: "이달의 그랑프리",
      calendarViewDetail: "상세 보기",
      archivePageTitle: "F1 역대 캘린더 아카이브 (1950–2027)",
      seasonJumpLabel: "시즌 바로가기",
      decadeSelectorTitle: "10년 주기 연대별 캘린더 탐색 (1950년대 – 2020년대)",
      viewAllDecades: "전체 8개 연대 한눈에 보기",
      viewingAllDecades: "전체 8개 연대 표시 중",
      pickYearLabel: "시즌 선택",
      viewArchive: "역대 시즌 표",
      colSeason: "시즌",
      colRounds: "라운드 수",
      colOpener: "개막전 (R01)",
      colFinale: "최종전",
      colMilestone: "캘린더 주요 특징",
      colAction: "상세 달력",
      openSeasonCalendar: "달력 보기",
      loadingSeasonCalendar: "시즌 캘린더를 불러오는 중...",
      archiveLoadError:
        "선택한 시즌의 캘린더를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      archiveFallbackNotice:
        "외부 전체 라운드 피드가 일시적으로 응답하지 않아 내장 1950–2027 아카이브의 개막전·최종전 요약을 표시합니다.",
      sourceJolpica: "JOLPICA F1 아카이브",
      sourceOfficialNext: "2027 공식 24라운드",
      sourceOfficialCurrent: "2026 공식 24라운드",
      sourceArchiveFallback: "내장 아카이브 요약",
    },
    drivers: {
      eyebrow: "2026 스타팅 그리드",
      title: "F1 드라이버",
      description:
        "2026 시즌 드라이버 라인업, 팀 컬러, 레이싱 넘버와 챔피언십 포인트 현황입니다.",
      searchPlaceholder: "드라이버 이름 또는 3자리 코드 검색...",
      allTeams: "전체 팀",
      points: "PTS",
      position: "순위",
      emptyTitle: "드라이버 정보가 없습니다",
      emptyDesc: "검색 조건을 바꾸거나 데이터 연동을 확인해 주세요.",
    },
    teams: {
      eyebrow: "2026 컨스트럭터",
      title: "컨스트럭터 팀",
      description:
        "F1 참가 팀의 본사 거점, 팀 대표, 파워유닛 및 컨스트럭터 챔피언십 현황입니다.",
      base: "거점",
      teamPrincipal: "팀 대표",
      powerUnit: "파워유닛",
      points: "PTS",
      emptyTitle: "등록된 팀 정보가 없습니다",
      emptyDesc: "컨스트럭터 데이터가 연동되면 이곳에 표시됩니다.",
    },
    circuits: {
      eyebrow: "월드 서킷",
      title: "F1 서킷",
      description:
        "그랑프리가 개최되는 전 세계 F1 서킷의 트랙 길이, 랩 수 및 랩 레코드 스펙입니다.",
      length: "트랙 길이",
      laps: "총 랩 수",
      raceDistance: "총 주행 거리",
      lapRecord: "랩 레코드",
      emptyTitle: "등록된 서킷 정보가 없습니다",
      emptyDesc: "F1 서킷 데이터가 연동되면 이곳에 표시됩니다.",
      mapEyebrow: "글로벌 텔레메트리 맵",
      mapTitle: "전 세계 서킷 위치 지도",
      viewGlobal: "전 세계",
      viewEurope: "유럽 확대",
      viewGoogleMaps: "Google 지도",
      mapTypeSatellite: "위성",
      mapTypeStandard: "일반 지도",
      coordinates: "GPS 좌표",
      openGoogleMaps: "Google 지도에서 보기",
      selectPinHint: "지도의 핀이나 아래 카드를 클릭해 서킷 정보를 확인하세요",
    },
    profile: {
      eyebrow: "마이 패독 패스",
      title: "프로필 & 응원 팀 플레어",
      description:
        "응원하는 F1 컨스트럭터 팀을 선택하면 커뮤니티 게시글·댓글·라이브 채팅·승부 예측에 팀 컬러 배지가 표시됩니다.",
      nicknameLabel: "닉네임",
      flairTitle: "응원 팀 플레어 선택",
      flairSubtitle: "선택한 팀 배지가 내 닉네임 옆에 표시됩니다.",
      noFlair: "플레어 없음",
      saveProfile: "프로필 저장",
      saved: "프로필과 팀 플레어가 저장되었습니다!",
      signInPrompt: "로그인하면 모든 기기에서 팀 플레어가 동기화됩니다",
      guestNotice: "게스트 미리보기 모드 — 선택한 팀 플레어가 현재 기기에 저장됩니다.",
      linkedAccountsTitle: "연결된 로그인 수단",
      linkedAccountsSubtitle:
        "소셜 계정을 연결하거나 이메일 비밀번호를 설정하면 하나의 계정으로 여러 로그인 방식을 함께 쓸 수 있습니다.",
      connectedBadge: "연결됨",
      notConnectedBadge: "미연결",
      linkAccountButton: "연결하기",
      passwordSectionTitle: "이메일 비밀번호 설정 / 변경",
      passwordSectionHint:
        "Google·카카오로 가입했더라도 여기서 비밀번호를 설정하면 같은 계정으로 이메일 로그인도 가능합니다.",
      setPasswordButton: "비밀번호 저장",
      passwordSaved: "비밀번호가 저장되었습니다! 이제 이메일 로그인도 함께 이용할 수 있습니다.",
    },
    predictions: {
      eyebrow: "레이스 위켄드 미니게임",
      title: "그랑프리 승부 예측",
      description:
        "퀄리파잉 시작 전 폴 포지션, 포디움(P1~P3), 패스티스트 랩을 예측하고 시즌 리더보드에 도전하세요.",
      polePosition: "폴 포지션 (+10 PTS)",
      winnerP1: "우승 P1 (+25 PTS)",
      secondP2: "2위 P2 (+18 PTS)",
      thirdP3: "3위 P3 (+15 PTS)",
      fastestLap: "패스티스트 랩 (+10 PTS)",
      submitPrediction: "예측 제출하기",
      savedMessage: "이번 그랑프리 승부 예측이 저장되었습니다!",
      scoringTitle: "포인트 배점 규칙",
      leaderboardTitle: "시즌 승부 예측 리더보드",
      rank: "순위",
      player: "플레이어",
      points: "포인트",
      selectDriver: "드라이버 선택",
    },
    liveChat: {
      eyebrow: "실시간 피트월",
      title: "레이스 위켄드 라이브 응원방",
      placeholder: "실시간 피트월 응원 메시지를 입력하세요...",
      send: "전송",
      liveBadge: "LIVE",
      realtimeHint: "Supabase Realtime 실시간 연동",
      empty: "첫 번째 실시간 응원 메시지를 남겨보세요!",
    },
    postDetail: {
      backToCommunity: "커뮤니티 목록으로",
      pinnedBadge: "공지",
      commentsTitle: "댓글",
      commentPlaceholder: "게시글에 대한 의견을 남겨보세요...",
      postComment: "댓글 등록",
      deleteComment: "삭제",
      noCommentsTitle: "댓글이 아직 없습니다",
      noCommentsDesc: "첫 번째 댓글로 토론에 참여해 보세요.",
      signInToComment: "로그인하면 내 닉네임과 팀 플레어로 댓글이 저장됩니다.",
    },
    detail: {
      backToDrivers: "드라이버 목록으로",
      backToTeams: "팀 목록으로",
      backToRaces: "레이스 일정으로",
      seasonProgression: "시즌 라운드별 포인트 추이",
      headToHead: "팀메이트 맞대결 (Head-to-Head)",
      qualifyingBattle: "퀄리파잉 전적",
      raceBattle: "결승 레이스 전적",
      teamDrivers: "2026 팀 드라이버 라인업",
      weekendSchedule: "레이스 위켄드 세션 시간표",
      localTimeNote: "현재 브라우저의 현지 시간대로 자동 변환되었습니다",
      exportCalendar: "캘린더에 추가 (.ics)",
      liveApiTitle: "OpenF1 / Jolpica 실시간 데이터 연동",
      liveApiSync: "실시간 F1 API 확인",
      liveApiSyncing: "동기화 중...",
    },
    admin: {
      eyebrow: "레이스 컨트롤",
      title: "관리자 대시보드",
      description:
        "소유자 전용 관리자 콘솔에서 회원·멤버십, 게시글·댓글·라이브 채팅, 승부 예측 채점, F1 순위 및 실시간 API 동기화를 통합 관리합니다.",
      restrictedTitle: "관리자 권한이 필요합니다",
      restrictedDesc:
        "이 레이스 컨트롤 화면은 지정된 사이트 소유자 계정으로 로그인한 경우에만 접근할 수 있습니다.",
      restrictedSessionNote:
        "일정 시간 활동이 없어 자동 로그아웃된 경우, 소유자 계정으로 다시 로그인하면 즉시 콘솔로 복귀합니다.",
      backToSite: "홈으로 돌아가기",
      devPreviewNote:
        "Supabase 환경 변수가 아직 설정되지 않아 로컬 미리보기 모드로 표시됩니다.",
      tabOverview: "개요",
      tabMembers: "회원 · 멤버십",
      tabPayments: "결제 · 매출",
      tabModeration: "커뮤니티 · 채팅",
      tabPredictions: "예측 채점",
      tabStandings: "F1 데이터 · 순위",
      tabLogs: "감사 로그",
      pinPost: "공지 고정",
      unpinPost: "고정 해제",
      deletePost: "삭제",
      updateStatus: "상태",
      syncExternalApi: "실시간 F1 API 연동 테스트",
    },
    radio: {
      eyebrow: "패독 라디오 허브",
      hubTitle: "F1 · 일반 라디오",
      hubDescription:
        "OpenF1 실제 드라이버·엔지니어 무전과 국내·해외 실시간 인터넷 라디오 방송을 한곳에서 청취하세요.",
      tabTeam: "F1 팀 라디오",
      tabLive: "일반 라디오",
      title: "F1 팀 라디오",
      description:
        "OpenF1 실시간 데이터를 기반으로 F1 드라이버와 레이스 엔지니어 간의 실제 무전 음성을 시즌·세션·드라이버별로 재생합니다.",
      refresh: "새로고침",
      loading: "불러오는 중...",
      retry: "다시 시도",
      seasonLabel: "시즌",
      sessionLabel: "그랑프리 세션",
      searchPlaceholder: "드라이버·팀 검색...",
      sortNewest: "최신순",
      sortChrono: "시간순",
      allDrivers: "전체",
      feedTitle: "무전 기록",
      play: "무전 재생",
      pause: "일시 정지",
      prevClip: "이전 무전",
      nextClip: "다음 무전",
      autoNext: "연속 재생",
      selectHint: "세션을 선택하고 아래 무전을 눌러 바로 청취하세요.",
      noClipsTitle: "표시할 팀 라디오 무전이 없습니다",
      noClipsDesc:
        "다른 그랑프리 세션이나 시즌 연도를 선택하거나 드라이버 필터를 해제해 보세요.",
      liveDirectoryTitle: "실시간 라디오 방송국",
      liveSearchPlaceholder: "방송국 이름 검색 (예: KBS, SBS, Jazz, Lo-Fi)...",
      liveNoStations: "조건에 맞는 라디오 방송국이 없습니다",
    },
    spotify: {
      buttonLabel: "Spotify 음악",
      eyebrow: "패독 오디오",
      title: "Spotify F1 플레이어",
      tabCurated: "F1 라디오",
      tabCustom: "링크 재생",
      tabAccount: "내 Spotify",
      customPlaceholder: "Spotify 트랙, 앨범, 플레이리스트 링크 붙여넣기...",
      customLoad: "재생",
      customInvalid: "올바른 open.spotify.com 링크 또는 spotify: URI를 입력해 주세요.",
      recentLinks: "최근 재생 링크",
      connectButton: "Spotify 계정 연결",
      disconnectButton: "연결 해제",
      connectedAs: "연결된 계정",
      myPlaylists: "내 플레이리스트",
      noPlaylists: "불러온 플레이리스트가 없습니다.",
      unconfiguredNotice:
        "OAuth 내 플레이리스트 및 Web Playback SDK 제어는 .env.local에 SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET 설정 시 활성화됩니다.",
      sdkTitle: "Web Playback SDK",
      sdkReady: "플레이어 준비됨",
      sdkConnecting: "SDK 연결 중...",
      sdkPlaySelected: "SDK로 재생",
      sdkPremiumOnly: "Web Playback SDK 직접 제어는 Spotify Premium 계정이 필요합니다.",
      minimize: "최소화",
      expand: "펼치기",
      close: "닫기",
      embeddedInPost: "첨부된 Spotify 음악",
      radioLive: "F1 라디오",
      chooseList: "리스트 선택",
      audioUnlockHint:
        "브라우저 소리 정책상 최초 1회 아래 Spotify ▶ 버튼을 직접 눌러주세요.",
      volumeLabel: "볼륨",
      filterAll: "전체",
      filterTracks: "트랙",
      filterPlaylists: "플레이리스트",
      filterPodcasts: "팟캐스트",
      searchPlaceholder: "F1 곡, 플레이리스트, 팟캐스트 검색...",
      loadMore: "더 불러오기",
      loadingMore: "불러오는 중...",
      noResults: "검색된 F1 오디오가 없습니다.",
      signInRequiredTitle: "로그인 후 내 Spotify 이용 가능",
      signInRequiredBody:
        "F1 Community에 로그인하면 내 Spotify 플레이리스트와 Web Playback SDK가 자동으로 연결됩니다.",
      signInButton: "로그인하기",
    },
    pricing: {
      eyebrow: "패독 패스 멤버십",
      title: "멤버십 요금제 선택",
      description:
        "PRO·VIP 닉네임 배지, 레이스 우선 푸시 알림, 광고 없는 텔레메트리와 프리미엄 커뮤니티 혜택을 이용해 보세요.",
      monthly: "월간 결제",
      yearly: "연간 결제",
      saveBadge: "20% 할인",
      perMonth: "/ 월",
      billedYearly: "연간 일시 결제 기준",
      currentPlan: "이용 중인 플랜",
      mostPopular: "가장 인기",
      vipTier: "VIP 전용",
      selectPlan: "플랜 선택",
      switchPlan: "이 플랜으로 변경",
      signInToUpgrade: "로그인 후 업그레이드",
      updating: "적용 중...",
      updatedSuccess: "멤버십 플랜이 즉시 적용되었습니다!",
      previewModeNote:
        "결제 연동 전 체험 모드 — 실제 요금이 청구되지 않으며 선택한 플랜과 배지가 즉시 반영됩니다.",
      confirmTitle: "멤버십 플랜 변경 확인",
      confirmBody:
        "선택한 플랜으로 패독 패스를 변경할까요? 헤더와 마이페이지에 멤버십 배지가 즉시 적용됩니다.",
      confirmButton: "플랜 적용하기",
      cancelButton: "취소",
      compareTitle: "요금제별 혜택 비교",
      compareFeature: "제공 기능",
      faqTitle: "자주 묻는 질문",
      managePlanCta: "요금제 변경 / 업그레이드",
      currentMembershipLabel: "현재 멤버십",
      homeBannerTitle: "피트월 PRO · 패독 클럽 VIP로 업그레이드",
      homeBannerDesc:
        "닉네임 옆 PRO·VIP 배지, 광고 없는 텔레메트리, 그랑프리 스타트 우선 푸시 알림 등 프리미엄 패독 혜택을 만나보세요.",
      homeBannerPriceHint: "월 ₩4,700부터 · 연간 결제 시 20% 할인",
      homeBannerCta: "요금제 보기",
      homeBannerPerks: [
        "PRO · VIP 닉네임 배지",
        "광고 없는 패독",
        "레이스 우선 푸시 알림",
      ],
    },
    standings: {
      eyebrow: "FIA 포뮬러 1 월드 챔피언십",
      title: "순위 · 기록",
      archivePageTitle: "F1 역대 기록 · 10년별 아카이브 (1950–2026)",
      description:
        "1950년 F1 출범부터 2026년까지 10년 주기(1950s~2020s)로 정리된 역대 챔피언과 시즌별 WDC·WCC·경기 결과를 확인하세요.",
      seasonLabel: "시즌 바로가기",
      decadeSelectorTitle: "10년 주기 연대별 탐색 (1950년대 – 2020년대)",
      viewAllDecades: "전체 8개 연대 한눈에 보기",
      viewingAllDecades: "전체 8개 연대 표시 중",
      pickYearLabel: "연도 선택",
      tabDecadeArchive: "10년별 역대 기록",
      tabDrivers: "드라이버 (WDC)",
      tabConstructors: "컨스트럭터 (WCC)",
      tabRaceResults: "경기 결과",
      sourceLive: "JOLPICA F1 아카이브",
      sourceArchive: "2026 시즌 공식 기록",
      sourceHistorical: "공식 챔피언 아카이브",
      colSeason: "시즌",
      colWdcChampion: "드라이버 챔피언 (WDC)",
      colWccChampion: "컨스트럭터 챔피언 (WCC)",
      colSeasonDetail: "시즌 보기",
      colPos: "순위",
      colDriver: "드라이버",
      colTeam: "팀",
      colNationality: "국적",
      colWins: "우승",
      colPoints: "포인트",
      colRound: "라운드",
      colGrandPrix: "그랑프리",
      colDate: "날짜",
      colWinner: "우승자",
      colLaps: "랩",
      colTime: "기록",
      gapLeader: "선두",
      loadingSeason: "시즌 기록을 불러오는 중...",
      loadError: "선택한 시즌의 순위 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      emptyResults: "아직 이 시즌의 공식 기록이 없습니다.",
      viewFullStandings: "전체 순위 · 기록",
      preWccBadge: "WCC 신설 전 (1950–1957)",
      preWccNotice:
        "FIA 컨스트럭터 챔피언십(WCC)은 1958 시즌부터 공식 신설되었습니다. 1950~1957 시즌은 드라이버 챔피언십(WDC)만 시상되었습니다.",
      inspectSeason: "상세",
      historicalSummaryNote:
        "외부 전체 순위 피드가 일시적으로 응답하지 않아 내장 1950–2026 공식 챔피언 아카이브 요약 데이터를 표시합니다.",
    },
    regulations: {
      eyebrow: "FIA 포뮬러 1 공식 전체 규정집 · 변천 아카이브",
      title: "F1 공식 전체 규정집 & 변천사 (1950–2026)",
      description:
        "경기 운영·주행 매너·피트/타이어·실격 직결 검차·파워유닛/안전·예산 상한제까지 F1의 모든 공식 규정을 핵심 강조 표시와 함께 정리했으며, 1950–2026 규정 변천사까지 한눈에 확인합니다.",
      milestoneCountSuffix: "핵심 규정",
      kpiEngineEras: "단계 엔진 변천",
      tabRulebook: "FIA 전체 규정집",
      tabTimeline: "1950–2026 규정 타임라인",
      tab2026Reset: "2026 대개편 (vs 2025)",
      tabFlagsPenalties: "깃발 · 페널티",
      tabWeekendRace: "주말 · 타이어 · PU 할당",
      tabEngines: "엔진 변천표",
      tabPointsSafety: "포인트 · 안전",
      tabBannedTech: "금지된 전설의 기술",
      filterDecade: "연대",
      filterCategory: "분야",
      filterAll: "전체",
      searchPlaceholder: "헤일로, 터보, DRS, 2026, 1994 검색...",
      emptySearch: "선택한 조건에 일치하는 규정 기록이 없습니다.",
      beforeLabel: "변경 전",
      afterLabel: "변경 후 (신규 규정)",
      categories: {
        powerUnit: "파워유닛",
        aero: "공력 · 차체",
        safety: "안전",
        points: "포인트 제도",
        tiresPit: "타이어 · 피트스톱",
        sporting: "운영 · 예산",
      },
      impacts: {
        revolutionary: "혁명적 개편",
        major: "주요 변경",
        safety: "안전 혁신",
      },
      compare2026Title: "2025 vs 2026 FIA 규정 대개편 비교",
      compare2026Subtitle:
        "현대 F1 역사상 최대 규모의 차체·파워유닛·공력 세대교체 핵심 스펙을 한눈에 비교합니다.",
      colItem: "규정 항목",
      col2025: "2025 기존 규정",
      col2026: "2026 신규 규정",
      colDelta: "변화 폭",
      engineTableTitle: "F1 엔진 · 파워유닛 세대별 변천사 (1950–2026)",
      engineTableSubtitle:
        "4.5L 자연흡기와 1980년대 1,400마력 괴물 터보를 거쳐 2026년 50:50 지속가능 하이브리드까지의 진화 과정입니다.",
      colPeriod: "시대",
      colArchitecture: "엔진 구조",
      colDisplacement: "배기량",
      colOutput: "최고 출력",
      colElectricRatio: "전기 비중",
      colHighlight: "시대 핵심 특징",
      pointsTableTitle: "F1 챔피언십 포인트 제도 변천사 (1950–2026)",
      pointsTableSubtitle:
        "초창기 1~5위 드롭 스코어 방식에서 현대 Top 10 25점제·스프린트 체계까지의 변화입니다.",
      colPositions: "득점권",
      colScale: "순위별 배점 (1위 → 최하위)",
      colFastestLap: "패스티스트 랩",
      colNotes: "주요 규정 변화",
      safetySectionTitle: "FIA 안전 규정 혁신 타임라인 (1952–2026)",
      flagsSectionTitle: "FIA 공식 트랙 깃발 시그널 10종 (전체)",
      penaltiesTableTitle: "FIA 스튜어드 페널티 & 슈퍼라이선스 벌점 제도",
      penaltiesTableSubtitle:
        "타임 페널티·트랙 리미트·그리드 강등 및 12개월 누적 12점 출전 정지 규정 정리입니다.",
      colPenalty: "페널티 종류",
      colSeverity: "수위",
      colExecution: "집행 방식",
      colTriggers: "주요 위반 사례",
      shortenedRaceTitle: "단축 레이스 차등 포인트 지급 기준",
      shortenedRaceSubtitle:
        "2021년 벨기에 GP 이후 개편: SC/VSC 없이 2랩 이상 정상 주행해야 득점 인정, 75% 이상 완주 시 풀 포인트 지급.",
      colDistance: "완주 거리 구간",
      puLimitTitle: "시즌 파워유닛(PU) 부품 할당 한도 & 그리드 페널티",
      puLimitSubtitle:
        "부품별 연간 한도 초과 시 첫 초과 부품 +10그리드, 이후 추가 교체 +5그리드 (총 15그리드 이상 누적 시 최후미 출발).",
      colComponent: "파워유닛 부품",
      colSeasonLimit: "시즌 할당량",
      colFirstExtra: "첫 초과 교체",
      colNextExtra: "이후 추가 교체",
      atrTitle: "순위 역비례 풍동 · CFD 할당 비율표 (ATR 핸디캡)",
      atrSubtitle:
        "8주 단위 공력 테스트 기간(ATP)당 허용되는 풍동 실험 횟수와 CFD 해석 건수를 컨스트럭터 순위에 반비례해 배분합니다(연 2회: 1월 1일·6월 30일 재산정).",
      colWccPos: "컨스트럭터 순위 (WCC)",
      colAtrPct: "ATR 할당 비율",
      colWindTunnelRuns: "풍동 실험 / ATP",
      colCfdItems: "CFD 해석 / ATP",
      bannedTechIntro:
        "F1의 역사는 규정집의 빈틈을 파고든 천재 엔지니어들의 혁신과 FIA의 금지 조치로 이어져 왔습니다. F1을 뒤흔든 역대 가장 유명한 금지 기술 11선입니다.",
      whyBannedLabel: "FIA 금지 사유",
    },
    guide: {
      eyebrow: "포뮬러 1 입문 · 기본 정보",
      title: "F1 입문 가이드 (F1 101)",
      description:
        "F1이 무엇인지부터 그랑프리 주말 진행·예선(Q1~Q3), 피렐리 타이어 5종과 언더컷 전략, 2026 머신 구조, 필수 용어 사전까지 한눈에 정리했습니다.",
      kpiTyres: "종 피렐리 타이어",
      kpiTerms: "개 필수 용어",
      tabOverview: "F1 한눈에 보기",
      tabTyres: "타이어 · 전략",
      tabGlossary: "F1 용어 사전",
      weekendFlowTitle: "그랑프리 3일 진행 & 예선(Q1·Q2·Q3) 이해하기",
      tyresSectionTitle: "피렐리 타이어 5종 컬러 가이드",
      strategySectionTitle: "핵심 피트스톱 & 레이스 전략",
      filterAll: "전체",
      glossarySearchPlaceholder: "언더컷, 에이펙스, 박스 박스, 포포이징 검색...",
      glossaryEmpty: "검색어와 일치하는 F1 용어가 없습니다.",
      glossaryCategories: {
        race: "레이스 · 순위",
        strategy: "전략 · 피트",
        driving: "주행 · 트랙",
        tech: "머신 · 기술",
      },
      exploreNextTitle: "F1 Community 더 둘러보기",
    },
  },
};
