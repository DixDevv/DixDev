import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { createSessionToken, setSessionCookie } from "@/lib/session";

type LoginBody = {
  email?: string;
  password?: string;
};

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const admin = await db.admin.findUnique({ where: { email } });

  // Generic error for both "no such admin" and "wrong password" so the login
  // form can't be used to enumerate valid admin emails.
  const invalid = () =>
    NextResponse.json({ error: "Invalid email or password." }, { status: 401 });

  if (!admin || !admin.active) return invalid();
  if (!verifyPassword(password, admin.passwordHash)) return invalid();

  const token = createSessionToken({
    adminId: admin.id,
    email: admin.email,
    role: admin.role,
  });
  await setSessionCookie(token);

  await db.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  return NextResponse.json({
    ok: true,
    admin: { name: admin.name, email: admin.email, role: admin.role },
  });
}
