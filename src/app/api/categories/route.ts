import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function GET() {
  await requireRole(["ADMIN", "STOCK"]);

  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  await requireRole(["ADMIN", "STOCK"]);

  const body = await request.json();

  if (!body.name) {
    return NextResponse.json(
      { error: "Nome da categoria é obrigatório" },
      { status: 400 },
    );
  }

  const category = await prisma.category.create({
    data: {
      name: body.name,
      slug: body.slug || slugify(body.name),
      description: body.description || null,
    },
  });

  return NextResponse.json({ category });
}