"use client";

import { useRef } from "react";
import { Upload, Film } from "lucide-react";

interface VideoDropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export default function VideoDropzone({ onFileSelect, disabled }: VideoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.includes("mp4") && !file.name.toLowerCase().endsWith(".mp4")) {
      alert("Pilih file video berformat MP4 ya.");
      return;
    }
    onFileSelect(file);
  };

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!disabled) handleFiles(e.dataTransfer.files);
      }}
      className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900/60 p-8 text-center transition hover:border-emerald-500/70 hover:bg-zinc-900 ${
        disabled ? "pointer-events-none opacity-50" : ""
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,.mp4"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 transition group-hover:scale-105">
        <Upload className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold text-zinc-100">Pilih Video MP4 dari Galeri</h2>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
        100% proses lokal di perangkat kamu — file tidak pernah dikirim ke server.
      </p>
      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
        <Film className="h-3.5 w-3.5 text-emerald-400" />
        Target ideal: 1080p • Maks 50 MB
      </div>
    </div>
  );
}
