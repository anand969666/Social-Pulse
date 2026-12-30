import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, analysisHistory, reports, appSettings } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const allUsers = await db.select().from(users);
  const allHistory = await db.select().from(analysisHistory);
  const allReports = await db.select().from(reports);
  const settings = await db.select().from(appSettings);

  const platformUsage: Record<string, number> = {};
  allHistory.forEach((h) => {
    platformUsage[h.platform] = (platformUsage[h.platform] || 0) + 1;
  });

  const recent = allHistory.slice(0, 20);
  const demoCount = allHistory.filter((h) => h.isDemo).length;

  return NextResponse.json({
    stats: {
      totalUsers: allUsers.length,
      totalAnalyses: allHistory.length,
      totalReports: allReports.length,
      demoAnalyses: demoCount,
      liveAnalyses: allHistory.length - demoCount,
      platformUsage,
      recent,
      settings,
    },
  });
}
