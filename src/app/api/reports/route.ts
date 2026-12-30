import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  try {
    const body = await req.json();
    const { title, format, analysisId, data } = body || {};
    if (!title || !format) return NextResponse.json({ error: "Title and format required." }, { status: 400 });
    const [report] = await db
      .insert(reports)
      .values({
        userId: session?.id ?? null,
        analysisId: analysisId ? parseInt(String(analysisId)) : null,
        title,
        format,
        data: data as any,
      })
      .returning();
    return NextResponse.json({ report }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save report." }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSessionUser();
  try {
    if (!session) return NextResponse.json({ reports: [] });
    const rows = await db
      .select()
      .from(reports)
      .where(eq(reports.userId, session.id))
      .orderBy(desc(reports.createdAt))
      .limit(100);
    return NextResponse.json({ reports: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load reports." }, { status: 500 });
  }
}
