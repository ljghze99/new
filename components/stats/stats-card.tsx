"use client";

import { formatDurationShort } from "@/lib/utils";

type StatsCardProps = {
  totalDuration: number;
  taskCount: number;
  longestTask: { title: string; duration: number } | null;
};

export function StatsCard({ totalDuration, taskCount, longestTask }: StatsCardProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-blue-50 rounded-xl p-4">
        <p className="text-xs text-blue-600 font-medium">总时长</p>
        <p className="text-lg font-bold text-blue-800 mt-1">{formatDurationShort(totalDuration)}</p>
      </div>
      <div className="bg-green-50 rounded-xl p-4">
        <p className="text-xs text-green-600 font-medium">任务数</p>
        <p className="text-lg font-bold text-green-800 mt-1">{taskCount}</p>
      </div>
      {longestTask && (
        <div className="col-span-2 bg-purple-50 rounded-xl p-4">
          <p className="text-xs text-purple-600 font-medium">最长任务</p>
          <p className="text-sm font-bold text-purple-800 mt-1">{longestTask.title}</p>
          <p className="text-xs text-purple-600 mt-0.5">{formatDurationShort(longestTask.duration)}</p>
        </div>
      )}
    </div>
  );
}
