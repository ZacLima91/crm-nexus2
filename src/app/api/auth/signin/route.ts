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

    const user = await prisma.user.findUnique({
      where: { userName: parsed.data.userName.trim().toLowerCase() },
    });
    if (!user) return jsonError("Credenciais inválidas", 401);

    const ok = await bcrypt.compare(parsed.data.password, user.password);
    if (!ok) return jsonError("Credenciais inválidas", 401);

    await createSession(user.id);
    return NextResponse.json({ user: { id: user.id, userName: user.userName } });
  } catch (error) {
    console.error(error);
    return jsonError("Erro ao entrar", 500);
  }
}
