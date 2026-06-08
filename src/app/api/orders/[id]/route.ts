import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireRole(["ADMIN", "STOCK"]);

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      client: true,
      items: true,
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "Pedido não encontrado" },
      { status: 404 },
    );
  }

  return NextResponse.json({ order });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireRole(["ADMIN", "STOCK"]);

  const { id } = await params;
  const body = await request.json();

  const currentOrder = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
    },
  });

  if (!currentOrder) {
    return NextResponse.json(
      { error: "Pedido não encontrado" },
      { status: 404 },
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    const isCancelling =
      currentOrder.status !== "CANCELED" &&
      body.status === "CANCELED";

    if (isCancelling) {
      for (const item of currentOrder.items) {
        const variant = await tx.productVariant.findUnique({
          where: {
            id: item.variantId,
          },
        });

        if (!variant) {
          continue;
        }

        const previousStock = variant.stock;
        const newStock = previousStock + item.quantity;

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
            type: "IN",
            quantity: item.quantity,
            reason: `Cancelamento pedido ${currentOrder.id}`,
            previousStock,
            newStock,
          },
        });
      }
    }

    return tx.order.update({
      where: {
        id,
      },
      data: {
        status: body.status,
        paymentStatus: body.paymentStatus,
        notes: body.notes,
      },
    });
  });

  return NextResponse.json({
    order: result,
  });
}