"use client";

import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import { useParams } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Order = {
  id: string;
  status: string;
  paymentStatus: string;
  subtotal: string;
  discount: string;
  shipping: string;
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
    unitPrice: string;
    total: string;
  }[];
};

export default function OrderDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${id}`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar pedido");
      }

      return data.order as Order;
    },
  });

  return (
    <AppShell title="Detalhes do Pedido">
      <div className="space-y-6">
        <div className="no-print flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Pedido #{order?.id.slice(0, 8)}
            </h2>
            <p className="text-sm text-muted-foreground">
              Detalhes do pedido e impressão.
            </p>
          </div>

          <Button onClick={() => window.print()}>
            <Printer className="mr-2 size-4" />
            Imprimir
          </Button>
        </div>

        {isLoading || !order ? (
          <Card>
            <CardContent className="p-6">
              Carregando pedido...
            </CardContent>
          </Card>
        ) : (
          <div className="print-order space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cliente</CardTitle>
              </CardHeader>

              <CardContent className="space-y-1">
                <p className="font-medium">{order.client.name}</p>
                <p className="text-sm text-muted-foreground">
                  {order.client.city}
                </p>
                <p className="text-sm text-muted-foreground">
                  {order.client.phone}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Itens</CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between border-b pb-2 text-sm"
                    >
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-muted-foreground">
                          {item.color} / {item.size} — SKU: {item.sku}
                        </p>
                        <p className="text-muted-foreground">
                          Quantidade: {item.quantity}
                        </p>
                      </div>

                      <div className="text-right">
                        <p>R$ {Number(item.unitPrice).toFixed(2)}</p>
                        <p className="font-medium">
                          R$ {Number(item.total).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumo</CardTitle>
              </CardHeader>

              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>R$ {Number(order.subtotal).toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Desconto</span>
                  <span>R$ {Number(order.discount).toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Frete</span>
                  <span>R$ {Number(order.shipping).toFixed(2)}</span>
                </div>

                <div className="flex justify-between border-t pt-2 text-lg font-semibold">
                  <span>Total</span>
                  <span>R$ {Number(order.total).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Observações</CardTitle>
                </CardHeader>

                <CardContent>
                  <p className="text-sm">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}