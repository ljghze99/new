"use client";

import type { TaskSegment } from "@/types";
import { SegmentItem } from "./segment-item";
import { EmptyState } from "@/components/ui/empty-state";

type SegmentListProps = {
  segments: TaskSegment[];
};

export function SegmentList({ segments }: SegmentListProps) {
  if (segments.length === 0) {
    return <EmptyState icon="⏱️" title="暂无记录" description="开始计时后将自动生成分段记录" />;
  }

  return (
    <div>
      {segments.map((seg) => (
        <SegmentItem key={seg.id} segment={seg} />
      ))}
    </div>
  );
}
