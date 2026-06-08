"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, ShoppingCart } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Client = {
  id: string;
  name: string;
  phone: string;
  city: string;
};

type ProductVariant = {
  id: string;
  sku: string;
  color: string;
  size: string;
  salePrice: string;
  stock: number;
  product: {
    name: string;
  };
};

type Product = {
  id: string;
  name: string;
  variants: ProductVariant[];
};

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
  client: Client;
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

type CartItem = {
  variantId: string;
  quantity: string;
};

export default function OrdersPage() {
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const [clientId, setClientId] = useState("");
  const [discount, setDiscount] = useState("0");
  const [shipping, setShipping] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<CartItem[]>([
    {
      variantId: "",
      quantity: "1",
    },
  ]);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [statusForm, setStatusForm] = useState({
    status: "PENDING",
    paymentStatus: "PENDING",
    notes: "",
  });

  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao buscar pedidos");
      }

      return data.orders as Order[];
    },
  });

  const { data: clients } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await fetch("/api/customers", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao buscar clientes");
      }

      return data.customers as Client[];
    },
  });

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await fetch("/api/products", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao buscar produtos");
      }

      return data.products as Product[];
    },
  });

  const variants = useMemo(() => {
    return (products ?? []).flatMap((product) =>
      product.variants.map((variant) => ({
        ...variant,
        product: {
          name: product.name,
        },
      })),
    );
  }, [products]);

  const filteredOrders = useMemo(() => {
    return (orders ?? []).filter((order) =>
      [
        order.client.name,
        order.client.phone,
        order.client.city,
        order.status,
        order.paymentStatus,
        order.items.map((item) => item.productName).join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [orders, q]);

  const totalPreview = useMemo(() => {
    const subtotal = items.reduce((acc, item) => {
      const variant = variants.find((v) => v.id === item.variantId);
      const quantity = Number(item.quantity || 0);

      if (!variant) return acc;

      return acc + Number(variant.salePrice) * quantity;
    }, 0);

    return subtotal - Number(discount || 0) + Number(shipping || 0);
  }, [items, variants, discount, shipping]);

  const createOrderMut = useMutation({
    mutationFn: async () => {
      const payload = {
        clientId,
        discount: Number(discount || 0),
        shipping: Number(shipping || 0),
        notes,
        items: items
          .filter((item) => item.variantId && Number(item.quantity) > 0)
          .map((item) => ({
            variantId: item.variantId,
            quantity: Number(item.quantity),
          })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao criar pedido");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      closeDialog();
    },
  });

  const updateOrderMut = useMutation({
    mutationFn: async () => {
      if (!editingOrder) {
        throw new Error("Pedido não selecionado");
      }

      const res = await fetch(`/api/orders/${editingOrder.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(statusForm),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao atualizar pedido");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      setEditingOrder(null);
    },
  });

  function openEditOrder(order: Order) {
    setEditingOrder(order);
    setStatusForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      notes: order.notes ?? "",
    });
  }

  function closeDialog() {
    setOpen(false);
    setClientId("");
    setDiscount("0");
    setShipping("0");
    setNotes("");
    setItems([{ variantId: "", quantity: "1" }]);
  }

  function submit(e: FormEvent) {
    e.preventDefault();

    if (!clientId) {
      alert("Selecione um cliente");
      return;
    }

    const validItems = items.filter((item) => item.variantId && Number(item.quantity) > 0);

    if (validItems.length === 0) {
      alert("Adicione pelo menos um produto");
      return;
    }

    createOrderMut.mutate();
  }

  return (
    <AppShell title="Pedidos">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Pedidos</h2>
            <p className="text-sm text-muted-foreground">
              Crie pedidos, baixe estoque e acompanhe vendas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar pedido..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-9 pl-9"
              />
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 size-4" />
                  Novo pedido
                </Button>
              </DialogTrigger>

              <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                  <DialogTitle>Novo pedido</DialogTitle>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-5">
                  <div className="space-y-2">
                    <Label>Cliente *</Label>
                    <select
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="">Selecione um cliente</option>
                      {(clients ?? []).map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name} — {client.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-3 rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Produtos</h3>
                        <p className="text-xs text-muted-foreground">
                          Escolha as variações e quantidades.
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setItems([
                            ...items,
                            {
                              variantId: "",
                              quantity: "1",
                            },
                          ])
                        }
                      >
                        Adicionar item
                      </Button>
                    </div>

                    {items.map((item, index) => (
                      <div
                        key={index}
                        className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_120px_80px]"
                      >
                        <div className="space-y-2">
                          <Label>Produto / Variação</Label>
                          <select
                            value={item.variantId}
                            onChange={(e) => {
                              const newItems = [...items];
                              newItems[index].variantId = e.target.value;
                              setItems(newItems);
                            }}
                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                          >
                            <option value="">Selecione</option>

                            {variants.map((variant) => (
                              <option
                                key={variant.id}
                                value={variant.id}
                                disabled={variant.stock <= 0}
                              >
                                {variant.product.name} — {variant.color}/{variant.size} — Estoque:{" "}
                                {variant.stock} — R$ {Number(variant.salePrice).toFixed(2)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <Label>Quantidade</Label>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => {
                              const newItems = [...items];
                              newItems[index].quantity = e.target.value;
                              setItems(newItems);
                            }}
                          />
                        </div>

                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="ghost"
                            className="w-full"
                            onClick={() => setItems(items.filter((_, i) => i !== index))}
                          >
                            Remover
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Desconto</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Frete</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={shipping}
                        onChange={(e) => setShipping(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Observações</Label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Observações do pedido"
                    />
                  </div>

                  <div className="rounded-lg border bg-muted/40 p-4 text-right">
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-2xl font-semibold">R$ {totalPreview.toFixed(2)}</p>
                  </div>

                  <DialogFooter>
                    <Button type="submit" disabled={createOrderMut.isPending}>
                      {createOrderMut.isPending ? "Criando pedido..." : "Criar pedido"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Itens</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Carregando pedidos...
                  </TableCell>
                </TableRow>
              ) : filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    Nenhum pedido encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{new Date(order.createdAt).toLocaleString("pt-BR")}</TableCell>

                    <TableCell>
                      <div className="font-medium">{order.client.name}</div>
                      <div className="text-xs text-muted-foreground">{order.client.city}</div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        {order.items.map((item) => (
                          <div key={item.id} className="text-xs text-muted-foreground">
                            {item.quantity}x {item.productName} — {item.color}/{item.size}
                          </div>
                        ))}
                      </div>
                    </TableCell>

                    <TableCell>{order.status}</TableCell>
                    <TableCell>{order.paymentStatus}</TableCell>

                    <TableCell className="font-medium">
                      R$ {Number(order.total).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/app/orders/${order.id}`}>Detalhes</Link>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditOrder(order)}
                        >
                          Status
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <Dialog
        open={editingOrder !== null}
        onOpenChange={(open) => {
          if (!open) setEditingOrder(null);
        }}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Editar pedido</DialogTitle>
          </DialogHeader>

          {editingOrder && (
            <div className="space-y-5">
              <div className="rounded-lg border bg-muted/40 p-4">
                <p className="font-medium">{editingOrder.client.name}</p>
                <p className="text-sm text-muted-foreground">
                  {editingOrder.client.city} — {editingOrder.client.phone}
                </p>

                <div className="mt-3 space-y-1">
                  {editingOrder.items.map((item) => (
                    <p key={item.id} className="text-sm text-muted-foreground">
                      {item.quantity}x {item.productName} — {item.color}/{item.size}
                    </p>
                  ))}
                </div>

                <p className="mt-3 text-lg font-semibold">
                  Total: R$ {Number(editingOrder.total).toFixed(2)}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Status do pedido</Label>
                  <select
                    value={statusForm.status}
                    onChange={(e) =>
                      setStatusForm({
                        ...statusForm,
                        status: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="PENDING">Pendente</option>
                    <option value="PAID">Pago</option>
                    <option value="PROCESSING">Separando</option>
                    <option value="SHIPPED">Enviado</option>
                    <option value="DELIVERED">Entregue</option>
                    <option value="CANCELED">Cancelado</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Status do pagamento</Label>
                  <select
                    value={statusForm.paymentStatus}
                    onChange={(e) =>
                      setStatusForm({
                        ...statusForm,
                        paymentStatus: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="PENDING">Pendente</option>
                    <option value="PAID">Pago</option>
                    <option value="REFUNDED">Estornado</option>
                    <option value="CANCELED">Cancelado</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  value={statusForm.notes}
                  onChange={(e) =>
                    setStatusForm({
                      ...statusForm,
                      notes: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  disabled={updateOrderMut.isPending}
                  onClick={() => updateOrderMut.mutate()}
                >
                  {updateOrderMut.isPending ? "Salvando..." : "Salvar alterações"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
