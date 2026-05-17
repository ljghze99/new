import { NextRequest, NextResponse } from "next/server";
import {
  findRecordById,
  updateRecord,
  deleteRecord,
  mapToCategory,
  categoryToFields,
} from "@/lib/feishu/bitable";

// PUT /api/categories/:id — 更新分类
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const record = await findRecordById("FEISHU_CATEGORIES_TABLE_ID", id);
    if (!record) {
      return NextResponse.json({ error: "分类不存在" }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.color !== undefined) updates.color = body.color;

    await updateRecord("FEISHU_CATEGORIES_TABLE_ID", record.record_id, updates);

    const updated = mapToCategory({ ...record, fields: { ...record.fields, ...updates } });
    return NextResponse.json({ category: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "更新分类失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/categories/:id — 删除分类
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const record = await findRecordById("FEISHU_CATEGORIES_TABLE_ID", id);
    if (!record) {
      return NextResponse.json({ error: "分类不存在" }, { status: 404 });
    }

    await deleteRecord("FEISHU_CATEGORIES_TABLE_ID", record.record_id);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "删除分类失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
