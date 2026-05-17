"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { StatsCard } from "@/components/stats/stats-card";
import { StatsChart } from "@/components/stats/stats-chart";
import { useStats } from "@/hooks/use-stats";

export default function StatsPage() {
  const [period, setPeriod] = useState<"today" | "week" | "month">("today");
  const { data: stats, isLoading } = useStats(period);

  return (
    <AppShell>
      <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
        {/* 页头 */}
        <h1 className="text-xl font-bold text-slate-800 mb-6">数据统计</h1>

        {/* 时间选择 */}
        <div className="flex gap-2 mb-6">
          {[
            { value: "today" as const, label: "今日" },
            { value: "week" as const, label: "本周" },
            { value: "month" as const, label: "本月" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setPeriod(opt.value)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                period === opt.value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : stats ? (
          <>
            {/* 汇总卡片 */}
            <div className="mb-6">
              <StatsCard
                totalDuration={stats.totalDuration}
                taskCount={stats.taskCount}
                longestTask={stats.longestTask}
              />
            </div>

            {/* 分类分布 */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <h2 className="text-sm font-semibold text-slate-700 mb-4">分类分布</h2>
              <StatsChart categoryBreakdown={stats.categoryBreakdown} />
            </div>
          </>
        ) : (
          <div className="text-center py-16 text-slate-400">暂无统计数据</div>
        )}
      </div>
    </AppShell>
  );
}
