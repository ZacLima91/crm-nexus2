import type { Metadata } from "next";
import "../styles.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "CRM Nexus 2.0 — Vendas, Produção & Estoque",
  description:
    "CRM Nexus 2.0: o sistema completo para gestão de clientes, pedidos, produção e estoque. Pensado para confecção, atacado e e-commerce.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
