import React from 'react';
import type { VisualDiagramProps } from '../types/quiz';

/**
 * Renders 12 crisp, color-coded, interactive SVG visual diagrams directly inside
 * quiz questions and visual explanations. When `revealAnswer` is false and the
 * question masks the highlight, target labels show "?" so the diagram teaches
 * visual thinking WITHOUT spoiling the answer, then lights up in full color on reveal!
 */
export const VisualDiagram: React.FC<VisualDiagramProps> = ({
  type,
  highlight = '',
  revealAnswer = true,
  mathData,
}) => {
  const hi = (key: string) =>
    revealAnswer && highlight.toLowerCase().includes(key.toLowerCase());
  const mask = !revealAnswer;

  switch (type) {
    // 1. 3-LAYER SPIRE & 9 REFERENCE POINTS (I1-I3, F1-F3, K1-K3)
    case 'three-layers-refpoints': {
      const rpBox = (code: string, x: number, y: number, col: string) => {
        const active = hi(code);
        const label = mask && highlight === code ? '?' : code;
        return (
          <g key={code}>
            <rect
              x={x - 18}
              y={y - 12}
              width={36}
              height={24}
              rx={7}
              fill={active ? col : 'rgba(15,23,42,0.92)'}
              stroke={active ? '#ffffff' : col}
              strokeWidth={active ? 2.4 : 1.5}
            />
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={active ? '#06101f' : col}
              fontFamily="JetBrains Mono, monospace"
            >
              {label}
            </text>
          </g>
        );
      };

      return (
        <svg viewBox="0 0 520 205" className="w-full h-auto" style={{ maxHeight: '195px', display: 'block', margin: '0 auto' }}>
          {/* Consumer box */}
          <rect x="132" y="6" width="160" height="26" rx="8" fill="rgba(250,204,21,0.14)" stroke="#facc15" strokeWidth="1.5" />
          <text x="212" y="23" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fef08a">AN CONSUMER / CUSTOMER</text>

          {/* 3 Operational Layers */}
          <rect x="108" y="54" width="208" height="32" rx="9" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="212" y="74" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#e0f2fe">3. BUSINESS OPERATIONS</text>

          <rect x="108" y="108" width="208" height="32" rx="9" fill="rgba(99,102,241,0.18)" stroke="#818cf8" strokeWidth="1.6" />
          <text x="212" y="128" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#e0e7ff">2. SERVICE OPERATIONS</text>

          <rect x="108" y="162" width="208" height="32" rx="9" fill="rgba(16,185,129,0.16)" stroke="#34d399" strokeWidth="1.6" />
          <text x="212" y="182" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#d1fae5">1. RESOURCE OPERATIONS</text>

          {/* Peer Federated AD column (Left) */}
          <rect x="8" y="54" width="54" height="140" rx="10" fill="rgba(168,85,247,0.12)" stroke="#a855f7" strokeDasharray="4 3" strokeWidth="1.4" />
          <text x="35" y="118" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d8b4fe">PEER</text>
          <text x="35" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d8b4fe">DOMAINS</text>

          {/* Offline K&I Platform (Right) */}
          <rect x="404" y="54" width="108" height="140" rx="10" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="458" y="114" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fde047">KNOWLEDGE</text>
          <text x="458" y="130" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fde047">&amp; AI (K&amp;I)</text>
          <text x="458" y="148" textAnchor="middle" fontSize="9" fill="#fcd34d">Data ↑ · Models ↓</text>

          {/* Lines */}
          <line x1="212" y1="32" x2="212" y2="54" stroke="#22d3ee" strokeWidth="2" />
          <line x1="212" y1="86" x2="212" y2="108" stroke="#22d3ee" strokeWidth="2" />
          <line x1="212" y1="140" x2="212" y2="162" stroke="#22d3ee" strokeWidth="2" />

          {[70, 124, 178].map((y) => (
            <React.Fragment key={y}>
              <line x1="62" y1={y} x2="108" y2={y} stroke="#c084fc" strokeWidth="2" />
              <line x1="316" y1={y} x2="404" y2={y} stroke="#f59e0b" strokeWidth="2" />
            </React.Fragment>
          ))}

          {/* 9 Reference Point Badges */}
          {rpBox('I1', 212, 43, '#22d3ee')}
          {rpBox('I2', 212, 97, '#22d3ee')}
          {rpBox('I3', 212, 151, '#22d3ee')}
          {rpBox('F1', 85, 70, '#c084fc')}
          {rpBox('F2', 85, 124, '#c084fc')}
          {rpBox('F3', 85, 178, '#c084fc')}
          {rpBox('K1', 360, 70, '#fbbf24')}
          {rpBox('K2', 360, 124, '#fbbf24')}
          {rpBox('K3', 360, 178, '#fbbf24')}
        </svg>
      );
    }

    // 2. THE 4 A's SPECTRUM (IG1230 §2.1)
    case 'four-as-spectrum': {
      const stages = [
        { k: 'Automatic', title: 'AUTOMATIC', sub: 'Fixed Rules ("Doing")', col: '#94a3b8', x: 16 },
        { k: 'Autonomic', title: 'AUTONOMIC', sub: 'Reflex ("Responding")', col: '#38bdf8', x: 184 },
        { k: 'Autonomous', title: 'AUTONOMOUS', sub: 'Learning ("Deciding")', col: '#10b981', x: 352 },
      ];
      return (
        <svg viewBox="0 0 520 142" style={{ width: '100%', maxHeight: '145px', display: 'block', margin: '0 auto' }}>
          <defs>
            <linearGradient id="specGrad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <rect x="20" y="106" width="480" height="10" rx="5" fill="url(#specGrad)" opacity="0.7" />
          <text x="260" y="133" textAnchor="middle" fontSize="10" fontWeight="700" fill="#cbd5e1" fontFamily="JetBrains Mono, monospace">
            SLIDER OF AUTONOMY (L0 → L5) · Delegate R, NEVER Legal Accountability (A)!
          </text>

          {stages.map((st, idx) => {
            const active = hi(st.k);
            const titleText = mask && highlight === st.k ? '???' : st.title;
            return (
              <g key={st.k}>
                <rect
                  x={st.x}
                  y={16}
                  width={152}
                  height={72}
                  rx={12}
                  fill={active ? `${st.col}33` : 'rgba(15,23,42,0.85)'}
                  stroke={active ? '#ffffff' : st.col}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <text x={st.x + 76} y={46} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={st.col}>
                  {titleText}
                </text>
                <text x={st.x + 76} y={68} textAnchor="middle" fontSize="10.5" fill="#e2e8f0">
                  {st.sub}
                </text>
                {idx < 2 && (
                  <text x={st.x + 160} y={56} fontSize="16" fontWeight="800" fill="#64748b">→</text>
                )}
              </g>
            );
          })}
        </svg>
      );
    }

    // 3. ZERO-X <-> SELF-X BRIDGE (IG1218)
    case 'zero-x-self-x': {
      const zxActive = hi('Zero-X');
      const sxActive = hi('Self-X');
      return (
        <svg viewBox="0 0 520 148" style={{ width: '100%', maxHeight: '150px', display: 'block', margin: '0 auto' }}>
          <rect x="14" y="16" width="218" height="114" rx="14" fill={zxActive ? 'rgba(56,189,248,0.25)' : 'rgba(15,23,42,0.85)'} stroke={zxActive ? '#fff' : '#38bdf8'} strokeWidth={zxActive ? 2.4 : 1.6} />
          <text x="123" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#38bdf8">CUSTOMER: ZERO-X</text>
          <text x="123" y="62" textAnchor="middle" fontSize="11" fill="#e2e8f0">• Zero-Wait (Real-time)</text>
          <text x="123" y="80" textAnchor="middle" fontSize="11" fill="#e2e8f0">• Zero-Touch (Automated)</text>
          <text x="123" y="98" textAnchor="middle" fontSize="11" fill="#e2e8f0">• Zero-Trouble (Self-healing)</text>
          <text x="123" y="116" textAnchor="middle" fontSize="11" fill="#e2e8f0">• Zero-Friction (Ecosystem)</text>

          <text x="260" y="78" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fbbf24">◄═►</text>

          <rect x="288" y="16" width="218" height="114" rx="14" fill={sxActive ? 'rgba(16,185,129,0.25)' : 'rgba(15,23,42,0.85)'} stroke={sxActive ? '#fff' : '#10b981'} strokeWidth={sxActive ? 2.4 : 1.6} />
          <text x="397" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#34d399">OPERATOR: SELF-X</text>
          <text x="397" y="66" textAnchor="middle" fontSize="11" fill="#e2e8f0">1. Self-Serving (Plan / Order)</text>
          <text x="397" y="88" textAnchor="middle" fontSize="11" fill="#e2e8f0">2. Self-Fulfilling (Organize)</text>
          <text x="397" y="110" textAnchor="middle" fontSize="11" fill="#e2e8f0">3. Self-Assuring (Heal / Opt)</text>
        </svg>
      );
    }

    // 4. CLOSED CONTROL LOOP (IG1230 §7)
    case 'closed-loop-ring': {
      const box = (name: string, x: number, y: number, col: string) => {
        const active = hi(name);
        return (
          <g key={name}>
            <rect x={x} y={y} width={118} height={38} rx={10} fill={active ? `${col}33` : 'rgba(15,23,42,0.9)'} stroke={active ? '#fff' : col} strokeWidth={active ? 2.4 : 1.6} />
            <text x={x + 59} y={y + 23} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={col}>
              {name.toUpperCase()}
            </text>
          </g>
        );
      };
      return (
        <svg viewBox="0 0 520 170" style={{ width: '100%', maxHeight: '165px', display: 'block', margin: '0 auto' }}>
          <ellipse cx="260" cy="88" rx="158" ry="56" fill="none" stroke="rgba(16,185,129,0.45)" strokeWidth="3" strokeDasharray="8 6" />
          {/* Cognitive Core */}
          <circle cx="260" cy="88" r="36" fill={hi('Cognitive') ? 'rgba(16,185,129,0.35)' : 'rgba(16,185,129,0.14)'} stroke="#34d399" strokeWidth="2" />
          <text x="260" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6ee7b7">COGNITIVE</text>
          <text x="260" y="98" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6ee7b7">AI + INTENT</text>

          {box('Awareness', 32, 69, '#38bdf8')}
          {box('Analysis', 201, 10, '#818cf8')}
          {box('Decision', 370, 69, '#f59e0b')}
          {box('Execution', 201, 126, '#10b981')}

          <text x="450" y="24" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fda4af">🛑 Human Intervention</text>
          <text x="72" y="24" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#67e8f9">🔗 Cooperative Sync</text>
        </svg>
      );
    }

    // 5. L0-L5 STAIRCASE + DIKW PYRAMID (IG1252)
    case 'l0-l5-dikw': {
      const lvls = [
        { k: 'L0', lbl: 'L0 Manual', d: 'Nothing', col: '#64748b', h: 24 },
        { k: 'L1', lbl: 'L1 Assist', d: 'What', col: '#94a3b8', h: 40 },
        { k: 'L2', lbl: 'L2 Partial', d: 'What+', col: '#38bdf8', h: 56 },
        { k: 'L3', lbl: 'L3 Cond.', d: 'How', col: '#818cf8', h: 74 },
        { k: 'L4', lbl: 'L4 High', d: 'Why', col: '#c084fc', h: 94 },
        { k: 'L5', lbl: 'L5 Full', d: 'All', col: '#fde047', h: 112 },
      ];
      return (
        <svg viewBox="0 0 520 162" style={{ width: '100%', maxHeight: '160px', display: 'block', margin: '0 auto' }}>
          {lvls.map((l, i) => {
            const x = 18 + i * 82;
            const y = 132 - l.h;
            const active = hi(l.k);
            const showK = mask && highlight === l.k ? '?' : l.k;
            return (
              <g key={l.k}>
                <rect x={x} y={y} width={72} height={l.h} rx={8} fill={active ? l.col : `${l.col}38`} stroke={active ? '#fff' : l.col} strokeWidth={active ? 2.4 : 1.4} />
                <text x={x + 36} y={y + 18} textAnchor="middle" fontSize="11" fontWeight="800" fill={active ? '#06101f' : '#f8fafc'}>
                  {showK}
                </text>
                <text x={x + 36} y={148} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={l.col}>
                  {l.d}
                </text>
              </g>
            );
          })}
          <text x="260" y="14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#c4b5fd" fontFamily="JetBrains Mono, monospace">
            DIKW COGNITIVE LADDER: People (P) ──► System (S)
          </text>
        </svg>
      );
    }

    // 6. IG1252 SCORING METHOD 2 BARREL / BOTTLENECK CHART!
    case 'method2-barrel': {
      const sample = mathData ?? {
        tasks: [
          { code: 'A1', weight: 10, level: 3 },
          { code: 'B1', weight: 20, level: 4 },
          { code: 'B2', weight: 15, level: 4 },
          { code: 'C1', weight: 10, level: 4 },
          { code: 'C2', weight: 10, level: 3 },
          { code: 'D1', weight: 15, level: 2 },
          { code: 'E1', weight: 10, level: 4 },
          { code: 'E2', weight: 10, level: 4 },
        ],
        lBase: 2,
        lExtra: 0.85,
        method1: 3.5,
        method2: 2.85,
      };
      const floorY = 136 - sample.lBase * 22;
      return (
        <svg viewBox="0 0 520 172" style={{ width: '100%', maxHeight: '170px', display: 'block', margin: '0 auto' }}>
          {/* Grid lines L1..L5 */}
          {[1, 2, 3, 4, 5].map((lv) => {
            const y = 136 - lv * 22;
            return (
              <g key={lv}>
                <line x1="36" y1={y} x2="500" y2={y} stroke="rgba(148,163,184,0.16)" strokeWidth="1" />
                <text x="22" y={y + 4} textAnchor="middle" fontSize="9.5" fill="#94a3b8" fontFamily="JetBrains Mono, monospace">L{lv}</text>
              </g>
            );
          })}

          {/* Task Bars */}
          {sample.tasks.map((t, i) => {
            const x = 48 + i * 56;
            const h = t.level * 22;
            const y = 136 - h;
            const isBottleneck = t.level === sample.lBase;
            const barCol = isBottleneck && revealAnswer ? '#f43f5e' : t.level >= sample.lBase + 1 ? '#10b981' : '#38bdf8';
            return (
              <g key={t.code}>
                <rect x={x} y={y} width={40} height={h} rx={6} fill={`${barCol}66`} stroke={barCol} strokeWidth="1.8" />
                <text x={x + 20} y={y - 4} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#f8fafc">L{t.level}</text>
                <text x={x + 20} y={150} textAnchor="middle" fontSize="10" fontWeight="700" fill={isBottleneck && revealAnswer ? '#fda4af' : '#cbd5e1'} fontFamily="JetBrains Mono, monospace">
                  {t.code}
                </text>
                <text x={x + 20} y={163} textAnchor="middle" fontSize="8.5" fill="#94a3b8">{t.weight}%</text>
              </g>
            );
          })}

          {/* L_base Bottleneck Dashed Line (shown cleanly when revealed) */}
          {revealAnswer && (
            <>
              <line x1="36" y1={floorY} x2="502" y2={floorY} stroke="#f43f5e" strokeWidth="2.2" strokeDasharray="6 4" />
              <text x="268" y="14" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fde047" fontFamily="JetBrains Mono, monospace">
                L_base = {sample.lBase} | L_extra = {sample.lExtra.toFixed(2)} → Method 2 = L {sample.method2.toFixed(2)} (Method 1 = L {sample.method1.toFixed(2)})
              </text>
            </>
          )}
          {!revealAnswer && (
            <text x="268" y="14" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#a5b4fc" fontFamily="JetBrains Mono, monospace">
              IG1252 TASK AUTONOMY PROFILE — Spot the Lowest Plank (L_base)!
            </text>
          )}
        </svg>
      );
    }

    // 7. INTENT 5-PHASE DIDDO LIFECYCLE (IG1253 §8)
    case 'intent-diddo': {
      const steps = [
        { k: 'Detection', n: '1. Detect', col: '#38bdf8', x: 14 },
        { k: 'Investigation', n: '2. Investig.', col: '#818cf8', x: 114 },
        { k: 'Definition', n: '3. Define', col: '#c084fc', x: 214 },
        { k: 'Distribution', n: '4. Distrib.', col: '#f59e0b', x: 314 },
        { k: 'Operation', n: '5. Operate', col: '#10b981', x: 414 },
      ];
      return (
        <svg viewBox="0 0 520 128" style={{ width: '100%', maxHeight: '132px', display: 'block', margin: '0 auto' }}>
          {steps.map((s, i) => {
            const active = hi(s.k);
            const label = mask && highlight === s.k ? `${i + 1}. ???` : s.n;
            return (
              <g key={s.k}>
                <rect x={s.x} y={24} width={90} height={50} rx={11} fill={active ? `${s.col}38` : 'rgba(15,23,42,0.9)'} stroke={active ? '#fff' : s.col} strokeWidth={active ? 2.4 : 1.6} />
                <text x={s.x + 45} y={53} textAnchor="middle" fontSize="11" fontWeight="800" fill={s.col}>{label}</text>
                {i < 4 && <text x={s.x + 93} y={54} fontSize="13" fontWeight="800" fill="#94a3b8">→</text>}
              </g>
            );
          })}
          {/* Feedback loop arrow */}
          <path d="M 459 76 Q 260 116 59 76" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" />
          <text x="260" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6ee7b7" fontFamily="JetBrains Mono, monospace">
            ◄── Mirrored Intent Reports trigger next Detection phase (DIDDO Cycle) ──
          </text>
        </svg>
      );
    }

    // 8. IMF OWNER vs HANDLER + RACI LEGAL ACCOUNTABILITY
    case 'imf-raci': {
      return (
        <svg viewBox="0 0 520 142" style={{ width: '100%', maxHeight: '145px', display: 'block', margin: '0 auto' }}>
          <rect x="18" y="20" width="176" height="82" rx="12" fill={hi('Owner') ? 'rgba(217,70,239,0.28)' : 'rgba(15,23,42,0.88)'} stroke={hi('Owner') ? '#fff' : '#e879f9'} strokeWidth="1.8" />
          <text x="106" y="44" textAnchor="middle" fontSize="12" fontWeight="800" fill="#f0abfc">1 INTENT OWNER</text>
          <text x="106" y="65" textAnchor="middle" fontSize="10.5" fill="#e2e8f0">Creates · Modifies · Deletes</text>
          <text x="106" y="84" textAnchor="middle" fontSize="10" fill="#fde047">Human = Legal Accountable (A)</text>

          <line x1="194" y1="48" x2="326" y2="48" stroke="#38bdf8" strokeWidth="2.4" />
          <text x="260" y="41" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#38bdf8">Intent (TMF921) ──►</text>
          <line x1="194" y1="78" x2="326" y2="78" stroke="#34d399" strokeWidth="2.4" strokeDasharray="5 3" />
          <text x="260" y="94" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#34d399">◄── Mirrored Report</text>

          <rect x="326" y="20" width="176" height="82" rx="12" fill={hi('Handler') ? 'rgba(14,165,233,0.28)' : 'rgba(15,23,42,0.88)'} stroke={hi('Handler') ? '#fff' : '#38bdf8'} strokeWidth="1.8" />
          <text x="414" y="44" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7dd3fc">1 INTENT HANDLER</text>
          <text x="414" y="65" textAnchor="middle" fontSize="10.5" fill="#e2e8f0">Accepts / Rejects / Operates</text>
          <text x="414" y="84" textAnchor="middle" fontSize="10" fill="#fda4af">NEVER Edits Intent! (R only)</text>

          <text x="260" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fde047" fontFamily="JetBrains Mono, monospace">
            1 Intent Object = Exactly 1 Owner + 1 Handler | Delegate R, NEVER Legal A!
          </text>
        </svg>
      );
    }

    // 9. RDF TRIPLE & TURTLE GRAPH (IG1253A)
    case 'rdf-turtle-graph': {
      return (
        <svg viewBox="0 0 520 148" style={{ width: '100%', maxHeight: '148px', display: 'block', margin: '0 auto' }}>
          <rect x="18" y="34" width="128" height="44" rx="22" fill="rgba(20,184,166,0.2)" stroke="#2dd4bf" strokeWidth="1.8" />
          <text x="82" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5eead4">ex:Intent1</text>
          <text x="82" y="68" textAnchor="middle" fontSize="9" fill="#cbd5e1">a icm:Intent (Subject)</text>

          <line x1="146" y1="56" x2="232" y2="56" stroke="#fbbf24" strokeWidth="2.2" />
          <text x="189" y="47" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fde047">Predicate →</text>

          <rect x="232" y="14" width="268" height="38" rx="10" fill={hi('Expectation') ? 'rgba(16,185,129,0.28)' : 'rgba(15,23,42,0.88)'} stroke="#34d399" strokeWidth="1.7" />
          <text x="366" y="37" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6ee7b7">icm:Expectation (BINDING — Can Violate!)</text>

          <line x1="146" y1="64" x2="232" y2="96" stroke="#c084fc" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="232" y="76" width="268" height="38" rx="10" fill={hi('Context') ? 'rgba(168,85,247,0.28)' : 'rgba(15,23,42,0.88)'} stroke="#c084fc" strokeWidth="1.7" />
          <text x="366" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e9d5ff">icm:Context (NON-BINDING Hint Only)</text>

          <text x="260" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5eead4" fontFamily="JetBrains Mono, monospace">
            TURTLE: `;` same Subject (Predicate List) · `,` same S+P (Object List) · `.` end
          </text>
        </svg>
      );
    }

    // 10. TIO v3.6.0 MODEL FEDERATION STACK (TR292)
    case 'tio-federation': {
      return (
        <svg viewBox="0 0 520 154" style={{ width: '100%', maxHeight: '155px', display: 'block', margin: '0 auto' }}>
          <rect x="34" y="12" width="452" height="36" rx="10" fill={hi('Extension') ? 'rgba(168,85,247,0.28)' : 'rgba(168,85,247,0.14)'} stroke="#c084fc" strokeWidth="1.6" strokeDasharray="5 3" />
          <text x="260" y="34" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#e9d5ff">
            OPTIONAL EXTENSION MODELS (TR291x · 3GPP · ETSI · Operator Custom)
          </text>

          <rect x="34" y="58" width="452" height="38" rx="10" fill={hi('icm') || hi('Common') ? 'rgba(20,184,166,0.3)' : 'rgba(20,184,166,0.16)'} stroke="#2dd4bf" strokeWidth="2.2" />
          <text x="260" y="81" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5eead4">
            ★ MANDATORY INTENT COMMON MODEL — TR290x (`icm:`) ★
          </text>

          <rect x="34" y="106" width="452" height="36" rx="10" fill={hi('imo') ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.14)'} stroke="#38bdf8" strokeWidth="1.6" />
          <text x="260" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#bae6fd">
            BASE ONTOLOGY (TR292x `imo:`) + `log:` · `quan:` · `set:` · `fun:` · `met:` · `t:`
          </text>
        </svg>
      );
    }

    // 11. TR290B INTENT REPORT STRUCTURAL MIRROR
    case 'report-mirror': {
      return (
        <svg viewBox="0 0 520 150" style={{ width: '100%', maxHeight: '150px', display: 'block', margin: '0 auto' }}>
          <rect x="16" y="16" width="204" height="106" rx="12" fill="rgba(56,189,248,0.13)" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="118" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7dd3fc">INTENT (WHAT)</text>
          <text x="118" y="60" textAnchor="middle" fontSize="10.5" fill="#e2e8f0">• icm:Intent</text>
          <text x="118" y="79" textAnchor="middle" fontSize="10.5" fill="#e2e8f0">• icm:Expectation</text>
          <text x="118" y="98" textAnchor="middle" fontSize="10.5" fill="#e2e8f0">• log:Condition</text>

          <text x="260" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fde047">icm:about</text>
          <text x="260" y="82" textAnchor="middle" fontSize="16" fontWeight="800" fill="#fde047">◄═🪞═►</text>

          <rect x="300" y="16" width="204" height="106" rx="12" fill="rgba(244,63,94,0.14)" stroke="#fb7185" strokeWidth="1.6" />
          <text x="402" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fda4af">INTENT REPORT (TR290B)</text>
          <text x="402" y="59" textAnchor="middle" fontSize="10.5" fill="#fef08a">• icm:result (true / false)</text>
          <text x="402" y="78" textAnchor="middle" fontSize="10.5" fill="#e2e8f0">• icm:Reason (WHY!)</text>
          <text x="402" y="97" textAnchor="middle" fontSize="10.5" fill="#6ee7b7">• TargetRep + met: Obs</text>

          <text x="260" y="140" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#cbd5e1" fontFamily="JetBrains Mono, monospace">
            Sequence # (1,2,3...) + `icm:reportGenerated` (`t:Instant` OWL Time)
          </text>
        </svg>
      );
    }

    // 12. IG1253D REGISTRY & CAPABILITY PROFILE DISCOVERY
    case 'registry-discovery': {
      return (
        <svg viewBox="0 0 520 148" style={{ width: '100%', maxHeight: '148px', display: 'block', margin: '0 auto' }}>
          <rect x="16" y="32" width="136" height="66" rx="12" fill="rgba(16,185,129,0.16)" stroke="#34d399" strokeWidth="1.6" />
          <text x="84" y="59" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6ee7b7">INTENT HANDLER</text>
          <text x="84" y="78" textAnchor="middle" fontSize="9.5" fill="#d1fae5">Publishes Profile</text>

          <line x1="152" y1="65" x2="196" y2="65" stroke="#34d399" strokeWidth="2.2" />
          <text x="174" y="56" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6ee7b7">Register →</text>

          <rect x="196" y="18" width="128" height="94" rx="12" fill={hi('Registry') || hi('Profile') ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.15)'} stroke="#38bdf8" strokeWidth="2" />
          <text x="260" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7dd3fc">INTENT MANAGER</text>
          <text x="260" y="57" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7dd3fc">REGISTRY</text>
          <text x="260" y="78" textAnchor="middle" fontSize="9" fill="#e2e8f0">Address · Scope · Role</text>
          <text x="260" y="93" textAnchor="middle" fontSize="9" fill="#fde047">Notation · Procs · Models</text>

          <line x1="324" y1="65" x2="368" y2="65" stroke="#c084fc" strokeWidth="2.2" />
          <text x="346" y="56" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e9d5ff">◄ Query</text>

          <rect x="368" y="32" width="136" height="66" rx="12" fill="rgba(217,70,239,0.16)" stroke="#e879f9" strokeWidth="1.6" />
          <text x="436" y="59" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#f0abfc">INTENT OWNER</text>
          <text x="436" y="78" textAnchor="middle" fontSize="9.5" fill="#fae8ff">Phase 2 Investigation</text>

          <text x="260" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7dd3fc" fontFamily="JetBrains Mono, monospace">
            IG1253D: Zero hard-coding! Match Scope + Supported TIO Models dynamically!
          </text>
        </svg>
      );
    }
  }
};
