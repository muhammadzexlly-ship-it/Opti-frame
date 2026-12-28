import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OptiFrame — 1080p 50MB Video Optimizer",
  description:
    "100% client-side MP4 optimizer: Auto-Inspect, Lossless Remux (faststart), hapus metadata Lavf, custom watermark box free, dan Smart Fit 50 MB.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  );
}
