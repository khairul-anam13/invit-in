import type { Metadata } from "next";
import { youngSerif } from "@/components/fonts";
import s from "@/components/kelola/kelola.module.css";

export const metadata: Metadata = {
  title: "Kelola undangan",
  robots: { index: false, follow: false },
};

export default function KelolaLayout({ children }: LayoutProps<"/kelola">) {
  return <div className={`${s.shell} ${youngSerif.variable}`}>{children}</div>;
}
