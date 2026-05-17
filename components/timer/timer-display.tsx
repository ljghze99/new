"use client";

type TimerDisplayProps = {
  displayTime: string;
  status: "idle" | "running" | "paused";
};

export function TimerDisplay({ displayTime, status }: TimerDisplayProps) {
  const statusText: Record<string, string> = {
    idle: "未开始",
    running: "计时中...",
    paused: "已暂停",
  };

  const statusColor: Record<string, string> = {
    idle: "text-slate-400",
    running: "text-green-600",
    paused: "text-amber-500",
  };

  return (
    <div className="text-center py-6">
      <p className="text-5xl font-mono font-bold text-slate-800 tracking-wider">{displayTime}</p>
      <p className={`text-sm mt-2 font-medium ${statusColor[status]}`}>{statusText[status]}</p>
    </div>
  );
}
