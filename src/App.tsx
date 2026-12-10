import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Languages,
  Pencil,
  Pickaxe,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { DiamondIcon } from './components/DiamondIcon';
import { GameSummaryModal } from './components/GameSummaryModal';
import { GradeSelector } from './components/GradeSelector';
import { MathModal } from './components/MathModal';
import { MultiplayerToggle } from './components/MultiplayerToggle';
import { PrizeModal, PrizeWinner } from './components/PrizeModal';
import { ProfileAvatar } from './components/ProfileAvatar';
import { ProfileEditor } from './components/ProfileEditor';
import { ProfileModal } from './components/ProfileModal';
import { SoilTile } from './components/SoilTile';
import {
  LANGUAGE_OPTIONS,
  LanguageCode,
  TRANSLATIONS,
} from './i18n/translations';
import {
  BurstParticle,
  DifficultyLevel,
  GameStatus,
  GradeLevel,
  MathQuestion,
  PlayerCount,
  PlayerProfile,
  PlayerStats,
  SoilBlock,
} from './types/game';
import {
  createTwoPlayerQuestionSchedules,
  generateMathQuestion,
} from './utils/mathGenerator';
import {
  DEFAULT_PLAYER2_PROFILE,
  DEFAULT_PLAYER_PROFILE,
  getDisplayProfileName,
  loadPlayerCount,
  loadPlayerProfile,
  PLAYER2_PROFILE_STORAGE_KEY,
  PLAYER_COUNT_STORAGE_KEY,
  PROFILE_COLOR_STYLES,
  PROFILE_STORAGE_KEY,
} from './utils/profiles';
import { soundEngine } from './utils/sound';

const LEVEL_STYLES: {
  id: DifficultyLevel;
  activeClass: string;
}[] = [
  {
    id: 'easy',
    activeClass: 'bg-emerald-500 text-white border-emerald-300 shadow-[0_3px_0_#047857]',
  },
  {
    id: 'medium',
    activeClass: 'bg-amber-400 text-stone-950 border-amber-200 shadow-[0_3px_0_#b45309]',
  },
  {
    id: 'hard',
    activeClass: 'bg-rose-500 text-white border-rose-300 shadow-[0_3px_0_#be123c]',
  },
];

const GRID_ROWS = 5;
const GRID_COLS = 8;
const TOTAL_BLOCKS = GRID_ROWS * GRID_COLS;
const TOTAL_DIAMONDS = 20;
const TWO_PLAYER_DIGS_EACH = TOTAL_BLOCKS / 2;
const TWO_PLAYER_DIAMONDS_EACH = TOTAL_DIAMONDS / 2;
const LANGUAGE_STORAGE_KEY = 'digging_soil_lang';
const GRADE_STORAGE_KEY = 'digging_soil_grade';
const VALID_GRADES: GradeLevel[] = ['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];

const LAYER_COLORS = [
  '#A46936',
  '#92582A',
  '#7F4922',
  '#6C3B1A',
  '#592F14',
  '#47240F',
];

function getInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

function getInitialGrade(): GradeLevel {
  try {
    const saved = window.localStorage.getItem(GRADE_STORAGE_KEY) as GradeLevel | null;
    if (saved && VALID_GRADES.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'grade4';
}

function createBoard(): SoilBlock[] {
  // Shuffle indices 0..TOTAL_BLOCKS-1 to place diamonds randomly
  const indices = Array.from({ length: TOTAL_BLOCKS }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const diamondSet = new Set(indices.slice(0, TOTAL_DIAMONDS));

  const blocks: SoilBlock[] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const idx = row * GRID_COLS + col;
      blocks.push({
        id: `block-${row}-${col}`,
        row,
        col,
        hasDiamond: diamondSet.has(idx),
        dug: false,
        diamondCollected: false,
        textureSeed: (row * 7 + col * 3 + Math.floor(Math.random() * 4)) % 4,
      });
    }
  }
  return blocks;
}

function createInitialStats(): [PlayerStats, PlayerStats] {
  return [
    { score: 0, diamondsFound: 0, correctCount: 0, incorrectCount: 0 },
    { score: 0, diamondsFound: 0, correctCount: 0, incorrectCount: 0 },
  ];
}

function createShuffledPlayerDeck(): boolean[] {
  const deck = [
    ...Array<boolean>(TWO_PLAYER_DIAMONDS_EACH).fill(true),
    ...Array<boolean>(TWO_PLAYER_DIGS_EACH - TWO_PLAYER_DIAMONDS_EACH).fill(false),
  ];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function createTwoPlayerDigDecks(): [boolean[], boolean[]] {
  return [createShuffledPlayerDeck(), createShuffledPlayerDeck()];
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() => getInitialLanguage());
  const [playerCount, setPlayerCount] = useState<PlayerCount>(() => loadPlayerCount());
  const [profile, setProfile] = useState<PlayerProfile>(() =>
    loadPlayerProfile(PROFILE_STORAGE_KEY, DEFAULT_PLAYER_PROFILE)
  );
  const [profile2, setProfile2] = useState<PlayerProfile>(() =>
    loadPlayerProfile(PLAYER2_PROFILE_STORAGE_KEY, DEFAULT_PLAYER2_PROFILE)
  );
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [grade, setGrade] = useState<GradeLevel>(() => getInitialGrade());
  const [level, setLevel] = useState<DifficultyLevel>('easy');
  const [blocks, setBlocks] = useState<SoilBlock[]>(() => createBoard());
  const [status, setStatus] = useState<GameStatus>('SETUP');
  const [playerStats, setPlayerStats] = useState<[PlayerStats, PlayerStats]>(() =>
    createInitialStats()
  );
  const [startingPlayerIndex, setStartingPlayerIndex] = useState<0 | 1>(0);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<0 | 1>(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeQuestion, setActiveQuestion] = useState<MathQuestion | null>(null);
  const [discoveringBlockId, setDiscoveringBlockId] = useState<string | null>(null);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [scoreDelta, setScoreDelta] = useState<{
    id: number;
    playerIndex: 0 | 1;
    text: string;
    positive: boolean;
  } | null>(null);
  const [prizeDismissed, setPrizeDismissed] = useState(false);

  const timersRef = useRef<number[]>([]);
  const shouldAlternateStarterRef = useRef(false);
  const twoPlayerDecksRef = useRef<[boolean[], boolean[]]>(createTwoPlayerDigDecks());
  const twoPlayerQuestionsRef = useRef<[MathQuestion[], MathQuestion[]]>(
    createTwoPlayerQuestionSchedules('easy', getInitialGrade(), TWO_PLAYER_DIAMONDS_EACH)
  );
  const twoPlayerQuestionIdxRef = useRef<[number, number]>([0, 0]);
  const t = TRANSLATIONS[language];
  const player1Name = getDisplayProfileName(
    profile,
    playerCount === 2 ? t.player1Label : t.defaultPlayerName
  );
  const player2Name = getDisplayProfileName(profile2, t.player2Label);
  const activePlayerName = currentPlayerIndex === 0 ? player1Name : player2Name;
  const activeProfile = currentPlayerIndex === 0 ? profile : profile2;

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors
    }
  }, [language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GRADE_STORAGE_KEY, grade);
    } catch {
      // Ignore storage access errors
    }
  }, [grade]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PLAYER_COUNT_STORAGE_KEY, String(playerCount));
    } catch {
      // Ignore storage access errors
    }
  }, [playerCount]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage access errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PLAYER2_PROFILE_STORAGE_KEY, JSON.stringify(profile2));
    } catch {
      // Ignore storage access errors
    }
  }, [profile2]);

  const clearPendingTimers = useCallback(() => {
    timersRef.current.forEach((tId) => window.clearTimeout(tId));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const isPlayingPhase =
      status === 'PLAYING' || status === 'DISCOVERING' || status === 'QUESTION';
    if (isPlayingPhase) {
      soundEngine.startCalmAmbient();
    } else {
      soundEngine.stopCalmAmbient();
    }
  }, [status]);

  useEffect(() => {
    return () => {
      clearPendingTimers();
      soundEngine.stopCalmAmbient();
    };
  }, [clearPendingTimers]);

  const dugCount = useMemo(() => blocks.filter((b) => b.dug).length, [blocks]);
  const blocksRemaining = TOTAL_BLOCKS - dugCount;
  const totalDiamondsFound =
    playerCount === 2
      ? playerStats[0].diamondsFound + playerStats[1].diamondsFound
      : playerStats[0].diamondsFound;

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  const resetTwoPlayerMatchData = useCallback(
    (targetLevel: DifficultyLevel, targetGrade: GradeLevel) => {
      twoPlayerDecksRef.current = createTwoPlayerDigDecks();
      twoPlayerQuestionsRef.current = createTwoPlayerQuestionSchedules(
        targetLevel,
        targetGrade,
        TWO_PLAYER_DIAMONDS_EACH
      );
      twoPlayerQuestionIdxRef.current = [0, 0];
    },
    []
  );

  const handleRestart = (
    nextLevel?: DifficultyLevel,
    nextPlayerCount?: PlayerCount,
    nextGrade?: GradeLevel
  ) => {
    clearPendingTimers();
    const effectiveLevel = nextLevel ?? level;
    const effectiveCount = nextPlayerCount ?? playerCount;
    const effectiveGrade = nextGrade ?? grade;
    if (nextLevel) {
      setLevel(nextLevel);
    }
    if (nextPlayerCount) {
      setPlayerCount(nextPlayerCount);
    }
    if (nextGrade) {
      setGrade(nextGrade);
    }

    let nextStarter = startingPlayerIndex;
    if (effectiveCount === 2 && shouldAlternateStarterRef.current) {
      nextStarter = startingPlayerIndex === 0 ? 1 : 0;
      setStartingPlayerIndex(nextStarter);
      shouldAlternateStarterRef.current = false;
    }

    resetTwoPlayerMatchData(effectiveLevel, effectiveGrade);
    setBlocks(createBoard());
    setStatus('PLAYING');
    soundEngine.startCalmAmbient();
    setPlayerStats(createInitialStats());
    setCurrentPlayerIndex(effectiveCount === 2 ? nextStarter : 0);
    setActiveQuestion(null);
    setDiscoveringBlockId(null);
    setParticles([]);
    setScoreDelta(null);
    setPrizeDismissed(false);
  };

  const handleUpdateProfile1 = (patch: Partial<PlayerProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateProfile2 = (patch: Partial<PlayerProfile>) => {
    setProfile2((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectPlayerCount = (nextCount: PlayerCount) => {
    if (nextCount === playerCount || status === 'DISCOVERING' || status === 'QUESTION') {
      return;
    }
    if (status === 'SETUP' || status === 'EXITED') {
      setPlayerCount(nextCount);
    } else if (dugCount === 0 && status === 'PLAYING') {
      setPlayerCount(nextCount);
      setCurrentPlayerIndex(nextCount === 2 ? startingPlayerIndex : 0);
      if (nextCount === 2) {
        resetTwoPlayerMatchData(level, grade);
      }
    } else {
      handleRestart(undefined, nextCount);
    }
  };

  const handleSelectGrade = (nextGrade: GradeLevel) => {
    if (nextGrade === grade || status === 'DISCOVERING' || status === 'QUESTION') {
      return;
    }
    if (status === 'SETUP' || status === 'EXITED') {
      setGrade(nextGrade);
    } else if (dugCount === 0 && status === 'PLAYING') {
      setGrade(nextGrade);
      if (playerCount === 2) {
        resetTwoPlayerMatchData(level, nextGrade);
      }
    } else {
      handleRestart(undefined, undefined, nextGrade);
    }
  };

  const handleSelectLevel = (nextLevel: DifficultyLevel) => {
    if (nextLevel === level || status === 'DISCOVERING' || status === 'QUESTION') {
      return;
    }
    if (status === 'SETUP' || status === 'EXITED') {
      setLevel(nextLevel);
    } else if (dugCount === 0 && status === 'PLAYING') {
      setLevel(nextLevel);
      if (playerCount === 2) {
        resetTwoPlayerMatchData(nextLevel, grade);
      }
    } else {
      handleRestart(nextLevel);
    }
  };

  const handleExit = () => {
    clearPendingTimers();
    soundEngine.stopCalmAmbient();
    setActiveQuestion(null);
    setDiscoveringBlockId(null);
    setParticles([]);
    setScoreDelta(null);
    setPrizeDismissed(false);
    setStatus('EXITED');
  };

  const spawnBurstParticles = useCallback((block: SoilBlock) => {
    const baseColor = LAYER_COLORS[block.row % LAYER_COLORS.length];
    const newParticles: BurstParticle[] = Array.from({ length: 8 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 8 + (Math.random() - 0.5) * 0.4;
      const dist = 26 + Math.random() * 28;
      const isSparkle = block.hasDiamond && idx % 2 === 0;
      return {
        id: `p-${block.id}-${Date.now()}-${idx}`,
        row: block.row,
        col: block.col,
        tx: Math.round(Math.cos(angle) * dist),
        ty: Math.round(Math.sin(angle) * dist - 14),
        rot: Math.round((Math.random() - 0.5) * 220),
        color: isSparkle ? '#38BDF8' : idx % 2 === 0 ? baseColor : '#D6A06C',
        size: isSparkle ? 8 : 7 + (idx % 3) * 2,
        isDiamondSparkle: isSparkle,
      };
    });

    setParticles((prev) => [...prev, ...newParticles]);

    const cleanupTimer = window.setTimeout(() => {
      const ids = new Set(newParticles.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 620);
    timersRef.current.push(cleanupTimer);
  }, []);

  const handleDigBlock = (clickedBlock: SoilBlock) => {
    if (status !== 'PLAYING' || clickedBlock.dug) {
      return;
    }

    let blockHasDiamond = clickedBlock.hasDiamond;
    if (playerCount === 2) {
      const nextOutcome = twoPlayerDecksRef.current[currentPlayerIndex].shift();
      if (nextOutcome !== undefined) {
        blockHasDiamond = nextOutcome;
      }
    }

    const updatedBlocks = blocks.map((b) =>
      b.id === clickedBlock.id ? { ...b, dug: true, hasDiamond: blockHasDiamond } : b
    );
    setBlocks(updatedBlocks);
    spawnBurstParticles({ ...clickedBlock, hasDiamond: blockHasDiamond });
    soundEngine.playDig();

    const newDugCount = updatedBlocks.filter((b) => b.dug).length;

    if (blockHasDiamond) {
      // Pause digging immediately while discovery animation plays and question appears
      setStatus('DISCOVERING');
      setDiscoveringBlockId(clickedBlock.id);
      setPlayerStats((prev) => {
        const next: [PlayerStats, PlayerStats] = [{ ...prev[0] }, { ...prev[1] }];
        next[currentPlayerIndex].diamondsFound += 1;
        return next;
      });
      soundEngine.playDiamondDiscovery();

      let nextQuestion: MathQuestion;
      if (playerCount === 2) {
        const qIdx = twoPlayerQuestionIdxRef.current[currentPlayerIndex];
        twoPlayerQuestionIdxRef.current[currentPlayerIndex] = qIdx + 1;
        nextQuestion =
          twoPlayerQuestionsRef.current[currentPlayerIndex][qIdx] ??
          generateMathQuestion(level, grade);
      } else {
        nextQuestion = generateMathQuestion(level, grade);
      }

      const modalTimer = window.setTimeout(() => {
        setActiveQuestion(nextQuestion);
        setStatus('QUESTION');
      }, 520);
      timersRef.current.push(modalTimer);
    } else if (newDugCount === TOTAL_BLOCKS) {
      const hasPrizeWinner =
        playerStats[0].score > 15 || (playerCount === 2 && playerStats[1].score > 15);
      const endTimer = window.setTimeout(() => {
        shouldAlternateStarterRef.current = true;
        soundEngine.stopCalmAmbient();
        setStatus('GAME_OVER');
        if (!hasPrizeWinner) {
          soundEngine.playVictory();
        }
      }, 360);
      timersRef.current.push(endTimer);
    } else if (playerCount === 2) {
      setCurrentPlayerIndex((prev) => (prev === 0 ? 1 : 0));
    }
  };

  const handleAnswerSubmitted = (isCorrect: boolean) => {
    const activeIdx = currentPlayerIndex;
    setPlayerStats((prev) => {
      const next: [PlayerStats, PlayerStats] = [{ ...prev[0] }, { ...prev[1] }];
      if (isCorrect) {
        next[activeIdx].score += 2;
        next[activeIdx].correctCount += 1;
      } else {
        next[activeIdx].score = Math.max(0, next[activeIdx].score - 1);
        next[activeIdx].incorrectCount += 1;
      }
      return next;
    });

    if (isCorrect) {
      setScoreDelta({ id: Date.now(), playerIndex: activeIdx, text: '+2', positive: true });
      soundEngine.playCorrect();
    } else {
      setScoreDelta({ id: Date.now(), playerIndex: activeIdx, text: '-1', positive: false });
      soundEngine.playWrong();
    }

    const clearDeltaTimer = window.setTimeout(() => {
      setScoreDelta(null);
    }, 1200);
    timersRef.current.push(clearDeltaTimer);
  };

  const handleContinueDigging = () => {
    setActiveQuestion(null);
    setDiscoveringBlockId(null);

    if (dugCount >= TOTAL_BLOCKS) {
      const hasPrizeWinner =
        playerStats[0].score > 15 || (playerCount === 2 && playerStats[1].score > 15);
      shouldAlternateStarterRef.current = true;
      soundEngine.stopCalmAmbient();
      setStatus('GAME_OVER');
      if (!hasPrizeWinner) {
        soundEngine.playVictory();
      }
    } else {
      if (playerCount === 2) {
        setCurrentPlayerIndex((prev) => (prev === 0 ? 1 : 0));
      }
      setStatus('PLAYING');
    }
  };

  const isDiggingPaused = status !== 'PLAYING';
  const prizeWinners: PrizeWinner[] = useMemo(() => {
    const winners: PrizeWinner[] = [];
    if (playerStats[0].score > 15) {
      winners.push({ name: player1Name, score: playerStats[0].score });
    }
    if (playerCount === 2 && playerStats[1].score > 15) {
      winners.push({ name: player2Name, score: playerStats[1].score });
    }
    return winners;
  }, [playerCount, player1Name, player2Name, playerStats]);

  return (
    <div className="min-h-screen bg-[#1B110A] text-amber-50 flex flex-col">
      {/* Above-Ground Sky & Title Header */}
      <header className="relative overflow-hidden bg-gradient-to-b from-sky-500 via-sky-400 to-sky-200 border-b-4 border-[#15803D] shadow-md">
        {/* Decorative Cartoon Clouds */}
        <div
          className="pointer-events-none absolute top-3 left-[6%] w-24 h-8 rounded-full bg-white/75 blur-[0.5px] animate-cloud-drift"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-6 right-[10%] w-28 h-9 rounded-full bg-white/65 blur-[0.5px] animate-cloud-drift"
          aria-hidden="true"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sky-950/20 border-2 border-white/60 shadow-sm flex items-center justify-center shrink-0">
              <DiamondIcon className="w-9 h-9 sm:w-11 sm:h-11" />
            </div>
            <div className="min-w-0">
              <h1
                className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-sky-950 drop-shadow-[0_2px_0_rgba(255,255,255,0.65)] leading-none"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                DIGGING SOIL Y4 THAMES
              </h1>
              <p
                className="text-sm sm:text-base font-bold text-sky-950 mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Maylaff, Gea, Aaron, Sasya
              </p>
              <p className="text-xs sm:text-sm font-bold text-sky-900 mt-0.5">{t.subtitle}</p>
            </div>
          </div>

          {/* Action Controls: Profile Button, Language Switcher, Sound Toggle & Restart */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {status !== 'SETUP' && (
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                data-testid="header-profile-button"
                aria-label={`${t.editProfile}: ${
                  playerCount === 2 ? `${player1Name} & ${player2Name}` : player1Name
                }`}
                className="min-h-[44px] px-3 py-1.5 rounded-xl font-bold text-sm bg-sky-950/90 hover:bg-sky-900 text-amber-50 border-2 border-white/30 shadow-[0_3px_0_#082f49] active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-900 max-w-[210px]"
              >
                <ProfileAvatar
                  avatar={activeProfile.avatar}
                  color={activeProfile.color}
                  size="sm"
                />
                <span className="truncate">
                  {playerCount === 2 ? `${player1Name} & ${player2Name}` : player1Name}
                </span>
                <Pencil className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
              </button>
            )}

            <label className="relative flex items-center min-h-[44px] rounded-xl bg-white border-2 border-sky-700/30 shadow-[0_3px_0_#0369a1] px-3 py-1.5 text-sky-950 font-bold text-sm cursor-pointer focus-within:ring-3 focus-within:ring-sky-900">
              <Languages className="w-4 h-4 text-sky-600 shrink-0 mr-1.5" aria-hidden="true" />
              <span className="sr-only">{t.languageLabel}</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label={t.languageLabel}
                data-testid="language-select"
                className="bg-transparent font-bold text-sky-950 focus:outline-none cursor-pointer pr-1"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="text-stone-900 bg-white">
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-900 ${
                soundEnabled
                  ? 'bg-white text-sky-950 border-sky-700/30 shadow-[0_3px_0_#0369a1] hover:bg-sky-50 active:translate-y-0.5'
                  : 'bg-sky-950/20 text-sky-950 border-sky-900/30 shadow-[0_3px_0_rgba(12,74,110,0.3)] hover:bg-sky-950/30 active:translate-y-0.5'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-sky-900 shrink-0" />
              )}
              <span>{soundEnabled ? t.soundOn : t.soundOff}</span>
            </button>

            {status !== 'SETUP' && (
              <button
                type="button"
                onClick={() => handleRestart()}
                className="min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-stone-950 border-2 border-amber-700/40 shadow-[0_3px_0_#b45309] active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-stone-900"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{t.restart}</span>
              </button>
            )}
          </div>
        </div>

        {/* Lush Surface Grass Border Strip */}
        <div className="h-3 w-full bg-[#22C55E] border-t-2 border-[#4ADE80]" />
      </header>

      {/* Main Underground Game Arena, Entry Setup, or Exited Screen */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        {status === 'SETUP' ? (
          <section
            aria-label={t.welcomeTitle}
            className="flex-1 flex items-center justify-center py-2"
          >
            <div className="animate-modal-in w-full max-w-3xl rounded-3xl bg-[#26170E] border-4 border-[#4A2E1B] p-5 sm:p-7 shadow-2xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <ProfileAvatar
                    avatar={profile.avatar}
                    color={profile.color}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h2
                      className="text-2xl sm:text-3xl font-bold text-amber-100 leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {t.welcomeTitle}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-amber-200/80 mt-1">
                      {t.welcomeSubtitle}
                    </p>
                  </div>
                </div>

                {/* Multiplayer Toggle on Entry Dashboard */}
                <div className="shrink-0">
                  <p className="text-xs font-bold text-amber-200/80 mb-1.5 sm:text-right">
                    {t.multiplayer}
                  </p>
                  <MultiplayerToggle
                    playerCount={playerCount}
                    t={t}
                    onChange={handleSelectPlayerCount}
                  />
                </div>
              </div>

              <div
                className={`grid gap-4 ${
                  playerCount === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                <ProfileEditor
                  profile={profile}
                  title={playerCount === 2 ? t.player1Label : undefined}
                  inputId="profile-name-input"
                  t={t}
                  onUpdateProfile={handleUpdateProfile1}
                />
                {playerCount === 2 && (
                  <ProfileEditor
                    profile={profile2}
                    title={t.player2Label}
                    inputId="profile2-name-input"
                    t={t}
                    onUpdateProfile={handleUpdateProfile2}
                  />
                )}
              </div>

              {/* Grade Picker (Grade 1 - Grade 6) */}
              <div>
                <p className="text-xs sm:text-sm font-bold text-amber-100/90 mb-2">
                  {t.chooseGrade}
                </p>
                <GradeSelector
                  grade={grade}
                  t={t}
                  onSelect={handleSelectGrade}
                />
              </div>

              {/* Level Picker before starting */}
              <div>
                <p className="text-xs sm:text-sm font-bold text-amber-100/90 mb-2">
                  {t.chooseLevel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {LEVEL_STYLES.map((option) => {
                    const isActive = level === option.id;
                    const levelCopy = t.levels[option.id];
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSelectLevel(option.id)}
                        aria-pressed={isActive}
                        className={`min-h-[46px] rounded-xl px-3 py-2 border-2 transition-all text-left flex flex-col justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
                          isActive
                            ? option.activeClass
                            : 'bg-[#1D120B] text-amber-100/85 border-[#4A2E1B] hover:border-amber-300/60 hover:bg-[#26180F]'
                        }`}
                      >
                        <span
                          className="text-sm sm:text-base font-bold leading-tight whitespace-nowrap"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {levelCopy.label}
                        </span>
                        <span
                          className={`text-[11px] sm:text-xs font-semibold leading-tight truncate ${
                            isActive ? 'opacity-95' : 'text-amber-200/65'
                          }`}
                        >
                          {levelCopy.topic}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRestart()}
                data-testid="setup-start-game"
                className="w-full min-h-[56px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:translate-y-0.5 text-white font-bold text-xl shadow-[0_4px_0_#047857] transition-all flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Play className="w-6 h-6 fill-current" />
                <span>{t.startGame}</span>
              </button>
            </div>
          </section>
        ) : status === 'EXITED' ? (
          <section
            aria-label="Game exited"
            className="flex-1 flex items-center justify-center py-8"
          >
            <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-[#26170E] border-4 border-[#4A2E1B] p-6 sm:p-8 shadow-2xl text-center">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-sky-950/50 border-2 border-sky-400/50 flex items-center justify-center mb-4">
                <DiamondIcon className="w-15 h-15" />
              </div>
              <h2
                className="text-3xl sm:text-4xl font-bold text-amber-100 leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.thanksForPlaying}
              </h2>
              <p className="text-sm sm:text-base font-medium text-amber-200/80 mt-2 mb-5">
                {t.readyToDig(playerCount === 2 ? `${player1Name} & ${player2Name}` : player1Name)}
              </p>

              {/* Multiplayer Toggle before starting again */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-left">
                <span className="text-xs sm:text-sm font-bold text-amber-100/90">
                  {t.multiplayer}
                </span>
                <MultiplayerToggle
                  playerCount={playerCount}
                  t={t}
                  onChange={handleSelectPlayerCount}
                />
              </div>

              {/* Active Player Card with Edit Trigger */}
              <div className="rounded-2xl bg-[#1D120B] border-2 border-[#4A2E1B] px-4 py-3 flex items-center justify-between gap-3 mb-5 text-left">
                <div className="flex items-center gap-3 min-w-0">
                  <ProfileAvatar
                    avatar={profile.avatar}
                    color={profile.color}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-amber-200/70">
                      {t.playerNameLabel}
                    </p>
                    <p
                      className="text-base font-bold text-amber-50 truncate"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {playerCount === 2 ? `${player1Name} & ${player2Name}` : player1Name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#2E1D12] hover:bg-[#3A2517] border border-[#5C3A23] text-xs sm:text-sm font-bold text-sky-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300"
                >
                  <Pencil className="w-4 h-4 shrink-0" />
                  <span>{t.editProfile}</span>
                </button>
              </div>

              {/* Grade Picker before starting again */}
              <div className="mb-4 text-left">
                <p className="text-xs sm:text-sm font-bold text-amber-100/90 mb-2">
                  {t.chooseGrade}
                </p>
                <GradeSelector
                  grade={grade}
                  t={t}
                  onSelect={handleSelectGrade}
                />
              </div>

              {/* Level Picker before starting again */}
              <div className="mb-6 text-left">
                <p className="text-xs sm:text-sm font-bold text-amber-100/90 mb-2">
                  {t.chooseLevel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {LEVEL_STYLES.map((option) => {
                    const isActive = level === option.id;
                    const levelCopy = t.levels[option.id];
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSelectLevel(option.id)}
                        aria-pressed={isActive}
                        className={`min-h-[46px] rounded-xl px-3 py-2 border-2 transition-all text-left flex flex-col justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
                          isActive
                            ? option.activeClass
                            : 'bg-[#1D120B] text-amber-100/85 border-[#4A2E1B] hover:border-amber-300/60 hover:bg-[#26180F]'
                        }`}
                      >
                        <span
                          className="text-sm sm:text-base font-bold leading-tight whitespace-nowrap"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {levelCopy.label}
                        </span>
                        <span
                          className={`text-[11px] sm:text-xs font-semibold leading-tight truncate ${
                            isActive ? 'opacity-95' : 'text-amber-200/65'
                          }`}
                        >
                          {levelCopy.topic}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRestart()}
                className="w-full min-h-[56px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:translate-y-0.5 text-white font-bold text-xl shadow-[0_4px_0_#047857] transition-all flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Play className="w-6 h-6 fill-current" />
                <span>{t.startGame}</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Game Scoreboard (1-Player or 2-Player) */}
            {playerCount === 1 ? (
              <section
                aria-label="Game scoreboard"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
              >
                {/* Current Score */}
                <div className="relative rounded-2xl bg-[#2E1D12] border-2 border-[#5C3A23] px-4 py-3 flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-xs font-bold text-amber-200/80">{t.score}</p>
                    <p
                      className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-amber-300 leading-tight"
                      data-testid="score-value"
                    >
                      {playerStats[0].score}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                    <Pickaxe className="w-5 h-5 text-amber-300" />
                  </div>

                  {scoreDelta && scoreDelta.playerIndex === 0 && (
                    <span
                      key={scoreDelta.id}
                      className={`animate-score-delta pointer-events-none absolute -top-2 right-4 text-lg font-extrabold font-mono px-2 py-0.5 rounded-lg shadow ${
                        scoreDelta.positive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {scoreDelta.text}
                    </span>
                  )}
                </div>

                {/* Diamonds Discovered */}
                <div className="rounded-2xl bg-[#2E1D12] border-2 border-[#5C3A23] px-4 py-3 flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-xs font-bold text-sky-200/80">{t.diamonds}</p>
                    <p
                      className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-sky-300 leading-tight"
                      data-testid="diamonds-value"
                    >
                      {playerStats[0].diamondsFound}
                      <span className="text-base text-sky-200/60 font-semibold">/{TOTAL_DIAMONDS}</span>
                    </p>
                  </div>
                  <DiamondIcon className="w-10 h-10 shrink-0" animateSparkles={false} />
                </div>

                {/* Correct Answers */}
                <div className="rounded-2xl bg-[#2E1D12] border-2 border-[#5C3A23] px-4 py-3 flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-xs font-bold text-emerald-200/80">{t.correct}</p>
                    <p
                      className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-400 leading-tight"
                      data-testid="correct-value"
                    >
                      {playerStats[0].correctCount}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>

                {/* Incorrect Answers */}
                <div className="rounded-2xl bg-[#2E1D12] border-2 border-[#5C3A23] px-4 py-3 flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-xs font-bold text-rose-200/80">{t.incorrect}</p>
                    <p
                      className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-rose-400 leading-tight"
                      data-testid="incorrect-value"
                    >
                      {playerStats[0].incorrectCount}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center">
                    <XCircle className="w-5 h-5 text-rose-400" />
                  </div>
                </div>
              </section>
            ) : (
              <section
                aria-label="Two-player scoreboard"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {(
                  [
                    { idx: 0 as const, prof: profile, name: player1Name, stats: playerStats[0] },
                    { idx: 1 as const, prof: profile2, name: player2Name, stats: playerStats[1] },
                  ] as const
                ).map((entry) => {
                  const isTurn = currentPlayerIndex === entry.idx && status !== 'GAME_OVER';
                  const theme = PROFILE_COLOR_STYLES[entry.prof.color];

                  return (
                    <div
                      key={entry.idx}
                      data-testid={`player-scoreboard-${entry.idx + 1}`}
                      className={`relative rounded-2xl bg-[#2E1D12] border-2 px-4 py-3 shadow-md transition-all ${
                        isTurn ? theme.activeBorder : 'border-[#5C3A23] opacity-90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProfileAvatar
                            avatar={entry.prof.avatar}
                            color={entry.prof.color}
                            size="sm"
                          />
                          <span
                            className="text-base sm:text-lg font-bold text-amber-50 truncate"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {entry.name}
                          </span>
                        </div>
                        {isTurn && (
                          <span className="text-xs font-bold text-sky-300 whitespace-nowrap shrink-0">
                            {t.yourTurn}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center bg-[#1D120B] rounded-xl p-2 border border-white/5">
                        <div>
                          <p className="text-[11px] font-bold text-amber-200/70">{t.score}</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-amber-300">
                            {entry.stats.score}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-sky-200/70">{t.diamonds}</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-sky-300">
                            {entry.stats.diamondsFound}
                            <span className="text-xs text-sky-200/60 font-semibold">
                              /{TWO_PLAYER_DIAMONDS_EACH}
                            </span>
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-emerald-200/70">{t.correct}</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                            {entry.stats.correctCount}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-rose-200/70">{t.incorrect}</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-rose-400">
                            {entry.stats.incorrectCount}
                          </p>
                        </div>
                      </div>

                      {scoreDelta && scoreDelta.playerIndex === entry.idx && (
                        <span
                          key={scoreDelta.id}
                          className={`animate-score-delta pointer-events-none absolute -top-2 right-4 text-lg font-extrabold font-mono px-2 py-0.5 rounded-lg shadow ${
                            scoreDelta.positive
                              ? 'bg-emerald-500 text-white'
                              : 'bg-rose-500 text-white'
                          }`}
                        >
                          {scoreDelta.text}
                        </span>
                      )}
                    </div>
                  );
                })}
              </section>
            )}

            {/* Game Controls Dashboard: Multiplayer + Grade + Level Selectors */}
            <section
              aria-label={`${t.multiplayer} · ${t.chooseGrade} · ${t.chooseLevel}`}
              className="rounded-2xl bg-[#2E1D12] border-2 border-[#5C3A23] p-2.5 sm:p-3 shadow-md space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-white/10">
                <span className="text-xs sm:text-sm font-bold text-amber-100/90 px-1 whitespace-nowrap">
                  {t.multiplayer}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {playerCount === 2 && (
                    <span className="text-xs font-mono font-bold tabular-nums text-sky-300">
                      {t.diamonds}: {totalDiamondsFound}/{TOTAL_DIAMONDS}
                    </span>
                  )}
                  <MultiplayerToggle
                    playerCount={playerCount}
                    disabled={status === 'DISCOVERING' || status === 'QUESTION'}
                    t={t}
                    onChange={handleSelectPlayerCount}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-white/10">
                <span className="text-xs sm:text-sm font-bold text-amber-100/90 px-1 whitespace-nowrap">
                  {t.chooseGrade}
                </span>
                <div className="flex-1 max-w-2xl">
                  <GradeSelector
                    grade={grade}
                    disabled={status === 'DISCOVERING' || status === 'QUESTION'}
                    t={t}
                    onSelect={handleSelectGrade}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span className="text-xs sm:text-sm font-bold text-amber-100/90 px-1 whitespace-nowrap">
                  {t.chooseLevel}
                </span>
                <div className="grid grid-cols-3 gap-2 flex-1 max-w-2xl">
                  {LEVEL_STYLES.map((option) => {
                    const isActive = level === option.id;
                    const isDisabled = status === 'DISCOVERING' || status === 'QUESTION';
                    const levelCopy = t.levels[option.id];
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleSelectLevel(option.id)}
                        aria-pressed={isActive}
                        className={`min-h-[46px] rounded-xl px-3 py-2 border-2 transition-all text-left flex flex-col justify-center focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
                          isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                        } ${
                          isActive
                            ? option.activeClass
                            : 'bg-[#1D120B] text-amber-100/85 border-[#4A2E1B] hover:border-amber-300/60 hover:bg-[#26180F]'
                        }`}
                      >
                        <span
                          className="text-sm sm:text-base font-bold leading-tight whitespace-nowrap"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {levelCopy.label}
                        </span>
                        <span
                          className={`text-[11px] sm:text-xs font-semibold leading-tight truncate ${
                            isActive ? 'opacity-95' : 'text-amber-200/65'
                          }`}
                        >
                          {levelCopy.topic}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Excavating Board Container */}
            <section
              aria-label="Underground digging grid"
              className="rounded-3xl bg-[#26170E] border-4 border-[#4A2E1B] p-2.5 sm:p-5 shadow-2xl flex flex-col items-center"
            >
              {/* Progress & Guidance Bar */}
              <div className="w-full max-w-[660px] flex flex-wrap items-center justify-between gap-2 mb-3.5 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  {playerCount === 2 && status === 'PLAYING' && (
                    <ProfileAvatar
                      avatar={activeProfile.avatar}
                      color={activeProfile.color}
                      size="sm"
                    />
                  )}
                  <p className="text-sm font-semibold text-amber-100/90">
                    {status === 'PLAYING'
                      ? playerCount === 2
                        ? t.turnBanner(activePlayerName)
                        : t.promptPlay
                      : status === 'GAME_OVER'
                      ? t.promptDone
                      : t.promptDiamond}
                  </p>
                </div>
                <p className="text-xs sm:text-sm font-mono font-bold tabular-nums text-amber-300/90 whitespace-nowrap">
                  {blocksRemaining}{' '}
                  {blocksRemaining === 1 ? t.blockLeftSingular : t.blockLeftPlural}
                </p>
              </div>

              {/* 5x8 Soil Layers Grid (40 blocks, 20 diamonds) */}
              <div
                className={`w-full max-w-[660px] grid grid-cols-8 gap-1 sm:gap-2 p-1.5 sm:p-3 rounded-2xl bg-[#160D07] border-2 border-[#3B2314] transition-opacity duration-200 ${
                  isDiggingPaused && status !== 'DISCOVERING' ? 'opacity-75' : 'opacity-100'
                }`}
              >
                {blocks.map((block) => {
                  const tileParticles = particles.filter(
                    (p) => p.row === block.row && p.col === block.col
                  );
                  return (
                    <SoilTile
                      key={block.id}
                      block={block}
                      disabled={isDiggingPaused}
                      isDiscovering={discoveringBlockId === block.id}
                      particles={tileParticles}
                      t={t}
                      onDig={handleDigBlock}
                    />
                  );
                })}
              </div>

              {/* Quick Rules Legend */}
              <div className="w-full max-w-[660px] mt-3.5 pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs sm:text-sm font-semibold text-amber-200/80">
                <span>{t.legendCorrect}</span>
                <span aria-hidden="true">·</span>
                <span>{t.legendWrong}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {playerCount === 2
                    ? t.fairTwoPlayerRule(TWO_PLAYER_DIGS_EACH, TWO_PLAYER_DIAMONDS_EACH)
                    : t.legendFinish(TOTAL_BLOCKS)}
                </span>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Math Pop-Up Modal when a Diamond is Discovered */}
      {status === 'QUESTION' && activeQuestion && (
        <MathModal
          question={activeQuestion}
          playerName={activePlayerName}
          grade={grade}
          t={t}
          onAnswerSubmitted={handleAnswerSubmitted}
          onContinue={handleContinueDigging}
        />
      )}

      {/* Prize Pop-Up Modal (only after game finishes if a player's score > 15) */}
      {status === 'GAME_OVER' && prizeWinners.length > 0 && !prizeDismissed && (
        <PrizeModal
          winners={prizeWinners}
          t={t}
          onContinue={() => setPrizeDismissed(true)}
        />
      )}

      {/* End-of-Game Summary Modal */}
      {status === 'GAME_OVER' && (prizeWinners.length === 0 || prizeDismissed) && (
        <GameSummaryModal
          playerCount={playerCount}
          players={[
            {
              profile,
              stats: playerStats[0],
              fallbackName: playerCount === 2 ? t.player1Label : t.defaultPlayerName,
            },
            {
              profile: profile2,
              stats: playerStats[1],
              fallbackName: t.player2Label,
            },
          ]}
          grade={grade}
          level={level}
          totalDiamonds={TOTAL_DIAMONDS}
          totalBlocks={TOTAL_BLOCKS}
          t={t}
          onRestart={handleRestart}
          onExit={handleExit}
        />
      )}

      {/* Profile Editor Modal (accessible anytime during play or exit) */}
      {isProfileModalOpen && (
        <ProfileModal
          playerCount={playerCount}
          profile1={profile}
          profile2={profile2}
          t={t}
          onPlayerCountChange={handleSelectPlayerCount}
          onUpdateProfile1={handleUpdateProfile1}
          onUpdateProfile2={handleUpdateProfile2}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}
    </div>
  );
}
