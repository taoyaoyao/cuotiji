import { useState, useMemo } from "react";
import { useAppStore } from "@/store";
import { cn, getMasteryColor, getMasteryLabel } from "@/utils/helpers";
import { Check, Printer, FileDown, X, Search, Sparkles } from "lucide-react";

type Mode = "manual" | "smart";

export default function Exam() {
  const { subjects, mistakes, knowledgePoints, chapters, getWeakPoints, getMistakesBySubject } = useAppStore();
  const [mode, setMode] = useState<Mode>("manual");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id ?? "");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showPreview, setShowPreview] = useState(false);
  const [paperTitle, setPaperTitle] = useState("错题练习试卷");
  const [includeAnswers, setIncludeAnswers] = useState(false);
  const [smartDifficulty, setSmartDifficulty] = useState<[number, number]>([1, 5]);
  const [smartCount, setSmartCount] = useState(10);
  const [smartWeakPoints, setSmartWeakPoints] = useState<{ knowledgePointId: string; name: string; mistakeCount: number; avgMastery: number }[]>([]);
  const [searchText, setSearchText] = useState("");

  const subjectMistakes = useMemo(() => {
    if (!selectedSubjectId) return mistakes;
    return getMistakesBySubject(selectedSubjectId);
  }, [selectedSubjectId, mistakes, getMistakesBySubject]);

  const filteredMistakes = useMemo(() => {
    let list = subjectMistakes;
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      list = list.filter(
        (m) =>
          m.ocrText.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [subjectMistakes, searchText]);

  const kpMap = useMemo(() => {
    const map = new Map<string, string>();
    knowledgePoints.forEach((kp) => map.set(kp.id, kp.name));
    return map;
  }, [knowledgePoints]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSmartGenerate = () => {
    const weak = getWeakPoints(10).filter((wp) => {
      const kp = knowledgePoints.find((k) => k.id === wp.knowledgePointId);
      if (!kp) return false;
      const ch = chapters.find((c) => c.id === kp.chapterId);
      if (!ch) return false;
      return ch.subjectId === selectedSubjectId;
    });
    setSmartWeakPoints(weak);

    const weakKpIds = new Set(weak.map((w) => w.knowledgePointId));
    const candidates = subjectMistakes
      .filter((m) => m.difficulty >= smartDifficulty[0] && m.difficulty <= smartDifficulty[1])
      .sort((a, b) => {
        const aWeak = a.knowledgePointIds.some((id) => weakKpIds.has(id)) ? 0 : 1;
        const bWeak = b.knowledgePointIds.some((id) => weakKpIds.has(id)) ? 0 : 1;
        if (aWeak !== bWeak) return aWeak - bWeak;
        const masteryOrder: Record<string, number> = { new: 0, learning: 1, familiar: 2, mastered: 3 };
        return (masteryOrder[a.masteryLevel] ?? 3) - (masteryOrder[b.masteryLevel] ?? 3);
      });

    const selected = candidates.slice(0, smartCount).map((m) => m.id);
    setSelectedIds(new Set(selected));
    setShowPreview(true);
  };

  const handlePreview = () => {
    if (selectedIds.size === 0) return;
    setShowPreview(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const selectedMistakes = useMemo(() => {
    return mistakes.filter((m) => selectedIds.has(m.id));
  }, [mistakes, selectedIds]);

  if (showPreview) {
    return (
      <div className="min-h-screen bg-background">
        <div className="no-print sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setShowPreview(false)} className="flex items-center gap-1 text-gray-600">
            <X size={20} />
            <span className="text-sm">关闭预览</span>
          </button>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-sm text-gray-600">
              <span>含答案</span>
              <button
                onClick={() => setIncludeAnswers(!includeAnswers)}
                className={cn(
                  "w-10 h-5 rounded-full transition-colors relative",
                  includeAnswers ? "bg-accent" : "bg-gray-300"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow",
                    includeAnswers ? "left-5" : "left-0.5"
                  )}
                />
              </button>
            </label>
            <button onClick={handlePrint} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm">
              <Printer size={14} />
              打印
            </button>
            <button onClick={handlePrint} className="flex items-center gap-1 px-3 py-1.5 bg-accent text-white rounded-lg text-sm">
              <FileDown size={14} />
              导出PDF
            </button>
          </div>
        </div>

        <div className="p-4 no-print">
          <input
            value={paperTitle}
            onChange={(e) => setPaperTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            placeholder="试卷标题"
          />
        </div>

        <div className="flex justify-center px-4 pb-8">
          <div className="bg-white shadow-lg w-full max-w-[210mm] min-h-[297mm] p-8 print:shadow-none print:p-0">
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold text-primary">{paperTitle}</h1>
              <p className="text-sm text-gray-500 mt-1">
                {new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>

            <div className="border-t-2 border-primary pt-4 space-y-6">
              {selectedMistakes.map((m, idx) => (
                <div key={m.id} className="space-y-2">
                  <div className="flex gap-2">
                    <span className="text-sm font-bold text-primary shrink-0">{idx + 1}.</span>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                      {m.ocrText || "（图片题目）"}
                    </p>
                  </div>
                  {m.imageUrl && (
                    <div className="ml-5">
                      <img src={m.imageUrl} alt="" className="max-w-full max-h-40 rounded" />
                    </div>
                  )}
                  <div className="ml-5 h-20 border-b border-dashed border-gray-300" />
                </div>
              ))}
            </div>

            {includeAnswers && (
              <div className="mt-8 pt-4 border-t-2 border-gray-300">
                <h2 className="text-base font-bold text-primary mb-4">参考答案</h2>
                <div className="space-y-3">
                  {selectedMistakes.map((m, idx) => (
                    <div key={m.id} className="text-sm">
                      <span className="font-bold text-primary">{idx + 1}. </span>
                      <span className="text-gray-700">{m.correctAnswer}</span>
                      {m.solutionSteps.length > 0 && (
                        <div className="ml-4 mt-1 text-gray-500 text-xs space-y-0.5">
                          {m.solutionSteps.map((step, si) => (
                            <p key={si}>{step}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-lg font-bold text-primary">组卷中心</h1>
        </div>
        <div className="flex px-4 gap-2 pb-3">
          {(["manual", "smart"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                mode === m
                  ? "bg-primary text-white shadow-md"
                  : "bg-gray-100 text-gray-600"
              )}
            >
              {m === "manual" ? "手动组卷" : "智能组卷"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-3 pb-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedSubjectId(s.id);
                setSelectedIds(new Set());
              }}
              className={cn(
                "shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                selectedSubjectId === s.id
                  ? "text-white shadow-md"
                  : "bg-white text-gray-600 border border-gray-200"
              )}
              style={
                selectedSubjectId === s.id
                  ? { backgroundColor: s.color }
                  : undefined
              }
            >
              {s.name}
            </button>
          ))}
        </div>

        {mode === "manual" && (
          <div className="mt-3 space-y-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索错题..."
                className="w-full pl-9 pr-3 py-2 bg-white rounded-lg border border-gray-200 text-sm"
              />
            </div>
            {filteredMistakes.length === 0 && (
              <div className="text-center py-12 text-gray-400 text-sm">暂无错题</div>
            )}
            {filteredMistakes.map((m) => {
              const kpNames = m.knowledgePointIds.map((id) => kpMap.get(id) ?? "").filter(Boolean);
              return (
                <button
                  key={m.id}
                  onClick={() => toggleSelect(m.id)}
                  className={cn(
                    "w-full text-left bg-white rounded-xl p-3 transition-all",
                    selectedIds.has(m.id)
                      ? "ring-2 ring-accent shadow-md"
                      : "border border-gray-100"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 transition-colors",
                        selectedIds.has(m.id)
                          ? "bg-accent border-accent"
                          : "border-gray-300"
                      )}
                    >
                      {selectedIds.has(m.id) && <Check size={12} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 line-clamp-2">{m.ocrText || "（图片题目）"}</p>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {kpNames.map((name) => (
                          <span key={name} className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">
                            {name}
                          </span>
                        ))}
                        <span
                          className="text-xs px-1.5 py-0.5 rounded text-white"
                          style={{ backgroundColor: getMasteryColor(m.masteryLevel) }}
                        >
                          {getMasteryLabel(m.masteryLevel)}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {mode === "smart" && (
          <div className="mt-3 space-y-4">
            <div className="bg-white rounded-xl p-4 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">薄弱知识点优先</p>
                <div className="flex flex-wrap gap-2">
                  {getWeakPoints(8)
                    .filter((wp) => {
                      const kp = knowledgePoints.find((k) => k.id === wp.knowledgePointId);
                      if (!kp) return false;
                      const ch = chapters.find((c) => c.id === kp.chapterId);
                      return ch?.subjectId === selectedSubjectId;
                    })
                    .map((wp) => (
                      <span
                        key={wp.knowledgePointId}
                        className="text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-600 border border-red-200"
                      >
                        {wp.name}
                        <span className="ml-1 text-red-400">×{wp.mistakeCount}</span>
                      </span>
                    ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  难度范围：{smartDifficulty[0]} - {smartDifficulty[1]}
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={smartDifficulty[0]}
                    onChange={(e) =>
                      setSmartDifficulty([Math.min(Number(e.target.value), smartDifficulty[1]), smartDifficulty[1]])
                    }
                    className="flex-1 accent-accent"
                  />
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={smartDifficulty[1]}
                    onChange={(e) =>
                      setSmartDifficulty([smartDifficulty[0], Math.max(Number(e.target.value), smartDifficulty[0])])
                    }
                    className="flex-1 accent-accent"
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>简单</span>
                  <span>困难</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">题目数量</p>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((n) => (
                    <button
                      key={n}
                      onClick={() => setSmartCount(n)}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                        smartCount === n
                          ? "bg-accent text-white shadow-md"
                          : "bg-gray-100 text-gray-600"
                      )}
                    >
                      {n}题
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleSmartGenerate}
              className="w-full py-3 bg-accent text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform"
            >
              <Sparkles size={18} />
              智能生成
            </button>

            {smartWeakPoints.length > 0 && (
              <div className="bg-white rounded-xl p-4">
                <p className="text-sm font-medium text-gray-700 mb-2">智能选题依据</p>
                <div className="space-y-2">
                  {smartWeakPoints.slice(0, 5).map((wp) => (
                    <div key={wp.knowledgePointId} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{wp.name}</span>
                      <span className="text-red-500 text-xs">错{wp.mistakeCount}题</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {mode === "manual" && selectedIds.size > 0 && (
        <div className="no-print fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-[480px] px-4 z-40">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center">
                {selectedIds.size}
              </span>
              <span className="text-sm text-gray-600">已选 {selectedIds.size} 题</span>
            </div>
            <button
              onClick={handlePreview}
              className="px-5 py-2 bg-primary text-white rounded-lg text-sm font-medium shadow-md active:scale-[0.98] transition-transform"
            >
              预览试卷
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
