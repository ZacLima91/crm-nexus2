import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function GET() {
  await requireRole(["ADMIN", "STOCK"]);

  const orders = await prisma.order.findMany({
    where: {
      status: {
        in: ["PAID", "PROCESSING"],
      },
    },
    include: {
      client: true,
      items: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return NextResponse.json({ orders });
}