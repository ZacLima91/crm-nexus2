import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Prisma } from "../../../../generated/prisma/browser";

type OrderItemInput = {
  variantId: string;
  quantity: number;
};

export async function GET() {
  await requireRole(["ADMIN", "STOCK"]);

  const orders = await prisma.order.findMany({
    include: {
      client: true,
      items: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  await requireRole(["ADMIN", "STOCK"]);

  const body = await request.json();

  const clientId = body.clientId as string;
  const items = body.items as OrderItemInput[];
  const discount = new Prisma.Decimal(body.discount || 0);
  const shipping = new Prisma.Decimal(body.shipping || 0);
  const notes = body.notes || null;

  if (!clientId) {
    return NextResponse.json(
      { error: "Cliente é obrigatório" },
      { status: 400 },
    );
  }

  if (!items || items.length === 0) {
    return NextResponse.json(
      { error: "Adicione pelo menos um produto" },
      { status: 400 },
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    const variants = await tx.productVariant.findMany({
      where: {
        id: {
          in: items.map((item) => item.variantId),
        },
      },
      include: {
        product: true,
      },
    });

    let subtotal = new Prisma.Decimal(0);

    for (const item of items) {
      const variant = variants.find((v) => v.id === item.variantId);

      if (!variant) {
        throw new Error("Variação não encontrada");
      }

      if (variant.stock < item.quantity) {
        throw new Error(`Estoque insuficiente para ${variant.sku}`);
      }

      subtotal = subtotal.plus(
        variant.salePrice.mul(item.quantity),
      );
    }

    const total = subtotal.minus(discount).plus(shipping);

    const order = await tx.order.create({
      data: {
        clientId,
        subtotal,
        discount,
        shipping,
        total,
        notes,
        status: "PENDING",
        paymentStatus: "PENDING",
      },
    });

    for (const item of items) {
      const variant = variants.find((v) => v.id === item.variantId)!;

      const previousStock = variant.stock;
      const newStock = previousStock - item.quantity;

      await tx.orderItem.create({
        data: {
          orderId: order.id,
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          sku: variant.sku,
          color: variant.color,
          size: variant.size,
          quantity: item.quantity,
          unitPrice: variant.salePrice,
          total: variant.salePrice.mul(item.quantity),
        },
      });

      await tx.productVariant.update({
        where: {
          id: variant.id,
        },
        data: {
          stock: newStock,
        },
      });

      await tx.stockMovement.create({
        data: {
          variantId: variant.id,
          type: "OUT",
          quantity: item.quantity,
          reason: `Pedido ${order.id}`,
          previousStock,
          newStock,
        },
      });
    }

    return tx.order.findUnique({
      where: {
        id: order.id,
      },
      include: {
        client: true,
        items: true,
      },
    });
  });

  return NextResponse.json({ order: result });
}