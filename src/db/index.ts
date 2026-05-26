import Dexie from "dexie";

class CuotibenDB extends Dexie {
  subjects!: Dexie.Table<import("@/types").Subject, string>;
  chapters!: Dexie.Table<import("@/types").Chapter, string>;
  knowledgePoints!: Dexie.Table<import("@/types").KnowledgePoint, string>;
  mistakes!: Dexie.Table<import("@/types").Mistake, string>;
  mistakeKnowledgePoints!: Dexie.Table<import("@/types").MistakeKnowledgePoint, string>;
  solutionSteps!: Dexie.Table<import("@/types").SolutionStep, string>;
  annotations!: Dexie.Table<import("@/types").Annotation, string>;
  reviewRecords!: Dexie.Table<import("@/types").ReviewRecord, string>;
  generatedQuestions!: Dexie.Table<import("@/types").GeneratedQuestion, string>;
  examPapers!: Dexie.Table<import("@/types").ExamPaper, string>;
  examPaperQuestions!: Dexie.Table<import("@/types").ExamPaperQuestion, string>;
  achievements!: Dexie.Table<import("@/types").Achievement, string>;

  constructor() {
    super("cuotiben");

    this.version(1).stores({
      subjects: "id, name",
      chapters: "id, subjectId, name, order",
      knowledgePoints: "id, chapterId, name, difficulty, parentPointId",
      mistakes: "id, subjectId, chapterId, mistakeCause, masteryLevel, nextReviewAt, createdAt",
      mistakeKnowledgePoints: "[mistakeId+knowledgePointId], mistakeId, knowledgePointId",
      solutionSteps: "++id, mistakeId, order",
      annotations: "++id, mistakeId",
      reviewRecords: "++id, mistakeId, reviewedAt, masteryLevel",
      generatedQuestions: "++id, sourceMistakeId, difficulty",
      examPapers: "++id, subjectId, createdAt",
      examPaperQuestions: "[examPaperId+mistakeId], examPaperId, mistakeId",
      achievements: "id, type, unlockedAt",
    });
  }
}

export const db = new CuotibenDB();
