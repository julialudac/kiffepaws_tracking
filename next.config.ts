import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  turbopack: {
    resolveAlias: {
      // html2pdf.js hardcodes `require("html2canvas")`, and stock html2canvas
      // can't parse the oklch()/lab() colors Tailwind v4 + shadcn use, which
      // throws "Attempting to parse an unsupported color function" during PDF
      // export. html2canvas-pro is a drop-in fork that supports them.
      html2canvas: 'html2canvas-pro',
    },
  },
};

export default nextConfig;
