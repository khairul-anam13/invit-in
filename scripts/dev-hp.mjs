/**
 * Jalankan dev server yang bisa dibuka dari HP di Wi-Fi yang sama.
 * Pemakaian: pnpm dev:hp  (port lain: pnpm dev:hp -- 3001)
 */
import { spawn } from "node:child_process";
import qrcode from "qrcode-terminal";
import { lanAddresses } from "./lan.mjs";

const port = process.argv[2] || process.env.PORT || "3000";
const ips = lanAddresses();

console.log("");
if (ips.length === 0) {
  console.log("  Tidak menemukan alamat Wi-Fi/LAN. Pastikan komputer tersambung ke Wi-Fi.");
} else {
  const url = `http://${ips[0]}:${port}`;
  console.log("  Buka dari HP (Wi-Fi yang sama):");
  for (const ip of ips) console.log(`    http://${ip}:${port}`);
  console.log(`    panel kelola: ${url}/kelola`);
  console.log("");
  qrcode.generate(url, { small: true }, (q) => console.log(q.replace(/^/gm, "  ")));
  console.log("  Tidak bisa dibuka? Izinkan Node.js di Windows Firewall untuk jaringan Private.");
}
console.log("");

const child = spawn("pnpm", ["exec", "next", "dev", "-H", "0.0.0.0", "-p", port], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
