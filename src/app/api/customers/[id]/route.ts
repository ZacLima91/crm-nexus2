import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado", 401);

  const { id } = await params;
  await prisma.client.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();

    const customer = await prisma.client.update({
      where: {
        id,
      },
      data: {
        name: body.name,
        phone: body.phone,
        city: body.city,
        excursao: body.excursao,
        sector: body.sector,
        vacancy: body.vacancy,
        observation: body.observation,
      },
    });

    if (customer.userId !== user.id) {
      return NextResponse.json(
        { error: "Cliente não encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({ customer });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao editar cliente" },
      { status: 500 },
    );
  }
}
