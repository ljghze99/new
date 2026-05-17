"use client";

import Link from "next/link";
import { useTimerStore } from "@/stores/timer-store";
import { formatDuration } from "@/lib/utils";

export function ActiveTimerBar() {
  const { activeTaskId, status } = useTimerStore();

  if (!activeTaskId || status === "idle") return null;

  return (
    <Link
      href={`/tasks/${activeTaskId}`}
      className="fixed bottom-16 left-0 right-0 z-30"
    >
      <div className="max-w-lg mx-auto px-4">
        <div className="bg-blue-600 text-white rounded-xl px-4 py-3 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            {status === "running" ? (
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            ) : (
              <span className="w-2 h-2 bg-amber-400 rounded-full" />
            )}
            <span className="text-sm font-medium">
              {status === "running" ? "计时中" : "已暂停"}
            </span>
          </div>
          <span className="text-sm font-mono">查看详情 →</span>
        </div>
      </div>
    </Link>
  );
}
