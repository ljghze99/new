import { NextRequest, NextResponse } from "next/server";
import { createRecord, segmentToFields } from "@/lib/feishu/bitable";
import { generateId } from "@/lib/utils";

// POST /api/tasks/:id/segment — 手动添加分段记录
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { elapsedSeconds, note } = body;

    if (!elapsedSeconds || elapsedSeconds <= 0) {
      return NextResponse.json({ error: "时长必须大于 0" }, { status: 400 });
    }

    const segmentId = generateId();
    const now = new Date().toISOString();
    const fields = segmentToFields({
      id: segmentId,
      taskId: id,
      elapsedSeconds: Math.floor(elapsedSeconds),
      timestamp: now,
      note: note || "",
    });

    const record = await createRecord("FEISHU_SEGMENTS_TABLE_ID", fields);

    return NextResponse.json({ segmentId, recordId: record.record_id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "添加分段记录失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
