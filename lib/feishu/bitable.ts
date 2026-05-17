// 飞书 Bitable CRUD 通用封装

import { getAppToken, getTableId, feishuRequest } from "./client";
import type {
  BitableRecord,
  BitableListResponse,
  BitableCreateResponse,
  Category,
  Task,
  TaskSegment,
} from "@/types";

// ========== 通用 CRUD ==========

// 列出记录
export async function listRecords(
  tableEnvKey: string,
  options: {
    filter?: string;
    pageSize?: number;
    pageToken?: string;
  } = {}
): Promise<BitableRecord[]> {
  const appToken = getAppToken();
  const tableId = getTableId(tableEnvKey);
  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records`;

  const params: Record<string, string> = {};
  if (options.filter) params.filter = options.filter;
  if (options.pageSize) params.page_size = String(options.pageSize);
  if (options.pageToken) params.page_token = options.pageToken;

  const allRecords: BitableRecord[] = [];
  let hasMore = true;
  let currentPageToken = options.pageToken;

  while (hasMore) {
    const pageParams = { ...params };
    if (currentPageToken) pageParams.page_token = currentPageToken;

    const data = await feishuRequest<BitableListResponse>(url, { params: pageParams });
    if (data.data.items) {
      allRecords.push(...data.data.items);
    }
    hasMore = data.data.has_more;
    currentPageToken = data.data.page_token;
  }

  return allRecords;
}

// 创建记录
export async function createRecord(
  tableEnvKey: string,
  fields: Record<string, unknown>
): Promise<BitableRecord> {
  const appToken = getAppToken();
  const tableId = getTableId(tableEnvKey);
  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records`;

  const data = await feishuRequest<BitableCreateResponse>(url, {
    method: "POST",
    body: { fields },
  });

  return data.data.record;
}

// 更新记录
export async function updateRecord(
  tableEnvKey: string,
  recordId: string,
  fields: Record<string, unknown>
): Promise<BitableRecord> {
  const appToken = getAppToken();
  const tableId = getTableId(tableEnvKey);
  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/${recordId}`;

  const data = await feishuRequest<BitableCreateResponse>(url, {
    method: "PUT",
    body: { fields },
  });

  return data.data.record;
}

// 删除记录
export async function deleteRecord(
  tableEnvKey: string,
  recordId: string
): Promise<void> {
  const appToken = getAppToken();
  const tableId = getTableId(tableEnvKey);
  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/${recordId}`;

  await feishuRequest(url, { method: "DELETE" });
}

// 查找单条记录（通过自定义 id 字段）
export async function findRecordById(
  tableEnvKey: string,
  id: string
): Promise<BitableRecord | null> {
  const records = await listRecords(tableEnvKey, {
    filter: `CurrentValue.[id] = "${id}"`,
    pageSize: 1,
  });
  return records[0] || null;
}

// ========== 数据映射 ==========

// Bitable 记录 → Category
export function mapToCategory(record: BitableRecord): Category {
  const f = record.fields;
  return {
    id: String(f.id || ""),
    name: String(f.name || ""),
    color: String(f.color || "#3B82F6"),
    createdAt: f.createdAt ? new Date(f.createdAt as number).toISOString() : new Date().toISOString(),
  };
}

// Category → Bitable 字段
export function categoryToFields(cat: Partial<Category>): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  if (cat.id !== undefined) fields.id = cat.id;
  if (cat.name !== undefined) fields.name = cat.name;
  if (cat.color !== undefined) fields.color = cat.color;
  if (cat.createdAt !== undefined) fields.createdAt = new Date(cat.createdAt).getTime();
  return fields;
}

// Bitable 记录 → Task
export function mapToTask(record: BitableRecord): Task {
  const f = record.fields;
  return {
    id: String(f.id || ""),
    title: String(f.title || ""),
    description: String(f.description || ""),
    categoryId: String(f.categoryId || ""),
    status: (f.status as "pending" | "completed") || "pending",
    totalDuration: Number(f.totalDuration || 0),
    offsetSeconds: Number(f.offsetSeconds || 0),
    createdAt: f.createdAt ? new Date(f.createdAt as number).toISOString() : new Date().toISOString(),
    updatedAt: f.updatedAt ? new Date(f.updatedAt as number).toISOString() : new Date().toISOString(),
  };
}

// Task → Bitable 字段
export function taskToFields(task: Partial<Task>): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  if (task.id !== undefined) fields.id = task.id;
  if (task.title !== undefined) fields.title = task.title;
  if (task.description !== undefined) fields.description = task.description;
  if (task.categoryId !== undefined) fields.categoryId = task.categoryId;
  if (task.status !== undefined) fields.status = task.status;
  if (task.totalDuration !== undefined) fields.totalDuration = task.totalDuration;
  if (task.offsetSeconds !== undefined) fields.offsetSeconds = task.offsetSeconds;
  if (task.createdAt !== undefined) fields.createdAt = new Date(task.createdAt).getTime();
  if (task.updatedAt !== undefined) fields.updatedAt = new Date(task.updatedAt).getTime();
  return fields;
}

// Bitable 记录 → TaskSegment
export function mapToSegment(record: BitableRecord): TaskSegment {
  const f = record.fields;
  return {
    id: String(f.id || ""),
    taskId: String(f.taskId || ""),
    elapsedSeconds: Number(f.elapsedSeconds || 0),
    timestamp: f.timestamp ? new Date(f.timestamp as number).toISOString() : new Date().toISOString(),
    note: String(f.note || ""),
  };
}

// TaskSegment → Bitable 字段
export function segmentToFields(seg: Partial<TaskSegment>): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  if (seg.id !== undefined) fields.id = seg.id;
  if (seg.taskId !== undefined) fields.taskId = seg.taskId;
  if (seg.elapsedSeconds !== undefined) fields.elapsedSeconds = seg.elapsedSeconds;
  if (seg.timestamp !== undefined) fields.timestamp = new Date(seg.timestamp).getTime();
  if (seg.note !== undefined) fields.note = seg.note;
  return fields;
}
