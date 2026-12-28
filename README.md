# OptiFrame — 1080p 50MB Video Optimizer

Aplikasi web **100% client-side** (Next.js + TypeScript + Tailwind CSS + `FFmpeg.wasm`) untuk mengoptimalkan video MP4 langsung di browser HP/laptop tanpa upload ke server.

## Fitur
- **Auto-Inspect:** Membaca ukuran, resolusi, durasi, bitrate, urutan atom MP4 (`ftyp`, `moov`, `mdat`), dan status `faststart`.
- **Lossless Remux (`-c copy -movflags +faststart`):** Memindahkan `moov` ke depan tanpa render ulang (bitrate & kualitas asli utuh, header `mdat` tetap valid).
- **Hapus Metadata / Tag Lavf:** Toggle opsional (`-map_metadata -1`).
- **Custom Watermark Box `free`:** Menyisipkan teks tanda tangan di akhir file sebagai box MP4 `free` valid.
- **Smart Fit 50 MB:** Otomatis menghitung bitrate ideal 1080p jika file sumber > 50 MB atau > 1080p.

## Cara Deploy ke Vercel via GitHub
1. Buat repositori baru di GitHub (misal `optiframe-video-tool`).
2. Extract file ZIP ini, lalu upload semua file & folder ke repositori tersebut.
3. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repositori `optiframe-video-tool` → klik **Deploy**.
4. Header `COOP` & `COEP` sudah dikonfigurasi otomatis di `next.config.mjs` dan `vercel.json` agar `FFmpeg.wasm` (`SharedArrayBuffer`) berjalan lancar.
