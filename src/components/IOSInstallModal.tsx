import React, { useState } from 'react';
import { Check, RotateCcw, Share, Smartphone, X } from 'lucide-react';
import type { PlayerStats } from '../types/quiz';

interface IOSInstallModalProps {
  stats: PlayerStats;
  onUpdateProfile: (name: string, avatar: string) => void;
  onReset: () => void;
  onClose: () => void;
}

const AVATARS = ['🚀', '🧠', '⚡', '🛰️', '🛡️', '🦊', '👑', '🌐', '🎯', '🔥'];

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({
  stats,
  onUpdateProfile,
  onReset,
  onClose,
}) => {
  const [name, setName] = useState(stats.playerName);
  const [avatar, setAvatar] = useState(stats.playerAvatar);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = () => {
    onUpdateProfile(name.trim() || 'Architect', avatar);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box animate-pop" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Smartphone size={13} /> INSTALL ON iPHONE / iPAD & PROFILE
            </div>
            <h2 className="font-display" style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              Install QuizAN as an iOS App
            </h2>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '7px' }} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* 3-Step iOS Standalone Install Card */}
        <div style={{ background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(56,189,248,0.4)', borderRadius: '14px', padding: '14px 16px', marginBottom: '16px' }}>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '8px', color: '#e0f2fe' }}>
            No App Store or Xcode needed — installs fullscreen with offline support in 10 seconds:
          </div>
          <ol style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.5 }}>
            <li>
              Open <strong style={{ color: '#7dd3fc' }}>https://amilawjsr.github.io/autonomous-quiz-arena/</strong> in <strong>Safari</strong> on your iPhone or iPad.
            </li>
            <li>
              Tap the <strong style={{ color: '#fde047' }}><Share size={13} style={{ display: 'inline' }} /> Share</strong> button at the bottom of Safari.
            </li>
            <li>
              Scroll down and tap <strong>"Add to Home Screen"</strong> → tap <strong>Add</strong>. Launch <strong>QuizAN</strong> from your Home Screen like a native iOS app (works offline too!).
            </li>
          </ol>
        </div>

        {/* Profile Customization */}
        <div style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(148,163,184,0.22)', borderRadius: '14px', padding: '14px 16px', marginBottom: '16px' }}>
          <div className="font-mono" style={{ fontSize: '0.72rem', color: '#c084fc', fontWeight: 700, marginBottom: '10px' }}>
            YOUR ARENA PROFILE (LEADERBOARD IDENTITY)
          </div>

          <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '5px' }}>
            Display Name
          </label>
          <input
            type="text"
            maxLength={22}
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '10px',
              background: '#070b1a',
              border: '1px solid rgba(148,163,184,0.32)',
              color: '#f8fafc',
              fontSize: '0.92rem',
              marginBottom: '12px',
              outline: 'none',
            }}
          />

          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px' }}>Choose Avatar</div>
          <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', marginBottom: '12px' }}>
            {AVATARS.map((av) => (
              <button
                key={av}
                onClick={() => setAvatar(av)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  fontSize: '1.3rem',
                  cursor: 'pointer',
                  background: avatar === av ? 'rgba(34,211,238,0.24)' : 'rgba(30,41,59,0.7)',
                  border: `1.5px solid ${avatar === av ? '#22d3ee' : 'rgba(148,163,184,0.22)'}`,
                }}
              >
                {av}
              </button>
            ))}
          </div>

          <button onClick={handleSave} className="btn btn-emerald" style={{ width: '100%' }}>
            {saved ? <><Check size={16} /> Profile Saved!</> : 'Save Arena Profile'}
          </button>
        </div>

        {/* Reset Save */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="btn btn-ghost" style={{ fontSize: '0.78rem', color: '#fda4af' }}>
              <RotateCcw size={14} /> Reset Progress
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#fda4af' }}>Reset rating & awards?</span>
              <button
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="btn btn-rose"
                style={{ padding: '5px 10px', fontSize: '0.76rem' }}
              >
                Confirm Reset
              </button>
              <button onClick={() => setConfirmReset(false)} className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: '0.76rem' }}>
                Cancel
              </button>
            </div>
          )}
          <button onClick={onClose} className="btn btn-primary">Done</button>
        </div>
      </div>
    </div>
  );
};
