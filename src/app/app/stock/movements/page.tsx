"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, RefreshCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Movement = {
  id: string;
  type: "IN" | "OUT" | "ADJUSTMENT";
  quantity: number;
  reason: string | null;
  previousStock: number;
  newStock: number;
  createdAt: string;
  variant: {
    sku: string;
    color: string;
    size: string;
    product: {
      name: string;
    };
  };
};

function typeLabel(type: Movement["type"]) {
  if (type === "IN") return "Entrada";
  if (type === "OUT") return "Saída";
  return "Ajuste";
}

function typeIcon(type: Movement["type"]) {
  if (type === "IN") return <ArrowUp className="size-4 text-green-600" />;
  if (type === "OUT") return <ArrowDown className="size-4 text-red-600" />;
  return <RefreshCcw className="size-4 text-blue-600" />;
}

export default function StockMovementsPage() {
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["stock-movements"],
    queryFn: async () => {
      const res = await fetch("/api/stock-movements", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar movimentações");
      }

      return data.movements as Movement[];
    },
  });

  const filtered = useMemo(() => {
    return (data ?? []).filter((movement) =>
      [
        movement.variant.product.name,
        movement.variant.sku,
        movement.variant.color,
        movement.variant.size,
        movement.reason ?? "",
        typeLabel(movement.type),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [data, q]);

  return (
    <AppShell title="Histórico de Estoque">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Histórico de movimentações
            </h2>
            <p className="text-sm text-muted-foreground">
              Veja entradas, saídas e ajustes feitos no estoque.
            </p>
          </div>

          <div className="relative w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por produto, SKU, motivo..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-9 pl-9"
            />
          </div>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Variação</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Antes</TableHead>
                <TableHead>Depois</TableHead>
                <TableHead>Motivo</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    Carregando movimentações...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    Nenhuma movimentação encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((movement) => (
                  <TableRow key={movement.id}>
                    <TableCell>
                      {new Date(movement.createdAt).toLocaleString("pt-BR")}
                    </TableCell>

                    <TableCell className="font-medium">
                      {movement.variant.product.name}
                    </TableCell>

                    <TableCell>
                      <div className="text-sm">
                        {movement.variant.color} / {movement.variant.size}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        SKU: {movement.variant.sku}
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="inline-flex items-center gap-2">
                        {typeIcon(movement.type)}
                        {typeLabel(movement.type)}
                      </span>
                    </TableCell>

                    <TableCell>{movement.quantity}</TableCell>
                    <TableCell>{movement.previousStock}</TableCell>
                    <TableCell>{movement.newStock}</TableCell>
                    <TableCell>{movement.reason || "-"}</TableCell>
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