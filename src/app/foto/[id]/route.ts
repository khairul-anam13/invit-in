import { bacaFoto } from "@/lib/foto";

/** Foto undangan. Id acak 24 karakter, isinya tidak pernah berubah. ?k=1 untuk ukuran kecil. */
export async function GET(req: Request, ctx: RouteContext<"/foto/[id]">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f]{24}$/.test(id)) return new Response(null, { status: 404 });
  const foto = await bacaFoto(id, new URL(req.url).searchParams.get("k") === "1");
  if (!foto) return new Response(null, { status: 404 });
  return new Response(foto.data, {
    headers: {
      "Content-Type": foto.tipe,
      "X-Content-Type-Options": "nosniff",
      // CDN hanya menyimpan sehari, supaya foto yang dihapus klien tidak tertinggal lama.
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
