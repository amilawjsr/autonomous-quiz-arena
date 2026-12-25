export type VisualDiagramType =
  | 'four-as-spectrum'
  | 'zero-x-self-x'
  | 'three-layers-refpoints'
  | 'closed-loop-ring'
  | 'l0-l5-dikw'
  | 'method2-barrel'
  | 'intent-diddo'
  | 'imf-raci'
  | 'rdf-turtle-graph'
  | 'tio-federation'
  | 'report-mirror'
  | 'registry-discovery';

export type QuestionAngle =
  | 'First Principles'
  | 'Real-World Scenario'
  | 'Visual Diagnosis'
  | 'Compare & Contrast'
  | 'Spot the Violation'
  | 'Math & Scoring'
  | 'Architecture Routing'
  | 'Spec Locator'
  | 'Reverse Recall'
  | 'TURTLE & Ontology';

export type GameMode =
  | 'duel'
  | 'blitz'
  | 'topic'
  | 'train'
  | 'sniper'
  | 'boss';

export type TopicId =
  | 'all'
  | 'foundations'
  | 'architecture'
  | 'loops-ai'
  | 'evaluation'
  | 'intent-core'
  | 'ontology-tio'
  | 'reporting-registry'
  | 'e2e-mastery';

export interface VisualDiagramProps {
  type: VisualDiagramType;
  highlight?: string;
  revealAnswer?: boolean;
  mathData?: {
    tasks: Array<{ code: string; weight: number; level: number }>;
    lBase: number;
    lExtra: number;
    method1: number;
    method2: number;
  };
}

export interface QuizQuestion {
  id: string;
  topicId: Exclude<TopicId, 'all'>;
  conceptKey: string;
  specRef: string;
  angle: QuestionAngle;
  difficulty: 1 | 2 | 3; // 1=Rookie, 2=Architect, 3=Grandmaster
  prompt: string;
  visualType: VisualDiagramType;
  visualHighlight?: string; // highlight shown in visual explanation (and safely masked in prompt if revealAnswer=false)
  visualMaskInPrompt?: boolean; // if true, prompt diagram hides the answer highlight until answered!
  mathData?: VisualDiagramProps['mathData'];
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  realWorldExample: string;
  analogy: string;
  memoryHook: string;
}

export interface TopicExample {
  title: string;
  scenario: string;
  takeaway: string;
}

export interface TopicInfo {
  id: Exclude<TopicId, 'all'>;
  name: string;
  shortName: string;
  specs: string;
  color: string;
  accent: string;
  icon: string;
  tagline: string;
  tutorialSummary: string;
  tutorialBullets: string[];
  tutorialDiagram: VisualDiagramType;
  tutorialAnalogy: string;
  tutorialExamples: TopicExample[];
}

export interface OpponentProfile {
  id: string;
  name: string;
  title: string;
  avatar: string;
  color: string;
  league: string;
  rating: number;
  accuracy: number; // 0.55 to 0.94
  avgTimeSec: number; // seconds to answer
  taunt: string;
  winQuote: string;
  loseQuote: string;
  bossOrder: number; // 1..8
  specialtyTopic: TopicId;
}

export interface AwardDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'diamond';
  xpReward: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  title: string;
  rating: number;
  wins: number;
  streak: number;
  isPlayer?: boolean;
}

export interface ConceptMemory {
  conceptKey: string;
  mastery: number; // 0..100
  correct: number;
  attempts: number;
  nextDueAt: number;
  lastSeenAt: number;
}

export interface PlayerStats {
  playerName: string;
  playerAvatar: string;
  rating: number; // Competitive ELO/Leaderboard points (starts 1000)
  xp: number;
  wins: number;
  losses: number;
  draws: number;
  duelsPlayed: number;
  blitzBestScore: number;
  currentStreak: number;
  bestStreak: number;
  fastestAnswerMs: number | null;
  totalAnswered: number;
  totalCorrect: number;
  uniqueQuestionsSeen: string[];
  bossesDefeated: string[];
  unlockedAwards: string[];
  conceptMemory: Record<string, ConceptMemory>;
  topicCorrect: Record<string, number>;
  topicAttempts: Record<string, number>;
  soundMuted: boolean;
  timerEnabled: boolean;
  timerSeconds: 15 | 30 | 45 | 60;
}
