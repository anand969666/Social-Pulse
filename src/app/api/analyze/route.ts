import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { socialProfiles, profileStatistics, postStatistics, analysisHistory } from "@/db/schema";
import { parseProfileUrl, analyzeProfile } from "@/lib/analyzer";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, platform, mode } = body || {};
    const parsed = parseProfileUrl(url || "", platform);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const session = await getSessionUser();
    const userId = session?.id ?? null;
    const analysisMode = mode === "demo" ? "demo" : "live";

    const result = await analyzeProfile(parsed, analysisMode);

    // Persist to DB (normalized tables)
    let analysisId: number | null = null;
    try {
      const [profile] = await db
        .insert(socialProfiles)
        .values({
          userId,
          platform: result.profile.platform,
          profileUrl: result.profile.profileUrl,
          username: result.profile.username,
          displayName: result.profile.displayName,
          avatarUrl: result.profile.avatarUrl,
          bio: result.profile.bio,
          isVerified: result.profile.isVerified,
          isPrivate: result.profile.isPrivate,
          rawData: result as any,
        })
        .returning();

      await db.insert(profileStatistics).values({
        profileId: profile.id,
        followers: result.stats.followers,
        following: result.stats.following,
        totalPosts: result.stats.totalPosts,
        totalViews: result.stats.totalViews,
        avgLikes: result.stats.avgLikes,
        avgComments: result.stats.avgComments,
        avgViews: result.stats.avgViews,
        engagementRate: result.stats.engagementRate,
        growthRate: result.stats.growthRate,
      });

      if (result.posts.length > 0) {
        await db.insert(postStatistics).values(
          result.posts.map((p) => ({
            profileId: profile.id,
            platformPostId: p.id,
            title: p.title,
            url: p.url,
            thumbnailUrl: p.thumbnailUrl || null,
            publishedAt: new Date(p.publishedAt),
            likes: p.likes,
            comments: p.comments,
            views: p.views,
            shares: p.shares,
            engagementRate: p.engagementRate,
          }))
        );
      }

      const status = result.isDemo ? "demo" : result.stats.followers !== null ? "completed" : "partial";
      const [history] = await db
        .insert(analysisHistory)
        .values({
          userId,
          profileId: profile.id,
          platform: result.profile.platform,
          profileUrl: result.profile.profileUrl,
          status,
          isDemo: result.isDemo,
          summary: {
            username: result.profile.username,
            displayName: result.profile.displayName,
            followers: result.stats.followers,
            totalPosts: result.stats.totalPosts,
            engagementRate: result.stats.engagementRate,
            dataSource: result.dataSource,
          } as any,
        })
        .returning();
      analysisId = history.id;
    } catch (dbErr) {
      console.error("DB persist error (non-fatal):", dbErr);
    }

    return NextResponse.json({ result, analysisId });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Analysis failed. Please check the URL and try again." }, { status: 500 });
  }
}
