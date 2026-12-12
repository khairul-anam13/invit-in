import { Suspense } from "react";
import type { Metadata } from "next";
import { youngSerif } from "@/components/fonts";
import { AdminNav } from "@/components/admin/AdminNav";
import { BRAND } from "@/lib/brand";
import s from "@/components/kelola/kelola.module.css";

export const metadata: Metadata = {
  title: `Panel pemilik ${BRAND}`,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className={`${s.shell} ${youngSerif.variable}`}>
      <Suspense fallback={<header className={s.top} />}>
        <AdminNav brand={BRAND} />
      </Suspense>
      {children}
    </div>
  );
}
