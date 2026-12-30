import type { AnalysisResult, ParsedProfile } from "./analyzer";

const API = "https://graph.facebook.com/v25.0";

async function graph(path: string, fields: string, token: string) {
  const url = new URL(`${API}/${path}`);
  url.searchParams.set("fields", fields);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Instagram API error");
  return data;
}

export async function fetchInstagram(parsed: ParsedProfile): Promise<AnalysisResult | null> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token || !/^[A-Za-z0-9._]{1,30}$/.test(parsed.username)) return null;

  try {
    const pages = await graph("me/accounts", "instagram_business_account", token);
    const myId = pages.data?.find((p: any) => p.instagram_business_account)?.instagram_business_account.id;
    if (!myId) return null;

    const data = await graph(
      myId,
      `business_discovery.username(${parsed.username}){username,name,biography,profile_picture_url,followers_count,follows_count,media_count,media.limit(20){id,caption,like_count,comments_count,timestamp,permalink}}`,
      token
    );
    const user = data.business_discovery;
    const followers: number = user.followers_count ?? 0;

    const posts = (user.media?.data || []).map((m: any) => {
      const likes = m.like_count ?? 0;
      const comments = m.comments_count ?? 0;
      return {
        id: m.id,
        title: m.caption?.slice(0, 100) || "Untitled",
        url: m.permalink,
        publishedAt: m.timestamp,
        likes,
        comments,
        views: 0,
        shares: 0,
        engagementRate: followers ? Math.round(((likes + comments) / followers) * 10000) / 100 : 0,
      };
    });

    const avg = (key: "likes" | "comments") =>
      posts.length ? posts.reduce((s: number, p: any) => s + p[key], 0) / posts.length : null;
    const avgLikes = avg("likes");
    const avgComments = avg("comments");

    return {
      profile: {
        platform: "instagram",
        username: user.username,
        displayName: user.name || user.username,
        profileUrl: parsed.profileUrl,
        avatarUrl: user.profile_picture_url || null,
        bio: user.biography || null,
        isVerified: false,
        isPrivate: false,
      },
      stats: {
        followers,
        following: user.follows_count ?? null,
        totalPosts: user.media_count ?? null,
        totalViews: null,
        avgLikes,
        avgComments,
        avgViews: null,
        engagementRate: followers && avgLikes !== null && avgComments !== null ? ((avgLikes + avgComments) / followers) * 100 : null,
        growthRate: null,
      },
      posts,
      growthSeries: [],
      monthlySeries: [],
      unavailableMetrics: ["Views", "Shares", "Follower growth history"],
      dataSource: "Instagram Graph API (Official)",
      isDemo: false,
      fetchedAt: new Date().toISOString(),
      warnings: [],
    };
  } catch (error) {
    console.error("Instagram fetch failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
