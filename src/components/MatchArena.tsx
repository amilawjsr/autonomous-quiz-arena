import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Infinity as InfinityIcon,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  GameMode,
  OpponentProfile,
  QuizQuestion,
} from '../types/quiz';
import { TOPICS } from '../data/topicsAndRivals';
import { VisualDiagram } from './VisualDiagram';
import { TutorialModal } from './TutorialModal';
import { quizSound } from '../engine/sound';

export interface MatchSummary {
  mode: GameMode;
  playerScore: number;
  opponentScore: number;
  correctCount: number;
  totalAnswered: number;
  won: boolean;
  draw: boolean;
  flawless: boolean;
  ratingDelta: number;
  opponent?: OpponentProfile;
}

interface MatchArenaProps {
  mode: GameMode;
  title: string;
  questions: QuizQuestion[];
  opponent?: OpponentProfile;
  playerName: string;
  playerAvatar: string;
  initialTimerEnabled: boolean;
  timerSeconds: number;
  onAnswerRecorded: (q: QuizQuestion, correct: boolean, elapsedMs: number) => void;
  onMatchFinished: (summary: MatchSummary) => void;
  onRematch: () => void;
  onExit: () => void;
}

const BLITZ_TIME_SEC = 60;

export const MatchArena: React.FC<MatchArenaProps> = ({
  mode,
  title,
  questions,
  opponent,
  playerName,
  playerAvatar,
  initialTimerEnabled,
  timerSeconds,
  onAnswerRecorded,
  onMatchFinished,
  onRematch,
  onExit,
}) => {
  const isDuel = mode === 'duel' || mode === 'boss';
  const isBlitz = mode === 'blitz';
  const isTrain = mode === 'train';
  const totalRounds = questions.length;
  const roundMaxSec = isBlitz ? BLITZ_TIME_SEC : timerSeconds;

  const [roundIdx, setRoundIdx] = useState(0);
  const [timerActive, setTimerActive] = useState<boolean>(
    isTrain ? false : isBlitz ? true : initialTimerEnabled
  );
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(roundMaxSec);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  // Scores & Streaks
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);
  const [lastPoints, setLastPoints] = useState<number>(0);

  // Opponent live simulation for current round
  const [oppStatus, setOppStatus] = useState<'thinking' | 'answered'>('thinking');
  const [oppDelta, setOppDelta] = useState<number>(0);
  const oppWillScoreRef = useRef<{ pts: number; delayMs: number }>({ pts: 0, delayMs: 4000 });
  const roundStartRef = useRef<number>(Date.now());

  const [summary, setSummary] = useState<MatchSummary | null>(null);

  const currentQ = questions[roundIdx];
  const isFinalDouble = isDuel && roundIdx === totalRounds - 1;
  const currentTopic = currentQ
    ? TOPICS.find((t) => t.id === currentQ.topicId) ?? TOPICS[0]
    : TOPICS[0];

  // Plan AI opponent behavior each round
  useEffect(() => {
    if (!currentQ || summary) return;
    roundStartRef.current = Date.now();
    setShowHint(false);

    if (isDuel && opponent) {
      setOppStatus('thinking');
      setOppDelta(0);
      const isRight = Math.random() < opponent.accuracy;
      const jitter = (Math.random() - 0.5) * 2.6;
      const effectiveCap = Math.max(8, roundMaxSec - 2);
      const delaySec = Math.max(2.0, Math.min(effectiveCap, opponent.avgTimeSec + jitter));
      const speedBonus = timerActive
        ? Math.round(((roundMaxSec - Math.min(roundMaxSec, delaySec)) / roundMaxSec) * 100)
        : 45;
      const mult = roundIdx === totalRounds - 1 ? 2 : 1;
      const pts = isRight ? (100 + speedBonus) * mult : 0;
      oppWillScoreRef.current = { pts, delayMs: delaySec * 1000 };

      // If timer is OFF (untimed mode), wait until player answers so there is zero rush pressure!
      if (!timerActive) return;

      const timer = window.setTimeout(() => {
        setOppStatus('answered');
        setOppDelta(pts);
        setOpponentScore((s) => s + pts);
        if (pts > 0) quizSound.playOpponentAnswer();
      }, delaySec * 1000);

      return () => window.clearTimeout(timer);
    }
  }, [roundIdx, currentQ, isDuel, opponent, summary, totalRounds, roundMaxSec, timerActive]);

  // Finish match helper
  const finishMatch = useCallback(
    (finalPScore: number, finalOScore: number, finalCorrect: number, finalTotal: number) => {
      const won = isDuel ? finalPScore > finalOScore : finalCorrect / Math.max(1, finalTotal) >= 0.6;
      const draw = isDuel && finalPScore === finalOScore;
      const flawless = finalTotal >= 5 && finalCorrect === finalTotal;
      const ratingDelta = isDuel
        ? won
          ? mode === 'boss'
            ? 45
            : 32
          : draw
          ? 8
          : -14
        : Math.round(finalCorrect * 4);

      const res: MatchSummary = {
        mode,
        playerScore: finalPScore,
        opponentScore: finalOScore,
        correctCount: finalCorrect,
        totalAnswered: finalTotal,
        won,
        draw,
        flawless,
        ratingDelta,
        opponent,
      };
      setSummary(res);
      onMatchFinished(res);

      if (won) {
        quizSound.playVictory();
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.65 } });
      }
    },
    [isDuel, mode, opponent, onMatchFinished]
  );

  // Per-question countdown OR Global 60s Blitz clock — respects timerActive, timerPaused, AND showTutorial!
  useEffect(() => {
    if (summary || !currentQ || !timerActive || timerPaused || showTutorial) return;
    if (!isBlitz && answered) return;

    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Number((prev - 0.1).toFixed(1));
        if (next <= 3.1 && next > 0 && Math.abs(next - Math.round(next)) < 0.06) {
          quizSound.playTick(true);
        }
        if (next <= 0) {
          window.clearInterval(id);
          if (isBlitz) {
            finishMatch(playerScore, 0, correctCount, answeredTotal);
          } else {
            setAnswered(true);
            setTimedOut(true);
            setStreak(0);
            setLastPoints(0);
            setAnsweredTotal((a) => a + 1);
            quizSound.playWrong();
            onAnswerRecorded(currentQ, false, roundMaxSec * 1000);
          }
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(id);
  }, [
    summary,
    currentQ,
    timerActive,
    timerPaused,
    showTutorial,
    isBlitz,
    answered,
    finishMatch,
    playerScore,
    correctCount,
    answeredTotal,
    onAnswerRecorded,
    roundMaxSec,
  ]);

  const handleSelectOption = (idx: number) => {
    if (answered || !currentQ || summary) return;
    const elapsedMs = Date.now() - roundStartRef.current;
    const correct = idx === currentQ.correctIndex;
    setSelectedIdx(idx);
    setAnswered(true);
    setTimedOut(false);

    const nextTotal = answeredTotal + 1;
    setAnsweredTotal(nextTotal);

    let pts = 0;
    let nextStreak = 0;
    let nextCorrect = correctCount;

    if (correct) {
      nextStreak = streak + 1;
      nextCorrect = correctCount + 1;
      const speedBonus = timerActive
        ? Math.round((Math.min(roundMaxSec, timeLeft) / roundMaxSec) * 100)
        : 50; // Fair flat mastery bonus when studying untimed!
      const streakBonus = Math.min(nextStreak - 1, 5) * 15;
      const mult = isFinalDouble ? 2 : 1;
      pts = (100 + speedBonus + streakBonus) * mult;

      setStreak(nextStreak);
      setCorrectCount(nextCorrect);
      setPlayerScore((s) => s + pts);
      setLastPoints(pts);
      quizSound.playCorrect(nextStreak);

      if (isBlitz && timerActive && nextStreak % 3 === 0) {
        setTimeLeft((t) => Math.min(BLITZ_TIME_SEC, t + 3));
      }
    } else {
      setStreak(0);
      setLastPoints(0);
      quizSound.playWrong();
    }

    // Resolve opponent score for this round if not already locked
    if (isDuel && opponent && oppStatus === 'thinking') {
      const oPts = oppWillScoreRef.current.pts;
      setOppStatus('answered');
      setOppDelta(oPts);
      setOpponentScore((s) => s + oPts);
    }

    onAnswerRecorded(currentQ, correct, elapsedMs);
  };

  const handleNext = () => {
    if (roundIdx + 1 >= totalRounds) {
      finishMatch(playerScore, opponentScore, correctCount, answeredTotal);
      return;
    }
    setRoundIdx((r) => r + 1);
    setSelectedIdx(null);
    setAnswered(false);
    setTimedOut(false);
    setLastPoints(0);
    setTimerPaused(false);
    if (!isBlitz) setTimeLeft(roundMaxSec);
  };

  const handleStopTimerCompletely = () => {
    quizSound.playTap();
    setTimerActive(false);
    setTimerPaused(false);
  };

  const handleResumeTimerMode = () => {
    quizSound.playTap();
    setTimerActive(true);
    setTimerPaused(false);
    if (timeLeft <= 0) setTimeLeft(roundMaxSec);
  };

  // ==================== MATCH SUMMARY PODIUM ====================
  if (summary) {
    const acc = summary.totalAnswered > 0 ? Math.round((summary.correctCount / summary.totalAnswered) * 100) : 0;
    return (
      <div className="card animate-pop" style={{ padding: '24px 20px', textAlign: 'center' }}>
        <div
          style={{
            width: '78px',
            height: '78px',
            borderRadius: '50%',
            margin: '0 auto 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: summary.won
              ? 'linear-gradient(135deg, rgba(250,204,21,0.28), rgba(16,185,129,0.28))'
              : 'rgba(244,63,94,0.18)',
            border: `2px solid ${summary.won ? '#fde047' : '#fb7185'}`,
          }}
        >
          <Trophy size={38} color={summary.won ? '#fde047' : '#fb7185'} />
        </div>

        <div className="font-mono" style={{ fontSize: '0.75rem', color: summary.won ? '#34d399' : '#fda4af', letterSpacing: '0.08em' }}>
          {isDuel
            ? summary.won
              ? 'ARENA VICTORY!'
              : summary.draw
              ? 'DEAD HEAT DRAW!'
              : 'TOUGH DEFEAT — LEARN & STRIKE BACK!'
            : isTrain
            ? 'UNTIMED TRAINING COMPLETE!'
            : 'SESSION COMPLETE!'}
        </div>

        <h2 className="font-display" style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '4px' }}>
          {summary.playerScore.toLocaleString()} PTS
        </h2>

        {isDuel && summary.opponent && (
          <div
            style={{
              margin: '16px auto',
              maxWidth: '460px',
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(15,23,42,0.8)',
              borderRadius: '14px',
              padding: '14px',
              border: '1px solid rgba(148,163,184,0.22)',
            }}
          >
            <div>
              <div style={{ fontSize: '2rem' }}>{playerAvatar}</div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{playerName}</div>
              <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#22d3ee' }}>
                {summary.playerScore}
              </div>
            </div>
            <div className="font-display" style={{ fontWeight: 800, color: '#64748b' }}>VS</div>
            <div>
              <div style={{ fontSize: '2rem' }}>{summary.opponent.avatar}</div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{summary.opponent.name}</div>
              <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fb7185' }}>
                {summary.opponentScore}
              </div>
            </div>
          </div>
        )}

        {isDuel && summary.opponent && (
          <p style={{ fontStyle: 'italic', color: '#cbd5e1', fontSize: '0.88rem', marginBottom: '14px' }}>
            "{summary.won ? summary.opponent.loseQuote : summary.opponent.winQuote}" — {summary.opponent.name}
          </p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', maxWidth: '460px', margin: '0 auto 20px' }}>
          <div style={{ background: 'rgba(15,23,42,0.75)', padding: '10px', borderRadius: '12px' }}>
            <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34d399' }}>
              {summary.correctCount}/{summary.totalAnswered}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Correct ({acc}%)</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.75)', padding: '10px', borderRadius: '12px' }}>
            <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: summary.ratingDelta >= 0 ? '#fde047' : '#fda4af' }}>
              {summary.ratingDelta >= 0 ? `+${summary.ratingDelta}` : summary.ratingDelta}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Leaderboard Rating</div>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.75)', padding: '10px', borderRadius: '12px' }}>
            <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: '#c084fc' }}>
              {summary.flawless ? '100% 💎' : '🔥 XP'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{summary.flawless ? 'Flawless!' : 'Mastery Saved'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={onExit} className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to Arena Hub
          </button>
          <button onClick={onRematch} className="btn btn-primary">
            <RotateCcw size={16} /> Play Again (Fresh Questions!)
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const isCorrect = selectedIdx === currentQ.correctIndex;
  const pctTime = timerActive ? Math.max(0, Math.min(100, (timeLeft / roundMaxSec) * 100)) : 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* TOP MATCH HEADER WITH LIVE TIMER PAUSE & STOP CONTROLS */}
      <div className="card" style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <button onClick={onExit} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: '0.78rem' }}>
            <ArrowLeft size={15} /> Quit
          </button>

          <div style={{ textAlign: 'center', flex: '1 1 140px' }}>
            <div className="font-mono" style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700 }}>
              {title}
            </div>
            <div className="font-mono" style={{ fontSize: '0.74rem', color: isFinalDouble ? '#fde047' : '#cbd5e1', fontWeight: 700 }}>
              {isBlitz
                ? `Q#${roundIdx + 1} · BLITZ`
                : `ROUND ${roundIdx + 1} / ${totalRounds}${isFinalDouble ? ' · ⚡ 2× BONUS!' : ''}`}
            </div>
          </div>

          {/* LIVE TIMER DISPLAY + PAUSE / STOP TIMER BUTTONS */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {timerActive ? (
              <>
                <div
                  className="font-mono"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 9px',
                    borderRadius: '99px',
                    background: timerPaused
                      ? 'rgba(245,158,11,0.2)'
                      : timeLeft <= 4
                      ? 'rgba(244,63,94,0.22)'
                      : 'rgba(14,165,233,0.16)',
                    border: `1px solid ${timerPaused ? '#f59e0b' : timeLeft <= 4 ? '#f43f5e' : '#38bdf8'}`,
                    color: timerPaused ? '#fde047' : timeLeft <= 4 ? '#fda4af' : '#7dd3fc',
                    fontWeight: 800,
                    fontSize: '0.82rem',
                  }}
                >
                  <Clock size={13} /> {timerPaused ? 'PAUSED' : `${timeLeft.toFixed(1)}s`}
                </div>

                <button
                  onClick={() => {
                    quizSound.playTap();
                    setTimerPaused((p) => !p);
                  }}
                  className="btn btn-ghost"
                  style={{ padding: '5px 8px', fontSize: '0.72rem' }}
                  title={timerPaused ? 'Resume Countdown' : 'Pause Countdown'}
                >
                  {timerPaused ? <Play size={13} color="#34d399" /> : <Pause size={13} color="#fde047" />}
                </button>

                <button
                  onClick={handleStopTimerCompletely}
                  className="btn btn-ghost"
                  style={{ padding: '5px 9px', fontSize: '0.72rem', color: '#fda4af' }}
                  title="Stop Timer — Play Untimed"
                >
                  <Square size={11} fill="#fda4af" /> Stop Timer
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  className="font-mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 10px',
                    borderRadius: '99px',
                    background: 'rgba(16,185,129,0.18)',
                    border: '1px solid rgba(16,185,129,0.5)',
                    color: '#6ee7b7',
                    fontWeight: 800,
                    fontSize: '0.76rem',
                  }}
                >
                  <InfinityIcon size={14} /> UNTIMED
                </span>
                {!isTrain && (
                  <button
                    onClick={handleResumeTimerMode}
                    className="btn btn-ghost"
                    style={{ padding: '5px 8px', fontSize: '0.7rem', color: '#7dd3fc' }}
                    title="Turn Timer Back On"
                  >
                    <Clock size={12} /> Timer ON
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Countdown Progress Bar (Emerald steady bar when Untimed) */}
        <div style={{ height: '6px', borderRadius: '99px', background: 'rgba(30,41,59,0.9)', overflow: 'hidden', marginBottom: '10px' }}>
          <div
            style={{
              width: `${pctTime}%`,
              height: '100%',
              background: !timerActive
                ? 'linear-gradient(90deg, #059669, #34d399)'
                : timerPaused
                ? '#f59e0b'
                : timeLeft <= 4
                ? '#f43f5e'
                : isFinalDouble
                ? '#fde047'
                : 'linear-gradient(90deg, #22d3ee, #6366f1)',
              transition: 'width 0.1s linear',
            }}
          />
        </div>

        {/* Live Scoreboard: Player vs Opponent OR Solo Streak */}
        {isDuel && opponent ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.5rem' }}>{playerAvatar}</span>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700 }}>{playerName}</div>
                <div className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#22d3ee' }}>
                  {playerScore}
                  {answered && lastPoints > 0 && (
                    <span style={{ fontSize: '0.72rem', color: '#34d399', marginLeft: '5px' }}>+{lastPoints}</span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              {streak >= 2 && (
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: '#fb923c',
                    background: 'rgba(249,115,22,0.16)',
                    padding: '3px 8px',
                    borderRadius: '99px',
                  }}
                >
                  <Flame size={11} style={{ display: 'inline' }} /> x{streak}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', textAlign: 'right' }}>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700 }}>{opponent.name}</div>
                <div className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fb7185' }}>
                  {opponentScore}
                </div>
                <div className="font-mono" style={{ fontSize: '0.64rem', color: oppStatus === 'answered' ? '#fde047' : '#94a3b8' }}>
                  {oppStatus === 'answered'
                    ? oppDelta > 0
                      ? `Locked +${oppDelta}`
                      : 'Missed!'
                    : timerActive
                    ? 'Thinking...'
                    : 'Waiting for you'}
                </div>
              </div>
              <span style={{ fontSize: '1.5rem' }}>{opponent.avatar}</span>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
            <span className="font-mono" style={{ color: '#22d3ee', fontWeight: 800 }}>
              SCORE: {playerScore}
            </span>
            <span className="font-mono" style={{ color: '#fb923c', fontWeight: 700 }}>
              <Flame size={14} style={{ display: 'inline' }} /> Streak: {streak} {isBlitz && timerActive && '(3-streak = +3s!)'}
            </span>
            <span className="font-mono" style={{ color: '#34d399', fontWeight: 700 }}>
              ✓ {correctCount}/{answeredTotal}
            </span>
          </div>
        )}
      </div>

      {/* QUESTION CARD WITH VISUAL DIAGRAM + BUILT-IN TUTORIAL & EXAMPLES BUTTON */}
      <div className="card animate-pop" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <span
              className="font-mono"
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '99px',
                background: 'rgba(99,102,241,0.2)',
                color: '#a5b4fc',
                border: '1px solid rgba(129,140,248,0.4)',
              }}
            >
              {currentQ.angle}
            </span>
            <span
              className="font-mono"
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '99px',
                background: 'rgba(34,211,238,0.14)',
                color: '#67e8f9',
              }}
            >
              {currentQ.specRef}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                quizSound.playTap();
                setShowTutorial(true);
              }}
              className="btn btn-ghost"
              style={{ padding: '4px 9px', fontSize: '0.72rem', color: '#67e8f9', borderColor: 'rgba(56,189,248,0.4)' }}
              title="Open Visual Tutorial & Worked Examples (auto-pauses timer!)"
            >
              <BookOpen size={12} /> Tutorial &amp; Examples
            </button>
            {!answered && (
              <button
                onClick={() => setShowHint((h) => !h)}
                className="btn btn-ghost"
                style={{ padding: '4px 9px', fontSize: '0.72rem', color: '#fde047' }}
              >
                <Lightbulb size={12} /> {showHint ? 'Hide Hint' : 'Hint'}
              </button>
            )}
          </div>
        </div>

        {/* Visual Context Diagram RIGHT IN THE QUESTION! */}
        <div
          style={{
            background: 'rgba(7, 11, 24, 0.78)',
            border: '1px solid rgba(56, 189, 248, 0.22)',
            borderRadius: '14px',
            padding: '10px',
            marginBottom: '12px',
          }}
        >
          <VisualDiagram
            type={currentQ.visualType}
            highlight={currentQ.visualHighlight}
            revealAnswer={answered || !currentQ.visualMaskInPrompt}
            mathData={currentQ.mathData}
          />
        </div>

        {showHint && !answered && (
          <div
            className="font-mono animate-pop"
            style={{
              background: 'rgba(245,158,11,0.12)',
              border: '1px solid rgba(245,158,11,0.4)',
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '0.78rem',
              color: '#fef08a',
              marginBottom: '10px',
            }}
          >
            💡 Memory Hint: {currentQ.memoryHook}
          </div>
        )}

        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.48, marginBottom: '14px' }}>
          {currentQ.prompt}
        </h3>

        {/* 4 Multiple Choice Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
          {currentQ.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (answered) {
              if (idx === currentQ.correctIndex) cls += ' correct';
              else if (idx === selectedIdx) cls += ' wrong';
            }
            return (
              <button
                key={idx}
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
                className={cls}
              >
                <span
                  className="font-mono"
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '7px',
                    background:
                      answered && idx === currentQ.correctIndex
                        ? '#10b981'
                        : answered && idx === selectedIdx
                        ? '#f43f5e'
                        : 'rgba(56,189,248,0.16)',
                    color:
                      answered && (idx === currentQ.correctIndex || idx === selectedIdx)
                        ? '#06101f'
                        : '#38bdf8',
                    fontWeight: 800,
                    fontSize: '0.78rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RICH VISUAL EXPLANATION DRAWER AFTER ANSWERING */}
      {answered && (
        <div
          className="card animate-pop"
          style={{
            padding: '16px 18px',
            borderColor: isCorrect ? 'rgba(16,185,129,0.58)' : 'rgba(244,63,94,0.6)',
            background: isCorrect ? 'rgba(6, 36, 30, 0.92)' : 'rgba(38, 12, 24, 0.94)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '1rem', color: isCorrect ? '#34d399' : '#fda4af' }}>
              {isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <span>
                {isCorrect
                  ? `NAILED IT! +${lastPoints} PTS`
                  : timedOut
                  ? 'TIME UP! Study the Visual Explanation:'
                  : 'NOT QUITE! Here’s the Visual Breakdown:'}
              </span>
            </div>

            <button
              onClick={() => setShowTutorial(true)}
              className="btn btn-ghost"
              style={{ padding: '6px 10px', fontSize: '0.76rem', color: '#67e8f9' }}
            >
              <BookOpen size={14} /> Full Topic Tutorial
            </button>
          </div>

          <p style={{ fontSize: '0.9rem', lineHeight: 1.55, color: '#f1f5f9', marginBottom: '12px' }}>
            <strong style={{ color: '#38bdf8' }}>Why ({currentQ.specRef}):</strong> {currentQ.explanation}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px', marginBottom: '10px' }}>
            <div style={{ background: 'rgba(15,23,42,0.72)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '11px', padding: '10px 12px' }}>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: '#34d399', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <Cpu size={12} /> REAL-WORLD TELECOM EXAMPLE
              </div>
              <p style={{ fontSize: '0.82rem', color: '#d1fae5', lineHeight: 1.45 }}>{currentQ.realWorldExample}</p>
            </div>

            <div style={{ background: 'rgba(15,23,42,0.72)', border: '1px solid rgba(168,85,247,0.35)', borderRadius: '11px', padding: '10px 12px' }}>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: '#d8b4fe', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <BookOpen size={12} /> EVERYDAY ANALOGY
              </div>
              <p style={{ fontSize: '0.82rem', color: '#f3e8ff', lineHeight: 1.45 }}>{currentQ.analogy}</p>
            </div>
          </div>

          <div
            className="font-mono"
            style={{
              background: 'rgba(245,158,11,0.14)',
              border: '1px solid rgba(245,158,11,0.42)',
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '0.78rem',
              color: '#fef08a',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <Sparkles size={14} color="#fde047" />
            <span>
              <strong>MEMORY HOOK:</strong> {currentQ.memoryHook}
            </span>
          </div>

          <div style={{ marginTop: '12px' }}>
            <button onClick={handleNext} className="btn btn-primary" style={{ width: '100%' }}>
              <Zap size={16} /> {roundIdx + 1 >= totalRounds ? 'See Match Results & Rating' : 'Continue to Next Question'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* MID-QUIZ VISUAL TUTORIAL & EXAMPLES MODAL (AUTO-PAUSES TIMER!) */}
      {showTutorial && (
        <TutorialModal
          topic={currentTopic}
          inMatchMode={true}
          onClose={() => setShowTutorial(false)}
        />
      )}
    </div>
  );
};
