import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TimerState, TimerStatus } from "@/types";

type TimerActions = {
  start: (taskId: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setSegmentRecordId: (recordId: string | null) => void;
  getElapsed: () => number;
};

export type TimerStore = TimerState & TimerActions;

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      activeTaskId: null,
      status: "idle" as TimerStatus,
      startTimestamp: null,
      accumulatedSeconds: 0,
      currentSegmentRecordId: null,

      // 开始计时
      start: (taskId: string) => {
        set({
          activeTaskId: taskId,
          status: "running",
          startTimestamp: Date.now(),
          accumulatedSeconds: 0,
          currentSegmentRecordId: null,
        });
      },

      // 暂停计时
      pause: () => {
        const state = get();
        if (state.status !== "running" || !state.startTimestamp) return;

        const elapsedSinceStart = (Date.now() - state.startTimestamp) / 1000;
        set({
          status: "paused",
          accumulatedSeconds: state.accumulatedSeconds + elapsedSinceStart,
          startTimestamp: null,
        });
      },

      // 继续计时
      resume: () => {
        const state = get();
        if (state.status !== "paused") return;

        set({
          status: "running",
          startTimestamp: Date.now(),
        });
      },

      // 停止计时
      stop: () => {
        set({
          activeTaskId: null,
          status: "idle",
          startTimestamp: null,
          accumulatedSeconds: 0,
          currentSegmentRecordId: null,
        });
      },

      // 设置飞书 Segment 记录 ID
      setSegmentRecordId: (recordId: string | null) => {
        set({ currentSegmentRecordId: recordId });
      },

      // 计算实时已用时间
      getElapsed: () => {
        const state = get();
        let elapsed = state.accumulatedSeconds;
        if (state.status === "running" && state.startTimestamp) {
          elapsed += (Date.now() - state.startTimestamp) / 1000;
        }
        return elapsed;
      },
    }),
    {
      name: "timer-state", // localStorage key
    }
  )
);
