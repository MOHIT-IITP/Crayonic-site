import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crayonic — icons with a little character",
  description:
    "A hand-drawn, crayon-style SVG icon library for interfaces that could use a little more character.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
