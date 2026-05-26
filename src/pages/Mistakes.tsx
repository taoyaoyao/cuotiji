import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Camera,
  Filter,
  SlidersHorizontal,
} from "lucide-react";
import { useAppStore } from "@/store";
import {
  cn,
  getMasteryLabel,
  getMasteryColor,
  getMistakeCauseLabel,
  getMistakeCauseColor,
  getSubjectColor,
} from "@/utils/helpers";
import type { Mistake, MistakeCause, MasteryLevel } from "@/types";

const causeOptions: { value: MistakeCause | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "careless", label: "粗心大意" },
  { value: "knowledge_gap", label: "知识盲点" },
  { value: "concept_confusion", label: "概念混淆" },
  { value: "method_error", label: "方法错误" },
  { value: "calculation_error", label: "计算失误" },
  { value: "misread", label: "审题不清" },
];

const masteryOptions: { value: MasteryLevel | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "new", label: "未复习" },
  { value: "learning", label: "学习中" },
  { value: "familiar", label: "已熟悉" },
  { value: "mastered", label: "已掌握" },
];

export default function Mistakes() {
  const navigate = useNavigate();
  const {
    mistakes,
    subjects,
    knowledgePoints,
    currentSubjectId,
    setCurrentSubjectId,
  } = useAppStore();

  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [causeFilter, setCauseFilter] = useState<MistakeCause | "all">("all");
  const [masteryFilter, setMasteryFilter] = useState<MasteryLevel | "all">(
    "all"
  );
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [showCauseDropdown, setShowCauseDropdown] = useState(false);
  const [showMasteryDropdown, setShowMasteryDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    new Set()
  );

  const filteredMistakes = useMemo(() => {
    let result = [...mistakes];

    if (currentSubjectId) {
      result = result.filter((m) => m.subjectId === currentSubjectId);
    }

    if (searchText.trim()) {
      const lower = searchText.toLowerCase();
      result = result.filter((m) => m.ocrText.toLowerCase().includes(lower));
    }

    if (causeFilter !== "all") {
      result = result.filter((m) => m.mistakeCause === causeFilter);
    }

    if (masteryFilter !== "all") {
      result = result.filter((m) => m.masteryLevel === masteryFilter);
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [mistakes, currentSubjectId, searchText, causeFilter, masteryFilter, sortOrder]);

  const groupedMistakes = useMemo(() => {
    if (!currentSubjectId) {
      return [{ key: "all", name: "全部错题", mistakes: filteredMistakes }];
    }

    const groupMap = new Map<string, { name: string; mistakes: Mistake[] }>();

    filteredMistakes.forEach((m) => {
      m.knowledgePointIds.forEach((kpId) => {
        const kp = knowledgePoints.find((k) => k.id === kpId);
        if (!kp) return;
        if (!groupMap.has(kpId)) {
          groupMap.set(kpId, { name: kp.name, mistakes: [] });
        }
        groupMap.get(kpId)!.mistakes.push(m);
      });

      if (m.knowledgePointIds.length === 0) {
        const ungroupedKey = "__ungrouped__";
        if (!groupMap.has(ungroupedKey)) {
          groupMap.set(ungroupedKey, { name: "未分类", mistakes: [] });
        }
        groupMap.get(ungroupedKey)!.mistakes.push(m);
      }
    });

    return Array.from(groupMap.entries()).map(([key, value]) => ({
      key,
      name: value.name,
      mistakes: value.mistakes,
    }));
  }, [filteredMistakes, currentSubjectId, knowledgePoints]);

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const getMasteryProgressWidth = (level: MasteryLevel) => {
    const map: Record<MasteryLevel, string> = {
      new: "10%",
      learning: "35%",
      familiar: "65%",
      mastered: "100%",
    };
    return map[level];
  };

  const getMasteryProgressColor = (level: MasteryLevel) => {
    const map: Record<MasteryLevel, string> = {
      new: "bg-red-500",
      learning: "bg-yellow-500",
      familiar: "bg-blue-500",
      mastered: "bg-green-500",
    };
    return map[level];
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="flex items-center h-12 px-4">
          {!showSearch ? (
            <>
              <h1 className="text-lg font-bold text-gray-900">错题本</h1>
              <div className="flex-1" />
              <button
                onClick={() => setShowSearch(true)}
                className="p-2 -mr-1 text-gray-500"
              >
                <Search size={20} />
              </button>
            </>
          ) : (
            <>
              <Search size={18} className="text-gray-400 shrink-0" />
              <input
                autoFocus
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索错题..."
                className="flex-1 ml-2 text-sm bg-transparent outline-none placeholder:text-gray-400"
              />
              <button
                onClick={() => {
                  setShowSearch(false);
                  setSearchText("");
                }}
                className="p-1 text-gray-400"
              >
                <X size={18} />
              </button>
            </>
          )}
        </div>
      </header>

      <div className="px-4 pt-3 pb-1">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setCurrentSubjectId(null)}
            className={cn(
              "shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all relative",
              !currentSubjectId
                ? "bg-primary text-white"
                : "bg-white text-gray-600 border border-gray-200"
            )}
          >
            全部
          </button>
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => setCurrentSubjectId(s.id)}
              className={cn(
                "shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all relative",
                currentSubjectId === s.id
                  ? "text-white"
                  : "bg-white text-gray-600 border border-gray-200"
              )}
              style={
                currentSubjectId === s.id
                  ? { backgroundColor: s.color }
                  : undefined
              }
            >
              {s.name}
              {currentSubjectId === s.id && (
                <span
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-2 flex gap-2">
        <div className="relative">
          <button
            onClick={() => {
              setShowCauseDropdown(!showCauseDropdown);
              setShowMasteryDropdown(false);
              setShowSortDropdown(false);
            }}
            className={cn(
              "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
              causeFilter !== "all"
                ? "bg-accent/10 border-accent/20 text-accent"
                : "bg-white border-gray-200 text-gray-600"
            )}
          >
            <Filter size={12} />
            错因类型
            <ChevronDown size={12} />
          </button>
          {showCauseDropdown && (
            <div className="absolute z-20 top-full mt-1 left-0 bg-white border border-gray-200 rounded-xl shadow-lg min-w-[120px] overflow-hidden">
              {causeOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setCauseFilter(opt.value);
                    setShowCauseDropdown(false);
                  }}
                  className={cn(
                    "w-full px-3 py-2 text-xs text-left hover:bg-gray-50",
                    causeFilter === opt.value && "text-accent font-medium bg-accent/5"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowMasteryDropdown(!showMasteryDropdown);
              setShowCauseDropdown(false);
              setShowSortDropdown(false);
            }}
            className={cn(
              "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
              masteryFilter !== "all"
                ? "bg-accent/10 border-accent/20 text-accent"
                : "bg-white border-gray-200 text-gray-600"
            )}
          >
            <SlidersHorizontal size={12} />
            掌握程度
            <ChevronDown size={12} />
          </button>
          {showMasteryDropdown && (
            <div className="absolute z-20 top-full mt-1 left-0 bg-white border border-gray-200 rounded-xl shadow-lg min-w-[120px] overflow-hidden">
              {masteryOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setMasteryFilter(opt.value);
                    setShowMasteryDropdown(false);
                  }}
                  className={cn(
                    "w-full px-3 py-2 text-xs text-left hover:bg-gray-50",
                    masteryFilter === opt.value && "text-accent font-medium bg-accent/5"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowSortDropdown(!showSortDropdown);
              setShowCauseDropdown(false);
              setShowMasteryDropdown(false);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border bg-white border-gray-200 text-gray-600"
          >
            时间排序
            <ChevronDown size={12} />
          </button>
          {showSortDropdown && (
            <div className="absolute z-20 top-full mt-1 left-0 bg-white border border-gray-200 rounded-xl shadow-lg min-w-[120px] overflow-hidden">
              <button
                onClick={() => {
                  setSortOrder("newest");
                  setShowSortDropdown(false);
                }}
                className={cn(
                  "w-full px-3 py-2 text-xs text-left hover:bg-gray-50",
                  sortOrder === "newest" && "text-accent font-medium bg-accent/5"
                )}
              >
                最新优先
              </button>
              <button
                onClick={() => {
                  setSortOrder("oldest");
                  setShowSortDropdown(false);
                }}
                className={cn(
                  "w-full px-3 py-2 text-xs text-left hover:bg-gray-50",
                  sortOrder === "oldest" && "text-accent font-medium bg-accent/5"
                )}
              >
                最早优先
              </button>
            </div>
          )}
        </div>
      </div>

      {filteredMistakes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-8">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <BookOpen size={36} className="text-gray-300" />
          </div>
          <p className="text-gray-400 text-base mb-1">暂无错题</p>
          <p className="text-gray-300 text-sm mb-6">快去拍照添加你的第一道错题吧</p>
          <button
            onClick={() => navigate("/camera")}
            className="flex items-center gap-2 px-6 py-2.5 bg-accent text-white rounded-xl text-sm font-medium active:scale-[0.98] transition-transform"
          >
            <Camera size={16} />
            去添加
          </button>
        </div>
      ) : (
        <div className="px-4 pb-4 space-y-3">
          {groupedMistakes.map((group) => (
            <div key={group.key} className="animate-card-entrance">
              {currentSubjectId && (
                <button
                  onClick={() => toggleGroup(group.key)}
                  className="flex items-center gap-2 w-full py-2"
                >
                  {collapsedGroups.has(group.key) ? (
                    <ChevronRight size={16} className="text-gray-400" />
                  ) : (
                    <ChevronDown size={16} className="text-gray-400" />
                  )}
                  <span className="text-sm font-semibold text-gray-700">
                    {group.name}
                  </span>
                  <span className="ml-1 px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-medium rounded-md">
                    {group.mistakes.length}
                  </span>
                </button>
              )}

              {!collapsedGroups.has(group.key) && (
                <div className="space-y-2.5">
                  {group.mistakes.map((m) => {
                    const subject = subjects.find((s) => s.id === m.subjectId);
                    const subjectColor = getSubjectColor(m.subjectId, subjects);
                    const causeColor = getMistakeCauseColor(m.mistakeCause);
                    const masteryColor = getMasteryColor(m.masteryLevel);

                    return (
                      <button
                        key={m.id}
                        onClick={() => navigate(`/mistakes/${m.id}`)}
                        className="w-full bg-white rounded-2xl p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] active:scale-[0.99] transition-transform text-left"
                      >
                        <div className="flex gap-3">
                          <div
                            className="w-14 h-14 rounded-xl shrink-0 flex items-center justify-center overflow-hidden"
                            style={{
                              backgroundColor: m.imageUrl
                                ? "transparent"
                                : `${subjectColor}15`,
                            }}
                          >
                            {m.imageUrl ? (
                              <img
                                src={m.imageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span
                                className="text-lg font-bold"
                                style={{ color: subjectColor }}
                              >
                                {subject?.name?.[0] || "?"}
                              </span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800 line-clamp-2 leading-snug">
                              {m.ocrText}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              {m.knowledgePointIds.slice(0, 2).map((kpId) => {
                                const kp = knowledgePoints.find(
                                  (k) => k.id === kpId
                                );
                                return kp ? (
                                  <span
                                    key={kpId}
                                    className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded"
                                  >
                                    {kp.name}
                                  </span>
                                ) : null;
                              })}
                              <span
                                className="px-1.5 py-0.5 text-[10px] rounded text-white"
                                style={{ backgroundColor: causeColor }}
                              >
                                {getMistakeCauseLabel(m.mistakeCause)}
                              </span>
                              <span
                                className="px-1.5 py-0.5 text-[10px] rounded font-medium"
                                style={{
                                  backgroundColor: `${masteryColor}20`,
                                  color: masteryColor,
                                }}
                              >
                                {getMasteryLabel(m.masteryLevel)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              getMasteryProgressColor(m.masteryLevel)
                            )}
                            style={{
                              width: getMasteryProgressWidth(m.masteryLevel),
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
