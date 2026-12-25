import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  BookOpen,
  Clock,
  Crosshair,
  Flame,
  GraduationCap,
  Infinity as InfinityIcon,
  Layers,
  Play,
  Shield,
  Smartphone,
  Swords,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import type {
  AwardDef,
  GameMode,
  OpponentProfile,
  PlayerStats,
  QuizQuestion,
  TopicId,
  TopicInfo,
} from './types/quiz';
import {
  AWARDS,
  OPPONENTS,
  TOPICS,
  getLeagueInfo,
} from './data/topicsAndRivals';
import { getBankStats, pickMatchQuestions } from './data/questionBank5000';
import {
  buildFullLeaderboard,
  evaluateAwards,
  getDueWeakConceptCount,
  loadStats,
  recordQuestionOutcome,
  resetStats,
  saveStats,
} from './engine/progression';
import { quizSound } from './engine/sound';
import { MatchArena, type MatchSummary } from './components/MatchArena';
import { TutorialModal } from './components/TutorialModal';
import { AwardsCabinetView, LeaderboardView } from './components/LeaderboardAndAwards';
import { IOSInstallModal } from './components/IOSInstallModal';

type Tab = 'play' | 'topics' | 'bosses' | 'leaderboard' | 'awards';

interface ActiveMatch {
  key: number;
  mode: GameMode;
  topicId: TopicId;
  title: string;
  questions: QuizQuestion[];
  opponent?: OpponentProfile;
}

export function App() {
  const [stats, setStats] = useState<PlayerStats>(() => {
    const loaded = loadStats();
    quizSound.muted = loaded.soundMuted;
    return loaded;
  });
  const [tab, setTab] = useState<Tab>('play');
  const [activeMatch, setActiveMatch] = useState<ActiveMatch | null>(null);
  const [tutorialTopic, setTutorialTopic] = useState<TopicInfo | null>(null);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [selectedOpponentId, setSelectedOpponentId] = useState<string>(OPPONENTS[1].id);
  const [awardToast, setAwardToast] = useState<AwardDef | null>(null);

  const bankStats = useMemo(() => getBankStats(), []);
  const league = useMemo(() => getLeagueInfo(stats.rating), [stats.rating]);
  const myRank = useMemo(
    () => buildFullLeaderboard(stats).findIndex((r) => r.isPlayer) + 1,
    [stats]
  );
  const dueCount = useMemo(() => getDueWeakConceptCount(stats), [stats]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const notifyAwards = useCallback((unlocked: AwardDef[]) => {
    if (unlocked.length === 0) return;
    quizSound.playAward();
    setAwardToast(unlocked[0]);
    confetti({ particleCount: 45, spread: 55, origin: { y: 0.25 } });
    window.setTimeout(() => setAwardToast(null), 4200);
  }, []);

  // Launch any of the 6 game modes (including Untimed Train & Master)
  const launchMatch = useCallback(
    (opts: { mode: GameMode; topicId: TopicId; title: string; opponent?: OpponentProfile }) => {
      quizSound.playTap();
      const seenIds = new Set(stats.uniqueQuestionsSeen);
      const count =
        opts.mode === 'blitz'
          ? 30
          : opts.mode === 'train'
          ? 12
          : opts.mode === 'topic'
          ? 8
          : 7;
      const maxDifficulty: 1 | 2 | 3 =
        opts.opponent && opts.opponent.bossOrder <= 2 ? 2 : 3;

      const questions = pickMatchQuestions({
        topicId: opts.topicId,
        count,
        seenIds,
        conceptMemory: stats.conceptMemory,
        sniperMode: opts.mode === 'sniper',
        maxDifficulty,
      });

      setTutorialTopic(null);
      setActiveMatch({
        key: Date.now(),
        mode: opts.mode,
        topicId: opts.topicId,
        title: opts.title,
        questions,
        opponent: opts.opponent,
      });
    },
    [stats.uniqueQuestionsSeen, stats.conceptMemory]
  );

  const handleAnswerRecorded = useCallback(
    (q: QuizQuestion, correct: boolean, elapsedMs: number) => {
      setStats((prev) => {
        const { next, newlyUnlocked } = recordQuestionOutcome(prev, q, correct, elapsedMs);
        if (newlyUnlocked.length > 0) {
          window.setTimeout(() => notifyAwards(newlyUnlocked), 150);
        }
        return next;
      });
    },
    [notifyAwards]
  );

  const handleMatchFinished = useCallback(
    (summary: MatchSummary) => {
      setStats((prev) => {
        const isDuel = summary.mode === 'duel' || summary.mode === 'boss';
        const defeated =
          summary.mode === 'boss' &&
          summary.won &&
          summary.opponent &&
          !prev.bossesDefeated.includes(summary.opponent.id)
            ? [...prev.bossesDefeated, summary.opponent.id]
            : prev.bossesDefeated;

        const baseUpdated: PlayerStats = {
          ...prev,
          rating: Math.max(700, prev.rating + summary.ratingDelta),
          wins: prev.wins + (isDuel && summary.won ? 1 : 0),
          losses: prev.losses + (isDuel && !summary.won && !summary.draw ? 1 : 0),
          draws: prev.draws + (isDuel && summary.draw ? 1 : 0),
          duelsPlayed: prev.duelsPlayed + (isDuel ? 1 : 0),
          blitzBestScore:
            summary.mode === 'blitz'
              ? Math.max(prev.blitzBestScore, summary.playerScore)
              : prev.blitzBestScore,
          bossesDefeated: defeated,
        };

        const { next, newlyUnlocked } = evaluateAwards(baseUpdated, {
          flawlessDuel: isDuel && summary.flawless,
        });
        if (newlyUnlocked.length > 0) {
          window.setTimeout(() => notifyAwards(newlyUnlocked), 350);
        }
        return next;
      });
    },
    [notifyAwards]
  );

  const toggleMute = () => {
    setStats((prev) => {
      const m = !prev.soundMuted;
      quizSound.muted = m;
      return { ...prev, soundMuted: m };
    });
  };

  const selectedOpponent =
    OPPONENTS.find((o) => o.id === selectedOpponentId) ?? OPPONENTS[0];
  const accuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  return (
    <div className="app-shell">
      {/* AWARD UNLOCK TOAST */}
      {awardToast && (
        <div
          className="card animate-pop"
          style={{
            position: 'fixed',
            top: 'calc(env(safe-area-inset-top, 0px) + 12px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 60,
            padding: '10px 18px',
            borderColor: '#fde047',
            background: 'rgba(15, 23, 42, 0.97)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 12px 38px rgba(250,204,21,0.28)',
          }}
        >
          <span style={{ fontSize: '1.6rem' }}>{awardToast.icon}</span>
          <div>
            <div className="font-mono" style={{ fontSize: '0.68rem', color: '#fde047', fontWeight: 800 }}>
              🏆 AWARD UNLOCKED! +{awardToast.xpReward} XP
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{awardToast.title}</div>
          </div>
        </div>
      )}

      {/* TOP BAR (hidden during active match to maximize focus) */}
      {!activeMatch && (
        <header
          className="card"
          style={{
            padding: '11px 14px',
            marginBottom: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => setShowIOSModal(true)}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(34,211,238,0.22), rgba(99,102,241,0.28))',
                border: '1.5px solid rgba(56,189,248,0.45)',
                fontSize: '1.35rem',
                cursor: 'pointer',
              }}
              title="Edit Profile & Install on iOS"
            >
              {stats.playerAvatar}
            </button>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <span className="font-display" style={{ fontWeight: 800, fontSize: '1.08rem', letterSpacing: '-0.02em' }}>
                  QuizAN
                </span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.67rem',
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: '99px',
                    background: `${league.color}22`,
                    color: league.color,
                    border: `1px solid ${league.color}55`,
                  }}
                >
                  #{myRank} · {league.name}
                </span>
              </div>
              <div className="font-mono" style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '2px' }}>
                <strong style={{ color: '#22d3ee' }}>{stats.rating}</strong> ELO ·{' '}
                <strong style={{ color: '#fde047' }}>{stats.xp.toLocaleString()}</strong> XP ·{' '}
                <strong style={{ color: '#34d399' }}>{bankStats.total.toLocaleString()}</strong> Q-Bank
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <button
              onClick={() => setShowIOSModal(true)}
              className="btn btn-ghost"
              style={{ padding: '7px 11px', fontSize: '0.77rem', color: '#7dd3fc' }}
            >
              <Smartphone size={14} /> iOS App
            </button>
            <button onClick={toggleMute} className="btn btn-ghost" style={{ padding: '7px 9px' }} aria-label="Toggle Sound">
              {stats.soundMuted ? <VolumeX size={15} color="#94a3b8" /> : <Volume2 size={15} color="#34d399" />}
            </button>
          </div>
        </header>
      )}

      {/* ACTIVE MATCH SCREEN */}
      {activeMatch ? (
        <MatchArena
          key={activeMatch.key}
          mode={activeMatch.mode}
          title={activeMatch.title}
          questions={activeMatch.questions}
          opponent={activeMatch.opponent}
          playerName={stats.playerName}
          playerAvatar={stats.playerAvatar}
          initialTimerEnabled={stats.timerEnabled}
          timerSeconds={stats.timerSeconds}
          onAnswerRecorded={handleAnswerRecorded}
          onMatchFinished={handleMatchFinished}
          onRematch={() =>
            launchMatch({
              mode: activeMatch.mode,
              topicId: activeMatch.topicId,
              title: activeMatch.title,
              opponent: activeMatch.opponent,
            })
          }
          onExit={() => setActiveMatch(null)}
        />
      ) : (
        <main style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* ==================== TAB 1: PLAY ARENA HUB ==================== */}
          {tab === 'play' && (
            <>
              {/* Hero 1v1 Duel Banner */}
              <section
                className="card"
                style={{
                  padding: '20px 18px',
                  background:
                    'linear-gradient(135deg, rgba(14,165,233,0.18) 0%, rgba(99,102,241,0.22) 55%, rgba(15,23,42,0.92) 100%)',
                  borderColor: 'rgba(56,189,248,0.45)',
                }}
              >
                <div className="font-mono" style={{ fontSize: '0.72rem', color: '#67e8f9', fontWeight: 700, marginBottom: '4px' }}>
                  ⚡ QUIZ ME / QUIZUP STYLE · {bankStats.total.toLocaleString()} VISUAL QUESTIONS · ALL 10 TM FORUM SPECS
                </div>
                <h1 className="font-display" style={{ fontSize: '1.65rem', fontWeight: 800, lineHeight: 1.18 }}>
                  Autonomous Networks Arena
                </h1>
                <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginTop: '6px', lineHeight: 1.5 }}>
                  Race AI opponents or train calmly at your own pace—every question includes visual diagrams, worked tutorials, analogies &amp; real telecom examples!
                </p>

                {/* TIMER PACE CONTROL BAR */}
                <div
                  style={{
                    marginTop: '12px',
                    padding: '10px 12px',
                    borderRadius: '13px',
                    background: 'rgba(7,11,24,0.72)',
                    border: '1px solid rgba(56,189,248,0.28)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Clock size={13} /> QUESTION TIMER:
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => {
                        quizSound.playTap();
                        setStats((p) => ({ ...p, timerEnabled: false }));
                      }}
                      className={`btn font-mono ${!stats.timerEnabled ? 'btn-emerald' : 'btn-ghost'}`}
                      style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                    >
                      <InfinityIcon size={12} /> OFF (No Timer)
                    </button>
                    {([15, 30, 45, 60] as const).map((sec) => {
                      const active = stats.timerEnabled && stats.timerSeconds === sec;
                      return (
                        <button
                          key={sec}
                          onClick={() => {
                            quizSound.playTap();
                            setStats((p) => ({ ...p, timerEnabled: true, timerSeconds: sec }));
                          }}
                          className={`btn font-mono ${active ? 'btn-primary' : 'btn-ghost'}`}
                          style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                        >
                          {sec}s
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Opponent Picker Strip */}
                <div style={{ marginTop: '14px', marginBottom: '14px' }}>
                  <div className="font-mono" style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '7px' }}>
                    CHOOSE YOUR 1v1 DUEL OPPONENT:
                  </div>
                  <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                    {OPPONENTS.map((opp) => {
                      const active = opp.id === selectedOpponent.id;
                      const beaten = stats.bossesDefeated.includes(opp.id);
                      return (
                        <button
                          key={opp.id}
                          onClick={() => setSelectedOpponentId(opp.id)}
                          style={{
                            flex: '0 0 auto',
                            minWidth: '122px',
                            padding: '9px 10px',
                            borderRadius: '13px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            background: active ? `${opp.color}28` : 'rgba(15,23,42,0.75)',
                            border: `1.5px solid ${active ? opp.color : 'rgba(148,163,184,0.2)'}`,
                            color: '#f8fafc',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.35rem' }}>{opp.avatar}</span>
                            {beaten && <CheckCircle2 size={13} color="#34d399" />}
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '0.8rem', marginTop: '3px' }}>{opp.name}</div>
                          <div className="font-mono" style={{ fontSize: '0.66rem', color: opp.color }}>
                            {opp.league} · {opp.rating}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  style={{
                    background: 'rgba(7,11,24,0.65)',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    marginBottom: '14px',
                    fontSize: '0.81rem',
                    color: '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                  }}
                >
                  <span style={{ fontSize: '1.3rem' }}>{selectedOpponent.avatar}</span>
                  <span>
                    <strong>{selectedOpponent.name}:</strong> <em>"{selectedOpponent.taunt}"</em>
                  </span>
                </div>

                <button
                  onClick={() =>
                    launchMatch({
                      mode: 'duel',
                      topicId: 'all',
                      title: `1v1 DUEL vs ${selectedOpponent.name.toUpperCase()}`,
                      opponent: selectedOpponent,
                    })
                  }
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', fontSize: '0.98rem' }}
                >
                  <Swords size={18} /> Start 7-Round Duel vs {selectedOpponent.name} ({stats.timerEnabled ? `${stats.timerSeconds}s/Q` : 'Untimed'})
                </button>
              </section>

              {/* 4 High-Energy & Untimed Mastery Modes */}
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '11px' }}>
                {/* Mode 1B: Untimed Train & Master Mode! */}
                <div className="card" style={{ padding: '15px', borderColor: 'rgba(34,211,238,0.45)', background: 'linear-gradient(155deg, rgba(14,165,233,0.12), rgba(15,23,42,0.9))' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#67e8f9', fontWeight: 700 }}>
                      <InfinityIcon size={12} style={{ display: 'inline' }} /> NO TIMER · STUDY PACE
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#34d399' }}>
                      12 Qs + Tutorials
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.12rem', fontWeight: 800 }}>Train &amp; Master</h3>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 12px', lineHeight: 1.45 }}>
                    Zero time pressure! Read deeply, open worked visual tutorials on any question &amp; master all 10 specs.
                  </p>
                  <button
                    onClick={() =>
                      launchMatch({
                        mode: 'train',
                        topicId: 'all',
                        title: 'TRAIN & MASTER (UNTIMED)',
                      })
                    }
                    className="btn btn-emerald"
                    style={{ width: '100%' }}
                  >
                    <GraduationCap size={16} /> Start Untimed Training
                  </button>
                </div>
                {/* Mode 2: 60s Speed Blitz */}
                <div className="card" style={{ padding: '15px', borderColor: 'rgba(245,158,11,0.38)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#fde047', fontWeight: 700 }}>
                      <Timer size={12} style={{ display: 'inline' }} /> 60-SEC SURVIVAL
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                      Best: {stats.blitzBestScore}
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.12rem', fontWeight: 800 }}>Speed Blitz</h3>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 12px', lineHeight: 1.45 }}>
                    Rapid-fire 60s attack! Every 3-answer streak adds +3 seconds to the clock.
                  </p>
                  <button
                    onClick={() =>
                      launchMatch({
                        mode: 'blitz',
                        topicId: 'all',
                        title: '60s SPEED BLITZ',
                      })
                    }
                    className="btn btn-amber"
                    style={{ width: '100%' }}
                  >
                    <Zap size={15} /> Launch Speed Blitz
                  </button>
                </div>

                {/* Mode 3: Weak-Spot Sniper (SM-2 Spaced Repetition) */}
                <div className="card" style={{ padding: '15px', borderColor: 'rgba(16,185,129,0.4)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#34d399', fontWeight: 700 }}>
                      <Crosshair size={12} style={{ display: 'inline' }} /> SM-2 ADAPTIVE
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#fde047' }}>
                      {dueCount} Weak/Due
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.12rem', fontWeight: 800 }}>Weak-Spot Sniper</h3>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 12px', lineHeight: 1.45 }}>
                    Targets your missed & decaying concepts from brand-new angles until locked in!
                  </p>
                  <button
                    onClick={() =>
                      launchMatch({
                        mode: 'sniper',
                        topicId: 'all',
                        title: 'WEAK-SPOT SNIPER (SM-2)',
                      })
                    }
                    className="btn btn-emerald"
                    style={{ width: '100%' }}
                  >
                    <Crosshair size={15} /> Drill Weak Spots
                  </button>
                </div>

                {/* Mode 4: Boss Gauntlet Shortcut */}
                <div className="card" style={{ padding: '15px', borderColor: 'rgba(217,70,239,0.4)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#f0abfc', fontWeight: 700 }}>
                      <Shield size={12} style={{ display: 'inline' }} /> LADDER CHALLENGE
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: '#34d399' }}>
                      {stats.bossesDefeated.length}/8 Bosses
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.12rem', fontWeight: 800 }}>Boss Gauntlet</h3>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 12px', lineHeight: 1.45 }}>
                    Defeat all 8 ranked AI Bosses from L0 Charlie to L5 AURA Singularity!
                  </p>
                  <button onClick={() => setTab('bosses')} className="btn btn-ghost" style={{ width: '100%', borderColor: 'rgba(217,70,239,0.5)', color: '#f5d0fe' }}>
                    <Trophy size={15} /> Enter Boss Ladder
                  </button>
                </div>
              </section>

              {/* Quick Career Snapshot Strip */}
              <section className="card" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
                  <div>
                    <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#22d3ee' }}>
                      {stats.wins}W-{stats.losses}L
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Duel Record</div>
                  </div>
                  <div>
                    <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#34d399' }}>
                      {accuracy}%
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Accuracy</div>
                  </div>
                  <div>
                    <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fb923c' }}>
                      <Flame size={14} style={{ display: 'inline' }} /> {stats.bestStreak}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Best Streak</div>
                  </div>
                  <div>
                    <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fde047' }}>
                      {stats.unlockedAwards.length}/{AWARDS.length}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Awards</div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ==================== TAB 2: TOPICS & VISUAL TUTORIALS ==================== */}
          {tab === 'topics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="card" style={{ padding: '16px 18px' }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700 }}>
                  8 MASTERY ARENAS · {bankStats.total.toLocaleString()} MULTI-ANGLE QUESTIONS
                </div>
                <h2 className="font-display" style={{ fontSize: '1.42rem', fontWeight: 800 }}>
                  Topic Drills & Visual Tutorials
                </h2>
                <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '3px' }}>
                  Tap <strong>Visual Tutorial</strong> to study a topic’s diagram & analogies first, or tap <strong>Play Drill</strong> to quiz rapidly!
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '11px' }}>
                {TOPICS.map((t) => {
                  const qCount = bankStats.byTopic[t.id] ?? 0;
                  const tCorrect = stats.topicCorrect[t.id] ?? 0;
                  const tAttempts = stats.topicAttempts[t.id] ?? 0;
                  const tAcc = tAttempts > 0 ? Math.round((tCorrect / tAttempts) * 100) : 0;

                  return (
                    <div
                      key={t.id}
                      className="card"
                      style={{
                        padding: '15px',
                        borderColor: `${t.color}55`,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                          <span className="font-mono" style={{ fontSize: '0.68rem', color: t.accent, fontWeight: 700 }}>
                            {t.specs}
                          </span>
                          <span className="font-mono" style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                            {qCount.toLocaleString()} Qs
                          </span>
                        </div>
                        <h3 className="font-display" style={{ fontSize: '1.12rem', fontWeight: 800 }}>
                          {t.icon} {t.name}
                        </h3>
                        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px', lineHeight: 1.42 }}>
                          {t.tagline}
                        </p>
                        <div className="font-mono" style={{ fontSize: '0.72rem', color: '#34d399', marginTop: '7px' }}>
                          Answered: {tCorrect} ✓ ({tAcc}% acc)
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                        <button
                          onClick={() => setTutorialTopic(t)}
                          className="btn btn-ghost"
                          style={{ fontSize: '0.75rem', padding: '7px 6px' }}
                        >
                          <BookOpen size={13} color={t.accent} /> Tutorial
                        </button>
                        <button
                          onClick={() =>
                            launchMatch({
                              mode: 'train',
                              topicId: t.id,
                              title: `TRAIN: ${t.shortName.toUpperCase()}`,
                            })
                          }
                          className="btn btn-emerald"
                          style={{ fontSize: '0.75rem', padding: '7px 6px' }}
                        >
                          <InfinityIcon size={13} /> Train
                        </button>
                        <button
                          onClick={() =>
                            launchMatch({
                              mode: 'topic',
                              topicId: t.id,
                              title: `DRILL: ${t.shortName.toUpperCase()}`,
                            })
                          }
                          className="btn btn-primary"
                          style={{ fontSize: '0.75rem', padding: '7px 6px' }}
                        >
                          <Play size={13} /> Drill
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: BOSS GAUNTLET LADDER ==================== */}
          {tab === 'bosses' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="card" style={{ padding: '16px 18px' }}>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: '#f0abfc', fontWeight: 700 }}>
                  8-BOSS SINGULARITY GAUNTLET · +45 RATING PER BOSS VICTORY
                </div>
                <h2 className="font-display" style={{ fontSize: '1.42rem', fontWeight: 800 }}>
                  Defeat All 8 Autonomous Bosses ({stats.bossesDefeated.length}/8)
                </h2>
                <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '3px' }}>
                  Each Boss specializes in a different TM Forum pillar and answers faster & smarter as you climb from L0 to L5!
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                {OPPONENTS.map((boss) => {
                  const beaten = stats.bossesDefeated.includes(boss.id);
                  return (
                    <div
                      key={boss.id}
                      className="card"
                      style={{
                        padding: '13px 15px',
                        borderColor: beaten ? 'rgba(16,185,129,0.55)' : `${boss.color}55`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: `${boss.color}22`,
                            border: `1.5px solid ${boss.color}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.65rem',
                          }}
                        >
                          {boss.avatar}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                            <span className="font-mono" style={{ fontSize: '0.68rem', color: boss.color, fontWeight: 800 }}>
                              BOSS #{boss.bossOrder} · {boss.league}
                            </span>
                            {beaten && (
                              <span className="font-mono" style={{ fontSize: '0.68rem', color: '#34d399', fontWeight: 700 }}>
                                ✓ DEFEATED
                              </span>
                            )}
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                            {boss.name} <span style={{ fontWeight: 500, fontSize: '0.82rem', color: '#94a3b8' }}>— {boss.title}</span>
                          </div>
                          <div className="font-mono" style={{ fontSize: '0.71rem', color: '#94a3b8', marginTop: '2px' }}>
                            Accuracy: {Math.round(boss.accuracy * 100)}% · Avg Speed: {boss.avgTimeSec}s · Rating {boss.rating}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => {
                            const specTopic =
                              TOPICS.find((t) => t.id === boss.specialtyTopic) ?? TOPICS[0];
                            setTutorialTopic(specTopic);
                          }}
                          className="btn btn-ghost"
                          style={{ padding: '8px 10px', fontSize: '0.78rem' }}
                        >
                          <BookOpen size={14} color={boss.color} /> Study Guide
                        </button>
                        <button
                          onClick={() =>
                            launchMatch({
                              mode: 'boss',
                              topicId: boss.specialtyTopic,
                              title: `BOSS #${boss.bossOrder}: ${boss.name.toUpperCase()}`,
                              opponent: boss,
                            })
                          }
                          className={`btn ${beaten ? 'btn-emerald' : 'btn-primary'}`}
                        >
                          <Swords size={15} /> {beaten ? 'Rematch Boss' : 'Challenge Boss'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 4: LEADERBOARD ==================== */}
          {tab === 'leaderboard' && <LeaderboardView stats={stats} />}

          {/* ==================== TAB 5: AWARDS CABINET ==================== */}
          {tab === 'awards' && <AwardsCabinetView stats={stats} />}
        </main>
      )}

      {/* BOTTOM APP TAB BAR (iOS-Style Native Navigation) */}
      {!activeMatch && (
        <nav className="bottom-nav">
          <div className="bottom-nav-inner">
            {(
              [
                { id: 'play', label: 'Arena', icon: <Swords size={19} /> },
                { id: 'topics', label: 'Topics', icon: <Layers size={19} /> },
                { id: 'bosses', label: 'Bosses', icon: <Shield size={19} /> },
                { id: 'leaderboard', label: 'Ranks', icon: <Trophy size={19} /> },
                { id: 'awards', label: 'Awards', icon: <Award size={19} /> },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  quizSound.playTap();
                  setTab(item.id);
                }}
                className={`nav-item ${tab === item.id ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* VISUAL TUTORIAL PRIMER MODAL */}
      {tutorialTopic && (
        <TutorialModal
          topic={tutorialTopic}
          questionCount={bankStats.byTopic[tutorialTopic.id] ?? 0}
          onStartTrain={(topicId) =>
            launchMatch({
              mode: 'train',
              topicId,
              title: `TRAIN: ${tutorialTopic.shortName.toUpperCase()}`,
            })
          }
          onStartQuiz={(topicId) =>
            launchMatch({
              mode: 'topic',
              topicId,
              title: `DRILL: ${tutorialTopic.shortName.toUpperCase()}`,
            })
          }
          onClose={() => setTutorialTopic(null)}
        />
      )}

      {/* iOS INSTALL & PROFILE MODAL */}
      {showIOSModal && (
        <IOSInstallModal
          stats={stats}
          onUpdateProfile={(playerName, playerAvatar) =>
            setStats((prev) => ({ ...prev, playerName, playerAvatar }))
          }
          onReset={() => setStats(resetStats())}
          onClose={() => setShowIOSModal(false)}
        />
      )}
    </div>
  );
}

export default App;
