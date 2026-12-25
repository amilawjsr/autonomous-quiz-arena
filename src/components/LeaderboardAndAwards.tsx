import React from 'react';
import { Award, Flame, Lock, Trophy } from 'lucide-react';
import type { PlayerStats } from '../types/quiz';
import { AWARDS, getLeagueInfo } from '../data/topicsAndRivals';
import { buildFullLeaderboard } from '../engine/progression';

export const LeaderboardView: React.FC<{ stats: PlayerStats }> = ({ stats }) => {
  const board = buildFullLeaderboard(stats);
  const myRank = board.findIndex((e) => e.isPlayer) + 1;
  const league = getLeagueInfo(stats.rating);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="card" style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: league.color, fontWeight: 700 }}>
            GLOBAL AUTONOMOUS ARENA LEAGUE
          </div>
          <h2 className="font-display" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
            Rank #{myRank} · {league.name}
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '2px' }}>
            Win 1v1 Duels & Boss Battles to climb past rivals all the way to Rank #1!
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 800, color: '#22d3ee' }}>
            {stats.rating}
          </div>
          <div className="font-mono" style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
            NEXT TIER AT {league.nextAt}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {board.map((row, idx) => {
          const rank = idx + 1;
          const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
          return (
            <div
              key={row.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '12px',
                background: row.isPlayer ? 'rgba(14,165,233,0.2)' : 'rgba(15,23,42,0.62)',
                border: `1.5px solid ${row.isPlayer ? '#38bdf8' : 'rgba(148,163,184,0.14)'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="font-mono" style={{ width: '32px', fontWeight: 800, fontSize: rank <= 3 ? '1.15rem' : '0.85rem', color: '#94a3b8', textAlign: 'center' }}>
                  {medal}
                </span>
                <span style={{ fontSize: '1.45rem' }}>{row.avatar}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: row.isPlayer ? '#7dd3fc' : '#f8fafc' }}>
                    {row.name}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
                    {row.title} · {row.wins}W · <Flame size={11} style={{ display: 'inline', color: '#fb923c' }} /> {row.streak}
                  </div>
                </div>
              </div>

              <div className="font-mono" style={{ fontWeight: 800, fontSize: '1rem', color: rank === 1 ? '#fde047' : '#e2e8f0' }}>
                {row.rating}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AwardsCabinetView: React.FC<{ stats: PlayerStats }> = ({ stats }) => {
  const unlockedSet = new Set(stats.unlockedAwards);
  const tierColors = {
    bronze: '#fb923c',
    silver: '#cbd5e1',
    gold: '#fde047',
    diamond: '#38bdf8',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="card" style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: '#fde047', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Trophy size={13} /> TROPHY & MEDAL CABINET
          </div>
          <h2 className="font-display" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
            {stats.unlockedAwards.length} / {AWARDS.length} Awards Unlocked
          </h2>
        </div>
        <div className="font-mono" style={{ fontSize: '0.88rem', color: '#34d399', fontWeight: 700 }}>
          <Award size={15} style={{ display: 'inline', marginRight: '4px' }} />
          {stats.xp.toLocaleString()} Total XP
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))', gap: '10px' }}>
        {AWARDS.map((aw) => {
          const got = unlockedSet.has(aw.id);
          const col = tierColors[aw.tier];
          return (
            <div
              key={aw.id}
              className="card"
              style={{
                padding: '13px 14px',
                borderColor: got ? `${col}88` : 'rgba(148,163,184,0.16)',
                background: got ? `linear-gradient(145deg, rgba(15,23,42,0.9), ${col}18)` : 'rgba(15,23,42,0.52)',
                opacity: got ? 1 : 0.62,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '1.65rem', filter: got ? 'none' : 'grayscale(1)' }}>{aw.icon}</span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    padding: '2px 7px',
                    borderRadius: '99px',
                    color: got ? col : '#64748b',
                    border: `1px solid ${got ? `${col}66` : 'rgba(100,116,139,0.35)'}`,
                  }}
                >
                  {got ? `✓ ${aw.tier}` : <><Lock size={9} style={{ display: 'inline' }} /> {aw.tier}</>}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{aw.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px', lineHeight: 1.4 }}>
                {aw.description}
              </div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: '#38bdf8', marginTop: '6px' }}>
                +{aw.xpReward} XP Reward
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
