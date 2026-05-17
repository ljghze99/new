import { NextRequest, NextResponse } from "next/server";
import { createRecord, segmentToFields, findRecordById, updateRecord, taskToFields } from "@/lib/feishu/bitable";
import { generateId } from "@/lib/utils";

// POST /api/tasks/:id/start — 开始计时，创建 Segment 记录
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const now = new Date().toISOString();

    // 创建 Segment 记录
    const segmentId = generateId();
    const fields = segmentToFields({
      id: segmentId,
      taskId: id,
      elapsedSeconds: 0,
      timestamp: now,
      note: "",
    });

    const record = await createRecord("FEISHU_SEGMENTS_TABLE_ID", fields);

    // 更新任务的 offsetSeconds（记录开始时间戳）
    const taskRecord = await findRecordById("FEISHU_TASKS_TABLE_ID", id);
    if (taskRecord) {
      await updateRecord("FEISHU_TASKS_TABLE_ID", taskRecord.record_id, {
        updatedAt: Date.now(),
      });
    }

    return NextResponse.json({
      segmentId,
      recordId: record.record_id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "开始计时失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
