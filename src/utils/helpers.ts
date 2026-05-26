import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { MasteryLevel, MistakeCause } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "今天";
  if (diffDays === 1) return "昨天";
  if (diffDays === 2) return "前天";
  if (diffDays < 7) return `${diffDays}天前`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}个月前`;
  return `${Math.floor(diffDays / 365)}年前`;
}

export function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getMasteryColor(level: MasteryLevel): string {
  const colors: Record<MasteryLevel, string> = {
    new: "#EF4444",
    learning: "#F59E0B",
    familiar: "#3B82F6",
    mastered: "#10B981",
  };
  return colors[level];
}

export function getMasteryLabel(level: MasteryLevel): string {
  const labels: Record<MasteryLevel, string> = {
    new: "未复习",
    learning: "学习中",
    familiar: "已熟悉",
    mastered: "已掌握",
  };
  return labels[level];
}

export function getMistakeCauseLabel(cause: MistakeCause): string {
  const labels: Record<MistakeCause, string> = {
    careless: "粗心大意",
    knowledge_gap: "知识盲点",
    concept_confusion: "概念混淆",
    method_error: "方法错误",
    calculation_error: "计算失误",
    misread: "审题不清",
  };
  return labels[cause];
}

export function getMistakeCauseColor(cause: MistakeCause): string {
  const colors: Record<MistakeCause, string> = {
    careless: "#F59E0B",
    knowledge_gap: "#EF4444",
    concept_confusion: "#8B5CF6",
    method_error: "#3B82F6",
    calculation_error: "#EC4899",
    misread: "#6366F1",
  };
  return colors[cause];
}

export function getSubjectColor(subjectId: string, subjects: { id: string; color: string }[]): string {
  const subject = subjects.find((s) => s.id === subjectId);
  return subject?.color ?? "#6B7280";
}
