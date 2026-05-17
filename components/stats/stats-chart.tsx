"use client";

import { formatDurationShort } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

type StatsChartProps = {
  categoryBreakdown: { categoryName: string; color: string; duration: number }[];
};

export function StatsChart({ categoryBreakdown }: StatsChartProps) {
  if (categoryBreakdown.length === 0) {
    return <EmptyState icon="📊" title="暂无数据" description="开始计时后这里会显示时间分布" />;
  }

  const maxDuration = Math.max(...categoryBreakdown.map((c) => c.duration));

  return (
    <div className="space-y-3">
      {categoryBreakdown.map((item) => (
        <div key={item.categoryName}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-slate-700">{item.categoryName}</span>
            </div>
            <span className="text-xs text-slate-500">{formatDurationShort(item.duration)}</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${maxDuration > 0 ? (item.duration / maxDuration) * 100 : 0}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
