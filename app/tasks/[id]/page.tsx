"use client";

import { use, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { TimerDisplay } from "@/components/timer/timer-display";
import { TimerControls } from "@/components/timer/timer-controls";
import { SegmentList } from "@/components/segment/segment-list";
import { useTasks, useUpdateTask } from "@/hooks/use-tasks";
import { useCategories } from "@/hooks/use-categories";
import { useSegments } from "@/hooks/use-segments";
import { useTimer } from "@/hooks/use-timer";
import { useTimerStore } from "@/stores/timer-store";
import { formatDuration } from "@/lib/utils";
import Link from "next/link";

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: tasks, isLoading } = useTasks();
  const { data: categories } = useCategories();
  const { data: segments } = useSegments(id);
  const updateTask = useUpdateTask();
  const { activeTaskId, status, displayTime, startTimer, pauseTimer, resumeTimer, stopTimer } = useTimer();
  const timerStore = useTimerStore();

  const task = tasks?.find((t) => t.id === id);
  const category = categories?.find((c) => c.id === task?.categoryId);

  // 判断当前任务是否正在计时
  const isThisTaskActive = activeTaskId === id;
  const timerStatus = isThisTaskActive ? status : "idle";

  if (isLoading) {
    return (
      <AppShell>
        <LoadingSpinner />
      </AppShell>
    );
  }

  if (!task) {
    return (
      <AppShell>
        <div className="p-4 text-center py-16">
          <p className="text-slate-400">任务不存在</p>
          <Link href="/tasks" className="text-blue-600 text-sm mt-2 inline-block">
            返回任务列表
          </Link>
        </div>
      </AppShell>
    );
  }

  const handleToggleStatus = async () => {
    await updateTask.mutateAsync({
      id: task.id,
      status: task.status === "pending" ? "completed" : "pending",
    });
  };

  const handleStart = () => startTimer(id);
  const handleStop = async () => {
    await stopTimer();
  };

  return (
    <AppShell>
      <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
        {/* 返回按钮 */}
        <Link
          href="/tasks"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回
        </Link>

        {/* 任务信息 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
          <div className="flex items-start justify-between">
            <h1 className="text-lg font-bold text-slate-800 flex-1">{task.title}</h1>
            <Button
              size="sm"
              variant={task.status === "pending" ? "primary" : "secondary"}
              onClick={handleToggleStatus}
              disabled={updateTask.isPending}
            >
              {task.status === "pending" ? "完成" : "重新开始"}
            </Button>
          </div>

          {category && (
            <div className="flex items-center gap-1.5 mt-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="text-xs text-slate-500">{category.name}</span>
            </div>
          )}

          {task.description && (
            <p className="text-sm text-slate-500 mt-3">{task.description}</p>
          )}

          {/* 计时器区域 */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <TimerDisplay
              displayTime={isThisTaskActive ? displayTime : formatDuration(task.totalDuration)}
              status={timerStatus}
            />
            <TimerControls
              status={timerStatus}
              onStart={handleStart}
              onPause={pauseTimer}
              onResume={resumeTimer}
              onStop={handleStop}
            />
          </div>
        </div>

        {/* 分段记录 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            分段记录
            {segments && segments.length > 0 && (
              <span className="text-slate-400 font-normal ml-1">({segments.length})</span>
            )}
          </h2>
          <SegmentList segments={segments || []} />
        </div>
      </div>
    </AppShell>
  );
}
