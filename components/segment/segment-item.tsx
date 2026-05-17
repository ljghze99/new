"use client";

import type { TaskSegment } from "@/types";
import { formatDuration, formatDate } from "@/lib/utils";

type SegmentItemProps = {
  segment: TaskSegment;
};

export function SegmentItem({ segment }: SegmentItemProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-700">
          {formatDuration(segment.elapsedSeconds)}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">{formatDate(segment.timestamp)}</p>
        {segment.note && <p className="text-xs text-slate-500 mt-1">{segment.note}</p>}
      </div>
    </div>
  );
}
