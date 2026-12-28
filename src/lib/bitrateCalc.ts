export const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MiB
export const SAFE_TARGET_MB = 47.5; // Target aman di bawah 50 MB
export const DEFAULT_AUDIO_KBPS = 160;

export interface BitratePlan {
  targetVideoKbps: number;
  targetAudioKbps: number;
  estimatedTotalMB: number;
  needsReencode: boolean;
}

export function calculateSmartFit(
  fileSizeBytes: number,
  durationSec: number,
  width: number,
  height: number
): BitratePlan {
  const maxDimension = Math.max(width, height);
  const overSize = fileSizeBytes > MAX_SIZE_BYTES;
  const over1080p = maxDimension > 1920;

  if (!overSize && !over1080p) {
    const currentTotalKbps = durationSec > 0 ? Math.round((fileSizeBytes * 8) / (durationSec * 1000)) : 0;
    return {
      targetVideoKbps: Math.max(currentTotalKbps - DEFAULT_AUDIO_KBPS, 500),
      targetAudioKbps: DEFAULT_AUDIO_KBPS,
      estimatedTotalMB: fileSizeBytes / (1024 * 1024),
      needsReencode: false,
    };
  }

  const safeDuration = Math.max(durationSec, 1);
  // 47.5 MB in kilobits (decimal-friendly safety margin)
  const totalBudgetKilobits = SAFE_TARGET_MB * 1024 * 8;
  const totalBudgetKbps = totalBudgetKilobits / safeDuration;
  const targetVideoKbps = Math.max(Math.floor(totalBudgetKbps - DEFAULT_AUDIO_KBPS), 800);

  return {
    targetVideoKbps,
    targetAudioKbps: DEFAULT_AUDIO_KBPS,
    estimatedTotalMB: SAFE_TARGET_MB,
    needsReencode: true,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
