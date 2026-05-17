"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useCategories } from "@/hooks/use-categories";
import { useTasks } from "@/hooks/use-tasks";
import { useTimerStore } from "@/stores/timer-store";
import { formatDuration } from "@/lib/utils";
import type { Task, Category } from "@/types";

// 计时器状态持久化到 localStorage
type SessionState = {
  selectedCategoryId: string | null;
  status: "idle" | "running";
  startTimestamp: number | null;
  offsetSeconds: number;
};

const STORAGE_KEY = "timer-session";

function loadSession(): SessionState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(state: SessionState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

// 分段记录类型
type LapRecord = {
  taskId: string;
  taskName: string;
  duration: number; // 本段时长（秒）
  totalTime: number; // 累计总时间（秒）
};

export default function HomePage() {
  const { data: categories, isLoading: catLoading } = useCategories();
  const { data: allTasks } = useTasks();

  // 计时器状态
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [offsetSeconds, setOffsetSeconds] = useState(0);
  const [status, setStatus] = useState<"idle" | "running">("idle");
  const [startTimestamp, setStartTimestamp] = useState<number | null>(null);
  const [displayTime, setDisplayTime] = useState("00:00:00");
  const [laps, setLaps] = useState<LapRecord[]>([]);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 恢复上次的计时状态
  useEffect(() => {
    const session = loadSession();
    if (session && session.status === "running" && session.startTimestamp) {
      setSelectedCategoryId(session.selectedCategoryId || "");
      setOffsetSeconds(session.offsetSeconds);
      setStatus("running");
      setStartTimestamp(session.startTimestamp);
      // 恢复分段记录
      const savedLaps = localStorage.getItem("timer-laps");
      if (savedLaps) {
        try { setLaps(JSON.parse(savedLaps)); } catch {}
      }
    }
  }, []);

  // 计算实时已用时间
  const getElapsed = useCallback((): number => {
    if (!startTimestamp) return offsetSeconds;
    const now = Date.now();
    return Math.floor((now - startTimestamp) / 1000) + offsetSeconds;
  }, [startTimestamp, offsetSeconds]);

  // 更新显示
  useEffect(() => {
    if (status === "running") {
      setDisplayTime(formatDuration(getElapsed()));
      intervalRef.current = setInterval(() => {
        setDisplayTime(formatDuration(getElapsed()));
      }, 200);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (startTimestamp) {
        setDisplayTime(formatDuration(getElapsed()));
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status, getElapsed]);

  // 保存分段到 localStorage
  useEffect(() => {
    if (laps.length > 0) {
      localStorage.setItem("timer-laps", JSON.stringify(laps));
    }
  }, [laps]);

  // 获取当前分类下的任务
  const filteredTasks = (allTasks || []).filter(
    (t) => t.categoryId === selectedCategoryId && t.status === "pending"
  );

  const selectedCategory = categories?.find((c) => c.id === selectedCategoryId);

  // 开始计时
  const handleStart = () => {
    if (!selectedCategoryId) {
      alert("请先选择分类");
      return;
    }
    const now = Date.now();
    setStartTimestamp(now);
    setStatus("running");
    setLaps([]);
    setDisplayTime("00:00:00");
    localStorage.removeItem("timer-laps");
    saveSession({
      selectedCategoryId,
      status: "running",
      startTimestamp: now,
      offsetSeconds,
    });
  };

  // 停止计时（保留分段记录）
  const handleStop = () => {
    // 保存最终时间到显示
    if (status === "running") {
      setDisplayTime(formatDuration(getElapsed()));
    }
    setStatus("idle");
    setStartTimestamp(null);
    setOffsetSeconds(0);
    clearSession();
    // 不清空 laps，保留分段记录可见
  };

  // 记录分段 — 弹出任务选择
  const handleLap = () => {
    if (status !== "running") {
      alert("请先开始计时");
      return;
    }
    if (!selectedCategoryId) {
      alert("请先选择分类");
      return;
    }
    if (filteredTasks.length === 0) {
      alert("该分类下没有任务");
      return;
    }
    setShowTaskModal(true);
  };

  // 选择任务记录分段
  const handleSelectTask = async (task: Task) => {
    const elapsed = getElapsed();
    const lastLapTotal = laps.length > 0 ? laps[laps.length - 1].totalTime : 0;
    const lapDuration = elapsed - lastLapTotal;

    const lap: LapRecord = {
      taskId: task.id,
      taskName: task.title,
      duration: lapDuration,
      totalTime: elapsed,
    };

    setLaps((prev) => [...prev, lap]);
    setShowTaskModal(false);

    // 保存分段到飞书
    try {
      await fetch(`/api/tasks/${task.id}/segment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          elapsedSeconds: lapDuration,
          note: "",
        }),
      });

      // 更新任务的 totalDuration
      await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalDuration: task.totalDuration + lapDuration,
        }),
      });
    } catch {
      console.error("保存分段记录失败");
    }
  };

  if (catLoading) {
    return (
      <AppShell>
        <LoadingSpinner />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
        {/* 页头 */}
        <h1 className="text-xl font-bold text-slate-800 mb-6">任务计时</h1>

        {/* 选择分类 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">选择分类</label>
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            disabled={status === "running"}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <option value="">-- 请选择分类 --</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* 显示该分类下的任务 */}
          {selectedCategoryId && (
            <div className="mt-3">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">该分类下的任务</label>
              {filteredTasks.length > 0 ? (
                <div className="space-y-1.5">
                  {filteredTasks.map((task) => (
                    <div
                      key={task.id}
                      className="px-3 py-2 bg-slate-50 rounded-lg text-sm text-slate-700"
                    >
                      {task.title}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">该分类下没有进行中的任务</p>
              )}
            </div>
          )}

          {/* 时间偏移 */}
          <div className="mt-3">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">起始时间偏移（秒）</label>
            <input
              type="number"
              value={offsetSeconds}
              onChange={(e) => setOffsetSeconds(Math.max(0, parseInt(e.target.value) || 0))}
              disabled={status === "running"}
              min={0}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />
          </div>
        </div>

        {/* 计时器 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4 text-center">
          <p className="text-5xl font-mono font-bold text-slate-800 tracking-wider">{displayTime}</p>
          {status === "running" && selectedCategory && (
            <p className="text-xs text-blue-600 mt-2">正在为「{selectedCategory.name}」计时</p>
          )}

          {/* 操作按钮 */}
          <div className="flex justify-center gap-3 mt-5">
            {status === "idle" ? (
              <Button size="lg" onClick={handleStart} disabled={!selectedCategoryId} className="px-6">
                <svg className="w-5 h-5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                开始计时
              </Button>
            ) : (
              <>
                <Button size="lg" onClick={handleLap}>
                  <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                  </svg>
                  记录分段
                </Button>
                <Button variant="danger" size="lg" onClick={handleStop}>
                  <svg className="w-5 h-5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 6h12v12H6z" />
                  </svg>
                  停止
                </Button>
              </>
            )}
          </div>
        </div>

        {/* 分段记录列表 */}
        {laps.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">分段记录</h2>
            <div className="space-y-2">
              {laps.map((lap, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2.5 px-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">#{i + 1}</span>
                    <span className="text-sm font-medium text-slate-700">{lap.taskName}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-blue-600 font-medium">+{lap.duration}s</span>
                    <span className="text-xs text-slate-400 ml-2">总计 {formatDuration(lap.totalTime)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 任务选择弹窗 */}
      <Modal open={showTaskModal} onClose={() => setShowTaskModal(false)} title="选择任务">
        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <button
              key={task.id}
              onClick={() => handleSelectTask(task)}
              className="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-sm font-medium text-slate-700 transition-colors"
            >
              {task.title}
            </button>
          ))}
        </div>
      </Modal>
    </AppShell>
  );
}
