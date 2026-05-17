import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Task } from "@/types";

// 获取任务列表
export function useTasks(params?: { categoryId?: string; status?: string }) {
  const searchParams = new URLSearchParams();
  if (params?.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params?.status) searchParams.set("status", params.status);
  const query = searchParams.toString();

  return useQuery({
    queryKey: ["tasks", query],
    queryFn: async () => {
      const url = `/api/tasks${query ? `?${query}` : ""}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("获取任务失败");
      const data = await res.json();
      return data.tasks as Task[];
    },
  });
}

// 创建任务
export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { title: string; description?: string; categoryId: string }) => {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("创建任务失败");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

// 更新任务
export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Task> & { id: string }) => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("更新任务失败");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

// 删除任务
export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除任务失败");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}
