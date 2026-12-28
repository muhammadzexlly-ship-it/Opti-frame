"use client";

import { useState } from "react";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import VideoDropzone from "@/components/VideoDropzone";
import MetadataCard from "@/components/MetadataCard";
import OptimizePanel from "@/components/OptimizePanel";
import ProgressBar from "@/components/ProgressBar";
import {
  inspectMp4File,
  appendFreeWatermarkBox,
  Mp4Inspection,
} from "@/lib/mp4Parser";
import { calculateSmartFit, BitratePlan } from "@/lib/bitrateCalc";
import { processVideoWithFFmpeg } from "@/lib/ffmpeg";

interface VideoMeta {
  width: number;
  height: number;
  duration: number;
}

function readVideoMeta(file: File): Promise<VideoMeta> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    const url = URL.createObjectURL(file);
    video.src = url;
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: video.videoWidth || 0,
        height: video.videoHeight || 0,
        duration: video.duration || 0,
      });
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0, duration: 0 });
    };
  });
}

export default function HomePage() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [videoMeta, setVideoMeta] = useState<VideoMeta | null>(null);
  const [beforeInspection, setBeforeInspection] = useState<Mp4Inspection | null>(null);
  const [plan, setPlan] = useState<BitratePlan | null>(null);

  const [mode, setMode] = useState<"remux" | "smartfit">("remux");
  const [stripMetadata, setStripMetadata] = useState(true);
  const [watermark, setWatermark] = useState("OPTIFRAME_CLEAN");

  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [afterInspection, setAfterInspection] = useState<Mp4Inspection | null>(null);

  const handleReset = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setSourceFile(null);
    setVideoMeta(null);
    setBeforeInspection(null);
    setPlan(null);
    setResultBlob(null);
    setResultUrl(null);
    setAfterInspection(null);
    setErrorMsg(null);
    setProgress(0);
    setStatus("");
  };

  const handleFileSelect = async (file: File) => {
    handleReset();
    setSourceFile(file);
    try {
      const [meta, inspection] = await Promise.all([
        readVideoMeta(file),
        inspectMp4File(file),
      ]);
      const bitratePlan = calculateSmartFit(
        file.size,
        meta.duration,
        meta.width,
        meta.height
      );
      setVideoMeta(meta);
      setBeforeInspection(inspection);
      setPlan(bitratePlan);
      setMode(bitratePlan.needsReencode ? "smartfit" : "remux");
    } catch {
      setErrorMsg("Gagal membaca metadata file MP4.");
    }
  };

  const handleStart = async () => {
    if (!sourceFile || !plan) return;
    setProcessing(true);
    setErrorMsg(null);
    setProgress(5);
    setResultBlob(null);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }

    try {
      const outputData = await processVideoWithFFmpeg(sourceFile, {
        mode,
        stripMetadata,
        targetVideoKbps: plan.targetVideoKbps,
        targetAudioKbps: plan.targetAudioKbps,
        onProgress: setProgress,
        onStatus: setStatus,
      });

      setStatus("Menyuntikkan watermark box free yang valid...");
      const finalBytes = watermark.trim()
        ? appendFreeWatermarkBox(outputData, watermark)
        : outputData;

      const blob = new Blob([finalBytes as BlobPart], { type: "video/mp4" });
      const url = URL.createObjectURL(blob);
      const after = await inspectMp4File(blob);

      setResultBlob(blob);
      setResultUrl(url);
      setAfterInspection(after);
      setProgress(100);
      setStatus("Selesai!");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses video di browser."
      );
    } finally {
      setProcessing(false);
    }
  };

  const outputName = sourceFile
    ? sourceFile.name.replace(/\.mp4$/i, "") + "_optiframe.mp4"
    : "output_optiframe.mp4";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      {/* Header */}
      <header className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
          <Sparkles className="h-3.5 w-3.5" /> 100% Client-Side • Tanpa Upload Server
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
          OptiFrame
        </h1>
        <p className="mt-2 text-sm text-zinc-400 sm:text-base">
          Optimizer video 1080p / maks 50 MB: cek atom MP4, Lossless Remux (
          <code className="text-zinc-300">faststart</code>), bersih metadata, &amp; WM box{" "}
          <code className="text-zinc-300">free</code>.
        </p>
      </header>

      <div className="space-y-6">
        {!sourceFile ? (
          <VideoDropzone onFileSelect={handleFileSelect} />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Hasil Inspeksi
              </span>
              <button
                type="button"
                onClick={handleReset}
                disabled={processing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Ganti Video
              </button>
            </div>

            {beforeInspection && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <MetadataCard
                  title="Before (Asli)"
                  fileName={sourceFile.name}
                  width={videoMeta?.width}
                  height={videoMeta?.height}
                  duration={videoMeta?.duration}
                  inspection={beforeInspection}
                />
                {afterInspection ? (
                  <MetadataCard
                    title="After (Hasil)"
                    fileName={outputName}
                    width={videoMeta?.width}
                    height={videoMeta?.height}
                    duration={videoMeta?.duration}
                    inspection={afterInspection}
                    accent="emerald"
                  />
                ) : (
                  <div className="flex items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-6 text-center text-sm text-zinc-500">
                    Hasil perbandingan akan muncul di sini setelah proses selesai.
                  </div>
                )}
              </div>
            )}

            {plan && !resultUrl && !processing && (
              <OptimizePanel
                mode={mode}
                setMode={setMode}
                stripMetadata={stripMetadata}
                setStripMetadata={setStripMetadata}
                watermark={watermark}
                setWatermark={setWatermark}
                needsReencode={plan.needsReencode}
                targetVideoKbps={plan.targetVideoKbps}
                onStart={handleStart}
              />
            )}

            {processing && <ProgressBar status={status} progress={progress} />}

            {errorMsg && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
                {errorMsg}
              </div>
            )}

            {resultUrl && resultBlob && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={resultUrl}
                  download={outputName}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" />
                  Download {outputName}
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  Proses Video Lain
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="mt-12 text-center text-xs text-zinc-600">
        Diproses 100% lokal di browser dengan FFmpeg.wasm &amp; ISO BMFF Parser.
      </footer>
    </main>
  );
}
