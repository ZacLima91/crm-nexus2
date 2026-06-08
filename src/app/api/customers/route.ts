import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/api";

const clientSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(1).max(40),
  city: z.string().trim().min(1).max(80),
  excursao: z.string().trim().min(1).max(120),
  sector: z.string().trim().min(1).max(80),
  vacancy: z.string().trim().min(1).max(80),
  observation: z.string().trim().max(2000).optional().default(""),
});

function mapClient(client: any) {
  return {
    id: client.id,
    name: client.name,
    phone: client.phone,
    city: client.city,
    excursao: client.excursao,
    sector: client.sector,
    vacancy: client.vacancy,
    observation: client.observation,
    created_at: client.createdAt.toISOString(),
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado", 401);

  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ customers: clients.map(mapClient), clients: clients.map(mapClient) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado", 401);

  const parsed = clientSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Dados inválidos", 422);

  const client = await prisma.client.create({
    data: {
      ...parsed.data,
      observation: parsed.data.observation || "",
      userId: user.id,
    },
  });

  return NextResponse.json({ customer: mapClient(client), client: mapClient(client) }, { status: 201 });
}
