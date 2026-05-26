import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  X,
  Check,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAppStore } from "@/store";
import {
  formatDate,
  getMasteryLabel,
  getMasteryColor,
  getMistakeCauseLabel,
  getMistakeCauseColor,
  getSubjectColor,
} from "@/utils/helpers";
import type { GeneratedQuestion } from "@/types";

export default function MistakeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    mistakes,
    subjects,
    knowledgePoints,
    chapters,
    reviewRecords,
    deleteMistake,
    generateQuestion,
  } = useAppStore();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const mistake = mistakes.find((m) => m.id === id);

  if (!mistake) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-base mb-2">错题不存在</p>
          <button
            onClick={() => navigate("/mistakes")}
            className="text-accent text-sm font-medium"
          >
            返回错题本
          </button>
        </div>
      </div>
    );
  }

  const subject = subjects.find((s) => s.id === mistake.subjectId);
  const subjectColor = getSubjectColor(mistake.subjectId, subjects);
  const causeColor = getMistakeCauseColor(mistake.mistakeCause);
  const masteryColor = getMasteryColor(mistake.masteryLevel);
  const chapter = chapters.find((c) => c.id === mistake.chapterId);
  const relatedKps = knowledgePoints.filter((kp) =>
    mistake.knowledgePointIds.includes(kp.id)
  );
  const relatedReviews = reviewRecords
    .filter((r) => r.mistakeId === mistake.id)
    .sort((a, b) => new Date(b.reviewedAt).getTime() - new Date(a.reviewedAt).getTime());

  const toggleStep = (index: number) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setShowAnswer(false);
    try {
      const q = await generateQuestion(mistake.id);
      setCurrentQuestion(q);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    await deleteMistake(mistake.id);
    navigate("/mistakes");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="flex items-center h-12 px-4">
          <button onClick={() => navigate(-1)} className="p-1 -ml-1">
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
          <h1 className="flex-1 text-center text-base font-semibold text-gray-900">
            错题详情
          </h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate(`/mistakes`)}
              className="p-2 text-gray-500"
            >
              <Pencil size={18} />
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="p-2 text-red-400"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-2 mb-3">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: subjectColor }}
            />
            <span className="text-xs font-medium text-gray-500">
              {subject?.name}
            </span>
            {chapter && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-xs text-gray-400">{chapter.name}</span>
              </>
            )}
            <span className="ml-auto text-[10px] text-gray-300">
              {formatDate(mistake.createdAt)}
            </span>
          </div>

          {mistake.imageUrl && (
            <div className="rounded-xl overflow-hidden mb-3 bg-gray-50">
              <img
                src={mistake.imageUrl}
                alt=""
                className="w-full max-h-48 object-contain"
              />
            </div>
          )}

          <p className="text-sm text-gray-800 leading-relaxed">
            {mistake.ocrText}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-red-50 rounded-2xl p-3.5 border border-red-100">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                <X size={12} className="text-white" strokeWidth={3} />
              </div>
              <span className="text-xs font-semibold text-red-600">我的答案</span>
            </div>
            <p className="text-sm text-red-800 leading-relaxed">
              {mistake.myAnswer || "未填写"}
            </p>
          </div>
          <div className="bg-green-50 rounded-2xl p-3.5 border border-green-100">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                <Check size={12} className="text-white" strokeWidth={3} />
              </div>
              <span className="text-xs font-semibold text-green-600">正确答案</span>
            </div>
            <p className="text-sm text-green-800 leading-relaxed">
              {mistake.correctAnswer || "未填写"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} style={{ color: causeColor }} />
            <span className="text-sm font-semibold text-gray-800">错因分析</span>
            <span
              className="px-2 py-0.5 text-[10px] rounded-full text-white font-medium"
              style={{ backgroundColor: causeColor }}
            >
              {getMistakeCauseLabel(mistake.mistakeCause)}
            </span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {mistake.causeAnalysis || "暂无分析"}
          </p>
        </div>

        {relatedKps.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">知识点</h3>
            <div className="flex flex-wrap gap-2">
              {relatedKps.map((kp) => (
                <span
                  key={kp.id}
                  className="px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: `${subjectColor}15`,
                    color: subjectColor,
                  }}
                >
                  {kp.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {mistake.solutionSteps.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">解题步骤</h3>
            <div className="space-y-2">
              {mistake.solutionSteps.map((step, idx) => {
                const isExpanded = expandedSteps.has(idx);
                return (
                  <div key={idx} className="border border-gray-100 rounded-xl overflow-hidden">
                    <button
                      onClick={() => toggleStep(idx)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
                    >
                      <span
                        className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ backgroundColor: subjectColor }}
                      >
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-xs text-gray-700 line-clamp-1">
                        {step}
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={14} className="text-gray-400 shrink-0" />
                      ) : (
                        <ChevronDown size={14} className="text-gray-400 shrink-0" />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="px-3 pb-3 pt-0">
                        <p className="text-sm text-gray-600 leading-relaxed pl-7">
                          {step}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-accent" />
              <h3 className="text-sm font-semibold text-gray-800">举一反三</h3>
            </div>
          </div>

          {!currentQuestion && !generating && (
            <button
              onClick={handleGenerate}
              className="w-full py-2.5 bg-accent/10 text-accent rounded-xl text-sm font-medium active:scale-[0.98] transition-transform"
            >
              生成新题
            </button>
          )}

          {generating && (
            <div className="flex flex-col items-center py-6 gap-2">
              <Loader2 size={24} className="text-accent animate-spin" />
              <span className="text-sm text-gray-400">正在生成相似题目...</span>
            </div>
          )}

          {currentQuestion && !generating && (
            <div className="border border-gray-100 rounded-xl p-3.5 space-y-3">
              <p className="text-sm text-gray-800 leading-relaxed">
                {currentQuestion.content}
              </p>

              {currentQuestion.options && (
                <div className="space-y-1.5">
                  {currentQuestion.options.map((opt, i) => (
                    <div
                      key={i}
                      className="px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-700"
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => setShowAnswer(!showAnswer)}
                className="flex items-center gap-1.5 text-accent text-xs font-medium"
              >
                {showAnswer ? (
                  <>
                    <EyeOff size={14} />
                    隐藏答案
                  </>
                ) : (
                  <>
                    <Eye size={14} />
                    查看答案
                  </>
                )}
              </button>

              {showAnswer && (
                <div className="space-y-2 pt-1">
                  <div className="bg-green-50 rounded-lg px-3 py-2">
                    <span className="text-xs font-semibold text-green-600">答案：</span>
                    <span className="text-sm text-green-800">
                      {currentQuestion.answer}
                    </span>
                  </div>
                  <div className="bg-blue-50 rounded-lg px-3 py-2">
                    <span className="text-xs font-semibold text-blue-600">解析：</span>
                    <span className="text-sm text-blue-800">
                      {currentQuestion.explanation}
                    </span>
                  </div>
                </div>
              )}

              <button
                onClick={handleGenerate}
                className="w-full py-2 bg-accent/10 text-accent rounded-lg text-xs font-medium active:scale-[0.98] transition-transform"
              >
                再来一题
              </button>
            </div>
          )}
        </div>

        {relatedReviews.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">复习记录</h3>
            <div className="relative pl-6">
              <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100" />
              <div className="space-y-4">
                {relatedReviews.map((review) => {
                  const rMasteryColor = getMasteryColor(review.masteryLevel);
                  return (
                    <div key={review.id} className="relative">
                      <div
                        className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 border-white"
                        style={{ backgroundColor: rMasteryColor }}
                      />
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-medium text-gray-700">
                            {formatDate(review.reviewedAt)}
                          </span>
                          <span
                            className="px-1.5 py-0.5 text-[10px] rounded font-medium"
                            style={{
                              backgroundColor: `${rMasteryColor}20`,
                              color: rMasteryColor,
                            }}
                          >
                            {getMasteryLabel(review.masteryLevel)}
                          </span>
                        </div>
                        {review.note && (
                          <p className="text-xs text-gray-500 leading-relaxed">
                            {review.note}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">掌握程度</span>
            <span
              className="px-2 py-0.5 text-xs rounded-full font-medium"
              style={{
                backgroundColor: `${masteryColor}20`,
                color: masteryColor,
              }}
            >
              {getMasteryLabel(mistake.masteryLevel)}
            </span>
          </div>
          <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width:
                  mistake.masteryLevel === "new"
                    ? "10%"
                    : mistake.masteryLevel === "learning"
                    ? "35%"
                    : mistake.masteryLevel === "familiar"
                    ? "65%"
                    : "100%",
                backgroundColor: masteryColor,
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-gray-300">未复习</span>
            <span className="text-[10px] text-gray-300">已掌握</span>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-8">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-xs shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-3">
                <Trash2 size={22} className="text-red-500" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                确认删除
              </h3>
              <p className="text-sm text-gray-500 mb-5">
                删除后无法恢复，确定要删除这道错题吗？
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
