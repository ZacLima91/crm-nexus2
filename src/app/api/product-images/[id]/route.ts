import { unlink } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireRole(["ADMIN", "STOCK"]);

  const { id } = await params;

  const image = await prisma.productImage.findUnique({
    where: { id },
  });

  if (!image) {
    return NextResponse.json(
      { error: "Imagem não encontrada" },
      { status: 404 },
    );
  }

  await prisma.productImage.delete({
    where: { id },
  });

  const filePath = path.join(process.cwd(), "public", image.url);

  await unlink(filePath).catch(() => null);

  return NextResponse.json({ success: true });
}