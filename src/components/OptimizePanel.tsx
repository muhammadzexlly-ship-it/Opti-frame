"use client";

import { Zap, SlidersHorizontal, ShieldCheck, Tag } from "lucide-react";

interface OptimizePanelProps {
  mode: "remux" | "smartfit";
  setMode: (mode: "remux" | "smartfit") => void;
  stripMetadata: boolean;
  setStripMetadata: (val: boolean) => void;
  watermark: string;
  setWatermark: (val: string) => void;
  needsReencode: boolean;
  targetVideoKbps: number;
  onStart: () => void;
  disabled?: boolean;
}

export default function OptimizePanel({
  mode,
  setMode,
  stripMetadata,
  setStripMetadata,
  watermark,
  setWatermark,
  needsReencode,
  targetVideoKbps,
  onStart,
  disabled,
}: OptimizePanelProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
        <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
        Pengaturan Optimasi
      </div>

      {/* Mode Selection */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("remux")}
          disabled={disabled}
          className={`rounded-xl border p-3.5 text-left transition ${
            mode === "remux"
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-zinc-100">Lossless Remux</span>
            <Zap className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Tanpa render ulang (-c copy). Bitrate asli utuh &amp; pindah moov ke depan.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode("smartfit")}
          disabled={disabled}
          className={`rounded-xl border p-3.5 text-left transition ${
            mode === "smartfit"
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-zinc-100">Smart Fit 50 MB</span>
            <span className="text-xs font-medium text-emerald-400">~{targetVideoKbps} kbps</span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            {needsReencode
              ? "Disarankan: file sumber > 50 MB atau > 1080p."
              : "Opsional: encode ulang ke 1080p agar pas di bawah 50 MB."}
          </p>
        </button>
      </div>

      {/* Strip Metadata Toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-400" />
          <div>
            <div className="text-sm font-medium text-zinc-100">Hapus Metadata / Tag Lavf</div>
            <div className="text-xs text-zinc-400">Membersihkan jejak metadata (-map_metadata -1)</div>
          </div>
        </div>
        <input
          type="checkbox"
          checked={stripMetadata}
          onChange={(e) => setStripMetadata(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4 accent-emerald-500"
        />
      </label>

      {/* Custom Free Box Watermark */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-100">
          <Tag className="h-4 w-4 text-emerald-400" />
          Watermark Box <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">free</code> (Opsional)
        </div>
        <input
          type="text"
          value={watermark}
          onChange={(e) => setWatermark(e.target.value)}
          disabled={disabled}
          placeholder="Contoh: OPTIFRAME_CLEAN"
          maxLength={64}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1.5 text-xs text-zinc-500">
          Disisipkan aman di akhir file sebagai box MP4 <code className="text-zinc-400">free</code> valid tanpa merusak header <code className="text-zinc-400">mdat</code>.
        </p>
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={disabled}
        className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {mode === "remux" ? "Proses Lossless Remux Sekarang" : "Proses Smart Fit 50 MB"}
      </button>
    </div>
  );
}
