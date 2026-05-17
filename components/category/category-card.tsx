"use client";

import type { Category } from "@/types";

type CategoryCardProps = {
  category: Category;
  taskCount?: number;
  onClick?: () => void;
};

export function CategoryCard({ category, taskCount = 0, onClick }: CategoryCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all text-left"
    >
      <span
        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
        style={{ backgroundColor: category.color }}
      >
        {category.name.charAt(0)}
      </span>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-slate-800 truncate">{category.name}</h3>
        <p className="text-xs text-slate-400 mt-0.5">{taskCount} 个任务</p>
      </div>
      <svg className="w-4 h-4 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}
