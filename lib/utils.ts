import { v4 as uuidv4 } from "uuid";

// 生成唯一 ID
export function generateId(): string {
  return uuidv4();
}

// 格式化时长（秒 → HH:MM:SS）
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return [hours, minutes, seconds]
    .map((v) => v.toString().padStart(2, "0"))
    .join(":");
}

// 格式化时长（秒 → 中文简短格式）
export function formatDurationShort(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}小时${minutes}分钟`;
  }
  if (minutes > 0) {
    const seconds = Math.floor(totalSeconds % 60);
    return seconds > 0 ? `${minutes}分${seconds}秒` : `${minutes}分钟`;
  }
  const seconds = Math.floor(totalSeconds);
  return `${seconds}秒`;
}

// 格式化日期
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// 获取今日开始时间戳
export function getTodayStart(): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}

// 获取本周开始时间戳（周一）
export function getWeekStart(): number {
  const now = new Date();
  const day = now.getDay() || 7; // 周日为 7
  now.setDate(now.getDate() - day + 1);
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}

// 获取本月开始时间戳
export function getMonthStart(): number {
  const now = new Date();
  now.setDate(1);
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}
