"use client";

import type { Category } from "@/types";
import { CategoryCard } from "./category-card";

type CategoryListProps = {
  categories: Category[];
  taskCounts?: Record<string, number>;
  onSelect?: (category: Category) => void;
};

export function CategoryList({ categories, taskCounts = {}, onSelect }: CategoryListProps) {
  if (categories.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="text-4xl">📁</span>
        <p className="text-sm text-slate-400 mt-3">还没有分类，点击上方按钮创建</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {categories.map((cat) => (
        <CategoryCard
          key={cat.id}
          category={cat}
          taskCount={taskCounts[cat.id] || 0}
          onClick={() => onSelect?.(cat)}
        />
      ))}
    </div>
  );
}
