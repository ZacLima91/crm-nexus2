"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  DollarSign,
  Factory,
  Package,
  ShoppingCart,
  Target,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const revenueData = [
  { d: "Seg", v: 4200 },
  { d: "Ter", v: 5100 },
  { d: "Qua", v: 4800 },
  { d: "Qui", v: 6200 },
  { d: "Sex", v: 7900 },
  { d: "Sáb", v: 9100 },
  { d: "Dom", v: 6700 },
];
const ordersData = [
  { d: "Seg", p: 24 },
  { d: "Ter", p: 31 },
  { d: "Qua", p: 28 },
  { d: "Qui", p: 42 },
  { d: "Sex", p: 55 },
  { d: "Sáb", p: 67 },
  { d: "Dom", p: 49 },
];

function Stat({
  icon: Icon,
  label,
  value,
  delta,
  positive = true,
}: {
  icon: any;
  label: string;
  value: string;
  delta: string;
  positive?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="grid size-9 place-items-center rounded-md bg-muted">
            <Icon className="size-4 text-muted-foreground" />
          </div>
          <Badge variant="secondary" className={positive ? "text-emerald-400" : "text-red-400"}>
            {positive ? (
              <ArrowUpRight className="mr-1 size-3" />
            ) : (
              <ArrowDownRight className="mr-1 size-3" />
            )}
            {delta}
          </Badge>
        </div>
        <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar dashboard");
      }

      return data;
    },
  });

  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Boa, vamos vender hoje</h2>
          <p className="text-sm text-muted-foreground">Visão geral do seu negócio em tempo real.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Users} label="Clientes" value={String(data?.clientsCount ?? 0)} delta="CRM" />

          <Stat
            icon={Package}
            label="Produtos"
            value={String(data?.productsCount ?? 0)}
            delta="Catálogo"
          />

          <Stat
            icon={Boxes}
            label="Estoque total"
            value={String(data?.totalStock ?? 0)}
            delta="Peças"
          />

          <Stat
            icon={Factory}
            label="Estoque baixo"
            value={String(data?.lowStockCount ?? 0)}
            delta="Atenção"
            positive={false}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Faturamento semanal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="oklch(0.62 0.21 258)" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="oklch(0.62 0.21 258)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                    <XAxis
                      dataKey="d"
                      stroke="oklch(0.62 0 0)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="oklch(0.62 0 0)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "oklch(0.07 0 0)",
                        border: "1px solid oklch(1 0 0 / 0.1)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke="oklch(0.62 0.21 258)"
                      fill="url(#g)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Pedidos / dia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer>
                  <BarChart data={ordersData}>
                    <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                    <XAxis
                      dataKey="d"
                      stroke="oklch(0.62 0 0)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="oklch(0.62 0 0)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "oklch(0.07 0 0)",
                        border: "1px solid oklch(1 0 0 / 0.1)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="p" fill="oklch(0.62 0.21 258)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Metas do mês</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Faturamento", v: 68 },
                { label: "Novos clientes", v: 42 },
                { label: "Pedidos", v: 81 },
              ].map((m) => (
                <div key={m.label}>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-muted-foreground">{m.label}</span>
                    <span>{m.v}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${m.v}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Estoque crítico</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { n: "Camiseta básica P", q: 4 },
                { n: "Calça jeans 42", q: 7 },
                { n: "Tecido brim azul", q: 2 },
              ].map((i) => (
                <div key={i.n} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Boxes className="size-4" /> {i.n}
                  </span>
                  <Badge variant="outline" className="text-red-400 border-red-500/30">
                    {i.q} un.
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Atividades recentes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                { t: "Novo pedido #1042", s: "há 2 min", i: Package },
                { t: "Cliente Ana cadastrada", s: "há 12 min", i: Users },
                { t: "Meta semanal atingida", s: "há 1h", i: Target },
              ].map((a) => (
                <div key={a.t} className="flex items-start gap-3">
                  <div className="mt-0.5 grid size-7 place-items-center rounded-md bg-muted">
                    <a.i className="size-3.5 text-muted-foreground" />
                  </div>
                  <div>
                    <p>{a.t}</p>
                    <p className="text-xs text-muted-foreground">{a.s}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
