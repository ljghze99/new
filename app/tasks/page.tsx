"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { TaskForm } from "@/components/task/task-form";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { useCategories } from "@/hooks/use-categories";
import { formatDuration } from "@/lib/utils";
import type { Task } from "@/types";

export default function TasksPage() {
  const { data: categories, isLoading: catLoading } = useCategories();
  const { data: tasks, isLoading: taskLoading } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [showCreate, setShowCreate] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const categoryMap = new Map((categories || []).map((c) => [c.id, c]));

  const handleCreate = async (data: { title: string; description: string; categoryId: string }) => {
    await createTask.mutateAsync(data);
    setShowCreate(false);
  };

  const handleEdit = async (data: { title: string; description: string; categoryId: string }) => {
    if (!editingTask) return;
    await updateTask.mutateAsync({ id: editingTask.id, ...data });
    setEditingTask(null);
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    await deleteTask.mutateAsync(deletingTask.id);
    setDeletingTask(null);
  };

  return (
    <AppShell>
      <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
        {/* 页头 */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-800">任务列表</h1>
        </div>

        {/* 任务列表 */}
        {taskLoading || catLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="space-y-2">
            {(tasks || []).length === 0 ? (
              <div className="text-center py-16">
                <span className="text-4xl">📝</span>
                <p className="text-sm text-slate-400 mt-3">还没有任务，点击右下角按钮创建</p>
              </div>
            ) : (
              (tasks || []).map((task) => {
                const cat = categoryMap.get(task.categoryId);
                return (
                  <div
                    key={task.id}
                    className="bg-white rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-slate-800">{task.title}</h3>
                        {cat && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="text-xs text-slate-400">{cat.name}</span>
                          </div>
                        )}
                        {task.totalDuration > 0 && (
                          <span className="text-xs text-slate-400 mt-1 block">
                            {formatDuration(task.totalDuration)}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-1.5 shrink-0 ml-2">
                        <button
                          onClick={() => setEditingTask(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="编辑"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setDeletingTask(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="删除"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 浮动创建按钮 */}
        <button
          onClick={() => setShowCreate(true)}
          className="fixed bottom-24 right-6 w-12 h-12 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 active:bg-blue-800 transition-colors flex items-center justify-center z-30"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>

        {/* 创建任务弹窗 */}
        <Modal open={showCreate} onClose={() => setShowCreate(false)} title="新建任务">
          <TaskForm
            categories={categories || []}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            loading={createTask.isPending}
          />
        </Modal>

        {/* 编辑任务弹窗 */}
        <Modal open={!!editingTask} onClose={() => setEditingTask(null)} title="编辑任务">
          {editingTask && (
            <TaskForm
              initialTask={editingTask}
              categories={categories || []}
              onSubmit={handleEdit}
              onCancel={() => setEditingTask(null)}
              loading={updateTask.isPending}
            />
          )}
        </Modal>

        {/* 删除确认 */}
        <ConfirmDialog
          open={!!deletingTask}
          onClose={() => setDeletingTask(null)}
          onConfirm={handleDelete}
          title="删除任务"
          message={`确定要删除「${deletingTask?.title}」吗？该操作不可撤销。`}
          confirmText="删除"
          loading={deleteTask.isPending}
        />
      </div>
    </AppShell>
  );
}
