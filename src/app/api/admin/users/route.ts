import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

async function requireAdmin() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") return null;
  return session;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const rows = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role, isActive: users.isActive, createdAt: users.createdAt })
    .from(users)
    .orderBy(desc(users.createdAt));
  return NextResponse.json({ users: rows });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const { id, role, isActive } = body || {};
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (id === admin.id) return NextResponse.json({ error: "You cannot modify your own account." }, { status: 400 });
  const updates: any = {};
  if (role) updates.role = role;
  if (typeof isActive === "boolean") updates.isActive = isActive;
  updates.updatedAt = new Date();
  await db.update(users).set(updates).where(eq(users.id, parseInt(String(id))));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (parseInt(id) === admin.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
  await db.delete(users).where(eq(users.id, parseInt(id)));
  return NextResponse.json({ ok: true });
}
