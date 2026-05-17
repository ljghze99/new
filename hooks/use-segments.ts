import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { TaskSegment } from "@/types";
import { listRecords, mapToSegment } from "@/lib/feishu/bitable";

// 获取分段记录
export function useSegments(taskId: string | undefined) {
  return useQuery({
    queryKey: ["segments", taskId],
    queryFn: async () => {
      if (!taskId) return [];
      const filter = `CurrentValue.[taskId] = "${taskId}"`;
      const records = await listRecords("FEISHU_SEGMENTS_TABLE_ID", { filter });
      const segments = records.map(mapToSegment);
      // 按时间倒序
      segments.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      return segments;
    },
    enabled: !!taskId,
  });
}

// 刷新分段记录
export function useRefeshSegments() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["segments"] });
  };
}
