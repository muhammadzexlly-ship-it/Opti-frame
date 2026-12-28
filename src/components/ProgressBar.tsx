"use client";

import { Loader2 } from "lucide-react";

interface ProgressBarProps {
  status: string;
  progress: number;
}

export default function ProgressBar({ status, progress }: ProgressBarProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium text-zinc-200">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
          {status}
        </span>
        <span className="font-mono text-xs text-emerald-400">{progress}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${Math.max(progress, 5)}%` }}
        />
      </div>
    </div>
  );
}
