import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpegInstance: FFmpeg | null = null;

export async function getFFmpeg(onLog?: (msg: string) => void): Promise<FFmpeg> {
  if (ffmpegInstance && ffmpegInstance.loaded) {
    return ffmpegInstance;
  }

  const ffmpeg = new FFmpeg();
  if (onLog) {
    ffmpeg.on("log", ({ message }) => onLog(message));
  }

  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  ffmpegInstance = ffmpeg;
  return ffmpeg;
}

export interface ProcessOptions {
  mode: "remux" | "smartfit";
  stripMetadata: boolean;
  targetVideoKbps?: number;
  targetAudioKbps?: number;
  onProgress?: (progress: number) => void;
  onStatus?: (status: string) => void;
}

export async function processVideoWithFFmpeg(
  file: File,
  options: ProcessOptions
): Promise<Uint8Array> {
  const { mode, stripMetadata, targetVideoKbps = 8000, targetAudioKbps = 160, onProgress, onStatus } = options;

  onStatus?.("Memuat mesin FFmpeg.wasm di browser...");
  const ffmpeg = await getFFmpeg();

  if (onProgress) {
    ffmpeg.on("progress", ({ progress }) => {
      onProgress(Math.min(Math.max(Math.round(progress * 100), 0), 100));
    });
  }

  const inputName = "input.mp4";
  const outputName = "output.mp4";

  onStatus?.("Membaca file ke memori lokal browser...");
  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const args: string[] = ["-i", inputName];

  if (stripMetadata) {
    args.push("-map_metadata", "-1");
  }

  if (mode === "remux") {
    onStatus?.("Menjalankan Lossless Remux + faststart...");
    args.push(
      "-c", "copy",
      "-movflags", "+faststart",
      "-y",
      outputName
    );
  } else {
    onStatus?.(`Menjalankan Smart Fit 1080p (${targetVideoKbps} kbps)...`);
    args.push(
      "-vf", "scale='if(gt(iw,ih),min(1920,iw),-2)':'if(gt(iw,ih),-2,min(1920,ih))'",
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-b:v", `${targetVideoKbps}k`,
      "-maxrate", `${Math.round(targetVideoKbps * 1.15)}k`,
      "-bufsize", `${targetVideoKbps * 2}k`,
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", `${targetAudioKbps}k`,
      "-ar", "48000",
      "-movflags", "+faststart",
      "-y",
      outputName
    );
  }

  await ffmpeg.exec(args);

  onStatus?.("Mengambil hasil video...");
  const data = await ffmpeg.readFile(outputName);

  // Clean up virtual FS
  try {
    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);
  } catch {
    // ignore cleanup error
  }

  if (typeof data === "string") {
    throw new Error("Output FFmpeg tidak valid (string)");
  }
  return data;
}
