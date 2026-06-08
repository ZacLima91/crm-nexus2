import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function GET() {
  await requireRole(["ADMIN", "STOCK"]);

  const [
    clientsCount,
    productsCount,
    categoriesCount,
    variants,
    recentMovements,
  ] = await Promise.all([
    prisma.client.count(),
    prisma.product.count(),
    prisma.category.count(),
    prisma.productVariant.findMany({
      select: {
        id: true,
        stock: true,
        minStock: true,
      },
    }),
    prisma.stockMovement.findMany({
      take: 8,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        variant: {
          include: {
            product: true,
          },
        },
      },
    }),
  ]);

  const totalStock = variants.reduce((acc, item) => acc + item.stock, 0);

  const lowStockCount = variants.filter(
    (item) => item.stock <= item.minStock,
  ).length;

  return NextResponse.json({
    customerCount: clientsCount,
    clientsCount,
    productsCount,
    categoriesCount,
    totalStock,
    lowStockCount,
    recentMovements,
  });
}