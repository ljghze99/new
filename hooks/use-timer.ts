"use client";

import { useEffect, useState, useCallback } from "react";
import { useTimerStore } from "@/stores/timer-store";
import { formatDuration } from "@/lib/utils";

export function useTimer() {
  const store = useTimerStore();
  const [displayTime, setDisplayTime] = useState("00:00:00");

  // 每 200ms 刷新显示
  useEffect(() => {
    if (store.status !== "running") {
      // 非运行状态也更新一次显示
      const elapsed = store.getElapsed();
      setDisplayTime(formatDuration(elapsed));
      return;
    }

    const interval = setInterval(() => {
      const elapsed = store.getElapsed();
      setDisplayTime(formatDuration(elapsed));
    }, 200);

    return () => clearInterval(interval);
  }, [store.status]);

  // 开始计时
  const startTimer = useCallback(
    async (taskId: string) => {
      // 先更新本地状态
      store.start(taskId);

      // 后台调用 API 创建 Segment
      try {
        const res = await fetch(`/api/tasks/${taskId}/start`, { method: "POST" });
        if (res.ok) {
          const data = await res.json();
          store.setSegmentRecordId(data.recordId);
        }
      } catch {
        // API 失败不影响本地计时
        console.error("创建分段记录失败");
      }
    },
    [store]
  );

  // 暂停计时（纯本地操作）
  const pauseTimer = useCallback(() => {
    store.pause();
  }, [store]);

  // 继续计时
  const resumeTimer = useCallback(() => {
    store.resume();
  }, [store]);

  // 停止计时
  const stopTimer = useCallback(async () => {
    const elapsed = store.getElapsed();
    const taskId = store.activeTaskId;
    const recordId = store.currentSegmentRecordId;

    // 先重置本地状态
    store.stop();

    // 后台调用 API 保存
    if (taskId) {
      try {
        await fetch(`/api/tasks/${taskId}/stop`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ elapsedSeconds: Math.floor(elapsed), recordId }),
        });
      } catch {
        console.error("保存计时记录失败");
      }
    }
  }, [store]);

  return {
    // 状态
    activeTaskId: store.activeTaskId,
    status: store.status,
    displayTime,
    elapsed: store.getElapsed(),

    // 方法
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
  };
}
