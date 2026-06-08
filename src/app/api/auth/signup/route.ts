import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { jsonError } from "@/lib/api";

const schema = z.object({
  userName: z.string().trim().min(3).max(40),
  password: z.string().min(6).max(72),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Dados inválidos", 422);

    const userName = parsed.data.userName.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { userName } });
    if (exists) return jsonError("Este usuário já está cadastrado", 409);

    const password = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({
      data: { userName, password },
      select: { id: true, userName: true },
    });

    await createSession(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    console.error(error);
    return jsonError("Erro ao criar conta", 500);
  }
}
