import { NextRequest, NextResponse } from "next/server";
import {
  findRecordById,
  updateRecord,
  findRecordById as findSegmentByRecordId,
} from "@/lib/feishu/bitable";

// POST /api/tasks/:id/stop — 停止计时，更新 Segment + Task
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { elapsedSeconds = 0, recordId } = body;

    // 更新 Segment 的 elapsedSeconds
    if (recordId) {
      try {
        await updateRecord("FEISHU_SEGMENTS_TABLE_ID", recordId, {
          elapsedSeconds: Math.floor(elapsedSeconds),
        });
      } catch {
        console.error("更新 Segment 记录失败");
      }
    }

    // 更新 Task 的 totalDuration
    const taskRecord = await findRecordById("FEISHU_TASKS_TABLE_ID", id);
    if (taskRecord) {
      const currentDuration = Number(taskRecord.fields.totalDuration || 0);
      const newDuration = currentDuration + Math.floor(elapsedSeconds);

      await updateRecord("FEISHU_TASKS_TABLE_ID", taskRecord.record_id, {
        totalDuration: newDuration,
        updatedAt: Date.now(),
      });
    }

    return NextResponse.json({ success: true, elapsedSeconds: Math.floor(elapsedSeconds) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "停止计时失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
