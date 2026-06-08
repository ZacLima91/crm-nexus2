"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, BarChart3, Boxes, Factory, Sparkles, Users } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";


export default function Landing() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && user) router.push("/app");
  }, [user, loading, router]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground font-bold">
            N
          </div>
          <span className="text-sm font-semibold tracking-tight">Nexus 2.0</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link href="/auth">
            <Button variant="ghost" size="sm">Entrar</Button>
          </Link>
          <Link href="/auth">
            <Button size="sm" className="gap-1">
              Começar <ArrowRight className="size-4" />
            </Button>
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24">
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="size-3 text-primary" /> CRM + ERP leve + IA
          </div>
          <h1 className="mt-6 text-5xl font-semibold tracking-tight md:text-6xl">
            O CRM completo para <br />
            <span className="bg-gradient-to-r from-primary to-primary/40 bg-clip-text text-transparent">
              vender, produzir e entregar
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground">
            Clientes, pedidos, produção e estoque em uma única plataforma —
            pensada para confecção, atacado, e-commerce e vendas em lives.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/auth">
              <Button size="lg" className="gap-2">
                Acessar plataforma <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </section>

        <section className="mx-auto mt-24 grid max-w-5xl gap-4 md:grid-cols-4">
          {[
            { icon: Users, label: "Clientes & Funil" },
            { icon: BarChart3, label: "Dashboard ao vivo" },
            { icon: Factory, label: "Produção Kanban" },
            { icon: Boxes, label: "Estoque inteligente" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="group rounded-xl border border-border bg-card/50 p-5 transition-colors hover:bg-card"
            >
              <Icon className="size-5 text-primary" />
              <p className="mt-3 text-sm font-medium">{label}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
