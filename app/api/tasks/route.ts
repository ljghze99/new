import { NextRequest, NextResponse } from "next/server";
import { listRecords, createRecord, mapToTask, taskToFields } from "@/lib/feishu/bitable";
import { generateId } from "@/lib/utils";

// GET /api/tasks — 获取任务列表，支持 ?categoryId=&status= 过滤
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const status = searchParams.get("status");

    // 构建飞书 filter 表达式
    const conditions: string[] = [];
    if (categoryId) {
      conditions.push(`CurrentValue.[categoryId] = "${categoryId}"`);
    }
    if (status) {
      conditions.push(`CurrentValue.[status] = "${status}"`);
    }

    const filter = conditions.length > 0 ? `AND(${conditions.join(",")})` : undefined;

    const records = await listRecords("FEISHU_TASKS_TABLE_ID", { filter });
    const tasks = records.map(mapToTask);

    // 按创建时间倒序
    tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ tasks });
  } catch (error) {
    const message = error instanceof Error ? error.message : "获取任务失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/tasks — 创建任务
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, categoryId } = body;

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "任务标题不能为空" }, { status: 400 });
    }
    if (!categoryId) {
      return NextResponse.json({ error: "请选择分类" }, { status: 400 });
    }

    const now = new Date().toISOString();
    const task = {
      id: generateId(),
      title: title.trim(),
      description: description || "",
      categoryId,
      status: "pending" as const,
      totalDuration: 0,
      offsetSeconds: 0,
      createdAt: now,
      updatedAt: now,
    };

    const fields = taskToFields(task);
    await createRecord("FEISHU_TASKS_TABLE_ID", fields);

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "创建任务失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
