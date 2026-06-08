"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useMemo, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { MapPin, Phone, Plus, Printer, Search, Trash2, Users } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

const schema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório").max(120),
  phone: z.string().trim().min(1, "Telefone é obrigatório").max(40),
  city: z.string().trim().min(1, "Cidade é obrigatória").max(80),
  excursao: z.string().trim().min(1, "Excursão é obrigatória").max(120),
  sector: z.string().trim().min(1, "Setor é obrigatório").max(80),
  vacancy: z.string().trim().min(1, "Vaga é obrigatória").max(80),
  observation: z.string().trim().max(2000).optional().default(""),
});

type ClientForm = z.infer<typeof schema>;

type Client = ClientForm & {
  id: string;
  created_at?: string;
  createdAt?: string;
};

const emptyForm: ClientForm = {
  name: "",
  phone: "",
  city: "",
  excursao: "",
  sector: "",
  vacancy: "",
  observation: "",
};

export default function CustomersPage() {
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: clients, isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await fetch("/api/customers", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar clientes");
      }

      return data.customers as Client[];
    },
  });

  const addMut = useMutation({
    mutationFn: async (values: ClientForm) => {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao cadastrar cliente");
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Cliente cadastrado");
      qc.invalidateQueries({ queryKey: ["customers"] });
      qc.invalidateQueries({ queryKey: ["customer-count"] });
      setOpenCreate(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editMut = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: ClientForm }) => {
      const res = await fetch(`/api/customers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao editar cliente");
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Cliente atualizado");
      qc.invalidateQueries({ queryKey: ["customers"] });
      setEditingClient(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMut = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/customers/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao remover cliente");
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Cliente removido");
      qc.invalidateQueries({ queryKey: ["customers"] });
      qc.invalidateQueries({ queryKey: ["customer-count"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = useMemo(() => {
    return (clients ?? []).filter((client) =>
      [
        client.name,
        client.phone,
        client.city,
        client.excursao,
        client.sector,
        client.vacancy,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [clients, q]);

  const selectedClients = useMemo(() => {
    return (clients ?? []).filter((client) => selectedIds.includes(client.id));
  }, [clients, selectedIds]);

  function toggleSelected(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id],
    );
  }

  function toggleAllFiltered() {
    const filteredIds = filtered.map((client) => client.id);

    const allSelected =
      filteredIds.length > 0 &&
      filteredIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
      return;
    }

    setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
  }

  function printLabels() {
    if (selectedClients.length === 0) {
      toast.error("Selecione pelo menos um cliente para imprimir");
      return;
    }

    window.print();
  }

  return (
    <AppShell title="Clientes">
      <div className="space-y-6 no-print">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Clientes</h2>
            <p className="text-sm text-muted-foreground">
              Cadastre clientes, edite informações e imprima etiquetas de envio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar cliente..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-9 pl-9"
              />
            </div>

            <Button variant="outline" className="gap-1.5" onClick={printLabels}>
              <Printer className="size-4" />
              Imprimir ({selectedClients.length})
            </Button>

            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
              <DialogTrigger asChild>
                <Button className="gap-1.5">
                  <Plus className="size-4" />
                  Novo cliente
                </Button>
              </DialogTrigger>

              <ClientDialog
                key="create-client"
                title="Novo cliente"
                submitLabel="Cadastrar cliente"
                loadingLabel="Salvando..."
                initialValues={emptyForm}
                onSubmit={(values) => addMut.mutate(values)}
                loading={addMut.isPending}
              />
            </Dialog>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Total de clientes</p>
              <p className="mt-1 text-2xl font-semibold">
                {clients?.length ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Selecionados</p>
              <p className="mt-1 text-2xl font-semibold">
                {selectedClients.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Excursões</p>
              <p className="mt-1 text-2xl font-semibold">
                {new Set((clients ?? []).map((c) => c.excursao)).size}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-2 p-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="grid place-items-center p-16 text-center">
                <div className="grid size-12 place-items-center rounded-full bg-muted">
                  <Users className="size-5 text-muted-foreground" />
                </div>
                <p className="mt-4 text-sm font-medium">Nenhum cliente ainda</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Cadastre seu primeiro cliente para começar.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <input
                        type="checkbox"
                        aria-label="Selecionar todos"
                        checked={
                          filtered.length > 0 &&
                          filtered.every((client) =>
                            selectedIds.includes(client.id),
                          )
                        }
                        onChange={toggleAllFiltered}
                      />
                    </TableHead>

                    <TableHead>Nome</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Cidade</TableHead>
                    <TableHead>Excursão</TableHead>
                    <TableHead>Setor</TableHead>
                    <TableHead>Vaga</TableHead>
                    <TableHead className="w-40 text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          aria-label={`Selecionar ${client.name}`}
                          checked={selectedIds.includes(client.id)}
                          onChange={() => toggleSelected(client.id)}
                        />
                      </TableCell>

                      <TableCell className="font-medium">{client.name}</TableCell>

                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Phone className="size-3" />
                          {client.phone}
                        </span>
                      </TableCell>

                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="size-3" />
                          {client.city}
                        </span>
                      </TableCell>

                      <TableCell>{client.excursao}</TableCell>
                      <TableCell>{client.sector}</TableCell>
                      <TableCell>{client.vacancy}</TableCell>

                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingClient(client);
                            }}
                          >
                            Editar
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => delMut.mutate(client.id)}
                          >
                            <Trash2 className="size-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={editingClient !== null}
        onOpenChange={(modalAberto:any) => {
          if (!modalAberto) {
            setEditingClient(null);
          }
        }}
      >
        {editingClient && (
          <ClientDialog
            key={editingClient.id}
            title="Editar cliente"
            submitLabel="Salvar alterações"
            loadingLabel="Atualizando..."
            initialValues={editingClient}
            onSubmit={(values) =>
              editMut.mutate({
                id: editingClient.id,
                values,
              })
            }
            loading={editMut.isPending}
          />
        )}
      </Dialog>

      <PrintLabels clients={selectedClients} />
    </AppShell>
  );
}

function ClientDialog({
  title,
  submitLabel,
  loadingLabel,
  initialValues,
  onSubmit,
  loading,
}: {
  title: string;
  submitLabel: string;
  loadingLabel: string;
  initialValues: ClientForm;
  onSubmit: (v: ClientForm) => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<ClientForm>({
    name: initialValues.name ?? "",
    phone: initialValues.phone ?? "",
    city: initialValues.city ?? "",
    excursao: initialValues.excursao ?? "",
    sector: initialValues.sector ?? "",
    vacancy: initialValues.vacancy ?? "",
    observation: initialValues.observation ?? "",
  });

  function submit(e: FormEvent) {
    e.preventDefault();

    const result = schema.safeParse(form);

    if (!result.success) {
      toast.error(result.error.issues[0].message);
      return;
    }

    onSubmit(result.data);
  }

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Nome *"
          id="name"
          value={form.name}
          onChange={(name) => setForm({ ...form, name })}
          className="sm:col-span-2"
        />

        <Field
          label="Telefone *"
          id="phone"
          value={form.phone}
          onChange={(phone) => setForm({ ...form, phone })}
        />

        <Field
          label="Cidade *"
          id="city"
          value={form.city}
          onChange={(city) => setForm({ ...form, city })}
        />

        <Field
          label="Excursão *"
          id="excursao"
          value={form.excursao}
          onChange={(excursao) => setForm({ ...form, excursao })}
        />

        <Field
          label="Setor *"
          id="sector"
          value={form.sector}
          onChange={(sector) => setForm({ ...form, sector })}
        />

        <Field
          label="Vaga *"
          id="vacancy"
          value={form.vacancy}
          onChange={(vacancy) => setForm({ ...form, vacancy })}
          className="sm:col-span-2"
        />

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="observation">Observação</Label>
          <Textarea
            id="observation"
            value={form.observation}
            onChange={(e) =>
              setForm({ ...form, observation: e.target.value })
            }
            rows={3}
          />
        </div>

        <DialogFooter className="sm:col-span-2">
          <Button type="submit" disabled={loading}>
            {loading ? loadingLabel : submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  className = "",
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </div>
  );
}

function sizeClass(value: string, short = 12) {
  return value.length <= short
    ? "text-base"
    : value.length <= 24
      ? "text-sm"
      : "text-xs";
}

function PrintLabels({ clients }: { clients: Client[] }) {
  return (
    <div className="print-area hidden print:block print:bg-white">
      <style>{`
        @page {
          size: A4 portrait;
          margin: 0;
        }

        @media print {
          body * {
            visibility: hidden !important;
          }

          .print-area,
          .print-area * {
            visibility: visible !important;
          }

          .print-area {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            background: white !important;
          }

          .no-print {
            display: none !important;
          }

          body {
            margin: 0 !important;
            background: white !important;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {clients.map((client) => (
        <section
          key={client.id}
          className="h-[148.5mm] w-[210mm] overflow-hidden border border-[#cca46c] page-break-inside-avoid flex"
        >
          <div className="flex w-2/3 bg-[#ebe1da] px-6 py-5">
            <div className="flex w-full flex-col gap-2">
              <div className="mb-2">
               <img
    src="/logoObelaPrint.png"
    alt="Logo Obela"
    className="h-16 w-auto object-contain"
  />
              </div>

              <PrintLine label="Nome" value={client.name} />
              <PrintLine label="Cidade e UF" value={client.city} />
              <PrintLine label="Telefone" value={client.phone} />
              <PrintLine label="Excursão" value={client.excursao} />
              <PrintLine label="Setor" value={client.sector} />
              <PrintLine label="Vaga" value={client.vacancy} />

              <div className="mt-3 min-h-20 border border-[#cca46c] p-2">
                <h4 className="text-2xl font-semibold text-[#cca46c]">
                  OBS:{" "}
                  <span
                    className={`font-normal text-black ${sizeClass(
                      client.observation || "",
                      30,
                    )}`}
                  >
                    {client.observation || "-"}
                  </span>
                </h4>
              </div>
            </div>
          </div>

          <aside className="w-1/3 bg-[#cca46c] px-6 py-6 text-black">
            <img
              src="/logoObelaWhite.png"
              alt="Logo Obela"
              className="mb-5 h-20 w-auto object-contain"
            />

            <h5 className="text-4xl font-bold leading-tight">
              Oi Amore,
              <br />
              seu pedido
              <br />
              chegou!
            </h5>

            <div className="mt-8 space-y-5 text-sm leading-relaxed">
              <p>
                Queremos agradecer pela confiança. Esperamos que venda tudo
                rapidinho!
              </p>

              <p>
                O vídeo da abertura do pacote é fundamental para que você seja
                acobertada(o) de qualquer eventual erro nosso.
              </p>

              <p>Deus abençoe suas vendas!</p>
            </div>
          </aside>
        </section>
      ))}
    </div>
  );
}

function PrintLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="relative flex min-h-12 items-end border-b border-[#cca46c] text-xl">
      <p className="text-[#cca46c]">
        {label}:{" "}
        <span className={`text-black ${sizeClass(value)}`}>{value}</span>
      </p>
    </div>
  );
}