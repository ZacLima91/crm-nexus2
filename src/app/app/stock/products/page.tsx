"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";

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

type Category = {
  id: string;
  name: string;
};

type Variant = {
  id: string;
  sku: string;
  color: string;
  size: string;
  costPrice: string;
  salePrice: string;
  stock: number;
  minStock: number;
  reserved: number;
  active: boolean;
};

type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  active: boolean;
  featured: boolean;
  category: Category | null;
  variants: Variant[];
  images: ProductImage[];
};

const emptyProduct = {
  name: "",
  slug: "",
  sku: "",
  description: "",
  categoryId: "",
  active: true,
  featured: false,
};

const emptyVariant = {
  productId: "",
  sku: "",
  color: "",
  size: "",
  costPrice: "0",
  salePrice: "0",
  stock: "0",
  minStock: "0",
};

export default function ProductsPage() {
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [openProduct, setOpenProduct] = useState(false);
  const [openVariant, setOpenVariant] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [productForm, setProductForm] = useState(emptyProduct);
  const [variantForm, setVariantForm] = useState(emptyVariant);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [localImages, setLocalImages] = useState<ProductImage[]>([]);
  const [movingVariant, setMovingVariant] = useState<Variant | null>(null);
  const [movementForm, setMovementForm] = useState({
    type: "IN",
    quantity: "1",
    reason: "",
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao buscar categorias");
      }

      return data.categories as Category[];
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await fetch("/api/products");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao buscar produtos");
      }

      return data.products as Product[];
    },
  });

  const filtered = useMemo(() => {
    return (products ?? []).filter((product) =>
      [
        product.name,
        product.slug,
        product.sku ?? "",
        product.category?.name ?? "",
        product.variants.map((v) => `${v.sku} ${v.color} ${v.size}`).join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [products, q]);

  const movementMut = useMutation({
    mutationFn: async () => {
      if (!movingVariant) {
        throw new Error("Variação não selecionada");
      }

      const res = await fetch("/api/stock-movements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          variantId: movingVariant.id,
          type: movementForm.type,
          quantity: Number(movementForm.quantity),
          reason: movementForm.reason,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao movimentar estoque");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      setMovingVariant(null);
      setMovementForm({
        type: "IN",
        quantity: "1",
        reason: "",
      });
    },
  });

  const saveProductMut = useMutation({
    mutationFn: async () => {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";

      const res = await fetch(url, {
        method: editingProduct ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productForm),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        throw new Error(data.error || "Erro ao salvar produto");
      }

      return data;
    },
    onSuccess: async (data) => {
      const productId = editingProduct?.id || data.product?.id;

      if (selectedImages.length > 0 && productId) {
        for (const file of selectedImages) {
          await uploadProductImage(file, productId);
        }
      }
      qc.invalidateQueries({ queryKey: ["products"] });
      setSelectedImages([]);
      closeProductDialog();
    },
  });

  const deleteProductMut = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        throw new Error(data.error || "Erro ao excluir produto");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const deleteImageMut = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/product-images/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao excluir imagem");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      alert("Imagem removida");
    },
  });

  const saveVariantMut = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/product-variants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(variantForm),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        throw new Error(data.error || "Erro ao salvar variação");
      }

      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      setOpenVariant(false);
      setVariantForm(emptyVariant);
    },
  });

  function openCreateProduct() {
    setEditingProduct(null);
    setProductForm(emptyProduct);
    setOpenProduct(true);
    setSelectedImages([]);
  }

  function openEditProduct(product: Product) {
    setEditingProduct(product);
    setLocalImages(product.images || []);
    setProductForm({
      name: product.name,
      slug: product.slug,
      sku: product.sku ?? "",
      description: product.description ?? "",
      categoryId: product.category?.id ?? "",
      active: product.active,
      featured: product.featured,
    });
    setOpenProduct(true);
  }

  function closeProductDialog() {
    setOpenProduct(false);
    setEditingProduct(null);
    setProductForm(emptyProduct);
    setSelectedImages([]);
  }

  function openCreateVariant(product: Product) {
    setVariantForm({
      ...emptyVariant,
      productId: product.id,
    });
    setOpenVariant(true);
  }

  function submitProduct(e: FormEvent) {
    e.preventDefault();

    if (!productForm.name.trim()) {
      alert("Nome do produto é obrigatório");
      return;
    }

    saveProductMut.mutate();
  }

  function submitVariant(e: FormEvent) {
    e.preventDefault();

    if (!variantForm.productId) {
      alert("Produto não encontrado");
      return;
    }

    if (!variantForm.sku.trim()) {
      alert("SKU da variação é obrigatório");
      return;
    }

    if (!variantForm.color.trim()) {
      alert("Cor é obrigatória");
      return;
    }

    if (!variantForm.size.trim()) {
      alert("Tamanho é obrigatório");
      return;
    }

    saveVariantMut.mutate();
  }

  async function uploadProductImage(file: File, productId?: string) {
    const finalProductId = productId || editingProduct?.id;

    if (!finalProductId) {
      alert("Produto não encontrado para enviar imagem.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("productId", finalProductId);

    const response = await fetch("/api/product-images", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "Erro ao enviar imagem");
      return;
    }

    qc.invalidateQueries({ queryKey: ["products"] });
  }

  return (
    <AppShell title="Produtos">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Produtos e Estoque</h2>
            <p className="text-sm text-muted-foreground">
              Cadastre produtos, cores, tamanhos e quantidades.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar produto, SKU, cor..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-9 pl-9"
              />
            </div>

            <Dialog open={openProduct} onOpenChange={setOpenProduct}>
              <DialogTrigger asChild>
                <Button onClick={openCreateProduct}>
                  <Plus className="mr-2 size-4" />
                  Novo produto
                </Button>
              </DialogTrigger>

              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>{editingProduct ? "Editar produto" : "Novo produto"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={submitProduct} className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Nome *</Label>
                    <Input
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Slug</Label>
                    <Input
                      value={productForm.slug}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          slug: e.target.value,
                        })
                      }
                      placeholder="gerado automático se vazio"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>SKU principal</Label>
                    <Input
                      value={productForm.sku}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          sku: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label>Categoria</Label>
                    <select
                      value={productForm.categoryId}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          categoryId: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="">Sem categoria</option>
                      {(categories ?? []).map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label>Descrição</Label>
                    <Textarea
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                    />
                  </div>

                  <div className="space-y-3 sm:col-span-2">
                    <Label className="text-sm font-semibold">Fotos do Produto</Label>

                    <label className="flex min-h-45 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-blue-500 hover:bg-blue-50">
                      <Plus className="mb-3 h-8 w-8 text-slate-500" />

                      <span className="font-medium">Clique para adicionar fotos</span>

                      <span className="text-xs text-slate-500 mt-1">
                        Você pode selecionar várias imagens
                      </span>

                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? []);

                          if (files.length === 0) return;

                          setSelectedImages(files);

                          if (editingProduct) {
                            files.forEach((file) => {
                              uploadProductImage(file, editingProduct.id);
                            });
                          }
                        }}
                      />
                    </label>

                    {selectedImages.length > 0 && (
                      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                        {selectedImages.map((file, index) => (
                          <div key={index} className="rounded-lg border p-2">
                            <img
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              className="h-24 w-full rounded object-cover"
                            />

                            <p className="mt-2 truncate text-xs">{file.name}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {(editingProduct?.images?.length ?? 0) > 0 && (
                      <div>
                        <h4 className="mb-2 text-sm font-medium">Imagens cadastradas</h4>

                        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                          {localImages.map((image) => (
                            <div
                              key={image.id}
                              className="relative overflow-hidden rounded-lg border"
                            >
                              <img
                                src={image.url}
                                alt={image.alt ?? ""}
                                className="h-24 w-full object-cover"
                              />

                              <button
                                type="button"
                                onClick={() => {
                                  setLocalImages((current) =>
                                    current.filter((img) => img.id !== image.id),
                                  );

                                  deleteImageMut.mutate(image.id);
                                }}
                                className="absolute right-1 top-1 rounded bg-red-600 px-2 py-1 text-xs text-white"
                              >
                                X
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={productForm.active}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          active: e.target.checked,
                        })
                      }
                    />
                    Produto ativo
                  </label>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          featured: e.target.checked,
                        })
                      }
                    />
                    Produto em destaque
                  </label>

                  <DialogFooter className="sm:col-span-2">
                    <Button type="submit" disabled={saveProductMut.isPending}>
                      {saveProductMut.isPending ? "Salvando..." : "Salvar"}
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
                <TableHead>Foto</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Variações</TableHead>
                <TableHead>Estoque total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-56 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    Carregando produtos...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    Nenhum produto cadastrado.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((product) => {
                  const totalStock = product.variants.reduce(
                    (acc, variant) => acc + variant.stock,
                    0,
                  );

                  const firstImage = product.images?.[0];

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        {firstImage ? (
                          <img
                            src={firstImage.url}
                            alt={firstImage.alt ?? product.name}
                            className="h-14 w-14 rounded-md border object-cover"
                          />
                        ) : (
                          <div className="grid h-14 w-14 place-items-center rounded-md border text-xs text-muted-foreground">
                            Sem foto
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-xs text-muted-foreground">{product.slug}</div>
                      </TableCell>

                      <TableCell>{product.category?.name ?? "-"}</TableCell>
                      <TableCell>{product.sku ?? "-"}</TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          {product.variants.length === 0 ? (
                            <span className="text-xs text-muted-foreground">Sem variações</span>
                          ) : (
                            product.variants.map((variant) => (
                              <div
                                key={variant.id}
                                className="flex items-center justify-between gap-2 text-xs text-muted-foreground"
                              >
                                <span>
                                  {variant.color} / {variant.size} — SKU: {variant.sku} — Estoque:{" "}
                                  {variant.stock}
                                </span>

                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setMovingVariant(variant)}
                                >
                                  Movimentar
                                </Button>
                              </div>
                            ))
                          )}
                        </div>
                      </TableCell>

                      <TableCell>{totalStock}</TableCell>

                      <TableCell>
                        {product.active ? (
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                            Ativo
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">
                            Inativo
                          </span>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openCreateVariant(product)}
                          >
                            Variação
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditProduct(product)}
                          >
                            Editar
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteProductMut.mutate(product.id)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={openVariant} onOpenChange={setOpenVariant}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nova variação</DialogTitle>
          </DialogHeader>

          <form onSubmit={submitVariant} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>SKU *</Label>
              <Input
                value={variantForm.sku}
                onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
                placeholder="EX: VEST-DIANA-PRETO-M"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Cor *</Label>
              <Input
                value={variantForm.color}
                onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                placeholder="Preto"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Tamanho *</Label>
              <Input
                value={variantForm.size}
                onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                placeholder="P, M, G, GG"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Preço de custo</Label>
              <Input
                type="number"
                step="0.01"
                value={variantForm.costPrice}
                onChange={(e) => setVariantForm({ ...variantForm, costPrice: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Preço de venda</Label>
              <Input
                type="number"
                step="0.01"
                value={variantForm.salePrice}
                onChange={(e) => setVariantForm({ ...variantForm, salePrice: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Estoque inicial</Label>
              <Input
                type="number"
                value={variantForm.stock}
                onChange={(e) => setVariantForm({ ...variantForm, stock: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Estoque mínimo</Label>
              <Input
                type="number"
                value={variantForm.minStock}
                onChange={(e) => setVariantForm({ ...variantForm, minStock: e.target.value })}
              />
            </div>

            <DialogFooter className="sm:col-span-2">
              <Button type="submit" disabled={saveVariantMut.isPending}>
                {saveVariantMut.isPending ? "Salvando..." : "Salvar variação"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={movingVariant !== null}
        onOpenChange={(open) => {
          if (!open) setMovingVariant(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Movimentar estoque</DialogTitle>
          </DialogHeader>

          {movingVariant && (
            <div className="space-y-4">
              <div className="rounded-md border bg-muted/40 p-3 text-sm">
                <p className="font-medium">
                  {movingVariant.color} / {movingVariant.size}
                </p>
                <p className="text-muted-foreground">SKU: {movingVariant.sku}</p>
                <p className="text-muted-foreground">Estoque atual: {movingVariant.stock}</p>
              </div>

              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  value={movementForm.type}
                  onChange={(e) =>
                    setMovementForm({
                      ...movementForm,
                      type: e.target.value,
                    })
                  }
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                >
                  <option value="IN">Entrada</option>
                  <option value="OUT">Saída</option>
                  <option value="ADJUSTMENT">Ajuste</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Quantidade</Label>
                <Input
                  type="number"
                  min="1"
                  value={movementForm.quantity}
                  onChange={(e) =>
                    setMovementForm({
                      ...movementForm,
                      quantity: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Motivo</Label>
                <Textarea
                  value={movementForm.reason}
                  onChange={(e) =>
                    setMovementForm({
                      ...movementForm,
                      reason: e.target.value,
                    })
                  }
                  placeholder="Ex: compra de mercadoria, venda manual, ajuste de contagem..."
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  disabled={movementMut.isPending}
                  onClick={() => movementMut.mutate()}
                >
                  {movementMut.isPending ? "Salvando..." : "Confirmar"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
