import path from "node:path";
import type { NextConfig } from "next";

/**
 * Portal de documentação (docs.lottopag.com), exportado como HTML estático.
 * As dependências ficam no node_modules da raiz do repositório, por isso o root do Turbopack é a pasta pai.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    root: path.join(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
