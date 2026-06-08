import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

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

  const paidOrders = orders.filter((order) => order.paymentStatus === "PAID");
  const pendingOrders = orders.filter((order) => order.paymentStatus === "PENDING");

  const totalRevenue = paidOrders.reduce(
    (acc, order) => acc + Number(order.total),
    0,
  );

  const pendingRevenue = pendingOrders.reduce(
    (acc, order) => acc + Number(order.total),
    0,
  );

  const averageTicket =
    paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;

  return NextResponse.json({
    totalRevenue,
    pendingRevenue,
    paidOrdersCount: paidOrders.length,
    pendingOrdersCount: pendingOrders.length,
    averageTicket,
    orders,
  });
}