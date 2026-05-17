"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { CategoryList } from "@/components/category/category-list";
import { CategoryForm } from "@/components/category/category-form";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from "@/hooks/use-categories";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const { data: categories, isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [showCreate, setShowCreate] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const handleCreate = async (data: { name: string; color: string }) => {
    await createCategory.mutateAsync(data);
    setShowCreate(false);
  };

  const handleEdit = async (data: { name: string; color: string }) => {
    if (!editingCategory) return;
    await updateCategory.mutateAsync({ id: editingCategory.id, ...data });
    setEditingCategory(null);
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;
    await deleteCategory.mutateAsync(deletingCategory.id);
    setDeletingCategory(null);
  };

  return (
    <AppShell>
      <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
        {/* 页头 */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-slate-800">分类管理</h1>
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新增
          </Button>
        </div>

        {/* 分类列表 */}
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <CategoryList
            categories={categories || []}
            onSelect={(cat) => setEditingCategory(cat)}
          />
        )}

        {/* 创建分类弹窗 */}
        <Modal open={showCreate} onClose={() => setShowCreate(false)} title="新增分类">
          <CategoryForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            loading={createCategory.isPending}
          />
        </Modal>

        {/* 编辑分类弹窗 */}
        <Modal
          open={!!editingCategory}
          onClose={() => setEditingCategory(null)}
          title="编辑分类"
        >
          {editingCategory && (
            <div className="space-y-4">
              <CategoryForm
                initialName={editingCategory.name}
                initialColor={editingCategory.color}
                onSubmit={handleEdit}
                onCancel={() => setEditingCategory(null)}
              />
              <Button
                variant="danger"
                size="sm"
                className="w-full"
                onClick={() => {
                  setDeletingCategory(editingCategory);
                  setEditingCategory(null);
                }}
              >
                删除此分类
              </Button>
            </div>
          )}
        </Modal>

        {/* 删除确认 */}
        <ConfirmDialog
          open={!!deletingCategory}
          onClose={() => setDeletingCategory(null)}
          onConfirm={handleDelete}
          title="删除分类"
          message={`确定要删除「${deletingCategory?.name}」吗？该操作不可撤销。`}
          confirmText="删除"
        />
      </div>
    </AppShell>
  );
}
