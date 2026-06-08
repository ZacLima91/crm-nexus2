"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, PackageCheck, Printer, Search, Truck } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type PickingOrder = {
  id: string;
  status: string;
  paymentStatus: string;
  total: string;
  notes: string | null;
  createdAt: string;
  client: {
    name: string;
    phone: string;
    city: string;
  };
  items: {
    id: string;
    productName: string;
    sku: string;
    color: string;
    size: string;
    quantity: number;
  }[];
};

function statusLabel(status: string) {
  if (status === "PAID") return "Pago";
  if (status === "PROCESSING") return "Separando";
  if (status === "SHIPPED") return "Enviado";
  return status;
}

export default function PickingPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["picking-orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders/picking", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar separação");
      }

      return data.orders as PickingOrder[];
    },
  });

  const filtered = useMemo(() => {
    return (data ?? []).filter((order) =>
      [
        order.client.name,
        order.client.phone,
        order.client.city,
        order.status,
        order.items.map((item) => item.productName).join(" "),
        order.items.map((item) => item.sku).join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [data, q]);

  const updateStatusMut = useMutation({
    mutationFn: async ({
      order,
      status,
    }: {
      order: PickingOrder;
      status: string;
    }) => {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          paymentStatus: order.paymentStatus,
          notes: order.notes ?? "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao atualizar pedido");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["picking-orders"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return (
    <AppShell title="Separação de Pedidos">
      <div className="space-y-6">
        <div className="no-print flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Separação de pedidos
            </h2>
            <p className="text-sm text-muted-foreground">
              Separe os produtos pagos ou em processamento para envio.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar pedido, cliente, SKU..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-9 pl-9"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer className="mr-2 size-4" />
              Imprimir lista
            </Button>
          </div>
        </div>

        <div className="print-order grid gap-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-6 text-sm text-muted-foreground">
                Carregando pedidos para separação...
              </CardContent>
            </Card>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="grid place-items-center p-12 text-center">
                <PackageCheck className="mb-3 size-8 text-muted-foreground" />
                <p className="font-medium">Nenhum pedido para separar</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pedidos pagos ou em processamento aparecerão aqui.
                </p>
              </CardContent>
            </Card>
          ) : (
            filtered.map((order) => (
              <Card key={order.id} className="break-inside-avoid">
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-base">
                      Pedido #{order.id.slice(0, 8)}
                    </CardTitle>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.client.name} — {order.client.city}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {order.client.phone}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                      {statusLabel(order.status)}
                    </span>

                    <p className="mt-2 text-sm font-semibold">
                      R$ {Number(order.total).toFixed(2)}
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="rounded-lg border">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="grid gap-2 border-b p-3 last:border-b-0 sm:grid-cols-[80px_1fr_120px]"
                      >
                        <div className="text-2xl font-bold">
                          {item.quantity}x
                        </div>

                        <div>
                          <p className="font-medium">{item.productName}</p>

                          <p className="text-sm text-muted-foreground">
                            SKU: {item.sku}
                          </p>
                        </div>

                        <div className="text-sm">
                          <p>
                            <strong>Cor:</strong> {item.color}
                          </p>
                          <p>
                            <strong>Tam:</strong> {item.size}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {order.notes && (
                    <div className="rounded-md border bg-muted/40 p-3 text-sm">
                      <strong>Obs:</strong> {order.notes}
                    </div>
                  )}

                  <div className="no-print flex flex-wrap justify-end gap-2">
                    {order.status !== "PROCESSING" && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={updateStatusMut.isPending}
                        onClick={() =>
                          updateStatusMut.mutate({
                            order,
                            status: "PROCESSING",
                          })
                        }
                      >
                        <CheckCircle2 className="mr-2 size-4" />
                        Marcar separando
                      </Button>
                    )}

                    <Button
                      type="button"
                      disabled={updateStatusMut.isPending}
                      onClick={() =>
                        updateStatusMut.mutate({
                          order,
                          status: "SHIPPED",
                        })
                      }
                    >
                      <Truck className="mr-2 size-4" />
                      Marcar enviado
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}