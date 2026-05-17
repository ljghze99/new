"use client";

import type { Task, Category } from "@/types";
import { formatDuration } from "@/lib/utils";
import Link from "next/link";

type TaskCardProps = {
  task: Task;
  category?: Category;
};

export function TaskCard({ task, category }: TaskCardProps) {
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="block p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-slate-800 truncate">{task.title}</h3>
            {task.status === "completed" && (
              <span className="px-1.5 py-0.5 text-[10px] font-medium bg-green-100 text-green-700 rounded-md">
                已完成
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            {category && (
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </span>
            )}
            {task.totalDuration > 0 && (
              <span className="text-xs text-slate-400">
                {formatDuration(task.totalDuration)}
              </span>
            )}
          </div>
        </div>
        <svg className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
