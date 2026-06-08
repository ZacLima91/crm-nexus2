"use client";

import { useQuery } from "@tanstack/react-query";
import { DollarSign, Receipt, Search, Wallet } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FinanceOrder = {
  id: string;
  status: string;
  paymentStatus: string;
  total: string;
  subtotal: string;
  discount: string;
  shipping: string;
  createdAt: string;
  client: {
    name: string;
    city: string;
    phone: string;
  };
};

type FinanceData = {
  totalRevenue: number;
  pendingRevenue: number;
  paidOrdersCount: number;
  pendingOrdersCount: number;
  averageTicket: number;
  orders: FinanceOrder[];
};

function money(value: number | string) {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function paymentLabel(status: string) {
  if (status === "PAID") return "Pago";
  if (status === "PENDING") return "Pendente";
  if (status === "REFUNDED") return "Estornado";
  if (status === "CANCELED") return "Cancelado";
  return status;
}

export default function FinancePage() {
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["finance-dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/finance/dashboard", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar financeiro");
      }

      return data as FinanceData;
    },
  });

  const filteredOrders = useMemo(() => {
    return (data?.orders ?? []).filter((order) =>
      [
        order.client.name,
        order.client.city,
        order.client.phone,
        order.status,
        order.paymentStatus,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [data, q]);

  return (
    <AppShell title="Financeiro">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Financeiro
            </h2>
            <p className="text-sm text-muted-foreground">
              Resumo financeiro baseado nos pedidos cadastrados.
            </p>
          </div>

          <div className="relative w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente, status..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-9 pl-9"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FinanceCard
            title="Faturamento recebido"
            value={money(data?.totalRevenue ?? 0)}
            icon={<DollarSign className="size-5" />}
            loading={isLoading}
          />

          <FinanceCard
            title="A receber"
            value={money(data?.pendingRevenue ?? 0)}
            icon={<Wallet className="size-5" />}
            loading={isLoading}
          />

          <FinanceCard
            title="Pedidos pagos"
            value={String(data?.paidOrdersCount ?? 0)}
            icon={<Receipt className="size-5" />}
            loading={isLoading}
          />

          <FinanceCard
            title="Ticket médio"
            value={money(data?.averageTicket ?? 0)}
            icon={<DollarSign className="size-5" />}
            loading={isLoading}
          />
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Status pedido</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead>Subtotal</TableHead>
                <TableHead>Desconto</TableHead>
                <TableHead>Frete</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    Carregando financeiro...
                  </TableCell>
                </TableRow>
              ) : filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    Nenhum pedido encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                    </TableCell>

                    <TableCell>
                      <div className="font-medium">{order.client.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.client.city}
                      </div>
                    </TableCell>

                    <TableCell>{order.status}</TableCell>
                    <TableCell>{paymentLabel(order.paymentStatus)}</TableCell>
                    <TableCell>{money(order.subtotal)}</TableCell>
                    <TableCell>{money(order.discount)}</TableCell>
                    <TableCell>{money(order.shipping)}</TableCell>
                    <TableCell className="font-medium">
                      {money(order.total)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}

function FinanceCard({
  title,
  value,
  icon,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  loading: boolean;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-semibold">
            {loading ? "..." : value}
          </p>
        </div>

        <div className="rounded-full bg-muted p-3 text-muted-foreground">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}