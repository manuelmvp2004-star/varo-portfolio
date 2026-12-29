import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: process.env.NODE_ENV === "development"
    ? Object.values(networkInterfaces()).flatMap(entries => (entries ?? [])
        .filter(({ family, address }) => family === "IPv4" && /^(127\.0\.0\.1$|192\.168\.)/.test(address))
        .map(({ address }) => address))
    : [],
  devIndicators: false,
  serverExternalPackages: ["tesseract.js"],
  experimental: {
    serverActions: { bodySizeLimit: "512kb" },
    proxyClientMaxBodySize: "512kb",
  },
  outputFileTracingIncludes: {
    "/contacto": ["./node_modules/@tesseract.js-data/spa/4.0.0_best_int/spa.traineddata.gz"],
    "/presupuesto": ["./node_modules/@tesseract.js-data/spa/4.0.0_best_int/spa.traineddata.gz"],
  },
  async redirects() {
    // Keep visits from www on the same origin as the protected form actions.
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www\\.multiserviciosvaro\\.com" }],
      destination: "https://multiserviciosvaro.com/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
      ],
    }];
  },
  sassOptions: {
    includePaths: ["./src/styles"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/images/**", search: "" }, { pathname: "/_next/static/media/**", search: "" }],
    maximumRedirects: 0,
  },
};

export default nextConfig;
