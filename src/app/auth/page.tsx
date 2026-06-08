"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Loader2 } from "lucide-react";

const userNameSchema = z.string().trim().min(3, "Mínimo 3 caracteres").max(40);
const passwordSchema = z.string().min(6, "Mínimo 6 caracteres").max(72);

export default function AuthPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.push("/app");
  }, [user, authLoading, router]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    const userNameRes = userNameSchema.safeParse(userName);
    const passRes = passwordSchema.safeParse(password);
    if (!userNameRes.success) return toast.error(userNameRes.error.issues[0].message);
    if (!passRes.success) return toast.error(passRes.error.issues[0].message);

    setLoading(true);
    try {
      const res = await fetch(mode === "signup" ? "/api/auth/signup" : "/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName: userNameRes.data, password: passRes.data }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro na autenticação");
      toast.success(mode === "signup" ? "Conta criada!" : "Bem-vindo de volta");
      router.push("/app");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro inesperado";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-background">
      <div className="bg-grid absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />

      <Link
        href="/"
        className="absolute left-6 top-6 z-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Voltar
      </Link>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md items-center px-6">
        <div className="w-full rounded-2xl border border-border bg-card/70 p-8 backdrop-blur">
          <div className="mb-6 flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground font-bold">
              N
            </div>
            <span className="font-semibold tracking-tight">Nexus 2.0</span>
          </div>

          <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Entrar</TabsTrigger>
              <TabsTrigger value="signup">Criar conta</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-6">
              <h1 className="text-xl font-semibold tracking-tight">Acesse sua conta</h1>
              <p className="mt-1 text-sm text-muted-foreground">Use seu usuário e senha.</p>
            </TabsContent>
            <TabsContent value="signup" className="mt-6">
              <h1 className="text-xl font-semibold tracking-tight">Crie sua conta</h1>
              <p className="mt-1 text-sm text-muted-foreground">Cadastre um usuário e senha.</p>
            </TabsContent>

            <form onSubmit={handleAuth} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="userName">Usuário</Label>
                <Input
                  id="userName"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="zac"
                  autoComplete="username"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
                {mode === "signup" ? "Criar conta" : "Entrar"}
              </Button>
            </form>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
