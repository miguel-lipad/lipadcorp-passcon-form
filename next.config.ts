import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure Turbopack uses the project folder as the workspace root
  turbopack: {
    // Resolve to this config file's directory (your project root)
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
