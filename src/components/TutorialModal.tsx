import React from 'react';
import { BookOpen, Cpu, Infinity as InfinityIcon, Lightbulb, Play, X } from 'lucide-react';
import type { TopicInfo } from '../types/quiz';
import { VisualDiagram } from './VisualDiagram';

interface TutorialModalProps {
  topic: TopicInfo;
  questionCount?: number;
  inMatchMode?: boolean;
  onStartTrain?: (topicId: TopicInfo['id']) => void;
  onStartQuiz?: (topicId: TopicInfo['id']) => void;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  topic,
  questionCount,
  inMatchMode = false,
  onStartTrain,
  onStartQuiz,
  onClose,
}) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box animate-pop" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
          <div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: topic.accent, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen size={13} /> VISUAL TUTORIAL &amp; WORKED EXAMPLES · {topic.specs}
            </div>
            <h2 className="font-display" style={{ fontSize: '1.42rem', fontWeight: 800, marginTop: '3px' }}>
              {topic.icon} {topic.name}
            </h2>
            {inMatchMode && (
              <div className="font-mono" style={{ fontSize: '0.7rem', color: '#34d399', marginTop: '2px' }}>
                ⏸ Match timer paused while you study this tutorial!
              </div>
            )}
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

        <p style={{ fontSize: '0.9rem', color: '#e2e8f0', lineHeight: 1.56, marginBottom: '13px' }}>
          {topic.tutorialSummary}
        </p>

        {/* Key First-Principles Bullets */}
        <div style={{ background: 'rgba(15,23,42,0.78)', borderRadius: '13px', padding: '12px 15px', border: '1px solid rgba(148,163,184,0.2)', marginBottom: '13px' }}>
          <div className="font-mono" style={{ fontSize: '0.71rem', color: '#38bdf8', fontWeight: 700, marginBottom: '7px' }}>
            MUST-KNOW FIRST PRINCIPLES
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '7px' }}>
            {topic.tutorialBullets.map((b, i) => (
              <li key={i} style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.46, paddingLeft: '14px', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, color: topic.accent }}>▸</span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        {/* Concrete Worked Real-World Examples */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginBottom: '13px' }}>
          <div className="font-mono" style={{ fontSize: '0.71rem', color: '#34d399', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Cpu size={13} /> WORKED REAL-WORLD EXAMPLES
          </div>
          {topic.tutorialExamples.map((ex, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(16,185,129,0.09)',
                border: '1px solid rgba(16,185,129,0.32)',
                borderRadius: '12px',
                padding: '11px 13px',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#6ee7b7', marginBottom: '4px' }}>
                {ex.title}
              </div>
              <p style={{ fontSize: '0.82rem', color: '#e2e8f0', lineHeight: 1.48, marginBottom: '5px' }}>
                {ex.scenario}
              </p>
              <div className="font-mono" style={{ fontSize: '0.74rem', color: '#fde047' }}>
                ★ Takeaway: {ex.takeaway}
              </div>
            </div>
          ))}
        </div>

        {/* Everyday Analogy */}
        <div style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', borderRadius: '12px', padding: '11px 14px', marginBottom: '16px' }}>
          <div className="font-mono" style={{ fontSize: '0.7rem', color: '#fde047', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
            <Lightbulb size={13} /> INTUITIVE ANALOGY
          </div>
          <p style={{ fontSize: '0.84rem', color: '#fef3c7', lineHeight: 1.5 }}>{topic.tutorialAnalogy}</p>
        </div>

        <div style={{ display: 'flex', gap: '9px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {inMatchMode ? (
            <button onClick={onClose} className="btn btn-primary" style={{ width: '100%' }}>
              Resume Question →
            </button>
          ) : (
            <>
              <button onClick={onClose} className="btn btn-ghost">Close</button>
              {onStartTrain && (
                <button onClick={() => onStartTrain(topic.id)} className="btn btn-emerald">
                  <InfinityIcon size={15} /> Train Untimed (No Timer)
                </button>
              )}
              {onStartQuiz && (
                <button onClick={() => onStartQuiz(topic.id)} className="btn btn-primary">
                  <Play size={15} /> Timed Drill {questionCount ? `(${questionCount.toLocaleString()} Qs)` : ''}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
