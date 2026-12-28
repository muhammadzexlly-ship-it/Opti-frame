"use client";

import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { Mp4Inspection } from "@/lib/mp4Parser";
import { formatBytes, formatDuration } from "@/lib/bitrateCalc";

interface MetadataCardProps {
  title: string;
  fileName: string;
  width?: number;
  height?: number;
  duration?: number;
  inspection: Mp4Inspection;
  accent?: "zinc" | "emerald";
}

export default function MetadataCard({
  title,
  fileName,
  width,
  height,
  duration,
  inspection,
  accent = "zinc",
}: MetadataCardProps) {
  const estBitrateMbps =
    duration && duration > 0
      ? ((inspection.fileSize * 8) / (duration * 1_000_000)).toFixed(1)
      : null;

  const borderClass = accent === "emerald" ? "border-emerald-500/40" : "border-zinc-800";

  return (
    <div className={`rounded-2xl border ${borderClass} bg-zinc-900/80 p-5`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{title}</h3>
        {inspection.hasFaststart ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> faststart OK
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" /> moov di belakang
          </span>
        )}
      </div>

      <p className="mb-4 truncate text-sm font-medium text-zinc-200" title={fileName}>
        {fileName}
      </p>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-zinc-950/60 p-3">
          <div className="text-xs text-zinc-500">Ukuran File</div>
          <div className="mt-0.5 font-semibold text-zinc-100">{formatBytes(inspection.fileSize)}</div>
        </div>
        <div className="rounded-xl bg-zinc-950/60 p-3">
          <div className="text-xs text-zinc-500">Bitrate Rata-rata</div>
          <div className="mt-0.5 font-semibold text-zinc-100">
            {estBitrateMbps ? `${estBitrateMbps} Mb/s` : "-"}
          </div>
        </div>
        {width && height ? (
          <div className="rounded-xl bg-zinc-950/60 p-3">
            <div className="text-xs text-zinc-500">Resolusi</div>
            <div className="mt-0.5 font-semibold text-zinc-100">
              {width} × {height}
            </div>
          </div>
        ) : null}
        {duration ? (
          <div className="rounded-xl bg-zinc-950/60 p-3">
            <div className="text-xs text-zinc-500">Durasi</div>
            <div className="mt-0.5 font-semibold text-zinc-100">{formatDuration(duration)}</div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-zinc-300">
          <Info className="h-3 w-3 text-zinc-400" />
          Urutan atom: {inspection.atoms.slice(0, 6).map((a) => a.type).join(" → ")}
        </span>
        {!inspection.mdatValid && (
          <span className="rounded-md bg-red-500/15 px-2 py-1 text-red-400">
            Header mdat tidak standar
          </span>
        )}
        {inspection.detectedFreeText && (
          <span className="rounded-md bg-sky-500/15 px-2 py-1 text-sky-400">
            WM free: {inspection.detectedFreeText}
          </span>
        )}
      </div>
    </div>
  );
}
