"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category, Task } from "@/types";

type TaskFormProps = {
  categories: Category[];
  initialTask?: Task;
  onSubmit: (data: { title: string; description: string; categoryId: string }) => void;
  onCancel: () => void;
  loading?: boolean;
};

export function TaskForm({ categories, initialTask, onSubmit, onCancel, loading = false }: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title || "");
  const [description, setDescription] = useState(initialTask?.description || "");
  const [categoryId, setCategoryId] = useState(initialTask?.categoryId || categories[0]?.id || "");

  const isEdit = !!initialTask;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !categoryId) return;
    onSubmit({ title: title.trim(), description: description.trim(), categoryId });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="任务标题"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="输入任务标题"
        autoFocus
      />
      <div className="space-y-1">
        <label className="block text-sm font-medium text-slate-700">描述（可选）</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="任务描述..."
          rows={3}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
        />
      </div>
      <div className="space-y-1">
        <label className="block text-sm font-medium text-slate-700">分类</label>
        {categories.length === 0 ? (
          <p className="text-sm text-slate-400">请先创建分类</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  categoryId === cat.id
                    ? "text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                style={categoryId === cat.id ? { backgroundColor: cat.color } : undefined}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          取消
        </Button>
        <Button type="submit" disabled={!title.trim() || !categoryId || loading} className="flex-1">
          {loading ? "保存中..." : isEdit ? "保存" : "创建任务"}
        </Button>
      </div>
    </form>
  );
}
