import { NextRequest, NextResponse } from "next/server";
import { listRecords, mapToTask, mapToCategory, mapToSegment } from "@/lib/feishu/bitable";
import { getTodayStart, getWeekStart, getMonthStart } from "@/lib/utils";
import type { Task, Category, TaskSegment, StatsData } from "@/types";

// GET /api/stats?type=today|week|month
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "today";

    // 获取时间范围
    let startTime: number;
    switch (type) {
      case "week":
        startTime = getWeekStart();
        break;
      case "month":
        startTime = getMonthStart();
        break;
      default:
        startTime = getTodayStart();
    }

    // 获取所有数据
    const [taskRecords, categoryRecords, segmentRecords] = await Promise.all([
      listRecords("FEISHU_TASKS_TABLE_ID"),
      listRecords("FEISHU_CATEGORIES_TABLE_ID"),
      listRecords("FEISHU_SEGMENTS_TABLE_ID"),
    ]);

    const tasks = taskRecords.map(mapToTask);
    const categories = categoryRecords.map(mapToCategory);
    const allSegments = segmentRecords.map(mapToSegment);

    // 过滤时间范围内的分段记录
    const filteredSegments = allSegments.filter(
      (seg) => new Date(seg.timestamp).getTime() >= startTime
    );

    // 计算总时长
    const totalDuration = filteredSegments.reduce((sum, seg) => sum + seg.elapsedSeconds, 0);

    // 计算涉及的任务数
    const taskIds = new Set(filteredSegments.map((seg) => seg.taskId));
    const taskCount = taskIds.size;

    // 最长任务
    let longestTask: StatsData["longestTask"] = null;
    if (filteredSegments.length > 0) {
      const taskDurations: Record<string, number> = {};
      filteredSegments.forEach((seg) => {
        taskDurations[seg.taskId] = (taskDurations[seg.taskId] || 0) + seg.elapsedSeconds;
      });
      const longestId = Object.entries(taskDurations).sort(([, a], [, b]) => b - a)[0]?.[0];
      if (longestId) {
        const task = tasks.find((t) => t.id === longestId);
        longestTask = {
          title: task?.title || "未知任务",
          duration: taskDurations[longestId],
        };
      }
    }

    // 按分类汇总
    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const categoryDurations: Record<string, number> = {};
    filteredSegments.forEach((seg) => {
      const task = tasks.find((t) => t.id === seg.taskId);
      if (task) {
        categoryDurations[task.categoryId] =
          (categoryDurations[task.categoryId] || 0) + seg.elapsedSeconds;
      }
    });

    const categoryBreakdown = Object.entries(categoryDurations)
      .map(([catId, duration]) => {
        const cat = categoryMap.get(catId);
        return {
          categoryId: catId,
          categoryName: cat?.name || "未分类",
          color: cat?.color || "#94A3B8",
          duration,
        };
      })
      .sort((a, b) => b.duration - a.duration);

    return NextResponse.json({
      stats: {
        totalDuration,
        taskCount,
        longestTask,
        categoryBreakdown,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "获取统计失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
