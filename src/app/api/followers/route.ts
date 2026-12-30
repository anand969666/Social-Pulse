import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: NextRequest) {
  const username = (req.nextUrl.searchParams.get("username") || "").trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(username)) return fail("Please enter a valid Instagram username.", 400);

  const token = process.env.INSTAGRAM_ACCESS_TOKEN || process.env.IG_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID || process.env.IG_USER_ID;
  if (!token) return fail("Token missing in .env.local.", 500);
  if (!userId) return fail("User ID missing in .env.local.", 500);

  const fields = `business_discovery.username(${username}){username,followers_count,media_count,profile_picture_url}`;

  try {
    const res = await fetch(
      `https://graph.facebook.com/v27.0/${userId}?fields=${encodeURIComponent(fields)}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
    );
    const data = await res.json();
    const found = data.business_discovery;
    if (!res.ok || !found) return fail(data.error?.message || "No data found.", 502);

    return NextResponse.json({
      username: found.username,
      followers: found.followers_count,
      posts: found.media_count,
      photo: found.profile_picture_url,
    });
  } catch {
    return fail("Could not connect to Instagram.", 502);
  }
}