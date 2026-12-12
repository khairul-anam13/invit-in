import type { NextConfig } from "next";
import { lanAddresses } from "./scripts/lan.mjs";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@libsql/client", "libsql"],
  // Izinkan HP di Wi-Fi yang sama membuka dev server lewat IP komputer ini.
  allowedDevOrigins: [...lanAddresses(), "*.local"],
};

export default nextConfig;
