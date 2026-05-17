"use client";

import type { Task, Category } from "@/types";
import { TaskCard } from "./task-card";
import { EmptyState } from "@/components/ui/empty-state";

type TaskListProps = {
  tasks: Task[];
  categories: Category[];
};

export function TaskList({ tasks, categories }: TaskListProps) {
  if (tasks.length === 0) {
    return <EmptyState icon="📝" title="还没有任务" description="点击右下角按钮创建新任务" />;
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} category={categoryMap.get(task.categoryId)} />
      ))}
    </div>
  );
}
