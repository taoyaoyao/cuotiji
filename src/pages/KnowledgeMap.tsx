import { useState, useMemo } from "react";
import { useAppStore } from "@/store";
import { cn, getMasteryColor, getMasteryLabel } from "@/utils/helpers";
import { ChevronDown, ChevronRight, AlertTriangle, BookOpen } from "lucide-react";
import type { MasteryLevel, Mistake } from "@/types";

const MASTERY_LEGEND: { level: MasteryLevel; color: string; label: string }[] = [
  { level: "new", color: "#EF4444", label: "未复习" },
  { level: "learning", color: "#F59E0B", label: "学习中" },
  { level: "familiar", color: "#3B82F6", label: "已熟悉" },
  { level: "mastered", color: "#10B981", label: "已掌握" },
];

function RadarChart({ data, labels, size = 200 }: { data: number[]; labels: string[]; size?: number }) {
  const n = labels.length;
  if (n < 3) return null;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 30;
  const angleStep = (2 * Math.PI) / n;

  const points = (values: number[]) =>
    values
      .map((v, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + r * v * Math.cos(angle);
        const y = cy + r * v * Math.sin(angle);
        return `${x},${y}`;
      })
      .join(" ");

  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {gridLevels.map((level) => (
        <polygon
          key={level}
          points={points(Array(n).fill(level))}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={1}
        />
      ))}
      {Array.from({ length: n }).map((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x2 = cx + r * Math.cos(angle);
        const y2 = cy + r * Math.sin(angle);
        return <line key={i} x1={cx} y1={cy} x2={x2} y2={y2} stroke="#E2E8F0" strokeWidth={1} />;
      })}
      <polygon
        points={points(data)}
        fill="rgba(255, 107, 53, 0.2)"
        stroke="#FF6B35"
        strokeWidth={2}
      />
      {data.map((v, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + r * v * Math.cos(angle);
        const y = cy + r * v * Math.sin(angle);
        return <circle key={i} cx={x} cy={y} r={3} fill="#FF6B35" />;
      })}
      {labels.map((label, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const lx = cx + (r + 18) * Math.cos(angle);
        const ly = cy + (r + 18) * Math.sin(angle);
        return (
          <text
            key={i}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[10px] fill-gray-500"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}

export default function KnowledgeMap() {
  const { subjects, chapters, knowledgePoints, mistakes, currentSubjectId, setCurrentSubjectId, getWeakPoints } = useAppStore();
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [expandedKps, setExpandedKps] = useState<Set<string>>(new Set());

  const selectedSubjectId = currentSubjectId || subjects[0]?.id || "";

  const subjectChapters = useMemo(() => {
    return chapters.filter((c) => c.subjectId === selectedSubjectId).sort((a, b) => a.order - b.order);
  }, [chapters, selectedSubjectId]);

  const chapterKps = useMemo(() => {
    const map = new Map<string, typeof knowledgePoints>();
    knowledgePoints.forEach((kp) => {
      const list = map.get(kp.chapterId) || [];
      list.push(kp);
      map.set(kp.chapterId, list);
    });
    return map;
  }, [knowledgePoints]);

  const kpMistakeCount = useMemo(() => {
    const countMap = new Map<string, number>();
    mistakes.forEach((m) => {
      m.knowledgePointIds.forEach((kpId) => {
        countMap.set(kpId, (countMap.get(kpId) || 0) + 1);
      });
    });
    return countMap;
  }, [mistakes]);

  const kpMasteryLevel = useMemo(() => {
    const levelMap = new Map<string, MasteryLevel>();
    const kpMistakes = new Map<string, Mistake[]>();
    mistakes.forEach((m) => {
      m.knowledgePointIds.forEach((kpId) => {
        const list = kpMistakes.get(kpId) || [];
        list.push(m);
        kpMistakes.set(kpId, list);
      });
    });
    kpMistakes.forEach((ms, kpId) => {
      const masteryOrder: Record<MasteryLevel, number> = { new: 0, learning: 1, familiar: 2, mastered: 3 };
      const worst = ms.reduce<MasteryLevel>((acc, m) => {
        return masteryOrder[m.masteryLevel] < masteryOrder[acc] ? m.masteryLevel : acc;
      }, "mastered" as MasteryLevel);
      levelMap.set(kpId, worst);
    });
    return levelMap;
  }, [mistakes]);

  const weakKpIds = useMemo(() => {
    const weak = getWeakPoints(20);
    return new Set(weak.map((w) => w.knowledgePointId));
  }, [getWeakPoints]);

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleKp = (id: string) => {
    setExpandedKps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const weakSuggestions = useMemo(() => {
    return getWeakPoints(5).filter((wp) => {
      const kp = knowledgePoints.find((k) => k.id === wp.knowledgePointId);
      if (!kp) return false;
      const ch = chapters.find((c) => c.id === kp.chapterId);
      return ch?.subjectId === selectedSubjectId;
    });
  }, [getWeakPoints, knowledgePoints, chapters, selectedSubjectId]);

  const radarData = useMemo(() => {
    return subjectChapters.map((ch) => {
      const kps = chapterKps.get(ch.id) || [];
      if (kps.length === 0) return 0;
      const masteryOrder: Record<MasteryLevel, number> = { new: 0, learning: 1, familiar: 2, mastered: 3 };
      const total = kps.reduce((sum, kp) => {
        const level = kpMasteryLevel.get(kp.id) || "new";
        return sum + masteryOrder[level];
      }, 0);
      return total / (kps.length * 3);
    });
  }, [subjectChapters, chapterKps, kpMasteryLevel]);

  const radarLabels = useMemo(() => {
    return subjectChapters.map((ch) => ch.name.length > 4 ? ch.name.slice(0, 4) + ".." : ch.name);
  }, [subjectChapters]);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-lg font-bold text-primary">知识图谱</h1>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 pb-3">
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => setCurrentSubjectId(s.id)}
              className={cn(
                "shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                selectedSubjectId === s.id
                  ? "text-white shadow-md"
                  : "bg-gray-100 text-gray-600"
              )}
              style={selectedSubjectId === s.id ? { backgroundColor: s.color } : undefined}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-3 pb-4 space-y-4">
        <div className="bg-white rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">掌握度图例</p>
          <div className="flex flex-wrap gap-3">
            {MASTERY_LEGEND.map((item) => (
              <div key={item.level} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-gray-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {subjectChapters.length >= 3 && (
          <div className="bg-white rounded-xl p-4">
            <p className="text-sm font-medium text-gray-700 mb-3">章节掌握度</p>
            <div className="flex justify-center">
              <RadarChart data={radarData} labels={radarLabels} size={220} />
            </div>
          </div>
        )}

        <div className="space-y-2">
          {subjectChapters.map((ch) => {
            const kps = chapterKps.get(ch.id) || [];
            const isExpanded = expandedChapters.has(ch.id);
            return (
              <div key={ch.id} className="bg-white rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleChapter(ch.id)}
                  className="w-full flex items-center justify-between px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronDown size={16} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={16} className="text-gray-400" />
                    )}
                    <span className="text-sm font-medium text-gray-800">{ch.name}</span>
                    <span className="text-xs text-gray-400">({kps.length})</span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-3 space-y-1.5">
                    {kps.map((kp) => {
                      const level = kpMasteryLevel.get(kp.id);
                      const count = kpMistakeCount.get(kp.id) || 0;
                      const isWeak = weakKpIds.has(kp.id);
                      const isKpExpanded = expandedKps.has(kp.id);
                      const kpMistakes = mistakes.filter((m) => m.knowledgePointIds.includes(kp.id));

                      return (
                        <div key={kp.id}>
                          <button
                            onClick={() => toggleKp(kp.id)}
                            className={cn(
                              "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                              isWeak
                                ? "border border-dashed border-red-300 bg-red-50"
                                : "bg-gray-50"
                            )}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: level ? getMasteryColor(level) : "#CBD5E0" }}
                            />
                            <span className="text-sm text-gray-700 flex-1 text-left">{kp.name}</span>
                            {count > 0 && (
                              <span className="text-xs px-1.5 py-0.5 bg-gray-200 text-gray-500 rounded-full">
                                {count}题
                              </span>
                            )}
                            {isWeak && (
                              <AlertTriangle size={12} className="text-red-400 shrink-0" />
                            )}
                            <ChevronRight
                              size={14}
                              className={cn(
                                "text-gray-400 shrink-0 transition-transform",
                                isKpExpanded && "rotate-90"
                              )}
                            />
                          </button>

                          {isKpExpanded && kpMistakes.length > 0 && (
                            <div className="ml-6 mt-1 space-y-1">
                              {kpMistakes.map((m) => (
                                <div
                                  key={m.id}
                                  className="flex items-center gap-2 px-2 py-1.5 bg-white rounded-lg border border-gray-100"
                                >
                                  <BookOpen size={12} className="text-gray-400 shrink-0" />
                                  <span className="text-xs text-gray-600 line-clamp-1 flex-1">
                                    {m.ocrText || "（图片题目）"}
                                  </span>
                                  <span
                                    className="text-[10px] px-1 py-0.5 rounded text-white shrink-0"
                                    style={{ backgroundColor: getMasteryColor(m.masteryLevel) }}
                                  >
                                    {getMasteryLabel(m.masteryLevel)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {kps.length === 0 && (
                      <p className="text-xs text-gray-400 text-center py-2">暂无知识点</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {subjectChapters.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">暂无章节数据</div>
          )}
        </div>

        {weakSuggestions.length > 0 && (
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 border border-red-100">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} className="text-red-500" />
              <p className="text-sm font-medium text-red-700">建议优先学习</p>
            </div>
            <div className="space-y-2">
              {weakSuggestions.map((wp) => (
                <div key={wp.knowledgePointId} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{wp.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-500">错{wp.mistakeCount}题</span>
                    <div className="w-16 h-1.5 bg-red-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-400 rounded-full"
                        style={{ width: `${Math.min(100, (1 - wp.avgMastery) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
