export enum SubjectId {
  OVERVIEW = 'overview',
  SCIENCE = 'science',
  ENGLISH = 'english',
  MATH = 'math',
  LUGHATI = 'lughati',
}

export enum SciencePrintMode {
  FULL = 'full',
  QUESTIONS = 'questions',
  CURRENT = 'current',
}

export interface ScienceQuestion {
  id: number;
  region: string;
  q: string;
  options: string[];
  answer: number;
}

export interface ScienceCorrectionCard {
  wrong: string;
  highlight: string;
  right: string;
  region: string;
}

export interface ScienceComparisonRow {
  label: string;
  colA: string;
  colB?: string;
  colSpanBoth?: string;
  mono?: boolean;
}

export interface ScienceComparisonTable {
  id: number;
  title: string;
  headerA: string;
  headerB: string;
  rows: ScienceComparisonRow[];
  fullWidth?: boolean;
}

export interface EngMCQ {
  id: string;
  source?: string;
  q: string;
  options: string[];
  answer: number;
  exp?: string;
}

export interface EngMatchPair {
  word: string;
  def: string;
}

export interface EngMatchSet {
  title: string;
  pairs: EngMatchPair[];
}

export interface EngReadingQuestion {
  type: 'mcq' | 'tf';
  q: string;
  options?: string[];
  answer: number | boolean;
}

export interface EngReadingPassage {
  id: string;
  region: string;
  title: string;
  text: string;
  questions: EngReadingQuestion[];
}

export interface EngCompositionTopic {
  id: string;
  region: string;
  title: string;
  prompt: string;
  words: string[];
  minWords: number;
}

export interface EngCentralExam {
  id: string;
  region: string;
  readingId: string;
  grammarIds: string[];
  vocabIds: string[];
  orthoIds: string[];
}

export interface MathQuestion {
  id: string;
  type: 'mcq' | 'tf';
  prompt: string;
  options?: string[];
  answer: string;
  modelNote: string;
}

export interface MathExam {
  id: string;
  region: string;
  title: string;
  pages: string;
  duration: string;
  totalScore: number;
  notes: string;
  questions: MathQuestion[];
}

export interface LughatiMCQ {
  q: string;
  options: string[];
  answer: number;
}

export interface LughatiTF {
  q: string;
  answer: boolean;
}

export interface LughatiEssay {
  q: string;
  answer: string;
}

export interface LughatiSection {
  heading: string;
  score: string;
  passage?: string;
  mcq?: LughatiMCQ[];
  tf?: LughatiTF[];
  essays?: LughatiEssay[];
}

export interface LughatiExam {
  id: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  duration: string;
  totalScore: string;
  date: string;
  sections: LughatiSection[];
}

export interface PortalProgress {
  scienceAnswers: Record<number, number>;
  englishCompletedExams: Record<string, number>;
  englishAnsweredCount: number;
  mathAnswers: Record<string, string>;
  lughatiAnswers: Record<string, number | boolean>;
  darkMode: boolean;
  fontScale: number;
}
