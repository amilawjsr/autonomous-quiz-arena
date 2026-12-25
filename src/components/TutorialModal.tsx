import React from 'react';
import { BookOpen, Lightbulb, Play, X } from 'lucide-react';
import type { TopicInfo } from '../types/quiz';
import { VisualDiagram } from './VisualDiagram';

interface TutorialModalProps {
  topic: TopicInfo;
  questionCount: number;
  onStartQuiz: (topicId: TopicInfo['id']) => void;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  topic,
  questionCount,
  onStartQuiz,
  onClose,
}) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box animate-pop" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
          <div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: topic.accent, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen size={13} /> VISUAL TUTORIAL PRIMER · {topic.specs}
            </div>
            <h2 className="font-display" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '3px' }}>
              {topic.icon} {topic.name}
            </h2>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '7px' }} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Visual Architecture Diagram */}
        <div
          style={{
            background: 'rgba(7,11,24,0.85)',
            border: `1px solid ${topic.color}55`,
            borderRadius: '14px',
            padding: '12px',
            marginBottom: '14px',
          }}
        >
          <VisualDiagram type={topic.tutorialDiagram} highlight="All" revealAnswer={true} />
        </div>

        <p style={{ fontSize: '0.92rem', color: '#e2e8f0', lineHeight: 1.58, marginBottom: '14px' }}>
          {topic.tutorialSummary}
        </p>

        {/* Key First-Principles Bullets */}
        <div style={{ background: 'rgba(15,23,42,0.78)', borderRadius: '13px', padding: '13px 15px', border: '1px solid rgba(148,163,184,0.2)', marginBottom: '14px' }}>
          <div className="font-mono" style={{ fontSize: '0.71rem', color: '#38bdf8', fontWeight: 700, marginBottom: '8px' }}>
            MUST-KNOW FIRST PRINCIPLES
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {topic.tutorialBullets.map((b, i) => (
              <li key={i} style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.48, paddingLeft: '14px', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, color: topic.accent }}>▸</span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        {/* Everyday Analogy */}
        <div style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', borderRadius: '12px', padding: '11px 14px', marginBottom: '16px' }}>
          <div className="font-mono" style={{ fontSize: '0.7rem', color: '#fde047', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
            <Lightbulb size={13} /> INTUITIVE ANALOGY
          </div>
          <p style={{ fontSize: '0.85rem', color: '#fef3c7', lineHeight: 1.5 }}>{topic.tutorialAnalogy}</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button onClick={onClose} className="btn btn-ghost">Close Tutorial</button>
          <button onClick={() => onStartQuiz(topic.id)} className="btn btn-primary">
            <Play size={16} /> Drill This Topic ({questionCount.toLocaleString()} Questions)
          </button>
        </div>
      </div>
    </div>
  );
};
