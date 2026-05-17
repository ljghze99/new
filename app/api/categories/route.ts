import { NextRequest, NextResponse } from "next/server";
import { listRecords, createRecord, mapToCategory, categoryToFields } from "@/lib/feishu/bitable";
import { generateId } from "@/lib/utils";

// GET /api/categories — 获取所有分类
export async function GET() {
  try {
    const records = await listRecords("FEISHU_CATEGORIES_TABLE_ID");
    const categories = records.map(mapToCategory);
    return NextResponse.json({ categories });
  } catch (error) {
    const message = error instanceof Error ? error.message : "获取分类失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/categories — 创建分类
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
    }

    const now = new Date().toISOString();
    const category = {
      id: generateId(),
      name: name.trim(),
      color: color || "#3B82F6",
      createdAt: now,
    };

    const fields = categoryToFields(category);
    await createRecord("FEISHU_CATEGORIES_TABLE_ID", fields);

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "创建分类失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
