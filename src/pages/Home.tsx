import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Flame,
  Camera,
  PlusCircle,
  RotateCcw,
  FileText,
  ChevronRight,
  AlertTriangle,
  Trophy,
} from "lucide-react";
import { useAppStore } from "@/store";
import {
  cn,
  getMasteryColor,
  getMasteryLabel,
  getSubjectColor,
} from "@/utils/helpers";

export default function Home() {
  const navigate = useNavigate();
  const {
    initialize,
    isInitialized,
    isLoading,
    mistakes,
    subjects,
    achievements,
    reviewRecords,
    getStats,
    getTodayReviewList,
    getWeakPoints,
  } = useAppStore();

  useEffect(() => {
    if (!isInitialized) initialize();
  }, [isInitialized, initialize]);

  const stats = useMemo(() => getStats(), [getStats]);
  const todayReviews = useMemo(() => getTodayReviewList(), [getTodayReviewList]);
  const weakPoints = useMemo(() => getWeakPoints(3), [getWeakPoints]);
  const masteryRate =
    stats.total > 0
      ? Math.round(((stats.familiar + stats.mastered) / stats.total) * 100)
      : 0;

  const subjectDistribution = useMemo(() => {
    return subjects
      .map((s) => ({
        ...s,
        count: mistakes.filter((m) => m.subjectId === s.id).length,
      }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [subjects, mistakes]);

  const streak = useMemo(() => {
    if (reviewRecords.length === 0) return 0;
    const sorted = [...reviewRecords].sort(
      (a, b) => new Date(b.reviewedAt).getTime() - new Date(a.reviewedAt).getTime()
    );
    let count = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const hasReview = sorted.some((r) => r.reviewedAt.slice(0, 10) === ds);
      if (hasReview) {
        count++;
      } else if (i > 0) {
        break;
      }
    }
    return count;
  }, [reviewRecords]);

  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (masteryRate / 100) * ringCircumference;

  if (isLoading) {
    return (
      <div className="px-4 pt-6 pb-4 space-y-4">
        <div className="h-8 w-32 rounded bg-gray-200 animate-pulse" />
        <div className="h-44 rounded-2xl bg-gray-200 animate-pulse" />
        <div className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
        <div className="h-48 rounded-2xl bg-gray-200 animate-pulse" />
        <div className="h-24 rounded-2xl bg-gray-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">错题本</h1>
        <div className="flex items-center gap-1.5 bg-orange-50 px-3 py-1 rounded-full">
          <Flame size={18} className="text-accent" />
          <span className="text-sm font-semibold text-accent">{streak}天</span>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#1A365D] to-[#2B6CB0] p-5 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-blue-200">错题总数</p>
            <p className="text-4xl font-bold mt-1">{stats.total}</p>
          </div>
          <div className="relative flex items-center justify-center">
            <svg width="96" height="96" className="-rotate-90">
              <circle
                cx="48"
                cy="48"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r={ringRadius}
                fill="none"
                stroke="#10B981"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-lg font-bold">{masteryRate}%</span>
              <span className="text-[10px] text-blue-200">掌握率</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 mt-5">
          {[
            { label: "今日新增", value: stats.new, color: "text-red-300" },
            { label: "待复习", value: todayReviews.length, color: "text-yellow-300" },
            { label: "学习中", value: stats.learning, color: "text-blue-300" },
            { label: "已掌握", value: stats.mastered, color: "text-green-300" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className={cn("text-xl font-bold", item.color)}>{item.value}</p>
              <p className="text-[11px] text-blue-200 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {weakPoints.length > 0 && (
        <div
          className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 cursor-pointer active:scale-[0.98] transition-transform"
          onClick={() => navigate("/review")}
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-danger" />
            <span className="text-sm font-semibold text-red-700">薄弱知识点</span>
          </div>
          <div className="space-y-2">
            {weakPoints.map((wp) => (
              <div
                key={wp.knowledgePointId}
                className="flex items-center justify-between"
              >
                <span className="text-sm text-red-800 truncate flex-1">
                  {wp.name}
                </span>
                <span className="text-xs text-red-500 ml-2 shrink-0">
                  {wp.mistakeCount}道错题
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-800">今日复习</h2>
          {todayReviews.length > 0 && (
            <span className="text-xs text-accent font-medium">
              {todayReviews.length}道待复习
            </span>
          )}
        </div>
        {todayReviews.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-gray-400 text-sm">暂无待复习</p>
            <p className="text-gray-300 text-xs mt-1">今日复习任务已完成！</p>
          </div>
        ) : (
          <div className="space-y-2">
            {todayReviews.slice(0, 5).map((m) => {
              const color = getSubjectColor(m.subjectId, subjects);
              return (
                <div
                  key={m.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 active:bg-gray-100 cursor-pointer transition-colors"
                  onClick={() => navigate("/review")}
                >
                  <div
                    className="w-1 h-10 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 line-clamp-1">
                      {m.ocrText || "图片错题"}
                    </p>
                  </div>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0"
                    style={{
                      backgroundColor: getMasteryColor(m.masteryLevel) + "20",
                      color: getMasteryColor(m.masteryLevel),
                    }}
                  >
                    {getMasteryLabel(m.masteryLevel)}
                  </span>
                  <ChevronRight size={16} className="text-gray-300 shrink-0" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "拍照添加",
            icon: Camera,
            color: "bg-accent",
            size: "lg",
            path: "/camera",
          },
          {
            label: "手动添加",
            icon: PlusCircle,
            color: "bg-blue-500",
            size: "md",
            path: "/camera",
          },
          {
            label: "错题重做",
            icon: RotateCcw,
            color: "bg-emerald-500",
            size: "md",
            path: "/review",
          },
          {
            label: "快速组卷",
            icon: FileText,
            color: "bg-purple-500",
            size: "md",
            path: "/exam",
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              onClick={() => navigate(action.path)}
            >
              <div
                className={cn(
                  "flex items-center justify-center rounded-full text-white shadow-md",
                  action.color,
                  action.size === "lg"
                    ? "w-14 h-14 shadow-lg"
                    : "w-11 h-11"
                )}
              >
                <Icon
                  size={action.size === "lg" ? 26 : 20}
                  strokeWidth={2}
                />
              </div>
              <span className="text-[11px] text-gray-600">{action.label}</span>
            </button>
          );
        })}
      </div>

      {achievements.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={16} className="text-yellow-500" />
            <h2 className="text-base font-semibold text-gray-800">成就</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
            {achievements.map((a) => {
              const unlocked = !!a.unlockedAt;
              const progress = a.target > 0 ? Math.min(a.progress / a.target, 1) : 0;
              return (
                <div
                  key={a.id}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-16"
                >
                  <div
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center text-lg shadow-sm",
                      unlocked
                        ? "bg-gradient-to-br from-yellow-400 to-amber-500"
                        : "bg-gray-200"
                    )}
                  >
                    <span className={unlocked ? "" : "grayscale opacity-50"}>
                      {a.icon}
                    </span>
                  </div>
                  {!unlocked && (
                    <div className="w-10 h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${progress * 100}%` }}
                      />
                    </div>
                  )}
                  <span
                    className={cn(
                      "text-[10px] text-center leading-tight",
                      unlocked ? "text-gray-700" : "text-gray-400"
                    )}
                  >
                    {a.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subjectDistribution.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-gray-800 mb-3">学科分布</h2>
          <div className="space-y-3">
            {subjectDistribution.map((s) => {
              const maxCount = subjectDistribution[0]?.count || 1;
              const widthPercent = (s.count / maxCount) * 100;
              return (
                <div key={s.id} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 w-16 shrink-0 truncate">
                    {s.name}
                  </span>
                  <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${widthPercent}%`,
                        backgroundColor: s.color,
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-8 text-right shrink-0">
                    {s.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
