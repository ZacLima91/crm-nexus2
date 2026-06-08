import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function POST(request: Request) {
  await requireRole(["ADMIN", "STOCK"]);

  const body = await request.json();

  const variant = await prisma.productVariant.findUnique({
    where: { id: body.variantId },
  });

  if (!variant) {
    return NextResponse.json(
      { error: "Variação não encontrada" },
      { status: 404 },
    );
  }

  const quantity = Number(body.quantity || 0);

  if (quantity <= 0) {
    return NextResponse.json(
      { error: "Quantidade inválida" },
      { status: 400 },
    );
  }

  let newStock = variant.stock;

  if (body.type === "IN") newStock += quantity;
  if (body.type === "OUT") newStock -= quantity;
  if (body.type === "ADJUSTMENT") newStock = quantity;

  if (newStock < 0) {
    return NextResponse.json(
      { error: "Estoque insuficiente" },
      { status: 400 },
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedVariant = await tx.productVariant.update({
      where: { id: variant.id },
      data: { stock: newStock },
    });

    const movement = await tx.stockMovement.create({
      data: {
        variantId: variant.id,
        type: body.type,
        quantity,
        reason: body.reason || null,
        previousStock: variant.stock,
        newStock,
      },
    });

    return { updatedVariant, movement };
  });

  return NextResponse.json(result);
}

export async function GET() {
  await requireRole(["ADMIN", "STOCK"]);

  const movements = await prisma.stockMovement.findMany({
    include: {
      variant: {
        include: {
          product: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 200,
  });

  return NextResponse.json({ movements });
}