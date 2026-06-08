import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole(["ADMIN", "STOCK"]);

    const { id } = await params;
    const body = await request.json();

    const variant = await prisma.productVariant.update({
      where: { id },
      data: {
        sku: body.sku,
        color: body.color,
        size: body.size,
        costPrice: body.costPrice,
        salePrice: body.salePrice,
        stock: Number(body.stock || 0),
        minStock: Number(body.minStock || 0),
        active: body.active ?? true,
      },
    });

    return NextResponse.json({ variant });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao atualizar variação" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole(["ADMIN", "STOCK"]);

    const { id } = await params;

    await prisma.productVariant.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao excluir variação" },
      { status: 500 },
    );
  }
}