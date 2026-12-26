import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Sembunyikan lingkaran "N" milik Next.js (mode dev) agar tidak menutupi menu bawah di HP
  devIndicators: false,
  // Izinkan membuka server dev lewat tunnel ngrok (misalnya dari HP).
  // Tanpa ini JavaScript diblokir, sehingga tombol tidak bisa dipencet.
  // 192.168.1.5 = alamat "Network" di WiFi ini; sesuaikan bila IP berubah.
  allowedDevOrigins: ["192.168.1.5", "*.ngrok-free.app","*.ngrok-free.dev", "*.ngrok.app", "*.ngrok.io"],
  // Halaman yang dilindungi sengaja redirect ke /login, jadi validasi "instant"
  // (khusus dev) hanya dijalankan di halaman yang memintanya lewat `instant`.
  experimental: {
    instantInsights: { validationLevel: "manual-warning" },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
