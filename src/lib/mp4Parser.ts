export interface Mp4Atom {
  type: string;
  offset: number;
  size: number;
}

export interface Mp4Inspection {
  atoms: Mp4Atom[];
  hasFaststart: boolean;
  hasMoov: boolean;
  hasMdat: boolean;
  mdatValid: boolean;
  fileSize: number;
  detectedFreeText: string | null;
}

function readFourCC(view: DataView, offset: number): string {
  return (
    String.fromCharCode(view.getUint8(offset)) +
    String.fromCharCode(view.getUint8(offset + 1)) +
    String.fromCharCode(view.getUint8(offset + 2)) +
    String.fromCharCode(view.getUint8(offset + 3))
  );
}

export async function inspectMp4File(file: File | Blob): Promise<Mp4Inspection> {
  const fileSize = file.size;
  const atoms: Mp4Atom[] = [];
  let offset = 0;
  let detectedFreeText: string | null = null;

  // Walk top-level atoms without loading entire file into RAM
  while (offset + 8 <= fileSize && atoms.length < 64) {
    const headerSlice = await file.slice(offset, Math.min(offset + 16, fileSize)).arrayBuffer();
    const view = new DataView(headerSlice);
    let size = view.getUint32(0, false);
    const type = readFourCC(view, 4);

    if (size === 1 && headerSlice.byteLength >= 16) {
      const high = view.getUint32(8, false);
      const low = view.getUint32(12, false);
      size = high * 0x100000000 + low;
    } else if (size === 0) {
      size = fileSize - offset;
    }

    if (size < 8) {
      atoms.push({ type, offset, size });
      break;
    }

    atoms.push({ type, offset, size });

    if (type === "free" && size > 8 && size <= 1024) {
      const textBuf = await file.slice(offset + 8, offset + size).arrayBuffer();
      const text = new TextDecoder("utf-8", { fatal: false }).decode(textBuf).replace(/\0/g, "").trim();
      if (text.length > 0 && /^[ -~]+$/.test(text)) {
        detectedFreeText = text;
      }
    }

    offset += size;
  }

  const moovAtom = atoms.find((a) => a.type === "moov");
  const mdatAtom = atoms.find((a) => a.type === "mdat");
  const hasMoov = Boolean(moovAtom);
  const hasMdat = Boolean(mdatAtom);
  const hasFaststart = Boolean(moovAtom && mdatAtom && moovAtom.offset < mdatAtom.offset);
  const mdatValid = Boolean(mdatAtom && mdatAtom.offset + mdatAtom.size <= fileSize + 1024);

  return {
    atoms,
    hasFaststart,
    hasMoov,
    hasMdat,
    mdatValid,
    fileSize,
    detectedFreeText,
  };
}

/**
 * Safely appends a valid ISO BMFF `free` box at the very end of an MP4 buffer.
 * Does NOT touch `mdat` or `moov` offsets.
 */
export function appendFreeWatermarkBox(mp4Data: Uint8Array, watermarkText: string): Uint8Array {
  const cleanText = watermarkText.trim();
  if (!cleanText) return mp4Data;

  const textBytes = new TextEncoder().encode(cleanText);
  const boxSize = 8 + textBytes.length;

  const box = new Uint8Array(boxSize);
  const view = new DataView(box.buffer);
  view.setUint32(0, boxSize, false); // Big-endian uint32 size
  box[4] = 0x66; // 'f'
  box[5] = 0x72; // 'r'
  box[6] = 0x65; // 'e'
  box[7] = 0x65; // 'e'
  box.set(textBytes, 8);

  const combined = new Uint8Array(mp4Data.byteLength + box.byteLength);
  combined.set(mp4Data, 0);
  combined.set(box, mp4Data.byteLength);
  return combined;
}
