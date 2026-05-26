import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/db";
import { seedDatabase } from "@/db/seed";
import type {
  Mistake,
  Subject,
  Chapter,
  KnowledgePoint,
  Achievement,
  ReviewRecord,
  ExamPaper,
  ExamPaperQuestion,
  GeneratedQuestion,
} from "@/types";
import { calculateNextReview, getTodayReviews, getWeakKnowledgePoints, getMasteryStats } from "@/utils/spacedRepetition";

interface AppState {
  mistakes: Mistake[];
  subjects: Subject[];
  chapters: Chapter[];
  knowledgePoints: KnowledgePoint[];
  achievements: Achievement[];
  reviewRecords: ReviewRecord[];
  examPapers: ExamPaper[];
  examPaperQuestions: ExamPaperQuestion[];
  generatedQuestions: GeneratedQuestion[];
  currentSubjectId: string | null;
  isLoading: boolean;
  isInitialized: boolean;
}

interface AppActions {
  initialize: () => Promise<void>;
  addMistake: (mistake: Omit<Mistake, "id" | "reviewCount" | "consecutiveCorrect" | "nextReviewAt" | "lastReviewAt" | "createdAt">) => Promise<Mistake>;
  updateMistake: (id: string, updates: Partial<Mistake>) => Promise<void>;
  deleteMistake: (id: string) => Promise<void>;
  addReviewRecord: (mistakeId: string, selfAssessment: 1 | 2 | 3 | 4, note: string) => Promise<void>;
  generateQuestion: (mistakeId: string) => Promise<GeneratedQuestion>;
  createExamPaper: (title: string, subjectId: string, questionMistakeIds: string[], includeAnswers: boolean) => Promise<ExamPaper>;
  toggleAchievement: (id: string, progress: number) => Promise<void>;
  setCurrentSubjectId: (subjectId: string | null) => void;
  getMistakesBySubject: (subjectId: string) => Mistake[];
  getMistakesByKnowledgePoint: (knowledgePointId: string) => Mistake[];
  getWeakPoints: (topN?: number) => { knowledgePointId: string; name: string; mistakeCount: number; avgMastery: number }[];
  getTodayReviewList: () => Mistake[];
  getStats: () => { total: number; new: number; learning: number; familiar: number; mastered: number };
}

export const useAppStore = create<AppState & AppActions>((set, get) => ({
  mistakes: [],
  subjects: [],
  chapters: [],
  knowledgePoints: [],
  achievements: [],
  reviewRecords: [],
  examPapers: [],
  examPaperQuestions: [],
  generatedQuestions: [],
  currentSubjectId: null,
  isLoading: false,
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) return;
    set({ isLoading: true });

    try {
      await seedDatabase();

      const [subjects, chapters, knowledgePoints, mistakes, achievements, reviewRecords, examPapers, examPaperQuestions, generatedQuestions] = await Promise.all([
        db.subjects.toArray(),
        db.chapters.toArray(),
        db.knowledgePoints.toArray(),
        db.mistakes.toArray(),
        db.achievements.toArray(),
        db.reviewRecords.toArray(),
        db.examPapers.toArray(),
        db.examPaperQuestions.toArray(),
        db.generatedQuestions.toArray(),
      ]);

      set({
        subjects,
        chapters,
        knowledgePoints,
        mistakes,
        achievements,
        reviewRecords,
        examPapers,
        examPaperQuestions,
        generatedQuestions,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      console.error("初始化数据失败:", error);
      try {
        await db.delete();
        await seedDatabase();
        const [subjects, chapters, knowledgePoints, mistakes, achievements, reviewRecords, examPapers, examPaperQuestions, generatedQuestions] = await Promise.all([
          db.subjects.toArray(),
          db.chapters.toArray(),
          db.knowledgePoints.toArray(),
          db.mistakes.toArray(),
          db.achievements.toArray(),
          db.reviewRecords.toArray(),
          db.examPapers.toArray(),
          db.examPaperQuestions.toArray(),
          db.generatedQuestions.toArray(),
        ]);
        set({
          subjects,
          chapters,
          knowledgePoints,
          mistakes,
          achievements,
          reviewRecords,
          examPapers,
          examPaperQuestions,
          generatedQuestions,
          isLoading: false,
          isInitialized: true,
        });
      } catch (retryError) {
        console.error("重试初始化失败:", retryError);
        set({ isLoading: false });
      }
    }
  },

  addMistake: async (mistakeData) => {
    const now = new Date().toISOString();
    const mistake: Mistake = {
      ...mistakeData,
      id: uuidv4(),
      reviewCount: 0,
      consecutiveCorrect: 0,
      nextReviewAt: now,
      lastReviewAt: null,
      createdAt: now,
    };

    await db.mistakes.add(mistake);

    if (mistake.knowledgePointIds.length > 0) {
      const mkps = mistake.knowledgePointIds.map((kpId) => ({
        mistakeId: mistake.id,
        knowledgePointId: kpId,
      }));
      await db.mistakeKnowledgePoints.bulkAdd(mkps);
    }

    if (mistake.solutionSteps.length > 0) {
      const steps = mistake.solutionSteps.map((content, index) => ({
        id: uuidv4(),
        mistakeId: mistake.id,
        order: index + 1,
        content,
      }));
      await db.solutionSteps.bulkAdd(steps);
    }

    set((state) => ({ mistakes: [...state.mistakes, mistake] }));
    return mistake;
  },

  updateMistake: async (id, updates) => {
    await db.mistakes.update(id, updates);
    set((state) => ({
      mistakes: state.mistakes.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }));
  },

  deleteMistake: async (id) => {
    await db.transaction(
      "rw",
      [db.mistakes, db.mistakeKnowledgePoints, db.solutionSteps, db.annotations, db.reviewRecords, db.generatedQuestions],
      async () => {
        await db.mistakes.delete(id);
        await db.mistakeKnowledgePoints.where("mistakeId").equals(id).delete();
        await db.solutionSteps.where("mistakeId").equals(id).delete();
        await db.annotations.where("mistakeId").equals(id).delete();
        await db.reviewRecords.where("mistakeId").equals(id).delete();
        await db.generatedQuestions.where("sourceMistakeId").equals(id).delete();
      }
    );
    set((state) => ({
      mistakes: state.mistakes.filter((m) => m.id !== id),
      reviewRecords: state.reviewRecords.filter((r) => r.mistakeId !== id),
      generatedQuestions: state.generatedQuestions.filter((g) => g.sourceMistakeId !== id),
    }));
  },

  addReviewRecord: async (mistakeId, selfAssessment, note) => {
    const mistake = get().mistakes.find((m) => m.id === mistakeId);
    if (!mistake) return;

    const result = calculateNextReview(mistake, selfAssessment);

    const reviewRecord: ReviewRecord = {
      id: uuidv4(),
      mistakeId,
      reviewedAt: new Date().toISOString(),
      selfAssessment,
      masteryLevel: result.masteryLevel,
      note,
    };

    await db.reviewRecords.add(reviewRecord);

    const updatedMistake = {
      masteryLevel: result.masteryLevel,
      reviewCount: result.reviewCount,
      consecutiveCorrect: result.consecutiveCorrect,
      nextReviewAt: result.nextReviewAt,
      lastReviewAt: new Date().toISOString(),
    };
    await db.mistakes.update(mistakeId, updatedMistake);

    set((state) => ({
      reviewRecords: [...state.reviewRecords, reviewRecord],
      mistakes: state.mistakes.map((m) =>
        m.id === mistakeId ? { ...m, ...updatedMistake } : m
      ),
    }));
  },

  generateQuestion: async (mistakeId) => {
    const { generateSimilarQuestion } = await import("@/services/aiService");
    const mistake = get().mistakes.find((m) => m.id === mistakeId);
    if (!mistake) throw new Error("错题不存在");

    const question = await generateSimilarQuestion(mistake);
    await db.generatedQuestions.add(question);

    set((state) => ({
      generatedQuestions: [...state.generatedQuestions, question],
    }));

    return question;
  },

  createExamPaper: async (title, subjectId, questionMistakeIds, includeAnswers) => {
    const examPaper: ExamPaper = {
      id: uuidv4(),
      title,
      subjectId,
      createdAt: new Date().toISOString(),
      includeAnswers,
    };

    const questions: ExamPaperQuestion[] = questionMistakeIds.map((mistakeId, index) => ({
      examPaperId: examPaper.id,
      mistakeId,
      order: index + 1,
      score: 10,
    }));

    await db.transaction("rw", [db.examPapers, db.examPaperQuestions], async () => {
      await db.examPapers.add(examPaper);
      await db.examPaperQuestions.bulkAdd(questions);
    });

    set((state) => ({
      examPapers: [...state.examPapers, examPaper],
      examPaperQuestions: [...state.examPaperQuestions, ...questions],
    }));

    return examPaper;
  },

  toggleAchievement: async (id, progress) => {
    const achievement = get().achievements.find((a) => a.id === id);
    if (!achievement) return;

    const updates: Partial<Achievement> = { progress };
    if (progress >= achievement.target && !achievement.unlockedAt) {
      updates.unlockedAt = new Date().toISOString();
    }

    await db.achievements.update(id, updates);
    set((state) => ({
      achievements: state.achievements.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
    }));
  },

  setCurrentSubjectId: (subjectId) => {
    set({ currentSubjectId: subjectId });
  },

  getMistakesBySubject: (subjectId) => {
    return get().mistakes.filter((m) => m.subjectId === subjectId);
  },

  getMistakesByKnowledgePoint: (knowledgePointId) => {
    return get().mistakes.filter((m) =>
      m.knowledgePointIds.includes(knowledgePointId)
    );
  },

  getWeakPoints: (topN = 10) => {
    const { mistakes, knowledgePoints } = get();
    const kpMap = new Map(
      knowledgePoints.map((kp) => [kp.id, { name: kp.name, chapterId: kp.chapterId }])
    );
    return getWeakKnowledgePoints(mistakes, kpMap, topN);
  },

  getTodayReviewList: () => {
    return getTodayReviews(get().mistakes);
  },

  getStats: () => {
    return getMasteryStats(get().mistakes);
  },
}));
