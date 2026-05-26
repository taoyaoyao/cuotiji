import { useMemo } from "react";
import { useAppStore } from "@/store";
import { cn } from "@/utils/helpers";
import { BookOpen, CheckCircle, Target, Flame, ChevronRight, Settings, GraduationCap, Info, Database } from "lucide-react";
import type { MasteryLevel } from "@/types";

function MiniRadar({ data, labels, size = 160 }: { data: number[]; labels: string[]; size?: number }) {
  const n = labels.length;
  if (n < 3) return null;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 24;
  const angleStep = (2 * Math.PI) / n;

  const points = (values: number[]) =>
    values
      .map((v, i) => {
        const angle = i * angleStep - Math.PI / 2;
        return `${cx + r * v * Math.cos(angle)},${cy + r * v * Math.sin(angle)}`;
      })
      .join(" ");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.33, 0.66, 1.0].map((level) => (
        <polygon key={level} points={points(Array(n).fill(level))} fill="none" stroke="#E2E8F0" strokeWidth={1} />
      ))}
      <polygon points={points(data)} fill="rgba(26,54,93,0.15)" stroke="#1A365D" strokeWidth={2} />
      {data.map((v, i) => {
        const angle = i * angleStep - Math.PI / 2;
        return <circle key={i} cx={cx + r * v * Math.cos(angle)} cy={cy + r * v * Math.sin(angle)} r={3} fill="#1A365D" />;
      })}
      {labels.map((label, i) => {
        const angle = i * angleStep - Math.PI / 2;
        return (
          <text key={i} x={cx + (r + 16) * Math.cos(angle)} y={cy + (r + 16) * Math.sin(angle)} textAnchor="middle" dominantBaseline="middle" className="text-[9px] fill-gray-500">
            {label}
          </text>
        );
      })}
    </svg>
  );
}

function LineChart({ data, labels, width = 300, height = 120 }: { data: number[]; labels: string[]; width?: number; height?: number }) {
  if (data.length < 2) return null;
  const maxVal = Math.max(...data, 1);
  const padding = { top: 10, right: 10, bottom: 24, left: 24 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const points = data
    .map((v, i) => {
      const x = padding.left + (i / (data.length - 1)) * chartW;
      const y = padding.top + chartH - (v / maxVal) * chartH;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPoints = data
    .map((v, i) => {
      const x = padding.left + (i / (data.length - 1)) * chartW;
      const y = padding.top + chartH - (v / maxVal) * chartH;
      return `${x},${y}`;
    })
    .join(" ");

  const area = `${padding.left},${padding.top + chartH} ${areaPoints} ${padding.left + chartW},${padding.top + chartH}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polygon points={area} fill="rgba(255,107,53,0.1)" />
      <polyline points={points} fill="none" stroke="#FF6B35" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = padding.left + (i / (data.length - 1)) * chartW;
        const y = padding.top + chartH - (v / maxVal) * chartH;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={3} fill="#FF6B35" />
            <text x={x} y={height - 4} textAnchor="middle" className="text-[9px] fill-gray-400">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Profile() {
  const { subjects, mistakes, achievements, reviewRecords, getStats } = useAppStore();

  const stats = useMemo(() => getStats(), [getStats]);

  const streak = useMemo(() => {
    const sorted = [...reviewRecords]
      .map((r) => new Date(r.reviewedAt).toLocaleDateString("zh-CN"))
      .sort();
    const uniqueDays = [...new Set(sorted)];
    if (uniqueDays.length === 0) return 0;
    let count = 0;
    const today = new Date().toLocaleDateString("zh-CN");
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString("zh-CN");
    if (uniqueDays[uniqueDays.length - 1] !== today && uniqueDays[uniqueDays.length - 1] !== yesterday) return 0;
    for (let i = uniqueDays.length - 1; i > 0; i--) {
      const curr = new Date(uniqueDays[i]);
      const prev = new Date(uniqueDays[i - 1]);
      const diff = (curr.getTime() - prev.getTime()) / 86400000;
      if (diff <= 1.5) count++;
      else break;
    }
    return count + 1;
  }, [reviewRecords]);

  const reviewRate = useMemo(() => {
    if (stats.total === 0) return 0;
    const reviewed = mistakes.filter((m) => m.reviewCount > 0).length;
    return Math.round((reviewed / stats.total) * 100);
  }, [stats.total, mistakes]);

  const trendData = useMemo(() => {
    const days: number[] = [];
    const labels: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateStr = d.toLocaleDateString("zh-CN");
      const count = mistakes.filter((m) => new Date(m.createdAt).toLocaleDateString("zh-CN") === dateStr).length;
      days.push(count);
      labels.push(`${d.getMonth() + 1}/${d.getDate()}`);
    }
    return { days, labels };
  }, [mistakes]);

  const subjectRadarData = useMemo(() => {
    return subjects.map((s) => {
      const subMistakes = mistakes.filter((m) => m.subjectId === s.id);
      if (subMistakes.length === 0) return 0;
      const masteryOrder: Record<MasteryLevel, number> = { new: 0, learning: 1, familiar: 2, mastered: 3 };
      const total = subMistakes.reduce((sum, m) => sum + masteryOrder[m.masteryLevel], 0);
      return total / (subMistakes.length * 3);
    });
  }, [subjects, mistakes]);

  const subjectRadarLabels = useMemo(() => {
    return subjects.map((s) => s.name.length > 2 ? s.name.slice(0, 2) : s.name);
  }, [subjects]);

  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;

  const statCards = [
    { label: "总错题数", value: stats.total, icon: BookOpen, color: "#3B82F6" },
    { label: "已掌握", value: stats.mastered, icon: CheckCircle, color: "#10B981" },
    { label: "复习完成率", value: `${reviewRate}%`, icon: Target, color: "#FF6B35" },
    { label: "连续学习", value: `${streak}天`, icon: Flame, color: "#EF4444" },
  ];

  const settingsItems = [
    { label: "学科设置", icon: GraduationCap },
    { label: "年级设置", icon: Settings },
    { label: "数据备份", icon: Database },
    { label: "关于我们", icon: Info },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary to-[#2D4A7A] px-4 pt-6 pb-8 rounded-b-3xl">
        <h1 className="text-lg font-bold text-white mb-4">我的</h1>
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
            <span className="text-2xl">👤</span>
          </div>
          <div>
            <p className="text-white font-medium">同学你好</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Flame size={14} className="text-orange-300" />
              <span className="text-sm text-white/80">连续学习 {streak} 天</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4 pb-4">
        <div className="grid grid-cols-2 gap-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-white rounded-xl p-3 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${card.color}15` }}>
                    <Icon size={16} style={{ color: card.color }} />
                  </div>
                </div>
                <p className="text-xl font-bold text-gray-800">{card.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{card.label}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">学习趋势</p>
          <div className="flex justify-center overflow-x-auto">
            <LineChart data={trendData.days} labels={trendData.labels} width={280} height={120} />
          </div>
        </div>

        {subjects.length >= 3 && (
          <div className="bg-white rounded-xl p-4">
            <p className="text-sm font-medium text-gray-700 mb-3">学科掌握度</p>
            <div className="flex justify-center">
              <MiniRadar data={subjectRadarData} labels={subjectRadarLabels} size={180} />
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-700">学习成就</p>
            <span className="text-xs text-gray-400">{unlockedCount}/{achievements.length}</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {achievements.map((a) => {
              const unlocked = !!a.unlockedAt;
              const progress = Math.min(a.progress / a.target, 1);
              return (
                <div
                  key={a.id}
                  className={cn(
                    "rounded-xl p-2.5 text-center transition-all",
                    unlocked ? "bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200" : "bg-gray-50 border border-gray-100"
                  )}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full mx-auto flex items-center justify-center text-lg mb-1.5",
                      unlocked ? "bg-amber-100" : "bg-gray-200"
                    )}
                  >
                    {a.icon}
                  </div>
                  <p className={cn("text-xs font-medium line-clamp-1", unlocked ? "text-gray-800" : "text-gray-400")}>
                    {a.title}
                  </p>
                  <div className="mt-1.5 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", unlocked ? "bg-amber-400" : "bg-gray-300")}
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {achievements.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-4">暂无成就</p>
          )}
        </div>

        <div className="bg-white rounded-xl overflow-hidden">
          {settingsItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3.5 transition-colors active:bg-gray-50",
                  idx < settingsItems.length - 1 && "border-b border-gray-100"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className="text-gray-400" />
                  <span className="text-sm text-gray-700">{item.label}</span>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">学科管理</p>
          <div className="space-y-2">
            {subjects.map((s) => (
              <label key={s.id} className="flex items-center gap-3 py-1">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded border-gray-300 text-accent focus:ring-accent"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-sm text-gray-700">{s.name}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
