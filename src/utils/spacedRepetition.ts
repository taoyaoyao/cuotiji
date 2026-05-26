import type { Mistake, MasteryLevel } from "@/types";

const INTERVALS = [1, 3, 7, 15, 30, 60];

export interface ReviewResult {
  nextReviewAt: string;
  masteryLevel: MasteryLevel;
  consecutiveCorrect: number;
  reviewCount: number;
}

export function calculateNextReview(
  mistake: Mistake,
  selfAssessment: 1 | 2 | 3 | 4
): ReviewResult {
  let { consecutiveCorrect, reviewCount } = mistake;
  reviewCount += 1;

  if (selfAssessment >= 3) {
    consecutiveCorrect += 1;
  } else {
    consecutiveCorrect = 0;
  }

  if (selfAssessment <= 2) {
    return {
      nextReviewAt: addDays(new Date(), 1),
      masteryLevel: "learning",
      consecutiveCorrect: 0,
      reviewCount,
    };
  }

  const level = Math.min(consecutiveCorrect, INTERVALS.length - 1);
  const days = INTERVALS[level];

  const masteryLevel: MasteryLevel =
    consecutiveCorrect >= 3
      ? "mastered"
      : consecutiveCorrect >= 2
        ? "familiar"
        : "learning";

  return {
    nextReviewAt: addDays(new Date(), days),
    masteryLevel,
    consecutiveCorrect,
    reviewCount,
  };
}

function addDays(date: Date, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function getTodayReviews(mistakes: Mistake[]): Mistake[] {
  const now = new Date();
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  return mistakes.filter((m) => {
    const nextReview = new Date(m.nextReviewAt);
    return nextReview <= todayEnd && m.masteryLevel !== "mastered";
  });
}

export function getWeakKnowledgePoints(
  mistakes: Mistake[],
  knowledgePointMap: Map<string, { name: string; chapterId: string }>,
  topN: number = 10
): { knowledgePointId: string; name: string; mistakeCount: number; avgMastery: number }[] {
  const kpStats = new Map<
    string,
    { name: string; mistakeCount: number; masterySum: number }
  >();

  const masteryWeight: Record<MasteryLevel, number> = {
    new: 0,
    learning: 1,
    familiar: 2,
    mastered: 3,
  };

  for (const m of mistakes) {
    for (const kpId of m.knowledgePointIds) {
      const kp = knowledgePointMap.get(kpId);
      if (!kp) continue;
      const existing = kpStats.get(kpId);
      if (existing) {
        existing.mistakeCount += 1;
        existing.masterySum += masteryWeight[m.masteryLevel];
      } else {
        kpStats.set(kpId, {
          name: kp.name,
          mistakeCount: 1,
          masterySum: masteryWeight[m.masteryLevel],
        });
      }
    }
  }

  return Array.from(kpStats.entries())
    .map(([kpId, stats]) => ({
      knowledgePointId: kpId,
      name: stats.name,
      mistakeCount: stats.mistakeCount,
      avgMastery: stats.masterySum / stats.mistakeCount,
    }))
    .sort((a, b) => {
      if (a.mistakeCount !== b.mistakeCount) {
        return b.mistakeCount - a.mistakeCount;
      }
      return a.avgMastery - b.avgMastery;
    })
    .slice(0, topN);
}

export function getMasteryStats(mistakes: Mistake[]): {
  total: number;
  new: number;
  learning: number;
  familiar: number;
  mastered: number;
} {
  const stats = {
    total: mistakes.length,
    new: 0,
    learning: 0,
    familiar: 0,
    mastered: 0,
  };

  for (const m of mistakes) {
    stats[m.masteryLevel] += 1;
  }

  return stats;
}
