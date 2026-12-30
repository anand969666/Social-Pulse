import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { analysisHistory, users } from "@/db/schema";
import { eq, desc, and, gte, lte, ilike } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSessionUser();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const platform = searchParams.get("platform") || "";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const mine = searchParams.get("mine") === "1";

  try {
    let rows;
    if (mine && session) {
      rows = await db
        .select()
        .from(analysisHistory)
        .where(eq(analysisHistory.userId, session.id))
        .orderBy(desc(analysisHistory.createdAt))
        .limit(200);
    } else if (session?.role === "admin") {
      rows = await db.select().from(analysisHistory).orderBy(desc(analysisHistory.createdAt)).limit(200);
    } else if (session) {
      rows = await db
        .select()
        .from(analysisHistory)
        .where(eq(analysisHistory.userId, session.id))
        .orderBy(desc(analysisHistory.createdAt))
        .limit(200);
    } else {
      rows = await db.select().from(analysisHistory).orderBy(desc(analysisHistory.createdAt)).limit(50);
    }

    // Apply filters in-memory for flexibility (search, platform, date range)
    let filtered = rows;
    if (q) {
      const needle = q.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.profileUrl.toLowerCase().includes(needle) ||
          ((r.summary as any)?.username || "").toLowerCase().includes(needle) ||
          ((r.summary as any)?.displayName || "").toLowerCase().includes(needle)
      );
    }
    if (platform) filtered = filtered.filter((r) => r.platform === platform);
    if (from) filtered = filtered.filter((r) => new Date(r.createdAt) >= new Date(from));
    if (to) filtered = filtered.filter((r) => new Date(r.createdAt) <= new Date(to + "T23:59:59"));

    // Enrich with user names for admin view
    let enriched = filtered;
    if (session?.role === "admin") {
      const allUsers = await db.select({ id: users.id, name: users.name, email: users.email }).from(users);
      const map = new Map(allUsers.map((u) => [u.id, u]));
      enriched = filtered.map((r) => ({ ...r, user: r.userId ? map.get(r.userId) || null : null }));
    }

    return NextResponse.json({ history: enriched });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load history." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  try {
    if (session.role === "admin") {
      await db.delete(analysisHistory).where(eq(analysisHistory.id, parseInt(id)));
    } else {
      await db
        .delete(analysisHistory)
        .where(and(eq(analysisHistory.id, parseInt(id)), eq(analysisHistory.userId, session.id)));
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Delete failed." }, { status: 500 });
  }
}
