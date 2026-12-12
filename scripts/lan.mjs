import os from "node:os";

/**
 * Alamat IPv4 jaringan lokal komputer ini. Adaptor Wi-Fi didahulukan;
 * adaptor virtual (VirtualBox 192.168.56.x, WSL, Docker) diletakkan paling akhir.
 */
export function lanAddresses() {
  const virtual = /vethernet|virtualbox|vmware|wsl|hyper-v|docker|bluetooth|tailscale|zerotier/i;
  const found = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family !== "IPv4" || a.internal || a.address.startsWith("169.254.")) continue;
      let rank = 1;
      if (/wi-?fi|wlan|wireless/i.test(name)) rank = 0;
      if (virtual.test(name) || a.address.startsWith("192.168.56.")) rank = 2;
      found.push({ address: a.address, rank });
    }
  }
  return found.sort((x, y) => x.rank - y.rank).map((f) => f.address);
}
