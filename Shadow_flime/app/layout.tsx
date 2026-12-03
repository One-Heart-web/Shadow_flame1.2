import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shadow_flime — Giveaway Control",
  description: "Личная система розыгрышей Shadow_flime"
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="ru"><body>{children}</body></html>;
}
