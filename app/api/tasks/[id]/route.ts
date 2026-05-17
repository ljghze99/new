import { NextRequest, NextResponse } from "next/server";
import {
  findRecordById,
  updateRecord,
  deleteRecord,
  mapToTask,
  taskToFields,
} from "@/lib/feishu/bitable";

// PUT /api/tasks/:id — 更新任务
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 查找飞书记录
    const record = await findRecordById("FEISHU_TASKS_TABLE_ID", id);
    if (!record) {
      return NextResponse.json({ error: "任务不存在" }, { status: 404 });
    }

    // 构建更新字段
    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (body.title !== undefined) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.categoryId !== undefined) updates.categoryId = body.categoryId;
    if (body.status !== undefined) updates.status = body.status;
    if (body.totalDuration !== undefined) updates.totalDuration = body.totalDuration;
    if (body.offsetSeconds !== undefined) updates.offsetSeconds = body.offsetSeconds;

    await updateRecord("FEISHU_TASKS_TABLE_ID", record.record_id, updates);

    const updatedTask = mapToTask({ ...record, fields: { ...record.fields, ...updates } });
    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    const message = error instanceof Error ? error.message : "更新任务失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/tasks/:id — 删除任务
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const record = await findRecordById("FEISHU_TASKS_TABLE_ID", id);
    if (!record) {
      return NextResponse.json({ error: "任务不存在" }, { status: 404 });
    }

    await deleteRecord("FEISHU_TASKS_TABLE_ID", record.record_id);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "删除任务失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
