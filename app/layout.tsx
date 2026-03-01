import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InfinityPay Checkout Simulator",
  description: "API simulada para integração de checkout de pagamento InfinityPay",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
