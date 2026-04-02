import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SNII·Citas — Clasificador de Citas Académicas",
  description:
    "Herramienta no oficial para clasificar citas académicas según los criterios del SNII (Secihiti/CONACYT). Datos de OpenAlex.",
  keywords: ["SNII", "citas académicas", "Secihiti", "CONACYT", "OpenAlex", "investigadores"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      {/*
        Fonts loaded via <link> so the build works without network access to Google Fonts.
        In production, next/font/google can be used instead for automatic optimization.
      */}
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
