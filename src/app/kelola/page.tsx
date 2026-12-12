import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/admin";
import { getInvitation } from "@/lib/invitations";

/** /kelola mengarahkan klien ke undangannya, pemilik ke panel admin. */
export default function KelolaIndex() {
  return (
    <Suspense fallback={null}>
      <Arahkan />
    </Suspense>
  );
}

async function Arahkan() {
  const session = await getSession();
  if (session?.role === "owner") redirect("/admin");
  if (session?.role === "client") {
    const inv = await getInvitation(session.invitationId);
    if (inv) redirect(`/kelola/${inv.slug}`);
  }
  redirect("/kelola/masuk");
  return null;
}
