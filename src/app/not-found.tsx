import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100svh", display: "grid", placeContent: "center", gap: "1rem", padding: "2rem", color: "#f3f2e6", textAlign: "center" }}>
      <p>Halaman ini tidak ada.</p>
      <Link href="/" style={{ color: "#dcdb8e", fontWeight: 700 }}>Buka undangan</Link>
    </main>
  );
}
