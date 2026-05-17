// 分类
export type Category = {
  id: string;
  name: string;
  color: string;
  createdAt: string;
};

// 任务
export type Task = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  status: "pending" | "completed";
  totalDuration: number; // 累计秒数
  offsetSeconds: number; // 偏移秒数
  createdAt: string;
  updatedAt: string;
};

// 任务分段记录
export type TaskSegment = {
  id: string;
  taskId: string;
  elapsedSeconds: number;
  timestamp: string;
  note: string;
};

// 计时器状态
export type TimerStatus = "idle" | "running" | "paused";

export type TimerState = {
  activeTaskId: string | null;
  status: TimerStatus;
  startTimestamp: number | null;
  accumulatedSeconds: number;
  currentSegmentRecordId: string | null;
};

// 统计数据
export type StatsData = {
  totalDuration: number;
  taskCount: number;
  longestTask: { title: string; duration: number } | null;
  categoryBreakdown: { categoryId: string; categoryName: string; color: string; duration: number }[];
};

// 飞书 Bitable 记录
export type BitableRecord = {
  record_id: string;
  fields: Record<string, unknown>;
};

// 飞书 API 响应
export type BitableListResponse = {
  code: number;
  msg: string;
  data: {
    items?: BitableRecord[];
    total: number;
    has_more: boolean;
    page_token?: string;
  };
};

export type BitableCreateResponse = {
  code: number;
  msg: string;
  data: {
    record: BitableRecord;
  };
};
