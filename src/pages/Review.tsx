import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, PartyPopper, Loader2, AlertTriangle } from "lucide-react";
import { useAppStore } from "@/store";
import {
  cn,
  getMasteryColor,
  getMasteryLabel,
  getMistakeCauseLabel,
  getSubjectColor,
} from "@/utils/helpers";
import type { Mistake } from "@/types";

type ReviewMode = "spaced" | "redo" | "practice";

export default function Review() {
  const navigate = useNavigate();
  const {
    mistakes,
    subjects,
    knowledgePoints,
    getTodayReviewList,
    getWeakPoints,
    addReviewRecord,
    generateQuestion,
  } = useAppStore();

  const [mode, setMode] = useState<ReviewMode>("spaced");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [practiceContent, setPracticeContent] = useState<{
    question: string;
    answer: string;
    explanation: string;
    options: string[] | null;
  } | null>(null);
  const [practiceAnswerRevealed, setPracticeAnswerRevealed] = useState(false);
  const [practiceKpIndex, setPracticeKpIndex] = useState(0);

  const todayReviews = useMemo(() => getTodayReviewList(), [getTodayReviewList]);

  const redoList = useMemo(() => {
    return mistakes
      .filter((m) => m.masteryLevel !== "mastered")
      .sort(() => Math.random() - 0.5);
  }, [mistakes]);

  const weakPoints = useMemo(() => getWeakPoints(10), [getWeakPoints]);

  const currentList = useMemo(() => {
    if (mode === "spaced") return todayReviews;
    if (mode === "redo") return redoList;
    return [];
  }, [mode, todayReviews, redoList]);

  const currentMistake: Mistake | undefined = currentList[currentIndex];

  const getSubjectName = useCallback(
    (id: string) => subjects.find((s) => s.id === id)?.name ?? "",
    [subjects]
  );

  const getKpNames = useCallback(
    (ids: string[]) =>
      ids
        .map((id) => knowledgePoints.find((kp) => kp.id === id)?.name)
        .filter(Boolean) as string[],
    [knowledgePoints]
  );

  const handleAssessment = async (
    mistakeId: string,
    assessment: 1 | 2 | 3 | 4
  ) => {
    await addReviewRecord(mistakeId, assessment, "");
    setCelebrating(true);
    setTimeout(() => {
      setCelebrating(false);
      setAnswerRevealed(false);
      setCurrentIndex((prev) => prev + 1);
    }, 600);
  };

  const handleGenerateQuestion = async () => {
    const wp = weakPoints[practiceKpIndex];
    if (!wp) return;
    const relatedMistake = mistakes.find((m) =>
      m.knowledgePointIds.includes(wp.knowledgePointId)
    );
    if (!relatedMistake) return;

    setGenerating(true);
    try {
      const q = await generateQuestion(relatedMistake.id);
      setPracticeContent({
        question: q.content,
        answer: q.answer,
        explanation: q.explanation,
        options: q.options,
      });
      setPracticeAnswerRevealed(false);
    } catch {
      setPracticeContent(null);
    } finally {
      setGenerating(false);
    }
  };

  const tabs: { key: ReviewMode; label: string }[] = [
    { key: "spaced", label: "间隔复习" },
    { key: "redo", label: "错题重做" },
    { key: "practice", label: "举一反三" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between px-4 h-12">
          <button
            className="p-1 -ml-1 active:scale-90 transition-transform"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
          <h1 className="text-base font-semibold text-gray-800">复习练习</h1>
          <span className="text-xs bg-accent/10 text-accent px-2.5 py-1 rounded-full font-medium">
            {mode === "spaced"
              ? `${Math.min(currentIndex + 1, currentList.length)}/${currentList.length}`
              : mode === "redo"
                ? `${Math.min(currentIndex + 1, currentList.length)}/${currentList.length}`
                : `${weakPoints.length}个薄弱点`}
          </span>
        </div>

        <div className="flex px-4 gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium rounded-t-lg transition-colors relative",
                mode === tab.key
                  ? "text-accent bg-accent/10"
                  : "text-gray-500"
              )}
              onClick={() => {
                setMode(tab.key);
                setCurrentIndex(0);
                setAnswerRevealed(false);
                setPracticeContent(null);
              }}
            >
              {tab.label}
              {mode === tab.key && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-accent rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 px-4 py-4">
        {mode === "practice" ? (
          <div className="space-y-4">
            {weakPoints.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <PartyPopper size={48} className="text-accent mb-3" />
                <p className="text-gray-500 text-sm">没有薄弱知识点</p>
                <p className="text-gray-400 text-xs mt-1">继续保持！</p>
              </div>
            ) : (
              <>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {weakPoints.map((wp, idx) => (
                    <button
                      key={wp.knowledgePointId}
                      className={cn(
                        "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                        practiceKpIndex === idx
                          ? "bg-accent text-white"
                          : "bg-white text-gray-600 border border-gray-200"
                      )}
                      onClick={() => {
                        setPracticeKpIndex(idx);
                        setPracticeContent(null);
                        setPracticeAnswerRevealed(false);
                      }}
                    >
                      {wp.name}
                    </button>
                  ))}
                </div>

                {!practiceContent && !generating && (
                  <div className="rounded-2xl bg-white p-6 shadow-sm text-center">
                    <AlertTriangle size={32} className="text-warning mx-auto mb-3" />
                    <p className="text-sm text-gray-700 font-medium mb-1">
                      {weakPoints[practiceKpIndex]?.name}
                    </p>
                    <p className="text-xs text-gray-400 mb-4">
                      {weakPoints[practiceKpIndex]?.mistakeCount}道相关错题
                    </p>
                    <button
                      className="px-6 py-2.5 bg-accent text-white rounded-xl text-sm font-medium active:scale-95 transition-transform"
                      onClick={handleGenerateQuestion}
                    >
                      生成练习题
                    </button>
                  </div>
                )}

                {generating && (
                  <div className="rounded-2xl bg-white p-8 shadow-sm flex flex-col items-center justify-center">
                    <Loader2 size={32} className="text-accent animate-spin mb-3" />
                    <p className="text-sm text-gray-500">正在生成题目...</p>
                  </div>
                )}

                {practiceContent && !generating && (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-white p-5 shadow-sm">
                      <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                        {practiceContent.question}
                      </p>
                      {practiceContent.options && (
                        <div className="mt-4 space-y-2">
                          {practiceContent.options.map((opt, i) => (
                            <div
                              key={i}
                              className={cn(
                                "px-4 py-2.5 rounded-xl text-sm border transition-colors",
                                practiceAnswerRevealed && opt === practiceContent.answer
                                  ? "border-success bg-success/10 text-success"
                                  : "border-gray-200 text-gray-700"
                              )}
                            >
                              {String.fromCharCode(65 + i)}. {opt}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {!practiceAnswerRevealed ? (
                      <button
                        className="w-full py-3 rounded-xl bg-primary text-white text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                        onClick={() => setPracticeAnswerRevealed(true)}
                      >
                        <Eye size={18} />
                        显示答案
                      </button>
                    ) : (
                      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
                        <p className="text-sm font-semibold text-emerald-700">答案</p>
                        <p className="text-sm text-emerald-800">{practiceContent.answer}</p>
                        {practiceContent.explanation && (
                          <>
                            <p className="text-sm font-semibold text-emerald-700 mt-2">
                              解析
                            </p>
                            <p className="text-sm text-emerald-700 leading-relaxed">
                              {practiceContent.explanation}
                            </p>
                          </>
                        )}
                        <button
                          className="w-full mt-2 py-2.5 rounded-xl bg-accent text-white text-sm font-medium active:scale-95 transition-transform"
                          onClick={() => {
                            setPracticeContent(null);
                            setPracticeAnswerRevealed(false);
                          }}
                        >
                          下一题
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ) : currentList.length === 0 || currentIndex >= currentList.length ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className={celebrating ? "animate-celebration" : ""}>
              <PartyPopper size={56} className="text-accent mb-4" />
            </div>
            <p className="text-lg font-semibold text-gray-700">
              {mode === "spaced" ? "今日复习任务已完成！" : "所有错题已复习完毕！"}
            </p>
            <p className="text-sm text-gray-400 mt-1">太棒了，继续加油！</p>
            <button
              className="mt-6 px-6 py-2.5 bg-accent text-white rounded-xl text-sm font-medium active:scale-95 transition-transform"
              onClick={() => navigate("/")}
            >
              返回首页
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${((currentIndex + 1) / currentList.length) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-gray-400 text-center">
              第 {currentIndex + 1} / {currentList.length} 题
            </p>

            <div
              className={cn(
                "rounded-2xl bg-white p-5 shadow-sm transition-all",
                celebrating && "animate-celebration"
              )}
            >
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="text-xs px-2.5 py-1 rounded-full font-medium text-white"
                  style={{
                    backgroundColor: getSubjectColor(
                      currentMistake!.subjectId,
                      subjects
                    ),
                  }}
                >
                  {getSubjectName(currentMistake!.subjectId)}
                </span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: getMasteryColor(currentMistake!.masteryLevel) + "20",
                    color: getMasteryColor(currentMistake!.masteryLevel),
                  }}
                >
                  {getMasteryLabel(currentMistake!.masteryLevel)}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {getKpNames(currentMistake!.knowledgePointIds).map((name) => (
                  <span
                    key={name}
                    className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600"
                  >
                    {name}
                  </span>
                ))}
              </div>

              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                {currentMistake!.ocrText || "图片错题"}
              </p>

              {currentMistake!.imageUrl && (
                <div className="mt-3 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={currentMistake!.imageUrl}
                    alt="错题图片"
                    className="w-full object-contain max-h-48"
                  />
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-gray-400">
                  错因: {getMistakeCauseLabel(currentMistake!.mistakeCause)}
                </span>
              </div>
            </div>

            {!answerRevealed ? (
              <button
                className="w-full py-3.5 rounded-xl bg-primary text-white text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-md"
                onClick={() => setAnswerRevealed(true)}
              >
                <Eye size={18} />
                显示答案
              </button>
            ) : (
              <>
                <div className="rounded-2xl bg-blue-50 border border-blue-200 p-5 space-y-3">
                  <p className="text-sm font-semibold text-blue-700">正确答案</p>
                  <p className="text-sm text-blue-800 leading-relaxed">
                    {currentMistake!.correctAnswer}
                  </p>
                  {currentMistake!.solutionSteps.length > 0 && (
                    <>
                      <p className="text-sm font-semibold text-blue-700 mt-2">
                        解题步骤
                      </p>
                      <div className="space-y-1.5">
                        {currentMistake!.solutionSteps.map((step, i) => (
                          <div key={i} className="flex gap-2">
                            <span className="text-xs text-blue-400 shrink-0 mt-0.5">
                              {i + 1}.
                            </span>
                            <p className="text-sm text-blue-700 leading-relaxed">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {currentMistake!.causeAnalysis && (
                    <div className="mt-2 pt-2 border-t border-blue-200">
                      <p className="text-sm font-semibold text-blue-700">错因分析</p>
                      <p className="text-sm text-blue-700 mt-1 leading-relaxed">
                        {currentMistake!.causeAnalysis}
                      </p>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-600 text-center mb-3">
                    你掌握了吗？
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        { level: 1 as const, emoji: "😢", label: "完全不会", color: "bg-red-50 border-red-200 text-red-700 active:bg-red-100" },
                        { level: 2 as const, emoji: "😐", label: "有点会", color: "bg-orange-50 border-orange-200 text-orange-700 active:bg-orange-100" },
                        { level: 3 as const, emoji: "😊", label: "基本掌握", color: "bg-blue-50 border-blue-200 text-blue-700 active:bg-blue-100" },
                        { level: 4 as const, emoji: "🤩", label: "完全掌握", color: "bg-green-50 border-green-200 text-green-700 active:bg-green-100" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.level}
                        className={cn(
                          "flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-medium transition-all active:scale-95",
                          item.color
                        )}
                        onClick={() =>
                          handleAssessment(currentMistake!.id, item.level)
                        }
                      >
                        <span className="text-xl">{item.emoji}</span>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
