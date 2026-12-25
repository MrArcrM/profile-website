import path from "node:path";
import type { NextConfig } from "next";
const config: NextConfig = {
  turbopack: { root: path.resolve(process.cwd(), "..") },
  output: "export",
  trailingSlash: true,
  devIndicators: false,
};
export default config;
