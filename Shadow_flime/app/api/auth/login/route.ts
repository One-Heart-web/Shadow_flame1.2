
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    const expectedUser = process.env.ADMIN_USERNAME || "";
    const hash = process.env.ADMIN_PASSWORD_HASH || "";

    if (!expectedUser || !hash || typeof username !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "Вход не настроен. Проверьте переменные окружения." }, { status: 500 });
    }

    const userOk = username.trim() === expectedUser;
    const passOk = await bcrypt.compare(password, hash);

    if (!userOk || !passOk) {
      return NextResponse.json({ error: "Неверный логин или пароль" }, { status: 401 });
    }

    await createSession();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Не удалось выполнить вход" }, { status: 400 });
  }
}
