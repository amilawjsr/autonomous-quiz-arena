import type { AwardDef, LeaderboardEntry, PlayerStats, QuizQuestion } from '../types/quiz';
import { AWARDS, SIMULATED_LEADERBOARD, getLeagueInfo } from '../data/topicsAndRivals';

const STORAGE_KEY = 'quizan_arena_save_v1';

export function createInitialStats(): PlayerStats {
  return {
    playerName: 'Architect',
    playerAvatar: '🚀',
    rating: 1000,
    xp: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    duelsPlayed: 0,
    blitzBestScore: 0,
    currentStreak: 0,
    bestStreak: 0,
    fastestAnswerMs: null,
    totalAnswered: 0,
    totalCorrect: 0,
    uniqueQuestionsSeen: [],
    bossesDefeated: [],
    unlockedAwards: [],
    conceptMemory: {},
    topicCorrect: {},
    topicAttempts: {},
    soundMuted: false,
    timerEnabled: true,
    timerSeconds: 30,
  };
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStats();
    return { ...createInitialStats(), ...JSON.parse(raw) };
  } catch {
    return createInitialStats();
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota
  }
}

export function resetStats(): PlayerStats {
  const fresh = createInitialStats();
  saveStats(fresh);
  return fresh;
}

export function recordQuestionOutcome(
  stats: PlayerStats,
  question: QuizQuestion,
  correct: boolean,
  elapsedMs: number
): { next: PlayerStats; newlyUnlocked: AwardDef[] } {
  const now = Date.now();
  const prevMem = stats.conceptMemory[question.conceptKey] ?? {
    conceptKey: question.conceptKey,
    mastery: 0,
    correct: 0,
    attempts: 0,
    nextDueAt: now,
    lastSeenAt: now,
  };

  const nextCorrect = prevMem.correct + (correct ? 1 : 0);
  const nextAttempts = prevMem.attempts + 1;
  const nextMastery = correct
    ? Math.min(100, prevMem.mastery + (prevMem.mastery < 50 ? 35 : 22))
    : Math.max(10, prevMem.mastery - 15);
  const intervalHours = correct ? Math.min(48, Math.pow(2, nextCorrect) * 0.5) : 0.05;

  const seen = stats.uniqueQuestionsSeen.includes(question.id)
    ? stats.uniqueQuestionsSeen
    : [...stats.uniqueQuestionsSeen, question.id];

  const streak = correct ? stats.currentStreak + 1 : 0;
  const fastest =
    correct && (stats.fastestAnswerMs === null || elapsedMs < stats.fastestAnswerMs)
      ? elapsedMs
      : stats.fastestAnswerMs;

  const updated: PlayerStats = {
    ...stats,
    xp: stats.xp + (correct ? 25 + Math.min(streak * 5, 40) : 5),
    currentStreak: streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    fastestAnswerMs: fastest,
    totalAnswered: stats.totalAnswered + 1,
    totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
    uniqueQuestionsSeen: seen,
    conceptMemory: {
      ...stats.conceptMemory,
      [question.conceptKey]: {
        conceptKey: question.conceptKey,
        mastery: nextMastery,
        correct: nextCorrect,
        attempts: nextAttempts,
        lastSeenAt: now,
        nextDueAt: now + intervalHours * 3600 * 1000,
      },
    },
    topicCorrect: {
      ...stats.topicCorrect,
      [question.topicId]: (stats.topicCorrect[question.topicId] ?? 0) + (correct ? 1 : 0),
    },
    topicAttempts: {
      ...stats.topicAttempts,
      [question.topicId]: (stats.topicAttempts[question.topicId] ?? 0) + 1,
    },
  };

  return evaluateAwards(updated);
}

export function evaluateAwards(
  stats: PlayerStats,
  extras?: { flawlessDuel?: boolean }
): { next: PlayerStats; newlyUnlocked: AwardDef[] } {
  const owned = new Set(stats.unlockedAwards);
  const newlyUnlocked: AwardDef[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !owned.has(id)) {
      const def = AWARDS.find((a) => a.id === id);
      if (def) {
        owned.add(id);
        newlyUnlocked.push(def);
      }
    }
  };

  check('first-win', stats.wins >= 1);
  check('speed-demon', stats.fastestAnswerMs !== null && stats.fastestAnswerMs <= 2500);
  check('streak-5', stats.bestStreak >= 5);
  check('streak-15', stats.bestStreak >= 15);
  check('flawless-duel', Boolean(extras?.flawlessDuel));
  check('blitz-1500', stats.blitzBestScore >= 1500);
  check('q-25', stats.totalAnswered >= 25);
  check('q-100', stats.totalAnswered >= 100);
  check('q-300', stats.totalAnswered >= 300);
  check('topic-foundations', (stats.topicCorrect['foundations'] ?? 0) >= 10);
  check('topic-arch', (stats.topicCorrect['architecture'] ?? 0) >= 10);
  check('topic-loops', (stats.topicCorrect['loops-ai'] ?? 0) >= 10);
  check('topic-eval', (stats.topicCorrect['evaluation'] ?? 0) >= 10);
  check('topic-intent', (stats.topicCorrect['intent-core'] ?? 0) >= 10);
  check('topic-tio', (stats.topicCorrect['ontology-tio'] ?? 0) >= 10);
  check('topic-reports', (stats.topicCorrect['reporting-registry'] ?? 0) >= 10);
  check('boss-4', stats.bossesDefeated.length >= 4);
  check('boss-8', stats.bossesDefeated.length >= 8);
  check('league-diamond', stats.rating >= 1800);
  check('league-gm', stats.rating >= 2200);

  if (newlyUnlocked.length === 0) return { next: stats, newlyUnlocked: [] };

  const bonusXp = newlyUnlocked.reduce((acc, a) => acc + a.xpReward, 0);
  return {
    next: {
      ...stats,
      xp: stats.xp + bonusXp,
      unlockedAwards: Array.from(owned),
    },
    newlyUnlocked,
  };
}

export function buildFullLeaderboard(stats: PlayerStats): LeaderboardEntry[] {
  const league = getLeagueInfo(stats.rating);
  const playerRow: LeaderboardEntry = {
    id: 'player-me',
    name: `${stats.playerName} (You)`,
    avatar: stats.playerAvatar,
    title: league.name,
    rating: stats.rating,
    wins: stats.wins,
    streak: stats.bestStreak,
    isPlayer: true,
  };
  return [...SIMULATED_LEADERBOARD, playerRow].sort((a, b) => b.rating - a.rating);
}

export function getDueWeakConceptCount(stats: PlayerStats): number {
  const now = Date.now();
  return Object.values(stats.conceptMemory).filter(
    (m) => m.mastery < 75 || m.nextDueAt <= now
  ).length;
}
