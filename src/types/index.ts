export type MistakeCause =
  | "careless"
  | "knowledge_gap"
  | "concept_confusion"
  | "method_error"
  | "calculation_error"
  | "misread";

export type MasteryLevel = "new" | "learning" | "familiar" | "mastered";

export interface Subject {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Chapter {
  id: string;
  subjectId: string;
  name: string;
  order: number;
}

export interface KnowledgePoint {
  id: string;
  chapterId: string;
  name: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  parentPointId: string | null;
}

export interface Annotation {
  id: string;
  mistakeId: string;
  paths: { x: number; y: number }[][];
  color: string;
  width: number;
}

export interface SolutionStep {
  id: string;
  mistakeId: string;
  order: number;
  content: string;
}

export interface MistakeKnowledgePoint {
  mistakeId: string;
  knowledgePointId: string;
}

export interface Mistake {
  id: string;
  imageUrl: string;
  ocrText: string;
  subjectId: string;
  chapterId: string;
  knowledgePointIds: string[];
  mistakeCause: MistakeCause;
  causeAnalysis: string;
  myAnswer: string;
  correctAnswer: string;
  solutionSteps: string[];
  difficulty: number;
  source: string;
  masteryLevel: MasteryLevel;
  reviewCount: number;
  consecutiveCorrect: number;
  nextReviewAt: string;
  lastReviewAt: string | null;
  createdAt: string;
  tags: string[];
}

export interface ReviewRecord {
  id: string;
  mistakeId: string;
  reviewedAt: string;
  selfAssessment: 1 | 2 | 3 | 4;
  masteryLevel: MasteryLevel;
  note: string;
}

export interface GeneratedQuestion {
  id: string;
  sourceMistakeId: string;
  content: string;
  imageUrl: string | null;
  options: string[] | null;
  answer: string;
  explanation: string;
  relatedKnowledgePointIds: string[];
  difficulty: number;
}

export interface ExamPaper {
  id: string;
  title: string;
  subjectId: string;
  createdAt: string;
  includeAnswers: boolean;
}

export interface ExamPaperQuestion {
  examPaperId: string;
  mistakeId: string;
  order: number;
  score: number;
}

export interface Achievement {
  id: string;
  type: "streak" | "milestone" | "mastery" | "improvement";
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  progress: number;
  target: number;
}
