import { useQuery } from "@tanstack/react-query";
import type { StatsData } from "@/types";

export function useStats(type: "today" | "week" | "month" = "today") {
  return useQuery({
    queryKey: ["stats", type],
    queryFn: async () => {
      const res = await fetch(`/api/stats?type=${type}`);
      if (!res.ok) throw new Error("获取统计失败");
      const data = await res.json();
      return data.stats as StatsData;
    },
  });
}
