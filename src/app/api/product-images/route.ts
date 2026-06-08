import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function POST(request: Request) {
  await requireRole(["ADMIN", "STOCK"]);

  const formData = await request.formData();

  const file = formData.get("file") as File | null;
  const productId = formData.get("productId") as string | null;
  const alt = formData.get("alt") as string | null;

  if (!file || !productId) {
    return NextResponse.json(
      { error: "Arquivo e produto são obrigatórios" },
      { status: 400 },
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = path.extname(file.name) || ".jpg";
  const fileName = `${randomUUID()}${ext}`;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "products");

  await mkdir(uploadDir, { recursive: true });

  const filePath = path.join(uploadDir, fileName);

  await writeFile(filePath, buffer);

  const imageUrl = `/uploads/products/${fileName}`;

  const image = await prisma.productImage.create({
    data: {
      productId,
      url: imageUrl,
      alt: alt || file.name,
    },
  });

  return NextResponse.json({ image });
}