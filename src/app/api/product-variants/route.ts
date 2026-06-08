import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function POST(request: Request) {
  await requireRole(["ADMIN", "STOCK"]);

  const body = await request.json();

  const variant = await prisma.productVariant.create({
    data: {
      productId: body.productId,
      sku: body.sku,
      color: body.color,
      size: body.size,
      costPrice: body.costPrice,
      salePrice: body.salePrice,
      stock: Number(body.stock || 0),
      minStock: Number(body.minStock || 0),
      reserved: 0,
    },
  });

  return NextResponse.json({ variant });
}