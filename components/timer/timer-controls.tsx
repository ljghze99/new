"use client";

import { Button } from "@/components/ui/button";

type TimerControlsProps = {
  status: "idle" | "running" | "paused";
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  loading?: boolean;
};

export function TimerControls({
  status,
  onStart,
  onPause,
  onResume,
  onStop,
}: TimerControlsProps) {
  if (status === "idle") {
    return (
      <div className="flex justify-center">
        <Button size="lg" onClick={onStart} className="px-8">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          开始计时
        </Button>
      </div>
    );
  }

  if (status === "running") {
    return (
      <div className="flex justify-center gap-3">
        <Button variant="secondary" size="lg" onClick={onPause}>
          <svg className="w-5 h-5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
          暂停
        </Button>
        <Button variant="danger" size="lg" onClick={onStop}>
          <svg className="w-5 h-5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 6h12v12H6z" />
          </svg>
          停止
        </Button>
      </div>
    );
  }

  // paused
  return (
    <div className="flex justify-center gap-3">
      <Button size="lg" onClick={onResume} className="px-8">
        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
        继续
      </Button>
      <Button variant="danger" size="lg" onClick={onStop}>
        <svg className="w-5 h-5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 6h12v12H6z" />
        </svg>
        停止
      </Button>
    </div>
  );
}
