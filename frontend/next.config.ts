import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // The default bottom-left badge covers the sidebar footer in development.
  devIndicators: { position: "bottom-right" },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
